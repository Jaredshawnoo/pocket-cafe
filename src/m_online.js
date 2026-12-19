/* =====================================================================
   ONLINE CLASH (v0.25): a Kitchen Clash between two devices.
   One player makes a code (4 numbers, 0 to 9; Dec 2026, was 4 food pictures), the other types it in. Each player cooks in their own full-screen
   kitchen; a bar at the top shows both players' hearts, the clock and the Rush button.
   Kid-safe: off until a parent switches it on (parent area, or by making a grown-up account), never shown to Kids mode chefs, no names, no chat,
   no accounts. The relay persists only opt-in leaderboard records. The player who made the code (the host) decides the timer and the winner.
   ===================================================================== */
const ONLINE_HOST = 'pocket-cafe-battle.fly.dev';
const onlineURL = () => { try { const o = localStorage.getItem('pocketcafe.devserver'); if (o) return o; } catch (e) {} return 'wss://' + ONLINE_HOST; };
const CODE_FOODS = [['first_cup', 'Cupcake'], ['first_cookie', 'Cookie'], ['first_juice', 'Juice'], ['first_pizza', 'Pizza'], ['first_taco', 'Taco'], ['first_pasta', 'Pasta'], ['first_burger', 'Burger'], ['first_fries', 'Fries']];
const ONLINE = { ws: null, st: 'menu', code: null, entry: [], host: false, other: null, err: '', t: 0, tries: 0, pingT: 0, sendT: 0, remote: null, half: null, then: null };
// Online play: the chef's own Settings switch, or (never set) on once a grown-up has made an account here (zp_account.js)
const FAMILY_ONLINE = 'pocketcafe.familyOnline';
const familyOnline = () => { try { return localStorage.getItem(FAMILY_ONLINE) === '1'; } catch (e) { return false; } };
const onlineOn = () => (typeof S().online === 'boolean' ? S().online : familyOnline());
const onlineOK = () => onlineOn() && !isKids();
// the online part needs the real website (the home-screen app); the Claude preview can't reach the internet
const onlineWhere = () => /github\.io$|^localhost$|^127\./.test(location.hostname) || (() => { try { return !!localStorage.getItem('pocketcafe.devserver'); } catch (e) { return false; } })();
const myLook = () => { const pr = PROF.list[PROF.cur]; return { kind: pr.kind, col: pr.col }; };
const safeLook = l => ({ kind: KINDS.some(k => k.kind === (l && l.kind)) ? l.kind : 'bunny', col: /^#[0-9a-fA-F]{6}$/.test(l && l.col) ? l.col : '#ffffff' });
const num = (v, lo, hi) => clamp(Number.isFinite(+v) ? +v : 0, lo, hi);

function onlineSend(d) { const ws = ONLINE.ws; if (ws && ws.readyState === 1) try { ws.send(JSON.stringify(d)); } catch (e) {} }
function onlineClose() { clearRecovery(); ONLINE.token = null; const ws = ONLINE.ws; ONLINE.ws = null; if (ws) { try { if (ws.readyState === 1) ws.send(JSON.stringify({ t: 'leave' })); ws.close(); } catch (e) {} } }
function onlineFail(msg) { onlineClose(); ONLINE.st = 'error'; ONLINE.err = msg; sfx.no(); }
function onlineConnect(then) {
  onlineClose(); ONLINE.st = 'waking'; ONLINE.t = 0; ONLINE.tries = 0; ONLINE.then = then; ONLINE.other = null; ONLINE.code = null;
  if (!onlineWhere()) { onlineFail('Online battles work in the home-screen app (the GitHub link).'); return; }
  if (navigator.onLine === false) { onlineFail('No internet right now. Connect to Wi-Fi and try again.'); return; }
  // a sleeping free server wakes up on the first request
  if (onlineURL() === 'wss://' + ONLINE_HOST) try { fetch('https://' + ONLINE_HOST + '/healthz', { mode: 'no-cors', cache: 'no-store' }).catch(() => {}); } catch (e) {}
  tryConnect();
}
// Both kitchens stop on interruption. Keep the active match in memory during a short outage.
const link = { local: false, peer: false, waiting: false, until: 0, retry: null, watchdog: null, last: 0 };
const liveMatch = () => !!(P?.online && ONLINE.half && BATTLE.on && BATTLE.state !== 'end');
const held = () => link.local || link.peer || link.waiting || !!link.until;
function clearRecovery() {
  clearTimeout(link.retry); clearTimeout(link.watchdog);
  Object.assign(link, { local: false, peer: false, waiting: false, until: 0, last: Date.now() });
}
function sendHold() {
  onlineSend({ t: 'msg', d: { k: 'hold', paused: link.local, time: BATTLE.t } });
}
function holdLocal(value) {
  cancelGestures();
  link.local = value;
  sendHold();
}
function requestOnlineExit() {
  if (!liveMatch()) return onlineQuit();
  holdLocal(true);
  confirmLeave(onlineQuit, () => holdLocal(false));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && liveMatch()) holdLocal(true);
});
function lostMatch() {
  if (!liveMatch()) return;
  endOnline(-2, 'connection'); onlineClose();
}
window.addEventListener('offline', () => {
  if (liveMatch() && ONLINE.token && !link.until) {
    const old = ONLINE.ws;
    ONLINE.ws = null; old?.close(); reconnect();
  }
});
function reconnect() {
  if (!liveMatch() || !ONLINE.token) return onlineLost();
  cancelGestures();
  clearTimeout(link.watchdog);
  link.until ||= Date.now() + 30000;
  if (Date.now() >= link.until) return lostMatch();
  clearTimeout(link.retry);
  link.retry = setTimeout(() => {
    if (!liveMatch() || !link.until) return;
    if (Date.now() >= link.until) return lostMatch();
    tryConnect(true);
  }, 1000);
}
function updateLink() {
  const now = Date.now();
  if (link.until) {
    if (now >= link.until) lostMatch();
    return;
  }
  if (now - link.last > 8500 && ONLINE.token) {
    const old = ONLINE.ws; ONLINE.ws = null;
    old?.close(); reconnect(); return;
  }
  if (now >= link.nextPing) {
    onlineSend({ t: 'ping' }); link.nextPing = now + 2000;
  }
}
function drawRecovery() {
  const lost = !!link.until || link.waiting;
  const title = lost ? 'Reconnecting…' : link.local ? 'Game paused' : 'Waiting for your friend';
  const detail = link.until ? 'Trying again for ' + Math.max(0, Math.ceil((link.until - Date.now()) / 1000)) + ' more seconds'
    : lost ? 'Your friend is reconnecting.' : 'Both kitchens and the clock are paused.';
  const resume = !lost && link.local;
  const actions = [[resume ? 380 : 500, 'Leave', '#d86b60']];
  if (resume) actions.push([620, 'Resume', '#36ae79']);
  drawMatchCard(title, detail, actions);
}
function tryConnect(resuming = false) {
  let ws, said = false; try { ws = new WebSocket(onlineURL()); } catch (e) { if (resuming) reconnect(); else retryConnect(); return; }
  ONLINE.ws = ws;
  if (resuming) link.watchdog = setTimeout(() => {
    if (ONLINE.ws === ws && link.until) { ONLINE.ws = null; ws.close(); reconnect(); }
  }, 4000);
  ws.onmessage = ev => { if (ONLINE.ws !== ws) return; let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (!m || typeof m.t !== 'string') return;
    link.last = Date.now();
    if (m.t === 'hi' && resuming) { onlineSend({ t: 'resume', token: ONLINE.token }); return; }
    if (m.t === 'hi') { said = true; const f = ONLINE.then; ONLINE.then = null; if (f) f(); } else onlineMsg(m); };
  ws.onclose = () => { if (ONLINE.ws !== ws) return; ONLINE.ws = null;
    if (liveMatch() && ONLINE.token) reconnect();
    else if (!said && !resuming) retryConnect();
    else onlineLost(); };
  ws.onerror = () => {};
}
function retryConnect() {
  if (ONLINE.st !== 'waking') return;
  if (++ONLINE.tries > 35) { onlineFail("Couldn't reach the battle server. Check the internet and try again."); return; }
  setTimeout(() => { if (ONLINE.st === 'waking' && !ONLINE.ws) tryConnect(); }, 3000);
}
function onlineLost() {
  if(screenName==='rival' && !liveMatch()) return onlineFail('No match this time. Try again later.');
  if (P && P.online && BATTLE.on && BATTLE.state !== 'end') { endOnline(-2, 'left'); return; }
  if (screenName === 'online' && ONLINE.st !== 'error' && ONLINE.st !== 'menu') onlineFail(ONLINE.st === 'hosting' ? 'That code timed out. Make a new one!' : ONLINE.st === 'lobby' ? 'Your friend left. Make a new code to play again!' : 'Lost the connection.');
}
function onlineMsg(m) {
  if (m.t==='searching') { ONLINE.st='searching'; return; }
  if (m.t==='unavailable') return onlineFail('The tie changed. Check your rank again.');
  if (m.t === 'expired') return lostMatch();
  if (m.t === 'resumed' || m.t === 'back') {
    clearTimeout(link.watchdog);
    if (m.t === 'resumed') link.until = 0;
    link.waiting = !!m.waiting; ONLINE.sendT = 0;
    if (liveMatch()) sendHold();
    return;
  }
  if (m.t === 'waiting') {
    if (!liveMatch()) { onlineLost(); onlineClose(); return; }
    cancelGestures(); link.waiting = true; return;
  }
  if (m.t === 'room' && Array.isArray(m.code) && m.code.length === 4) { ONLINE.code = m.code.map(n => num(n, 0, 9) | 0); ONLINE.st = 'hosting'; sfx.bell(); return; }
  if (m.t === 'nope') { onlineClose(); ONLINE.st = 'join'; ONLINE.err = 'No one has that code. Check the numbers!'; sfx.no(); return; }
  if (m.t === 'busy') { onlineFail('The battle server is busy. Try again in a minute.'); return; }
  if (m.t === 'joined') { ONLINE.token = m.token; ONLINE.other = safeLook(m.look); ONLINE.st = 'lobby'; ONLINE.err = ''; sfx.fanfare();
    ONLINE.ranked=m.ranked===true;
    ONLINE.visit=null; ONLINE.teamReady=false;
    if(!ONLINE.ranked) {
      // A guest on an older version can't play the kitchens: until it says it can, the host picks from the first five.
      ONLINE.kitchens=false;
      if(ONLINE.host) { if(!SHOP_LIST.includes(duoShop)) duoShop='bakery'; onlinePage=0; showHostShop(); }
      else onlineSend({t:'msg',d:{k:'teamReady',kitchens:true}});
    }
    if (ONLINE.ranked) {
      ONLINE.host=m.host!==false;
      if(ONLINE.host) startOnlineBattle('bakery');
    }
    return; }
  if (m.t === 'left') { if (liveMatch() && m.reason === 'connection') return lostMatch(); onlineLost(); onlineClose(); return; }
  if (m.t !== 'msg' || !m.d || typeof m.d.k !== 'string') return;
  const d = m.d, B = BATTLE, h = ONLINE.half;
  if(d.k==='reaction' && boardNumber(d.i,3)){
    ONLINE.cheer='Chef: '+reactions[d.i];ONLINE.cheerUntil=T+2.4;return;
  }
  if (!ONLINE.ranked && d.k==='teamReady' && ONLINE.host) { ONLINE.teamReady=true; ONLINE.kitchens=d.kitchens===true; return; }
  if (!ONLINE.ranked && d.k==='visit' && !ONLINE.host && onlineShopOK(d.shop)) {
    ONLINE.visit={shop:d.shop,room:cleanRoom(d.room),ups:d.ups===true};return;
  }
  if (d.k === 'start' && !liveMatch() && !ONLINE.host && onlineShopOK(d.shop)) { startOnlineBattle(d.shop,d.coop===true,d.room,d.ups===true); return; }
  if (d.k === 'lobby' && !ONLINE.host) { if (screenName === 'play' && P && P.online && BATTLE.state === 'end') onlineToLobby(false); return; }
  if (!(P && P.online && h)) return;
  if (d.k === 'hold' && liveMatch()) {
    link.peer = !!d.paused;
    if (link.peer) cancelGestures();
    if (!ONLINE.host && Number.isFinite(d.time)) B.t = clamp(d.time, 0, BATTLE_TIME + SUDDEN_TIME);
    return;
  }
  if (d.k === 'st') { const r = ONLINE.remote; r.hp = num(d.hp, 0, BATTLE_HP); r.served = num(d.served, 0, 999) | 0; r.rush = num(d.rush, 0, 1); r.best = num(d.best, 0, 999) | 0; r.sent = num(d.sent, 0, 999) | 0; return; }
  if (P.coop && d.k==='end' && !ONLINE.host && B.state!=='end' && d.why==='team') {
    ONLINE.remote.served=num(d.served,0,999)|0;
    endOnline(-1,'team'); return;
  }
  if (P.coop) return;
  if (d.k === 'rush' && typeof d.a==='string' && Object.hasOwn(ATTACKS,d.a) && B.state !== 'end' && B.state !== 'count') { if (h.shield) { h.shield = false; banner(h, 'Blocked!', '#7fd6c2'); sfx.boing(0.8); onlineSend({ t: 'msg', d: { k: 'blocked' } }); } else startAttack(h, d.a); return; }
  if (d.k === 'blocked') { banner(h, 'Your rush was blocked!', '#7fd6c2'); return; }
  if (d.k === 'sudden' && !ONLINE.host && B.state === 'play') { goSudden(); return; }
  if (d.k === 'end' && !ONLINE.host && (B.state !== 'end' || B.guess)) { onlineSend({t:'msg',d:{k:'confirm',w:d.w}}); if (Number.isFinite(d.served)) ONLINE.remote.served = num(d.served, 0, 999) | 0; // the host's count it decided on, not the last status (up to 0.35 s old)
    const w = d.w === 'tie' ? -1 : (d.w === 'guest') ? 0 : 1, why = ['hearts', 'time', 'served'].includes(d.why) ? d.why : 'hearts';
    if (B.state === 'end') Object.assign(B, { winner: w, reason: why, guess: false }); // the host's word arrived late: it decides
    else endOnline(w, why); }
}
// The host decides the end. If its 'end' message is lost, the guest would sit at 0:00 until it reconnects, so after
// END_WAIT seconds past the clock with no word it ends from its own numbers and says the result may differ.
const END_WAIT = 8;
function guestFallback() {
  const B = BATTLE, h = ONLINE.half, r = ONLINE.remote; if (P.coop || B.state === 'end') return;
  const byServed = () => h.seenServed === r.served ? -1 : h.seenServed > r.served ? 0 : 1;
  if (B.state === 'play' && B.t >= BATTLE_TIME + END_WAIT) { if (h.hp === r.hp) { goSudden(); return; } endOnline(h.hp > r.hp ? 0 : 1, 'time'); }
  else if (B.state === 'sudden' && B.t >= BATTLE_TIME + SUDDEN_TIME + END_WAIT) endOnline(byServed(), 'served');
  else return;
  B.guess = true;
}
function showHostShop() {
  onlineSend({t:'msg',d:{k:'visit',shop:duoShop,room:relayRoom(shopRoom(duoShop)),ups:clashUpsOn()}});
}
function onlineHost() { ONLINE.host = true; onlineConnect(() => onlineSend({ t: 'host', digits: true, recovery: true, profile: boardProfile(), look: myLook() })); }
function onlineJoin() { ONLINE.host = false; const code = ONLINE.entry.slice(); onlineConnect(() => onlineSend({ t: 'join', code, party: true, recovery: true, profile: boardProfile(), look: myLook() })); }

/* ---------- the online battle (runs in the normal kitchen screen, with P.online set) ---------- */
const COOP_GOAL=12;
// Guests accept the first five shops and the Food Street kitchens.
const onlineShopOK = shop => SHOP_LIST.includes(shop) || (typeof TOWN_IDS !== 'undefined' && TOWN_IDS.includes(shop));
// The host's shop picker: the first five, then the kitchens four to a page once the guest can play them.
let onlinePage = 0;
const onlinePages = () => ONLINE.kitchens ? [SHOP_LIST, TOWN_IDS.slice(0, 4), TOWN_IDS.slice(4)] : [SHOP_LIST];
const onlineCards = () => { const p = onlinePages(), ids = p[Math.min(onlinePage, p.length - 1)]; return ids.map((id, i) => ({ id, x: 500 + (i - (ids.length - 1) / 2) * 150 })); };
function startOnlineBattle(shop,coop=false,room,ups=false) {
  clearRecovery(); link.nextPing = 0; leaveMatch = null;
  Object.assign(BATTLE, { on: true, picked: false, bo3: false, halves: [], t: 0, state: 'count', count: 4.4, paused: false, winner: -1, endT: 0, reason: '', guess: false, shop, lastBeep: 4 });
  P=null;
  chalBoot = true; teamBoot=coop;
  // Battles use clash kitchens (each side its own, Equal unless the host picked Upgraded); Team Cook keeps the whole shop.
  KIT_BOOT = coop ? null : clashKit(shop, save, ONLINE.ranked || !ups);
  try { startAny(shop, BATTLE_LVL); } finally { chalBoot = false; teamBoot=false; KIT_BOOT = null; }
  P.chal = { shop, best: 0, chunk: 0, pat0: P.sp.patience, lives: BATTLE_HP }; P.battle = { side: 0 }; P.online = true; P.intro = false;
  P.room=ONLINE.host?shopRoom(shop):cleanRoom(room);
  P.coop=coop;ONLINE.cheerUntil=0;
  applyArena(shop);
  ONLINE.half = { id: 0, label: coop?'Serve 12 together!':ONLINE.host?'Your shop!':'Visiting the host!', chef: myLook(), P, hp: BATTLE_HP, seenLost: 0, seenServed: 0, combo: 0, best: 0, rush: 0, sent: 0, attack: null, shield: false, freeze: 0, flip: false,
    power: null, powerT: rnd(14, 22), banner: null, hurt: 0, rk: new Spring(1) };
  ONLINE.remote = { hp: BATTLE_HP, served: 0, rush: 0, best: 0, sent: 0 }; ONLINE.sendT = 0;
  if (ONLINE.host) onlineSend({ t: 'msg', d: { k: 'start', shop, coop, room:relayRoom(P.room), ups } });
  if (document.hidden) holdLocal(true);
  if (screenName !== 'play') { trans = null; go('play'); }
}
function goSudden() { const h = ONLINE.half; BATTLE.state = 'sudden'; sfx.boing(0.6); h.hp = 1; banner(h, 'Sudden death!', '#ff3a3a'); P.sp.patience *= 0.8; P.sp.gap *= 0.8; if (ONLINE.host) onlineSend({ t: 'msg', d: { k: 'sudden' } }); }
function endOnline(w, why) {
  const B = BATTLE, h = ONLINE.half; if (B.state === 'end') return;
  cancelGestures(); leaveMatch = null; clearRecovery();
  B.state = 'end'; B.winner = w; B.reason = why; B.endT = 0; if (h && h.attack) endAttack(h);
  if (ONLINE.host && w !== -2) onlineSend({ t: 'msg', d: { k: 'end', served:h.seenServed, w: w === -1 ? 'tie' : w === 0 ? 'host' : 'guest', why } });
  if (P.coop && why==='team') {
    save.stats.team=(save.stats.team||0)+1; save.coins+=P.coins; if(persist()) goalNotice();
    award('team_cook');seasonSticker();sfx.fanfare();
    burst(500,120,50,{shape:'confetti',colors:CONFETTI,speed:460,g:520,size:15,life:2});
  } else if (w !== -2) { const st = save.stats; st.battles = (st.battles || 0) + 1; persist(); award('battle_play'); award('online_play'); seasonSticker(); sfx.fanfare(); burst(500, 120, 50, { shape: 'confetti', colors: CONFETTI, speed: 460, g: 520, size: 15, life: 2 }); }
  else sfx.aww();
}
function onlineQuit() {
  leaveMatch = null; onlineClose(); BATTLE.on = false; ONLINE.half = null; ONLINE.st = 'menu';
  if(ONLINE.ranked) {ONLINE.ranked=false; ranks.returnTab=ranks.tab;go('board');}
  else go(onlineOK() ? 'online' : 'title'); // back where Online was opened (it isn't in 2 Players)
}
{ const u0 = screens.play.update, d0 = screens.play.draw, dn0 = screens.play.down, mv0 = screens.play.move, up0 = screens.play.up;
  screens.play.update = function (dt) {
    if (!(P && P.online && ONLINE.half)) return u0.call(this, dt);
    const B = BATTLE, h = ONLINE.half; h.rk.update(dt); ['bRe', 'bHome', 'bLobby'].forEach(id => bS(id).update(dt));
    if (B.state === 'end') { B.endT += dt; ONLINE.pingT -= dt; if (ONLINE.ws && ONLINE.pingT <= 0) { ONLINE.pingT = 20; onlineSend({ t: 'ping' }); } return; }
    updateLink();
    if (held() || B.state === 'end') return;
    if (B.state === 'count') { B.count -= dt; const n = Math.ceil(B.count - 1); if (n < B.lastBeep && n > 0 && n <= 3) { B.lastBeep = n; sfx.tap(n); } if (B.count > 1) return; B.state = 'play'; sfx.bell(); banner(h, 'Cook!', '#4fcf7a'); }
    B.t += dt; u0.call(this, dt);
    if (P.coop) {
      if(h.banner && (h.banner.t+=dt)>1.6) h.banner=null;
      if (P.served!==h.seenServed) {h.seenServed=P.served;ONLINE.sendT=0;}
    } else halfLogic(h, dt);
    ONLINE.sendT -= dt; ONLINE.pingT -= dt;
    if (ONLINE.sendT <= 0 || h.hp !== h.lastHp) { ONLINE.sendT = 0.35; h.lastHp = h.hp; onlineSend({ t: 'msg', d: { k: 'st', hp: h.hp, served: h.seenServed, rush: +h.rush.toFixed(2), best: h.best, sent: h.sent } }); }
    if (!ONLINE.ws) { endOnline(-2, 'left'); return; }
    if (!ONLINE.host) { guestFallback(); return; }
    // the host is the referee
    const r = ONLINE.remote;
    if (P.coop) {
      if(h.seenServed+r.served>=COOP_GOAL) endOnline(-1,'team');
      return;
    }
    if (h.hp <= 0 || r.hp <= 0) { endOnline(h.hp <= 0 && r.hp <= 0 ? (h.seenServed === r.served ? -1 : h.seenServed > r.served ? 0 : 1) : h.hp <= 0 ? 1 : 0, 'hearts'); return; }
    if (B.state === 'play' && B.t >= BATTLE_TIME) { if (h.hp !== r.hp) { endOnline(h.hp > r.hp ? 0 : 1, 'time'); return; } goSudden(); }
    if (B.state === 'sudden' && B.t >= BATTLE_TIME + SUDDEN_TIME) endOnline(h.seenServed === r.served ? -1 : h.seenServed > r.served ? 0 : 1, 'served');
  };
  screens.play.draw = function () {
    d0.call(this); if (!(P && P.online && ONLINE.half)) return;
    if (BATTLE.state === 'end' && BATTLE.endT > 0.6) drawOnlineEnd();
    else {
      drawHalfFx(ONLINE.half); drawOnlineBar();
      if (held() && !leaveMatch) drawRecovery();
    }
  };
  screens.play.down = function (p) {
    if (!(P && P.online && ONLINE.half)) return dn0.call(this, p);
    const B = BATTLE, h = ONLINE.half, s = p.s;
    if (B.state === 'end') { if (B.endT < 1) return true; return onlineEndDown(p); }
    if (held()) {
      const resume = link.local && !link.until && !link.waiting;
      if (resume && inBox(s, 620, 386, 208, 82)) holdLocal(false);
      else if (inBox(s, resume ? 380 : 500, 386, 208, 82)) requestOnlineExit();
      return true;
    }
    if (B.state === 'count') return true;
    if (!P.coop && inBox(s, 404, 46, 112, 76)) { if (h.rush >= 1) { h.rk.kick(-8); h.rush = 0; h.sent++; sfx.whoosh(); banner(h, 'Rush sent!', '#3f8fd8'); onlineSend({ t: 'msg', d: { k: 'rush', a: pick(Object.keys(ATTACKS)) } }); } else { h.rk.kick(3); sfx.no(); } return true; }
    if (h.power && dist(s.x, s.y, h.power.x, h.power.y) < 64) { takePower(h); return true; }
    if (attackTap(h, s)) return true;
    if (inBox(s, 500, 50, 640, 84)) return true;
    return dn0.call(this, p);
  };
  screens.play.move = function (p) { if (P && P.online && (held() || (BATTLE.state !== 'play' && BATTLE.state !== 'sudden'))) return; return mv0.call(this, p); };
  screens.play.up = function (p) { if (P && P.online && (held() || (BATTLE.state !== 'play' && BATTLE.state !== 'sudden'))) { P.drag = null; return; } return up0.call(this, p); };
}
// the bar across the top: you on the left, your friend on the right, the clock in the middle
function drawOnlineBar() {
  const B = BATTLE, h = ONLINE.half, r = ONLINE.remote, other = ONLINE.other || { kind: 'bear', col: '#c98a5a' }, sudden = B.state === 'sudden';
  shadowOn(10, 4, 0.25); rr(180, 10, 640, 80, 40); fs(sudden ? '#3a0a10' : 'rgba(255,248,240,.97)', 4, sudden ? '#ff3a3a' : '#c98b6a'); shadowOff();
  circ(222, 50, 30, '#ffffff', 4, '#3f8fd8'); chefFace(PROF.list[PROF.cur], 222, 53, 20, h.hurt > 0 ? 'sad' : 'happy'); // you, dressed (only the animal goes through the relay)
  if(P.coop) {
    const goal=COOP_GOAL,total=Math.min(goal,h.seenServed+r.served);
    fittedLabel('You '+h.seenServed,314,50,110,23,'#2876ae');
    fittedLabel('Team Cook   '+total+' / '+goal,500,34,248,24,'#217857');
    for(let i=0;i<COOP_GOAL;i++)heartIcon(390+i*20,64,9,i<total);
    fittedLabel('Pal '+r.served,686,50,110,23,'#bf5a32');
    circ(778,50,30,'#fff',4,'#ff7a3a');
    drawCritter({...other,acc:'none',mood:'happy',blink:0,arr:2},778,53,20);
    return;
  }
  // mirrored halves around the clock: face, hearts, rush meter and dishes served on each side
  const fed = (x, n) => { ctx.font = `700 17px ${FONT}`; const a = String(n), b = ' fed', wa = ctx.measureText(a).width; ctx.font = `700 13px ${FONT}`; const wb = ctx.measureText(b).width, x0 = x - (wa + wb) / 2;
    txt(a, x0, 72, 17, sudden ? '#ffffff' : INK, 'left', 700); txt(b, x0 + wa, 73, 13, sudden ? '#ffd0d0' : '#8a5a4a', 'left', 700); };
  for (let i = 0; i < BATTLE_HP; i++) heartIcon(268 + (i % 3) * 24, i < 3 ? 37 : 63, 10.5, i < h.hp);
  if (h.shield) shieldIcon(344, 63, 0.5);
  const k = h.rk.v; ctx.save(); ctx.translate(404, 40); ctx.scale(k, k);
  if (h.rush >= 1) { const pul = S().reduceMotion ? 0 : Math.sin(T * 8) * 3; rr(-48 - pul, -22 - pul / 2, 96 + pul * 2, 44 + pul, 22); fs(glow(0, -6, 60, '#ff8a3a'), 4, '#8a2a0a'); drawChili(-28, 0, 0.5); txt('Rush!', 10, -1, 22, '#ffffff', 'center', 700, true, '#8a2a0a'); }
  else { rr(-44, -13, 88, 26, 13); fs('#f3e3d8', 3, '#c9a896'); if (h.rush > 0) { rr(-44, -13, Math.max(26, 88 * h.rush), 26, 13); fs(vgrad(-13, 13, '#ffc08a', '#ff8a3a'), 0); } txt('Rush', 0, 1, 16, '#8a4a2a', 'center', 700); }
  ctx.restore(); fed(404, h.seenServed);
  const left = sudden ? Math.max(0, BATTLE_TIME + SUDDEN_TIME - B.t) : Math.max(0, BATTLE_TIME - B.t), tot = Math.ceil(left), m = (tot / 60) | 0, sec = tot % 60;
  circ(500, 50, 34, sudden ? glow(0, 0, 34, '#ff3a3a') : glow(492, 42, 34, '#ffd23d'), 4, sudden ? '#ffffff' : '#9a6a0a');
  txt(`${m}:${String(sec).padStart(2, '0')}`, 500, 44, 19, sudden ? '#ffffff' : INK, 'center', 700); txt(sudden ? 'SUDDEN' : 'VS', 500, 64, 11, sudden ? '#ffd0d0' : '#8a5a4a', 'center', 700);
  rr(552, 27, 88, 26, 13); fs('#f3e3d8', 3, '#c9a896'); if (r.rush > 0) { rr(552, 27, Math.max(26, 88 * Math.min(1, r.rush)), 26, 13); fs(r.rush >= 1 ? vgrad(27, 53, '#ff9a5a', '#e8601a') : vgrad(27, 53, '#ffc08a', '#ff8a3a'), 0); }
  txt(r.rush >= 1 ? 'Rush!' : 'Rush', 596, 41, 16, r.rush >= 1 ? '#ffffff' : '#8a4a2a', 'center', 700); fed(596, r.served);
  for (let i = 0; i < BATTLE_HP; i++) heartIcon(684 + (i % 3) * 24, i < 3 ? 37 : 63, 10.5, i < r.hp);
  circ(778, 50, 30, '#ffffff', 4, '#ff7a3a'); drawCritter({ ...other, acc: 'none', mood: 'happy', blink: 0, arr: 2 }, 778, 53, 20);
}
function drawOnlineEnd() {
  const B = BATTLE, h = ONLINE.half, r = ONLINE.remote, other = ONLINE.other || { kind: 'bear', col: '#c98a5a' }, k = easeOutBack(Math.min(1, (B.endT - 0.6) * 3));
  ctx.save(); ctx.translate(500, 320); ctx.scale(k, k); ctx.translate(-500, -320);
  softShadow(200, 130, 600, 340, 34, 20, 8, 0.3, 6); rr(200, 130, 600, 340, 34); fs('#fff8f0', 6, '#c98b6a');
  const gone = B.winner === -2, tie = B.winner === -1;
  txt(gone ? (B.reason === 'connection' ? 'Connection lost' : 'Your friend left') : P.coop ? 'Great teamwork!' : tie ? "It's a tie!" : B.winner === 0 ? 'You win!' : `${capName(other.kind)} wins!`, 500, 176, 40, '#ff8a3a', 'center', 700, true, '#8a3a2e');
  if (!gone) txt(P.coop ? 'You served '+(h.seenServed+r.served)+' together!' : B.guess ? "No word from your friend's game, so this may differ" : B.reason === 'time' ? 'More hearts when time ran out' : B.reason === 'served' ? 'Most customers served' : 'Last chef standing', 500, 214, 18, '#8a5a4a', 'center', 600);
  [[h.chef, 'You', h.seenServed, h.best, h.sent, h.hp, 0], [other, 'Friend', r.served, r.best, r.sent, r.hp, 1]].forEach(([look, lab, sv, best, sent, hp, i]) => {
    const x = 350 + i * 300; circ(x - 90, 284, 34, '#ffffff', 4, i ? '#ff7a3a' : '#3f8fd8'); drawCritter({ ...look, acc: 'none', mood: B.winner === i ? 'giggle' : 'happy', blink: 0, arr: i, vip: B.winner === i }, x - 90, 288, 24);
    txt(lab, x - 44, 266, 18, i ? '#ff7a3a' : '#3f8fd8', 'left', 700); if(P.coop){txt(sv+' served',x-44,300,22,INK,'left',700);return;} txt(`${sv} served · combo ×${Math.max(1, best)}`, x - 44, 290, 16, INK, 'left', 600); txt(`${sent} rush${sent === 1 ? '' : 'es'} · ${Math.max(0, hp)} heart${hp === 1 ? '' : 's'}`, x - 44, 312, 16, INK, 'left', 600); });
  drawReactions();
  endBtns().forEach(b => { const bk = bS(b.id).v; ctx.save(); ctx.translate(b.x, 404); ctx.scale(bk, bk); button(0, 0, b.w, 70, b.c); txt(b.label, 0, -3, b.label.length > 8 ? 22 : 26, '#ffffff', 'center', 700, true, shade(b.c, -0.45)); ctx.restore(); });
  if (!gone && !ONLINE.ranked && !ONLINE.host && ONLINE.ws) txt('The host can start another round', 500, 453, 15, '#8a5a4a', 'center', 600);
  ctx.restore();
}
// after a battle you stay linked: play again, go back to the lobby together to pick another arena, or leave
function endBtns() {
  const gone = BATTLE.winner === -2, linked = !gone && !!ONLINE.ws;
  if (ONLINE.ranked || !linked) return [{ id: 'bHome', label: 'Done', x: 500, w: 150, c: '#c3a2f2' }];
  if (ONLINE.host) return [{ id: 'bRe', label: 'Play again', x: 318, w: 180, c: '#4fcf7a' }, { id: 'bLobby', label: 'Lobby', x: 506, w: 160, c: '#3fa0d8' }, { id: 'bHome', label: 'Done', x: 676, w: 140, c: '#c3a2f2' }];
  return [{ id: 'bLobby', label: 'Lobby', x: 412, w: 170, c: '#3fa0d8' }, { id: 'bHome', label: 'Done', x: 592, w: 150, c: '#c3a2f2' }];
}
function onlineToLobby(tell) {
  if (tell && ONLINE.host) onlineSend({ t: 'msg', d: { k: 'lobby' } });
  BATTLE.on = false; ONLINE.half = null; ONLINE.st = 'lobby'; ONLINE.err = ''; trans = null; go('online');
}
function onlineEndDown(p) {
  if(ONLINE.ws&&BATTLE.winner!==-2)for(let i=0;i<4;i++)if(inBox(p.s,212+192*i,537,182,67)){reactOnline(i);return true;}
  if (BATTLE.picked) return true; // a double tap on Play again used to restart the host's match
  for (const b of endBtns()) if (inBox(p.s, b.x, 404, b.w + 10, 84)) {
    BATTLE.picked = true; pressBtn(b.id);
    later(0.15, () => { if (b.id === 'bRe') startOnlineBattle(BATTLE.shop,P.coop,null,clashUpsOn()); else if (b.id === 'bLobby') onlineToLobby(true); else onlineQuit(); });
    return true;
  }
  return true;
}

/* ---------- the online lobby: make a code, or type in a friend's code ---------- */
function foodTile(i, x, y, s, sel) {
  ctx.save(); ctx.translate(x, y); rr(-s / 2, -s / 2, s, s, s * 0.22); fs(sel ? '#fff1a8' : '#ffffff', 4, sel ? '#ffb020' : '#c98b6a');
  const st = STICKERS.find(q => q.id === CODE_FOODS[i][0]); if (st) { ctx.save(); ctx.translate(0, -s * 0.1); ctx.scale(s / 116, s / 116); st.draw(38); ctx.restore(); }
  // the food's name stays TY.min; the small tiles on the menu cards are pictures only
  if (s >= 90) fittedLabel(CODE_FOODS[i][1], 0, s * 0.36, s - 10, Math.max(TY.min, s * 0.15)); ctx.restore();
}
const keyX = i => 500 + ((i % 4) - 1.5) * 140, keyY = i => (i < 4 ? 336 : 460); // the food keypad (Beat a score)
// Online codes are 4 numbers: a big number tile, and a 1-0 keypad in two rows of five (taps 112 x 100, 20 apart).
function numTile(d, x, y, w, h, sel) {
  ctx.save(); ctx.translate(x, y); rr(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.22); fs(sel ? '#fff1a8' : '#ffffff', 4, sel ? '#ffb020' : '#c98b6a');
  txt(String(d), 0, 2, Math.max(TY.min, h * 0.56), '#3f6fa8', 'center', 700); ctx.restore();
}
const numKey = i => (i + 1) % 10, numX = i => 500 + ((i % 5) - 2) * 132, numY = i => (i < 5 ? 322 : 446);
screens.online = {
  enter() { Snd.setMood('menu'); if (!['lobby', 'hosting', 'waking'].includes(ONLINE.st)) { ONLINE.st = 'menu'; ONLINE.err = ''; }
    // Hosts start on the first five shops; the kitchens appear once the guest says it can play them.
    if (!ONLINE.kitchens && !SHOP_LIST.includes(duoShop)) duoShop = 'bakery'; },
  update(dt) { ONLINE.t += dt; ['oHost', 'oJoin', 'oGo', 'oBack', 'oDel', 'oCancel', 'oPrev', 'oNext', 'oUps', ...SHOP_LIST.concat(TOWN_IDS).map(s => 'os' + s)].forEach(id => bS(id).update(dt));
    ONLINE.pingT -= dt; if (ONLINE.ws && ONLINE.pingT <= 0) { ONLINE.pingT = 20; onlineSend({ t: 'ping' }); } },
  draw() {
    drawMapBg(false); const o = ONLINE;
    menuTitle('Online kitchen', '#3fa0d8');
    const big = (id, x, y, w, h, col, oc, label) => { const k = bS(id).v; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); button(0, 0, w, h, col); txt(label, 0, -3, 30, '#ffffff', 'center', 700, true, oc); ctx.restore(); };
    if (o.st === 'menu' || o.st === 'error') {
      [['oHost', 300, 'Make a code', 'Your friend types it in', '#ffd8a8'], ['oJoin', 700, 'Join a friend', 'Type in their code', '#cfe8ff']].forEach(([id, x, t, sub, bg]) => {
        const k = bS(id).v; ctx.save(); ctx.translate(x, 300); ctx.scale(k, k); softShadow(-170, -140, 340, 280, 30, 12, 5, 0.22, 5); rr(-170, -140, 340, 280, 30); fs('#fff8f0', 5, '#c98b6a');
        stitch(-161,-131,322,262,24);
        playWindow(280,140,-116,bg);
        if (id === 'oHost') [4, 7, 1, 9].forEach((d, i) => numTile(d, -96 + i * 64, -46, 56, 56, false)); else { [0, 1, 2, 3].forEach(i => { ctx.save(); ctx.translate(-96 + i * 64, -46); rr(-28, -28, 56, 56, 12); fs('#ffffff', 3, '#c98b6a'); ctx.restore(); }); for (let i=0;i<4;i++) txt('?', -96+i*64, -46, 30, '#956446', 'center', 700); }
        txt(t, 0, 66, 32, INK, 'center', 700); txt(sub, 0, 102, TY.min, '#8a5a4a', 'center', 600); ctx.restore(); });
      // Knockout party (v0.90, zu_koonline.js): 2 to 10 chefs on one code; friends join with Join a friend
      if (RELAY_V90) { const k = bS('oKo').v; ctx.save(); ctx.translate(500, 508); ctx.scale(k, k); button(0, 0, 380, 64, '#e0603a'); txt('Knockout party · up to 10', 0, -2, 26, '#ffffff', 'center', 700, true, '#8a2a0a'); ctx.restore(); }
      if (RELAY_V90) fittedLabel(o.st === 'error' ? o.err : 'Everyone needs the internet. No names, no chat: just cooking!', 500, 584, 900, o.st === 'error' ? TY.body : TY.min, o.st === 'error' ? '#c0501a' : '#8a5a4a', 700);
      else { // the v0.89 screen, until the relay takes Knockout parties
        fittedLabel(o.st === 'error' ? o.err : 'Both players need the internet. No names, no chat: just cooking!', 500, 500, 900, o.st === 'error' ? TY.body : TY.min, o.st === 'error' ? '#c0501a' : '#8a5a4a', 700);
        fittedLabel('The code maker hosts a battle or Team Cook in their shop.', 500, 534, 900, TY.min, '#8a5a4a', 600); }
    } else if (o.st === 'waking') {
      ctx.save(); ctx.translate(500, 270); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + T * 3; circ(Math.cos(a) * 46, Math.sin(a) * 46, 9, `rgba(63,160,216,${0.25 + 0.75 * ((i + T * 3 * 8 / TAU) % 8) / 8})`, 0); } ctx.restore();
      txt('Connecting…', 500, 368, 32, INK, 'center', 700);
      txt(o.t > 6 ? 'Waking up the battle server…' : 'Just a moment', 500, 404, TY.min, '#8a5a4a', 'center', 600);
      big('oCancel', 500, 520, 200, 72, '#c3a2f2', '#6a4aa8', 'Cancel');
    } else if (o.st === 'hosting') {
      txt('Your code', 500, 152, 26, '#8a5a4a', 'center', 700);
      (o.code || []).forEach((d, i) => numTile(d, 500 + (i - 1.5) * 136, 262, 120, 120, false));
      txt('Tell your friend these 4 numbers, in order', 500, 362, TY.body, INK, 'center', 700);
      txt('Waiting for your friend' + '.'.repeat(1 + ((T * 2) | 0) % 3), 500, 402, TY.min, '#8a5a4a', 'center', 600);
      big('oCancel', 500, 520, 200, 72, '#c3a2f2', '#6a4aa8', 'Cancel');
    } else if (o.st === 'join') {
      // (layout audit) the code boxes and the delete key sit on the keypad's five columns, so the two rows share edges
      for (let i = 0; i < 4; i++) { const x = numX(i); if (o.entry[i] != null) numTile(o.entry[i], x, 196, 104, 96, false); else { rr(x - 52, 148, 104, 96, 20); fs('rgba(255,255,255,.6)', 4, '#c98b6a'); txt(String(i + 1), x, 196, 30, '#c9a896', 'center', 700); } }
      { const k = bS('oDel').v; ctx.save(); ctx.translate(numX(4), 196); ctx.scale(k, k); button(0, 0, 104, 84, '#ffb3c6'); ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-6, -16); ctx.lineTo(24, -16); ctx.lineTo(24, 16); ctx.lineTo(-6, 16); ctx.closePath(); fs('#ffffff', 3.5, '#9a3a5a'); line(2, -7, 15, 7, 4, '#9a3a5a'); line(15, -7, 2, 7, 4, '#9a3a5a'); ctx.restore(); }
      for (let i = 0; i < 10; i++) { const k = bS('ok' + i).v; ctx.save(); ctx.translate(numX(i), numY(i)); ctx.scale(k, k); numTile(numKey(i), 0, 0, 104, 92, false); ctx.restore(); }
      if (o.err) txt(o.err, 500, 114, TY.min, '#c0501a', 'center', 700); // SP.l over the code boxes
      if (o.entry.length === 4) big('oGo', 500, 572, 220, 70, '#4fcf7a', '#1f7a3e', 'Join!');
    } else if (o.st === 'lobby') {
      const other = o.other || { kind: 'bear', col: '#c98a5a' };
      [[myLook(), 300, 'You', '#3f8fd8'], [other, 700, 'Friend', '#ff7a3a']].forEach(([lk, x, lab, col], i) => { circ(x, 196, 56, '#ffffff', 5, col); drawCritter({ ...lk, acc: 'chefhat', mood: 'giggle', blink: 0, arr: i + 1 }, x, 204, 38); txt(lab, x, 272, 22, col, 'center', 700); });
      txt(o.host?'Your shop':'Visiting', 500, 196, 28, '#ff5a7a', 'center', 700, true, '#ffffff');
      if (o.host) {
        // Battle kitchens: Upgraded (each brings their own boosts) or Equal. Tap to switch.
        { const k = bS('oUps').v; ctx.save(); ctx.translate(500, 252); ctx.scale(k, k); rr(-118, -23, 236, 46, 23); fs('#ffffff', 3, '#c98b6a');
          boostIcon(clashUpsOn() ? 'speed' : 'slot', -90, 0, true); fittedLabel(clashUpsOn() ? 'Upgraded kitchens' : 'Equal kitchens', 16, 0, 168, TY.min, '#77432d', 700); ctx.restore(); }
        if (onlinePages().length > 1) [['oPrev', 52, '‹'], ['oNext', 948, '›']].forEach(([id, x, t]) => {
          const k = bS(id).v; ctx.save(); ctx.translate(x, 386); ctx.scale(k, k); circ(0, 0, 28, '#bd7555', 4, '#8a4a30'); txt(t, 0, -3, 40, '#ffffff', 'center', 700); ctx.restore(); });
        onlineCards().forEach(({ id, x }) => { const sel = id === duoShop, k = bS('os' + id).v, ar = ARENA[id]; ctx.save(); ctx.translate(x, 386); ctx.scale(k, k);
          rr(-68, -74, 136, 148, 20); fs(sel ? '#fff1a8' : '#ffffff', sel ? 5 : 3.5, sel ? '#ffb020' : '#c98b6a'); blit(shopMini(id), 0, -24, 300, 230, 0.36); if (sel) selectionMark(51, -56); fittedLabel(ar[0], 0, 36, 128, TY.min); for (let c = 0; c < ar[2]; c++) drawChili((c - (ar[2] - 1) / 2) * 18, 60, 0.5); ctx.restore(); });
        cafeButton(330,548,260,'Battle!','#c65949',72);
        cafeButton(670,548,280,o.teamReady?'Team Cook':'Update guest',o.teamReady?'#298b70':'#98796d',72);
      } else if (o.visit) {
        fittedLabel(SHOP_NAME(o.visit.shop),500,322,460,28,'#875437');
        roomPreview(o.visit.shop,o.visit.room,273,351,454);
        fittedLabel('The host picks Battle or Team Cook',500,580,688,22);
        // the host's kitchen choice for battles, and what this chef brings with it
        { ctx.save(); ctx.translate(500, 252); rr(-118, -23, 236, 46, 23); fs('#ffffff', 3, '#c98b6a');
          boostIcon(o.visit.ups ? 'speed' : 'slot', -90, 0, true); fittedLabel(o.visit.ups ? 'Upgraded kitchens' : 'Equal kitchens', 16, 0, 168, TY.min, '#77432d', 700); ctx.restore(); }
      } else { txt('Your host is choosing a shop and mode' + '.'.repeat(1 + ((T * 2) | 0) % 3), 500, 400, 22, '#8a5a4a', 'center', 700); }
    }
    drawParts();
  },
  down(p) {
    const s = p.s, o = ONLINE;
    if (o.st === 'menu' || o.st === 'error') {
      if (inBox(s, 300, 300, 340, 280)) { pressBtn('oHost'); onlineHost(); return true; }
      if (inBox(s, 700, 300, 340, 280)) { pressBtn('oJoin'); o.st = 'join'; o.entry = []; o.err = ''; return true; }
      if (RELAY_V90 && inBox(s, 500, 508, 396, 88)) { pressBtn('oKo'); partyHost(); return true; }
      return false;
    }
    if (o.st === 'waking' || o.st === 'hosting') { if (inBox(s, 500, 520, 216, 88)) { pressBtn('oCancel'); onlineClose(); o.st = 'menu'; o.err = ''; return true; } return false; }
    if (o.st === 'join') {
      for (let i = 0; i < 10; i++) if (inBox(s, numX(i), numY(i), 112, 100)) { bS('ok' + i).kick(-5); sfx.tap(i % 8); if (o.entry.length < 4) o.entry.push(numKey(i)); o.err = ''; return true; }
      if (inBox(s, numX(4), 196, 104, 96)) { pressBtn('oDel'); o.entry.pop(); return true; }
      if (o.entry.length === 4 && inBox(s, 500, 572, 236, 84)) { pressBtn('oGo'); onlineJoin(); return true; }
      return false;
    }
    if (o.st === 'lobby' && o.host) {
      if (inBox(s, 500, 252, 244, 54)) { bS('oUps').kick(-5); sfx.pop(1.1); S().clashEqual = clashUpsOn(); persist(); showHostShop(); return true; }
      for (const { id, x } of onlineCards()) if (inBox(s, x, 386, 144, 156)) { bS('os' + id).kick(-5); sfx.pop(1.1); duoShop = id; showHostShop(); return true; }
      const pages = onlinePages().length;
      if (pages > 1) for (const [id, x, d] of [['oPrev', 52, -1], ['oNext', 948, 1]]) if (inBox(s, x, 386, 72, 120)) { pressBtn(id); sfx.paper(); onlinePage = (onlinePage + d + pages) % pages; return true; }
      for(const [i,x] of [330,670].entries())if(inBox(s,x,548,i?284:264,86)){
        if(i&&!o.teamReady){sfx.no();return true;}
        if(!onlinePages().flat().includes(duoShop)) duoShop='bakery';
        startOnlineBattle(duoShop,i>0,null,clashUpsOn());return true;
      }
    }
    return false;
  },
  hint() { showHint({ type: 'tap', x: ONLINE.st === 'join' ? keyX(0) : 300, y: ONLINE.st === 'join' ? keyY(0) : 300 }); }
};
// leaving the lobby or the app closes the link
STICKERS.push({ id: 'online_play', name: 'Long-distance chef', how: 'Finish an Online Clash', bg: '#dcefff', draw: r => { [-1, 1].forEach(sg => { rr(sg * r * 0.4 - r * 0.2, -r * 0.36, r * 0.4, r * 0.7, r * 0.08); fs('#2f2a3a', 2.5, '#5a4a5a'); }); for (let k = 1; k <= 2; k++) { ctx.beginPath(); ctx.arc(0, 0, k * r * 0.14, -Math.PI * 0.8, -Math.PI * 0.2); ctx.lineWidth = 3; ctx.strokeStyle = '#3fa0d8'; ctx.lineCap = 'round'; ctx.stroke(); } heartIcon(0, r * 0.3, r * 0.14, true); } });
