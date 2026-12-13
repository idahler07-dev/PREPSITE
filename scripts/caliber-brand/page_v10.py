import sys; sys.path.insert(0, '.')
import mark10 as m
from logo import WORD, IDOT
def lockup(h, word=m.INK, dot=m.CORAL, small=False, **k):
    x, y, w, _ = map(float, m.VB.split()); s = 60/w
    g = f'<g transform="translate(30 14) scale({s:.4f}) translate({-x} {-y})">{m.mark(small=small, **k)}</g>'
    return f'<svg height="{h}" viewBox="28 12 250 64" aria-label="Caliber" style="display:block;overflow:visible">{g}<path d="{WORD}" fill="{word}"/><path d="{IDOT}" fill="{dot}"/></svg>'
def fig(c, cap, bg='#F4F6F8', fg='#667085'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
def icon(size, tile, **k):
    x, y, w, _ = map(float, m.VB.split()); p = w*.16; X, Y, W = x-p, y-p, w+2*p
    return f'<svg width="{size}" height="{size}" viewBox="{X} {Y} {W} {W}" style="display:block"><rect x="{X}" y="{Y}" width="{W}" height="{W}" rx="{W*.225:.1f}" fill="{tile}"/>{m.mark(**k)}</svg>'
sizes = ''.join(f'<div class="sz">{m.svg(m.mark(), s)}<span>{s}px</span></div>' for s in (96, 64, 48, 32))
sizes += ''.join(f'<div class="sz">{m.svg(m.mark(small=True), s)}<span>{s}px</span></div>' for s in (24, 16))
passes = [('pass1.png', 'Pass 1', 'The cap sat too far left and the tassel hung in the middle, so it read like a power button.'),
          ('pass2.png', 'Pass 2', 'Moved the cap on top and the tassel into the opening. Now it reads as a C wearing a cap. But the cap bit a wavy chunk out of the C.'),
          ('pass4.png', 'Pass 4', 'The cap now sits on a band that follows the C\'s curve, with one even gap. The cut is clean. The cap was still a bit heavy and the cord touched the C\'s end.'),
          ('pass6.png', 'Pass 6, final', 'Smaller board, wider opening, so the cord clears the C. The tassel lands exactly on the C\'s centre line.')]
proc = ''.join(f'<div class="ps"><img src="{f}" alt="{t}"><div><b>{t}</b><p>{d}</p></div></div>' for f, t, d in passes)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v10</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0B1B2B;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:19px;margin:30px 0 8px}}
p{{color:#667085;margin:0 0 10px}}.hero{{background:#F4F6F8;border-radius:28px;display:flex;justify-content:center;padding:34px 0}}
.row{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}}figure{{margin:0;border-radius:20px;padding:18px 10px 10px;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;font-weight:600;text-align:center}}
.sizes{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-end;background:#F4F6F8;border-radius:20px;padding:18px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#667085}}
.bar{{border-radius:16px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;margin-top:10px;border:1px solid #E6E9ED}}.btn{{background:#0B1B2B;color:#fff;font-weight:800;font-size:13px;padding:9px 16px;border-radius:999px}}
ol,ul{{color:#667085;padding-left:20px;margin:6px 0}}.ps{{display:grid;grid-template-columns:150px 1fr;gap:12px;align-items:center;margin-top:10px}}.ps img{{width:150px;border-radius:12px;border:1px solid #E6E9ED}}.ps p{{font-size:13px;margin:2px 0 0}}</style></head><body><main>
<h1>Caliber logo v10</h1><p>The C of Caliber wears a graduation cap. It's flat, light and has no ball. The tassel hangs in the C's opening as the coral "next step". Cal stays the glassy tutor.</p>
<div class="hero">{m.svg(m.mark(), 240)}</div>
<h2>1. What makes top logos work</h2><ol>
<li><b>One idea</b> you could draw from memory in 5 seconds.</li>
<li><b>A silhouette that survives 16px</b> and a one-colour stamp.</li>
<li><b>Built geometry:</b> one stroke width, one gap size, arcs on one centre.</li>
<li><b>Optical balance,</b> so it doesn't tip over or feel top-heavy.</li>
<li><b>Two or three colours,</b> and it still works in one.</li>
<li><b>Restraint:</b> no gradients or shine in the logo. The mascot brings the life.</li>
<li><b>Light, confident weight</b> instead of heavy blobs.</li>
<li><b>Ownable:</b> it's not just a stock cap icon or a plain letter.</li></ol>
<h2>2. My spec</h2><ul>
<li><b>The C:</b> a monoline arc with round ends, in the same stroke style as Cal's eyes and the loader ring. Its weight is medium (stroke 10 on a 72-unit letter), and the opening faces right.</li>
<li><b>The cap:</b> a flat ink board, tilted 8°, resting on a band that follows the C's curve. One even gap separates cap and letter.</li>
<li><b>The cord:</b> it runs from the button to the corner and drops past the C's end. The tassel lands on the C's centre line.</li>
<li><b>Colours:</b> cyan C, ink cap and coral tassel.</li>
<li><b>Small sizes:</b> at 24px and below the cord and tassel drop and the stroke gets thicker.</li></ul>
<h2>3. Polish passes</h2>{proc}
<h2>Versions</h2><div class="row">{fig(m.svg(m.mark(), 120), 'Primary')}{fig(m.svg(m.mark(c='#22B8DA', cap=m.WHITE), 120), 'Reversed', m.INK, '#9FB7C9')}{fig(m.svg(m.mark(mono=m.INK), 120), 'One colour')}</div>
<h2>Sizes</h2><div class="sizes">{sizes}</div>
<h2>App icon</h2><div class="row">{fig(icon(120, '#FFFFFF'), 'White', '#F4F6F8')}{fig(icon(120, m.INK, c='#22B8DA', cap=m.WHITE), 'Ink', '#F4F6F8')}{fig(icon(120, '#E8F7FB'), 'Mist', '#F4F6F8')}</div>
<h2>Lockup, clean white direction</h2>
<div class="bar">{lockup(42)}<span class="btn">Start free</span></div>
<div class="bar" style="background:#0B1B2B;border-color:#0B1B2B">{lockup(42, word=m.WHITE, c='#22B8DA', cap=m.WHITE)}<span class="btn" style="background:#fff;color:#0B1B2B">Start free</span></div>
<div style="margin-top:20px">{lockup(86)}</div>
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
