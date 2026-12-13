# Logo v13: eight different directions, each modelled on how a top brand builds its mark.
import math
INK, CYAN, BRIGHT, PALE, CORAL, AMBER, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#8FE0F2', '#FF6A45', '#FFB020', '#FFFFFF'
def P(a, r, cx=60, cy=60): t = math.radians(a); return cx + r*math.cos(t), cy + r*math.sin(t)
def arc(a0, a1, r, cx=60, cy=60, sweep=1):
    (x0, y0), (x1, y1) = P(a0, r, cx, cy), P(a1, r, cx, cy)
    d = (a1 - a0) % 360 if sweep else (a0 - a1) % 360
    return f'M{x0:.2f} {y0:.2f}A{r} {r} 0 {1 if d > 180 else 0} {sweep} {x1:.2f} {y1:.2f}'
def st(d, c, w, cap='round'): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
def star4(x, y, r, c):   # soft 4-point sparkle
    k = r*.28
    return f'<path d="M{x} {y-r}Q{x+k} {y-k} {x+r} {y}Q{x+k} {y+k} {x} {y+r}Q{x-k} {y+k} {x-r} {y}Q{x-k} {y-k} {x} {y-r}Z" fill="{c}"/>'
# 1 Checkmark C (Nike / Airbnb: one gesture that means something). The C's stroke finishes as a tick: "got in".
def check_c(c=CYAN, acc=CORAL, bg=None):
    # a C with a tick sitting in its opening; the tick's long stroke breaks out above the C: "you're in".
    x0, y0 = P(-42, 33, 54, 60); x1, y1 = P(42, 33, 54, 60)
    s = st(f'M{x0:.2f} {y0:.2f}A33 33 0 1 0 {x1:.2f} {y1:.2f}', c, 15)
    return s + st('M66 60L78 72L104 34', acc, 13)
# 2 Segment C (Google / Slack: one shape, several colours). Four parts of the journey: SAT, list, essays, apply.
def segment_c(cols=(CYAN, INK, CORAL, AMBER), bg=None):
    s = ''; spans = [(-45, 15), (25, 105), (115, 195), (205, 270)]
    spans = [(205, 262), (115, 195), (25, 105), (-48, 15)]
    for (a0, a1), col in zip(spans, cols):
        s += st(arc(a0, a1, 34), col, 16)
    return s
# 3 Serif monogram (Ivy League seals, Notion, The New York Times: heritage letterform). Premium, collegiate.
def serif_c(c=WHITE, acc=CORAL, bg=None):
    return (f'<text x="57" y="88" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="92" fill="{c}" '
            f'style="font-variation-settings:\'SOFT\' 50,\'WONK\' 1">C</text>' + star4(91, 62, 9, acc))
# 4 Pennant (college sport pennants: instantly says "college"). White C on a cyan pennant, coral tip.
def pennant(c=CYAN, letter=WHITE, acc=CORAL, pole=INK, bg=None):
    s = f'<path d="M28 30L104 56Q108 60 104 64L28 90Z" fill="{c}" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
    s += f'<path d="M96 55.5L104 58.5Q107 60 104 61.5L96 64.5Z" fill="{acc}"/>'
    s += st('M24 24L24 100', pole, 7)
    x0, y0 = P(-48, 14, 55, 60); x1, y1 = P(48, 14, 55, 60)
    return s + st(f'M{x0:.2f} {y0:.2f}A14 14 0 1 0 {x1:.2f} {y1:.2f}', letter, 9)
# 5 Modern crest (Harvard/Yale crests made modern, like Duolingo's simple badges). Shield + C + star.
def crest(c=INK, ring=BRIGHT, acc=CORAL, bg=None):
    s = f'<path d="M60 12L98 25V57Q98 89 60 108Q22 89 22 57V25Z" fill="{c}" stroke="{c}" stroke-width="6" stroke-linejoin="round"/>'
    x0, y0 = P(-45, 20, 60, 62); x1, y1 = P(45, 20, 60, 62)
    return s + st(f'M{x0:.2f} {y0:.2f}A20 20 0 1 0 {x1:.2f} {y1:.2f}', ring, 11) + star4(60, 29, 8, acc)
# 6 Striped C (IBM / AT&T: horizontal bands give a confident, engineered look). Bands = rising score lines.
def striped_c(c=CYAN, acc=CORAL, bg=WHITE):
    s = st(arc(-42, 222, 32) if False else f'M{P(-42,32)[0]:.2f} {P(-42,32)[1]:.2f}A32 32 0 1 0 {P(42,32)[0]:.2f} {P(42,32)[1]:.2f}', c, 22, 'butt')
    for y in (39, 52.5, 66, 79.5):
        s += f'<rect x="10" y="{y}" width="100" height="3.2" fill="{bg}"/>'
    return s + f'<rect x="86" y="83" width="14" height="10" rx="2" fill="{acc}"/>'
# 7 North star C (Starbucks/Airbnb "aspiration" marks). A C ring holding a coral star in its opening: aim high.
def star_c(c=CYAN, acc=CORAL, bg=None):
    x0, y0 = P(-35, 32); x1, y1 = P(35, 32)
    return st(f'M{x0:.2f} {y0:.2f}A32 32 0 1 0 {x1:.2f} {y1:.2f}', c, 16) + star4(89, 60, 14, acc)
# 8 Folded ribbon C (Instagram/Firefox-style richer marks, still flat). Two tones meet in a fold, like a diploma ribbon.
def ribbon_c(c1=CYAN, c2=BRIGHT, shade='#036C8C', acc=CORAL, bg=None):
    s = st(arc(180, 315, 32, sweep=1), c2, 18, 'butt')          # upper half (lighter)
    s += st(arc(180, 45, 32, sweep=0), c1, 18, 'butt')           # lower half
    s += f'<path d="M19 60L37 60L28 70Z" fill="{shade}"/>'          # fold
    x, y = P(315, 32); s += f'<circle cx="{x:.2f}" cy="{y:.2f}" r="9" fill="{c2}"/>'
    x, y = P(45, 32); s += f'<path d="M{x-9:.2f} {y-6:.2f}L{x+10:.2f} {y+1:.2f}L{x+2:.2f} {y+6:.2f}L{x+8:.2f} {y+14:.2f}L{x-6:.2f} {y+8:.2f}Z" fill="{c1}"/>'
    return s
def tile(inner, size, bg=WHITE, r=.225, border=None):
    b = f' stroke="{border}" stroke-width="1"' if border else ''
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block"><rect x=".5" y=".5" width="119" height="119" rx="{120*r}" fill="{bg}"{b}/>{inner}</svg>'
