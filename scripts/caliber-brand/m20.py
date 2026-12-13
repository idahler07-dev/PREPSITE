import sys; sys.path.insert(0,'/home/user/v20')
from g14 import P, ring, rc
INK='#0A2742'; CY='#0596BC'; COR='#FF6A45'; W='#FFFFFF'
def arc(cx,cy,R,a,b):
    x0,y0=P(a,R,cx,cy);x1,y1=P(b,R,cx,cy); lg=1 if (b-a)%360>180 else 0
    return f'M{x0:.2f} {y0:.2f}A{R} {R} 0 {lg} 0 {x1:.2f} {y1:.2f}'
def s(d,c,w,cap='round'): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
def m1(fg):  # getting in
    x,y=P(28,38,56,60)
    return s(arc(56,60,32,45,315),fg,16)+f'<circle cx="{x+6:.1f}" cy="{y-2:.1f}" r="8.5" fill="{COR}"/>'
def m2(fg):  # measure the gap
    x0,y0=P(45,32,54,60); x1,y1=P(315,32,54,60)
    X=x0+16
    o=s(arc(54,60,32,45,315),fg,16)
    o+=s(f'M{X} {y0}V{y1}',COR,3,'butt')+s(f'M{X-6} {y0}H{X+6}M{X-6} {y1}H{X+6}',COR,3,'butt')
    return o
def m3(fg):  # almost filled bubble
    return f'<circle cx="60" cy="60" r="40" fill="none" stroke="{fg}" stroke-width="5"/>'+f'<path d="{ring(30,330,31,0.01,60,60)}" fill="{fg}"/>'+f'<path d="M60 60L{P(30,31)[0]:.1f} {P(30,31)[1]:.1f}" stroke="{COR}" stroke-width="0"/>'+f'<circle cx="{P(330,24)[0]:.1f}" cy="{P(330,24)[1]:.1f}" r="0"/>'
def m4(fg):  # forward slices
    o=''; n=4; top,bot=24,96; h=(bot-top)/n; g=5
    for i in range(n):
        y0=top+i*h; sh=(n-1-i)*5
        o+=f'<clipPath id="k{i}{fg[1:]}"><rect x="0" y="{y0+g/2 if i else y0-2}" width="120" height="{h-g/2 if i else h+2-g/2}"/></clipPath>'
        o+=f'<g clip-path="url(#k{i}{fg[1:]})" transform="translate({sh-7} 0)">'+s(arc(58,60,28,45,315),fg,16,'butt')+'</g>'
    return o
def m5(fg):  # tassel line
    x,y=P(50,30,52,58)
    return s(arc(52,58,30,50,320)+f'M{x:.2f} {y:.2f}Q{x+10:.1f} {y-4:.1f} {x+12:.1f} {y+6:.1f}V{y+42:.1f}',fg,8)+f'<path d="M{x+8:.1f} {y+41:.1f}H{x+16:.1f}L{x+18:.1f} {y+55:.1f}H{x+6:.1f}Z" fill="{COR}" stroke="{COR}" stroke-width="2" stroke-linejoin="round"/>'
def m6(fg):  # top 1%
    import math
    pts=[]
    for i in range(61):
        x=14+i*1.5; t=(x-56)/16; y=86-52*math.exp(-t*t/2); pts.append(f'{x:.1f} {y:.1f}')
    return s('M'+'L'.join(pts),fg,7)+s('M14 92H106',fg,3)+f'<circle cx="99" cy="77" r="7" fill="{COR}"/>'
def m7(fg):  # ink stroke C (tapered) + drop
    import math
    o=[];i_=[]
    for k in range(41):
        t=k/40; a=50+260*t; w=4+15*math.sin(math.pi*min(1,t*1.15))
        o.append(P(a,30+w/2,56,60)); i_.append(P(a,30-w/2,56,60))
    d='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in o)+'L'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in reversed(i_))+'Z'
    x,y=P(316,30,56,60)
    return f'<path d="{d}" fill="{fg}"/>'+f'<path d="M{x+6:.1f} {y+2:.1f}c0 0 -5 7 -5 10a5 5 0 0 0 10 0c0-3-5-10-5-10z" fill="{COR}"/>'
def m8(fg):  # Cal's eyes
    return s(arc(58,60,36,45,315),fg,14)+f'<rect x="47" y="50" width="7" height="18" rx="3.5" fill="{fg}"/><rect x="60" y="50" width="7" height="18" rx="3.5" fill="{fg}"/>'
def m1(fg):
    return s(arc(54,60,32,45,315),fg,16)+f'<circle cx="94" cy="60" r="8.5" fill="{COR}"/>'
def m3(fg):
    return (f'<circle cx="60" cy="60" r="40" fill="none" stroke="{fg}" stroke-width="5"/>'
            f'<g transform="rotate(-50 60 60)"><path d="{ring(14,346,31,0.01,60,60)}" fill="{fg}"/></g>')
def m4(fg):
    o=''; n=4; top,bot=28,92; h=(bot-top)/n; g=4.5; u=fg[1:]
    for i in range(n):
        y0=top+i*h-(4 if i==0 else 0); hh=h+(4 if i in (0,n-1) else 0)
        sh=(n-1-i)*4-6
        o+=f'<clipPath id="k{i}{u}"><rect x="0" y="{y0+(g/2 if i else 0):.1f}" width="120" height="{hh-(g/2 if i else 0)-(g/2 if i<n-1 else 0):.1f}"/></clipPath>'
        o+=f'<g clip-path="url(#k{i}{u})"><g transform="translate({sh} 0)">'+s(arc(58,60,28,45,315),fg,16,'butt')+'</g></g>'
    return o
def m5(fg):
    x,y=P(50,30,50,62)
    return s(arc(50,62,30,50,320)+f'M{x:.2f} {y:.2f}C{x+14:.1f} {y-14:.1f} {x+30:.1f} {y-6:.1f} {x+30:.1f} {y+12:.1f}V{y+28:.1f}',fg,8)+f'<path d="M{x+26:.1f} {y+27:.1f}H{x+34:.1f}L{x+36:.1f} {y+40:.1f}H{x+24:.1f}Z" fill="{COR}" stroke="{COR}" stroke-width="2" stroke-linejoin="round"/>'
