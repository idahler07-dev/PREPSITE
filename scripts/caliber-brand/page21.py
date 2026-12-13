from m21 import *
from tp import text_path
def tile(inner,size,bg,st=''): return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block;{st}"><rect width="120" height="120" rx="27" fill="{bg}"/>{inner}</svg>'
def word(fill):
    g,w=text_path('caliber','Outfit',100,0,0,-0.02); return f'<path d="{"".join(c for _,c,_,_ in g)}" fill="{fill}"/>',w
def lockup(f,h,fg,wf,bg=None):
    wd,ww=word(wf); ws=h*0.6/100; W_=h*1.06+ww*ws
    inner=(f'<rect width="120" height="120" rx="27" fill="{bg}"/>' if bg else '')+f(fg)
    return f'<svg viewBox="-2 0 {W_+4:.1f} {h}" style="height:{h}px;width:auto;display:block;overflow:visible"><g transform="scale({h/120})">{inner}</g><g transform="translate({h*1.06:.1f} {h*0.73:.1f}) scale({ws})">{wd}</g></svg>'
LIGHT='#F3F5F8'
G=[('1','Getting in','The coral dot is you. In A it completes the ring, in B it’s about to enter, and in C it’s already in. As a loader it plays A → B → C.',[('A',g1a,'completes the ring'),('B',g1b,'about to enter'),('C',g1c,'got in')],'A'),
 ('3','Almost filled','An answer bubble one stroke from done. A is the sliver, B adds a coral pencil stroke finishing it, and C is a C filled inside the bubble.',[('A',g3a,'sliver'),('B',g3b,'pencil stroke'),('C',g3c,'C in bubble')],'A'),
 ('4','Forward slices','The C sliced into bands that step forward as they rise. A has 4 bands, B has 3 bolder bands, and C has a coral top band (the next level).',[('A',g4a,'4 bands'),('B',g4b,'3 bands'),('C',g4c,'coral top')],'C'),
 ('6','Top 1%','The score curve with you at the far tail. A has a baseline, B is the curve only, and C shades the top tail coral.',[('A',g6a,'baseline'),('B',g6b,'curve only'),('C',g6c,'shaded tail')],'B'),
 ('8',"Cal's eyes",'Cal reduced to two strokes inside the C. A looks at you, B looks toward the opening (curious, going places), and C has coral eyes in a chunkier ring.',[('A',g8a,'centered'),('B',g8b,'looking out'),('C',g8c,'coral eyes')],'B')]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v21: polished minimal</title><style>body{{margin:0;font-family:Inter,system-ui,sans-serif;background:#fff;color:#0A2742}}.w{{max-width:760px;margin:0 auto;padding:18px 14px 50px}}h1{{font-size:22px;margin:4px 0}}p{{color:#475467;margin:4px 0 10px;font-size:14px;line-height:1.45}}
.sec{{border:1px solid #EAECF0;border-radius:20px;padding:14px;margin:16px 0}}.h{{font:800 19px Inter}}.n{{color:#0596BC;margin-right:6px}}.v{{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}}.v svg{{width:100%;height:auto}}.cap{{font:600 12px Inter;color:#667085;margin-top:4px;text-align:center}}.pick{{color:#FF6A45}}
.row{{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:12px}}.lk{{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}}.lk>div{{border-radius:14px;padding:12px 14px}}</style></head><body><div class="w"><h1>v21: five minimal marks, polished</h1><p>Two colours plus one coral accent, flat, built on one grid. Each has three takes; my favourite take is marked in coral.</p>'''
for n,name,story,vs,best in G:
    bf=[f for k,f,_ in vs if k==best][0]
    cells=''.join(f'<div>{tile(f(W),120,CY)}<div class="cap{" pick" if k==best else ""}">{n}{k} · {lbl}</div></div>' for k,f,lbl in vs)
    h+=f'''<div class="sec"><div class="h"><span class="n">{n}</span>{name}</div><p>{story}</p><div class="v">{cells}</div>
<div class="row">{tile(bf(INK),64,LIGHT)}{tile(bf(W),64,INK)}{tile(bf(W),40,CY)}{tile(bf(W),28,CY)}{tile(bf(W),18,CY)}{tile(bf(INK),18,LIGHT)}</div>
<div class="lk"><div style="border:1px solid #EAECF0">{lockup(bf,40,CY,INK)}</div><div style="background:{INK}">{lockup(bf,40,W,W)}</div></div></div>'''
h+='<p>Tell me the code you like (e.g. 1A, 8B), and I’ll finalise it as the logo, app icon and favicon.</p></div></body></html>'
open('index.html','w').write(h)
