// node tools/test/wardrobe.mjs <html>
// The chef wardrobe (src/zs_wardrobe.js), by real taps where a player would tap:
//   1. the item table: unique ids, every slot has a free starter, prices 150-2,500 coins (prestige pieces earned, never sold)
//   2. an old save (hat, pattern and apron numbers only) loads wearing the same outfit, owning it, and Wear it keeps the old numbers
//   3. the wardrobe: four tabs, only owned items, nothing saved before Wear it, Wear it saves the look on the chef's profile
//   4. the Shop's Chef tab: try on, Buy (coins only), owned stays owned after a reload, no double buy, not enough coins,
//      a Chef Level lock, a sticker lock, a prestige piece earned by its feat and never bought, Wear it puts on only what's owned
//   5. Kids mode: the prestige pieces hidden, level locks on Kids mode's own scale, dressing up works, no name on the chef screen
//   6. Save & Sync: bought items and the look travel to a second device on the family key (the pretend cloud), and a new
//      look alone queues a backup
//   8. a real v0.86 save loads cleanly: the wardrobe empty but for the starters, nothing written, no recovery copy
//   7. Change name from the chef screen: the name card, "Waffle7 waits for a grown-up" on the panel, "Grown-up: say yes"
//      opens the gate and Family Settings at the name; the leaderboard has no name button
//   9. Dec 18 (wardrobe UX): every tile names its item with its price, lock rule, Owned or Equipped under it; Lv 29 vs 30;
//      trying on then Back changes nothing; a double tap on Buy charges once and doesn't put it on; not enough coins says
//      so gently; a save that fails takes no coins, gives nothing and shows no success (Buy and Wear it); Get more opens the
//      same Shop tab and Back returns; another Shop tab drops the try-on; glasses and a sticker are separate slots (toque,
//      diamond specs, star sticker and lilac blush together); old looks with a sticker or glasses keep them; looks and
//      items survive a reload and switching chefs
// Never touches the live relay or leaderboard (the pretend cloud only).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href + (process.argv[3] || ''); // e.g. ?chars=pic
const browser = await chromium.launch();
const errors = [];
let checks = 0; const ok = (c, msg) => { assert.ok(c, msg); checks++; }, eq = (a, b, msg) => { assert.deepEqual(a, b, msg); checks++; };
// An old chef: a cat in the bow (hat 2), the orange fabric (apron 3) and dots (pattern 2).
const OLD_PROF = { cur: 0, list: [{ id: 0, kind: 'cat', col: '#cfcfd8', hat: 2, apron: 3, pattern: 2 }] };
async function device({ prof = null, test = true, seed = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 625 } });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  // Seed storage once, after a first load, then load again. (An init script that touches localStorage at the start of a
  // reloaded file:// page can get a fresh, empty storage area and seed it again: see savesync.mjs.)
  await page.goto(url);
  await page.evaluate(([prof, test, seed]) => {
    if (test) localStorage.setItem('pocketcafe.synctest', '1');
    localStorage.setItem('pocketcafe.whatsnew', 'v9');
    if (prof) { localStorage.setItem('pocketcafe.profiles', JSON.stringify(prof)); localStorage.setItem('pocketcafe.v1', JSON.stringify(seed || { coins: 0, open: { bakery: true }, levels: { 0: 3 } })); }
  }, [prof, test, seed]);
  await page.reload();
  await page.waitForFunction("typeof screens!=='undefined' && screens.wardrobe && typeof WARD==='object'", null, { polling: 50 });
  await page.evaluate(() => { wnShow = false; S().reduceMotion = true; window.TAP = (q) => { const p = toScreen(q.x, q.y); return p; }; });
  return page;
}
// a real tap at stage (x, y)
const tap = async (page, q) => { const p = await page.evaluate(q => toScreen(q.x, q.y), q); await page.mouse.click(p.x, p.y); await page.waitForTimeout(90); };
// Buy, then the "Are you sure?" card's Buy (Jared, Dec 19: every purchase asks first)
const buy = async page => { await tap(page, await action(page, 'shop')); ok(await page.evaluate(() => !!buyAsk), 'Buy asks "are you sure?" first'); await page.waitForTimeout(400); await tap(page, await page.evaluate(() => buyAskTargets()[1])); };
const go = async (page, id, js = '') => { await page.evaluate(([id, js]) => { trans = null; navCard = null; navBought = null; if (typeof lvCard !== 'undefined') lvCard = null; eval(js); go(id); }, [id, js]); await page.waitForFunction(id => screenName === id && !trans, id, { polling: 50 }); await page.waitForTimeout(150); };
const tile = (page, mode, id) => page.evaluate(([mode, id]) => { const t = wardGrid(mode).tiles.find(q => q.it.id === id); return t ? { x: t.x, y: t.y } : null; }, [mode, id]);
const tabTo = async (page, i) => tap(page, await page.evaluate(i => ({ x: wardTabX(i), y: wardTabY() }), i));
const action = (page, mode) => page.evaluate(mode => wardAction(mode), mode);
// find an item's tile, turning the grid's pages if it isn't on this one
async function findTile(page, mode, tab, id) {
  await tabTo(page, tab);
  return page.evaluate(([mode, id]) => { const t = wardScrollTo(mode, id); return t ? { x: t.x, y: t.y } : null; }, [mode, id]);
}
try {
  /* 1. the table */
  { const P = await device();
    const r = await P.evaluate(() => ({ n: WARD.length, ids: new Set(WARD.map(i => i.id)).size, slots: Object.keys(WARD_KEY),
      starters: Object.keys(WARD_KEY).every(s => WARD.some(i => i.slot === s && !i.price && !i.gate)),
      prices: WARD.filter(i => i.price).map(i => i.price), pre: WARD.filter(i => i.gate?.pre).map(i => [i.id, i.price, i.gate.pre]), story: WARD.filter(i => i.gate?.story !== undefined).map(i => [i.id, i.price, i.gate.story]),
      gated: WARD.filter(i => i.gate && !i.gate.pre).length, tabs: WARD_TABS.map(t => t.name), covered: Object.keys(WARD_KEY).every(s => WARD_TABS.some(t => t.slots.includes(s))),
      back: ['apron', 'coat', 'sweater', 'overalls', 'fab0', 'fabGold', 'fur0', 'furSilver', 'scarf', 'bandana', 'pearls'].filter(id => WARD_BY[id]),
      slots2: [...new Set(WARD.map(i => i.slot))].sort(), cheek: WARD.filter(i => i.slot === 'cheek').map(i => i.id), face: WARD.filter(i => i.slot === 'face').map(i => i.id) }));
    eq(r.ids, r.n, 'every item id is unique');
    ok(r.starters, 'every slot has a free starter');
    ok(r.prices.every(p => p >= 150 && p <= 2500), 'prices 150 to 2,500 coins');
    eq(r.pre, [['tiara', 0, 'crystal'], ['diamondspecs', 0, 'diamond'], ['platmedal', 0, 'platinum']], 'one earned piece per prestige set, never sold');
    eq(r.story, [['pageclip', 0, 1], ['grannyspecs', 0, 3], ['cardRecipe', 0, 5], ['recipebook', 0, 7], ['storymedal', 0, 9]], 'a piece for Story chapters 2, 4, 6, 8 and 10, never sold');
    ok(r.gated >= 5, 'a few specials open by Chef Level or a sticker');
    eq(r.tabs, ['Hats', 'Face', 'Hold & pins', 'Card'], 'four tabs: Hats, Face, Hold & pins, Card');
    eq(r.slots2, ['blush', 'card', 'cheek', 'clip', 'face', 'hat', 'held', 'neck'], 'nothing worn on the body: no outfits, fabrics or fur');
    eq(r.cheek, ['nocheek', 'starcheek', 'heartcheek'], 'the cheek stickers have their own slot, with a None');
    eq(r.face, ['noface', 'glasses', 'shades', 'pinkspecs', 'diamondspecs', 'monocle', 'goldspecs', 'grannyspecs'], 'eyewear in one slot, with a None');
    eq(r.back, [], 'no outfits, fabrics, fur colours or neck wraps for sale');
    ok(r.covered, 'every slot is on a tab');
    await P.context().close(); }

  /* 2. an old save */
  const A = await device({ prof: OLD_PROF });
  { const r = await A.evaluate(() => { const L = lookOf(PROF.list[PROF.cur]); return { L, owned: ['bow'].every(id => wardOwns(WARD_BY[id])) }; });
    eq([r.L.kind, r.L.hat, r.L.col, r.L.clip, r.L.face, r.L.cheek, r.L.neck, r.L.held, r.L.card], ['cat', 'bow', '#cfcfd8', 'noclip', 'noface', 'nocheek', 'noneck', 'nohold', 'cardPlain'], "an old save's hat maps across");
    ok(r.owned, 'and is owned'); }
  await go(A, 'wardrobe');
  { const r = await A.evaluate(() => ({ worn: WARD.filter(it => wearsIt(WD.draft, it)).map(it => it.id).sort(), act: wardAction('wardrobe').kind }));
    eq(r.worn, ['blushPink', 'bow', 'cardPlain', 'nocheek', 'noclip', 'noface', 'nohold', 'noneck'], 'the wardrobe shows it worn'); eq(r.act, 'worn', 'nothing to wear yet'); }

  /* 3. the wardrobe: only owned items, nothing saved before Wear it */
  { const shown = await A.evaluate(() => { WD.tab = 0; return wardItems('wardrobe').map(i => i.id); });
    eq(shown, ['toque', 'beanie', 'bow', 'flower', 'nohat', 'noclip', 'toShop'], 'only owned hats and clips, then Get more'); }
  const prof0 = await A.evaluate(() => localStorage.getItem('pocketcafe.profiles'));
  await tap(A, await findTile(A, 'wardrobe', 0, 'beanie'));
  await tap(A, await findTile(A, 'wardrobe', 1, 'glasses'));
  await tap(A, await findTile(A, 'wardrobe', 2, 'whisk'));
  ok(await A.evaluate(() => WD.draft.hat === 'beanie' && WD.draft.face === 'glasses' && WD.draft.held === 'whisk'), 'the preview wears what was tapped');
  eq(await A.evaluate(() => localStorage.getItem('pocketcafe.profiles')), prof0, 'nothing saved before Wear it');
  // leaving without Wear it keeps the old look
  await A.evaluate(() => hudButtons().find(b => b.id === 'back').tap()); await A.waitForTimeout(700);
  eq(await A.evaluate(() => [screenName, localStorage.getItem('pocketcafe.profiles')]), ['chefs', prof0], 'Back keeps the old look');
  // the chef screen's Dress up, then Wear it
  await tap(A, await A.evaluate(() => cpDress())); await A.waitForTimeout(700);
  eq(await A.evaluate(() => screenName), 'wardrobe', 'Dress up opens the wardrobe');
  await tap(A, await findTile(A, 'wardrobe', 0, 'beanie'));
  await tap(A, await findTile(A, 'wardrobe', 1, 'glasses'));
  eq((await action(A, 'wardrobe')).kind, 'wear', 'Wear it is ready');
  await tap(A, await action(A, 'wardrobe')); await A.waitForTimeout(700);
  { const r = await A.evaluate(() => ({ s: screenName, p: JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0] }));
    eq(r.s, 'chefs', 'Wear it goes back to the chef screen');
    eq([r.p.wh, r.p.wf, r.p.wi, r.p.hat, r.p.pattern, r.p.apron, r.p.kind], ['beanie', 'glasses', 'nohold', 1, 2, 3, 'cat'], 'the look is saved, with the old hat number kept for older games'); }

  /* 4. the Shop's Chef tab */
  await A.evaluate(() => { save.coins = 1000; persist(); backTo = 'title'; shopTab = 0; });
  await go(A, 'shop');
  await tap(A, await A.evaluate(() => ({ x: shopTabX(SHOP_TABS.find(t => t[0] === 4)), y: headerY })));
  eq(await A.evaluate(() => shopTab), 4, 'the Chef tab opens by a tap');
  { const t = await findTile(A, 'shop', 0, 'partyhat'); await tap(A, t); }
  { const r = await A.evaluate(() => ({ hat: WD.draft.hat, act: wardAction('shop'), prof: JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0].wh, coins: save.coins }));
    eq([r.hat, r.act.kind, r.act.price, r.prof, r.coins], ['partyhat', 'buy', 300, 'beanie', 1000], 'tried on, priced, nothing bought or worn yet'); }
  await buy(A);
  { const r = await A.evaluate(() => ({ coins: save.coins, ward: save.ward, act: wardAction('shop').kind, stored: JSON.parse(localStorage.getItem(SAVE_KEY)).ward }));
    eq([r.coins, r.ward, r.act, r.stored], [700, ['partyhat'], 'bought', ['partyhat']], 'Buy takes 300 coins and the hat is owned ("Bought!" for a moment)'); }
  // a second tap can't buy it again (and, just after buying, doesn't put it on either)
  await tap(A, await action(A, 'shop'));
  eq(await A.evaluate(() => [save.coins, save.ward.length, JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0].wh]), [700, 1, 'beanie'], 'no double buy, not put on');
  await A.waitForTimeout(1000);
  // not enough coins: nothing happens but a gentle note
  { await tap(A, await findTile(A, 'shop', 0, 'starcrown'));
    const a = await action(A, 'shop'); eq([a.kind, a.label], ['short', '400 more coins'], 'not enough coins says how many more');
    await tap(A, a); eq(await A.evaluate(() => [save.coins, save.ward.includes('starcrown')]), [700, false], 'and buys nothing'); }
  // a Chef Level lock and a sticker lock
  { await tap(A, await findTile(A, 'shop', 0, 'crown'));
    const a = await action(A, 'shop'); eq([a.kind, a.label], ['locked', 'Unlocks at Lv 30'], 'the gold crown unlocks at Lv 30');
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
  await tap(A, await findTile(A, 'shop', 1, 'monocle')); // not owned: only tried on
  await tap(A, await findTile(A, 'shop', 0, 'partyhat')); // the button is for the last tapped item: owned, so Wear it
  eq((await action(A, 'shop')).kind, 'wear', 'Wear it for an owned item');
  await tap(A, await action(A, 'shop'));
  { const p = await A.evaluate(() => JSON.parse(localStorage.getItem('pocketcafe.profiles')).list[0]); eq([p.wh, p.wf], ['partyhat', 'glasses'], 'only the owned party hat is put on'); }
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
  await A.evaluate(() => { save.ward = [...save.ward, 'starcheek']; persist(); });
  await go(A, 'wardrobe'); await tap(A, await findTile(A, 'wardrobe', 0, 'partyhat')); await tap(A, await findTile(A, 'wardrobe', 1, 'glasses')); await tap(A, await findTile(A, 'wardrobe', 1, 'starcheek')); await tap(A, await action(A, 'wardrobe'));
  await A.waitForFunction(v => chefLink().base > v && syncState() === 'synced', v1, { polling: 100, timeout: 8000 });
  ok(true, 'a new look alone is backed up'); checks--;
  const B = await device();
  { const j = await A.evaluate(() => SY.cloud.export()); await B.evaluate(j => SY.cloud.import(j), j); }
  await B.evaluate(k => syncUseKey(k), key);
  const slot = await B.evaluate(async () => (await syncLoadList())[0].slot);
  eq(await B.evaluate(async s => syncContinue(s), slot), 'added', 'the café arrives on the second device');
  { const r = await B.evaluate(() => ({ L: lookOf(PROF.list[PROF.cur]), owns: ['partyhat', 'tiara'].map(id => wardOwns(WARD_BY[id])), ward: save.ward, coins: save.coins }));
    eq([r.L.kind, r.L.hat, r.L.face, r.L.cheek], ['cat', 'partyhat', 'glasses', 'starcheek'], 'the look travels, glasses and sticker both');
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

  /* 8. A real v0.86 save (no chef items, the profile's hat, apron and pattern numbers) loads cleanly: the wardrobe empty but
     for the free starters, coins and progress untouched, no recovery copy taken, nothing written. Ids from the unreleased
     first draft (outfits, fabrics, fur) are simply ignored. */
  const V086 = { coins: 1234, mode: 'normal', open: { bakery: true, pizza: true }, levels: { 0: 3, 1: 2 }, stickers: { first: 1 }, stats: { served: 40 },
    menu2: 1, up2: 1, up3: 1, up4: 1, up5: 1, stars1: 1 };
  const C = await device({ prof: { cur: 0, list: [{ id: 0, kind: 'fox', col: '#ff9a4a', hat: 1, apron: 2, pattern: 1 }] }, seed: V086 });
  { const r = await C.evaluate(() => ({ coins: save.coins, ward: wardList(), owned: WARD.filter(wardOwns).every(it => !it.price && !it.gate), L: lookOf(PROF.list[PROF.cur]),
      copies: readBackups().length, stored: JSON.parse(localStorage.getItem(SAVE_KEY)), levels: save.levels }));
    eq([r.coins, r.ward, r.owned, r.levels], [1234, [], true, { 0: 3, 1: 2 }], 'a v0.86 save loads with its coins and progress, and only the free starters');
    eq([r.L.kind, r.L.hat, r.L.clip, r.L.face, r.L.cheek, r.L.neck, r.L.held, r.L.card], ['fox', 'beanie', 'noclip', 'noface', 'nocheek', 'noneck', 'nohold', 'cardPlain'], 'wearing its old hat');
    eq([r.copies, r.stored.coins, 'ward' in r.stored], [0, 1234, false], 'no recovery copy, nothing written'); }
  await go(C, 'wardrobe');
  eq(await C.evaluate(() => { WD.tab = 0; return wardItems('wardrobe').map(i => i.id); }), ['toque', 'beanie', 'bow', 'flower', 'nohat', 'noclip', 'toShop'], 'its wardrobe shows the starters');
  eq(await C.evaluate(() => { save.ward = ['coat', 'fabGold', 'partyhat']; return [wardList(), wardOwns(WARD_BY.partyhat), save.coins]; }), [['partyhat'], true, 1234], 'unknown ids are ignored, coins untouched');
  await C.context().close();

  /* 9. Dec 18: identifiable tiles, safe previewing and buying, the sticker slot */
  // old looks: a sticker worn as wf before the sticker slot keeps it (in the new slot); glasses stay glasses
  const OLDLOOK = { cur: 0, list: [{ id: 0, kind: 'bunny', col: '#ffffff', hat: 0, wh: 'beanie', wf: 'heartcheek' }, { id: 1, kind: 'bear', col: '#c8915f', hat: 0, wh: 'toque', wf: 'glasses' }] };
  const D = await device({ prof: OLDLOOK, seed: { coins: 5000, open: { bakery: true }, levels: { 0: 3 }, ward: ['heartcheek'] } });
  { const r = await D.evaluate(() => PROF.list.map(p => { const L = lookOf(p); return [L.hat, L.face, L.cheek]; }));
    eq(r, [['beanie', 'noface', 'heartcheek'], ['toque', 'glasses', 'nocheek']], 'an old sticker moves to the sticker slot, old glasses stay: nothing equipped is dropped');
    const f = await D.evaluate(() => { const L = lookOf(PROF.list[0]); return [lookFields(L).wf, lookFields(L).ws, lookFields({ ...L, face: 'glasses' }).wf]; });
    eq(f, ['heartcheek', 'heartcheek', 'glasses'], 'with no glasses on, the sticker is also kept where an older game looks for it'); }
  // the toque, diamond specs, star sticker and lilac blush, all together
  { const r = await D.evaluate(() => {
      save.ward = [...wardList(), 'starcheek', 'blushLilac']; save.chal = {}; const L = { ...lookOf(PROF.list[0]), hat: 'toque', face: 'diamondspecs', cheek: 'starcheek', blush: 'blushLilac' };
      const drawn = []; const w0 = wardFace, d0 = wearDraw, p0 = paintDraw; wardFace = function (id) { drawn.push(id); return w0.apply(this, arguments); }; wearDraw = function (H, id, layer) { const k = d0.apply(this, arguments); if (k) drawn.push(id); return k; };
      paintDraw = function (H, id) { const k = p0.apply(this, arguments); if (k) drawn.push(id); return k; };
      try { drawChefLook(L, 300, 300, 60); } finally { wardFace = w0; wearDraw = d0; paintDraw = p0; }
      return { drawn, fields: lookFields(L), back: lookOf({ kind: 'bunny', ...lookFields(L) }) }; });
    ok(['diamondspecs', 'starcheek'].every(id => r.drawn.includes(id)), 'diamond specs and the star sticker are both drawn');
    eq([r.back.hat, r.back.face, r.back.cheek, r.back.blush], ['toque', 'diamondspecs', 'starcheek', 'blushLilac'], 'toque, diamond specs, star sticker and lilac blush are worn together'); }
  await D.evaluate(() => { save.ward = ['heartcheek']; persist(); });
  // every tile names its item, then its price, its lock and rule, Owned or Equipped
  await D.evaluate(() => { backTo = 'title'; shopTab = 4; }); await go(D, 'shop');
  const tilesSaid = () => D.evaluate(() => { const out = [];
    for (let t = 0; t < WARD_TABS.length; t++) { WD.tab = t; { WD.scroll = 0; const G = wardGrid('shop');
      for (const q of G.all) { const got = []; const f0 = fittedLabel; fittedLabel = function (s) { got.push(String(s)); return f0.apply(this, arguments); }; try { wardTile(q, G.tw, G.th, 'shop'); } finally { fittedLabel = f0; } out.push([q.it.id, ...got]); } } }
    WD.tab = 0; WD.scroll = 0; return out; });
  { const said = await tilesSaid(), by = Object.fromEntries(said.map(([id, ...s]) => [id, s]));
    const names = await D.evaluate(() => Object.fromEntries(WARD.filter(wardShown).map(i => [i.id, i.name])));
    eq(said.length, Object.keys(names).length, 'every item has a tile in the Shop');
    ok(said.every(([id, name]) => name === names[id]), 'every tile shows its name first');
    eq(by.witch, ['Witch hat', '900 coins'], '"Witch hat" then "900 coins"');
    eq(by.crown, ['Gold crown', 'Unlocks at Lv 30'], '"Gold crown" then "Unlocks at Lv 30"');
    eq(by.beret, ['Beret', 'Serve a critic'], 'a sticker lock names its rule');
    eq(by.tiara, ['Crystal tiara', 'Crystal set'], 'an earned piece names its set');
    eq(by.beanie, ['Beanie', 'Equipped'], 'what is worn says Equipped');
    eq(by.heartcheek, ['Heart sticker', 'Equipped'], 'the old sticker is equipped');
    eq(by.glasses, ['Glasses', 'Owned'], 'what is owned says Owned');
    ok(said.every(([, , l2]) => l2), 'every tile has its second line');
    const tw = await D.evaluate(() => { ctx.font = `700 ${TY.min}px ${FONT}`; const G = wardGrid('shop'); return { tw: G.tw, w: Math.max(...WARD.map(i => Math.max(ctx.measureText(i.name).width, ctx.measureText(wardLockTip(i) || '').width + 22))) }; });
    ok(tw.w <= tw.tw - 12, 'every name and rule fits its tile at full size'); }
  // the states are shapes, not only colours: the tried-on tile gets a dashed outline, the worn one a tick
  { const r = await D.evaluate(() => { WD.tab = 0; WD.scroll = 0; wardTap(WARD_BY.partyhat, 'shop', 0, 0); const G = wardGrid('shop'), dash = [], marks = [];
      const sd = ctx.setLineDash.bind(ctx), sm = selectionMark; ctx.setLineDash = a => { if (a.length) dash.push(1); sd(a); }; selectionMark = function () { marks.push(1); return sm.apply(this, arguments); };
      const one = id => { dash.length = 0; marks.length = 0; wardTile({ it: WARD_BY[id], x: 500, y: 300 }, G.tw, G.th, 'shop'); return [dash.length > 0, marks.length > 0]; };
      try { return { party: one('partyhat'), beanie: one('beanie'), flower: one('flower') }; } finally { ctx.setLineDash = sd; selectionMark = sm; } });
    eq(r, { party: [true, false], beanie: [false, true], flower: [false, false] }, 'trying on: dashed outline; equipped: a tick; owned: neither'); }
  // Lv 29 vs Lv 30, with real stars
  const setStars = n => D.evaluate(n => { let need = n; for (const sh of allShops()) { const L = levelsOf(sh); for (let i = 0; i < 20; i++) { const v = Math.min(3, need); if (v) L[i] = v; else delete L[i]; need -= v; } } return [totalStars(), chefLevel()]; }, n);
  eq(await setStars(549), [549, 29], '549 stars is Lv 29');
  eq(await D.evaluate(() => [wardOpen(WARD_BY.crown), wardTileState(WARD_BY.crown, 'shop').kind]), [false, 'locked'], 'the gold crown is locked at Lv 29');
  eq(await setStars(550), [550, 30], '550 stars is Lv 30');
  eq(await D.evaluate(() => [wardOpen(WARD_BY.crown), wardTileState(WARD_BY.crown, 'shop').text]), [true, '2500 coins'], 'and unlocks at Lv 30, with its price');
  // trying on, then Back: nothing spent, nothing saved, the next visit starts from what's worn
  await go(D, 'shop');
  { const before = await D.evaluate(() => [localStorage.getItem('pocketcafe.profiles'), localStorage.getItem(SAVE_KEY), save.coins]);
    await tap(D, await findTile(D, 'shop', 0, 'witch')); await tap(D, await findTile(D, 'shop', 1, 'shades'));
    eq(await D.evaluate(() => [WD.draft.hat, WD.draft.face]), ['witch', 'shades'], 'tried on');
    await D.evaluate(() => hudButtons().find(b => b.id === 'back').tap()); await D.waitForTimeout(700);
    eq(await D.evaluate(() => [localStorage.getItem('pocketcafe.profiles'), localStorage.getItem(SAVE_KEY), save.coins]), before, 'Back after trying on: no coins spent, the look and save unchanged');
    await D.evaluate(() => { backTo = 'title'; shopTab = 4; }); await go(D, 'shop');
    eq(await D.evaluate(() => [WD.draft.hat, WD.draft.face, wardAction('shop').kind]), ['beanie', 'noface', 'worn'], 'the next visit shows what is worn'); }
  // another Shop tab drops the try-on
  await tap(D, await findTile(D, 'shop', 0, 'witch'));
  await D.evaluate(() => { shopTab = 0; screens.shop.update(0.05); shopTab = 4; });
  eq(await D.evaluate(() => { wardEnsure('shop'); return WD.draft.hat; }), 'beanie', 'leaving the Chef tab drops the try-on');
  // a double tap on Buy: charged once, owned, not put on
  { await tap(D, await findTile(D, 'shop', 0, 'witch'));
    const c0 = await D.evaluate(() => save.coins), a = await action(D, 'shop'); eq(a.kind, 'buy', 'Buy is offered');
    const p = await D.evaluate(q => toScreen(q.x, q.y), a); await D.mouse.dblclick(p.x, p.y); await D.waitForTimeout(150);
    eq(await D.evaluate(() => [!!buyAsk, save.coins]), [true, c0], 'a double tap on Buy only asks');
    await D.waitForTimeout(400); const y = await D.evaluate(() => toScreen(buyAskTargets()[1].x, buyAskTargets()[1].y)); await D.mouse.dblclick(y.x, y.y); await D.waitForTimeout(150);
    const r = await D.evaluate(() => ({ coins: save.coins, own: wardOwns(WARD_BY.witch), n: save.ward.filter(i => i === 'witch').length, worn: lookOf(PROF.list[PROF.cur]).hat, stored: JSON.parse(localStorage.getItem(SAVE_KEY)), act: wardAction('shop').kind }));
    eq([c0 - r.coins, r.own, r.n, r.worn, r.stored.coins, r.act], [900, true, 1, 'beanie', r.coins, 'bought'], 'a double tap on Buy charges 900 once, adds it, and does not put it on');
    await D.waitForTimeout(1000);
    eq((await action(D, 'shop')).kind, 'wear', 'then Wear it is offered');
    await D.evaluate(() => hudButtons().find(b => b.id === 'back').tap()); await D.waitForTimeout(700);
    eq(await D.evaluate(() => [wardOwns(WARD_BY.witch), lookOf(PROF.list[PROF.cur]).hat]), [true, 'beanie'], 'leaving before Wear it keeps the purchase, and the old look'); }
  // not enough coins: a gentle message, nothing bought
  await D.evaluate(() => { save.coins = 100; persist(); backTo = 'title'; shopTab = 4; }); await go(D, 'shop');
  { await tap(D, await findTile(D, 'shop', 0, 'santa')); const a = await action(D, 'shop'); eq([a.kind, a.label], ['short', '800 more coins'], 'not enough coins says how many more');
    await D.evaluate(() => { popups.length = 0; }); await tap(D, a);
    const r = await D.evaluate(() => ({ coins: save.coins, own: wardOwns(WARD_BY.santa), said: popups.map(q => q.txt) }));
    eq([r.coins, r.own], [100, false], 'nothing bought'); ok(r.said.some(s => /Keep cooking to earn 800 more/.test(s)), 'a gentle "keep cooking" message'); }
  // a save that fails: no coins taken, nothing given, no success; then Wear it failing keeps the old look
  await D.evaluate(() => { save.coins = 5000; persist(); }); await tap(D, await findTile(D, 'shop', 0, 'santa'));
  { await D.evaluate(() => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === SAVE_KEY || k === PROF_KEY) throw new Error('QuotaExceededError'); return window.__set.call(this, k, v); }; popups.length = 0; });
    await buy(D);
    const r = await D.evaluate(() => ({ coins: save.coins, own: wardOwns(WARD_BY.santa), stored: JSON.parse(localStorage.getItem(SAVE_KEY)), act: wardAction('shop').kind, said: popups.map(q => q.txt), note: document.getElementById('saveStatus').textContent }));
    eq([r.coins, r.own, r.stored.coins, (r.stored.ward || []).includes('santa'), r.act], [5000, false, 5000, false, 'buy'], 'a failed save charges nothing and gives nothing');
    ok(!r.said.some(s => /Santa/.test(s)) && /Could not save/.test(r.note), 'no success shown, and the save problem is said');
    await tap(D, await findTile(D, 'shop', 1, 'glasses')); const p0 = await D.evaluate(() => localStorage.getItem('pocketcafe.profiles'));
    await tap(D, await action(D, 'shop'));
    eq(await D.evaluate(() => [localStorage.getItem('pocketcafe.profiles'), lookOf(PROF.list[PROF.cur]).face, wardAction('shop').kind]), [p0, 'noface', 'wear'], 'a failed Wear it keeps the old look, and can be tried again');
    await D.evaluate(() => { Storage.prototype.setItem = window.__set; });
    await tap(D, await action(D, 'shop'));
    eq(await D.evaluate(() => lookOf(PROF.list[PROF.cur]).face), 'glasses', 'and works once saving works'); }
  // Get more opens the Shop's Chef tab on the same tab, and Back returns to the wardrobe
  await go(D, 'wardrobe');
  { await tabTo(D, 1); const t = await findTile(D, 'wardrobe', 1, 'toShop'); await tap(D, t); await D.waitForTimeout(700);
    eq(await D.evaluate(() => [screenName, shopTab, WD.tab]), ['shop', 4, 1], 'Get more on the Face tab opens the Shop\'s Chef tab at Face');
    await D.evaluate(() => hudButtons().find(b => b.id === 'back').tap()); await D.waitForTimeout(700);
    eq(await D.evaluate(() => [screenName, WD.tab]), ['wardrobe', 1], 'and Back returns to the wardrobe'); }
  // Dec 18: the list scrolls. A drag moves it and picks nothing; a tap after it picks the tile under the finger; the
  // wheel scrolls; past either end it springs back; each kind of piece has its heading; a new tab starts at the top.
  await D.evaluate(() => { backTo = 'title'; shopTab = 4; }); await go(D, 'shop');
  await tabTo(D, 0);
  { const G0 = await D.evaluate(() => { const G = wardGrid('shop'); return { max: G.max, heads: G.heads.map(h => h.label), v: G.view, sel: WD.sel, n: G.tiles.length, rows: G.th }; });
    ok(G0.max > 0, 'Hats is longer than the tray, so it scrolls');
    eq(G0.heads, ['Hats', 'Hair clips'], 'Hats has a heading for hats and one for clips');
    ok(G0.n >= 3, 'a full row shows'); 
    const from = await D.evaluate(v => toScreen(v.x + v.w / 2, v.y + v.h - 30), G0.v), to = await D.evaluate(v => toScreen(v.x + v.w / 2, v.y + 40), G0.v);
    await D.mouse.move(from.x, from.y); await D.mouse.down(); await D.mouse.move(from.x, (from.y + to.y) / 2, { steps: 4 }); await D.mouse.move(to.x, to.y, { steps: 4 }); await D.mouse.up(); await D.waitForTimeout(400);
    const r = await D.evaluate(() => ({ scroll: WD.scroll, sel: WD.sel, draft: WD.draft.hat }));
    ok(r.scroll > 100, 'a drag up scrolls the list (' + Math.round(r.scroll) + ')'); eq(r.sel, G0.sel, 'and picks nothing');
    const t = await D.evaluate(() => { const G = wardGrid('shop'), t = G.tiles.find(q => q.it.slot === 'hat' && !wearsIt(WD.draft, q.it)); return { x: t.x, y: t.y, id: t.it.id }; });
    await tap(D, t); eq(await D.evaluate(() => [WD.sel, WD.draft.hat]), [t.id, t.id], 'a tap after scrolling tries on the tile under the finger');
    await D.evaluate(() => { WD.scroll = 0; }); const mid = await D.evaluate(v => toScreen(v.x + v.w / 2, v.y + v.h / 2), G0.v); await D.mouse.move(mid.x, mid.y);
    await D.mouse.wheel(0, 300); await D.waitForTimeout(100); ok(await D.evaluate(() => WD.scroll > 0), 'the mouse wheel scrolls it');
    await D.evaluate(() => { WD.scroll = -60; WD.v = 0; for (let i = 0; i < 40; i++) screen().update(0.05); }); ok(await D.evaluate(() => Math.abs(WD.scroll) < 1), 'pulled past the top, it springs back');
    await D.evaluate(() => { WD.scroll = wardGrid('shop').max + 60; for (let i = 0; i < 40; i++) screen().update(0.05); }); ok(await D.evaluate(() => Math.abs(WD.scroll - wardGrid('shop').max) < 1), 'and past the end');
    await tabTo(D, 1); eq(await D.evaluate(() => [WD.scroll, wardGrid('shop').heads.map(h => h.label)]), [0, ['Glasses', 'Stickers', 'Blush']], 'a new tab starts at the top, with its headings');
    eq(await D.evaluate(() => wardGrid('shop').heads[0].n), 7, 'a heading counts the pieces, not the None choice (Grandma\'s specs from the Story too)'); }
  // switching chefs and a reload: each chef keeps their own items and look
  { await D.evaluate(() => { PROF.cur = 0; saveProfiles(); });
    const r0 = await D.evaluate(() => switchChef(1));
    await D.waitForTimeout(200);
    const b = await D.evaluate(() => ({ kind: lookOf(PROF.list[PROF.cur]).kind, face: lookOf(PROF.list[PROF.cur]).face, witch: wardOwns(WARD_BY.witch), coins: save.coins }));
    eq([r0 !== false, b.kind, b.face, b.witch], [true, 'bear', 'glasses', false], 'the other chef has their own look and items');
    await D.evaluate(() => switchChef(0)); await D.reload(); await D.waitForFunction("typeof WARD==='object'");
    const a = await D.evaluate(() => { const L = lookOf(PROF.list[PROF.cur]); return [L.kind, L.hat, L.face, L.cheek, wardOwns(WARD_BY.witch), save.coins]; });
    eq(a, ['bunny', 'beanie', 'glasses', 'heartcheek', true, 5000], 'after a reload: the look, the sticker, the bought witch hat and the coins'); }
  await D.context().close();
  // The arrows swap the animal on one profile, never the wallet.
  const E = await device({ prof:OLD_PROF });
  await go(E,'wardrobe');
  const arrows = await E.evaluate(() => wardSpeciesButtons());
  await tap(E,arrows[1]);
  eq(await E.evaluate(() => [WD.draft.kind,PROF.list[0].kind,wardAction('wardrobe').kind]),
    ['panda','cat','wear'],'species alone is a draft change');
  await E.evaluate(() => { backTo='title'; shopTab=4; save.coins=1500; persist(); });
  await go(E,'shop');
  await tap(E,await findTile(E,'shop',2,'cocoa'));
  await buy(E);
  await E.waitForTimeout(950);
  await tap(E,await findTile(E,'shop',0,'beanie'));
  await tap(E,await findTile(E,'shop',1,'glasses'));
  const seen = new Set();
  const next = await E.evaluate(() => wardSpeciesButtons()[1]);
  for (let n=0;n<10;n++) {
    await tap(E,next);
    const result = await E.evaluate(() => [WD.draft.kind,WD.draft.held,WD.draft.hat,WD.draft.face,
      wardOwns(WARD_BY.cocoa),wardAction('shop').kind,save.coins,PROF.list[0].kind,PROF.cur]);
    seen.add(result[0]);
    eq(result.slice(1),['cocoa','beanie','glasses',true,'wear',1150,'cat',0],
      'one purchase, layers and wallet stay together on '+result[0]);
  }
  eq(seen.size,10,'all ten animals available');
  await tap(E,next);
  await tap(E,await action(E,'shop'));
  await E.reload();
  await E.waitForFunction("typeof WARD==='object'");
  eq(await E.evaluate(() => {
    const look=lookOf(PROF.list[0]);
    return [look.kind,look.held,look.hat,look.face,save.coins,wardList().filter(id=>id==='cocoa').length];
  }),['panda','cocoa','beanie','glasses',1150,1],'new species saved without another purchase');
  await E.context().close();
} catch (e) { console.error(e); process.exitCode = 1; }
await browser.close();
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : 'page errors []');
if (errors.length) process.exitCode = 1;
if (!process.exitCode) console.log(`wardrobe: ${checks} checks passed (table, old save, wardrobe and Wear it, Shop buying and locks, prestige earned, Kids mode, Save & Sync, Change name from the chef screen, a v0.86 save, tiles, Lv 29/30, try-on and Back, double-tap Buy, not enough coins, failed saves, Get more, scrolling, the sticker slot and old looks, chef switching and reload)`);
