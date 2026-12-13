# Cap C v5, on the same unit system as the tutor mark (u = 12 on a 120 grid).
#   C: outer radius 41, stroke 1.75u (21), centre (60, 69); bottom end round; opening faces right like the tutor
#   board: rhombus 2*46 wide (C outer diameter + u), depth 0.34 of width, centred over the C, tilted -6deg
#   board underside band u/3 (4) for thickness; white knock-out u/3 between cap and C (tutor uses u/2 at 2x scale)
#   cord u/3 wide, button r u/3; the cord runs to the point above the C's ring line and drops into the
#   opening on the C's ring line, where the tutor's coral dot sits
import math
INK, CYAN, BRIGHT, CORAL, WHITE, INK2 = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF', '#051B30'
U = 12; CX, CY = 60, 69; RO = 41; SW = 21; RC = RO - SW/2
f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
def P(a, r): t = math.radians(a); return CX + r*math.cos(t), CY + r*math.sin(t)
def arcstroke(a0, a1, r):
    lg = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{f(P(a0, r))}A{r} {r} 0 {lg} 1 {f(P(a1, r))}'
BX, BY, HW = 60, 30, 44; HH = HW*0.42; TILT = -6; TH = U/3; KO = U/3
def capc(body=CYAN, cap=INK, under=INK2, tas=CORAL, knock=WHITE):
    s = f'<path d="{arcstroke(40, 236, RC)}" fill="none" stroke="{body}" stroke-width="{SW}" stroke-linecap="round"/>'
    g = f'<g transform="rotate({TILT} {BX} {BY})">'
    board = f'M{BX-HW} {BY}L{BX} {BY-HH:.2f}L{BX+HW} {BY}L{BX} {BY+HH:.2f}Z'
    band = f'M{BX-HW} {BY}L{BX} {BY+HH:.2f}L{BX+HW} {BY}L{BX+HW} {BY+TH}L{BX} {BY+HH+TH:.2f}L{BX-HW} {BY+TH}Z'
    if knock: g += f'<path d="{band}" fill="{knock}" stroke="{knock}" stroke-width="{2*KO+3}" stroke-linejoin="round"/>'
    g += f'<path d="{band}" fill="{under}" stroke="{under}" stroke-width="3" stroke-linejoin="round"/>'
    g += f'<path d="{board}" fill="{cap}" stroke="{cap}" stroke-width="3" stroke-linejoin="round"/>'
    g += '</g>'
    # cord: button at board centre -> point on the board above the tassel line -> straight down
    tx = CX + RC                                   # the C's ring line at 0deg: same spot as the tutor's dot
    t = math.radians(TILT)
    rot = lambda x, y: (BX + (x-BX)*math.cos(t) - (y-BY)*math.sin(t), BY + (x-BX)*math.sin(t) + (y-BY)*math.cos(t))
    bxy = rot(BX, BY); edge_y = BY + HH*(1 - (tx - BX)/HW)  # front-right edge of the board at x = tx (pre-rotation)
    exy = rot(tx, edge_y - 2)
    g2 = f'<path d="M{f(bxy)} L{f(exy)} L{exy[0]:.2f} {CY-17:.2f}" fill="none" stroke="{tas}" stroke-width="{U/3}" stroke-linecap="round" stroke-linejoin="round"/>'
    g2 += f'<circle cx="{bxy[0]:.2f}" cy="{bxy[1]:.2f}" r="{U/3}" fill="{tas}"/>'
    w = U*0.62; x = exy[0]
    g2 += f'<path d="M{x-w/2:.2f} {CY-19} L{x+w/2:.2f} {CY-19} L{x+w/2+1.6:.2f} {CY-6} Q{x:.2f} {CY-2} {x-w/2-1.6:.2f} {CY-6} Z" fill="{tas}" stroke="{tas}" stroke-width="1.5" stroke-linejoin="round"/>'
    return s + g + g2
def construction():
    g = '<g fill="none" stroke="#FF6A45" stroke-width=".5" stroke-dasharray="2 2">'
    for r in (RO, RC, RO - SW): g += f'<circle cx="{CX}" cy="{CY}" r="{r}"/>'
    g += f'<line x1="{CX}" y1="2" x2="{CX}" y2="118"/><line x1="2" y1="{CY}" x2="118" y2="{CY}"/><line x1="{CX+RC}" y1="2" x2="{CX+RC}" y2="118"/>'
    g += f'<line x1="2" y1="{BY}" x2="118" y2="{BY}"/></g>'
    t = '<g font-family="system-ui,sans-serif" font-size="4.2" fill="#0A2742">'
    t += f'<text x="{CX-RO}" y="{CY+RO+6}">C outer r41, stroke 21</text><text x="{CX+RC+2}" y="114">tassel = ring line</text><text x="4" y="{BY-3}">board centre</text></g>'
    return g + t
VARIANTS = dict(light={}, dark=dict(body=BRIGHT, cap=WHITE, under='#B9CCDA', knock=INK), mono=dict(body=INK, cap=INK, under=INK, tas=INK),
                reverse=dict(body=WHITE, cap=INK, under=INK2, tas=CORAL, knock=CYAN))
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(size, tile, pad=.13, **k):
    s = 1 - 2*pad
    return svg(f'<rect width="120" height="120" rx="27" fill="{tile}"/><g transform="translate({60-60*s:.2f} {60-60*s+1:.2f}) scale({s:.3f})">{capc(**k)}</g>', size)
