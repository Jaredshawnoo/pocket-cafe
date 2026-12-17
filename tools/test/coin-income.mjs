// node tools/test/coin-income.mjs index.html [relaxed|easy|normal|hard] [seconds between taps] [none|all] [--replay] [--json]
// Plays shifts in fast game time by tapping the hint ring (a fresh chef, network off, so nothing reaches the leaderboard)
// and prints what each shift pays (pay: the shift and its difficulty bonus, after Replay pay; banked: with first-time
// stickers and the Dish of the day), then a summary per level with coins per minute.
// --replay plays each level once first (3 stars), then measures the second run, which gets Replay pay.
// Math.random is seeded, so the same build gives the same numbers.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const args = process.argv.slice(2), flags = args.filter(a => a.startsWith('--')), pos = args.filter(a => !a.startsWith('--'));
const [html, mode = 'normal', pace = '0.5', ups = 'none'] = pos;
const replay = flags.includes('--replay'), json = flags.includes('--json');
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1180, height: 820 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.addInitScript(() => {
  window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); };
  let s = 12345; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
});
await pg.goto(pathToFileURL(resolve(html)).href);
const out = await pg.evaluate(([mode, pace, ups, replay]) => {
  wnShow = false; save.mode = mode; Object.keys(SHOPS).forEach(k => save.open[k] = true);
  const tap = p => { const s = toScreen(p.x, p.y); for (const n of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(n, { pointerId: 1, clientX: s.x, clientY: s.y })); };
  const adv = dt => { T += dt; updateFx(dt); updateTrans(dt); screen().update?.(dt); };
  const play = (shop, lvl) => {
    trans = null; timers.length = 0; screenName = 'play';
    const before = save.coins; save.stickers = { ...save.stickers };
    startAny(shop, lvl); P.intro = false;
    let t = 0, acc = 0;
    while (!P.result && t < 400) { adv(0.05); t += 0.05; acc += 0.05; if (acc >= +pace) { acc = 0; const h = hintRing(); if (h) tap(h); } }
    return { shop, lvl: lvl + 1, stars: P.result?.stars, served: P.served, lost: P.lost, pay: (P.result?.coins ?? P.coins) + (P.result?.bonus || 0), replay: !!P.result?.replay, banked: save.coins - before, secs: Math.round(t) };
  };
  const rows = [];
  const shops = (globalThis.__shops || ['bakery', 'pizza', 'taco', 'pasta', 'burger', ...Object.keys(SHOPS).filter(k => SHOPS[k].district).slice(0, 3)]);
  for (const shop of shops) {
    if (ups === 'all') { for (const u of UPS) if (u.shop === shop || !u.shop) { if (!u.base) save.up[u.id] = u.max; } }
    for (const lvl of [0, 4, 9, 14, 19]) {
      if (replay) play(shop, lvl);
      rows.push(play(shop, lvl));
    }
  }
  return rows;
}, [mode, pace, ups, replay]);
const sum = [];
for (const lvl of [1, 5, 10, 15, 20]) {
  const r = out.filter(x => x.lvl === lvl), pay = r.reduce((a, x) => a + x.pay, 0), secs = r.reduce((a, x) => a + x.secs, 0);
  sum.push({ lvl, pay: Math.round(pay / r.length), secs: Math.round(secs / r.length), perMin: Math.round(pay / secs * 60), stars3: r.filter(x => x.stars === 3).length + '/' + r.length });
}
const all = { pay: out.reduce((a, x) => a + x.pay, 0), secs: out.reduce((a, x) => a + x.secs, 0) };
if (json) console.log(JSON.stringify({ mode, replay, rows: out, sum, perMin: Math.round(all.pay / all.secs * 60), errors: errs }));
else {
  console.table(out);
  console.log(`${mode}${replay ? ' (replays)' : ''}: summary per level (average over shops)`);
  console.table(sum);
  console.log('overall coins per minute', Math.round(all.pay / all.secs * 60));
  console.log('errors', errs.slice(0, 5));
}
await b.close();
