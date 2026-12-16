import numpy as np, cv2
from PIL import Image
import sys; D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')+'/'
L=np.array(Image.open(D+'diner2.png').convert('RGB')); H,W=L.shape[:2]
def cut_bg(rgb,tol=12):
  m=np.zeros((H+2,W+2),np.uint8)
  for p in [(0,0),(W-1,0),(0,H-1),(W-1,H-1),(W//2,0),(W//2,H-1),(0,H//2),(W-1,H//2),(925,10),(925,H-1)]:
    cv2.floodFill(rgb.copy(),m,p,0,(tol,)*3,(tol,)*3,cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|4|(255<<8))
  return np.where(m[1:-1,1:-1]>0,0,255).astype(np.uint8)
A=cut_bg(L)
n,lab,stats,cent=cv2.connectedComponentsWithStats((A>0).astype(np.uint8))
stack=np.zeros((H,W),bool); sides={}
for i in range(1,n):
  if stats[i,4]<3000: continue
  if cent[i][0]<920: stack|=lab==i
  else: sides['bacon' if cent[i][1]<450 else 'egg']=lab==i
hsv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
SY=(hsv[...,0]>=8)&(hsv[...,0]<=16)&(hsv[...,1]>185)&(hsv[...,2]>110)
def poly(p,grow=0):
  z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(p)],255)
  if grow: z=(cv2.dilate if grow>0 else cv2.erode)(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*abs(grow)+1,)*2))
  return z>0
def keep(m,area):
  c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  o=np.zeros((H,W),np.uint8); cv2.drawContours(o,[x for x in c if cv2.contourArea(x)>area],-1,255,-1); return o
ZONES={
 'strawberry':[(290,180),(330,120),(450,110),(560,110),(700,130),(740,200),(730,285),(600,290),(460,260),(310,280)],
 'blueberry':[(115,340),(180,260),(300,262),(375,320),(380,420),(330,470),(240,500),(170,470),(115,410)],
 'butter':[(390,300),(470,250),(620,260),(635,370),(560,440),(400,410)],
 'banana':[(660,440),(690,300),(700,250),(780,230),(860,270),(890,360),(840,450),(760,530),(670,520)],
 'chips':[(310,500),(390,450),(520,440),(660,480),(670,540),(570,590),(430,595),(315,560)],
}
layers={}
for k,pl in ZONES.items():
  pm=poly(pl); gm=np.full((H,W),cv2.GC_BGD,np.uint8)
  gm[poly(pl,40)&~pm]=cv2.GC_PR_BGD; gm[pm]=cv2.GC_PR_FGD; gm[poly(pl,-28)]=cv2.GC_FGD; gm[A==0]=cv2.GC_BGD
  b=np.zeros((1,65)); f=np.zeros((1,65)); cv2.grabCut(L,gm,None,b,f,6,cv2.GC_INIT_WITH_MASK)
  m=((gm==1)|(gm==3)).astype(np.uint8)*255
  # drop the darker syrup shadow around each topping; keep anything it encloses
  m[SY]=0
  m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
  if k=='butter': m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(21,21)))
  layers[k]=keep(m,300)
U=np.zeros((H,W),np.uint8)
for m in layers.values(): U|=m
U=cv2.dilate(U,np.ones((13,13),np.uint8))
# the top: flood fill from its middle inside the thick dark outline; toppings' own outlines become holes, then filled
dark=(hsv[...,2]<120).astype(np.uint8)
ring=dark.copy(); ring[632:]=1         # a wall above the drip keeps the fill on the top
ffm=np.zeros((H+2,W+2),np.uint8); ffm[1:-1,1:-1]=ring
cv2.floodFill(np.zeros((H,W),np.uint8),ffm,(480,380),255,0,0,4|(2<<8)|cv2.FLOODFILL_MASK_ONLY)
reg=(ffm[1:-1,1:-1]==2).astype(np.uint8)
hull=cv2.convexHull(cv2.findNonZero(reg))
face=np.zeros((H,W),np.uint8); cv2.fillPoly(face,[hull],1); face=(face>0)&stack
yy=np.arange(H)[:,None]; xx=np.arange(W)[None,:]
print('face rows',np.where(face.any(1))[0][[0,-1]],'cols',np.where(face.any(0))[0][[0,-1]])
# every dark mark inside the top (away from its outline) belongs to a topping
inner_face=cv2.erode(face.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))>0
marks=cv2.dilate(((hsv[...,2]<130)&inner_face).astype(np.uint8),np.ones((7,7),np.uint8))>0
hole=((U>0)|marks)&face
# fill holes smoothly from the syrup and rim around them (normalised blur), never from outside the top
ok=(face&~hole).astype(np.float32)
def pullpush(img,w):
  num=[img*w[...,None]]; den=[w]
  while min(den[-1].shape)>4:
    num.append(cv2.resize(num[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); den.append(cv2.resize(den[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
  f=num[-1]/np.maximum(den[-1],1e-12)[...,None]
  for n_,d_ in zip(num[-2::-1],den[-2::-1]):
    up=cv2.resize(f,(d_.shape[1],d_.shape[0]),interpolation=cv2.INTER_LINEAR)
    a_=np.clip(d_*4,0,1)[...,None]
    f=a_*(n_/np.maximum(d_,1e-12)[...,None])+(1-a_)*up
  return f
fill=cv2.GaussianBlur(pullpush(L.astype(np.float32),ok),(21,21),0)
S1=np.where(hole[...,None],fill,L.astype(np.float32))
S1=np.clip(S1,0,255).astype(np.uint8)
S1=np.where(face[...,None],S1,L)
a1=(stack*255).astype(np.uint8)
hs1=cv2.cvtColor(S1,cv2.COLOR_RGB2HSV)
sy=((hs1[...,0]>=7)&(hs1[...,0]<=16)&(hs1[...,1]>170)&(hs1[...,2]>110)&face).astype(np.uint8)*255
sy=cv2.morphologyEx(sy,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
sy=keep(sy,8000)
syrup=((cv2.dilate(sy,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)))>0)&(face|(yy>560)&(xx>430)&(xx<620)))&stack
# the drip: syrup below the front of the top, painted over with the stack's own sides
drip=(SY|(syrup))&stack&(yy>600)&(xx>440)&(xx<610)
dripc=keep(cv2.morphologyEx(drip.astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8)),500)
drip=cv2.dilate(dripc,np.ones((11,11),np.uint8))>0
syrup|=drip&stack
notdark=hsv[...,2]>=125
syok=(ok>0)&SY&notdark
pcok=(ok>0)&~SY&notdark&~syrup
syfill=cv2.GaussianBlur(pullpush(L.astype(np.float32),syok.astype(np.float32)),(91,91),0)
pcfill=cv2.GaussianBlur(pullpush(L.astype(np.float32),pcok.astype(np.float32)),(41,41),0)
topm=(syrup|hole)&face&~drip&~(hsv[...,2]<125)&~cv2.dilate((hsv[...,2]<110).astype(np.uint8)&~cv2.dilate(hole.astype(np.uint8),np.ones((3,3),np.uint8)),np.ones((3,3),np.uint8)).astype(bool)
# toppings' own outlines are dark too: inside holes everything goes
topm|=hole&face&~drip
topm&=cv2.erode(face.astype(np.uint8),np.ones((9,9),np.uint8))>0
fy=np.where(face.any(1))[0]
band=lambda y0,y1: np.median(L[pcok&(yy>=y0)&(yy<y1)],axis=0)
c0=band(fy[0],fy[0]+90); c1=band(fy[0]+250,fy[0]+400)
print('top colours',c0,c1)
g=np.clip((yy-fy[0]-40)/300,0,1)[...,None]*np.ones((1,W,1))
grad=(c0*(1-g)+c1*g)*.6+np.array([255,218,128.])*.4
# keep a little of the rim's own colour where the top meets it, so the edge stays drawn
B=L.copy(); B[topm]=grad[topm].astype(np.uint8)
fx=np.where(face.any(0))[0]
cv2.ellipse(B,(int(fx[0]+(fx[-1]-fx[0])*.24),int(fy[0]+70)),(46,20),-12,0,360,(255,251,236),-1)
B=np.where(topm[...,None],cv2.GaussianBlur(B,(9,9),0),B)
# syrup layer
synr=syrup&~drip
edge=synr&~(cv2.erode(synr.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))>0)
S1=L.copy(); S1[synr]=np.clip(syfill[synr],0,255).astype(np.uint8)
S1[edge]=(S1[edge]*.86).astype(np.uint8)
S1=np.where(synr[...,None],cv2.GaussianBlur(S1,(7,7),0),S1)
for (ex,ey,rx,ry) in [(.33,.3,.07,.03),(.42,.27,.025,.015)]:
  pass
# the drip: each row filled by blending the side colours either side of the gap
for y in np.where(drip.any(1))[0]:
  xs_=np.where(drip[y])[0]
  for run in np.split(xs_,np.where(np.diff(xs_)>1)[0]+1):
    a,b=run[0]-1,run[-1]+1
    for x in run:
      t_=(x-a)/(b-a); B[y,x]=(L[y,a]*(1-t_)+L[y,b]*t_).astype(np.uint8)
def save(name,img,a):
  Image.fromarray(np.dstack([img,a])).save(O+'din_'+name+'.png')
save('base',B,a1)
save('syrup',S1,np.where(syrup,a1,0).astype(np.uint8))
for k,m in layers.items(): save(k,L,cv2.GaussianBlur(np.where(m>0,A,0).astype(np.uint8),(3,3),0))
for k,m in sides.items(): save(k,L,np.where(m,A,0).astype(np.uint8))
dbg=np.zeros((H,W,3),np.uint8); dbg[face]=(80,80,80); dbg[hole]=(255,0,0); dbg[topm]=(dbg[topm]*.5+np.array([0,120,0])).astype(np.uint8)
Image.fromarray(np.hstack([dbg,S1])).resize((W,H//2)).save(O+'din_dbg.png')
