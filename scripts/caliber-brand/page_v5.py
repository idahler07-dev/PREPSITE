# Logo v5 page: the mascot logo rebuilt on one proportion system, plus Cap C kept for comparison.
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import mark3 as W, mark5 as M, capc5 as K
INK, BRIGHT, CYAN, CORAL = M.INK, M.BRIGHT, M.CYAN, M.CORAL
fn = M.tutor
def header(dark):
    bg = INK if dark else '#fff'; ink = '#fff' if dark else INK
    k = M.VARIANTS['dark'] if dark else {}
    return (f'<div class="hdr" style="background:{bg};color:{ink}">{W.lockup(fn, 36, capdot=False, ink=ink, **k)}'
            f'<nav><span>SAT</span><span>Colleges</span><span>Essays</span></nav><b class="cta">Start free</b></div>')
rules = [('One unit', 'Everything is measured in the ring stroke (12 on a 120 grid).'),
         ('Concentric', 'Ring and ball share one centre, so the white gap is the same all the way round: half a unit.'),
         ('Ball to ring', 'Ball radius 32, outer radius 50. Ratio 0.64, close to the golden ratio.'),
         ('The opening', '56 degrees, facing right. The coral dot sits on the ring line in the middle, with equal gaps to both ends.'),
         ('Coral dot', 'Exactly one stroke wide. It is the C\'s next point, and the same dot as the one over the i.'),
         ('Eyes', '8 by 16 capsules, 18 apart, nudged toward the dot, so the tutor looks ahead.'),
         ('Depth', 'One flat crescent shade (offset half a unit) and one capsule highlight on the 45 degree line. No gradients.'),
         ('Optical centre', 'The whole mark sits 1 unit right of centre, because the opening makes the right side lighter.')]
rl = ''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a, b in rules)
moods = ''.join(f'<figure>{M.svg(M.tutor_mood(m), 84)}<figcaption>{l}</figcaption></figure>' for m, l in [('calm','Calm'),('happy','Happy'),('thinking','Thinking'),('wow','Wow'),('focused','Focused')])
V = M.VARIANTS
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber logo v5</title>
<meta name="claude:search" content="The Caliber mascot logo rebuilt on one proportion system: a cyan tutor ball inside a thick ink C ring with a coral dot in the opening. The page shows the construction grid and rules, app icons, small sizes, moods, headers and the wordmark lockup, with the refined Cap C on the same unit system and a side-by-side comparison.">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#F4F8FA;color:{INK};font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:980px;margin:0 auto;padding:28px 16px 64px}}
h1{{font-size:clamp(30px,6vw,44px);line-height:1.05;letter-spacing:-.03em;margin:0 0 8px}}.lead{{color:#4E6478;margin:0 0 22px;max-width:40em}}
.card{{background:#fff;border-radius:28px;padding:22px;margin-bottom:18px;border:1px solid #DCE8EE}}h2{{font-size:24px;margin:0 0 10px;letter-spacing:-.02em}}
.hero{{display:flex;flex-wrap:wrap;gap:24px;justify-content:center;align-items:center;padding:24px;background:#EFFBFE;border-radius:20px}}
.dk{{background:{INK};border-radius:24px;padding:18px}}
.cons{{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:24px;align-items:center}}
ul.rules{{list-style:none;margin:0;padding:0;display:grid;gap:10px}}.rules li{{display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;font-size:15px}}.rules span{{color:#4E6478}}
.row{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end}}
figure{{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}}figcaption{{font-size:13px;color:#4E6478}}
.tab{{display:flex;gap:6px;align-items:center;background:#E6EDF2;border-radius:10px 10px 0 0;padding:8px 12px;font-size:13px;width:150px}}
.hdr{{display:flex;align-items:center;gap:16px;border-radius:16px;padding:12px 16px;margin-top:8px;border:1px solid #DCE8EE}}
.hdr nav{{display:flex;gap:16px;font-size:14px;font-weight:600;margin-left:auto;opacity:.85}}.cta{{background:{BRIGHT};color:{INK};border-radius:12px;padding:8px 14px;font-size:14px}}
.cmp{{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}}h3{{margin:0 0 10px;font-size:18px}}
.long{{padding:24px 8px 8px;display:flex;justify-content:center}}.long svg{{max-width:100%;height:auto}}
@media(max-width:640px){{.cons{{grid-template-columns:1fr}}.hdr nav{{display:none}}.rules li{{grid-template-columns:1fr;gap:0}}}}
</style></head><body><main>
<h1>Caliber logo v5: the tutor mark</h1>
<p class="lead">Rebuilt on one proportion system so the ring, ball, eyes and dot all belong together. The ring and ball now share one centre, the gap between them is even all round, and the coral dot sits exactly in the opening.</p>
<section class="card"><div class="hero">{M.svg(fn(), 260)}<div class="dk">{M.svg(fn(**V['dark']), 170)}</div></div></section>
<section class="card"><h2>Construction</h2><div class="cons">{M.svg(fn() + M.construction(), 300)}<ul class="rules">{rl}</ul></div></section>
<section class="card"><h2>App icons and small sizes</h2><div class="row">
<figure>{M.icon(104, '#fff')}<figcaption>Light</figcaption></figure><figure>{M.icon(104, INK, **V['dark'])}<figcaption>Dark</figcaption></figure><figure>{M.icon(104, CYAN, **V['reverse'])}<figcaption>Cyan</figcaption></figure>
<figure>{M.svg(fn(), 48)}<figcaption>48px</figcaption></figure><figure>{M.svg(fn(), 32)}<figcaption>32px</figcaption></figure><figure>{M.svg(fn(), 16)}<figcaption>16px</figcaption></figure>
<figure><div class="tab">{M.svg(fn(), 16)}<span>Caliber</span></div><figcaption>Browser tab</figcaption></figure><figure>{M.svg(fn(**V['mono']), 56)}<figcaption>One colour</figcaption></figure></div></section>
<section class="card"><h2>Same character, moods</h2><p style="color:#4E6478;margin:0 0 12px">Only the eyes change, so the logo and the tutor in the app are one character.</p><div class="row">{moods}</div></section>
<section class="card"><h2>In use</h2>{header(False)}{header(True)}<div class="long">{W.lockup(fn, 120, capdot=True)}</div></section>
<section class="card"><h2>Cap C, refined</h2><div class="hero">{K.svg(K.capc(), 240)}<div class="dk">{K.svg(K.capc(**K.VARIANTS['dark']), 160)}</div></div>
<div class="cons" style="margin-top:16px">{K.svg(K.capc() + K.construction(), 300)}<ul class="rules"><li><b>Same unit</b><span>Built on the same 12-unit grid as the tutor mark.</span></li><li><b>The C</b><span>Outer radius 41, stroke 21 (1.75 units), opening to the right like the tutor.</span></li><li><b>The board</b><span>As wide as the C plus one unit, centred over it, tilted 6 degrees for life.</span></li><li><b>Thickness</b><span>A one-third-unit underside band, and a one-third-unit white gap where the cap meets the C.</span></li><li><b>The tassel</b><span>The cord runs to the point above the C's ring line and drops into the opening, the same spot as the tutor's coral dot.</span></li></ul></div></section>
<section class="card"><h2>Side by side</h2><div class="cmp">
<div><h3>Tutor mark</h3><div class="row">{M.icon(96, INK, **V['dark'])}{M.icon(96, '#fff')}{M.svg(fn(), 32)}{M.svg(fn(), 16)}</div><div class="hdr">{W.lockup(fn, 34, capdot=False)}</div><div class="long">{W.lockup(fn, 80, capdot=True)}</div></div>
<div><h3>Cap C</h3><div class="row">{K.icon(96, INK, **K.VARIANTS['dark'])}{K.icon(96, '#fff')}{K.svg(K.capc(), 32)}{K.svg(K.capc(), 16)}</div><div class="hdr">{W.lockup(K.capc, 34, capdot=False)}</div><div class="long">{W.lockup(K.capc, 80, capdot=False)}</div></div>
</div><p style="color:#4E6478;margin:14px 0 0">My take: the tutor mark is more ownable, because it is our mascot and nobody else's. The Cap C says "college" faster, but caps are common in this space. With the Cap C, the wordmark keeps a plain dot over the i, so the cap doesn't appear twice.</p></section>
</main></body></html>'''
open(sys.argv[1], 'w').write(html); print(len(html))
