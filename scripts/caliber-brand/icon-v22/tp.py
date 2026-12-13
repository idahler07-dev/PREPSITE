import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import functools
@functools.lru_cache(None)
def font(name): return TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts',f'{name}.ttf'))
def text_path(txt,name,size=100,x=0,y=0,track=0):
    f=font(name); gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f['head'].unitsPerEm
    s=size/upm; out=[]; cx=x; adv={}
    for ch in txt:
        g=cmap[ord(ch)]; pen=SVGPathPen(gs)
        tp=TransformPen(pen,(s,0,0,-s,cx,y)); gs[g].draw(tp)
        out.append((ch,pen.getCommands(),cx,gs[g].width*s))
        cx+=gs[g].width*s+track*size
    return out,cx-x-track*size
