from g17 import *
# ---- extra cap kid ----
def kD(fg=W,acc=COR,bg=CY,cap=INK,badge=INK):  # circle badge stamp
    o=f'<circle cx="60" cy="60" r="50" fill="{badge}"/>'
    o+=strk(arcp(19,40,320,57,70),fg,15)
    o+='<g transform="rotate(-12 58 41)">'+cap_shape(58,41,25,8,fg if cap==badge else cap,acc,badge,6)+'</g>'
    return o
def kE(fg=W,acc=COR,bg=CY,cap=INK):  # cap tossed
    o=strk(arcp(24,40,320,54,76),fg,18)
    o+='<g transform="rotate(-24 70 28)">'+cap_shape(70,28,26,8.5,cap,acc,bg,0)+'</g>'
    o+=f'<path d="M40 40l-4-4M48 33l-2-5M33 50l-5-2" stroke="{acc}" stroke-width="3" stroke-linecap="round"/>'
    return o
def kG(fg=W,acc=COR,bg=CY,cap=None):  # line style
    o=strk(arcp(26,42,318,58,72),fg,8)
    g='<g transform="rotate(-10 58 36)">'
    g+=f'<path d="{diamond(58,36,30,9.5)}" fill="{bg}" stroke="{fg}" stroke-width="6" stroke-linejoin="round"/>'
    g+=f'<path d="M58 36L80 38V50" fill="none" stroke="{acc}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="53" r="4" fill="{acc}"/></g>'
    return o+g
def kH(fg=W,acc=COR,bg=CY,cap=INK):  # board IS the top of the c
    o=f'<path d="{ring(150,318,34,18,58,70)}" fill="{fg}"/>'
    o+=f'<path d="M58 70m0 0" />'
    # board as top stroke: flat rhombus spanning top of c
    b=diamond(56,40,40,12)
    o+=f'<path d="{b}" fill="none" stroke="{bg}" stroke-width="7" stroke-linejoin="round"/>'+rc(b,cap,3)
    o+=f'<path d="M56 40L86 43V60" fill="none" stroke="{acc}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>'+rc('M83 58H89L91 69H81Z',acc,2)
    return o
# ---- extra ripple ----
def rD(fg=W,acc=COR,bg=CY,badge=INK):  # ripple from a cap diamond
    o=f'<circle cx="60" cy="60" r="48" fill="{badge}"/>' if badge else ''
    for r,w,op in [(32,9,46),(20.5,8.5,52)]:
        o+=strk(arcp(r,op,360-op,62,60),fg,w)
    o+=rc(diamond(62,60,9,6),acc,2.5)
    return o
def rE(fg=INK,acc=COR,bg=W,badge=None):  # stepped weights, growing outward
    o=''
    for r,w,op in [(42,12,40),(26,8,46),(14,5,56)]:
        o+=strk(arcp(r,op,360-op,58,60),fg,w)
    o+=f'<circle cx="58" cy="60" r="4.5" fill="{acc}"/>'
    return o
def rF(fg=CY,acc=COR,bg=W,badge=None,hole=None):  # cut-out disc
    hole=hole or bg
    o=f'<circle cx="60" cy="60" r="46" fill="{fg}"/>'
    for r,w,op in [(30,6,46),(18,6,54)]:
        o+=strk(arcp(r,op,360-op,62,60),hole,w)
    o+=f'<path d="M62 60L110 30V90Z" fill="{hole}"/>'
    o+=f'<circle cx="62" cy="60" r="7" fill="{acc}"/>'
    return o
def rH(fg=W,acc=COR,bg=CY,badge=INK,ol=INK):  # sticker ripple
    o=''
    for r,w,op in [(34,10,46),(21,9,52)]:
        d=arcp(r,op,360-op,60,60); o+=strk(d,ol,w+8)
    for r,w,op in [(34,10,46),(21,9,52)]:
        o+=strk(arcp(r,op,360-op,60,60),fg,w)
    o+=f'<circle cx="60" cy="60" r="7.5" fill="{acc}" stroke="{ol}" stroke-width="4"/>'
    return o
