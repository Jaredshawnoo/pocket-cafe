// node tools/test/gates.mjs index.html
// Opening a shop takes coins and stars: 9 stars in the shop before it for the first five shops,
// 6 stars in the kitchen before it for the Food Street kitchens. Whatever is open stays open.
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
    // Kitchens go in order: Sundae Bay needs 6 stars in Sushi Cove, Sunrise Diner needs Sundae Bay open
    out.k1 = starGate('district1').need; out.k2 = starGate('district2').prevOpen;
    const c0 = save.coins; openTownShop(2, { x: 500, y: 300 }); out.k2Locked = !townOpen(7) && save.coins === c0;
    levelsOf('district0')[0] = levelsOf('district0')[1] = 3; openTownShop(1, { x: 500, y: 300 }); out.k1Open = townOpen(6);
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
  assert.equal(r.k1, 6);
  assert.equal(r.k2, false);
  assert.equal(r.k2Locked, true);
  assert.equal(r.k1Open, true);
  assert.match(r.unlock || '', /You can open Taco/);
  assert.equal(r.kept, true);
  assert.deepEqual(errors, []);
  console.log('Shop gates: 9 stars to open the next shop, 6 for the next kitchen, kitchens in order, open stays open');
} finally { await browser.close(); }
