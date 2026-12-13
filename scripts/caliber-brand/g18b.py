from g18 import *
from tp import text_path
from math import sin,cos,radians as rd, degrees
def glyphs(txt,fontn,size,x,y,fill):
    g,w=text_path(txt,fontn,size,0,0)
    return f'<path d="{"".join(c for _,c,_,_ in g)}" fill="{fill}" transform="translate({x-w/2:.2f} {y:.2f})"/>',w
# 1 Cal C
def calC(fg=W,acc=COR,bg=INK,ball=BR,eye=INK):
    o=strk(arcp(42,42,318,58,60),fg,9)
    o+=strk(arcp(42,42,62,58,60),acc,9)
    o+=f'<circle cx="58" cy="60" r="25" fill="{ball}"/>'
    o+=f'<rect x="49" y="52" width="6" height="14" rx="3" fill="{eye}"/><rect x="61" y="52" width="6" height="14" rx="3" fill="{eye}"/>'
    return o
# 2 Pencil C
def pencilC(fg=W,acc=COR,bg=INK,lead=INK,wood='#FFE2C2'):
    cx,cy,r,w=56,60,30,15
    a0,a1=52,308
    o=strk(arcp(r,a0,a1,cx,cy),fg,w,cap='butt')
    o+=strk(arcp(r-3.2,a0,a1,cx,cy),bg,1.6,cap='butt')+strk(arcp(r+3.2,a0,a1,cx,cy),bg,1.6,cap='butt')
    # tip at a0, direction clockwise (sin a, cos a)
    x,y=P(a0,r,cx,cy); ang=degrees(__import__('math').atan2(cos(rd(a0)),sin(rd(a0))))
    o+=f'<g transform="translate({x:.2f} {y:.2f}) rotate({ang:.2f})"><path d="M-0.5 {-w/2}L14 0L-0.5 {w/2}Z" fill="{wood}"/><path d="M9.2 -2.6L14 0L9.2 2.6Z" fill="{lead}"/></g>'
    x,y=P(a1,r,cx,cy); ang=degrees(__import__('math').atan2(-cos(rd(a1)),-sin(rd(a1))))
    o+=f'<g transform="translate({x:.2f} {y:.2f}) rotate({ang:.2f})"><rect x="-0.5" y="{-w/2}" width="5" height="{w}" fill="#9FB4C2"/><path d="M4.5 {-w/2}H12Q15 {-w/2} 15 {-w/2+3}V{w/2-3}Q15 {w/2} 12 {w/2}H4.5Z" fill="{acc}"/></g>'
    return o
# 3 Bubble C (answer sheet)
def bubbleC(fg=W,acc=COR,bg=CY,txt=None):
    txt=txt or bg; o=''
    pos=[('A',38,38),('B',82,38),('C',38,82),('D',82,82)]
    for L,x,y in pos:
        if L=='C':
            o+=f'<circle cx="{x}" cy="{y}" r="19" fill="{acc}"/>'
            g,_=glyphs(L,'Outfit',24,x,y+8.5,W); o+=g
        else:
            o+=f'<circle cx="{x}" cy="{y}" r="17" fill="none" stroke="{fg}" stroke-width="4.5"/>'
            g,_=glyphs(L,'Outfit',19,x,y+6.8,fg); o+=g
    return o
# 4 Letter C
def letterC(fg=W,acc=COR,bg=CY,line=INK):
    o=f'<rect x="20" y="34" width="80" height="56" rx="7" fill="{fg}"/>'
    o+=f'<path d="M24 38L60 66L96 38" fill="none" stroke="{bg}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>'
    o+=f'<circle cx="60" cy="66" r="16" fill="{acc}"/>'
    o+=strk(arcp(7.5,45,315,60.5,66),W,4.2)
    return o
# 5 Score C (segments)
def scoreC(fg=W,acc=COR,bg=CY):
    o=''; segs=6; a0,a1=40,320; span=(a1-a0); gap=7
    for i in range(segs):
        s=a1-span*i/segs-gap/2; e=a1-span*(i+1)/segs+gap/2
        o+=f'<path d="{ring(e,s,40,24,58)}" fill="{acc if i==segs-1 else fg}" fill-opacity="{1 if i>=0 else 1}"/>'
    g,_=glyphs('1600','Outfit',13,58,64.5,fg); o+=g
    return o
# 6 Tassel C
def tasselC(fg=W,acc=COR,bg=CY,cap=INK):
    o=''
    b=diamond(50,24,30,9)
    o+=f'<path d="M36 26V33Q50 39 64 33V26Z" fill="{cap}"/>'+rc(b,cap,3)
    o+=f'<path d="M50 24 C 80 24 82 44 80 48" fill="none" stroke="{acc}" stroke-width="5" stroke-linecap="round"/>'
    o+=strk(arcp(32,52,322,56,72),fg,9)
    x,y=P(322,32,56,72)
    o+=rc(f'M{x-5:.1f} {y-2:.1f}H{x+5:.1f}L{x+7.5:.1f} {y+14:.1f}H{x-7.5:.1f}Z',acc,2.4)
    o+=f'<circle cx="80" cy="49" r="4.5" fill="{acc}"/>'
    return o
# 7 Stamp C
def stampC(fg=W,acc=COR,bg=CY):
    o=f'<g transform="rotate(-10 60 60)">'
    o+=f'<circle cx="60" cy="60" r="46" fill="none" stroke="{fg}" stroke-width="4.5"/><circle cx="60" cy="60" r="30" fill="none" stroke="{fg}" stroke-width="2.5"/>'
    txt='ADMITTED • CALIBER • '
    n=len(txt); 
    for i,ch in enumerate(txt):
        if ch==' ': continue
        a=90-i*360/n
        x,y=P(a,38,60,60)
        g,w=text_path(ch,'Outfit',10.5,0,0)
        d="".join(c for _,c,_,_ in g)
        o+=f'<path d="{d}" fill="{fg}" transform="translate({x:.2f} {y:.2f}) rotate({90-a:.2f}) translate({-w/2:.2f} 3.6)"/>'
    o+=f'<path d="{ring(45,315,21,11,60)}" fill="{acc}"/>'
    return o+'</g>'
# 8 Gate C (arch with keystone)
def gateC(fg=W,acc=COR,bg=CY):
    o=f'<path d="{ring(0,270,38,22,62,64)}" fill="{fg}"/>'
    # pillar foot under left
    o+=f'<path d="M24 64H40V100H24Z" fill="{fg}"/><path d="M18 100H46V106H18Z" fill="{fg}"/>'
    # keystone at top
    o+=f'<path d="M55 22L69 22L67 40L57 40Z" fill="{acc}" stroke="{bg}" stroke-width="3" stroke-linejoin="round"/>'
    # path through the gate
    o+=f'<path d="M62 106L78 70H86L74 106Z" fill="{fg}" fill-opacity=".35"/>'
    return o

def pencilC(fg=W,acc=COR,bg=INK,lead=INK,wood='#FFE2C2'):
    import math
    cx,cy,r,w=56,61,31,17
    a0,a1=50,306
    o=strk(arcp(r,a0,a1,cx,cy),fg,w,cap='butt')
    o+=strk(arcp(r+w/2-3.2,a0,a1,cx,cy),'#CDE6EE',2.6,cap='butt')
    x,y=P(a0,r,cx,cy); ang=math.degrees(math.atan2(math.cos(rd(a0)),math.sin(rd(a0))))
    o+=f'<g transform="translate({x:.2f} {y:.2f}) rotate({ang:.2f})"><path d="M-0.6 {-w/2}L15 0L-0.6 {w/2}Z" fill="{wood}"/><path d="M10 -2.9L15 0L10 2.9Z" fill="{lead}"/></g>'
    x,y=P(a1,r,cx,cy); ang=math.degrees(math.atan2(-math.cos(rd(a1)),-math.sin(rd(a1))))
    o+=f'<g transform="translate({x:.2f} {y:.2f}) rotate({ang:.2f})"><rect x="-0.6" y="{-w/2}" width="6" height="{w}" fill="#9FB4C2"/><path d="M5.4 {-w/2}H12Q16 {-w/2} 16 {-w/2+4}V{w/2-4}Q16 {w/2} 12 {w/2}H5.4Z" fill="{acc}"/></g>'
    return o
def planeC(fg=W,acc=COR,bg=CY):
    import math
    cx,cy,r=56,62,32
    o=f'<path d="{arcp(r,48,318,cx,cy)}" fill="none" stroke="{fg}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 13"/>'
    o+=f'<path d="{arcp(r,48,62,cx,cy)}" fill="none" stroke="{fg}" stroke-width="7" stroke-linecap="round"/>'
    x,y=P(322,r,cx,cy)
    g=f'<g transform="translate({x+3:.2f} {y-4:.2f}) rotate(-48)">'
    g+=f'<path d="M22 0L-12 -14L-5 0Z" fill="{acc}"/><path d="M22 0L-5 0L-12 14Z" fill="{SIDE_C}"/><path d="M22 0L-5 0L-1 7Z" fill="{acc}"/></g>'
    return o+g
SIDE_C='#D04A2A'
