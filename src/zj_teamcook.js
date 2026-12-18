/* ---------- Online Team Cook: see what your pal is doing, and hand them a dish ----------
   Each chef cooks in their own copy of the shop, toward one shared goal. About twice a second each
   side tells the other what it's busy with (a job, and the dish on the plate it's working on), how
   many plates it has free, and which dishes its waiting customers still want. The top bar shows both
   chefs' jobs. Drag a finished dish onto your pal's face to send it over: it lands on one of their
   free plates. When your pal's customers want a dish you've finished, their face glows and shows it.
   Only game data goes through the relay (dish ids and counts), never names or text. A pal on an
   older version sends none of this, and the bar stays as it was. */
const TEAM = { gifts: [], pal: null, sendT: 0, lastJob: '', seen: -1, servedT: -9, sent: 0, got: 0, tip: false, faceK: new Spring(1) };
const TEAM_FACE = { x: 778, y: 50 };
const TEAM_JOBS = ['make', 'cook', 'mix', 'juice', 'serve', 'ready'];
const teamOn = () => !!(typeof P !== 'undefined' && P && P.online && P.coop && ONLINE.half);
const teamDone = p => !!p && !p.arriving && (P.g ? gDone(p) : cupDone(p) || p.k === 'cookie');
function teamReset() { Object.assign(TEAM, { gifts: [], pal: null, sendT: 0, lastJob: '', seen: -1, servedT: -9, sent: 0, got: 0, tip: false }); }

// a plate's food, cut down to what's needed to draw it
function teamDish(p) {
  if (!p) return null;
  if (p.k === 'g') return { k: 'g', choice: p.choice ?? null, tops: p.tops.slice(0, 6), cooked: !!p.cooked };
  if (p.k === 'cup') { const o = { k: 'cup', frost: p.frost || null, tiers: p.tiers | 0, spr: !!p.spr, cherry: !!p.cherry }; if (p.tf) o.tf = p.tf.slice(0, 3); return o; }
  if (p.k === 'batter') return { k: 'batter', fill: p.fill | 0 };
  return p.k === 'dough' || p.k === 'cookie' ? { k: p.k } : null;
}
// what the pal sent, checked against this kitchen: anything it can't draw is dropped
function cleanDish(d) {
  if (!d || typeof d !== 'object') return null;
  if (P.g) {
    if (d.k !== 'g') return null;
    const ids = P.g.tops.map(t => t.id), choice = P.g.choices.some(c => c.id === d.choice) ? d.choice : null;
    const tops = Array.isArray(d.tops) ? [...new Set(d.tops.filter(t => ids.includes(t)))].slice(0, 6) : [];
    return { k: 'g', choice, tops, cooked: d.cooked === true };
  }
  const fr = f => (typeof f === 'string' && Object.hasOwn(FROST, f) ? f : null);
  if (d.k === 'cup') {
    const o = { k: 'cup', frost: fr(d.frost), tiers: clamp(d.tiers | 0, 0, 3), spr: d.spr === true, cherry: d.cherry === true };
    if (Array.isArray(d.tf)) { const tf = d.tf.slice(0, 3).map(fr); if (tf.length && tf.every(Boolean)) o.tf = tf; }
    if (o.tf && !o.frost) o.frost = o.tf[0];
    if (!o.frost) o.tiers = 0; // frosting needs a flavour
    return o;
  }
  if (d.k === 'batter') return { k: 'batter', fill: clamp(d.fill | 0, 0, 2) };
  return d.k === 'dough' || d.k === 'cookie' ? { k: d.k } : null;
}
function cleanWant(w) {
  if (!w || typeof w !== 'object') return null;
  if (w.t === 'main' && P.g) { const d = cleanDish({ k: 'g', choice: w.choice, tops: w.tops }); return d && d.choice ? { t: 'main', choice: d.choice, tops: d.tops.sort() } : null; }
  if (w.t === 'cup' && !P.g) { const f = typeof w.frost === 'string' && Object.hasOwn(FROST, w.frost) ? w.frost : null; return { t: 'cup', frost: f, tiers: 3, spr: w.spr === true, cherry: w.cherry === true }; }
  return w.t === 'cookie' && !P.g ? { t: 'cookie' } : null;
}
// what this chef is busy with right now
function teamJob() {
  if (P.t - TEAM.servedT < 1.4) return { j: 'serve' };
  const sel = P.sel >= 0 ? P.trays[P.sel] : null;
  if (sel && !sel.arriving) return { j: 'make', d: teamDish(sel) };
  if ((P.oven || []).some(o => o && o.st !== 'burnt' && o.st !== 'done')) return { j: 'cook' };
  if (!P.g && P.bowl && (P.bowl.serv > 0 || Object.keys(P.bowl.add).length)) return { j: 'mix' };
  const any = P.trays.find(p => p && !p.arriving);
  if (any) return { j: 'make', d: teamDish(any) };
  if (P.juicer && (P.juicer.orange || P.juicer.fill > 0)) return { j: 'juice' };
  return { j: 'ready' };
}
function teamWants() {
  const out = [];
  for (const c of waiting()) if (c.state === 'wait') for (const it of c.items) {
    if (it.done || it.pending || out.length >= 4) continue;
    if (it.t === 'main') out.push({ t: 'main', choice: it.choice, tops: it.tops.slice(0, 6) });
    else if (it.t === 'cup') out.push({ t: 'cup', frost: it.frost || null, spr: !!it.spr, cherry: !!it.cherry });
    else if (it.t === 'cookie') out.push({ t: 'cookie' });
  }
  return out;
}
const teamFree = () => Math.max(0, P.trays.filter(p => !p).length - TEAM.gifts.length);
function teamSend() {
  const job = teamJob(), d = { k: 'tj', j: job.j, fr: teamFree(), w: teamWants() };
  if (job.d) d.d = job.d;
  // the relay takes small messages only: drop wants until it fits
  while (JSON.stringify({ t: 'msg', d }).length > 560 && d.w.length) d.w.pop();
  if (JSON.stringify({ t: 'msg', d }).length > 560) delete d.d;
  onlineSend({ t: 'msg', d }); TEAM.lastJob = job.j + JSON.stringify(job.d || '');
}
function teamMsg(d) {
  if (d.k === 'tj') {
    TEAM.pal = { j: TEAM_JOBS.includes(d.j) ? d.j : 'ready', d: cleanDish(d.d), fr: num(d.fr, 0, 9) | 0, t: T,
      w: (Array.isArray(d.w) ? d.w.slice(0, 4) : []).map(cleanWant).filter(Boolean) };
    if (!TEAM.tip && BATTLE.state === 'play') { TEAM.tip = true; later(2.2, () => { if (teamOn()) popup(500, 330, "Drag a finished dish to your pal's face to share it!", '#ffffff', 25); }); }
    return;
  }
  if (d.k === 'gift') { const p = cleanDish(d.p); if (p && teamDone(p) && TEAM.gifts.length < 3) TEAM.gifts.push(p); }
}
// a dish your pal needs that's ready on one of your plates
function teamHelp() {
  const pal = TEAM.pal; if (!pal || !pal.w.length || pal.fr <= 0) return null;
  for (const p of P.trays) if (teamDone(p)) { const it = trayItem(p); if (pal.w.some(w => matchItem(w, it))) return p; }
  return null;
}
function teamDraw(d, x, y, k) {
  if (!d) return;
  try { if (d.k === 'g') P.g.draw(d, x, y, k); else drawTrayFood(d, x, y, k); } catch (e) {}
}
function teamGive(i, s) {
  const q = P.trays[i];
  if (!q || q.arriving) return;
  if (!teamDone(q)) { popup(TEAM_FACE.x - 40, 120, 'Finish it first!', '#ffffff', 26); sfx.no(); stS('tray' + i).kick(3); return; }
  const pal = TEAM.pal;
  if (!pal || pal.fr <= 0) { popup(TEAM_FACE.x - 60, 120, "Your pal's plates are full", '#ffffff', 24); sfx.no(); stS('tray' + i).kick(3); return; }
  const d = teamDish(q); P.trays[i] = null; if (P.sel === i) P.sel = -1; pal.fr--; TEAM.sent++;
  onlineSend({ t: 'msg', d: { k: 'gift', p: d } }); TEAM.sendT = 0;
  P.flyers.push({ kind: 'item', draw: (x, y, e) => teamDraw(d, x, y, lerp(0.5, 0.25, e)), x0: s.x, y0: s.y, x1: TEAM_FACE.x, y1: TEAM_FACE.y + 10, t: 0, dur: 0.35,
    done: () => { TEAM.faceK.kick(-6); burst(TEAM_FACE.x, TEAM_FACE.y, 6, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5'], speed: 150, g: -40, size: 10, life: 0.7 }); } });
  sfx.whoosh(); buzz(8); popup(TEAM_FACE.x - 40, 124, 'Sent!', '#4fcf7a', 28);
}
// a dish from the pal lands on the first free plate
function teamCatch() {
  const i = P.trays.findIndex(x => !x); if (i < 0) return;
  const p = { ...TEAM.gifts.shift(), arriving: true }, L = P.g ? CLG() : CL(), pl = L.trays[i], k = P.g ? plateScale(L) : trayFoodScale(L);
  P.trays[i] = p; TEAM.got++; TEAM.faceK.kick(-4);
  P.flyers.push({ kind: 'item', draw: (x, y, e) => teamDraw(p, x, y, lerp(0.25, k, e)), x0: TEAM_FACE.x, y0: TEAM_FACE.y + 10, x1: pl.x, y1: pl.y + TRAY_BASE, t: 0, dur: 0.5,
    done: () => { p.arriving = false; p.hotAt = P.t; stS('tray' + i).kick(4); sfx.plop(); } });
  sfx.bell(); popup(pl.x, pl.y - 70, 'From your pal!', '#ffd23d', 26);
}
const TEAM_WORD = { make: 'Making', cook: 'Cooking', mix: 'Mixing', juice: 'Juice', serve: 'Serving!', ready: 'Ready' };
function teamIcon(j, d, x, y) {
  if (j === 'cook' || j === 'serve') { drawNextBadge(j === 'cook' ? 'oven' : 'serve', x, y); return; }
  ctx.save(); ctx.translate(x, y); circ(0, 0, 19, '#ffffff', 3, '#c9a896');
  if (j === 'make' && d) { ctx.beginPath(); ctx.arc(0, 0, 17.5, 0, TAU); ctx.clip(); teamDraw(d, 0, d.k === 'g' ? 9 : 13, d.k === 'g' ? 0.26 : 0.27); }
  else if (j === 'mix') { ctx.scale(0.27, 0.27); drawBowl(0, 16, { add: { flour: true, egg: true }, whisk: 0, kind: null, serv: 0, spin: 0 }, 1); }
  else if (j === 'juice') drawGlass(0, 4, 0.8, 0.38);
  else miniFace(0, 0, 11, 2);
  ctx.restore();
}
function drawTeamBar() {
  const h = ONLINE.half, r = ONLINE.remote, other = ONLINE.other || { kind: 'bear', col: '#c98a5a' }, pal = TEAM.pal && T - TEAM.pal.t < 4 ? TEAM.pal : null;
  shadowOn(10, 4, 0.25); rr(180, 10, 640, 80, 40); fs('rgba(255,248,240,.97)', 4, '#c98b6a'); shadowOff();
  const total = Math.min(COOP_GOAL, h.seenServed + r.served);
  fittedLabel('Team Cook   ' + total + ' / ' + COOP_GOAL, 500, 32, 212, 22, '#217857');
  for (let i = 0; i < COOP_GOAL; i++) heartIcon(396 + i * 18.9, 62, 8.5, i < total);
  // you: face, how many you've served, and what you're doing
  circ(222, 50, 30, '#ffffff', 4, '#3f8fd8'); chefFace(PROF.list[PROF.cur], 222, 53, 20); // you, dressed (only the animal goes to the pal)
  const count = (x, n, col) => { circ(x, 74, 12, col, 2.5, '#ffffff'); txt(String(n), x, 74, 14, '#ffffff', 'center', 700); };
  count(246, h.seenServed, '#3f8fd8');
  const me = teamJob(); teamIcon(me.j, me.d, 290, 50); fittedLabel(TEAM_WORD[me.j], 343, 51, 76, 16, '#2876ae');
  // your pal: the same, mirrored, as long as they're sending it
  if (pal) { teamIcon(pal.j, pal.d, 710, 50); fittedLabel(TEAM_WORD[pal.j], 657, 51, 76, 16, '#bf5a32'); }
  else fittedLabel('Pal ' + r.served, 686, 50, 110, 23, '#bf5a32');
  const help = teamHelp(), drag = P.drag && P.drag.src === 'tray' && teamDone(P.trays[P.drag.i]), glowOn = (help || drag) && pal && pal.fr > 0;
  const k = TEAM.faceK.v, pul = S().reduceMotion ? 0 : Math.sin(T * 6) * 3;
  ctx.save(); ctx.translate(TEAM_FACE.x, TEAM_FACE.y); ctx.scale(k, k);
  if (glowOn) { const over = drag && dist(P.drag.x, P.drag.y, TEAM_FACE.x, TEAM_FACE.y) < 70; ctx.beginPath(); ctx.arc(0, 0, 36 + pul + (over ? 6 : 0), 0, TAU); ctx.lineWidth = over ? 7 : 5; ctx.strokeStyle = over ? '#4fcf7a' : '#ffc23d'; ctx.stroke(); }
  circ(0, 0, 30, '#fff', 4, '#ff7a3a'); drawCritter({ ...other, acc: 'none', mood: help ? 'giggle' : 'happy', blink: 0, arr: 2 }, 0, 3, 20);
  ctx.restore();
  if (pal) count(802, r.served, '#ff7a3a');
  // "your pal needs this": the matching dish in a bubble beside their face
  if (help && !drag) {
    const bx = 872, by = 118, bob = S().reduceMotion ? 0 : Math.sin(T * 4) * 3;
    ctx.save(); ctx.translate(bx, by + bob);
    shadowOn(8, 3, 0.2); rr(-46, -38, 92, 76, 18); fs('#fffdf6', 3, '#ffb020'); shadowOff();
    ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(-62, -52); ctx.lineTo(-24, -36); ctx.closePath(); fs('#fffdf6', 0);
    teamDraw(teamDish(help), 0, help.k === 'g' ? 10 : 18, help.k === 'g' ? 0.34 : 0.36); txt('Pal needs', 0, -27, 13, '#bf5a32', 'center', 700);
    ctx.restore();
  }
}
// the team bar replaces the coop bar; messages, plate handoffs and gifts hook into the online match
{ const b0 = drawOnlineBar; drawOnlineBar = function () { if (!teamOn()) return b0(); drawTeamBar(); }; }
{ const m0 = onlineMsg; onlineMsg = function (m) { if (m && m.t === 'msg' && m.d && (m.d.k === 'tj' || m.d.k === 'gift')) { if (teamOn()) teamMsg(m.d); return; } return m0(m); }; }
{ const s0 = startOnlineBattle; startOnlineBattle = function (...a) { teamReset(); return s0.apply(this, a); }; }
{ const u0 = screens.play.update, up0 = screens.play.up;
  screens.play.update = function (dt) {
    u0.call(this, dt);
    if (!teamOn()) return;
    TEAM.faceK.update(dt);
    if (BATTLE.state !== 'play' || held()) return;
    if (P.served !== TEAM.seen) { if (TEAM.seen >= 0 && P.served > TEAM.seen) TEAM.servedT = P.t; TEAM.seen = P.served; }
    if (TEAM.gifts.length) teamCatch();
    const job = teamJob(), changed = job.j + JSON.stringify(job.d || '') !== TEAM.lastJob;
    TEAM.sendT -= dt;
    if (TEAM.sendT <= 0 || (changed && TEAM.sendT < 0.35)) { TEAM.sendT = 0.5; teamSend(); }
  };
  screens.play.up = function (p) {
    if (teamOn() && P.drag && P.drag.owner === p.id && p.data.drag?.src === 'tray' && BATTLE.state === 'play' && !held() && dist(p.s.x, p.s.y, TEAM_FACE.x, TEAM_FACE.y) < 70) {
      P.drag = null; teamGive(p.data.drag.i, p.s); return;
    }
    return up0.call(this, p);
  };
}
