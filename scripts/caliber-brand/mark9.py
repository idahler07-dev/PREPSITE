# Logo v9: Daler's ball+C+cap logo, improved. The ball uses Cal's own glass (same gradient and reflections as the tutor,
# minus the small right-hand glint), the C is big and centred, the cap is cleaner, and there is a flat small-size version.
import math, re
from mark7 import cal as _cal
INK, EDGE, CORAL, CORAL_D = '#0A2742', '#051A2E', '#FF6A45', '#E0571F'
GLINT = re.compile(r'<ellipse cx="107" cy="58"[^>]*/>')
_n = [0]
def uid(): _n[0] += 1; return f'q9{_n[0]}'
def glass(eye=False):
    s = GLINT.sub('', _cal(0, 0))
    if not eye: s = re.sub(r'<g fill="none" stroke="[^"]+" stroke-linecap="round" stroke-width="12.36">.*?</g>', '', s, flags=re.S)
    return s
def c_arc(cx=80, cy=88, r=25, open_deg=46):
    a = math.radians(open_deg)
    x0, y0 = cx + r*math.cos(a), cy - r*math.sin(a); x1, y1 = cx + r*math.cos(a), cy + r*math.sin(a)
    return f'M{x0:.2f} {y0:.2f}A{r} {r} 0 1 0 {x1:.2f} {y1:.2f}'
def cap(top=INK, edge=EDGE, acc=CORAL, acc_d=CORAL_D, small=False):
    BX, BY, HW, HH, E, T = 80, 30, 45, 13.5, 5.5, -9
    L, Tp, R, B = (BX-HW, BY), (BX, BY-HH), (BX+HW, BY), (BX, BY+HH)
    p = lambda pts: 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + 'Z'
    skull = f'M{BX-23} {BY+3}L{BX-21} {BY+17}Q{BX} {BY+27} {BX+21} {BY+17}L{BX+23} {BY+3}Z'
    s = f'<g transform="rotate({T} {BX} {BY})" stroke-linejoin="round">'
    s += f'<path d="{skull}" fill="{edge}"/>'
    s += f'<path d="{p([L, B, R, (R[0], R[1]+E), (B[0], B[1]+E), (L[0], L[1]+E)])}" fill="{edge}" stroke="{edge}" stroke-width="2"/>'
    s += f'<path d="{p([L, Tp, R, B])}" fill="{top}" stroke="{top}" stroke-width="2"/>'
    if not small:
        cw = 4.2; tx = R[0] - 7; ty = BY + 2.2
        s += f'<path d="M{BX} {BY}L{tx} {ty}L{tx} {BY+30}" fill="none" stroke="{acc}" stroke-width="{cw}" stroke-linecap="round" stroke-linejoin="round"/>'
        s += f'<path d="M{tx-4.2} {BY+28}h8.4l2.2 12q.3 1.8-1.5 1.8h-9.8q-1.8 0-1.5-1.8z" fill="{acc}"/>'
        s += f'<rect x="{tx-4.8}" y="{BY+27}" width="9.6" height="4" rx="2" fill="{acc_d}"/>'
        s += f'<circle cx="{BX}" cy="{BY}" r="5" fill="{acc}"/>'
    return s + '</g>'
VB = '14 2 132 132'
def mark(c=INK):
    """Full logo: glass ball, centred ink C, cap with cord and tassel. Use at 40px and up."""
    s = glass()
    # the C goes between the ball body and its reflections, so the glass sits over it like Cal's eyes
    i = s.find('<ellipse cx="64" cy="54"')
    s = s[:i] + f'<path d="{c_arc()}" fill="none" stroke="{c}" stroke-width="15" stroke-linecap="round"/>' + s[i:]
    return s + cap()
def mark_flat(ball='#22B8DA', shade='#0596BC', c=INK, with_cap=True):
    """Flat small-size version (32px and below): one cyan ball with a lower shade, the C, and a cap with no tassel."""
    m = uid()
    s = (f'<defs><clipPath id="{m}"><circle cx="80" cy="80" r="52"/></clipPath></defs><g clip-path="url(#{m})">'
         f'<circle cx="80" cy="80" r="52" fill="{shade}"/><circle cx="74" cy="72" r="52" fill="{ball}"/></g>'
         f'<path d="{c_arc()}" fill="none" stroke="{c}" stroke-width="17" stroke-linecap="round"/>')
    return s + (cap(small=True) if with_cap else '')
def svg(inner, size, vb=VB): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
