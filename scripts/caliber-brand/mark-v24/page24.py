import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mark24 import *
PH=[('#FF9F43','M40 80L60 40L80 80Z'),('#7C5CFF','M40 40H80V80H40Z'),('#22C55E','M60 38A22 22 0 1 0 60.1 38Z'),('#F43F5E','M38 60H82M60 38V82'),
    ('#0EA5E9','M40 50H80M40 60H80M40 70H70'),('#EAB308','M60 36L66 54H84L70 64L76 82L60 71L44 82L50 64L36 54H54Z'),('#64748B','M42 42L78 78M78 42L42 78'),('#14B8A6','M40 70Q60 30 80 70')]
def ph(c,d,size): return tile(f'<path d="{d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',size,c)
def phone(icon_svg,label,dark=False):
    cells=[]; k=0
    for i in range(12):
        if i==5: cells.append(f'<div class="app">{icon_svg}<span>Caliber</span></div>')
        else:
            c,d=PH[k%len(PH)]; k+=1; cells.append(f'<div class="app">{ph(c,d,52)}<span>App</span></div>')
    bg='linear-gradient(160deg,#1B2440,#3A2150)' if dark else 'linear-gradient(160deg,#BFD7F2,#E9D9F5)'
    return f'<div class="phone" style="background:{bg}"><div class="scr{" dk" if dark else ""}">{"".join(cells)}</div><div class="cap{" dk" if dark else ""}">{label}</div></div>'
def construction():
    s=SPEC; cx,cy=s['cx'],s['cy']; ex=cx+s['shift']; half=s['half']
    ln='stroke="#FF6A45" stroke-width=".45" fill="none"'
    o=mark('#DDF2F8','#BFE6F2')
    o+=f'<circle cx="{cx}" cy="{cy}" r="{s["Ro"]}" {ln}/><circle cx="{cx+s["shift"]}" cy="{cy}" r="{s["ri"]}" {ln} stroke-dasharray="1.6 1.2"/>'
    o+=f'<circle cx="{cx}" cy="{cy}" r=".9" fill="#FF6A45"/><circle cx="{cx+s["shift"]}" cy="{cy}" r=".9" fill="#0A2742"/>'
    for a in (half,-half):
        x=cx+52*math.cos(math.radians(a)); y=cy-52*math.sin(math.radians(a))
        o+=f'<line x1="{cx}" y1="{cy}" x2="{x:.2f}" y2="{y:.2f}" {ln} stroke-dasharray="1.2 1.2"/>'
    o+=f'<line x1="{cx-46}" y1="{cy}" x2="{cx+50}" y2="{cy}" stroke="#98A2B3" stroke-width=".3"/>'
    for dx in (-(s['gap']+s['ew'])/2,(s['gap']+s['ew'])/2):
        o+=f'<ellipse cx="{ex+dx}" cy="{cy+s["edy"]}" rx="{s["ew"]/2}" ry="{s["eh"]/2}" {ln}/>'
    t='font-family="Inter,system-ui" font-size="3.6" fill="#475467"'
    o+=f'<text x="{cx-38}" y="{cy-36}" {t}>outer circle</text><text x="{cx-14}" y="{cy+31}" {t}>inner circle, shifted right</text>'
    o+=f'<text x="{cx+20}" y="{cy-40}" {t}>{2*half:.0f}° opening</text>'
    return f'<svg viewBox="10 8 110 104" style="width:100%;max-width:420px;height:auto;display:block;margin:0 auto;background:#fff">{o}</svg>'
fav16=tile(fav_mark(),16,CY,radius=22)
css='''*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:#F6F8FA;color:#0A2742}
.w{max-width:780px;margin:0 auto;padding:18px 14px 50px}h1{font-size:24px;margin:6px 0}h2{font-size:19px;margin:0 0 4px}p{color:#475467;line-height:1.5;margin:6px 0;font-size:14px}
.sec{background:#fff;border-radius:22px;padding:16px;margin:16px 0;box-shadow:0 1px 3px #0a274214}
.hero{display:grid;grid-template-columns:1fr;gap:14px;justify-items:center;align-items:center;padding:8px 0}@media(min-width:640px){.hero{grid-template-columns:1fr 1fr}}
.hero>div{display:flex;justify-content:center}.big svg{width:min(76vw,300px);height:auto}
.lbl{font:700 11px Inter;letter-spacing:.06em;text-transform:uppercase;color:#98A2B3;margin:16px 0 8px}
.row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
ol{padding-left:18px;margin:6px 0}li{font-size:13.5px;color:#475467;margin:5px 0;line-height:1.45}li b{color:#0A2742}
.phones{display:grid;grid-template-columns:1fr;gap:12px;justify-items:center}@media(min-width:680px){.phones{grid-template-columns:1fr 1fr}}
.phone{width:100%;max-width:320px;border-radius:28px;padding:16px 12px 10px}
.scr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px}.app{display:flex;flex-direction:column;align-items:center;gap:4px}.app svg{width:52px;height:52px}
.app span{font:600 10px Inter;color:#0A2742}.dk .app span{color:#fff}.phone .cap{text-align:center;font:700 12px Inter;margin-top:10px}.phone .cap.dk{color:#fff}
.tabbar{background:#DEE3EA;border-radius:12px 12px 0 0;padding:8px 8px 0;max-width:420px}
.tab{background:#fff;border-radius:10px 10px 0 0;display:flex;align-items:center;gap:8px;padding:9px 12px;font:500 13px Inter;color:#0A2742;width:min(100%,290px)}
.tab span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tab i{font-style:normal;color:#98A2B3}
.url{background:#fff;border-top:1px solid #EAECF0;max-width:420px;padding:8px 12px;font:13px Inter;color:#667085;border-radius:0 0 12px 12px;margin-bottom:6px}
.site{border:1px solid #EAECF0;border-radius:16px;overflow:hidden}
.nav{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid #EAECF0;flex-wrap:wrap}
.nav a{font:500 13px Inter;color:#475467;text-decoration:none}.nav .sp{flex:1}.nav .btn{background:#0596BC;color:#fff;border-radius:999px;padding:8px 14px;font:700 13px Inter}
.navlinks{display:none;gap:14px}@media(min-width:560px){.navlinks{display:flex}}
.splashes{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.splash{width:150px;height:300px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.avatar{width:84px;height:84px;border-radius:50%;overflow:hidden}
.alts{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}@media(min-width:640px){.alts{grid-template-columns:repeat(4,1fr)}}
.alts>div{border:1px solid #EAECF0;border-radius:16px;padding:10px;font-size:12.5px;color:#475467}.alts svg.t{width:100%;height:auto}.alts b{display:block;color:#0A2742;font-size:13.5px;margin-top:6px}'''
def T(inner,size,bg,**k): return tile(inner,size,bg,**k)
def tsvg(inner,bg):  # scalable tile
    return T(inner,120,bg).replace('width="120" height="120"','class="t"',1)
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber mark v24: minimal Cal</title><style>{css}</style></head><body><div class="w">
<h1>Minimal Cal, redrawn</h1>
<p>One bold shape in one colour: Cal’s head is the C, and the two eyes make it a character. No gloss, no gradients, no tilt, and nothing that only works up close.</p>
<div class="sec"><div class="hero"><div class="big">{T(mark(),300,CY)}</div><div class="big">{T(mark(CY,INK),300,W,border="#E4E7EC")}</div></div>
<div style="display:flex;justify-content:center;padding:14px 0 4px">{lockup(h=64)}</div></div>
<div class="sec"><h2>Why v23 looked amateur, and what changed</h2><ol>
<li><b>Thin ring with a coral tip and a gap.</b> It read as a loading spinner, not a logo. Now it’s one bold C in one colour.</li>
<li><b>Pill eyes inside a ring.</b> They read as a pause sign (II). Now the eyes are ovals.</li>
<li><b>Tilt, shine holes, gradients.</b> Decoration that cheapens it. Now it’s upright, solid and flat.</li>
<li><b>Even stroke.</b> It looked like a UI icon. Now the C has a thick back and lighter arms, like a real letter, with round friendly ends.</li>
<li><b>Coral.</b> It moved off the mark and onto the dot of the i in the wordmark, so it still says Caliber without cluttering the symbol.</li></ol></div>
<div class="sec"><h2>Everywhere it’s used</h2>
<div class="lbl">Phone</div><div class="phones">{phone(T(mark(),52,CY),"Light")}{phone(T(mark(),52,INK),"Dark",dark=True)}</div>
<div class="lbl">Browser tab</div><div class="tabbar"><div class="tab">{fav16}<span>Caliber · SAT prep and admissions</span><i>×</i></div></div><div class="url">caliberadmissions.com</div>
<div class="lbl">Site header</div><div class="site"><div class="nav">{lockup(h=30)}<div class="sp"></div><div class="navlinks"><a>Practice</a><a>Colleges</a><a>Pricing</a></div><a class="btn">Start free</a></div><div style="padding:22px 16px;background:#F8FBFD"><div style="font:800 22px Inter;max-width:420px">Raise your score. Get into the right college.</div></div></div>
<div class="site" style="margin-top:10px;background:{INK};border-color:{INK}"><div class="nav" style="border-color:#ffffff1a">{lockup(fg=W,eye=W,word=W,h=30)}<div class="sp"></div><div class="navlinks"><a style="color:#C9D3E0">Practice</a><a style="color:#C9D3E0">Colleges</a><a style="color:#C9D3E0">Pricing</a></div><a class="btn">Start free</a></div></div>
<div class="lbl">Splash screen and profile picture</div><div class="row" style="align-items:center;gap:16px"><div class="splashes"><div class="splash" style="background:{CY}">{free_mark(W,W,size=78)}</div><div class="splash" style="background:{INK}">{free_mark(W,W,size=78)}</div></div>
<div style="display:flex;flex-direction:column;gap:10px"><div class="avatar">{T(mark(),84,CY,radius=0)}</div><div class="avatar">{T(mark(),84,INK,radius=0)}</div></div></div></div>
<div class="sec"><h2>Sizes</h2><p>16 and 32 px use a bolder cut with bigger eyes, so the face survives in a browser tab.</p>
<div class="row">{T(mark(),96,CY)}{T(mark(),64,CY)}{T(mark(),48,CY)}{T(fav_mark(),32,CY,radius=22)}{T(fav_mark(),24,CY,radius=22)}{fav16}</div>
<div class="lbl">Colours</div><div class="row">{T(mark(),76,CY)}{T(mark(),76,INK)}{T(mark(CY,INK),76,W,border="#E4E7EC")}{T(mark(INK),76,"#F3F5F8")}{T(mark(W),76,COR)}</div></div>
<div class="sec"><h2>Construction</h2><p>Two circles make the C: the inner one is shifted right, which gives the thick back and lighter arms. The eyes are centred in the counter, and each eye is about half the width of the C’s back.</p>{construction()}</div>
<div class="sec"><h2>Other takes</h2><p>The same idea with one change each, in case one feels more right to you.</p><div class="alts">
<div>{tsvg(bold_mark(),CY)}<b>Even weight</b>The same stroke all round. Chunkier and more playful.</div>
<div>{tsvg(mark(W,INK),CY)}<b>Ink eyes</b>Dark eyes like the tutor’s. More character, but they fade at small sizes.</div>
<div>{tsvg(mark(),INK)}<b>Dark icon</b>Ink tile as the main app icon. More premium and Linear-like.</div>
<div>{tsvg(mark(W,W,edy=-3.5,edx=1.5),CY)}<b>Looking up</b>The eyes sit higher, as if Cal is looking up at a goal.</div></div></div>
<p>Say which way to go (or what still feels off), and I’ll lock it and export the full set.</p></div></body></html>'''
open('index.html','w').write(h); print(len(h))
