// node tools/test/gold-decor.mjs index.html
// Solid Gold and the top-tier prices (Jared, Dec 17: "the best cool styles super expensive").
//  1. Price tiers: every set keeps its old tier except Candy Castle (24), Northern Lights (30) and Solid Gold (60),
//     which are tagged Premium, Premium and Legendary. The star and "finish every other set" gates are unchanged.
//  2. Owners lose nothing: an old save's pieces stay owned, coins stay the same on load, and only new buys use the new price.
//  3. The top sets draw every piece themselves (zm_luxe.js): real gold shading, nothing leaks onto other art, the aurora moves
//     (still with Reduce motion), glints are rare (none with Reduce motion), plain sets have no live layers.
//  4. Buying the last piece of a Premium or Legendary set opens the set-complete card; Put it all up fits the set.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); });
await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
await page.waitForFunction(() => typeof collections === 'object');
const r = await page.evaluate(() => {
  const out = {};
  // the bought sets (Grandma's Kitchen comes from Story mode and is never sold: story.mjs)
  const collections = globalThis.eval('collections').filter(c => !c.story);
  const OLD = [1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,7,8,9,10,11,12,13,14,15,16,18,20];
  const NEW = { 'Candy Castle': 24, 'Northern Lights': 30, 'Solid Gold': 60, Crystal: 60, Platinum: 66, Diamond: 72 }; // the prestige sets (Chef Level work) come after Solid Gold
  out.tiers = collections.every((c, i) => c.tier === (NEW[c.name] || OLD[i]));
  out.ranks = collections.filter(c => c.rank).map(c => c.name + ':' + c.rank).join(',');
  const setPrice = c => pieces.slice(0, 10).reduce((n, _, i) => n + pieceCost(c, i), 0);
  out.prices = Object.fromEntries(collections.map(c => [c.name, setPrice(c)]));
  out.total = collections.reduce((n, c) => n + setPrice(c), 0);
  const gold = collections.find(c => c.gold);
  out.gates = SET_NEED[gold.id - 1] === 720 && gold.gold && gold.need === 720;
  // 2. an old save that owns gold and castle pieces keeps them, and coins don't move on load
  const castle = collections.find(c => c.name === 'Candy Castle');
  save.stock = { [gold.id]: 0b111, [castle.id]: 0b1 }; save.coins = 50000; persist();
  const back = loadSave();
  out.kept = back.stock[gold.id] === 7 && back.stock[castle.id] === 1 && back.coins === 50000;
  // buying a new gold piece charges the new price (with every set finished and all stars)
  for (const id of [...SHOP_LIST, ...TOWN_IDS]) for (let i = 0; i < LEVEL_N; i++) levelsOf(id)[i] = 3;
  for (const c of collections) if (c !== gold) save.stock[c.id] = 2047;
  Object.assign(decorStore, { id: 'bakery', set: gold.id - 1, slot: 3 });
  const before = save.coins, ok = decorCommit('buy');
  out.buy = ok && before - save.coins === pieceCost(gold, 3) && pieceCost(gold, 3) === coinCost(135 * 60);
  // 3. the top sets' own art: every piece drawn by the set itself, real gold shading, no leaks
  const g = document.createElement('canvas'); g.width = 240; g.height = 240;
  const paint = (c, slot) => { const x = g.getContext('2d'); x.clearRect(0, 0, 240, 240); withCtx(x, () => { ctx.save(); ctx.translate(120, 120); pieceArt(c, slot, 0, 0, 2.5); ctx.restore(); }); return x.getImageData(0, 0, 240, 240).data; };
  const luxe = collections.filter(c => c.rank && !c.prestige); // the prestige sets use the sticker-style pieces with their own sheen
  out.ownArt = luxe.every(c => pieces.every((_, i) => !!LUXE[c.icon].art[i]));
  const px = paint(gold, 10);
  let bright = 0, deep = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { const l = px[i] + px[i + 1] + px[i + 2]; if (l > 690) bright++; if (px[i] > 150 && px[i + 2] < 60 && l < 420) deep++; }
  out.metal = { bright, deep };
  const castle0 = paint(collections[0], 8).join(); for (const c of luxe) for (let i = 0; i < 11; i++) paint(c, i);
  out.noLeak = GOLD_SHEEN === null && paint(collections[0], 8).join() === castle0;
  // live layers: the aurora moves and stands still with Reduce motion; glints come and go, and never with Reduce motion
  const live = (set, layer, t) => { const x = g.getContext('2d'); x.clearRect(0, 0, 240, 240); T = t;
    P = { shop: 'bakery', g: SHOPS.bakery, room: shopRoom('bakery').map((n, i) => i >= 5 ? set.id : n), lvl: 3 }; previewRoom = true;
    withCtx(x, () => { ctx.save(); ctx.scale(0.24, 0.24); luxeLive(layer); ctx.restore(); }); previewRoom = false; P = null; return x.getImageData(0, 0, 240, 240).data.join(); };
  const nl = collections.find(c => c.name === 'Northern Lights'), blank = new Uint8ClampedArray(240 * 240 * 4).join();
  out.auroraMoves = live(nl, 'sky', 1) !== live(nl, 'sky', 4);
  S().reduceMotion = true; out.auroraStill = live(nl, 'sky', 1) === live(nl, 'sky', 4) && live(nl, 'sky', 1) !== blank;
  out.glintsOff = [0.2, 1.1, 2.3, 3.7].every(t => live(gold, 'wall', t) === blank); S().reduceMotion = false;
  out.glintsRare = [...Array(50)].map((_, i) => live(gold, 'wall', i * 0.1)).filter(x => x !== blank).length;
  out.plainNone = live(collections[3], 'wall', 1) === blank && live(collections[3], 'sky', 1) === blank;
  // 4. earning it: the last Premium piece opens the set-complete card; a plain set doesn't
  screenName = 'boutique'; save.coins = 1e6; save.fitted = {};
  save.stock[castle.id] = 1023 - (1 << 9); Object.assign(decorStore, { id: 'bakery', set: castle.id - 1, slot: 9 });
  navBought = null; decorCommit('buy'); out.party = navBought?.party === castle;
  const put = navBoughtTargets().find(t => t.id === 'bPutUp'); put.fn(); out.putUp = fittedPieces('bakery').slice(0, 10).every(n => n === castle.id) && luxeCafe('bakery') === castle;
  const daisy = collections.find(c => c.name === 'Daisy Meadow'); save.stock[daisy.id] = 1023 - 1; navBought = null;
  Object.assign(decorStore, { set: daisy.id - 1, slot: 0 }); decorCommit('buy'); out.plainParty = navBought?.party === daisy && navBought.grade === decorRank(daisy) && !!navBought.all; // every set gets its card now (zw_decor.js) navBought = null;
  return out;
});
console.log(JSON.stringify(r.prices));
assert(r.tiers, 'tiers: only the top three sets changed');
assert.equal(r.ranks, 'Candy Castle:Premium,Northern Lights:Premium,Solid Gold:Legendary,Crystal:Mythic,Platinum:Mythic,Diamond:Mythic');
assert(r.prices['Solid Gold'] >= 130000 && r.prices['Solid Gold'] <= 140000, 'Solid Gold set ' + r.prices['Solid Gold']);
assert(r.prices['Solid Gold'] > 1.9 * r.prices['Northern Lights'] && r.prices['Northern Lights'] > r.prices['Candy Castle'] && r.prices['Candy Castle'] > r.prices['Pumpkin Patch'], 'steep curve at the top');
assert(r.gates, 'Solid Gold still needs 720 stars and every other set');
assert(r.kept, 'owned pieces and coins kept on load');
assert(r.buy, 'a new gold piece costs the new price');
assert(r.ownArt, 'every piece of the top sets has its own art');
assert(r.metal.bright > 40 && r.metal.deep > 40, 'gold has highlights and deep shades ' + JSON.stringify(r.metal));
assert(r.noLeak, 'the top sets leave other art alone');
assert(r.auroraMoves && r.auroraStill, 'aurora moves, and stands still with Reduce motion');
assert(r.glintsOff && r.glintsRare > 0 && r.glintsRare < 15, 'glints are rare and off with Reduce motion: ' + r.glintsRare + ' of 50 frames');
assert(r.plainNone, 'plain sets have no live layers');
assert(r.party && r.putUp && r.plainParty, 'set-complete card for every set (the everyday ones in their grade), and Put it all up works');
assert.deepEqual(errors, []);
console.log(`Gold decor passed: Candy Castle ${r.prices['Candy Castle']}, Northern Lights ${r.prices['Northern Lights']}, Solid Gold ${r.prices['Solid Gold']}, everything ${r.total}. Owners keep their pieces; the top sets draw their own pieces, the aurora and glints follow Reduce motion, and finishing one opens its card.`);
await browser.close();
