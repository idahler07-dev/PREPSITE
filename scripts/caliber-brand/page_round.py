# Compare page for the logo round (4 marks + bold cap wordmark). Usage: python3 page_round.py OUT.html
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import mark3 as M
INK, CYAN, BRIGHT, CORAL = M.INK, M.CYAN, M.BRIGHT, M.CORAL
IDEAS = {
 'tutor': ('The tutor is the logo. Its C is one brush stroke of the same ink as its eyes, swelling and tapering, with a coral drop flicked off the end. Logo, mascot and loader are one character.', 'My pick'),
 'rising': ('The C is cut into six score bars that grow as they go round, and the last one is coral: your next jump. It reads as progress at any size.', ''),
 'capc': ('The mortarboard is the top stroke of the C, with the tassel hanging into the opening. It says "college" at a glance.', ''),
 'seal': ('A round badge with the C inside and the cap breaking out of its top edge. Made for app icons, stickers and certificates.', ''),
}
def header(fn, dark=False, **k):
    bg = INK if dark else '#fff'; ink = '#fff' if dark else INK
    return (f'<div class="hdr" style="background:{bg};color:{ink}"><div>{M.lockup(fn, 34, capdot=False, ink=ink, **k)}</div>'
            f'<nav><span>SAT</span><span>Colleges</span><span>Essays</span></nav><b class="cta">Start free</b></div>')
cards = ''
for key, name, fn in M.MARKS:
    idea, tag = IDEAS[key]
    dk = M.DARK[key]
    tile = '#fff' if key != 'seal' else '#EFFBFE'
    cards += f'''<article class="card" id="{key}"><div class="top"><h2>{name}</h2>{f'<span class="pick">{tag}</span>' if tag else ''}</div>
<p>{idea}</p>
<div class="hero">{M.svg(fn(), 200)}</div>
<div class="row"><figure>{M.icon(fn, 96, tile)}<figcaption>App icon, light</figcaption></figure><figure>{M.icon(fn, 96, INK, **dk)}<figcaption>App icon, dark</figcaption></figure>
<figure>{M.svg(fn(), 32)}<figcaption>32px</figcaption></figure><figure>{M.svg(fn(), 16)}<figcaption>16px</figcaption></figure>
<figure><div class="tab">{M.svg(fn(), 16)}<span>Caliber</span></div><figcaption>Browser tab</figcaption></figure><figure>{M.svg(M.MARKS[[x[0] for x in M.MARKS].index(key)][2](**M.MONO[key]), 48)}<figcaption>One colour</figcaption></figure></div>
{header(fn)}{header(fn, True, **dk) if key != 'seal' else header(fn, True)}
<div class="long">{M.lockup(fn, 120)}</div></article>'''
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber logo round</title>
<meta name="claude:search" content="A logo comparison page for Caliber, a college admissions and SAT prep brand. Four flat logo marks in cyan, ink and coral are each shown large, as app icons, at 32 and 16 pixels, in a browser tab, in one colour, in a site header and as a large lockup with a graduation cap over the i.">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light}}*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#F4F8FA;color:{INK};font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:980px;margin:0 auto;padding:28px 16px 64px}}
h1{{font-size:clamp(30px,6vw,44px);line-height:1.05;letter-spacing:-.03em;margin:0 0 8px}}
.lead{{color:#4E6478;margin:0 0 22px;max-width:40em}}
.jump{{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px}}.jump a{{background:#fff;border:2px solid #DCE8EE;border-radius:12px;padding:8px 14px;color:{INK};text-decoration:none;font-weight:700;font-size:15px;min-height:44px;display:inline-flex;align-items:center}}
.card{{background:#fff;border-radius:28px;padding:22px;margin-bottom:18px;border:1px solid #DCE8EE}}
.top{{display:flex;gap:10px;align-items:center}}h2{{font-size:26px;margin:0;letter-spacing:-.02em}}
.pick{{background:{CORAL};color:{INK};font-weight:800;font-size:13px;padding:4px 10px;border-radius:99px}}
.card>p{{color:#4E6478;margin:6px 0 10px;max-width:42em}}
.hero{{display:grid;place-items:center;padding:16px 0 22px;background:#EFFBFE;border-radius:20px;margin-bottom:16px}}
.row{{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end;margin-bottom:16px}}
figure{{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}}figcaption{{font-size:13px;color:#4E6478}}
.tab{{display:flex;gap:6px;align-items:center;background:#E6EDF2;border-radius:10px 10px 0 0;padding:8px 12px;font-size:13px;width:150px}}
.hdr{{display:flex;align-items:center;gap:16px;border-radius:16px;padding:12px 16px;margin-top:8px;border:1px solid #DCE8EE}}
.hdr nav{{display:flex;gap:16px;font-size:14px;font-weight:600;margin-left:auto;opacity:.85}}.cta{{background:{BRIGHT};color:{INK};border-radius:12px;padding:8px 14px;font-size:14px}}
.long{{padding:28px 8px 8px;display:flex;justify-content:center;overflow:hidden}}.long svg{{max-width:100%;height:auto}}
.wm{{background:#fff;border-radius:28px;padding:22px;border:1px solid #DCE8EE}}.wmrow{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;align-items:center}}
@media(max-width:600px){{.hdr nav{{display:none}}}}
</style></head><body><main>
<h1>Caliber logo round</h1>
<p class="lead">Four marks, each with one idea, all flat in cyan, ink and coral. Each is shown big, as an app icon, at 32 and 16px, in a tab, in one colour, in a site header, and in a long view with the bold cap over the i. Tell me which one, or which parts to mix.</p>
<nav class="jump">{''.join(f'<a href="#{k}">{n}</a>' for k, n, _ in M.MARKS)}<a href="#wordmark">Wordmark</a></nav>
{cards}
<section class="wm" id="wordmark"><h2>Wordmark: cap over the i</h2><p style="color:#4E6478">The cap is now about twice as big and bolder, with a proper tassel, so it reads in long views. Below about 120px wide (headers, tabs) the i keeps a plain coral dot and the mark does the talking.</p>
<div class="wmrow"><svg viewBox="95 2 182 70" style="width:100%;height:auto" aria-hidden="true">{M.word()}</svg><svg viewBox="95 2 182 70" style="width:100%;height:auto;background:{INK};border-radius:16px;padding:10px" aria-hidden="true">{M.word('#fff')}</svg></div>
<div class="wmrow" style="margin-top:14px"><div><svg viewBox="95 2 182 70" width="120" aria-hidden="true">{M.word(cap=False)}</svg><figcaption>120px: plain coral dot</figcaption></div><svg viewBox="150 0 60 50" style="width:100%;max-width:300px" aria-hidden="true">{M.word()}</svg></div></section>
</main></body></html>'''
open(sys.argv[1], 'w').write(html); print(len(html))
