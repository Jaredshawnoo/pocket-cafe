/* Café Town uses its own progression so the 300-star campaign stays intact. */
const plaza={page:'home',index:0,shop:0,block:0,actions:[],notice:'',until:0};
const village=()=>save.village||{};
const townDay=()=>Math.floor(Date.now()/86400000);
const townWeek=()=>Math.floor((townDay()+3)/7);
const townName=i=>i<5?SHOP_NAME(SHOP_LIST[i]):stalls[i-5].name;
const townOpen=i=>i<5?!!save.open[SHOP_LIST[i]]:i===5||!!village().buildings?.[i];
function villageWrite(v,delta=0){
  const next={...save,village:v,coins:save.coins+delta};
  if(!Number.isSafeInteger(next.coins)||next.coins<0)return false;
  if(!writeVerified(SAVE_KEY,next)){saveNotice(false);return false;}
  save=next;return true;
}
function townNote(s){plaza.notice=s;plaza.until=T+2.5;}
function townPage(page,more={}){
  if(plaza.page==='cook'&&page!=='cook')Snd.setMood('menu');
  if(plaza.page==='race'&&page!=='race')closeRace();
  Object.assign(plaza,{page,guest:null,actions:[],slot:0,shop:0,armed:null,index:0,confirm:null,until:0},more);
}
function townAction(x,y,w,h,fn){plaza.actions.push({x,y,w,h,fn});}
function townBtn(x,y,w,label,fn,col='#25856b',h=56){
  cafeButton(x,y,w,label,col,h);
  townAction(x,y,w,h+6,fn);
}
function townHead(label,back=()=>townPage('home')){
  drawMapBg(false);
  townBtn(114,52,156,'Back',back,'#9365ae');
  pill(239,19,524,63,'#fff9eb');
  fittedLabel(label,501,51,489,32,'#b6444b');
  coinPill(773,22,200);
}
function townArrows(y,x,w,index,count,fn,label){
  townBtn(x-w/2+34,y,66,'<',()=>fn((index+count-1)%count),'#9763ae');
  townBtn(x+w/2-34,y,66,'>',()=>fn((index+1)%count),'#9763ae');
  fittedLabel(label,x,y-2,w-160,26);
}
function townBuy(label,cost,apply){
  if(save.coins<cost){sfx.no();townNote((cost-save.coins)+' more coins needed');return;}
  plaza.confirm={label,cost,apply};plaza.actions=[];
}
function townDialog(){
  const d=plaza.confirm;
  plaza.actions=[];fillView('rgba(50,24,28,.52)');boardPanel(217,161,566,300);
  fittedLabel(d.label,500,226,509,32);
  fittedLabel(d.cost+' coins   /   '+(save.coins-d.cost)+' left',500,298,492,26,'#277254');
  townBtn(368,388,211,'Cancel',()=>{plaza.confirm=null;},'#9b69af');
  townBtn(630,388,211,'Buy',()=>{
    plaza.confirm=null;
    if(villageWrite(d.apply(village()),-d.cost)){sfx.buy();spriteCache.clear();bgCache.clear();townNote('Added to your collection!');}
  });
}
function townTile(x,y,w,h,name,sub,art,tap,tint='#ffe0b5'){
  rr(x-w/2,y-h/2+5,w,h,22);fs('#cd936a',3,'#9e6246');
  rr(x-w/2,y-h/2,w,h,22);fs('#fff9ee',3,'#ac704f');
  const ax=x-w/2+53;
  circ(ax,y,38,tint,0);art(ax,y);
  fittedLabel(name,x+44,y-15,w-116,24);
  fittedLabel(sub,x+44,y+17,w-115,18,'#83543c');
  townAction(x,y,w,h,tap);
}
function dailyGoals(){
  const d=townDay(),data=village().daily;
  const stats=data?.day===d?data:{day:d,done:{}};
  const types=[['served','Serve',8+(d%4)*3,'customers'],['coins','Earn',200+d%5*60,'coins'],
    ['shifts','Finish',2+d%2,'shifts'],['street','Serve',4+d%6,'at town stalls'],['clean','Finish',1+d%2,'perfect shifts']];
  return [types[0],types[1+d%2],types[3+Math.floor(d/2)%2]].map(([key,verb,n,noun],i)=>({
    key,label:verb+' '+n+' '+noun,value:stats[key]||0,n,paid:!!stats.done?.[key],prize:60+i*40,stats
  }));
}
function noteShift(served,coins,clean,street=false){
  if(!served)return;
  const d={...dailyGoals()[0].stats};
  for(const [key,value] of Object.entries({served,coins,shifts:1,clean:+clean,street:street?served:0}))d[key]=(d[key]||0)+value;
  save.village={...village(),daily:d};
}
function drawDaily(){
  townHead('Daily challenges');
  dailyGoals().forEach((g,i)=>{
    const y=178+i*145;
    boardPanel(88,y-63,824,118);
    emblem(collections[(townDay()+i)%24],159,y,38);
    fittedLabel(g.label,418,y-23,400,26);
    rr(226,y+10,301,18,9);fs('#f0dbc5',0);
    if(g.value){rr(226,y+10,301*Math.min(1,g.value/g.n),18,9);fs('#36a97b',0);}
    fittedLabel(Math.min(g.n,g.value)+' / '+g.n,591,y+19,112,19);
    const ready=g.value>=g.n&&!g.paid;
    townBtn(770,y,212,g.paid?'Claimed':(ready?'Claim ':'Earn ')+g.prize,()=>{
      if(!ready)return;
      if(villageWrite({...village(),daily:{...g.stats,done:{...g.stats.done,[g.key]:true}}},g.prize))sfx.buy();
    },ready?'#228968':'#946f5a');
  });
  fittedLabel('Daily goals change at midnight UTC',500,577,740,22);
}
const districtColours=['#e98385','#70b798','#f0aa51','#9888c5','#70a2ce','#459a9d','#89b874','#df7759'];
const ownedTown=k=>!!village().owned?.[k];
function equipTown(key,item,label,cost){
  const id=key.split(':')[0]+'-'+item;
  const apply=v=>({...v,owned:{...v.owned,[id]:1},wear:{...v.wear,[key]:item}});
  if(item===0||ownedTown(id))villageWrite(apply(village()));
  else townBuy(label,cost,apply);
}
function wearing(k){
  const n=village().wear?.[k];
  return boardNumber(n,k.startsWith('disc:')?5:24)?n:0;
}
function townSnapshot(){
  const arr=[];
  for(let i=0;i<13;i++)arr.push(townOpen(i)?(i<5&&goldShop(SHOP_LIST[i])?2:1):0,...['sign','awn','door','window'].map(k=>wearing(k+':'+i)));
  return [...arr,...['walk','tree','light','seat','water','pet'].map(wearing),
    village().weekPrize?1:0,(village().festival||0)&15];
}
function facade(i,x,y,scale,data=townSnapshot()){
  const [open,s,a,d,w]=data.slice(i*5,i*5+5);
  const sign=collections[s-1],awning=collections[a-1],door=collections[d-1],windowStyle=collections[w-1];
  const col=awning?.a||districtColours[i%6], edge=shade(col,-0.5);
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ell(0,98,145,12,'#75452e30',0);
  rr(-128,-54,256,152,12);fs(vgrad(-52,98,shade(col,0.76),shade(col,0.43)),4,edge);
  rr(-110,0,126,78,10);fs('#ffe3b8',4,edge);
  if(windowStyle)pieceArt(windowStyle,9,-47,39,0.52);
  else if(i===0)drawCupcake({state:'baked',frost:'straw',spr:true},-47,55,0.43);
  else if(i<5){const g=SHOPS[SHOP_LIST[i]];g.draw({k:'g',choice:g.choices[0].id,tops:g.tops.slice(0,2).map(t=>t.id),cooked:true},-47,55,i===1?0.65:0.53);}
  else stallDish(i-5,stalls[i-5].sample,-47,45,i===6?0.36:0.46);
  line(-113,80,18,80,7,edge);
  rr(41,-3,69,99,9);fs(door?.a||shade(col,-0.1),4,edge);
  rr(49,6,53,44,6);fs('#fff6e5',3,edge);
  if(door)emblem(door,75,28,18);else line(58,26,90,16,5,'#bde6ea');
  circ(97,66,5,'#ffcb4a',2,edge);
  for(let n=0;n<10;n++){
    const xx=-135+n*27;rr(xx,-58,27,51,10);
    fs(n%2?awning?.pale||'#fff4df':col,2,edge);
    if(awning&&n%2)emblem(awning,xx+13,-26,9);
  }
  rr(-133,-102,266,49,18);fs(sign?.pale||'#fff9e7',4,sign?.edge||edge);
  if(sign)emblem(sign,-105,-77,17);
  fittedLabel(townName(i),sign?15:0,-78,sign?199:240,25,sign?.edge||edge);
  if(open===2){
    rr(-135,-105,270,206,16);fs(null,7,'#ffca34');starIcon(115,-82,17,true);
  }
  if(!open){rr(-130,-103,260,202,16);fs('#67433188',0);lockIcon(0,0,1);}
  ctx.restore();
}
// The first four blocks keep their original addresses, including Town Hall.
const blockX=(block,i)=>block===4?337+i*326:205+i*295;
function townView(data,block){
  const [path,tree,lamp,bench,water,pet]=data.slice(65).map(n=>collections[n-1]);
  rr(32,104,936,361,30);fs(vgrad(104,420,'#a1daf2','#fff6d7'),4,'#a66b50');
  ctx.save();rr(34,106,932,357,28);ctx.clip();
  for(let x=0;x<1200;x+=165){
    ell(x,333,177,92,'#9ed293',0);
    ell(x+47,137,46,14,'#ffffffaa',0);
  }
  ctx.fillStyle=path?.pale||'#edccb0';ctx.fillRect(30,339,940,130);
  for(let i=0;i<16;i++){line(38+i*64,349,4+i*64,470,2,'#ffffff88');if(path)emblem(path,63+i*64,435,11);}
  for(let i=0;i<(block>=3?2:3);i++){
    const shop=(block===4?11:3*block)+i;
    facade(shop,blockX(block,i),246,0.96,data);
  }
  if(tree)for(const x of [69,930]){
    line(x,292,x,371,12,'#845134');circ(x,285,34,tree.a,3,tree.edge);emblem(tree,x,282,22);
  }
  if(lamp)for(const x of block===4?[158,842]:[353,647]){line(x,303,x,382,7,lamp.edge);pieceArt(lamp,4,x,286,0.74);}
  if(bench)for(const x of [201,799]){
    for(const dx of [-44,44])line(x+dx,389,x+dx,419,6,bench.edge);
    pieceArt(bench,6,x,373,0.57);line(x-58,407,x+58,407,8,bench.b);
  }
  if(water){
    ell(500,414,83,24,water.a,4,water.edge);ell(500,408,73,14,'#8be4f8',2,water.edge);
    line(500,374,500,405,15,water.edge);
    for(const j of [-1,1]){ctx.beginPath();ctx.moveTo(500,375);ctx.quadraticCurveTo(500+46*j,324,500+46*j,405);fs(null,5,'#eaffff');}
    emblem(water,500,370,22);
  }
  if(pet)drawPet(pet.id,286+(S().reduceMotion?0:33*Math.sin(T*0.8)),398,21);
  // Hang award pennants in the strip of sky above the shop signs.
  for(let i=0;i<5;i++){
    if(i===2?!data[71]:!(data[72]&(1<<(i<2?i:i-1))))continue;
    const x=500+(i-2)*55,c=collections[[8,4,23,16,14][i]];
    ctx.beginPath();ctx.moveTo(x-19,105);ctx.lineTo(x+19,105);ctx.lineTo(x+19,130);
    ctx.lineTo(x,141);ctx.lineTo(x-19,130);ctx.closePath();fs(i===2?'#ffcc44':c.pale,2,c.edge);
    if(i===2)starIcon(x,121,12,true);else emblem(c,x,120,11);
  }
  if(block===3){circ(805,231,72,'#fff4ca',5,'#bd813f');trophyIcon(805,221,1.5);fittedLabel('Town hall',805,280,132,21);}
  ctx.restore();
}
function townMap(){
  const d=plaza, visit=d.guest;
  townHead(visit?boardName(visit.alias):'My town',()=>townPage(visit?'friends':'home',{guest:null}));
  townView(visit?.style||townSnapshot(),d.block);
  townArrows(516,500,434,d.block,5,i=>d.block=i,'Block '+(d.block+1)+' of 5');
  if(visit)townBtn(826,517,228,visit.given?'Heart sent':'Send heart',()=>sendHeart(visit));
  else{
    townBtn(152,517,222,'Landscaping',()=>townPage('yard'));
    townBtn(842,517,220,'Storefronts',()=>townPage('front'));
    for(let i=0;i<(d.block===4?2:3);i++){
      const shop=(d.block===4?11:3*d.block)+i;if(d.block===3&&i===2){townAction(805,231,160,160,()=>townPage('cabinet'));continue;}
      townAction(blockX(d.block,i),245,267,205,()=>{
        if(shop>=5){
          townPage(townOpen(shop)?'levels':'stalls',{shop:shop-5,quick:false});
        }
        else if(townOpen(shop)){curShop=SHOP_LIST[shop];townFree=false;go('map');}
        else townNote('Open this shop on Food Street');
      });
    }
  }
  fittedLabel(visit?'Visiting a shared town':'Tap a building to play or expand',500,586,718,22);
}
const townPetNames=['Puppy','Kitten','Bunny','Panda','Fox','Chick','Penguin','Bear'];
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
const tailorSlots=['Toque','Beanie','Ribbon','Sun hat','Crown','Apron','Vest','Pocket','Scarf','Glasses'];
function couture(x,y,r,slot=-1,choice=0){
  const look=boardChef(),pickStyle=i=>collections[(i===slot?choice:wearing('fashion:'+i))-1];
  ctx.save();ctx.translate(x,y);ctx.scale(r/64,r/64);
  const hat=slot>=0&&slot<5?slot:(village().hatSlot??0);
  const cap=pickStyle(hat);
  dressedChef({...look,hat:cap?4:look.hat},0,0,64);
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
const vinyl=['Original','Garden swing','Seaside','Moonlit jazz','Parade','Tea waltz'];
function townTrack(){
  if(screenName==='plaza'&&plaza.page==='music')return plaza.index;
  const i=screenName==='play'?(P?.g?.district?5+P.g.index:SHOP_LIST.indexOf(P?.shop||'bakery')):screenName==='plaza'&&plaza.page==='cook'?5+shiftTown.shop:-1;
  return i<0?0:wearing('disc:'+i);
}
function wardrobeMarket(){
  const d=plaza, type=d.page, music=type==='music',front=type==='front', fashion=type==='fashion',pet=type==='pet';
  const labels=front?['Sign','Awning','Door','Window']:fashion?tailorSlots:pet?['Companion']:music?['Track']:['Sidewalk','Trees','Streetlights','Seating','Fountain'];
  const keys=front?['sign','awn','door','window']:fashion?[...labels].map((_,i)=>'fashion:'+i):pet?['pet']:music?['disc']:['walk','tree','light','seat','water'];
  const slot=d.slot||0, n=d.index, c=collections[n-1], key=keys[slot]+(front||music?':'+d.shop:'');
  const price=coinCost((fashion?55:pet?155:music?120:100)*(c?.tier||1)+(music?60*n:0));
  const name=music?vinyl[n]:!n?'Original':pet?c.name+' '+townPetNames[(n-1)%8]:c.name;
  const stockKey=fashion?key+'-'+n:key.split(':')[0]+'-'+n;
  const owned=!n||ownedTown(stockKey);
  townHead(({pet:'Adopt a pet',fashion:'Chef boutique',yard:'Landscaping',front:'Storefronts',music:'Jukebox'})[type]);
  if(front||music)townArrows(135,500,672,d.shop,13,i=>d.shop=i,townName(d.shop));
  else townArrows(135,500,672,slot,labels.length,i=>d.slot=i,labels[slot]);
  if(type==='yard'){
    const data=townSnapshot();data[65+slot]=n;ctx.save();ctx.translate(87,89);ctx.scale(0.825,0.825);townView(data,d.block);ctx.restore();
    townArrows(510,310,494,n,25,i=>d.index=i,name);
  }else{
    boardPanel(60,190,425,310);
    if(front){
      const data=townSnapshot();data[d.shop*5]=1;data[d.shop*5+1+slot]=n;
      facade(d.shop,273,344,1.28,data);
    } else if(pet){
      if(n)drawPet(n,273,335,112);else fittedLabel('No pet',273,335,260,32);
    } else if(fashion)couture(273,361,85,slot,n);
    else{circ(273,342,110,'#45354c',4,'#261e31');for(let i=1;i<7;i++)circ(273,342,47+i*9,null,2,'#725e78');circ(273,342,49,c?.a||'#dd8755',0);emblem(c||collections[7],273,342,30);}
    boardPanel(512,190,429,310);
    if(front)townArrows(250,726,385,slot,4,i=>d.slot=i,labels[slot]);
    else fittedLabel(fashion?'240 wearable pieces':music?'Listen with music on':'A friend for your kitchen',726,246,372,25);
    townArrows(342,726,386,n,music?6:25,i=>d.index=i,name);
    fittedLabel(n+' / '+(music?5:24),726,410,250,20);
    fittedLabel(owned?'In your collection':'Buy once for this chef',726,456,377,23,'#765443');
  }
  const active=wearing(key)===n&&(!fashion||slot>4||village().hatSlot===slot||!n);
  townBtn(type==='yard'?758:500,type==='yard'?511:563,318,active?'In use':owned?'Use free':'Buy for '+price,()=>{
    if(active)return;
    if(!fashion)return equipTown(key,n,name,price);
    const apply=v=>({...v,hatSlot:slot<5?slot:v.hatSlot,owned:{...v.owned,[stockKey]:1},wear:{...v.wear,[key]:n}});
    if(owned)villageWrite(apply(village()));else townBuy(name+' '+labels[slot],price,apply);
  });
  if(type==='yard')fittedLabel(labels[slot]+'   /   '+name,500,585,713,23);
}
function drawCabinet(){
  townHead('Trophy cabinet');
  const v=village(),won=[...SHOP_LIST.map(id=>shopStars(id)===60),collectionSize()===240,(v.endless||0)>=20,!!v.weekPrize,!!v.boss,stalls.filter((_,i)=>districtMastered(i)).length>=6];
  [...SHOP_LIST.map(SHOP_NAME),'Collector','Survivor','Weekly cup','Boss chef','Town master'].forEach((name,i)=>{
    const x=136+i%5*182,y=i<5?204:388;
    rr(x-84,y-95,168,170,17);fs(won[i]?'#ffefb0':'#fff5eb',3,'#ac7553');
    ctx.save();ctx.globalAlpha=won[i]?1:0.3;trophyIcon(x,y-41,1.15);ctx.restore();
    fittedLabel(name,x,y+14,153,20);
    fittedLabel(won[i]?'Won':i<5?'60 stars':['240 pieces','20 served','Top 3','Win as a team','Finish 6 shops'][i-5],x,y+45,146,17,'#78523d');
  });
  const i=plaza.index;
  townArrows(513,500,630,i,5,n=>plaza.index=n,SHOP_NAME(SHOP_LIST[i]));
  townBtn(500,579,425,won[i]?(v.gold?.[i]?'Use regular look':'Prestige to gold'):'Earn 60 stars for gold',()=>{
    if(!won[i])return;
    if(villageWrite({...v,gold:{...v.gold,[i]:!v.gold?.[i]}})){spriteCache.clear();bgCache.clear();}
  });
}
function goldShop(id){const i=SHOP_LIST.indexOf(id);return i>=0&&village().gold?.[i]&&shopStars(id)===60;}
function designShelf(){
  const d=plaza,v=village(),i=d.index,id=SHOP_LIST[i];
  townHead('Saved designs');townArrows(135,500,636,i,5,n=>d.index=n,SHOP_NAME(id));
  roomPreview(id,shopRoom(id),294,185,412);
  for(let j=0;j<3;j++){
    const key=id+j,entry=v.plans?.[key],y=420+j*70;
    fittedLabel('Look '+(j+1),187,y,180,24);
    townBtn(434,y,240,entry?'Replace':'Save here',()=>{
      const apply=()=>villageWrite({...v,plans:{...v.plans,[key]:shopRoom(id)}});
      if(entry&&d.armed!==key){d.armed=key;townNote('Tap Replace again to confirm');return;}
      if(apply()){d.armed=null;townNote('Design saved');}
    },'#9061ac',50);
    townBtn(734,y,231,entry?'Wear look':'Empty',()=>{
      if(!entry)return;
      const room=cleanRoom(entry),next={...save,rooms:{...save.rooms,[id]:room.slice(0,3)},fitted:{...save.fitted,[id]:room.slice(5)}};
      if(writeVerified(SAVE_KEY,next)){save=next;bgCache.clear();townNote('Design restored');}else saveNotice(false);
    },entry?'#25856b':'#907768',50);
  }
}
const townMenus=[
 [['stalls','New restaurants','8 kitchens',0],['daily','Daily goals','Three rewards',1],['festival','Festival','Rotating menu',3],
  ['mystery','Mystery','Solve food clues',7],['endless','Survival','Three hearts',21],['weekly','Weekly cup','90 seconds',23],
  ['map','My town','Build and visit',8],['cabinet','Trophies','Go for gold',20],['friends','Friends','Town visits',11]],
 [['front','Storefronts','Signs and doors',12],['yard','Landscaping','Paths and parks',6],['fashion','Clothing','240 pieces',19],
  ['pet','Pets','24 companions',10],['music','Jukebox','Shop music',15],['design','Designs','Three per shop',2],
  ['map','My town','See your town',16],['cabinet','Trophies','Prestige',22],['friends','Friends','Send hearts',5]],
 [['race','Four chefs','Live kitchen race',4],['boss','Boss orders','Two-player feast',13],['friends','Friends','Visit a town',9],
  ['weekly','Weekly cup','Compete globally',23],['endless','Survival','World records',21],['league','Leagues','Bronze to Diamond',20],
  ['map','My town','Explore blocks',8],['cabinet','Trophies','Your awards',17],['daily','Daily goals','Claim coins',3]]
];
function townHome(){
  townHead('Café Town',()=>go('town'));
  ['Explore','Create','Together'].forEach((name,i)=>townBtn(240+i*260,134,235,name,()=>plaza.tab=i,plaza.tab===i?'#238369':'#9062a6'));
  townMenus[plaza.tab].forEach(([page,name,sub,n],i)=>{
    townTile(195+i%3*305,246+Math.floor(i/3)*133,288,114,name,sub,(x,y)=>emblem(collections[n],x,y,28),()=>{
      townPage(page,{index:['front','fashion','music','yard','pet'].includes(page)?1:0});
      if(['friends','league','weekly','endless'].includes(page))loadTownBoard(page);
    },collections[n].pale);
  });
}
screens.plaza={
  // Café Town's hub is gone: this screen now only hosts a town kitchen's levels, recipes and upgrades.
  enter(){if(districtReturn!=null){townPage('levels',{shop:districtReturn,quick:townQuick});districtReturn=null;townQuick=false;}else townPage('stalls');Snd.setMood('menu');},
  update(dt){
    if(plaza.page==='levels')screens.map.update(dt);
    if(plaza.page==='cook'&&!document.hidden)updateTownCook(dt);},
  draw(){
    plaza.actions=[];
    const page=plaza.page;
    if(page==='home'){streetBackground();if(!trans)go('town');}
    else if(page==='daily')drawDaily();
    else if(page==='map')townMap();
    else if(page==='cabinet')drawCabinet();
    else if(page==='design')designShelf();
    else if(['front','yard','fashion','pet','music'].includes(page))wardrobeMarket();
    else if(['league','friends','race','boss'].includes(page))townSocial();
    else marketDraw();
    if(plaza.confirm)townDialog();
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
