// node tools/test/layout-lint.mjs <html> [verbose]
// Measures the menu layout system (STYLE-GUIDE.md 4.1) on every menu screen and overlay, on an iPhone 14 Pro Max
// (932x430 with its notch and home-bar safe areas), an iPad (1180x820 with its safe areas) and a 568x320 phone.
// Everything is measured on screen, in CSS px:
//   header  the title pill, the coin pill, Back/Home and the top-right buttons sit in the same place on every screen
//   text    the smallest text drawn (every fillText is measured through the canvas transform, sprites included)
//   taps    tap areas are 44 or more, at least 8 apart on 568x320, and 16 inside the safe area
//   panels  the panels (rounded boxes 200x120 or bigger) are centred in the safe area, 16 or more inside it
// Tap areas come from targets(), the corner buttons and every inBox() box a screen's down() checks
// (found by tapping far off the stage, which no handler acts on). Prints a table and exits 1 on any problem.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join, dirname } from 'node:path';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { rmSync } from 'node:fs';
const src = resolve(process.argv[2] || 'index.html'), V = process.argv[3] === 'v';
// inBox is a const arrow, so a copy of the page records every box it is asked about (the game itself is unchanged).
const html = await readFile(src, 'utf8'), IB = 'const inBox = (s, x, y, w, h) => ';
if (!html.includes(IB)) throw Error('inBox not found');
const file = join(dirname(src), `.layout-lint-${process.pid}.html`); // next to the page, so its art loads
process.on('exit', () => { try { rmSync(file, { force: true }); } catch (e) {} });
await writeFile(file, html.replace(IB, IB + '(window.__IB && window.__IB.push([x, y, w, h]), inBox0(s, x, y, w, h));\nconst inBox0 = (s, x, y, w, h) => '));
const url = pathToFileURL(file).href;
const MIN_TEXT = 11, MIN_TAP = 44, MIN_GAP = 8, SAFE_IN = 16, CENTRE_TOL = 4;
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px', 3], ['ipad', 1180, 820, '24px 0px 20px 0px', 2], ['small', 568, 320, null, 2]];
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; if (typeof buyAsk !== 'undefined') buyAsk = null; if (typeof lvCard !== 'undefined') lvCard = null; screenName = id; screen().enter?.(); step(2); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
`;
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 3480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = i % 4 ? 3 : 2; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]);
  save.fitted = { pizza: [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0] };
  save.up.ovenSpeed = 2; save.up.ovenSlot = 1; save.up.patience = 1; save.up.bunting = 1;
  save.mycafe = { pizza: { c: 3, r: { tomato: 1, pesto: 1, white: 1, juice: 1 }, got: 1, on: 1 }, bakery: { c: 2, r: { straw: 1, choc: 1, cookie: 1 }, got: 0, on: 0 } };
  save.seen = null; if (typeof mySeen === 'function') mySeen(); S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'pizza';
  })()`;
// [name, setup, kind]: 'menu' screens follow the header standard; 'overlay' cards follow the card rules; 'dom' is HTML
const NAVB = `askBuyUp(tabUps()[0], 0, () => {}); buyAsk.t = -9`;
const WARD_TAB_IDS = ['hats', 'face', 'hold', 'card'];
const LIST = [
  ['title', `at('title')`, 'title'],
  ['kids-title', `PROF.list[PROF.cur].kids = true; at('title')`, 'info'], // kept as it was (Kids mode): measured, not judged
  ['play', `at('playhub')`, 'menu'],
  ['food-street', `townFree = false; at('town')`, 'menu'],
  ['free-kitchen', `townFree = true; at('town')`, 'menu'],
  ['map', `curShop = 'pizza'; at('map')`, 'menu'],
  ['mycafe-decor', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; myDeco.sec = 'sets'; at('mycafe')`, 'menu'],
  ['mycafe-colours', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; myDeco.sec = 'colours'; at('mycafe')`, 'menu'],
  ['mycafe-pieces', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; myDeco.sec = 'pieces'; at('mycafe')`, 'menu'],
  ['mycafe-equipment', `myCafe.shop = 'bakery'; myCafe.tab = 'equipment'; myCafe.page = 0; at('mycafe')`, 'menu'],
  ['mycafe-inventory', `myCafe.shop = 'pizza'; myCafe.tab = 'inventory'; at('mycafe')`, 'menu'],
  ['mycafe-front', `save.fstock = { 1: 2047, 4: 7 }; save.front = [1, 1, 4, 0, 1, 1, 0, 0, 1, 1, 1]; myCafe.shop = 'bakery'; myCafe.tab = 'front'; at('mycafe')`, 'menu'],
  ['mycafe-chef', `myCafe.shop = 'bakery'; myCafe.tab = 'chef'; at('mycafe')`, 'menu'],
  ['mycafe-rewards', `myCafe.shop = 'pizza'; myCafe.tab = 'rewards'; at('mycafe')`, 'menu'],
  ['shop-kitchen', `curShop = 'bakery'; mkShop = 'bakery'; shopTab = 0; backTo = 'title'; at('shop')`, 'menu'],
  ['shop-guests', `mkShop = 'bakery'; shopTab = 3; at('shop')`, 'menu'],
  ['shop-decor', `mkShop = 'bakery'; shopTab = 1; at('shop')`, 'menu'],
  ['shop-makeovers', `mkShop = 'bakery'; shopTab = 2; at('shop')`, 'menu'],
  ['decor-collections', `mkShop = 'bakery'; at('boutique')`, 'menu'],
  ['decor-setbook', `mkShop = 'bakery'; at('boutique'); decorStore.book = true`, 'menu'],
  ['decor-locked', `mkShop = 'bakery'; at('boutique'); Object.assign(decorStore, { set: 22, slot: 0 })`, 'menu'],
  ['decor-buyall-card', `mkShop = 'bakery'; at('boutique'); save.coins = 9000; Object.assign(decorStore, { set: 10, slot: 0, full: true, confirm: 'all' })`, 'overlay'],
  ['decor-prestige', `mkShop = 'bakery'; at('boutique'); Object.assign(decorStore, { set: collections.findIndex(c => c.icon === 'diamond'), slot: 0, full: true })`, 'menu'],
  ['decor-setbook-3', `mkShop = 'bakery'; at('boutique'); decorStore.book = true; decorStore.page = 2`, 'menu'],
  ['fronts', `save.coins = 9000; at('fronts'); Object.assign(frontStore, { set: 0, slot: 0, book: false, zoom: false, full: false, confirm: false })`, 'menu'],
  ['fronts-full', `save.coins = 9000; at('fronts'); Object.assign(frontStore, { set: 12, slot: 0, book: false, zoom: false, full: true, confirm: false })`, 'menu'],
  ['fronts-book', `at('fronts'); Object.assign(frontStore, { book: true, page: 1, zoom: false, confirm: false })`, 'menu'],
  ['fronts-buyall-card', `save.coins = 90000; at('fronts'); Object.assign(frontStore, { set: 0, slot: 0, book: false, zoom: false, full: true, confirm: 'all' })`, 'overlay'],
  ['fronts-buy-card', `save.coins = 9000; at('fronts'); Object.assign(frontStore, { set: 0, slot: 2, book: false, zoom: false, full: false, confirm: true })`, 'overlay'],
  ['studio', `mkShop = 'bakery'; at('studio')`, 'menu'],
  ['leaderboard', `ranks.from = 'title'; at('board')`, 'menu'],
  ['leaderboard-ready', `ranks.from = 'title'; at('board'); ranks.state = 'ready'; ranks.data = { page: 0, total: 9, mine: { id: 1234, alias: 5, score: 42, place: 2, breaks: 0, name: null }, rows: [{ id: 77, alias: 1, score: 60, place: 1, breaks: 2, name: 'Pancake42' }, { id: 1234, alias: 5, score: 42, place: 2, breaks: 0, name: null }, { id: 905, alias: 9, score: 40, place: 3, breaks: 0, name: 'Muffin7' }, { id: 31, alias: 2, score: 12, place: 4, breaks: 1, name: null }] }`, 'menu'],
  ['sync', `at('sync')`, 'menu'],
  ['sticker-book', `backTo = 'title'; at('book')`, 'menu'],
  ['2-players', `duoPick = null; at('duo')`, 'menu'],
  ['online-lobby', `S().online = true; ONLINE.st = 'menu'; at('online')`, 'menu'],
  ['chef-picker', `chefPick = false; at('chefs')`, 'menu'],
  // the chef screen and the wardrobe (zs_wardrobe.js): the chef's panel with a name waiting for a grown-up, Kids mode (no name),
  // each of the wardrobe's seven tabs, a second page, and the Shop's Chef tab (an item to buy, a locked one, Kids mode)
  ['chef-screen-waiting', `PROF.list[PROF.cur].uname = { name: 'Cookie9', want: 'Waffle7' }; chefPick = false; at('chefs')`, 'menu'],
  ['chef-screen-kids', `PROF.list[PROF.cur].kids = true; chefPick = false; at('chefs')`, 'menu'],
  ...WARD_TAB_IDS.map((t, i) => ['wardrobe-' + t, `save.ward = ['partyhat', 'cap', 'starclip', 'shades', 'monocle', 'bowtie', 'balloon', 'cardStars', 'blushPeach']; at('wardrobe'); WD.tab = ${i}`, 'menu']),
  ['wardrobe-kids', `PROF.list[PROF.cur].kids = true; at('wardrobe'); WD.tab = 0`, 'menu'],
  ['shop-chef', `shopTab = 4; backTo = 'title'; at('shop'); wardDraw('shop'); WD.tab = 0; wardTap(WARD_BY.partyhat, 'shop', 0, 0)`, 'menu'],
  ['shop-chef-page2', `shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 0; wardScrollTo('shop', 'crown'); wardTap(WARD_BY.goldcrown || WARD_BY.crown, 'shop', 0, 0)`, 'menu'],
  ['shop-chef-short', `shopTab = 4; at('shop'); save.coins = 40; wardDraw('shop'); WD.tab = 0; wardTap(WARD_BY.starcrown, 'shop', 0, 0)`, 'menu'],
  ['shop-chef-kids', `PROF.list[PROF.cur].kids = true; shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 0; wardScrollTo('shop', 'crown')`, 'menu'],
  ['shop-chef-card', `shopTab = 4; at('shop'); wardDraw('shop'); WD.tab = 3`, 'menu'],
  ['chef-reset', `delete PROF.list[PROF.cur].uname; save.ward = []; save.coins = 3480; chefPick = false; at('chefs')`, 'menu'],
  ['goals-today', `save.goals = {}; goalsState(); save.goals.d[0].got = save.goals.d[0].n; save.goals.d[1].got = 1; save.goals.d[2].got = save.goals.d[2].n; save.goals.d[2].paid = 1; goalsTab = 'day'; at('goals')`, 'menu'],
  ['goals-week', `save.goals = {}; goalsWeek(); save.goals.w.forEach(q => { q.got = q.n; q.paid = 1; }); goalsTab = 'week'; at('goals')`, 'menu'],
  ['goals-week-open', `save.goals = {}; goalsWeek(); save.goals.w[0].got = save.goals.w[0].n; goalsTab = 'week'; at('goals')`, 'menu'],
  ['goals-kids', `PROF.list[PROF.cur].kids = true; goalsTab = 'day'; at('goals')`, 'menu'],
  ['settings', `at('title'); navCard = 'settings'`, 'overlay'],
  ['online-off', `at('title'); S().online = false; navCard = 'online'`, 'overlay'],
  ['are-you-sure', `mkShop = 'bakery'; shopTab = 0; at('shop'); ${NAVB}`, 'overlay'],
  ['level-card', `startAny('bakery', 3); at('play'); P.intro = true; P.introT = 1`, 'overlay'],
  ['pause', `startAny('bakery', 3); at('play'); P.intro = false; P.paused = true`, 'overlay'],
  ['results', `save.mode = 'normal'; startAny('bakery', 3); at('play'); P.intro = false; P.served = 6; P.coins = 60; P.lost = 0; finishLevel(); P.result.t = 3; step(20)`, 'overlay'],
  // (layout audit) a Relaxed replay with every line on: New best, Replay pay and the unlock pill over the buttons
  ['results-unlock', `save.mode = 'relaxed'; startAny('bakery', 3); at('play'); P.intro = false; P.served = 5; P.coins = 30; P.lost = 0; finishLevel(); Object.assign(P.result, { stars: 3, coins: 30, newBest: true, replay: true, unlock: '9 more stars to open Pizza Place', t: 3 }); step(20)`, 'overlay'],
  // a replay of a 3-starred level: "Replay pay" beside the guests served (with lost guests, the widest row) and the bonus
  ['results-replay', `save.mode = 'normal'; ((save.ms ||= {}).normal ||= {}).bakery = { 3: 3 }; startAny('bakery', 3); at('play'); P.intro = false; P.served = 6; P.score = 60; P.coins = 60; P.lost = 2; finishLevel(); P.result.t = 3; step(20)`, 'overlay'],
  ['level-up', `at('title'); save.chefLv = 1; lvCheck(true); lvCard.t = 2`, 'overlay'],
  ['level-intro', `at('title'); delete save.chefLv; lvCheck(true); lvCard.t = 2`, 'overlay'],
  ['pop-up', `townFree = false; at('town'); popups.length = 0; popup(500, 320, 'Time for a little break?', '#ffffff', 40); step(3)`, 'overlay'],
  ['welcome', `at('welcome')`, 'menu'],
  ['sync-signed-in', `ACC.meta = { email: 'parent@example.com', token: 't' }; SY.meta.acct = { id: 'x', key: '7701 2925 0265 6990', lid: '0'.repeat(64), ek: '' }; at('sync')`, 'menu'],
  ['sync-key', `SY.meta.acct = { id: 'x', key: '7701 2925 0265 6990', lid: '0'.repeat(64), ek: '' }; at('sync'); SY.page = 'key'`, 'menu'],
  ['sync-account', `ACC.meta = { email: 'parent@example.com', token: 't' }; at('sync'); SY.page = 'account'`, 'menu'],
  // (over the Account page: the main page's chef card behind the dim isn't part of the card)
  ['sync-summary', `ACC.meta = { email: 'parent@example.com', token: 't' }; at('sync'); SY.page = 'account'; syncAsk('Signed in', '2 cafés added from your account. Every chef here syncs to your account.', 'Great', null, null)`, 'overlay'],
  ['account-signin', `at('sync'); acctCard('signin')`, 'dom'],
  ['account-signup', `at('sync'); acctCard('signup')`, 'dom'],
  ['recovery-key', `at('sync'); SY.meta.acct = { id: 'x', key: makeFamilyKey(), lid: '0'.repeat(64), ek: '' }; keyCard('recovery')`, 'dom'],
  ['username', `ranks.from = 'title'; at('board'); unameCard()`, 'dom'],
  // New Year (zh_newyear.js): the title on New Year's Eve after dark (countdown ribbon, balloons, advent present), in the
  // New Year look, the party card, and My Café's Decor page with the party garland's spot
  ['title-new-years-eve', `clockNow = () => new Date(2026, 11, 31, 21); seasonMemo.t = -1; save.newyear = null; at('title')`, 'title'],
  ['title-new-year', `clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; at('title')`, 'title'],
  ['kids-title-new-year', `clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; PROF.list[PROF.cur].kids = true; at('title')`, 'info'],
  ['new-year-party', `popups.length = 0; clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; save.newyear = { y: 2027, n: 1, seen: 1 }; at('newyear')`, 'menu'],
  ['mycafe-decor-party', `popups.length = 0; clockNow = () => new Date(2027, 0, 2, 11); seasonMemo.t = -1; save.party = 1; myCafe.shop = 'pizza'; myCafe.tab = 'decor'; at('mycafe'); myDeco.page = decorPageOf(null, MY_PARTY); step(2)`, 'menu'],
  // (layout audit, Dec 17) the screens that still drew their own old title pill
  ['albums', `at('albums')`, 'menu'],
  ['album', `albumShop = 'bakery'; at('album')`, 'menu'],
  ['friends', `friendReturn = -1; at('friends')`, 'menu'],
  // Trophy room (zx_trophies.js): the shelves, and a trophy's card
  ['trophies', `at('trophies')`, 'menu'],
  ['trophy-card', `at('trophies'); trBig = { kind: 'shop', shop: 'district3' }; step(2)`, 'menu'],
  ['advent', `clockNow = () => new Date(2026, 11, 17, 12); seasonMemo.t = -1; at('advent')`, 'menu'],
  ['knockout', `duoPick = null; at('knockout')`, 'menu'],
  ['parent-gate', `at('title'); openGate()`, 'dom'],
  ['family-settings', `at('title'); gateEl.classList.add('hidden'); openParent()`, 'dom'],
];
// Runs in the page: draws the screen once with the canvas instrumented, then collects every measure.
const MEASURE = `(kind) => {
  const R = window.__LL = { texts: [], pills: [], coins: [], rects: [], geo: [], btns: [], n: 0 };
  const css = (m, x, y) => ({ x: (m.a * x + m.c * y + m.e) / DPR, y: (m.b * x + m.d * y + m.f) / DPR });
  if (!window.__LLon) {
    window.__LLon = true;
    const P2 = CanvasRenderingContext2D.prototype, fill = P2.fillText, rrO = window.rr, pillO = window.pill, coinO = window.coinPill, sprO = window.sprite, blitO = window.blit, fsO = window.fs;
    let sprKey = [], lastRR = null;
    // geometry for the overlap rules, in the drawing canvas's device px: text boxes, stroked boxes (borders), filled boxes (surfaces)
    const geo = (g, item) => { const L = window.__LL; if (!L || !L.on || /^(shopMini|storeMini)/.test(sprKey.at(-1) || '')) return; item.o = L.n++; if (g.canvas === cv) L.geo.push({ ...item, r: item.r.map(v => v / DPR) }); else if (sprKey.length) (g.canvas.__g ||= []).push(item); };
    const devRect = (m, x, y, w, h) => { const a = { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f }, b = { x: m.a * (x + w) + m.c * (y + h) + m.e, y: m.b * (x + w) + m.d * (y + h) + m.f }; return [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)]; };
    P2.fillText = function (s, x, y, mw) {
      const L = window.__LL; if (L && L.on && String(s).trim() && this.globalAlpha > 0.4) {
        const m = this.getTransform(), px = parseFloat((this.font.match(/([\\d.]+)px/) || [])[1] || 0), k = Math.hypot(m.a, m.b);
        let f = 1; if (mw && mw > 0) { const w = this.measureText(s).width; if (w > mw) f = mw / w; }
        const e = { s: String(s), size: px * k * f / DPR, key: sprKey.at(-1) || '' };
        { const tw = Math.min(this.measureText(s).width, mw > 0 ? mw : 1e9), ox = this.textAlign === 'left' || this.textAlign === 'start' ? 0 : this.textAlign === 'right' || this.textAlign === 'end' ? -tw : -tw / 2, sz = px * f;
          if (Math.abs(m.b) < 1e-6 && this.globalAlpha > 0.9) geo(this, { t: 'text', s: String(s), r: devRect(m, x + ox, y - sz / 2, tw, sz) }); }
        if (this.canvas === cv) { const p = css(m, x, y); e.x = p.x; e.y = p.y; L.texts.push(e); }
        else if (sprKey.length) (this.canvas.__t ||= []).push({ s: e.s, key: e.key, dev: px * k * f, sx: m.a * x + m.c * y + m.e, sy: m.b * x + m.d * y + m.f });
        else L.texts.push(e);
      }
      return fill.apply(this, arguments);
    };
    window.sprite = function (key, w, h, draw) { const c = sprO(key, w, h, (cx, cy) => { sprKey.push(key); try { draw(cx, cy); } finally { sprKey.pop(); } }); if (c) c.__key = key; return c; };
    window.fs = function (fill, lw = 4, stroke) { const L = window.__LL; if (L && L.on && lastRR && lastRR.g === ctx && ctx.globalAlpha > 0.4) { if (lw) geo(ctx, { t: 'border', r: lastRR.r }); if (fill) geo(ctx, { t: 'surf', r: lastRR.r }); } lastRR = null; return fsO.apply(this, arguments); };
    window.blit = function (c, x, y, w, h, k = 1) {
      const L = window.__LL;
      if (L && L.on && c && c.__t && ctx.canvas === cv && ctx.globalAlpha > 0.4) {
        const m = ctx.getTransform(), mk = Math.hypot(m.a, m.b), per = (w * k * mk) / c.width; // device px per sprite px
        const sx = (w * k) / c.width, x0 = x - (w * k) / 2, y0 = y - (h * k) / 2;
        for (const t of c.__t) { const p = css(m, x0 + t.sx * sx, y0 + t.sy * sx); L.texts.push({ s: t.s, size: t.dev * per / DPR, key: t.key, x: p.x, y: p.y, spr: 1 }); }
      }
      if (L && L.on && c && ctx.canvas === cv && ctx.globalAlpha > 0.4 && Math.abs(ctx.getTransform().b) < 1e-6) {
        const m = ctx.getTransform(), sx = (w * k) / c.width, x0 = x - (w * k) / 2, y0 = y - (h * k) / 2;
        const map = r => { const a = css(m, x0 + r[0] * sx, y0 + r[1] * sx), b = css(m, x0 + r[2] * sx, y0 + r[3] * sx); return [a.x, a.y, b.x, b.y]; };
        for (const g of c.__g || []) L.geo.push({ ...g, r: map(g.r), o: L.n++ });
        if (/^(shopMini|storeMini)/.test(c.__key || '')) L.geo.push({ t: 'img', r: map([0, 0, c.width, c.height]), o: L.n++ });
      }
      return blitO.apply(this, arguments);
    };
    // drawn buttons (button() is centred, offPill() is top-left), in CSS px, for the row and column rules
    const btnO = window.button, offO = window.offPill;
    const btnRec = (x, y, w, h, kind) => { const L = window.__LL; if (!L || !L.on || ctx.canvas !== cv || ctx.globalAlpha < 0.4) return; const m = ctx.getTransform(); if (Math.abs(m.b) > 1e-6) return; const a = css(m, x, y), b = css(m, x + w, y + h); const q = { r: [Math.min(a.x, b.x), Math.min(a.y, b.y), Math.max(a.x, b.x), Math.max(a.y, b.y)], kind, o: L.n++ }; L.btns.push(q); return q; };
    const btnEnd = q => { if (q) q.e = window.__LL.n; }; // (what the button draws of itself isn't a card over it)
    window.button = function (x, y, w, h) { const q = btnRec(x - w / 2, y - h / 2, w, h, 'btn'); const v = btnO.apply(this, arguments); btnEnd(q); return v; };
    window.offPill = function (x, y, w, h) { const q = btnRec(x, y, w, h, 'off'); const v = offO.apply(this, arguments); btnEnd(q); return v; };
    for (const k of ['fillView', 'dim']) { const fv = window[k]; window[k] = function () { const L = window.__LL; if (L && L.on && ctx.canvas === cv) L.veil = L.n++; return fv.apply(this, arguments); }; } // a dimmed page under a card
    window.pill = function (x, y, w, h) { const L = window.__LL; if (L && L.on && ctx.canvas === cv) { const m = ctx.getTransform(), a = css(m, x, y), b = css(m, x + w, y + h); L.pills.push({ x, y, w, h, c: [a.x, a.y, b.x, b.y] }); } return pillO.apply(this, arguments); };
    window.coinPill = function (x0, y = 66, w = 170, h = 58) { const L = window.__LL; if (L && L.on && ctx.canvas === cv) { const m = ctx.getTransform(), a = css(m, x0, y), b = css(m, x0 + w, y + h); L.coins.push([a.x, a.y, b.x, b.y]); } return coinO.apply(this, arguments); };
    window.rr = function (x, y, w, h, r) { const L = window.__LL; if (L && L.on) { const m = ctx.getTransform(); lastRR = Math.abs(m.b) < 1e-6 ? { g: ctx, r: devRect(m, x, y, w, h), sw: w, sh: h } : null; }
      if (L && L.on && ctx.canvas === cv && w >= 260 && h >= 150) { const m = ctx.getTransform(); if (Math.abs(m.b) < 1e-6) { const a = css(m, x, y), b = css(m, x + w, y + h); L.rects.push([a.x, a.y, b.x, b.y, L.n++]); /* the 5th: draw order, to tell a card's panel from the dimmed page under it */ } } return rrO.apply(this, arguments); };
  }
  spriteCache.clear(); bgCache.clear(); R.on = true; frame(last); R.on = false;
  // sprite text sizes: a sprite's own text size is px * its scale; on screen it is that times the blit's device px per sprite px
  const out = { safe: { ...safe }, W, H, SC, texts: R.texts.filter(t => t.x === undefined || (t.x > -20 && t.x < W + 20 && t.y > -20 && t.y < H + 20)) };
  out.title = kind === 'menu' ? (R.pills.find(p => Math.abs(p.x + p.w / 2 - 500) < 14 && p.y < 130 && p.h >= 40 && p.h <= 70) || null) : null;
  out.coins = R.coins[0] || null;
  // each corner button's tap area (r) and its drawn face (f): on menus with a header row the face can be smaller and is
  // centred on the header row (zo_layout.js hdrFit)
  out.hud = hudButtons().map(b => { const v = b.v || b.w, cx = b.x + b.w / 2, cy = b.cyv ?? b.y + b.h / 2; return { id: b.id, r: [b.x, b.y, b.x + b.w, b.y + b.h], f: [cx - v / 2, cy - v / 2, cx + v / 2, cy + v / 2] }; });
  // an overlay on a kitchen only takes its own taps (the kitchen's are asleep under it)
  const tg = kind === 'overlay' && screenName === 'play' ? [] : (screen().targets ? screen().targets() : []);
  const extra = (typeof navBought !== 'undefined' && navBought && typeof navBoughtTargets === 'function') ? navBoughtTargets() : (typeof buyAsk !== 'undefined' && buyAsk) ? buyAskTargets() : [];
  const toCss = t => [OX + (t.x - t.w / 2) * SC, OY + (t.y - t.h / 2) * SC, OX + (t.x + t.w / 2) * SC, OY + (t.y + t.h / 2) * SC];
  out.targets = tg.concat(extra).map(t => ({ id: t.id, r: toCss(t) }));
  if (kind === 'overlay' && P && screenName === 'play') { const rb = (P.result && typeof resultButtons === 'function') ? resultButtons() : []; out.targets.push(...rb.map(t => ({ id: t.id, r: toCss(t) }))); }
  // every box down() checks for a tap far off the stage (no handler acts on it)
  window.__IB = []; try { screen().down({ s: { x: -99999, y: -99999 }, s0: { x: -99999, y: -99999 }, x: -99999, y: -99999, data: {}, id: 99, t0: 0, lt: 0, moved: 0 }); } catch (e) {}
  // Food Street's cards answer when the finger lifts (streetTap), so ask it too
  if (screenName === 'town' && typeof streetTap === 'function') try { streetTap({ x: -99999, y: -99999 }); } catch (e) {}
  const ib = window.__IB; window.__IB = null;
  const seen = new Set(out.targets.map(t => t.r.map(Math.round).join()));
  // Known exceptions (STYLE-GUIDE 4.1) are measured and listed, not failed (their ids end in *): the level map's
  // shop ribbon, and the ten piece tiles (87 x 108, 3 apart) of Decor collections and Shop fronts.
  const known = (x, y, w, h) => screenName === 'map' && Math.abs(x - 500) < 1 && Math.abs(y - sectionY) < 1 ? 'map-ribbon*'
    : (screenName === 'boutique' ? !decorStore.book : screenName === 'fronts' && !frontStore.book) && w === 87 && h === 108 ? 'piece-tile*' : null;
  ib.forEach(([x, y, w, h], i) => { if (!(w > 0 && h > 0) || x < -200 || x > 1200 || y < -200 || y > 900) return; const r = toCss({ x, y: y + ((screenName === 'boutique' ? !decorStore.book : screenName === 'fronts' && !frontStore.book) && y > 200 && typeof DC_DY === 'number' ? DC_DY : 0), w, h }), k = r.map(Math.round).join(); if (!seen.has(k)) { seen.add(k); out.targets.push({ id: known(x, y, w, h) || 'box' + i, r }); } });
  out.btns = R.btns; out.veil = R.veil; out.panels = R.rects; out.geo = R.geo.filter(g => g.r[2] > 0 && g.r[0] < W && g.r[3] > 0 && g.r[1] < H);
  return out;
}`;
const DOM = `() => {
  const vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && e.offsetParent !== null; };
  const ov = [...document.querySelectorAll('.ov')].find(o => !o.classList.contains('hidden'));
  if (!ov) return null;
  const texts = [], targets = [];
  ov.querySelectorAll('*').forEach(e => { if (!vis(e)) return; const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (own) texts.push({ s: e.textContent.trim().slice(0, 30), size: parseFloat(getComputedStyle(e).fontSize) });
    if (e.matches('button, a, input, .btn, .link, label.row')) {
      // only the part a finger can reach: clipped by any scrolling box it sits in; a target scrolled out of view isn't measured
      const r = e.getBoundingClientRect(); let v = [r.left, r.top, r.right, r.bottom];
      for (let p = e.parentElement; p && p !== ov; p = p.parentElement) { const o = getComputedStyle(p).overflowY; if (o === 'auto' || o === 'scroll' || o === 'hidden') { const c = p.getBoundingClientRect(); v = [Math.max(v[0], c.left), Math.max(v[1], c.top), Math.min(v[2], c.right), Math.min(v[3], c.bottom)]; } }
      if (v[2] - v[0] >= 1 && v[3] - v[1] >= Math.min(1, r.height) && (v[3] - v[1] >= r.height - 0.5 || v[3] - v[1] >= 44)) targets.push({ id: e.id || e.textContent.trim().slice(0, 14), r: v });
    } });
  const card = ov.querySelector('.card:not(.hidden)') || ov.firstElementChild, cr = card.getBoundingClientRect();
  return { safe: { ...safe }, W, H, SC, texts, targets, title: null, coins: null, hud: [], panels: [[cr.left, cr.top, cr.right, cr.bottom]], dom: 1 };
}`;
const browser = await chromium.launch();
const errors = [], rows = [], problems = [], res = {}, knownSeen = new Set();
for (const [size, w, h, pad, dpr] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${size}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; }, pad);
  await page.evaluate(HELPERS + SEED);
  for (const [name, js, kind] of LIST) {
    let m;
    try {
      m = await page.evaluate(`(() => { ${HELPERS}
        clockNow = window.clock0 ||= clockNow; seasonMemo.t = -1; if (typeof ACC === 'object') { ACC.meta = null; ACC.summary = null; } SY.ask = null; popups.length = 0; SY.meta.acct = null; SY.page = 'main';
        PROF.list[PROF.cur].kids = false; P = null; S().leftHand = false; gateEl.classList.add('hidden'); document.querySelectorAll('.ov').forEach(o => o.classList.add('hidden'));
        ${js}; return (${kind === 'dom' ? DOM : MEASURE})(${JSON.stringify(kind)}); })()`);
    } catch (e) { errors.push(`${size} ${name}: ${e.message.split('\n')[0]}`); continue; }
    if (!m) { errors.push(`${size} ${name}: nothing shown`); continue; }
    (res[name] ||= {})[size] = { ...m, kind };
  }
  await page.evaluate(() => { PROF.list[PROF.cur].kids = false; });
  await page.close();
}
// Chef Level on every screen we support (Jared, Dec 17: "I need this to work with all screens"): the title's level medal,
// the Food Street level pill and the level-up and "Your Chef Level" cards, on phones and tablets, with the camera cutout on
// either side, right and left hand, and Kids mode. Checked at a short, a long and the top title:
//   medal   inside the chef button, inside the safe area (16 in, or the Kids title's own corner margin), number 11 px or more
//   pill    16 inside the safe area, 8 or more above the shop cards, its labels 8 or more apart, small label 11 px or more
//           (Kids mode has no Food Street pill: its Free Kitchen header has none)
//   cards   inside the safe area, centred in it, buttons inside the card, smallest text 11 px or more
const CL_SIZES = [
  ['iphone-se', 667, 375, null], ['promax-cutout-left', 932, 430, '0px 0px 21px 59px'], ['promax-cutout-right', 932, 430, '0px 59px 21px 0px'],
  ['ipad', 1024, 768, '24px 0px 20px 0px'], ['ipad-pro', 1366, 1024, '24px 0px 20px 0px'], ['android-small', 640, 360, null],
  ['android-tall', 915, 412, '0px 0px 0px 32px'], ['small', 568, 320, null]];
// My Café's tabs and Decor's sections go through the full measure (MEASURE) on these screens, both hands, as extra sizes
// in the analysis below ('<screen>/R' and '<screen>/L', with the 8 px gap rule on every one of them). Kids mode has no
// My Café (its title has Snack Time, Free Kitchen and Team Cook): checked that it can't be reached.
const MY_LIST = LIST.filter(([n]) => n.startsWith('mycafe-')), MX_SIZES = [];
for (const [size, w, h, pad] of CL_SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(`${size}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; }, pad);
  await page.evaluate(HELPERS + SEED);
  for (const left of [false, true]) {
    const key = `${size}/${left ? 'L' : 'R'}`; MX_SIZES.push([key]);
    for (const [name, js, kind] of MY_LIST) {
      try {
        const m = await page.evaluate(`(() => { ${HELPERS}
          PROF.list[PROF.cur].kids = false; P = null; S().leftHand = ${left}; resize(); gateEl.classList.add('hidden');
          ${js}; return (${MEASURE})(${JSON.stringify(kind)}); })()`);
        if (m) (res[name] ||= {})[key] = { ...m, kind }; else errors.push(`${key} ${name}: nothing shown`);
      } catch (e) { errors.push(`${key} ${name}: ${e.message.split('\n')[0]}`); }
    }
  }
  { const k = await page.evaluate(() => { PROF.list[PROF.cur].kids = true; const ids = titleButtons().map(b => b.id); PROF.list[PROF.cur].kids = false; return ids; });
    if (k.includes('mCafe') || k.includes('cafe')) problems.push(`${size} Kids: My Café is reachable from the Kids title`); }
  for (const left of [false, true]) for (const kids of [false, true]) for (const st of [105, 185, 780]) {
    const lv = await page.evaluate(`(() => { ${HELPERS}
      S().leftHand = ${left}; PROF.list[PROF.cur].kids = ${kids}; resize();
      const ids = allShops(); ids.forEach(id => { const l = levelsOf(id); for (let i = 0; i < 20; i++) l[i] = 0; }); let left = ${st};
      for (const id of ids) { const l = levelsOf(id); for (let i = 0; i < 20 && left > 0; i++) { const s = Math.min(3, left); l[i] = s; left -= s; } }
      const P = [], sl = safe.l, sr = W - safe.r, stp = safe.t, sb = H - safe.b, r1 = v => Math.round(v * 10) / 10, kids = ${kids};
      // the title's medal (stage-free: the chef button is placed in CSS px)
      at('title'); const b = hudButtons().find(q => q.id === 'chefs');
      if (!b) P.push('no chef button'); else {
        const k = b.w / 100, cx = b.x + b.w / 2, cy = b.y + b.h / 2, m = kids ? 10 : 16;
        const med = [cx + (-31 - 19) * k, cy + (31 - 19) * k, cx + (-31 + 19) * k, cy + (31 + 19) * k];
        if (med[0] < b.x - 0.5 || med[1] < b.y - 0.5 || med[2] > b.x + b.w + 0.5 || med[3] > b.y + b.h + 0.5) P.push('medal outside the chef button');
        if (med[0] < sl + m - 0.5 || med[1] < stp + m - 0.5 || med[2] > sr - m + 0.5 || med[3] > sb) P.push('medal ' + r1(Math.min(med[0] - sl, med[1] - stp, sr - med[2])) + ' from the safe edge < ' + m);
        if (TY.min * k < 11 - 0.05) P.push('medal number ' + r1(TY.min * k) + 'px < 11');
      }
      // the Food Street pill (not in Kids mode: Free Kitchen has no pill)
      if (!kids) {
        townFree = false; at('town');
        const q = lvPillParts(), x0 = 500 - q.w / 2, x1 = 500 + q.w / 2, top = HDR.row2, bot = top + LV_PILL_H;
        const a = toScreen(x0, top), c = toScreen(x1, bot), cardTop = toScreen(0, townPos(0).y - 89).y;
        if (a.x < sl + 16 - 0.5 || c.x > sr - 16 + 0.5 || a.y < stp + 16 - 0.5) P.push('pill ' + r1(Math.min(a.x - sl, sr - c.x, a.y - stp)) + ' from the safe edge < 16');
        if (c.y + 8 > cardTop + 0.5) P.push('pill ' + r1(cardTop - c.y) + ' above the shop cards < 8');
        const nameEnd = x0 + SP.m + 40 + SP.s + q.nw, rightStart = x1 - SP.m - q.rw;
        if (nameEnd + SP.s > rightStart + 0.5) P.push('pill labels ' + r1(rightStart - nameEnd) + ' apart < 8');
        if (TY.min * SC < 11 - 0.05) P.push('pill label ' + r1(TY.min * SC) + 'px < 11');
      }
      // the two cards (on the title in Kids mode, Food Street otherwise)
      for (const intro of [false, true]) {
        if (kids) at('title'); else { townFree = false; at('town'); }
        const key = kids ? 'chefLvK' : 'chefLv'; if (intro) delete save[key]; else save[key] = Math.max(1, chefLevel() - 1); lvDue = false; lvCheck(true);
        if (!lvCard) { if (chefLevel() > 1) P.push((intro ? 'intro' : 'level-up') + ' card did not open'); continue; }
        const a = toScreen(500 - LV_W / 2, 320 - LV_H / 2), c = toScreen(500 + LV_W / 2, 320 + LV_H / 2), nm = intro ? 'intro card' : 'level-up card';
        if (a.x < sl - 0.5 || a.y < stp - 0.5 || c.x > sr + 0.5 || c.y > sb + 0.5) P.push(nm + ' outside the safe area');
        if (Math.abs((a.x + c.x) / 2 - (sl + sr) / 2) > 4) P.push(nm + ' ' + r1((a.x + c.x) / 2 - (sl + sr) / 2) + ' off the safe centre');
        for (const t of lvTargets()) { const p0 = toScreen(t.x - t.w / 2, t.y - t.h / 2), p1 = toScreen(t.x + t.w / 2, t.y + t.h / 2); if (p0.x < a.x || p1.x > c.x || p1.y > c.y) P.push(nm + ' button ' + t.id + ' outside the card'); if (p1.y - p0.y < 44) P.push(nm + ' button ' + t.id + ' ' + r1(p1.y - p0.y) + ' tall < 44'); }
        if (TY.min * SC < 11 - 0.05) P.push(nm + ' text ' + r1(TY.min * SC) + 'px < 11');
        lvCard = null;
      }
      // the header line on the main menus: corner faces centred on the header row (within 1 px), 16 from the sides and
      // 8 from the top of the safe area, tap areas inside it
      if (${st} === 105) for (const scr of ['playhub', 'mycafe', 'shop', 'boutique', 'map', 'book', 'duo', 'board', 'sync', 'goals']) {
        if (!screens[scr] || (kids && (scr === 'playhub' || scr === 'mycafe' || scr === 'shop' || scr === 'boutique' || scr === 'board' || scr === 'sync'))) continue;
        try { if (scr === 'board') ranks.from = 'title'; at(scr); } catch (e) { P.push(scr + ': ' + e.message); continue; }
        const line = OY + HDR.y * SC;
        for (const b of hudButtons()) { const v = b.v || b.w, cx = b.x + b.w / 2, cy = b.cyv ?? b.y + b.h / 2; if (cy - v / 2 > H / 3) continue;
          if (Math.abs(cy - line) > 1) P.push(scr + ' ' + b.id + ' centre ' + r1(cy - line) + ' off the header line');
          if (cx - v / 2 < sl + 16 - 0.5 || cx + v / 2 > sr - 16 + 0.5 || cy - v / 2 < stp + 8 - 0.5) P.push(scr + ' ' + b.id + ' face too near the safe edge');
          if (b.x < sl - 0.5 || b.y < stp - 0.5 || b.x + b.w > sr + 0.5) P.push(scr + ' ' + b.id + ' tap area outside the safe area');
          if (Math.min(b.w, b.h) < 44) P.push(scr + ' ' + b.id + ' tap ' + r1(Math.min(b.w, b.h)) + ' < 44'); }
      }
      const L = chefLevel(); S().leftHand = false; PROF.list[PROF.cur].kids = false; resize();
      return { L, P };
    })()`);
    const tag = `${left ? 'left' : 'right'} hand${kids ? ', Kids' : ''}`;
    lv.P.forEach(p => problems.push(`chef-level ${size} (${tag}) Lv ${lv.L}: ${p}`));
    rows.push(['chef-level', size, `Lv ${lv.L}, ${tag}`, '', '', '', '', lv.P.length ? lv.P.length + ' problems' : 'ok']);
  }
  await page.close();
}
// The chef screen, the wardrobe and the Shop's Chef tab (zs_wardrobe.js) on the same 8 screens, both hands, with Kids mode:
// judged below with every other menu (header, text, taps, panels).
const CHEF_SCREENS = ['chef-screen-waiting', 'chef-screen-kids', 'wardrobe-hats', 'wardrobe-hold', 'wardrobe-kids', 'shop-chef', 'shop-chef-short', 'shop-chef-card', 'shop-chef-kids', 'chef-reset'];
const EXTRA = [];
for (const [size, w, h, pad] of CL_SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 1 });
  page.on('pageerror', e => errors.push(`${size}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; }, pad);
  await page.evaluate(HELPERS + SEED);
  for (const left of [false, true]) {
    const tag = size + (left ? ' left' : ' right'); EXTRA.push(tag);
    for (const [name, js, kind] of LIST.filter(([n]) => CHEF_SCREENS.includes(n))) {
      let m;
      try {
        m = await page.evaluate(`(() => { ${HELPERS}
          popups.length = 0; PROF.list[PROF.cur].kids = false; P = null; S().leftHand = ${left}; resize(); document.querySelectorAll('.ov').forEach(o => o.classList.add('hidden'));
          ${js}; return (${MEASURE})(${JSON.stringify(kind)}); })()`);
      } catch (e) { errors.push(`${tag} ${name}: ${e.message.split('\n')[0]}`); continue; }
      if (m) (res[name] ||= {})[tag] = { ...m, kind };
    }
  }
  await page.evaluate(() => { PROF.list[PROF.cur].kids = false; S().leftHand = false; });
  await page.close();
}
await browser.close();
await rm(file, { force: true });

const r1 = v => Math.round(v * 10) / 10, rr = a => a.map(Math.round).join(',');
for (const size of [...SIZES.map(q => q[0]), ...MX_SIZES.map(q => q[0]), ...EXTRA]) {
  // the header standard: one place for each piece, taken from the screens that show it
  const menus = Object.entries(res).filter(([, s]) => s[size] && s[size].kind === 'menu').map(([n, s]) => [n, s[size]]);
  const mode = arr => { const c = {}; arr.forEach(v => c[v] = (c[v] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0]; };
  const tY = mode(menus.filter(([, m]) => m.title).map(([, m]) => r1(m.title.c[1]) + '/' + r1(m.title.c[3] - m.title.c[1])));
  const cR = mode(menus.filter(([, m]) => m.coins).map(([, m]) => rr(m.coins)));
  const bR = mode(menus.map(([, m]) => m.hud.find(b => b.id === 'back' || b.id === 'home' || b.id === 'street')).filter(Boolean).map(b => rr(b.r)));
  // the outermost top-right button sits in the same spot on every menu (screens differ in how many sit beside it)
  const rightOf = m => { const R = m.hud.filter(b => b.r[0] > m.W / 2).sort((a, b) => b.r[0] - a.r[0]); return R.length ? rr(R[0].r) : ''; };
  const tR = mode(menus.map(([, m]) => rightOf(m)).filter(Boolean));
  for (const [name, s] of Object.entries(res)) {
    const m = s[size]; if (!m) continue;
    const P = [], sl = m.safe.l, sr = m.W - m.safe.r, st = m.safe.t, sb = m.H - m.safe.b, cx = (sl + sr) / 2;
    // header
    let head = '';
    if (m.kind === 'menu') {
      if (m.title) { const k = r1(m.title.c[1]) + '/' + r1(m.title.c[3] - m.title.c[1]); head = 'title y' + Math.round(m.title.c[1]) + ' h' + Math.round(m.title.c[3] - m.title.c[1]);
        if (k !== tY) P.push(`title at y/h ${k}, others ${tY}`);
        if (Math.abs((m.title.c[0] + m.title.c[2]) / 2 - cx) > 1.5) P.push(`title centre off by ${r1((m.title.c[0] + m.title.c[2]) / 2 - cx)}`); }
      else head = 'no title pill';
      if (m.coins) { head += ' coins x' + Math.round(m.coins[0]) + ' y' + Math.round(m.coins[1]); if (rr(m.coins) !== cR) P.push(`coins at ${rr(m.coins)}, others ${cR}`); }
      // the header row and the corner buttons share one centre line: the title pill, the coin pill and every corner face
      { const faces = m.hud.filter(b => b.f[1] < m.H / 3), lineY = faces.length ? (faces[0].f[1] + faces[0].f[3]) / 2 : null;
        if (lineY != null) { for (const b of faces) if (Math.abs((b.f[1] + b.f[3]) / 2 - lineY) > 1) P.push(`${b.id} centre ${r1((b.f[1] + b.f[3]) / 2 - lineY)} off the header line`);
          if (m.title && Math.abs((m.title.c[1] + m.title.c[3]) / 2 - lineY) > 1.5) P.push(`title centre ${r1((m.title.c[1] + m.title.c[3]) / 2 - lineY)} off the corner buttons' centre`);
          if (m.coins && Math.abs((m.coins[1] + m.coins[3]) / 2 - lineY) > 1.5) P.push(`coins centre ${r1((m.coins[1] + m.coins[3]) / 2 - lineY)} off the corner buttons' centre`); } }
      const b = m.hud.find(q => q.id === 'back' || q.id === 'home' || q.id === 'street'); if (b && rr(b.r) !== bR) P.push(`back at ${rr(b.r)}, others ${bR}`);
      const tr = rightOf(m); if (tr && tr !== tR) P.push(`top-right at ${tr}, others ${tR}`);
    }
    // text
    // left out: the painted shop signs inside shop pictures (art, not text to read) and the "!" dot on a corner button
    const T = m.texts.filter(t => !/^(shopMini|storeMini)/.test(t.key) && t.s !== '!').sort((a, b) => a.size - b.size), small = T.filter(t => t.size < MIN_TEXT - 0.05);
    const minT = T[0] ? r1(T[0].size) : '-';
    if (small.length) P.push(`text < ${MIN_TEXT}px: ` + [...new Set(small.map(t => `"${t.s.slice(0, 24)}" ${r1(t.size)}${V && t.key ? " [" + t.key.split("|")[0] + "]" : ""}`))].slice(0, V ? 99 : 6).join(', ') + (small.length > 6 && !V ? ` (+${small.length - 6})` : ''));
    // text against borders and pictures, and lines per small box (geometry from the drawing, CSS px)
    if (m.geo && m.kind !== 'info' && !m.dom && name !== 'pop-up') { // (a pop-up floats over everything on purpose)
      const G = m.geo, inside = (a, b, t = 0.5) => a[0] >= b[0] - t && a[1] >= b[1] - t && a[2] <= b[2] + t && a[3] <= b[3] + t;
      const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const TX = G.filter(g => g.t === 'text' && g.s !== '!' && g.r[2] - g.r[0] > 2).map(g => ({ ...g, q: [g.r[0] + 1, g.r[1] + 1.5, g.r[2] - 1, g.r[3] - 1.5] }));
      const BOX = G.filter(g => (g.t === 'border' || g.t === 'surf') && g.r[2] - g.r[0] >= 16 && g.r[3] - g.r[1] >= 12);
      const covered = (T, under) => BOX.some(S => S.o > under.o && S.o < T.o && inside(T.q, S.r));
      const seenMsg = new Set(), say = msg => { if (!seenMsg.has(msg)) { seenMsg.add(msg); P.push(msg); } };
      for (const T of TX) {
        if (BOX.some(S => S.t === 'surf' && S.o > T.o && hit(T.q, S.r))) continue; // painted over by a card or pop-up: not on show
        for (const B of BOX) if (B.t === 'border' && hit(T.q, B.r) && !inside(T.q, B.r) && !inside(B.r, T.q) && !covered(T, B)) { say(`"${T.s.slice(0, 22)}" crosses a border${V ? " " + JSON.stringify([T.q.map(Math.round), B.r.map(Math.round)]) : ""}`); break; }
        for (const I of G) if (I.t === 'img' && hit([T.q[0] + 1, T.q[1] + 1, T.q[2] - 1, T.q[3] - 1], I.r) && !covered(T, I)) { say(`"${T.s.slice(0, 22)}" overlaps a picture`); break; }
      }
      for (const B of BOX) {
        const bh = (B.r[3] - B.r[1]) / m.SC, bw = (B.r[2] - B.r[0]) / m.SC; if (bh > 100 || bw > 420) continue;
        const rows = []; TX.filter(T => inside(T.q, B.r) && T.o > B.o).forEach(T => { const cy = (T.r[1] + T.r[3]) / 2, hh = T.r[3] - T.r[1]; if (!rows.some(y => Math.abs(y - cy) < hh * 0.6)) rows.push(cy); });
        if (rows.length > 2) say(`${rows.length} lines in a ${Math.round(bw)}x${Math.round(bh)} box ("${TX.find(T => inside(T.q, B.r) && T.o > B.o).s.slice(0, 18)}")`);
      }
    }
    // taps: hud + targets, in CSS px
    const A = m.hud.map(b => ({ id: 'hud:' + b.id, r: b.r, f: b.f })).concat(m.targets);
    const contains = (a, b) => a.r[0] <= b.r[0] + 0.5 && a.r[1] <= b.r[1] + 0.5 && a.r[2] >= b.r[2] - 0.5 && a.r[3] >= b.r[3] - 0.5;
    const taps = A.filter(a => !A.some(b => b !== a && contains(a, b) && !contains(b, a)) && (a.r[2] - a.r[0]) < m.W * 0.9);
    let minTap = 1e9, minGap = 1e9, gapPair = '';
    taps.forEach((a, i) => {
      const tw = a.r[2] - a.r[0], th = a.r[3] - a.r[1]; if (!a.id.endsWith('*')) minTap = Math.min(minTap, tw, th);
      if (Math.min(tw, th) < MIN_TAP - 0.01) P.push(`${a.id} ${Math.round(tw)}x${Math.round(th)} < ${MIN_TAP}`);
      const cxa = (a.r[0] + a.r[2]) / 2, cya = (a.r[1] + a.r[3]) / 2;
      // a corner button's face keeps SAFE_IN from the sides and bottom and SP.s (8) from the top (it rises to the header
      // row on phones); its tap area only has to stay inside the safe area
      if (a.f && cxa > 0 && cxa < m.W && cya > 0 && cya < m.H && name !== 'food-street' && name !== 'free-kitchen' && name !== 'pop-up' && !m.dom) {
        const f = a.f, topIn = 8;
        if (f[0] < sl + SAFE_IN - 0.5 || f[2] > sr - SAFE_IN + 0.5 || f[1] < st + topIn - 0.5 || f[3] > sb - SAFE_IN + 0.5) P.push(`${a.id} face ${r1(Math.min(f[0] - sl, f[1] - st, sr - f[2], sb - f[3]))} from the safe edge`);
        if (a.r[0] < sl - 0.5 || a.r[1] < st - 0.5 || a.r[2] > sr + 0.5 || a.r[3] > sb + 0.5) P.push(`${a.id} tap area outside the safe area`);
      }
      taps.forEach((b, j) => { if (j <= i) return;
        const dx = Math.max(a.r[0] - b.r[2], b.r[0] - a.r[2]), dy = Math.max(a.r[1] - b.r[3], b.r[1] - a.r[3]), g = Math.max(dx, dy);
        if (g < minGap && !a.id.endsWith('*') && !b.id.endsWith('*')) { minGap = g; gapPair = a.id + '/' + b.id; }
        if ((/^small/.test(size) || size.includes('/')) && g < MIN_GAP - 0.01) P.push(`gap ${a.id}/${b.id} ${r1(g)} < ${MIN_GAP}`);
        else if (g < -0.5 && !a.id.endsWith('*') && !b.id.endsWith('*')) P.push(`tap areas ${a.id}/${b.id} overlap by ${r1(-g)}`); });
    });
    // (layout audit, Dec 17) rows and columns of drawn buttons (button() and offPill()), in CSS px:
    //   heights  buttons side by side in a row, or stacked in a column of one width, are drawn the same height
    //   gaps     three or more like buttons in a row (one height, one width) are evenly spaced
    //   inside   a button that sits mostly on a panel stays inside it (nothing pokes through a panel's border)
    //   over     a row of three or more right above panels is centred over them (equal overhang or inset each side)
    // the studio belongs to another builder (Dec 17): its row findings are listed, not failed
    const scopeKnown = /^studio/.test(name);
    if (m.btns && m.kind !== 'info' && !m.dom && name !== 'pop-up') {
      const B = m.btns.filter(b => b.r[2] - b.r[0] > 12 && b.r[3] - b.r[1] > 12 && b.r[2] > 0 && b.r[0] < m.W && b.r[3] > 0 && b.r[1] < m.H)
        .filter((b, i, a) => a.findIndex(c => c.r.every((v, k) => Math.abs(v - b.r[k]) < 0.5)) === i); // a button redrawn (pressed) counts once
      const cy = b => (b.r[1] + b.r[3]) / 2, cxx = b => (b.r[0] + b.r[2]) / 2, bw = b => b.r[2] - b.r[0], bh = b => b.r[3] - b.r[1], say2 = new Set();
      const tell = msg => { msg += scopeKnown ? ' (scope*)' : ''; if (!say2.has(msg)) { say2.add(msg); P.push(msg); } };
      // rows: same centre line, neighbours less than one button apart
      const rows = [];
      for (const b of [...B].sort((a, c) => a.r[0] - c.r[0])) { const row = rows.find(r => Math.abs(cy(r.at(-1)) - cy(b)) < 2 && b.r[0] - r.at(-1).r[2] < Math.max(bw(b), 40) && b.r[0] >= r.at(-1).r[2] - 1); if (row) row.push(b); else rows.push([b]); }
      for (const r of rows) if (r.length > 1) {
        const hs = r.map(bh); if (Math.max(...hs) - Math.min(...hs) > 2) tell(`buttons in a row are ${Math.round(Math.min(...hs))} and ${Math.round(Math.max(...hs))} tall`);
        const ws = r.map(bw); // (a row of like buttons: one height and one width; a wider button starts another group)
        if (r.length > 2 && Math.max(...hs) - Math.min(...hs) <= 2 && Math.max(...ws) - Math.min(...ws) <= 2) { const g = r.slice(1).map((b, i) => b.r[0] - r[i].r[2]); if (Math.max(...g) - Math.min(...g) > 2) tell(`uneven gaps in a row of ${r.length}: ${g.map(Math.round).join(', ')}`); }
        if (r.length > 2) { const L = r[0].r[0], R2 = r.at(-1).r[2], under = m.panels.filter(p => p[1] >= r[0].r[3] - 1 && p[1] - r[0].r[3] < 48 && p[2] > L && p[0] < R2);
          if (under.length) { const PL = Math.min(...under.map(p => p[0])), PR = Math.max(...under.map(p => p[2])), off = (L - PL) - (PR - R2); if (Math.abs(off) > 4) tell(`a row of ${r.length} is ${r1(Math.abs(off) / 2)} off centre over its panels (${Math.round(L - PL)} in on the left, ${Math.round(PR - R2)} on the right)`); } }
      }
      // columns: one width, one centre x, stacked
      const cols = [];
      for (const b of [...B].sort((a, c) => a.r[1] - c.r[1])) { const col = cols.find(c => Math.abs(cxx(c[0]) - cxx(b)) < 2 && Math.abs(bw(c[0]) - bw(b)) < 2 && b.r[1] >= c.at(-1).r[3] - 1); if (col) col.push(b); else cols.push([b]); }
      for (const c of cols) if (c.length > 1) { const hs = c.map(bh); if (Math.max(...hs) - Math.min(...hs) > 2) tell(`buttons in a column are ${Math.round(Math.min(...hs))} and ${Math.round(Math.max(...hs))} tall`); }
      // inside: mostly on a panel means wholly on it
      const veiled = (b, p) => m.veil != null && p[4] != null && (p[4] < m.veil) !== (b.o < m.veil); // one under the dimmed page, the other on its card
      for (const b of B) for (const p of m.panels) { if (veiled(b, p)) continue;
        const ix = Math.max(0, Math.min(b.r[2], p[2]) - Math.max(b.r[0], p[0])), iy = Math.max(0, Math.min(b.r[3], p[3]) - Math.max(b.r[1], p[1]));
        if (ix * iy > 0.5 * bw(b) * bh(b) && (b.r[0] < p[0] - 1 || b.r[1] < p[1] - 1 || b.r[2] > p[2] + 1 || b.r[3] > p[3] + 1))
          tell(`a ${Math.round(bw(b))}x${Math.round(bh(b))} button pokes ${r1(Math.max(p[0] - b.r[0], p[1] - b.r[1], b.r[2] - p[2], b.r[3] - p[3]))} px out of its panel`);
      }
      // (spacing audit, Dec 18; Jared: "a couple that are too close to some borders. Or some are overlapped")
      //   border   a button on a panel keeps SP.s (8 stage units) from the panel's edge (STYLE-GUIDE 4: padding 8-16)
      //   overlap  drawn buttons never overlap, and buttons side by side or stacked keep SP.s apart
      // (buttons under a card drawn later, such as the title's behind Settings or a level-up card, are left out)
      const PAD = 8 * m.SC - 0.5, Bv = B.filter(b => !(m.veil != null && m.veil >= (b.e ?? b.o + 1)) && !(m.geo || []).some(g => g.o >= (b.e ?? b.o + 1) && (g.t === 'surf' || g.t === 'img') && g.r[0] <= b.r[0] + 0.5 && g.r[1] <= b.r[1] + 0.5 && g.r[2] >= b.r[2] - 0.5 && g.r[3] >= b.r[3] - 0.5));
      for (const b of Bv) {
        const holders = m.panels.filter(p => b.r[0] >= p[0] - 1 && b.r[1] >= p[1] - 1 && b.r[2] <= p[2] + 1 && b.r[3] <= p[3] + 1);
        // the innermost panel it sits on (a card on a panel counts as the card)
        const p = holders.sort((a, c) => (a[2] - a[0]) * (a[3] - a[1]) - (c[2] - c[0]) * (c[3] - c[1]))[0];
        if (!p) continue;
        const mg = Math.min(b.r[0] - p[0], b.r[1] - p[1], p[2] - b.r[2], p[3] - b.r[3]);
        if (mg < PAD) tell(`a ${Math.round(bw(b))}x${Math.round(bh(b))} button ${r1(mg / m.SC)} from its panel's border (< 8)${V ? ' ' + JSON.stringify(b.r.map(Math.round)) : ''}`);
      }
      for (let i = 0; i < Bv.length; i++) for (let j = i + 1; j < Bv.length; j++) {
        const a = Bv[i], c = Bv[j], dx = Math.max(a.r[0] - c.r[2], c.r[0] - a.r[2]), dy = Math.max(a.r[1] - c.r[3], c.r[1] - a.r[3]);
        if (dx < -0.5 && dy < -0.5) {
          if (a.r.every((v, k) => k < 2 ? v <= c.r[k] + 0.5 : v >= c.r[k] - 0.5) || c.r.every((v, k) => k < 2 ? v <= a.r[k] + 0.5 : v >= a.r[k] - 0.5)) continue; // one drawn inside the other (a pill in a card)
          tell(`buttons overlap: ${Math.round(bw(a))}x${Math.round(bh(a))} and ${Math.round(bw(c))}x${Math.round(bh(c))}${V ? ' ' + JSON.stringify([a.r, c.r].map(r => r.map(Math.round))) : ''}`);
        } else if (Math.max(dx, dy) >= -0.5 && Math.max(dx, dy) < PAD && (dx < 0 || dy < 0)) tell(`buttons ${r1(Math.max(dx, dy) / m.SC)} apart (< 8)${V ? ' ' + JSON.stringify([a.r, c.r].map(r => r.map(Math.round))) : ''}`);
      }
      //   corners  a round corner button's face doesn't cover a drawn button or a panel (it floats over the page's edge)
      for (const h of m.hud) { const f = h.f; if (!f) continue;
        for (const b of Bv) if (f[0] < b.r[2] - 0.5 && b.r[0] < f[2] - 0.5 && f[1] < b.r[3] - 0.5 && b.r[1] < f[3] - 0.5) tell(`the ${h.id} corner button covers a ${Math.round(bw(b))}x${Math.round(bh(b))} button`);
        for (const p of m.panels) if (f[0] < p[2] - 0.5 && p[0] < f[2] - 0.5 && f[1] < p[3] - 0.5 && p[1] < f[3] - 0.5) tell(`the ${h.id} corner button covers a panel by ${r1(Math.min(f[2] - p[0], p[2] - f[0], f[3] - p[1], p[3] - f[1]))} px`);
        if (m.title) { const t = m.title.c; if (f[0] < t[2] && t[0] < f[2] && f[1] < t[3] && t[1] < f[3]) tell(`the ${h.id} corner button covers the title`); }
        if (m.coins) { const t = m.coins; if (h.id !== 'back' && f[0] < t[2] && t[0] < f[2] && f[1] < t[3] && t[1] < f[3]) tell(`the ${h.id} corner button covers the coins`); }
      }
    }
    // panels: their union is centred in the safe area and 16 inside it
    let pan = '-';
    if (m.panels.length && !['food-street', 'free-kitchen', 'map', 'title', 'kids-title', 'pop-up', 'play'].includes(name)) {
      // the panels, with any tap area beside them (a column of buttons next to a card), make one group
      const pan0 = m.panels.filter(p => p[1] > st - 2 + (m.kind === 'menu' ? 0 : -999)), y0 = Math.min(...pan0.map(p => p[1])), y1 = Math.max(...pan0.map(p => p[3]));
      const big = pan0.concat(m.kind === 'menu' ? m.targets.filter(t => !t.id.endsWith('*') && (t.r[1] + t.r[3]) / 2 > y0 && (t.r[1] + t.r[3]) / 2 < y1).map(t => t.r) : []);
      if (pan0.length) { const u = [Math.min(...big.map(p => p[0])), Math.min(...big.map(p => p[1])), Math.max(...big.map(p => p[2])), Math.max(...big.map(p => p[3]))];
        const off = (u[0] + u[2]) / 2 - cx; pan = (off >= 0 ? '+' : '') + r1(off) + ' / ' + Math.round(u[0] - sl) + ',' + Math.round(sr - u[2]);
        if (Math.abs(off) > CENTRE_TOL) P.push(`panels off centre by ${r1(off)}`);
        if (u[0] < sl + SAFE_IN - 0.5 || u[2] > sr - SAFE_IN + 0.5) P.push(`panel ${r1(Math.min(u[0] - sl, sr - u[2]))} from the safe edge < ${SAFE_IN}`); }
    }
    if (m.kind === 'info') { rows.push([name, size, '(kept as it was, not judged)', minT, minTap === 1e9 ? '-' : r1(minTap), minGap === 1e9 ? '-' : r1(minGap), pan, 'info']); continue; }
    const real = P.filter(p => !/\*/.test(p));
    rows.push([name, size, head, minT, minTap === 1e9 ? '-' : r1(minTap), minGap === 1e9 ? '-' : r1(minGap), pan, real.length ? real.length + ' problem' + (real.length > 1 ? 's' : '') : P.length ? 'ok (known)' : 'ok']);
    P.forEach(p => { if (/\*/.test(p)) knownSeen.add(`${name} ${size}: ${p}`); else problems.push(`${name} ${size}: ${p}`); });
  }
}
const head = ['screen', 'size', 'header (CSS px)', 'min text', 'min tap', 'min gap', 'panel off / margins', 'result'];
const wd = head.map((h, i) => Math.max(h.length, ...rows.map(r => String(r[i]).length)));
const line = r => r.map((v, i) => String(v).padEnd(wd[i])).join(' | ');
console.log(line(head)); console.log(wd.map(n => '-'.repeat(n)).join('-|-'));
rows.forEach(r => console.log(line(r)));
console.log(`\n${rows.length} screen checks, ${rows.filter(r => !/^(ok|info)/.test(r[7])).length} with problems, ${problems.length} problems`);
if (problems.length) console.log('  ' + problems.join('\n  '));
if (knownSeen.size) console.log('known exceptions (STYLE-GUIDE 4.1, measured, not failed):\n  ' + [...knownSeen].join('\n  '));
console.log(errors.length ? 'page errors ' + JSON.stringify(errors) : 'page errors []');
if (problems.length || errors.length) process.exitCode = 1;
