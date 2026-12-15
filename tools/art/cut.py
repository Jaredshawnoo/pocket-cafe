from PIL import Image
import os, json
S='/home/claude/art/sheets'; O='/home/claude/art/out'
sheets = {
 's1_pizza.png':(3,2,'bin_cheese bin_pepperoni bin_mushroom bin_olive bin_pepper pot_tomato',300),
 's2_taco.png':(3,2,'bin_lettuce_t bin_tcheese bin_salsa bin_guac bin_corn pot_pesto',300),
 's3_pasta.png':(3,2,'bin_parmesan bin_meatball bin_basil bin_pmushroom bin_peas pot_white',300),
 's4_burger.png':(3,2,'bin_bcheese bin_lettuce_b bin_btomato bin_pickle bin_onion raw_patty',300),
 's5_raw.png':(3,2,'raw_chickp raw_veggie raw_beef raw_chicken raw_beans crust_cooked',300),
 's6_bases.png':(3,2,'dough_raw crust_burnt sauce_tomato sauce_pesto sauce_white cheese_melt',300),
 'p1.png':(4,3,'pc_pepperoni pc_mushroom pc_olive pc_pepper pc_mozz pc_meatball pc_basil pc_parmesan pc_peas pc_corn pc_salsa pc_guac',96),
 'p2.png':(4,3,'pc_tcheese pc_lettuce pc_pmushroom pc_cherry fill_beef fill_chicken fill_beans sprinkles pc_cheesetri rawf_beef rawf_chicken rawf_beans',96),
 'b1_burger.png':(3,4,'bun_bot bun_top pat_patty pat_chickp pat_veggie ly_bcheese ly_lettuce ly_btomato ly_pickle ly_onion pat_raw pat_burnt',280),
 'k1_bake.png':(4,3,'cup_liner cup_raw cup_half cup_baked cup_burnt cookie fr_vanilla fr_straw fr_choc taco_old pasta_bowl glass_empty',280),
 'd1_sides.png':(4,3,'sd_donut sd_cocoa sd_gbread sd_cone sd_churro sd_nachos sd_bstick sd_gelato sd_fries sd_sundae dr_o dr_s',220),
 's7_bases2.png':(3,2,'taco_side pasta_box dough_board bun_basket pasta_pot taco_rack',300),
 's8_bakery.png':(4,3,'ing_flour ing_eggs ing_sugar ing_milk ing_choc mix_bowl jar_sprinkles bowl_cherries disp_straw disp_choc disp_vanilla trash',260),
 's9_appl.png':(3,2,'ap_oven ap_pizza ap_grill ap_stove ap_juicer ap_toaster',360),
 't1_tacos.png':(2,2,'tc_empty tc_beef tc_chicken tc_beans',300),  # grey background, cut by flood fill
 'd2_drinks.png':(2,2,'dr_l dr_g dr_p taco_shell',280),
}

import numpy as np
def runs(v, minlen=6, gap=12):
  r=[];s=None;last=-999
  for i,x in enumerate(v):
    if x:
      if s is None: s=i
      elif i-last>gap: r.append((s,last+1)); s=i
      last=i
  if s is not None: r.append((s,last+1))
  return [q for q in r if q[1]-q[0]>=minlen]
meta={}
for f,(cx,cy,names,maxs) in sheets.items():
  im=Image.open(os.path.join(S,f)).convert('RGBA')
  a=im.getchannel('A').point(lambda v:255 if v>=250 else v); im.putalpha(a)
  A=np.array(a)>20
  rows=runs(A.any(1),gap=20)
  if f=='d1_sides.png': rows=[(39,299),(336,603),(603,923)]
  if len(rows)!=cy: print('ROWS',f,rows)
  items=[]
  for (y0,y1) in rows:
    cols=runs(A[y0:y1].any(0),gap=20)
    if len(cols)!=cx: print('COLS',f,(y0,y1),cols)
    for (x0,x1) in cols:
      sub=A[y0:y1,x0:x1]; ys=np.where(sub.any(1))[0]
      items.append((x0,y0+ys[0],x1,y0+ys[-1]+1))
  for n,bb in zip(names.split(),items):
    p=im.crop(bb); pad=4
    w,h=p.size; s=min(1,maxs/max(w,h)); nw,nh=round(w*s),round(h*s)
    p=p.resize((nw,nh),Image.LANCZOS)
    q=Image.new('RGBA',(nw+2*pad,nh+2*pad),(0,0,0,0)); q.paste(p,(pad,pad))
    q.save(os.path.join(O,n+'.webp'),'WEBP',quality=82,method=6)
    meta[n]=[q.size[0],q.size[1]]
json.dump(meta,open('/home/claude/art/meta.json','w'))
tot=sum(os.path.getsize(os.path.join(O,n+'.webp')) for n in meta); print(len(meta),tot)
