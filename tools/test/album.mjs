// Dish album: photos are kept per shop, once per mix, survive a reload, and every screen draws.
// usage: node tools/test/album.mjs index.html [out folder]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
const [html = 'index.html', out = 'album-review'] = process.argv.slice(2);
const file = 'file://' + path.resolve(html);
await mkdir(out, { recursive: true });
const b = await chromium.launch(); const errs = [];
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const pg = await b.newPage({ viewport: { width: 1000, height: 625 } });
pg.on('pageerror', e => errs.push(e.message));
await pg.goto(file); await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
const shops = await pg.evaluate(() => ['bakery', 'pizza', 'taco', 'pasta', 'burger', ...[0, 1, 2, 3, 4, 5, 6, 7].map(districtId)]);
// Serve every shop's dishes through the real hook, twice, in a started level.
const counts = await pg.evaluate(shops => {
  const got = {};
  for (const s of shops) {
    startAny(s, 0); P.intro = false;
    const G = SHOPS[s];
    for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 6; i++) {
      const it = s === 'bakery' ? { t: 'cup', frost: ['straw', 'choc', 'vanilla'][i % 3], tiers: 3, spr: i > 2, cherry: i % 2 === 1 }
        : { t: 'main', choice: G.choices[i % G.choices.length].id, tops: G.tops.filter((t, j) => (i + 1) >> j & 1).map(t => t.id).reverse() };
      stickerServed(it);
    }
    got[s] = albumCount(s);
  }
  P.practice = true; stickerServed({ t: 'main', choice: SHOPS.pizza.choices[0].id, tops: SHOPS.pizza.tops.map(t => t.id) });
  got.practice = albumCount('pizza');
  return got;
}, shops);
const stk = await pg.evaluate(() => ['album_first', 'album_10', 'album_25', 'album_shops'].map(id => !!save.stickers[id]));
if (stk.join() !== 'true,false,false,true') fail(`album stickers wrong: ${stk}`);
for (const s of shops) if (counts[s] !== 6) fail(`${s}: ${counts[s]} photos, expected 6 (one per mix, repeats and order ignored)`);
if (counts.practice !== 6) fail('practice serves should not add photos');
await pg.reload(); await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
const kept = await pg.evaluate(() => albumCount('district4'));
if (kept !== 6) fail(`album not kept after reload (${kept})`);
for (const s of shops) {
  await pg.evaluate(s => { openAlbum(s); }, s); await pg.waitForTimeout(800);
  await pg.mouse.click(200, 262); await pg.waitForTimeout(300);
  if (s === 'district2' || s === 'pizza') await pg.screenshot({ path: `${out}/${s}-big.png` });
  await pg.mouse.click(200, 262); await pg.waitForTimeout(100);
  if (s === 'district2' || s === 'pizza' || s === 'bakery') await pg.screenshot({ path: `${out}/${s}.png` });
}
// The sticker book page with the album stickers, and a fuller album's stars.
await pg.evaluate(() => { const i = STICKERS.findIndex(s => s.id === 'album_first'); stkPage = (i / 30) | 0; go('book'); });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}/book.png` });
await pg.evaluate(() => { const G = SHOPS.pizza; for (let i = 0; i < 12; i++) albumSnap('pizza', { t: 'main', choice: G.choices[i % 3].id, tops: G.tops.filter((t, j) => (i + 7) >> j & 1).map(t => t.id) }); openAlbum('pizza'); });
await pg.waitForTimeout(800); await pg.screenshot({ path: `${out}/stars.png` });
if (!(await pg.evaluate(() => save.stickers.album_10))) fail('10 photos in one album should give the Photo chef sticker');
// The new-photo card over a kitchen.
await pg.evaluate(() => { startAny('district4', 2); go('play'); });
await pg.waitForTimeout(1200);
await pg.evaluate(() => { P.intro = false; stickerServed({ t: 'main', choice: SHOPS.district4.choices[2].id, tops: SHOPS.district4.tops.map(t => t.id) }); });
await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/pop.png` });
await pg.waitForTimeout(1500); await pg.screenshot({ path: `${out}/pop-land.png` });
await pg.waitForTimeout(900); await pg.screenshot({ path: `${out}/wall.png` });
// The newest photo hangs in the frame, and old walls are let go.
const walls = await pg.evaluate(() => [...bgCache.keys()].filter(k => k.includes('|ph')).length);
if (walls !== 1) fail(`expected one photo wall in the cache, found ${walls}`);
await pg.evaluate(() => { startAny('bakery', 3); go('play'); });
await pg.waitForTimeout(1200);
await pg.evaluate(() => { P.intro = false; stickerServed({ t: 'cup', frost: 'choc', tiers: 3, spr: true, cherry: true }); });
await pg.waitForTimeout(2600); await pg.screenshot({ path: `${out}/wall-bakery.png` });
if (errs.length) fail(errs.join('\n'));
console.log(process.exitCode ? 'Album test failed' : `Album passed: ${shops.length} shops, 6 photos each, kept after reload, practice skipped. Screens in ${out}/`);
await b.close();
