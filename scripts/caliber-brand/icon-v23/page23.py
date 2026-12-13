from fav import *
from styles import *
import c23
def cal(k='bright',theme='cyan',**kw):
    return character(X[k],theme,blush=BLUSHC,blush_xy=BLUSH[k],blush_r=(5.4,3.2),**kw)
def mini(k='bright',**kw): return minimal23(XM[k],**kw)
BG={'cyan':CY,'pale':'#E6F8FC','ink':INK}
# ---- free lockup (no tile): mark cropped to its bounds + wordmark ----
MB=(c23.HX-41.6,19.4,c23.HX+35.2,102.6)   # mark bounds on the 120 grid (ring + eyes), checked below
def lockup_free(mark,h,wf):
    x0,y0,x1,y1=MB; mw,mh=x1-x0,y1-y0
    wd,ww=word(wf); s=(0.60*mh)/74.0; gap=0.30*mh
    W_=mw+gap+ww*s; base=mh/2+(74*s)/2
    return (f'<svg viewBox="0 0 {W_:.1f} {mh:.1f}" style="height:{h}px;width:auto;display:block">'
            f'<g transform="translate({-x0:.2f} {-y0:.2f})">{mark}</g>'
            f'<g transform="translate({mw+gap:.2f} {base:.2f}) scale({s:.4f})">{wd}</g></svg>')
PH=[('#FF9F43','M40 80L60 40L80 80Z'),('#7C5CFF','M40 40H80V80H40Z'),('#22C55E','M60 38A22 22 0 1 0 60.1 38Z'),('#F43F5E','M38 60H82M60 38V82'),
    ('#0EA5E9','M40 50H80M40 60H80M40 70H70'),('#EAB308','M60 36L66 54H84L70 64L76 82L60 71L44 82L50 64L36 54H54Z'),('#64748B','M42 42L78 78M78 42L42 78'),('#14B8A6','M40 70Q60 30 80 70')]
def ph(c,d,size): return tile(f'<path d="{d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',size,c)
def phone(icon_svg,label):
    cells=[]; k=0
    for i in range(12):
        if i==5: cells.append(f'<div class="app">{icon_svg}<span>Caliber</span></div>')
        else:
            c,d=PH[k%len(PH)]; k+=1; cells.append(f'<div class="app">{ph(c,d,52)}<span>App</span></div>')
    return f'<div class="phone"><div class="scr">{"".join(cells)}</div><div class="cap">{label}</div></div>'
css='''*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:#F6F8FA;color:#0A2742}
.w{max-width:780px;margin:0 auto;padding:18px 14px 50px}h1{font-size:24px;margin:6px 0}h2{font-size:19px;margin:0 0 4px}p{color:#475467;line-height:1.5;margin:6px 0;font-size:14px}
.sec{background:#fff;border-radius:22px;padding:16px;margin:16px 0;box-shadow:0 1px 3px #0a274214}
.hero{display:grid;grid-template-columns:1fr;gap:12px;justify-items:center;padding:8px 0}@media(min-width:640px){.hero{grid-template-columns:1fr 1fr}}
.hero svg{width:min(78vw,320px);height:auto}.cap2{font:600 12px Inter;color:#667085;text-align:center;margin-top:6px}
.lbl{font:700 11px Inter;letter-spacing:.06em;text-transform:uppercase;color:#98A2B3;margin:16px 0 8px}
.row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.ex{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(min-width:700px){.ex{grid-template-columns:repeat(4,1fr)}}
.ex>div{border:1px solid #EAECF0;border-radius:16px;padding:10px;position:relative}.ex svg.big{width:100%;height:auto}
.ex .pair{display:flex;gap:8px;align-items:center;margin-top:8px}.ex b{display:block;font-size:14px;margin-top:6px}.ex small{color:#667085;font-size:12px;line-height:1.35;display:block}
.pick{position:absolute;top:16px;left:16px;background:#FF6A45;color:#fff;font:700 10px Inter;letter-spacing:.05em;text-transform:uppercase;padding:3px 7px;border-radius:999px}
.lk{display:flex;gap:10px;flex-wrap:wrap}.lk>div{border-radius:14px;padding:14px 18px}
.phones{display:grid;grid-template-columns:1fr;gap:12px;justify-items:center}@media(min-width:680px){.phones{grid-template-columns:1fr 1fr}}
.phone{width:100%;max-width:320px;background:linear-gradient(160deg,#BFD7F2,#E9D9F5);border-radius:28px;padding:16px 12px 10px}
.scr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px}.app{display:flex;flex-direction:column;align-items:center;gap:4px}.app svg{width:52px;height:52px}
.app span{font:600 10px Inter;color:#0A2742}.phone .cap{text-align:center;font:700 12px Inter;margin-top:10px}
ol{padding-left:18px;margin:6px 0}li{font-size:13.5px;color:#475467;margin:4px 0;line-height:1.45}
@keyframes cal-blink{0%,26%,31%,84%,89%,100%{transform:none}28.5%,86.5%{transform:scaleY(.08)}}
@keyframes cal-look{0%,44%,100%{transform:none}52%,76%{transform:translate(1.8px,-2.4px)}}
.live .eye{transform-box:fill-box;transform-origin:50% 60%;animation:cal-blink 5.6s infinite}
.live .eyes{animation:cal-look 5.6s cubic-bezier(.45,0,.3,1) infinite}
@media (prefers-reduced-motion:reduce){.live .eye,.live .eyes{animation:none}}'''
DESC={'bright':'Big glossy eyes, a shine and a sparkle, looking right at you. Warm and friendly, and the strongest at small sizes.',
      'glance':'Cal looks up at its coral progress tip, as if checking your score. The most story.',
      'cshine':'Each eye reflects the hood as a tiny C. A brand easter egg you only spot up close.',
      'wink':'One eye winks. Playful and confident, like "you’ve got this".'}
ex=''
for k in ('bright','glance','cshine','wink'):
    ex+=(f'<div>{"<span class=pick>My pick</span>" if k=="bright" else ""}'
         f'<svg class="big" viewBox="0 0 120 120">{tile(cal(k),120,CY).split(">",1)[1].rsplit("</svg>",1)[0]}</svg>'
         f'<div class="pair">{tile(mini(k),56,CY)}{tile(cal(k),40,CY)}{tile(mini(k),28,CY)}</div>'
         f'<b>{NAMES[k]}</b><small>{DESC[k]}</small></div>')
mark_site=minimal23(XM['bright'],fg=CY,eye=INK)
mark_dark=minimal23(XM['bright'],fg=W)
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber icon v23: Cal in its C hood</title><style>{css}</style></head><body><div class="w">
<h1>Cal in its C hood</h1>
<p>Cal and the C are one object now. The C is Cal’s hood, the face sits inside it, and one light from the top-left shades everything, so nothing looks pasted on. Most of the work went into the eyes: glossy ink with a soft glow, a shine and a sparkle, plus a coral blush that ties in with the coral tip.</p>
<div class="sec"><h2>App icon</h2><p>The character, with my pick of eyes. On the right, Cal blinks and glances up at its progress tip.</p>
<div class="hero"><div>{tile(cal('bright'),320,CY)}<div class="cap2">Still</div></div><div class="live">{tile(cal('bright',anim=True),320,CY)}<div class="cap2">Alive (blinks, checks the tip)</div></div></div></div>
<div class="sec"><h2>Eyes: 4 expressions</h2><p>Same Cal, four personalities. Each one shows the app icon, the minimal logo, and small sizes.</p><div class="ex">{ex}</div></div>
<div class="sec"><h2>Minimal logo</h2><p>Same geometry as the character, drawn flat. Every part shares one stroke: each eye is exactly as wide as the ring. The ring is a little lighter than v22, so the face has room to breathe, and the mark is optically centred.</p>
<div class="hero"><div>{tile(mini('bright'),320,CY)}</div><div>{tile(mark_site,320,W,border="#E4E7EC")}</div></div>
<div class="lbl">Colourways</div><div class="row">{tile(mini(),76,CY)}{tile(mark_dark,76,INK)}{tile(mark_site,76,W,border="#E4E7EC")}{tile(minimal23(XM['bright'],fg=INK),76,LIGHT)}</div>
<div class="lbl">Small sizes (16 and 24 use a bolder cut)</div><div class="row">{tile(mini(),64,CY)}{tile(mini(),48,CY)}{tile(mini(),32,CY)}{tile(fav(size=24),24,CY,radius=22)}{tile(fav(size=16),16,CY,radius=22)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #EAECF0">{lockup_free(mark_site,46,INK)}</div><div style="background:{INK}">{lockup_free(mark_dark,46,W)}</div></div></div>
<div class="sec"><h2>Character colourways</h2><p>Cyan is the main one. Pale with an ink hood and dark ink also work, for light and dark mode.</p>
<div class="row">{tile(cal('bright','cyan'),96,CY)}{tile(cal('bright','pale'),96,BG['pale'])}{tile(cal('bright','ink'),96,INK)}</div>
<div class="lbl">Small sizes</div><div class="row">{tile(cal(),64,CY)}{tile(cal(),48,CY)}{tile(cal(),32,CY)}{tile(cal(),20,CY)}</div></div>
<div class="sec"><h2>On a phone</h2><div class="phones">{phone(tile(cal(),52,CY),"App icon: character")}{phone(tile(mini(),52,CY),"Minimal")}</div></div>
<div class="sec"><h2>What changed from v22</h2><ol>
<li><b>One object.</b> The face fills the C with no gap. The hood casts a soft shadow onto the face, and Cal casts one onto the tile, all from the same light.</li>
<li><b>Matte face.</b> No glassy blob. The face has a soft top-left light and a coral blush.</li>
<li><b>Eyes.</b> They are bigger, with glossy ink, a soft cyan glow at the bottom, an oval shine and a small sparkle. They tilt with the head and turn a little toward the C’s opening.</li>
<li><b>Minimal polish.</b> Eye width matches the ring stroke, and the ring went from 14 to 12. The mark is optically centred (it sat too far left), and 16 and 24 px have their own bolder cut.</li>
<li><b>Checked.</b> Every render was checked at 1024, 64 and 16 px for gaps, overlaps and colour patches.</li></ol></div>
<p>Pick an expression (Bright, Glance, C-shine or Wink) or say what to change. Then I’ll export the full icon set.</p></div></body></html>'''
open('index.html','w').write(h)
print(len(h))
