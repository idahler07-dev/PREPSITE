# Preview page for the brand kit (published as a claude.ai artifact). Usage: python3 page.py OUT.html
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import cal_mark as CM, tart as T, palette as P
INK, CYAN, CORAL, BRIGHT, WHITE = CM.INK, CM.CYAN, CM.CORAL, CM.BRIGHT, CM.WHITE
n = iter(range(10**6))
def tutor(m, size, vb='0 0 160 160', live=True):
    i = f'p{next(n)}'; inner = (T.glass_back() + T.eyes(m) + T.glass_front()).replace('%ID%', i)
    if vb != '0 0 160 160': inner = inner.replace('class="shadow"', 'class="shadow" display="none"')
    return f'<svg viewBox="{vb}" width="{size}" height="{size}" style="overflow:visible;color:{INK}" aria-hidden="true"><g class="{"fl" if live else ""}">{inner}</g></svg>'
def loader(size):
    return f'<svg viewBox="0 0 160 160" width="{size}" height="{size}" style="overflow:visible;color:{INK}" aria-hidden="true">{T.loader().replace("%ID%", f"l{next(n)}")}</svg>'
spin = lambda s, c: f'<svg viewBox="0 0 24 24" width="{s}" height="{s}" style="color:{c}" aria-hidden="true">{T.spinner()}</svg>'
def sw(name, hx, role, dark=False):
    fg = '#fff' if P.contrast('#ffffff', hx) > P.contrast(INK, hx) else INK
    return f'<div class="sw"><div class="chip" style="background:{hx};color:{fg}"><b>{name}</b><span>{hx}</span></div><p>{role}</p></div>'
core = ''.join(sw(*c) for c in P.CORE)
def ramp(lbl, sc): return f'<div class="ramp"><span>{lbl}</span>' + ''.join(f'<i style="background:{h}" title="{k} {h}"><em style="color:{"#fff" if P.contrast("#ffffff",h)>P.contrast(INK,h) else INK}">{k}</em></i>' for k, h in sc) + '</div>'
ramps = ramp('Cyan', P.CYAN) + ramp('Coral', P.CORAL) + ramp('Neutral', P.NEUTRAL) + ramp('Status', [(a, b) for a, b, _ in P.STATUS])
pairs = ''.join(f'<li><span class="pp" style="background:{b};color:{a}">Aa</span><span>{t}</span><b>{P.contrast(a,b):.1f}:1</b></li>' for a, b, t in P.PAIRS)
MOODS = [('calm','Calm'),('happy','Happy'),('thinking','Thinking'),('wow','Wow'),('focused','Focused'),('oops','Oops'),('love','Love it'),('up','Looks up'),('down','Looks down')]
EYES = {m: T.eyes(m) for m, _ in MOODS}
GB, GF = T.glass_back(), T.glass_front()
moods = ''.join(f'<figure>{tutor(m, 84, live=False)}<figcaption>{l}</figcaption></figure>' for m, l in MOODS)
buttons = ''.join(f'<button type="button" data-m="{m}"{" aria-pressed=true" if m=="calm" else ""}>{l}</button>' for m, l in MOODS[:7])
avs = ''.join(f'<figure>{tutor("calm", s, "24 24 112 112", live=False)}<figcaption>{s}px</figcaption></figure>' for s in (96, 64, 40, 28, 20))
# ---------- v25 mark: Cal ----------
uid = lambda: f'q{next(n)}'
LK = CM.lockup_layout()
def lock(h, mark_inner, word=INK, dot=CORAL):
    return f'<svg viewBox="0 0 {LK["w"]} {LK["h"]}" height="{h}" width="{h * LK["w"] / LK["h"]:.0f}" role="img" aria-label="Caliber">{CM.lockup(mark_inner, word, dot)}</svg>'
x0, y0, x1, y1 = CM.bounds(); MW, MH = x1 - x0 + 4, y1 - y0 + 4
def mk(h, inner): return f'<svg viewBox="{x0 - 2:g} {y0 - 2:g} {MW:.2f} {MH:g}" height="{h}" width="{h * MW / MH:.0f}" aria-hidden="true">{inner}</svg>'
def appicon(size, dark=False, r=27):
    p = uid()
    return (f'<svg viewBox="0 0 120 120" width="{size}" height="{size}" aria-hidden="true"><defs><clipPath id="{p}r"><rect width="120" height="120" rx="{r}"/></clipPath></defs>'
            f'<g clip-path="url(#{p}r)">{CM.mark_lit(p, dark)}</g></svg>')
def roundmask(size):
    p = uid()
    return (f'<svg viewBox="0 0 120 120" width="{size}" height="{size}" aria-hidden="true"><defs><clipPath id="{p}m"><circle cx="60" cy="60" r="60"/></clipPath></defs>'
            f'<g clip-path="url(#{p}m)">{CM.maskable(p)}</g></svg>')
def fav(size): return f'<svg viewBox="0 0 120 120" width="{size}" height="{size}" aria-hidden="true"><rect width="120" height="120" rx="22" fill="{CYAN}"/>{CM.mark_flat(WHITE, INK, "fav")}</svg>'
def og(width): return f'<svg viewBox="0 0 1200 630" width="{width}" height="{width * 630 / 1200:.0f}" style="max-width:100%;height:auto;border-radius:14px" role="img" aria-label="Social card">{CM.og_card(uid())}</svg>'
def on_cyan(): p = uid(); return CM.no_tile(CM.mark_lit(p), p)
icons = ''.join(f'<figure>{x}<figcaption>{c}</figcaption></figure>' for x, c in [
    (appicon(112), 'App icon'), (appicon(112, True), 'Dark mode'), (roundmask(112), 'Android, round mask'),
    (fav(48), '48px'), (fav(32), '32px'), (fav(16), '16px')])
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber brand kit</title>
<meta name="claude:search" content="A brand kit page for Caliber, a college admissions and SAT prep brand. It shows the locked cyan and coral palette, the Cal logo (a bold C with two ink eyes), app icons, favicons and the social card, and the glass tutor mascot with moods, a loader and avatar sizes. Tap a mood to see the tutor change.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:#fff;color:{INK};font:16px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;overflow-x:clip}}
main{{max-width:1040px;margin:0 auto;padding:0 16px 64px}}
.hero{{background:{CYAN};color:#fff;margin:0 -16px;padding:40px 24px 36px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:24px;align-items:center;border-radius:0 0 32px 32px}}
.hero h1{{font-size:clamp(30px,6vw,48px);line-height:1.05;margin:16px 0 10px;letter-spacing:-.03em}}
.hero p{{margin:0;max-width:34em;color:#EFFBFE}}
.lock{{background:#fff;border-radius:20px;padding:16px 20px;display:inline-block}}
section{{padding:36px 0 4px;border-bottom:1px solid #DCE8EE}}
h2{{font-size:24px;line-height:1.15;margin:0 0 6px;letter-spacing:-.02em}}
.sub{{color:#4E6478;margin:0 0 18px;max-width:40em}}
.core{{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}}
.chip{{height:110px;border-radius:18px;padding:14px;display:flex;flex-direction:column;justify-content:flex-end;border:1px solid #DCE8EE}}
.chip span{{font-size:14px;opacity:.9}}.sw p{{margin:6px 2px 0;font-size:14px;color:#4E6478}}
.ramp{{display:grid;grid-template-columns:72px repeat(8,minmax(0,1fr));gap:4px;align-items:center;margin-top:8px;font-size:14px;font-weight:700}}
.ramp i{{height:44px;border-radius:10px;display:flex;align-items:end;padding:4px 6px;border:1px solid #0001}}.ramp em{{font-style:normal;font-size:12px;font-weight:600}}
ul.pairs{{list-style:none;padding:0;margin:16px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:8px}}
.pairs li{{display:flex;gap:10px;align-items:center;font-size:14px}}.pairs b{{margin-left:auto;color:#0E7A4F}}
.pp{{width:44px;height:32px;border-radius:8px;display:grid;place-items:center;font-weight:800;border:1px solid #DCE8EE}}
.row{{display:flex;flex-wrap:wrap;gap:20px;align-items:flex-end}}
figure{{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px}}figcaption{{font-size:13px;color:#4E6478;text-align:center}}
.anat{{display:flex;flex-wrap:wrap;gap:40px;align-items:center;margin-bottom:18px}}
.logos{{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}}
.tile{{border-radius:20px;padding:28px 20px;display:grid;place-items:center;border:1px solid #DCE8EE}}
.stage{{display:grid;grid-template-columns:auto minmax(0,1fr);gap:24px;align-items:center;background:#EFFBFE;border-radius:24px;padding:20px}}
.btns{{display:flex;flex-wrap:wrap;gap:8px}}
button{{font:inherit;font-size:15px;font-weight:700;min-height:44px;padding:0 16px;border-radius:14px;border:2px solid #DCE8EE;background:#fff;color:{INK};cursor:pointer}}
button[aria-pressed=true]{{background:{INK};color:#fff;border-color:{INK}}}
button:focus-visible{{outline:3px solid {BRIGHT};outline-offset:2px}}
.grid9{{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:12px}}
.ui{{display:flex;flex-wrap:wrap;gap:12px;align-items:center}}
.b1{{background:#047C9E;color:#fff;border:0;box-shadow:0 4px 0 #036C8C}}.b2{{background:{CORAL};color:{INK};border:0;box-shadow:0 4px 0 #C43E1C}}.b3{{background:{BRIGHT};color:{INK};border:0;box-shadow:0 4px 0 #047C9E}}
.b1,.b2,.b3{{display:inline-flex;gap:8px;align-items:center}}
.msg{{display:flex;gap:10px;align-items:center;background:#F4F8FA;border-radius:16px;padding:10px 14px;font-size:15px;margin-top:10px;max-width:520px}}
.bar{{height:12px;border-radius:99px;background:#D9F7FD;overflow:hidden;width:260px}}.bar i{{display:block;height:100%;width:68%;background:{CYAN};border-radius:99px}}
.fl{{animation:fl 2.4s ease-in-out infinite}}@keyframes fl{{50%{{transform:translateY(-2.2px)}}}}
.pop{{transform-box:fill-box;transform-origin:center;animation:pop .42s cubic-bezier(.3,1.6,.5,1)}}@keyframes pop{{0%{{transform:scale(.7,.5)}}}}
.blk{{transform-box:fill-box;transform-origin:center;animation:blk 4.6s infinite}}@keyframes blk{{0%,93%,100%{{transform:none}}95.5%{{transform:scaleY(.1)}}}}
code{{font-size:14px;background:#F4F8FA;padding:2px 6px;border-radius:6px;overflow-wrap:anywhere}}
@media(max-width:640px){{.hero,.stage{{grid-template-columns:1fr;justify-items:center;text-align:center}}.ramp{{grid-template-columns:56px repeat(8,minmax(0,1fr))}}}}
@media(prefers-reduced-motion:reduce){{.fl,.pop,.blk{{animation:none}}}}
</style></head><body><main>
<header class="hero"><div><div class="lock">{lock(52, CM.mark_site(uid()))}</div><h1>Caliber brand kit</h1><p>Palette locked around the tutor's cyan, with coral as the one warm accent. The mark is Cal: a bold C whose eyes glance up and out, toward where you're heading. The tutor is real site pieces: moods, a loader, avatars and icons.</p></div>{loader(200)}</header>
<section><h2>Palette</h2><p class="sub">Four core colours. Cyan is the brand, ink carries text, coral is saved for warm moments: the i-dot, upgrade buttons and wins.</p>
<div class="core">{core}</div>{ramps}
<ul class="pairs">{pairs}</ul></section>
<section><h2>Logo</h2><p class="sub">Cal is the mark: a bold C with a thick back and lighter arms, like a real letter, and two ink eyes that glance up and out of the opening, toward where you're heading. The wordmark is lowercase Outfit ExtraBold. Coral lives only on the dot of the i.</p>
<div class="anat"><figure>{mk(150, CM.mark_site(uid()))}<figcaption>On white: cyan C, ink eyes with a shine.</figcaption></figure><figure>{appicon(150)}<figcaption>App icon: one soft light from the top, so the C lifts off the tile.</figcaption></figure></div>
<div class="logos"><div class="tile">{lock(56, CM.mark_site(uid()))}</div><div class="tile" style="background:{INK}">{lock(56, CM.mark_flat(WHITE), WHITE, CORAL)}</div><div class="tile" style="background:{CYAN}">{lock(56, on_cyan(), WHITE, WHITE)}</div><div class="tile">{lock(56, CM.mark_flat(INK), INK, INK)}</div></div>
<p class="sub" style="margin-top:18px">In the site: <code>&lt;CaliberLogo /&gt;</code> and <code>&lt;CaliberMark /&gt;</code>, each with <code>tone="light" | "dark" | "mono"</code>.</p></section>
<section><h2>App icon, favicon and social card</h2><p class="sub">The app icon keeps its depth down to 48px. At 16 and 32px the favicon uses a bolder flat cut so the eyes stay readable.</p><div class="row">{icons}</div>
<div style="margin-top:22px">{og(560)}</div>
<p class="sub" style="margin-top:14px">Files in <code>public/brand/caliber/</code>: favicon.ico and favicon.svg, apple-touch-icon.png, icon-192 and icon-512 (plus maskable), og-image.png, app icons at 1024, and logo and mark SVGs in light, dark and one colour. iOS (light, dark, tinted) and Android (adaptive layers, monochrome, Play Store) sets are in the project files.</p></section>
<section><h2>Tutor moods</h2><p class="sub">Tap a mood. In the site this is <code>&lt;Tutor mood="happy" /&gt;</code>: it floats, blinks, and the eyes pop into each new mood.</p>
<div class="stage"><svg id="live" viewBox="0 0 160 160" width="180" height="180" style="overflow:visible;color:{INK}" aria-hidden="true"></svg><div><div class="btns" id="mb">{buttons}</div></div></div>
<div class="grid9" style="margin-top:16px">{moods}</div></section>
<section><h2>Loader</h2><p class="sub">Two pieces. <code>&lt;TutorLoader /&gt;</code> for page and answer loading (eyes melt into ink, bloom into the C, spin, come back). <code>&lt;InkSpinner /&gt;</code> is the C alone for buttons.</p>
<div class="row">{loader(120)}<figure>{loader(64)}<figcaption>64px</figcaption></figure><figure>{loader(40)}<figcaption>40px</figcaption></figure></div>
<div class="ui" style="margin-top:20px"><button type="button" class="b1">{spin(18,"#fff")}Checking</button><button type="button" class="b3">Start practice</button><button type="button" class="b2">Go Pro</button><div class="bar" role="img" aria-label="Progress 68%"><i></i></div></div></section>
<section><h2>Avatars</h2><p class="sub">Ball only, no floor shadow. PNGs at 512, 256, 128 and 64 are in the repo.</p><div class="row">{avs}</div>
<div class="msg">{tutor("happy",36,"24 24 112 112",False)}<span>Nice! You got the hard one.</span></div><div class="msg">{tutor("thinking",36,"24 24 112 112",False)}<span>Let me check that step…</span></div><div class="msg">{tutor("oops",36,"24 24 112 112",False)}<span>Close, but watch the sign on line 2.</span></div></section>
</main>
<script>{{
const GB={json.dumps(GB)},GF={json.dumps(GF)},EY={json.dumps(EYES)};
const BL=new Set(["calm","focused","up","down","wow"]);let k=0;
const svg=document.getElementById("live");
function show(m){{const id="v"+(k++);const f=s=>s.split("%ID%").join(id);
svg.innerHTML='<g class="fl">'+f(GB)+'<g class="pop"><g class="'+(BL.has(m)?"blk":"")+'">'+f(EY[m])+'</g></g>'+f(GF)+'</g>';}}
document.getElementById("mb").addEventListener("click",e=>{{const b=e.target.closest("button");if(!b)return;
for(const x of document.querySelectorAll("#mb button"))x.setAttribute("aria-pressed",x===b);show(b.dataset.m);}});
show("calm");
}}</script></body></html>'''
# each inline icon repeats the C; reference one shared copy instead (keeps the page light on phones)
for key, cut in (('calC', 'main'), ('calF', 'fav')):
    html = html.replace(f'<path d="{CM.C_D(cut)}" fill="', f'<use href="#{key}" fill="')
sprite = (f'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="calC" d="{CM.C_D()}" fill-rule="evenodd"/>'
          f'<path id="calF" d="{CM.C_D("fav")}" fill-rule="evenodd"/></defs></svg>')
html = html.replace('<body><main>', '<body>' + sprite + '<main>', 1)
open(sys.argv[1], 'w').write(html)
print(len(html))
