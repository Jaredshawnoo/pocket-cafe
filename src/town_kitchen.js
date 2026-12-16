// Slots 0-47 follow the stall menus. The shelf, plates, order tickets and
// Quick mode all use the same art, with a canvas fallback during loading.
// Sundae Bay serves no fruit: its sixth food (11) is rainbow sprinkles, drawn like slot 34.
const townAliases={6:49,11:34,24:0,30:55,40:26};
function townPicture(n){
  const key=n===18?'ing_milk':'town'+(townAliases[n]??n);
  return artOK(key)?ART[key]:null;
}
function marketPic(n,x,y,w,h){
  // Numbers from 100 (town_menu.js) have no market picture to fall back on while loading.
  const a=townPicture(n)||ART['market'+n];
  return a?drawMarketArt(a,x,y,w,h):false;
}
function drawMarketArt(a,x,y,w,h){
  const transform=ctx.getTransform();
  // Downsample once so fine rice grains and folds survive on small tickets.
  if(!a.sizes)a.sizes=townSizes(a.im);
  const size=w*Math.hypot(transform.a,transform.b);
  let level=0;
  while(level+1<a.sizes.length && a.sizes[level+1].width>=size*.85)level++;
  ctx.drawImage(a.sizes[level],x-w/2,y-h/2,w,h);
  return true;
}
function marketFit(n,x,foot,w,h){
  const a=townPicture(n)||ART['market'+n];
  if(!a)return;
  const scale=Math.min(w/a.w,h/a.h);
  marketPic(n,x,foot-a.h*scale/2,a.w*scale,a.h*scale);
}
function marketIngredient(shop,i,x,y,k){
  const n=shop*6+i;
  if(!artOK('market'+n))return false;
  const a=townPicture(n)||ART['market'+n],s=k*Math.min(52/a.w,47/a.h);
  marketPic(n,x,y,s*a.w,s*a.h);
  return true;
}
function townIngredient(shop,i,x,y,k=1){
  if(!marketIngredient(shop,i,x,y,k))simpleIngredient(shop,i,x,y,k);
}
function coneStand(x,y,k){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ell(0,0,33,7,'#8ccfca',3,'#34766d');
  for(const u of [-21,21])line(u,-34,u,0,5,'#34766d');
  ctx.beginPath();ctx.moveTo(-23,-34);ctx.quadraticCurveTo(0,-23,23,-34);
  fs(null,8,'#34766d');
  ctx.beginPath();ctx.moveTo(-23,-35);ctx.quadraticCurveTo(0,-24,23,-35);
  fs(null,4,'#a4efe2');ctx.restore();
}
function drawGrillOrder(p,x,y){
  ctx.save();ctx.translate(x,y);
  for(const v of [-11,11]){
    line(-68,v,68,v,5,'#ac6038');
    const gap=Math.min(30,114/(p.stack.length-1));
    p.stack.slice(1).forEach((n,j)=>marketPic(42+n,((p.stack.length-2)/2-j)*gap,v,gap+4,25));
  }
  ctx.restore();
}
// A prepared bite uses the same recipe id as the pile on the ticket.
const smallCuts={
  2:90,3:91,4:92,11:81,19:93,21:94,22:95,23:96,
  26:86,27:83,28:84,29:85,40:86,41:87,43:89,45:88
};
function prepPiece(n,x,y,w,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  const bite=dishBites[n];
  if(bite&&artOK('td_'+bite)){
    // Keep tall pieces inside the same box as the old cuts.
    const a=dishArt(bite);
    dishPic(bite,0,0,Math.min(w,w*.93*a.w/a.h));
  }else{
    const cut=smallCuts[n];
    if(cut && townPicture(cut))n=cut;
    const a=townPicture(n)||ART['market'+n];
    marketPic(n,0,0,w,Math.min(w*.93,w*a.h/a.w));
  }
  ctx.restore();
}
// Bold sticker dish layers from src/town_dishes.js: a base for each dish and one
// piece per ingredient. Pictures keep their own shape unless squashed for perspective.
const dishArt=n=>ART['td_'+n];
function dishPic(n,x,y,w,squash=1){
  const a=dishArt(n);
  drawMarketArt(a,x,y,w,w*a.h/a.w*squash);
  return w*a.h/a.w*squash;
}
const dishKeys=Object.keys(ART_SRC).filter(n=>n.startsWith('td_'));
// Loaded dishes: one finished drawing cut into a plain base and its toppings.
// Each layer keeps its place in that drawing, so a topping sits in the food
// where the artist put it. width is the base's width; x,y its centre.
const loadedOK=set=>artOK(...Object.keys(loadedBoxes[set]).map(k=>'tl_'+set+'_'+k).filter(k=>ART_SRC[k]));
function loadedPic(set,layer,x,y,width){
  const b=loadedBoxes[set],[u,v,w,h]=b[layer];
  const left=x-width/2,top=y-width*b.h/2;
  drawMarketArt(ART['tl_'+set+'_'+layer],left+(u+w/2)*width,top+(v+h/2)*width,w*width,h*width);
}
// Draw the base, then every topping the order holds, back to front as drawn.
function loadedDish(set,names,x,y,width){
  loadedPic(set,'base',x,y,width);
  for(const k of Object.keys(loadedBoxes[set]))if(k!=='base'&&k!=='h'&&names.includes(k))loadedPic(set,k,x,y,width);
}
// Toppings only, over a scoop or donut the game draws itself.
function loadedTops(set,names,x,y,width){
  for(const k of Object.keys(loadedBoxes[set]))if(k!=='base'&&k!=='h'&&names.includes(k))loadedPic(set,k,x,y,width);
}
// Recipe ids to the piles of the loaded wok bowls and the pancake stack.
const wokPiles={26:'carrot',27:'broccoli',28:'tofu',29:'pepper',39:'chives',41:'mushroom',43:'chicken',45:'onion'};
const stackToppings={16:'butter',17:'syrup',19:'strawberry',22:'banana',23:'blueberry',35:'chips'};
const scoopToppings={34:'sprinkles',35:'chips',23:'blueberry'};
// Rainbow sprinkles over a scoop's dome: fixed spots so a dish always looks the same.
const sprinkleSpots=[[-19,-12,.5],[-8,-21,-.9],[5,-23,.3],[17,-15,1.2],[-23,-1,-.2],[-12,-6,1],[1,-11,-.5],[13,-4,.6],[23,-4,-1],[-5,2,.2],[8,4,-1.3],[-17,7,.8],[19,6,.1],[-3,-15,1.4]];
function scoopSprinkles(x,y,k=1){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineCap='round';
  sprinkleSpots.forEach(([u,v,a],i)=>{
    const dx=Math.cos(a)*3.6,dy=Math.sin(a)*3.6;
    ctx.beginPath();ctx.moveTo(u-dx,v-dy);ctx.lineTo(u+dx,v+dy);
    ctx.strokeStyle='rgba(70,35,20,.55)';ctx.lineWidth=4.2;ctx.stroke();
    ctx.strokeStyle=SPR_COLS[i%SPR_COLS.length];ctx.lineWidth=2.6;ctx.stroke();
  });
  ctx.restore();
}
const donutFruit={11:'cherry',19:'strawberry',23:'blueberry'};
const cupFruit={19:'strawberry',20:'mango',21:'kiwi',22:'banana',23:'blueberry'};
// The bite that goes into a dish for each recipe id.
const dishBites={
  2:'salmon',3:'avocado',4:'shrimp',5:'sesame',8:'berry',11:'cherryhalf',14:'egg',15:'bacon',16:'butter',
  19:'strawberry',20:'mango',21:'kiwi',22:'banana',23:'blueberry',26:'carrot',27:'broccoli',28:'tofu',29:'pepper',
  34:'sprinkles',35:'chips',37:'cabbage',38:'prawn',39:'chives',40:'carrots',41:'mushroom',
  43:'chicken',44:'pepperchunk',45:'onion',46:'pineapple',47:'zucchini'
};

// The same mixture goes into the blender, the finished glass and the ticket.
// Dark berries carry more colour than banana and milk. Ignore sprinkles.
const smoothieColors={
  19:['#ff507e',4],20:['#ffad23',2],21:['#a4d940',1],22:['#ffdf77',1],
  23:['#8855bf',6],11:['#df2e62',4],8:['#ff96b8',1],
  18:['#fff5d8',2],110:['#fffaf0',2],111:['#ffa62b',3]
};
// The Smoothie Bar's drinks: milk, yogurt and orange juice. Fruit is blended into one of them.
const smoothieDrinks={18:'#fff4d3',110:'#fffaf0',111:'#ffa936'};
const drinkOf=ids=>ids.find(n=>smoothieDrinks[n]);
function smoothieColor(ids){
  const rgb=[0,0,0];
  let total=0;
  for(const n of ids){
    if(!smoothieColors[n])continue;
    const [c,weight]=smoothieColors[n];
    hexRGB(c).forEach((v,j)=>rgb[j]+=v*weight);
    total+=weight;
  }
  if(!total)return '#fff5d8';
  // Keep mixed berries vivid when combined with green or yellow fruit.
  if(ids.includes(23)||ids.includes(19)||ids.includes(11))rgb[1]*=.83;
  return '#'+rgb.map(v=>Math.round(v/total).toString(16).padStart(2,'0')).join('');
}
function fruitPieces(ids){
  ids=ids.filter(n=>!smoothieDrinks[n]);
  if(!ids.length)return;
  // Pieces overlap from back to front, inside the drink.
  const spots=[[-15,-20,26],[13,-22,25],[25,-5,22],[-24,-3,23],[1,-6,26],[-10,8,21],[16,9,19]];
  spots.forEach(([x,y,w],j)=>{
    const n=ids[j%ids.length];
    prepPiece(n,x,y,n===23?w*.77:w,Math.sin(j*4+1)*.48);
  });
}
function openSmoothie(ids,empty=false){
  // The front wall of the cup sits above the drink and sliced fruit.
  // Quick play always starts with milk. At the Smoothie Bar the cup stays empty until a drink is poured.
  const cup=new Path2D('M-48 -29 L-33 54 C-29 70 29 70 33 54 L48 -29');
  const drink=drinkOf(ids),c=drink?smoothieDrinks[drink]:'#fff4d3';
  ctx.save();ctx.clip(cup);
  ctx.fillStyle=vgrad(-29,65,'#e8faff','#a6c6da');ctx.fill(cup);
  if(!empty||drink){
    const top=ids.length>(drink?1:0)?-6:18;
    ctx.fillStyle=vgrad(top,63,mixHex(c,'#ffffff',.35),shade(c,-.14));ctx.fillRect(-46,top,92,66-top);
    ell(0,top,43,9,mixHex(c,'#ffffff',.6),0);
  }
  ctx.restore();
  ell(0,-29,48,11,'#b1d2df',4,INK);
  ctx.save();ctx.clip(cup);
  ctx.save();ctx.translate(0,16);fruitPieces(ids);ctx.restore();
  ctx.fillStyle=vgrad(-12,50,'#fff8ed0a','#fff6deb8');ctx.fillRect(-46,-12,92,65);
  ctx.restore();
  ctx.strokeStyle=INK;ctx.lineWidth=4;ctx.stroke(cup);
  ctx.beginPath();ctx.moveTo(-48,-29);ctx.bezierCurveTo(-48,-15,48,-15,48,-29);
  fs(null,9,INK);fs(null,5,'#ebfaff');
  line(-33,-10,-27,35,7,'#ffffffa6');line(-25,43,-24,48,6,'#ffffffc9');
}
function blendingFruit(ids,progress,tapered=false){
  const drink=drinkOf(ids),t=clamp(progress*1.35,0,1),c=mixHex(drink?smoothieDrinks[drink]:'#fff4d3',smoothieColor(ids),t);
  ctx.save();
  if(tapered)ctx.clip(new Path2D('M-20 -41 H20 L16 -2 H-13 Z'));
  else {rr(-21,-41,42,39,6);ctx.clip();}
  ctx.fillStyle=vgrad(-40,0,shade(c,.42),c);ctx.fillRect(-21,-41,42,41);
  ell(0,-38,21,4,shade(c,.6),0);
  if(t<1){
    ctx.save();ctx.translate(0,-21);
    const scale=.52*(1-t*.65);
    ctx.scale(scale,scale);ctx.globalAlpha*=1-t*t;
    if(!S().reduceMotion)ctx.rotate(t*6);
    fruitPieces(ids);
    ctx.restore();
  }
  for(let j=0;j<6;j++)circ(-11+5*j,-7-(j*13+(S().reduceMotion?0:progress*54))%29,1.5,'#fff9',0);
  line(-15,-32,-15,-11,4,'#ffffff95');
  ctx.restore();
}
// The front rim of both red bowls follows the same curve. Back pieces
// can rise above the far edge, but nothing covers the near lip.
function clipPan(x,y,rx,ry){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI);
  ctx.lineTo(x-rx,y-4*ry);ctx.lineTo(x+rx,y-4*ry);ctx.closePath();ctx.clip();
}
const wokOpening=new Path2D('M-85 -110 H85 V-33 Q0 43 -85 -33 Z');
const stirFrySpots=[
  [-39,-31,31,-.4],[23,-41,29,.24],[-10,-18,28,.44],[40,-17,27,-.66],
  [-14,-45,24,-.31],[9,-7,26,-.32],[-45,-13,25,.52],[47,-32,24,.7],
  [4,-32,26,-.47],[-25,-6,23,.23],[27,-19,23,.32],[-21,-29,21,-.29]
];
function stirFry(ids,inBowl){
  if(!ids.length)return;
  ctx.save();
  if(inBowl)ctx.clip(wokOpening);
  const count=Math.min(stirFrySpots.length,ids.length*3+1);
  const {a,b}=ctx.getTransform(),scale=Math.hypot(a,b);
  for(let j=0;j<count;j++){
    const [x,y,w,angle]=stirFrySpots[j];
    const n=ids[j%ids.length];
    ctx.save();
    if(scale>.8){
      ctx.shadowColor='#78340880';ctx.shadowOffsetY=scale*1.7;ctx.shadowBlur=scale*2;
    }
    if(n===26||n===40){
      // Carrot batons nest together between strands.
      prepPiece(n,x-3,y+1,w*.92,angle-.18);
      prepPiece(n,x+3,y-3,w*.8,angle+.19);
    }else prepPiece(n,x,y,n===39?w*.63:w,angle);
    ctx.restore();
  }
  ctx.restore();
}

// Keep the rice ring visible and tuck the cut pieces into the opening.
function makiFilling(ids,roll,rx,ry){
  // Split a large order across rolls so each cut face has readable pieces.
  const all=ids.filter(n=>n!==1&&n!==5);
  const filling=all.length<=3?all:[all[0],all[1+roll],all[1+(roll+1)%(all.length-1)]];
  const count=filling.length;
  if(count){
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.clip();
    ctx.scale(rx/25,rx/25);
    ell(0,2,22,8,'#98663044',0);
    filling.forEach((n,j)=>{
      const width=count===1?32:count===2?25:j===0?23:19;
      const x=count===1?0:count===2?(j-.5)*21:[0,-14,14][j];
      const y=count===3?(j===0?-3:2):0;
      prepPiece(n,x,y,width,(j-1)*.24);
    });
    ctx.restore();
  }
}
function dumplingFilling(ids){
  if(!ids.length)return;
  ell(0,-3,21,8,'#99461350',0);
  const count=Math.max(3,ids.length);
  for(let j=0;j<count;j++){
    const angle=j*TAU/count+.4;
    prepPiece(ids[j%ids.length],12*Math.cos(angle),-7+5*Math.sin(angle),count>4?14:18,angle*.3-.4);
  }
}
// Tint only the pink filling in the original glass. Blending the new
// flavour with its existing shading preserves the rim, reflections and straw.
function smoothieGlass(ids){
  const color=smoothieColor(ids);
  const art=dishArt('smoothie');
  const glass=sprite('stationDish'+color,100,169,()=>{
    ctx.drawImage(art.im,0,0,100,169);
    const {width,height}=ctx.canvas;
    const pixels=ctx.getImageData(0,0,width,height),p=pixels.data;
    const tint=hexRGB(color);
    for(let y=Math.floor(height*.34);y<height;y++)for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      if(!p[i+3]||p[i]<95||p[i]<=p[i+2]||p[i+3]<200||p[i]+p[i+1]+p[i+2]<300)continue;
      const strength=clamp((p[i]-p[i+1])/58,0,1);
      const light=clamp((p[i+1]-91)/164,0,1),shadow=clamp(p[i]/234,0,1);
      for(let j=0;j<3;j++)p[i+j]=lerp(p[i+j],lerp(tint[j],255,light)*shadow,strength);
    }
    ctx.putImageData(pixels,0,0);
  });
  blit(glass,0,-17,100,169);
}
// A slice of each fruit perched on the rim, so every fruit in the blend can be told apart without colour.
const smoothieRow=-47;
function smoothieGarnish(ids){
  // Fresh fruit rests on the smoothie under the dome, in a neat row as drawn.
  // Anything without a drawn piece (cherry, berry scoop, sprinkles) still sits on the rim.
  if(loadedOK('smf')){
    // A berry scoop floats behind the fruit, sprinkles land on it (or on the drink), and a cherry crowns it all.
    const scoop=ids.includes(8),cherry=ids.includes(11),spr=ids.includes(34),sy=smoothieRow-2,surface=smoothieRow+5;
    // the scoop sits in the drink: hide its underside below the surface
    if(scoop){
      const cut=surface+3,drink=smoothieColor(ids.filter(n=>cupFruit[n]||n===8));
      ctx.save();ctx.beginPath();ctx.rect(-50,cut-100,100,100);ctx.clip();dishPic('berry',0,sy,38);ctx.restore();
      ell(0,cut,17,3.6,shade(drink,.12),1.5,shade(drink,-.18));ell(-5,cut-.6,5,1.1,'rgba(255,255,255,.55)',0);
    }
    loadedTops('smf',ids.map(n=>cupFruit[n]).filter(Boolean),0,smoothieRow,90);
    if(spr){
      if(scoop)scoopSprinkles(0,sy+1,.5);
      else for(let j=0;j<14;j++){
        const a=j*2.4,r=6+(j*7)%22,x=Math.cos(a)*r*1.2,y=surface+1+Math.sin(a)*r*.12;
        ctx.save();ctx.translate(x,y);ctx.rotate(a*1.7);rr(-2.6,-1,5.2,2.2,1.1);fs(SPR_COLS[j%SPR_COLS.length],0);ctx.restore();
      }
    }
    if(cherry)dishPic('cherry',scoop?1:-8,scoop?sy-16:surface-7,15);
    ids=ids.filter(n=>!cupFruit[n]&&n!==8&&n!==11&&n!==34);
  }
  const fruit=[...new Set(ids)].slice(0,4);
  const seats=[[-44,-36,-.5],[44,-36,.5],[-30,-42,-.25],[30,-42,.25]];
  fruit.forEach((n,j)=>{const [x,y,a]=seats[j];prepPiece(n,x,y,22,a);});
}
function grillMarked(bite,w){
  const h=w*dishArt(bite).h/dishArt(bite).w;
  return sprite('dishGrill'+bite+'_'+Math.round(w),w,h,(cx,cy)=>{
    dishPic(bite,cx,cy,w);
    ctx.globalCompositeOperation='source-atop';
    for(const d of [-.22,.12])line(cx+d*w-6,cy-h*.4,cx+d*w+6,cy+h*.4,Math.max(2.5,w*.09),'#4a2412aa');
    ctx.globalCompositeOperation='source-over';
  });
}
const donutChip=new Path2D('M-5 1 Q-4 -1 0 -6 Q5 -2 5 2 Q0 6 -5 2Z');
// Dish origins share the same baseline, on counters and in menu previews.
function stallDish(shop,order,x,y,k=1,folds=3,grilling=false,onPlate=false,cooked=true,extras=[]){
  if(!artOK(...dishKeys)||(grilling&&!artOK('market71'))){
    return simpleDish(shop,order,x,y,k,folds,grilling);
  }
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const [first,...rest]=order;
  // A slightly flatter plate matches the low counter view of the other shops.
  const plate=()=>!onPlate&&dishPic('plate',0,16,198,.8);
  if(shop===0){
    plate();
    // No nori yet: an inside-out roll, rice on the outside, like a real uramaki.
    const nori=order.includes(1),roll=nori?'maki':'uramaki',w=74,h=w*dishArt(roll).h/dishArt(roll).w;
    // Centre and radii of the hollow, as parts of the picture.
    const [hx,hy,rx,ry]=nori?[.505,.355,.235,.13]:[.5,.355,.255,.165];
    for(const [u,v,seat] of [[0,-23,0],[-37,11,1],[37,11,2]]){
      ell(u,v+h/2-3,33,9,'#563b2933',0);
      dishPic(roll,u,v,w);
      ctx.save();ctx.translate(u+(hx-.5)*w,v+(hy-.5)*h);
      makiFilling(rest,seat,rx*w,ry*h);
      // Sesame coats the rice of an inside-out roll, or dusts the top of a nori roll.
      if(rest.includes(5)){
        if(nori)dishPic('sesame',rx*w*.55,-ry*h*.9,15);
        else{ctx.save();ctx.globalAlpha*=.9;dishPic('sesame',-3,h*.42,44,.8);ctx.restore();}
      }
      ctx.restore();
    }
  }else if(shop===1){
    dishPic('cone',0,21,60);
    if(!onPlate&&k>0.9)coneStand(0,60,1);
    let top=-38,crown=null,scoop=null;
    const tops=extras.map(n=>scoopToppings[n]).filter(Boolean);
    const dressed=()=>{
      // Sprinkles, chips and berries lie on the top scoop, over the fudge and under the cherry.
      // Sprinkles are scattered over the whole dome, the way they fall, not dropped as one clump.
      if(!tops.length||!loadedOK('sdt'))return;
      const spr=tops.includes('sprinkles'),rest2=tops.filter(t=>t!=='sprinkles');
      if(spr)scoopSprinkles(0,scoop!==null?scoop:-22,scoop!==null?1:.8);
      if(scoop!==null)loadedTops('sdt',rest2,0,scoop+5,72);
      else loadedTops('sdt',rest2,0,4,56);
      tops.length=0;
    };
    // Scoops first, then the fudge over them, then the cherry on top, whatever order they were added.
    for(const n of [...rest.filter(n=>n<4),...rest.filter(n=>n===4),...rest.filter(n=>n>4)]){
      if(n<4){
        dishPic(['','vanilla','berry','mint'][n],0,top,72);
        scoop=top;crown=top-35;top-=36;
      }else if(n===4){
        const t=crown??-22;
        dishPic('fudge',0,t+30,76);crown=t-3;
      }else{dressed();scoopSprinkles(0,scoop??-22,scoop!==null?1:.8);}
    }
    dressed();
  }else if(shop===2){
    plate();
    // Eggs and bacon are served beside the stack, as at a real diner. Butter and syrup stay on top.
    const sides=rest.includes(2)||rest.includes(3);
    const tops=[...rest.map(n=>12+n),...extras].map(n=>stackToppings[n]).filter(Boolean);
    const loaded=!first&&loadedOK('din');
    if(sides){ctx.save();ctx.translate(-26,-4);ctx.scale(.8,.8);}
    ell(0,32,64,20,'#723e292d',0);
    if(loaded)loadedDish('din',tops,0,-12,132);
    else{
      dishPic(first?'waffles':'pancakes',0,-12,132);
      if(first&&loadedOK('din'))waffleToppings(tops);
      else{
        if(rest.includes(5))dishPic('syrup',0,-42,128);
        if(rest.includes(4))dishPic('butter',2,-62,42);
      }
    }
    if(sides){
      ctx.restore();
      const own=loadedOK('dbacon')&&loadedOK('degg');
      if(rest.includes(3)){if(own)loadedPic('dbacon','base',54,-18,56);else dishPic('bacon',54,-18,56);}
      if(rest.includes(2)){if(own)loadedPic('degg','base',52,16,70);else dishPic('egg',52,16,70);}
    }
  }else if(shop===3){
    const fruit=rest.map(n=>18+n);
    if(cooked)smoothieGlass(fruit);
    else openSmoothie(fruit);
  }else if(shop===4){
    const set=first?'wokn':'wokr',ids=rest.map(n=>24+n);
    if(loadedOK(set)){
      // Each topping has its own patch of the bowl, like a poke bowl.
      const own=ids.filter(n=>loadedBoxes[set][wokPiles[n]]);
      loadedDish(set,own.map(n=>wokPiles[n]),0,-1,170);
      stirFry(ids.filter(n=>n>25&&!own.includes(n)),true);
    }else{
      dishPic(first?'noodles':'ricebowl',0,-1,170);
      stirFry(ids,true);
    }
  }else if(shop===5){
    plate();ell(0,26,70,24,'#723e292d',0);
    dishPic(['ring','cocoa','pinkglaze','lemon'][order[1]||0],0,-12,144);
    for(const n of order.slice(2)){
      const count=n===4?21:10;
      for(let j=0;j<count;j++){
        const a=(j+(n===5 ? .44 : 0))*TAU/count+.083*Math.sin(j*7+n);
        const r=46+9*Math.sin(j*4.3+n),u=Math.cos(a)*r,v=Math.sin(a)*r*.71-24;
        if(n===4){
          const dx=3*Math.cos(2*j),dy=3*Math.sin(2*j);
          line(u-dx,v-dy+1,u+dx,v+dy+1,4.1,'#8c373344');
          line(u-dx,v-dy,u+dx,v+dy,3.6,CONFETTI[j%CONFETTI.length]);
          gloss(u-dx*.5,v-dy*.5-1,1.4,.7);
        }
        else{
          ctx.save();ctx.translate(u,v);ctx.rotate(.42*Math.sin(j*3.5));
          ctx.fillStyle='#60312b';ctx.fill(donutChip);
          ctx.strokeStyle='#401f1b';ctx.lineWidth=1.5;ctx.stroke(donutChip);
          gloss(-1,-1,1.6,1);ctx.restore();
        }
      }
    }
    // Fruit lies on the glaze in its own groups, as drawn on a finished donut.
    const fruit=extras.map(n=>donutFruit[n]).filter(Boolean);
    if(fruit.length&&loadedOK('dnf'))loadedTops('dnf',fruit,0,-12,144);
  }else if(shop===6){
    dishPic('steamer',0,-4,188);
    // Broccoli is steamed alongside, tucked between the dumplings.
    if(folds&&rest.includes(-9))for(const [u,v,a] of dumplingGreens)prepPiece(-9+36,u,v,24,a);
    let seat=0;
    // Stagger six dumplings in three pairs. The three existing pinches
    // close the left, centre and right pairs, without changing the recipe.
    for(const [x,y,angle,pair] of dumplingSeats){
      const sealed=pair<folds;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ell(0,6,28,9,'#70341355',0);
      if(sealed){
        sealedDumpling(rest.find(n=>dumplingTint[n]));
        dumplingGarnish(rest,seat++);
      }else{
        dishPic('wrapper',0,-2,62);
        dumplingFilling(rest.map(n=>36+n));
      }
      ctx.restore();
    }
    // Cover the bottom of the wrappers with the near wall of the steamer.
    ctx.save();ctx.beginPath();ctx.moveTo(-94,-38);
    ctx.bezierCurveTo(-86,13,86,13,94,-38);
    ctx.lineTo(94,74);ctx.lineTo(-94,74);ctx.closePath();ctx.clip();
    dishPic('steamer',0,-4,188);ctx.restore();
  }else{
    if(grilling)marketPic(71,0,-1,216,138);else plate();
    ctx.save();ctx.translate(0,grilling?-27:onPlate?18:14);ctx.rotate(-0.07);
    for(const row of [-14,14]){
      if(rest.length)ell(0,row+6,Math.min(59,rest.length*15),12,'#73422833',0);
      dishPic('stick',-2,row,150);
      const pieces=onPlate&&rest.length===1?[rest[0],rest[0],rest[0]]:
        onPlate&&rest.length&&rest.length<5?[rest[0],...rest.slice(1),rest[0]]:rest;
      const gap=Math.min(31,113/pieces.length);
      pieces.forEach((n,j)=>{
        ctx.save();ctx.translate(((pieces.length-1)/2-j)*gap-6,row+1.3*Math.sin(j*3+row));
        ctx.rotate(.19*Math.cos(2*j+row));
        const chicken=n===1,bite=chicken&&!cooked?'rawchicken':dishBites[42+n]||'chicken';
        const w=Math.min(gap+6,33);
        // Grilled vegetables and fruit get char lines like the chicken art already has.
        if(cooked&&!chicken){const g=grillMarked(bite,w);blit(g,0,0,w,g.height/g.width*w);}
        else dishPic(bite,0,0,w);
        ctx.restore();
      });
    }
    ctx.restore();
  }
  ctx.restore();
}
// Centre of each wrapper, tilt and pinch group, from back to front.
// Waffles have no loaded drawing of their own: the pancake toppings are laid
// onto the waffle's top, a touch smaller. Syrup stays inside its rim and runs into the squares.
// Waffles have no drawing of their own: a smooth syrup pool that sits in the grid
// and runs over the front edge, then the pancake toppings drawn a little smaller.
function waffleSyrup(cx,cy,rx,ry){
  const blob=()=>{ctx.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU,r=1+.035*Math.sin(4*a+.5)+.025*Math.sin(7*a+1.3);
    const x=cx+rx*r*Math.cos(a),y=cy+ry*r*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();};
  // the drip hangs over the front of the waffle
  const dx=cx+rx*.32,top=cy+ry*.7,bot=cy+ry+19;
  ctx.beginPath();ctx.moveTo(dx-7,top);ctx.lineTo(dx-6,bot-6);ctx.quadraticCurveTo(dx,bot+3,dx+6,bot-6);ctx.lineTo(dx+7,top);ctx.closePath();
  fs(vgrad(top,bot,'#b95a08','#9a4605'),2,'#6e3006');
  blob();fs(vgrad(cy-ry,cy+ry,'#c4640c','#a04a06'),2,'#6e3006');
  ctx.save();blob();ctx.clip();ctx.globalAlpha*=.1;
  for(let x=-3;x<=3;x++)line(cx+x*rx*.3,cy-ry*1.2,cx+x*rx*.3,cy+ry*1.2,3,'#7a3a08');
  for(let y=-1;y<=1;y++)line(cx-rx*1.2,cy+y*ry*.55,cx+rx*1.2,cy+y*ry*.55,3,'#7a3a08');ctx.restore();
  ell(cx-rx*.4,cy-ry*.4,rx*.26,ry*.16,'rgba(255,226,170,.75)',0);ell(cx+rx*.45,cy+ry*.2,rx*.09,ry*.09,'rgba(255,226,170,.6)',0);
  ell(dx-2,bot-9,1.8,4,'rgba(255,240,200,.7)',0);
}
function waffleToppings(tops){
  const [cy,k]=[-44,.76];
  if(tops.includes('syrup'))waffleSyrup(0,-38,39,18);
  ctx.save();ctx.translate(0,cy+8);ctx.scale(k,k);ctx.translate(0,-cy);
  for(const k of ['strawberry','blueberry','banana','chips','butter'])if(tops.includes(k))loadedPic('din',k,0,-12,132);
  ctx.restore();
}
// Cooked dumplings still show what went in: the filling shows faintly through
// the thin wrapper, and each crown topping gets its own dumplings, in turn.
const dumplingTint={1:'#86c94a',2:'#ff8a66',5:'#c79a62'};
function sealedDumpling(fill){
  const a=dishArt('dumpling'),w=56,h=w*a.h/a.w,tint=dumplingTint[fill];
  if(!tint){dishPic('dumpling',0,-12,w);return;}
  // Cached three times larger so the outline stays crisp on big screens.
  const pic=sprite('dumplingFill'+fill,w*3,h*3,(cx,cy)=>{
    dishPic('dumpling',cx,cy,w*3);
    ctx.globalCompositeOperation='source-atop';
    const g=ctx.createRadialGradient(cx,cy+h*.6,3,cx,cy+h*.6,w*1.2);
    g.addColorStop(0,tint+'70');g.addColorStop(.6,tint+'38');g.addColorStop(1,tint+'00');
    ctx.fillStyle=g;ctx.fillRect(0,0,w*3,h*3);
  });
  blit(pic,0,-12,w,h);
}
// Sesame lands on the shoulders, around the pinched top.
const dumplingSeeds=[[-8,-20,.6],[-14,-13,.2],[12,-21,-.5],[16,-13,-.2],[-3,-15,1.2],[7,-14,-1]];
const dumplingGreens=[[-60,-62,-.4],[60,-62,.4],[0,-70,0]];
function dumplingGarnish(rest,seat){
  if(rest.includes(-31))for(const [u,v,a] of dumplingSeeds){
    ctx.save();ctx.translate(u,v);ctx.rotate(a);ell(0,0,2.2,1.2,'#fffaf0',.9,'#a07a45');ctx.restore();
  }
  const crown=[[3,'chives',13],[4,'carrots',14],[9,'onion',14]].filter(([n])=>rest.includes(n));
  if(!crown.length)return;
  const [,pic,w]=crown[seat%crown.length];
  dishPic(pic,3,-27,w);
}
const dumplingSeats=[
  [-30,-51,-.14,0],[30,-51,.14,2],
  [-49,-21,.23,0],[49,-21,-.23,2],[0,-32,.04,1],
  [0,-10,-.05,1]
];

// The painted foot of every supply is 37 units below its local origin.
// Keep the unscaled vessel in the cache. Both shelves use the same drawing.
const marketFoot=37, supplyFoot=48;
// The food, back rim and front lip are painted together, as in the
// bakery. Shared ingredients use their original Food Street pictures.
const bakerySupplies={
  11:'jar_sprinkles',18:'ing_milk',24:'supply0',25:'pasta_bowl',
  34:'jar_sprinkles',35:'ing_choc',40:'supply26',41:'bin_mushroom'
};
function supplyPicture(n){return bakerySupplies[n]||'supply'+n;}

// Bake the shadow around the entire object. Use station resolution even
// on small screens so rounding never lifts a small vessel off the shelf.
function districtBin(n){
  return sprite('stationSupply|'+n,120,120,(cx,cy)=>{
    const art=document.createElement('canvas');
    art.width=art.height=ctx.canvas.width;
    const g=art.getContext('2d'), density=art.width/120;
    g.scale(density,density);
    g.translate(cx,cy+supplyFoot-marketFoot);
    withCtx(g,()=>drawMarketSupply(n));
    ctx.save();ctx.resetTransform();
    ctx.shadowColor='rgba(80,35,25,.23)';
    ctx.shadowBlur=6*density;ctx.shadowOffsetY=4*density;
    ctx.drawImage(art,0,0);ctx.restore();
  });
}

function marketBin(shop,i,x,y,lit){
  const n=shop*6+i;
  if(lit){circ(x,y-11,57,'#fff7b2aa',5,'#ffcf39');starIcon(x+43,y-55,14,true);}
  blit(districtBin(n),x,y+marketFoot-supplyFoot,120,120);
}

function drawMarketSupply(n){
  const key=supplyPicture(n);
  if(!artOK(key)){
    ctx.save();ctx.scale(.84,.84);
    simpleBin(Math.floor(n/6),n%6,0,0,false);
    ctx.restore();
    return;
  }
  // Keep a common width for the bowls and a little more room for boards
  // and trays. Tall jars and bottles are limited by the same headroom.
  const wide=[1,2,7,8,9,12,13,14,15,16,28,30,36,38,43,46,47].includes(n);
  const art=ART[key],scale=Math.min((wide?106:99)/art.w,103/art.h);
  const w=art.w*scale,h=art.h*scale;
  drawMarketArt(art,0,marketFoot-h/2,w,h);
}
