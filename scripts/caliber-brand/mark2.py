# Caliber mark v2 (Dec 12): the cap leaves the symbol. The mark is the tutor's C, flat,
# with a coral "next point" tip (the gauge idea); the cap lives on as the dot over the i.
import math
INK, CYAN, BRIGHT, CORAL, DEEP = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#047C9E'
CX = CY = 60
R, SW, MOUTH = 36, 20, 84      # centreline radius, stroke width, opening (deg), facing right
TIP, GAP = 38, 5               # coral tip length and the knock-out gap, in degrees
def _p(a, r): t = math.radians(a); return CX + r*math.cos(t), CY + r*math.sin(t)
def seg(a0, a1, round0=True, round1=True):
    """Filled ring segment from a0 to a1 (clockwise), optional round ends."""
    ro, ri, h = R + SW/2, R - SW/2, SW/2
    o0, o1, i1, i0 = _p(a0, ro), _p(a1, ro), _p(a1, ri), _p(a0, ri)
    lg = 1 if (a1 - a0) % 360 > 180 else 0
    f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
    d = f'M{f(i0)}'
    d += f'A{h} {h} 0 0 1 {f(o0)}' if round0 else f'L{f(o0)}'
    d += f'A{ro} {ro} 0 {lg} 1 {f(o1)}'
    d += f'A{h} {h} 0 0 1 {f(i1)}' if round1 else f'L{f(i1)}'
    d += f'A{ri} {ri} 0 {lg} 0 {f(i0)}Z'
    return d
def mark_inner(body=CYAN, tip=CORAL, dot=None):
    a_bot, a_top = MOUTH/2, 360 - MOUTH/2          # bottom terminal, top terminal (clockwise round the left)
    s = f'<path d="{seg(a_bot + TIP + GAP, a_top, False, True)}" fill="{body}"/>'
    s += f'<path d="{seg(a_bot, a_bot + TIP, True, False)}" fill="{tip}"/>'
    if dot: s += f'<circle cx="{CX+3}" cy="{CY}" r="7.5" fill="{dot}"/>'
    return s
def mark(size, **k):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" aria-hidden="true" style="display:block">{mark_inner(**k)}</svg>'
# ---- wordmark: outlined Plus Jakarta Sans 800 "Caliber"; the i-dot becomes a small grad cap ----
from logo import WORD
def cap_dot(ink=INK, tassel=CORAL, cx=183.5, cy=31.6, w=15.2, tilt=-8):
    hw, hh = w/2, w*0.2
    board = f'M{cx-hw:.2f} {cy:.2f}L{cx:.2f} {cy-hh:.2f}L{cx+hw:.2f} {cy:.2f}L{cx:.2f} {cy+hh:.2f}Z'
    skull = f'M{cx-hw*0.55:.2f} {cy+hh*0.35:.2f}L{cx-hw*0.55:.2f} {cy+hh*1.45:.2f}Q{cx:.2f} {cy+hh*2.2:.2f} {cx+hw*0.55:.2f} {cy+hh*1.45:.2f}L{cx+hw*0.55:.2f} {cy+hh*0.35:.2f}L{cx:.2f} {cy+hh*1.05:.2f}Z'
    tx = cx + hw*0.72
    tas = (f'<path d="M{cx:.2f} {cy:.2f}L{tx:.2f} {cy+hh*0.15:.2f}L{tx:.2f} {cy+hh*1.6:.2f}" fill="none" stroke="{tassel}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>'
           f'<circle cx="{tx:.2f}" cy="{cy+hh*1.9:.2f}" r="1.35" fill="{tassel}"/>')
    return f'<g transform="rotate({tilt} {cx} {cy})"><path d="{skull}" fill="{ink}"/><path d="{board}" fill="{ink}"/>{tas}</g>'
def word_inner(ink=INK, tassel=CORAL):
    return f'<path d="{WORD}" fill="{ink}"/>' + cap_dot(ink, tassel)
def lockup_inner(body=CYAN, tip=CORAL, ink=INK):
    # mark scaled to the cap height of the wordmark, word starts at x 97.5
    return f'<g transform="translate(19 6.5) scale(0.7)">{mark_inner(body, tip)}</g>' + word_inner(ink, tip)
def lockup(h, **k):
    return f'<svg height="{h}" viewBox="0 0 275.3 78" aria-hidden="true" style="display:block;overflow:visible">{lockup_inner(**k)}</svg>'
