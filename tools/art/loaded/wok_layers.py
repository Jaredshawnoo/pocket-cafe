import sys, numpy as np, cv2
from PIL import Image
import sys; D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')+'/'

def cut_bg(rgb, tol=14):
  # flood fill the flat grey background from the borders
  h,w=rgb.shape[:2]; m=np.zeros((h+2,w+2),np.uint8)
  img=rgb.copy()
  for (x,y) in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
    cv2.floodFill(img,m,(x,y),(0,0,0),(tol,)*3,(tol,)*3,cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|4|(255<<8))
  bg=m[1:-1,1:-1]>0
  a=np.where(bg,0,255).astype(np.uint8)
  a=cv2.GaussianBlur(a,(3,3),0)  # soften the cut edge a touch
  return a

L=np.array(Image.open(D+'wok.png').convert('RGB'))
aL=cut_bg(L)
H,W=L.shape[:2]
# opening ellipses: centre x,y, rx, ry (inner edge of the rim)
EL=(520,412,465,288)
SRC={'noodles':(512,362,437,212),'rice':(506,350,400,195)}

def ell_mask(shape,e,grow=0):
  m=np.zeros(shape[:2],np.uint8); cv2.ellipse(m,(e[0],e[1]),(e[2]+grow,e[3]+grow),0,0,360,255,-1); return m>0

def base_from(name):
  S=np.array(Image.open(D+name+'.png').convert('RGB')); aS=cut_bg(S); es=SRC[name]
  # source food: inside the opening, plus anything food coloured rising above the back rim
  hsv=cv2.cvtColor(S,cv2.COLOR_RGB2HSV)
  if name=='rice': food=(hsv[...,1]<40)&(hsv[...,2]>200)
  else: food=(hsv[...,0]>=15)&(hsv[...,0]<=30)&(hsv[...,1]>90)&(hsv[...,2]>150)
  food=cv2.dilate(food.astype(np.uint8)*255,np.ones((13,13),np.uint8))>0
  above=np.zeros_like(food); above[:es[1]]=True
  fm=ell_mask(S.shape,es,4)|(food&above&(aS>0))
  sx,sy=EL[2]/es[2],EL[3]/es[3]
  M=np.float32([[sx,0,EL[0]-es[0]*sx],[0,sy,EL[1]-es[1]*sy]])
  wS=cv2.warpAffine(S,M,(W,H),flags=cv2.INTER_AREA if sx<1 else cv2.INTER_CUBIC)
  wm=cv2.warpAffine(fm.astype(np.uint8)*255,M,(W,H))
  # keep the front rim of the loaded bowl in front: only replace above the lower half of the opening edge
  keep_front=~ell_mask(L.shape,EL,0); keep_front[:EL[1]]=False
  wm[keep_front]=0
  wm=cv2.GaussianBlur(wm,(5,5),0).astype(float)/255
  out=L.astype(float)*(1-wm[...,None])+wS.astype(float)*wm[...,None]
  a=np.maximum(aL,(wm*255).astype(np.uint8))
  out=out.astype(np.uint8)
  # bits of the loaded bowl's piles left at the rim (green broccoli, purple onion): paint them out
  ho=cv2.cvtColor(out,cv2.COLOR_RGB2HSV)
  bad=(((ho[...,0]>=35)&(ho[...,0]<=90))|((ho[...,0]>=120)&(ho[...,0]<=170)))&(ho[...,1]>50)&(a>0)
  bad=cv2.dilate(bad.astype(np.uint8),np.ones((9,9),np.uint8))
  # the bowl is symmetric: take the rim from the mirror side, then soften the seam
  ys,xs=np.where(bad>0); mx=np.clip(2*EL[0]-xs,0,W-1)
  out[ys,xs]=out[ys,mx]; a=a.copy(); a[ys,xs]=a[ys,mx]
  seam=cv2.dilate(bad,np.ones((5,5),np.uint8))&~cv2.erode(bad,np.ones((5,5),np.uint8))
  out=np.where(seam[...,None]>0,cv2.GaussianBlur(out,(5,5),0),out)
  if name=='noodles': out,a=rim_strands(out,a)
  return np.dstack([out,a])

def rim_strands(out,a):
  # Two noodle strands from the plain bowl cross the back rim on the left, one poking out above it,
  # and the broccoli clean-up dented the edge. Redraw that stretch of edge along a smooth curve fitted
  # to the loaded bowl's own clean edge, with its outline colours, then paint the strands out of the pink.
  a=a.copy(); out=out.copy(); X0,X1=96,340
  hl=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
  green=cv2.dilate(((hl[...,0]>=35)&(hl[...,0]<=90)&(hl[...,1]>50)).astype(np.uint8),np.ones((9,9),np.uint8))>0
  topL=np.array([float(np.argmax(aL[:,x]>128)) for x in range(W)])
  xs=np.array([x for x in range(X0,X1) if not green[int(topL[x])+3,x]])
  for _ in range(3):  # fit, drop the bumps, fit again
    c=np.polyfit(xs,topL[xs],2); xs=xs[np.abs(np.polyval(c,xs)-topL[xs])<1.5]
  t=np.polyval(c,np.arange(W))
  # the outline's colour across its width, measured at each end so both seams match
  prof=lambda cols:np.array([np.median([L[int(round(t[x]))+d,x] for x in cols],axis=0) for d in range(-2,16)])
  pL=prof([x for x in xs if x<X0+30]); pR=prof([x for x in xs if x>X1-40])
  o0,a0=out.copy(),a.copy()
  yy=np.arange(H,dtype=float)
  for x in range(X0,X1):
    f=(x-X0)/(X1-X0); pr=pL*(1-f)+pR*f
    d=yy-t[x]; inn=(d>-2)&(d<15)
    out[inn,x]=np.array([np.interp(d[inn],np.arange(-2,16),pr[:,k]) for k in range(3)]).T.astype(np.uint8)
    col=np.clip(d+0.5,0,1)*255; band=d<15
    a[band,x]=col[band].astype(np.uint8)
    w=min(1,(x-X0)/10,(X1-1-x)/10)  # feather into the untouched rim at both ends
    out[:,x]=(out[:,x]*w+o0[:,x]*(1-w)).astype(np.uint8); a[:,x]=(a[:,x]*w+a0[:,x]*(1-w)).astype(np.uint8)
  reg=np.zeros((H,W),bool); reg[:EL[1],X0:X1]=True; reg&=~ell_mask(out.shape,EL,6)
  hv=cv2.cvtColor(out,cv2.COLOR_RGB2HSV)
  below=(yy[:,None]>t[None,:]+16)
  strand=reg&below&(hv[...,2]<165)
  strand=cv2.dilate(strand.astype(np.uint8),np.ones((9,9),np.uint8))
  out=cv2.inpaint(out,strand,6,cv2.INPAINT_TELEA)
  return out,a

for n in ('noodles','rice'):
  Image.fromarray(base_from(n)).save(O+'wok_base_'+n+'.png')

# topping zones (generous polygons around each pile), back to front
ZONES={
 'broccoli':[(115,200),(200,135),(300,130),(390,150),(425,250),(405,335),(320,365),(250,345),(140,325),(112,260)],
 'pepper':[(395,150),(450,112),(560,108),(650,138),(672,200),(662,262),(560,322),(500,332),(418,300)],
 'mushroom':[(608,235),(690,158),(790,148),(892,220),(935,330),(905,372),(800,348),(640,335)],
 'carrot':[(52,372),(130,330),(280,326),(402,358),(402,445),(300,462),(200,522),(66,505)],
 'chives':[(395,338),(470,318),(602,330),(612,432),(560,486),(470,472),(398,424)],
 'tofu':[(608,368),(700,332),(860,338),(965,378),(965,548),(870,562),(760,502),(618,442)],
 'onion':[(122,562),(230,478),(400,432),(482,468),(502,622),(472,668),(350,694),(200,652),(138,612)],
 'chicken':[(468,520),(560,458),(700,466),(832,498),(874,560),(862,632),(720,694),(560,694),(478,642)],
}
OPEN=(520,412,465,288)
def poly_mask(poly,grow=0):
  z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(poly)],255)
  if grow>0: z=cv2.dilate(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*grow+1,2*grow+1)))
  if grow<0: z=cv2.erode(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(-2*grow+1,-2*grow+1)))
  return z>0
inside=ell_mask(L.shape,OPEN,25)
for n,poly in ZONES.items():
  pm=poly_mask(poly); ring=poly_mask(poly,40)&~pm
  gm=np.full((H,W),cv2.GC_BGD,np.uint8)
  gm[ring]=cv2.GC_PR_BGD; gm[pm]=cv2.GC_PR_FGD
  gm[poly_mask(poly,-38)]=cv2.GC_FGD
  gm[~inside]=cv2.GC_BGD
  bgd=np.zeros((1,65),np.float64); fgd=np.zeros((1,65),np.float64)
  cv2.grabCut(L,gm,None,bgd,fgd,6,cv2.GC_INIT_WITH_MASK)
  f=((gm==cv2.GC_FGD)|(gm==cv2.GC_PR_FGD)).astype(np.uint8)*255
  f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
  # keep the pile as one piece: fill the holes and drop crumbs
  cnts,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  big=[c for c in cnts if cv2.contourArea(c)>2500]
  f=np.zeros((H,W),np.uint8); cv2.drawContours(f,big,-1,255,-1)
  if n!='onion':
    # a stray onion strand under the carrots: no purple in any other pile
    hp=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
    purple=(hp[...,0]>=120)&(hp[...,0]<=170)&(hp[...,1]>50)
    f[cv2.dilate(purple.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
  hp=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
  if n in ('mushroom','chicken','tofu','broccoli','chives'):  # pepper slivers caught at the edge of other piles
    red=((hp[...,0]<=6)|(hp[...,0]>=172))&(hp[...,1]>150)&(hp[...,2]>120)
    f[cv2.dilate(red.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
  if n not in ('broccoli','chives'):  # green flecks
    grn=(hp[...,0]>=35)&(hp[...,0]<=90)&(hp[...,1]>80)
    f[cv2.dilate(grn.astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
  f=cv2.GaussianBlur(f,(3,3),0)
  Image.fromarray(np.dstack([L,f])).save(O+'wok_'+n+'.png')
  # rice version: peel the noodle fringe off the pile's edge
  hsv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
  nood=(hsv[...,0]>=17)&(hsv[...,0]<=30)&(hsv[...,1]>80)&(hsv[...,2]>170)
  fb=f>127
  core=cv2.erode(fb.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))>0
  r=(fb&~(nood&~core)).astype(np.uint8)*255
  # noodle outlines left behind: open, then keep big parts and fill
  r=cv2.morphologyEx(r,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
  cnts,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  r=np.zeros((H,W),np.uint8); cv2.drawContours(r,[c for c in cnts if cv2.contourArea(c)>1500],-1,255,-1)
  r=cv2.GaussianBlur(r,(3,3),0)
  Image.fromarray(np.dstack([L,r])).save(O+'wok_'+n+'_rice.png')
