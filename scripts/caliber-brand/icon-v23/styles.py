# v23 expression set: head-local coords on the R35/sw12 grid, before the -8deg head tilt.
# Eye width = ring stroke (12); the far eye is 10% narrower (the head is turned a little toward the C's opening).
B=dict(shape='pill',n=2,squint=0,curv=0,glow=0)
E1=(0.4,1.2,12.0,22.8); E2=(18.8,0.6,10.8,21.6)
SHINE=(-.16,-.26,.25,.8,-25)        # main oval shine, top-left (light comes from the top-left)
SPARK=(.20,.25,.09)                 # small sparkle, bottom-right
X={
 'bright': dict(B, e1=E1, e2=E2, cl=[SHINE,SPARK]),
 'glance': dict(B, e1=(2.8,-2.4,11.6,22.4), e2=(20.6,-3.2,10.4,21.0), cl=[(.12,-.28,.25,.8,25),(-.18,.22,.09)]),
 'cshine': dict(B, e1=E1, e2=E2, cl=[(.22,.26,.08)], carc=(-.02,-.14,.22,.22,95,250,.15)),
 'wink':   dict(B, e1=E1, e2=(19.2,1.6,10.8,0), cl=[SHINE,SPARK], wink=True),
}
# one-colour versions for the minimal logo (one shine cut-out, no sparkle)
XM={
 'bright': dict(X['bright'], cl=[SHINE]),
 'glance': dict(X['glance'], cl=[X['glance']['cl'][0]]),
 'cshine': dict(X['cshine'], cl=[]),
 'wink':   dict(X['wink'], cl=[SHINE]),
}
BLUSH={'bright':((-4.8,15.2),(23.2,14.4)),'glance':((-2.4,13.4),(24.6,12.4)),'cshine':((-4.8,15.2),(23.2,14.4)),'wink':((-4.8,15.2),(23.4,14.2))}
NAMES={'bright':'Bright','glance':'Glance','cshine':'C-shine','wink':'Wink'}
BLUSHC='#FF7D66'
