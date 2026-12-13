# Logo v10: light monoline C + perched grad cap. See logo-plan-v10.md. 120-unit box.
import math
INK, CYAN, CORAL, WHITE = '#0A2742', '#0596BC', '#FF6A45', '#FFFFFF'
P = dict(cx=58, cy=70, r=36, sw=10, open=46,           # C: centre, radius, stroke, half-opening (deg)
         bx=60, by=10, hw=32, hh=10, tilt=-8, edge=3.6, sk=27,   # board centre, half width/height, tilt, front edge
         gap=4, cord=3.2, tas_w=8, tas_h=13, btn=3.4)
def rot(x, y, cx, cy, a):
    t = math.radians(a); dx, dy = x-cx, y-cy
    return cx+dx*math.cos(t)-dy*math.sin(t), cy+dx*math.sin(t)+dy*math.cos(t)
def c_arc(p):
    a = math.radians(p['open']); cx, cy, r = p['cx'], p['cy'], p['r']
    return f'M{cx+r*math.cos(a):.2f} {cy-r*math.sin(a):.2f}A{r} {r} 0 1 0 {cx+r*math.cos(a):.2f} {cy+r*math.sin(a):.2f}'
def cap_paths(p):
    bx, by, hw, hh, e = p['bx'], p['by'], p['hw'], p['hh'], p['edge']
    L, T, R, B = (bx-hw, by), (bx, by-hh), (bx+hw, by), (bx, by+hh)
    q = lambda pts: 'M'+'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts)+'Z'
    board = q([L, T, R, B]); front = q([L, B, R, (R[0], R[1]+e), (B[0], B[1]+e), (L[0], L[1]+e)])
    sk = q([(bx-hw*.5, by+hh*.5), (bx-hw*.46, by+hh*.5+7), (bx+hw*.46, by+hh*.5+7), (bx+hw*.5, by+hh*.5)])
    return board, front, sk
def skull(p):
    Rk = p['r'] + p['sw']/2 + p['gap']; a0, a1 = -90-p['sk'], -90+p['sk']
    pts = [(p['cx']+Rk*math.cos(math.radians(a)), p['cy']+Rk*math.sin(math.radians(a))) for a in (a0, a1)]
    top = p['by']
    return (f'M{pts[0][0]:.2f} {top}L{pts[0][0]:.2f} {pts[0][1]:.2f}A{Rk:.2f} {Rk:.2f} 0 0 1 {pts[1][0]:.2f} {pts[1][1]:.2f}L{pts[1][0]:.2f} {top}Z')
def mark(p=P, c=CYAN, cap=INK, acc=CORAL, small=False, mono=None):
    if mono: c = cap = acc = mono
    board, front, sk = cap_paths(p); tf = f'rotate({p["tilt"]} {p["bx"]} {p["by"]})'
    m = f'k{id(p)%9999}{int(small)}'
    s = (f'<defs><mask id="{m}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><rect x="-20" y="-20" width="160" height="160" fill="#fff"/>'
         f'<g transform="{tf}" stroke="#000" stroke-width="{2*p["gap"]}" stroke-linejoin="round"><path d="{board}"/><path d="{front}"/></g></mask></defs>')
    sw = p['sw']*(1.35 if small else 1)
    s += f'<path d="{skull(p)}" fill="{cap}"/>'
    s += f'<path d="{c_arc(p)}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round" mask="url(#{m})"/>'
    s += f'<g transform="{tf}" fill="{cap}" stroke="{cap}" stroke-width="1.6" stroke-linejoin="round"><path d="{front}"/><path d="{board}"/></g>'
    # cord: button -> right corner -> straight down to the C centre line, tassel there
    cx2, cy2 = rot(p['bx']+p['hw']-3, p['by']+.8, p['bx'], p['by'], p['tilt'])
    ty = p['cy'] - p['tas_h']*.55
    if not small:
        s += f'<path d="M{p["bx"]} {p["by"]}L{cx2:.2f} {cy2:.2f}L{cx2:.2f} {ty:.2f}" fill="none" stroke="{acc}" stroke-width="{p["cord"]}" stroke-linecap="round" stroke-linejoin="round"/>'
        w, h = p['tas_w'], p['tas_h']
        s += f'<path d="M{cx2-w*.3:.2f} {ty:.2f}L{cx2+w*.3:.2f} {ty:.2f}L{cx2+w/2:.2f} {ty+h-2:.2f}Q{cx2:.2f} {ty+h+1.5:.2f} {cx2-w/2:.2f} {ty+h-2:.2f}Z" fill="{acc}" stroke="{acc}" stroke-width="1.2" stroke-linejoin="round"/>'
        s += f'<circle cx="{p["bx"]}" cy="{p["by"]}" r="{p["btn"]}" fill="{acc}"/>'
    return s
VB = '8 -4 108 108'
def svg(inner, size, vb=VB, bg=None):
    b = f'<rect x="-50" y="-50" width="250" height="250" fill="{bg}"/>' if bg else ''
    return f'<svg width="{size}" height="{size}" viewBox="{vb}" style="display:block;overflow:visible">{b}{inner}</svg>'
def review(p, path):
    """Review sheet: large with grid, 64/32/16, one colour, reversed."""
    grid = ('<g stroke="#FF6A45" stroke-width=".3" fill="none" opacity=".7">' + f'<circle cx="{p["cx"]}" cy="{p["cy"]}" r="{p["r"]}"/>'
            + ''.join(f'<line x1="{i}" y1="0" x2="{i}" y2="120"/><line x1="0" y1="{i}" x2="120" y2="{i}"/>' for i in range(10, 120, 10))
            + f'<line x1="0" y1="{p["cy"]}" x2="120" y2="{p["cy"]}" stroke-width=".8"/></g>')
    h = ('<body style="margin:0;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:16px;padding:16px;align-items:center;background:#fff">'
         + svg(mark(p) + grid, 300) + svg(mark(p), 200) + ''.join(svg(mark(p), s) for s in (64, 32)) + svg(mark(p, small=True), 24) + svg(mark(p, small=True), 16)
         + svg(mark(p, mono=INK), 120) + svg(mark(p, c='#22B8DA', cap=WHITE), 120, bg=INK) + '</body>')
    open(path, 'w').write(h)
