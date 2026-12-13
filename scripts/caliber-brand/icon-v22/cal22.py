import sys, math, itertools
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
INK='#0A2742'; CY='#0596BC'; BR='#22B8DA'; COR='#FF6A45'; W='#FFFFFF'; PALE='#DDF5FB'; LIGHT='#F3F5F8'
_ids=itertools.count(1)
def nid(p='i'): return f'{p}{next(_ids)}'
def P(a,r,cx,cy): return (cx+r*math.cos(math.radians(a)), cy-r*math.sin(math.radians(a)))
def arc(cx,cy,R,a,b):
    """arc from angle a to b counter-clockwise (math angles, degrees)"""
    x0,y0=P(a,R,cx,cy); x1,y1=P(b,R,cx,cy); lg=1 if (b-a)%360>180 else 0
    return f'M{x0:.3f} {y0:.3f}A{R} {R} 0 {lg} 0 {x1:.3f} {y1:.3f}'
def stroke(d,c,w,cap='round',extra=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>'
def pill(cx,cy,w,h,c,rot=0):
    t=f' transform="rotate({rot} {cx} {cy})"' if rot else ''
    return f'<rect x="{cx-w/2:.3f}" y="{cy-h/2:.3f}" width="{w:.3f}" height="{h:.3f}" rx="{w/2:.3f}" fill="{c}"{t}/>'
def tile(inner,size,bg,radius=27,border=None):
    k=nid('t')
    b=f'<rect x=".5" y=".5" width="119" height="119" rx="{radius-.5}" fill="none" stroke="{border}"/>' if border else ''
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block">'
            f'<defs><clipPath id="{k}"><rect width="120" height="120" rx="{radius}"/></clipPath></defs>'
            f'<g clip-path="url(#{k})"><rect width="120" height="120" fill="{bg}"/>{inner}</g>{b}</svg>')
