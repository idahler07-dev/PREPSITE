# Compare page for logo v4 (tutor mark, Cap C). Usage: python3 page_v4.py OUT.html
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import mark3 as W, mark4 as M
INK, BRIGHT, CORAL = M.INK, M.BRIGHT, M.CORAL
MK = [('tutor', 'Tutor mark', M.tutor, 'The tutor sits inside a thick ink C and looks out through the opening, which says forward. A coral ink drop flicks off the top. Logo, mascot and loader are one character.', True),
      ('capc', 'Cap C', M.capc, 'The mortarboard is the top of the C, with a thick underside so it reads as a real cap. The coral tassel hangs into the opening.', False)]
def header(fn, dark, capdot, k):
    bg = INK if dark else '#fff'; ink = '#fff' if dark else INK
    return (f'<div class="hdr" style="background:{bg};color:{ink}">{W.lockup(fn, 36, capdot=False, ink=ink, **k)}'
            f'<nav><span>SAT</span><span>Colleges</span><span>Essays</span></nav><b class="cta">Start free</b></div>')
cards = ''
for key, name, fn, idea, capdot in MK:
    V = M.VARIANTS[key]
    cards += f'''<article class="card"><h2>{name}</h2><p>{idea}</p>
<div class="hero">{M.svg(fn(), 230)}<div class="dk">{M.svg(fn(**V['dark']), 150)}</div></div>
<div class="row"><figure>{M.icon(fn, 100, '#fff')}<figcaption>App icon, light</figcaption></figure><figure>{M.icon(fn, 100, INK, **V['dark'])}<figcaption>App icon, dark</figcaption></figure>
<figure>{M.svg(fn(), 48)}<figcaption>48px</figcaption></figure><figure>{M.svg(fn(), 32)}<figcaption>32px</figcaption></figure><figure>{M.svg(fn(), 16)}<figcaption>16px</figcaption></figure>
<figure><div class="tab">{M.svg(fn(), 16)}<span>Caliber</span></div><figcaption>Browser tab</figcaption></figure><figure>{M.svg(fn(**V['mono']), 56)}<figcaption>One colour</figcaption></figure></div>
{header(fn, False, capdot, {})}{header(fn, True, capdot, V['dark'])}
<div class="long">{W.lockup(fn, 120, capdot=capdot)}</div></article>'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber logo v4</title>
<meta name="claude:search" content="A comparison page of two polished flat logo marks for Caliber, a college admissions and SAT prep brand: a tutor character inside a C, and a C topped with a graduation cap. Each is shown large, as app icons, at small sizes, in a tab, in one colour, in site headers and as a wordmark lockup.">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#F4F8FA;color:{INK};font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:980px;margin:0 auto;padding:28px 16px 64px}}
h1{{font-size:clamp(30px,6vw,44px);line-height:1.05;letter-spacing:-.03em;margin:0 0 8px}}.lead{{color:#4E6478;margin:0 0 22px;max-width:40em}}
.card{{background:#fff;border-radius:28px;padding:22px;margin-bottom:18px;border:1px solid #DCE8EE}}h2{{font-size:26px;margin:0;letter-spacing:-.02em}}
.card>p{{color:#4E6478;margin:6px 0 12px;max-width:42em}}
.hero{{display:flex;flex-wrap:wrap;gap:20px;justify-content:center;align-items:center;padding:20px;background:#EFFBFE;border-radius:20px;margin-bottom:16px}}
.dk{{background:{INK};border-radius:24px;padding:18px}}
.row{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;margin-bottom:16px}}
figure{{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}}figcaption{{font-size:13px;color:#4E6478}}
.tab{{display:flex;gap:6px;align-items:center;background:#E6EDF2;border-radius:10px 10px 0 0;padding:8px 12px;font-size:13px;width:150px}}
.hdr{{display:flex;align-items:center;gap:16px;border-radius:16px;padding:12px 16px;margin-top:8px;border:1px solid #DCE8EE}}
.hdr nav{{display:flex;gap:16px;font-size:14px;font-weight:600;margin-left:auto;opacity:.85}}.cta{{background:{BRIGHT};color:{INK};border-radius:12px;padding:8px 14px;font-size:14px}}
.long{{padding:28px 8px 8px;display:flex;justify-content:center}}.long svg{{max-width:100%;height:auto}}
@media(max-width:600px){{.hdr nav{{display:none}}}}
</style></head><body><main>
<h1>Caliber logo v4</h1>
<p class="lead">The tutor mark and the Cap C, rebuilt to one spec. Both use circles and straight lines only, the same corner radius, clean white gaps where shapes meet, one flat shade step for depth, and three colours. Each is checked as an app icon, at 16px and in a header.</p>
{cards}</main></body></html>'''
open(sys.argv[1], 'w').write(html); print(len(html))
