from final14 import *
D=[('1','Gem C','Caliber means quality. The coral diamond is a gem, and it is also a mortarboard seen from above. The i in the wordmark gets the same diamond.',gemF,'diamond','My pick'),
   ('2','Cap C','The plain promise: a C that graduates. Friendly and instantly clear, but the cap gets busy below 32px, so tiny sizes drop to the bare C.',capF,'circle',''),
   ('3','Bookmark C','A C with a coral bookmark: studying, and "you are here" in your progress. Reads well small.',bookF,'circle',''),
   ('4','Step C','The C splits and the top half steps up and right: your score levelling up. Most abstract, Spotify-like.',riseF,'circle','')]
css='''*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;background:#F4F6F9;color:#0A2742}
.w{max-width:760px;margin:0 auto;padding:20px 16px 60px}h1{font-size:26px;margin:8px 0 6px}p{color:#475467;line-height:1.5;margin:6px 0}
.sec{background:#fff;border-radius:24px;padding:18px;margin:22px 0;box-shadow:0 1px 3px #0a274214}
.hd{display:flex;align-items:baseline;gap:10px}.n{font:800 14px Inter;color:#0596BC}.h{font:800 22px Inter}.tag{font:700 11px Inter;background:#FF6A45;color:#fff;border-radius:99px;padding:3px 9px}
.hero{border-radius:20px;padding:34px 18px;display:flex;flex-direction:column;align-items:center;gap:22px;margin-top:12px}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-top:14px}.row svg{margin:0!important}
.lk{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px}.lk>div{border-radius:16px;padding:16px 18px}
.lbl{font:600 11px Inter;color:#98A2B3;margin-top:14px;text-transform:uppercase;letter-spacing:.06em}
.refs{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.refs span{font:600 12px Inter;background:#fff;border-radius:99px;padding:6px 12px}'''
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v14: brand-first</title><style>{css}</style></head><body><div class="w">
<h1>Caliber logo v14: brand-first</h1>
<p>What your four references (OnePrep, Spotify, Linus, Acely) share, and what v13 lacked:</p>
<div class="refs"><span>Two colours, not four</span><span>Full-bleed brand colour</span><span>One simple glyph</span><span>Bold, friendly wordmark</span></div>
<p style="margin-top:10px">So every direction below is one white or cyan glyph with a single coral accent, on solid cyan, paired with a new lowercase wordmark. All four share the same C ring, so they feel like one family.</p>'''
for n,name,idea,fn,ds,tag in D:
    t=f'<span class="tag">{tag}</span>' if tag else ''
    h+=f'''<div class="sec"><div class="hd"><span class="n">{n}</span><span class="h">{name}</span>{t}</div><p>{idea}</p>
<div class="hero" style="background:{CY}">{tile(fn(W,COR,CY),150,CY)}{lockup(fn,W,COR,CY,56,ds)}</div>
<div class="lbl">App icon</div><div class="row">{tile(fn(),96)}{tile(fn(CY,COR,W),96,W).replace('<rect','<rect stroke="#E4E7EC" stroke-width="1"',1)}{tile(fn(BR,COR,INK),96,INK)}{tile(fn(),48)}{tile(fn(),32)}{tile(fn(),20)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #E4E7EC">{lockup(fn,CY,COR,W,44,ds,INK)}</div><div style="background:{INK}">{lockup(fn,BR,COR,INK,44,ds,W)}</div></div></div>'''
h+='<p>Tell me the number you like (or two to mix), and I will polish it over several rounds: spacing, weights, small sizes and the wordmark.</p></div></body></html>'
open('index.html','w').write(h)
