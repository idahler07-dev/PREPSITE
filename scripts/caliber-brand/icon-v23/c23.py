import sys, math
import os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','icon-v22'))
from final22 import *          # INK CY BR COR W PALE LIGHT nid P arc pill tile rot band text_path word lockup
from shapely.geometry import Polygon, Point, MultiPolygon, LineString
from shapely import affinity
from shapely.ops import unary_union

HX, HY = 62.5, 61.0             # head centre on the 120 grid (optically centred: bbox + mass balanced)
R, SW, OP = 35.0, 12.0, 46.0    # ring centreline radius, stroke (= eye width), half-opening (deg)
RI, RO = R-SW/2, R+SW/2         # 29 / 41
GEO=dict(R=R,SW=SW)
def setgeo(R_,SW_,hx=None,hy=None):
    global RI,RO,HX,HY
    GEO['R']=R_; GEO['SW']=SW_; RI=R_-SW_/2; RO=R_+SW_/2
    if hx is not None: HX=hx
    if hy is not None: HY=hy

# ---------- geometry helpers ----------
def poly_d(g, nd=2):
    """shapely (Multi)Polygon -> svg path data (use fill-rule evenodd)"""
    if g.is_empty: return ''
    g=g.simplify(0.006,preserve_topology=True)
    polys = list(g.geoms) if hasattr(g,'geoms') else [g]
    out=[]
    for p in polys:
        for ring_ in [p.exterior]+list(p.interiors):
            cs=list(ring_.coords)[:-1]
            out.append('M'+'L'.join(f'{x:.{nd}f} {y:.{nd}f}' for x,y in cs)+'Z')
    return ''.join(out)
def sellipse(a,b,n=2.0,N=360):
    pts=[]
    for i in range(N):
        t=2*math.pi*i/N; c,s=math.cos(t),math.sin(t)
        pts.append((a*math.copysign(abs(c)**(2/n),c), b*math.copysign(abs(s)**(2/n),s)))
    return Polygon(pts)
def circ(x,y,r,N=240): return Point(x,y).buffer(r, N//4)
def ell(x,y,a,b,ang=0):
    g=affinity.scale(Point(0,0).buffer(1,90),a,b)
    if ang: g=affinity.rotate(g,ang,origin=(0,0))
    return affinity.translate(g,x,y)
def place(g,x,y,tilt):
    return affinity.translate(affinity.rotate(g,tilt,origin=(0,0)),x,y)

# ---------- the C ring (exact bands, global light-safe: tilt applied to angles) ----------
def ring(fg,acc,hx=None,hy=None,R_=None,sw=None,op=OP,tilt=-8,tip=24,gapu=3.2):
    R_=R_ or GEO['R']; sw=sw or GEO['SW']; hx=HX if hx is None else hx; hy=HY if hy is None else hy
    off=-tilt; g=math.degrees(gapu/R_)
    a_t0=op+off; a_t1=op+tip+off; a_m0=a_t1+g; a_m1=360-op+off
    return band(hx,hy,R_,sw,a_m0,a_m1,False,True,fg)+band(hx,hy,R_,sw,a_t0,a_t1,True,False,acc)

# ---------- eyes ----------
def eye_shape(w,h,n=2.0,squint=0.0,curv=0.10):
    """eye outline centred at 0,0 (local).
    squint: how much of the eye height the smiling lower lid hides at the centre line (0..0.4)
    curv:   how much the lid curves up in the middle (fraction of h)"""
    e=sellipse(w/2,h/2,n)
    if squint>0:
        b=h/2; apex=b-squint*h; d=max(curv*h,0.05); half=w/2*1.08
        rr=(half*half+d*d)/(2*d)
        e=e.difference(circ(0,apex+rr,rr,1440))
    return e
EYES = {
  # name: (near eye dx,dy,w,h) , (far eye dx,dy,w,h), n, squint, catchlights [(fx,fy,fr)] as fractions of w/h
  'sparkle': dict(e1=(3.0,-2.0,9.2,20.5), e2=(17.0,-2.6,8.0,19.0), n=2.0, squint=0.0, curv=0,
                  cl=[(-.18,-.26,.24),(.17,.12,.11)]),
  'smile':   dict(e1=(3.0,-1.6,9.4,21.0), e2=(17.0,-2.2,8.2,19.6), n=2.0, squint=0.18, curv=0.10,
                  cl=[(-.18,-.24,.24)]),
  'glance':  dict(e1=(4.0,-3.6,9.0,20.0), e2=(17.6,-4.4,7.8,18.6), n=2.0, squint=0.0, curv=0,
                  cl=[(.10,-.30,.24),(-.14,.05,.10)]),
  'wink':    dict(e1=(3.0,-2.0,9.4,20.8), e2=(17.2,-1.0,8.6,0.0), n=2.0, squint=0.18, curv=0.10,
                  cl=[(-.18,-.24,.24)], wink=True),
}
def stadium(w,h):
    r=w/2; core=LineString([(0,-(h/2-r)),(0,(h/2-r))]) if h>w else Point(0,0)
    return core.buffer(r,quad_segs=64)
def eye_geoms(style,hx=None,hy=None,tilt=-8,scale=1.0):
    hx=HX if hx is None else hx; hy=HY if hy is None else hy
    """returns list of (eye_polygon_global, [catchlight polygons global], kind, glow polygon) """
    s=EYES[style] if isinstance(style,str) else style; out=[]
    for k,key in enumerate(('e1','e2')):
        dx,dy,w,h=s[key]; dx*=scale; dy*=scale; w*=scale; h*=scale
        x,y=rot(hx+dx,hy+dy,hx,hy,tilt)
        if (key=='e2' and s.get('wink')) or s.get('joy'):
            # closed happy eye: a thick arc (^), same visual weight as an open eye stroke
            k=w/16.5   # tutor 'happy' eye arch (160-grid), scaled so it weighs the same as an open eye
            P0,P1,P2,P3=(-9*k,4.75*k),(-8*k,-1.25*k),(-5.5*k,-4.75*k),(0,-4.75*k)
            pts=[]
            for i in range(41):
                u=i/40; a,b_,c,d_=(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3
                pts.append((a*P0[0]+b_*P1[0]+c*P2[0]+d_*P3[0], a*P0[1]+b_*P1[1]+c*P2[1]+d_*P3[1]))
            pts=pts+[(-x,y) for x,y in reversed(pts[:-1])]
            line=LineString(pts).buffer(3.75*k*1.05, cap_style=1, join_style=1, quad_segs=24)
            out.append((place(line,x,y,tilt),[],'wink',None)); continue
        if s.get('shape')=='pill':
            e=stadium(w,h)
            if s['squint']>0:
                b=h/2; apex=b-s['squint']*h; d=max(s['curv']*h,0.05); half=w/2*1.08
                rr=(half*half+d*d)/(2*d); e=e.difference(circ(0,apex+rr,rr,1440))
        else:
            e=eye_shape(w,h,s['n'],s['squint'],s['curv'])
        cls=[]
        for c in s['cl']:
            fx,fy,fr=c[:3]; ry=c[3] if len(c)>3 else 1.0; ang=c[4] if len(c)>4 else 0
            cls.append(place(ell(fx*w,fy*h,fr*w,fr*w*ry,ang),x,y,tilt))
        eg=place(e,x,y,tilt)
        if s.get('carc'):
            ca=s['carc']   # (cx_frac, cy_frac, rx_frac, ry_frac, a0, a1, stroke_frac)
            pts=[]
            for i in range(61):
                a=math.radians(ca[4]+(ca[5]-ca[4])*i/60)
                pts.append((ca[0]*w+ca[2]*w*math.cos(a), ca[1]*h-ca[3]*h*math.sin(a)))
            cls.append(place(LineString(pts).buffer(ca[6]*w/2,cap_style=1,quad_segs=16),x,y,tilt))
        cls=[c.intersection(eg.buffer(-0.35)) for c in cls]
        gl=None
        if s.get('glow'):   # crescent of bounce light along the bottom of the eye
            gy=s['glow']*h
            gl=place(e.difference(affinity.translate(e,0,-gy)),x,y,tilt)
        out.append((eg,cls,'open',gl))
    return out

def eyes_flat(style,fg,tilt=-8,shine=True,**kw):
    """one-colour eyes with catchlight cut-outs (for the minimal logo)"""
    d=''
    for eg,cls,kind,gl in eye_geoms(style,tilt=tilt,**kw):
        g=eg
        if shine:
            for c in cls: g=g.difference(c)
        d+=poly_d(g)
    return f'<path d="{d}" fill="{fg}" fill-rule="evenodd"/>'

# ---------- character: Cal in its C hood ----------
THEMES={
 # bg top, bg bottom, hood light, hood shade, face light, face mid, face dark, eye, eye glow, hood-shadow colour, drop colour
 'cyan': dict(bgA='#0CA6D0',bgB='#0588AF',hoodA='#FFFFFF',hoodB='#D6F1F8',faceA='#74E0F6',faceB='#3DC9EA',faceC='#1AAAD3',
              eye=INK,glow='#1F6C99',hsh='#04607F',drop='#03445E',dropo=.30, tipA='#FF8460',tipB='#F2552F'),
 'pale': dict(bgA='#F2FBFE',bgB='#D4F1F9',hoodA='#1A4C73',hoodB='#0A2742',faceA='#74E0F6',faceB='#3DC9EA',faceC='#1AAAD3',
              eye=INK,glow='#1F6C99',hsh='#04607F',drop='#0A2742',dropo=.16, tipA='#FF8460',tipB='#F2552F'),
 'ink':  dict(bgA='#123A60',bgB='#0A2742',hoodA='#FFFFFF',hoodB='#D6F1F8',faceA='#74E0F6',faceB='#3DC9EA',faceC='#1AAAD3',
              eye=INK,glow='#1F6C99',hsh='#04607F',drop='#000814',dropo=.40, tipA='#FF8460',tipB='#F2552F'),
}
def character(style='smile',theme='cyan',tilt=-8,fr=None,drop=True,hoodshadow=True,glow='grad',blush=False,eshadow=0.0,hood=None,blush_xy=((-4.0,12.5),(21.5,11.9)),blush_r=(4.4,2.5),escale=1.0,anim=False):
    t=THEMES[theme]; fr=fr or RI+2.5
    bg,hg,tg,fg_,eg,fl,fb,cl=(nid(p) for p in 'bhtfegqc')
    D=(f'<defs>'
       f'<linearGradient id="{bg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{t["bgA"]}"/><stop offset="1" stop-color="{t["bgB"]}"/></linearGradient>'
       f'<linearGradient id="{hg}" gradientUnits="userSpaceOnUse" x1="{HX-RO}" y1="{HY-RO}" x2="{HX+RO*.6}" y2="{HY+RO}"><stop offset="0" stop-color="{t["hoodA"]}"/><stop offset="1" stop-color="{t["hoodB"]}"/></linearGradient>'
       f'<linearGradient id="{tg}" gradientUnits="userSpaceOnUse" x1="{HX}" y1="{HY-RO}" x2="{HX+RO}" y2="{HY-RO*.3}"><stop offset="0" stop-color="{t["tipA"]}"/><stop offset="1" stop-color="{t["tipB"]}"/></linearGradient>'
       f'<radialGradient id="{fg_}" gradientUnits="userSpaceOnUse" cx="{HX-fr*.35}" cy="{HY-fr*.45}" r="{fr*1.55}"><stop offset="0" stop-color="{t["faceA"]}"/><stop offset=".5" stop-color="{t["faceB"]}"/><stop offset="1" stop-color="{t["faceC"]}"/></radialGradient>'
       f'<linearGradient id="{eg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{t["eye"]}"/><stop offset=".6" stop-color="{t["eye"]}"/><stop offset="1" stop-color="{t["glow"]}"/></linearGradient>'
       f'<filter id="{fl}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="2.2"/></filter>'
       f'<filter id="{fb}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="3.2"/></filter>'
       f'<clipPath id="{cl}"><circle cx="{HX}" cy="{HY}" r="{fr}"/></clipPath>'
       f'</defs>')
    o=D+f'<rect width="120" height="120" fill="url(#{bg})"/>'
    sil=ring('#000','#000',tilt=tilt)+f'<circle cx="{HX}" cy="{HY}" r="{fr}" fill="#000"/>'
    if drop:
        o+=f'<g filter="url(#{fb})" opacity="{t["dropo"]}" transform="translate(1.6 3.4)" style="color:{t["drop"]}">'+sil.replace('#000',t['drop'])+'</g>'
    o+=f'<circle cx="{HX}" cy="{HY}" r="{fr}" fill="url(#{fg_})"/>'
    if hoodshadow:
        o+=(f'<g clip-path="url(#{cl})"><g filter="url(#{fl})" opacity=".55" transform="translate(1.2 2.0)">'
            +ring(t['hsh'],t['hsh'],tilt=tilt)+'</g></g>')
    o+=ring(hood or f'url(#{hg})',f'url(#{tg})',tilt=tilt)
    if blush:
        bl=nid('bl')
        o+=f'<defs><radialGradient id="{bl}"><stop offset="0" stop-color="{blush}"/><stop offset=".45" stop-color="{blush}" stop-opacity=".85"/><stop offset="1" stop-color="{blush}" stop-opacity="0"/></radialGradient></defs>'
        blush=f'url(#{bl})'
        for dx,dy in blush_xy:
            x,y=rot(HX+dx,HY+dy,HX,HY,tilt)
            o+=f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{blush_r[0]}" ry="{blush_r[1]}" fill="{blush}" transform="rotate({tilt} {x:.2f} {y:.2f})"/>'
    G=eye_geoms(style,tilt=tilt,scale=escale)
    if eshadow:   # the eyes cast the same soft shadow as the hood (one light, top-left)
        sh=''.join(f'<path d="{poly_d(e)}"/>' for e,_,_,_ in G)
        o+=f'<g clip-path="url(#{cl})"><g filter="url(#{fl})" opacity="{eshadow}" fill="{t["hsh"]}" transform="translate(0.7 1.5)">{sh}</g></g>'
    o+='<g class="eyes">' if anim else ''
    for egm,cls,kind,gl in G:
        o+='<g class="eye">' if anim else ''
        o+=f'<path d="{poly_d(egm)}" fill="{("url(#"+eg+")") if glow=="grad" else t["eye"]}" fill-rule="evenodd"/>'
        if glow=='flat' and gl is not None and not gl.is_empty: o+=f'<path d="{poly_d(gl)}" fill="{t["glow"]}"/>'
        for c in cls: o+=f'<path d="{poly_d(c)}" fill="#fff"/>'
        o+='</g>' if anim else ''
    o+='</g>' if anim else ''
    return o

# ---------- minimal: same geometry, one colour + coral ----------
def minimal23(style='bright',fg=W,acc=COR,tilt=-8,shine=True,escale=1.0,eye=None):
    return ring(fg,acc,tilt=tilt)+eyes_flat(style,eye or fg,tilt=tilt,shine=shine,scale=escale)
