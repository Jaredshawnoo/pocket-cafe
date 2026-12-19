// node tools/test/buy-all.mjs index.html [screenshot folder]
// Buy all (Jared, Dec 19: "add a button that allows you to purchase all"): on a decor set's Try set view the big button
// reads "Buy all for N" (N = the pieces still missing), asks first, then buys them in one go, puts the whole set up in
// the shop, gives the bonus clock and the set's card. Short of coins it says how many more and goes back to the pieces;
// Cancel changes nothing; a locked set can't be bought; a finished set still says "Use full set". Coins only, saved.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdirSync } from 'node:fs';
const file = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
let pass = 0, fail = 0;
const check = (name, ok, info = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); ok ? pass++ : fail++; };
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); });
  await page.goto(file);
  await page.waitForFunction("typeof screens !== 'undefined' && typeof setLeftCost === 'function'", null, { polling: 50 });
  const shot = async n => { if (out) await page.screenshot({ path: join(out, n + '.png') }); };
  const run = js => page.evaluate(js);
  await run(() => {
    window.step = (n = 10) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } frame(last + 16); };
    window.tapAt = (x, y) => { screens.boutique.down({ s: { x, y } }); step(4); };
    window.mainBtn = () => tapAt(248, 509 + DC_DY); window.confirmYes = () => tapAt(631, 466); window.confirmNo = () => tapAt(361, 466);
    wnShow = false; navBought = null; mkShop = 'bakery'; save.stock = {}; save.decorGoal = null; go('boutique'); step(30);
    window.openSet = c => { const so = setOpen; setOpen = x => x === c ? true : so(x); return () => { setOpen = so; }; };
  });

  // 1. not enough coins
  const short = await run(() => {
    const set = 10, c = collections[set]; Object.assign(decorStore, { id: 'bakery', set, slot: 0, full: true, confirm: false, lock: 0 }); save.coins = 50; step(4);
    const undo = openSet(c), cost = setLeftCost(c), stock = JSON.stringify(save.stock);
    mainBtn(); const asked = decorStore.confirm === 'all';
    step(2); const shotReady = true;
    return { cost, asked, stock, undo: !!undo, shotReady };
  });
  check('the Try set view offers Buy all, and asks first', short.asked && short.cost > 0, 'cost ' + short.cost);
  await shot('short-confirm');
  const short2 = await run(() => { const c = collections[10], before = JSON.stringify([save.coins, save.stock]); confirmYes();
    return { back: !decorStore.confirm && !decorStore.full, same: JSON.stringify([save.coins, save.stock]) === before }; });
  check('short of coins: the card goes back to the pieces and buys nothing', short2.back && short2.same);

  // 2. enough coins: Cancel, then Buy all
  const buy = await run(() => {
    const set = 10, c = collections[set]; save.stock = { [c.id]: 0b111 }; save.decorGoal = { id: 'bakery', set, slot: 5 };
    const cost = setLeftCost(c); save.coins = cost + 100;
    Object.assign(decorStore, { id: 'bakery', set, slot: 0, full: true, confirm: false, lock: 0 }); step(4);
    const before = JSON.stringify(save);
    mainBtn(); confirmNo(); const cancelled = !decorStore.confirm && JSON.stringify(save) === before;
    decorStore.full = true; decorStore.lock = 0; mainBtn(); step(2);
    return { cost, cancelled, left: setLeft(c).length };
  });
  check('Cancel changes nothing', buy.cancelled);
  check('only the 7 missing pieces are counted', buy.left === 7, 'left ' + buy.left);
  await shot('buy-confirm');
  const after = await run(() => {
    const c = collections[10]; confirmYes(); step(10);
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    return { coins: save.coins, stock: save.stock[c.id], fitted: fittedPieces('bakery').every(n => n === c.id), goal: save.decorGoal, card: navBought?.party === c, stored: stored.coins === save.coins && stored.stock[c.id] === 2047, count: setCount(c) };
  });
  check('Buy all spends exactly what was missing', after.coins === 100, 'coins ' + after.coins);
  check('every piece and the bonus clock are owned', after.stock === 2047 && after.count === 10);
  check('the whole set goes up in the shop', after.fitted);
  check("the pinned goal for that set is cleared", after.goal == null);
  check("the set's card opens", after.card);
  check('it is saved on the device', after.stored);
  await shot('bought-card');

  // 3. a finished set still says Use full set, and Buy all buys nothing more
  const done = await run(() => { navBought = null; const c = collections[10]; Object.assign(decorStore, { set: 10, full: true, confirm: false, lock: 0 }); step(2);
    const coins = save.coins, again = decorCommit('buyall'); return { again, coins: save.coins === coins }; });
  check('a finished set has nothing left to buy', done.again === false && done.coins);

  // 4. a locked set: no Buy all
  const locked = await run(() => {
    const set = collections.findIndex(c => !setOpen(c)); if (set < 0) return { none: true };
    Object.assign(decorStore, { id: 'bakery', set, slot: 0, full: true, confirm: false, lock: 0 }); save.coins = 9e6; const coins = save.coins; step(2);
    mainBtn(); const r = { asked: decorStore.confirm === 'all', direct: decorCommit('buyall'), coins: save.coins === coins }; save.coins = 100; return r;
  });
  check('a locked set can\'t be bought all at once', locked.none || (!locked.asked && locked.direct === false && locked.coins));

  // 5. a Premium set gets its own card
  const prem = await run(() => {
    const set = collections.findIndex(c => c.rank && !c.gold), c = collections[set], undo = openSet(c);
    save.stock = { ...save.stock, [c.id]: 0 }; save.coins = setLeftCost(c); navBought = null;
    Object.assign(decorStore, { id: 'bakery', set, slot: 0, full: true, confirm: false, lock: 0 }); step(2);
    mainBtn(); confirmYes(); step(6); const r = { card: navBought?.party === c, coins: save.coins, n: setCount(c) }; undo(); return r;
  });
  check('a Premium set bought all at once opens its own card', prem.card && prem.coins === 0 && prem.n === 10);
  check('no page errors', errors.length === 0, errors.join(' | '));
} finally { await browser.close(); }
console.log(fail ? `Buy all FAILED: ${fail} of ${pass + fail}` : `Buy all passed: ${pass} checks`);
process.exit(fail ? 1 : 0);
