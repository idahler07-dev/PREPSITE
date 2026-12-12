import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import mark3 as W, mark6 as M
INK, BRIGHT, CYAN = M.INK, M.BRIGHT, M.CYAN
def header(fn, dark, k):
    bg = INK if dark else '#fff'; ink = '#fff' if dark else INK
    return (f'<div class="hdr" style="background:{bg};color:{ink}">{W.lockup(fn, 36, capdot=False, ink=ink, **k)}'
            f'<nav><span>SAT</span><span>Colleges</span><span>Essays</span></nav><b class="cta">Start free</b></div>')
shared = [('One letter C', 'Both marks use the same C, drawn like a real letter: heavier on the left (17), lighter at top and bottom (13), with straight-cut ends.'),
          ('Same light', 'Light comes from the upper left in both: a lighter sliver on the C, a highlight on the ball or cap, a darker underside.'),
          ('Same accent spot', 'The coral accent lands in the C\'s opening, on its centre line: the tutor\'s dot, the cap\'s tassel.'),
          ('Same grid', 'Both sit on the 12-unit grid with matching white gaps.')]
sl = ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in shared)
def card(name, fn, key, notes, cons):
    V = M.VAR[key]
    nl = ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in notes)
    return f'''<section class="card"><h2>{name}</h2><div class="hero">{M.svg(fn(), 260)}<div class="dk">{M.svg(fn(**V['dark']), 170)}</div></div>
<div class="cons">{M.svg(fn() + cons, 280)}<ul class="rules">{nl}</ul></div>
<div class="row" style="margin-top:16px"><figure>{M.icon(fn, 100, '#fff')}<figcaption>Light</figcaption></figure><figure>{M.icon(fn, 100, INK, **V['dark'])}<figcaption>Dark</figcaption></figure>
<figure>{M.svg(fn(), 48)}<figcaption>48px</figcaption></figure><figure>{M.svg(fn(), 32)}<figcaption>32px</figcaption></figure><figure>{M.svg(fn(), 16)}<figcaption>16px</figcaption></figure>
<figure><div class="tab">{M.svg(fn(), 16)}<span>Caliber</span></div><figcaption>Tab</figcaption></figure><figure>{M.svg(fn(**V['mono']), 56)}<figcaption>One colour</figcaption></figure></div>
{header(fn, False, {})}{header(fn, True, V['dark'])}<div class="long">{W.lockup(fn, 110, capdot=(key == 'tutor'))}</div></section>'''
tn = [('The C', 'Ink letter C with left-heavy stress and straight-cut ends, plus a lighter sliver on its upper left.'),
      ('The ball', 'Centred on the C\'s inner curve, so the white gap is even all round. Cyan with a darker crescent and a thin rim light on the lower right.'),
      ('Highlight', 'One capsule plus one small dot, upper left.'),
      ('Eyes', 'Ink capsules, each with a tiny white catch-light, so they look alive.'),
      ('Coral dot', 'In the opening on the centre line, with its own small highlight.')]
cn = [('The C', 'The same letter C as the tutor in cyan. Its top end tucks under the cap.'),
      ('The cap', 'A dark board with a lighter back edge, a thick underside and a clean white gap above the C.'),
      ('Tassel', 'A coral button with a highlight, and a cord to the corner. The tassel has a darker band and a light streak, and ends on the opening\'s centre line.')]
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber logo v6</title>
<meta name="claude:search" content="Two refined flat logo marks for Caliber, a college admissions and SAT prep brand, that share one letter C: a tutor character inside an ink C, and a cyan C topped by a graduation cap. Each is shown with its construction, as app icons, at small sizes, in headers and with the wordmark.">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#F4F8FA;color:{INK};font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:980px;margin:0 auto;padding:28px 16px 64px}}
h1{{font-size:clamp(30px,6vw,44px);line-height:1.05;letter-spacing:-.03em;margin:0 0 8px}}.lead{{color:#4E6478;margin:0 0 22px;max-width:40em}}
.card{{background:#fff;border-radius:28px;padding:22px;margin-bottom:18px;border:1px solid #DCE8EE}}h2{{font-size:24px;margin:0 0 12px;letter-spacing:-.02em}}
.hero{{display:flex;flex-wrap:wrap;gap:24px;justify-content:center;align-items:center;padding:24px;background:#EFFBFE;border-radius:20px;margin-bottom:16px}}
.dk{{background:{INK};border-radius:24px;padding:18px}}
.cons{{display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:24px;align-items:center}}
ul.rules{{list-style:none;margin:0;padding:0;display:grid;gap:10px}}.rules li{{display:grid;grid-template-columns:110px minmax(0,1fr);gap:10px;font-size:15px}}.rules span{{color:#4E6478}}
.row{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;margin-bottom:12px}}
figure{{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}}figcaption{{font-size:13px;color:#4E6478}}
.tab{{display:flex;gap:6px;align-items:center;background:#E6EDF2;border-radius:10px 10px 0 0;padding:8px 12px;font-size:13px;width:140px}}
.hdr{{display:flex;align-items:center;gap:16px;border-radius:16px;padding:12px 16px;margin-top:8px;border:1px solid #DCE8EE}}
.hdr nav{{display:flex;gap:16px;font-size:14px;font-weight:600;margin-left:auto;opacity:.85}}.cta{{background:{BRIGHT};color:{INK};border-radius:12px;padding:8px 14px;font-size:14px}}
.long{{padding:24px 8px 8px;display:flex;justify-content:center}}.long svg{{max-width:100%;height:auto}}
.pair{{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:center}}
@media(max-width:640px){{.cons{{grid-template-columns:1fr}}.hdr nav{{display:none}}.rules li{{grid-template-columns:1fr;gap:0}}}}
</style></head><body><main>
<h1>Caliber logo v6</h1>
<p class="lead">Both marks are refined again and now share one system. The tutor's ring is a real letter C, and the Cap C uses the same C. There's more detail in each: a bevel sliver, a rim light, catch-lights in the eyes, and a banded tassel. Both are still flat.</p>
<section class="card"><h2>What ties them together</h2><div class="pair">{M.svg(M.tutor(), 170)}{M.svg(M.capc(), 170)}</div><ul class="rules" style="margin-top:16px">{sl}</ul></section>
{card('Tutor mark', M.tutor, 'tutor', tn, M.construction(59, 60))}
{card('Cap C', M.capc, 'capc', cn, M.construction(57, 69, .86, 76))}
</main></body></html>'''
open(sys.argv[1], 'w').write(html); print(len(html))
