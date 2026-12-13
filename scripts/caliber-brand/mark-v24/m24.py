import sys, math, itertools
import os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','icon-v23'))
from c23 import poly_d, circ, ell, stadium, tile, INK, CY, BR, COR, W, LIGHT, nid
from shapely.geometry import Polygon, Point, box, LineString
from shapely import affinity
from shapely.ops import unary_union

def C_shape(cx,cy,Ro,sw,half=38,term='round'):
    """bold C opening to the right. half = half-opening angle (deg) measured at the stroke centreline."""
    Ri=Ro-sw; Rm=(Ro+Ri)/2
    ring=circ(cx,cy,Ro,1440).difference(circ(cx,cy,Ri,1440))
    if term in ('round','radial'):
        # wedge removal at +-half around 0deg, then optional round caps
        far=Ro*3
        wedge=Polygon([(cx,cy),(cx+far*math.cos(math.radians(half)),cy-far*math.sin(math.radians(half))),
                       (cx+far,cy),(cx+far*math.cos(math.radians(-half)),cy-far*math.sin(math.radians(-half)))])
        g=ring.difference(wedge)
        if term=='round':
            # trim the band ends back by sw/2 and add round caps so total length is unchanged
            back=math.degrees((sw/2)/Rm); h2=half+back
            wedge2=Polygon([(cx,cy),(cx+far*math.cos(math.radians(h2)),cy-far*math.sin(math.radians(h2))),
                            (cx+far,cy),(cx+far*math.cos(math.radians(-h2)),cy-far*math.sin(math.radians(-h2)))])
            g=ring.difference(wedge2)
            for a in (h2,-h2):
                g=g.union(circ(cx+Rm*math.cos(math.radians(a)),cy-Rm*math.sin(math.radians(a)),sw/2,720))
        return g
    if term=='vertical':
        d=Rm*math.cos(math.radians(half))     # cut line through the centreline point at +-half
        return ring.difference(box(cx+d,cy-Ro-1,cx+Ro+1,cy+Ro+1))
    if term=='slot':
        hh=Rm*math.sin(math.radians(half))    # slot half-height at the centreline
        return ring.difference(box(cx,cy-hh,cx+Ro+1,cy+hh))
    raise ValueError(term)

def eyes(cx,cy,kind='oval',w=10,h=15,gap=None,dx=0,dy=0):
    gap=w if gap is None else gap
    xs=(cx+dx-(gap+w)/2, cx+dx+(gap+w)/2)
    out=[]
    for x in xs:
        if kind=='oval': out.append(ell(x,cy+dy,w/2,h/2))
        elif kind=='pill': out.append(affinity.translate(stadium(w,h),x,cy+dy))
        elif kind=='round': out.append(circ(x,cy+dy,w/2))
    return out

def glyph(geoms,fill=W):
    return f'<path d="{poly_d(unary_union(geoms))}" fill="{fill}" fill-rule="evenodd"/>'

def C_stress(cx,cy,Ro,ri,shift,half=36,rot=0,N=1440):
    """C with stress: outer circle at (cx,cy), inner circle shifted right by `shift` -> thick back, lighter arms.
    Ends cut radially (from the outer centre) and rounded with a cap whose radius = local half-stroke."""
    outer=circ(cx,cy,Ro,N); inner=circ(cx+shift,cy,ri,N)
    ring=outer.difference(inner)
    def stroke_at(a):
        c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
        t=shift*c+math.sqrt(ri*ri-(shift*s)**2); return Ro-t, t
    sw,t=stroke_at(half); back=math.degrees((sw/2)/((Ro+t)/2)); h2=half+back
    far=Ro*3
    wedge=Polygon([(cx,cy),(cx+far*math.cos(math.radians(h2)),cy-far*math.sin(math.radians(h2))),(cx+far,cy),
                   (cx+far*math.cos(math.radians(-h2)),cy-far*math.sin(math.radians(-h2)))])
    g=ring.difference(wedge)
    for a in (h2,-h2):
        sw2,t2=stroke_at(a); rm=(Ro+t2)/2
        g=g.union(circ(cx+rm*math.cos(math.radians(a)),cy-rm*math.sin(math.radians(a)),sw2/2,720))
    # closing: melts the small kinks where the round end meets the tapering arm
    g=g.buffer(1.6,quad_segs=32).buffer(-1.6,quad_segs=32)
    if rot: g=affinity.rotate(g,rot,origin=(cx,cy))
    return g
def wink_arc(x,y,w,sw):
    pts=[(x+w/2*math.cos(math.radians(a)), y+ (w*0.42)*(-math.sin(math.radians(a)))+w*0.18) for a in range(20,161,4)]
    return LineString(pts).buffer(sw/2,cap_style=1,quad_segs=16)
