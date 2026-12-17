// node tools/test/wardrobe.mjs <html>
// The chef wardrobe (src/zs_wardrobe.js), by real taps where a player would tap:
//   1. the item table: unique ids, every slot has a free starter, prices 150-2,500 coins (prestige pieces earned, never sold)
//   2. an old save (hat, pattern and apron numbers only) loads wearing the same outfit, owning it, and Wear it keeps the old numbers
//   3. the wardrobe: seven tabs, only owned items, nothing saved before Wear it, Wear it saves the look on the chef's profile
//   4. the Shop's Chef tab: try on, Buy (coins only), owned stays owned after a reload, no double buy, not enough coins,
//      a Chef Level lock, a sticker lock, a prestige piece earned by its feat and never bought, Wear it puts on only what's owned
//   5. Kids mode: the prestige pieces hidden, level locks on Kids mode's own scale, dressing up works, no name on the chef screen
//   6. Save & Sync: bought items and the look travel to a second device on the family key (the pretend cloud), and a new
//      look alone queues a backup
//   7. Change name from the chef screen: the name card, "Waffle7 waits for a grown-up" on the panel, "Grown-up: say yes"
//      opens the gate and Family Settings at the name; the leaderboard has no name button
// Never touches the live relay or leaderboard (the pretend cloud only).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
let checks = 0; const ok = (c, msg) => { assert.ok(c, msg); checks++; }, eq = (a, b, msg) => { assert.deepEqual(a, b, msg); checks++; };
// An old chef: a cat in the bow (hat 2), the orange fabric (apron 3) and dots (pattern 2).
const OLD_PROF = { cur: 0, list: [{ id: 0, kind: 'cat', col: '#cfcfd8', hat: 2, apron: 3, pattern: 2 }] };
async function device({ prof = null, test = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 625 } });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  // Seed storage once, after a first load, then load again. (An init script that touches localStorage at the start of a
  // reloaded file:// page can get a fresh, empty storage area and seed it again: see savesync.mjs.)
  await page.goto(url);
  await page.evaluate(([prof, test]) => {
    if (test) localStorage.setItem('pocketcafe.synctest', '1');
    localStorage.setItem('pocketcafe.whatsnew', 'v9');
    if (prof) { localStorage.setItem('pocketcafe.profiles', JSON.stringify(prof)); localStorage.setItem('pocketcafe.v1', JSON.stringify({ coins: 0, open: { bakery: true }, levels: { 0: 3 } })); }
  }, [prof, test]);
  await page.reload();
  await page.waitForFunction("typeof screens!=='undefined' && screens.wardrobe && typeof WARD==='object'", null, { polling: 50 });
  await page.evaluate(() => { wnShow = false; S().reduceMotion = true; window.TAP = (q) => { const p = toScreen(q.x, q.y); return p; }; });
  return page;
}
// a real tap at stage (x, y)
const tap = async (page, q) => { const p = await page.evaluate(q => toScreen(q.x, q.y), q); await page.mouse.click(p.x, p.y); await page.waitForTimeout(90); };
const go = async (page, id, js = '') => { await page.evaluate(([id, js]) => { trans = null; navCard = null; navBought = null; if (typeof lvCard !== 'undefined') lvCard = null; eval(js); go(id); }, [id, js]); await page.waitForTimeout(700); };
const tile = (page, mode, id) => page.evaluate(([mode, id]) => { const t = wardGrid(mode).tiles.find(q => q.it.id === id); return t ? { x: t.x, y: t.y } : null; }, [mode, id]);
const tabTo = async (page, i) => tap(page, await page.evaluate(i => ({ x: wardTabX(i), y: wardTabY() }), i));
const action = (page, mode) => page.evaluate(mode => wardAction(mode), mode);
// find an item's tile, turning the grid's pages if it isn't on this one
async function findTile(page, mode, tab, id) {
  await tabTo(page, tab);
  for (let n = 0; n < 4; n++) {
    const t = await tile(page, mode, id); if (t) return t;
    const more = await page.evaluate(mode => wardGrid(mode).more, mode); if (!more) return null; await tap(page, more);
  }
  return null;
}
try {
  /* 1. the table */
  { const P = await device();
    const r = await P.evaluate(() => ({ n: WARD.length, ids: new Set(WARD.map(i => i.id)).size, slots: Object.keys(WARD_KEY),
      starters: Object.keys(WARD_KEY).every(s => WARD.some(i => i.slot === s && !i.price && !i.gate)),
      prices: WARD.filter(i => i.price).map(i => i.price), pre: WARD.filter(i => i.gate?.pre).map(i => [i.id, i.price, i.gate.pre]),
      gated: WARD.filter(i => i.gate && !i.gate.pre).length, tabs: WARD_TABS.map(t => t.name), covered: Object.keys(WARD_KEY).every(s => WARD_TABS.some(t => t.slots.includes(s))) }));
    eq(r.ids, r.n, 'every item id is unique');
    ok(r.starters, 'every slot has a free starter');
    ok(r.prices.every(p => p >= 150 && p <= 2500), 'prices 150 to 2,500 coins');
    eq(r.pre, [['tiara', 0, 'crystal'], ['diamondspecs', 0, 'diamond'], ['platmedal', 0, 'platinum']], 'one earned piece per prestige set, never sold');
    ok(r.gated >= 5, 'a few specials open by Chef Level or a sticker');
    eq(r.tabs, ['Hats', 'Face', 'Neck', 'Outfit', 'Colours', 'Hold', 'Card'], 'seven tabs');
    ok(r.covered, 'every slot is on a tab');
    await P.context().close(); }

  /* 2. an old save */
  const A = await device({ prof: OLD_PROF });
  { const r = await A.evaluate(() => { const L = lookOf(PROF.list[PROF.cur]); return { L, owned: ['bow', 'fab3', 'dots'].every(id => wardOwns(WARD_BY[id])) }; });
    eq([r.L.kind, r.L.hat, r.L.fab, r.L.body, r.L.col, r.L.face, r.L.neck, r.L.held, r.L.card], ['cat', 'bow', 'fab3', 'dots', '#cfcfd8', 'noface', 'noneck', 'nohold', 'cardPlain'], "an old save's outfit maps across");
    ok(r.owned, 'and is owned'); }
  await go(A, 'wardrobe');
  { const r = await A.evaluate(() => ({ worn: WARD.filter(it => wearsIt(WD.draft, it)).map(it => it.id).sort(), act: wardAction('wardrobe').kind }));
    eq(r.worn, ['blushPink', 'bow', 'cardPlain', 'dots', 'fab3', 'fur1', 'noface', 'nohold', 'noneck'], 'the wardrobe shows it worn'); eq(r.act, 'worn', 'nothing to wear yet'); }

  /* 3. the wardrobe: only owned items, nothing saved before Wear it */
  { const shown = await A.evaluate(() => { WD.tab = 0; return wardItems('wardrobe').map(i => i.id); });
    eq(shown, ['toque', 'beanie', 'bow', 'flower', 'nohat', 'toShop'], 'only owned hats, then Get more'); }
  const prof0 = await A.evaluate(() => localStorage.getItem('pocketcafe.profiles'));
  await tap(A, await findTile(A, 'wardrobe', 0, 'beanie'));
  await tap(A, await findTile(A, 'wardrobe', 1, 'glasses'));
  await tap(A, await findTile(A, 'wardrobe', 4, 'furPink'));
  ok(await A.evaluate(() => WD.draft.hat === 'beanie' && WD.draft.face === 'glasses' && WD.draft.col === '#ffbfcf'), 'the preview wears what was tapped');
  eq(await A.evaluate(() => localStorage.getItem('pocketcafe.profiles')), prof0, 'nothing saved before Wear it');
  // leaving without Wear it keeps the old look
  await A.evaluate(() => hudButtons().find(b => b.id === 'back').tap()); await A.waitForTimeout(700);
  eq(await A.evaluate(() => [screenName, localStorage.getItem('pocketcafe.profiles')]), ['chefs', prof0], 'Back keeps the old look');
  // the chef screen's Dress up, then Wear it
  await tap(A, await A.evaluate(() => cpDress())); await A.waitForTimeout(700);
  eq(await A.evaluate(() => screenName), 'wardrobe', 'Dress up opens the wardrobe');
  await tap(A, await findTile(A, 'wardrobe', 0, 'beanie'));
  await tap(A, await findTile(A, 'wardrobe', 3, 'stripes'));
  eq((await action(A, 'wardrobe')).kind, 'wear', 'Wear it is ready');
  await tap(A, await action(A, 'wardrobe')); await A.waitForTimeout(700);
  { const r = await A.evaluate(() => ({ s: screenName, p: JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0] }));
    eq(r.s, 'chefs', 'Wear it goes back to the chef screen');
    eq([r.p.wh, r.p.wo, r.p.wc, r.p.hat, r.p.pattern, r.p.apron, r.p.kind], ['beanie', 'stripes', 'fab3', 1, 1, 3, 'cat'], 'the look is saved, with the old numbers kept for older games'); }

  /* 4. the Shop's Chef tab */
  await A.evaluate(() => { save.coins = 1000; persist(); backTo = 'title'; shopTab = 0; });
  await go(A, 'shop');
  await tap(A, await A.evaluate(() => ({ x: shopTabX(SHOP_TABS.find(t => t[0] === 4)), y: headerY })));
  eq(await A.evaluate(() => shopTab), 4, 'the Chef tab opens by a tap');
  { const t = await findTile(A, 'shop', 0, 'partyhat'); await tap(A, t); }
  { const r = await A.evaluate(() => ({ hat: WD.draft.hat, act: wardAction('shop'), prof: JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0].wh, coins: save.coins }));
    eq([r.hat, r.act.kind, r.act.price, r.prof, r.coins], ['partyhat', 'buy', 300, 'beanie', 1000], 'tried on, priced, nothing bought or worn yet'); }
  await tap(A, await action(A, 'shop'));
  { const r = await A.evaluate(() => ({ coins: save.coins, ward: save.ward, act: wardAction('shop').kind, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).ward }));
    eq([r.coins, r.ward, r.act, r.stored], [700, ['partyhat'], 'wear', ['partyhat']], 'Buy takes 300 coins and the hat is owned'); }
  // a second tap can't buy it again
  await tap(A, await action(A, 'shop'));
  eq(await A.evaluate(() => [save.coins, save.ward.length]), [700, 1], 'no double buy');
  // not enough coins: nothing happens but a gentle note
  { await tap(A, await findTile(A, 'shop', 3, 'coat'));
    const a = await action(A, 'shop'); eq([a.kind, a.label], ['short', '500 more coins'], 'not enough coins says how many more');
    await tap(A, a); eq(await A.evaluate(() => [save.coins, save.ward.includes('coat')]), [700, false], 'and buys nothing'); }
  // a Chef Level lock and a sticker lock
  { await tap(A, await findTile(A, 'shop', 0, 'crown'));
    const a = await action(A, 'shop'); eq([a.kind, a.label], ['locked', 'Opens at Lv 30'], 'the gold crown opens at Lv 30');
    await A.evaluate(() => { save.coins = 99999; }); await tap(A, a);
    eq(await A.evaluate(() => save.ward.includes('crown')), false, 'a locked item is not sold');
    await tap(A, await findTile(A, 'shop', 0, 'beret'));
    eq((await action(A, 'shop')).label, 'Serve a food critic', 'the beret needs its sticker');
    await A.evaluate(() => { save.stickers.critic = 1; });
    eq((await action(A, 'shop')).kind, 'buy', 'and opens with it');
    await A.evaluate(() => { save.coins = 700; }); }
  // a prestige piece: earned by its feat, never sold, then owned for good
  { const r0 = await A.evaluate(() => ({ owns: wardOwns(WARD_BY.tiara), open: wardOpen(WARD_BY.tiara), shown: wardShown(WARD_BY.tiara) }));
    eq(r0, { owns: false, open: false, shown: true }, 'the Crystal tiara shows its rule and is not for sale');
    await tap(A, await findTile(A, 'shop', 0, 'tiara')); eq((await action(A, 'shop')).label, 'Open the Crystal set', 'it says how to earn it');
    await A.evaluate(() => { save.chal = Object.fromEntries(allShops().map(id => [id, 25])); });
    await go(A, 'wardrobe'); // the wardrobe keeps an earned piece in the save
    eq(await A.evaluate(() => [wardOwns(WARD_BY.tiara), save.ward.includes('tiara'), save.coins]), [true, true, 700], 'earned by the feat, no coins taken, kept in the save'); }
  // Wear it in the Shop puts on what's owned, and anything only tried on goes back
  await A.evaluate(() => { backTo = 'title'; shopTab = 4; }); await go(A, 'shop');
  await tap(A, await findTile(A, 'shop', 0, 'partyhat'));
  await tap(A, await findTile(A, 'shop', 2, 'pearls')); // not owned: only tried on
  await tap(A, await findTile(A, 'shop', 0, 'partyhat')); // the button is for the last tapped item: owned, so Wear it
  eq((await action(A, 'shop')).kind, 'wear', 'Wear it for an owned item');
  await tap(A, await action(A, 'shop'));
  { const p = await A.evaluate(() => JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0]); eq([p.wh, p.wn], ['partyhat', 'noneck'], 'only the owned party hat is put on'); }
  // owned stays owned after a reload
  await A.reload(); await A.waitForFunction("typeof WARD==='object'");
  eq(await A.evaluate(() => [wardOwns(WARD_BY.partyhat), wardOwns(WARD_BY.tiara), lookOf(PROF.list[PROF.cur]).hat, save.coins]), [true, true, 'partyhat', 700], 'owned and worn after a reload');

  /* 5. Kids mode */
  await A.evaluate(() => { wnShow = false; PROF.list[PROF.cur].kids = true; saveProfiles(); });
  { const r = await A.evaluate(() => ({ tiara: wardShown(WARD_BY.tiara), specs: wardShown(WARD_BY.diamondspecs), lv: [chefLevel(), lvStars(15)], medal: wardOpen(WARD_BY.medal) }));
    eq([r.tiara, r.specs], [true, false], 'Kids mode hides prestige pieces not yet earned (an earned one stays)');
    ok(r.lv[1] < 120, 'level locks on Kids mode\'s own scale'); }
  await go(A, 'chefs');
  { const r = await A.evaluate(() => { const T0 = []; const t0 = txt; txt = function (s) { T0.push(String(s)); return t0.apply(this, arguments); }; try { screens.chefs.draw(); } finally { txt = t0; } return { said: T0.join('|') }; });
    ok(!/Leaderboard name|Change name|Pick a name/.test(r.said), 'no name on the Kids chef screen'); ok(/Dress up/.test(r.said), 'dressing up stays'); }
  await tap(A, await A.evaluate(() => cpName()));
  eq(await A.evaluate(() => document.getElementById('uname').classList.contains('hidden')), true, 'no name card in Kids mode');
  await tap(A, await A.evaluate(() => cpDress())); await A.waitForTimeout(700);
  await tap(A, await findTile(A, 'wardrobe', 0, 'tiara')); await tap(A, await action(A, 'wardrobe')); await A.waitForTimeout(700);
  eq(await A.evaluate(() => lookOf(PROF.list[PROF.cur]).hat), 'tiara', 'a Kids chef dresses up');
  await A.evaluate(() => { PROF.list[PROF.cur].kids = false; saveProfiles(); });

  /* 6. Save & Sync */
  const key = await A.evaluate(() => makeFamilyKey());
  await A.evaluate(k => syncUseKey(k), key);
  eq(await A.evaluate(async () => { const r = await syncBackUp(); await syncQ; return r; }), 'synced', 'backed up');
  const v1 = await A.evaluate(() => chefLink().base);
  // a new look alone counts as a change
  await go(A, 'wardrobe'); await tap(A, await findTile(A, 'wardrobe', 0, 'partyhat')); await tap(A, await findTile(A, 'wardrobe', 4, 'fab0')); await tap(A, await action(A, 'wardrobe'));
  await A.waitForFunction(v => chefLink().base > v && syncState() === 'synced', v1, { polling: 100, timeout: 8000 });
  ok(true, 'a new look alone is backed up'); checks--;
  const B = await device();
  { const j = await A.evaluate(() => SY.cloud.export()); await B.evaluate(j => SY.cloud.import(j), j); }
  await B.evaluate(k => syncUseKey(k), key);
  const slot = await B.evaluate(async () => (await syncLoadList())[0].slot);
  eq(await B.evaluate(async s => syncContinue(s), slot), 'added', 'the café arrives on the second device');
  { const r = await B.evaluate(() => ({ L: lookOf(PROF.list[PROF.cur]), owns: ['partyhat', 'tiara'].map(id => wardOwns(WARD_BY[id])), ward: save.ward, coins: save.coins }));
    eq([r.L.kind, r.L.hat, r.L.fab, r.L.body], ['cat', 'partyhat', 'fab0', 'stripes'], 'the look travels');
    eq(r.owns, [true, true], 'bought and earned items travel'); eq(r.coins, 700, 'coins travel as they are'); }
  await B.context().close();

  /* 7. Change name from the chef screen */
  await go(A, 'chefs');
  await tap(A, await A.evaluate(() => cpName()));
  ok(await A.evaluate(() => !document.getElementById('uname').classList.contains('hidden')), 'Pick a name opens the name card');
  await A.fill('#unInput', 'Waffle7'); await A.click('#unSave'); await A.waitForTimeout(150);
  { const r = await A.evaluate(() => ({ want: unameOf().want, ask: !document.getElementById('unAsk').classList.contains('hidden'), msg: unMsg.textContent }));
    eq([r.want, r.ask], ['Waffle7', true], 'the name waits, with "Grown-up: say yes"'); }
  { const said = await A.evaluate(() => { const T0 = []; const t0 = txt; txt = function (s) { T0.push(String(s)); return t0.apply(this, arguments); }; try { screens.chefs.draw(); } finally { txt = t0; } return T0.join(' '); });
    ok(/Waffle7 waits for a\s+grown-up/.test(said), '"Waffle7 waits for a grown-up" on the panel'); ok(/Chef ####/.test(said), 'the board shows "Chef ####" until then'); ok(/Change name/.test(said), 'the button says Change name'); }
  await A.click('#unAsk');
  ok(await A.evaluate(() => !gateEl.classList.contains('hidden')), '"Grown-up: say yes" opens the parent gate');
  { const n = String(await A.evaluate(() => gateNum)); for (const d of n) await A.click(`#keys button:text-is("${d}")`); }
  await A.waitForTimeout(300);
  ok(await A.evaluate(() => !document.getElementById('parent').classList.contains('hidden') && !nameEls.nameBox.classList.contains('hidden') && /Waffle7 \(waiting\)/.test(nameEls.nameLine.textContent)), 'Family Settings opens at the name');
  await A.evaluate(() => { document.getElementById('parent').classList.add('hidden'); });
  // the leaderboard has no name button (Jared, Dec 17): the chef screen is the only place to pick or change it
  await A.evaluate(() => { document.getElementById('uname').classList.add('hidden'); ranks.from = 'chefs'; }); await go(A, 'board');
  await tap(A, { x: 202, y: 535 });
  ok(await A.evaluate(() => document.getElementById('uname').classList.contains('hidden')), 'no name button on the leaderboard');
  await A.context().close();
} catch (e) { console.error(e); process.exitCode = 1; }
await browser.close();
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : 'page errors []');
if (errors.length) process.exitCode = 1;
if (!process.exitCode) console.log(`wardrobe: ${checks} checks passed (table, old save, wardrobe and Wear it, Shop buying and locks, prestige earned, Kids mode, Save & Sync, Change name from the chef screen)`);
