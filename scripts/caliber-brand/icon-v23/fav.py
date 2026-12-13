# small-size cuts: drawn for the pixel grid, not just scaled down
from c23 import *
from styles import *
def fav(fg=W,acc=COR,eye=None,size=16):
    """16-24px favicon: thicker ring, bigger plain eyes, no shine, no tilt (crisp vertical edges)"""
    if size<=16: R_,sw,tip,gap,e1,e2=33.5,17,32,5.0,(0.5,1.0,15.0,27),(21.5,0.0,13.5,26)
    else:        R_,sw,tip,gap,e1,e2=34.5,14.5,28,4.0,(0.6,1.0,13.2,24.5),(20.0,0.4,12.0,23.5)
    sp=dict(B,e1=e1,e2=e2,cl=[])
    return ring(fg,acc,R_=R_,sw=sw,tilt=-4,tip=tip,gapu=gap)+eyes_flat(sp,eye or fg,tilt=-4,shine=False)
