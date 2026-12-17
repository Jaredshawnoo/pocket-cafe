/* Pocket Café • Food Street kitchen support: the plaza screen that hosts each kitchen's levels,
   recipes and Quick play, plus the chef outfits, pets and shop music older saves already own.
   (The old Café Town hub was removed in v0.52; its save fields stay so nothing owned is lost.) */
const plaza={page:'home',index:0,shop:0,block:0,actions:[],notice:'',until:0};
const village=()=>save.village||{};
const townDay=()=>Math.floor(Date.now()/86400000);
const townOpen=i=>i<5?!!save.open[SHOP_LIST[i]]:!!village().buildings?.[i];
function villageWrite(v,delta=0){
  const next={...save,village:v,coins:save.coins+delta};
  if(!Number.isSafeInteger(next.coins)||next.coins<0)return false;
  if(!writeVerified(SAVE_KEY,next)){saveNotice(false);return false;}
  save=next;return true;
}
function townNote(s){plaza.notice=s;plaza.until=T+2.5;}
function townPage(page,more={}){
  if(plaza.page==='cook'&&page!=='cook')Snd.setMood('menu');
  Object.assign(plaza,{page,guest:null,actions:[],slot:0,shop:0,armed:null,index:0,confirm:null,until:0},more);
}
function townAction(x,y,w,h,fn){plaza.actions.push({x,y,w,h,fn});}
function townBtn(x,y,w,label,fn,col='#25856b',h=56){
  cafeButton(x,y,w,label,col,h);
  townAction(x,y,w,h+6,fn);
}
const wearIn=(v,k)=>{const n=v?.wear?.[k];return boardNumber(n,k.startsWith('disc:')?5:24)?n:0;};
function wearing(k){return wearIn(village(),k);}
function drawPet(n,x,y,r){
  const i=(n-1)%8,k=KINDS[[1,6,0,7,8,2,9,1][i]],c=collections[n-1];
  if(!k||!c)return;
  ctx.save();ctx.translate(x,y);ctx.scale(r/30,r/30);
  ell(0,28,32,6,'#60422832',0);
  for(const j of [-1,1])ell(j*12,24,10,5,k.cols[0],2,'#875539');
  drawCritter({kind:k.kind,col:k.cols[0],arr:n,blink:0,mood:'happy',acc:'none'},0,-4,24);
  if(!i)for(const j of [-1,1])ell(22*j,-6,7,16,'#965738',2,'#734438');
  rr(-16,13,32,8,4);fs(c.a,1,c.edge);emblem(c,0,18,8);
  ctx.restore();
}
function shopPet(){
  const n=wearing('pet');if(!n||P?.battle)return;
  const x=500+(S().reduceMotion?0:30*Math.sin(T*0.65));
  drawPet(n,x,184,20);
}
// look and v: another chef's profile and village (the Chefs screen); the playing chef by default.
function couture(x,y,r,slot=-1,choice=0,look=boardChef(),v=village()){
  const pickStyle=i=>collections[(i===slot?choice:wearIn(v,'fashion:'+i))-1];
  ctx.save();ctx.translate(x,y);ctx.scale(r/64,r/64);
  const hat=slot>=0&&slot<5?slot:(v.hatSlot??0);
  const cap=pickStyle(hat);
  dressedChef({...look,capOn:!!cap},0,0,64); // a fashion cap replaces the chef's own hat
  for(let i=5;i<10;i++){
    const c=pickStyle(i);if(!c)continue;
    if(i===5){rr(-39,46,78,37,10);fs(c.a,3,c.edge);emblem(c,0,64,15);}
    if(i===6)for(const j of [-1,1]){rr(j*29-10,43,20,38,7);fs(c.a,2,c.edge);emblem(c,j*29,60,8);}
    if(i===7){rr(-16,57,32,23,6);fs(c.pale,2,c.edge);emblem(c,0,69,10);}
    if(i===8){rr(-40,40,80,14,7);fs(c.a,2,c.edge);emblem(c,24,49,13);}
    if(i===9){line(-8,0,8,0,4,c.edge);for(const j of [-1,1])circ(j*24,-1,17,'#ffffff22',4,c.a);emblem(c,41,-11,8);}
  }
  if(cap){
    if(hat===0)chefHat(0,-57,1.32,cap.pale);
    if(hat===1||hat===3){ell(0,-57,39,23,cap.a,3,cap.edge);ell(0,-46,hat===3?55:41,8,cap.b,3,cap.edge);}
    if(hat===2)for(const j of [-1,1])ell(j*17,-56,17,19,cap.a,3,cap.edge);
    if(hat===4)emblem(collections[23],0,-59,33);
    emblem(cap,0,-55,15);
  }
  ctx.restore();
}
function townTrack(){
  const i=screenName==='play'?(P?.g?.district?5+P.g.index:SHOP_LIST.indexOf(P?.shop||'bakery')):screenName==='plaza'&&plaza.page==='cook'?5+shiftTown.shop:-1;
  return i<0?0:wearing('disc:'+i);
}
function goldShop(id){const i=SHOP_LIST.indexOf(id);return i>=0&&village().gold?.[i]&&shopStars(id)===60;}
screens.plaza={
  // Café Town's hub is gone: this screen now only hosts a town kitchen's levels, recipes and upgrades.
  enter(){if(districtReturn!=null){townPage('levels',{shop:districtReturn,quick:townQuick});districtReturn=null;townQuick=false;}else townPage('stalls');Snd.setMood('menu');},
  update(dt){
    if(plaza.page==='levels')screens.map.update(dt);
    if(plaza.page==='cook'&&!document.hidden)updateTownCook(dt);},
  draw(){
    plaza.actions=[];
    const page=plaza.page;
    marketDraw();
    if(T<plaza.until){pill(183,22,634,59,'#fff5c5');fittedLabel(plaza.notice,500,50,590,23);}
    drawParts();
  },
  down({s}){
    if(T<(plaza.lock||0))return true;
    const hit=plaza.actions.find(b=>inBox(s,b.x,b.y,b.w,b.h));
    if(hit){plaza.actions=[];plaza.lock=T+(plaza.page==='cook'?0.06:0.15);sfx.pop();hit.fn();}
    return true;
  }
};
/* District kitchens: an order is a stack of ingredient IDs, bottom first. */
const districtColours=['#e98385','#70b798','#f0aa51','#9888c5','#70a2ce','#459a9d','#89b874','#df7759'];
const stalls=[
 ['Sushi Cove','Roll',['Rice','Nori','Salmon','Avocado','Shrimp','Sesame'],['White grains','Seaweed wrap','Pink fish','Green slices','Pink chunks','Tiny seeds'],[0,1,2,3]],
 ['Sundae Bay','Scoop',['Cone','Vanilla','Strawberry','Mint','Fudge','Sprinkles'],['Crunchy base','Creamy white','Pink scoop','Cool green','Dark drizzle','Rainbow dots'],[0,1,2,5]],
 ['Sunrise Diner','Griddle',['Pancake','Waffle','Egg','Bacon','Butter','Syrup'],['Round stack','Golden grid','Sunny side','Crispy strips','Yellow pat','Maple drizzle'],[0,2,3,4]],
 ['Smoothie Bar','Blend',['Milk','Berry','Mango','Kiwi','Banana','Blueberry'],['Creamy white','Red fruit','Orange cubes','Green wedges','Yellow slices','Blue fruit'],[0,1,2,5]],
 ['Wok Express','Stir-fry',['Rice','Noodles','Carrot','Broccoli','Tofu','Pepper'],['White grains','Long curls','Orange sticks','Green trees','Bean curd','Red strips'],[1,2,3,4]],
 ['Donut Dock','Glaze',['Ring','Cocoa','Berry','Lemon','Sprinkles','Chips'],['Golden circle','Dark icing','Pink icing','Yellow icing','Rainbow dots','Chocolate bits'],[0,2,4,5]],
 ['Dumpling Den','Steam',['Wrapper','Cabbage','Shrimp','Chives','Carrot','Mushroom'],['Round dough','Green shreds','Curled seafood','Green rings','Orange sticks','Brown slices'],[0,1,2,3]],
 ['Skewer Shack','Grill',['Stick','Chicken','Pepper','Onion','Pineapple','Zucchini'],['Bamboo rod','Golden bites','Red strips','Purple layers','Yellow fruit','Green rounds'],[0,1,2,3,5]]
].map(([name,verb,foods,hints,sample],i)=>({name,verb,foods,hints,sample,col:districtColours[i]}));
const foodTints=[
 ['#fff7e6','#375548','#f88966','#a5c44a','#fbaa6f','#dab16d'],
 ['#dda455','#fff2ce','#fa91ac','#82dcbf','#753f2e','#e06393'],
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
    for(const [u,v,angle,pair] of dumplingSeats){
      ctx.save();ctx.translate(u*.92,v+23);ctx.rotate(angle);ctx.scale(.86,.86);
      ell(0,3,35,17,'#ffe8af',2,base);
      if(pair>=folds)order.slice(1).forEach((n,j)=>townIngredient(6,n,(j-order.length/2)*11,0,0.44));
      else{
        ctx.beginPath();ctx.moveTo(-35,5);ctx.quadraticCurveTo(-5,-42,35,5);
        ctx.bezierCurveTo(29,24,-29,24,-35,5);fs(vgrad(-16,18,'#fffce2','#f8cc87'),2,base);
        for(let j=0;j<3;j++){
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
  p.recipe=marketRecipe(p.shop,p.seed+p.score+p.level,Math.min(5,3+Math.floor(p.level/4)));
  p.folds=0;p.heat=0;p.stack=[];p.wait=0;p.progress=0;p.warning='';
}
// Quick play: one order at a time in a kitchen, no clock.
function beginTownCook(mode,shop=0,level=0){
  shiftTown={mode:'stalls',shop,level,score:0,errors:0,seed:townDay()%stalls.length,target:3+Math.floor(level/2),paused:false};
  townOrder();townPage('cook');Snd.setMood('calm');
}
// Quick play pay. It has no clock, so a fast grown-up could earn faster here than in any kitchen: since the coin
// balance (Dec 17 2026) an order pays 10 (was 24), a shift with no mistakes 20 more (was 50), a green turn 5 (was 10).
const QUICK_EACH=10,QUICK_CLEAN=20,QUICK_TURN=5;
function townFinish(){
  const p=shiftTown,v=village();
  if(p.ended)return;
  p.ended=true;p.coins=(p.bonus||0)+p.score*QUICK_EACH+(p.score&&!p.errors?QUICK_CLEAN:0);
  v.quickWins={...v.quickWins,[p.shop]:(v.quickWins?.[p.shop]||0)|(1<<p.level)};
  save.village=v;save.coins+=p.coins;persist();sfx.fanfare();
  burst(500,200,38,{shape:'star',colors:CONFETTI});
}
function townMistake(){
  const p=shiftTown;p.errors++;p.warning='Try again';p.warnUntil=T+0.85;sfx.no();
}
function updateTownCook(dt){
  const p=shiftTown;
  if(p.paused||p.ended||trans)return;
  if(p.shop===7&&p.stack.length===p.recipe.length&&!p.wait)p.heat+=dt;
  if(p.wait>0){
    p.wait-=dt;p.progress=1-Math.max(0,p.wait)/0.8;
    if(p.wait<=0){p.score++;sfx.bell();if(p.score>=p.target)townFinish();else townOrder();}
  }
}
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
  if(pos>=0.32&&pos<=0.68){p.bonus=(p.bonus||0)+QUICK_TURN;townNote('Perfect turn! +'+QUICK_TURN+' coins');}
  p.wait=0.8;
}
function drawTownCook(){
  const p=shiftTown,g=stalls[p.shop],m=p.mode;
  const back=()=>townPage('levels',{shop:p.shop,quick:true});
  if(p.ended||p.paused){
    drawMapBg(false);
    boardPanel(182,112,636,397);
    trophyIcon(500,203,1.48);
    fittedLabel(!p.ended?'Take a break':'Shift complete!',500,277,570,36,'#b64647');
    fittedLabel(p.score+' served'+(p.ended?'   /   '+p.coins+' coins':''),500,340,550,28);
    townBtn(353,435,226,p.ended?'Back':'Leave',back,'#9763ae');
    townBtn(646,435,226,p.ended?'Play again':'Resume',()=>{if(p.ended)beginTownCook(m,p.shop,p.level);else p.paused=false;});
    return;
  }
  const kd=KINDS[(p.score+2)%KINDS.length];
  const index=p.stack.length,help=T<p.helpUntil,ready=index===p.recipe.length;
  const guest={kind:kd.kind,col:kd.cols[0],acc:'none',mood:p.wait?'giggle':'happy',arr:1,blink:0};
  stallRoom(p,guest);
  pill(308,10,384,57,'#fff9eb');
  fittedLabel(g.name,452,39,250,27);
  fittedLabel((p.score+1)+' / '+p.target,625,39,101,24,'#a35336');
  // Picture order with a tail pointing at the waiting customer.
  const bw=p.recipe.length*68+32,left=383-bw/2;
  shadowOn(9,5,0.2);rr(left,78,bw,84,23);fs('#fffdf9',3,'#c49781');shadowOff();
  ctx.beginPath();ctx.moveTo(340,160);ctx.lineTo(355,178);ctx.lineTo(370,160);fs('#fffdf9',3,'#c49781');
  p.recipe.forEach((n,j)=>{
    const x=383+(j-(p.recipe.length-1)/2)*68;
    if(j===index)circ(x,120,30,'#ffefb7',2,'#e8b449');
    townIngredient(p.shop,n,x,120,1.05);
    if(j<index)selectionMark(x+19,141);
  });
  const scale=p.shop===1?1.02:1.12,plateX=680;
  const cooking=p.wait>0&&p.progress<0.68;
  const baseWidth=index&&!cooking?[95,38,95,44,55,95,68,95][p.shop]:95;
  ell(plateX,328,baseWidth,9,'#6a37282b',0);
  if(index&&!cooking){
    stallDish(p.shop,p.stack,plateX,332-69*scale,scale,p.folds,false,false,p.shop!==3||p.wait>0);
    if(p.wait&&[2,4,6,7].includes(p.shop)&&!S().reduceMotion)for(let i=0;i<3;i++){
      const h=193-30*((T*1.8+i/3)%1);
      const x=plateX+(i-1)*36;
      ctx.beginPath();ctx.moveTo(x,h);ctx.bezierCurveTo(x-25,h-15,x+20,h-24,x-5,h-40);fs(null,5,'#ffffffcc');
    }
  }else if(artOK('market63'))marketPic(63,plateX,288,216,88);
  else ell(plateX,299,104,33,'#fffbf2',3,'#729bad');
  // Put the appliance on the working side of the counter.
  const appliance=64+p.shop;
  if(artOK('market'+appliance)){
    const lift=p.wait&&!S().reduceMotion?Math.sin(T*32)*2:0;
    ell(133,566,97,13,'#75392044',0);
    shadowOn(8,5,0.21);marketFit(appliance,133,568+lift,208,196);shadowOff();
    if(cooking){
      // Match each appliance's working surface and keep food above its front lip.
      if(p.shop===7)drawGrillOrder(p,133,466);
      else if(p.shop===1){
        // Rest the finished cone in its holder on the freezer shelf.
        const k=p.stack.length>2?.53:.7;
        coneStand(133,484+lift,k);
        stallDish(1,p.stack,133,484+lift-60*k,k,3,false,true);
      }
      else if(p.shop===3){
        ctx.save();ctx.translate(125,489+lift);ctx.scale(2.34,1.59);
        blendingFruit(p.stack.slice(1).map(n=>18+n),p.progress/.68,true);
        ctx.restore();
      }else if(p.shop===4){
        ctx.save();ctx.translate(116,432+lift);
        clipPan(0,0,69,25);
        marketPic(24+p.recipe[0],0,0,134,59);
        ctx.translate(0,16);ctx.scale(.91,.72);
        stirFry(p.stack.slice(1).map(n=>24+n),false);
        ctx.restore();
      }else if(p.shop===6){
        for(const x of [96,132,168])ell(x,359+(S().reduceMotion?0:Math.sin(x+T*6)*4),8,13,'#ffffffba',0);
      }
      else if(p.shop===0)stallDish(0,p.stack,133,492+lift,.91,3,false,true);
      else if(p.shop===2){
        // Finish the hot stack on the griddle before it moves to the plate.
        const count=1+Math.floor(clamp(p.progress/.5,0,1)*(p.stack.length-1));
        stallDish(2,p.stack.slice(0,count),133,454+lift,.64,3,false,true);
      }
      else{
        const order=p.progress<.34?p.stack.slice(0,2):p.stack;
        ctx.save();ctx.translate(133,476+lift);ctx.scale(1,.62);
        stallDish(5,order,0,0,.6,3,false,true);
        ctx.restore();
        for(const x of [99,167])line(x,448+lift,x,470+lift,5,foodTints[5][p.recipe[1]]);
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
  const status=p.score+' served';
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
    townBtn(610,568,350,'Turn in green for +'+QUICK_TURN,()=>turnSkewers(p),'#b55535',58);
  }else if(ready)townBtn(610,553,325,g.verb+' & serve',()=>p.wait=0.8,'#24835b',74);
  else{
    const message=T<p.warnUntil?p.warning:help?'Tap '+g.foods[p.recipe[index]]:'Choose ingredients in order';
    pill(396,520,428,65,'#fff9eb');fittedLabel(message,610,554,392,24);
  }
  prepBoard(306,916,457,1.14);
  g.foods.forEach((name,i)=>{
    const x=306+i*122;
    marketBin(p.shop,i,x,457-marketFoot,help&&i===p.recipe[index]);
    fittedLabel(name,x,489,117,19);
    townAction(x,427,121,142,()=>{
      if(p.wait||index===p.recipe.length)return;
      if(i!==p.recipe[index])townMistake();
      else{p.stack.push(i);p.warnUntil=0;p.helpUntil=0;sfx.tap(index);}
    });
  });
}
function marketDraw(){
  const page=plaza.page;
  if(page==='cook')return drawTownCook();
  if(page==='recipes')return districtMenu();
  if(page==='levels')return districtLevels();
  if(page==='equipment'){const n=plaza.shop;townPage('levels',{shop:n,quick:false});return openTownUps(n);}
  streetBackground();if(!trans)go('town');
}
// Online reactions: four fixed phrases, never typed.
const reactions=['Hello!','Nice work!','Thank you!','Good game!'];
function reactOnline(i){
  if(T<(ONLINE.nextReaction||0))return;
  ONLINE.nextReaction=T+2.5;
  onlineSend({t:'msg',d:{k:'reaction',i}});
  ONLINE.cheer='You: '+reactions[i];ONLINE.cheerUntil=T+2.4;
}
function drawReactions(){
  if(!ONLINE.ws||BATTLE.winner===-2)return;
  reactions.forEach((s,i)=>cafeButton(212+i*192,537,182,s,'#8862a9',58));
  if(T<ONLINE.cheerUntil){pill(300,33,400,53,'#fff7dc');fittedLabel(ONLINE.cheer,500,60,380,24);}
}
