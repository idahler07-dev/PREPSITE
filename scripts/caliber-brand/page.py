# Preview page for the brand kit (published as a claude.ai artifact). Usage: python3 page.py OUT.html
import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
import logo as L, tart as T, palette as P, mark2 as M
INK, CYAN, CORAL, BRIGHT = L.INK, L.CYAN, L.CORAL, '#22B8DA'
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
_unused = lambda s: f'<svg width="{s}" height="{s}" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="28" fill="{CYAN}"/><g transform="translate({62-56.08*1.3:.2f} {56-81.2*1.3:.2f}) scale(1.3)"><path d="{L.C}" fill="#fff"/></g></svg>'
alts = ''.join(f'<figure>{M.lockup(40, body=CYAN, tip=c)}<figcaption>{n}</figcaption></figure>' for c, n in [(CORAL, 'Coral (locked)'), ('#FFB627', 'Marigold'), ('#FF8A2B', 'Tangerine')])
MOODS = [('calm','Calm'),('happy','Happy'),('thinking','Thinking'),('wow','Wow'),('focused','Focused'),('oops','Oops'),('love','Love it'),('up','Looks up'),('down','Looks down')]
EYES = {m: T.eyes(m) for m, _ in MOODS}
GB, GF = T.glass_back(), T.glass_front()
moods = ''.join(f'<figure>{tutor(m, 84, live=False)}<figcaption>{l}</figcaption></figure>' for m, l in MOODS)
buttons = ''.join(f'<button type="button" data-m="{m}"{" aria-pressed=true" if m=="calm" else ""}>{l}</button>' for m, l in MOODS[:7])
avs = ''.join(f'<figure>{tutor("calm", s, "24 24 112 112", live=False)}<figcaption>{s}px</figcaption></figure>' for s in (96, 64, 40, 28, 20))
def icon(size, bg, body, tip, pad=.16, r=.225):
    k = 120*(1-2*pad)/92
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="{120*r:.1f}" fill="{bg}"/>'
            f'<g transform="translate({60-60*k:.2f} {60-60*k:.2f}) scale({k:.4f})">{M.mark_inner(body, tip)}</g></svg>')
icons = ''.join(f'<figure>{x}<figcaption>{c}</figcaption></figure>' for x, c in [
    (icon(112, INK, BRIGHT, CORAL), 'App icon (main)'), (icon(112, CYAN, '#fff', INK), 'App icon, cyan'),
    (icon(112, '#fff', CYAN, CORAL), 'On white'), (icon(48, INK, BRIGHT, CORAL, .1, .26), '48px'),
    (icon(32, INK, BRIGHT, CORAL, .1, .26), '32px'), (icon(16, INK, BRIGHT, CORAL, .1, .26), '16px')])
capzoom = f'<svg viewBox="160 14 50 32" width="200" height="128" aria-hidden="true">{M.word_inner()}</svg>'
bigmark = M.mark(150)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Caliber brand kit</title>
<meta name="claude:search" content="A brand kit page for Caliber, a college admissions and SAT prep brand. It shows the locked cyan and coral palette, the recoloured graduation-cap logo, app icons and favicons, and the glass tutor mascot with moods, a loader and avatar sizes. Tap a mood to see the tutor change.">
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
<header class="hero"><div><div class="lock">{M.lockup(52)}</div><h1>Caliber brand kit</h1><p>Palette locked around the tutor's cyan, with coral as the one warm accent. The mark is now the tutor's C with a coral tip, and the graduation cap moved up to dot the i. The tutor is real site pieces: moods, a loader, avatars and icons.</p></div>{loader(200)}</header>
<section><h2>Palette</h2><p class="sub">Four core colours. Cyan is the brand, ink carries text, coral is saved for warm moments: the tassel, the i-dot, upgrade buttons and wins.</p>
<div class="core">{core}</div>{ramps}
<ul class="pairs">{pairs}</ul></section>
<section><h2>Logo</h2><p class="sub">One idea runs through everything: the tutor's eyes melt into a C. The mark is that C, with a coral tip for the next point you're about to earn. The graduation cap is the dot over the i, so the name itself says where you're headed.</p>
<div class="anat"><figure>{bigmark}<figcaption>The C. Same opening as the tutor's loader. Coral tip = progress.</figcaption></figure><figure>{capzoom}<figcaption>The cap dots the i, tassel in coral.</figcaption></figure></div>
<div class="logos"><div class="tile">{M.lockup(56)}</div><div class="tile" style="background:{INK}">{M.lockup(56, body=BRIGHT, tip=CORAL, ink='#fff')}</div><div class="tile" style="background:{CYAN}">{M.lockup(56, body='#fff', tip=INK, ink='#fff')}</div><div class="tile">{M.lockup(56, body=INK, tip=INK, ink=INK)}</div></div>
<p class="sub" style="margin-top:18px">Warm accent options if coral doesn't feel right. One word swaps it everywhere.</p><div class="row">{alts}</div></section>
<section><h2>App icon and favicon</h2><p class="sub">Ink tile, bright cyan C, coral tip. It stays clear down to 16px.</p><div class="row">{icons}</div></section>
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
open(sys.argv[1], 'w').write(html)
print(len(html))
