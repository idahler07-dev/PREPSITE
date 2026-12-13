from final22 import *
# neutral placeholder apps for the home-screen mock (no real brands)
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
.w{max-width:760px;margin:0 auto;padding:18px 14px 50px}h1{font-size:24px;margin:6px 0}h2{font-size:19px;margin:0 0 4px}p{color:#475467;line-height:1.5;margin:6px 0;font-size:14px}
.sec{background:#fff;border-radius:22px;padding:16px;margin:16px 0;box-shadow:0 1px 3px #0a274214}
.hero{display:flex;justify-content:center;padding:8px 0}.hero svg{width:min(78vw,300px);height:auto}
.lbl{font:700 11px Inter;letter-spacing:.06em;text-transform:uppercase;color:#98A2B3;margin:16px 0 8px}
.row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.lk{display:flex;gap:10px;flex-wrap:wrap}.lk>div{border-radius:14px;padding:12px 16px}
.phones{display:grid;grid-template-columns:1fr;gap:12px;justify-items:center}@media(min-width:680px){.phones{grid-template-columns:1fr 1fr}}
.phone{width:100%;max-width:320px;background:linear-gradient(160deg,#BFD7F2,#E9D9F5);border-radius:28px;padding:16px 12px 10px}
.scr{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px}.app{display:flex;flex-direction:column;align-items:center;gap:4px}.app svg{width:52px;height:52px}
.app span{font:600 10px Inter;color:#0A2742}.phone .cap{text-align:center;font:700 12px Inter;margin-top:10px}
ol{padding-left:18px;margin:6px 0}li{font-size:13.5px;color:#475467;margin:4px 0;line-height:1.45}'''
mini=minimal(); richp=rich('pale')
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber icon v22: final Cal, two variants</title><style>{css}</style></head><body><div class="w">
<h1>Final Cal icon: two variants</h1>
<p>Both are built on the same 120-unit grid. Cal’s head is the C, and the coral tip on the ring is Cal’s loader, showing progress. The unique trait is that Cal tilts its head and <b>glances up at its own progress tip</b>, like it’s keeping an eye on your score.</p>
<div class="sec"><h2>1 · Modern minimal</h2><p>Two colours plus one coral accent. Flat, Linear- and Spotify-level simple, but with a personality: a tilted head, eyes with a tiny shine, and a clean gap before the coral tip.</p>
<div class="hero">{tile(mini,300,CY)}</div>
<div class="lbl">Colourways</div><div class="row">{tile(minimal(),76,CY)}{tile(minimal(INK),76,LIGHT)}{tile(minimal(W),76,INK)}{tile(minimal(CY),76,W,border="#E4E7EC")}</div>
<div class="lbl">Small sizes</div><div class="row">{tile(mini,64,CY)}{tile(mini,48,CY)}{tile(mini,32,CY)}{tile(mini,20,CY)}{tile(mini,16,CY)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #EAECF0">{lockup(minimal(),CY,44,INK)}</div><div style="background:{INK}">{lockup(minimal(),CY,44,W)}</div></div></div>
<div class="sec"><h2>2 · Character (OnePrep-style)</h2><p>The same pose, drawn richer: a soft matte ball, a gentle cheek shade, one soft highlight, shiny eyes, and a ring in the same cyan family. It’s calm and friendly like OnePrep’s icon, with no glassy reflections.</p>
<div class="hero">{tile(richp,300,PALE)}</div>
<div class="lbl">Colourways</div><div class="row">{tile(rich('pale'),76,PALE)}{tile(rich('cyan'),76,CY)}{tile(rich('ink'),76,INK)}</div>
<div class="lbl">Small sizes</div><div class="row">{tile(richp,64,PALE)}{tile(richp,48,PALE)}{tile(richp,32,PALE)}{tile(richp,20,PALE)}{tile(richp,16,PALE)}</div>
<div class="lbl">Lockups</div><div class="lk"><div style="background:#fff;border:1px solid #EAECF0">{lockup(rich('pale'),PALE,44,INK)}</div><div style="background:{INK}">{lockup(rich('cyan'),CY,44,W)}</div></div></div>
<div class="sec"><h2>On a phone</h2><div class="phones">{phone(tile(minimal(),52,CY),"1 · Minimal")}{phone(tile(rich("pale"),52,PALE),"2 · Character")}</div></div>
<div class="sec"><h2>Polish rounds</h2><ol>
<li><b>Base.</b> The C ring became Cal’s head with two pill eyes, and Cal’s ball sat inside the ring for the richer version.</li>
<li><b>Character.</b> Added a head tilt, with the eyes glancing up at the coral progress tip.</li>
<li><b>OnePrep feel.</b> Moved the richer version to one colour family (pale cyan, deep cyan ring), added eye shine, and made the shading softer and matte.</li>
<li><b>Precision.</b> Rebuilt the ring as exact shapes, so the coral tip now has a clean, even gap. Before, the rounded ends overlapped. I also removed a smudgy shadow and softened the cheek line.</li>
<li><b>Small sizes.</b> Checked it from 64 down to 16px, added shine cut-outs to the minimal eyes, and tuned the eye size so the face still reads at 20px.</li></ol></div>
<p>Pick 1 or 2 (or say what to change). Next I’ll export the app icon, favicon and the site logo files.</p></div></body></html>'''
open('index.html','w').write(h)
