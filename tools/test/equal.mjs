// node tools/test/equal.mjs index.html
// The eight Food Street kitchens get what the first five shops have.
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
  await page.waitForFunction("typeof townStickers==='function'", null, { polling: 50 });
  const r = await page.evaluate(() => {
    const out = {};
    const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); screen().update?.(.05); } };
    wnShow = false; save.mode = 'relaxed'; save.coins = 1000;
    // stickers: one to open each bought kitchen, one to finish each kitchen's 10 levels
    out.count = STICKERS.filter(s => /^(open|champ)_district/.test(s.id)).length;
    openTownShop(2, { x: 500, y: 300 }); out.open = [!!save.stickers.open_district2, !save.stickers.open_district0];
    for (let k = 0; k < 9; k++) levelsOf('district2')[k] = 2;
    startAny('district2', 9); go('play'); step(); P.intro = false; P.served = 3; P.coins = 60; finishLevel();
    out.champ = !!save.stickers.champ_district2;
    // chef ranks count every shop's stars
    const before = totalStars(); levelsOf('district4')[0] = 3; out.ranks = totalStars() - before;
    // Chef records has a page for the kitchens
    go('book'); step(); stkPage = stkPages() - 1; screen().draw(); out.records = recordsPage();
    // Free Kitchen shows every shop; Kids mode keeps the first five
    townFree = true; out.free = streetIds().length;
    for (const d of TOWN_IDS) { startFree(d); for (let i = 0; i < 60; i++) { T += .05; screens.play.update(.05); } screens.play.draw(); if (!P.free || P.shop !== d || !P.slots.some(Boolean)) throw Error('free ' + d); }
    townFree = false;
    // The recipe book has a tab for every kitchen, and practice works there
    out.tabs = bookTabs().length;
    recipeBook.shop = 'district5'; out.practice = recipes('district5').map((r, p) => {
      recipeBook.page = p; startPractice(); go('play'); step(20);
      for (let k = 0; k < 400 && !P.served; k++) { const sg = practiceStep(); if (sg) screens.play.targets().find(t => t.id === sg.id)?.tap(); step(3); }
      return P.served;
    });
    go('recipes'); step(); screen().draw();
    return out;
  });
  assert.equal(r.count, 15);
  assert.deepEqual(r.open, [true, true]);
  assert.equal(r.champ, true);
  assert.equal(r.ranks, 3);
  assert.equal(r.records, true);
  assert.equal(r.free, 13);
  assert.equal(r.tabs, 13);
  assert.deepEqual(r.practice, [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(errors, []);
  console.log('Food Street on equal footing: open and champion stickers, ranks count kitchen stars, kitchen records page, Free Kitchen in all 13 shops, recipe book and practice for every kitchen');
} finally { await browser.close(); }
