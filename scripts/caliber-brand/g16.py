from g14 import *
from math import cos,sin,radians as rad
SIDE={W:'#BFE0EA',COR:'#D04A2A',INK:'#05182B',CY:'#047C9E',BR:'#0B86AA','#FFB020':'#D98E0B'}
DCY='#047FA2'
def sh(c): return SIDE.get(c,'#00000033')
def arcp(r,a0,a1,cx=60,cy=60):
    x0,y0=P(a0,r,cx,cy);x1,y1=P(a1,r,cx,cy); large=1 if (a1-a0)%360>180 else 0
    return f'M{x0:.2f} {y0:.2f}A{r} {r} 0 {large} 0 {x1:.2f} {y1:.2f}'
def strk(d,c,w,dy=0,cap='round'):
    t=f' transform="translate(0 {dy})"' if dy else ''
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}"{t}/>'

# 1 Ripple v2
def ripple(fg=W,acc=COR,bg=CY,badge=INK,uid='r'):
    o=''
    if badge:
        o+=f'<circle cx="60" cy="63" r="48" fill="{sh(bg) if bg!=W else "#D7E3EA"}"/>'
        o+=f'<circle cx="60" cy="60" r="48" fill="{badge}"/>'
        o+=f'<path d="{arcp(44,110,200)}" fill="none" stroke="#FFFFFF" stroke-opacity=".10" stroke-width="3" stroke-linecap="round"/>'
    rows=[(32,9.5,46,fg),(20.5,8.5,54,fg),(9.5,7.5,72,acc)]
    for r,w,op,c in rows:
        d=arcp(r,op,360-op,62,60)
        o+=strk(d,sh(c),w,2.4)+strk(d,c,w)
    # tiny spark at the coral core
    return o

# 3 Cap kid v2
def capkid(fg=W,acc=COR,bg=CY,cap=INK,uid='k'):
    cx,cy,r,sw=56,72,23,18
    d=arcp(r,40,320,cx,cy)
    o=strk(d,sh(fg),sw,3.5)+strk(d,fg,sw)
    g=f'<g transform="rotate(-12 58 34)">'
    bx,by,hw,hh,th=58,34,31,10,3.4
    # skull band
    g+=f'<path d="M{bx-17} {by+2}V{by+11}Q{bx} {by+18} {bx+17} {by+11}V{by+2}Z" fill="{sh(cap)}"/>'
    # board thickness (front two edges)
    g+=f'<path d="M{bx-hw} {by}L{bx} {by+hh}L{bx+hw} {by}V{by+th}L{bx} {by+hh+th}L{bx-hw} {by+th}Z" fill="{sh(cap)}" stroke="{sh(cap)}" stroke-width="2" stroke-linejoin="round"/>'
    top=diamond(bx,by,hw,hh)
    g+=f'<path d="{top}" fill="none" stroke="{bg}" stroke-width="0"/>'+rc(top,cap,3)
    # cord, knot, tassel
    g+=f'<path d="M{bx} {by}L{bx+22} {by+2.5}V{by+15}" fill="none" stroke="{acc}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="{bx}" cy="{by}" r="3" fill="{acc}"/>'
    g+=rc(f'M{bx+19.5} {by+14}H{bx+24.5}L{bx+26.5} {by+25}H{bx+17.5}Z',acc,2)
    g+=f'<path d="M{bx+20.5} {by+18}V{by+24.5}M{bx+23.5} {by+18}V{by+24.5}" stroke="{sh(acc)}" stroke-width="1.1" stroke-linecap="round"/></g>'
    return o+g

# 4 Compass C
def compass(fg=W,acc=COR,bg=CY,pin=INK,uid='p'):
    R,r=40,28
    ring_=ring(38,322,R,r,58,60)
    o=f'<path d="{ring_}" fill="{sh(fg)}" transform="translate(0 3.2)" stroke="{sh(fg)}" stroke-width="2.5" stroke-linejoin="round"/>'+rc(ring_,fg)
    for a in (90,180,270):
        x0,y0=P(a,r+1,58,60);x1,y1=P(a,r+7,58,60)
        o+=f'<path d="M{x0:.2f} {y0:.2f}L{x1:.2f} {y1:.2f}" stroke="{bg}" stroke-width="3" stroke-linecap="round"/>'
    for a in (135,225):
        x0,y0=P(a,r+2,58,60);x1,y1=P(a,r+5,58,60)
        o+=f'<path d="M{x0:.2f} {y0:.2f}L{x1:.2f} {y1:.2f}" stroke="{bg}" stroke-width="2" stroke-linecap="round"/>'
    # needle pointing at 40deg (up-right, out through the opening)
    g=f'<g transform="translate(58 60) rotate(-40)">'
    L,w=38,7.5
    g+=f'<path d="M{L} 0L0 {-w}L{-L*0.62} 0L0 {w}Z" fill="#000" fill-opacity=".16" transform="translate(0 2.6)"/>'
    g+=f'<path d="M{L} 0L0 {-w}L0 0Z" fill="{acc}"/><path d="M{L} 0L0 {w}L0 0Z" fill="{sh(acc)}"/>'
    g+=f'<path d="M{-L*0.62} 0L0 {-w}L0 0Z" fill="{fg}"/><path d="M{-L*0.62} 0L0 {w}L0 0Z" fill="{sh(fg)}"/>'
    g+=f'<circle r="4.6" fill="{pin}"/><circle r="1.7" fill="{fg}"/></g>'
    return o+g

# 5 Rocket C
def rocket(fg=W,acc=COR,bg=CY,win=CY,uid='q'):
    cx,cy,Rm=58,62,30
    a0,a1=40,320+360-360  # trail from 40deg ccw to -40deg (=320)
    pts_o=[];pts_i=[]
    N=60
    for i in range(N+1):
        t=i/N; a=a0+(360-80)*t
        wdt=3+13*t**0.9
        pts_o.append(P(a,Rm+wdt/2,cx,cy)); pts_i.append(P(a,Rm-wdt/2,cx,cy))
    poly='M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in pts_o)+'L'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in reversed(pts_i))+'Z'
    o=f'<path d="{poly}" fill="{sh(fg)}" transform="translate(0 3)"/>'+f'<path d="{poly}" fill="{fg}" stroke="{fg}" stroke-width="1.5" stroke-linejoin="round"/>'
    # coral speed stripe inside trail (second half)
    st_=arcp(Rm,200,312,cx,cy)
    o+=f'<path d="{st_}" fill="none" stroke="{acc}" stroke-width="4" stroke-linecap="round"/>'
    # rocket at end (angle 320), heading 50deg
    ex,ey=P(320,Rm,cx,cy)
    g=f'<g transform="translate({ex:.2f} {ey:.2f}) rotate(40) translate(0 -6)">'
    # flame
    g+=f'<path d="M-5 8Q0 20 5 8Z" fill="#FFB020"/>'
    # fins
    g+=f'<path d="M-7 2L-13 11L-7 9Z" fill="{acc}"/><path d="M7 2L13 11L7 9Z" fill="{sh(acc)}"/>'
    # body
    body='M0 -24C8 -16 8 -4 7 9H-7C-8 -4 -8 -16 0 -24Z'
    g+=f'<path d="{body}" fill="{fg}"/><path d="M0 -24C8 -16 8 -4 7 9H0Z" fill="{sh(fg)}"/>'
    g+=f'<path d="M0 -24C3.2 -21 5 -18.5 6.2 -15.5H-6.2C-5 -18.5 -3.2 -21 0 -24Z" fill="{acc}"/>'
    g+=f'<circle cy="-6" r="4.4" fill="{win}" stroke="{INK}" stroke-width="1.6"/><circle cx="-1.3" cy="-7.3" r="1.2" fill="#fff"/></g>'
    return o+g
