import re,base64,io,sys,json
import numpy as np
from PIL import Image
from scipy import ndimage
# Cut the bold Figma town sheets (Dec 16) into the town0-96 sprites in src/town_food.js.
# Sheets: project files art/sheets/town-bold/town_bold_[A-E].png (Figma file 0iXijUPkoTqS0VNJo0Kzfs, nodes 11:2-11:7).
# usage, from the repo root: python3 tools/art/cut_town_bold.py <sheet dir> <old town_food.js> '{"56":"s","76":"s"}'
# Each piece is padded to the old sprite's shape so existing draw sizes still fit. 's' stretches instead, 'b' bottom-aligns.
D=sys.argv[1].rstrip('/')+'/town_bold_'
old=dict((k,(int(w),int(h))) for k,w,h in re.findall(r'town(\d+):\[(\d+),(\d+),',open(sys.argv[2]).read()))
sheets={'A':(4,4,[48,49,50,51,52,53,54,55,56,57,58,60,61,62,63,76]),
 'B':(4,4,[0,1,2,3,4,5,7,8,9,10,11,12,13,14,15,16]),
 'C':(4,4,[17,19,20,21,22,23,25,26,27,28,29,31,32,33,34,35]),
 'D':(4,4,[36,37,38,39,41,42,43,44,45,46,47,77,78,81,83,84]),
 'E':(4,3,[85,86,87,88,89,90,91,92,93,94,95,96])}
over=json.loads(sys.argv[3]) if len(sys.argv)>3 else {}
res={}
for s,(cx,cy,keys) in sheets.items():
  im=Image.open(D+s+'.png').convert('RGBA');a=np.array(im)
  al=a[:,:,3].astype(int);al[al<24]=0;al[al>=245]=255;a[:,:,3]=al
  im=Image.fromarray(a);W,H=im.size;cw,ch=W/cx,H/cy
  grown=ndimage.binary_dilation(al>40,iterations=10)
  lab,n=ndimage.label(grown)
  cells=[[] for _ in keys]
  for c in range(1,n+1):
    yy,xx=np.where(lab==c);size=len(yy)
    if size<1500:continue
    j=int(yy.mean()//ch)*cx+int(xx.mean()//cw)
    cells[j].append(c)
  for j,c in enumerate(cells):
    if len(c)!=1:print('cell',s,keys[j],len(c))
  for i,k in enumerate(keys):
    sel=np.isin(lab,cells[i]) & (al>0)
    ys=np.where(sel.any(1))[0];xs=np.where(sel.any(0))[0]
    b=a.copy();b[:,:,3]=np.where(sel,a[:,:,3],0)
    box=(xs[0]-2,ys[0]-2,xs[-1]+3,ys[-1]+3)
    p=Image.fromarray(b).crop(box);pw,ph=p.size
    ow,oh=old[str(k)];asp=ow/oh;pad=4
    # pad to the old aspect so existing draw sizes keep proportions
    valign=over.get(str(k),'c')
    if valign=='s': p=p.resize((round(ph*asp),ph),Image.LANCZOS);pw,ph=p.size
    if pw/ph<asp: W2,H2=round(ph*asp),ph
    else: W2,H2=pw,round(pw/asp)
    q=Image.new('RGBA',(W2+2*pad,H2+2*pad),(0,0,0,0))
    valign=over.get(str(k),'c')
    yy=pad+(H2-ph if valign=='b' else (H2-ph)//2)
    q.paste(p,(pad+(W2-pw)//2,yy))
    sc=min(1,300/max(q.size));
    if sc<1:q=q.resize((round(q.size[0]*sc),round(q.size[1]*sc)),Image.LANCZOS)
    buf=io.BytesIO();q.save(buf,'WEBP',quality=85,method=6)
    res[k]=(q.size,base64.b64encode(buf.getvalue()).decode())
src=open(sys.argv[2]).read()
def rep(m):
  k=int(m.group(1))
  if k not in res:return m.group(0)
  (w,h),b=res[k];return f'town{k}:[{w},{h},"{b}"]'
new,n=re.subn(r'town(\d+):\[(\d+),(\d+),"([^"]+)"\]',rep,src)
new=new.replace(new.split('\n')[0],'// Illustrated Town ingredients, dishes and serving pieces (bold Figma set, Dec 16). Embedded WebP with alpha.',1)
open('src/town_food.js','w').write(new)
print('replaced',n,len(res),len(new))
