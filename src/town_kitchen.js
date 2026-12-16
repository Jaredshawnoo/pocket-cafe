// Slots 0-47 follow the stall menus. The shelf, plates, order tickets and
// Quick mode all use the same art, with a canvas fallback during loading.
const townAliases={6:49,24:0,30:55,40:26};
function townPicture(n){
  const key=n===18?'ing_milk':'town'+(townAliases[n]??n);
  return artOK(key)?ART[key]:null;
}
function marketPic(n,x,y,w,h){
  const a=townPicture(n)||ART['market'+n],transform=ctx.getTransform();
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
    line(-80,v,80,v,5,'#ac6038');
    p.stack.slice(1).forEach((n,j)=>marketPic(42+n,(p.stack.length-2)*16-j*32,v,35,25));
  }
  ctx.restore();
}
// Tint only the pink filling in the original glass. Blending the new
// flavour with its existing shading preserves the rim, reflections and straw.
function smoothieGlass(flavor){
  const art=townPicture(52);
  if(!art)return marketPic(52,0,-13,112,162);
  const glass=sprite('stationSmoothie'+flavor,112,162,()=>{
    ctx.drawImage(art.im,0,0,112,162);
    if(flavor===1)return;
    const {width,height}=ctx.canvas;
    const pixels=ctx.getImageData(0,0,width,height),p=pixels.data;
    const tint=foodTints[3][flavor].slice(1).match(/../g).map(v=>parseInt(v,16));
    for(let y=Math.floor(height*.34);y<height;y++)for(let x=0;x<width;x++){
      const i=(y*width+x)*4;
      if(!p[i+3]||p[i]<95||p[i]<=p[i+2])continue;
      const strength=clamp((p[i]-p[i+1])/58,0,1);
      const light=clamp((p[i+1]-91)/164,0,1),shadow=clamp(p[i]/234,0,1);
      for(let j=0;j<3;j++)p[i+j]=lerp(p[i+j],lerp(tint[j],255,light)*shadow,strength);
    }
    ctx.putImageData(pixels,0,0);
  });
  blit(glass,0,-13,112,162);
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
    for(const [u,v] of [[0,-23],[-37,11],[37,11]]){
      ell(u,v+27,33,10,'#563b2933',0);
      if(!order.includes(1)){marketPic(0,u,v,67,48);continue;}
      marketPic(48,u,v,70,66);
      const fish=rest.filter(n=>n>1&&n!==5);
      fish.forEach((n,j)=>{
        const gap=fish.length>1?19:0;
        item(n,u+(j-(fish.length-1)/2)*gap,v-17+j*2,fish.length>1?21:30,n===4?21:16);
      });
      if(order.includes(5))item(5,u+6,v-10,17,10);
    }
  }else if(shop===1){
    marketPic(49,0,21,68,94);
    if(!onPlate&&k>0.9)coneStand(0,60,1);
    let top=-27;
    for(const n of rest){
      if(n<4){
        item(n,0,top,88,69);top-=35;
      }else if(n===4&&townPicture(76)){
        marketPic(76,0,top+19,85,55);
      }else if(n===4){
        ctx.beginPath();ctx.moveTo(-35,top+29);ctx.bezierCurveTo(-28,top-6,24,top-9,36,top+29);
        for(let j=3;j>=-3;j--)ctx.quadraticCurveTo(j*11,top+(j%2?56:32),j*11-5,top+29);
        fs(vgrad(top,top+38,'#a85732','#51221b'),2,'#642917');gloss(-12,top+12,9,3);
      }else item(5,5,top-6,41,36);
    }
  }else if(shop===2){
    plate();ell(0,29,70,22,'#723e292d',0);marketPic(first?51:50,0,-7,144,106);
    if(rest.includes(5)){
      const syrup=new Path2D('M-57 -34 C-63 -53 -14 -60 22 -53 Q68 -47 56 -24 Q49 -20 49 -10 C49 -1 39 4 39 -8 Q39 -20 29 -18 Q22 -14 22 1 C22 18 9 16 10 4 Q12 -13 2 -13 L-20 -15 C-31 -15 -20 5 -32 3 Q-38 3 -38 -15 Q-38 -23 -47 -23 Q-58 -24 -57 -34Z');
      ctx.fillStyle=vgrad(-54,12,'#ffb539e8','#bf480bea');ctx.fill(syrup);
      ctx.lineWidth=2;ctx.strokeStyle='#984216';ctx.stroke(syrup);
      line(14,-7,14,5,3,'#ffe284');gloss(-34,-42,11,4);
    }
    if(rest.includes(2))item(2,-24,-40,76,52);
    if(rest.includes(3))item(3,30,-32,64,50);
    if(rest.includes(4))item(4,4,-58,36,27);
  }else if(shop===3){
    smoothieGlass(onPlate&&rest.length ? rest[0] : order.at(-1));
    if(!onPlate)rest.forEach((n,j)=>item(n,(j-(rest.length-1)/2)*20,-23+(j%2)*6,26,24));
  }else if(shop===4){
    marketPic(first?53:54,0,-1,170,136);
    const spots=rest.length===1?[[0,-30]]:rest.length===2?[[-24,-29],[24,-29]]:
      [[-39,-21],[-11,-39],[34,-27],[5,-10]];
    rest.forEach((n,j)=>{
      const [u,v]=rest.length<=4?spots[j]:[(j%3-1)*38,-40+Math.floor(j/3)*28];
      ell(u,v+11,19,6,'#74361844',0);
      item(n,u,v,rest.length<=4?44:36,rest.length<=4?37:30);
    });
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
        // Leave the back pleats visible on small order tickets.
        if(onPlate && y>-31)rest.slice(1).forEach((n,l)=>{
          const gap=Math.min(16,50/(rest.length-1));
          const x=(l-(rest.length-2)/2)*gap;
          if(n===3&&townPicture(78))marketPic(78,x,-12,11,9);
          else item(n,x,-12,16,12);
        });
      }else{
        marketPic(58,0,-2,63,37);
        rest.forEach((n,l)=>item(n,(l-(rest.length-1)/2)*Math.min(11,50/rest.length),-8+(l%2)*5,21,18));
      }
      ctx.restore();
    }
    // Cover the bottom of the wrappers with the near edge of the steamer.
    ctx.save();ctx.beginPath();ctx.moveTo(-85,-23);
    ctx.bezierCurveTo(-80,30,80,30,85,-23);
    ctx.lineTo(85,64);ctx.lineTo(-85,64);ctx.closePath();ctx.clip();
    marketPic(56,0,-4,188,144);ctx.restore();
  }else{
    if(grilling)marketPic(71,0,-1,216,138);else plate();
    ctx.save();ctx.translate(0,grilling?-27:21);ctx.rotate(-0.07);
    for(const row of [-14,14]){
      ell(0,row+6,Math.max(12,rest.length*16),12,'#73422833',0);
      line(-83,row,82,row,6,'#683214');line(-83,row-1,82,row-1,3,'#ffc96a');
      rr(71,row-5,17,10,4);fs(vgrad(row-5,row+5,'#ffd794','#e09639'),2,'#683214');
      const pieces=onPlate&&rest.length===1?[rest[0],rest[0],rest[0]]:
        onPlate&&rest.length&&rest.length<5?[rest[0],...rest.slice(1),rest[0]]:rest;
      const gap=Math.min(32,148/pieces.length);
      pieces.forEach((n,j)=>{
        ctx.save();ctx.translate(((pieces.length-1)/2-j)*gap,row+1.3*Math.sin(j*3+row));
        ctx.rotate(.19*Math.cos(2*j+row));
        const chicken=n===1;
        const raw=chicken&&!cooked&&townPicture(77);
        marketPic(raw?77:42+n,0,0,gap+8,chicken?36:32);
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
  [0,-5,-.05,1]
];
const dishPieces=[[0,48],[49],[50,51],[52],[53,54],[55,60,61,62,35],[56,57,58],[71]];

// The painted foot of every supply is 37 units below its local origin.
// Keep the unscaled vessel in the cache. Both shelves use the same drawing.
const marketFoot=37, supplyFoot=48;
const bakerySupplies={11:'bowl_cherries',18:'ing_milk',34:'jar_sprinkles',35:'ing_choc'};
const marketVessels={
  basket:{id:72,height:80,rx:43,ry:22},
  bowl:{id:73,height:80,rx:44,ry:14},
  tray:{id:74,height:63}
};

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
  if(!artOK('market'+n,'market72','market73','market74','market75'))return simpleBin(shop,i,x,y,lit);
  if(lit){circ(x,y-11,57,'#fff7b2aa',5,'#ffcf39');starIcon(x+43,y-55,14,true);}
  blit(districtBin(n),x,y+marketFoot-supplyFoot,120,120);
}

function drawMarketSupply(n){
  const foot=marketFoot;
  const piece=(x,y,w,h,a=0)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    marketPic(n,0,0,w,h);ctx.restore();
  };
  if(bakerySupplies[n]&&artOK(bakerySupplies[n])){
    picFit(bakerySupplies[n],0,foot,98,103);
    return;
  }
  // A tall crock gives long ingredients a stable foot and a clear silhouette.
  if(n===42||n===39){
    const bamboo=n===42,edge=bamboo?'#83512b':'#446735';
    if(townPicture(79))marketPic(79,0,4,67,66);
    if(!townPicture(79))ell(0,-14,31,11,'#693f2a',3,INK);
    for(let j=-4;j<=4;j++){
      const x=j*3.9,y=-59+Math.abs(j)*2+(j%2)*3;
      line(x,-4,x*1.85,y,7,edge);
      line(x,-4,x*1.85,y,3.5,bamboo?'#ffdc88':'#a9da4c');
      if(!bamboo)line(x+2,-6,x*1.85+4,y+4,2,'#55913b');
    }
    if(townPicture(79)){
      ctx.save();ctx.beginPath();ctx.moveTo(-38,-21);ctx.quadraticCurveTo(0,5,38,-21);
      ctx.lineTo(38,38);ctx.lineTo(-38,38);ctx.closePath();ctx.clip();
      marketPic(79,0,4,67,66);ctx.restore();
      return;
    }
    ctx.beginPath();ctx.moveTo(-31,-14);ctx.bezierCurveTo(-23,-3,23,-3,31,-14);
    ctx.lineTo(26,28);ctx.bezierCurveTo(23,39,-23,39,-26,28);ctx.closePath();
    fs(glow(-2,2,37,bamboo?'#f39955':'#67c8b5'),3,INK);
    for(const y of [-11,25]){
      ctx.beginPath();ctx.moveTo(-27,y);ctx.quadraticCurveTo(0,y+13,27,y);fs(null,4,'#fff0bd');
    }
    line(-20,3,-18,17,4,'#ffffff99');
    return;
  }
  if(n===5||n===23){
    // Glass jar with a rounded shoulder, coloured lid and reflected window.
    const edge='#584034',col=n===5?'#f2b956':'#9281d9';
    rr(-34,-42,68,78,15);fs(vgrad(-42,36,'#fffdf6','#b2cad4'),3,edge);
    ctx.save();rr(-30,-39,60,70,12);ctx.clip();
    ctx.fillStyle=n===5?'#cc863d':'#504580';ctx.fillRect(-30,-28,60,61);
    for(let j=0;j<4;j++)for(const x of [-18,16])piece(x+(j%2?4:-3),15-j*14,37,34,j%2?.13:-.16);
    ctx.restore();
    rr(-31,-60,62,20,8);fs(glow(-3,-51,36,col),3,edge);
    line(-23,-54,5,-54,3,'#ffffffb0');
    line(-24,-25,-24,15,5,'#ffffffad');line(-16,-17,-16,-9,3,'#fff9');
    return;
  }
  if([6,10,17,18].includes(n)){
    marketFit(n,0,foot,n===6?78:81,103);
    if(n===6)coneStand(0,28,1);
    return;
  }
  if([1,2,12,13,14,15,16,30,36,40,46].includes(n)){
    marketPic(75,0,13,102,49);
    ell(0,8,40,13,'#6733155c',0);
    switch(n){
      case 1:
        for(let j=0;j<4;j++)piece(0,-j*6,80,46,(j-1)*.07);
        break;
      case 2:
        for(let j=0;j<4;j++)piece(13*j-20,-20+j*8,56,40,-.19);
        break;
      case 12: case 13: case 30:
        for(let j=0;j<(n===30?2:3);j++)piece(0,-5-j*(n===30?21:14),86,n===30?61:49);
        break;
      case 14:piece(-6,-18,76,55,-.2);piece(6,0,79,51,.09);break;
      case 15:piece(-6,-17,78,55,-.04);piece(4,0,78,51,.1);break;
      case 16:piece(-12,-17,57,48,-.12);piece(11,-1,60,44,.1);break;
      case 36:piece(0,-17,90,83);break;
      case 40:
        piece(-12,-4,65,50,-.45);piece(13,-7,62,51,.32);piece(-1,-15,62,50,.18);break;
      case 46:
        piece(-14,-5,58,46,-.08);piece(14,0,58,47,.12);piece(-3,-22,53,42);break;
    }
    return;
  }
  const basket=[3,11,19,20,21,27,37,41].includes(n);
  const tray=[7,8,9,28,38,43,44,45,47].includes(n);
  const {id,height,rx,ry}=marketVessels[basket?'basket':tray?'tray':'bowl'];
  const vessel=()=>marketPic(id,0,foot-height/2,104,height);
  vessel();
  const rim=foot-height*(basket ? .63 : .68);
  // Clip the lower part of the pile to the inside of the rim. Leave the
  // crown free so a berry or scoop can rise above the back of the vessel.
  ctx.save();ctx.beginPath();
  if(tray){
    ctx.moveTo(-51,-66);ctx.lineTo(-51,-19);ctx.lineTo(-42,19);
    ctx.lineTo(42,19);ctx.lineTo(51,-19);ctx.lineTo(51,-66);
  }else{
    ctx.moveTo(-52,-67);ctx.lineTo(-rx,rim);
    ctx.ellipse(0,rim,rx,ry,0,Math.PI,0,true);ctx.lineTo(52,-67);
  }
  ctx.closePath();ctx.clip();
  if(tray){
    if(n>=7&&n<=9){
      for(const x of [-16,16])piece(x,-28,41,40);
      for(const x of [-23,0,23])piece(x,-6,39,41);
    }else if(n===28){
      piece(0,-21,70,49);piece(0,-3,78,50);
    }else{
      for(const row of [0,1])for(let j=-1;j<=1;j++){
        const tilt=n===38||n===43 ? .24 : .09;
        piece(j*(row?26:22),row?2:-19+(j*j*5),35,39,(row ? .08 : -.09)+j*tilt);
      }
    }
  }else if(n===37){
    piece(0,-21,87,92,-.06);
  }else if([4,19,27,41].includes(n)){
    piece(0,-36,43,45);
    piece(-22,-16,43,44,-.25);piece(22,-16,43,44,.26);piece(0,-9,43,42);
  }else if(n===3||n===21){
    for(let j=0;j<3;j++)piece((j-1)*12,-31+11*j,60,n===3?46:50,(j-1)*.21);
  }else if(n===22||n===26||n===29){
    piece(-9,-30,61,48,-.17);piece(11,-17,62,47,.19);piece(-10,-7,57,41);
  }else{
    const tall=n>=31&&n<=33;
    piece(0,tall?-22:-23,88,tall?84:72);
  }
  ctx.restore();
}
