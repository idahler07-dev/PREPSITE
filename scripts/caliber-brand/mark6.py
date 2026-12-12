# Logo v6: one shared letter C for both marks, more detail, more coherence.
# The C is a real letter C, not a plain ring: outer circle R=50, inner circle r=37 shifted 4 to the right,
# so the stroke is heaviest on the left (17) and lighter at top and bottom (~13), like a typeface C.
# The ends are cut straight along rays from the centre at +-32deg, with a small rounding.
# Shared details (both marks): a lighter "bevel" sliver on the outer upper-left of the C, the coral accent
# landing in the opening on the C's horizontal centre line, the same 12-unit grid.
import math
INK, CYAN, BRIGHT, CORAL, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF'
INK_HI, CYAN_HI, CORAL_HI, CORAL_LO, RIM = '#1E4468', '#3CC6E4', '#FFA58F', '#D9482A', '#7FDDF2'
f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
R_OUT, R_IN, SHIFT, CUT = 50, 37, 4, 32
_n = [0]
def uid(p): _n[0] += 1; return f'{p}{_n[0]}'
def letter_c(cx, cy, s=1.0, cut=CUT, cut_top=None):
    Ro, Ri, d = R_OUT*s, R_IN*s, SHIFT*s
    t0, t1 = math.radians(cut), math.radians(-(cut_top if cut_top else cut))
    o0 = (cx + Ro*math.cos(t0), cy + Ro*math.sin(t0)); o1 = (cx + Ro*math.cos(t1), cy + Ro*math.sin(t1))
    def hit(t):  # ray from (cx,cy) at angle t hits the inner circle centred (cx+d, cy)
        ux, uy = math.cos(t), math.sin(t); b = -2*d*ux; c = d*d - Ri*Ri
        k = (-b + math.sqrt(b*b - 4*c))/2; return (cx + k*ux, cy + k*uy)
    i0, i1 = hit(t0), hit(t1)
    return f'M{f(o0)}A{Ro} {Ro} 0 1 1 {f(o1)}L{f(i1)}A{Ri} {Ri} 0 1 0 {f(i0)}Z'
def bevel(cx, cy, s, col, ct=None):
    # lighter crescent on the outer upper-left of the C (outer circle minus itself nudged down-right), clipped to the C
    Ro = R_OUT*s; k = 3.4*s; m = uid('bv'); q = uid('bm')
    return (f'<defs><clipPath id="{m}"><path d="{letter_c(cx, cy, s, CUT, ct)}"/></clipPath>'
            f'<mask id="{q}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><circle cx="{cx}" cy="{cy}" r="{Ro+1}" fill="#fff"/>'
            f'<circle cx="{cx+k:.2f}" cy="{cy+k:.2f}" r="{Ro+1}" fill="#000"/></mask></defs>'
            f'<g clip-path="url(#{m})"><rect x="0" y="0" width="120" height="120" fill="{col}" mask="url(#{q})"/></g>')
def C_shape(cx, cy, s, col, hi, ct=None):
    return f'<path d="{letter_c(cx, cy, s, CUT, ct)}" fill="{col}" stroke="{col}" stroke-width="{1.6*s}" stroke-linejoin="round"/>' + (bevel(cx, cy, s, hi, ct) if hi else '')
def dot(x, y, r, col=CORAL, hi=CORAL_HI):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>' +
            (f'<path d="M{x-r*.62:.2f} {y-r*.15:.2f}A{r*.7:.2f} {r*.7:.2f} 0 0 1 {x+r*.15:.2f} {y-r*.62:.2f}" fill="none" stroke="{hi}" stroke-width="{r*.28:.2f}" stroke-linecap="round"/>' if hi else ''))
# ---------------- Tutor mark ----------------
def tutor(c=INK, c_hi=INK_HI, ball=BRIGHT, shade=CYAN, rim=RIM, hi=WHITE, eye=INK, glint=WHITE, acc=CORAL, acc_hi=CORAL_HI):
    cx, cy = 59, 60
    bx = cx + SHIFT; br = R_IN - 6.5               # ball concentric with the C's inner curve, even gap all round
    m = uid('tb')
    s = C_shape(cx, cy, 1, c, c_hi)
    s += f'<defs><clipPath id="{m}"><circle cx="{bx}" cy="{cy}" r="{br}"/></clipPath></defs>'
    s += f'<g clip-path="url(#{m})"><circle cx="{bx}" cy="{cy}" r="{br}" fill="{shade}"/><circle cx="{bx-5.5}" cy="{cy-6}" r="{br}" fill="{ball}"/></g>'
    if rim: s += f'<path d="M{bx+br*math.cos(math.radians(8))-2.2:.2f} {cy+br*math.sin(math.radians(8))-.6:.2f}A{br-2.4} {br-2.4} 0 0 1 {bx+(br-2.4)*math.cos(math.radians(78)):.2f} {cy+(br-2.4)*math.sin(math.radians(78)):.2f}" fill="none" stroke="{rim}" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>'
    hx, hy = bx - br*.42, cy - br*.46
    s += f'<rect x="{hx-7}" y="{hy-3.3}" width="14" height="6.6" rx="3.3" transform="rotate(-42 {hx} {hy})" fill="{hi}"/>'
    s += f'<circle cx="{hx+9.5:.2f}" cy="{hy-6:.2f}" r="2" fill="{hi}"/>'
    for ex in (bx - 6, bx + 11):
        s += f'<rect x="{ex-4.2}" y="{cy-8.5}" width="8.4" height="17" rx="4.2" fill="{eye}"/>'
        if glint: s += f'<circle cx="{ex+1.2}" cy="{cy-4.6}" r="1.6" fill="{glint}"/>'
    s += dot(cx + R_OUT - 6.5, cy, 6.5, acc, acc_hi)
    return s
# ---------------- Cap C ----------------
def capc(c=CYAN, c_hi=CYAN_HI, cap=INK, cap_hi=INK_HI, under='#051B30', acc=CORAL, acc_hi=CORAL_HI, acc_lo=CORAL_LO, knock=WHITE):
    cx, cy, s = 57, 69, 0.86
    out = C_shape(cx, cy, s, c, c_hi, 76)   # the top end tucks under the board
    BX, BY, HW = 58, 33, 45; HH = HW*0.42; TILT = -6
    board = f'M{BX-HW} {BY}L{BX} {BY-HH:.2f}L{BX+HW} {BY}L{BX} {BY+HH:.2f}Z'
    band = f'M{BX-HW} {BY}L{BX} {BY+HH:.2f}L{BX+HW} {BY}L{BX+HW} {BY+4}L{BX} {BY+HH+4:.2f}L{BX-HW} {BY+4}Z'
    inset = f'M{BX-HW+7} {BY}L{BX} {BY-HH+3:.2f}L{BX+HW-7} {BY}'                     # light facet on the back edges
    g = f'<g transform="rotate({TILT} {BX} {BY})">'
    if knock: g += f'<path d="{band}" fill="{knock}" stroke="{knock}" stroke-width="11" stroke-linejoin="round"/>'
    g += f'<path d="{band}" fill="{under}" stroke="{under}" stroke-width="3" stroke-linejoin="round"/>'
    g += f'<path d="{board}" fill="{cap}" stroke="{cap}" stroke-width="3" stroke-linejoin="round"/>'
    if cap_hi: g += f'<path d="{inset}" fill="none" stroke="{cap_hi}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    # cord from the button to the right corner, then down beside the C's top end, ending on the opening's centre line
    tx = BX + HW - 3                                     # tassel hangs from the right corner, just outside the C's top end
    edge_y = BY + HH*(1 - (tx - BX)/HW) - 2
    g += f'<path d="M{BX} {BY} L{tx:.2f} {edge_y+1:.2f}" fill="none" stroke="{acc}" stroke-width="4" stroke-linecap="round"/>'
    g += '</g>'
    t = math.radians(TILT)
    ex = BX + (tx-BX)*math.cos(t) - (edge_y+1-BY)*math.sin(t); ey = BY + (tx-BX)*math.sin(t) + (edge_y+1-BY)*math.cos(t)
    g2 = f'<path d="M{ex:.2f} {ey:.2f} L{ex:.2f} {cy-15}" fill="none" stroke="{acc}" stroke-width="4" stroke-linecap="round"/>'
    w = 8
    g2 += f'<path d="M{ex-w/2:.2f} {cy-17} L{ex+w/2:.2f} {cy-17} L{ex+w/2+1.8:.2f} {cy-3} Q{ex:.2f} {cy+.5} {ex-w/2-1.8:.2f} {cy-3} Z" fill="{acc}" stroke="{acc}" stroke-width="1.5" stroke-linejoin="round"/>'
    if acc_lo: g2 += f'<rect x="{ex-w/2-.4:.2f}" y="{cy-17.5}" width="{w+.8}" height="3.4" rx="1.2" fill="{acc_lo}"/>'
    g2 += f'<line x1="{ex-1.5:.2f}" y1="{cy-12}" x2="{ex-2.2:.2f}" y2="{cy-4}" stroke="{acc_hi}" stroke-width="1.3" stroke-linecap="round"/>' if acc_hi else ''
    bx2 = BX; by2 = BY
    g2 += dot(bx2, by2, 4.6, acc, acc_hi)
    return out + g + g2
VAR = {
 'tutor': dict(light={}, dark=dict(c=WHITE, c_hi='#D9F7FD'), mono=dict(c=INK, c_hi=None, ball=INK, shade=INK, rim=None, hi=WHITE, eye=WHITE, glint=None, acc=INK, acc_hi=None)),
 'capc': dict(light={}, dark=dict(c=BRIGHT, c_hi='#7FDDF2', cap=WHITE, cap_hi='#D9F7FD', under='#9FB7C9', knock=INK), mono=dict(c=INK, c_hi=None, cap=INK, cap_hi=None, under=INK, acc=INK, acc_hi=None, acc_lo=None)),
}
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(fn, size, tile, pad=.13, **k):
    s = 1 - 2*pad
    return svg(f'<rect width="120" height="120" rx="27" fill="{tile}"/><g transform="translate({60-60*s:.2f} {60-60*s:.2f}) scale({s:.3f})">{fn(**k)}</g>', size)
def construction(cx, cy, s=1.0, ct=None):
    Ro, Ri, d = R_OUT*s, R_IN*s, SHIFT*s
    g = '<g fill="none" stroke="#FF6A45" stroke-width=".5" stroke-dasharray="2 2">'
    g += f'<circle cx="{cx}" cy="{cy}" r="{Ro}"/><circle cx="{cx+d}" cy="{cy}" r="{Ri}"/>'
    g += f'<line x1="2" y1="{cy}" x2="118" y2="{cy}"/><line x1="{cx}" y1="2" x2="{cx}" y2="118"/><line x1="{cx+d}" y1="2" x2="{cx+d}" y2="118"/>'
    for a in (CUT, -(ct or CUT)):
        t = math.radians(a); g += f'<line x1="{cx}" y1="{cy}" x2="{cx+60*math.cos(t):.1f}" y2="{cy+60*math.sin(t):.1f}"/>'
    return g + '</g>'
