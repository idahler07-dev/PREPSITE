# Tutor art: wraps ink5 (approved v5) into reusable pieces with replaceable ids.
import re, ink5 as k
P = k.PAL['cyan']
def ink_wrap(inner):
    g, gf = k.blur(2.2); s, sf = k.blur(2.8); h = k.uid()
    return (f'<defs>{gf}{sf}</defs>'
            f'<use href="#{h}" transform="translate(1.4 3.6)" opacity=".22" filter="url(#{s})"/>'
            f'<g id="{h}" fill="none" stroke="{P["ink"]}" stroke-linecap="round" stroke-linejoin="round">{inner}</g>'
            f'<use href="#{h}" opacity=".18" filter="url(#{g})"/>')
k.ink_wrap = lambda inner, p: ink_wrap(inner)
def prefixed(svg_inner):
    """Replace generated ids k12 with %ID%k12 so each instance can get its own prefix."""
    s = re.sub(r'id="(k\d+)"', r'id="%ID%\1"', svg_inner)
    s = re.sub(r'#(k\d+)\b', r'#%ID%\1', s)
    return s
def glass_back(): return prefixed(k.glass_back(P))
def glass_front(): return prefixed(k.glass_front(P))
def eyes(m): return prefixed(ink_wrap(k.eyes(m)))
MOODS = ['calm','happy','thinking','wow','focused','oops','love','up','down']
# Loader loop: skip the idle beats of the v5 loop, start at the merge.
def loader(dur=5.2, start=.30):
    rm = lambda t: 0 if t <= start else (t-start)/(1-start)
    seq = [(0,'E',k.EW)] + [(rm(t),key,w) for t,key,w in k.SEQ if t > start]
    tt = [x[0] for x in seq]
    def anim(attr, vals, times, splines=None, kind=None):
        sp = splines or [k.EASE]*(len(times)-1); tag = 'animateTransform' if kind else 'animate'; ty = f' type="{kind}"' if kind else ''
        return (f'<{tag} attributeName="{attr}"{ty} dur="{dur}s" repeatCount="indefinite" calcMode="spline" '
                f'keyTimes="{";".join(f"{t:.4g}" for t in times)}" keySplines="{";".join(sp)}" values="{";".join(vals)}"/>')
    def path(Pp):
        return (f'<path d="{Pp["E"]}" stroke-width="{k.EW}">' + anim('d', [Pp[x] for _, x, _ in seq], tt)
                + anim('stroke-width', [str(w) for *_, w in seq], tt) + '</path>')
    CX, CY, R = k.CX, k.CY, k.R
    rot = anim('transform', [f'0 {CX} {CY}', f'0 {CX} {CY}', f'720 {CX} {CY}', f'720 {CX} {CY}'], [0, rm(.51), rm(.775), 1], splines=[k.EASE,'.6 0 .4 1',k.EASE], kind='rotate')
    bt = [0, .38, .40, .46, .51, .905, .935, .962, .975, .988, 1]
    body = anim('transform', ['0 0','0 0','0 1.8','0 -1','0 0','0 0','0 -9','0 0','0 -2.5','0 0','0 0'], [0]+[rm(t) for t in bt[1:]], kind='translate')
    st = [0, .38, .40, .46, .51, .955, .964, .98, 1]
    sq = anim('transform', ['1 1','1 1','1.035 .965','.985 1.02','1 1','1 1','1.05 .94','1 1','1 1'], [0]+[rm(t) for t in st[1:]], kind='scale')
    inner = f'<g>{rot}{ink_wrap(path(k.A)+path(k.Bp))}</g>'
    s = (f'<g>{body}<g transform="translate({CX} {CY+R})"><g>{sq}<g transform="translate({-CX} {-CY-R})">'
         f'{k.glass_back(P)}{inner}{k.glass_front(P)}</g></g></g></g>')
    return prefixed(s)
def spinner():
    # Ink C only (no glass), for buttons and inline text. viewBox 0 0 24 24.
    import math
    r, w, gap = 8.2, 3.4, 52.5
    a0, a1 = math.radians(gap/2), math.radians(360-gap/2)
    p0 = (12+r*math.cos(a0), 12+r*math.sin(a0)); p1 = (12+r*math.cos(a1), 12+r*math.sin(a1))
    return (f'<path d="M{p0[0]:.2f} {p0[1]:.2f} A{r} {r} 0 1 1 {p1[0]:.2f} {p1[1]:.2f}" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round">'
            f'<animateTransform attributeName="transform" type="rotate" values="0 12 12;360 12 12" dur=".9s" repeatCount="indefinite"/></path>')
