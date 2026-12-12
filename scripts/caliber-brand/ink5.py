# Ink-eye glass tutor v3 ("master"): planned transition, crisp reflections, tuned C. viewBox 0 0 160 160.
# Transition plan (8 s loop, fractions of D):
#  .00-.30 idle: glance up-left, glance down-right, back; blink .285-.305
#  .32-.36 anticipation: eyes squash, body dips
#  .36-.43 eyes slide straight out to the rim and bend into ( ) brackets, thinning 11 -> 7
#  .43-.51 left bracket wraps over the top to 320deg, right bracket slides down to meet it at 100deg = one C; spin eases in
#  .51-.69 C spins (2 turns total, ease in-out .43-.77)
#  .69-.77 C splits back into ( ) as the spin eases out, landing exactly where it formed
#  .77-.83 brackets slide back in and straighten into eyes, with a tall overshoot
#  .86-.95 happy arcs + hop with landing squash; .97 back to calm
import itertools, math
_n = itertools.count()
def uid(): return f'k{next(_n)}'
CX, CY, R = 80, 80, 52
RC, CW = 41, 7          # C radius and thickness: outer edge 44.5, leaves 7.5 of clear glass to the rim
EW = 13                 # eye pill width
D = 8
PAL = {
    'cyan': dict(edge='#0596BC', e2='#22B8DA', mid='#86E1F3', soft='#D9F7FD', core='#FFFFFF', caustic='#E6FFFA', rim='#047C9E', shadow='#05789A', ink='#0A2742', inkglow='#0596BC'),
    'cobalt': dict(edge='#2447D6', e2='#4F78F2', mid='#9DB8FF', soft='#DCE7FF', core='#FFFFFF', caustic='#C8F1FF', rim='#1C37B0', shadow='#1A34A8', ink='#0E1748', inkglow='#2447D6'),
    'aqua':   dict(edge='#0E83B8', e2='#2FA9DB', mid='#8ED6F2', soft='#DDF4FC', core='#FFFFFF', caustic='#D4FFF6', rim='#0A6A99', shadow='#0A6A99', ink='#0B2A4A', inkglow='#0E83B8'),
    'iris':   dict(edge='#5A3FD9', e2='#7D63F0', mid='#BBAEFF', soft='#E9E4FF', core='#FFFFFF', caustic='#FFD9F0', rim='#4630B5', shadow='#4630B5', ink='#1E1253', inkglow='#5A3FD9'),
}
def blur(sd):
    i = uid(); return i, f'<filter id="{i}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="210"><feGaussianBlur stdDeviation="{sd}"/></filter>'
def pt(a, r=RC):
    t = math.radians(a); return (CX + r*math.cos(t), CY + r*math.sin(t))
f2 = lambda p: f'{p[0]:.2f} {p[1]:.2f}'
def seg(a0, a1, r=RC):
    t0, t1 = math.radians(a0), math.radians(a1); k = 4/3*math.tan((t1-t0)/4)*r
    p0, p3 = pt(a0, r), pt(a1, r)
    c1 = (p0[0] - k*math.sin(t0), p0[1] + k*math.cos(t0)); c2 = (p3[0] + k*math.sin(t1), p3[1] - k*math.cos(t1))
    return f'C{f2(c1)} {f2(c2)} {f2(p3)}'
def arc(a0, a1):  # two cubics, M C C
    m = (a0 + a1)/2; return f'M{f2(pt(a0))} {seg(a0, m)} {seg(m, a1)}'
def vline(x, y0, y1):  # straight pill in the same M C C shape
    p = lambda f: y0 + (y1-y0)*f
    return f'M{x} {y0} C{x} {p(1/6):.2f} {x} {p(2/6):.2f} {x} {p(.5):.2f} C{x} {p(4/6):.2f} {x} {p(5/6):.2f} {x} {y1}'
def hap(x):
    return f'M{x-9} 85 C{x-8} 79 {x-5.5} 75.5 {x} 75.5 C{x+5.5} 75.5 {x+8} 79 {x+9} 85'
RC, CW = 34, 14   # logo-proportioned C: stroke ~ half the radius, 105deg mouth on the right
GAP = 52.5
def arcr(a0, a1, r):
    m = (a0 + a1)/2; return f'M{f2(pt(a0, r))} {seg(a0, m, r)} {seg(m, a1, r)}'
# Path A = left eye -> top half; path B = right eye -> bottom half. Mirror images about the horizontal axis.
A = dict(E=vline(64, 86, 74), B=vline(64, 80.5, 79.5), T=vline(64, 88.5, 71.5), N=vline(72, 85, 75),
         D=arcr(180, 360, 2.2), Q=arcr(180, 360, 1.4), R=arcr(180, 360, RC+2), RR=arcr(180, 360, RC), C=arcr(180, 360-GAP, RC), H=hap(64))
Bp = dict(E=vline(96, 86, 74), B=vline(96, 80.5, 79.5), T=vline(96, 88.5, 71.5), N=vline(88, 85, 75),
          D=arcr(180, 0, 2.2), Q=arcr(180, 0, 1.4), R=arcr(180, 0, RC+2), RR=arcr(180, 0, RC), C=arcr(180, GAP, RC), H=hap(96))
# (time, key, width)
SEQ = [(0, 'E', EW), (.20, 'E', EW), (.21, 'B', EW), (.22, 'E', EW), (.30, 'E', EW),
       (.36, 'N', 14), (.40, 'D', 17),                             # eyes drift together and melt into one drop
       (.47, 'R', 12), (.51, 'RR', CW), (.555, 'C', CW),           # drop blooms into a ring (soft overshoot), mouth opens
       (.73, 'C', CW), (.775, 'RR', CW), (.82, 'D', 17),           # mouth closes, ring draws back into the drop
       (.86, 'N', 14), (.885, 'T', 12), (.905, 'E', EW),           # drop parts into two eyes, small tall overshoot
       (.92, 'H', 8), (.96, 'H', 8), (.985, 'E', EW), (1, 'E', EW)]
EASE = '.4 0 .2 1'
def anim(attr, vals, times, splines=None, kind=None):
    sp = splines or [EASE]*(len(times)-1)
    tag = 'animateTransform' if kind else 'animate'
    ty = f' type="{kind}"' if kind else ''
    return (f'<{tag} attributeName="{attr}"{ty} dur="{D}s" repeatCount="indefinite" calcMode="spline" '
            f'keyTimes="{";".join(f"{t:g}" for t in times)}" keySplines="{";".join(sp)}" values="{";".join(vals)}"/>')
# ---------- glass ----------
def glass_back(p):
    b, s, fr = uid(), uid(), uid(); fb, ffb = blur(3)
    return (f'<defs>{ffb}'
            f'<radialGradient id="{s}"><stop offset="0" stop-color="{p["shadow"]}" stop-opacity=".34"/><stop offset=".55" stop-color="{p["shadow"]}" stop-opacity=".12"/><stop offset="1" stop-color="{p["shadow"]}" stop-opacity="0"/></radialGradient>'
            f'<radialGradient id="{b}" cx="50%" cy="80%" r="88%" fx="50%" fy="96%"><stop offset="0" stop-color="{p["core"]}"/><stop offset=".28" stop-color="{p["soft"]}"/><stop offset=".58" stop-color="{p["mid"]}"/><stop offset=".84" stop-color="{p["e2"]}"/><stop offset="1" stop-color="{p["edge"]}"/></radialGradient>'
            f'<radialGradient id="{fr}"><stop offset=".8" stop-color="{p["edge"]}" stop-opacity="0"/><stop offset="1" stop-color="{p["edge"]}" stop-opacity=".35"/></radialGradient></defs>'
            f'<ellipse class="shadow" cx="{CX}" cy="{CY+R+9}" rx="40" ry="7" fill="url(#{s})"/>'
            f'<circle cx="{CX}" cy="{CY}" r="{R}" fill="url(#{b})"/>'
            f'<circle cx="{CX}" cy="{CY}" r="{R}" fill="url(#{fr})"/>'
            f'<ellipse cx="{CX}" cy="{CY+31}" rx="26" ry="11" fill="#fff" opacity=".75" filter="url(#{fb})"/>')
def crescent(r_out, dx, dy, r_in, fill, op, sd):
    m = uid(); fi, ff = blur(sd)
    return (f'<defs>{ff}<mask id="{m}" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160">'
            f'<circle cx="{CX}" cy="{CY}" r="{r_out}" fill="#fff"/><circle cx="{CX+dx}" cy="{CY+dy}" r="{r_in}" fill="#000"/></mask></defs>'
            f'<g filter="url(#{fi})"><rect x="0" y="0" width="160" height="160" fill="{fill}" opacity="{op}" mask="url(#{m})"/></g>')
def glass_front(p):
    g1, g2 = uid(), uid(); fd, ffd = blur(.45)
    top = (f'<defs><linearGradient id="{g1}" x1="30" y1="28" x2="105" y2="95" gradientUnits="userSpaceOnUse">'
           f'<stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>'
           f'<linearGradient id="{g2}" x1="120" y1="130" x2="60" y2="70" gradientUnits="userSpaceOnUse">'
           f'<stop offset="0" stop-color="{p["caustic"]}" stop-opacity="1"/><stop offset=".5" stop-color="{p["caustic"]}" stop-opacity=".5"/><stop offset=".8" stop-color="{p["caustic"]}" stop-opacity="0"/></linearGradient>{ffd}</defs>')
    return (top
            + crescent(49, 4, 5, 48.6, f'url(#{g1})', .6, .6)      # window crescent along the top-left
            + crescent(49.5, -2.6, -3.4, 49.2, f'url(#{g2})', .45, 1)         # bounce light inside the bottom-right edge
            + f'<ellipse cx="58" cy="48.5" rx="5.5" ry="2.7" transform="rotate(-38 58 48.5)" fill="#fff" opacity=".85" filter="url(#{fd})"/>'
            + f'<circle cx="{CX}" cy="{CY}" r="{R-.5}" fill="none" stroke="{p["rim"]}" stroke-opacity=".55" stroke-width="1"/>')
def ink_tex():
    i = uid()
    return i, (f'<filter id="{i}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="210">'
               f'<feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="3" result="n"/>'
               f'<feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G" result="d"/>'
               f'<feTurbulence type="fractalNoise" baseFrequency=".045 .14" numOctaves="2" seed="11" result="g"/>'
               f'<feColorMatrix in="g" type="matrix" values="0 0 0 0 .22  0 0 0 0 .34  0 0 0 0 .78  1.4 0 0 0 -.82" result="w"/>'
               f'<feComposite in="w" in2="d" operator="in" result="wi"/>'
               f'<feMerge><feMergeNode in="d"/><feMergeNode in="wi"/></feMerge></filter>')
def ink_wrap(inner, p):
    g, gf = blur(2.2); s, sf = blur(2.8); t, tf_ = ink_tex(); h = uid()
    return (f'<defs>{gf}{sf}{tf_}</defs>'
            f'<use href="#{h}" transform="translate(1.4 3.6)" opacity=".22" filter="url(#{s})"/>'
            f'<g id="{h}" fill="none" stroke="{p["ink"]}" stroke-linecap="round" stroke-linejoin="round">{inner}</g>'
            f'<use href="#{h}" opacity=".18" filter="url(#{g})"/>')
L, Rr = A, Bp
def live(pal='cyan'):
    p = PAL[pal]; t = [x[0] for x in SEQ]
    def path(P):
        return (f'<path d="{P["E"]}" stroke-width="{EW}">' + anim('d', [P[k] for _, k, _ in SEQ], t)
                + anim('stroke-width', [str(w) for *_, w in SEQ], t) + '</path>')
    ink = path(L) + path(Rr)
    lt = [0, .03, .07, .12, .155, .19, .26, .29, 1]
    look_t = anim('transform', ['0 0', '0 0', '-7 -8', '-7 -8', '7 6', '7 6', '0 0', '0 0', '0 0'], lt, kind='translate')
    look_s = anim('transform', ['1 1', '1 1', '.93 .87', '.93 .87', '.93 .89', '.93 .89', '1 1', '1 1', '1 1'], lt, kind='scale')
    rot = anim('transform', [f'0 {CX} {CY}', f'0 {CX} {CY}', f'720 {CX} {CY}', f'720 {CX} {CY}'], [0, .51, .775, 1],
               splines=[EASE, '.6 0 .4 1', EASE], kind='rotate')
    body = anim('transform', ['0 0', '0 0', '0 1.8', '0 -1', '0 0', '0 0', '0 -9', '0 0', '0 -2.5', '0 0', '0 0'],
                [0, .38, .40, .46, .51, .905, .935, .962, .975, .988, 1], kind='translate')
    sq = anim('transform', ['1 1', '1 1', '1.035 .965', '.985 1.02', '1 1', '1 1', '1.05 .94', '1 1', '1 1'],
              [0, .38, .40, .46, .51, .955, .964, .98, 1], kind='scale')
    bob = ('<animateTransform attributeName="transform" type="translate" dur="2s" repeatCount="indefinite" calcMode="spline" '
           'keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="0 0;0 -2.2;0 0"/>')
    tilt = anim('transform', [f'0 {CX} {CY+R}', f'0 {CX} {CY+R}', f'-4 {CX} {CY+R}', f'-4 {CX} {CY+R}', f'3.5 {CX} {CY+R}', f'3.5 {CX} {CY+R}', f'0 {CX} {CY+R}', f'0 {CX} {CY+R}', f'0 {CX} {CY+R}'], lt, kind='rotate')
    inner = f'<g>{look_t}<g transform="translate({CX} {CY})"><g>{look_s}<g transform="translate({-CX} {-CY})"><g>{rot}{ink_wrap(ink, p)}</g></g></g></g></g>'
    return f'<g>{bob}<g>{tilt}<g>{body}<g transform="translate({CX} {CY+R})"><g>{sq}<g transform="translate({-CX} {-CY-R})">{glass_back(p)}{inner}{glass_front(p)}</g></g></g></g></g></g>'
def eyes(m):
    pp = lambda d, w: f'<path d="{d}" stroke-width="{w}"/>'
    if m == 'calm': return pp(L['E'], EW) + pp(Rr['E'], EW)
    if m == 'happy': return pp(L['H'], 7.5) + pp(Rr['H'], 7.5)
    if m == 'up': return f'<g transform="translate(73 72) scale(.92 .86) translate(-80 -80)">{eyes("calm")}</g>'
    if m == 'down': return f'<g transform="translate(87 86) scale(.92 .88) translate(-80 -80)">{eyes("calm")}</g>'
    if m == 'merge': return pp(L['N'], 14) + pp(Rr['N'], 14)
    if m == 'drop': return pp(L['D'], 17) + pp(Rr['D'], 17)
    if m == 'ring': return pp(L['RR'], CW) + pp(Rr['RR'], CW)
    if m == 'loading': return pp(L['C'], CW) + pp(Rr['C'], CW)
    if m == 'thinking': return pp('M69 70 L69 80', EW) + pp('M101 65 L101 80', EW)
    if m == 'wow': return pp('M64 80 L64 80.01', 19) + pp('M96 80 L96 80.01', 19)
    if m == 'oops': return pp('M58 72 L69 80 L58 88', 7) + pp('M102 72 L91 80 L102 88', 7)
    if m == 'focused': return pp('M64 78 L64 84', EW) + pp('M96 78 L96 84', EW) + pp('M57 73 L70 75', 4) + pp('M103 73 L90 75', 4)
    if m == 'love':
        h = lambda x: f'<path d="M{x} 88 C{x-13} 80 {x-7} 69 {x} 75.5 C{x+7} 69 {x+13} 80 {x} 88Z" fill="currentColor" stroke="none"/>'
        return h(64) + h(96)
def static(m, pal='cyan'):
    p = PAL[pal]
    return f'<g style="color:{p["ink"]}">' + glass_back(p) + ink_wrap(eyes(m), p) + glass_front(p) + '</g>'
MOODS = [('calm', 'Calm'), ('happy', 'Happy'), ('up', 'Looks up'), ('down', 'Looks down'), ('thinking', 'Thinking'), ('wow', 'Wow'), ('focused', 'Focused'), ('oops', 'Oops'), ('love', 'Love it'), ('loading', 'Loading C')]
STEPS = [('calm', '1. Idle. Floats, glances up and down, blinks'), ('merge', '2. Eyes glide together'),
         ('drop', '3. They merge into one ink drop'), ('ring', '4. The drop blooms into a ring, like ink in water'),
         ('loading', '5. The ring opens into the C and spins'), ('happy', '6. Ring closes, shrinks to a drop, splits into eyes, hop')]
def svg(inner, size, vb='0 0 160 160'):
    return f'<svg width="{size}" height="{size}" viewBox="{vb}" style="display:block;overflow:visible" aria-hidden="true">{inner}</svg>'
