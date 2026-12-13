from m20 import *
def tile(inner,size,bg): return f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" style="display:block"><rect width="120" height="120" rx="27" fill="{bg}"/>{inner}</svg>'
N=['Getting in','Measure the gap','Almost filled','Forward slices','Tassel line','Top 1%','Ink stroke',"Cal's eyes"]
F=[m1,m2,m3,m4,m5,m6,m7,m8]
cards=''
for i,(n,f) in enumerate(zip(N,F)):
    cards+=f'''<div class="c"><div class="r">{tile(f(W),120,CY)}{tile(f(INK),120,'#F3F5F8')}</div><div class="r2">{tile(f(W),32,CY)}{tile(f(W),20,CY)}{tile(f(INK),20,'#F3F5F8')}</div><b>{i+1}. {n}</b></div>'''
html=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v20: 8 quick previews</title><style>body{{margin:0;font-family:Inter,system-ui,sans-serif;background:#fff;color:#0A2742}}.w{{max-width:760px;margin:0 auto;padding:18px 14px 40px}}h1{{font-size:22px;margin:4px 0}}p{{color:#475467;margin:4px 0 14px;font-size:14px}}.g{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.c{{border:1px solid #EAECF0;border-radius:18px;padding:10px}}.r{{display:flex;gap:8px}}.r svg{{width:calc(50% - 4px);height:auto}}.r2{{display:flex;gap:8px;align-items:flex-end;margin:8px 0}}b{{font-size:14px}}</style></head><body><div class="w"><h1>v20: 8 quick previews</h1><p>Rough minimal sketches, one trick each. Pick up to 3 and I'll draw them properly.</p><div class="g">{cards}</div></div></body></html>'''
open('index.html','w').write(html)
