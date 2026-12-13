# Caliber logo v4: polished tutor mark and Cap C, built to logo-spec-v4.md.
import math
INK, CYAN, BRIGHT, CORAL, WHITE, INK2 = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF', '#061A2E'
f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
def P(a, r, cx, cy): t = math.radians(a); return cx + r*math.cos(t), cy + r*math.sin(t)
def ring(a0, a1, r, sw, cx, cy, r0=True, r1=True):
    ro, ri, h = r + sw/2, r - sw/2, sw/2
    o0, o1, i1, i0 = P(a0, ro, cx, cy), P(a1, ro, cx, cy), P(a1, ri, cx, cy), P(a0, ri, cx, cy)
    lg = 1 if (a1 - a0) % 360 > 180 else 0
    d = f'M{f(i0)}' + (f'A{h} {h} 0 0 1 {f(o0)}' if r0 else f'L{f(o0)}')
    d += f'A{ro} {ro} 0 {lg} 1 {f(o1)}' + (f'A{h} {h} 0 0 1 {f(i1)}' if r1 else f'L{f(i1)}')
    return d + f'A{ri} {ri} 0 {lg} 0 {f(i0)}Z'
_n = [0]
def uid(): _n[0] += 1; return f'c{_n[0]}'
# ---------------- Tutor mark ----------------
def tutor(ring_c=INK, ball=BRIGHT, shade=CYAN, hi=WHITE, eye=INK, drop=CORAL, knock=WHITE):
    cx, cy = 60, 61
    R, SW, OPEN = 42, 13, 72
    a0, a1 = OPEN/2, 360 - OPEN/2
    bx, by, br = 64, 61, 31                     # ball nudged right, peeks through the opening
    m = uid()
    s = f'<path d="{ring(a0, a1, R, SW, cx, cy)}" fill="{ring_c}"/>'
    # ball with a knock-out halo so it sits cleanly in front of the ring ends
    s += f'<circle cx="{bx}" cy="{by}" r="{br+3.5}" fill="{knock}"/>' if knock else ''
    s += f'<defs><clipPath id="{m}"><circle cx="{bx}" cy="{by}" r="{br}"/></clipPath></defs>'
    s += f'<circle cx="{bx}" cy="{by}" r="{br}" fill="{ball}"/>'
    s += f'<g clip-path="url(#{m})"><circle cx="{bx}" cy="{by}" r="{br}" fill="{shade}"/><circle cx="{bx-6}" cy="{by-6.5}" r="{br}" fill="{ball}"/></g>'
    s += f'<rect x="{bx-21}" y="{by-22}" width="15" height="7" rx="3.5" transform="rotate(-40 {bx-13.5} {by-18.5})" fill="{hi}"/>'
    for ex in (bx - 4, bx + 11):                # eyes look right, out of the C
        s += f'<rect x="{ex-4:.1f}" y="{by-9}" width="8" height="15" rx="4" fill="{eye}"/>'
    # coral ink drop just past the top end of the C, falling along the curve
    da = 360 - OPEN/2 + 17
    dp = P(da, R, cx, cy); ang = da                      # tip points back toward the end of the stroke
    s += (f'<g transform="translate({dp[0]:.2f} {dp[1]:.2f}) rotate({ang:.1f})">'
          f'<path d="M0 -9 C3.2 -4.6 5.2 -1.4 5.2 1.8 A5.2 5.2 0 0 1 -5.2 1.8 C-5.2 -1.4 -3.2 -4.6 0 -9Z" fill="{drop}"/></g>')
    return s
# ---------------- Cap C ----------------
def capc(body=CYAN, cap=INK, under=INK2, tas=CORAL, knock=WHITE):
    cx, cy, R, SW = 58, 66, 33, 22
    s = f'<path d="{ring(52, 228, R, SW, cx, cy, True, False)}" fill="{body}"/>'
    g = '<g transform="rotate(-7 58 36)">'
    # board (rhombus seen from above), rounded corners via same-colour stroke
    bx, by, hw, hh = 58, 36, 44, 15
    board = f'M{bx-hw} {by}L{bx} {by-hh}L{bx+hw} {by}L{bx} {by+hh}Z'
    thick = f'M{bx-hw} {by}L{bx} {by+hh}L{bx+hw} {by}L{bx+hw} {by+4.5}L{bx} {by+hh+4.5}L{bx-hw} {by+4.5}Z'
    if knock:
        g += f'<path d="{thick}" fill="{knock}" stroke="{knock}" stroke-width="9" stroke-linejoin="round"/>'
    g += f'<path d="{thick}" fill="{under}" stroke="{under}" stroke-width="3" stroke-linejoin="round"/>'
    g += f'<path d="{board}" fill="{cap}" stroke="{cap}" stroke-width="3" stroke-linejoin="round"/>'
    # cord from the centre button to the right corner, then down into the opening
    tx = bx + hw - 6
    g += f'<path d="M{bx} {by} L{tx} {by+2.5} L{tx} {by+27}" fill="none" stroke="{tas}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
    g += f'<circle cx="{bx}" cy="{by}" r="4" fill="{tas}"/>'
    g += f'<path d="M{tx-4.2} {by+25} L{tx+4.2} {by+25} L{tx+5.6} {by+38} Q{tx} {by+41.5} {tx-5.6} {by+38} Z" fill="{tas}" stroke="{tas}" stroke-width="1.5" stroke-linejoin="round"/>'
    return s + g + '</g>'
VARIANTS = {
    'tutor': dict(light={}, dark=dict(ring_c=WHITE, knock='#0A2742'), mono=dict(ring_c=INK, ball=INK, shade=INK, hi=WHITE, eye=WHITE, drop=INK)),
    'capc': dict(light={}, dark=dict(body=BRIGHT, cap=WHITE, under='#BFD3E0', knock=INK), mono=dict(body=INK, cap=INK, under=INK, tas=INK)),
}
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(fn, size, tile, pad=.13, **k):
    s = 1 - 2*pad
    return svg(f'<rect width="120" height="120" rx="27" fill="{tile}"/><g transform="translate({60-60*s:.2f} {60-60*s:.2f}) scale({s:.3f})">{fn(**k)}</g>', size)
