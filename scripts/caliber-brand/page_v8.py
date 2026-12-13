import sys; sys.path.insert(0, '.')
import mark8 as m
from logo import WORD, IDOT
def lockup(h, word=m.INK, dot=m.CORAL, **k):
    x, y, w, _ = map(float, m.VB.split()); s = 56/w
    g = f'<g transform="translate(32 18) scale({s:.4f}) translate({-x} {-y})">{m.mark(**k)}</g>'
    return f'<svg height="{h}" viewBox="30 16 248 60" aria-label="Caliber" style="display:block;overflow:visible">{g}<path d="{WORD}" fill="{word}"/><path d="{IDOT}" fill="{dot}"/></svg>'
def fig(c, cap, bg='#F4F8FA', fg='#4E6478'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
D = dict(c=m.BRIGHT, cap=m.WHITE, bg=m.INK)
sizes = ''.join(f'<div class="sz">{m.svg(m.mark(small=s<=32, tassel=s>16), s)}<span>{s}px</span></div>' for s in (64, 48, 32, 24, 16))
cons = (m.mark() + f'<g fill="none" stroke="#FF6A45" stroke-width=".7" stroke-dasharray="3 3"><circle cx="{m.G["cx"]}" cy="{m.G["cy"]}" r="{m.G["R"]}"/>'
        f'<circle cx="{m.G["cx"]+m.G["shift"]}" cy="{m.G["cy"]}" r="{m.G["r"]}"/><line x1="0" y1="{m.G["cy"]}" x2="200" y2="{m.G["cy"]}"/><line x1="{m.G["cx"]}" y1="10" x2="{m.G["cx"]}" y2="200"/></g>')
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v8</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0A2742;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:19px;margin:30px 0 8px}}
p{{color:#4E6478;margin:0 0 10px}}.hero{{background:#F4F8FA;border-radius:28px;display:flex;justify-content:center;padding:30px 0}}
.row{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}}figure{{margin:0;border-radius:20px;padding:18px 10px 10px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;font-weight:600;text-align:center}}
.sizes{{display:flex;gap:18px;align-items:flex-end;background:#F4F8FA;border-radius:20px;padding:18px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#4E6478}}
.bar{{border-radius:16px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;margin-top:10px}}.btn{{background:#047C9E;color:#fff;font-weight:800;font-size:13px;padding:9px 14px;border-radius:12px}}
ul{{color:#4E6478;padding-left:18px;margin:6px 0}}</style></head><body><main>
<h1>Caliber logo v8: Cap C</h1><p>The tutor is gone from the logo. A bold letter C wears a graduation cap. It's fully flat, uses three colours, and reads at 16px.</p>
<div class="hero">{m.svg(m.mark(), 270)}</div>
<h2>The plan behind it</h2><ul><li>The C is a real bold letter. The left stroke is 38 and the top and bottom are 32, with straight-cut ends.</li><li>The cap sits on the C and never covers it, with the same 5-unit gap everywhere.</li><li>The board is about as wide as the C and tilted 9°. A thin cut line separates its top from its front edge.</li><li>The coral cord runs from the button to the corner, and the tassel hangs past the C's opening. Coral is the only warm note.</li><li>There are no gradients, shine or shadows.</li></ul>
<div class="row" style="margin-top:10px">{fig(m.svg(cons, 200), 'Construction')}</div>
<h2>Versions</h2><div class="row">{fig(m.svg(m.mark(), 130), 'Primary')}{fig(m.svg(m.mark(**D), 130), 'Reversed', m.INK, '#9FB7C9')}{fig(m.svg(m.mark(c=m.INK, acc=m.INK), 130), 'One colour')}</div>
<h2>App icon</h2><div class="row">{fig(m.icon(130, m.INK, **{k: v for k, v in D.items() if k != 'bg'}), 'Ink tile', '#fff')}{fig(m.icon(130, '#E6F6FB'), 'Mist tile', '#fff')}{fig(m.icon(130, m.CYAN, c=m.WHITE), 'Cyan tile', '#fff')}</div>
<h2>Small sizes</h2><div class="sizes">{sizes}</div><p style="margin-top:8px">At 32px and below, the cord gets thicker and the cut line goes. At 16px the C wears just the board.</p>
<h2>Lockup</h2>
<div class="bar" style="background:#F4F8FA">{lockup(40)}<span class="btn">Start free</span></div>
<div class="bar" style="background:#0A2742">{lockup(40, word=m.WHITE, **D)}<span class="btn" style="background:#22B8DA;color:#0A2742">Start free</span></div>
<div style="margin-top:20px">{lockup(86)}</div>
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
