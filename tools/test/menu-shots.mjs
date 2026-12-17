// node tools/test/menu-shots.mjs <html> <outdir> <before|after>
// Before/after pictures of every menu screen for the menu redesign (docs/review/menu-redesign), on an iPhone 14 Pro Max
// (932x430 at 3x, with its safe areas), an iPad (1180x820 at 2x) and a 568x320 phone (2x). Run "before" on the old
// build and "after" on the new one; tools/test/menu-png.py makes the pictures small afterwards.
// "after" also checks the redesigned screens' tap areas on all three screens, both hands: 44 CSS px or more, inside
// the safe area, no overlaps and nothing under the corner buttons. Kids mode must keep its own title.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3], mode = process.argv[4] || 'after';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const errors = [], problems = [];
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px', 3], ['ipad', 1180, 820, '24px 0px 20px 0px', 2], ['small', 568, 320, null, 2]];
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; screenName = id; screen().enter?.(); step(2); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
  var draw = () => frame(last);
`;
// A chef part-way through the game: four shops open, a few decor pieces, some upgrades.
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 3480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = i % 4 ? 3 : 2; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]);
  save.fitted = { pizza: [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0] };
  save.up.ovenSpeed = 2; save.up.ovenSlot = 1; save.up.patience = 1; save.up.bunting = 1;
  save.mycafe = { pizza: { c: 3, r: { tomato: 1, pesto: 1, white: 1, juice: 1 }, got: 1, on: 1 }, bakery: { c: 2, r: { straw: 1, choc: 1, cookie: 1 }, got: 0, on: 0 } };
  save.seen = null; if (typeof mySeen === 'function') mySeen(); S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'pizza';
  if (typeof HOME === 'object') HOME.shop = 'pizza';
})()`;
const after = mode === 'after';
const LIST = [
  ['title', `at('title')`],
  ['settings', after ? `at('settings')` : `at('title'); navCard = 'settings'`],
  ['play', `at('playhub')`],
  ...(after ? [['play-online-off', `at('playhub'); S().online = false; navCard = 'online'`]] : [['title-online-off', `at('title'); S().online = false; navCard = 'online'`]]),
  ['food-street', `townFree = false; at('town')`],
  ['map', `curShop = 'pizza'; at('map')`],
  ['mycafe-decor', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; at('mycafe')`],
  ['mycafe-equipment', `myCafe.shop = 'bakery'; myCafe.tab = 'equipment'; myCafe.page = 0; at('mycafe')`],
  ['mycafe-inventory', `myCafe.shop = 'pizza'; myCafe.tab = 'inventory'; at('mycafe')`],
  ['mycafe-rewards', `myCafe.shop = 'pizza'; myCafe.tab = 'rewards'; at('mycafe')`],
  ['shop-kitchen', `curShop = 'bakery'; shopTab = 0; at('shop')`],
  ['shop-guests', `shopTab = 3; at('shop')`],
  ['shop-decor', `shopTab = 1; at('shop')`],
  ['shop-makeovers', `shopTab = 2; at('shop')`],
  ['decor-collections', `mkShop = 'bakery'; at('boutique')`],
  ['decor-setbook', `mkShop = 'bakery'; at('boutique'); decorStore.book = true`],
  ['studio', `mkShop = 'bakery'; at('studio')`],
  ['leaderboard', `ranks.from = 'title'; at('board')`],
  ['sync', `at('sync')`],
  ['kids-title', `PROF.list[PROF.cur].kids = true; at('title')`],
];
// the screens the redesign made or moved
const AUDIT = ['title', 'settings', 'play', 'play-online-off', 'mycafe-decor', 'mycafe-equipment', 'mycafe-inventory', 'mycafe-rewards', 'shop-kitchen', 'decor-collections', 'studio', 'leaderboard'];
for (const [name, w, h, pad, dpr] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#saveStatus { display: none !important; }' }); // the "Saved" toast from seeding the save
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; spriteCache.clear(); bgCache.clear(); }, pad);
  await page.evaluate(HELPERS + SEED);
  for (const [file, js] of LIST) {
    await page.evaluate(HELPERS + js + '; draw();');
    await page.screenshot({ path: join(out, `${mode}-${file}-${name}.png`) });
    if (after && AUDIT.includes(file)) for (const left of [false, true]) {
      const bad = await page.evaluate(([js, left]) => {
        S().leftHand = left; eval(js);
        const B = [], T0 = screen().targets ? screen().targets() : [], hud = hudButtons();
        const R = T0.map(t => ({ id: t.id, x0: OX + (t.x - t.w / 2) * SC, x1: OX + (t.x + t.w / 2) * SC, y0: OY + (t.y - t.h / 2) * SC, y1: OY + (t.y + t.h / 2) * SC }));
        R.forEach((r, i) => {
          if (r.x1 - r.x0 < 43.99 || r.y1 - r.y0 < 43.99) B.push(`${r.id} small ${Math.round(r.x1 - r.x0)}x${Math.round(r.y1 - r.y0)}`);
          if (r.x0 < safe.l - 0.5 || r.x1 > W - safe.r + 0.5 || r.y0 < safe.t - 0.5 || r.y1 > H - safe.b + 0.5) B.push(`${r.id} off-screen`);
          R.forEach((q, j) => { if (j > i && r.x0 < q.x1 - 0.5 && q.x0 < r.x1 - 0.5 && r.y0 < q.y1 - 0.5 && q.y0 < r.y1 - 0.5) B.push(`${r.id} overlaps ${q.id}`); });
          hud.forEach(b => { if (r.x0 < b.x + b.w && b.x < r.x1 && r.y0 < b.y + b.h && b.y < r.y1) B.push(`${r.id} under ${b.id}`); });
        });
        S().leftHand = false; return B;
      }, [HELPERS + js, left]);
      if (bad.length) problems.push(`${file} ${name}${left ? ' left' : ''}: ${bad.join(', ')}`);
    }
  }
  if (after) {
    // Kids mode: its own three-button title, no Shop, My Café, More, Online or Save & Sync; the gear opens the small card
    const k = await page.evaluate(HELPERS + `(() => { PROF.list[PROF.cur].kids = true; at('title'); const r = { ids: titleButtons().map(b => b.id).join(','), hud: hudButtons().map(b => b.id).join(','), home: (screens.title.targets?.() || []).length }; hudButtons().find(b => b.id === 'gear').tap(); r.gear = navCard + ':' + screenName; navCard = null; PROF.list[PROF.cur].kids = false; return r; })()`);
    if (/mShop|mCafe|mMore|mOnline/.test(k.ids) || /sync|board/.test(k.hud) || k.home || k.gear !== 'settings:title') problems.push(`kids ${name}: ${JSON.stringify(k)}`);
  }
  await page.close();
}
await browser.close();
if (after) console.log(problems.length ? 'problems:\n  ' + problems.join('\n  ') : 'redesigned screens: tap areas OK on iPhone, iPad and 568x320, both hands; Kids mode keeps its own title');
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : 'page errors []');
if (problems.length || errors.length) process.exitCode = 1;
