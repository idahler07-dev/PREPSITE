from r4 import *
from tp import text_path
def eye_shine_mask(cx,cy,tilt,pts,r=1.6):
    m=nid('m'); cuts=''
    for dx,dy in pts:
        x,y=rot(cx+dx,cy+dy,cx,cy,tilt); cuts+=f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="#000"/>'
    return m,f'<defs><mask id="{m}" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><rect width="120" height="120" fill="#fff"/>{cuts}</mask></defs>'
def minimal(fg=W,acc=COR,tilt=-8,cx=59,cy=61,R=34,sw=14,op=46):
    m,defs=eye_shine_mask(cx,cy,tilt,[(1.0,-7.5),(14.5,-8.1)])
    eyes=eyes_pair(cx,cy,tilt,fg,dx1=2.5,dx2=16,dy=-2.5,w1=8.4,w2=7.8,h1=20,h2=19)
    return ringT(cx,cy,R,sw,op,fg,acc,tilt)+defs+f'<g mask="url(#{m})">{eyes}</g>'
def rich(theme='pale'):
    if theme=='pale': return O4()
    if theme=='cyan': return O4(ring=W,bgA='#13ABD4',bgB='#0590B8')
    return O4(ring=W,bgA='#0E3355',bgB='#0A2742')
def word(fill):
    g,w=text_path('caliber','Outfit',100,0,0,-0.02); return f'<path d="{"".join(c for _,c,_,_ in g)}" fill="{fill}"/>',w
def lockup(inner_tile_svg_inner,bg,h,wf):
    wd,ww=word(wf); ws=h*0.6/100; W_=h*1.14+ww*ws; k=nid('k')
    return (f'<svg viewBox="0 0 {W_:.1f} {h}" style="height:{h}px;width:auto;display:block">'
            f'<defs><clipPath id="{k}"><rect width="120" height="120" rx="27"/></clipPath></defs>'
            f'<g transform="scale({h/120})"><g clip-path="url(#{k})"><rect width="120" height="120" fill="{bg}"/>{inner_tile_svg_inner}</g></g>'
            f'<g transform="translate({h*1.14:.1f} {h*0.73:.1f}) scale({ws})">{wd}</g></svg>')
