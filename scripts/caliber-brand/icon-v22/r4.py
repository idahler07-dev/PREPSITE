from r3 import *
def band(cx,cy,R,sw,a,b,cap_a=False,cap_b=False,fill='#fff'):
    """filled annular sector from angle a to b (ccw, degrees), optional round caps"""
    ro,ri=R+sw/2,R-sw/2
    xa,ya=P(a,ro,cx,cy); xb,yb=P(b,ro,cx,cy); xc,yc=P(b,ri,cx,cy); xd,yd=P(a,ri,cx,cy)
    lg=1 if (b-a)%360>180 else 0
    d=(f'M{xa:.3f} {ya:.3f}A{ro} {ro} 0 {lg} 0 {xb:.3f} {yb:.3f}L{xc:.3f} {yc:.3f}'
       f'A{ri} {ri} 0 {lg} 1 {xd:.3f} {yd:.3f}Z')
    o=f'<path d="{d}" fill="{fill}"/>'
    for on,ang in ((cap_a,a),(cap_b,b)):
        if on:
            x,y=P(ang,R,cx,cy); o+=f'<circle cx="{x:.3f}" cy="{y:.3f}" r="{sw/2}" fill="{fill}"/>'
    return o
def ringT(cx,cy,R,sw,op,fg,acc,tilt=0,tip=24,gapu=3.2):
    gdeg=math.degrees(gapu/R)
    a_tip0=op; a_tip1=op+tip; a_main0=a_tip1+gdeg; a_main1=360-op
    o=band(cx,cy,R,sw,a_main0,a_main1,False,True,fg)+band(cx,cy,R,sw,a_tip0,a_tip1,True,False,acc)
    return f'<g transform="rotate({tilt} {cx} {cy})">{o}</g>'
def M4(fg=W,acc=COR,bg=CY,tilt=-8,cx=57,cy=61,R=34,sw=14,op=46):
    return ringT(cx,cy,R,sw,op,fg,acc,tilt)+eyes_pair(cx,cy,tilt,fg,dx1=2.5,dx2=16,dy=-2.5,w1=8.4,w2=7.8,h1=20,h2=19)
def O4(ring='#0A86AE',acc=COR,eye=INK,tilt=-8,bgA='#E6F8FC',bgB='#C6EEF8',ringhi=True):
    g=nid('g'); s=nid('s'); c=nid('c'); hl=nid('h'); bgid=nid('b'); rg=nid('r')
    cx,cy,hr=59.5,62,32.5
    R=hr+10.5; sw=13
    d=(f'<defs><linearGradient id="{bgid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bgA}"/><stop offset="1" stop-color="{bgB}"/></linearGradient>'
       f'<linearGradient id="{g}" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#6ADAF2"/><stop offset="1" stop-color="#17A6CF"/></linearGradient>'
       f'<radialGradient id="{s}" cx=".5" cy=".62" r=".5"><stop offset="0" stop-color="#077CA3" stop-opacity=".95"/><stop offset=".55" stop-color="#0A8FB8" stop-opacity=".55"/><stop offset="1" stop-color="#0A8FB8" stop-opacity="0"/></radialGradient>'
       f'<radialGradient id="{hl}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
       f'<linearGradient id="{rg}" gradientUnits="userSpaceOnUse" x1="{cx-R-sw}" y1="{cy-R-sw}" x2="{cx+R+sw}" y2="{cy+R+sw}"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>'
       f'<clipPath id="{c}"><circle cx="{cx}" cy="{cy}" r="{hr}"/></clipPath></defs>')
    o=d+f'<rect width="120" height="120" fill="url(#{bgid})"/>'
    o+=ringT(cx,cy,R,sw,46,ring,acc,tilt)
    if ringhi:  # soft light on the ring's upper-left, same shape
        o+=f'<g style="mix-blend-mode:normal">'+ringT(cx,cy,R,sw,46,f'url(#{rg})','none',tilt).replace('fill="none"','fill-opacity="0"')+'</g>'
    o+=f'<circle cx="{cx}" cy="{cy}" r="{hr}" fill="url(#{g})"/>'
    o+=f'<g clip-path="url(#{c})"><ellipse cx="{cx+5}" cy="{cy+hr*1.02}" rx="{hr*1.45}" ry="{hr*0.95}" fill="url(#{s})"/></g>'
    o+=f'<ellipse cx="{cx-14}" cy="{cy-14.5}" rx="10.5" ry="6.5" transform="rotate(-40 {cx-14} {cy-14.5})" fill="url(#{hl})"/>'
    o+=eyes_pair(cx,cy,tilt,eye,dx1=2,dx2=15.5,dy=-2,w1=8.6,w2=8,h1=20.5,h2=19.5)
    for dx,dy in ((2,-2),(15.5,-2.6)):
        x,y=rot(cx+dx-1.6,cy+dy-5.2,cx,cy,tilt)
        o+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.7" fill="#fff" fill-opacity=".92"/>'
    return o
