import sys; sys.path.insert(0, '.')
import mark7 as m
from logo import WORD, IDOT
INK, CORAL = m.INK, m.CORAL
def lockup(h, word=INK, c=INK, dot=CORAL, weight='bold'):
    inner, vb = m.mark(c, weight); x0, _, w, _ = map(float, vb.split()); s = 50/w
    g = f'<g transform="translate(36 23) scale({s:.4f}) translate({-x0} {-x0})">{inner}</g>'
    return (f'<svg height="{h}" viewBox="34 20 244 56" aria-label="Caliber" style="display:block;overflow:visible">{g}'
            f'<path d="{WORD}" fill="{word}"/><path d="{IDOT}" fill="{dot}"/></svg>')
def fig(content, cap, bg='#F4F8FA', fg='#4E6478'):
    return f'<figure style="background:{bg};color:{fg}">{content}<figcaption>{cap}</figcaption></figure>'
weights = ''.join(fig(m.svg(m.mark(weight=k), 120), f'{k.title()} · left stroke {v}' + (' · main' if k == 'bold' else '')) for k, v in m.WEIGHTS.items())
sizes = ''.join(f'<div class="sz">{m.svg(m.mark(), s)}<span>{s}px</span></div>' for s in (64, 48, 32, 24, 16))
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v7</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0A2742;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:19px;margin:30px 0 8px}}
p{{color:#4E6478;margin:0 0 10px}}.hero{{background:#F4F8FA;border-radius:28px;display:flex;justify-content:center;padding:34px 0}}
.row{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}}figure{{margin:0;border-radius:20px;padding:18px 10px 10px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;font-weight:600;text-align:center}}
.sizes{{display:flex;gap:18px;align-items:flex-end;background:#F4F8FA;border-radius:20px;padding:18px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#4E6478}}
.bar{{border-radius:16px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;margin-top:10px}}.btn{{background:#047C9E;color:#fff;font-weight:800;font-size:13px;padding:9px 14px;border-radius:12px}}
ul{{color:#4E6478;padding-left:18px;margin:6px 0}}</style></head><body><main>
<h1>Caliber logo v7</h1><p>This is your glass Cal, exactly as you made it, with the same ball, eyes and reflections and nothing added, sitting inside a bold ink C with proper letter proportions.</p>
<div class="hero">{m.svg(m.mark(), 260)}</div>
<h2>How the C is built</h2><ul><li>Cal sits in the C's counter with an even gap all round.</li><li>The stroke is heaviest on the left (36) and slightly lighter at the top and bottom (30), like a real bold letter C.</li><li>The ends are cut straight, and the opening is 80°, so it reads as a C and not a ring.</li><li>The C is flat ink with no shine. All the depth comes from Cal.</li></ul>
<h2>Pick the weight</h2><div class="row">{weights}</div>
<h2>App icons</h2><div class="row">{fig(m.icon(130, '#0A2742', c='#FFFFFF'), 'Ink tile, white C', '#fff')}{fig(m.icon(130, '#FFFFFF', ring='#DCE8EE'), 'White tile, ink C', '#fff')}{fig(m.icon(130, '#E6F6FB'), 'Mist tile', '#fff')}</div>
<h2>Small sizes</h2><div class="sizes">{sizes}</div>
<h2>Lockup</h2>
<div class="bar" style="background:#F4F8FA">{lockup(38)}<span class="btn">Start free</span></div>
<div class="bar" style="background:#0A2742">{lockup(38, word='#FFFFFF', c='#FFFFFF')}<span class="btn" style="background:#22B8DA;color:#0A2742">Start free</span></div>
<div style="margin-top:18px">{lockup(84)}</div>
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
