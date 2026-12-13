# Tutor logo v5: one proportion system. Unit u = ring stroke = 12 on a 120 grid.
#   outer ring radius 50 (diameter 100) | ring stroke u | ring centreline 44 | gap ring->ball u/2 = 6
#   ball radius 32 (ball/outer = 0.64, near golden) | all circles concentric, so the gap is the same all round
#   opening 56deg facing right; coral dot (diameter u) sits on the ring centreline in the middle of the
#   opening, gaps to both ends equal (~0.8u): it is the C's next point, and echoes the i-dot of the wordmark
#   eyes: capsules u*2/3 wide x 4/3 u tall (8 x 16), centres 18 apart, nudged 3 right toward the dot
#   depth: one flat crescent shade (shade circle offset u/2 down-right) + one capsule highlight on the 45deg axis
import math
INK, CYAN, BRIGHT, CORAL, WHITE = '#0A2742', '#0596BC', '#22B8DA', '#FF6A45', '#FFFFFF'
U = 12; CX = 61; CY = 60                    # +1 optical shift right (the opening lightens the right side)
RO = 50; RC = RO - U/2; RB = RC - U/2 - U/2  # 44, 32
OPEN = 56
f = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
def P(a, r): t = math.radians(a); return CX + r*math.cos(t), CY + r*math.sin(t)
def arcstroke(a0, a1, r):
    lg = 1 if (a1 - a0) % 360 > 180 else 0
    return f'M{f(P(a0, r))}A{r} {r} 0 {lg} 1 {f(P(a1, r))}'
_n = [0]
def uid(): _n[0] += 1; return f't5_{_n[0]}'
def tutor(ring_c=INK, ball=BRIGHT, shade=CYAN, hi=WHITE, eye=INK, dot=CORAL):
    m = uid()
    s = f'<path d="{arcstroke(OPEN/2, 360 - OPEN/2, RC)}" fill="none" stroke="{ring_c}" stroke-width="{U}" stroke-linecap="round"/>'
    d = P(0, RC); s += f'<circle cx="{d[0]:.2f}" cy="{d[1]:.2f}" r="{U/2}" fill="{dot}"/>'
    s += f'<defs><clipPath id="{m}"><circle cx="{CX}" cy="{CY}" r="{RB}"/></clipPath></defs>'
    s += f'<g clip-path="url(#{m})"><circle cx="{CX}" cy="{CY}" r="{RB}" fill="{shade}"/><circle cx="{CX-U/2}" cy="{CY-U/2}" r="{RB}" fill="{ball}"/></g>'
    hx, hy = P(225, RB*0.56)
    s += f'<rect x="{hx-7:.2f}" y="{hy-3.4:.2f}" width="14" height="6.8" rx="3.4" transform="rotate(-45 {hx:.2f} {hy:.2f})" fill="{hi}"/>'
    for ex in (CX + 3 - 9, CX + 3 + 9):
        s += f'<rect x="{ex-4}" y="{CY-8}" width="8" height="16" rx="4" fill="{eye}"/>'
    return s
def construction():
    g = '<g fill="none" stroke="#FF6A45" stroke-width=".5" stroke-dasharray="2 2" opacity=".9">'
    for r in (RO, RC, RO - U, RB): g += f'<circle cx="{CX}" cy="{CY}" r="{r}"/>'
    g += f'<line x1="{CX}" y1="2" x2="{CX}" y2="118"/><line x1="2" y1="{CY}" x2="118" y2="{CY}"/>'
    for a in (OPEN/2, -OPEN/2): g += f'<line x1="{CX}" y1="{CY}" x2="{f(P(a, 58)).split()[0]}" y2="{f(P(a, 58)).split()[1]}"/>'
    g += '</g>'
    t = '<g font-family="system-ui,sans-serif" font-size="4.2" fill="#0A2742">'
    t += f'<text x="{CX-RO+1}" y="{CY-RO-2}">outer r50</text><text x="{CX+8}" y="{CY+RB+4.5}">ball r32</text>'
    t += f'<text x="{CX-RO-1}" y="{CY+4}" transform="rotate(-90 {CX-RO-1} {CY+4})">stroke 12</text>'
    t += f'<text x="{CX+40}" y="{CY-24}">56°</text></g>'
    return g + t
VARIANTS = dict(light={}, dark=dict(ring_c=WHITE), mono=dict(ring_c=INK, ball=INK, shade=INK, hi=WHITE, eye=WHITE, dot=INK),
                reverse=dict(ring_c=WHITE, ball=WHITE, shade='#D9F7FD', hi=BRIGHT, eye=INK, dot=INK))
def svg(inner, size, vb='0 0 120 120'): return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(size, tile, pad=.14, **k):
    s = 1 - 2*pad
    return svg(f'<rect width="120" height="120" rx="27" fill="{tile}"/><g transform="translate({60-60*s:.2f} {60-60*s:.2f}) scale({s:.3f})">{tutor(**k)}</g>', size)
def eyes_mood(m, eye=INK):
    x1, x2, y = CX + 3 - 9, CX + 3 + 9, CY
    if m == 'happy':
        return ''.join(f'<path d="M{x-5.5} {y+3} Q{x} {y-7} {x+5.5} {y+3}" fill="none" stroke="{eye}" stroke-width="4.6" stroke-linecap="round"/>' for x in (x1, x2))
    if m == 'thinking':
        return ''.join(f'<rect x="{x-4+3}" y="{y-12}" width="8" height="13" rx="4" fill="{eye}"/>' for x in (x1, x2))
    if m == 'wow':
        return ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="{eye}"/>' for x in (x1, x2))
    if m == 'focused':
        return ''.join(f'<rect x="{x-4}" y="{y-3}" width="8" height="9" rx="4" fill="{eye}"/>' for x in (x1, x2))
    return ''
def tutor_mood(m, **k):
    if m == 'calm': return tutor(**k)
    base = tutor(**{**k, 'eye': 'none'})
    return base.replace('fill="none"/>', 'fill="none"/>', 1) + eyes_mood(m)
