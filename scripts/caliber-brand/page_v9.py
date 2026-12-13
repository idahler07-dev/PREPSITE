import sys; sys.path.insert(0, '.')
import mark9 as m, mark7
from logo import WORD, IDOT
CAL = m.GLINT.sub('', mark7.cal(0, 0))
def lockup(h, word=m.INK, dot=m.CORAL, flat=False):
    x, y, w, _ = map(float, m.VB.split()); s = 58/w
    inner = m.mark_flat() if flat else m.mark()
    g = f'<g transform="translate(30 16) scale({s:.4f}) translate({-x} {-y})">{inner}</g>'
    return f'<svg height="{h}" viewBox="28 14 250 62" aria-label="Caliber" style="display:block;overflow:visible">{g}<path d="{WORD}" fill="{word}"/><path d="{IDOT}" fill="{dot}"/></svg>'
def fig(c, cap, bg='#F4F6F8', fg='#667085'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
def icon(size, tile, flat=False):
    x, y, w, _ = map(float, m.VB.split()); p = w*.1; X, Y, W = x-p, y-p, w+2*p
    return f'<svg width="{size}" height="{size}" viewBox="{X} {Y} {W} {W}" style="display:block"><rect x="{X}" y="{Y}" width="{W}" height="{W}" rx="{W*.225:.1f}" fill="{tile}"/>{m.mark_flat() if flat else m.mark()}</svg>'
sizes = ''.join(f'<div class="sz">{m.svg(m.mark(), s)}<span>{s}px</span></div>' for s in (96, 64, 48))
sizes += ''.join(f'<div class="sz">{m.svg(m.mark_flat(), s)}<span>{s}px flat</span></div>' for s in (32, 24))
sizes += f'<div class="sz">{m.svg(m.mark_flat(with_cap=False), 16, "26 26 108 108")}<span>16px</span></div>'
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v9</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0B1B2B;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:19px;margin:30px 0 8px}}
p{{color:#667085;margin:0 0 10px}}.hero{{background:#F4F6F8;border-radius:28px;display:flex;justify-content:center;align-items:center;gap:20px;padding:30px 10px}}
.row{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}}figure{{margin:0;border-radius:20px;padding:18px 10px 10px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;font-weight:600;text-align:center}}
.sizes{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;background:#F4F6F8;border-radius:20px;padding:18px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#667085}}
.bar{{border-radius:16px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;margin-top:10px;border:1px solid #E6E9ED}}.btn{{background:#0B1B2B;color:#fff;font-weight:800;font-size:13px;padding:9px 16px;border-radius:999px}}
ul{{color:#667085;padding-left:18px;margin:6px 0}}</style></head><body><main>
<h1>Caliber logo v9</h1><p>This is your ball, C and cap logo with the fixes applied. It now uses the same glass as Cal, so the logo and the tutor look like one brand.</p>
<div class="hero">{m.svg(m.mark(), 230)}{m.svg(CAL, 150, "20 20 120 120")}</div>
<h2>What changed</h2><ul>
<li><b>Same glass as Cal:</b> the logo ball uses Cal's exact gradient and reflections, and the C sits under the glass like Cal's eyes.</li>
<li><b>Bigger, centred C:</b> it fills about 60% of the ball, with a solid round-ended stroke. It no longer looks like a © sticker.</li>
<li><b>Cleaner cap:</b> the top is one solid ink colour with a darker front edge and no split down the middle.</li>
<li><b>Thicker cord and tassel:</b> both still read at 48px.</li>
<li><b>Small sizes:</b> at 32px and below there's a flat version with no tassel, and at 16px it's just the ball and the C.</li>
<li><b>Cal:</b> the small glint on the right is gone. Everything else is as you made it.</li></ul>
<h2>Sizes</h2><div class="sizes">{sizes}</div>
<h2>App icon</h2><div class="row">{fig(icon(130, '#FFFFFF'), 'White tile', '#F4F6F8')}{fig(icon(130, '#F4F6F8'), 'Grey tile', '#fff')}{fig(icon(130, '#EAF8FC'), 'Mist tile', '#F4F6F8')}</div>
<h2>Lockup, clean white direction</h2>
<div class="bar" style="background:#fff">{lockup(40)}<span class="btn">Start free</span></div>
<div class="bar" style="background:#fff">{lockup(30, flat=True)}<span style="color:#667085;font-size:13px">Small header, flat mark</span></div>
<div style="margin-top:20px">{lockup(86)}</div>
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
