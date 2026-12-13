"""Native app icon sources for later iOS / Android apps (not served by the site).
   python3 scripts/caliber-brand/export_native.py OUTDIR
   node scripts/caliber-brand/render-png.mjs OUTDIR/png-jobs.json OUTDIR
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import cal_mark as CM
out = sys.argv[1]; os.makedirs(os.path.join(out, 'ios'), exist_ok=True); os.makedirs(os.path.join(out, 'android'), exist_ok=True)
def svgdoc(vb, inner): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{inner}</svg>\n'
# Android adaptive icon: 108dp canvas, the middle 72dp is what masks show. Our 120-unit tile = 72dp, so 108dp = 180 units.
AVB = '-30 -30 180 180'
g, _ = CM.tile_bg('b', CM.TILE_LIGHT)
FILES = {
    'ios/AppIcon-light.svg': svgdoc('0 0 120 120', CM.mark_lit('a')),
    'ios/AppIcon-dark.svg': svgdoc('0 0 120 120', CM.mark_lit('d', dark=True)),
    'ios/AppIcon-tinted.svg': svgdoc('0 0 120 120', '<rect width="120" height="120" fill="#000"/>' + CM.mark_flat(CM.WHITE)),
    'android/ic_launcher_foreground.svg': svgdoc(AVB, CM.no_tile(CM.mark_lit('f'), 'f')),
    'android/ic_launcher_background.svg': svgdoc(AVB, f'<defs>{g}</defs><rect x="-30" y="-30" width="180" height="180" fill="url(#bbg)"/>'),
    'android/ic_launcher_monochrome.svg': svgdoc(AVB, CM.mark_flat(CM.WHITE)),
}
for n, s in FILES.items(): open(os.path.join(out, n), 'w').write(s)
open(os.path.join(out, 'android', 'play-store.svg'), 'w').write(FILES['ios/AppIcon-light.svg'])
JOBS = [('ios/AppIcon-light.svg', 1024, 'ios/AppIcon-1024.png'), ('ios/AppIcon-dark.svg', 1024, 'ios/AppIcon-1024-dark.png'),
        ('ios/AppIcon-tinted.svg', 1024, 'ios/AppIcon-1024-tinted.png'), ('android/play-store.svg', 512, 'android/play-store-512.png')]
JOBS += [(f'android/ic_launcher_{k}.svg', 432, f'android/ic_launcher_{k}.png') for k in ('foreground', 'background', 'monochrome')]
json.dump(dict(jobs=JOBS), open(os.path.join(out, 'png-jobs.json'), 'w'))
print('ok', len(FILES) + 1, 'svgs,', len(JOBS), 'png jobs')
