/* District kitchens: an order is a stack of ingredient IDs, bottom first. */
const stalls=[
 ['Sushi Cove','Roll',['Rice','Nori','Salmon','Avocado','Shrimp','Sesame'],['White grains','Seaweed wrap','Pink fish','Green slices','Curled seafood','Tiny seeds'],[0,1,2,3]],
 ['Sundae Bay','Scoop',['Cone','Vanilla','Berry','Mint','Fudge','Cherry'],['Crunchy base','Creamy white','Pink scoop','Cool green','Dark drizzle','Red fruit'],[0,1,2,5]],
 ['Sunrise Diner','Griddle',['Pancake','Waffle','Egg','Bacon','Butter','Syrup'],['Round stack','Golden grid','Sunny side','Crispy strips','Yellow pat','Maple drizzle'],[0,2,3,4]],
 ['Smoothie Bar','Blend',['Milk','Berry','Mango','Kiwi','Banana','Blueberry'],['Creamy white','Red fruit','Orange cubes','Green wheels','Yellow slices','Blue fruit'],[0,1,2,5]],
 ['Wok Express','Stir-fry',['Rice','Noodles','Carrot','Broccoli','Tofu','Pepper'],['White grains','Long curls','Orange slices','Green trees','Bean curd','Red strips'],[1,2,3,4]],
 ['Donut Dock','Glaze',['Ring','Cocoa','Berry','Lemon','Sprinkles','Chips'],['Golden circle','Dark icing','Pink icing','Yellow icing','Rainbow dots','Chocolate bits'],[0,2,4,5]],
 ['Dumpling Den','Steam',['Wrapper','Cabbage','Shrimp','Chives','Carrot','Mushroom'],['Round dough','Leafy green','Curled seafood','Green stems','Orange slices','Brown cap'],[0,1,2,3]],
 ['Skewer Shack','Grill',['Stick','Chicken','Pepper','Onion','Pineapple','Zucchini'],['Bamboo rod','Golden bites','Red strips','Purple layers','Yellow fruit','Green rounds'],[0,1,2,3,5]]
].map(([name,verb,foods,hints,sample],i)=>({name,verb,foods,hints,sample,col:districtColours[i]}));
const foodTints=[
 ['#fff7e6','#375548','#f88966','#a5c44a','#fbaa6f','#dab16d'],
 ['#dda455','#fff2ce','#fa91ac','#82dcbf','#753f2e','#e24549'],
 ['#f8b35a','#eaa043','#fffbea','#d9674e','#ffda49','#bd6a22'],
 ['#fff5d8','#ef6283','#ffad37','#8fc944','#ffdd64','#767ccc'],
 ['#fff9e0','#f7c254','#ff8c37','#5cbb52','#ffdf9f','#d6493d'],
 ['#edaa52','#864535','#f993af','#fdda47','#e06393','#573129'],
 ['#fff1ca','#98ce6f','#ffa078','#339860','#ff8c37','#b67b54'],
 ['#e7b777','#e69149','#e54d42','#bd74b0','#ffce3d','#60a950']
];
function simpleIngredient(shop,i,x,y,k=1){
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const col=foodTints[shop][i],edge=shade(col,-0.53);
  if(shop===6){
    if(!i){ell(0,0,26,19,col,2,edge);ell(0,0,20,14,null,1,'#dca967');}
    if(i===1)for(const a of [-0.65,0,0.65]){
      ctx.save();ctx.rotate(a);ell(0,-3,11,18,col,2,edge);line(0,-11,0,15,3,'#eaffbf');ctx.restore();
    }
    if(i===4)townIngredient(4,2,0,0);
    if(i===2){
      for(const [w,c] of [[20,'#a4492c'],[15,'#ff9866']]){
        ctx.beginPath();ctx.arc(0,0,13,-1.35,3.2);fs(null,w,c);
      }
      for(let j=0;j<4;j++){
        const a=-0.7+j*1.02;
        line(7*Math.cos(a),7*Math.sin(a),19*Math.cos(a),19*Math.sin(a),3,'#fff0c8');
      }
      for(const dx of [-5,4])ell(-13+dx,-6,5,7,'#ea603c',2,'#a4492c');
      gloss(5,-15,4,2);
    }
    if(i===3)for(let j=-1;j<=1;j++){
      const u=j*12;
      line(u-8,13,u+7,-13,11,edge);
      line(u-8,13,u+7,-13,7,j?'#56b85a':'#8cd959');
      ell(u+7,-13,5,4,'#d7f195',1.5,edge);
      ell(u+7,-13,2,1.6,edge,0);
    }
    if(i===5){rr(-8,-4,16,23,5);fs('#fff1ce',2,edge);ell(0,-6,21,14,glow(0,-6,20,col),2,edge);gloss(-8,-11,6,3);}
  }else if(shop===7){
    if(!i){line(-23,13,23,-13,7,edge);line(-23,12,23,-14,4,col);}
    else if(i===5){ell(0,4,20,17,edge,2,edge);ell(0,-2,20,17,'#cae984',4,col);for(let j=-1;j<=1;j++)ell(j*8,-2,2,5,'#fffac5',0);}
    else{
      ctx.rotate(-0.18);
      const radius=i===3?15:i===2?12:8;
      rr(-19,-15,38,34,radius);fs(edge,0);
      rr(-19,-19,38,33,radius);fs(glow(0,0,24,col),2.5,edge);
      line(-10,-15,5,-15,2.5,shade(col,0.6));
      if(i===3)for(let j=-1;j<=1;j++){ctx.beginPath();ctx.arc(-14,-15,12+7*(j+1),0.1,1.5);fs(null,3,'#ffe5ff');}
      else if(i===1)for(let j=-1;j<=1;j++)line(j*10-4,-12,j*10+4,7,4,'#ac5228');
      else gloss(-7,-10,7,3);
    }
  }else if(shop===4&&i===2){for(const u of [-14,0,14]){ell(u,0,10,16,col,2,edge);ell(u,0,5,10,'#ffb64c',0);}}
  else if(shop===4&&i===4){for(const u of [-12,9]){rr(u-11,u/2-12,22,24,3);fs('#ffe6ac',2,edge);line(u-7,u/2-7,u+8,u/2-7,3,'#fffae1');}}
  else if(shop===4&&i===5){for(const j of [-1,0,1]){ctx.beginPath();ctx.arc(j*10+1,-7,18,0.3,2.3);fs(null,6,col);}}
  else if(shop===2&&i===4){rr(-18,-10,36,22,4);fs(col,2,edge);line(-15,-7,13,-7,5,'#fffad8');}
  else if(shop===2&&i===5){for(const j of [-10,0,10]){ctx.beginPath();ctx.moveTo(-23,j+4);ctx.bezierCurveTo(-8,j-12,8,j+12,23,j-4);fs(null,6,col);}}
  else if(shop===3&&i===3){circ(0,0,20,col,3,edge);circ(0,0,9,'#eeffa2',0);for(let j=0;j<10;j++){ctx.rotate(Math.PI/5);ell(0,11,1.5,3,'#664544',0);}}
  else if(shop===3&&i===4){for(const u of [-12,0,12]){ell(u,u/3,10,14,col,2,edge);circ(u,u/3,3,edge,0);}}
  else if(shop===0 && i===2){rr(-26,-13,52,26,8);fs(col,2,edge);for(let j=-2;j<2;j++)line(j*11,-11,j*11+9,11,3,'#ffe7cd');}
  else if(shop===0&&i===1){rr(-23,-18,46,36,2);fs(col,2,edge);for(let n=-14;n<15;n+=7)line(n,-15,n,15,2,'#55846a');}
  else if(shop===0&&i===4){ctx.beginPath();ctx.arc(0,1,14,0,Math.PI*1.58);fs(null,12,col);for(let j=0;j<4;j++){ctx.rotate(1.1);line(9,0,19,0,2,'#fff');}}
  else if(shop===1&&!i){ctx.beginPath();ctx.moveTo(-20,-18);ctx.lineTo(20,-18);ctx.lineTo(0,22);ctx.closePath();fs(col,2,edge);for(let n=0;n<3;n++)line(-14+n*4,-10+8*n,14-n*4,-10+8*n,2,edge);}
  else if(shop===1&&i===5)emblem(collections[0],0,0,22);
  else if(shop===2&&i===2){ell(0,0,25,18,col,2,edge);circ(1,-2,11,'#ffc524',2,'#bc6f14');}
  else if(shop===2&&i<2){ell(0,0,27,18,col,2,edge);if(i)for(let n=-1;n<=1;n++){line(n*12,-14,n*12,14,2,edge);line(-21,n*9,21,n*9,2,edge);}}
  else if(shop===2&&i===3){for(const j of [-7,7]){line(-21,j+4,21,j-4,11,col);line(-20,j+1,20,j-7,3,'#ffc89a');}}
  else if(shop===4&&i===1)for(let j=-2;j<=2;j++){ctx.beginPath();ctx.moveTo(-22,j*7);ctx.bezierCurveTo(-10,j*7-19,10,j*7+19,22,j*7);fs(null,5,col);}
  else if(shop===4&&i===3){line(0,16,0,-4,10,col);for(const j of [-1,0,1])circ(11*j,-12+Math.abs(j)*8,10,col,2,edge);}
  else if(shop===5&&!i){ell(0,0,23,15,null,14,col);ell(0,0,30,22,null,2,edge);}
  else if(shop===5&&i>=4 || shop===0&&i===5){
    for(let j=0;j<14;j++)line(-18+j*7%37,-12+j*13%26,-14+j*7%37,-10+j*13%26,4,shop===5&&i===4?CONFETTI[j%CONFETTI.length]:col);
  }else{
    for(const j of [-1,1,0]){const u=j*13,v=j?5:-6;circ(u,v,12,glow(u-4,v-4,13,col),2,edge);gloss(u-3,v-4,3,2);}
  }
  ctx.restore();
}
function simpleDish(shop,order,x,y,k=1,folds=3,grilling=false){
  const colors=foodTints[shop],base='#985338';
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  ell(0,49,96,19,'#75432e28',0);
  if(grilling){
    rr(-102,-56,204,125,20);fs(vgrad(43,68,'#ffab62','#d55737'),4,'#813e2b');
    rr(-102,-71,204,122,19);fs(vgrad(-71,51,'#cec7bc','#827274'),3,'#69483d');
    rr(-94,-64,188,108,14);fs('#4d3b3c',3,'#382732');
    for(const x of [-49,0,49]){
      circ(x,59,8,glow(x,57,8,'#ffda5e'),2,'#854626');line(x,55,x,60,2,'#683918');
    }
    ctx.save();rr(-94,-64,188,108,14);ctx.clip();
    for(let j=-4;j<=4;j++){
      line(j*19,-45,j*19,49,11,'#df6437');
      line(j*19,-34,j*19,38,5,'#ffc568');
    }
    for(let j=-3;j<=3;j++)line(-89,j*17,89,j*17,7,'#352f38');
    ctx.restore();
  }else if(shop!==3&&shop!==1){ell(0,39,101,31,'#d2e5ee',3,'#587184');ell(0,33,101,32,'#fffdf6',3,'#729bad');ell(0,33,83,23,'#edf7fb',2,'#cadfe5');}
  if(shop===6){
    ell(0,17,87,45,vgrad(22,62,'#ffda88','#da8845'),4,base);
    for(let j=-3;j<=3;j++){
      const h=43*Math.sqrt(1-(j/4)**2);
      line(j*21,h,j*21,h+16,2,'#be733c');
      line(j*21+3,h,j*21+3,h+15,2,'#ffdb96');
    }
    ell(0,0,87,46,'#ffce81',4,base);
    ell(0,0,77,37,'#b87545',3,base);
    for(const [u,v] of [[0,-14],[-36,17],[36,17]]){
      ctx.save();ctx.translate(u,v);
      ell(0,3,35,17,'#ffe8af',2,base);
      if(folds<3)order.slice(1).forEach((n,j)=>townIngredient(6,n,(j-order.length/2+1)*12,0,0.47));
      if(folds){
        ctx.beginPath();ctx.moveTo(-35,5);ctx.quadraticCurveTo(-5,-42,35,5);
        ctx.bezierCurveTo(29,24,-29,24,-35,5);fs(vgrad(-16,18,'#fffce2','#f8cc87'),2,base);
        for(let j=0;j<folds;j++){
          const a=(j-1)*14;
          ctx.beginPath();ctx.moveTo(a-6,-11+Math.abs(a)*0.3);ctx.quadraticCurveTo(a-9,-24,a+5,-13+Math.abs(a)*0.34);ctx.lineTo(a+3,3);fs('#ffe6ac',2,'#dc9a52');
        }
        gloss(-9,9,8,2);
      }
      ctx.restore();
    }
  }else if(shop===7){
    if(grilling){ctx.translate(0,-10);ctx.scale(0.86,0.86);}
    ctx.rotate(-0.32);
    for(const h of [-21,22]){
      line(-88,h,88,h,7,base);line(-88,h-1,88,h-1,4,colors[0]);
      order.slice(1).forEach((n,j)=>townIngredient(7,n,56-j*36,h,0.96));
    }
  }else if(shop===0){
    for(const [u,v] of [[0,1],[-39,32],[39,32]]){
      rr(u-35,v-31,70,46,13);fs(order.includes(1)?'#304d42':'#fffce6',3,'#4b5344');
      ell(u,v-25,35,19,'#fffbec',4,'#294737');
      order.filter(n=>n>=2).forEach((n,j)=>ell(u-8+j*9,v-25,10,9,colors[n],1.5,shade(colors[n],-0.32)));
    }
  }else if(shop===1){
    townIngredient(1,0,0,17,2.3);
    let l=0;
    for(const n of order.slice(1)){
      if(n<=3){const cy=-19-l*21;circ(l%2?9:-7,cy,38,glow(-10,cy-16,44,colors[n]),3,shade(colors[n],-0.45));l++;}
      if(n===4){for(let j=-2;j<=2;j++)line(j*13,-35-l*21,j*13,-24-l*21+Math.abs(j)*4,9,colors[n]);}
      if(n===5)townIngredient(1,5,8,-38-l*21,0.9);
    }
  }else if(shop===2){
    for(let j=0;j<3;j++){ell(0,25-j*13,76,29,colors[order[0]],3,base);ell(0,20-j*13,73,26,'#ffcd75',2,'#dc8e45');}
    if(order[0]===1)for(let j=-2;j<=2;j++){line(j*20,-25,j*20,13,4,base);line(-51,j*8-6,51,j*8-6,3,base);}
    order.slice(1).forEach((n,j)=>townIngredient(shop,n,(j-1)*32,-8-j%2*14,1.12));
  }else if(shop===3){

    rr(-47,-56,94,119,18);fs('#eaffff',4,'#508698');
    order.forEach((n,j)=>{rr(-41,56-(j+1)*109/order.length,82,110/order.length+1,7);fs(colors[n],0);});
    ell(0,-53,49,12,colors[order[order.length-1]],4,'#fff7ee');line(27,-54,42,-85,9,'#d64b79');line(-30,-37,-30,36,7,'#ffffff88');
    townIngredient(shop,order.at(-1),-37,-51,0.9);
  }else if(shop===4){
    ell(0,12,81,33,'#fff0ca',4,base);townIngredient(shop,order[0],0,-4,2);
    order.slice(1).forEach((n,j)=>townIngredient(shop,n,(j%3-1)*37,-15+Math.floor(j/3)*18,1.05));
    ctx.beginPath();ctx.moveTo(-82,9);ctx.quadraticCurveTo(0,52,82,9);ctx.bezierCurveTo(69,85,-69,85,-82,9);ctx.closePath();fs('#e96757',3,base);emblem(collections[10],0,44,16);
  }else{
    for(const v of [13,2])ell(0,v,54,34,null,43,v?base:colors[0]);
    if(order.length>1)ell(0,-8,54,34,null,35,colors[order[1]]);
    order.slice(2).forEach((n,l)=>{for(let j=0;j<18;j++){const a=j*2.4+l*1.2,u=Math.cos(a)*(48+j%3*6),v=Math.sin(a)*(31+j%3*4)-8;line(u,v,u+5,v+4,5,n===4?CONFETTI[j%CONFETTI.length]:colors[n]);}});
  }
  ctx.restore();
}
const festivalNames=['Blossom fair','Sunshine picnic','Lantern feast','Snow carnival'];
const festivalIndex=()=>Math.floor(townDay()/3)%4;
function marketRecipe(shop,n,len=4){
  const a=n%3,b=Math.floor(n/3)%3;
  const recipes=[[0,1,2+a,5,2+(a+1)%3],[0,1+a,1+(a+1)%3,len===5?4:4+b%2,5],[n%2,2+a,2+(a+1)%3,5,2+(a+2)%3],
    [0,1+n%5,1+(n+2)%5,1+(n+3)%5,1+(n+4)%5],[n%2,2+n%4,2+(n+1)%4,2+(n+2)%4,2+(n+3)%4],[0,1+a,4+n%2,5-n%2]];
  for(const s of [6,7])recipes[s]=[0,...Array.from({length:4},(_,j)=>1+(n+j*(s===6?2:3))%5)];
  return recipes[shop].slice(0,len);
}
let shiftTown;
function townOrder(){
  const p=shiftTown;
  if(p.mode!=='stalls')p.shop=(p.seed+p.score)%stalls.length;
  p.recipe=marketRecipe(p.shop,p.seed+p.score+(p.mode==='stalls'?p.level:0),p.mode==='stalls'?Math.min(5,3+Math.floor(p.level/4)):4);
  if(p.mode==='festival'){
    const item=[1,1+p.seed%3,2+p.seed%3,1+p.seed%5,2+p.seed%4,1+p.seed%3,1+p.seed,1+p.seed][p.shop];
    const swap=p.recipe.indexOf(item,2);
    if(swap>=2)p.recipe[swap]=p.recipe[1];
    p.recipe[1]=item;
  }
  p.folds=0;p.heat=0;p.stack=[];p.wait=0;p.progress=0;p.warning='';p.left=Math.max(4,16-p.score*0.6);
}
function beginTownCook(mode,shop=0,level=0){
  shiftTown={mode,shop,level,score:0,errors:0,lives:3,clock:90,seed:mode==='weekly'?townWeek()%stalls.length:mode==='festival'?festivalIndex():townDay()%stalls.length,
    target:mode==='stalls'?3+Math.floor(level/2):mode==='mystery'?5:mode==='festival'?stalls.length:Infinity,week:townWeek(),paused:false};
  townOrder();townPage('cook');Snd.setMood(mode==='endless'?'rush':'calm');
}
function townFinish(){
  const p=shiftTown,v=village();
  if(p.ended)return;
  p.ended=true;p.coins=(p.bonus||0)+p.score*(p.mode==='festival'?40:24)+(p.score&&!p.errors?50:0);
  if(p.mode==='stalls'){
    const levels=Array.from({length:stalls.length},(_,i)=>v.levels?.[i]||0);
    levels[p.shop]=Math.max(levels[p.shop],p.level+1);v.levels=levels;
  }
  if(p.mode==='festival')v.festival=(v.festival||0)|(1<<p.seed);
  if(p.mode==='endless')v.endless=Math.max(v.endless||0,p.score);
  if(p.mode==='weekly'&&townWeek()===p.week)v.cup={week:p.week,score:Math.max(v.cup?.week===p.week?v.cup.score:0,p.score)};
  save.village=v;save.coins+=p.coins;noteShift(p.score,p.coins,!p.errors,true);persist();sfx.fanfare();
  if(['weekly','endless'].includes(p.mode))loadTownBoard(p.mode);
  burst(500,200,38,{shape:'star',colors:CONFETTI});
}
function townMistake(){
  const p=shiftTown;p.errors++;p.warning='Try again';p.warnUntil=T+0.85;sfx.no();
  if(p.mode==='endless'){
    if(--p.lives<=0)return townFinish();
    townOrder();
  }
}
function updateTownCook(dt){
  const p=shiftTown;
  if(p.paused||p.ended||trans)return;
  if(p.mode==='weekly' && (p.clock-=dt)<=0)return townFinish();
  if(p.shop===7&&p.stack.length===p.recipe.length&&!p.wait)p.heat+=dt;
  if(p.wait>0){
    p.wait-=dt;p.progress=1-Math.max(0,p.wait)/0.8;
    if(p.wait<=0){p.score++;sfx.bell();if(p.score>=p.target)townFinish();else townOrder();}
  }else if(p.mode==='endless' && (p.left-=dt)<=0)townMistake();
}
function ingredientBtn(shop,i,x,y,fn){
  const c=foodTints[shop][i];
  rr(x-68,y-61,136,123,19);fs('#fffaf0',3,'#965637');
  rr(x-59,y-52,118,78,15);fs(shade(c,0.72),0);
  townIngredient(shop,i,x,y-12,1.51);
  fittedLabel(stalls[shop].foods[i],x,y+42,126,21);
  townAction(x,y,142,128,fn);
}
// Reuse Food Street's window, shelves, counter and lamps without inheriting
// a previous campaign kitchen or changing its saved decorations.
function stallRoom(p,guest){
  const previous=P;
  const fabric=[2,1,5,4,2,3,2,5][p.shop],paint=[2,1,5,4,5,3,2,5][p.shop];
  try{
    P={room:[paint,fabric,0,0,0]};
    drawWallBg(p.shop);drawLamps();
    drawCritter(guest,355,256,66);
    drawFrontBg();drawPaws(guest,355,256,66);
  }finally{P=previous;}
}
function simpleBin(shop,i,x,y,lit){
  const edge='#926044',col=foodTints[shop][i];
  ctx.save();ctx.translate(x,y);
  ell(0,36,57,10,'#763b283d',0);
  if(lit){circ(0,0,65,'#fff7b2aa',6,'#ffcf39');starIcon(51,-37,14,true);}
  const board=(shop===7&&i===0)||(shop===6&&!i)||(shop===2&&i<2)||(!i&&[1,5].includes(shop));
  if(board){
    for(const v of [27,18])ell(0,v,56,19,v===27?'#cc844a':'#ffe6a6',3,edge);
    if(shop===7){
      for(let j=-2;j<=2;j++)townIngredient(shop,i,j*6,3+j*5,1.48);
    }else{
      for(let j=0;j<3;j++)townIngredient(shop,i,0,10-j*10,1.5);
    }
  }else{
    ell(0,0,56,22,'#fbffff',3,'#708b9e');
    ell(0,0,50,17,'#cbdbe2',2,'#9eb6be');
    for(const [a,b,r] of [[-23,-13,-0.3],[21,-14,0.35],[0,-23,0],[-17,0,0.3],[17,1,-0.25]]){
      ctx.save();ctx.translate(a,b);ctx.rotate(r);
      townIngredient(shop,i,0,0,0.97);ctx.restore();
    }
    ctx.beginPath();ctx.moveTo(-56,0);ctx.bezierCurveTo(-52,53,52,53,56,0);
    ctx.bezierCurveTo(39,25,-39,25,-56,0);fs(vgrad(0,40,'#ffffff','#c7dfe9'),3,'#708b9e');
    ctx.beginPath();ctx.moveTo(-48,12);ctx.quadraticCurveTo(0,33,48,12);fs(null,3,shade(col,-0.2));
    gloss(-29,26,8,3);
  }
  ctx.restore();
}
function grillPosition(p){return S().reduceMotion?0.5:1-Math.abs(1-(p.heat*(0.75+0.05*p.level))%2);}
function turnSkewers(p){
  const pos=grillPosition(p);
  if(pos>=0.32&&pos<=0.68){p.bonus=(p.bonus||0)+10;townNote('Perfect turn! +10 coins');}
  p.wait=0.8;
}
function drawTownCook(){
  const p=shiftTown,g=stalls[p.shop],m=p.mode;
  const back=()=>{townPage(m,{shop:p.shop});if(['weekly','endless'].includes(m))loadTownBoard(m);};
  if(p.ended||p.paused){
    drawMapBg(false);
    boardPanel(182,112,636,397);
    trophyIcon(500,203,1.48);
    fittedLabel(!p.ended?'Take a break':m==='endless'?'Survival score':'Shift complete!',500,277,570,36,'#b64647');
    fittedLabel(p.score+' served'+(p.ended?'   /   '+p.coins+' coins':''),500,340,550,28);
    townBtn(353,435,226,p.ended?'Back':'Leave',back,'#9763ae');
    townBtn(646,435,226,p.ended?'Play again':'Resume',()=>{if(p.ended)beginTownCook(m,p.shop,p.level);else p.paused=false;});
    return;
  }
  const festival=m==='festival';
  const kd=KINDS[festival?[0,2,7,9][p.seed]:(p.score+2)%KINDS.length];
  const index=p.stack.length,help=T<p.helpUntil,ready=index===p.recipe.length;
  const guest={kind:kd.kind,col:kd.cols[0],acc:festival?'flower':'none',mood:p.wait?'giggle':'happy',arr:1,blink:0};
  stallRoom(p,guest);
  pill(308,10,384,57,'#fff9eb');
  fittedLabel(g.name,452,39,250,27);
  fittedLabel(m==='weekly'?Math.ceil(p.clock)+'s':m==='endless'?p.lives+' hearts':(p.score+1)+' / '+p.target,625,39,101,24,'#a35336');
  // Picture order with a tail pointing at the waiting customer.
  const bw=m==='mystery'?350:p.recipe.length*68+32,left=383-bw/2;
  shadowOn(9,5,0.2);rr(left,78,bw,84,23);fs('#fffdf9',3,'#c49781');shadowOff();
  ctx.beginPath();ctx.moveTo(340,160);ctx.lineTo(355,178);ctx.lineTo(370,160);fs('#fffdf9',3,'#c49781');
  if(m==='mystery')fittedLabel(ready?'Ready to finish!':g.hints[p.recipe[index]],383,119,320,29);
  else p.recipe.forEach((n,j)=>{
    const x=383+(j-(p.recipe.length-1)/2)*68;
    if(j===index)circ(x,120,30,'#ffefb7',2,'#e8b449');
    townIngredient(p.shop,n,x,120,1.05);
    if(j<index)selectionMark(x+19,141);
  });
  const scale=p.shop===1?1.02:1.12;
  const cooking=p.wait>0&&p.progress<0.68;
  const baseWidth=index&&!cooking?[95,38,95,44,55,95,68,95][p.shop]:95;
  ell(661,328,baseWidth,9,'#6a37282b',0);
  if(index&&!cooking){
    stallDish(p.shop,p.stack,661,332-69*scale,scale,p.folds,false);
    if(p.wait&&[2,4,6,7].includes(p.shop)&&!S().reduceMotion)for(let i=0;i<3;i++){
      const h=193-30*((T*1.8+i/3)%1);
      ctx.beginPath();ctx.moveTo(625+i*36,h);ctx.bezierCurveTo(600+i*36,h-15,645+i*36,h-24,620+i*36,h-40);fs(null,5,'#ffffffcc');
    }
  }else if(artOK('market63'))marketPic(63,661,288,216,88);
  else ell(661,299,104,33,'#fffbf2',3,'#729bad');
  // Put the appliance on the working side of the counter.
  const appliance=64+p.shop;
  if(artOK('market'+appliance)){
    const lift=p.wait&&!S().reduceMotion?Math.sin(T*32)*2:0;
    ell(133,566,97,13,'#75392044',0);
    shadowOn(8,5,0.21);marketFit(appliance,133,568+lift,208,196);shadowOff();
    if(cooking){
      // Match each appliance's working surface and keep food above its front lip.
      if(p.shop===7)drawGrillOrder(p,133,466);
      else if(p.shop===1)marketPic(6+p.recipe[1],133,440,72,55);
      else if(p.shop===3){
        rr(97,451,57,39,9);fs(foodTints[3][p.recipe.at(-1)]+'ce',0);
        p.recipe.slice(1).forEach((n,j)=>marketPic(18+n,106+j*13,451+(S().reduceMotion?0:Math.sin(j+T*8)*6),23,18));
      }else if(p.shop===4){
        marketPic(24+p.recipe[0],110,450,132,62);
        p.recipe.slice(1).forEach((n,j)=>marketPic(24+n,67+j*28,443,38,33));
      }else if(p.shop===6){
        for(const x of [96,132,168])ell(x,359+(S().reduceMotion?0:Math.sin(x+T*6)*4),8,13,'#ffffffba',0);
      }
      else if(p.shop===0)marketPic(48,133,498,67,70);
      else if(p.shop===2)marketPic(p.recipe[0]?13:12,133,468,95,43);
      else{
        const glaze=[55,61,60,62][p.recipe[1]];
        marketPic(glaze,133,476,86,39);
        for(const x of [99,133,167])line(x,448,x,470,5,foodTints[5][p.recipe[1]]);
      }
    }
    townAction(133,479,208,208,()=>{
      if(p.wait)return;
      if(ready&&p.shop===7)turnSkewers(p);
      else if(ready&&(p.shop!==6||p.folds===3))p.wait=0.8;
      else p.helpUntil=T+3;
    });
  }
  if(wearing('pet'))drawPet(wearing('pet'),866,292,32);
  const status=festival?festivalNames[p.seed]:m==='endless'?Math.ceil(p.left)+'s left':m==='weekly'?'Weekly cup':p.score+' served';
  fittedLabel(status,133,597,217,21);
  if(p.wait>0){
    rr(402,535,414,46,21);fs('#fff5e3',3,'#974e30');rr(406,539,Math.max(30,p.progress*406),38,17);fs('#5fc491',0);
  }else if(ready&&p.shop===6&&p.folds<3){
    fittedLabel('Pinch the three folds',610,514,360,21);
    for(let j=0;j<3;j++){
      const x=490+120*j;
      if(j<p.folds)selectionMark(x,564);
      else townBtn(x,564,103,String(j+1),()=>{
        if(j!==p.folds)return townNote('Pinch from left to right');
        p.folds++;sfx.tap(j);
      },j===p.folds?'#24835b':'#9667ad',60);
    }
  }else if(ready&&p.shop===7){
    const pos=grillPosition(p);
    rr(460,506,300,19,9);fs('#ffe4a4',2,'#80432b');
    rr(556,506,108,19,6);fs('#309165',0);
    circ(460+300*pos,515,11,'#fff',3,'#80432b');
    townBtn(610,568,350,'Turn in green for +10',()=>turnSkewers(p),'#b55535',58);
  }else if(ready)townBtn(610,553,325,g.verb+' & serve',()=>p.wait=0.8,'#24835b',74);
  else{
    const message=T<p.warnUntil?p.warning:help?'Tap '+g.foods[p.recipe[index]]:m==='mystery'?'Solve the clue':'Choose ingredients in order';
    pill(396,520,428,65,'#fff9eb');fittedLabel(message,610,554,392,24);
  }
  prepBoard(306,916,457,1.14);
  g.foods.forEach((name,i)=>{
    const x=306+i*122;
    marketBin(p.shop,i,x,411,help&&i===p.recipe[index]);
    fittedLabel(name,x,489,117,19);
    townAction(x,427,121,142,()=>{
      if(p.wait||index===p.recipe.length)return;
      if(i!==p.recipe[index])townMistake();
      else{p.stack.push(i);p.warnUntil=0;p.helpUntil=0;sfx.tap(index);}
    });
  });
}
function marketDraw(){
  const d=plaza,page=d.page;
  if(page==='cook')return drawTownCook();
  if(page==='stalls'){
    townHead('Restaurant district');
    stalls.forEach((g,i)=>{
      const x=146+i%4*236,y=220+Math.floor(i/4)*246,open=townOpen(i+5),cost=250*i;
      boardPanel(x-111,y-112,222,219);
      fittedLabel(g.name,x,y-83,206,24);
      stallDish(i,g.sample,x,y-(i===1?2:12),i===1?0.59:i===3?0.61:0.74);
      const level=village().levels?.[i]||0;
      townBtn(x,y+71,202,open?level===10?'Replay levels':'Level '+(level+1)+' of 10':'Open for '+cost,()=>{
        if(!open)townBuy(g.name,cost,v=>({...v,buildings:{...v.buildings,[i+5]:true}}));
        else townPage('levels',{shop:i,index:Math.min(9,level)});
      },open?'#22836c':'#bd6c33',49);
    });return;
  }
  if(page==='levels'){
    townHead(stalls[d.shop].name,()=>townPage('stalls'));
    stallDish(d.shop,stalls[d.shop].sample,500,204,1.13);
    const level=village().levels?.[d.shop]||0;
    for(let i=0;i<10;i++){
      const x=192+i%5*154,y=i<5?358:461;
      townBtn(x,y,125,i<=level?String(i+1):'Locked',()=>{if(i<=level)beginTownCook('stalls',d.shop,i);},i<level?'#269578':i===level?'#c36f30':'#947667',70);
    }
    fittedLabel('Finish all ten levels in any six restaurants for Town Master',500,559,822,23);return;
  }
  if(page==='weekly'||page==='endless')return drawEvents(page);
  const fest=page==='festival',seed=festivalIndex();
  townHead(fest?festivalNames[seed]:'Mystery orders');
  boardPanel(99,124,802,430);
  for(let i=0;i<3;i++){
    const shop=((fest?seed:townDay())+i)%stalls.length;
    stallDish(shop,marketRecipe(shop,i),279+i*221,240,shop===1?0.75:0.94);
  }
  fittedLabel(fest?'Serve eight festival specials for 40 coins each':'Read the clues and build five secret dishes',500,342,739,29);
  fittedLabel(fest?'New menu in '+(3-townDay()%3)+' day(s)   /   Win a festival banner':'A wrong guess gives you another try',500,396,726,22);
  townBtn(500,491,296,'Start cooking',()=>beginTownCook(page),'#21836b',66);
}
