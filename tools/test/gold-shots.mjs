// node tools/test/gold-shots.mjs index.html <outdir> <prefix>
// Solid Gold pictures for review: the decor shop (one piece, full set, buy card, set book page 3),
// the bakery and pizza kitchens with the full gold set, and My Café. iPhone 14 Pro Max at 3x and iPad 1180x820 at 2x.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
const [,, html = 'index.html', out = 'gold-review', prefix = ''] = process.argv;
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const errors = [];
for (const [name, w, h, dpr, pad] of [['iphone-932x430', 932, 430, 3, '0px 59px 21px 59px'], ['ipad-1180x820', 1180, 820, 2, '24px 0px 20px 0px']]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(pathToFileURL(resolve(html)).href);
  await page.waitForFunction(() => typeof collections === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => {
    safeProbe.style.padding = p; resize(); document.getElementById('saveStatus').style.display = 'none'; wnShow = false; spriteCache.clear(); bgCache.clear();
    window.step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } parts.length = 0; };
    for (const id of [...SHOP_LIST, ...TOWN_IDS]) for (let i = 0; i < LEVEL_N; i++) levelsOf(id)[i] = 3;
    Object.keys(SHOPS).forEach(k => save.open[k] = true);
    const gold = collections[collections.length - 1];
    save.stock = {}; for (const c of collections) save.stock[c.id] = 2047;
    save.coins = 20000; save.fitted = {};
    window.at = (id, set) => { popups.length = 0; trans = null; screenName = id; screen().enter?.(); if (set) set(); step(2); frame(last); };
  }, pad);
  const shot = async (label, fn) => { await page.evaluate(fn); await page.evaluate(() => { step(1); frame(last); }); await page.screenshot({ path: join(out, `${prefix}${name}-${label}.png`) }); };
  for (const [tag, setName] of [['gold', 'Solid Gold'], ['castle', 'Candy Castle'], ['aurora', 'Northern Lights']]) {
    const G = `collections.findIndex(c=>c.name==='${setName}')`;
    // every piece owned and up in the bakery, pizza and the first Food Street kitchen
    await page.evaluate(g => { const c = collections[g]; save.stock[c.id] = 2047; save.fitted = { bakery: pieces.map(() => c.id), pizza: pieces.map(() => c.id), district0: pieces.map(() => c.id) }; bgCache.clear(); spriteCache.clear(); }, await page.evaluate(G));
    for (const shop of tag === 'gold' ? ['bakery', 'pizza', 'district0'] : ['bakery']) await shot(`${tag}-kitchen-${shop}`, `popups.length=0;trans=null;screenName='play';startAny('${shop}',12);P.intro=false;T=3.3;step(60);step(30);popups.length=0;`);
    await shot(`${tag}-my-cafe`, `at('mycafe',()=>{myCafe.shop='bakery';myCafe.tab='decor'})`);
    if (tag === 'gold') {
      await shot('gold-shop-piece', `at('boutique',()=>{mkShop='bakery';screens.boutique.enter();Object.assign(decorStore,{set:${G},slot:4,full:false,current:false})})`);
      await shot('gold-set-book', `at('boutique',()=>{mkShop='bakery';screens.boutique.enter();Object.assign(decorStore,{book:true,page:2})})`);
    }
    // the card when the set is finished (the last piece bought just now)
    if (prefix === 'after-') await shot(`${tag}-set-complete`, `at('boutique',()=>{mkShop='bakery';screens.boutique.enter();const c=collections[${G}];save.stock[c.id]=1023-(1<<9);save.coins=1e6;save.fitted={};Object.assign(decorStore,{id:'bakery',set:${G},slot:9});decorCommit('buy');}); T+=2; step(10); parts.length=0;`);
  }
  await page.close();
}
await browser.close();
if (errors.length) { console.error(errors); process.exit(1); }
console.log('Gold shots saved in', out);
