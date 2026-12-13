"""Caliber mark v25 (approved Dec 13 2026): the one source for every logo and icon file.

Cal is a stressed C (thick back, lighter arms, round ends) with two oval ink eyes in its counter,
glancing up and out through the opening, toward where you're heading. One soft light from the top
gives the app icon its depth. Coral lives only on the dot of the i in the wordmark.
Everything sits on a 120-unit grid; the app icon tile is 0..120.

Exploration history: mark-v24/ and mark-v25/ (pages shown to Daler). This file is the clean copy.
"""
import functools, math, os, re
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from shapely.geometry import Point, Polygon

HERE = os.path.dirname(os.path.abspath(__file__))
INK, CYAN, BRIGHT, CORAL, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF'
SHADE = '#023E55'  # shadow colour on the cyan tile

# Geometry on the 120 grid. FAV is the bolder cut for 16-48 px (bigger C and eyes, less stress).
SPEC = dict(cx=65, cy=60, Ro=40, ri=23, shift=5.5, half=37, ew=11.5, eh=17.5, gap=8.5, edy=-1)
FAV = dict(cx=64, cy=60, Ro=46, ri=24, shift=6.5, half=38, ew=15, eh=21, gap=9.5, edy=-1)
LOOK, TURN = (2.2, -1.6), 0.6  # the glance up and out of the opening; the far eye turns away a little


def _circ(x, y, r, quad_segs): return Point(x, y).buffer(r, quad_segs)


@functools.lru_cache(None)
def c_geom(cut='main'):
    """The C: outer circle minus an inner circle shifted right (thick back, lighter arms),
    cut radially at the opening and capped with round ends sized to the local stroke."""
    s = SPEC if cut == 'main' else FAV
    cx, cy, Ro, ri, shift, half = (s[k] for k in ('cx', 'cy', 'Ro', 'ri', 'shift', 'half'))
    ring = _circ(cx, cy, Ro, 360).difference(_circ(cx + shift, cy, ri, 360))
    P = lambda a, r: (cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a)))
    def stroke_at(a):
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        t = shift * c + math.sqrt(ri * ri - (shift * s_) ** 2)
        return Ro - t, t
    sw, t = stroke_at(half)
    h2 = half + math.degrees((sw / 2) / ((Ro + t) / 2))
    far = Ro * 3
    g = ring.difference(Polygon([(cx, cy), P(h2, far), (cx + far, cy), P(-h2, far)]))
    for a in (h2, -h2):
        sw2, t2 = stroke_at(a)
        g = g.union(_circ(*P(a, (Ro + t2) / 2), sw2 / 2, 180))
    # closing: melts the small kink where each round end meets the tapering arm
    return g.buffer(1.6, quad_segs=32).buffer(-1.6, quad_segs=32)


def path_d(g, tol=0.006, nd=2):
    """shapely (Multi)Polygon -> SVG path data (fill-rule evenodd)."""
    g = g.simplify(tol, preserve_topology=True)
    out = []
    for p in (list(g.geoms) if hasattr(g, 'geoms') else [g]):
        for r in [p.exterior] + list(p.interiors):
            cs = list(r.coords)[:-1]
            out.append('M' + 'L'.join(f'{x:.{nd}f} {y:.{nd}f}' for x, y in cs) + 'Z')
    return ''.join(out)


def C_D(cut='main', tol=0.006): return path_d(c_geom(cut), tol)


def eyes(cut='main', look=LOOK, turn=TURN):
    """[(cx, cy, rx, ry), (..)]: near eye, far eye (slightly smaller and nudged, as if turning)."""
    s = SPEC if cut == 'main' else FAV
    k = s['Ro'] / SPEC['Ro']
    ew, eh = s['ew'], s['eh']
    half = (s['gap'] + ew) / 2
    ex, ey = s['cx'] + s['shift'] + look[0] * k, s['cy'] + s['edy'] + look[1] * k
    return [(ex - half, ey, ew / 2, eh / 2),
            (ex + half - turn * 2.0 * k, ey - turn * 0.4 * k, ew / 2 * (1 - turn * .10), eh / 2 * (1 - turn * .05))]


def shines(cut='main'):
    """one white shine per eye, top-left (the light comes from the top-left)."""
    return [(x - 0.4 * rx, y - 0.46 * ry, 0.38 * rx) for x, y, rx, ry in eyes(cut)]


def bounds(cut='main'):
    return c_geom(cut).bounds  # the eyes sit inside the counter


# ---------- SVG pieces (inner markup on the 120 grid; `p` prefixes ids) ----------
def _e(E, fill): return ''.join(f'<ellipse cx="{x:.3f}" cy="{y:.3f}" rx="{rx:.3f}" ry="{ry:.3f}" fill="{fill}"/>' for x, y, rx, ry in E)
def _s(S, fill=WHITE): return ''.join(f'<circle cx="{x:.3f}" cy="{y:.3f}" r="{r:.3f}" fill="{fill}"/>' for x, y, r in S)
def _blur(i, sd): return f'<filter id="{i}" filterUnits="userSpaceOnUse" x="-40" y="-40" width="200" height="200"><feGaussianBlur stdDeviation="{sd}"/></filter>'
def _lin(i, x1, y1, x2, y2, stops, user=True):
    u = ' gradientUnits="userSpaceOnUse"' if user else ''
    return (f'<linearGradient id="{i}"{u} x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'
            + ''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops) + '</linearGradient>')

TILE_LIGHT = [(0, '#0FA8D2'), (1, '#0389AE')]   # cyan tile, lit from the top
TILE_DARK = [(0, '#14406A'), (1, '#0A2742')]    # ink tile
C_LIT = [(0, WHITE), (.55, WHITE), (1, '#D3EEF6')]   # white C, a touch cooler at the bottom-right
C_LIT_DARK = [(0, WHITE), (.55, WHITE), (1, '#CFE6F0')]
C_SITE = [(0, '#16B3DB'), (1, '#0590B8')]       # cyan C for white backgrounds


def tile_bg(p, stops):
    return _lin(f'{p}bg', 0, 0, 0, 120, stops), f'<rect width="120" height="120" fill="url(#{p}bg)"/>'


def mark_lit(p, dark=False, tile=True):
    """App-icon artwork: lift shadow, the C's shade inside its counter, lit C, ink eyes with shines.
    tile=False leaves out the background (Android foreground layer)."""
    s = SPEC; cx, cy = s['cx'], s['cy']; C = C_D()
    d = ''; o = ''
    if tile:
        g, r = tile_bg(p, TILE_DARK if dark else TILE_LIGHT); d += g; o += r
    d += _lin(f'{p}c', cx - 30, cy - 40, cx + 10, cy + 40, C_LIT_DARK if dark else C_LIT) + _blur(f'{p}d', 2.6)
    if dark:
        o += f'<g filter="url(#{p}d)" opacity=".45" transform="translate(0 2.6)"><path d="{C}" fill="#000814" fill-rule="evenodd"/></g>'
        return f'<defs>{d}</defs>{o}<path d="{C}" fill="url(#{p}c)" fill-rule="evenodd"/>' + _e(eyes(), BRIGHT) + _s(shines())
    d += _blur(f'{p}h', 1.8) + f'<clipPath id="{p}k"><circle cx="{cx + s["shift"]}" cy="{cy}" r="{s["ri"] + .5}"/></clipPath>'
    o += f'<g filter="url(#{p}d)" opacity=".28" transform="translate(0 2.6)"><path d="{C}" fill="{SHADE}" fill-rule="evenodd"/></g>'
    o += f'<g clip-path="url(#{p}k)"><g filter="url(#{p}h)" opacity=".34" transform="translate(.8 2.2)"><path d="{C}" fill="{SHADE}" fill-rule="evenodd"/></g></g>'
    return f'<defs>{d}</defs>{o}<path d="{C}" fill="url(#{p}c)" fill-rule="evenodd"/>' + _e(eyes(), INK) + _s(shines())


def mark_site(p):
    """On white: cyan C with a gentle top-left light, ink eyes with a shine. No tile, no shadow."""
    cx, cy = SPEC['cx'], SPEC['cy']
    return (f'<defs>{_lin(f"{p}c", cx - 34, cy - 40, cx + 14, cy + 40, C_SITE)}</defs>'
            f'<path d="{C_D()}" fill="url(#{p}c)" fill-rule="evenodd"/>' + _e(eyes(), INK) + _s(shines()))


def mark_flat(fill, eye=None, cut='main', shine=False):
    """One colour (or C + eye colour), no gradients: mono, on-dark, favicon, Android monochrome."""
    return f'<path d="{C_D(cut)}" fill="{fill}" fill-rule="evenodd"/>' + _e(eyes(cut), eye or fill) + (_s(shines(cut)) if shine else '')


# ---------- wordmark: lowercase "caliber", Outfit ExtraBold, tracking -2%, coral i-dot ----------
@functools.lru_cache(None)
def _font(): return TTFont(os.path.join(HERE, 'fonts', 'Outfit.ttf'))


@functools.lru_cache(None)
def word_paths(size=100.0):
    """(body_d, dot_d, advance) with the baseline at y=0."""
    f = _font(); gs = f.getGlyphSet(); cmap = f.getBestCmap(); s = size / f['head'].unitsPerEm
    x = 0.0; body = ''; dot = ''; track = -0.02 * size
    for ch in 'caliber':
        g = cmap[ord(ch)]; pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, 0)))
        cmds = pen.getCommands()
        if ch == 'i':
            subs = re.findall(r'M[^M]*', cmds)
            subs.sort(key=lambda sp: min(float(v) for v in re.findall(r'-?\d+\.?\d*', sp)[1::2]))
            dot += subs[0]; body += ''.join(subs[1:])
        else:
            body += cmds
        x += gs[g].width * s + track
    return body, dot, x - track


@functools.lru_cache(None)
def word_bounds(size=100.0):
    """exact ink bounds of the wordmark (baseline at y=0)."""
    f = _font(); gs = f.getGlyphSet(); cmap = f.getBestCmap(); s = size / f['head'].unitsPerEm
    x = 0.0; track = -0.02 * size; bb = None
    for ch in 'caliber':
        g = cmap[ord(ch)]; bp = BoundsPen(gs)
        gs[g].draw(TransformPen(bp, (s, 0, 0, -s, x, 0)))
        if bp.bounds:
            b = bp.bounds
            bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
        x += gs[g].width * s + track
    return bb


def _round_d(d, nd=2):
    return re.sub(r'-?\d+\.\d+', lambda m: f'{float(m.group()):.{nd}f}'.rstrip('0').rstrip('.'), d)


def lockup_layout():
    """Mark at left, wordmark x-height centred on the mark. Returns the numbers the files and React use."""
    x0, y0, x1, y1 = bounds(); mw, mh = x1 - x0, y1 - y0
    size = 0.70 * mh / 0.73; xh = 0.50 * size
    body, dot, ww = word_paths(size)
    gap = 0.26 * mh; base = mh / 2 + xh / 2
    return dict(w=round(mw + gap + ww, 2), h=round(mh, 2), mark_dx=round(-x0, 3), mark_dy=round(-y0, 3),
                word_dx=round(mw + gap, 3), word_dy=round(base, 3), body=_round_d(body), dot=_round_d(dot))


def lockup(mark_inner, word=INK, dot=CORAL):
    L = lockup_layout()
    return (f'<g transform="translate({L["mark_dx"]} {L["mark_dy"]})">{mark_inner}</g>'
            f'<g transform="translate({L["word_dx"]} {L["word_dy"]})"><path d="{L["body"]}" fill="{word}"/><path d="{L["dot"]}" fill="{dot}"/></g>')


# ---------- composed pieces (shared by build.py, export_native.py and the brand kit page) ----------
def no_tile(inner, p):
    """mark_lit() without its background tile (for the Android foreground layer and on-cyan lockups)."""
    return inner.replace(f'<rect width="120" height="120" fill="url(#{p}bg)"/>', '')


def maskable(p, k=.86):
    """full-bleed tile with the artwork scaled into the 80% safe circle (Android crops to a circle or squircle)."""
    g, r = tile_bg(p + 't', TILE_LIGHT)
    return f'<defs>{g}</defs>{r}<g transform="translate({60 - 60 * k:g} {60 - 60 * k:g}) scale({k})">{no_tile(mark_lit(p), p)}</g>'


def og_card(p, H=176):
    """1200x630 social card: the tile's cyan, the app icon's lit white C, white wordmark."""
    L = lockup_layout(); k = H / L['h']; wd = L['w'] * k
    return (f'<defs>{_lin(p + "og", 0, 0, 0, 630, TILE_LIGHT)}</defs><rect width="1200" height="630" fill="url(#{p}og)"/>'
            f'<g transform="translate({(1200 - wd) / 2:.2f} {315 - H / 2:.2f}) scale({k:.5f})">{lockup(no_tile(mark_lit(p), p), WHITE, WHITE)}</g>')
