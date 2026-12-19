/* The town kitchens share Food Street's engine, but stay outside the
   five-shop campaign (their stars count on the Easy, Normal and Hard
   leaderboards from v0.90, t_board.js). Each menu lists a base,
   its fillings (three unless districtChoices says otherwise) and then the
   toppings, by market illustration number. Numbers from 100 are TOWN_EXTRA. */
const districtMenus=[
  ['Roll',     'taco',   [0,2,3,4,5,39,40,27,28],   ['gbread','gelato']],
  ['Sundae',   'burger', [6,7,8,9,100,101,34,102,10],['churro','cocoa']],
  ['Stack',    'pizza',  [12,14,15,16,17,19,23,22,35],['donut','cocoa']],
  ['Smoothie', 'pasta',  [109,18,110,111,19,20,22,23,21],['donut','cone']],
  ['Noodles',  'taco',   [25,27,28,43,26,29,39,41,45],['fries','gelato']],
  ['Donut',    'pizza',  [30,103,104,105,106,107,31,32,108],['cocoa','sundae']],
  ['Dumpling', 'pasta',  [36,37,38,41,39,40,5,45,27],['bstick','cone']],
  ['Skewer',   'burger', [42,43,46,47,44,45,41,29,28],['fries','sundae']]
];
const districtId=i=>'district'+i;
// Donut Dock's base was a board of plain donuts, and its first dough (Classic) the same donuts: a donut tapped, then
// another (Jared, Dec 19: "why are there two donuts that you have to click"). Here a dough board puts the donut
// straight on a plate, with no base board on the counter; the three doughs move one column left (f_shops.js binSlots),
// leaving a gap between the doughs and the toppings.
const NO_BASE=[5];
// Sundae Bay has five ice cream flavours and three toppings.
const districtChoices={1:5};
const districtNames={
  1:{8:'Strawberry',34:'Rainbow sprinkles',10:'Chocolate drizzle'},
  3:{19:'Strawberry'},
  5:{31:'Chocolate glaze',32:'Strawberry glaze'}
};
stalls.forEach(({name,col},index)=>{
  const id=districtId(index),[main,pattern,arts,sides]=districtMenus[index];
  const {pal,fruit}=SHOPS[pattern];
  const menu=arts.map(art=>{
    const extra=TOWN_EXTRA[art];
    if(extra)return {art,id:id+'_'+art,name:extra.name,c:extra.c};
    const row=Math.floor(art/6),n=art%6;
    const names={8:'Berry scoop',19:'Strawberry',29:'Pepper strips',32:'Berry icing',44:'Pepper chunks',...districtNames[index]};
    return {art,id:id+'_'+art,name:names[art]||stalls[row].foods[n],c:foodTints[row][n]};
  });
  const nC=districtChoices[index]||3;
  SHOPS[id]={id,index,district:true,name,main,pattern,fruit,price:12,
    station:['rolling mat','freezer','griddle','blender','wok','glazing rack','steamer','grill'][index],
    cold:[0,1,3,5].includes(index),mode:'whole',cooker:'grill',base:arts[0],baseName:menu[0].name,noBase:NO_BASE.includes(index),
    choices:menu.slice(1,1+nC),tops:menu.slice(1+nC),menu,
    pal:{...pal,wall:[shade(col,.88),shade(col,.66)],wains:[col,shade(col,-.22)],
      awn:[col,'#fff9e9'],awnEdge:shade(col,-.4),trim:shade(col,-.24)},
    draw(o,x,base,k=1,onTray=false){districtDish(this,o,x,base,k,onTray);}
  };
  SIDE_OF[id]=sides;
  MK_NAMES[id]=[name,'Cozy '+name,'Deluxe '+name,'Grand '+name];
});

let districtReturn=null;
function backDistrict(shop){
  districtReturn=shop;
  go('plaza');
}
// Before the split, either mode advanced village.levels. Preserve that access
// without inventing stars or Quick wins for old saves. Which setting it came from can't be told,
// so it stays open on every difficulty (as old stars do, zj_stars.js); past it, levels lock per setting.
// 20 levels like the first five shops: 15, then an Expert row (16-20) that opens after level 15.
const districtCount=LEVEL_N;
const legacyAccess=shop=>village().levels?.[shop]||0;
const quickWon=(shop,i)=>!!((village().quickWins?.[shop]||0)&(1<<i));
// Cleared means the 15 main levels, as for the first five shops' champion stickers.
function districtCleared(shop,n=MAIN_N){
  const levels=levelsOf(districtId(shop));
  for(let i=0;i<n;i++){
    if(!levels[i])return false;
  }
  return true;
}
function districtOpen(shop,i,quick=false){
  return i<=legacyAccess(shop)||(quick?quickWon(shop,i-1):unlocked(i,districtId(shop)));
}

function districtLevels(){
  const {shop,quick}=plaza,g=SHOPS[districtId(shop)];
  levelMapBackground(g.id);
  drawSeasonFx(VX0,VY0,VX1-VX0,VY1-VY0,40,2.6);
  const w=levelRibbon(g.id);
  townAction(500,sectionY,w+10,68,()=>townPage('recipes',{shop,quick}));
  menuCoins();
  if(!quick){
    drawDiffButtons(HDR.y);
    for(const [id] of DIFF_UI)townAction(diffBtnX(id),HDR.y,DIFF_TW[id],88,()=>{
      diffDown({s:{x:diffBtnX(id),y:HDR.y}},HDR.y);
    });
  }else{
    pill(diffLeft(),HDR.top,DIFF_GW,HDR.h,'#fff8ee');
    fittedLabel('One order at a time',diffLeft()+DIFF_GW/2,HDR.y,DIFF_GW-SP.xl,24);
  }
  // Kitchen and Quick play sit either side of the shop's ribbon, on the map's top edge.
  const tab=(x,label,on,col,fn)=>{townBtn(x,sectionY,176,label,fn,on?col:'#ac8570',50);};
  const room=Math.max(0,(w-262)/2);
  tab(190-room*0.4,'Kitchen',!quick,'#278872',()=>plaza.quick=false);
  tab(810+room*0.4,'Quick play',quick,'#e38333',()=>plaza.quick=true);
  let next=true;
  for(let i=0;i<districtCount;i++){
    const p=nodePos(i),open=districtOpen(shop,i,quick);
    const score=quick?Number(quickWon(shop,i)):levelsOf(g.id)[i]||0;
    // the yellow "next" is the first level not yet won on this setting (Relaxed and Quick play: any win)
    const won=quick?score:modeStarsAt(g.id,i,score);
    drawLevelNode(g.id,i,p,open,score,open&&!won&&next,i>=MAIN_N,quick);
    if(!won)next=false;
    townAction(p.x,p.y,101,101,()=>{
      if(!open)return sfx.no();
      if(quick)return beginTownCook('stalls',shop,i);
      startAny(g.id,i);go('play');
    });
  }
  // Upgrades, the shop studio and decor are behind the bag button, as in the first five shops.
}
function districtMenu(){
  const {shop}=plaza,g=SHOPS[districtId(shop)],ul=unlockList(g);
  drawMapBg(false);
  pill(258,66,484,58,'#fff8ee');
  fittedLabel(g.name+(plaza.quick?' • Quick play':' menu'),500,96,450,30,'#ff5a7a');
  if(plaza.quick){
    // These orders come from the six Quick bins, independent of Kitchen unlocks.
    const stall=stalls[shop],recipe=marketRecipe(shop,0,4);
    const cards=stall.foods.map((name,i)=>({
      name,lvl:0,draw:(x,y)=>blit(districtBin(6*shop+i),x,y,120,120,.83)
    }));
    drawMenuCards(g.id,[cards]);
    pill(85,367,830,209,'#fff8ee');
    const k=[1.05,.92,1,1,.99,1,1,1][shop];
    const y=[467,495,467,484,471,470,476,452][shop];
    stallDish(shop,recipe,241,y,k);
    fittedLabel('Try this order',614,408,476,25,'#b6444b');
    recipe.forEach((n,i)=>{
      const x=614+(i-(recipe.length-1)/2)*94;
      townIngredient(shop,n,x,469,1.3);
      if(i)txt('+',x-47,469,26,INK,'center',700);
    });
    fittedLabel(stall.verb+' and serve!',614,533,466,24);
    return;
  }
  // A fully assembled order stays in its own space above the menu.
  const example={choice:g.choices[0].id,tops:g.tops.slice(0,2).map(t=>t.id),cooked:true};
  const k=[.85,.82,1,.79,.88,.86,.92,1][shop];
  g.draw(example,831,94+[32,35,37,42,35,37,37,13][shop],k);
  const items=g.menu.map(({id,art,name})=>({
    id,name,lvl:Math.max(0,ul.findIndex(row=>row.includes(id))),
    draw:(x,y)=>blit(districtBin(art),x,y,120,120,.83)
  }));
  const [choices,toppings]=menuItems(g.id);
  const drink=choices.find(it=>it.id==='drink');
  const sides=toppings.filter(it=>SIDE_OF[g.id].includes(it.id));
  drawMenuCards(g.id,[
    [...items.slice(0,4),drink,sides[0]],
    [...items.slice(4),sides[1]]
  ],i=>districtOpen(shop,i));
  fittedLabel('Base, filling, toppings, '+stalls[shop].verb.toLowerCase()+', serve!',500,584,846,24);
}
// Each town kitchen buys its own kitchen upgrades and decor, on two tabs.
// Town kitchens use the same upgrade screen as the first five shops: the same cards,
// the same Kitchen, Guests, Decor and Makeovers tabs, and the same prices.
stalls.forEach((_,i)=>{
  const d=districtId(i),g=SHOPS[d],st=g.station;
  UPS.push(
    {id:d+'_ovenSpeed',base:'ovenSpeed',tab:0,shop:d,town:1,name:'Speedy '+st,info:'Cooks faster',max:3,cost:coinCosts(60,140,260)},
    {id:d+'_ovenSlot',base:'ovenSlot',tab:0,shop:d,town:1,name:'Bigger '+st,info:'3 at once',max:1,cost:coinCosts(150)},
    {id:d+'_drinkSpeed',base:'drinkSpeed',tab:0,shop:d,town:1,name:'Fast drinks',info:'Fewer presses',max:2,cost:coinCosts(50,240)},
    {id:d+'_drinkSlot',base:'drinkSlot',tab:0,shop:d,town:1,name:'Drink shelf',info:'Keeps a drink ready',max:1,cost:coinCosts(120)},
    ...OWN_UP_LIST.filter(o=>!(g.cold&&o.id==='warmer')).map(o=>({...o,id:d+'_'+o.id,base:o.id,shop:d,town:1})),
    {id:'mk_'+d,tab:2,shop:d,town:1,max:3,cost:coinCosts(300,600,1100)});
});
function districtAffordable(shop){
  const d=districtId(shop);
  return UPS.some(u=>u.shop===d&&canBuy(u));
}
// From a results card, open the first tab with something to buy (as the first five shops do);
// from the kitchen's own Upgrades button, keep the last tab.
function openTownUps(shop,pick=false){
  const d=districtId(shop);
  if(pick)shopTab=[2,0,3,1].find(k=>UPS.some(u=>u.shop===d&&u.tab===k&&canBuy(u)))??0;
  townNext=d;go('shop');
}
// Town drinks used to max out at two levels (one press). They now have three like the
// first five shops, so a maxed-out drink station moves to the new top level.
function moveDrinks(s){
  if(!s||s.up3)return s;
  s.up3=1;
  const up=s.up&&typeof s.up==='object'?s.up:(s.up={});
  stalls.forEach((_,i)=>{const k=districtId(i)+'_drinkSpeed';if(up[k]>=2)up[k]=3;});
  return s;
}
{
  const ns=normalizeSave;
  normalizeSave=function(s){return moveDrinks(ns(s));};
  const had=!!save.up3;
  moveDrinks(save);
  if(!had&&stalls.some((_,i)=>save.up[districtId(i)+'_drinkSpeed']===3))persist();
}

// The fast-drink upgrade had a middle level that changed nothing (2 presses, then 2 again).
// It is now two real levels everywhere: 2 presses, then 1. A chef who paid for the dead level
// gets those coins back (once per shop), and the top level stays the top level.
function moveDrinkLevels(s){
  if(!s||s.up4)return s;
  s.up4=1;
  const up=s.up&&typeof s.up==='object'?s.up:(s.up={});
  const keys=['drinkSpeed',...SHOP_LIST.filter(id=>id!=='bakery').map(id=>id+'_drinkSpeed'),...stalls.map((_,i)=>districtId(i)+'_drinkSpeed')];
  let refund=0;
  for(const k of keys){
    const v=up[k]|0,town=k.startsWith('district');
    if(v>=3){up[k]=2;if(!town)refund+=coinCost(120);}   // bought the dead level on the way to the top
    else if(v===2){up[k]=1;refund+=coinCost(120);}       // stuck on the dead level
  }
  if(refund)s.coins=(s.coins|0)+refund;
  return s;
}
{
  const ns=normalizeSave;
  normalizeSave=function(s){return moveDrinkLevels(ns(s));};
  const had=!!save.up4, before=JSON.stringify(save.up);
  moveDrinkLevels(save);
  if(!had&&JSON.stringify(save.up)!==before)persist();
}

// Music, the tip jar and decor used to be shared by every shop. Old saves give each shop a copy of
// what was bought, so nothing is lost; from then on each shop upgrades its own.
function moveUpgrades(s){
  if(!s||s.up2)return s;
  s.up2=1;
  const up=s.up&&typeof s.up==='object'?s.up:(s.up={});
  const shops=[...SHOP_LIST.filter(id=>id!=='bakery'),...stalls.map((_,i)=>districtId(i))];
  for(const key of OWN_UPS)if(up[key])for(const shop of shops)if(up[shop+'_'+key]===undefined)up[shop+'_'+key]=up[key];
  return s;
}
{
  const ns=normalizeSave;
  normalizeSave=function(s){return moveUpgrades(ns(s));};
  // The chef already loaded before this file ran.
  const had=!!save.up2;
  moveUpgrades(save);
  if(!had&&OWN_UPS.some(k=>save.up[k]))persist();
}

// Sushi Cove used to be open from the start. Now it opens after Burger Bar like the rest; old saves
// that played it, or bought any kitchen, keep it open.
function moveKitchens(s){
  if(!s||s.up5)return s;
  s.up5=1;
  const v=s.village&&typeof s.village==='object'?s.village:{};
  const lv=s.lv?.district0||{}, played=Object.values(lv).some(Boolean)||!!v.quickWins?.[0]||!!v.levels?.[0]||!!s.stats?.dish?.district0||(s.album?.district0||[]).length>0;
  const bought=[6,7,8,9,10,11,12].some(i=>v.buildings?.[i]);
  if(played||bought)s.village={...v,buildings:{...v.buildings,5:true}};
  return s;
}
{
  const ns=normalizeSave;
  normalizeSave=function(s){return moveKitchens(ns(s));};
  const had=!!save.up5;
  moveKitchens(save);
  if(!had)persist();
}

function districtPiece(n,x,y,k){
  townIngredient(Math.floor(n/6),n%6,x,y,k);
}
function districtIngredients(g,o){
  return [o.choice,...(o.tops||[])].filter(Boolean).map(id=>g.menu.find(a=>a.id===id).art);
}
function districtDish(g,o,x,base,k,onTray){
  const i=g.index,ids=districtIngredients(g,o),scale=k*[.76,.68,.70,.63,.65,.74,.59,.71][i];
  const foot=[42,68,46,68,67,48,68,34][i];
  ctx.save();
  // Match the shallow plate perspective of Pasta Palace. The cooker
  // and ticket keep their own origins.
  const drop=onTray?[4,6,5,7,12,4,8,0][i]*k:0;
  ctx.translate(x,base+drop);
  if(onTray)ell(0,-3*k,[45,24,45,27,43,47,49,44][i]*k,7*k,'#62371938',0);
  ctx.scale(scale,scale);
  if(o.burnt)ctx.filter='brightness(38%) saturate(50%)';
  // Sundae Bay, the Smoothie Bar and Donut Dock draw their own menus (town_menu.js).
  if(MENU_DISH[i]&&artOK(...dishKeys)){
    if(i===1)coneStand(0,-7,1);
    MENU_DISH[i](ids,o,foot,onTray);
    if(o.burnt)ctx.filter='none';
    ctx.restore();
    return;
  }
  const order=[g.base%6];
  if(i===0&&o.choice)order.push(1);
  const extra=[];
  for(const n of ids){
    if(Math.floor(n/6)===i)order.push(n%6);
    else if(i===0||i===3||i===4||i===6||i===7)order.push(n-6*i);
    else extra.push(n);
  }
  if(i===1)coneStand(0,-7,1);
  // Skewers stay raw, without grill lines, until they come off the grill.
  stallDish(i,order,0,-foot,1,o.cooked?3:0,false,true,i===7?!!o.cooked:o.cooked,[1,2,5].includes(i)?extra:[]);
  // Keep garnishes clear of the open centre of the donut.
  const drawn=n=>(i===5&&loadedOK('dnf')&&donutFruit[n])||(i===1&&loadedOK('sdt')&&scoopToppings[n]);
  for(let j=extra.length-1;j>=0;j--)if(drawn(extra[j]))extra.splice(j,1);
  if(i===5){
    const spots=[[-42,-31,-.45],[38,-37,.51],[23,7,.24],[-25,5,-.14],[0,-53,.3],[46,-11,-.15]];
    for(let j=0;j<extra.length*2;j++){
      const [u,v,a]=spots[j];
      prepPiece(extra[j%extra.length],u,v-foot,18+j%2*3,a);
    }
  }else if(i===1){
    const berries=extra.filter(n=>n!==34&&n!==35);
    const top=-foot-27;
    for(const n of extra){
      if(n!==34&&n!==35)continue;
      const count=n===34?14:8;
      for(let j=0;j<count;j++){
        const u=-32+(j*23)%65,v=top-21+u*u*.016+(j*13)%22;
        if(n===34)line(u-2,v,u+2,v+(j%2?3:-3),3.3,CONFETTI[j%CONFETTI.length]);
        else {circ(u,v,3.7,'#673121',1,'#411f18');gloss(u-1,v-1,1.6,1);}
      }
    }
    for(let j=0;j<berries.length*2;j++){
      const u=[-24,23,-9,9][j];
      prepPiece(berries[j%berries.length],u,top-27+u*u*.022,16,j%2?.27:-.31);
    }
  }else if(i===2&&!loadedOK('din')){
    // Leave the yolk and butter visible even on a fully loaded stack.
    const spots=order.includes(2)?[[32,-36],[13,-23],[-36,-20],[43,-20]]:
      order.includes(3)?[[-31,-39],[-10,-25],[3,-46],[39,-21]]:
        [[-33,-36],[32,-34],[-15,-21],[15,-22]];
    extra.forEach((n,j)=>{
      const [u,v]=spots[j];
      if(n===23){
        for(const [x,y] of [[-7,1],[3,-6],[7,6]])prepPiece(n,u+x,v+y-foot,14);
      }else districtPiece(n,u,v-foot,.53);
    });
  }
  if(o.burnt)ctx.filter='none';
  ctx.restore();
}
function districtTicket(g,it,p){
  // Short skewers need more lift than a tall drink to centre the serving
  // between the bubble's top and the row of ingredient icons.
  const lift=[3,8,6,10,9,5,8,-7][g.index];
  const scale=[.52,.42,.51,.42,.48,.48,.48,.59][g.index];
  g.draw({...it,cooked:true},p.x,p.y+lift+9,scale*1.08);
}
// The ticket keeps the ingredient key visible even after folding or blending.
function districtLabels(g,it,x,y,k){
  const ids=districtIngredients(g,it);
  if(!ids.length)return;
  const step=k*Math.min(20,80/ids.length);
  ids.forEach((n,j)=>{
    const u=x+(j-(ids.length-1)/2)*step;
    circ(u,y,step*.5,'#fffaf1',1.2*k,'#ce9f79');
    districtPiece(n,u,y,step/53);
  });
}
// Share the same positions for drawing, dropping, swapping and picking up food.
function districtSlot(L,i,n){
  const id=P.g.index,width=(n===3?52:73)*L.KS;
  const foot=[9,-9,-12,-9,-10,-8,-10,-40][id];
  const fit=[125,136,124,124,124,133,124,137][id];
  return {x:L.oven.x+(i-(n-1)/2)*width,y:L.oven.y+foot*L.KS,width,k:width/fit};
}
function districtMachine(g,n,oven){
  const id=g.index;
  if(id===7){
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
  // Each kitchen has its own colour: Sundae Bay's ice-blue freezer, Pancake Stack's
  // blueberry griddle and Dumpling Den's bamboo steamer read apart from the others.
  const edge=INK,col=['','#7ec4e6','#a698e8','#6ccbc0','#ec8161','#fa96ae','#9ccf66'][id];
  const box=(x,y,w,h,r,c)=>{rr(x,y,w,h,r);fs(c,2.8,edge);};
  for(const x of [-70,53])box(x,65,17,14,5,vgrad(65,79,'#55362d','#936650'));
  shadowOn(10,5,.25);
  box(-83,-8,166,78,13,glow(-9,13,91,col));shadowOff();
  box(-82,5,164,44,9,glow(-5,19,80,shade(col,.21)));
  if(id===2){
    // A dark cast-iron griddle plate with a grease rail along the front.
    box(-90,-16,180,25,8,vgrad(-16,9,'#6d6676','#2c2932'));
    line(-80,-10,80,-10,3,'#ffffff40');
    box(-86,5,172,6,3,vgrad(5,11,'#f4efff','#b9b0cc'));
  }else{
    box(-87,-12,174,21,7,vgrad(-12,9,'#fffdfa','#c3b9b4'));
    line(-78,-5,77,-5,3,'#fffef3');
  }
  if(id===6)for(const y of [55,63]){
    // Two bamboo poles along the base, with their joints marked.
    line(-76,y,76,y,5,shade(col,-.5));line(-76,y-1,76,y-1,2,shade(col,.35));
    for(const x of [-52,-12,28,64])line(x,y-3,x,y+3,2.5,shade(col,-.65));
  }else for(let j=-3;j<=3;j++)line(j*8,55,j*8,63,3,shade(col,-.65));
  gloss(-71,24,3,9,.75);line(-69,56,-53,56,3,'#fff8');
  if(id===1)for(const [x,d] of [[-56,13],[-50,8],[-19,10],[19,12],[52,9],[58,14]]){
    // Short icicles under the freezer's top lip, kept clear of the dials.
    ctx.beginPath();ctx.moveTo(x-3.5,8);ctx.quadraticCurveTo(x-1,8+d,x,9+d);ctx.quadraticCurveTo(x+1,8+d,x+3.5,8);ctx.closePath();
    fs('#e6f7ff',1.8,edge);
  }
  const step=n===3?52:73;
  oven.forEach((o,i)=>{
    const x=(i-(n-1)/2)*step,k=step/73;
    ctx.save();ctx.translate(x,0);
    circ(0,32,12,'#59332240',0);
    circ(0,29,12,glow(-2,28,13,'#ffcc38'),2.6,edge);
    line(0,33,0,20,3,edge);gloss(-6,25,2,3);
    circ(19,28,3.7,o?.st==='done'?'#73f58a':o?.st==='bake'?'#ffe66d':'#ffefd7',1.6,edge);
    ctx.translate(0,-9);ctx.scale(k,k);
    if(id===1){
      // A frosted glass cabinet with an arched top and frost along its floor.
      const arch=(r,top)=>{ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(-r,top);ctx.arc(0,top,r,Math.PI,0);ctx.lineTo(r,0);ctx.closePath();};
      arch(34,-30);fs(glow(-10,-50,46,col),2.8,edge);
      arch(27,-30);fs(vgrad(-57,0,'#f1fbff','#b4e1f4'),2.2,edge);
      ctx.save();arch(27,-30);ctx.clip();
      ctx.beginPath();ctx.moveTo(-28,1);for(let j=0;j<6;j++)ctx.arc(-22.5+j*9,-1,4.5,Math.PI,0);ctx.lineTo(28,1);ctx.closePath();fs('#ffffff',0);
      line(-17,-44,-9,-52,3,'#fff');line(-19,-34,-16,-37,3,'#fff');
      ctx.restore();
      ctx.save();ctx.translate(0,-64);
      for(let a=0;a<3;a++){ctx.rotate(Math.PI/3);line(-7.5,0,7.5,0,5,edge);}
      for(let a=0;a<3;a++){ctx.rotate(Math.PI/3);line(-6.5,0,6.5,0,2.6,'#fff');}
      ctx.restore();
    }else if(id===5){
      box(-34,-58,68,58,9,shade(col,.55));
      box(-35,-62,70,12,5,glow(-12,-61,48,col));line(-28,-58,-9,-58,2,'#fff9');
      box(-30,-46,60,46,5,vgrad(-46,0,'#d8c3c0','#fffaf0'));
      for(let j=-2;j<=2;j++)line(j*10,-39,j*10,-6,3,'#edb7ac');
    }else if(id===3){
      box(12,-44,19,33,8,'#a7efe5');
      box(-23,-53,46,53,9,vgrad(-53,0,'#f5ffff','#a6d7e0'));
      box(-26,-60,52,10,4,glow(-4,-57,30,col));
      box(-9,-66,18,6,3,col);
      for(let j=0;j<3;j++)line(-18,-36+j*9,-12,-36+j*9,2,'#548f98');
    }else if(id===2){
      // A round batter ring on the plate that glows while a stack cooks.
      ell(0,-1,32,7,o?.st==='bake'?glow(0,-1,30,'#ff9d3d'):'#4a4552',2,'#1d1b22');
      ell(0,-2,24,4.5,null,1.6,o?.st==='bake'?'#ffd27a':'#77707f');
    }else if(id===6){
      // A steel steam pot with a water line; the basket sits on its rim.
      box(-31,-8,62,15,5,vgrad(-8,7,'#eef3f6','#98a6b2'));
      line(-24,0,24,0,2,'#ffffff90');
      ell(0,-8,32,6,'#c8d3dc',2.2,edge);
      ell(0,-8,25,3.8,o?.st==='bake'?'#e3f8ff':'#7d8e9a',1.4,edge);
      if(!o||o.st==='fly')marketPic(56,0,-22,60,47);
    }else{
      ell(0,-1,34,9,'#4f4042',2,edge);
      ell(0,-2,28,6,o?.st==='bake'?'#ffb743':'#9e8272',1.5,edge);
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
  // The machine only changes when a slot's state does, so each look is painted once (paintOnce() in c_art.js).
  if(g.index===7)districtMachine(g,oven.length,oven);
  else paintOnce('dmach|'+g.id+'|'+oven.map(o=>o?o.st:'-').join(),-150,-140,180,130,()=>districtMachine(g,oven.length,oven));
  ctx.restore();
  oven.forEach((o,i)=>{
    if(!o||o.st==='fly')return;
    const sp=cookerSlot(L,i,oven.length),s=sp.width/73;
    if(g.index===4){
      // Only the noodles and toppings go into the wok. The bowl stays off the heat.
      ctx.save();ctx.translate(sp.x,sp.y);ctx.scale(s,s);
      if(o.st==='burnt')ctx.filter='brightness(38%)';
      clipPan(0,-23,29,8);
      marketPic(25,0,-26,57,25);
      ctx.translate(0,-20);ctx.scale(.39,.32);
      stirFry(districtIngredients(g,o.item),false);
      ctx.restore();
    }else if(g.index===3){
      ctx.save();ctx.translate(sp.x,sp.y);ctx.scale(s,s);
      blendingFruit(districtIngredients(g,o.item),o.st==='bake'?o.t/P.bakeTime:1);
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
