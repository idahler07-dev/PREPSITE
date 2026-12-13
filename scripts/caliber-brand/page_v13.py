import sys; sys.path.insert(0, '.')
import mark13 as m
from logo import WORD, IDOT
def lock(fn, h, bg='#fff', ink=m.INK, serif=False, **k):
    g = f'<g transform="translate(0 2) scale(.6)">{fn(**k)}</g>'
    if serif:
        w = f'<text x="80" y="54" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="46" fill="{ink}" style="font-variation-settings:\'SOFT\' 50,\'WONK\' 1">Caliber</text>'
        return f'<svg height="{h}" viewBox="0 0 270 76" style="display:block;overflow:visible"><rect x="4" y="4" width="64" height="64" rx="15" fill="{m.INK}"/><g transform="translate(4 4) scale(.5333)">{fn(**k)}</g>{w}</svg>'
    w = f'<g transform="translate(-20 -5.5)"><path d="{WORD}" fill="{ink}"/><path d="{IDOT}" fill="{m.CORAL}"/></g>'
    return f'<svg height="{h}" viewBox="0 0 262 76" style="display:block;overflow:visible">{g}{w}</svg>'
def fig(c, cap, bg='#F4F6F8', fg='#667085'): return f'<figure style="background:{bg};color:{fg}">{c}<figcaption>{cap}</figcaption></figure>'
D = [
 ('check', 'Tick C', m.check_c, '#fff', 'Nike and Airbnb: one simple gesture that carries a meaning.', 'A cyan C with a coral tick in its opening, whose long stroke breaks out of the C. It means "correct" and "you\'re in". It\'s the most direct and friendly of the five, and it works as an app icon and on a button.',
  dict(c=m.BRIGHT), m.INK, ['Round 1: the tick was drawn as the end of the C, and it read as a slash.', 'Round 2: the tick became its own coral stroke sitting in the opening, and now it reads instantly.']),
 ('serif', 'Ivy monogram', m.serif_c, m.INK, 'Ivy League seals, The New York Times, Notion: a heritage letterform.', 'A soft serif C in white on deep ink, with a small coral spark in the opening. It feels premium and collegiate, the "serious admissions" look.',
  dict(c=m.INK), '#F4F6F8', ['Round 1: the spark touched the C\'s top end.', 'Round 2: I moved the spark into the opening on the centre line, so it reads as a guiding star.']),
 ('pennant', 'College pennant', m.pennant, '#fff', 'College sports pennants: an object that instantly says "college".', 'A cyan pennant with a white C, an ink pole and a coral tip. No other SAT or admissions brand owns this, and it\'s playful but clear.',
  dict(c=m.BRIGHT, pole=m.WHITE), m.INK, ['Round 1: the C was too small.', 'Round 2: I tried a white band by the pole, but it crowded the C, so it\'s gone.', 'Round 3: a bigger C, sitting centred in the cloth.']),
 ('crest', 'Modern crest', m.crest, '#fff', 'Harvard and Yale crests, made modern the way Duolingo simplifies badges.', 'An ink shield with a bright cyan C and a coral star on top. It\'s prestige without fuss, and works as an achievement badge in the app too.',
  dict(c=m.BRIGHT, ring=m.INK), '#F4F6F8', ['Round 1: the shield was narrow and the star tiny at small sizes.', 'Round 2: a wider shield, thicker C, bigger star.']),
 ('star', 'North-star C', m.star_c, '#fff', 'Airbnb and Starbucks-style aspiration marks: a symbol of a goal.', 'A bold cyan C holding a coral star in its opening, meaning "aim high". It\'s the simplest of the five, and the strongest at 16px.',
  dict(c=m.BRIGHT), m.INK, ['Round 1: the star floated outside the C.', 'Round 2: the star moved into the opening and touches both ends, so C and star read as one shape.']),
]
def sec(i, key, title, fn, tbg, ref, idea, alt, altbg, rounds):
    sizes = ''.join(f'<div class="sz">{m.tile(fn(), s, tbg)}<span>{s}</span></div>' for s in (64, 48, 32, 24, 16))
    rnd = ''.join(f'<li>{r}</li>' for r in rounds)
    serif = key == 'serif'
    return f'''<section><h2>{i}. {title}</h2><p class="ref">Learned from: {ref}</p><p>{idea}</p>
<div class="hero">{m.tile(fn(), 180, tbg)}{m.tile(fn(**alt), 180, altbg)}</div>
<div class="sizes">{sizes}</div>
<div class="word">{lock(fn, 54, serif=serif)}</div>
<details><summary>Polish rounds</summary><ul>{rnd}</ul></details></section>'''
body = ''.join(sec(i+1, *d) for i, d in enumerate(D))
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Caliber logo v13</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&family=Fraunces:opsz,wght,SOFT,WONK@9..144,700,50,1&display=swap');
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#0B1B2B;font:15px/1.5 "Plus Jakarta Sans",system-ui,sans-serif}}
main{{max-width:760px;margin:0 auto;padding:24px 16px 60px}}h1{{font-size:32px;letter-spacing:-.03em;margin:0 0 8px;line-height:1.1}}h2{{font-size:22px;margin:40px 0 2px}}
p{{color:#667085;margin:0 0 10px}}.ref{{font-size:12px;font-weight:700;color:#0596BC;margin:0 0 4px}}.hero{{background:#E9EDF1;border-radius:24px;display:flex;justify-content:center;gap:14px;padding:22px 10px;flex-wrap:wrap}}
.sizes{{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;background:#F4F6F8;border-radius:18px;padding:14px;margin-top:10px}}.sz{{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;color:#667085}}
.word{{border:1px solid #E6E9ED;border-radius:18px;padding:18px;margin-top:10px}}details{{margin-top:8px;color:#667085;font-size:13px}}summary{{cursor:pointer;font-weight:700;color:#0B1B2B}}</style></head><body><main>
<h1>Caliber logo v13: five directions</h1><p>Five completely different logos. Each one is built the way a top brand builds its mark, then polished over 2 to 3 rounds. All are flat and use the Caliber palette, with no faces.</p>
{body}</main></body></html>'''
open(sys.argv[1], 'w').write(html)
