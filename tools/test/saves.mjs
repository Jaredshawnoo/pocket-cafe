// node tools/test/saves.mjs index.html
// One-time save fixes run once on old saves and never on new or reset chefs.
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
  await page.waitForFunction("typeof moveDrinkLevels==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const out = {};
    // a brand-new chef: buy bakery music, flags and a town drink level, then reload it
    const key = 'pocketcafe.test.newchef'; localStorage.removeItem(key);
    const s = readChef(key);
    out.flags = [s.menu2, s.up2, s.up3, s.up4];
    s.up.patience = 1; s.up.bunting = 1; s.up[districtId(0) + '_drinkSpeed'] = 2;
    s.album = { district1: [{ t: 'main', choice: 'district1_101', tops: ['district1_34'] }], district5: [{ t: 'main', choice: 'district5_105', tops: ['district5_106', 'district5_31'] }] };
    localStorage.setItem(key, JSON.stringify(s));
    const back = readChef(key);
    out.noFreebies = [back.up.pizza_patience, back.up.taco_bunting, back.up[districtId(0) + '_drinkSpeed']];
    out.photos = [back.album.district1[0].choice, back.album.district1[0].tops.join(), back.album.district5[0].tops.join()];
    // a new-menu photo stays put even if the fix runs again (a chef saved before this fix)
    out.rerun = movePhoto({ t: 'main', choice: 'district1_100', tops: ['district1_102', 'district1_10'] }).tops.join();
    // an old v0.48 save: drink levels move and the dead level is paid back
    const old = normalizeSave({ coins: 10, up: { drinkSpeed: 3, pizza_drinkSpeed: 2, taco_drinkSpeed: 1, [districtId(2) + '_drinkSpeed']: 2 } });
    out.old = [old.up.drinkSpeed, old.up.pizza_drinkSpeed, old.up.taco_drinkSpeed, old.up[districtId(2) + '_drinkSpeed'], old.coins];
    const again = normalizeSave(old); out.once = [again.up.drinkSpeed, again.coins];
    // presses: 3, then 2, then 1
    startAny('pizza', 1); out.presses = [0, 1, 2].map(v => { save.up.pizza_drinkSpeed = v; return PRESSES(); });
    localStorage.removeItem(key);
    return out;
  });
  assert.deepEqual(r.flags, [1, 1, 1, 1]);
  assert.deepEqual(r.noFreebies, [undefined, undefined, 2]);
  assert.deepEqual(r.photos, ['district1_101', 'district1_34', 'district5_106,district5_31']);
  assert.equal(r.rerun, 'district1_102,district1_10');
  const refund = await page.evaluate(() => coinCost(120));
  assert.deepEqual(r.old, [2, 1, 1, 2, 10 + 2 * refund]);
  assert.deepEqual(r.once, [2, 10 + 2 * refund]);
  assert.deepEqual(r.presses, [3, 2, 1]);
  assert.deepEqual(errors, []);
  console.log(`Saves passed: new chefs skip the one-time fixes, album photos stay, drink levels move once with ${2 * refund} coins back`);
} finally { await browser.close(); }
