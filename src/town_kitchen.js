/* Market illustrations share the Food Street loader. The first 48 sprites
   follow the menu in shop order. Ingredients also appear individually on
   order tickets so the picture on the shelf is the one the player taps. */
function marketPic(n,x,y,w,h){
  const a=ART['market'+n],transform=ctx.getTransform();
  const size=w*Math.hypot(transform.a,transform.b);
  let level=0;
  while(level+1<a.sizes.length && a.sizes[level+1].width>=size*.85)level++;
  ctx.drawImage(a.sizes[level],x-w/2,y-h/2,w,h);
  return true;
}
function marketFit(n,x,foot,w,h){
  const a=ART['market'+n],scale=Math.min(w/a.w,h/a.h);
  marketPic(n,x,foot-a.h*scale/2,a.w*scale,a.h*scale);
}
function marketIngredient(shop,i,x,y,k){
  const n=shop*6+i;
  if(!artOK('market'+n))return false;
  const a=ART['market'+n],s=k*Math.min(52/a.w,47/a.h);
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
const donutChip=new Path2D('M-5 1 Q-4 -1 0 -6 Q5 -2 5 2 Q0 6 -5 2Z');
// Dish origins share the same baseline, on counters and in menu previews.
function stallDish(shop,order,x,y,k=1,folds=3,grilling=false,onPlate=false){
  if(!artOK('market'+(shop*6),'market63','market'+(64+shop))||
    !order.every(i=>artOK('market'+(shop*6+i)))||
    !dishPieces[shop].every(n=>artOK('market'+n))){
    return simpleDish(shop,order,x,y,k,folds,grilling);
  }
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const [first,...rest]=order;
  const plate=()=>!onPlate&&marketPic(63,0,25,198,87);
  const item=(n,x,y,w,h)=>marketPic(shop*6+n,x,y,w,h);
  if(shop===0){
    plate();
    for(const [u,v] of [[0,-14],[-36,16],[36,16]]){
      ell(u,v+23,33,11,'#563b2933',0);
      if(!order.includes(1)){marketPic(0,u,v,67,48);continue;}
      marketPic(48,u,v,68,68);
      const fish=rest.filter(n=>n>1&&n!==5);
      fish.forEach((n,j)=>item(n,u+(j-(fish.length-1)/2)*17,v-19,fish.length>1?25:34,18));
      if(order.includes(5))item(5,u+9,v-14,19,10);
    }
  }else if(shop===1){
    marketPic(49,0,20,66,96);
    if(!onPlate&&k>0.9)coneStand(0,60,1);
    let top=-24;
    for(const n of rest){
      if(n<4){
        item(n,0,top,83,63);top-=32;
      }else if(n===4){
        ctx.beginPath();ctx.moveTo(-35,top+29);ctx.bezierCurveTo(-28,top-6,24,top-9,36,top+29);
        for(let j=3;j>=-3;j--)ctx.quadraticCurveTo(j*11,top+(j%2?56:32),j*11-5,top+29);
        fs(vgrad(top,top+38,'#a85732','#51221b'),2,'#642917');gloss(-12,top+12,9,3);
      }else item(5,7,top-3,39,37);
    }
  }else if(shop===2){
    plate();ell(0,29,70,22,'#723e292d',0);marketPic(first?51:50,0,-1,140,94);
    if(rest.includes(5)){
      for(const x of [-43,-21,16,45]){
        ctx.beginPath();ctx.moveTo(x,-30);ctx.quadraticCurveTo(x+11,0,x+3,12+Math.abs(x)%15);
        fs(null,7,'#b95713');line(x+2,-18,x+5,-2,2,'#ffce52');
      }
    }
    if(rest.includes(2))item(2,-25,-37,72,48);
    if(rest.includes(3))item(3,29,-29,67,47);
    if(rest.includes(4))item(4,4,-52,36,28);
  }else if(shop===3){
    // Keep the highlights and glass rim. Recolour only the drink inside.
    marketPic(52,0,-13,103,162);
    ctx.save();ctx.beginPath();ctx.moveTo(-44,-23);ctx.lineTo(-34,54);
    ctx.quadraticCurveTo(0,70,34,54);ctx.lineTo(44,-23);
    ctx.quadraticCurveTo(0,-34,-44,-23);ctx.clip();
    const flavor=onPlate&&rest.length ? rest[0] : order.at(-1),tint=foodTints[3][flavor];
    ctx.globalAlpha=flavor===1?0.25:0.89;
    ctx.fillStyle=vgrad(-28,65,shade(tint,0.48),shade(tint,-0.1));
    ctx.fillRect(-46,-36,92,106);ctx.globalAlpha=1;
    for(let j=0;j<42;j++)circ(29*Math.sin(7*j),-12+(j*13)%64,1+j%2,'#ffffff40',0);
    line(-34,-16,-26,41,6,'#ffffff88');ctx.restore();
    if(!onPlate)rest.forEach((n,j)=>item(n,(j-(rest.length-1)/2)*20,-26+(j%2)*6,27,25));
  }else if(shop===4){
    marketPic(first?53:54,0,-1,165,136);
    const spots=rest.length===1?[[0,-30]]:rest.length===2?[[-24,-29],[24,-29]]:
      [[-38,-24],[0,-42],[37,-24],[1,-9]];
    rest.forEach((n,j)=>{
      if(rest.length<=4)item(n,...spots[j],50,40);
      else item(n,(j%3-1)*38,-40+Math.floor(j/3)*28,39,31);
    });
  }else if(shop===5){
    plate();ell(0,25,72,26,'#723e292d',0);marketPic([55,61,60,62][order[1]||0],0,-6,145,111);
    for(const n of order.slice(2)){
      for(let j=0;j<15;j++){
        const a=(j+(n===5?0.5:0))*Math.PI*2/15;
        const u=Math.cos(a)*(43+j%3*5),v=Math.sin(a)*(31+j%3*3)-16;
        if(n===4)line(u-3,v-3,u+3,v+2,4,CONFETTI[j%CONFETTI.length]);
        else{
          ctx.save();ctx.translate(u,v);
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
        marketPic(57,0,-9,70,47);
        // Leave the back pleats visible on small order tickets.
        if(onPlate && y>-31)rest.slice(1).forEach((n,l)=>{
          const gap=Math.min(16,50/(rest.length-1));
          item(n,(l-(rest.length-2)/2)*gap,-12,16,12);
        });
      }else{
        marketPic(58,0,-2,63,37);
        rest.forEach((n,l)=>item(n,(l-(rest.length-1)/2)*Math.min(11,50/rest.length),-8+(l%2)*5,21,18));
      }
      ctx.restore();
    }
    // Cover the bottom of the wrappers with the near edge of the steamer.
    ctx.save();ctx.beginPath();ctx.moveTo(-85,-23);
    ctx.bezierCurveTo(-80,32,80,32,85,-23);
    ctx.lineTo(85,64);ctx.lineTo(-85,64);ctx.closePath();ctx.clip();
    marketPic(56,0,-4,188,144);ctx.restore();
  }else{
    if(grilling)marketPic(71,0,-1,216,138);else plate();
    ctx.save();ctx.translate(0,grilling?-27:21);ctx.rotate(-0.07);
    for(const row of [-14,14]){
      ell(0,row+6,Math.max(12,rest.length*16),12,'#73422833',0);
      line(-81,row,81,row,6,'#814423');line(-81,row-1,81,row-1,3,'#ffce78');
      const pieces=onPlate&&rest.length===1?[rest[0],rest[0],rest[0]]:
        onPlate&&rest.length&&rest.length<5?[rest[0],...rest.slice(1),rest[0]]:rest;
      const gap=Math.min(32,148/pieces.length);
      pieces.forEach((n,j)=>item(n,((pieces.length-1)/2-j)*gap,row,gap+6,32));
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
  basket:{id:72,height:78,rx:41,ry:18},
  bowl:{id:73,height:81,rx:43,ry:19},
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
    ell(0,-14,31,11,'#693f2a',3,INK);
    for(let j=-4;j<=4;j++){
      const x=j*3.9,y=-59+Math.abs(j)*2+(j%2)*3;
      line(x,-4,x*1.85,y,7,edge);
      line(x,-4,x*1.85,y,3.5,bamboo?'#ffdc88':'#a9da4c');
      if(!bamboo)line(x+2,-6,x*1.85+4,y+4,2,'#55913b');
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
  const rim=foot-height*.66;
  // Clip the lower part of the pile to the inside of the rim. Leave the
  // crown free so a berry or scoop can rise above the back of the vessel.
  ctx.save();ctx.beginPath();
  if(tray){
    ctx.moveTo(-51,-66);ctx.lineTo(-51,-19);ctx.lineTo(-42,9);
    ctx.lineTo(42,9);ctx.lineTo(51,-19);ctx.lineTo(51,-66);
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
        piece(j*(row?26:22),row?-4:-23+(j*j*5),35,37,(row ? .08 : -.09)+j*tilt);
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
