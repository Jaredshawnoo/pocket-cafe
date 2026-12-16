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
    const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
    wnShow = false; save.mode = 'relaxed'; save.coins = 1000;
    // stickers: one to open each bought kitchen, one to finish each kitchen's 10 levels
    out.count = STICKERS.filter(s => /^(open|champ)_district/.test(s.id)).length;
    // kitchens open in line after Burger Bar, each with 9 stars in the shop before it
    save.coins = 20000; SHOP_LIST.forEach(id => save.open[id] = true);
    const stars = id => { for (let k = 0; k < 3; k++) levelsOf(id)[k] = 3; };
    stars('burger'); openTownShop(0, { x: 500, y: 300 }); stars('district0'); openTownShop(1, { x: 500, y: 300 }); stars('district1'); openTownShop(2, { x: 500, y: 300 });
    out.open = [!!save.stickers.open_district0, !!save.stickers.open_district2, !save.stickers.open_district3];
    for (let k = 0; k < MAIN_N - 1; k++) levelsOf('district2')[k] = 2;
    startAny('district2', MAIN_N - 1); go('play'); step(); P.intro = false; P.served = 3; P.coins = 60; finishLevel();
    out.champ = !!save.stickers.champ_district2;
    // chef ranks count every shop's stars
    const before = totalStars(); levelsOf('district4')[5] = 3; out.ranks = totalStars() - before;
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
    // Chef Challenge opens under each kitchen's card after level 5, as in the first five shops
    save.mode = 'normal'; for (let k = 0; k < 5; k++) levelsOf('district2')[k] = 2;
    go('town'); for (let i = 0; i < 30; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); }
    const ids = streetIds();
    const at = townPos(ids.indexOf('district2')); street.x = street.to = at.x - 500;
    const q2 = townPos(ids.indexOf('district2')); streetTap({ x: q2.x, y: q2.y + 216 });
    for (let i = 0; i < 30; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); }
    out.chal = [screenName, P.chal?.shop, P.lvl];
    P.intro = false; P.served = 9; P.lost = 3; step(80); out.best = save.chal?.district2;
    const b = resultButtons().find(b => b.id === 'map'); screen().down({ s: { x: b.x, y: b.y } });
    for (let i = 0; i < 30; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); }
    out.back = screenName;
    // Team Cook and Kitchen Clash: the kitchens are on pages after the first five shops
    out.duo = duoPages().flat().length;
    out.team = TOWN_IDS.map(d => { startTeam(d, 'big'); return P.shop === d && P.queue.length === 12; }).every(Boolean);
    out.clash = TOWN_IDS.map(d => { duoShop = d; screenName = 'battle'; startBattle(false); BATTLE.state = 'play';
      for (let i = 0; i < 40; i++) { T += .05; screens.battle.update(.05); } screens.battle.draw();
      const ok = BATTLE.halves.every(h => h.P.shop === d && h.P.chal); quitBattle('duo'); step(); return ok; }).every(Boolean);
    duoShop = 'district3'; go('online'); step(); out.online = duoShop;
    return out;
  });
  assert.equal(r.count, 16);
  assert.deepEqual(r.open, [true, true, true]);
  assert.equal(r.champ, true);
  assert.equal(r.ranks, 3);
  assert.equal(r.records, true);
  assert.equal(r.free, 13);
  assert.equal(r.tabs, 13);
  assert.deepEqual(r.practice, [1, 1, 1, 1, 1, 1]);
  assert.deepEqual(r.chal, ['play', 'district2', 15]); // the highest open level, now past the 15 main levels
  assert.equal(r.best, 9);
  assert.equal(r.back, 'town');
  assert.equal(r.duo, 13);
  assert.equal(r.team, true);
  assert.equal(r.clash, true);
  assert.equal(r.online, 'bakery');
  assert.deepEqual(errors, []);
  console.log('Food Street on equal footing: open and champion stickers, ranks count kitchen stars, kitchen records page, Free Kitchen in all 13 shops, recipe book and practice for every kitchen, Chef Challenge in the kitchens, Team Cook and Kitchen Clash in every kitchen');
} finally { await browser.close(); }
