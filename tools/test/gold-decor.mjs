// node tools/test/gold-decor.mjs index.html
// Solid Gold and the top-tier prices (Jared, Dec 17: "the best cool styles super expensive").
//  1. Price tiers: every set keeps its old tier except Candy Castle (24), Northern Lights (30) and Solid Gold (60),
//     which are tagged Premium, Premium and Legendary. The star and "finish every other set" gates are unchanged.
//  2. Owners lose nothing: an old save's pieces stay owned, coins stay the same on load, and only new buys use the new price.
//  3. The gold look: the sheen is on only while a gold piece draws (never leaks to other art), gold pieces have real
//     highlights and deep shades, the twinkle moves over gold pieces only and stays still with Reduce motion.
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
  const OLD = [1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,7,8,9,10,11,12,13,14,15,16,18,20];
  const NEW = { 'Candy Castle': 24, 'Northern Lights': 30, 'Solid Gold': 60 };
  out.tiers = collections.every((c, i) => c.tier === (NEW[c.name] || OLD[i]));
  out.ranks = collections.filter(c => c.rank).map(c => c.name + ':' + c.rank).join(',');
  const setPrice = c => pieces.slice(0, 10).reduce((n, _, i) => n + pieceCost(c, i), 0);
  out.prices = Object.fromEntries(collections.map(c => [c.name, setPrice(c)]));
  out.total = collections.reduce((n, c) => n + setPrice(c), 0);
  const gold = collections[collections.length - 1];
  out.gates = SET_NEED.at(-1) === 720 && gold.gold && gold.need === 720;
  // 2. an old save that owns gold and castle pieces keeps them, and coins don't move on load
  const castle = collections.find(c => c.name === 'Candy Castle');
  save.stock = { [gold.id]: 0b111, [castle.id]: 0b1 }; save.coins = 50000; persist();
  const back = loadSave();
  out.kept = back.stock[gold.id] === 7 && back.stock[castle.id] === 1 && back.coins === 50000;
  // buying a new gold piece charges the new price (with every set finished and all stars)
  for (const id of [...SHOP_LIST, ...TOWN_IDS]) for (let i = 0; i < LEVEL_N; i++) levelsOf(id)[i] = 3;
  for (const c of collections) if (c !== gold) save.stock[c.id] = 2047;
  Object.assign(decorStore, { id: 'bakery', set: collections.length - 1, slot: 3 });
  const before = save.coins, ok = decorCommit('buy');
  out.buy = ok && before - save.coins === pieceCost(gold, 3) && pieceCost(gold, 3) === coinCost(135 * 60);
  // 3. the gold look
  const g = document.createElement('canvas'); g.width = 240; g.height = 240;
  const paint = c => { const x = g.getContext('2d'); x.clearRect(0, 0, 240, 240); withCtx(x, () => { ctx.save(); ctx.translate(120, 120); pieceArt(c, 8, 0, 0, 2.5); ctx.restore(); }); return x.getImageData(0, 0, 240, 240).data; };
  const px = paint(gold);
  let bright = 0, deep = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200) { const l = px[i] + px[i + 1] + px[i + 2]; if (l > 690) bright++; if (px[i] > 150 && px[i + 2] < 60 && l < 420) deep++; }
  out.metal = { bright, deep };
  out.noLeak = GOLD_SHEEN === null;
  const before2 = paint(castle).join(); paint(gold); out.otherSame = paint(castle).join() === before2;
  // twinkles: only for gold, they move with time, and stand still with Reduce motion
  save.fitted = { bakery: pieces.map(() => castle.id) }; save.stock[castle.id] = 2047; save.stock[gold.id] = 2047;
  P = { shop: 'bakery', g: SHOPS.bakery, room: shopRoom('bakery'), lvl: 3 }; previewRoom = true;
  out.spotsOther = goldSpots('wall').length + goldSpots('front').length;
  P.room = shopRoom('bakery').map((n, i) => i >= 5 ? gold.id : n);
  out.spotsGold = goldSpots('wall').length + goldSpots('front').length;
  const shot = () => { const x = g.getContext('2d'); x.clearRect(0, 0, 240, 240); withCtx(x, () => { ctx.save(); ctx.scale(0.24, 0.24); goldTwinkle(goldSpots('wall')); ctx.restore(); }); return x.getImageData(0, 0, 240, 240).data.join(); };
  T = 1; const a = shot(); T = 1.7; const b = shot();
  out.moves = a !== b;
  S().reduceMotion = true; T = 1; const c1 = shot(); T = 1.7; const c2 = shot(); S().reduceMotion = false;
  out.still = c1 === c2;
  previewRoom = false; P = null;
  return out;
});
console.log(JSON.stringify(r.prices));
assert(r.tiers, 'tiers: only the top three sets changed');
assert.equal(r.ranks, 'Candy Castle:Premium,Northern Lights:Premium,Solid Gold:Legendary');
assert(r.prices['Solid Gold'] >= 130000 && r.prices['Solid Gold'] <= 140000, 'Solid Gold set ' + r.prices['Solid Gold']);
assert(r.prices['Solid Gold'] > 1.9 * r.prices['Northern Lights'] && r.prices['Northern Lights'] > r.prices['Candy Castle'] && r.prices['Candy Castle'] > r.prices['Pumpkin Patch'], 'steep curve at the top');
assert(r.gates, 'Solid Gold still needs 720 stars and every other set');
assert(r.kept, 'owned pieces and coins kept on load');
assert(r.buy, 'a new gold piece costs the new price');
assert(r.metal.bright > 40 && r.metal.deep > 40, 'gold has highlights and deep shades ' + JSON.stringify(r.metal));
assert(r.noLeak && r.otherSame, 'gold sheen stays on gold pieces');
assert(r.spotsOther === 0 && r.spotsGold >= 10, 'twinkles only over gold pieces');
assert(r.moves && r.still, 'twinkle moves, and stands still with Reduce motion');
assert.deepEqual(errors, []);
console.log(`Gold decor passed: Candy Castle ${r.prices['Candy Castle']}, Northern Lights ${r.prices['Northern Lights']}, Solid Gold ${r.prices['Solid Gold']}, everything ${r.total}. Owners keep their pieces, gold shines and twinkles (still with Reduce motion).`);
await browser.close();
