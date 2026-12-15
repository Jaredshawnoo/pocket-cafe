/* =====================================================================
   KIDS MODE, SPOKEN HINTS AND SEASONAL LOOKS (v0.24)
   ===================================================================== */

/* ---------- spoken hints: the phone's own offline voice reads the hint out loud ----------
   Only voices that live on the device are used (no network). On by default in Kids mode;
   parents can switch it to Always or Off. */
const Voice = (() => {
  const ok = typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined';
  let voice = null, unlocked = false, lastT = -9, lastTxt = '';
  function pickVoice() {
    if (!ok) return; let vs = []; try { vs = speechSynthesis.getVoices() || []; } catch (e) {}
    vs = vs.filter(v => /^en/i.test(v.lang) && v.localService !== false);
    voice = vs.find(v => /Samantha|Karen|Moira|Tessa|Fiona|Victoria|Nicky|Allison|Ava/i.test(v.name)) || vs.find(v => /en[-_](US|CA)/i.test(v.lang)) || vs[0] || null;
  }
  if (ok) { pickVoice(); try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {} }
  const mode = () => S().voice || 'kids';
  const on = () => ok && S().sfx > 0 && (mode() === 'on' || (mode() === 'kids' && isKids()));
  function say(t) {
    if (!on() || !t) return; if (!voice) pickVoice(); if (!voice) return;
    if (t === lastTxt && T - lastT < 3) return; lastTxt = t; lastT = T;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = 0.92; u.pitch = 1.2; u.volume = clamp(S().sfx + 0.15, 0, 1); speechSynthesis.speak(u); } catch (e) {}
  }
  // iOS only lets a page talk after a tap: speak a silent word on the first tap
  function unlock() { if (!ok || unlocked) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
  function stop() { try { if (ok) speechSynthesis.cancel(); } catch (e) {} }
  return { say, unlock, on, stop };
})();
cv.addEventListener('pointerdown', () => Voice.unlock(), { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

// what to say for each kind of hint (the hint ring points at a tap target)
function hintWords(id) {
  if (!id || !P) return null;
  const g = P.g, n = s => s.toLowerCase();
  if (id.startsWith('ing')) return { flour: 'Add the flour!', egg: 'Add an egg!', sugar: 'Add the sugar!', milk: 'Add the milk!', chips: 'Add chocolate chips!' }[id.slice(3)] || null;
  if (id === 'bowl') return P.bowl && P.bowl.serv > 0 ? 'Tap the bowl to fill a cup!' : 'Tap the bowl to mix it up!';
  if (id === 'oven') { const o = P.oven || []; if (o.some(q => q && q.st === 'done')) return 'Ding! Tap to take it out.'; return g && g.cooker === 'pot' ? 'Tap the pot!' : g && g.cooker === 'grill' ? 'Tap the grill!' : 'Tap the oven!'; }
  if (id.startsWith('tray')) { const q = P.trays[+id.slice(4)]; if (!g && q && typeof readyToBake === 'function' && readyToBake(q)) return 'Put it in the oven!';
    if (g && q && FREE()) {
      if (P.sel !== +id.slice(4)) return 'Tap this plate to select it!';
      if (g.mode === 'whole' && !q.cooked) return 'Put it in the oven!';
    }
    if (q?.k === 'cup' && P.sel !== +id.slice(4) && (FREE() || !findCustomer(trayItem(q)))) return 'Tap this cupcake to select it!';
    return 'Tap it to give it to a friend!'; }
  if (id.startsWith('disp')) return { straw: 'Add pink frosting!', choc: 'Add chocolate frosting!', vanilla: 'Add vanilla frosting!' }[id.slice(4)] || null;
  if (id === 'spr') return 'Add sprinkles!';
  if (id === 'cherry') return 'Add a cherry on top!';
  if (id === 'juicer') return P.juicer && P.juicer.fill >= 1 ? 'The drink is ready! Tap it.' : 'Make a drink! Tap here.';
  if (id === 'shelf') return 'Tap the drink to serve it!';
  if (id === 'trash') return P.oven.some(o => o && o.st === 'burnt') ? 'Tap the bin to clear burnt food!' : 'Throw it in the bin!';
  if (id.startsWith('side')) { const c = P.cs && P.cs[+id.slice(4)]; return c ? `Tap the ${n(SIDES[c.id].name)}!` : null; }
  if (id === 'gbase' && g) return `Start with the ${n(g.baseName)}!`;
  if (id.startsWith('gch') && g) { const c = g.choices[+id.slice(3)]; return c ? `Add the ${n(c.name)}!` : null; }
  if (id.startsWith('gtop') && g) { const t = g.tops[+id.slice(4)]; return t ? `Add ${n(t.name)}!` : null; }
  return null;
}
function sayHint(sg) { if (sg) Voice.say(hintWords(sg.id)); }

/* ---------- Kids mode ----------
   A per-chef switch in the parent area. The title shows three giant buttons (Snack Time, Free Kitchen and Team Cook),
   hints come by themselves after a few quiet seconds (and are read out), and every tap in the kitchen
   makes something happen. Grown-up chefs keep everything as it was. */
let kidsHintT = 0;
{ const pUpd = screens.play.update, pDown = screens.play.down;
  screens.play.update = function (dt) {
    pUpd.call(this, dt);
    // little ones get the next step shown (and said) after 6 quiet seconds, then every 8 seconds
    if (isKids() && P && !P.intro && !P.result && !P.paused && !hint && T - lastInteract > 6 && T - kidsHintT > 8 && !BATTLE.on) { kidsHintT = T; if (hintRing()) this.hint(); }
  };
  screens.play.down = function (p) {
    const r = pDown.call(this, p); if (r) return r;
    // Kids mode: a tap on nothing still makes a happy sparkle and a note
    if (isKids() && P && !P.intro && !P.result && !P.paused) { burst(p.s.x, p.s.y, 10, { shape: pick(['star', 'heart']), colors: CONFETTI, speed: 260, g: 260, size: 13, life: 0.7 }); sfx.tap(rippleN++); return true; }
    return false;
  };
}

/* ---------- title screen: kids get two giant buttons, grown-ups get a third for 2 players ---------- */
function titleButtons() {
  if (isKids()) return [{ id: 'snack', x: 212, w: 268, h: 112 }, { id: 'free', x: 500, w: 268, h: 112 }, { id: 'team', x: 788, w: 268, h: 112 }];
  return [{ id: 'play', x: 220, w: 260, h: 100 }, { id: 'free', x: 500, w: 260, h: 100 }, { id: 'duo', x: 780, w: 260, h: 100 }];
}
function drawTitleButtons() {
  const kids = isKids();
  for (const b of titleButtons()) {
    const sp = bS(b.id), k = sp.v * (b.id === titleButtons()[0].id && !S().reduceMotion ? 1 + Math.sin(T * 3) * 0.03 : 1);
    ctx.save(); ctx.translate(b.x, 556); ctx.scale(k, k);
    if (b.id === 'snack') drawSnackButton(b);
    else if (b.id === 'play') { button(0, 0, b.w, b.h, '#4fcf7a'); playIcon(-56, -4, 38); txt('Play', 26, -4, 44, '#ffffff', 'center', 700, true, '#1f7a3e'); }
    else if (b.id === 'free') {
      button(0, 0, b.w, b.h, kids ? '#4fcf7a' : '#ff8fb3'); const oc = kids ? '#1f7a3e' : '#9a3a5a';
      drawCupcake({ frost: 'straw', tf: ['vanilla', 'straw', 'choc'], spr: true, state: 'baked' }, -b.w / 2 + 50, 12, kids ? 0.46 : 0.38);
      txt('Free', 26, -20, 31, '#ffffff', 'center', 700, true, oc);
      txt('Kitchen', 26, 14, 31, '#ffffff', 'center', 700, true, oc);
    } else {
      const team = b.id === 'team'; button(0, 0, b.w, b.h, team ? '#ffb03a' : '#8fc3ff'); const oc = team ? '#9a5a0a' : '#2a5a9a';
      // two little chefs side by side
      drawCritter({ kind: 'bunny', col: '#fff3f6', acc: 'chefhat', mood: 'happy', blink: 0, arr: 1 }, -b.w / 2 + 40, 8, 19);
      drawCritter({ kind: 'bear', col: '#c98a5a', acc: 'chefhat', mood: 'happy', blink: 0, arr: 2 }, -b.w / 2 + 76, 14, 19);
      if (team) { txt('Team', 34, -20, 30, '#ffffff', 'center', 700, true, oc); txt('Cook', 34, 14, 30, '#ffffff', 'center', 700, true, oc); }
      else txt('2 Players', 43, -4, 33, '#ffffff', 'center', 700, true, oc);
    }
    ctx.restore();
  }
}
function titleTap(p) {
  for (const b of titleButtons()) if (inBox(p.s, b.x, 556, b.w + 8, b.h + 12)) {
    pressBtn(b.id);
    later(0.15, () => { if (b.id === 'snack') go('snack'); else if (b.id === 'play') { townFree = false; go('town'); } else if (b.id === 'free') { townFree = true; go('town'); } else if (b.id === 'team') { duoPick = 'team'; go('duo'); } else { duoPick = null; go('duo'); } });
    return true;
  }
  // tap a critter strolling by: it hops and giggles
  const w = screens.title.walkers.find(w => Math.abs(p.s.x - w.x) < 34 && p.s.y > 460 && p.s.y < 530);
  if (w) { w.hopT = 0.5; sfx.giggle(1 + Math.random() * 0.3); burst(w.x, 470, 6, { shape: 'heart', colors: ['#ff7aa0', '#ff9ab5'], speed: 160, g: -60, size: 10, life: 0.7 }); return true; }
  return false;
}

/* ---------- parent area: Kids mode, spoken hints, seasonal looks ---------- */
{ const kidsBox = document.getElementById('optKids'), voiceSel = document.getElementById('optVoice'), hol = document.getElementById('optHoliday');
  const onBox = document.getElementById('optOnline');
  const fill = () => { onBox.checked = !!S().online; kidsBox.checked = isKids(); voiceSel.value = S().voice || 'kids'; if (S().holiday === 'on') hol.value = 'xmas'; document.getElementById('kidsWho').textContent = 'chef ' + (PROF.cur + 1); };
  const mo = new MutationObserver(() => { if (!parentEl.classList.contains('hidden')) fill(); });
  mo.observe(parentEl, { attributes: true, attributeFilter: ['class'] });
  document.getElementById('doneBtn').addEventListener('click', () => {
    const pr = PROF.list[PROF.cur], was = !!pr.kids; pr.kids = kidsBox.checked; saveProfiles();
    S().voice = voiceSel.value; S().online = onBox.checked; persist(); spriteCache.clear(); bgCache.clear();
    if (pr.kids !== was && screenName !== 'title') go('title');
  });
}

/* =====================================================================
   SEASONAL LOOKS: Halloween, Valentine's, spring and summer join Christmas.
   Falling leaves / rising hearts / petals / bubbles, a hat for visitors,
   decorations outside the shop and on the kitchen window sill.
   ===================================================================== */
function seasonAccOf() { return { xmas: 'santa', halloween: 'witch', valentine: 'hearts', spring: 'flowercrown', summer: 'sunhat' }[season()] || null; }
// accessories drawn by drawCritter (r = critter radius, already translated to the critter's centre)
function seasonAcc(acc, r) {
  if (acc === 'witch') { ctx.save(); ctx.translate(r * 0.05, -r * 0.78); ctx.rotate(-0.12);
    ell(0, 0, r * 0.78, r * 0.17, glow(0, -2, r * 0.7, '#8a5ad8'), 3.5, '#3a1a6a');
    ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.04); ctx.quadraticCurveTo(-r * 0.1, -r * 0.6, r * 0.18, -r * 0.95); ctx.quadraticCurveTo(r * 0.1, -r * 0.5, r * 0.4, -r * 0.04); ctx.closePath(); fs(glow(0, -r * 0.4, r * 0.6, '#8a5ad8'), 3.5, '#3a1a6a');
    rr(-r * 0.36, -r * 0.2, r * 0.72, r * 0.14, r * 0.06); fs('#ffb03a', 2.5, '#9a5a0a'); starPath(r * 0.02, -r * 0.48, r * 0.1, 5, 0.5); fs('#ffd23d', 2, '#9a6a0a'); ctx.restore(); }
  else if (acc === 'hearts') { ctx.save(); ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.82, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = r * 0.09; ctx.strokeStyle = '#ff5a8a'; ctx.lineCap = 'round'; ctx.stroke();
    for (const sg of [-1, 1]) { ctx.save(); ctx.translate(sg * r * 0.46, -r * 1.02); line(0, r * 0.2, 0, 0, 2.5, '#c83a6a'); heartPath(0, -r * 0.02, r * 0.2); fs(glow(0, -4, r * 0.2, '#ff5a8a'), 2.5, '#9a1a4a'); ctx.restore(); } ctx.restore(); }
  else if (acc === 'flowercrown') { ctx.save(); const cols = ['#ff8fb3', '#ffd34d', '#c3a2f2', '#ffffff', '#ff8fb3'];
    for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 + i * 0.15), x = Math.cos(a) * r * 0.82, y = -r * 0.1 + Math.sin(a) * r * 0.82; ell(x + r * 0.06, y + r * 0.08, r * 0.1, r * 0.05, '#5ea84a', 0);
      for (let k = 0; k < 5; k++) { const b = k * TAU / 5; circ(x + Math.cos(b) * r * 0.07, y + Math.sin(b) * r * 0.07, r * 0.065, cols[i], 2, shade(cols[i], -0.45)); } circ(x, y, r * 0.05, '#ffb03a', 0); }
    ctx.restore(); }
  else if (acc === 'sunhat') { ctx.save(); ctx.translate(0, -r * 0.74); ctx.rotate(0.08);
    ell(0, 0, r * 0.96, r * 0.22, glow(0, -2, r * 0.8, '#ffe08a'), 3.5, '#9a7a2a'); ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.5, r * 0.36, 0, Math.PI, TAU); ctx.closePath(); fs(glow(0, -r * 0.2, r * 0.5, '#ffe08a'), 3.5, '#9a7a2a');
    rr(-r * 0.5, -r * 0.16, r * 1, r * 0.12, r * 0.05); fs('#ff8fb3', 2, '#9a3a5a'); for (let i = -3; i <= 3; i++) line(i * r * 0.12, -r * 0.02, i * r * 0.14, r * 0.12, 1.5, 'rgba(154,122,42,.4)'); ctx.restore(); }
  else return false;
  return true;
}

// falling and floating things for each season (like the Christmas snow); deterministic so nothing is allocated
function drawSeasonFx(x0, y0, w, h, n, size = 3) {
  const s = season(); if (!s) return; if (s === 'xmas') { drawSnow(x0, y0, w, h, n, size); return; }
  if (S().reduceMotion) n = Math.round(n / 3);
  const k = size / 3;
  if (s === 'halloween') { const C = ['#ff8a2a', '#d8501a', '#a8601a', '#ffb03a']; n = Math.round(n * 0.45);
    for (let i = 0; i < n; i++) { const sp = 22 + (i % 5) * 7, x = x0 + (((i * 137.3) + Math.sin(T * 1.1 + i) * 22) % w + w) % w, y = y0 + ((i * 89.7 + T * sp) % h);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 2 + i) * 0.9); ctx.beginPath(); ctx.ellipse(0, 0, 7 * k, 3.6 * k, 0, 0, TAU); ctx.fillStyle = C[i % 4]; ctx.fill(); line(-7 * k, 0, 7 * k, 0, 1.2, 'rgba(90,40,10,.45)'); ctx.restore(); } }
  else if (s === 'valentine') { n = Math.round(n * 0.4);
    for (let i = 0; i < n; i++) { const sp = 16 + (i % 4) * 6, x = x0 + (((i * 151.1) + Math.sin(T * 1.3 + i) * 16) % w + w) % w, y = y0 + h - ((i * 97.3 + T * sp) % h);
      ctx.globalAlpha = 0.85; heartPath(x, y, (5 + (i % 3) * 2) * k); ctx.fillStyle = i % 3 ? '#ff7aa0' : '#ff4a6a'; ctx.fill(); ctx.globalAlpha = 1; } }
  else if (s === 'spring') { n = Math.round(n * 0.55);
    for (let i = 0; i < n; i++) { const sp = 18 + (i % 5) * 6, x = x0 + (((i * 129.7) + Math.sin(T * 0.9 + i) * 26) % w + w) % w, y = y0 + ((i * 83.1 + T * sp) % h);
      ctx.save(); ctx.translate(x, y); ctx.rotate(T * (i % 2 ? 1.5 : -1.2) + i); ctx.beginPath(); ctx.ellipse(0, 0, 5 * k, 3 * k, 0, 0, TAU); ctx.fillStyle = i % 3 ? '#ffc4d8' : '#ffffff'; ctx.fill(); ctx.restore(); } }
  else if (s === 'summer') { n = Math.round(n * 0.35);
    for (let i = 0; i < n; i++) { const sp = 14 + (i % 4) * 6, x = x0 + (((i * 143.9) + Math.sin(T * 1.6 + i) * 12) % w + w) % w, y = y0 + h - ((i * 91.3 + T * sp) % h), r = (4 + (i % 3) * 2.5) * k;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.stroke(); ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill(); } }
}

// little seasonal things: a pumpkin, a heart, a flower pot, a beach ball
function seasonThing(s, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (s === 'halloween') { // a smiling pumpkin
    ell(0, 2, 30, 6, 'rgba(0,0,0,.15)', 0);
    [[-14, 0.8], [14, 0.8], [0, 1]].forEach(([dx, w]) => { ctx.beginPath(); ctx.ellipse(dx, -20, 17 * w, 22, 0, 0, TAU); fs(glow(dx - 4, -26, 22, '#ff9a3a'), 3, '#9a4a0a'); });
    rr(-4, -48, 8, 10, 3); fs('#5ea84a', 2.5, '#2a6a2a');
    ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(-6, -32); ctx.lineTo(-1, -26); ctx.closePath(); fs('#5a2a0a', 0); ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(6, -32); ctx.lineTo(1, -26); ctx.closePath(); fs('#5a2a0a', 0);
    ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(0, -4, 12, -16); ctx.quadraticCurveTo(0, -10, -12, -16); fs('#5a2a0a', 0); gloss(-18, -32, 5, 3, 0.5); }
  else if (s === 'valentine') { // a heart balloon on a string
    line(0, 0, 2, -36, 2, '#c87a8a'); heartPath(2, -50, 18); fs(glow(-4, -58, 22, '#ff5a7a'), 3, '#9a1a3a'); gloss(-6, -60, 5, 3, 0.6); }
  else if (s === 'spring') { // a pot of tulips
    [[-12, -44, '#ff6a8a'], [0, -52, '#ffd34d'], [12, -44, '#c3a2f2']].forEach(([dx, dy, c]) => { line(dx * 0.4, -16, dx, dy + 8, 3, '#4a9a3a'); ctx.beginPath(); ctx.moveTo(dx - 8, dy); ctx.lineTo(dx - 8, dy + 10); ctx.quadraticCurveTo(dx, dy + 18, dx + 8, dy + 10); ctx.lineTo(dx + 8, dy); ctx.lineTo(dx + 4, dy + 5); ctx.lineTo(dx, dy - 2); ctx.lineTo(dx - 4, dy + 5); ctx.closePath(); fs(c, 2.5, shade(c, -0.45)); });
    ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(18, -18); ctx.lineTo(13, 0); ctx.lineTo(-13, 0); ctx.closePath(); fs(glow(-4, -12, 20, '#e8865a'), 3, '#8a3a1a'); rr(-20, -22, 40, 8, 3); fs('#d8764a', 2.5, '#8a3a1a'); }
  else if (s === 'summer') { // a beach ball
    ell(0, 2, 22, 5, 'rgba(0,0,0,.15)', 0); circ(0, -20, 22, '#ffffff', 3, '#5a6a8a');
    ['#ff5a5a', '#ffd23d', '#4f94e0'].forEach((c, i) => { ctx.save(); ctx.beginPath(); ctx.arc(0, -20, 22, 0, TAU); ctx.clip(); ctx.translate(0, -20); ctx.rotate(i * TAU / 3 + 0.3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 23, -0.5, 0.5); ctx.closePath(); fs(c, 0); ctx.restore(); });
    ctx.beginPath(); ctx.arc(0, -20, 22, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = '#5a6a8a'; ctx.stroke(); circ(0, -20, 5, '#ffffff', 2, '#5a6a8a'); gloss(-8, -30, 6, 3, 0.6); }
  ctx.restore();
}
// outside the shop on the title screen (drawn into the cached background)
function drawSeasonFront() {
  const s = season(); if (!s || s === 'xmas') return;
  if (s === 'valentine') for (let x = 214; x < 800; x += 44) { const y = 266 + Math.sin((x - 214) / 586 * Math.PI) * 14; heartPath(x, y, 9); fs((x - 214) % 88 < 44 ? '#ff5a7a' : '#ff9ab5', 2, '#9a1a3a'); }
  if (s === 'spring') for (let x = 214; x < 800; x += 36) { const y = 266 + Math.sin((x - 214) / 586 * Math.PI) * 14, c = ['#ff8fb3', '#ffd34d', '#c3a2f2', '#ffffff'][((x - 214) / 36) % 4]; for (let k = 0; k < 5; k++) { const b = k * TAU / 5; circ(x + Math.cos(b) * 5, y + Math.sin(b) * 5, 4.5, c, 1.5, shade(c, -0.4)); } circ(x, y, 3, '#ffb03a', 0); }
  if (s === 'halloween') { for (let x = 214; x < 800; x += 40) { const y = 264 + Math.sin((x - 214) / 586 * Math.PI) * 14, i = ((x - 214) / 40) | 0; ctx.beginPath(); ctx.moveTo(x - 12, y - 6); ctx.lineTo(x + 12, y - 6); ctx.lineTo(x, y + 14); ctx.closePath(); fs(i % 2 ? '#8a5ad8' : '#ff9a3a', 2, i % 2 ? '#3a1a6a' : '#9a4a0a'); } }
  if (s === 'summer') { ctx.save(); ctx.translate(150, 96); circ(0, 0, 34, glow(-6, -6, 34, '#ffe27a'), 3.5, '#d8a020'); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; line(Math.cos(a) * 42, Math.sin(a) * 42, Math.cos(a) * 54, Math.sin(a) * 54, 5, '#ffd23d'); } drawFace(0, 2, 30, 'happy', 0, {}); ctx.restore(); }
  seasonThing(s, 70, 490, 1.25); seasonThing(s, 930, 490, 1.25);
}
// on the kitchen window sill (both sides of the window)
function drawSeasonSill() { const s = season(); if (!s || s === 'xmas') return; seasonThing(s, 408, 212, 0.5); seasonThing(s, 592, 212, 0.5); }
// a sticker for playing in each season
function seasonSticker() { const s = season(); if (s === 'xmas') award('snow'); else if (s) award('season_' + s); }
STICKERS.push(
  { id: 'season_halloween', name: 'Pumpkin party', how: 'Play in the Halloween café (October)', bg: '#ffe0c4', draw: r => seasonThing('halloween', 0, r * 0.5, r / 36) },
  { id: 'season_valentine', name: 'Sweetheart', how: "Play in the Valentine's café (February)", bg: '#ffd6e2', draw: r => seasonThing('valentine', 0, r * 0.62, r / 40) },
  { id: 'season_spring', name: 'Spring bloom', how: 'Play in the spring café', bg: '#e4f6d8', draw: r => seasonThing('spring', 0, r * 0.56, r / 38) },
  { id: 'season_summer', name: 'Sunny days', how: 'Play in the summer café', bg: '#d6f0ff', draw: r => seasonThing('summer', 0, r * 0.5, r / 30) }
);

// a perfect day gets fireworks once the third star lands
function celebrate3() {
  [1.5, 1.8, 2.1, 2.45].forEach((t, i) => later(t, () => { if (!P || !P.result) return; const x = [300, 700, 420, 600][i], y = [150, 140, 100, 96][i];
    burst(x, y, 26, { shape: i % 2 ? 'star' : 'heart', colors: ['#ffd23d', '#ff7aa0', '#7fd6c2', '#ffffff', '#c3a2f2'], speed: 380, g: 220, size: 12, life: 1.1 }); sfx.tap(3 + i); }));
  later(1.6, () => Voice.say('Perfect!'));
}
