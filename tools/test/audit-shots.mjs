// node tools/test/audit-shots.mjs <html> <outdir> [sizes=iphone,small,ipad] [filter regex]
// Layout audit pictures (docs/review/layout-audit): every screen, card and popup at iPhone 14 Pro Max (932x430, 3x, the
// camera cutout on the left), 568x320 and an iPad (1180x820), named <screen>-<size>.png. Kids mode where a screen
// differs. tools/test/contact-sheet.py puts them side by side.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
const [src = 'index.html', out = 'audit-shots', sz = 'iphone,small,ipad', only = ''] = process.argv.slice(2);
const url = pathToFileURL(resolve(src)).href, re = only ? new RegExp(only) : null;
await mkdir(out, { recursive: true });
const ALL = { iphone: [932, 430, '0px 0px 21px 59px', 3], small: [568, 320, null, 2], ipad: [1180, 820, '24px 0px 20px 0px', 2] };
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; if (typeof lvCard !== 'undefined') lvCard = null; screenName = id; screen().enter?.(); step(2); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
  var kids = () => { PROF.list[PROF.cur].kids = true; };
  var busy = (shop, lvl) => { trans = null; screenName = 'play'; save.mode = 'normal'; timers.length = 0; T = 0; Math.random = mulberry32(342);
    save.up[upKey('ovenSlot', shop)] = 1; startAny(shop, lvl ?? (SHOPS[shop]?.district ? 9 : 14)); P.intro = false; P.nextSpawn = 1e6;
    const g = P.g, dish = i => g ? { k: 'g', choice: g.choices[i % 3].id, cooked: true, tops: g.tops.slice(0, i % 4).map(t => t.id).sort() } : i === 3 ? { k: 'cookie' } : { k: 'cup', tiers: i ? 3 : 0, frost: [null, 'choc', 'straw'][i], spr: i === 2, cherry: i === 2 };
    for (let i = 0; i < 3; i++) { P.queue[i].items = [trayItem(dish(i + 1))]; spawnCustomer(); }
    for (let i = 0; i < 34; i++) { T += .05; updateFx(.05); screen().update(.05); }
    popups.length = 0; P.trays = P.trays.map((_, i) => i < 4 ? dish(i) : null); P.sel = 2;
    P.oven = P.oven.map((_, i) => { const p = !g ? { what: i === 1 ? 'cookie' : 'cup' } : g.mode === 'fill' ? { what: 'fill', id: g.choices[i].id } : g.mode === 'base' ? { what: 'base' } : { what: 'g', item: { ...dish(i + 1), cooked: false } }; return { ...p, st: i === 2 ? 'done' : 'bake', t: i === 2 ? 0 : P.bakeTime * (.25 + i * .45) }; }); };
  var result = (stars, bonus) => { save.mode = 'normal'; startAny('bakery', 3); screenName = 'play'; P.intro = false; P.served = 6; P.coins = 60; P.lost = stars === 3 ? 0 : 2; finishLevel(); P.result.stars = stars; if (bonus) { P.result.rush = 1; P.result.clean = 1; } P.result.t = 3; step(20); };
  var board = st => { ranks.from = 'title'; at('board'); ranks.state = st; if (st === 'ready') ranks.data = { page: 0, total: 9, mine: { id: 1234, alias: 5, score: 42, place: 2, breaks: 0, name: null, tied: 1 }, rows: [{ id: 77, alias: 1, score: 60, place: 1, breaks: 2, name: 'Pancake42' }, { id: 1234, alias: 5, score: 42, place: 2, breaks: 0, name: null }, { id: 905, alias: 9, score: 40, place: 3, breaks: 0, name: 'Muffin7' }, { id: 31, alias: 2, score: 12, place: 4, breaks: 1, name: null }] }; };
`;
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 3480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = i % 4 ? 3 : 2; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]);
  save.up.ovenSpeed = 2; save.up.ovenSlot = 1; save.up.patience = 1; save.up.bunting = 1;
  save.seen = null; if (typeof mySeen === 'function') mySeen(); S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'pizza';
  })()`;
const NAVB = `navBought = { name: 'Turbo oven', shop: 'bakery', tab: 'equipment', icon: 'ovenSpeed', t: -9, line: 'Yours to use in this shop.', equipped: () => true }`;
const XMAS = `clockNow = () => new Date(2026, 11, 17, 12); seasonMemo.t = -1;`;
const KITCH = ['bakery', 'pizza', 'taco', 'pasta', 'burger', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'D' + i)];
const LIST = [
  // title, welcome, play hub
  ['title', `at('title')`],
  ['title-kids', `kids(); at('title')`],
  ['title-december', `${XMAS} at('title')`],
  ['title-newyear', `clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; at('title')`],
  ['title-nye', `clockNow = () => new Date(2026, 11, 31, 21); seasonMemo.t = -1; save.newyear = null; at('title')`],
  ['whats-new', `at('title'); wnShow = true; wnT = 2`],
  ['settings', `at('title'); navCard = 'settings'`],
  ['online-off', `at('title'); S().online = false; navCard = 'online'`],
  ['welcome', `at('welcome')`],
  ['playhub', `at('playhub')`],
  // map, street, quick play
  ['map', `curShop = 'pizza'; at('map')`],
  ['map-expert', `curShop = 'bakery'; for (let i = 15; i < 20; i++) levelsOf('bakery')[i] = i < 17 ? 3 : 0; at('map')`],
  ['map-hint-card', `curShop = 'pizza'; save.mode = 'hard'; at('map'); modeTip = { mode: 'hard', t: 1 }`],
  ['food-street', `townFree = false; at('town')`],
  ['free-kitchen', `townFree = true; at('town')`],
  ['quick-play', `at('plaza'); townPage('levels', { shop: 1, quick: true }); step(2)`],
  ['district-levels', `at('plaza'); townPage('levels', { shop: 1, quick: false }); step(2)`],
  // kitchens
  ...KITCH.map(k => ['kitchen-' + k, `busy(${k[0] === 'D' ? 'districtId(' + k.slice(1) + ')' : `'${k}'`})`]),
  ['level-card', `startAny('bakery', 3); screenName = 'play'; P.intro = true; P.introT = 1`],
  ['daily-card', `const d = dailyToday(); startAny(d.shop, 3); screenName = 'play'; P.intro = true; P.introT = 1; P.daily = { n: 0, coins: 0 }`],
  ['pause', `busy('bakery'); P.paused = true`],
  ['results-relaxed-replay', `save.mode = 'relaxed'; startAny('bakery', 3); screenName = 'play'; P.intro = false; P.served = 5; P.coins = 30; P.lost = 0; finishLevel(); Object.assign(P.result, { stars: 3, coins: 30, newBest: true, replay: true, unlock: '9 more stars to open Pizza Place', t: 3 }); step(20)`],
  ['results-0', `result(0)`], ['results-1', `result(1)`], ['results-2', `result(2)`], ['results-3', `result(3)`], ['results-3-bonus', `result(3, 1)`],
  // shop
  ['shop-kitchen', `curShop = 'bakery'; mkShop = 'bakery'; shopTab = 0; backTo = 'title'; at('shop')`],
  ['shop-kitchen-pizza', `mkShop = 'pizza'; shopTab = 0; at('shop')`],
  ['shop-decor', `mkShop = 'bakery'; shopTab = 1; at('shop')`],
  ['shop-makeovers', `mkShop = 'bakery'; shopTab = 2; at('shop')`],
  ['shop-guests', `mkShop = 'bakery'; shopTab = 3; at('shop')`],
  ['after-purchase', `mkShop = 'bakery'; shopTab = 0; at('shop'); ${NAVB}`],
  ['boutique', `mkShop = 'bakery'; at('boutique')`],
  ['boutique-setbook', `mkShop = 'bakery'; at('boutique'); decorStore.book = true`],
  ['boutique-locked', `mkShop = 'bakery'; at('boutique'); Object.assign(decorStore, { set: 22, slot: 0 })`],
  ['studio', `mkShop = 'bakery'; at('studio')`],
  ['mycafe-decor', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; at('mycafe')`],
  ['mycafe-equipment', `myCafe.shop = 'bakery'; myCafe.tab = 'equipment'; myCafe.page = 0; at('mycafe')`],
  ['mycafe-inventory', `myCafe.shop = 'pizza'; myCafe.tab = 'inventory'; at('mycafe')`],
  ['mycafe-rewards', `myCafe.shop = 'pizza'; myCafe.tab = 'rewards'; at('mycafe')`],
  // books and events
  ['sticker-book', `backTo = 'title'; at('book')`],
  ['sticker-book-kids', `kids(); backTo = 'title'; at('book')`],
  ['albums', `at('albums')`],
  ['album', `at('album')`],
  ['friends', `at('friends'); step(20)`],
  ['advent', `${XMAS} at('advent')`],
  ['newyear-party', `clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; save.newyear = { y: 2027, n: 1, seen: 1 }; at('newyear')`],
  ['goals-today', `save.goals = {}; goalsState(); save.goals.d[0].got = save.goals.d[0].n; save.goals.d[1].got = 1; goalsTab = 'day'; at('goals')`],
  ['goals-week', `save.goals = {}; goalsWeek(); save.goals.w[0].got = save.goals.w[0].n; goalsTab = 'week'; at('goals')`],
  ['goals-kids', `kids(); goalsTab = 'day'; at('goals')`],
  // leaderboard, clash
  ['board-ready', `S().online = true; board('ready')`],
  ['board-served', `board('ready'); ranks.tab = 1`],
  ['board-wins', `board('ready'); ranks.tab = 2`],
  ['board-loading', `board('loading')`], ['board-off', `board('off')`], ['board-offline', `board('offline')`],
  ['board-empty', `board('ready'); ranks.data.rows = []; ranks.data.total = 0`],
  ['rival', `board('ready'); at('rival')`],
  ['rival-search', `board('ready'); at('rival'); ONLINE.st = 'searching'`],
  ['name-card', `board('ready'); unameCard()`],
  ['duo', `duoPick = null; at('duo')`],
  ['knockout', `duoPick = null; at('knockout')`],
  ['online-menu', `S().online = true; at('online'); ONLINE.st = 'menu'`],
  ['online-join', `S().online = true; at('online'); ONLINE.st = 'join'; ONLINE.entry = [4, 7]; ONLINE.err = ''`],
  ['online-join-err', `S().online = true; at('online'); ONLINE.st = 'join'; ONLINE.entry = [4, 7, 1, 2]; ONLINE.err = 'No one has that code. Check the numbers!'`],
  ['online-waking', `S().online = true; at('online'); ONLINE.st = 'waking'`],
  ['online-hosting', `S().online = true; at('online'); ONLINE.st = 'hosting'; ONLINE.code = [3, 0, 7, 5]`],
  ['online-lobby', `S().online = true; at('online'); ONLINE.st = 'lobby'; ONLINE.host = true; ONLINE.other = myLook()`],
  ['online-error', `S().online = true; at('online'); ONLINE.st = 'error'; ONLINE.err = 'Could not reach the kitchen. Try again!'`],
  // sync, family
  ['sync', `at('sync')`],
  ['sync-signed-in', `ACC.meta = { email: 'parent@example.com', token: 't' }; SY.meta.acct = { id: 'x', key: '7701 2925 0265 6990', lid: '0'.repeat(64), ek: '' }; at('sync')`],
  ['sync-key', `SY.meta.acct = { id: 'x', key: '7701 2925 0265 6990', lid: '0'.repeat(64), ek: '' }; at('sync'); SY.page = 'key'`],
  ['sync-account', `ACC.meta = { email: 'parent@example.com', token: 't', box: true }; SY.meta.acct = { id: 'x', key: '7701 2925 0265 6990', lid: '0'.repeat(64), ek: '' }; at('sync'); SY.page = 'account'`],
  ['sync-summary', `ACC.meta = { email: 'parent@example.com', token: 't' }; at('sync'); SY.page = 'account'; syncAsk('Signed in', '2 cafés added from your account. Every chef here syncs to your account.', 'Great', null, null)`],
  ['account-signin', `at('sync'); acctCard('signin')`],
  ['account-signup', `at('sync'); acctCard('signup')`],
  ['account-forgot', `at('sync'); acctCard('forgot')`],
  ['recovery-key', `at('sync'); SY.meta.acct = { id: 'x', key: makeFamilyKey(), lid: '0'.repeat(64), ek: '' }; keyCard('recovery')`],
  ['parent-gate', `at('title'); openGate()`],
  ['family-settings', `at('title'); gateEl.classList.add('hidden'); openParent()`],
  // chef, level cards, popups
  ['chefs', `chefPick = false; at('chefs')`],
  ['level-up', `at('title'); save.chefLv = 1; lvCheck(true); lvCard.t = 2`],
  ['level-intro', `at('title'); delete save.chefLv; lvCheck(true); lvCard.t = 2`],
  ['popup', `townFree = false; at('town'); popups.length = 0; popup(500, 320, 'Time for a little break?', '#ffffff', 40); step(3)`],
  ['sticker-toast', `at('playhub'); delete save.stickers.first_cup; stickerToasts.length = 0; award('first_cup'); step(10)`],
];
const browser = await chromium.launch();
const fails = [];
for (const size of sz.split(',')) {
  const [w, h, pad, dpr] = ALL[size];
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => fails.push(`${size} pageerror ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; }, pad);
  // headless Chromium has no env(safe-area-inset-*): give the HTML overlays the same insets the canvas gets
  if (pad) await page.addStyleTag({ content: `.ov { padding: ${pad.split(" ").map(v => `max(8px, ${v})`).join(" ")} !important; }` });
  await page.evaluate(HELPERS + SEED);
  for (const [name, js] of LIST) {
    if (re && !re.test(name)) continue;
    const r = await page.evaluate(`(() => { ${HELPERS}
      clockNow = window.clock0 ||= clockNow; seasonMemo.t = -1; if (typeof ACC === 'object') { ACC.meta = null; ACC.summary = null; } SY.ask = null; popups.length = 0; stickerToasts.length = 0; SY.meta.acct = null; SY.page = 'main';
      wnShow = false; modeTip = null; parts.length = 0; timers.length = 0; save.chefLv = window.lv0 ??= save.chefLv ?? chefLevel(); if (typeof onlineClose === 'function') onlineClose(); PROF.list[PROF.cur].kids = false; P = null; S().leftHand = false; gateEl.classList.add('hidden'); document.querySelectorAll('.ov').forEach(o => o.classList.add('hidden'));
      ${js}; frame(last); return ''; })()`).catch(e => 'error ' + e.message.split('\n')[0]);
    if (r) { fails.push(`${size} ${name}: ${r}`); continue; }
    await page.screenshot({ path: `${out}/${name}-${size}.png` });
  }
  await page.close();
}
await browser.close();
console.log(fails.length ? fails.join('\n') : 'all shots taken');
