/* Global scores. Only local, reviewed words can reach the canvas. Keep the
   word order stable: public profiles store a number, never arbitrary text. */
const boardFirst = ['Maple','Peach','Sunny','Berry','Cocoa','Mint','Honey','Cherry','Mango','Lemon','Apple','Vanilla'];
const boardLast = ['Muffin','Panda','Waffle','Bunny','Cookie','Kitten','Pudding','Fox','Pancake','Penguin','Cupcake','Cub'];
function defaultAlias() {
  const pr=boardChef();
  // pick once and keep it, so the same nickname shows on the board and in the parent area
  if (!boardNumber(pr.alias,143)) { pr.alias=Math.floor(Math.random()*144); saveProfiles(); }
}
const boardChef = () => PROF.list[PROF.cur];
const boardNumber = (n,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n>=0 && n<=max;
function boardName(n) {
  if (!boardNumber(n,143)) n=0;
  return boardFirst[Math.floor(n/12)]+' '+boardLast[n%12];
}
const ranks = {tab:0,diff:1,page:0,from:'title',seq:0,state:'off',data:null,legacy:false};
// Stars and Chef Challenge have a board for each of Easy, Normal and Hard (Jared, Dec 16: so an Easy score
// can't top a Hard one). Server tabs: 0-2 the old boards and battle wins, 3-5 stars, 6-8 challenge.
const BOARD_MODES = ['easy','normal','hard'], MODE_NAMES = ['Easy','Normal','Hard'];
const boardTab = () => ranks.tab===2 || ranks.legacy ? ranks.tab : 3+ranks.tab*3+ranks.diff;
// A chef's level stars in one shop, read from chef save s without adding anything to it.
const boardLevels = (s, shop) => (shop==='bakery' ? s.levels : s.lv?.[shop]) || {};
// SHOPS lists every shop and kitchen except the bakery (Pocket Café), which has no entry there.
const boardShop = shop => shop==='bakery' || !!SHOPS[shop];
function modeStars(m, s=save) {
  let n=0;
  for (const shop of SHOP_LIST) {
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
  // Stars stay with the first five shops (the 300-star board); a challenge best can come from any kitchen.
  for (const shop in s.chal||{}) if (boardShop(shop) && boardNumber(s.chal[shop],99999)) challenge=Math.max(challenge,s.chal[shop]);
  for (const shop of SHOP_LIST) {
    const levels=boardLevels(s,shop);
    for (let i=0;i<LEVEL_N;i++) if (boardNumber(levels[i],3)) stars+=levels[i];
  }
  return {key:pr.boardKey,alias:boardNumber(pr.alias,143)?pr.alias:0,stars,challenge,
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
    const valid=row=>row && boardNumber(row.alias,143) && boardNumber(row.id) &&
      boardNumber(row.score) && (boardNumber(row.place) || (row.score===0 && row.place===null));
    if (!Array.isArray(d.rows) || d.rows.length>4 || !d.rows.every(valid) ||
        !valid(d.mine) || !boardNumber(d.page) || !boardNumber(d.total)) throw Error();
    boardSent.set(profile.key,boardSig(profile));
    ranks.data=d; ranks.page=d.page; ranks.state='ready';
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
  defaultAlias();
  const pr=boardChef();
  optBoard.disabled=optKids.checked || !!pr.removing;
  if (optBoard.disabled) optBoard.checked=false;
  tieOptions();
  document.getElementById('boardNote').textContent=pr.removing
    ? 'Removal pending. Connect and tap Done to retry.'
    : 'Public nickname: '+boardName(pr.alias)+'.';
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
function saveAlias() {
  const pr=boardChef(),old=ranks.original;
  pr.alias=ranks.draft;
  if (!saveProfiles()) { pr.alias=old; saveNotice(false); return; }
  if (pr.boardKey && !pr.removing) refreshBoard(ranks.page);
}
function openBoard(from) {
  if (!isKids()) { ranks.from=from; go('board'); }
}
const boardTabs=['Campaign stars','Chef Challenge','Battle wins'];
const boardColors=['#cb732d','#9160b8','#248e83'];
// Easy, Normal and Hard chips: 140 wide, SP.m apart, centred over the right panel
const chipX = i => 656+(i-1)*(140+SP.m), BOARD_CHIPY = 244;
const boardTabX = i => rowLeft(3*278+2*SP.m,HDR.row2)+139+i*(278+SP.m), BOARD_ROW = HDR.row2+44;
const breakTieX = () => hdrRight()-115, BOARD_PAGEY = 566;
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
function boardFace(alias,x,y,r) {
  const animal=[2,7,5,0,3,6,4,8,2,9,6,1];
  const kd=KINDS[animal[alias%12]];
  drawCritter({kind:kd.kind,col:kd.cols[0],acc:'none',mood:'happy',blink:0,arr:alias|0},x,y,r);
}
function boardRow(row,y,me) {
  const medal=['#ffd553','#dae5f1','#ffb77e'][row.place-1];
  // rows are 52 tall (they aren't taps), so the page buttons fit under four of them; every line is TY.min or more
  rr(389,y-26,535,52,18); fs(me?'#cef5dd':'#ffecd1',me?3:0,'#318760');
  if (medal) circ(428,y,21,glow(422,y-8,23,medal),3,shade(medal,-0.35));
  fittedLabel(''+row.place,428,y,50,24);
  boardFace(row.alias,489,y+4,16);
  fittedLabel(boardName(row.alias),627,y,211,24);
  fittedLabel(me?'YOU':'#'+row.id,776,y,76,TY.min,me?'#16704b':'#93634c');
  const won=boardNumber(row.breaks) && row.breaks>0;
  fittedLabel(''+row.score,867,won?y-11:y,94,won?TY.min:27,boardColors[ranks.tab]);
  if(won) fittedLabel(row.breaks+(row.breaks===1?' tie won':' ties won'),867,y+12,108,TY.min,'#6e4837');
}
screens.board={
  enter(){ Snd.setMood('menu'); defaultAlias(); ranks.picking=false; ranks.legacy=false; ranks.tab=ranks.returnTab??0; ranks.returnTab=null; ranks.page=0;
    if (ranks.returnDiff==null) ranks.diff=Math.max(0,BOARD_MODES.indexOf(save.mode==='relaxed'?'normal':save.mode)); ranks.returnDiff=null; refreshBoard(); },
  draw(){
    drawMapBg(false);
    const {tab,data:d,state}=ranks, color=boardColors[tab], pr=boardChef();
    menuTitle(ranks.picking?'Chef nickname':'World leaderboard','#b84e48',(x,y)=>trophyIcon(x+4,y,0.62));
    if (ranks.picking) {
      pill(209,BOARD_ROW-27,582,53,'#fff8ee');
      fittedLabel('Pick two words or shuffle for a surprise!',500,BOARD_ROW-1,545,25);
    } else boardTabs.forEach((name,i)=>cafeButton(boardTabX(i),BOARD_ROW,278,name,i===tab?color:'#876553',57));
    if(!ranks.picking && d?.mine.tied && pr.ties && onlineOK())
      cafeButton(breakTieX(),HDR.y,224,'Break tie','#238773',HDR.h+8);
    boardPanel(57,194,290,390);
    boardPanel(369,194,574,390);
    const alias=ranks.picking?ranks.draft:(boardNumber(pr.alias,143)?pr.alias:0);
    fittedLabel('YOUR CHEF',202,229,225,TY.min,'#996447');
    circ(202,307,55,'#ffdf9f',4,'#edaf58');
    boardFace(alias,202,320,37);
    fittedLabel(boardName(alias),202,394,259,28);
    fittedLabel(ranks.picking?'Preview':d?'#'+d.mine.id+'   /   '+(d.mine.place?'Rank '+d.mine.place:'Unranked'):'Nickname',202,431,246,TY.min,'#90624a');
    const onMode=tab<2&&!ranks.legacy?' on '+MODE_NAMES[ranks.diff]:'';
    fittedLabel(d && !ranks.picking?d.mine.score+' '+['stars','served','wins'][tab]+onMode:'',202,469,241,26,color);
    cafeButton(202,535,232,ranks.picking?'Done':'Edit name','#9462b8',55);
    if (ranks.picking) {
      fittedLabel('Pick a name',656,235,499,32,'#8958aa');
      [boardFirst[Math.floor(alias/12)],boardLast[alias%12]].forEach((word,i)=>{
        const y=310+102*i;
        pill(508,y-32,296,64,'#ffdfac');
        fittedLabel(word,656,y,268,31);
        cafeButton(454,y,80,'<','#328c6a',65);
        cafeButton(858,y,80,'>','#328c6a',65);
      });
      cafeButton(656,522,269,'Shuffle name','#cb732d',64);
      return;
    }
    if (state==='ready') {
      if (tab<2&&!ranks.legacy) modeChips(color);
      else fittedLabel(['Most stars across all 100 levels','Most served in one challenge','Online Clash wins'][tab],656,229,520,24,color);
      d.rows.forEach((row,i)=>boardRow(row,BOARD_CHIPY+44+SP.s+26+i*58,row.id===d.mine.id));
      if (!d.total) {
        trophyIcon(656,344,1.7);
        fittedLabel(['Earn a star'+onMode+' to take first place!','Finish a challenge'+onMode+' to join in!','Win an online battle to join in!'][tab],656,430,497,26);
        if (tab===0&&onMode) fittedLabel('Relaxed stars stay off the boards.',656,468,497,TY.min,'#90624a');
      }
      if (d.page) cafeButton(460,BOARD_PAGEY,131,'Prev',color,48);
      if ((d.page+1)*4<d.total) cafeButton(851,BOARD_PAGEY,131,'Next',color,48);
      fittedLabel(d.total>4?'Page '+(d.page+1)+' of '+Math.ceil(d.total/4):d.total+' ranked',656,BOARD_PAGEY,218,TY.min);
    } else {
      trophyIcon(656,292,1.85);
      const off=state==='off', busy=state==='loading';
      fittedLabel(busy?'Finding chefs...':off?'Sharing is off':'Could not connect',656,379,498,32,color);
      fittedLabel(busy?'Your game stays saved here.':off?'Ask a grown-up to turn on global scores.':'Your scores are safe on this device.',656,427,503,23);
      if (!busy) cafeButton(656,509,285,off?'Parent area':'Try again','#328c6a',62);
    }
  },
  down({s}){
    const d=ranks.data;
    if(!ranks.picking && d?.mine.tied && boardChef().ties && onlineOK() && inBox(s,breakTieX(),HDR.y,231,88)){
      go('rival');return true;
    }
    if (inBox(s,202,535,240,86)) {
      if (ranks.picking && ranks.draft!==ranks.original) saveAlias();
      else ranks.draft=ranks.original=boardNumber(boardChef().alias,143)?boardChef().alias:0;
      ranks.picking=!ranks.picking;
      sfx.pop();
    }
    else if (ranks.picking) {
      const n=ranks.draft;
      const step=s.x<656?11:1;
      if (inBox(s,656,522,269,86)) ranks.draft=(n+1+Math.floor(Math.random()*143))%144;
      else if (inBox(s,s.x<656?454:858,310,90,86)) ranks.draft=((Math.floor(n/12)+step)%12)*12+n%12;
      else if (inBox(s,s.x<656?454:858,412,90,86)) ranks.draft=n-n%12+(n+step)%12;
      else return true;
      sfx.pop();
    }
    else if (inBox(s,656,509,285,86) && ranks.state==='off') openGate();
    else if (inBox(s,656,509,285,86) && ranks.state==='offline') refreshBoard();
    else if (d?.page && inBox(s,460,BOARD_PAGEY,139,88)) refreshBoard(d.page-1);
    else if (d && (d.page+1)*4<d.total && inBox(s,851,BOARD_PAGEY,139,88)) refreshBoard(d.page+1);
    else if (ranks.tab<2 && !ranks.legacy && ranks.state!=='off' && MODE_NAMES.some((_,i)=>{
      if (!inBox(s,chipX(i),BOARD_CHIPY,140,88)) return false;
      if (i!==ranks.diff) { ranks.diff=i; ranks.page=0; sfx.pop(); refreshBoard(); }
      return true;
    })) {}
    else boardTabs.forEach((_,i)=>{
      if (inBox(s,boardTabX(i),BOARD_ROW,278,88) && (i!==ranks.tab || ranks.state!=='loading')) {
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
