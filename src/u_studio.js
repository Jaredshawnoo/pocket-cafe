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
// The decor previews show the café's real kitchen (Jared, Dec 19: "Be sure the upgrades are added to the previews"): the
// kitchen equipment and play upgrades the chef has bought, at the level they'd play next, with the decor being tried, as a
// wide phone shows it. The preview box (1000 x 426) has the same shape as the stage from x -250 to 1250 and y 0 to 640,
// so the kitchen is drawn there by its own draw code (screens.play.draw, without its top bar) into a picture painted once
// per look (kitchenShot). Copies are let go on every screen change (updateTrans in e_screens.js drops 'once|rp|' keys once the wipe covers the screen).
const KSHOT_X0 = -250, KSHOT_W = 1500;
let KSHOT = false; // while a kitchen picture is painted: the background layers draw straight in (bgLayer caches screen-sized layers)
function kitchenShotLevel(id) { const l = levelsOf(id); for (let i = 0; i < LEVEL_N; i++) if (!l[i]) return i; return LEVEL_N - 1; }
function kitchenShot(id, room, w) {
  const lvl = kitchenShotLevel(id), h = w * 426 / 1000;
  const key = 'once|rp|k|' + id + '|' + room.join('-') + '|' + (xmas() ? 'x' : season()) + '|' + JSON.stringify(previewExtras || 0) + '|' + (typeof wallPhotoKey === 'function' ? wallPhotoKey(id) : '') + '|' + JSON.stringify(save.up) + '|' + JSON.stringify(save.mycafe?.[id] || 0) + '|' + JSON.stringify(levelsOf(id)) + '|' + lvl + '|' + Math.round(w) + '|' + (S().leftHand ? 1 : 0) + '|' + (S().reduceMotion ? 1 : 0);
  return sprite(key, w, h, () => {
    const keep = { P, screenName, VX0, VX1, VY0, VY1, hint, BTN_LBL, lastInteract, pr: previewRoom, parts: parts.slice(), popups: popups.slice(), hud: drawPlayHud, ms: drawMilestone, undo: drawUndo, mx: myExtraShop };
    const ex = previewExtras;
    ctx.save();
    try {
      P = null; VX0 = KSHOT_X0; VX1 = KSHOT_X0 + KSHOT_W; VY0 = 0; VY1 = 640; previewRoom = false; KSHOT = true;
      startAny(id, lvl); P.intro = false; P.nextSpawn = 1e9; P.room = room.slice(); screenName = 'play';
      drawPlayHud = drawMilestone = drawUndo = () => {};
      if (ex) myExtraShop = bit => ex[extraKey(bit)] ? ex.shop : null; // My Café's sign and plates as they'd be after Apply
      ctx.scale(w / KSHOT_W, w / KSHOT_W); ctx.translate(-KSHOT_X0, 0);
      screens.play.draw();
    } finally {
      ctx.restore();
      ({ P, screenName, VX0, VX1, VY0, VY1, hint, BTN_LBL, lastInteract } = keep); previewRoom = keep.pr; KSHOT = false;
      parts.length = 0; parts.push(...keep.parts); popups.length = 0; popups.push(...keep.popups);
      drawPlayHud = keep.hud; drawMilestone = keep.ms; drawUndo = keep.undo; myExtraShop = keep.mx;
    }
  });
}
function roomPreview(id,room,x,y,width) {
  ctx.save();
  ctx.translate(x,y);ctx.scale(width/1000,width/1000);
  const pic=kitchenShot(id,room,width);
  ctx.save();rr(0,0,1000,426,34);ctx.clip();ctx.drawImage(pic,0,0,1000,426);ctx.restore();
  rr(0,0,1000,426,34);fs(null,10,'#985c42'); // the frame's inner half, as before
  ctx.restore();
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
