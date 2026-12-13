from r2 import *
def M3(fg=W,acc=COR,bg=CY,tilt=-8,cx=57,cy=61,R=34,sw=14,op=46):
    return ringC(cx,cy,R,sw,op,fg,acc,tilt)+eyes_pair(cx,cy,tilt,fg,dx1=2.5,dx2=16,dy=-2.5,w1=8.4,w2=7.8,h1=20,h2=19)
def O3(ring='#0A86AE',acc=COR,eye=INK,tilt=-8,bgA='#E6F8FC',bgB='#C6EEF8',hl_eyes=True,cast=True):
    g=nid('g'); s=nid('s'); c=nid('c'); hl=nid('h'); sh=nid('d'); bgid=nid('b')
    cx,cy,hr=58,62,32.5
    R=hr+10.5; sw=13
    d=(f'<defs><linearGradient id="{bgid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{bgA}"/><stop offset="1" stop-color="{bgB}"/></linearGradient>'
       f'<linearGradient id="{g}" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#6ADAF2"/><stop offset="1" stop-color="#17A6CF"/></linearGradient>'
       f'<linearGradient id="{s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A8FB8" stop-opacity="0"/><stop offset=".45" stop-color="#0A8FB8" stop-opacity=".8"/><stop offset="1" stop-color="#087CA3"/></linearGradient>'
       f'<radialGradient id="{hl}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
       f'<radialGradient id="{sh}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#05324A" stop-opacity=".30"/><stop offset="1" stop-color="#05324A" stop-opacity="0"/></radialGradient>'
       f'<clipPath id="{c}"><circle cx="{cx}" cy="{cy}" r="{hr}"/></clipPath></defs>')
    o=d+f'<rect width="120" height="120" fill="url(#{bgid})"/>'
    o+=ringC(cx,cy,R,sw,46,ring,acc,tilt)
    if cast: o+=f'<ellipse cx="{cx+5}" cy="{cy+6}" rx="{hr+4}" ry="{hr+3}" fill="url(#{sh})"/>'
    o+=f'<circle cx="{cx}" cy="{cy}" r="{hr}" fill="url(#{g})"/>'
    o+=f'<g clip-path="url(#{c})"><ellipse cx="{cx+4}" cy="{cy+hr*0.98}" rx="{hr*1.25}" ry="{hr*0.58}" fill="url(#{s})"/></g>'
    o+=f'<ellipse cx="{cx-14}" cy="{cy-14.5}" rx="10.5" ry="6.5" transform="rotate(-40 {cx-14} {cy-14.5})" fill="url(#{hl})"/>'
    o+=eyes_pair(cx,cy,tilt,eye,dx1=2,dx2=15.5,dy=-2,w1=8.6,w2=8,h1=20.5,h2=19.5)
    if hl_eyes:
        for dx,dy in ((2,-2),(15.5,-2.6)):
            x,y=rot(cx+dx-1.6,cy+dy-5.2,cx,cy,tilt)
            o+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.7" fill="#fff" fill-opacity=".9"/>'
    return o
