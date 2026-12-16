import numpy as np, cv2, json
from PIL import Image
import sys; D=sys.argv[1].rstrip('/')+'/'; O=sys.argv[2].rstrip('/')+'/'
def cut_bg(rgb,tol=14):
  h,w=rgb.shape[:2]; m=np.zeros((h+2,w+2),np.uint8)
  for (x,y) in [(0,0),(w-1,0),(0,h-1),(w-1,h-1),(w//2,0),(w//2,h-1),(0,h//2),(w-1,h//2)]:
    cv2.floodFill(rgb.copy(),m,(x,y),0,(tol,)*3,(tol,)*3,cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|4|(255<<8))
  return np.where(m[1:-1,1:-1]>0,0,255).astype(np.uint8)
def poly(p,H,W):
  z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.int32(p)],255); return z>0
def keep(m,area):
  c,_=cv2.findContours(m.astype(np.uint8)*255,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
  o=np.zeros(m.shape,np.uint8); cv2.drawContours(o,[x for x in c if cv2.contourArea(x)>area],-1,255,-1); return o
def enclosed(L,zone,dark_v=100):
  # everything the fruit's dark outline encloses: flood the glaze from outside the zone
  hsv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV); H,W=zone.shape
  wall=cv2.morphologyEx((hsv[...,2]<dark_v).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
  ff=np.zeros((H+2,W+2),np.uint8); ff[1:-1,1:-1]=wall
  for (x,y) in [(500,300),(150,450),(850,560),(500,740),(300,700),(700,700),(520,180),(560,500)]:
    if ff[y+1,x+1]==0: cv2.floodFill(np.zeros((H,W),np.uint8),ff,(x,y),255,0,0,4|(2<<8)|cv2.FLOODFILL_MASK_ONLY)
  reach=ff[1:-1,1:-1]==2
  return zone&~reach
def out(name,L,m):
  m=cv2.GaussianBlur(m.astype(np.uint8)*255 if m.dtype==bool else m,(3,3),0)
  Image.fromarray(np.dstack([L,m])).save(O+name+'.png')

# ---- donut: fruit lies on pink glaze
L=np.array(Image.open(D+'donut.png').convert('RGB')); H,W=L.shape[:2]; A=cut_bg(L)
Z={'cherry':[(160,300),(190,260),(300,220),(330,170),(420,160),(495,200),(490,290),(420,330),(355,330),(355,400),(300,440),(200,440),(160,390)],
   'strawberry':[(565,215),(600,180),(720,190),(790,240),(870,280),(895,350),(880,450),(800,485),(700,470),(660,380),(590,330)],
   'blueberry':[(250,560),(280,500),(400,495),(440,540),(520,540),(590,550),(610,500),(740,500),(770,580),(740,660),(620,670),(580,710),(440,710),(410,650),(280,660),(250,610)]}
for k,p in Z.items():
  hv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
  glz=(hv[...,0]>=150)&(hv[...,0]<=177)&(hv[...,1]>=50)&(hv[...,1]<=185)&(hv[...,2]>150)
  m=enclosed(L,poly(p,H,W))&~glz
  m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0
  m=keep(m,1500)
  out('dn_'+k,L,m)
Image.fromarray(np.dstack([L,A])).save(O+'dn_base_ref.png')

# ---- sundae: toppings on chocolate fudge
L=np.array(Image.open(D+'sundae.png').convert('RGB')); H,W=L.shape[:2]; A=cut_bg(L); hsv=cv2.cvtColor(L,cv2.COLOR_RGB2HSV)
colorful=(hsv[...,1]>110)&(hsv[...,2]>150)&~((hsv[...,0]>=5)&(hsv[...,0]<=22)&(hsv[...,2]<190))
zs=poly([(265,300),(280,250),(330,210),(420,205),(470,240),(480,300),(440,345),(360,370),(280,360)],H,W)
m=cv2.dilate((colorful&zs).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))&zs
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
out('sd_sprinkles',L,keep(m>0,200))
zb=poly([(395,380),(440,330),(500,310),(550,330),(615,380),(615,450),(560,475),(500,460),(440,475),(395,440)],H,W)
blue=(hsv[...,0]>=100)&(hsv[...,0]<=130)&(hsv[...,1]>90)
m=cv2.dilate((blue&zb).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19)))&zb
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
out('sd_blueberry',L,keep(m>0,2000))
zc=poly([(540,280),(590,210),(640,195),(700,240),(735,300),(750,360),(710,390),(640,375),(560,330)],H,W)
gm=np.full((H,W),cv2.GC_BGD,np.uint8); gm[zc]=cv2.GC_PR_BGD
chip=(hsv[...,1]<200)&(hsv[...,2]>85)&zc
gm[cv2.erode(chip.astype(np.uint8),np.ones((5,5),np.uint8))>0]=cv2.GC_FGD
b=np.zeros((1,65)); f=np.zeros((1,65)); cv2.grabCut(L,gm,None,b,f,5,cv2.GC_INIT_WITH_MASK)
m=((gm==1)|(gm==3))
m=cv2.dilate(m.astype(np.uint8),np.ones((9,9),np.uint8))&zc
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
out('sd_chips',L,keep(m>0,600))
# the scoop's own box (ice cream and fudge, no cherry or cone) places the toppings on any scoop
a=np.zeros((H,W),np.uint8); a[150:640,200:800]=255; a[A==0]=0
Image.fromarray(np.dstack([L,a])).save(O+'sd_ref.png')
