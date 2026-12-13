# Logo v11, from Daler's references (OnePrep, Spotify, Linus, Acely):
# one bold flat glyph, one colour, on one solid tile; friendly chunky geometry; letter = mascot (Linus).
import math
INK, CYAN, DEEP, CORAL, WHITE = '#0A2742', '#0596BC', '#06354F', '#FF6A45', '#FFFFFF'
def arc(cx, cy, r, a0, a1):
    p = lambda a: (cx + r*math.cos(math.radians(a)), cy + r*math.sin(math.radians(a)))
    (x0, y0), (x1, y1) = p(a0), p(a1); large = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{x0:.2f} {y0:.2f}A{r} {r} 0 {large} 1 {x1:.2f} {y1:.2f}'
def pill(x, y, w, h, c): return f'<rect x="{x-w/2:.2f}" y="{y-h/2:.2f}" width="{w}" height="{h}" rx="{w/2}" fill="{c}"/>'
# A: Cal-C. Chunky round-ended C; Cal's two pill eyes live in the counter, looking out of the opening.
def cal_c(c=WHITE, eye=INK, open_deg=50, look=3, bg=None):
    s = f'<path d="{arc(60, 60, 33, open_deg, 360-open_deg)}" fill="none" stroke="{c}" stroke-width="24" stroke-linecap="round"/>'
    s += pill(53.5+look, 60, 8.5, 18, eye) + pill(67+look, 60, 8.5, 18, eye)
    return s
# B: Linus-style. The C's top end is the head: two ring eyes on short stalks, like Linus's L.
def head_c(c=WHITE, eye=INK, bg=CYAN):
    s = f'<path d="{arc(56, 66, 31, 40, 302)}" fill="none" stroke="{c}" stroke-width="24" stroke-linecap="round"/>'
    hx, hy = 56 + 31*math.cos(math.radians(302)), 66 + 31*math.sin(math.radians(302))
    for ex in (hx - 9, hx + 9):
        ey = hy - 22
        s += f'<line x1="{ex:.2f}" y1="{hy:.2f}" x2="{ex:.2f}" y2="{ey:.2f}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
        s += f'<circle cx="{ex:.2f}" cy="{ey:.2f}" r="8.5" fill="{c}"/><circle cx="{ex+1.5:.2f}" cy="{ey:.2f}" r="3.6" fill="{bg}"/>'
    return s
def tile(inner, size, bg=CYAN, r=.225):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block"><rect width="120" height="120" rx="{120*r}" fill="{bg}"/>{inner}</svg>'
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" style="display:block;overflow:visible">{inner}</svg>'
