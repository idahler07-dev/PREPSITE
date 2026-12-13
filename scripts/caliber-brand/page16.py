from g16 import *
from tp import text_path
def word(fill,fontn,size=100):
    g,w=text_path('caliber',fontn,size,0,0,-0.01)
    return f'<path d="{"".join(c for _,c,_,_ in g)}" fill="{fill}"/>',w
def lockup(inner,h,fontn,wf):
    wd,ww=word(wf,fontn); s=h/120; ws=h*0.62/100; W_=h*1.1+ww*ws
    return (f'<svg viewBox="0 0 {W_:.1f} {h}" style="height:{h}px;width:auto;display:block;overflow:visible"><g transform="scale({s})">{inner}</g>'
            f'<g transform="translate({h*1.1:.1f} {h*0.74:.1f}) scale({ws})">{wd}</g></svg>')
# each: (n,name,src,idea,tag,font, cyan-version, ink-version, white-version)
D=[('1','Ripple C','Polished · from Spotify','Same three arcs, now with a thin pressed edge under each arc, a soft cast shadow under the badge and a faint rim light on the ink. It still reads flat at 16px.','',
    'Outfit',lambda:ripple(),lambda:ripple(W,COR,INK,CY),lambda:ripple(W,COR,W,CY)),
   ('2','Cap kid','Polished · from Linus','The c now has a thick, chunky edge. The cap has a real board edge, a headband and a tassel with threads. The cap is ink on cyan and white on dark.','My pick',
    'Fredoka',lambda:capkid(),lambda:capkid(BR,COR,INK,W),lambda:capkid(CY,COR,W,INK)),
   ('3','Compass C','New · character hybrid','The C is a compass ring with ticks, and a faceted needle points out through the opening, toward your college. It fits "admissions guidance" and has a premium, crafted feel.','',
    'Sora',lambda:compass(),lambda:compass(W,COR,INK,CY),lambda:compass(CY,COR,W)),
   ('4','Rocket C','New · character hybrid','A rocket launches up-right, and its trail draws the C. The trail grows thicker as it speeds up, with a coral speed stripe. This is the most playful one, and it is great for score-jump moments.','',
    'Fredoka',lambda:rocket(),lambda:rocket(W,COR,INK),lambda:rocket(CY,COR,W,INK))]
css=open('page14.py').read().split("css='''")[1].split("'''")[0]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v16: depth and character</title><style>{css}.src{{font:700 12px Inter;color:#0596BC}}</style></head><body><div class="w">
<h1>Caliber logo v16</h1><p>Your two picks, now with flat, layered depth: a pressed edge, one shadow tone and small details, with no gradients or glass. There are also two new marks that have more character.</p>'''
for n,name,src,idea,tag,fontn,cy_,ink_,wh_ in D:
    t=f'<span class="tag">{tag}</span>' if tag else ''
    a=cy_();b=ink_();c=wh_()
    h+=f'''<div class="sec"><div class="hd"><span class="n">{n}</span><span class="h">{name}</span>{t}</div><div class="src">{src}</div><p>{idea}</p>
<div class="hero" style="background:{CY}">{tile(a,180,CY)}{lockup(a,52,fontn,W)}</div>
<div class="hero" style="background:{INK}">{tile(b,130,INK)}{lockup(b,44,fontn,W)}</div>
<div class="lbl">App icon and small sizes</div><div class="row">{tile(a,96,CY)}{tile(b,96,INK)}{tile(c,96,W).replace('<rect','<rect stroke="#E4E7EC" stroke-width="1"',1)}{tile(a,48,CY)}{tile(a,32,CY)}{tile(a,20,CY)}</div>
<div class="lbl">On white</div><div class="lk"><div style="background:#fff;border:1px solid #E4E7EC">{lockup(c,44,fontn,INK)}</div></div></div>'''
h+='<p>Pick one (or mix), and I’ll do the final polish rounds and set it up as the real app icon, favicon and site logo.</p></div></body></html>'
open('index.html','w').write(h)
