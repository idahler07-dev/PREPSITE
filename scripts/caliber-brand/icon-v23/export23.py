from page23 import *
def svgdoc(inner,bg=None,vb='0 0 120 120',size=1024):
    b=f'<rect width="120" height="120" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="{vb}">{b}{inner}</svg>'
out={
 'caliber-icon-character': svgdoc(cal('bright'),None),         # character draws its own gradient tile
 'caliber-icon-character-glance': svgdoc(cal('glance'),None),
 'caliber-icon-character-cshine': svgdoc(cal('cshine'),None),
 'caliber-icon-character-wink': svgdoc(cal('wink'),None),
 'caliber-icon-minimal': svgdoc(mini('bright'),CY),
 'caliber-mark-site': svgdoc(mark_site,None),
 'caliber-favicon-16': svgdoc(fav(size=16),CY,size=16),
 'caliber-favicon-24': svgdoc(fav(size=24),CY,size=24),
}
for n,s in out.items():
    open(f'export/{n}.svg','w').write(s)
    open(f'export/{n}.html','w').write(f'<html><body style="margin:0;background:#fff">{s}</body></html>')
print('\n'.join(out))
