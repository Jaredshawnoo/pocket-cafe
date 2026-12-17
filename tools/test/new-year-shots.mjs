// node tools/test/new-year-shots.mjs index.html docs/review/new-year
// Review pictures for the New Year event (zh_newyear.js) at iPhone 14 Pro Max (932x430 with its safe areas), iPad
// (1180x820 with its safe areas) and a small phone (568x320), all at 2x: the title on New Year's Eve by day and after
// dark, the title and Food Street on Jan 1, the bakery and Dumpling Den kitchens before (Christmas) and after (New Year,
// party garland up), the party garland in My Café, the party card and the sticker in the sticker book.
// The clock is moved with clockNow(). Nothing is saved to the leaderboard or the relay.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3] || 'docs/review/new-year';
await mkdir(out, { recursive: true });
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px'], ['ipad', 1180, 820, '24px 0px 20px 0px'], ['small', 568, 320, null]];
const PRE = `
  window.clock = (y, m, d, h) => { clockNow = () => new Date(y, m, d, h, 20); seasonMemo.t = -1; bgCache.clear(); spriteCache.clear(); };
  window.settle = (n = 40) => { for (let i = 0; i < n; i++) { T += 1 / 60; updateFx(1 / 60); updateTrans?.(1 / 60); screen().update?.(1 / 60); } };
  window.show = id => { trans = null; navCard = null; popups.length = 0; stickerToasts.length = 0; screenName = id; screen().enter?.(); settle(); };
  window.kitchen = shop => { trans = null; timers.length = 0; save.mode = 'normal'; Math.random = mulberry32(342); startAny(shop, 9); P.intro = false;
    for (let i = 0; i < 3; i++) spawnCustomer(); settle(60); popups.length = 0; };
  window.own = () => { save.party = 1; for (const s of streetIds()) myDataW(s).on |= MY_PARTY; save.stickers.season_newyear = 1; save.newyear = { y: 2027, n: 3, seen: 1 }; };
`;
const SHOTS = [
  ['title-dec31-day', `clock(2026, 11, 31, 14); save.newyear = { y: 2027, n: 1, seen: 0 }; show('title'); T = 3;`],
  ['title-dec31-night', `clock(2026, 11, 31, 21); show('title'); window.atT = 3.65;`],
  ['title-jan1', `clock(2027, 0, 1, 11); show('title'); T = 4;`],
  ['title-jan1-night', `clock(2027, 0, 1, 21); show('title'); window.atT = 3.65;`],
  ['food-street-jan1', `clock(2027, 0, 1, 11); townFree = false; show('town'); opening = null; settle(10);`],
  ['kitchen-bakery-before', `clock(2026, 11, 30, 11); kitchen('bakery');`],
  ['kitchen-bakery-after', `clock(2027, 0, 2, 11); own(); kitchen('bakery');`],
  ['kitchen-dumpling-den-before', `clock(2026, 11, 30, 11); kitchen('district6');`],
  ['kitchen-dumpling-den-after', `clock(2027, 0, 2, 11); own(); kitchen('district6');`],
  ['my-cafe-party-garland', `clock(2027, 0, 2, 11); own(); myCafe.shop = 'bakery'; myCafe.tab = 'decor'; show('mycafe'); myDeco.page = decorPageOf(null, MY_PARTY); settle(5);`],
  ['party-card-1-of-3', `clock(2027, 0, 2, 11); save.party = 0; delete save.stickers.season_newyear; save.newyear = { y: 2027, n: 1, seen: 1 }; show('newyear');`],
  ['party-card-won', `clock(2027, 0, 2, 11); own(); show('newyear');`],
  ['sticker-book', `clock(2027, 0, 2, 11); own(); backTo = 'title'; show('book'); const i = STICKERS.findIndex(q => q.id === 'season_newyear'); stkPage = (i / 30) | 0; stkTip = { st: STICKERS[i], i, t: 0 }; settle(2);`],
];
const browser = await chromium.launch();
const files = [];
try {
  for (const [size, w, h, pad] of SIZES) {
    for (const [name, js] of SHOTS) {
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
      await page.goto(url);
      await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; S().reduceMotion = false; }, pad);
      await page.evaluate(PRE + js);
      await page.evaluate(() => { frame(performance.now()); if (window.atT != null) { T = window.atT; frame(last); } }); // atT: a moment with the fireworks open
      const f = join(out, `${size}-${w}x${h}-${name}.png`); await page.screenshot({ path: f }); files.push(f);
      if (errors.length) throw Error(name + ': ' + errors.join('; '));
      await page.close();
    }
  }
  console.log(files.length + ' pictures in ' + out);
} finally { await browser.close(); }
