# Logo v7: Daler's own glass Cal (round 5 ball, his reflections, untouched) inside a bold, properly proportioned ink C.
# C geometry (units of Cal's ball, r=52): ball sits in the C's counter with a 6 gap (counter r=58, centred on the ball).
# Outer circle R is centred 6 to the left of the counter, so the stroke is heaviest on the left and a bit lighter at
# top and bottom, like a typeface C. Ends cut straight along rays from the outer centre at +-OPEN deg.
import math
INK, CORAL = '#0A2742', '#FF6A45'
f = lambda x, y: f'{x:.2f} {y:.2f}'
_n = [0]
def uid(): _n[0] += 1; return f'c7{_n[0]}'
BALL_R, GAP, SHIFT = 52, 6, 6
WEIGHTS = {'regular': 28, 'bold': 36, 'heavy': 44}   # left stroke width
def letter_c(cx, cy, left=36, open_deg=40):
    ri = BALL_R + GAP; ix = cx + SHIFT                  # counter centre
    Ro = left + ri - SHIFT                              # left stroke = Ro - (ri - SHIFT)
    t0, t1 = math.radians(open_deg), math.radians(-open_deg)
    o0 = (cx + Ro*math.cos(t0), cy + Ro*math.sin(t0)); o1 = (cx + Ro*math.cos(t1), cy + Ro*math.sin(t1))
    def hit(t):
        ux, uy = math.cos(t), math.sin(t); d = SHIFT; b = -2*d*ux; c = d*d - ri*ri
        k = (-b + math.sqrt(b*b - 4*c))/2; return (cx + k*ux, cy + k*uy)
    i0, i1 = hit(t0), hit(t1)
    return f'M{f(*o0)}A{Ro:.2f} {Ro:.2f} 0 1 1 {f(*o1)}L{f(*i1)}A{ri} {ri} 0 1 0 {f(*i0)}Z', Ro
def cal(tx, ty, eye=INK):
    """Daler's round-5 glass Cal, idle pose, exactly as he made it (ball centred at 80,80 r52), moved by tx,ty."""
    p = uid()
    return f'''<g transform="translate({tx} {ty})"><defs><radialGradient id="{p}g" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#9BE7F6"/><stop offset=".35" stop-color="#4FCDE8"/><stop offset=".72" stop-color="#1BAFD3"/><stop offset="1" stop-color="#0787AA"/></radialGradient>
<radialGradient id="{p}a" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#056A87" stop-opacity=".55"/><stop offset="1" stop-color="#056A87" stop-opacity="0"/></radialGradient>
<filter id="{p}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="{p}c"><circle cx="80" cy="80" r="52"/></clipPath>
<mask id="{p}m1" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160"><circle cx="80" cy="80" r="46.5" fill="#fff"/><circle cx="86" cy="87" r="45" fill="#000"/></mask>
<mask id="{p}m2" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160"><circle cx="80" cy="80" r="50.5" fill="#fff"/><circle cx="78" cy="73" r="48" fill="#000"/></mask>
<linearGradient id="{p}l1" x1="38" y1="34" x2="92" y2="92" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset=".32" stop-color="#fff" stop-opacity=".75"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="{p}l2" x1="0" y1="132" x2="0" y2="96" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#E6FFFA" stop-opacity=".95"/><stop offset="1" stop-color="#E6FFFA" stop-opacity="0"/></linearGradient>
<filter id="{p}gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>
<radialGradient id="{p}sp"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<circle cx="80" cy="80" r="52" fill="url(#{p}g)"/><g clip-path="url(#{p}c)"><ellipse cx="80" cy="128" rx="60" ry="34" fill="url(#{p}a)"/></g>
<g fill="none" stroke="{eye}" stroke-linecap="round" stroke-width="12.36"><path d="M65.17 86V74"/><path d="M94.83 86V74"/></g>
<ellipse cx="64" cy="54" rx="20" ry="13" transform="rotate(-34 64 54)" fill="#fff" opacity=".22" filter="url(#{p}b)"/>
<g filter="url(#{p}gl)"><rect width="160" height="160" fill="url(#{p}l1)" mask="url(#{p}m1)"/></g><rect width="160" height="160" fill="url(#{p}l2)" mask="url(#{p}m2)"/>
<ellipse cx="59" cy="47" rx="9" ry="6" transform="rotate(-38 59 47)" fill="url(#{p}sp)"/><ellipse cx="58.6" cy="46.6" rx="3.6" ry="2.3" transform="rotate(-38 58.6 46.6)" fill="#fff"/>
<ellipse cx="107" cy="58" rx="4" ry="2.2" transform="rotate(48 107 58)" fill="#fff" opacity=".45" filter="url(#{p}gl)"/></g>'''
def mark(c=INK, weight='bold', open_deg=40, tip=None):
    """Returns (inner svg, viewBox). Outer C centre at (100,100); ball centre at (106,100)."""
    left = WEIGHTS[weight] if isinstance(weight, str) else weight
    d, Ro = letter_c(100, 100, left, open_deg)
    s = f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="2.4" stroke-linejoin="round"/>'
    s += cal(106 - 80, 100 - 80)
    pad = 4; x0 = 100 - Ro - pad; w = 2*(Ro + pad)
    return s, f'{x0:.1f} {x0:.1f} {w:.1f} {w:.1f}'
def svg(inner_vb, size):
    inner, vb = inner_vb
    return f'<svg width="{size}" height="{size}" viewBox="{vb}" aria-hidden="true" style="display:block;overflow:visible">{inner}</svg>'
def icon(size, tile='#FFFFFF', c=INK, r=.225, pad=.12, ring=None):
    inner, vb = mark(c)
    x0, _, w, _ = map(float, vb.split()); m = w*pad/(1-2*pad); X = x0 - m; W = w + 2*m
    bd = f' stroke="{ring}" stroke-width="{W*.006:.2f}"' if ring else ''
    return (f'<svg width="{size}" height="{size}" viewBox="{X:.1f} {X:.1f} {W:.1f} {W:.1f}" aria-hidden="true" style="display:block">'
            f'<rect x="{X:.1f}" y="{X:.1f}" width="{W:.1f}" height="{W:.1f}" rx="{W*r:.1f}" fill="{tile}"{bd}/>{inner}</svg>')
