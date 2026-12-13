from cal22 import *
def rot(x,y,cx,cy,a):
    a=math.radians(a); dx,dy=x-cx,y-cy
    return (cx+dx*math.cos(a)-dy*math.sin(a), cy+dx*math.sin(a)+dy*math.cos(a))
def eyes_pair(cx,cy,tilt,fg,dx1=3,dx2=15.5,dy=-3,w1=8,w2=7.3,h1=19.5,h2=18.5,happy=None,bg=None):
    # positions relative to head centre, then rotated with the head tilt (svg rotate: positive = clockwise)
    p1=rot(cx+dx1,cy+dy,cx,cy,tilt); p2=rot(cx+dx2,cy+dy-0.6,cx,cy,tilt)
    if not happy:
        return pill(*p1,w1,h1,fg,tilt)+pill(*p2,w2,h2,fg,tilt)
    m=nid('m')
    cut=''
    for (x,y),w,h in ((p1,w1,h1),(p2,w2,h2)):
        cut+=f'<ellipse cx="{x:.2f}" cy="{y+h*0.62:.2f}" rx="{w*1.1:.2f}" ry="{h*0.32:.2f}" fill="#000" transform="rotate({tilt} {x:.2f} {y:.2f})"/>'
    return (f'<defs><mask id="{m}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><rect width="120" height="120" fill="#fff"/>{cut}</mask></defs>'
            f'<g mask="url(#{m})">'+pill(*p1,w1,h1,fg,tilt)+pill(*p2,w2,h2,fg,tilt)+'</g>')
def ringC(cx,cy,R,sw,op,fg,acc,tilt=0,tipdeg=26,gap=7):
    # ring rotated by tilt (svg clockwise positive => math angle subtract)
    a0=op-tilt*-1
    o=stroke(arc(cx,cy,R,op+tipdeg+gap,360-op),fg,sw)+stroke(arc(cx,cy,R,op,op+tipdeg),acc,sw)
    return f'<g transform="rotate({tilt} {cx} {cy})">{o}</g>'
# ---- Minimal v2: tilt + glance up at the coral tip ----
def M2(fg=W,acc=COR,bg=CY,tilt=-10,happy=False,cx=57,cy=61,R=34,sw=14,op=46):
    return ringC(cx,cy,R,sw,op,fg,acc,tilt)+eyes_pair(cx,cy,tilt,fg,happy=happy,bg=bg)
# ---- OnePrep-style v2 ----
def O2(bg=PALE,ring=INK,acc=COR,eye=INK,tilt=-10,hug=True):
    g=nid('g'); s=nid('s'); c=nid('c'); hl=nid('h'); sh=nid('d')
    cx,cy,hr=58,62,33
    R=hr+ (9 if hug else 12); sw=13
    d=(f'<defs><linearGradient id="{g}" x1=".15" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="#62D6F0"/><stop offset="1" stop-color="#12A3CC"/></linearGradient>'
       f'<linearGradient id="{s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A8FB8" stop-opacity="0"/><stop offset=".4" stop-color="#0A8FB8" stop-opacity=".85"/><stop offset="1" stop-color="#077CA2"/></linearGradient>'
       f'<radialGradient id="{hl}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
       f'<radialGradient id="{sh}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#06263F" stop-opacity=".28"/><stop offset="1" stop-color="#06263F" stop-opacity="0"/></radialGradient>'
       f'<clipPath id="{c}"><circle cx="{cx}" cy="{cy}" r="{hr}"/></clipPath></defs>')
    o=d+ringC(cx,cy,R,sw,46,ring,acc,tilt)
    o+=f'<circle cx="{cx}" cy="{cy}" r="{hr}" fill="url(#{g})"/>'
    o+=f'<g clip-path="url(#{c})"><ellipse cx="{cx+4}" cy="{cy+hr*0.98}" rx="{hr*1.25}" ry="{hr*0.6}" fill="url(#{s})"/></g>'
    o+=f'<ellipse cx="{cx-14}" cy="{cy-15}" rx="10" ry="6.5" transform="rotate(-40 {cx-14} {cy-15})" fill="url(#{hl})"/>'
    o+=eyes_pair(cx,cy,tilt,eye,dx1=2,dx2=15,dy=-2,w1=8.4,w2=7.8,h1=20,h2=19)
    return o
