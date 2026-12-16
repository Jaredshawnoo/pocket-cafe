// node tools/test/gates.mjs index.html
// All 13 shops open in one line: the first five, then the eight kitchens after Burger Bar.
// Each needs coins and 9 stars in the shop before it. Whatever is open stays open.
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
  await page.waitForFunction("typeof starGate==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const out = {};
    const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
    const tapCard = id => { const ids = streetIds(), at = townPos(ids.indexOf(id)); street.x = street.to = street.x + at.x - 500; const q = townPos(ids.indexOf(id)); streetTap({ x: q.x, y: q.y + 40 }); step(5); };
    wnShow = false; save.coins = 5000; go('town'); step();
    // Pizza: coins alone are not enough
    out.pizzaNeed = starGate('pizza').need; tapCard('pizza'); out.pizzaLocked = !save.open.pizza && save.coins === 5000;
    for (let i = 0; i < 3; i++) save.levels[i] = 3; out.pizzaNeed2 = starGate('pizza').need;
    tapCard('pizza'); out.pizzaOpen = !!save.open.pizza && save.coins <= 5000 - SHOP_COST.pizza + 50;
    // Taco needs stars in pizza
    out.taco = starGate('taco'); 
    // Sushi Cove comes after Burger Bar, then each kitchen after the one before it
    out.sushiStart = townOpen(5); out.sushi = starGate('district0');
    const c0 = save.coins; openTownShop(1, { x: 500, y: 300 }); out.k1Locked = !townOpen(6) && save.coins === c0;
    ['taco', 'pasta', 'burger'].forEach(id => save.open[id] = true); for (let i = 0; i < 3; i++) levelsOf('burger')[i] = 3;
    save.coins = 9000; openTownShop(0, { x: 500, y: 300 }); out.sushiOpen = townOpen(5) && save.coins <= 9000 - 1600 + 50;
    out.k1 = starGate('district1').need;
    for (let i = 0; i < 3; i++) levelsOf('district0')[i] = 3; openTownShop(1, { x: 500, y: 300 }); out.k1Open = townOpen(6);
    // an old save that played Sushi Cove while it was free keeps it open; one that never did, doesn't
    out.migrate = [moveKitchens({ lv: { district0: { 0: 2 } }, village: {} }).village.buildings?.[5], moveKitchens({ village: {} }).village?.buildings?.[5]];
    save.open.taco = save.open.pasta = save.open.burger = false;
    // the results card says when the next shop can open
    startAny('pizza', 0); go('play'); step(); P.intro = false; P.served = 5; P.coins = 999; P.lost = 0;
    for (let i = 1; i < 3; i++) levelsOf('pizza')[i] = 3; finishLevel(); out.unlock = P.result.unlock;
    // what was already open stays open, even without the stars
    save.levels = {}; out.kept = !!save.open.pizza && townOpen(6);
    go('town'); step(); screen().draw();
    return out;
  });
  assert.equal(r.pizzaNeed, 9);
  assert.equal(r.pizzaLocked, true);
  assert.equal(r.pizzaNeed2, 0);
  assert.equal(r.pizzaOpen, true);
  assert.deepEqual(r.taco, { prev: 'pizza', prevOpen: true, need: 9 });
  assert.equal(r.sushiStart, false);
  assert.deepEqual(r.sushi, { prev: 'burger', prevOpen: false, need: 9 });
  assert.equal(r.k1Locked, true);
  assert.equal(r.sushiOpen, true);
  assert.equal(r.k1, 9);
  assert.equal(r.k1Open, true);
  assert.deepEqual(r.migrate, [true, undefined]);
  assert.match(r.unlock || '', /You can open Taco/);
  assert.equal(r.kept, true);
  assert.deepEqual(errors, []);
  console.log('Shop gates: all 13 shops open in one line, 9 stars each, kitchens after Burger Bar, old saves keep Sushi Cove');
} finally { await browser.close(); }
