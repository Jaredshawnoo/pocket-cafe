/* Shop Studio. Only small cosmetic indices travel to the other kitchen. */
const decorKeys=['bunting','plants','lights','wallpaper','booth','inlay'];
const fabrics=['','#e8718b','#459f93','#9175c7','#5289c3','#ea963f'];
const wallPaint=['','#ffcfcd','#bce8e1','#d8caf9','#bdddf5','#ffde9d'];
const tops=['','#ce9282','#85bcb3','#ae9ecc','#87abc6','#daab6e'];
function cleanRoom(raw) {
  const room=[5,5,5,63,3].map((max,i)=>boardNumber(raw?.[i],max)?raw[i]:0);
  if(Array.isArray(raw) && raw.length>5)
    room.push(...pieces.map((_,i)=>boardNumber(raw[i+5],collections.length)?raw[i+5]:0));
  return room;
}
function shopRoom(id) {
  const v=cleanRoom(save.rooms?.[id]);
  v[3]=decorKeys.reduce((bits,key,i)=>upLv(key,id)?bits|(1<<i):bits,0);
  v[4]=tierOf(id)|0;
  v.length=5;
  const styles=fittedPieces(id);
  if(goldShop(id)){
    for(const i of [0,3,4,7,8])if(!styles[i])styles[i]=2;
    v[4]=3;
  }
  if(styles.some(Boolean)) v.push(...styles);
  return v;
}
function roomStyle() {
  if(!P) return shopRoom('bakery');
  return P.room ||= shopRoom(P.shop||'bakery');
}
function roomDecor() {
  const bits=roomStyle()[3];
  return Object.fromEntries(decorKeys.map((key,i)=>[key,!!(bits&(1<<i))]));
}
let studio, roomDrafts, previewRoom=false;
function editRoom(shop) {
  const id=(SHOPS[shop]?.district||SHOP_LIST.includes(shop))?shop:'bakery';
  studio={id,room:roomDrafts[id] ||= shopRoom(id)};
}
function roomPreview(id,room,x,y,width) {
  const prev=P;
  ctx.save();
  try {
    P={shop:id,g:SHOPS[id],room,lvl:7,t:0};
    ctx.translate(x,y);ctx.scale(width/1000,width/1000);
    // About 1500 shapes, too slow to paint every frame on a phone: the still layers are painted once per look (paintOnce)
    // and only what moves stays live between them (the swaying lamps, a luxe set's sky and glints). Copies are let go on
    // every screen change (go() in e_screens.js).
    const key='rp|'+id+'|'+room.join('-')+'|'+(xmas()?'x':season())+'|'+JSON.stringify(previewExtras||0)+'|'+(typeof wallPhotoKey==='function'?wallPhotoKey(id):'')+'|'+(S().reduceMotion?1:0);
    const inside=fn=>{const pr=previewRoom;previewRoom=true;ctx.save();rr(0,0,1000,426,34);ctx.clip();try{fn();}finally{ctx.restore();previewRoom=pr;}};
    const still=(n,fn)=>paintOnce(key+'|'+n,0,0,1000,426,()=>inside(fn));
    if(!luxeUp().size){ still('a',()=>{drawWallBg();drawDecor();}); inside(drawLamps); still('b',()=>{furnishings(false);drawFrontBg();furnishings(true);}); }
    else {
      still('a',()=>drawWallBg());inside(()=>luxeLive('sky'));still('b',()=>drawDecor());inside(drawLamps);
      still('c',()=>furnishings(false));inside(()=>luxeLive('wall'));
      still('d',()=>{drawFrontBg();furnishings(true);});inside(()=>luxeLive('front'));
    }
    inside(()=>{rr(0,0,1000,426,34);fs(null,10,'#985c42');}); // the frame's inner half, as before
  } finally { P=prev;ctx.restore(); }
}
// Switching a surface back to a swatch puts its design back in the collection.
function studioSwatch(room,row,value){
  room[row]=value;
  if(room.length>5)for(const i of [[5],[3,4],[8]][row])room[5+i]=0;
}
// Leaving the studio (the round Back button drops unsaved colours, like the old Cancel)
function studioBack(){ const id=studio.id; SHOPS[id]?.district&&townUps!==id?backDistrict(SHOPS[id].index):go('shop'); }
screens.studio={
  enter(){roomDrafts={};editRoom(mkShop);},
  draw(){
    drawMapBg(false);
    menuTitle('Shop studio','#bd5550');
    const {id,room}=studio;
    if(SHOPS[id]?.district) fittedLabel('Choose colours for your kitchen',500,DC_ROW,650,26);
    else SHOP_LIST.forEach((shop,i)=>cafeButton(dcShopX(i),DC_ROW,159,SHOP_NAME(shop),shop===id?'#238773':'#98705d',55));
    boardPanel(52,189,472,308);
    fittedLabel(SHOP_NAME(id),288,224,414,27);
    roomPreview(id,room,70,253,436);
    const styled=room.length>5;
    fittedLabel(styled?'Swatches replace pieces. You keep them.':SHOPS[id]?.district?'Preview of your kitchen':'Your guests see this look when you host',288,469,436,TY.min,'#89563e');
    boardPanel(548,189,400,308);
    [wallPaint,fabrics,tops].forEach((colors,row)=>{
      const y=245+row*97;
      fittedLabel(['Walls','Curtains & lamps','Counter'][row],748,y-27,340,TY.min);
      const override=[[5],[3,4],[8]][row].some(i=>room[5+i]);
      colors.forEach((col,i)=>{
        const x=594+i*61;
        circ(x,y+13,23,col||'#fff',!override && room[row]===i?5:2,!override && room[row]===i?'#216854':'#af8066');
        if(!i) fittedLabel('Auto',x,y+13,54,TY.min,INK,700,'#ffffff');
        if(!override && room[row]===i) selectionMark(x+17,y-3);
      });
    });
    cafeButton(500-SP.s-160,562,312,'Original colours','#ac7459',60);
    cafeButton(500+SP.s+160,562,312,'Save all','#268865',60);
  },
  down({s}){
    const {id,room}=studio;
    if(inBox(s,500+SP.s+160,562,320,86)){
      const next={...save,rooms:{...save.rooms},fitted:{...save.fitted}};
      for(const [shop,draft] of Object.entries(roomDrafts)){
        next.rooms[shop]=draft.slice(0,3);
        if(draft.length>5)next.fitted[shop]=draft.slice(5);
      }
      if(!writeVerified(SAVE_KEY,next)){saveNotice(false);return true;}
      save=next;saveNotice(true);
      bgCache.clear();studioBack();
    } else if(inBox(s,500-SP.s-160,562,320,86)) [0,1,2].forEach(row=>studioSwatch(room,row,0));
    else if(!SHOPS[id]?.district&&SHOP_LIST.some((_,i)=>inBox(s,dcShopX(i),DC_ROW,164,88))){
      const shop=SHOP_LIST.find((_,i)=>inBox(s,dcShopX(i),DC_ROW,164,88));
      if(shop && shop!==id) editRoom(shop);
    } else {
      const i=Math.round((s.x-594)/61),row=Math.round((s.y-258)/97);
      if(!boardNumber(i,5)||!boardNumber(row,2)||!inBox(s,594+i*61,258+row*97,60,67)) return false;
      studioSwatch(room,row,i);
    }
    sfx.pop();return true;
  }
};
