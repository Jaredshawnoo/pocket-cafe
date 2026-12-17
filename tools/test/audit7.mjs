// Tap-target audit on 7 sizes, in on-screen CSS px. usage: node audit7.mjs <html> [verbose]
import { chromium } from 'playwright';
const html = process.argv[2], V = process.argv[3] === 'v';
// name, w, h, safe-area padding (t r b l), device lies sideways
const SIZES = [['SE 568x320', 568, 320, null], ['667x375', 667, 375, null], ['844x390 notch', 844, 390, '0px 47px 21px 47px'],
  ['932x430 notch', 932, 430, '0px 59px 21px 59px'], ['iPad split 590x820', 590, 820, '24px 0px 20px 0px'], ['iPad 1180x820', 1180, 820, '24px 0px 20px 0px'], ['iPad Pro 1366x1024', 1366, 1024, '24px 0px 20px 0px']];
const b = await chromium.launch(); const errs = []; const summary = [];
const AUDIT = () => { // runs in page: checks screens.play.targets() in the current P/geometry
  const T = screens.play.targets(), r = { n: T.length, min: 1e9, minId: '', under75: [], under44: [], over: [], off: [], steal: [] };
  const sx = x => OX + x * SC, sy = y => OY + y * SC, HB = (typeof hudButtons === 'function' && !P.battle) ? hudButtons() : [];
  T.forEach((t, i) => { const cw = t.w * SC, ch = t.h * SC, m = Math.min(cw, ch);
    if (m < r.min) { r.min = m; r.minId = t.id; }
    if (m < 44) r.under44.push(`${t.id} ${cw.toFixed(0)}x${ch.toFixed(0)}`); else if (m < 75) r.under75.push(`${t.id} ${cw.toFixed(0)}x${ch.toFixed(0)}`);
    const L = sx(t.x - t.w / 2), R = sx(t.x + t.w / 2), U = sy(t.y - t.h / 2), D = sy(t.y + t.h / 2), cx = sx(t.x), cy = sy(t.y);
    // the centre has to be reachable: on screen, out of the notch and home bar
    if (cx < safe.l || cx > W - safe.r || cy < safe.t || cy > H - safe.b) r.off.push(t.id + ' centre');
    else if (Math.min(R, W - safe.r) - Math.max(L, safe.l) < Math.min(44, cw) || Math.min(D, H - safe.b) - Math.max(U, safe.t) < Math.min(44, ch)) r.off.push(t.id + ' clipped');
    // a tap on its centre must reach it (targets are checked in order, HUD first)
    const first = T.find(q => inBox({ x: t.x, y: t.y }, q.x, q.y, q.w, q.h)); if (first !== t) r.steal.push(`${t.id}->${first && first.id}`);
    if (HB.some(h => cx >= h.x && cx <= h.x + h.w && cy >= h.y && cy <= h.y + h.h)) r.steal.push(t.id + '->HUD');
    else if (t.id === 'hold' && HB.some(h => R > h.x && L < h.x + h.w && D > h.y && U < h.y + h.h)) r.over.push(t.id + '/HUD');
    for (let j = i + 1; j < T.length; j++) { const c = T[j];
      const ox = Math.min(t.x + t.w / 2, c.x + c.w / 2) - Math.max(t.x - t.w / 2, c.x - c.w / 2), oy = Math.min(t.y + t.h / 2, c.y + c.h / 2) - Math.max(t.y - t.h / 2, c.y - c.h / 2);
      // Shared plate edges can differ by floating-point roundoff after mirroring and scaling.
      if (ox > 1e-9 && oy > 1e-9) r.over.push(`${t.id}/${c.id} ${(ox * SC).toFixed(0)}x${(oy * SC).toFixed(0)}`); }
  });
  HB.forEach(h => { const m = Math.min(h.w, h.h); if (m < r.min) { r.min = m; r.minId = 'hud:' + h.id; } if (m < 44) r.under44.push('hud:' + h.id); else if (m < 75) r.under75.push(`hud:${h.id} ${h.w.toFixed(0)}x${h.h.toFixed(0)}`);
    if (h.x < safe.l - 1 || h.x + h.w > W - safe.r + 1 || h.y < safe.t - 1 || h.y + h.h > H - safe.b + 1) r.off.push('hud:' + h.id); });
  r.min = Math.round(r.min); return r;
};
for (const [name, w, h, pad] of SIZES) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  await pg.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  await pg.goto('file://' + html); await pg.waitForTimeout(500);
  await pg.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.drinkSlot = 1; save.up.ovenSlot = 1; }, pad);
  await pg.exposeFunction('noop', () => 0);
  const runs = [];
  const shops = await pg.evaluate(() => ['bakery', ...Object.keys(SHOPS)]);
  for (const left of [false, true]) for (const s of shops)
    runs.push([`${s}${left ? ' left-hand' : ''}`, `S().leftHand=${left}; startAny('${s}', SHOPS['${s}']?.district ? 9 : 14); go('play'); trans=null; screenName='play'; P.intro=false; initSides();`]);
  // upgrades that change how you play: one more plate (level 4 has 3, so 4) and the holding shelf on the wall
  for (const left of [false, true]) for (const s of shops)
    runs.push([`${s} play upgrades${left ? ' left-hand' : ''}`, `S().leftHand=${left}; for (const k of PLAY_UPS) save.up[upKey(k, '${s}')] = 1; startAny('${s}', 3); go('play'); trans=null; screenName='play'; P.intro=false; initSides(); if (P.trays.length !== 4 || !holdOn()) throw new Error('play upgrades off');`]);
  runs.push(['team bakery', `S().leftHand=false; startTeam('bakery','big'); go('play'); trans=null; screenName='play'; P.intro=false;`]);
  runs.push(['team burger', `S().leftHand=false; startTeam('burger','big'); go('play'); trans=null; screenName='play'; P.intro=false;`]);
  await pg.evaluate(() => { for (const k of Object.keys(save.up)) if (PLAY_UPS.some(u => k === u || k.endsWith('_' + u))) delete save.up[k]; });
  for (const [label, code] of runs) {
    const r = await pg.evaluate(`(()=>{ ${code} return (${AUDIT.toString()})(); })()`);
    summary.push({ size: name, what: label, ...r });
  }
  // Kitchen Clash: each half separately, in that half's own scale
  const cb = await pg.evaluate(() => { S().leftHand = false; P = null; return canBattle(); });
  if (cb) for (const shop of ['bakery', 'burger']) {
    const rs = await pg.evaluate(`(()=>{ duoShop='${shop}'; startBattle(); screenName='battle'; const out=[]; BATTLE.halves.forEach(h => inHalf(h, () => { const r = (${AUDIT.toString()})(); out.push(r); })); return out; })()`);
    rs.forEach((r, i) => summary.push({ size: name, what: `clash ${shop} ${i ? 'top (turned)' : 'bottom'}`, ...r }));
    await pg.evaluate(() => { BATTLE.on = false; BATTLE.halves = []; P = null; go('title'); });
  } else summary.push({ size: name, what: 'clash', skip: 'not offered (canBattle false)' });
  await pg.close();
}
await b.close();
for (const s of summary) {
  if (s.skip) { console.log(`${s.size} | ${s.what}: ${s.skip}`); continue; }
  const bad = s.under44.length || s.over.length || s.off.length || s.steal.length;
  console.log(`${s.size} | ${s.what}: ${s.n} targets, smallest ${s.min}px (${s.minId}); <44: ${s.under44.length}; 44-74: ${s.under75.length}; overlap: ${s.over.length}; off/clipped: ${s.off.length}; stolen: ${s.steal.length}${bad ? '  <<' : ''}`);
  if (V || bad) { [['<44', s.under44], ['overlap', s.over], ['off', s.off], ['stolen', s.steal]].forEach(([k, a]) => a.length && console.log('    ' + k + ': ' + a.join(', '))); if (V && s.under75.length) console.log('    44-74: ' + s.under75.join(', ')); }
}
console.log('page errors', JSON.stringify(errs));
