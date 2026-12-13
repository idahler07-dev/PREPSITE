from v19 import *
from tp import text_path
css=open('/home/user/v14/page14.py').read().split("css='''")[1].split("'''")[0]
def word(fill,dotcol=BR,size=100):
    g,w=text_path('calıber','Outfit',size,0,0,-0.02)
    d=''.join(c for _,c,_,_ in g)
    ix=[x for ch,_,x,_ in g if ch=='ı'][0]; k=size/1000
    dx=ix+138*k; dy=-660*k; r=110*k
    dot=f'<circle cx="{dx:.2f}" cy="{dy:.2f}" r="{r:.2f}" fill="{dotcol}"/>'+pill(dx-r*0.32,dy,r*0.26,r*0.62,INK)+pill(dx+r*0.32,dy,r*0.26,r*0.62,INK)
    return f'<path d="{d}" fill="{fill}"/>'+dot,w
def lockup(inner,h,wf,bg):
    wd,ww=word(wf); ws=h*0.62/100; W_=h*1.12+ww*ws
    k=f'lk{abs(hash(inner+wf))%99999}'
    return (f'<svg viewBox="0 0 {W_:.1f} {h}" style="height:{h}px;width:auto;display:block;overflow:visible"><defs><clipPath id="{k}"><rect width="120" height="120" rx="27"/></clipPath></defs><g transform="scale({h/120})"><g clip-path="url(#{k})"><rect width="120" height="120" fill="{bg}"/>{inner}</g></g>'
            f'<g transform="translate({h*1.12:.1f} {h*0.74:.1f}) scale({ws})">{wd}</g></svg>')
D=[('A','Peek','OnePrep-style close crop: Cal fills the icon and grins up at you, with the C ring sweeping behind. The friendliest, boldest app icon.',A,'My pick'),
   ('B','Hug','The C ring wraps around Cal, behind at the top and in front at the bottom, like it’s holding on. Wide, sparkly eyes.',B,''),
   ('C','Wink','Classic and clean: Cal tilts its head and winks inside the C. Works best as a site logo.',C,''),
   ('D','Thinking','Cal looks up while the ring breaks into spinning segments. It’s the loader frozen into a logo.',D,''),
   ('E','Graduate','Cal in a tilted grad cap with a proud squint. The big goal, celebrated.',E,'')]
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v19: Cal as the logo</title><style>{css}</style></head><body><div class="w">
<h1>Caliber logo v19: Cal is the logo</h1><p>Our tutor Cal redrawn as a 2D illustration in the OnePrep spirit: soft shading, a highlight, a rim light and depth, but drawn, not realistic. Each one has a pose or expression made just for the logo. The wordmark’s i-dot is a tiny Cal.</p>'''
for n,name,story,f,tag in D:
    t=f'<span class="tag">{tag}</span>' if tag else ''
    a=f(); b=f(rc_=W) if f is not E else E(rc_=W,cap=W)
    h+=f'''<div class="sec"><div class="hd"><span class="n">{n}</span><span class="h">{name}</span>{t}</div><p>{story}</p>
<div class="row" style="justify-content:center">{tile(a,200,PALE)}{tile(b,200,INK)}</div>
<div class="lbl">Sizes</div><div class="row">{tile(a,96,PALE)}{tile(a,48,PALE)}{tile(a,32,PALE)}{tile(a,20,PALE)}{tile(b,48,INK)}{tile(b,32,INK)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #E4E7EC">{lockup(a,44,INK,PALE)}</div><div style="background:{INK}">{lockup(b,44,W,INK)}</div></div></div>'''
h+='<p>Tell me which pose wins (or mix, e.g. A pose + E cap). Next round: refine the shading, a wordmark pass, and favicon versions.</p></div></body></html>'
open('index.html','w').write(h)
