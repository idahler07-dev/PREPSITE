# Logo v8: "Cap C". A bold letter C wearing a graduation cap. Fully flat: solid fills, no gradients, no highlights.
# Spec in logo-spec-v8.md. Everything is in a 200-unit box.
import math
INK, CYAN, BRIGHT, CORAL, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF'
_n = [0]
def uid(p='k'): _n[0] += 1; return f'{p}8{_n[0]}'
f = lambda x, y: f'{x:.2f} {y:.2f}'
# ---- geometry (all tunable in one place) ----
G = dict(cx=96, cy=124, R=72, r=40, shift=6, open=44,          # the C
         bx=98, by=40, hw=66, hh=19, tilt=-9, edge=7,            # board: centre, half width/height, tilt, front edge depth
         sk_w=34, sk_d=26,                                       # skull: half width at the board, depth below the board centre
         gap=5, knock=2.6,                                       # gap between cap and C, knock-out line on the board
         cord=5.2, tas_w=13, tas_h=30, tas_y=92, btn=6.5)
def rot(x, y, cx, cy, a):
    t = math.radians(a); dx, dy = x-cx, y-cy
    return cx + dx*math.cos(t) - dy*math.sin(t), cy + dx*math.sin(t) + dy*math.cos(t)
def c_path(g=G):
    cx, cy, R, r, d, o = g['cx'], g['cy'], g['R'], g['r'], g['shift'], g['open']
    t0, t1 = math.radians(o), math.radians(-o)
    o0 = (cx+R*math.cos(t0), cy+R*math.sin(t0)); o1 = (cx+R*math.cos(t1), cy+R*math.sin(t1))
    def hit(t):
        ux, uy = math.cos(t), math.sin(t); b = -2*d*ux; c = d*d - r*r; k = (-b+math.sqrt(b*b-4*c))/2
        return (cx+k*ux, cy+k*uy)
    i0, i1 = hit(t0), hit(t1)
    return f'M{f(*o0)}A{R} {R} 0 1 1 {f(*o1)}L{f(*i1)}A{r} {r} 0 1 0 {f(*i0)}Z'
def cap_parts(g=G):
    bx, by, hw, hh, e = g['bx'], g['by'], g['hw'], g['hh'], g['edge']
    L, T, Rr, B = (bx-hw, by), (bx, by-hh), (bx+hw, by), (bx, by+hh)
    board = f'M{f(*L)}L{f(*T)}L{f(*Rr)}L{f(*B)}Z'
    front = f'M{f(*L)}L{f(*B)}L{f(*Rr)}L{f(Rr[0], Rr[1]+e)}L{f(B[0], B[1]+e)}L{f(L[0], L[1]+e)}Z'   # board thickness
    sw, sd = g['sk_w'], g['sk_d']
    skull = (f'M{f(bx-sw, by+4)}L{f(bx-sw+3, by+sd-8)}Q{f(bx, by+sd+10)} {f(bx+sw-3, by+sd-8)}L{f(bx+sw, by+4)}Z')
    knock = f'M{f(L[0], L[1]+.2)}L{f(*B)}L{f(Rr[0], Rr[1]+.2)}'
    return board, front, skull, knock
def mark(c=CYAN, cap=INK, acc=CORAL, bg=WHITE, g=G, knock=True, small=False, tassel=True):
    """Flat Cap C. bg = background colour used for the knock-out line on the board."""
    if small: g = dict(g, cord=8, gap=7, btn=8, tas_w=17); knock = False
    board, front, skull, kn = cap_parts(g)
    tf = f'rotate({g["tilt"]} {g["bx"]} {g["by"]})'
    m = uid('m')
    s = (f'<defs><mask id="{m}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300"><rect x="-50" y="-50" width="300" height="300" fill="#fff"/>'
         f'<g transform="{tf}" fill="#000" stroke="#000" stroke-width="{2*g["gap"]}" stroke-linejoin="round"><path d="{skull}"/><path d="{board}"/><path d="{front}"/></g></mask></defs>')
    s += f'<path d="{c_path(g)}" fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round" mask="url(#{m})"/>'
    s += f'<g transform="{tf}" fill="{cap}" stroke="{cap}" stroke-width="2.4" stroke-linejoin="round"><path d="{skull}"/><path d="{front}"/><path d="{board}"/></g>'
    if knock: s += f'<path d="{kn}" transform="{tf}" fill="none" stroke="{bg}" stroke-width="{g["knock"]}" stroke-linejoin="round"/>'
    if not tassel: return s
    # cord: button -> right corner (along the board), then straight down; tassel at the end
    bxr, byr = g['bx'], g['by']
    cx_, cy_ = rot(g['bx']+g['hw']-6, g['by']+1.5, bxr, byr, g['tilt'])
    ty = g['tas_y']; w = g['tas_w']; h = g['tas_h']
    s += f'<path d="M{f(bxr, byr)}L{f(cx_, cy_)}L{f(cx_, ty)}" fill="none" stroke="{acc}" stroke-width="{g["cord"]}" stroke-linecap="round" stroke-linejoin="round"/>'
    s += (f'<path d="M{f(cx_-w*.32, ty-2)}L{f(cx_+w*.32, ty-2)}L{f(cx_+w/2, ty+h-5)}Q{f(cx_, ty+h+1)} {f(cx_-w/2, ty+h-5)}Z" '
          f'fill="{acc}" stroke="{acc}" stroke-width="2" stroke-linejoin="round"/>')
    s += f'<rect x="{cx_-w*.42:.2f}" y="{ty-4:.2f}" width="{w*.84:.2f}" height="5.4" rx="2.7" fill="{acc}"/>'
    s += f'<circle cx="{bxr}" cy="{byr}" r="{g["btn"]}" fill="{acc}"/>'
    return s
VB = '2 10 188 188'
def svg(inner, size, vb=VB): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(size, tile=INK, pad=.14, r=.225, **k):
    x, y, w, _ = map(float, VB.split()); mm = w*pad/(1-2*pad); X, Y, W = x-mm, y-mm, w+2*mm
    return (f'<svg width="{size}" height="{size}" viewBox="{X:.1f} {Y:.1f} {W:.1f} {W:.1f}" aria-hidden="true" style="display:block">'
            f'<rect x="{X:.1f}" y="{Y:.1f}" width="{W:.1f}" height="{W:.1f}" rx="{W*r:.1f}" fill="{tile}"/>{mark(bg=tile, **k)}</svg>')
