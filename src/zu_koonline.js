/* =====================================================================
   ONLINE KNOCKOUT (v0.90): a Knockout party for 2 to 10 chefs on different devices.
   The host taps "Knockout party" on the Online screen and gets a 4-number code; friends type it in with
   "Join a friend". In the party the host picks a shop (or a new shop every round) and starts. Every chef cooks in
   their own kitchen at the same time, sending only their points; when the clock runs out the host adds them up and
   the lowest score is out (fewer slip-ups wins a tie). The last chef cooking wins.
   Kid-safe like Online Clash: off until a parent switches it on, never in Kids mode, no names, no chat. Only seat
   numbers (0-9), the chef animal and colour, shop ids and points go through our relay (server/server.js, party
   rooms), and it keeps nothing. A chef who leaves or loses the connection is out; if the host leaves, it ends.
   Rounds play like the one-device Knockout (zi_knockout.js) with the critter chefs swapped for real ones.
   ===================================================================== */
const KO_NEXT_WAIT = 7, KO_RES_WAIT = 5; // seconds: the standings card between rounds; the host's wait for late scores
const KO_GONE_Y = 410; // the Done button on the "host left" card
const partyOn = () => ONLINE.st === 'party' && !!ONLINE.party;
const koOnline = () => KO.on && KO.online;

function partyHost() {
  ONLINE.host = true;
  onlineConnect(() => {
    onlineSend({ t: 'phost', look: myLook() });
    // a relay from before parties says nothing back
    const ws = ONLINE.ws; setTimeout(() => { if (ONLINE.ws === ws && ONLINE.st === 'waking') onlineFail('Knockout parties need the newest battle server. Try again later!'); }, 8000);
  });
}
{ const oc = onlineClose; onlineClose = function () { ONLINE.party = null; return oc(); }; }
function partyLeave() { KO.on = false; KO.online = false; onlineClose(); ONLINE.st = 'menu'; ONLINE.err = ''; P = null; spriteCache.clear(); go(onlineOK() ? 'online' : 'title'); }
// the host's choice, shown to everyone in the party
const partyPick = () => { const pt = ONLINE.party; onlineSend({ t: 'msg', d: { k: 'pick', shop: pt.shop, mix: pt.mix } }); };

/* ---------- the game ---------- */
function koOnlineSetup(alive) {
  const pt = ONLINE.party;
  const players = pt.players.filter(p => alive.includes(p.n)).map(p => p.n === pt.you
    ? { id: p.n, me: true, look: myLook(), score: 0, miss: 0, out: false, place: 0 }
    : { id: p.n, remote: true, look: safeLook(p.look), score: 0, miss: 0, out: false, place: 0 });
  Object.assign(KO, { on: true, online: true, done: false, coins: 0, players, me: players.find(p => p.me), round: 0, size: players.length,
    mix: pt.mix, shop: pt.shop, out: null, champ: null, state: '', resSent: false, goSent: false });
}
const koPlayer = n => KO.players.find(p => p.id === n);
// a round from the host (the host runs it too)
function koOnlineGo(g) {
  if (g.r === 1 || !koOnline()) koOnlineSetup(g.alive);
  if (!KO.me) return partyLeave();
  for (const p of KO.players) if (!g.alive.includes(p.id) && !p.out) { p.out = true; p.place = p.place || koAlive().length; }
  KO.resSent = false; KO.goSent = false; KO.champ = null;
  if (!KO.me.out) { koStartRound(g); return; }
  // knocked out already: watch this round's points on the standings card
  KO.round = g.r; KO.out = null; KO.fin = {}; KO.time = g.time; KO.t = 0; KO.endT = 0; KO.roundShop = g.shop; KO.state = 'watch';
  for (const p of koAlive()) { p.score = 0; p.miss = 0; }
}
function koNextGo() {
  const alive = koAlive(), r = KO.round + 1;
  const g = { r, shop: koShopOf(r), time: alive.length === 2 ? 45 : alive.length > 6 ? 45 : 60, alive: alive.map(p => p.id) };
  KO.goSent = true; onlineSend({ t: 'msg', d: { k: 'go', ...g } }); koOnlineGo(g);
}
// the clock ran out in this kitchen: send the final points and wait for the host's count
function koTimeUp() {
  cancelGestures(); if (P) P.drag = null;
  KO.state = 'adding'; KO.endT = 0; KO.fin[KO.me.id] = true;
  onlineSend({ t: 'msg', d: { k: 'sc', r: KO.round, s: KO.me.score | 0, m: KO.me.miss | 0, fin: true } });
  koHostResolve(false);
}
// the host: once every chef still cooking has sent their final points (or after a short wait), who's out
function koHostResolve(force) {
  if (!ONLINE.host || KO.resSent || !koOnline()) return;
  const alive = koAlive(); if (!alive.length) return;
  if (!force && !alive.every(p => KO.fin[p.id])) return;
  const r = koRanked(), out = alive.length > 1 ? r[r.length - 1] : null;
  const d = { k: 'res', r: KO.round, out: out ? out.id : -1, champ: alive.length - (out ? 1 : 0) === 1 ? r[0].id : -1, sc: alive.map(p => [p.id, p.score | 0, p.miss | 0]) };
  KO.resSent = true; onlineSend({ t: 'msg', d }); koApplyRes(d);
}
function koApplyRes(d) {
  if (!koOnline() || d.r !== KO.round || KO.state === 'roundEnd' || KO.state === 'final') return;
  for (const [n, s, m] of d.sc) { const p = koPlayer(n); if (p && !p.out) { p.score = s; p.miss = m; } }
  const out = d.out >= 0 ? koPlayer(d.out) : null;
  if (P) P.paused = false;
  koEndRound(out && !out.out ? out : null);
  if (KO.champ || koAlive().length <= 1) { if (!KO.champ) { KO.champ = koAlive()[0] || null; if (KO.champ) KO.champ.place = 1; } koFinish(); KO.state = 'final'; KO.endT = 0; }
}
// a chef left the party (or lost the connection): they're out, in last place among those still cooking
function koOnlineLeft(n) {
  const p = koPlayer(n); if (!koOnline() || !p || p.out) return;
  p.place = koAlive().length; p.out = true;
  if (ONLINE.host && koAlive().length === 1 && KO.state !== 'final') {
    const d = { k: 'res', r: KO.round, out: -1, champ: koAlive()[0].id, sc: koAlive().map(q => [q.id, q.score | 0, q.miss | 0]) };
    KO.state = KO.state === 'roundEnd' ? 'watch' : KO.state; // let the result through
    KO.resSent = true; onlineSend({ t: 'msg', d }); koApplyRes(d);
  } else if (ONLINE.host) koHostResolve(false); // maybe everyone left has already finished
}
// the host left, or this device lost the connection: the Knockout ends here, with coins for the place reached
function koOnlineGone(why) {
  if (!koOnline() || KO.state === 'final' || KO.state === 'gone') return;
  cancelGestures(); if (P) { P.drag = null; P.paused = false; }
  if (!KO.done) { const me = KO.me; if (!me.out) { const r = koRanked(); me.place = r.indexOf(me) + 1 || r.length; me.out = true; } koFinish(); }
  KO.state = 'gone'; KO.gone = why; KO.endT = 0; ONLINE.party = null;
}

/* ---------- messages ---------- */
{ const om = onlineMsg; onlineMsg = function (m) {
  const o = ONLINE;
  if (m.t === 'proom' && Array.isArray(m.code)) {
    o.party = { code: m.code.map(n => num(n, 0, 9) | 0), you: 0, host: true, players: partyList(m.players), shop: SHOP_LIST.includes(duoShop) ? duoShop : 'bakery', mix: false };
    o.host = true; o.st = 'party'; o.err = ''; sfx.bell(); return;
  }
  if (m.t === 'pjoined') {
    o.party = { code: o.entry.slice(), you: num(m.you, 0, 9) | 0, host: false, players: partyList(m.players), shop: null, mix: false };
    o.host = false; o.st = 'party'; o.err = ''; sfx.fanfare(); return;
  }
  if (m.t === 'pfull') { onlineClose(); o.st = 'join'; o.err = m.started ? 'That Knockout has already started.' : 'That Knockout is full: 10 chefs!'; sfx.no(); return; }
  if (!o.party) return om(m);
  if (m.t === 'pplayers') { o.party.players = partyList(m.players); sfx.pop(1.2); return; }
  if (m.t === 'pleft') { o.party.players = partyList(m.players); koOnlineLeft(num(m.n, 0, 9) | 0); return; }
  if (m.t === 'left') { if (koOnline()) { koOnlineGone(m.reason === 'host' ? 'host' : 'lost'); onlineClose(); } else onlineFail(m.reason === 'host' ? 'The host left the party.' : 'The party timed out. Make a new code!'); return; }
  if (m.t !== 'pmsg' || !m.d || typeof m.d.k !== 'string') return om(m);
  const d = m.d, from = num(m.n, 0, 9) | 0, fromHost = from === 0;
  if (d.k === 'pick' && fromHost && SHOP_LIST.includes(d.shop)) { o.party.shop = d.shop; o.party.mix = d.mix === true; return; }
  if (d.k === 'go' && fromHost && SHOP_LIST.includes(d.shop) && Array.isArray(d.alive)) {
    const g = { r: num(d.r, 1, 20) | 0, shop: d.shop, time: num(d.time, 10, 90) | 0, alive: d.alive.map(n => num(n, 0, 9) | 0) };
    koOnlineGo(g); return;
  }
  if (d.k === 'sc' && koOnline() && d.r === KO.round) {
    const p = koPlayer(from); if (!p || p.out) return;
    p.score = num(d.s, 0, 9999) | 0; p.miss = num(d.m, 0, 99) | 0; if (d.fin) KO.fin[from] = true;
    koHostResolve(false); return;
  }
  if (d.k === 'res' && fromHost && Array.isArray(d.sc)) {
    koApplyRes({ r: d.r, out: num(d.out, -1, 9) | 0, champ: num(d.champ, -1, 9) | 0, sc: d.sc.filter(x => Array.isArray(x)).map(x => [num(x[0], 0, 9) | 0, num(x[1], 0, 9999) | 0, num(x[2], 0, 99) | 0]) });
    return;
  }
  if (d.k === 'lobby' && fromHost) { if (koOnline() || screenName === 'play') { KO.on = false; KO.online = false; P = null; spriteCache.clear(); } o.st = 'party'; go('online'); return; }
}; }
const partyList = a => (Array.isArray(a) ? a : []).slice(0, 10).map(p => ({ n: num(p && p.n, 0, 9) | 0, look: safeLook(p && p.look) }));
// the connection dropped mid-Knockout
{ const ol = onlineLost; onlineLost = function () { if (koOnline()) { koOnlineGone('lost'); return; } return ol(); }; }

/* ---------- playing ---------- */
{ const u0 = screens.play.update, d0 = screens.play.draw, dn0 = screens.play.down;
  screens.play.update = function (dt) {
    if (!koOnline() || !P) return u0.call(this, dt);
    if (P.paused) P.paused = false; // the others keep cooking: there's no pausing a party
    ONLINE.pingT -= dt; if (ONLINE.ws && ONLINE.pingT <= 0) { ONLINE.pingT = 10; onlineSend({ t: 'ping' }); }
    const st = KO.state;
    if (st === 'adding' || st === 'watch') {
      KO.t += dt; KO.endT += dt;
      if (KO.t >= KO.time + KO_RES_WAIT) koHostResolve(true);
      // no word from the host long after the clock: the link is gone
      if (!ONLINE.host && KO.t >= KO.time + 25) { koOnlineGone('lost'); onlineClose(); }
      return;
    }
    if (st === 'gone') { KO.endT += dt; return; }
    if (st === 'roundEnd' && ONLINE.host && !KO.champ && !KO.goSent && KO.endT >= KO_NEXT_WAIT && koAlive().length > 1) koNextGo();
    u0.call(this, dt);
    if (koOnline() && KO.state === 'play') { KO.sendT -= dt; if (KO.sendT <= 0) { KO.sendT = 0.5; onlineSend({ t: 'msg', d: { k: 'sc', r: KO.round, s: KO.me.score | 0, m: KO.me.miss | 0 } }); } }
  };
  screens.play.draw = function () {
    d0.call(this); if (!koOnline()) return;
    if (KO.state === 'adding') { ctx.save(); rr(300, 270, 400, 100, 30); fs('rgba(255,248,240,.96)', 4, '#c98b6a'); txt("Time's up!", 500, 304, 32, '#e0603a', 'center', 700); txt('Adding up the points' + '.'.repeat(1 + ((T * 2) | 0) % 3), 500, 344, TY.min, '#8a5a4a', 'center', 700); ctx.restore(); }
    if (KO.state === 'watch') koWatchCard();
    if (KO.state === 'gone') koGoneCard();
  };
  screens.play.down = function (p) {
    if (!koOnline()) return dn0.call(this, p);
    if (KO.state === 'adding') return true;
    if (KO.state === 'watch' || KO.state === 'gone') { if (KO.endT > 0.6 && inBox(p.s, 500, KO.state === 'gone' ? KO_GONE_Y : 562, 220, 76)) { sfx.pop(1.1); partyLeave(); } return true; }
    return dn0.call(this, p);
  };
}
// standings while a knocked-out chef watches the rest
function koWatchCard() {
  dim(); drawCard(520, 560);
  txt('Round ' + KO.round + (koIsFinal() ? ' · the final' : ''), 500, 86, 36, '#4fa0d8', 'center', 700, true, '#ffffff');
  const left = Math.max(0, Math.ceil(KO.time - KO.t));
  txt(left > 0 ? 'You came ' + koOrdinal(KO.me.place) + '. Watching: ' + left + 's left' : 'Adding up the points…', 500, 122, 20, '#8a5a4a', 'center', 700);
  const list = koRanked(), rowH = Math.min(46, 330 / Math.max(1, list.length)); koStandings(list, 150 + (350 - rowH * list.length) / 2 + rowH / 2, rowH);
  if (KO.coins) { coinIcon(452, 508, 15); txt('+' + KO.coins + ' coins', 520, 510, 22, INK, 'center', 700); }
  cafeButton(500, 562, 210, 'Leave', '#c3a2f2', 64);
}
function koGoneCard() {
  dim(); drawCard(520, 360);
  txt(KO.gone === 'host' ? 'The host left' : 'Lost the connection', 500, 200, 36, '#e0603a', 'center', 700, true, '#ffffff');
  txt('You came ' + koOrdinal(KO.me.place) + ' of ' + KO.size + '. Well cooked!', 500, 252, 22, '#8a5a4a', 'center', 700);
  if (KO.coins) { coinIcon(452, 306, 15); txt('+' + KO.coins + ' coins', 520, 308, 22, INK, 'center', 700); }
  cafeButton(500, KO_GONE_Y, 210, 'Done', '#c3a2f2', 64);
}
// between rounds the host moves everyone on; at the end the host can start another with the same party
{ const kb = koCardBtns; koCardBtns = function () {
  if (!koOnline()) return kb();
  if (KO.state === 'final' || KO.champ) return ONLINE.host ? [['Done', '#c3a2f2', 'done', 380], ['Play again', '#4fcf7a', 'again', 620]] : [['Done', '#c3a2f2', 'done', 500]];
  if (KO.me.out) return [['Leave', '#c3a2f2', 'done', 500]];
  return [];
}; }
{ const kc = koCardButtons; koCardButtons = function () {
  kc(); if (!koOnline() || KO.champ || KO.state === 'final' || KO.me.out) return;
  txt('Next round in ' + Math.max(1, Math.ceil(KO_NEXT_WAIT - KO.endT)) + '…', 500, 562, 24, '#8a5a4a', 'center', 700);
}; }
{ const kd = koCardDown; koCardDown = function (s) {
  if (!koOnline()) return kd(s);
  for (const [, , id, x] of koCardBtns()) if (inBox(s, x, 562, 220, 76)) {
    sfx.pop(1.1);
    if (id === 'again' && ONLINE.host) { onlineSend({ t: 'msg', d: { k: 'lobby' } }); KO.on = false; KO.online = false; P = null; spriteCache.clear(); ONLINE.st = 'party'; go('online'); }
    else partyLeave();
    return;
  }
}; }
{ const hud = hudButtons; hudButtons = function () {
  if (screenName === 'play' && koOnline()) {
    if (KO.state !== 'play' && KO.state !== 'count') return [];
    const B = hudB(), m = 14;
    return [{ id: 'home', x: safe.l + m, y: safe.t + 10, w: B, h: B, tap: () => confirmLeave(partyLeave, () => {}) }];
  }
  return hud();
}; }

/* ---------- the party, on the Online screen ---------- */
// rows (STYLE-GUIDE 4.1): the code, two rows of five chefs, the count, the host's shop row, Start
const PT_FACE = [290, 352], PT_COUNT = 400, PT_SHOPS = 458, PT_GO = 560;
const ptFaceX = i => 500 + ((i % 5) - 2) * 112, ptShopX = i => 130 + i * 148;
{ const e0 = screens.online.enter, u0 = screens.online.update, d0 = screens.online.draw, dn0 = screens.online.down, h0 = screens.online.hint;
  screens.online.enter = function () { const keep = partyOn(); e0.call(this); if (keep) ONLINE.st = 'party'; };
  screens.online.update = function (dt) { u0.call(this, dt); ['oKo', 'oStart', 'opMix', ...SHOP_LIST.map(s => 'op' + s)].forEach(id => bS(id).update(dt)); };
  screens.online.draw = function () {
    d0.call(this); if (!partyOn()) return;
    const pt = ONLINE.party, n = pt.players.length;
    if (pt.host) {
      txt('Your Knockout code', 500, 134, TY.min, '#8a5a4a', 'center', 700);
      pt.code.forEach((d, i) => numTile(d, 500 + (i - 1.5) * 92, 190, 80, 76, false));
      txt('Friends tap Join a friend and type it in', 500, 246, TY.min, INK, 'center', 700);
    } else {
      txt('Knockout party', 500, 170, 34, '#e0603a', 'center', 700, true, '#ffffff');
      txt("You're in! The host starts the game.", 500, 228, TY.min, INK, 'center', 700);
    }
    for (let i = 0; i < 10; i++) { const x = ptFaceX(i), y = PT_FACE[i < 5 ? 0 : 1], p = pt.players[i];
      if (p) koFace({ look: p.n === pt.you ? myLook() : p.look, id: p.n }, x, y, 22, p.n === pt.you ? '#3f8fd8' : '#e0c8b8');
      else { ctx.save(); ctx.setLineDash([5, 6]); circ(x, y, 24, 'rgba(255,255,255,.5)', 3, '#d8bca8'); ctx.restore(); } }
    fittedLabel(n < 2 ? 'Waiting for chefs' + '.'.repeat(1 + ((T * 2) | 0) % 3) : n + ' chefs ready' + (n < 10 ? ' · up to 10 can play' : ''), 500, PT_COUNT, 700, TY.min, '#8a5a4a', 700);
    if (pt.host) {
      SHOP_LIST.concat('mix').forEach((id, i) => { const x = ptShopX(i), mix = id === 'mix', sel = mix ? pt.mix : !pt.mix && pt.shop === id, k = bS(mix ? 'opMix' : 'op' + id).v;
        ctx.save(); ctx.translate(x, PT_SHOPS); ctx.scale(k, k); rr(-68, -28, 136, 56, 28); fs(sel ? '#fff1a8' : '#ffffff', sel ? 5 : 3, sel ? '#ffb020' : '#c98b6a');
        fittedLabel(mix ? 'Mix' : SHOP_NAME(id), 0, 1, 120, TY.min, '#77432d', 700); ctx.restore(); });
      const k = bS('oStart').v; ctx.save(); ctx.translate(500, PT_GO); ctx.scale(k, k); cafeButton(0, 0, 260, 'Start!', n >= 2 ? '#e0603a' : '#b8a8a0', 72); ctx.restore();
    } else {
      fittedLabel(pt.mix ? 'A new shop every round' : pt.shop ? 'Shop: ' + SHOP_NAME(pt.shop) : 'The host is picking a shop', 500, PT_SHOPS, 700, 26, '#77432d', 700);
      txt('Waiting for the host to start' + '.'.repeat(1 + ((T * 2) | 0) % 3), 500, PT_GO, TY.min, '#8a5a4a', 'center', 700);
    }
  };
  screens.online.down = function (p) {
    if (!partyOn()) return dn0.call(this, p);
    const pt = ONLINE.party, s = p.s; if (!pt.host) return false;
    for (const [i, id] of SHOP_LIST.concat('mix').entries()) if (inBox(s, ptShopX(i), PT_SHOPS, 136, 88)) {
      bS(id === 'mix' ? 'opMix' : 'op' + id).kick(-5); sfx.pop(1.1);
      if (id === 'mix') pt.mix = !pt.mix; else { pt.shop = id; pt.mix = false; }
      partyPick(); return true;
    }
    if (inBox(s, 500, PT_GO, 276, 88)) {
      if (pt.players.length < 2) { sfx.no(); return true; }
      pressBtn('oStart');
      const alive = pt.players.map(q => q.n);
      KO.on = false; koOnlineSetup(alive); KO.goSent = true;
      const g = { r: 1, shop: koShopOf(1), time: alive.length > 6 || alive.length === 2 ? 45 : 60, alive };
      onlineSend({ t: 'msg', d: { k: 'go', ...g } }); koOnlineGo(g); return true;
    }
    return false;
  };
  screens.online.hint = function () { if (partyOn()) { if (ONLINE.party.host) showHint({ type: 'tap', x: 500, y: PT_GO }); return; } return h0.call(this); };
}
