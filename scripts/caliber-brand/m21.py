from m20 import *
import math
def C(cx=58,cy=60,R=30,sw=16,op=45,c=W,cap='butt'): return s(arc(cx,cy,R,op,360-op),c,sw,cap)
# 1 Getting in
def g1a(fg): return C(54,60,30,16,48,fg,'round')+f'<circle cx="{54+30}" cy="60" r="8" fill="{COR}"/>'     # dot completes the ring
def g1b(fg): return C(52,60,30,16,48,fg,'round')+f'<circle cx="96" cy="60" r="8" fill="{COR}"/>'         # about to enter
def g1c(fg): return C(58,60,32,16,48,fg,'round')+f'<circle cx="64" cy="60" r="8" fill="{COR}"/>'         # got in
# 3 Almost filled
def g3a(fg):
    return (f'<circle cx="60" cy="60" r="40" fill="none" stroke="{fg}" stroke-width="5"/>'
            f'<g transform="rotate(-38 60 60)"><path d="{ring(9,351,30,0.01,60,60)}" fill="{fg}"/></g>')
def g3b(fg):
    return (f'<circle cx="60" cy="60" r="40" fill="none" stroke="{fg}" stroke-width="5"/>'
            f'<g transform="rotate(-38 60 60)"><path d="{ring(9,351,30,0.01,60,60)}" fill="{fg}"/><path d="{ring(-9,9,30,0.01,60,60)}" fill="{COR}" fill-opacity=".0"/></g>'
            + s(f'M{P(29,30)[0]+2:.1f} {P(29,30)[1]-2:.1f}L{P(29,30)[0]+12:.1f} {P(29,30)[1]-12:.1f}',COR,6))
def g3c(fg):
    return (f'<circle cx="60" cy="60" r="40" fill="none" stroke="{fg}" stroke-width="5"/>'+C(60,60,18,20,40,fg))
# 4 Forward slices
def slices(fg,n=4,step=3.5,acc_top=False,R=30,sw=18):
    o='';top,bot=60-R-sw/2,60+R+sw/2;h=(bot-top)/n;g=4;u=f'{fg[1:]}{n}{int(acc_top)}{int(step*10)}'
    for i in range(n):
        y0=top+i*h+(g/2 if i else -2); y1=top+(i+1)*h-(g/2 if i<n-1 else -2)
        sh=(n-1-i)*step-(n-1)*step/2
        c=COR if (acc_top and i==0) else fg
        o+=f'<clipPath id="q{i}{u}"><rect x="0" y="{y0:.2f}" width="120" height="{y1-y0:.2f}"/></clipPath><g clip-path="url(#q{i}{u})"><g transform="translate({sh:.2f} 0)">'+C(58,60,R,sw,45,c)+'</g></g>'
    return o
def g4a(fg): return slices(fg,4,2.6)
def g4b(fg): return slices(fg,3,3.6)
def g4c(fg): return slices(fg,4,2.6,True)
# 6 Top 1%
def bell(fg,w=7,x0=14,x1=106,base=True,fill=False):
    pts=[]
    for i in range(121):
        x=x0+(x1-x0)*i/120; t=(x-58)/15; y=84-50*math.exp(-t*t/2); pts.append((x,y))
    d='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)
    o=''
    if fill:
        tail=[(x,y) for x,y in pts if x>=86]
        o+=f'<path d="M86 88L'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in tail)+f'L{x1} 88Z" fill="{COR}"/>'
    o+=s(d,fg,w)
    if base: o+=s(f'M{x0} 92H{x1}',fg,3.5)
    return o
def g6a(fg): return bell(fg)+f'<circle cx="96" cy="78.5" r="7.5" fill="{COR}"/>'
def g6b(fg): return bell(fg,8,base=False)+f'<circle cx="96" cy="78.5" r="7.5" fill="{COR}"/>'
def g6c(fg): return bell(fg,6,fill=True)
# 8 Cal's eyes
def eyes(x1,x2,y,w,h,c): return f'<rect x="{x1-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="{w/2}" fill="{c}"/><rect x="{x2-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="{w/2}" fill="{c}"/>'
def g8a(fg): return C(58,60,36,13,46,fg,'round')+eyes(51,65,60,7.5,19,fg)
def g8b(fg): return C(56,60,36,13,46,fg,'round')+eyes(58,72,58,7.5,19,fg)
def g8c(fg): return C(58,60,34,18,48,fg,'round')+eyes(52,66,60,8,17,COR)
