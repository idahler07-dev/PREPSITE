from g14 import *
from math import sqrt
# A: badge circle with C made of 3 rounded bars (Spotify-like rhythm)
def bars(fg=W,acc=COR,bg=CY,badge=INK,R=46):
    o=f'<circle cx="60" cy="60" r="{R}" fill="{badge}"/>' if badge else ''
    # bars: y positions, left x follows circle of radius rc, right end
    ys=[38,60,82]; sw=14
    spec=[(38,30,86),(60,30,62),(82,30,86)]
    # left ends curved like C: x_left = 60 - sqrt(rc^2 - (y-60)^2)
    rc_=30
    for i,y in enumerate(ys):
        xl=60-sqrt(max(rc_**2-(y-60)**2,0))*1.0-2
        xr=[84,66,84][i]
        c=acc if i==0 else fg
        o+=f'<path d="M{xl:.1f} {y}H{xr}" stroke="{c}" stroke-width="{sw}" stroke-linecap="round"/>'
    return o
# A2: Spotify-like: three arcs (C shapes) nested, decreasing, inside a badge
def arcs(fg=W,acc=COR,bg=CY,badge=INK):
    o=f'<circle cx="60" cy="60" r="48" fill="{badge}"/>' if badge else ''
    for i,(r,sw,op) in enumerate([(33,9,48),(21,8,54),(9.5,7,70)]):
        a0,a1=op,360-op
        x0,y0=P(a0,r,62);x1,y1=P(a1,r,62)
        c=acc if i==2 else fg
        o+=f'<path d="M{x0:.2f} {y0:.2f}A{r} {r} 0 1 0 {x1:.2f} {y1:.2f}" fill="none" stroke="{c}" stroke-width="{sw}" stroke-linecap="round"/>'
    return o
# B: OnePrep-like: solid rounded diamond with C cut out
def diamondC(fg=W,acc=COR,bg=CY,uid='a'):
    d=diamond(60,60,46)
    m=f'<mask id="m{uid}"><path d="{d}" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>'
    m+=f'<path d="{ring(44,316,24,12,58)}" fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="round"/>'
    m+=f'<path d="M70 60L106 60" stroke="#000" stroke-width="0"/></mask>'
    o=f'<defs>{m}</defs><rect width="120" height="120" fill="{fg}" mask="url(#m{uid})"/>'
    o+=f'<circle cx="{P(0,0,58)[0]+0}" cy="60" r="0"/>'
    return o
# C: Linus-like playful lowercase c wearing a tilted cap
def capc(fg=W,acc=COR,bg=CY,uid='c'):
    cx,cy,r,sw=56,70,24,18
    x0,y0=P(42,r,cx,cy);x1,y1=P(318,r,cx,cy)
    o=f'<path d="M{x0:.2f} {y0:.2f}A{r} {r} 0 1 0 {x1:.2f} {y1:.2f}" fill="none" stroke="{fg}" stroke-width="{sw}" stroke-linecap="round"/>'
    g=f'<g transform="rotate(-14 58 30)">'
    b=diamond(58,32,30,10)
    g+=f'<path d="{b}" fill="none" stroke="{bg}" stroke-width="8" stroke-linejoin="round"/>'+rc(b,fg,5)
    g+=f'<path d="M58 32L80 34V50" fill="none" stroke="{acc}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="58" cy="32" r="3" fill="{acc}"/>'
    g+=rc('M77 48H83L85 58H75Z',acc,2.2)+'</g>'
    return o+g
