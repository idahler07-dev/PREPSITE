import sys; sys.path.insert(0, '.')
import mark12 as m
from logo import WORD, IDOT
REST = WORD[WORD.index('Z')+1:]
def word(h, ink=m.INK, dot=m.CORAL, **k):
    s = 41.3/78; g = f'<g transform="translate(96 28.5) scale({s:.4f}) translate(-22 -34)">{m.creature(**k)}</g>'
    return f'<svg height="{h}" viewBox="92 8 186 66" aria-label="Caliber" style="display:block;overflow:visible">{g}<path d="{REST}" fill="{ink}"/><path d="{IDOT}" fill="{dot}"/></svg>'
def fig(c, cap, bg='#F4F6F8', fg='#667085'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
MAIN = dict(c=m.WHITE)
T = lambda size, bg=m.CYAN, r=.225, **k: m.tile(m.creature(**{**MAIN, **k}), size, bg, r)
sizes = ''.join(f'<div class="sz">{T(s)}<span>{s}px</span></div>' for s in (64, 48, 32))
sizes += ''.join(f'<div class="sz">{T(s, cap=False)}<span>{s}px</span></div>' for s in (24, 16))
moods = ''.join(fig(T(96, mood=k), n) for k, n in (('calm', 'Hi'), ('happy', 'Correct!'), ('think', 'Thinking'), ('wink', 'Nice streak')))
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v12</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0B1B2B;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:20px;margin:30px 0 8px}}
p{{color:#667085;margin:0 0 10px}}.hero{{background:#E9EDF1;border-radius:28px;display:flex;justify-content:center;padding:28px 10px}}
.row{{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}}.row4{{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}}figure{{margin:0;border-radius:20px;padding:14px 6px 8px;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12px;font-weight:600}}
.sizes{{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;background:#F4F6F8;border-radius:20px;padding:16px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11px;color:#667085}}
.word{{border:1px solid #E6E9ED;border-radius:20px;padding:20px 18px;margin-top:10px}}ul{{color:#667085;padding-left:18px}}</style></head><body><main>
<h1>Caliber logo v12</h1><p>It keeps the bold flat style you liked and now has its own character. No snail: every part comes from Caliber.</p>
<div class="hero">{T(240)}</div>
<h2>Where each part comes from</h2><ul>
<li><b>The C</b> is Cal's loader ring, the shape his eyes turn into while he thinks.</li>
<li><b>The head</b> is Cal himself, with his two pill eyes, at the top of the C, looking ahead.</li>
<li><b>The grad cap</b> is the goal: getting into college.</li>
<li><b>The coral tassel</b> is the one warm accent, the "next step".</li></ul>
<p>So the logo is Cal, already wearing the cap you're working toward.</p>
<h2>Colour versions</h2><div class="row">{fig(T(120), 'Cyan (main)')}{fig(T(120, m.INK, c=m.BRIGHT, cap_c=m.WHITE), 'Ink + bright cyan')}{fig(T(120, '#fff', c=m.CYAN), 'White')}{fig(T(120, r=.5), 'Round avatar')}</div>
<h2>He has moods</h2><p>The logo's own face changes, so the app icon, the streak screen and the tutor all feel like one character.</p><div class="row4">{moods}</div>
<h2>Sizes</h2><div class="sizes">{sizes}</div><p style="margin-top:6px">At 24px and below the cap drops so the C and eyes stay clear.</p>
<h2>Wordmark</h2>
<div class="word">{word(62, c=m.CYAN)}</div>
<div class="word" style="background:#0596BC;border-color:#0596BC">{word(52, ink=m.WHITE, dot=m.WHITE, c=m.WHITE)}</div>
</main></body></html>'''
open(sys.argv[1], 'w').write(html)
