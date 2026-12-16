/* Market illustrations share the Food Street loader. The first 48 sprites
   follow the menu in shop order. Ingredients also appear individually on
   order tickets so the picture on the shelf is the one the player taps. */
function marketPic(n,x,y,w,h){
  const a=ART['market'+n],size=w*RS;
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
    if(!onPlate&&k>0.9)coneStand(0,67,1);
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
    const flavor=order.at(-1),tint=foodTints[3][flavor];
    ctx.globalAlpha=flavor===1?0.25:0.89;
    ctx.fillStyle=vgrad(-28,65,shade(tint,0.48),shade(tint,-0.1));
    ctx.fillRect(-46,-36,92,106);ctx.globalAlpha=1;
    for(let j=0;j<42;j++)circ(29*Math.sin(7*j),-12+(j*13)%64,1+j%2,'#ffffff40',0);
    line(-34,-16,-26,41,6,'#ffffff88');ctx.restore();
    rest.forEach((n,j)=>item(n,-34+19*j,-26+(j%2)*6,27,25));
  }else if(shop===4){
    marketPic(first?53:54,0,-1,165,136);
    const spots=[[-38,-24],[0,-42],[37,-24],[1,-9]];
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
    // Each pinch seals one wrapper. The open ones still show the chosen filling.
    [[0,-38],[-36,-9],[36,-9]].forEach(([u,v],j)=>{
      ell(u,v+5,35,12,'#723e2944',0);
      if(j<folds){
        marketPic(57,u,v-8,76,45);
        if(onPlate)rest.slice(1).forEach((n,l)=>item(n,u+(l-(rest.length-2)/2)*Math.min(18,60/(rest.length-1)),v-17,19,13));
        return;
      }
      marketPic(58,u,v,71,38);
      rest.forEach((n,l)=>item(n,u+(l-(rest.length-1)/2)*Math.min(12,56/rest.length),v-5+(l%2)*5,23,19));
    });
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
      const pieces=onPlate&&rest.length&&rest.length<5?[rest[0],...rest.slice(1),rest[0]]:rest;
      const gap=Math.min(32,148/pieces.length);
      pieces.forEach((n,j)=>item(n,((pieces.length-1)/2-j)*gap,row,gap+6,32));
    }
    ctx.restore();
  }
  ctx.restore();
}
const dishPieces=[[0,48],[49],[50,51],[52],[53,54],[55,60,61,62,35],[56,57,58],[71]];

// All feet share the same prep board. Food is positioned relative to the
// inside of each vessel, with its actual painted front lip drawn last.
const marketVessels={
  basket:{id:72,height:67,side:-11,front:5},
  bowl:{id:73,height:67,side:-12,front:4},
  tray:{id:74,height:49,side:14,front:16}
};
function marketBin(shop,i,x,y,lit){
  const n=shop*6+i;
  if(!artOK('market'+n,'market72','market73','market74','market75'))return simpleBin(shop,i,x,y,lit);
  ctx.save();ctx.translate(x,y);
  if(lit){circ(0,-7,57,'#fff7b2aa',5,'#ffcf39');starIcon(43,-48,14,true);}
  const shadow=(u,v,r,h)=>ell(u,v,r,h,'#60321938',0);
  const piece=(u,v,w,h,angle=0)=>{
    ctx.save();ctx.translate(u,v);ctx.rotate(angle);
    marketPic(n,0,0,w,h);ctx.restore();
  };
  if([6,10,17,18].includes(n)){
    shadow(0,37,n===10?26:33,5);
    marketFit(n,0,37,84,89);
    if(n===6)coneStand(0,34,1);
  }else if([1,2,12,13,14,15,16,30,36,39,40,42,46].includes(n)){
    shadow(0,35,49,7);
    marketPic(75,0,17,102,44);
    const flat=n===42||n===39;
    shadow(0,flat?14:16,flat?36:40,flat?6:8);
    ctx.translate(0,4);
    switch(n){
      case 1: // layered nori
        for(let j=0;j<3;j++)piece(0,4-j*5,77,38,(j-1)*0.07);
        break;
      case 2: for(let j=0;j<3;j++)piece(j*15-15,-6+j*6,55,32,-0.18);break;
      case 12: case 13: case 30:
        for(let j=0;j<2;j++)piece(0,-j*15,83,42);
        break;
      case 14: piece(0,1,87,46);break;
      case 15: piece(-4,-6,74,37);piece(5,6,74,34);break;
      case 16: piece(-12,-3,61,37);piece(10,5,57,34);break;
      case 36: piece(0,-4,84,54);break;
      case 39: piece(0,2,80,41);break;
      case 40: case 46:
        piece(-11,-7,61,37);piece(10,5,62,36);break;
      case 42: piece(0,5,85,32,0.22);break;
    }
  }else{
    const basket=[3,11,19,20,21,23,27,37,41].includes(n);
    const tray=[7,8,9,28,38,43,44,45,47].includes(n);
    const {id,height,side,front}=marketVessels[basket?'basket':tray?'tray':'bowl'];
    const vessel=()=>marketPic(id,0,37-height/2,103,height);
    shadow(0,36,tray?46:37,6);
    vessel();
    shadow(0,front-6,40,tray?7:11);
    if(tray){
      // Rows of small portions rest inside the tapered corners of the pan.
      if(n>=7&&n<=9){
        for(const u of [-24,0,24])piece(u,-5,34,31);
        for(const u of [-26,0,26])piece(u,5,35,31);
      }else if(n===28){
        piece(0,-6,65,38);piece(0,7,77,42);
      }else{
        for(const row of [0,1])for(let j=-1;j<=1;j++){
          piece(j*(row?27:24),row?6:-6,33,32,(row?0.08:-0.09)+j*(n===38||n===43?0.19:0.06));
        }
      }
    }else if(n===37){
      piece(0,-14,73,63,-0.06);
    }else if([4,19,27,41].includes(n)){
      piece(0,-21,40,38);
      piece(-22,-9,38,39,-0.23);piece(22,-9,38,39,0.26);piece(0,-4,39,37);
    }else if(n===3||n===21){
      for(let j=0;j<3;j++)piece((j-1)*12,-18+7*j,56,n===3?32:36,(j-1)*0.14);
    }else if(n===11){
      piece(-12,-12,50,53,-0.22);piece(13,-13,53,55,0.17);
    }else if(n===22||n===23||n===26||n===29){
      piece(-9,-17,56,37,-0.19);piece(11,-7,57,37,0.19);piece(-9,-1,50,29);
    }else{
      const tall=n>=31&&n<=33;
      piece(0,tall?-16:-13,80,tall?60:50);
    }
    ctx.save();ctx.beginPath();ctx.moveTo(-50,side);
    ctx.quadraticCurveTo(0,2*front-side,50,side);ctx.lineTo(54,39);ctx.lineTo(-54,39);ctx.closePath();ctx.clip();
    vessel();ctx.restore();
  }
  ctx.restore();
}
