// node tools/test/perks.mjs index.html
// Each shop's own helpers (Warming lamp, Snack bowl, Order bell, Lucky cat) work in play,
// only in the shop that bought them, and never in Chef Challenge or battles.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  await page.waitForFunction("typeof startAny==='function' && typeof perk==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const out = {};
    save.mode = 'normal'; save.open.pizza = true;
    const burnIn = shop => { startAny(shop, 2); return BURN(); };
    const base = burnIn('pizza');
    save.up.pizza_warmer = 2;
    out.burn = [base, burnIn('pizza'), burnIn('bakery'), burnIn(districtId(3))].map(v => +v.toFixed(2));
    save.up[districtId(3) + '_warmer'] = 1; out.distBurn = +(burnIn(districtId(3)) / base).toFixed(2);
    // Order bell
    startAny('taco', 1); out.combo0 = comboWindow(); save.up.taco_bell = 2; out.combo2 = comboWindow();
    // Snack bowl in a town kitchen: a guest about to give up gets 40% patience back, once
    const d = districtId(5); save.up[d + '_snack'] = 1; startAny(d, 1); P.intro = false;
    const c = { state: 'wait', t: 0, pat: 1, patMax: 20, mood: 'idle', blink: 0, blinkT: 9, sq: new Spring(1), hop: 1, x: 500, y: 300, r: 64, items: [{}] };
    P.slots = [c, null, null]; updateCustomers(0.1); out.snack = [c.snacked, +c.pat.toFixed(1)];
    c.pat = 1; updateCustomers(0.1); out.snackOnce = +c.pat.toFixed(1);
    // Lucky cat: pays double when the luck roll lands
    const pay = (shop, lucky) => {
      startAny(shop, 1); P.intro = false; P.lastPay = -99;
      const g = { ...c, state: 'wait', pat: 20, items: P.queue[0].items.map(it => ({ ...it, done: true })), slot: 0 };
      P.slots = [g, null, null]; const rnd0 = Math.random; Math.random = () => (lucky ? 0 : 0.99);
      // points, not coins: coins are the shift's points x payK() rounded once, so 16.4 shows 16 and 32.8 shows 33
      const before = P.score || 0; try { payCustomer(g); } finally { Math.random = rnd0; } return +((P.score || 0) - before).toFixed(3);
    };
    // (each pay() starts the level again, so the same first order is wanted every time: orders are random since Dec 19)
    save.up.pizza_lucky = 1; ordersFixed++; out.lucky = [pay('pizza', false), pay('pizza', true), pay('taco', true), pay('taco', false)]; ordersFixed--;
    // Off in Chef Challenge and battles
    startAny('pizza', 2); P.chal = { shop: 'pizza' }; out.chal = [perk('warmer'), perk('lucky'), +(BURN() / base).toFixed(2)];
    // Old saves: a shop with nothing bought reads 0 for every new helper
    out.fresh = GUEST_UPS.map(k => upLv(k, 'burger'));
    return out;
  });
  assert.deepEqual(r.burn.slice(1), [+(r.burn[0] * 1.8).toFixed(2), r.burn[0], r.burn[0]], 'Warming lamp only in the shop that bought it: ' + r.burn);
  assert.equal(r.distBurn, 1.4);
  assert.deepEqual([r.combo0, r.combo2], [8, 12]);
  assert.deepEqual(r.snack, [true, 8.9]); assert.equal(r.snackOnce, 0.9);
  assert.equal(r.lucky[1], r.lucky[0] * 2, 'Lucky cat doubles: ' + r.lucky); assert.equal(r.lucky[2], r.lucky[3], 'no Lucky cat in the taco shop');
  assert.deepEqual(r.chal, [0, 0, 1]);
  assert.deepEqual(r.fresh, [0, 0, 0, 0]);
  assert.deepEqual(errors, []);
  console.log(`Helpers passed: lamp ×1.8 burn time (${r.burn[0]}s → ${r.burn[1]}s), bell 8s → 12s combos, snack +40% once, lucky ${r.lucky[0]} → ${r.lucky[1]} coins, all off in challenges`);
} finally { await browser.close(); }
