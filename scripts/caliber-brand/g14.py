from math import cos,sin,radians as rad
CY='#0596BC'; BR='#13A9D3'; INK='#0A2742'; COR='#FF6A45'; W='#FFFFFF'
def P(a,r,cx=60,cy=60): return (cx+r*cos(rad(a)), cy-r*sin(rad(a)))
def f(p): return f'{p[0]:.2f} {p[1]:.2f}'
def ring(a0,a1,R,r,cx=60,cy=60):
    # sector of annulus from a0 to a1 counterclockwise (degrees, math orientation)
    large=1 if (a1-a0)%360>180 else 0
    return (f'M{f(P(a0,R,cx,cy))}A{R} {R} 0 {large} 0 {f(P(a1,R,cx,cy))}'
            f'L{f(P(a1,r,cx,cy))}A{r} {r} 0 {large} 1 {f(P(a0,r,cx,cy))}Z')
def rc(d,c,rnd=2.5): return f'<path d="{d}" fill="{c}" stroke="{c}" stroke-width="{rnd}" stroke-linejoin="round"/>'
def diamond(x,y,rx,ry=None): ry=ry or rx; return f'M{x:.2f} {y-ry:.2f}L{x+rx:.2f} {y:.2f}L{x:.2f} {y+ry:.2f}L{x-rx:.2f} {y:.2f}Z'
def tile(inner,size=200,bg=CY,r=0.225,shape='sq'):
    s=f'<rect width="120" height="120" rx="{120*r}" fill="{bg}"/>' if shape=='sq' else (f'<circle cx="60" cy="60" r="60" fill="{bg}"/>' if bg else '')
    return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:inline-block;margin:6px">{s}{inner}</svg>'

# A gem: ring c + diamond
def gem(fg=W,acc=COR,R=38,sw=15,op=42,dr=None,cx=58):
    r=R-sw; dr=dr or r-4.5
    return rc(ring(op,360-op,R,r,cx),fg)+rc(diamond(cx,60,dr),acc,2)

# B cap: ring c + mortarboard rhombus on top, tassel in opening
def cap(fg=W,bg=CY,acc=COR,R=34,sw=14,op=44,cx=56,cy=68):
    r=R-sw; o=rc(ring(op,360-op,R,r,cx,cy),fg)
    bx=cx+2; by=cy-R-3; hw=36; hh=11
    b=diamond(bx,by,hw,hh)
    o+=f'<path d="{b}" fill="none" stroke="{bg}" stroke-width="8" stroke-linejoin="round"/>'+rc(b,fg,3)
    tx=bx+hw-8
    o+=f'<path d="M{bx} {by}L{tx} {by+3}V{by+24}" fill="none" stroke="{acc}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'
    o+=rc(f'M{tx-3.4} {by+22}H{tx+3.4}L{tx+4.4} {by+31}H{tx-4.4}Z',acc,1.6)
    return o

# C rise: c split in two halves, top half lifted up-right
def rise(fg=W,acc=COR,R=38,sw=15,op=40,cx=58,lift=7,gap=4):
    r=R-sw
    lo=ring(180+gap/2/1.0, 360-op, R,r,cx,60)
    # top half: from op to 180, shifted
    hi=ring(op,180-gap/2,R,r,cx+lift*0.0,60-lift)
    return rc(lo,fg)+rc(hi,acc)

def gem2(fg=W,acc=COR,R=40,sw=14,op=40,cx=58,gp=7):
    r=R-sw; dr=r-gp
    return rc(ring(op,360-op,R,r,cx),fg)+rc(diamond(cx,60,dr),acc,2.4)

def cap2(fg=W,bg=CY,acc=COR,R=33,sw=13.5,op=46,cx=58,cy=69):
    r=R-sw; o=rc(ring(op,360-op,R,r,cx,cy),fg)
    bx=cx; by=cy-R+1; hw=31; hh=10
    b=diamond(bx,by,hw,hh)
    o+=f'<path d="{b}" fill="none" stroke="{bg}" stroke-width="9" stroke-linejoin="round"/>'+rc(b,fg,3.5)
    tx=bx+hw-9
    o+=f'<path d="M{bx} {by}L{tx} {by+2.2}V{by+22}" fill="none" stroke="{acc}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
    o+=f'<circle cx="{bx}" cy="{by}" r="2.6" fill="{acc}"/>'
    o+=rc(f'M{tx-2.6} {by+20}H{tx+2.6}L{tx+4} {by+30}H{tx-4}Z',acc,1.8)
    return o

def bookmark(fg=W,bg=CY,acc=COR,R=40,sw=14,op=42,cx=56):
    r=R-sw; o=rc(ring(op,360-op,R,r,cx),fg)
    # ribbon hanging from top terminal inner edge into opening
    x0,y0=P(op,r+sw/2,cx); w=10
    x=x0-3; top=y0-2; bot=72
    rib=f'M{x-w/2:.2f} {top:.2f}H{x+w/2:.2f}V{bot}L{x:.2f} {bot-6}L{x-w/2:.2f} {bot}Z'
    o+=f'<path d="{rib}" fill="none" stroke="{bg}" stroke-width="6" stroke-linejoin="round"/>'+rc(rib,acc,1.6)
    return o

def rise2(fg=W,acc=COR,R=40,sw=14,op=40,cx=58,lift=6,gap=5):
    r=R-sw
    lo=ring(180, 360-op, R,r,cx,60+gap/2)
    hi=ring(op,180,R,r,cx+lift,60-gap/2-lift*0.0)
    return rc(lo,fg)+rc(hi,acc)
