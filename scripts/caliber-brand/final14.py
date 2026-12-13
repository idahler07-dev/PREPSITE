from g14 import *
from tp import text_path
def gemF(fg=W,acc=COR,bg=None): return rc(ring(40,320,40,26,58),fg)+rc(diamond(58,60,13),acc,3)
def capF(fg=W,acc=COR,bg=CY): return cap2(fg,bg,acc)
def bookF(fg=W,acc=COR,bg=CY,cx=57):
    R=40; o=rc(ring(42,318,R,26,cx),fg)
    x=cx+11; w=11; top=60-R-1; bot=74
    rib=f'M{x-w/2:.2f} {top}H{x+w/2:.2f}V{bot}L{x:.2f} {bot-6.5}L{x-w/2:.2f} {bot}Z'
    return o+f'<path d="{rib}" fill="none" stroke="{bg}" stroke-width="7" stroke-linejoin="round"/>'+rc(rib,acc,2)
def riseF(fg=W,acc=COR,bg=None,cx=56):
    lo=ring(180,320,40,26,cx,62); hi=ring(40,180,40,26,cx+5,57)
    return rc(lo,fg)+rc(hi,acc)
# wordmark "caliber" lowercase Outfit with own i-dot
def word(fill,dot,dotshape='circle',size=100):
    g,w=text_path('calıber','Outfit',size,0,0,-0.02)
    d=''.join(c for _,c,_,_ in g)
    ix=[x for ch,_,x,_ in g if ch=='ı'][0]; k=size/1000
    dx=ix+138*k; dy=-646*k; r=86*k
    ds=f'<circle cx="{dx:.2f}" cy="{dy:.2f}" r="{r:.2f}" fill="{dot}"/>' if dotshape=='circle' else f'<path d="{diamond(dx,dy,r*1.2)}" fill="{dot}" stroke="{dot}" stroke-width="{r*0.25:.2f}" stroke-linejoin="round"/>'
    return f'<path d="{d}" fill="{fill}"/>'+ds, w
def lockup(markfn,fg,acc,bg,h=80,dotshape='circle',wordfill=None):
    wd,ww=word(wordfill or fg,acc,dotshape,100)
    # mark box 120 scaled to h ; word cap height ~ (x-height 0.5*100) -> scale word so x-height ~ 0.42h
    s=h/120; ws=h*0.62/100
    W_=h+ h*0.12 + ww*ws
    return (f'<svg viewBox="0 0 {W_:.1f} {h}" style="height:{h}px;width:auto;display:block;overflow:visible">'
            f'<g transform="scale({s})">{markfn(fg,acc,bg)}</g>'
            f'<g transform="translate({h*1.08:.1f} {h*0.76:.1f}) scale({ws})">{wd}</g></svg>')
def bookF(fg=W,acc=COR,bg=CY,cx=58):
    R=40; o=rc(ring(40,320,R,26,cx),fg)
    x=cx+4; w=12; top=60-R-4; bot=78
    rib=f'M{x-w/2:.2f} {top}H{x+w/2:.2f}V{bot}L{x:.2f} {bot-7}L{x-w/2:.2f} {bot}Z'
    return o+f'<path d="{rib}" fill="none" stroke="{bg}" stroke-width="7" stroke-linejoin="round"/>'+rc(rib,acc,2)
