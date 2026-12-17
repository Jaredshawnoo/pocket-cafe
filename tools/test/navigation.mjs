// node tools/test/navigation.mjs index.html
// Finding your way around: the home screen (your café, ‹ › to switch it, My Café, Play, Shop, More), the Settings page
// (Music, Sounds, Left hand, Save & Sync, Leaderboard, Family Settings behind the parent gate), More (Food Street,
// Free Kitchen, 2 Players, Online, Sticker book, Leaderboard), My Café (café picker, Paint, Decor / Upgrades /
// My things / Rewards, upgrades bought right there), the Shop's Owned / Equipped / Locked states and the card after
// buying, and the next goal on the end-of-shift card. Then every new menu tap area is checked on a 568x320
// phone, an iPhone 14 Pro Max with its safe areas and two iPads, right- and left-handed: at least 44 CSS px,
// no overlaps, nothing off-screen or under the corner buttons.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
const open = async (w = 1000, h = 625, pad = null) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
  page.on('pageerror', e => errors.push(`${w}x${h}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction("typeof navMain==='function'", null, { polling: 50 });
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; }, pad);
  return page;
};
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
  var tapT = (list, id) => { const t = list.find(q => q.id === id); if (!t) throw Error('no target ' + id); screen().down({ s: { x: t.x, y: t.y } }); step(20); };
  var hud = id => { const b = hudButtons().find(q => q.id === id); if (!b) throw Error('no hud ' + id); b.tap(); step(20); };
`;
try {
  const page = await open();
  const r = await page.evaluate(HELPERS + `(() => {
    const out = {};
    // --- home: four places, standard mode; Play goes straight to the café's levels
    at('title'); out.main = titleButtons().map(b => b.id + ':' + b.label);
    out.homeRoom = navTitleTargets().some(t => t.id === 'hRoom');
    tapT(navTitleTargets(), 'mPlay'); out.play = screenName;
    at('title'); tapT(navTitleTargets(), 'hRoom'); out.room = screenName + ':' + myCafe.tab;
    at('title'); tapT(navTitleTargets(), 'mCafe'); out.cafe = screenName;
    at('title'); tapT(navTitleTargets(), 'mShop'); out.shop = screenName; hud('back'); out.shopBack = screenName;
    at('title'); tapT(navTitleTargets(), 'mMore'); out.more = screenName;
    // ‹ › switch the café on home; Play and My Café follow it
    save.open.pizza = true; at('title'); tapT(navTitleTargets(), 'hNext'); out.turn = homeShop();
    tapT(navTitleTargets(), 'mPlay'); out.playPizza = screenName + ':' + curShop; at('title'); tapT(navTitleTargets(), 'mCafe'); out.cafePizza = myCafe.shop;
    save.open.pizza = false; HOME.shop = 'bakery'; curShop = 'bakery';
    // Online lives in More and stays off until a grown-up switches it on: the card says why and opens the parent gate
    at('playhub'); S().online = false; tapT(screen().targets(), 'pOnline'); out.offCard = navCard + ':' + screenName;
    tapT(navCardTargets(), 'ask'); out.gate = !gateEl.classList.contains('hidden') && navAfterGate === 'online'; gateEl.classList.add('hidden');
    // the grown-up switches it on in Family Settings and presses Done: straight to the online lobby
    openParent(); document.getElementById('optOnline').checked = true; navAfterGate = 'online'; document.getElementById('doneBtn').click(); step(20); out.afterDone = screenName;
    hud('back'); out.onlineBack = screenName;
    at('playhub'); tapT(screen().targets(), 'pOnline'); out.onlineOn = screenName; hud('back');
    // --- Settings: the gear opens the Settings page; Family Settings is behind the parent gate
    at('title'); hud('gear'); out.settings = screenName; const m0 = S().music;
    tapT(screen().targets(), 'stmusic'); out.musicOff = S().music === 0; tapT(screen().targets(), 'stmusic'); out.musicBack = S().music === m0;
    const lh = !!S().leftHand; tapT(screen().targets(), 'stleft'); out.left = S().leftHand === !lh; tapT(screen().targets(), 'stleft');
    tapT(screen().targets(), 'stFamily'); out.family = !gateEl.classList.contains('hidden'); gateEl.classList.add('hidden');
    hud('back'); out.settingsBack = screenName;
    // --- Save & Sync and the leaderboard: in Settings; Back comes back to Settings
    at('settings'); out.syncHud = !hudButtons().some(b => b.id === 'sync'); out.syncLabel = screen().targets().find(t => t.id === 'stSync').sub === syncStatus();
    tapT(screen().targets(), 'stSync'); out.syncGo = screenName + ':' + !navCard; hud('back'); out.syncBack = screenName;
    tapT(screen().targets(), 'stBoard'); out.board = screenName; hud('back'); out.boardBack = screenName;
    at('title'); out.trophy = hudButtons().some(b => b.id === 'board');
    // --- Play: Food Street, Free Kitchen and 2 Players (on this device; online play isn't in it)
    at('playhub'); tapT(screen().targets(), 'pStreet'); out.street = screenName + ':' + townFree;
    at('playhub'); tapT(screen().targets(), 'pFree'); out.free = screenName + ':' + townFree;
    at('playhub'); tapT(screen().targets(), 'pDuo'); out.duo = screenName; out.duoCards = duoModes().map(c => c.id).join(',');
    hud('back'); out.duoBack = screenName; S().online = false;
    at('playhub'); tapT(screen().targets(), 'pBook'); out.moreBook = screenName; hud('back'); out.moreBookBack = screenName;
    at('playhub'); tapT(screen().targets(), 'pBoard'); out.moreBoard = screenName; hud('back'); out.moreBoardBack = screenName;
    // --- My Café: every open shop, a Food Street kitchen too; Customize opens the studio for that café and comes back
    save.open.pizza = true; save.coins = 9000; ['taco', 'pasta', 'burger'].forEach(k => save.open[k] = true);
    for (let i = 0; i < 9; i++) levelsOf('burger')[i] = 3; openTownShop(0, { x: 500, y: 300 });
    at('mycafe'); out.cafes = myCafeShops().join(',');
    while (myCafe.shop !== 'district0') tapT(screen().targets(), 'myNext');
    tapT(screen().targets(), 'myCustom'); out.custom = screenName + ':' + studio.id; hud('back'); out.customBack = screenName;
    tapT(screen().targets(), 'tab_equipment'); out.tabs = myCafe.tab;
    // Equipment lists what this café owns, including any new upgrade added to UPS later
    myCafe.shop = 'bakery'; save.up.ovenSpeed = 2; save.up.ovenSlot = 1;
    ['testtray', 'testrail', 'testhold'].forEach(id => UPS.push({ id, tab: 0, shop: 'bakery', name: 'Test ' + id.slice(4), max: 1, cost: [10] }));
    out.equip = myEquip('bakery').map(u => u.id).join(',');
    save.up.testtray = 1; out.equip2 = myEquip('bakery').some(u => u.id === 'testtray'); screen().draw();
    // My Café > Upgrades lists every upgrade this café has (new ones in UPS too) and buys the next level right there
    myCafe.page = 0; out.upsListed = ['testrail', 'testhold'].every(id => cafeUpList('bakery').some(e => e.u.id === id)) && cafeUpList('bakery').some(e => e.mk);
    { const t = screen().targets().find(q => q.e && !q.e.mk && canBuy(q.e.u)), u = t.e.u, c0 = save.coins, lv0 = upNow(u); T += 1; tapT(screen().targets(), t.id);
      out.boughtHere = save.coins < c0 && upNow(u) === lv0 + 1 && screenName === 'mycafe'; }
    { const poor = save.coins; save.coins = 0; const t = screen().targets().find(q => q.e && !q.e.mk && upNow(q.e.u) < q.e.u.max), lv0 = upNow(t.e.u); T += 1; tapT(screen().targets(), t.id); out.noBuyHere = save.coins === 0 && upNow(t.e.u) === lv0; save.coins = poor; }
    screen().draw();
    tapT(screen().targets(), 'tab_inventory'); screen().draw(); tapT(screen().targets(), 'iBook'); out.book = screenName; hud('back'); out.bookBack = screenName;
    tapT(screen().targets(), 'tab_decor'); myDeco.page = 1; tapT(screen().targets(), 'dSets'); out.decor = screenName; hud('back'); out.decorBack = screenName;
    // --- Shop: Owned / Equipped / Locked, every UPS entry listed, the card after buying
    save.open.taco = false; save.open.pasta = false; save.open.burger = false;
    at('title'); tapT(navTitleTargets(), 'mShop'); shopTab = 0; mkShop = 'bakery'; step(2);
    out.listed = ['testtray', 'testrail', 'testhold'].every(id => tabUps().some(u => u.id === id)) && tabUps().length >= 10;
    { const L = tabUps(), K = shopCardK(), pos = L.map((_, i) => shopPos(i)); let bad = 0;
      pos.forEach((a, i) => pos.forEach((b, j) => { if (i < j && Math.abs(a.x - b.x) < 284 * K && Math.abs(a.y - b.y) < 140 * K) bad++; if (a.y + 70 * K > 625 || a.y - 70 * K < 150) bad++; }));
      out.gridOk = bad === 0; }
    screen().draw();
    UPS.splice(UPS.length - 3, 3); delete save.up.testtray;
    const pillAt = id => { const i = pillRow().indexOf(id); return { x: mkPillX(i), y: sectionY }; };
    screen().down({ s: pillAt('taco') }); step(4); out.lockedShop = mkShop;
    out.locked = tabUps().every(upLocked); out.why = lockWhy('taco');
    const c0 = save.coins; screen().down({ s: shopPos(0) }); step(4); out.noBuy = save.coins === c0 && !navBought;
    screen().draw();
    screen().down({ s: pillAt('bakery') }); step(4); const i1 = tabUps().findIndex(u => upNow(u) < u.max);
    const before = save.coins; screen().down({ s: shopPos(i1) }); out.bought = save.coins < before && !!navBought && navBought.equipped();
    screen().down({ s: shopPos(i1) }); out.noDouble = !!navBought; step(10);
    screen().draw(); tapT(navBoughtTargets(), 'bView'); out.view = screenName + ':' + myCafe.tab + ':' + myCafe.shop;
    at('shop'); const i2 = tabUps().findIndex(u => upNow(u) < u.max); screen().down({ s: shopPos(i2) }); step(10);
    tapT(navBoughtTargets(), 'bKeep'); out.keep = screenName + ':' + !navBought;
    // decor collections: buying puts the piece up; the card offers Equip now when it isn't
    mkShop = 'bakery'; at('boutique'); Object.assign(decorStore, { id: 'bakery', set: 0, slot: 1 });
    decorCommit('buy'); out.decorBought = !!navBought && navBought.equipped();
    decorCommit('toggle'); step(10); out.equipNow = navBoughtTargets()[0].id; tapT(navBoughtTargets(), 'bEquip'); out.equipped = navBought.equipped();
    screen().draw(); navBought = null;
    // --- end of a shift: one next goal, Get it opens that exact item
    save.coins = 0; save.up = {}; save.decorGoal = null; save.mode = 'relaxed'; startAny('bakery', 1); at('play'); P.intro = false; P.served = 6; P.coins = 40; P.lost = 0; finishLevel(); P.result.t = 2;
    out.goal = goalText(P.result.goal); screen().draw();
    out.btns = resultButtons().map(b => b.id).join(',');
    save.coins = 0; startAny('bakery', 1); at('play'); P.intro = false; P.served = 6; P.coins = 80; P.lost = 0; finishLevel(); P.result.t = 2;
    out.ready = goalText(P.result.goal); out.btns2 = resultButtons().map(b => b.id).join(','); screen().draw();
    const g = P.result.goal; tapT(resultButtons(), 'get'); out.get = screenName + ':' + shopTab + ':' + mkShop + ':' + (shopFocus && shopFocus.id === g.u.id);
    // a new shop that can open: Try it goes to Food Street with that shop in view
    save.open.pizza = false; save.coins = 400; for (let i = 0; i < 3; i++) save.levels[i] = 3; delete save.levels[3];
    startAny('bakery', 3); at('play'); P.intro = false; P.served = 6; P.coins = 70; P.lost = 0; finishLevel(); P.result.t = 2;
    out.unlock = P.result.unlock; out.btns3 = resultButtons().map(b => b.id).join(','); screen().draw();
    tapT(resultButtons(), 'try'); out.try = screenName + ':' + townFree;
    return out;
  })()`);
  const eq = (k, v) => assert.deepEqual(r[k], v, k + ': ' + JSON.stringify(r[k]));
  eq('main', ['mPlay:Play', 'mCafe:My Café', 'mShop:Shop', 'mMore:More']); eq('homeRoom', true);
  eq('play', 'map'); eq('room', 'mycafe:decor'); eq('cafe', 'mycafe'); eq('shop', 'shop'); eq('shopBack', 'title'); eq('more', 'playhub');
  eq('turn', 'pizza'); eq('playPizza', 'map:pizza'); eq('cafePizza', 'pizza');
  eq('offCard', 'online:playhub'); eq('gate', true); eq('afterDone', 'online'); eq('onlineBack', 'playhub'); eq('onlineOn', 'online');
  eq('settings', 'settings'); eq('musicOff', true); eq('musicBack', true); eq('left', true); eq('family', true); eq('settingsBack', 'title');
  eq('syncHud', true); eq('syncLabel', true); eq('syncGo', 'sync:true'); eq('syncBack', 'settings'); eq('board', 'board'); eq('boardBack', 'settings'); eq('trophy', true);
  eq('moreBook', 'book'); eq('moreBookBack', 'playhub'); eq('moreBoard', 'board'); eq('moreBoardBack', 'playhub');
  eq('upsListed', true); eq('boughtHere', true); eq('noBuyHere', true);
  eq('street', 'town:false'); eq('free', 'town:true'); eq('duo', 'duo'); assert(!r.duoCards.includes('dOnline'), 'no online card in 2 Players'); eq('duoBack', 'playhub');
  assert(r.cafes.startsWith('bakery,pizza') && r.cafes.includes('district0'), 'café picker: ' + r.cafes);
  eq('custom', 'studio:district0'); eq('customBack', 'mycafe'); eq('tabs', 'equipment');
  assert(r.equip.includes('ovenSpeed') && r.equip.includes('ovenSlot') && !r.equip.includes('testtray'), 'equipment: ' + r.equip); eq('equip2', true);
  eq('book', 'book'); eq('bookBack', 'mycafe'); eq('decor', 'boutique'); eq('decorBack', 'mycafe');
  eq('listed', true); eq('gridOk', true);
  eq('lockedShop', 'taco'); eq('locked', true); assert.match(r.why, /^Locked: .*Taco Town/); eq('noBuy', true);
  eq('bought', true); eq('noDouble', true); eq('view', 'mycafe:equipment:bakery'); eq('keep', 'shop:true');
  eq('decorBought', true); eq('equipNow', 'bEquip'); eq('equipped', true);
  assert.match(r.goal, /^\d+ coins until the /); assert(!r.btns.includes('get'), r.btns);
  assert.match(r.ready, /^You can get the /); assert(r.btns2.includes('get') && r.btns2.endsWith('next'), r.btns2);
  assert.match(r.get, /^shop:\d:bakery:true$/);
  eq('unlock', 'You can open Pizza Place!'); assert(r.btns3.includes('try') && r.btns3.endsWith('next'), r.btns3); eq('try', 'town:false');
  await page.close();

  // --- Kids mode and chef profiles
  const k = await open();
  const kr = await k.evaluate(HELPERS + `(() => {
    const out = {};
    // a new chef starts in the standard game
    addChef('bear', '#c98a5a'); out.newKids = PROF.list[PROF.cur].kids; out.std = !isKids() && titleButtons().some(b => b.id === 'mMore');
    // a parent's Kids mode choice stays, and Kids mode never shows Online, Save & Sync, the Shop or the leaderboard
    PROF.list[PROF.cur].kids = true; saveProfiles(); out.kidsKept = loadProfiles().list[PROF.cur].kids === true;
    at('title'); out.kidsBtns = titleButtons().map(b => b.id).join(','); out.kidsSync = hudButtons().some(b => b.id === 'sync' || b.id === 'board') || navTitleTargets().length > 0;
    hud('gear'); out.kidsSettings = navCard; tapT(navCardTargets(), 'family'); out.kidsGate = !gateEl.classList.contains('hidden');
    return out;
  })()`);
  assert.equal(kr.newKids, false); assert.equal(kr.std, true); assert.equal(kr.kidsKept, true);
  assert.equal(kr.kidsBtns, 'snack,free,team'); assert.equal(kr.kidsSync, false); assert.equal(kr.kidsSettings, 'settings'); assert.equal(kr.kidsGate, true);
  await k.close();

  // --- tap areas on phones and iPads, both hands
  const SIZES = [['568x320', 568, 320, null], ['932x430 Pro Max', 932, 430, '0px 59px 21px 59px'], ['iPad 1180x820', 1180, 820, '24px 0px 20px 0px'], ['iPad Pro 1366x1024', 1366, 1024, '24px 0px 20px 0px']];
  const AUDIT = `(label) => {
    const T0 = screen().targets ? screen().targets() : [], HB = hudButtons(), bad = [];
    const sx = x => OX + x * SC, sy = y => OY + y * SC;
    T0.forEach((t, i) => {
      const cw = t.w * SC, ch = t.h * SC, cx = sx(t.x), cy = sy(t.y);
      if (Math.min(cw, ch) < 44) bad.push(label + ' ' + t.id + ' ' + cw.toFixed(0) + 'x' + ch.toFixed(0) + ' < 44');
      if (cx < safe.l || cx > W - safe.r || cy < safe.t || cy > H - safe.b) bad.push(label + ' ' + t.id + ' off-screen');
      if (HB.some(h => sx(t.x - t.w / 2) < h.x + h.w && sx(t.x + t.w / 2) > h.x && sy(t.y - t.h / 2) < h.y + h.h && sy(t.y + t.h / 2) > h.y)) bad.push(label + ' ' + t.id + ' under a corner button');
      for (let j = i + 1; j < T0.length; j++) { const c = T0[j];
        if (Math.abs(t.x - c.x) < (t.w + c.w) / 2 && Math.abs(t.y - c.y) < (t.h + c.h) / 2) bad.push(label + ' ' + t.id + '/' + c.id + ' overlap'); }
    });
    HB.forEach((h, i) => { if (Math.min(h.w, h.h) < 44) bad.push(label + ' hud ' + h.id + ' < 44'); if (h.x < safe.l - 1 || h.x + h.w > W - safe.r + 1 || h.y < safe.t - 1) bad.push(label + ' hud ' + h.id + ' off-screen');
      HB.forEach((g, j) => { if (j > i && h.x < g.x + g.w && h.x + h.w > g.x && h.y < g.y + g.h && h.y + h.h > g.y) bad.push(label + ' hud ' + h.id + '/' + g.id + ' overlap'); }); });
    return { n: T0.length, bad };
  }`;
  const lines = [];
  for (const [name, w, h, pad] of SIZES) {
    const pg = await open(w, h, pad);
    const res = await pg.evaluate(HELPERS + `(() => { const A = ${AUDIT}, out = [];
      save.coins = 900; save.open.pizza = true; save.up.ovenSpeed = 1;
      for (const left of [false, true]) { S().leftHand = left; const L = left ? ' left' : '';
        at('title'); screens.title.targets = navTitleTargets; out.push(A('title' + L));
        for (const c of ['settings', 'sync', 'online']) { navCard = c; out.push(A('title ' + c + L)); } navCard = null;
        at('playhub'); out.push(A('more' + L)); navCard = 'online'; out.push(A('more online card' + L)); navCard = null;
        at('settings'); out.push(A('settings' + L));
        save.open.pizza = true; HOME.shop = 'pizza'; at('title'); out.push(A('home, two cafés' + L));
        for (const t of MYCAFE_TABS) { myCafe.tab = t.id; at('mycafe'); screen().draw(); out.push(A('my café ' + t.id + L)); }
        save.up.tips = 2; myCafe.tab = 'equipment'; at('mycafe'); out.push(A('my café equipment, owned' + L));
        at('shop'); navBought = { name: 'Test', shop: 'bakery', tab: 'equipment', icon: 'ovenSpeed', t: -9, line: '', equipped: () => true };
        screens.shop.targets = navBoughtTargets; out.push(A('bought card' + L)); navBought.equipped = () => false; navBought.equip = () => {}; out.push(A('bought card, equip' + L));
        screen().draw(); navBought = null; delete screens.shop.targets;
      }
      return out; })()`);
    const bad = res.flatMap(x => x.bad);
    lines.push(`${name}: ${res.reduce((a, x) => a + x.n, 0)} menu tap areas, ${bad.length} problems`);
    bad.forEach(b => lines.push('   ' + b));
    await pg.close();
  }
  console.log(lines.join('\n'));
  assert(!lines.some(l => l.startsWith('   ')), 'tap area problems');
  assert.deepEqual(errors, []);
  console.log('Navigation: home with your café and four places, Settings page with Save & Sync, the leaderboard and Family Settings behind the gate, More, My Café with upgrades bought there, Shop states and the after-purchase card, next goal after a shift, Kids mode kept, all tap areas OK');
} finally { await browser.close(); }
