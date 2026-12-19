// node tools/test/town-ups.mjs index.html
// Food Street kitchens use the same upgrade screen as the first five shops.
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
  await page.waitForFunction("typeof openTownUps==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const out = {};
    const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); screen().update?.(.05); } screen().draw?.(); };
    wnShow = false; save.coins = 5000; villageWrite({ ...village(), buildings: { ...village().buildings, 9: true } }); // Wok Express open, as when a player reaches its page
    districtReturn = 4; go('plaza'); step();
    openTownUps(4); step();
    const d = districtId(4);
    out.open = [screenName, mkShop, townUps === d];
    // same card list as a first-five shop: kitchen, guests, decor, makeover
    out.tabs = [0, 3, 1, 2].map(t => UPS.filter(u => u.shop === d && u.tab === t).length);
    out.pizzaTabs = [0, 3, 1, 2].map(t => UPS.filter(u => u.shop === 'pizza' && u.tab === t).length);
    out.cold = UPS.some(u => u.shop === districtId(1) && u.base === 'warmer');
    // tap the first Guests card (Comfy music) and buy it
    shopTab = 3; step(2); const c = shopPos(0); screens.shop.down({ s: { x: c.x, y: c.y } }); step(10);
    // "Are you sure?" first; Buy buys it, with no card after
    if (!buyAsk) throw Error('no "are you sure?" card'); step(30); screens.shop.down({ s: buyAskTargets()[1] }); step(4);
    if (navBought || buyAsk) throw Error('a card after buying');
    out.bought = [upLv('patience', d), upLv('patience', districtId(5)), upLv('patience', 'pizza'), save.coins];
    // pills for the five shops are hidden; their upgrades aren't on this screen
    out.pill = mkPillAt({ x: 500, y: sectionY });
    // Decor tab -> Colours (My Café, Decor, Colours for this kitchen) -> back returns here
    shopTab = 1; step(2); screens.shop.down({ s: { x: DECOR_ROW[0][0], y: 563 } }); step();
    out.studio = [screenName, myCafe.shop, mySection()];
    hudButtons().find(b => b.id === 'back').tap(); step(); // the round Back button
    out.back = [screenName, mkShop];
    // back button goes to the kitchen's levels page
    hudButtons().find(b => b.id === 'back').tap(); step(40);
    out.home = [screenName, plaza.page, plaza.shop, townUps];
    // the five-shop upgrade screen is unchanged afterwards
    curShop = 'bakery'; go('shop'); step();
    out.main = [mkShop, townUps, tabUps().every(u => !u.town)];
    // town drinks now have three levels like the first five shops; a maxed old save keeps one press
    const old = normalizeSave({ coins: 1, up: { [districtId(2) + '_drinkSpeed']: 2, [districtId(3) + '_drinkSpeed']: 1 } });
    out.drinks = [old.up[districtId(2) + '_drinkSpeed'], old.up[districtId(3) + '_drinkSpeed']];
    return out;
  });
  assert.deepEqual(r.open, ['shop', 'district4', true]);
  // Kitchen: 4 machines, warming lamp, prep tray, holding shelf; Guests: 5 + ticket rail
  assert.deepEqual(r.tabs, [7, 6, 6, 1]); assert.deepEqual(r.pizzaTabs, [7, 6, 6, 1]); assert.equal(r.cold, false);
  assert.deepEqual(r.bought.slice(0, 3), [1, 0, 0]); assert(r.bought[3] <= 4810, 'paid 200 coins (a first-upgrade sticker can add a few back)');
  assert.equal(r.pill, null);
  assert.deepEqual(r.studio, ['mycafe', 'district4', 'colours']); assert.deepEqual(r.back, ['shop', 'district4']);
  assert.deepEqual(r.home, ['plaza', 'levels', 4, null]);
  assert.deepEqual(r.main, ['bakery', null, true]);
  assert.deepEqual(r.drinks, [2, 1]); // old town top level (1 press) stays the top level
  assert.deepEqual(errors, []);
  console.log('Town upgrades passed: same cards and tabs as the first five shops, buying, Colours round trip, back to levels, old town drinks keep their top level');
} finally { await browser.close(); }
