from g14 import *
from g16 import arcp, strk
# ---------- RIPPLE ----------
def rA(fg=W,acc=COR,bg=CY,badge=INK):   # solid badge, round arcs
    o=f'<circle cx="60" cy="60" r="48" fill="{badge}"/>' if badge else ''
    for r,w,op,c in [(32,9,46,fg),(20.5,8.5,52,fg)]:
        o+=strk(arcp(r,op,360-op,62,60),c,w)
    o+=f'<circle cx="62" cy="60" r="6.5" fill="{acc}"/>'
    return o
def rB(fg=INK,acc=COR,bg=W,badge=None):  # line art: monoline arcs, no badge
    o=''
    for r,op in [(44,40),(33,44),(22,50)]:
        o+=strk(arcp(r,op,360-op,58,60),fg,6)
    o+=f'<circle cx="58" cy="60" r="7" fill="{acc}"/>'
    return o
def rC(fg=W,acc=COR,bg=CY,badge=INK):   # bold bands in a squircle, straight cuts
    o=f'<rect x="12" y="12" width="96" height="96" rx="30" fill="{badge}"/>' if badge else ''
    o+=f'<path d="{ring(36,324,40,29,58)}" fill="{fg}"/>'
    o+=f'<path d="{ring(42,318,24,14,58)}" fill="{fg}"/>'
    o+=f'<circle cx="58" cy="60" r="7" fill="{acc}"/>'
    return o
# ---------- CAP KID ----------
def cap_shape(bx,by,hw,hh,cap,acc,bg,gap=7,cord=True):
    top=diamond(bx,by,hw,hh)
    o=f'<path d="M{bx-16} {by+1}V{by+9}Q{bx} {by+15} {bx+16} {by+9}V{by+1}Z" fill="{cap}"/>'
    o=f'<path d="{top}" fill="none" stroke="{bg}" stroke-width="{gap}" stroke-linejoin="round"/>'+o+rc(top,cap,3)
    if cord:
        o+=f'<path d="M{bx} {by}L{bx+hw-8} {by+2.5}V{by+15}" fill="none" stroke="{acc}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="{bx}" cy="{by}" r="3" fill="{acc}"/>'
        tx=bx+hw-8
        o+=rc(f'M{tx-2.6} {by+14}H{tx+2.6}L{tx+4.2} {by+24}H{tx-4.2}Z',acc,2)
    return o
def kA(fg=W,acc=COR,bg=CY,cap=INK):   # chunky round c, tilted cap
    o=strk(arcp(23,40,320,56,72),fg,18)
    o+=f'<g transform="rotate(-12 58 34)">'+cap_shape(58,34,31,10,cap,acc,bg)+'</g>'
    return o
def kB(fg=W,acc=COR,bg=CY,cap=INK):   # geometric: straight-cut ring, level sharp cap
    o=f'<path d="{ring(44,316,34,18,58,70)}" fill="{fg}"/>'
    bx,by,hw,hh=58,33,36,11
    top=diamond(bx,by,hw,hh)
    o+=f'<path d="{top}" fill="none" stroke="{bg}" stroke-width="8" stroke-linejoin="miter"/><path d="{top}" fill="{cap}"/>'
    tx=bx+hw-9
    o+=f'<path d="M{bx} {by}H{tx}V{by+20}" fill="none" stroke="{acc}" stroke-width="3"/>'
    o+=f'<path d="M{tx-3} {by+18}H{tx+3}L{tx+3} {by+29}L{tx} {by+26}L{tx-3} {by+29}Z" fill="{acc}"/>'
    return o
def kC(fg=W,acc=COR,bg=CY,cap=INK,ol=INK):  # sticker: thick ink outline around everything
    c=arcp(23,40,320,56,72)
    o=strk(c,ol,27)+strk(c,fg,17)
    g='<g transform="rotate(-12 58 34)">'
    top=diamond(58,34,31,10)
    g+=f'<path d="{top}" fill="{ol}" stroke="{ol}" stroke-width="10" stroke-linejoin="round"/>'+rc(top,cap if cap!=ol else W,2)
    g+=f'<path d="M58 34L81 36.5V49" fill="none" stroke="{ol}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    g+=f'<path d="M58 34L81 36.5V49" fill="none" stroke="{acc}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'
    g+=f'<path d="M78 48H84L86 59H76Z" fill="{acc}" stroke="{ol}" stroke-width="3" stroke-linejoin="round"/></g>'
    return o+g
