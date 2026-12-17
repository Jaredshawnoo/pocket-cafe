/* Pocket Café • recipe cards and guided practice */
// A menu button: the glossy pill with a white label outlined in a darker shade of its colour (like the
// title buttons). A tap squashes it, then it springs back.
function cafeButton(x,y,w,label,col='#32996e',h=68,pad=28) {
  const d=lastPress&&!S().reduceMotion?T-lastPress.t:9;
  const k=d<0.6&&inBox(lastPress,x,y,w+12,h+12)?1-0.1*Math.exp(-7*d)*Math.cos(12*d):1;
  ctx.save();ctx.translate(x,y);ctx.scale(2-k,k);
  BTN_DOWN=k<0.97; button(0,0,w,h,col); BTN_DOWN=false;
  fittedLabel(label,0,-4,w-pad,26,'#fff',700,shade(col,-0.5));
  ctx.restore();
}
const recipeBook = { shop:'bakery', page:0, from:'menu' };
function mainName(g, choice) {
  return choice.replace(/ (sauce|patty)$/i,'')+' '+g.main.toLowerCase();
}
function recipes(shop) {
  const g = SHOPS[shop];
  const mains = g ? g.choices.map((c,i) => ({
    name: mainName(g,c.name),
    item: {t:'main', choice:c.id, tops:[g.tops[i%g.tops.length].id,g.tops[(i+2)%g.tops.length].id].sort()}
  })) : Object.keys(FROST).map((f,i) => ({
    name:FROST[f].name+' cupcake', item:{t:'cup',frost:f,spr:i!==1,cherry:i!==0}
  }));
  if (!g) mains.push({name:cookieName(),item:{t:'cookie'}});
  return [...mains,{name:(g?.fruit || ORANGE_FRUIT).name,item:{t:'juice'}},
    ...SIDE_OF[shop].map(t=>({name:SIDES[t].name,item:{t}}))];
}
function recipeParts(shop,it) {
  const g = SHOPS[shop];
  if (it.t==='main') return [g.baseName,g.choices.find(c=>c.id===it.choice).name,...g.tops.filter(t=>it.tops.includes(t.id)).map(t=>t.name)];
  if (it.t==='juice') return [{bakery:'Orange',pizza:'Lemon',taco:'Lime',burger:'Strawberries',pasta:'Grapes'}[g?.pattern||shop], 'Load the press','Squeeze until full','Serve the glass'];
  if (SIDES[it.t]) return [SIDES[it.t].name,'Tap the side station','Wait for the count','Tap again to serve'];
  const parts=['Flour + egg + sugar',it.t==='cup'?'Milk':'Chocolate chips','Mix, portion and bake'];
  if (it.t==='cup') parts.push(FROST[it.frost].name+' frosting', [it.spr?'Sprinkles':'',it.cherry?'Cherry':''].filter(Boolean).join(' + '));
  return parts;
}
function recipeIcon(shop,it,i,y) {
  const g=SHOPS[shop], x=573;
  if(it.t==='main') {
    if(i===0) {
      const old=P;
      try {P={g};drawGIcon('base',x,y,0.46);} finally {P=old;}
    } else if(i===1) {
      const j=g.choices.findIndex(c=>c.id===it.choice);
      blit(choiceBinSprite(g,j),x,y,110,120,0.42);
    } else {
      const top=g.tops.filter(t=>it.tops.includes(t.id))[i-2];
      blit(topBinSprite(g,g.tops.indexOf(top)),x,y,120,120,0.42);
    }
  } else if(it.t==='cup'||it.t==='cookie') {
    if(i===0) ['flour','egg','sugar'].forEach((key,j)=>drawIngIcon(key,x+(j-1)*19,y,0.33));
    if(i===1) drawIngIcon(it.t==='cup'?'milk':'chips',x,y,0.48);
    if(i===2) blit(ovenSprite(),x,y,220,250,0.18);
    if(i===3) blit(dispenserSprite(it.frost),x,y,120,130,0.36);
    if(i===4){
      if(it.spr)blit(sprinkleJarSprite(),x-(it.cherry?14:0),y,110,120,0.36);
      if(it.cherry)blit(cherryBowlSprite(),x+(it.spr?14:0),y,120,100,0.36);
    }
  } else if(i===0 || i===3) recipeArt(shop,it,x,y,0.42);
  else if(it.t==='juice') {
    const old=fruitFor;fruitFor=g?.fruit||ORANGE_FRUIT;
    try {drawFruit(x,y,0.55);} finally {fruitFor=old;}
  } else if(i===1) blit(sideStationSprite(it.t),x,y,140,150,0.36);
  else selectionMark(x,y);
}
function recipeArt(shop,it,x,y,k) {
  const g=SHOPS[shop];
  if (it.t==='main') g.draw({...it,k:'g',cooked:true},x,y+(shop==='pizza'?10:shop==='burger'?42:24)*k,k);
  else if (it.t==='cup') drawCupcake({...it,tiers:3,state:'baked'},x,y+22*k,k);
  else if (it.t==='juice') {
    const old=fruitFor; fruitFor=g?.fruit || ORANGE_FRUIT;
    try {drawGlass(x,y,1,k);} finally { fruitFor=old; }
  } else if (SIDES[it.t]) drawSide(it.t,x,y,k);
  else drawCookie(x,y,k);
}
// The first five shops on one row; outside Kids mode the eight Food Street kitchens sit on a second.
function bookTabs() {
  if(isKids()) return SHOP_LIST.map((id,i)=>({id,x:144+i*178,y:146,w:164,h:61}));
  return [...SHOP_LIST.map((id,i)=>({id,x:144+i*178,y:126,w:164,h:44})),
    ...TOWN_IDS.map((id,i)=>({id,x:500+(i-3.5)*112,y:176,w:104,h:40}))];
}
const regularOf=shop=>regulars[SHOPS[shop]?.district ? SHOPS[shop].index%regulars.length : SHOP_LIST.indexOf(shop)];
function openRecipes(from) {
  recipeBook.from=from;
  recipeBook.shop=from==='menu'?curShop:'bakery';
  if(!bookTabs().some(t=>t.id===recipeBook.shop)) recipeBook.shop='bakery';
  recipeBook.page=0; go('recipes');
}
function currentRecipe() { return recipes(recipeBook.shop)[recipeBook.page]; }
screens.recipes={
  enter() { if(P?.practice) P=null; Snd.setMood('menu'); },
  draw() {
    drawMapBg(false);
    const {shop,page}=recipeBook, card=currentRecipe(), parts=recipeParts(shop,card.item);
    txt('Recipe book',500,66,40,'#b63758');
    bookTabs().forEach(({id,x,y,w,h})=>{
      const active=id===shop;
      rr(x-w/2,y-h/2,w,h,h*0.36);fs(active?'#ffe7a3':'#fffaf0',3,active?'#c47638':'#d6ac92');
      fittedLabel(id==='bakery'?'Bakery':SHOPS[id].main,x,y,w-14,h>50?24:20);
    });
    rr(106,200,788,292,32);fs('#fff9ef',4,'#b37956');
    rr(121,215,336,262,23);fs('#ffe5d3',0);stitch(130,224,318,244,18);
    ell(289,386,116,27,'#edbea5',0);
    ell(289,376,116,29,'#fff',3,'#c99370');
    recipeArt(shop,card.item,289,card.item.t==='cup'?314:330,card.item.t==='cup'?1.26:1.62);
    fittedLabel(card.name,289,443,300,24);
    const step= Math.min(49,252/parts.length);
    parts.forEach((label,i)=>{
      const y=346+(i-(parts.length-1)/2)*step;
      circ(505,y,16,'#ffdf89',2,'#bd7642');txt(i+1+'',505,y,19,INK);
      recipeIcon(shop,card.item,i,y);
      fittedLabel(label,739,y,250,23);
    });
    if(page===0) {
      const [name,kind,acc]=regularOf(shop);
      drawCritter({kind,acc,col:KINDS.find(k=>k.kind===kind).cols[0],mood:'happy',blink:0},155,534,22);
      fittedLabel(name+"'s favourite",155,580,237,22,'#973452');
    }
    const n=recipes(shop).length;
    cafeButton(55,344,78,'‹','#bd7555',86);cafeButton(945,344,78,'›','#bd7555',86);
    txt((page+1)+' / '+n,799,66,25,INK);
    cafeButton(500,553,340,'Practice this recipe');
  },
  down({s}) {
    const r=recipeBook;
    if(inBox(s,500,553,348,84)) {startPractice();go('play');}
    else if(s.y>100 && s.y<196) {
      const tab=bookTabs().find(t=>inBox(s,t.x,t.y,t.w+12,t.h+6));
      if(!tab) return false;
      r.shop=tab.id;r.page=0;
    } else if(Math.abs(s.y-344)<64 && (s.x<100 || s.x>900)) {
      const n=recipes(r.shop).length;
      r.page=(r.page+n+(s.x<500?-1:1))%n;
    } else return false;
    sfx.paper(); return true;
  }
};
function startPractice() {
  const {shop}=recipeBook, r=currentRecipe();
  startAny(shop,14); P.practice=r; P.intro=false;
  P.sp={...P.sp,n:1,newItem:null}; P.queue=[{kind:'bunny',col:'#fff3f6',acc:'bow',items:[r.item]}];
  P.nextSpawn=0; P.spawned=0;
}
function practiceStep() {
  if (P.flyers.length || P.served || P.oven.some(Boolean) && !P.oven.some(o=>o?.st==='done')) return null;
  return hintRing();
}
function practiceHud() {
  const sg=practiceStep();
  let text=sg && hintWords(sg.id);
  if(sg?.id?.startsWith('tray') && P.g?.mode==='whole' && !P.trays[+sg.id[4]]?.cooked) text=P.g.district?'Tap the plate to '+stalls[P.g.index].verb.toLowerCase():'Tap the pizza to bake it';
  if(sg?.id==='bowl' && P.bowl.serv) text='Tap the bowl to portion it';
  if(sg?.id==='juicer' && P.juicer.orange && P.juicer.fill<1) text='Press to squeeze the fruit';
  pill(225,9,550,56,'#fff9ef','#b17a5e');
  fittedLabel(text || (P.served?'Nicely done!':waiting().length?'Watch it cook…':P.practice.name),500,37,514,26);
}
function practiceTap(s) {
  const sg=practiceStep(), target=sg && screens.play.targets().find(t=>t.id===sg.id);
  if(target && inBox(s,target.x,target.y,target.w,target.h)) target.tap();
  else { sfx.tap(); if(sg) sayHint(sg); }
  return true;
}
function practiceEnd() {
  dim();drawCard(568,372);
  txt('Recipe complete!',500,202,36,'#bd3958');
  recipeArt(P.shop,P.practice.item,500,286,P.practice.item.t==='cup'?0.86:1.1);
  fittedLabel(P.practice.name,500,370,480,23);
  cafeButton(376,441,210,'Recipes','#9969b9');cafeButton(624,441,210,'Again');
}
function practiceAgain(s) {
  if(inBox(s,376,441,220,84)) go('recipes');
  else if(inBox(s,624,441,220,84)) startPractice();
  return true;
}

/* Undo edits in tap order, independently of the sorted topping list used for matching. */
function rememberEdit(i) {
  if(P.practice || P.battle) return;
  const dish=P.trays[i];
  const before={...dish};
  if(dish.tops) before.tops=dish.tops.slice();
  if(dish.tf) before.tf=dish.tf.slice();
  (P.edits ||= []).push({dish,i,before});
}
function lastEdit() {
  while(P.edits?.length) {
    const e=P.edits[P.edits.length-1];
    if(P.trays[e.i]===e.dish && !e.dish.arriving) return e;
    P.edits.pop();
  }
}
function undoEdit() {
  const e=lastEdit();
  if(!e || P.drag) return;
  P.edits.pop();
  for(const key of Object.keys(e.dish)) delete e.dish[key];
  Object.assign(e.dish,e.before);
  delete e.dish.icingStart;
  P.flyers=P.flyers.filter(f=>f.taco!==e.dish && f.topped!==e.dish);
  P.sel=e.i;stS('tray'+e.i).kick(3);sfx.pop();
}
function canUndo() {
  return !P.battle && !P.intro && !P.paused && !P.result && !P.ended && !P.drag && !!lastEdit();
}
function drawUndo() {
  if(!canUndo()) return;
  pill(760,10,108,54,'#fff3d6','#9b5a39');
  retryIcon(784,37,22);fittedLabel('Undo',830,37,56,19);
}

const regulars=[
  ['Pip','bunny','bow','My favourite!'],['Maple','bear','glasses','Just right!'],
  ['Sunny','chick','flower','Tweet treat!'],['Miso','cat','scarf','Purrfect!'],
  ['Scout','fox','beanie','Best bite!']
];
function welcomeGuest(c) {
  if(P.battle||P.practice||P.team||P.chal||c.twin||c.critic) return;
  const shop=P.shop||'bakery', guestIndex=P.g?.district ? P.g.index%regulars.length : SHOP_LIST.indexOf(shop);
  // A familiar face orders the same house speciality, made from starter ingredients.
  if(c.arr===0 && P.lvl>=1) {
    const [name,kind,acc,thanks]=regulars[guestIndex];
    Object.assign(c,{name,kind,acc,thanks,col:KINDS.find(k=>k.kind===kind).cols[0]});
    const favourite=recipes(shop)[0].item;
    if(P.g) favourite.tops=favourite.tops.filter(has);
    else favourite.spr=has('spr');
    c.items[0]=favourite;
    c.items=fitOrder(c.items,P.g||null);
    c.regular=true;
  } else if(P.lvl>=4 && (P.lvl+guestIndex)%2===0 && c.arr===3 && orderFits([...c.items,{t:'juice'}],P.g||null) && has('juice') && !c.vip) {
    c.golden=true; c.patMax*=1.3;
    c.items.push({t:'juice'});
  }
}
function guestBadge(c) {
  if(c.state!=='wait' || (!c.regular&&!c.golden)) return;
  const x=c.x+54, y=c.y+35;
  circ(x,y,19,c.golden?'#ffcf38':'#fff5e4',3,'#854432');
  if(c.golden) starIcon(x,y,14,true); else heartIcon(x,y,10,true);
}
function orderName(it) {
  if(it.t==='main') return mainName(P.g,P.g.choices.find(c=>c.id===it.choice).name);
  if(it.t==='cup') return FROST[it.frost].name+' cupcake';
  if(it.t==='juice') return FRUIT().name;
  return SIDES[it.t]?.name || cookieName();
}
function serviceBonus(c) {
  if(P.battle) return 0;
  const r=P.report ||= {exact:0,run:0,chain:0,counts:{},bestTime:Infinity};
  const exact=!c.close;
  r.run=exact ? r.run+1 : 0;
  r.chain=Math.max(r.chain,r.run);
  if(exact) r.exact++;
  if(exact && !relaxed()) r.bestTime=Math.min(r.bestTime,c.t);
  for(const it of c.items) {
    const name=orderName(it);
    r.counts[name]=(r.counts[name]||0)+1;
  }
  const combo=r.run;
  if([3,5,10].includes(combo)) {
    P.milestone={at:P.t,combo};
    sfx.combo(Math.min(7,combo));
    if(!S().reduceMotion) for(const x of [170,830]) burst(x,215,combo*3,{shape:'star',colors:['#ffd23d','#ffa39c','#fff'],size:14,speed:350,g:160,life:1});
  }
  if(exact) {
    if(!S().reduceMotion) burst(c.x,c.y-60,7,{shape:'star',colors:['#fff8d1','#ffd23d'],speed:145,g:90,size:10,life:0.7});
    c.perfect=true;
  }
  return (exact?2:0)+(c.golden?8:0);
}
function drawMilestone() {
  const m=P.milestone;
  if(!m || P.t-m.at>1.65 || P.result || P.paused) return;
  const col=m.combo===10?'#ffc348':m.combo===5?'#ffafcd':'#95e2c3';
  pill(320,10,360,55,col,'#813f30');
  starIcon(355,38,17,true);starIcon(645,38,17,true);
  fittedLabel(m.combo+' perfect orders in a row!',500,38,240,23);
}
function recordShift() {
  if(P.practice || P.battle) return;
  const r=P.report ||= {exact:0,chain:0,counts:{},bestTime:Infinity};
  const key=[P.shop||'bakery',P.team?'team':P.chal?'challenge':save.mode,P.team?.size??(P.chal?'all':P.lvl)].join('/');
  const records=save.records ||= {}, prev=records[key]||{};
  const best=records[key]={chain:Math.max(r.chain,prev.chain||0),coins:Math.max(P.coins,prev.coins||0)};
  const time=Math.min(r.bestTime,prev.time??Infinity);
  if(isFinite(time)) best.time=time;
  r.best=best;
}
function drawShiftReport() {
  const r=P.report;
  drawCard(644,500);
  txt('Shift report',500,137,38,'#bd3958');
  const popular=Object.keys(r.counts).sort((a,b)=>r.counts[b]-r.counts[a])[0];
  const count=P.served+P.lost;
  const rows=[
    ['Exact orders',count ? r.exact+' / '+count+'   ·   '+Math.round(100*r.exact/count)+'%' : '—'],
    ['Most served',popular||'—'],
    ['Best combo',r.chain+'   ·   Record '+r.best.chain],
    ['Coins earned',P.coins+'   ·   Record '+r.best.coins]
  ];
  if(!relaxed()) rows.push(['Fastest exact order',isFinite(r.bestTime)?r.bestTime.toFixed(1)+'s   ·   Best '+r.best.time.toFixed(1)+'s':'—']);
  rows.forEach(([label,val],i)=>{
    const y=204+i*54;
    rr(211,y-23,578,46,14);fs(i%2?'#ffecd9':'#ffe0ca',0);
    txt(label,229,y,21,INK,'left',600);fittedLabel(val,621,y,302,22,'#20634a');
  });
  cafeButton(500,503,274,'Back to results');
}

/* Wardrobe. The outfit belongs to the local chef, never the online player record. */
const hatStyles=['chefhat','beanie','bow','flower','none'];
const apronColours=['#ee7085','#4abfa1','#689eea','#ffaf48','#b990ec'];
let outfit;
function dressedChef(pr,x,y,r) {
  const tint=apronColours[pr.apron||0], edge=shade(tint,-0.5);
  drawCritter({...pr,acc:hatStyles[pr.hat||0],mood:'happy',arr:0,blink:0},x,y,r);
  ctx.save();ctx.translate(x,y);ctx.scale(r/60,r/60);
  ctx.beginPath();ctx.moveTo(-31,39);ctx.quadraticCurveTo(0,54,31,39);
  ctx.lineTo(39,73);ctx.quadraticCurveTo(0,87,-39,73);ctx.closePath();fs(glow(0,41,47,tint),3.5,edge);
  for(const dir of [-1,1]) line(dir*26,38,dir*26,45,7,edge);
  if(pr.pattern===1) for(let i=-2;i<=2;i++) line(i*12,49,i*14,71,4,'rgba(255,255,255,.55)');
  if(pr.pattern===2) for(const y of [51,66]) for(let i=-2;i<=2;i++) circ(i*13,y,3,'#fff6de',0);
  rr(-15,53,30,20,7);fs(shade(tint,0.22),2,edge); heartIcon(0,62,6,true);
  ctx.restore();
}
function dressStart() { outfit={...PROF.list[PROF.cur]};go('wardrobe'); }
function outfitRows() {
  return [
    ['Hat','hat',['Toque','Beanie','Bow','Flower','None']],
    ['Apron','pattern',['Plain','Stripes','Dots']],
    ['Fabric','apron',apronColours],
    ['Fur or feathers','col',[...KINDS.find(k=>k.kind===outfit.kind).cols,'#ffbfcf','#b4deef','#d2b4fa']]
  ];
}
screens.wardrobe={
  draw() {
    drawMapBg(false);
    txt('Chef wardrobe',500,69,42,'#b63858');
    rr(56,125,888,350,34);fs('#fff9ee',4,'#bc805c');
    rr(75,145,275,310,25);fs('#ffe2c9',0);stitch(84,154,257,292,19);
    ell(212,385,89,14,'#e3b08e',0);
    dressedChef(outfit,212,282,81);
    fittedLabel(chefLabel(),212,417,235,22);
    outfitRows().forEach(([label,key,options],i)=>{
      const y=185+80*i, step=402/options.length;
      fittedLabel(label,451,y,142,21);
      options.forEach((v,j)=>{
        const x=531+(j+0.5)*step, active=key==='col'?v===outfit.col:j===(outfit[key]||0);
        rr(x-step/2+3,y-30,step-6,60,17);fs(active?'#ffe4a0':'#fff',active?4:2,active?'#ca743a':'#dcbca1');
        if(v.startsWith('#'))circ(x,y,20,v,2,shade(v,-0.46));
        else fittedLabel(v,x,y,step-13,20);
        if(active)selectionMark(x+step/2-9,y-23);
      });
    });
    cafeButton(500,548,280,'Wear it');
  },
  down({s}) {
    if(inBox(s,500,548,294,86)) {
      // An in-flight leaderboard removal may have finished while dressing.
      const dressed={...PROF.list[PROF.cur]};
      for(const [,key] of outfitRows()) dressed[key]=outfit[key];
      const next={...PROF,list:PROF.list.map((p,i)=>i===PROF.cur?dressed:p)};
      if(!saveProfiles(next)){saveNotice(false);return true;}
      PROF=next;useChefLook();saveNotice(true);go('chefs');
    } else {
      const i=Math.round((s.y-185)/80);
      if(i<0||i>=4||s.x<531||s.x>=933)return false;
      const [,key,options]=outfitRows()[i], j=Math.floor((s.x-531)*options.length/402);
      outfit[key]=key==='col'?options[j]:j; sfx.pop();
    }
    return true;
  }
};

/* Warm materials, hand-finished furniture and kitchen motion. */
function seatBack(x,y,w,h,col) {
  rr(x-w/2,y,w,h,13);fs(vgrad(y,y+h,shade(col,0.35),col),3,shade(col,-0.48));
  stitch(x-w/2+6,y+6,w-12,h-12,9);
  for(let i=-1;i<=1;i++)circ(x+i*w/4,y+h*0.48,4,shade(col,-0.2),2,shade(col,-0.42));
}
function trim(x,y,w,col) {
  rr(x-w/2,y-6,w,12,5);fs('#ffe6bb',2,'#a46c43');
  const n=Math.floor(w/26);
  for(let i=0;i<n;i++) {
    ctx.save();ctx.translate(x+(i-(n-1)/2)*26,y);ctx.rotate(Math.PI/4);rr(-4,-4,8,8,1);fs(i%2?col:'#ec9260',0);ctx.restore();
  }
}
function furnishings(front) {
  const tint=fabrics[roomStyle()[1]] || ({pizza:'#df6652',taco:'#47b598',pasta:'#a180c8',burger:'#5899c5'})[P.shop]||'#ea7996';
  // The booths and the counter rail never move: painted once (paintOnce() in c_art.js), drawn the same way in My Café's preview.
  const dy=previewRoom?0:DYf(), key=[pieceAt(6),pieceAt(7),roomDecor().booth,roomDecor().inlay,tint,dy].join();
  if(front) {
    if(pieceAt(7)) paintOnce('rail|'+key,0,250+dy,1000,470+dy,()=>{for(let x=60;x<1000;x+=80) pieceArt(pieceAt(7),7,x,359+dy,1,(x-60)%240);});
    else if(roomDecor().inlay) paintOnce('inlay|'+key,0,330+dy,1000,385+dy,()=>trim(500,357 + DYf(),960,tint));
  } else if(pieceAt(6)) {
    paintOnce('booth|'+key,100,120,900,400,()=>{for(let i=0;i<3;i++) pieceArt(pieceAt(6),6,300+i*200,265);});
  } else if(roomDecor().booth) {
    paintOnce('seats|'+key,180,250,820,350,()=>{for(let i=0;i<3;i++)seatBack(300+i*200,266,198,70,tint);});
  }
}
function steamOverPlates(L) {
  if(S().reduceMotion)return;
  P.trays.forEach((p,i)=>{
    if(!p || p.hotAt==null || p.arriving || P.drag?.i===i)return;
    const age=P.t-p.hotAt;if(age>3)return;
    const pl=L.trays[i];
    // Cold food (sushi, sundaes, smoothies) twinkles with a little frost instead of steaming.
    if(P.g?.district&&[0,1,3].includes(P.g.index)){
      ctx.save();
      for(let j=0;j<3;j++){
        const f=(age*0.7+j/3)%1, x=pl.x+[-30,26,-6][j], y=pl.y-[18,34,52][j]-6*f;
        ctx.globalAlpha=0.95*Math.sin(f*Math.PI)*Math.min(1,3-age);
        starPath(x,y,5+4*Math.sin(f*Math.PI),4,0.32);fs('#ffffff',2,'#8fd3ff');
      }
      ctx.restore();return;
    }
    ctx.save();ctx.lineCap='round';
    for(let j=-1;j<=1;j++){
      const f=(age*0.85+(j+1)/3)%1, x=pl.x+14*j, y=pl.y-25-32*f;
      ctx.globalAlpha=0.87*Math.sin(f*Math.PI)*Math.min(1,3-age);
      ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-9,y-8,x+9,y-15,x,y-24);ctx.lineWidth=3.8;ctx.strokeStyle='#fff8dc';ctx.stroke();
    }
    ctx.restore();
  });
}
function drawCookingStage(o,sp) {
  if(o.st!=='bake')return drawPortion(o,sp.x,sp.y,sp.k,1);
  const f=clamp(o.t/P.bakeTime,0,1), k=sp.k;
  if(o.what==='base') {
    drawPortion(o,sp.x,sp.y,k,1);
    const level=clamp((f-0.25)*1.5,0,1);
    if(level>0) {
      ctx.save();ctx.translate(sp.x,sp.y-11);ctx.scale(k,k);
      for(let j=-2;j<=2;j++) {
        ctx.beginPath();ctx.ellipse(j*4,0,6,level*4,j*0.32,0,TAU);
        ctx.lineWidth=2;ctx.strokeStyle=j%2?'#ffda72':'#fff3b5';ctx.stroke();
      }
      ctx.restore();
    }
    return;
  }
  const gold=clamp((f-0.32)/0.54,0,1);
  if(gold<1) drawPortion({...o,t:0},sp.x,sp.y,k,1);
  if(gold>0) {
    ctx.save();ctx.globalAlpha*=gold;
    drawPortion({...o,st:'done'},sp.x,sp.y,k,1);ctx.restore();
  }
  if(f<0.22)return;
  // Toast speckles deepen gradually, kept inside the visible food silhouette.
  const sweet=o.what==='cup'||o.what==='cookie', pizza=o.what==='g';
  const y=sp.y-k*(sweet?(o.what==='cup'?43:20):pizza?14:9);
  ctx.save();ctx.translate(sp.x,y);ctx.scale(k,k);
  ctx.globalAlpha=(f-0.22)*(1-f)*2.5;
  for(let i=0;i<Math.floor(f*14);i++) {
    const a=i*2.4,d=Math.sqrt(i/14);
    ell(Math.cos(a)*d*(pizza?39:21),Math.sin(a)*d*(sweet?9:6),3+i%3,2,'#a44c20',0);
  }
  ctx.restore();
}
function openingRibbon() {
  const m=opening;
  if(!m || townFree || T-m.start>2.4)return;
  const scale=S().reduceMotion?1:easeOutBack(Math.min(1,(T-m.start)*4));
  ctx.save();ctx.translate(500,HDR.y);ctx.scale(scale*0.60,scale*0.60);
  rr(-282,-47,564,94,30);fs(vgrad(-47,47,'#fff2b8','#ffcf67'),4,'#934e2c');stitch(-271,-37,542,74,23);
  for(const x of [-235,235])starIcon(x,0,24,true);
  fittedLabel(SHOP_NAME(m.id)+' is open!',0,0,398,32);
  ctx.restore();
}
let opening=null;
