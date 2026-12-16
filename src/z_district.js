/* The town kitchens share Food Street's engine, but stay outside the
   five-shop campaign and its 300-star leaderboard. Each menu lists a base,
   three fillings and five toppings by their market illustration number. */
const districtMenus=[
  ['Roll',     'taco',   [0,2,3,4,5,39,40,27,28],   ['gbread','gelato']],
  ['Sundae',   'burger', [6,7,8,9,11,10,34,35,23],  ['churro','cocoa']],
  ['Stack',    'pizza',  [12,14,15,16,17,19,23,22,35],['donut','cocoa']],
  ['Smoothie', 'pasta',  [18,19,20,23,21,22,11,8,34],['donut','cone']],
  ['Noodles',  'taco',   [25,27,28,43,26,29,39,41,45],['fries','gelato']],
  ['Donut',    'pizza',  [30,31,32,33,34,35,11,19,23],['cocoa','sundae']],
  ['Dumpling', 'pasta',  [36,37,38,41,39,40,5,45,27],['bstick','cone']],
  ['Skewer',   'burger', [42,43,46,47,44,45,41,29,28],['fries','sundae']]
];
const districtId=i=>'district'+i;
stalls.forEach(({name,col},index)=>{
  const id=districtId(index),[main,pattern,arts,sides]=districtMenus[index];
  const {pal,fruit}=SHOPS[pattern];
  const menu=arts.map(art=>{
    const row=Math.floor(art/6),n=art%6;
    return {art,id:id+'_'+art,name:stalls[row].foods[n],c:foodTints[row][n]};
  });
  SHOPS[id]={id,index,district:true,name,main,pattern,fruit,price:12,
    station:['rolling mat','freezer','griddle','blender','wok','glazing rack','steamer','grill'][index],
    cold:[0,1,3,5].includes(index),mode:'whole',cooker:'grill',base:arts[0],baseName:menu[0].name,
    choices:menu.slice(1,4),tops:menu.slice(4),menu,
    pal:{...pal,wall:[shade(col,.88),shade(col,.66)],wains:[col,shade(col,-.22)],
      awn:[col,'#fff9e9'],awnEdge:shade(col,-.4),trim:shade(col,-.24)},
    draw(o,x,base,k=1){districtDish(this,o,x,base,k);}
  };
  SIDE_OF[id]=sides;
  MK_NAMES[id]=[name,'Cozy '+name,'Deluxe '+name,'Grand '+name];
});

let districtReturn=null;
function backDistrict(shop){
  districtReturn=shop;
  go('plaza');
}
function districtLevels(){
  const {shop,quick}=plaza,g=SHOPS[districtId(shop)],level=village().levels?.[shop]||0;
  townHead(g.name,()=>townPage('stalls'));
  boardPanel(79,103,842,190);
  stallDish(shop,stalls[shop].sample,174,202,.78);
  townBtn(361,155,170,'Kitchen',()=>plaza.quick=false,quick?'#a18070':'#25856b');
  townBtn(817,155,163,'Quick',()=>plaza.quick=true,quick?'#25856b':'#a18070');
  townBtn(602,155,195,'Upgrades',()=>townPage('equipment',{shop}),'#ba6633');
  if(quick){
    fittedLabel('Build one order at a time',589,230,556,25);
  }else{
    townBtn(304,237,118,'Paint',()=>{mkShop=g.id;go('studio');},'#9365ae');
    drawDiffButtons(237);
    for(const [id] of DIFF_UI)townAction(diffBtnX(id),237,id==='relaxed'?130:78,72,()=>{
      save.mode=id;persist();pressBtn(id);
    });
    townBtn(830,237,141,'Decor',()=>{mkShop=g.id;go('boutique');},'#9365ae');
  }
  for(let i=0;i<10;i++){
    const x=192+i%5*154,y=i<5?358:461;
    townBtn(x,y,125,i<=level?String(i+1):'Locked',()=>{
      if(i>level)return sfx.no();
      if(quick)return beginTownCook('stalls',shop,i);
      startAny(g.id,i);go('play');
    },i<level?'#269578':i===level?'#c36f30':'#947667',64);
    if(!quick&&i<=level)for(let j=0;j<3;j++)starIcon(x+24*(j-1),y+29,12,j<(levelsOf(g.id)[i]||0));
  }
  pill(99,532,802,53,'#fff9eb');
  fittedLabel(quick?'Finish ten levels in six restaurants for Town Master':
    'Serve customers on multiple plates   /   '+shopStars(g.id)+' of 30 stars',500,558,767,23);
}
function districtUpgrades(){
  const {shop,quick}=plaza,g=SHOPS[districtId(shop)];
  townHead(g.name+' upgrades',()=>townPage('levels',{shop,quick}));
  boardPanel(85,105,830,472);
  const rows=[
    ['ovenSpeed','Faster '+g.main.toLowerCase()+' prep',[60,140,260]],
    ['ovenSlot','Extra cooking space',[150]],
    ['drinkSpeed','Faster drinks',[60,180]],
    ['drinkSlot','Drink shelf',[120]],
    ['mk_'+g.id,'Makeover and more guests',[300,600,1100]]
  ];
  rows.forEach(([key,label,costs],i)=>{
    const id=upKey(key,g.id),lv=upLv(key,g.id),cost=costs[lv],y=165+i*86;
    fittedLabel(label,332,y,400,25);
    for(let j=0;j<costs.length;j++)starIcon(606+31*(j-(costs.length-1)/2),y,15,j<lv);
    const armed=plaza.armed===id;
    townBtn(780,y,194,!cost?'Max':armed?'Buy for '+cost+'?':cost+' coins',()=>{
      if(!cost||save.coins<cost)return sfx.no();
      if(!armed){plaza.armed=id;return;}
      const next={...save,coins:save.coins-cost,up:{...save.up,[id]:lv+1}};
      plaza.armed=null;
      if(!writeVerified(SAVE_KEY,next))return saveNotice(false);
      save=next;bgCache.clear();sfx.star();
    },!cost||save.coins<cost?'#987665':armed?'#be6734':'#25856b');
  });
}

function districtPiece(n,x,y,k){
  townIngredient(Math.floor(n/6),n%6,x,y,k);
}
function districtIngredients(g,o){
  return [o.choice,...(o.tops||[])].filter(Boolean).map(id=>g.menu.find(a=>a.id===id).art);
}
function districtDish(g,o,x,base,k){
  const i=g.index,ids=districtIngredients(g,o),scale=k*[.76,.61,.70,.63,.65,.74,.59,.71][i];
  const foot=[42,68,46,68,67,48,68,49][i];
  ctx.save();
  ctx.translate(x,base);ctx.scale(scale,scale);
  if(o.burnt)ctx.filter='brightness(38%) saturate(50%)';
  const order=[g.base%6];
  if(i===0&&o.choice)order.push(1);
  const extra=[];
  for(const n of ids){
    if(Math.floor(n/6)===i)order.push(n%6);
    else if(i===4||i===6||i===7)order.push(n-6*i);
    else extra.push(n);
  }
  if(i===1)coneStand(0,-7,1);
  stallDish(i,order,0,-foot,1,o.cooked?3:0,false,true,o.cooked);
  // Place garnishes on the food surface. The centre of a donut is open
  // and a smoothie has one narrow rim for both fruit and other toppings.
  if(i===3){
    const gap=Math.min(25,76/Math.max(1,ids.length));
    ids.forEach((n,j)=>districtPiece(n,(j-(ids.length-1)/2)*gap,-foot-27+j%2*5,gap/42));
  }else if(i===0||i===5){
    const spots=i===0?[[-40,1],[34,1],[0,-31],[-25,-5]]:[[-41,-32],[39,-32],[0,-49]];
    extra.forEach((n,j)=>{
      const [u,v]=spots[j];
      districtPiece(n,u,v-foot,i===0 ? .42 : .69);
    });
  }else if(i===1){
    const gap=Math.min(28,66/Math.max(1,extra.length));
    extra.forEach((n,j)=>districtPiece(n,(j-(extra.length-1)/2)*gap,-foot-31+j%2*7,gap/48));
  }else if(i===2){
    // Leave the yolk and butter visible even on a fully loaded stack.
    const spots=order.includes(2)?[[33,-45],[13,-25],[-38,-19],[-1,-61]]:
      order.includes(3)?[[-31,-43],[-10,-25],[22,-60],[39,-21]]:
        [[-33,-38],[32,-37],[-9,-21],[15,-25]];
    extra.forEach((n,j)=>districtPiece(n,spots[j][0],spots[j][1]-foot,.61));
  }
  if(o.burnt)ctx.filter='none';
  ctx.restore();
}
function districtTicket(g,it,p){
  g.draw({...it,cooked:true},p.x,p.y+10,g.index===1||g.index===3 ? .42 : .48);
  const ids=districtIngredients(g,it);
  ids.forEach((n,j)=>{
    const step=Math.min(20,80/ids.length), x=p.x+(j-(ids.length-1)/2)*step;
    circ(x,p.y+23,step*.5,'#fffaf1',1.2,'#ce9f79');
    districtPiece(n,x,p.y+23,step/53);
  });
}
// Share the same positions for drawing, dropping, swapping and picking up food.
function districtSlot(L,i,n){
  const id=P.g.index,width=(n===3?52:73)*L.KS;
  const foot=[9,-9,-33,-9,-10,-8,-6,-36][id];
  const fit=[125,136,124,124,124,133,124,137][id];
  return {x:L.oven.x+(i-(n-1)/2)*width,y:L.oven.y+foot*L.KS,width,k:width/fit};
}
function districtMachine(g,n,oven){
  const id=g.index;
  if(id===2||id===7){
    // The same full-width grill and heat surface used by Burger Bar.
    blit(cookerSprite(g),0,0,220,250,OVEN_K);
    return;
  }
  contactShadow({x:0,y:id===0?59:79},0,94,1);
  if(id===0){
    shadowOn(8,5,.27);
    rr(-88,-53,176,115,12);fs(vgrad(-53,62,'#e7a659','#9d532a'),3,INK);shadowOff();
    marketFit(64,0,56,182,144);
    return;
  }
  const edge=INK,col=['','#f290ae','','#6ccbc0','#ec8161','#fa96ae','#e87954'][id];
  const box=(x,y,w,h,r,c)=>{rr(x,y,w,h,r);fs(c,2.8,edge);};
  for(const x of [-70,53])box(x,65,17,14,5,vgrad(65,79,'#55362d','#936650'));
  shadowOn(10,5,.25);
  box(-83,-8,166,78,13,glow(-9,13,91,col));shadowOff();
  box(-82,5,164,44,9,glow(-5,19,80,shade(col,.21)));
  box(-87,-12,174,21,7,vgrad(-12,9,'#fffdfa','#c3b9b4'));
  line(-78,-5,77,-5,3,'#fffef3');
  for(let j=-3;j<=3;j++)line(j*8,55,j*8,63,3,shade(col,-.65));
  gloss(-71,24,3,9,.75);line(-69,56,-53,56,3,'#fff8');
  const step=n===3?52:73;
  oven.forEach((o,i)=>{
    const x=(i-(n-1)/2)*step,k=step/73;
    ctx.save();ctx.translate(x,0);
    circ(0,32,12,'#59332240',0);
    circ(0,29,12,glow(-2,28,13,'#ffcc38'),2.6,edge);
    line(0,33,0,20,3,edge);gloss(-6,25,2,3);
    circ(19,28,3.7,o?.st==='done'?'#73f58a':o?.st==='bake'?'#ffe66d':'#ffefd7',1.6,edge);
    ctx.translate(0,-9);ctx.scale(k,k);
    if(id===1||id===5){
      box(-34,-58,68,58,9,shade(col,.55));
      box(-35,-62,70,12,5,glow(-12,-61,48,col));line(-28,-58,-9,-58,2,'#fff9');
      box(-30,-46,60,46,5,vgrad(-46,0,'#d8c3c0','#fffaf0'));
      if(id===1)box(-8,-45,16,9,3,'#dbd6de');
      else for(let j=-2;j<=2;j++)line(j*10,-39,j*10,-6,3,'#edb7ac');
    }else if(id===3){
      box(12,-44,19,33,8,'#a7efe5');
      box(-23,-53,46,53,9,vgrad(-53,0,'#f5ffff','#a6d7e0'));
      box(-26,-60,52,10,4,glow(-4,-57,30,col));
      box(-9,-66,18,6,3,col);
      for(let j=0;j<3;j++)line(-18,-36+j*9,-12,-36+j*9,2,'#548f98');
    }else{
      ell(0,-1,34,9,'#4f4042',2,edge);
      ell(0,-2,28,6,o?.st==='bake'?'#ffb743':'#9e8272',1.5,edge);
      if(id===6&&(!o||o.st==='fly'))marketPic(56,0,-22,60,47);
      if(id===4){
        line(18,-18,33,-33,9,edge);line(18,-18,33,-33,5,'#e67e53');
        ctx.beginPath();ctx.moveTo(-32,-24);ctx.bezierCurveTo(-26,6,26,6,32,-24);fs(glow(-8,-19,33,'#826e75'),3,edge);line(-22,-13,-15,-9,2,'#fff9');
        ell(0,-24,32,10,'#a28e91',2.5,edge);
      }
    }
    ctx.restore();
  });
}
function drawDistrictCooker(L){
  const {g,oven}=P,{x,y}=L.oven;
  ctx.save();ctx.translate(x,y);ctx.scale(L.KS,L.KS);
  districtMachine(g,oven.length,oven);
  ctx.restore();
  oven.forEach((o,i)=>{
    if(!o||o.st==='fly')return;
    const sp=cookerSlot(L,i,oven.length),s=sp.width/73;
    if(g.index===4){
      // Only the noodles and toppings go into the wok. The bowl stays off the heat.
      ctx.save();ctx.translate(sp.x,sp.y);ctx.scale(s,s);
      if(o.st==='burnt')ctx.filter='brightness(38%)';
      marketPic(25,0,-26,54,22);
      const items=districtIngredients(g,o.item);
      items.forEach((n,j)=>districtPiece(n,(j-(items.length-1)/2)*Math.min(15,52/items.length),-32+j%2*6,.39));
      ctx.restore();
    }else if(g.index===3){
      const c=g.menu.find(a=>a.id===o.item.choice).c;
      ctx.save();ctx.translate(sp.x,sp.y);ctx.scale(s,s);
      rr(-21,-39,42,37,7);fs(vgrad(-39,0,shade(c,.5),c),0);
      ell(0,-37,21,4,shade(c,.6),0);
      line(-15,-30,-15,-11,4,'#ffffff95');
      for(let j=0;j<5;j++)circ(-8+5*j,-8-(j*13+o.t*17)%26,1.7,'#fff9',0);
      ctx.restore();
    }else{
      ell(sp.x,sp.y,sp.width*.4,5*s,'#50251444',0);
      drawPortion(o,sp.x,sp.y,sp.k,1);
    }
    if(!g.cold && o.st==='bake')cookingDetails({...sp,y:sp.y-25*s},false,o.t+i*.2);
    const clearance=[61,78,60,86,66,78,75,49][g.index];
    drawCookTimer(o,sp.x,sp.y-17-(clearance-17)*s);
  });
}
