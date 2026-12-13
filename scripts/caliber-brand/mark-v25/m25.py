# v25: v24's shape kept exactly; soul added in small, deliberate steps.
import sys, math
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mark-v24'))
from mark24 import *
from shapely.geometry import Polygon

def P2(a,r,cx,cy): return (cx+r*math.cos(math.radians(a)), cy-r*math.sin(math.radians(a)))
def svgp(g,fill,extra=''): return f'<path d="{poly_d(g)}" fill="{fill}" fill-rule="evenodd" {extra}/>'

def soul(eye='ink', shade='grad', lift=True, hoodsh=True, catch=1, look=(0,0), turn=0.0, blush=None,
         coral=None, bg='flat', squint=0.0, tile_bg=CY, ewh=None, warm=False, ticks=False):
    s=dict(SPEC); cx,cy=s['cx'],s['cy']; sh=s['shift']
    C,_=mark_geoms()
    ew,eh=ewh or (s['ew'],s['eh'])
    # eyes: optional 3/4 turn (far eye a bit smaller, both shifted toward the opening) and a glance
    ex=cx+sh+look[0]; ey=cy+s['edy']+look[1]; half=(s['gap']+ew)/2
    E=[ell(ex-half,ey,ew/2,eh/2), ell(ex+half-turn*2.0,ey-turn*0.4,ew/2*(1-turn*0.10),eh/2*(1-turn*0.05))]
    if squint>0:
        E=[e.difference(circ(e.centroid.x,e.bounds[3]+eh*2.2-squint*eh,eh*2.2,1440)) for e in E]
    ids={k:nid(k) for k in ('bg','cg','dr','hs','cl','ck')}
    o='<defs>'
    if bg=='grad':
        o+=f'<linearGradient id="{ids["bg"]}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0FA8D2"/><stop offset="1" stop-color="#0389AE"/></linearGradient>'
    o+=f'<linearGradient id="{ids["cg"]}" gradientUnits="userSpaceOnUse" x1="{cx-30}" y1="{cy-40}" x2="{cx+10}" y2="{cy+40}"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FFFFFF"/><stop offset="1" stop-color="{"#FFE1D6" if warm else "#D3EEF6"}"/></linearGradient>'
    o+=f'<filter id="{ids["dr"]}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="2.6"/></filter>'
    o+=f'<filter id="{ids["hs"]}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="1.8"/></filter>'
    o+=f'<clipPath id="{ids["cl"]}"><circle cx="{cx+sh}" cy="{cy}" r="{s["ri"]+0.5}"/></clipPath>'
    o+='</defs>'
    o+=f'<rect width="120" height="120" fill="{("url(#"+ids["bg"]+")") if bg=="grad" else tile_bg}"/>'
    if lift:   # soft contact shadow under the whole mark (light from above)
        o+=f'<g filter="url(#{ids["dr"]})" opacity=".28" transform="translate(0 2.6)">{svgp(C,"#023E55")}</g>'
    if hoodsh: # the C casts a soft shade into its own counter (the face sits a little deeper)
        o+=f'<g clip-path="url(#{ids["cl"]})"><g filter="url(#{ids["hs"]})" opacity=".34" transform="translate(0.8 2.2)">{svgp(C,"#023E55")}</g></g>'
    if blush:
        for (x,y) in blush:
            o+=f'<ellipse cx="{x}" cy="{y}" rx="4.6" ry="2.6" fill="{COR}" opacity=".9"/>'
    # the C
    if shade=='grad': o+=svgp(C,f'url(#{ids["cg"]})')
    elif shade=='cel':
        lit=circ(cx-7,cy-8,Ro_lit:=s['Ro']*1.02,1440)
        o+=svgp(C,'#D6EFF7')+svgp(C.intersection(lit),W)
    else: o+=svgp(C,W)
    if ticks:  # a short measuring scale engraved on the back of the C (Caliber = measure)
        tk=''
        for i,a in enumerate(range(118,243,9)):
            L=4.2 if i%3==0 else 2.6
            x0,y0=P2(a,s['Ro']-0.2,cx,cy); x1,y1=P2(a,s['Ro']-L,cx,cy)
            tk+=f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="#9FD7E8" stroke-width="1.1" stroke-linecap="round"/>'
        o+=tk
    if coral=='bottom' or coral=='top':
        a=-s['half'] if coral=='bottom' else s['half']
        # colour the ball end: everything beyond a radial line 9deg before the end
        far=200
        if coral=='bottom': angs=[a-9+(9-a)*i/12 for i in range(13)]   # from (end-9deg) round to 0deg
        else:               angs=[(a+9)*i/12 for i in range(13)]
        wedge=Polygon([(cx,cy)]+[P2(t,far,cx,cy) for t in angs])
        o+=svgp(C.intersection(wedge),COR)
    # eyes
    if eye=='ink':
        for e in E:
            o+=svgp(e,INK)
        if catch:
            for i,e in enumerate(E):
                bx0,by0,bx1,by1=e.bounds; w_=bx1-bx0; h_=by1-by0
                o+=f'<circle cx="{bx0+w_*0.30:.2f}" cy="{by0+h_*0.27:.2f}" r="{w_*0.19:.2f}" fill="#fff"/>'
                if catch>1: o+=f'<circle cx="{bx0+w_*0.66:.2f}" cy="{by0+h_*0.70:.2f}" r="{w_*0.08:.2f}" fill="#fff"/>'
    else:
        for e in E: o+=svgp(e,W)
    return o

if __name__=='__main__':
    V=[
     ('0 v24 as is', dict(eye='white',shade='flat',lift=False,hoodsh=False)),
     ('1 ink eyes + shine', dict(shade='flat',lift=False,hoodsh=False)),
     ('2 + soft light/shade', dict(shade='grad',lift=True,hoodsh=True)),
     ('3 + cel shade', dict(shade='cel',lift=True,hoodsh=True)),
     ('4 + look out', dict(look=(2.2,-1.6),turn=0.6)),
     ('5 + happy eyes', dict(look=(1.0,-0.5),squint=0.16)),
     ('6 + coral cheek', dict(look=(1.0,-0.5),blush=[(cx_:=65+5.5+10.0, 60+12.5)] if False else [(65+5.5-10.0,60+12.2),(65+5.5+10.2,60+12.2)])),
     ('7 + coral end (bottom)', dict(coral='bottom')),
     ('8 tile gradient', dict(bg='grad',look=(2.2,-1.6),turn=0.6)),
     ('9 two shines', dict(catch=2,look=(1.0,-0.8))),
    ]
    cells=''
    for n,kw in V:
        s=soul(**kw)
        cells+=f'<div>{tile(s,190,CY)}<div style="display:flex;gap:6px;margin-top:4px;align-items:flex-end">{tile(s,48,CY)}{tile(s,32,CY)}{tile(s,20,CY)}</div>{n}</div>'
    open('/home/user/v24/q7.html','w').write('<html><body style="margin:10px;font:12px sans-serif;background:#fff"><div style="display:flex;flex-wrap:wrap;gap:14px">'+cells+'</div></body></html>')
