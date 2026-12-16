/* Market illustrations share the Food Street loader. The first 48 sprites
   follow the menu in shop order. Ingredients also appear individually on
   order tickets so the picture on the shelf is the one the player taps. */
function marketPic(n,x,y,w,h){
  return pic('market'+n,x,y,w,h);
}
function marketFit(n,x,foot,w,h){
  picFit('market'+n,x,foot,w,h);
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
// Dish origins share the same baseline, on counters and in menu previews.
function stallDish(shop,order,x,y,k=1,folds=3,grilling=false){
  if(!artOK('market'+(shop*6),'market63','market'+(64+shop))||
    !order.every(i=>artOK('market'+(shop*6+i)))||
    !dishPieces[shop].every(n=>artOK('market'+n))){
    return simpleDish(shop,order,x,y,k,folds,grilling);
  }
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const [first,...rest]=order;
  const plate=()=>marketPic(63,0,25,198,87);
  const item=(n,x,y,w,h)=>marketPic(shop*6+n,x,y,w,h);
  if(shop===0){
    plate();
    for(const [u,v] of [[0,-20],[-37,20],[37,20]]){
      if(!order.includes(1)){marketPic(0,u,v,67,48);continue;}
      marketPic(48,u,v,68,68);
      const fish=rest.filter(n=>n>1&&n!==5);
      fish.forEach((n,j)=>item(n,u+(j-(fish.length-1)/2)*17,v-19,fish.length>1?25:34,18));
      if(order.includes(5))item(5,u+9,v-14,19,10);
    }
  }else if(shop===1){
    marketPic(49,0,20,66,96);
    if(k>0.9)coneStand(0,67,1);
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
    plate();marketPic(first?51:50,0,-1,140,94);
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
    const flavor=order.at(-1),tint=foodTints[3][flavor];
    ctx.globalAlpha=flavor===1?0.25:0.89;
    ctx.fillStyle=vgrad(-28,65,shade(tint,0.48),shade(tint,-0.1));
    ctx.fillRect(-46,-36,92,106);ctx.globalAlpha=1;
    for(let j=0;j<42;j++)circ(29*Math.sin(7*j),-12+(j*13)%64,1+j%2,'#ffffff40',0);
    line(-34,-16,-26,41,6,'#ffffff88');ctx.restore();
    rest.forEach((n,j)=>item(n,-34+19*j,-26+(j%2)*6,27,25));
  }else if(shop===4){
    marketPic(first?53:54,0,-1,165,136);
    const spots=[[-41,-31],[0,-47],[39,-30],[1,-16]];
    rest.forEach((n,j)=>item(n,...spots[j],50,40));
  }else if(shop===5){
    plate();marketPic([55,61,60,62][order[1]||0],0,-6,145,111);
    for(const n of order.slice(2)){
      for(let j=0;j<15;j++){
        const a=(j+(n===5?0.5:0))*Math.PI*2/15;
        const u=Math.cos(a)*(43+j%3*5),v=Math.sin(a)*(31+j%3*3)-16;
        if(n===4)line(u-3,v-3,u+3,v+2,4,CONFETTI[j%CONFETTI.length]);
        else marketPic(35,u,v,13,10);
      }
    }
  }else if(shop===6){
    marketPic(56,0,-4,188,144);
    // Each pinch seals one wrapper. The open ones still show the chosen filling.
    [[0,-40],[-38,-9],[38,-9]].forEach(([u,v],j)=>{
      if(j<folds){marketPic(57,u,v-8,76,45);return;}
      marketPic(58,u,v,71,38);
      rest.forEach((n,l)=>item(n,u+(l-(rest.length-1)/2)*12,v-5+(l%2)*5,23,19));
    });
  }else{
    if(grilling)marketPic(71,0,-1,216,138);else plate();
    ctx.save();ctx.translate(0,grilling?-27:21);ctx.rotate(-0.07);
    for(const row of [-14,14]){
      line(-81,row,81,row,6,'#814423');line(-81,row-1,81,row-1,3,'#ffce78');
      rest.forEach((n,j)=>item(n,(rest.length-1)*16-j*32,row,38,32));
    }
    ctx.restore();
  }
  ctx.restore();
}
const dishPieces=[[0,48],[49],[50,51],[52],[53,54],[55,60,61,62,35],[56,57,58],[71]];

// Position ingredients behind the lip of a container, then redraw the lip
// over them. Bottles and stacks stand directly on the wooden prep board.
function marketBin(shop,i,x,y,lit){
  const n=shop*6+i;
  if(!artOK('market'+n,'market72','market73','market74','market75'))return simpleBin(shop,i,x,y,lit);
  ctx.save();ctx.translate(x,y);
  if(lit){circ(0,-7,57,'#fff7b2aa',5,'#ffcf39');starIcon(43,-48,14,true);}
  ell(0,35,50,8,'#73422836',0);
  if([10,17,18,37,42,6].includes(n)){
    marketFit(n,0,37,91,98);
    if(n===6)coneStand(0,37,1);
  }else if([1,2,12,13,15,16,30,36,39,40,46].includes(n)){
    marketPic(75,0,17,102,44);
    marketFit(n,0,22,85,76);
  }else{
    const basket=[3,11,19,20,21,23,27,41].includes(n);
    const tray=[7,8,9,28,38,43,44,45,47].includes(n);
    const bin=basket?72:tray?74:73;
    const h=tray?49:67;
    const container=()=>marketPic(bin,0,37-h/2,103,h);
    container();
    const many=[4,7,8,9,19,27,38,41,43,44,45,47].includes(n);
    if(many){
      for(const [u,v] of [[-21,4],[20,4],[0,-10]])marketFit(n,u,v+(tray?11:1),47,46);
    }else marketFit(n,0,6,82,67);
    ctx.save();ctx.beginPath();ctx.moveTo(-54,tray?12:-12);
    ctx.quadraticCurveTo(0,tray?18:19,54,tray?12:-12);ctx.lineTo(54,40);ctx.lineTo(-54,40);ctx.closePath();ctx.clip();
    container();ctx.restore();
  }
  ctx.restore();
}
