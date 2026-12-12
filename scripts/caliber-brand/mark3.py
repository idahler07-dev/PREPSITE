# Logo round (Dec 12, after "the plain C is too simple"): four marks that each carry an idea.
import math
from logo import WORD
INK, CYAN, BRIGHT, CORAL, DEEP, SOFT, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#047C9E', '#86E1F3', '#FFFFFF'
f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
def P(a, r, cx=60, cy=60): t = math.radians(a); return cx + r*math.cos(t), cy + r*math.sin(t)
def ring(a0, a1, r, sw, cx=60, cy=60, round0=True, round1=True):
    ro, ri, h = r + sw/2, r - sw/2, sw/2
    o0, o1, i1, i0 = P(a0, ro, cx, cy), P(a1, ro, cx, cy), P(a1, ri, cx, cy), P(a0, ri, cx, cy)
    lg = 1 if (a1 - a0) % 360 > 180 else 0
    d = f'M{f(i0)}' + (f'A{h} {h} 0 0 1 {f(o0)}' if round0 else f'L{f(o0)}')
    d += f'A{ro} {ro} 0 {lg} 1 {f(o1)}' + (f'A{h} {h} 0 0 1 {f(i1)}' if round1 else f'L{f(i1)}')
    return d + f'A{ri} {ri} 0 {lg} 0 {f(i0)}Z'
def pill(x, y0, y1, w, c): return f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y1}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
# 1 ---- Tutor, ink-brush: the C round the ball is one brush stroke of the tutor's ink, swelling and tapering,
#         with a coral ink drop flicked off its top end. Eyes and C are the same ink.
def tutor(ball=BRIGHT, shade=CYAN, ring_c=INK, tip=CORAL, eye=INK, hi=WHITE):
    cx, cy, r = 60, 60, 44
    s = f'<circle cx="{cx}" cy="{cy}" r="31" fill="{ball}"/>'
    s += f'<path d="M91 60A31 31 0 0 1 41 84.5A33 33 0 0 0 89 51.5Z" fill="{shade}"/>'
    s += f'<ellipse cx="47.5" cy="44" rx="7.8" ry="4.3" transform="rotate(-38 47.5 44)" fill="{hi}"/>'
    s += pill(51, 55, 65.5, 8.5, eye) + pill(69, 55, 65.5, 8.5, eye)
    a0, a1, n = 58, 316, 64
    po, pi = [], []
    for k in range(n + 1):
        t = k/n; a = a0 + (a1 - a0)*t
        w = 3 + 13*math.sin(math.pi*t**0.8)**1.2
        po.append(P(a, r + w/2, cx, cy)); pi.append(P(a, r - w/2, cx, cy))
    d = 'M' + ' L'.join(f(p) for p in po) + ' L' + ' L'.join(f(p) for p in reversed(pi)) + 'Z'
    s += f'<path d="{d}" fill="{ring_c}" stroke="{ring_c}" stroke-width="1.6" stroke-linejoin="round"/>'
    # coral drop flicked off the top end, pointing back along the stroke
    dp = P(334, r + 1, cx, cy); ang = 334 + 90 + 180
    s += (f'<g transform="translate({dp[0]:.2f} {dp[1]:.2f}) rotate({ang - 90:.1f})">'
          f'<path d="M0 -9 C3 -4 5.5 -1 5.5 2.5 A5.5 5.5 0 0 1 -5.5 2.5 C-5.5 -1 -3 -4 0 -9Z" fill="{tip}"/></g>')
    return s
# 2 ---- Score-bar C: the C is cut into bars that grow like a score chart; the last bar is coral
def rising(body=CYAN, tip=CORAL):
    n, a0, a1, gap = 6, 52, 316, 7
    span = (a1 - a0 - gap*(n-1))/n
    s = ''
    for i in range(n):
        b0 = a0 + i*(span + gap); w = 9 + 3.2*i
        ro = 47; d = ring(b0, b0 + span, ro - w/2, w, round0=False, round1=False)
        s += f'<path d="{d}" fill="{tip if i == n-1 else body}" stroke="{tip if i == n-1 else body}" stroke-width="2.4" stroke-linejoin="round"/>'
    return s
# 3 ---- Cap C: the mortarboard IS the C's top stroke; tassel hangs into the opening
def capc(body=CYAN, cap=INK, tip=CORAL):
    s = f'<path d="{ring(38, 228, 38, 20)}" fill="{body}"/>'
    # board: a flat rhombus lying over the top of the C, tilted
    s += '<g transform="rotate(-8 58 32)">'
    s += f'<path d="M14 32 L58 16 L102 32 L58 48 Z" fill="{cap}"/>'
    s += f'<path d="M36 40 L36 50 Q58 60 80 50 L80 40 L58 48 Z" fill="{cap}"/>'
    s += f'<path d="M58 32 L92 36 L92 58" fill="none" stroke="{tip}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
    s += f'<path d="M88.5 56 L95.5 56 L97 68 Q92 71 87 68 Z" fill="{tip}"/><circle cx="58" cy="32" r="3.4" fill="{tip}"/>'
    s += '</g>'
    return s
# 4 ---- Seal: round badge, C ring inside, small cap breaking out of the top edge
def seal(bg=INK, body=BRIGHT, tip=CORAL, cap=WHITE):
    s = f'<circle cx="60" cy="62" r="46" fill="{bg}"/>'
    s += f'<path d="{ring(40, 320, 25, 13, 60, 64)}" fill="{body}"/>'
    s += f'<path d="{ring(40, 64, 25, 13, 60, 64, True, False)}" fill="{tip}"/>'
    s += '<g transform="rotate(-6 60 20)">'
    s += f'<path d="M30 20 L60 9 L90 20 L60 31 Z" fill="{cap}" stroke="{bg}" stroke-width="3" stroke-linejoin="round"/>'
    s += f'<path d="M60 20 L83 23 L83 37" fill="none" stroke="{tip}" stroke-width="2.6" stroke-linecap="round"/><circle cx="83" cy="39" r="3" fill="{tip}"/>'
    s += '</g>'
    return s
MARKS = [('tutor', 'Tutor as the logo', tutor), ('rising', 'Score-bar C', rising), ('capc', 'Cap C', capc), ('seal', 'Monogram seal', seal)]
DARK = {'tutor': dict(ring_c=WHITE), 'rising': dict(body=BRIGHT), 'capc': dict(body=BRIGHT, cap=WHITE), 'seal': dict(bg='#123252', body=BRIGHT)}
MONO = {'tutor': dict(ball=INK, shade=INK, ring_c=INK, tip=INK, eye=WHITE, hi=INK), 'rising': dict(body=INK, tip=INK),
        'capc': dict(body=INK, cap=INK, tip=INK), 'seal': dict(bg=INK, body=WHITE, tip=WHITE, cap=WHITE)}
# ---- wordmark with a big, bold cap over the i (for long views)
def bigcap(ink=INK, tassel=CORAL, cx=183.5, cy=19.5, w=27, tilt=-7):
    hw, hh = w/2, w*0.2
    board = f'M{cx-hw:.2f} {cy:.2f}L{cx:.2f} {cy-hh:.2f}L{cx+hw:.2f} {cy:.2f}L{cx:.2f} {cy+hh:.2f}Z'
    sk = f'M{cx-hw*.52:.2f} {cy+hh*.4:.2f}L{cx-hw*.52:.2f} {cy+hh*1.55:.2f}Q{cx:.2f} {cy+hh*2.4:.2f} {cx+hw*.52:.2f} {cy+hh*1.55:.2f}L{cx+hw*.52:.2f} {cy+hh*.4:.2f}L{cx:.2f} {cy+hh*1.05:.2f}Z'
    tx = cx + hw*.74
    return (f'<g transform="rotate({tilt} {cx} {cy})"><path d="{sk}" fill="{ink}"/><path d="{board}" fill="{ink}"/>'
            f'<path d="M{cx:.2f} {cy:.2f}L{tx:.2f} {cy+hh*.2:.2f}L{tx:.2f} {cy+hh*1.9:.2f}" fill="none" stroke="{tassel}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="M{tx-2.2:.2f} {cy+hh*1.75:.2f}L{tx+2.2:.2f} {cy+hh*1.75:.2f}L{tx+2.8:.2f} {cy+hh*2.9:.2f}Q{tx:.2f} {cy+hh*3.15:.2f} {tx-2.8:.2f} {cy+hh*2.9:.2f}Z" fill="{tassel}"/>'
            f'<circle cx="{cx}" cy="{cy}" r="1.9" fill="{tassel}"/></g>')
IDOT_SQ = 'M179.47 36.41V28.36H187.52V36.41Z'
def word(ink=INK, accent=CORAL, cap=True):
    return f'<path d="{WORD}" fill="{ink}"/>' + (bigcap(ink, accent) if cap else f'<path d="{IDOT_SQ}" fill="{accent}"/>')
def lockup(fn, h, capdot=True, ink=INK, accent=CORAL, **k):
    # word spans x 97.5..275, y ~6..69; mark in a 70-unit square at left
    return (f'<svg height="{h}" viewBox="14 0 262 78" aria-hidden="true" style="display:block;overflow:visible">'
            f'<g transform="translate(16 6) scale(0.6)">{fn(**k)}</g>{word(ink, accent, capdot)}</svg>')
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(fn, size, tile, pad=.12, **k):
    s = 1 - 2*pad
    return svg(f'<rect width="120" height="120" rx="27" fill="{tile}"/><g transform="translate({60-60*s:.2f} {60-60*s:.2f}) scale({s:.3f})">{fn(**k)}</g>', size)
