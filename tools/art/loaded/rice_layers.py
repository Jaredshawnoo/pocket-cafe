import numpy as np, cv2
from PIL import Image
import sys; D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')+'/'
def cut_bg(rgb,tol=14):
  h,w=rgb.shape[:2]; m=np.zeros((h+2,w+2),np.uint8)
  for (x,y) in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
    cv2.floodFill(rgb.copy(),m,(x,y),0,(tol,)*3,(tol,)*3,cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|4|(255<<8))
  return np.where(m[1:-1,1:-1]>0,0,255).astype(np.uint8)
L=np.array(Image.open(D+'ricebowl.png').convert('RGB')); H,W=L.shape[:2]; aL=cut_bg(L)
hsv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
EL=(512,392,445,270)
def ell(e,grow=0):
  m=np.zeros((H,W),np.uint8); cv2.ellipse(m,(e[0],e[1]),(e[2]+grow,e[3]+grow),0,0,360,255,-1); return m>0
def poly(p,grow=0):
  z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(p)],255)
  if grow: z=(cv2.dilate if grow>0 else cv2.erode)(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*abs(grow)+1,)*2))
  return z>0
ZONES={
 'broccoli':[(140,200),(220,150),(300,80),(420,70),(500,150),(525,260),(500,335),(420,350),(300,355),(180,345),(135,290)],
 'pepper':[(528,180),(580,120),(670,112),(760,140),(868,235),(878,335),(800,350),(700,335),(580,360),(528,280)],
 'carrot':[(112,410),(200,350),(300,335),(475,365),(505,420),(500,555),(420,618),(300,618),(180,565),(112,470)],
 'tofu':[(512,450),(590,335),(700,325),(820,365),(900,415),(895,545),(800,590),(700,628),(565,632),(512,525)],
}
white=(hsv[...,1]<45)&(hsv[...,2]>195)
layers={}
for n,p in ZONES.items():
  pm=poly(p); gm=np.full((H,W),cv2.GC_BGD,np.uint8)
  gm[poly(p,35)&~pm]=cv2.GC_PR_BGD; gm[pm]=cv2.GC_PR_FGD; gm[pm&white]=cv2.GC_PR_BGD; gm[poly(p,-45)&~white]=cv2.GC_FGD; gm[aL==0]=cv2.GC_BGD
  b=np.zeros((1,65)); f=np.zeros((1,65)); cv2.grabCut(L,gm,None,b,f,6,cv2.GC_INIT_WITH_MASK)
  m=((gm==1)|(gm==3)).astype(np.uint8)*255
  m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))
  c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  m=np.zeros((H,W),np.uint8); cv2.drawContours(m,[x for x in c if cv2.contourArea(x)>3000],-1,255,-1)
  layers[n]=m
  Image.fromarray(np.dstack([L,cv2.GaussianBlur(m,(3,3),0)])).save(O+'rb_'+n+'.png')
U=np.zeros((H,W),np.uint8)
for m in layers.values(): U|=m
# base: the bowl's own rice, with every pile spot refilled by the same fluffy bumps
Ud=cv2.dilate(U,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))>0
dark=L.astype(int).sum(2)<250
white=(hsv[...,1]<45)&(hsv[...,2]>195)
xs=np.arange(W); yo=np.full(W,-1); yi=np.full(W,-1)
for x in range(60,965):
  d=np.where(dark[:,x])[0]
  if len(d)==0: continue
  y0=d[0]; w_=np.where(white[y0:,x])[0]
  if len(w_): yo[x]=y0; yi[x]=y0+w_[0]
clean=(yo>0)&np.array([not Ud[:max(yi[x],0)+25,x].any() if yo[x]>0 else False for x in range(W)])
cx=np.where(clean)[0]
from scipy.optimize import least_squares
def efit(ys,g=(420,320,490,510)):
  f=lambda p: p[0]-p[1]*np.sqrt(np.clip(1-((cx-p[3])/p[2])**2,0,1))-ys[cx]
  r=least_squares(f,g,loss='soft_l1',f_scale=4).x; print('rim fit',r.round(1),'rms',np.sqrt((f(r)**2).mean()).round(1))
  return r[0]-r[1]*np.sqrt(np.clip(1-((xs-r[3])/r[2])**2,0,1))
print('clean cols',len(cx),cx.min(),cx.max())
YO=efit(yo); print('thick',np.percentile((yi-yo)[cx],[10,50,90])); YI=efit(yi,(370,245,440,508))
gap=np.where(~clean&(xs>=cx.min())&(xs<=cx.max()))[0]
B=L.copy()
# the back rim behind tall piles: blend the nearest clean columns, lined up on the rim's outer edge
for x in gap:
  xl=cx[cx<x].max(); xr=cx[cx>x].min(); t=(x-xl)/(xr-xl)
  top=int(YO[x])-12; bot=int(YI[x])+8
  for y in range(top,bot):
    yl=int(round(y-YO[x]+YO[xl])); yr=int(round(y-YO[x]+YO[xr]))
    B[y,x]=(L[yl,xl]*(1-t)+L[yr,xr]*t).astype(np.uint8)
rimgap=np.zeros((H,W),bool)
for x in gap: rimgap[int(YO[x])-12:int(YI[x])+8,x]=True
# rice bumps over the pile spots below the rim's inner edge
R=(Ud|(cv2.dilate(dark.astype(np.uint8),np.ones((9,9),np.uint8))>0)&ell(EL,-12))&(np.arange(H)[:,None]>YI[None,:]+6)
rng=np.random.default_rng(3); tex=np.zeros((H,W,3),np.uint8); tex[:]=(234,224,212)
pts=[(x+rng.uniform(-8,8),y+rng.uniform(-6,6),rng.uniform(19,25)) for y in range(60,700,27) for x in range(40,1000,33)]
for (x,y,r) in sorted(pts,key=lambda p:p[1]):
  cv2.circle(tex,(int(x+3),int(y+5)),int(r),(226,214,200),-1,cv2.LINE_AA)
  cv2.circle(tex,(int(x),int(y)),int(r),(251,246,240),-1,cv2.LINE_AA)
soft=cv2.GaussianBlur(R.astype(np.float32),(9,9),0)[...,None]
B=(B*(1-soft)+tex*soft).astype(np.uint8)
# piles rising above the rim are gone; the rim repair fills what was behind them
a=aL.copy(); a[(np.arange(H)[:,None]<YO[None,:]-6)]=0
Image.fromarray(np.dstack([B,a])).save(O+'rb_base.png')
dbg=L.copy(); cv2.ellipse(dbg,(EL[0],EL[1]),(EL[2],EL[3]),0,0,360,(0,0,255),3)
for n,m in layers.items(): dbg[m>0]=(dbg[m>0]*.6+np.array({'broccoli':(0,255,0),'pepper':(255,0,255),'carrot':(255,255,0),'tofu':(0,255,255)}[n])*.4).astype(np.uint8)
Image.fromarray(dbg).save(O+'rb_dbg.png')
