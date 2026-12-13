import sys, re; sys.path.insert(0, '.')
import mark11 as m
from logo import WORD, IDOT
REST = WORD[WORD.index('Z')+1:]          # "aliber" without the font's C
def word(fn, h, ink=m.INK, c=m.CYAN, eye=m.INK, bg='#fff', dot='#same', **k):
    # the mark's C replaces the font C (cap height 27.7..69), like Linus's L
    s = 41.3/90; g = f'<g transform="translate(97.5 27.7) scale({s:.4f}) translate(-15 -15)">{fn(c=c, eye=eye, **k)}</g>'
    top = 8 if fn is m.head_c else 22
    return (f'<svg height="{h}" viewBox="94 {top} 184 {74-top}" aria-label="Caliber" style="display:block;overflow:visible">{g}'
            f'<path d="{REST}" fill="{ink}"/>' + f'<path d="{IDOT}" fill="{ink if dot == "#same" else dot}"/>' + '</svg>')
def fig(c, cap, bg='#F4F6F8', fg='#667085'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
def concept(key, title, fn, note):
    sizes = ''.join(f'<div class="sz">{m.tile(fn(), s)}<span>{s}px</span></div>' for s in (64, 48, 32, 24, 16))
    return f'''<section><h2>{title}</h2><p>{note}</p>
<div class="hero">{m.tile(fn(), 190)}{m.tile(fn(c=m.CYAN, bg='#fff'), 190, '#fff')}</div>
<div class="row">{fig(m.tile(fn(c=m.WHITE, eye=m.CYAN, bg=m.INK), 110, m.INK), 'On ink')}{fig(m.tile(fn(c=m.INK, eye=m.INK) if fn is m.cal_c else fn(c=m.INK, bg='#fff'), 110, '#fff'), 'One colour')}{fig(m.tile(fn(), 110, m.CYAN, r=.5), 'Round avatar')}</div>
<div class="sizes">{sizes}</div>
<div class="word">{word(fn, 64, bg='#fff')}</div>
<div class="word dk">{word(fn, 52, ink=m.WHITE, c=m.WHITE, eye=m.INK, bg=m.CYAN)}</div></section>'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v11</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0B1B2B;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:22px;margin:36px 0 4px}}
p{{color:#667085;margin:0 0 10px}}.hero{{background:#E9EDF1;border-radius:28px;display:flex;justify-content:center;gap:16px;padding:26px 10px;flex-wrap:wrap}}
.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}}figure{{margin:0;border-radius:20px;padding:14px 6px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;font-weight:600}}
.sizes{{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;background:#F4F6F8;border-radius:20px;padding:16px;margin-top:10px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#667085}}
.word{{border:1px solid #E6E9ED;border-radius:20px;padding:22px 18px;margin-top:10px}}.word.dk{{background:#0596BC;border-color:#0596BC}}
ul{{color:#667085;padding-left:18px}}</style></head><body><main>
<h1>Caliber logo v11</h1><p>This one is built from your four references.</p>
<ul><li><b>Spotify and OnePrep:</b> one bold, flat shape on one solid colour, with no shading.</li>
<li><b>Linus:</b> the letter is the mascot, and it sits inside the wordmark.</li>
<li><b>Acely:</b> a custom, friendly wordmark in one colour.</li></ul>
<p>So the Caliber C becomes the mascot. It's chunky, round-ended and flat, in cyan and white, with Cal's eyes.</p>
{concept('a', 'A · Cal C (my pick)', m.cal_c, 'Cal\'s two pill eyes sit inside the C, looking out of the opening. It\'s the same moment as the loader, where Cal\'s eyes and the C ring meet. Logo, mascot and loader tell one story.')}
{concept('b', 'B · Head C (Linus-style)', m.head_c, 'The top of the C is a little head with two eyes on stalks. It\'s more playful and closer to Linus.')}
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
