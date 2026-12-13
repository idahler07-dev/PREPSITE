# Logo v12: the Linus-style C with real character. The C is a creature: a round head at the top end,
# a body that tapers into a flicked tail at the bottom end, Cal's pill eyes on the head, and (optionally)
# a little grad cap with a coral tassel. Signature colour pair: bright cyan creature on deep ink (like Linus lime on green).
import math
INK, NAVY, CYAN, BRIGHT, CORAL, WHITE = '#0A2742', '#0B2B47', '#0596BC', '#2CC4E6', '#FF6A45', '#FFFFFF'
CX, CY, R = 56, 68, 30
A_HEAD, A_TAIL = 302, 48                     # angles (deg, svg) of head end and tail end
def body(w_mid=24, w_tail=9, n=90, curl=14):
    """Filled C body: constant width along most of the arc, tapering at the tail, which flicks outwards."""
    pts_o, pts_i = [], []
    span = (A_HEAD - A_TAIL)
    for k in range(n+1):
        t = k/n; a = A_HEAD - span*t                       # walk from head to tail
        taper = 1 if t < .62 else 1 - (t-.62)/.38           # last 38% tapers
        w = w_tail + (w_mid - w_tail)*max(0, taper)**.8
        r = R + (curl*max(0, t-.75)/.25)**1.6*.35           # tail flicks outward a touch
        ar = math.radians(a)
        pts_o.append((CX + (r+w/2)*math.cos(ar), CY + (r+w/2)*math.sin(ar)))
        pts_i.append((CX + (r-w/2)*math.cos(ar), CY + (r-w/2)*math.sin(ar)))
    tail = pts_o[-1]; ti = pts_i[-1]
    d = 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts_o)
    d += f'Q{(tail[0]+ti[0])/2 + 5:.2f} {(tail[1]+ti[1])/2 + 3:.2f} {ti[0]:.2f} {ti[1]:.2f}'
    d += 'L' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in reversed(pts_i)) + 'Z'
    return d
def head_xy(): a = math.radians(A_HEAD); return CX + R*math.cos(a), CY + R*math.sin(a)
def pill(x, y, w, h, c, rot=0): return f'<rect x="{x-w/2:.2f}" y="{y-h/2:.2f}" width="{w}" height="{h}" rx="{w/2}" fill="{c}" transform="rotate({rot} {x:.2f} {y:.2f})"/>'
def creature(c=BRIGHT, eye=INK, acc=CORAL, cap=True, cap_c=INK, stalks=False, bg=INK, blush=False, mood='calm'):
    hx, hy = head_xy(); hr = 18
    a0, a1 = math.radians(A_TAIL), math.radians(A_HEAD)
    x0, y0 = CX + R*math.cos(a0), CY + R*math.sin(a0)
    s = f'<path d="M{hx:.2f} {hy:.2f}A{R} {R} 0 1 0 {x0:.2f} {y0:.2f}" fill="none" stroke="{c}" stroke-width="22" stroke-linecap="round"/>'
    s += f'<circle cx="{hx:.2f}" cy="{hy:.2f}" r="{hr}" fill="{c}"/>'
    if stalks:
        for dx in (-7, 8):
            ex, ey = hx + dx, hy - hr - 9
            s += f'<line x1="{ex:.2f}" y1="{hy-hr+4:.2f}" x2="{ex:.2f}" y2="{ey:.2f}" stroke="{c}" stroke-width="6.5" stroke-linecap="round"/>'
            s += f'<circle cx="{ex:.2f}" cy="{ey:.2f}" r="7.6" fill="{c}"/><circle cx="{ex+1.6:.2f}" cy="{ey+.4:.2f}" r="3.4" fill="{eye}"/>'
    else:
        if mood == 'happy':
            for ex in (hx - 3.5, hx + 7.5):
                s += f'<path d="M{ex-4:.2f} {hy+4:.2f}Q{ex:.2f} {hy-4:.2f} {ex+4:.2f} {hy+4:.2f}" fill="none" stroke="{eye}" stroke-width="3.6" stroke-linecap="round"/>'
        elif mood == 'wink':
            s += pill(hx - 3.5, hy + 1.5, 6.4, 13, eye)
            s += f'<path d="M{hx+3.5:.2f} {hy+2:.2f}L{hx+11.5:.2f} {hy+2:.2f}" stroke="{eye}" stroke-width="3.6" stroke-linecap="round"/>'
        elif mood == 'think':
            s += pill(hx - 1.5, hy - 1, 6.4, 13, eye) + pill(hx + 9.5, hy - 1, 6.4, 13, eye)
        else:
            s += pill(hx - 3.5, hy + 1.5, 6.4, 13, eye) + pill(hx + 7.5, hy + 1.5, 6.4, 13, eye)   # Cal's eyes, looking right
        if blush: s += f'<ellipse cx="{hx+10:.2f}" cy="{hy+9:.2f}" rx="3.4" ry="2" fill="{acc}" opacity=".9"/>'
    if cap:
        bx, by = hx - 1, hy - hr - (14 if stalks else 1); hw, hh = 20, 6.4
        g = f'<g transform="rotate(-12 {bx:.2f} {by:.2f})">'
        g += f'<path d="M{bx-8} {by+1}L{bx-7.5} {by+7}Q{bx} {by+10.5} {bx+7.5} {by+7}L{bx+8} {by+1}Z" fill="{cap_c}"/>'
        g += f'<path d="M{bx-hw} {by}L{bx} {by-hh}L{bx+hw} {by}L{bx} {by+hh}Z" fill="{cap_c}" stroke="{cap_c}" stroke-width="1.6" stroke-linejoin="round"/>'
        g += f'<path d="M{bx} {by}L{bx+hw-2.5} {by+.6}L{bx+hw-2.5} {by+11}" fill="none" stroke="{acc}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
        g += f'<path d="M{bx+hw-5.2} {by+10}h5.4l1.4 6.5q.2 1.1-1 1.1h-6.2q-1.2 0-1-1.1z" fill="{acc}"/><circle cx="{bx}" cy="{by}" r="2.4" fill="{acc}"/>'
        s += g + '</g>'
    return s
def tile(inner, size, bg=INK, r=.225):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block"><rect width="120" height="120" rx="{120*r}" fill="{bg}"/>{inner}</svg>'
