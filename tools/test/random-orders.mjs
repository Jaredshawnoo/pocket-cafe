// node tools/test/random-orders.mjs index.html
// Random orders (Jared's wife, Dec 19: "each order should be random as when she starts the level it's always the same
// thing"): starting the same level again gives different guests and orders, in the bakery, the other shops and a Food
// Street kitchen, while keeping the level's size (guest count), its biggest order and its new food. Kitchen Clash and
// Knockout keep one fixed order list, so every player gets the same guests.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const file = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
let pass = 0, fail = 0;
const check = (name, ok, info = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); ok ? pass++ : fail++; };
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 932, height: 430 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); });
  await page.goto(file);
  await page.waitForFunction("typeof startAny === 'function' && typeof orderRng === 'function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true);
    const sig = () => JSON.stringify(P.queue.map(c => [c.kind, c.items]));
    const tries = (shop, lvl) => { const out = []; for (let k = 0; k < 4; k++) { startAny(shop, lvl); out.push({ s: sig(), n: P.queue.length, max: Math.max(...P.queue.map(c => c.items.length)), cap: P.sp.maxItems, goal: P.goals[2], newItem: P.sp.newItem, nw: P.queue.filter((c, i) => i % 2 === 1).length }); } return out; };
    const res = {};
    for (const [shop, lvl] of [['bakery', 4], ['pizza', 6], ['district2', 3]]) { const t = tries(shop, lvl); res[shop] = { differ: new Set(t.map(x => x.s)).size, sameN: t.every(x => x.n === t[0].n), capOk: t.every(x => x.max <= x.cap), goals: t.map(x => x.goal) }; }
    // a level with new food still shows it off on every try
    { startAny('bakery', 1); const nw = P.sp.newItem; res.newFood = { nw, every: [0, 1, 2].every(() => { startAny('bakery', 1); return P.queue.filter((c, i) => i % 2 === 1).every(c => c.items.some(it => it.t === nw || it.frost === nw || (nw === 'spr' && it.spr) || (nw === 'cherry' && it.cherry))); }) }; }
    // played together: one fixed order list
    BATTLE.on = true; const a = (startAny('bakery', 4), sig()), b = (startAny('bakery', 4), sig()); BATTLE.on = false;
    KO.on = true; const c = (startAny('pizza', 6), sig()), d = (startAny('pizza', 6), sig()); KO.on = false;
    res.shared = { clash: a === b, ko: c === d };
    P = null; return res;
  });
  for (const s of ['bakery', 'pizza', 'district2']) {
    check(s + ': starting again gives new orders', r[s].differ >= 3, 'different lists ' + r[s].differ + ' of 4');
    check(s + ': the level keeps its guest count and order size', r[s].sameN && r[s].capOk);
    check(s + ': star goals follow the orders drawn', r[s].goals.every(g => g > 0), r[s].goals.join(','));
  }
  check('a level\'s new food is still shown off every try', !!r.newFood.nw && r.newFood.every, JSON.stringify(r.newFood));
  check('Kitchen Clash keeps one fixed order list', r.shared.clash);
  check('Knockout keeps one fixed order list', r.shared.ko);
  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
