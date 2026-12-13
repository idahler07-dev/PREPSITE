# v25 final: v24's exact shape + soft light, lifted shadow, ink eyes with a shine, Cal glancing out of the C.
import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mark-v24'))
from m25 import *
MAIN=dict(shade='grad',lift=True,hoodsh=True,look=(2.2,-1.6),turn=0.6,bg='grad')
def app_icon(**o): return soul(**dict(MAIN,**o))
def eyes25(look=MAIN['look'],turn=MAIN['turn']):
    s=SPEC; cx,cy=s['cx'],s['cy']; ew,eh=s['ew'],s['eh']
    ex=cx+s['shift']+look[0]; ey=cy+s['edy']+look[1]; half=(s['gap']+ew)/2
    return [ell(ex-half,ey,ew/2,eh/2), ell(ex+half-turn*2.0,ey-turn*0.4,ew/2*(1-turn*0.10),eh/2*(1-turn*0.05))]
def shines(E,fill='#fff'):
    o=''
    for e in E:
        bx0,by0,bx1,by1=e.bounds; w_=bx1-bx0; h_=by1-by0
        o+=f'<circle cx="{bx0+w_*0.30:.2f}" cy="{by0+h_*0.27:.2f}" r="{w_*0.19:.2f}" fill="{fill}"/>'
    return o
def dark_icon():
    """ink tile: white C, bright-cyan eyes with a shine (ink eyes would vanish on ink)"""
    s=SPEC; cx,cy=s['cx'],s['cy']; C,_=mark_geoms(); E=eyes25()
    g,dr,bg_=nid('g'),nid('d'),nid('b')
    o=(f'<defs><linearGradient id="{bg_}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14406A"/><stop offset="1" stop-color="#0A2742"/></linearGradient>'
       f'<linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{cx-30}" y1="{cy-40}" x2="{cx+10}" y2="{cy+40}"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#CFE6F0"/></linearGradient>'
       f'<filter id="{dr}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="2.6"/></filter></defs>')
    o+=f'<rect width="120" height="120" fill="url(#{bg_})"/>'
    o+=f'<g filter="url(#{dr})" opacity=".45" transform="translate(0 2.6)">{svgp(C,"#000814")}</g>'
    o+=svgp(C,f'url(#{g})')+''.join(svgp(e,BR) for e in E)+shines(E)
    return o
def site_mark(c1='#16B3DB',c2='#0590B8',eye=INK):
    """on white: cyan C with a gentle top-left light, ink eyes with a shine. No tile, no shadow."""
    s=SPEC; cx,cy=s['cx'],s['cy']; C,_=mark_geoms(); E=eyes25(); g=nid('g')
    o=(f'<defs><linearGradient id="{g}" gradientUnits="userSpaceOnUse" x1="{cx-34}" y1="{cy-40}" x2="{cx+14}" y2="{cy+40}">'
       f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>')
    return o+svgp(C,f'url(#{g})')+''.join(svgp(e,eye) for e in E)+shines(E)
def lockup25(mark_svg,word=INK,dot=COR,h=48):
    x0,y0,x1,y1=bounds(); mw,mh=x1-x0,y1-y0
    size=0.70*mh/0.73; xh=0.50*size
    wd,ww=wordmark(word,dot,size); gap=0.26*mh; base=(mh/2)+xh/2
    return (f'<svg viewBox="0 0 {mw+gap+ww:.1f} {mh:.1f}" style="height:{h}px;width:auto;display:block">'
            f'<g transform="translate({-x0:.2f} {-y0:.2f})">{mark_svg}</g><g transform="translate({mw+gap:.2f} {base:.2f})">{wd}</g></svg>')
def free(mark_svg,size=120,pad=2):
    x0,y0,x1,y1=bounds()
    return f'<svg viewBox="{x0-pad:.1f} {y0-pad:.1f} {x1-x0+2*pad:.1f} {y1-y0+2*pad:.1f}" width="{size}" height="{size*(y1-y0+2*pad)/(x1-x0+2*pad):.0f}" style="display:block">{mark_svg}</svg>'
def white_mark():
    C,_=mark_geoms(); E=eyes25(); return svgp(C,W)+''.join(svgp(e,W) for e in E)
