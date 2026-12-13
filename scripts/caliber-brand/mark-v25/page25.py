import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mark-v24'))
from final25 import *
from page24 import PH, ph, phone, css as css24
def T(inner,size,bg,**k): return tile(inner,size,bg,**k)
def tsvg(inner,bg): return T(inner,120,bg).replace('width="120" height="120"','class="t"',1)
icon=app_icon(); icon_dark=dark_icon(); site=site_mark()
fav16=T(fav_mark(),16,CY,radius=22)
css=css24+'.hero2{display:grid;grid-template-columns:1fr;gap:14px;justify-items:center;padding:6px 0}@media(min-width:640px){.hero2{grid-template-columns:1fr 1fr}}.hero2 svg{width:min(76vw,300px);height:auto}'
h=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber mark v25: Cal with soul</title><style>{css}</style></head><body><div class="w">
<h1>Cal, with soul</h1>
<p>Same shape as v24. Nothing moved. I added a little depth, life in the eyes, and a direction to look in.</p>
<div class="sec"><div class="hero2"><div>{T(icon,300,CY)}</div><div>{T(site,300,W,border="#E4E7EC")}</div></div>
<div style="display:flex;justify-content:center;padding:14px 0 4px">{lockup25(site,h=64)}</div></div>
<div class="sec"><h2>What changed from v24</h2><ol>
<li><b>Kept.</b> The exact C, eye sizes and centring. Every shape sits where it did.</li>
<li><b>Depth.</b> One soft light from the top: the C is lit at the top-left and shaded at the bottom-right, it lifts off the tile with a soft shadow, and it shades its own inside, so the face sits <i>inside</i> the C.</li>
<li><b>Life.</b> Ink eyes like the tutor’s, each with a small shine. That one dot is what makes a face look alive.</li>
<li><b>Direction.</b> Cal glances up and out through the opening, toward where you’re heading. The far eye is slightly smaller, as if the head is turning.</li>
<li><b>Coral</b> stays on the dot of the i, so the symbol stays clean.</li></ol></div>
<div class="sec"><h2>Everywhere it’s used</h2>
<div class="lbl">Phone</div><div class="phones">{phone(T(icon,52,CY),"Light")}{phone(T(icon_dark,52,INK),"Dark",dark=True)}</div>
<div class="lbl">Browser tab</div><div class="tabbar"><div class="tab">{fav16}<span>Caliber · SAT prep and admissions</span><i>×</i></div></div><div class="url">caliberadmissions.com</div>
<div class="lbl">Site header</div><div class="site"><div class="nav">{lockup25(site,h=30)}<div class="sp"></div><div class="navlinks"><a>Practice</a><a>Colleges</a><a>Pricing</a></div><a class="btn">Start free</a></div><div style="padding:22px 16px;background:#F8FBFD"><div style="font:800 22px Inter;max-width:420px">Raise your score. Get into the right college.</div></div></div>
<div class="site" style="margin-top:10px;background:{INK};border-color:{INK}"><div class="nav" style="border-color:#ffffff1a">{lockup25(white_mark(),word=W,h=30)}<div class="sp"></div><div class="navlinks"><a style="color:#C9D3E0">Practice</a><a style="color:#C9D3E0">Colleges</a><a style="color:#C9D3E0">Pricing</a></div><a class="btn">Start free</a></div></div>
<div class="lbl">Splash screen and profile picture</div><div class="row" style="align-items:center;gap:16px"><div class="splashes"><div class="splash" style="background:{CY}">{T(icon,110,CY,radius=26)}</div><div class="splash" style="background:{INK}">{T(icon_dark,110,INK,radius=26)}</div></div>
<div style="display:flex;flex-direction:column;gap:10px"><div class="avatar">{T(icon,84,CY,radius=0)}</div><div class="avatar">{T(icon_dark,84,INK,radius=0)}</div></div></div></div>
<div class="sec"><h2>Sizes</h2><p>The depth fades out by itself at small sizes. 16 and 32 px use the bold flat cut.</p>
<div class="row">{T(icon,96,CY)}{T(icon,64,CY)}{T(icon,48,CY)}{T(fav_mark(),32,CY,radius=22)}{T(fav_mark(),24,CY,radius=22)}{fav16}</div></div>
<div class="sec"><h2>Other takes</h2><p>Each adds one more touch on top of this. Say if one feels right.</p><div class="alts">
<div>{tsvg(app_icon(warm=True),CY)}<b>Warm light</b>A soft coral glow on the bottom edge, like evening sun.</div>
<div>{tsvg(app_icon(blush=[(65+5.5+2.2-10.0,60+11.4),(65+5.5+2.2+9.6,60+11.0)]),CY)}<b>Coral cheeks</b>Warmer and cuter, a bit younger.</div>
<div>{tsvg(app_icon(catch=2),CY)}<b>Sparkle eyes</b>A second, tiny shine in each eye.</div>
<div>{tsvg(app_icon(ticks=True),CY)}<b>Measuring scale</b>A short scale on the back of the C. Caliber means measure.</div></div></div>
<p>Tell me which way to go, or what still feels off.</p></div></body></html>'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'index.html'),'w').write(h); print(len(h))
