/* Global scores and chef usernames (Jared, Dec 17 2026). A chef shows as "Chef" and their row number on the
   relay until a grown-up approves the name the chef typed (Family Settings, behind the parent gate). A name is
   letters and numbers and passes the shared filter (server/names.js) here and again on the relay; a name that
   isn't approved never leaves the device. The old pre-made nicknames are gone (alias is sent as 0).
   pr.uname: { want: typed, waiting for a grown-up; name: approved, on the board }. */
const boardChef = () => PROF.list[PROF.cur];
const boardNumber = (n,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n>=0 && n<=max;
const unameOf = (pr=boardChef()) => (pr && pr.uname && typeof pr.uname==='object' ? pr.uname : {});
const goodName = n => typeof n==='string' && NAMES.check(n).ok;
const boardName = row => row && goodName(row.name) ? row.name : 'Chef '+(row && boardNumber(row.id) ? row.id : '');
const ranks = {tab:0,diff:1,page:0,from:'title',seq:0,state:'off',data:null,legacy:false};
// Stars and Chef Challenge have a board for each of Easy, Normal and Hard (Jared, Dec 16: so an Easy score
// can't top a Hard one). Server tabs: 0-2 the old boards and battle wins, 3-5 stars, 6-8 challenge.
const BOARD_MODES = ['easy','normal','hard'], MODE_NAMES = ['Easy','Normal','Hard'];
const boardTab = () => ranks.tab===2 || ranks.legacy ? ranks.tab : 3+ranks.tab*3+ranks.diff;
// A chef's level stars in one shop, read from chef save s without adding anything to it.
const boardLevels = (s, shop) => (shop==='bakery' ? s.levels : s.lv?.[shop]) || {};
// SHOPS lists every shop and kitchen except the bakery (Pocket Café), which has no entry there.
const boardShop = shop => shop==='bakery' || !!SHOPS[shop];
// The Easy, Normal and Hard boards count every shop with a level map: the first five and the Food Street
// kitchens, the same shops as the stars the game shows (totalStars). (Jared, Dec 18: a chef with 480 stars,
// 180 of them in Food Street, read 300 on the Hard board.) Relaxed stars still never count.
// RELAY_V90: the relay on Fly.io takes Food Street stars (up to 1200 a board) and Knockout parties only from its
// Dec 18 update. Until Jared deploys it, the live relay throws out a whole score over 300 stars, so the game keeps
// the first five shops and hides the Knockout party button. Turn on in the release after the deploy.
// (window.relayV90Test: the tests that run their own copy of the new relay turn it on before the game starts.)
let RELAY_V90 = !!window.relayV90Test;
const starShops = () => [...SHOP_LIST, ...Object.keys(SHOPS).filter(id => SHOPS[id].district)]; // every shop with stars
const boardStarShops = () => RELAY_V90 ? starShops() : SHOP_LIST;
function modeStars(m, s=save) {
  let n=0;
  for (const shop of boardStarShops()) {
    const lv=s.ms?.[m]?.[shop]||{};
    for (let i=0;i<LEVEL_N;i++) {
      // Hard wins from before this board count one star each.
      const st=Math.max(boardNumber(lv[i],3)?lv[i]:0, m==='hard'&&s.hard?.[shop+':'+i]?1:0);
      n+=st;
    }
  }
  return n;
}
function modeChal(m, s=save) {
  let best=0;
  for (const shop in s.chalM?.[m]||{}) if (boardShop(shop) && boardNumber(s.chalM[m][shop],99999)) best=Math.max(best,s.chalM[m][shop]);
  return best;
}
// The scores a chef sends: always the true current totals, worked out from the save (never a running count).
function boardProfile(pr=boardChef(), s=save) {
  if (!pr || pr.kids || !pr.boardKey || pr.removing) return;
  let stars=0,challenge=0;
  // The old all-difficulty board (games older than v0.55) keeps the first five shops (300 stars); the difficulty
  // boards count every kitchen (modeStars); a challenge best can come from any kitchen.
  for (const shop in s.chal||{}) if (boardShop(shop) && boardNumber(s.chal[shop],99999)) challenge=Math.max(challenge,s.chal[shop]);
  for (const shop of SHOP_LIST) {
    const levels=boardLevels(s,shop);
    for (let i=0;i<LEVEL_N;i++) if (boardNumber(levels[i],3)) stars+=levels[i];
  }
  return {key:pr.boardKey,alias:0,stars,challenge,
    modes:{stars:BOARD_MODES.map(m=>modeStars(m,s)),challenge:BOARD_MODES.map(m=>modeChal(m,s))}};
}
function boardRequest(payload) {
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(onlineURL());
    const finish=value=>{
      clearTimeout(timer);
      ws.onclose=ws.onerror=ws.onmessage=null;
      ws.close();
      if (value) resolve(value); else reject(new Error(refused?'refused':'Leaderboard unavailable'));
    };
    const timer=setTimeout(()=>finish(),15000);
    let refused=false;
    ws.onerror=ws.onclose=()=>finish();
    ws.onopen=()=>ws.send(JSON.stringify({t:'board',...payload}));
    ws.onmessage=e=>{
      let d;
      try { d=JSON.parse(e.data); } catch { return finish(); }
      if (d?.t==='board') { if (d.error) { refused=true; finish(); } else finish(d); }
    };
  });
}
// Finish pending writes before removing a record, even on a slow connection.
const boardJobs=new Map();
function queueBoard(key,action) {
  const job=(boardJobs.get(key)||Promise.resolve()).then(action);
  const done=job.catch(()=>{}).then(()=>{if(boardJobs.get(key)===done) boardJobs.delete(key);});
  boardJobs.set(key,done);
  return job;
}
async function refreshBoard(page=0, again=false) {
  const seq=++ranks.seq, profile=boardProfile(), tab=boardTab();
  ranks.data=null;
  ranks.state=profile?'loading':'off';
  if (!profile) return;
  try {
    const d=await queueBoard(profile.key,()=>{
      if (seq!==ranks.seq || profile.key!==boardProfile()?.key) return;
      return boardRequest({...profile,op:'sync',page,tab});
    });
    if (seq!==ranks.seq || profile.key!==boardProfile()?.key) return;
    const valid=row=>row && (row.name==null || goodName(row.name)) && boardNumber(row.id) &&
      boardNumber(row.score) && (boardNumber(row.place) || (row.score===0 && row.place===null));
    if (!Array.isArray(d.rows) || d.rows.length>4 || !d.rows.every(valid) ||
        !valid(d.mine) || !boardNumber(d.page) || !boardNumber(d.total)) throw Error();
    boardSent.set(profile.key,boardSig(profile));
    ranks.data=d; ranks.page=d.page; ranks.state='ready';
    // The relay's word is final: a name it no longer holds (freed, or never approved there) isn't shown as ours.
    const pr=boardChef(), u=unameOf(pr), held=d.mine.name ?? null;
    if ('name' in d.mine && (u.name ?? null)!==held && profile.key===pr.boardKey) { pr.uname={...u,name:held}; saveProfiles(); }
  } catch (e) {
    if (seq!==ranks.seq) return;
    // One refusal can be a relay hiccup: ask once more before deciding the relay is too old for the difficulty
    // boards. Only a relay that refuses them twice gets the old boards, and only until the board is opened again.
    if (e?.message==='refused' && tab>=3 && !ranks.legacy) {
      if (!again) return refreshBoard(page,true);
      ranks.legacy=true; return refreshBoard(page,true);
    }
    if (again) ranks.legacy=false;
    ranks.state='offline';
    boardLater(); // the scores didn't get through: send them again when the relay can be reached
  }
}
/* Keeping the relay up to date. Scores are the chef's true current totals (boardProfile), sent:
   - on start-up, for every opted-in chef on this device (stars won before opting in, before an update, offline,
     or on a chef that hasn't been played since);
   - whenever a save changes a total (after a level, a challenge, a one-time save fix, a restored save or synced café);
   - again, with a growing wait (30 s up to 10 min), when the relay couldn't be reached, when the device comes back
     online, and when the game comes back to the front.
   What the relay last confirmed is remembered for this visit only (nothing new is stored), so nothing is sent when
   nothing changed. Nothing is sent while the current chef is in Kids mode, for a Kids chef, or while a removal is pending. */
const boardSent=new Map(), boardBusy=new Map();
const boardSig = p => JSON.stringify([p.alias,p.stars,p.challenge,p.modes]);
let boardRetry=null, boardWait=0;
function boardLater() {
  if (boardRetry) return;
  boardWait=Math.min(boardWait ? boardWait*2 : 30000, 600000);
  boardRetry=setTimeout(()=>{ boardRetry=null; boardSync(true); },boardWait);
}
function boardSync(all=false) {
  if (isKids()) return Promise.resolve();
  const jobs=[];
  for (const pr of all ? PROF.list : [boardChef()]) {
    if (!pr?.boardKey || pr.kids || pr.removing) continue;
    let s=save;
    // Another chef's save is only read, never converted: one still waiting for its one-time stars fix (zj_stars.js)
    // gets it, and is sent, when that chef is next played.
    if (pr!==boardChef()) { try { s=JSON.parse(localStorage.getItem(profKey(pr.id))); } catch (e) { continue; } if (!s?.stars1) continue; }
    const p=boardProfile(pr,s), key=p?.key, sig=p&&boardSig(p);
    if (!p || boardSent.get(key)===sig || boardBusy.get(key)===sig) continue;
    boardBusy.set(key,sig);
    jobs.push(queueBoard(key,()=>{
      // Opted out, removed or switched to Kids mode while waiting: send nothing.
      const now=PROF.list.find(c=>c.boardKey===key);
      if (!now || now.kids || now.removing || isKids()) return;
      return boardRequest({...p,op:'sync',page:0,tab:2}).then(d=>{ if (!d?.mine) throw Error(); boardSent.set(key,sig); });
    }).then(()=>{ boardWait=0; },()=>boardLater()).finally(()=>{ if (boardBusy.get(key)===sig) boardBusy.delete(key); }));
  }
  return Promise.all(jobs);
}
// Every save that could change a total checks again (a second and a half later, so a burst of saves sends once).
{ const p0=persist; let t=null;
  persist=function () { const ok=p0(); clearTimeout(t); t=setTimeout(()=>boardSync(),1500); return ok; }; }
document.addEventListener('visibilitychange',()=>{
  if (document.visibilityState==='visible' && boardRetry) { clearTimeout(boardRetry); boardRetry=null; boardSync(true); }
});
setTimeout(()=>boardSync(true),2500);
const optBoard=document.getElementById('optBoard'), optKids=document.getElementById('optKids');
const optTie=document.getElementById('optTie'), optPlay=document.getElementById('optOnline');
function tieOptions() {
  optTie.disabled=!optBoard.checked || !optPlay.checked || optKids.checked;
  if(optTie.disabled) optTie.checked=false;
}
optPlay.addEventListener('change',tieOptions);
optBoard.addEventListener('change',tieOptions);
function boardOptions() {
  const pr=boardChef();
  optBoard.disabled=optKids.checked || !!pr.removing;
  if (optBoard.disabled) optBoard.checked=false;
  tieOptions();
  document.getElementById('boardNote').textContent=pr.removing
    ? 'Removal pending. Connect and tap Done to retry.'
    : 'Public name: '+(unameOf(pr).name || '"Chef" and a number')+'.';
  nameRow();
}
optKids.addEventListener('change',boardOptions);
// Retain a pending deletion across reloads. In Kids mode, only a parent
// tapping Done can retry it. Never send scores while removal is pending.
function retryBoardRemoval() {
  const pr=boardChef();
  if (!isKids() && pr.removing && !boardJobs.has(pr.boardKey)) removeBoard(pr);
}
window.addEventListener('online',()=>{
  retryBoardRemoval();
  if (ranks.state==='offline' && boardProfile()) refreshBoard();
  clearTimeout(boardRetry); boardRetry=null; boardSync(true);
});
retryBoardRemoval();
async function removeBoard(pr) {
  const key=pr.boardKey;
  if (!key) return;
  pr.removing=true; pr.ties=false;
  saveProfiles();
  ++ranks.seq; ranks.state='off'; ranks.data=null;
  try {
    const d=await queueBoard(key,()=>boardRequest({op:'remove',key}));
    if (!d.removed) throw Error();
    const current=PROF.list.find(p=>p.boardKey===key);
    if (current) {
      delete current.boardKey; delete current.removing;
      if (current.uname) current.uname={want:current.uname.want}; // the relay freed the name with the record
      saveProfiles();
      if(current===boardChef()) {
        boardOptions();
        saveNotice(true,'Public scores removed.');
      }
    }
  } catch { saveNotice(false,'Still public. Reconnect and tap Done in Parent Area.'); }
}
function setBoardOption() {
  const pr=boardChef();
  pr.ties=!!(optTie.checked && optBoard.checked && onlineOK());
  if (pr.kids || !optBoard.checked || pr.removing) {
    if (pr.boardKey && !(pr.removing && boardJobs.has(pr.boardKey))) removeBoard(pr);
    return;
  }
  if (!pr.boardKey) {
    pr.boardKey=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
    if (!saveProfiles()) { delete pr.boardKey; saveNotice(false,'Check storage to enable sharing.'); return; }
  }
  refreshBoard();
}
function openBoard(from) {
  if (!isKids()) { ranks.from=from; go('board'); }
}
const boardTabs=['Campaign stars','Chef Challenge','Battle wins'];
const boardColors=['#cb732d','#9160b8','#248e83'];
// Easy, Normal and Hard chips: 140 wide, SP.m apart, centred over the right panel
const chipX = i => 656+(i-1)*(140+SP.m), BOARD_CHIPY = 244;
// the three tabs span the two panels' outer edges (57 to 943), narrowing where they'd reach the Back button (rowFit)
const boardTabs3 = () => rowFit(3, 886, SP.m, HDR.row2), boardTabX = i => boardTabs3().x(i), BOARD_ROW = HDR.row2+44;
// (layout audit) the page row (Prev, Page n of m, Next: 48 tall on a 4-unit base) sits 6 under the last row and 10
// inside the panel's bottom edge (Next used to cross it); the rows are 56 apart for that
const breakTieX = () => hdrRight()-115, BOARD_PAGEY = 546, BOARD_ROWS = 56;
// Easy, Normal and Hard, with the same chilis as the difficulty buttons.
function modeChips(color) {
  MODE_NAMES.forEach((name,i)=>{
    const on=i===ranks.diff, x=chipX(i), col=on?color:'#ffffff';
    const Y=BOARD_CHIPY;
    if (on) button(x,Y,132,54,color); else pill(x-66,Y-27,132,54,'#ffffff','#e0c0b0');
    for (let c=0;c<=i;c++) drawChili(x-38+c*12-(i*6),Y,0.42,on?'#ffe0d6':'#f0a090');
    fittedLabel(name,x+14,Y-2,80,TY.min,on?'#ffffff':'#b08070',700,on?shade(color,-0.5):null);
  });
}
function boardPanel(x,y,w,h) {
  rr(x,y+6,w,h,29); fs('#b57755',4,'#784334');
  rr(x,y,w,h,29); fs('#fff8e9',4,'#8c503a');
}
// a face for a row, from its chef number (the same face every time). Your own chef (the panel and your row) is drawn
// from your look, the same chef as on your other screens (Jared, Dec 18: "your character isn't the same as the one you
// have on your screen"); the relay keeps no look, so other chefs keep the face from their number.
function boardFace(n,x,y,r,me) {
  const pr=me&&boardChef(); if (pr) { chefFace(pr,x,y,r); return; }
  const animal=[2,7,5,0,3,6,4,8,2,9,6,1];
  const kd=KINDS[animal[(n|0)%12]];
  drawCritter({kind:kd.kind,col:kd.cols[0],acc:'none',mood:'happy',blink:0,arr:n|0},x,y,r);
}
function boardRow(row,y,me) {
  const medal=['#ffd553','#dae5f1','#ffb77e'][row.place-1];
  // rows are 52 tall (they aren't taps), so the page buttons fit under four of them; every line is TY.min or more
  rr(389,y-26,535,52,18); fs(me?'#cef5dd':'#ffecd1',me?3:0,'#318760');
  if (medal) circ(428,y,21,glow(422,y-8,23,medal),3,shade(medal,-0.35));
  fittedLabel(''+row.place,428,y,50,24);
  boardFace(row.id,489,y+4,16,me);
  fittedLabel(boardName(row),627,y,211,24);
  // (Jared, Dec 18: "why is there a number beside the names": the chef number only repeated "Chef ####", so it's gone)
  if (me) fittedLabel('YOU',776,y,76,TY.min,'#16704b');
  const won=boardNumber(row.breaks) && row.breaks>0;
  fittedLabel(''+row.score,867,won?y-11:y,94,won?TY.min:27,boardColors[ranks.tab]);
  if(won) fittedLabel(row.breaks+(row.breaks===1?' tie won':' ties won'),867,y+12,108,TY.min,'#6e4837');
}
screens.board={
  enter(){ Snd.setMood('menu'); ranks.legacy=false; ranks.tab=ranks.returnTab??0; ranks.returnTab=null; ranks.page=0;
    if (ranks.returnDiff==null) ranks.diff=Math.max(0,BOARD_MODES.indexOf(save.mode==='relaxed'?'normal':save.mode)); ranks.returnDiff=null; refreshBoard(); },
  draw(){
    drawMapBg(false);
    const {tab,data:d,state}=ranks, color=boardColors[tab], pr=boardChef();
    menuTitle('World leaderboard','#b84e48',(x,y)=>trophyIcon(x+4,y,0.62));
    boardTabs.forEach((name,i)=>cafeButton(boardTabX(i),BOARD_ROW,boardTabs3().c,name,i===tab?color:'#876553',57));
    if(d?.mine.tied && pr.ties && onlineOK())
      cafeButton(breakTieX(),HDR.y,224,'Break tie','#238773',HDR.h+8);
    boardPanel(57,194,290,390);
    boardPanel(369,194,574,390);
    const u=unameOf(pr);
    // (Jared, Dec 17: the name is picked and changed on the chef screen only, zs_wardrobe.js; this panel just shows it)
    fittedLabel('YOUR CHEF',202,236,225,TY.min,'#996447');
    circ(202,324,60,'#ffdf9f',4,'#edaf58');
    boardFace(d?d.mine.id:0,202,338,40,true);
    fittedLabel(d?boardName(d.mine):u.name||'Your chef',202,424,259,28);
    fittedLabel(u.want?u.want+' waits for a grown-up':d?(d.mine.place?'Rank '+d.mine.place:'Unranked'):'',202,462,246,TY.min,u.want?'#8958aa':'#90624a');
    const onMode=tab<2&&!ranks.legacy?' on '+MODE_NAMES[ranks.diff]:'';
    fittedLabel(d?d.mine.score+' '+['stars','served','wins'][tab]+onMode:'',202,504,241,26,color);
    if (!u.name && !u.want) wrapLabel('Pick a name on your chef page',202,546,246,TY.min,'#90624a',700,2,26);
    if (state==='ready') {
      if (tab<2&&!ranks.legacy) modeChips(color);
      else fittedLabel(['Most stars across all 100 levels','Most served in one challenge','Online Clash wins'][tab],656,229,520,24,color);
      d.rows.forEach((row,i)=>boardRow(row,BOARD_CHIPY+44+SP.s+26+i*BOARD_ROWS,row.id===d.mine.id));
      if (!d.total) {
        trophyIcon(656,344,1.7);
        fittedLabel(['Earn a star'+onMode+' to take first place!','Finish a challenge'+onMode+' to join in!','Win an online battle to join in!'][tab],656,430,497,26);
        if (tab===0&&onMode) fittedLabel('Relaxed stars stay off the boards.',656,468,497,TY.min,'#90624a');
      }
      if (d.page) cafeButton(460,BOARD_PAGEY,131,'Prev',color,48);
      if ((d.page+1)*4<d.total) cafeButton(851,BOARD_PAGEY,131,'Next',color,48);
      fittedLabel(d.total>4?'Page '+(d.page+1)+' of '+Math.ceil(d.total/4):d.total+' ranked',656,BOARD_PAGEY,218,TY.min);
    } else {
      const off=state==='off', busy=state==='loading', dy=busy?52:0; // with no button, the message is centred in the panel
      trophyIcon(656,292+dy,1.85);
      fittedLabel(busy?'Finding chefs...':off?'Sharing is off':'Could not connect',656,379+dy,498,32,color);
      fittedLabel(busy?'Your game stays saved here.':off?'Ask a grown-up to turn on global scores.':'Your scores are safe on this device.',656,427+dy,503,23);
      if (!busy) cafeButton(656,509,285,off?'Parent area':'Try again','#328c6a',62);
    }
  },
  down({s}){
    const d=ranks.data;
    if(d?.mine.tied && boardChef().ties && onlineOK() && inBox(s,breakTieX(),HDR.y,231,88)){
      go('rival');return true;
    }
    if (ranks.state==='off' && inBox(s,656,509,285,86)) openGate(); // (state first: the box is only there then)
    else if (ranks.state==='offline' && inBox(s,656,509,285,86)) refreshBoard();
    else if (d?.page && inBox(s,460,BOARD_PAGEY,139,88)) refreshBoard(d.page-1);
    else if (d && (d.page+1)*4<d.total && inBox(s,851,BOARD_PAGEY,139,88)) refreshBoard(d.page+1);
    else if (ranks.tab<2 && !ranks.legacy && ranks.state!=='off' && MODE_NAMES.some((_,i)=>{
      if (!inBox(s,chipX(i),BOARD_CHIPY,140,88)) return false;
      if (i!==ranks.diff) { ranks.diff=i; ranks.page=0; sfx.pop(); refreshBoard(); }
      return true;
    })) {}
    else boardTabs.forEach((_,i)=>{
      if (inBox(s,boardTabX(i),BOARD_ROW,boardTabs3().c,88) && (i!==ranks.tab || ranks.state!=='loading')) {
        ranks.tab=i; ranks.page=0; sfx.pop(); refreshBoard();
      }
    });
    return true;
  }
};

screens.rival={
  enter(){ONLINE.st='menu';ONLINE.ranked=false;ONLINE.err='';},
  draw(){
    drawMapBg(false);
    const state=ONLINE.st, searching=['waking','searching','lobby'].includes(state);
    boardPanel(152,66,696,490);
    trophyIcon(500,141,1.6);
    fittedLabel('Break the tie',500,223,596,40,'#b84e48');
    fittedLabel(boardTabs[ranks.tab]+(ranks.tab<2&&!ranks.legacy?' on '+MODE_NAMES[ranks.diff]:'')+'   /   Rank '+ranks.data.mine.place,500,276,570,26);
    fittedLabel(searching?'Looking for a tied chef...':state==='error'?ONLINE.err:'Play one bakery battle against a tied chef.',500,334,635,24);
    fittedLabel(searching?'We will look for up to one minute.':'Both chefs must search. Your opponent may be a stranger.',500,375,636,21);
    fittedLabel(ranks.tab===2?'The winner earns one battle win.':'A win breaks this tie and adds one battle win.',500,412,614,21,'#237759');
    if(searching) cafeButton(500,492,257,'Cancel','#976bb9');
    else {
      cafeButton(344,492,240,'Back','#976bb9');
      cafeButton(656,492,240,'Find chef','#228671');
    }
  },
  down({s}){
    const busy=['waking','searching','lobby'].includes(ONLINE.st);
    if(inBox(s,busy?500:344,492,260,80)) {
      onlineClose();ONLINE.st='menu';ranks.returnTab=ranks.tab;ranks.returnDiff=ranks.diff;go('board');
    } else if(!busy && inBox(s,656,492,250,80) && onlineOK() && boardChef().ties && boardProfile()) {
      onlineConnect(()=>onlineSend({t:'match',profile:boardProfile(),tab:boardTab(),look:myLook()}));
    }
    return true;
  }
};

/* ---- the chef's username: typed here (HTML, so the keyboard works), approved by a grown-up ---- */
const unEl=document.getElementById('uname'), unIn=document.getElementById('unInput'), unMsg=document.getElementById('unMsg');
const UN_SAY={rules:'Use 3 to 12 letters and numbers.',mostly:'Use mostly letters, like Chef4Life.',word:'Try a different name.'};
function unameCard() {
  if (isKids()) return;
  const u=unameOf();
  unIn.value=u.want||u.name||''; unMsg.textContent=u.want?'Waiting for a grown-up to say yes.':'';
  unAskShow(!!u.want); unEl.classList.remove('hidden'); if (!u.want) unIn.focus();
}
// A new name waits for a grown-up. Right after it's saved (or while it waits) the card offers the grown-up a
// shortcut: the parent gate, then Family Settings opened at the name, where they approve it (Jared, Dec 17:
// "when you change the name it doesn't change on the leaderboards": the approval step was easy to miss).
const unAsk=document.getElementById('unAsk');
function unAskShow(on) {
  unAsk.classList.toggle('hidden',!on); document.getElementById('unSave').classList.toggle('hidden',on);
  document.getElementById('unCancel').textContent=on?'Later':'Cancel';
}
unAsk.addEventListener('click',()=>{
  unEl.classList.add('hidden');
  openGate(()=>{ openParent(); requestAnimationFrame(()=>nameEls.nameBox.scrollIntoView({block:'center'})); });
});
unIn.addEventListener('focus',()=>{ if (!unAsk.classList.contains('hidden')) unAskShow(false); });
// only letters and numbers can be typed; say kindly what's wrong, never why a word is blocked
unIn.addEventListener('input',()=>{
  const v=unIn.value.replace(/[^A-Za-z0-9]/g,'').slice(0,12); if (v!==unIn.value) unIn.value=v;
  const r=NAMES.check(v); unMsg.textContent=!v?'':r.ok?'Looks good!':UN_SAY[r.why];
});
function unameSave() {
  const v=unIn.value.trim(), r=NAMES.check(v);
  if (!r.ok) { unMsg.textContent=UN_SAY[r.why]; return; }
  const pr=boardChef(), u=unameOf(pr), was=pr.uname;
  pr.uname={...u,want:r.name===u.name?undefined:r.name};
  if (!pr.uname.want) delete pr.uname.want;
  if (!saveProfiles()) { pr.uname=was; unMsg.textContent='Could not save. Check device storage.'; return; }
  if (pr.uname.want) { unMsg.textContent='Saved! It shows on the leaderboard once a grown-up says yes.'; unAskShow(true); unIn.blur(); return; }
  unEl.classList.add('hidden'); saveNotice(true,'Name kept.');
}
document.getElementById('unSave').addEventListener('click',unameSave);
document.getElementById('unCancel').addEventListener('click',()=>unEl.classList.add('hidden'));
unIn.addEventListener('keydown',e=>{ if(e.key==='Enter') unameSave(); });

// Family Settings: the grown-up approves (or not) the name this chef typed. Only then does it go to the relay.
const nameEls=['nameBox','nameLine','nameNote','nameOK','nameNo','nameOff','nameMsg'].reduce((o,id)=>(o[id]=document.getElementById(id),o),{});
function nameRow(msg) {
  const pr=boardChef(), u=unameOf(pr), E=nameEls;
  E.nameBox.classList.toggle('hidden',!!(optKids.checked || pr.kids));
  E.nameLine.textContent='Leaderboard name: '+(u.want?u.want+' (waiting)':u.name||'none yet');
  E.nameNote.textContent=u.want?"Your chef picked this name. Only approve a name that isn't their real name. Everyone on the leaderboard can see it."
    :u.name?'Shown on the leaderboard. Your chef can pick another; you approve it here.'
    :'Shown as "Chef" and a number. Your chef can pick a name on the leaderboard, and you approve it here.';
  E.nameOK.classList.toggle('hidden',!u.want); E.nameNo.classList.toggle('hidden',!u.want); E.nameOff.classList.toggle('hidden',!!u.want || !u.name);
  document.getElementById('nameBtns').classList.toggle('hidden',!u.want && !u.name);
  E.nameMsg.textContent=msg||'';
}
let nameBusy=false;
async function nameSend(name) {
  const pr=boardChef(), profile=boardProfile();
  if (!profile) return nameRow('Turn on global scores for this chef and tap Done first. Then approve the name.');
  if (nameBusy) return; nameBusy=true; nameEls.nameMsg.textContent='Sending…';
  let d=null; try { d=await queueBoard(profile.key,()=>boardRequest({...profile,op:'name',name})); } catch(e) {}
  nameBusy=false;
  const u=unameOf(pr);
  if (!d || !('named' in d)) return nameRow("Can't reach the leaderboard. Try again when you're online.");
  if (d.named===false) { pr.uname=u.name?{name:u.name}:{}; saveProfiles(); return nameRow(d.why==='taken'?'Someone already has that name. Ask your chef to pick another one.':"That name can't be used. Ask your chef to pick another one."); }
  pr.uname=d.named?{name:d.named}:{}; saveProfiles();
  if (ranks.data) refreshBoard(ranks.page);
  nameRow(d.named?'Approved. It shows on the leaderboard now.':'Taken off. The leaderboard shows "Chef" and a number.');
}
nameEls.nameOK.addEventListener('click',()=>{ const w=unameOf().want; if (w && NAMES.check(w).ok) nameSend(w); });
nameEls.nameNo.addEventListener('click',()=>{ const pr=boardChef(); pr.uname=unameOf(pr).name?{name:unameOf(pr).name}:{}; saveProfiles(); nameRow('Cleared. Your chef can pick another name.'); });
nameEls.nameOff.addEventListener('click',()=>nameSend(null));
