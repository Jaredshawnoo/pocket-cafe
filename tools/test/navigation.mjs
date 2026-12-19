// node tools/test/navigation.mjs index.html
// Finding your way around: the title's four places (Play, My Café, Shop, Online), Save & Sync, Settings with
// Family Settings behind the parent gate, Play (Food Street, Free Kitchen, 2 Players), My Café (café picker,
// Decor / Equipment / Inventory; the look is changed in one place, Decor, with Colours from the Shop's button too), the Shop's Owned / Equipped / Locked states and the card after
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
  // a Shop card is tapped when the finger lifts (a long list scrolls), so press and lift
  var tapCard = c => { const s = { x: c.x, y: c.y }; screen().down({ s, s0: s }); screen().up?.({ s, s0: s, vy: 0 }); };
  var tapT = (list, id) => { const t = list.find(q => q.id === id); if (!t) throw Error('no target ' + id); screen().down({ s: { x: t.x, y: t.y } }); step(20); };
  var hud = id => { const b = hudButtons().find(q => q.id === id); if (!b) throw Error('no hud ' + id); b.tap(); step(20); };
`;
try {
  const page = await open();
  const r = await page.evaluate(HELPERS + `(() => {
    const out = {};
    // --- title: four places, standard mode
    at('title'); out.main = titleButtons().map(b => b.id + ':' + b.label);
    tapT(navTitleTargets(), 'mPlay'); out.play = screenName;
    at('title'); tapT(navTitleTargets(), 'mCafe'); out.cafe = screenName;
    at('title'); tapT(navTitleTargets(), 'mShop'); out.shop = screenName; hud('back'); out.shopBack = screenName;
    // Online stays off until a grown-up switches it on: the card says why and the next step opens the parent gate
    at('title'); S().online = false; tapT(navTitleTargets(), 'mOnline'); out.offCard = navCard + ':' + screenName;
    tapT(navCardTargets(), 'ask'); out.gate = !gateEl.classList.contains('hidden') && navAfterGate === 'online'; gateEl.classList.add('hidden');
    // the grown-up switches it on in Family Settings and presses Done: straight to the online lobby
    openParent(); document.getElementById('optOnline').checked = true; navAfterGate = 'online'; document.getElementById('doneBtn').click(); step(20); out.afterDone = screenName;
    hud('back'); out.onlineBack = screenName;
    at('title'); tapT(navTitleTargets(), 'mOnline'); out.onlineOn = screenName; hud('back');
    // --- Settings: the gear opens Settings; Family Settings is behind the parent gate
    at('title'); hud('gear'); out.settings = navCard; const m0 = S().music;
    tapT(navCardTargets(), 'tmusic'); out.musicOff = S().music === 0; tapT(navCardTargets(), 'tmusic'); out.musicBack = S().music === m0;
    const lh = !!S().leftHand; tapT(navCardTargets(), 'tleft'); out.left = S().leftHand === !lh; tapT(navCardTargets(), 'tleft');
    tapT(navCardTargets(), 'family'); out.family = !gateEl.classList.contains('hidden') && !navCard; gateEl.classList.add('hidden');
    // --- Save & Sync: the button opens the Save & Sync screen, shows its status, and Back comes home
    at('title'); out.syncHud = hudButtons().some(b => b.id === 'sync'); out.syncLabel = syncLabel() === syncStatus();
    hud('sync'); out.syncGo = screenName + ':' + !navCard; hud('back'); out.syncBack = screenName; at('title');
    // --- Play: Food Street, Free Kitchen and 2 Players (on this device; online play isn't in it)
    at('playhub'); tapT(screen().targets(), 'pStreet'); out.street = screenName + ':' + townFree;
    at('playhub'); tapT(screen().targets(), 'pFree'); out.free = screenName + ':' + townFree;
    at('playhub'); tapT(screen().targets(), 'pDuo'); out.duo = screenName; out.duoCards = duoModes().map(c => c.id).join(',');
    hud('back'); out.duoBack = screenName; S().online = false;
    // --- My Café: every open shop, a Food Street kitchen too; no Customize (the colours are in Decor); the Shop's Colours opens them
    save.open.pizza = true; save.coins = 9000; ['taco', 'pasta', 'burger'].forEach(k => save.open[k] = true);
    for (let i = 0; i < 9; i++) levelsOf('burger')[i] = 3; openTownShop(0, { x: 500, y: 300 });
    at('mycafe'); out.cafes = myCafeShops().join(',');
    while (myCafe.shop !== 'district0') tapT(screen().targets(), 'myNext');
    out.custom = !screen().targets().some(t => t.id === 'myCustom') && Math.abs(screen().targets().find(t => t.id === 'myShop').x - 500) < 1;
    mkShop = 'district0'; shopTab = 1; townUps = 'district0'; at('shop'); mkShop = 'district0'; townUps = 'district0'; screen().down({ s: { x: DECOR_ROW[0][0], y: 563 } }); step(30);
    out.colours = screenName + ':' + myCafe.shop + ':' + mySection(); hud('back'); out.customBack = screenName; townUps = null; at('mycafe');
    tapT(screen().targets(), 'tab_equipment'); out.tabs = myCafe.tab;
    // Equipment lists what this café owns, including any new upgrade added to UPS later
    myCafe.shop = 'bakery'; save.up.ovenSpeed = 2; save.up.ovenSlot = 1;
    ['testtray', 'testrail', 'testhold'].forEach(id => UPS.push({ id, tab: 0, shop: 'bakery', name: 'Test ' + id.slice(4), max: 1, cost: [10] }));
    out.equip = myEquip('bakery').map(u => u.id).join(',');
    save.up.testtray = 1; out.equip2 = myEquip('bakery').some(u => u.id === 'testtray'); screen().draw();
    tapT(screen().targets(), 'tab_inventory'); screen().draw(); tapT(screen().targets(), 'iBook'); out.book = screenName; hud('back'); out.bookBack = screenName;
    tapT(screen().targets(), 'tab_decor'); tapT(screen().targets(), 'dSecsets'); tapT(screen().targets(), 'dGet'); out.decor = screenName; hud('back'); out.decorBack = screenName;
    // --- Shop: Owned / Equipped / Locked, every UPS entry listed, the card after buying
    save.open.taco = false; save.open.pasta = false; save.open.burger = false;
    at('title'); tapT(navTitleTargets(), 'mShop'); shopTab = 0; mkShop = 'bakery'; step(2);
    out.listed = ['testtray', 'testrail', 'testhold'].every(id => tabUps().some(u => u.id === id)) && tabUps().length >= 10;
    // (STYLE-GUIDE 4.1) a long list scrolls: no two cards overlap, the first two rows fit the window, and the list
    // scrolls far enough to show the last card whole
    { const L = tabUps(), K = shopCardK(), h = shopCardH() * K, V = shopView(); let bad = 0; SHOP_SC.y = 0;
      const pos = L.map((_, i) => shopPos(i));
      pos.forEach((a, i) => pos.forEach((b, j) => { if (i < j && Math.abs(a.x - b.x) < 284 * K && Math.abs(a.y - b.y) < h) bad++; }));
      pos.slice(0, 6).forEach(a => { if (a.y + h / 2 > V.b || a.y - h / 2 < V.t) bad++; });
      SHOP_SC.y = shopMax(); if (!shopSeen(L.length - 1)) bad++; SHOP_SC.y = 0;
      out.gridOk = bad === 0 && shopLong() && shopMax() > 0; }
    screen().draw();
    UPS.splice(UPS.length - 3, 3); delete save.up.testtray;
    const pillAt = id => { const i = pillRow().indexOf(id); return { x: mkPillX(i), y: sectionY }; };
    screen().down({ s: pillAt('taco') }); step(4); out.lockedShop = mkShop;
    out.locked = tabUps().every(upLocked); out.why = lockWhy('taco');
    const c0 = save.coins; shopShow(0); tapCard(shopPos(0)); step(4); out.noBuy = save.coins === c0 && !buyAsk;
    screen().draw();
    // buying asks first (Jared, Dec 19: "are you sure", and no card after buying)
    screen().down({ s: pillAt('bakery') }); step(4); const i1 = tabUps().findIndex(u => upNow(u) < u.max);
    const before = save.coins; shopShow(i1); tapCard(shopPos(i1)); out.asked = save.coins === before && !!buyAsk;
    screen().draw(); out.hudHidden = hudButtons().length === 0;
    screen().down({ s: { x: 631, y: 466 } }); out.quickTap = save.coins === before && !!buyAsk; step(30); // a quick second tap doesn't buy
    tapT(buyAskTargets(), 'askNo'); out.cancel = save.coins === before && !buyAsk;
    tapCard(shopPos(i1)); step(30); screen().down({ s: { x: 120, y: 600 } }); out.outside = save.coins === before && !buyAsk;
    tapCard(shopPos(i1)); step(30); tapT(buyAskTargets(), 'askYes'); out.bought = save.coins < before && !buyAsk && !navBought && screenName === 'shop';
    // the makeover asks too
    shopTab = 2; mkShop = 'bakery'; save.coins = 99999; const mk0 = save.up[mkId("bakery")] || 0; step(4);
    screen().down({ s: { x: 500, y: MAKEOVER_BUY_Y } }); out.mkAsk = !!buyAsk && (save.up[mkId("bakery")] || 0) === mk0; step(30);
    tapT(buyAskTargets(), 'askYes'); out.mkBought = (save.up[mkId("bakery")] || 0) === mk0 + 1 && !navBought; shopTab = 0;
    // decor collections: the set page asks first (decorConfirm), and buying puts the piece up with no card after
    mkShop = 'bakery'; at('boutique'); Object.assign(decorStore, { id: 'bakery', set: 0, slot: 1 });
    decorCommit('buy'); out.decorBought = !navBought && fittedPieces('bakery')[1] === collections[0].id;
    screen().draw();
    // --- end of a shift: one next goal, Get it opens that exact item
    save.coins = 0; save.up = {}; save.decorGoal = null; save.mode = 'relaxed'; startAny('bakery', 1); at('play'); P.intro = false; P.served = 6; P.coins = 40; P.lost = 0; finishLevel(); P.result.t = 2;
    out.goal = goalText(P.result.goal); screen().draw();
    out.btns = resultButtons().map(b => b.id).join(',');
    save.coins = 0; startAny('bakery', 1); at('play'); P.intro = false; P.served = 6; P.coins = 160; P.lost = 0; finishLevel(); P.result.t = 2; // a Relaxed replay: pays half (80)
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
  eq('main', ['mPlay:Play', 'mCafe:My Café', 'mShop:Shop', 'mOnline:Online']);
  eq('play', 'playhub'); eq('cafe', 'mycafe'); eq('shop', 'shop'); eq('shopBack', 'title');
  eq('offCard', 'online:title'); eq('gate', true); eq('afterDone', 'online'); eq('onlineBack', 'title'); eq('onlineOn', 'online');
  eq('settings', 'settings'); eq('musicOff', true); eq('musicBack', true); eq('left', true); eq('family', true);
  eq('syncHud', true); eq('syncLabel', true); eq('syncGo', 'sync:true'); eq('syncBack', 'title');
  eq('street', 'town:false'); eq('free', 'town:true'); eq('duo', 'duo'); assert(!r.duoCards.includes('dOnline'), 'no online card in 2 Players'); eq('duoBack', 'playhub');
  assert(r.cafes.startsWith('bakery,pizza') && r.cafes.includes('district0'), 'café picker: ' + r.cafes);
  eq('custom', true); eq('colours', 'mycafe:district0:colours'); eq('customBack', 'shop'); eq('tabs', 'equipment');
  assert(r.equip.includes('ovenSpeed') && r.equip.includes('ovenSlot') && !r.equip.includes('testtray'), 'equipment: ' + r.equip); eq('equip2', true);
  eq('book', 'book'); eq('bookBack', 'mycafe'); eq('decor', 'boutique'); eq('decorBack', 'mycafe');
  eq('listed', true); eq('gridOk', true);
  eq('lockedShop', 'taco'); eq('locked', true); assert.match(r.why, /^Locked: .*Taco Town/); eq('noBuy', true);
  eq('asked', true); eq('hudHidden', true); eq('quickTap', true); eq('cancel', true); eq('outside', true); eq('bought', true);
  eq('mkAsk', true); eq('mkBought', true); eq('decorBought', true);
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
    addChef('bear', '#c98a5a'); out.newKids = PROF.list[PROF.cur].kids; out.std = !isKids() && titleButtons().some(b => b.id === 'mOnline');
    // a parent's Kids mode choice stays, and Kids mode never shows Online or Save & Sync
    PROF.list[PROF.cur].kids = true; saveProfiles(); out.kidsKept = loadProfiles().list[PROF.cur].kids === true;
    at('title'); out.kidsBtns = titleButtons().map(b => b.id).join(','); out.kidsSync = hudButtons().some(b => b.id === 'sync');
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
        at('playhub'); out.push(A('play' + L));
        for (const t of MYCAFE_TABS) { myCafe.tab = t.id; at('mycafe'); screen().draw(); out.push(A('my café ' + t.id + L)); }
        save.up.tips = 2; myCafe.tab = 'equipment'; at('mycafe'); out.push(A('my café equipment, owned' + L));
        at('shop'); askBuyUp(tabUps()[0], 0, () => {}); buyAsk.t = -9;
        screens.shop.targets = buyAskTargets; out.push(A('are you sure card' + L));
        screen().draw(); buyAsk = null; delete screens.shop.targets;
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
  console.log('Navigation: four places on the title, Save & Sync, Settings with Family Settings behind the gate, Play, My Café, Shop states and "are you sure?" before buying, next goal after a shift, Kids mode kept, all tap areas OK');
} finally { await browser.close(); }
