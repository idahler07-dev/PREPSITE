from g17 import *
from page16 import lockup, css as _c
css=open('page14.py').read().split("css='''")[1].split("'''")[0]
G=[('Ripple C',[
 ('1A','Solid badge','The cleanest version of what you liked: an ink badge, two white arcs and a coral core. It’s the closest to Spotify in spirit.','Outfit',lambda:rA(),lambda:rA(W,COR,INK,CY),lambda:rA(W,COR,W,CY),'My pick'),
 ('1B','Line ripple','No badge, just three even lines rippling out from a coral dot. Lighter and more modern, and it doubles as a loader.','Outfit',lambda:rB(W,COR,CY),lambda:rB(BR,COR,INK),lambda:rB(),''),
 ('1C','Bold bands','The arcs become thick, square-cut bands in a rounded-square badge. Graphic and Swiss-style, with the most weight.','Sora',lambda:rC(),lambda:rC(INK,COR,INK,BR),lambda:rC(W,COR,W,CY),'')]),
 ('Cap kid',[
 ('2A','Chunky','A round, chunky c with the cap at a cheeky tilt. It’s the friendliest, Linus-like one.','Fredoka',lambda:kA(),lambda:kA(BR,COR,INK,W),lambda:kA(CY,COR,W,INK),'My pick'),
 ('2B','Geometric','A straight-cut c with a sharp, level cap and a square tassel. It’s more serious and premium, closer to a college crest.','Sora',lambda:kB(),lambda:kB(BR,COR,INK,W),lambda:kB(CY,COR,W,INK),''),
 ('2C','Sticker','The chunky c in a sticker style, with a bold ink outline around every shape. Very playful, great on merch and social.','Fredoka',lambda:kC(W,COR,CY,INK),lambda:kC(W,COR,INK,W,"#123A5E"),lambda:kC(BR,COR,W,INK),'')])]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v17: flat Ripple and Cap kid</title><style>{css}.src{{font:700 12px Inter;color:#0596BC}}.gh{{font:800 13px Inter;letter-spacing:.08em;text-transform:uppercase;color:#98A2B3;margin:34px 0 0}}</style></head><body><div class="w">
<h1>Caliber logo v17</h1><p>All flat vector: solid shapes, no shading, edges or 3D. Three styles each for Ripple C and Cap kid.</p>'''
for gname,items in G:
    h+=f'<div class="gh">{gname}</div>'
    for n,name,idea,fontn,cy_,ink_,wh_,tag in items:
        t=f'<span class="tag">{tag}</span>' if tag else ''
        a=cy_();b=ink_();c=wh_()
        h+=f'''<div class="sec"><div class="hd"><span class="n">{n}</span><span class="h">{name}</span>{t}</div><p>{idea}</p>
<div class="hero" style="background:{CY}">{tile(a,170,CY)}{lockup(a,50,fontn,W)}</div>
<div class="lbl">App icon and small sizes</div><div class="row">{tile(a,96,CY)}{tile(b,96,INK)}{tile(c,96,W).replace('<rect','<rect stroke="#E4E7EC" stroke-width="1"',1)}{tile(a,48,CY)}{tile(a,32,CY)}{tile(a,20,CY)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #E4E7EC">{lockup(c,42,fontn,INK)}</div><div style="background:{INK}">{lockup(b,42,fontn,W)}</div></div></div>'''
h+='<p>Pick one or two codes (like 1A or 2B), or mix them, and I’ll finish it as the real logo.</p></div></body></html>'
open('index.html','w').write(h)
