from g15 import *
from tp import text_path
def word(fill,fontn,size=100):
    g,w=text_path('caliber',fontn,size,0,0,-0.01)
    return f'<path d="{"".join(c for _,c,_,_ in g)}" fill="{fill}"/>',w
def lockup(fn,fg,acc,bg,badge,h,fontn,wf,uid):
    wd,ww=word(wf,fontn); s=h/120; ws=h*0.62/100; W_=h*1.1+ww*ws
    inner=fn(fg,acc,bg,uid) if fn in (diamondC,capc) else fn(fg,acc,bg,badge)
    return (f'<svg viewBox="0 0 {W_:.1f} {h}" style="height:{h}px;width:auto;display:block;overflow:visible"><g transform="scale({s})">{inner}</g>'
            f'<g transform="translate({h*1.1:.1f} {h*0.74:.1f}) scale({ws})">{wd}</g></svg>')
def mk(fn,fg,acc,bg,badge,uid): return fn(fg,acc,bg,uid) if fn in (diamondC,capc) else fn(fg,acc,bg,badge)
D=[('1','Ripple C','Learned from Spotify','Three nested arcs inside a round badge: a C that radiates, like progress spreading outward. The coral core is you. Bold enough to work as a sticker, an app icon or a loader (the arcs can pulse).',arcs,'Outfit','My pick'),
   ('2','Diamond C','Learned from OnePrep','A solid rounded diamond (a mortarboard seen from above) with a C carved out of it. One confident shape with a cut-out, just like OnePrep’s mountain.',diamondC,'Sora',''),
   ('3','Cap kid','Learned from Linus','A chunky, round lowercase c wearing its grad cap at a cheeky tilt. The letter itself has the personality, with no face needed. Comes with a rounded wordmark.',capc,'Fredoka','')]
css=open('page14.py').read().split("css='''")[1].split("'''")[0]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v15: Spotify, OnePrep, Linus energy</title><style>{css}.src{{font:700 12px Inter;color:#0596BC}}</style></head><body><div class="w">
<h1>Caliber logo v15</h1><p>Each one takes what makes a reference logo feel alive (Spotify's rhythm, OnePrep's carved shape, Linus's playful letter) and turns it into something that's only ours, in the Caliber colours.</p>'''
for n,name,src,idea,fn,fontn,tag in D:
    t=f'<span class="tag">{tag}</span>' if tag else ''
    u=fn.__name__
    h+=f'''<div class="sec"><div class="hd"><span class="n">{n}</span><span class="h">{name}</span>{t}</div><div class="src">{src}</div><p>{idea}</p>
<div class="hero" style="background:{CY}">{tile(mk(fn,W,COR,CY,INK,u+'h'),170,CY)}{lockup(fn,W,COR,CY,INK,52,fontn,W,u+'hl')}</div>
<div class="hero" style="background:{INK}">{tile(mk(fn,W if fn is arcs else BR,COR,INK,CY,u+'d'),130,INK)}{lockup(fn,W if fn is arcs else BR,COR,INK,CY,44,fontn,W,u+'dl')}</div>
<div class="lbl">App icon and small sizes</div><div class="row">{tile(mk(fn,W,COR,CY,INK,u+'1'),96,CY)}{tile(mk(fn,BR,COR,INK,None,u+'2'),96,INK)}{tile(mk(fn,CY,COR,W,CY if fn is arcs else None,u+'3') if fn is not arcs else arcs(W,COR,W,CY),96,W).replace('<rect','<rect stroke="#E4E7EC" stroke-width="1"',1)}{tile(mk(fn,W,COR,CY,INK,u+'4'),48,CY)}{tile(mk(fn,W,COR,CY,INK,u+'5'),32,CY)}{tile(mk(fn,W,COR,CY,INK,u+'6'),20,CY)}</div>
<div class="lbl">On white</div><div class="lk"><div style="background:#fff;border:1px solid #E4E7EC">{lockup(fn,CY if fn is not arcs else W,COR,W,CY,44,fontn,INK,u+'w')}</div></div></div>'''
h+='<p>Pick a number (or mix two) and I’ll polish it over several rounds.</p></div></body></html>'
open('index15.html','w').write(h)
