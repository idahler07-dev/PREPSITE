from g18b import *
from page16 import lockup
css=open('page14.py').read().split("css='''")[1].split("'''")[0]
D=[('1','Cal C','Our tutor Cal sits inside its own C ring, which is also its loading spinner. The logo and the mascot are the same character, so every screen tells one story.',lambda:calC(),INK,lambda:calC(CY,COR,W,BR,INK),W,'My pick'),
 ('2','Pencil C','The SAT No. 2 pencil, bent into a C, with a coral eraser. It says "test prep" in a single glance.',lambda:pencilC(),INK,lambda:pencilC(W,COR,CY,INK),CY,''),
 ('3','Bubble C','An answer sheet where C is the filled bubble: "C is the right answer." It’s playful and only makes sense for us.',lambda:bubbleC(),CY,lambda:bubbleC(INK,COR,W),W,''),
 ('4','Letter C','The acceptance letter, sealed with a coral C. It’s the moment every student is working toward.',lambda:letterC(),CY,lambda:letterC(W,COR,INK),INK,''),
 ('5','Score C','The C is the score dial, filling up segment by segment to a coral top score. It can animate as your score rises.',lambda:scoreC(),CY,lambda:scoreC(BR,COR,INK),INK,''),
 ('6','Tassel C','The grad cap’s tassel cord swings down and draws the C. It’s a cap without being a cap logo.',lambda:tasselC(),CY,lambda:tasselC(BR,COR,INK,W),INK,''),
 ('7','Stamp C','An "ADMITTED" passport-style stamp for international students heading to the US.',lambda:stampC(),CY,lambda:stampC(BR,COR,INK),INK,''),
 ('8','Plane C','A paper plane flies off after looping the C. It’s about studying abroad and taking off.',lambda:planeC(),CY,lambda:planeC(W,COR,INK),INK,''),
 ('9','Cap kid','The one you liked: a chunky c in a tilted grad cap.',lambda:kA(),CY,lambda:kA(BR,COR,INK,W),INK,''),
 ('10','Ripple C','The one you liked: progress spreading out from a coral point.',lambda:rA(),CY,lambda:rA(W,COR,INK,CY),INK,'')]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v18: 10 concepts from our world</title><style>{css}
.grid{{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}}.card{{background:#fff;border-radius:20px;padding:12px;box-shadow:0 1px 3px #0a274214}}.card svg{{margin:0!important}}
.card .t{{font:800 15px Inter;margin:8px 0 2px}}.card .t b{{color:#0596BC;margin-right:6px}}.card p{{font-size:13px;margin:2px 0}}.mini{{display:flex;gap:6px;align-items:flex-end;margin-top:8px}}</style></head><body><div class="w">
<h1>Caliber logo v18</h1><p>Ten concepts. Each one comes from our own world: the SAT, admissions, studying abroad and our tutor Cal. Every one hides a C, and they’re all flat vector.</p><div class="grid">'''
for n,name,story,f1,b1,f2,b2,tag in D:
    a=f1();b=f2()
    t=f' <span class="tag">{tag}</span>' if tag else ''
    h+=f'''<div class="card">{tile(a,999,b1).replace('width="999" height="999"','style="width:100%;height:auto;display:block"',1).replace('style="display:inline-block;margin:6px"','',1)}<div class="t"><b>{n}</b>{name}{t}</div><p>{story}</p>
<div class="mini">{tile(b,48,b2).replace('<rect','<rect stroke="#E4E7EC" stroke-width="1"',1)}{tile(a,32,b1)}{tile(a,20,b1)}</div>
</div>'''
h+='</div><p style="margin-top:18px">Pick 1–3 numbers. I’ll take the winners through the full process: refine, 16px test, wordmark and polish rounds.</p></div></body></html>'
open('index.html','w').write(h)
