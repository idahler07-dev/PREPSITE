import sys; sys.path.insert(0,'/home/user/v19')
from g14 import P, ring, diamond, rc
from math import cos,sin,radians as rd
INK='#0A2742'; CY='#0596BC'; BR='#22B8DA'; COR='#FF6A45'; W='#FFFFFF'; PALE='#D8F4FA'
_n=[0]
def uid(): _n[0]+=1; return f'u{_n[0]}'
def body(cx,cy,r,tilt=0,expr='calm',look=(0,0),pal=None):
    p=pal or dict(top='#5ED6F0',bot='#0FA3CC',shade='#0786AE',shade2='#06779C',hi='#FFFFFF',eye=INK)
    u=uid()
    d=f'<defs><linearGradient id="g{u}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="{p["top"]}"/><stop offset="1" stop-color="{p["bot"]}"/></linearGradient>'
    d+=f'<linearGradient id="s{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p["shade"]}" stop-opacity=".0"/><stop offset=".45" stop-color="{p["shade"]}" stop-opacity=".85"/><stop offset="1" stop-color="{p["shade2"]}"/></linearGradient>'
    d+=f'<clipPath id="c{u}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath></defs>'
    o=d+f'<g transform="rotate({tilt} {cx} {cy})">'
    o+=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#g{u})"/>'
    # lower soft shade band (OnePrep muzzle-like)
    o+=f'<g clip-path="url(#c{u})"><ellipse cx="{cx+r*0.12}" cy="{cy+r*0.78}" rx="{r*1.15}" ry="{r*0.62}" fill="url(#s{u})"/>'
    # rim light on lower-left
    o+=f'<path d="M{cx-r*0.98} {cy+r*0.1}A{r} {r} 0 0 0 {cx-r*0.2} {cy+r*0.98}" fill="none" stroke="#9BE9FA" stroke-opacity=".55" stroke-width="{r*0.07}" stroke-linecap="round"/></g>'
    # highlight
    o+=f'<ellipse cx="{cx-r*0.48}" cy="{cy-r*0.42}" rx="{r*0.2}" ry="{r*0.13}" transform="rotate(-35 {cx-r*0.48} {cy-r*0.42})" fill="{p["hi"]}" fill-opacity=".85"/>'
    o+=f'<circle cx="{cx-r*0.22}" cy="{cy-r*0.66}" r="{r*0.05}" fill="{p["hi"]}" fill-opacity=".8"/>'
    o+=eyes(cx+look[0]*r,cy+look[1]*r,r,expr,p['eye'])
    return o+'</g>'
def pill(x,y,w,h,c): return f'<rect x="{x-w/2:.2f}" y="{y-h/2:.2f}" width="{w:.2f}" height="{h:.2f}" rx="{w/2:.2f}" fill="{c}"/>'
def eyes(cx,cy,r,expr,c):
    dx=r*0.25; ey=cy+r*0.02; w=r*0.2; h=r*0.46; sw=r*0.15
    L=cx-dx; R=cx+dx; o=''
    def happy(x): x=x+(x-cx)*0.25; return f'<path d="M{x-w*0.8:.2f} {ey+h*0.1:.2f}Q{x:.2f} {ey-h*0.5:.2f} {x+w*0.8:.2f} {ey+h*0.1:.2f}" fill="none" stroke="{c}" stroke-width="{sw:.2f}" stroke-linecap="round"/>'
    def spark(x): return pill(x,ey,w,h,c)+f'<circle cx="{x-w*0.1:.2f}" cy="{ey-h*0.22:.2f}" r="{w*0.28:.2f}" fill="#fff"/>'
    if expr=='calm': o=pill(L,ey,w,h,c)+pill(R,ey,w,h,c)
    elif expr=='happy': o=happy(L)+happy(R)
    elif expr=='wink': o=spark(L)+happy(R)
    elif expr=='spark': o=spark(L)+spark(R)
    elif expr=='focus': o=pill(L,ey+h*0.12,w,h*0.72,c)+pill(R,ey+h*0.12,w,h*0.72,c)+f'<path d="M{L-w:.2f} {ey-h*0.5:.2f}L{L+w:.2f} {ey-h*0.36:.2f}M{R+w:.2f} {ey-h*0.5:.2f}L{R-w:.2f} {ey-h*0.36:.2f}" stroke="{c}" stroke-width="{sw*0.7:.2f}" stroke-linecap="round"/>'
    elif expr=='up': o=pill(L,ey-h*0.15,w,h*0.85,c)+pill(R,ey-h*0.15,w,h*0.85,c)
    return o
def cring(cx,cy,R,sw,op=42,rot=0,col=None,tip=COR,tipspan=26,grad=True):
    u=uid(); col=col or '#0A2742'
    a0,a1=op,360-op
    from g14 import P
    def arc(a,b):
        x0,y0=P(a,R,cx,cy);x1,y1=P(b,R,cx,cy); lg=1 if (b-a)%360>180 else 0
        return f'M{x0:.2f} {y0:.2f}A{R} {R} 0 {lg} 0 {x1:.2f} {y1:.2f}'
    o=f'<g transform="rotate({rot} {cx} {cy})"><path d="{arc(a0,a1)}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'
    o+=f'<path d="{arc(a0,a0+tipspan)}" fill="none" stroke="{tip}" stroke-width="{sw}" stroke-linecap="round"/></g>'
    return o
