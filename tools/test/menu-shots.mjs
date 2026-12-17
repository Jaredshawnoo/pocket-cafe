// node tools/test/menu-shots.mjs index.html <outdir> <before|A|B|C> [small]
// Review pictures for the menu redesign (docs/review/menu-redesign). "before" draws today's menus; A, B and C turn on
// the menu test flag (localStorage pocketcafe.menutest) and draw that direction's screens. Each screen is saved on an
// iPhone 14 Pro Max (932x430 at 3x, with its safe areas) and an iPad (1180x820 at 2x); with "small" also on a 568x320 phone.
// Pictures are written as PNGs; tools/test/menu-png.py makes them small afterwards.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3], mode = process.argv[4] || 'before', small = process.argv[5] === 'small';
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const errors = [], problems = [];
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px', 3], ['ipad', 1180, 820, '24px 0px 20px 0px', 2], ...(small ? [['small', 568, 320, null, 2]] : [])];
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; screenName = id; screen().enter?.(); step(2); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
  var draw = () => frame(last);
`;
// A chef part-way through the game: five shops open, a few decor pieces, some upgrades.
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 3480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = i % 4 ? 3 : 2; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]);
  save.up.ovenSpeed = 2; save.up.ovenSlot = 1; save.up.patience = 1; save.up.bunting = 1;
  save.mycafe = { pizza: { c: 3, r: { tomato: 1, pesto: 1, white: 1, juice: 1 }, got: 1, on: 1 }, bakery: { c: 2, r: { straw: 1, choc: 1, cookie: 1 }, got: 0, on: 0 } };
  save.seen = null; if (typeof mySeen === 'function') mySeen(); S().reduceMotion = true; Math.random = mulberry32(7); T = 10;
})()`;
const BEFORE = [
  ['title', `at('title')`],
  ['settings', `at('title'); navCard = 'settings'`],
  ['play', `at('playhub')`],
  ['food-street', `townFree = false; at('town')`],
  ['map', `curShop = 'pizza'; at('map')`],
  ['mycafe-decor', `myCafe.shop = 'bakery'; myCafe.tab = 'decor'; at('mycafe')`],
  ['mycafe-equipment', `myCafe.tab = 'equipment'; at('mycafe')`],
  ['mycafe-inventory', `myCafe.tab = 'inventory'; at('mycafe')`],
  ['mycafe-rewards', `myCafe.shop = 'pizza'; myCafe.tab = 'rewards'; at('mycafe')`],
  ['shop-kitchen', `mkShop = 'bakery'; shopTab = 0; at('shop')`],
  ['shop-guests', `shopTab = 3; at('shop')`],
  ['shop-decor', `shopTab = 1; at('shop')`],
  ['shop-makeovers', `shopTab = 2; at('shop')`],
  ['decor-collections', `mkShop = 'bakery'; at('boutique')`],
  ['decor-setbook', `mkShop = 'bakery'; at('boutique'); decorStore.book = true`],
  ['studio', `mkShop = 'bakery'; at('studio')`],
  ['leaderboard', `at('board')`],
  ['sync', `at('sync')`],
];
const LIST = mode === 'before' ? BEFORE : null;
for (const [name, w, h, pad, dpr] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.addInitScript(m => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); if (m !== 'before') localStorage.setItem('pocketcafe.menutest', m); }, mode);
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; spriteCache.clear(); bgCache.clear(); }, pad);
  await page.evaluate(HELPERS + SEED);
  const list = LIST || await page.evaluate(() => MT.shots());
  for (const [file, js] of list) {
    await page.evaluate(HELPERS + js + '; draw();');
    await page.screenshot({ path: join(out, `${mode === 'before' ? 'before' : mode}-${file}-${name}.png`) });
    // every tap area: 44 CSS px or more, inside the safe area, no overlaps, clear of the corner buttons; both hands
    if (mode !== 'before') for (const left of [false, true]) {
      const bad = await page.evaluate(([js, left]) => { S().leftHand = left; eval(js); const b = MT.audit(); S().leftHand = false; return b; }, [HELPERS + js, left]);
      if (bad.length) problems.push(`${mode}-${file} ${name}${left ? ' left' : ''}: ${bad.join(', ')}`);
    }
  }
  if (mode !== 'before' && name === 'iphone') {
    // the taps move between the screens: [what to tap ('hud:' for a corner button), where it should land]
    const FLOWS = {
      A: [['MT.show("home", { shop: "pizza" })', ''], ['aCafe', 'mt:cafe'], ['aTabups', 'mt:cafe'], ['aTabrewards', 'mt:cafe'], ['hud:back', 'title'], ['hud:gear', 'mt:settings'], ['hud:back', 'title'],
        ['aMore', 'mt:more'], ['aStreet', 'town'], ['MT.show("home", { shop: "pizza" })', ''], ['aPlay', 'map'], ['MT.show("cafe", { shop: "bakery", tab: "look" })', ''], ['aPieces', 'boutique'], ['hud:back', 'mt:cafe'], ['aPaint', 'studio'], ['hud:back', 'mt:cafe']],
      B: [['MT.show("home", { shop: "pizza" })', ''], ['bTabcafe', 'mt:cafe'], ['bTabshop', 'mt:shop'], ['bSubdecor', 'mt:shop'], ['bTabme', 'mt:me'], ['bTabplay', 'title'], ['bHero', 'map'], ['MT.show("me")', ''], ['bBook', 'book'], ['hud:back', 'mt:me']],
      C: [['MT.show("home", { street: 0 })', ''], ['clook1', 'mt:look'], ['cSpot0', 'mt:look'], ['hud:back', 'title'], ['cups1', 'mt:ups'], ['hud:back', 'title'], ['cplay1', 'map'], ['MT.show("home", { street: 0 })', ''], ['cPark', 'mt:park'], ['hud:back', 'title'], ['hud:gear', 'title'], ['cDone', 'title'], ['cNext', 'title']] };
    const r = await page.evaluate(([flow, H]) => { eval(H); const out = [];
      const where = () => screenName + (screenName === 'mt' ? ':' + MT.view : '');
      const settle = () => { for (let i = 0; i < 40; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
      for (const [what, want] of flow) {
        if (what.startsWith('MT.')) { eval(what); continue; }
        if (what.startsWith('hud:')) { const b = hudButtons().find(q => q.id === what.slice(4)); if (!b) { out.push('no hud ' + what); continue; } b.tap(); }
        else { const t = screen().targets().find(q => q.id === what); if (!t) { out.push('no target ' + what + ' on ' + where()); continue; } screen().down({ s: { x: t.x, y: t.y } }); }
        settle(); if (where() !== want) out.push(`${what} went to ${where()}, not ${want}`);
      }
      return out; }, [FLOWS[mode], HELPERS]);
    problems.push(...r.map(q => `${mode} taps: ${q}`));
  }
  if (mode !== 'before') {
    // Kids mode keeps its own title (Snack Time, Free Kitchen, Team Cook): no mockup, shop, decor or upgrades
    const kids = await page.evaluate(HELPERS + `(() => { PROF.list[PROF.cur].kids = true; MT.show('home'); draw(); const r = { on: mtOn(), ids: screens.title.targets().map(t => t.id).join(','), hud: hudButtons().map(b => b.id).join(',') }; return r; })()`);
    await page.screenshot({ path: join(out, `${mode}-kids-${name}.png`) });
    if (kids.on || /^(a|b|c)[A-Z]/.test(kids.ids)) problems.push(`${mode} kids ${name}: mockup shows in Kids mode ${JSON.stringify(kids)}`);
    await page.evaluate(() => { PROF.list[PROF.cur].kids = false; });
  }
  await page.close();
}
await browser.close();
console.log(problems.length ? 'tap area problems:\n  ' + problems.join('\n  ') : mode === 'before' ? '' : 'tap areas OK on ' + SIZES.map(s => s[0]).join(', ') + ', both hands; Kids mode keeps its own title');
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : 'page errors []');
if (problems.length || errors.length) process.exitCode = 1;
