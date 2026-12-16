// Slots 0-47 follow the stall menus. The shelf, plates, order tickets and
// Quick mode all use the same art, with a canvas fallback during loading.
const townAliases={6:49,24:0,30:55,40:26};
function townPicture(n){
  const key=n===18?'ing_milk':'town'+(townAliases[n]??n);
  return artOK(key)?ART[key]:null;
}
function marketPic(n,x,y,w,h){
  return drawMarketArt(townPicture(n)||ART['market'+n],x,y,w,h);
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
  const a=townPicture(n)||ART['market'+n],scale=Math.min(w/a.w,h/a.h);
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
  const cut=smallCuts[n];
  if(cut && townPicture(cut))n=cut;
  const a=townPicture(n)||ART['market'+n];
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  marketPic(n,0,0,w,Math.min(w*.93,w*a.h/a.w));
  ctx.restore();
}

// The same mixture goes into the blender, the finished glass and the ticket.
// Dark berries carry more colour than banana and milk. Ignore sprinkles.
const smoothieColors={
  19:['#ff507e',4],20:['#ffad23',2],21:['#a4d940',1],22:['#ffdf77',1],
  23:['#8855bf',6],11:['#df2e62',4],8:['#ff96b8',1]
};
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
  if(!ids.length)return;
  // Pieces overlap from back to front, inside the drink.
  const spots=[[-15,-20,26],[13,-22,25],[25,-5,22],[-24,-3,23],[1,-6,26],[-10,8,21],[16,9,19]];
  spots.forEach(([x,y,w],j)=>{
    const n=ids[j%ids.length];
    prepPiece(n,x,y,n===23?w*.77:w,Math.sin(j*4+1)*.48);
  });
}
function openSmoothie(ids){
  // The front wall of the cup sits above the milk and sliced fruit.
  const cup=new Path2D('M-48 -29 L-33 54 C-29 70 29 70 33 54 L48 -29');
  ctx.save();ctx.clip(cup);
  ctx.fillStyle=vgrad(-29,65,'#e8faff','#a6c6da');ctx.fill(cup);
  const top=ids.length?-6:18;
  ctx.fillStyle=vgrad(top,63,'#fff9e6','#e3c296');ctx.fillRect(-46,top,92,66-top);
  ell(0,top,43,9,'#fffdf1',0);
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
  const t=clamp(progress*1.35,0,1),c=mixHex('#fff4d3',smoothieColor(ids),t);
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
const wokOpening=new Path2D('M-70 -80 H70 V-19 C70 18 -70 18 -70 -19 Z');
// Follow two strands in the original 264 x 208 illustration. They sit
// between the back and front bites, so the vegetables mix into the bowl.
const noodlesInFront=new Path2D(
  'M33 102 C55 64 136 69 179 125 L146 130 Q93 79 45 112 Z '+
  'M112 80 C144 78 158 44 197 40 Q230 38 239 79 Q216 43 175 73 L140 93 Z');
const stirFrySpots=[
  [-39,-31,31,-.4],[23,-41,29,.24],[-10,-18,28,.44],[40,-17,27,-.66],
  [-14,-45,24,-.31],[9,-7,26,-.32],[-45,-13,25,.52],[47,-32,24,.7],
  [4,-32,26,-.47],[-25,-6,23,.23],[27,-19,23,.32],[-21,-29,21,-.29]
];
function stirFry(ids,inBowl,noodles=false){
  if(!ids.length)return;
  ctx.save();
  if(inBowl)ctx.clip(wokOpening);
  const count=Math.min(stirFrySpots.length,ids.length*3+1);
  const {a,b}=ctx.getTransform(),scale=Math.hypot(a,b);
  for(let j=0;j<count;j++){
    if(j===Math.ceil(count*.63)&&noodles&&townPicture(53)){
      ctx.save();ctx.translate(-85,-69);ctx.scale(170/264,136/208);
      ctx.clip(noodlesInFront);marketPic(53,132,104,264,208);ctx.restore();
    }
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
function makiFilling(ids,roll){
  // Split a large order across rolls so each cut face has readable pieces.
  const all=ids.filter(n=>n!==1&&n!==5);
  const filling=all.length<=3?all:[all[0],all[1+roll],all[1+(roll+1)%(all.length-1)]];
  const count=filling.length;
  if(count){
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,25,10.5,0,0,TAU);ctx.clip();
    ell(0,2,22,8,'#98663044',0);
    filling.forEach((n,j)=>{
      const width=count===1?32:count===2?25:j===0?23:19;
      const x=count===1?0:count===2?(j-.5)*21:[0,-14,14][j];
      const y=count===3?(j===0?-3:2):0;
      prepPiece(n,x,y,width,(j-1)*.24);
    });
    ctx.restore();
  }
  if(ids.includes(5))marketPic(5,6,5,12,7);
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
  const art=townPicture(52);
  if(!art)return marketPic(52,0,-13,112,162);
  const glass=sprite('stationSmoothie'+color,112,162,()=>{
    ctx.drawImage(art.im,0,0,112,162);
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
  blit(glass,0,-13,112,162);
}
// A slice of each fruit perched on the rim, so every fruit in the blend can be told apart without colour.
function smoothieGarnish(ids){
  const fruit=[...new Set(ids)].slice(0,4);
  const seats=[[-40,-38,-.5],[40,-38,.5],[-24,-48,-.25],[24,-48,.25]];
  fruit.forEach((n,j)=>{const [x,y,a]=seats[j];prepPiece(n,x,y,22,a);});
}
// The roll picture with its nori side covered in rice grains, for rolls made before the nori goes on.
function riceRoll(){
  return sprite('townRiceRoll',70,66,(cx,cy)=>{
    marketPic(48,cx,cy,70,66);
    const {width,height}=ctx.canvas,px=ctx.getImageData(0,0,width,height),p=px.data;
    const solid=(x,y)=>x>=0&&y>=0&&x<width&&y<height&&p[(y*width+x)*4+3]>140;
    const edge=Math.max(2,Math.round(width/35));
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      // Nori is near-black, with a lighter grey sheen on the side wall.
      const sum=p[i]+p[i+1]+p[i+2],grey=Math.max(p[i],p[i+1],p[i+2])-Math.min(p[i],p[i+1],p[i+2])<28;
      if(p[i+3]<200||(sum>200&&!(y>height*.42&&grey&&sum<560)))continue;
      if(!solid(x-edge,y)||!solid(x+edge,y)||!solid(x,y+edge))continue;
      const h=Math.imul(x>>1,73856093)^Math.imul(y>>1,19349663),grain=(h>>>3)%9===0?-30:(h>>>7)%5===0?-12:0;
      const shade=lerp(255,214,clamp((x/width-.2)*1.4,0,1))+grain;
      p[i]=shade;p[i+1]=shade-4;p[i+2]=shade-16;
    }
    ctx.putImageData(px,0,0);
  });
}
function grillMarked(n,w,h){
  return sprite('townGrill'+n+'_'+Math.round(w),w,h,(cx,cy)=>{
    marketPic(n,cx,cy,w,h);
    ctx.globalCompositeOperation='source-atop';
    for(const d of [-.22,.12])line(cx+d*w-6,cy-h*.4,cx+d*w+6,cy+h*.4,Math.max(2.5,w*.09),'#4a2412aa');
    ctx.globalCompositeOperation='source-over';
  });
}
const donutChip=new Path2D('M-5 1 Q-4 -1 0 -6 Q5 -2 5 2 Q0 6 -5 2Z');
// Dish origins share the same baseline, on counters and in menu previews.
function stallDish(shop,order,x,y,k=1,folds=3,grilling=false,onPlate=false,cooked=true){
  if(!artOK('market'+(shop*6),'market63','market'+(64+shop))||
    !order.every(i=>artOK('market'+(shop*6+i)))||
    !dishPieces[shop].every(n=>artOK('market'+n))){
    return simpleDish(shop,order,x,y,k,folds,grilling);
  }
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const [first,...rest]=order;
  const plate=()=>!onPlate&&marketPic(63,0,16,198,104);
  const item=(n,x,y,w,h)=>marketPic(shop*6+n,x,y,w,h);
  if(shop===0){
    plate();
    for(const [u,v,roll] of [[0,-23,0],[-37,11,1],[37,11,2]]){
      ell(u,v+27,33,10,'#563b2933',0);
      // No nori yet: an inside-out roll, rice on the outside, like a real uramaki.
      if(order.includes(1))marketPic(48,u,v,70,66);else blit(riceRoll(),u,v,70,66);
      ctx.save();ctx.translate(u,v-18);makiFilling(rest,roll);ctx.restore();
    }
  }else if(shop===1){
    marketPic(49,0,21,68,94);
    if(!onPlate&&k>0.9)coneStand(0,60,1);
    let top=-27;
    // Scoops first, then the fudge over them, then the cherry on top, whatever order they were added.
    for(const n of [...rest.filter(n=>n<4),...rest.filter(n=>n===4),...rest.filter(n=>n>4)]){
      if(n<4){
        item(n,0,top,88,69);top-=35;
      }else if(n===4&&townPicture(76)){
        marketPic(76,0,top+19,85,55);
      }else if(n===4){
        ctx.beginPath();ctx.moveTo(-35,top+29);ctx.bezierCurveTo(-28,top-6,24,top-9,36,top+29);
        for(let j=3;j>=-3;j--)ctx.quadraticCurveTo(j*11,top+(j%2?56:32),j*11-5,top+29);
        fs(vgrad(top,top+38,'#a85732','#51221b'),2,'#642917');gloss(-12,top+12,9,3);
      }else item(5,0,top-2-(rest.includes(4)?10:0),34,31);
    }
  }else if(shop===2){
    plate();
    // Eggs and bacon are served beside the stack, as at a real diner. Butter and syrup stay on top.
    const sides=rest.includes(2)||rest.includes(3);
    if(sides){ctx.save();ctx.translate(-26,-4);ctx.scale(.8,.8);}
    ell(0,29,70,22,'#723e292d',0);marketPic(first?51:50,0,-7,144,106);
    if(rest.includes(5)){
      const syrup=new Path2D('M-57 -34 C-63 -53 -14 -60 22 -53 Q68 -47 56 -24 Q49 -20 49 -10 C49 -1 39 4 39 -8 Q39 -20 29 -18 Q22 -14 22 1 C22 18 9 16 10 4 Q12 -13 2 -13 L-20 -15 C-31 -15 -20 5 -32 3 Q-38 3 -38 -15 Q-38 -23 -47 -23 Q-58 -24 -57 -34Z');
      ctx.fillStyle=vgrad(-54,12,'#ffb539e8','#bf480bea');ctx.fill(syrup);
      ctx.lineWidth=2;ctx.strokeStyle='#984216';ctx.stroke(syrup);
      line(14,-7,14,5,3,'#ffe284');gloss(-34,-42,11,4);
    }
    if(rest.includes(4))item(4,4,-38,38,28);
    if(sides){
      ctx.restore();
      if(rest.includes(3))item(3,50,-16,58,44);
      if(rest.includes(2))item(2,54,16,70,48);
    }
  }else if(shop===3){
    const fruit=rest.map(n=>18+n);
    if(cooked){smoothieGlass(fruit);smoothieGarnish(fruit);}
    else openSmoothie(fruit);
  }else if(shop===4){
    marketPic(first?53:54,0,-1,170,136);
    stirFry(rest.map(n=>24+n),true,first===1);
  }else if(shop===5){
    plate();ell(0,25,72,26,'#723e292d',0);marketPic([55,61,60,62][order[1]||0],0,-12,147,121);
    for(const n of order.slice(2)){
      const count=n===4?21:10;
      for(let j=0;j<count;j++){
        const a=(j+(n===5 ? .44 : 0))*TAU/count+.083*Math.sin(j*7+n);
        const r=46+9*Math.sin(j*4.3+n),u=Math.cos(a)*r,v=Math.sin(a)*r*.71-21;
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
  }else if(shop===6){
    marketPic(56,0,-4,188,144);
    // Stagger six dumplings in three pairs. The three existing pinches
    // close the left, centre and right pairs, without changing the recipe.
    for(const [x,y,angle,pair] of dumplingSeats){
      const sealed=pair<folds;
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ell(0,4,30,11,'#70341355',0);
      if(sealed){
        marketPic(57,0,-9,67,53);
        // Filling is hidden once the wrapper closes.
        if(rest.includes(3)&&townPicture(78)&&y>-31){
          marketPic(78,-4,-14,10,8);marketPic(78,4,-10,8,7);
        }
      }else{
        marketPic(58,0,-2,63,37);
        dumplingFilling(rest.map(n=>36+n));
      }
      ctx.restore();
    }
    // Cover the bottom of the wrappers with the near edge of the steamer.
    ctx.save();ctx.beginPath();ctx.moveTo(-90,-32);
    ctx.bezierCurveTo(-85,7,85,7,90,-32);
    ctx.lineTo(90,70);ctx.lineTo(-90,70);ctx.closePath();ctx.clip();
    marketPic(56,0,-4,188,144);ctx.restore();
  }else{
    if(grilling)marketPic(71,0,-1,216,138);else plate();
    ctx.save();ctx.translate(0,grilling?-27:onPlate?18:14);ctx.rotate(-0.07);
    for(const row of [-14,14]){
      if(rest.length)ell(0,row+6,Math.min(59,rest.length*15),12,'#73422833',0);
      line(-71,row,68,row,6,'#683214');line(-71,row-1,68,row-1,3,'#ffc96a');
      rr(59,row-5,15,10,4);fs(vgrad(row-5,row+5,'#ffd794','#e09639'),2,'#683214');
      const pieces=onPlate&&rest.length===1?[rest[0],rest[0],rest[0]]:
        onPlate&&rest.length&&rest.length<5?[rest[0],...rest.slice(1),rest[0]]:rest;
      const gap=Math.min(31,113/pieces.length);
      pieces.forEach((n,j)=>{
        ctx.save();ctx.translate(((pieces.length-1)/2-j)*gap,row+1.3*Math.sin(j*3+row));
        ctx.rotate(.19*Math.cos(2*j+row));
        const chicken=n===1;
        const raw=chicken&&!cooked&&townPicture(77);
        // Use a single mushroom, tofu cube or pepper on a mixed skewer.
        const cut=n<0?smallCuts[42+n]:null;
        const piece=cut&&townPicture(cut)?cut:42+n;
        // Grilled vegetables and fruit get char lines like the chicken art already has.
        if(cooked&&!chicken)blit(grillMarked(piece,gap+5,30),0,0,gap+5,30);
        else marketPic(raw?77:piece,0,0,gap+5,chicken?34:30);
        ctx.restore();
      });
    }
    ctx.restore();
  }
  ctx.restore();
}
// Centre of each wrapper, tilt and pinch group, from back to front.
const dumplingSeats=[
  [-30,-51,-.14,0],[30,-51,.14,2],
  [-49,-21,.23,0],[49,-21,-.23,2],[0,-32,.04,1],
  [0,-10,-.05,1]
];
const dishPieces=[[0,48],[49],[50,51],[52],[53,54],[55,60,61,62,35],[56,57,58],[71]];

// The painted foot of every supply is 37 units below its local origin.
// Keep the unscaled vessel in the cache. Both shelves use the same drawing.
const marketFoot=37, supplyFoot=48;
// The food, back rim and front lip are painted together, as in the
// bakery. Shared ingredients use their original Food Street pictures.
const bakerySupplies={
  11:'bowl_cherries',18:'ing_milk',24:'supply0',25:'pasta_bowl',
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
