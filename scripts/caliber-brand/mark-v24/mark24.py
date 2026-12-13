# Caliber minimal mark v24: one colour, one shape. Stressed C (thick back, lighter arms, round ends) + two oval eyes.
import sys, math, re
import os; _d=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,_d); sys.path.insert(0,os.path.join(_d,'..','icon-v22'))
from m24 import *
from tp import text_path

SPEC=dict(cx=65,cy=60,Ro=40,ri=23,shift=5.5,half=37,ew=11.5,eh=17.5,gap=8.5,edy=-1)
def mark_geoms(**o):
    s=dict(SPEC,**o)
    C=C_stress(s['cx'],s['cy'],s['Ro'],s['ri'],s['shift'],s['half'])
    E=eyes(s['cx']+s['shift']+s.get('edx',0),s['cy'],'oval',s['ew'],s['eh'],gap=s['gap'],dy=s['edy'])
    return C,E
def mark(fg=W,eye=None,**o):
    C,E=mark_geoms(**o)
    if eye and eye!=fg: return glyph([C],fg)+glyph(E,eye)
    return glyph([C]+E,fg)
def wink_mark(fg=W,**o):
    s=dict(SPEC,**o); C,E=mark_geoms(**o)
    x2=s['cx']+s['shift']+(s['gap']+s['ew'])/2
    return glyph([C,E[0],wink_arc(x2,s['cy']+s['edy']-0.5,s['ew']*1.25,4.4)],fg)
def bold_mark(fg=W):
    cx,cy=63,60
    return glyph([C_shape(cx,cy,40,18,36,'round')]+eyes(cx+1.5,cy,'oval',11.5,17.5,gap=8.5,dy=-1),fg)
# favicon cut: bigger, eyes larger, less stress so it survives 16 px
def fav_mark(fg=W,eye=None):
    return mark(fg,eye,cx=64,cy=60,Ro=46,ri=24,shift=6.5,half=38,ew=15,eh=21,gap=9.5,edy=-1)

def bounds(**o):
    C,E=mark_geoms(**o); return unary_union([C]+E).bounds

# ---- wordmark: lowercase "caliber" in Outfit 800 with a coral i-dot ----
def wordmark(fill=INK,dot=COR,size=100):
    g,w=text_path('caliber','Outfit',size,0,0,-0.02)
    body=''; dotd=''
    for ch,cmds,x,adv in g:
        if ch=='i':
            subs=[m for m in re.findall(r'M[^M]*',cmds)]
            def top(sp):
                ys=[float(v) for v in re.findall(r'-?\d+\.?\d*',sp)[1::2]]; return min(ys)
            subs.sort(key=top)
            dotd+=subs[0]; body+=''.join(subs[1:])
        else: body+=cmds
    return f'<path d="{body}" fill="{fill}"/><path d="{dotd}" fill="{dot}"/>', w
def lockup(fg=CY,eye=INK,word=INK,dot=COR,h=48):
    x0,y0,x1,y1=bounds(); mw,mh=x1-x0,y1-y0
    size=0.70*mh/0.73; xh=0.50*size
    wd,ww=wordmark(word,dot,size)
    gap=0.26*mh; base=(mh/2)+xh/2
    W_=mw+gap+ww
    return (f'<svg viewBox="0 0 {W_:.1f} {mh:.1f}" style="height:{h}px;width:auto;display:block">'
            f'<g transform="translate({-x0:.2f} {-y0:.2f})">{mark(fg,eye)}</g>'
            f'<g transform="translate({mw+gap:.2f} {base:.2f})">{wd}</g></svg>')
def free_mark(fg=CY,eye=INK,size=120):
    x0,y0,x1,y1=bounds(); pad=2
    return f'<svg viewBox="{x0-pad:.1f} {y0-pad:.1f} {x1-x0+2*pad:.1f} {y1-y0+2*pad:.1f}" width="{size}" height="{size*(y1-y0+2*pad)/(x1-x0+2*pad):.0f}" style="display:block">{mark(fg,eye)}</svg>'
