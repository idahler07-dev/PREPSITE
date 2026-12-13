from cal19 import *
from g14 import P
def tile(inner,size,bg,r=.225):
    k=f't{size}{abs(hash(inner))%99999}'
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:inline-block;margin:6px"><defs><clipPath id="{k}"><rect width="120" height="120" rx="{120*r}"/></clipPath></defs><g clip-path="url(#{k})"><rect width="120" height="120" fill="{bg}"/>{inner}</g></svg>'
def arc(cx,cy,R,a,b):
    x0,y0=P(a,R,cx,cy);x1,y1=P(b,R,cx,cy); lg=1 if (b-a)%360>180 else 0
    return f'M{x0:.2f} {y0:.2f}A{R} {R} 0 {lg} 0 {x1:.2f} {y1:.2f}'
def A(expr='happy',rc_=INK):   # OnePrep-style crop
    return cring(60,60,50,9,op=40,rot=-30,col=rc_)+body(72,86,54,-8,expr,(-0.14,-0.14))
def B(expr='spark',rc_=INK):   # ring hugs: behind on top, in front at bottom-left
    o=f'<path d="{arc(58,62,42,40,200)}" fill="none" stroke="{rc_}" stroke-width="9" stroke-linecap="round"/>'
    o+=body(58,60,31,8,expr)
    o+=f'<path d="{arc(58,62,42,200,320)}" fill="none" stroke="{rc_}" stroke-width="9" stroke-linecap="round"/>'
    o+=f'<path d="{arc(58,62,42,40,66)}" fill="none" stroke="{COR}" stroke-width="9" stroke-linecap="round"/>'
    return o
def C(expr='wink',rc_=INK):
    return cring(58,60,44,9,op=42,col=rc_)+body(58,60,30,-10,expr,(0.03,0))
def D(expr='up',rc_=INK):      # thinking: ring spinning (dashes), eyes up
    o=f'<path d="{arc(58,60,44,60,300)}" fill="none" stroke="{rc_}" stroke-width="9" stroke-linecap="round" stroke-dasharray="40 14"/>'
    o+=f'<path d="{arc(58,60,44,30,56)}" fill="none" stroke="{COR}" stroke-width="9" stroke-linecap="round"/>'
    o+=body(58,62,30,4,expr,(0.05,-0.12))
    return o
def E(expr='happy',rc_=INK,cap=INK):
    o=cring(60,64,46,8,op=44,col=rc_)+body(60,68,32,-6,expr)
    g='<g transform="rotate(-14 60 36)">'
    b=diamond(60,36,26,8)
    g+=f'<path d="M47 37V44Q60 50 73 44V37Z" fill="#06263F"/>'+rc(b,cap,3)
    g+=f'<path d="M60 36L80 38V50" fill="none" stroke="{COR}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="60" cy="36" r="2.6" fill="{COR}"/>'+rc('M77 49H83L85 58H75Z',COR,2)+'</g>'
    return o+g
