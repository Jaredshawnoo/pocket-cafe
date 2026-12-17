// node tools/test/my-cafe.mjs index.html [shots folder]
// My Café, phase 3 (zl_mycafe.js): each café's own look.
//  1. Live preview: themes, spots, rewards and inventory taps change the café picture at once, and nothing is saved until Apply.
//  2. Themed sets: three for each of the 13 cafés, made only of collections that exist; one tap puts up the pieces you own.
//  3. Mix, Apply, Reset: pieces from different sets in one café, Apply keeps it, Reset goes back to the plain café,
//     and nothing owned is ever lost. Leaving with a look not applied asks first.
//  4. Inventory filters: New / Equipped / All.
//  5. Decor never hurts visibility: in all 13 kitchens on 6 screens, both hands, with every decor spot filled, the neon sign up
//     and the plate set on: the kitchen's tap areas don't move, the sign keeps clear of every tap area, guest, order bubble and
//     corner button and stays on screen, and the order bubbles and corner buttons look exactly the same with and without decor.
//  6. Mastery rewards: the neon sign after 3 clean rushes and the plate set after every recipe, only from playing, per café,
//     shown only in the chef's own kitchen, old saves counted honestly, Kids mode untouched.
//  7. Every My Café tap area on a 568x320 phone, iPhone 14 Pro Max with safe areas and two iPads, both hands:
//     at least 44 CSS px, no overlaps, nothing off-screen or under the corner buttons.
// With a shots folder it also saves every kitchen with full decor, and My Café's tabs, for looking at by eye.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, shots = process.argv[3];
if (shots) await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const open = async (w = 1000, h = 625, pad = null, dpr = 1) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => errors.push(`${w}x${h}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; spriteCache.clear(); bgCache.clear(); }, pad);
  return page;
};
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
  // The Decor tab's spots come five to a page (STYLE-GUIDE 4.1): a spot on another page is reached with More, as a player would.
  // The Decor tab's top row picks a section (Sets, Colours, Pieces): a target in another section is reached by its section first.
  var secOf = id => /^(dTheme|dGet)/.test(id) ? 'sets' : /^dPaint/.test(id) ? 'colours' : /^(dSlot|dNeon|dPlates|dParty|dSets|dMore)/.test(id) ? 'pieces' : null;
  var tapT = id => { if (screenName === 'mycafe' && myCafe.tab === 'decor' && !screen().targets().some(q => q.id === id) && secOf(id)) { const sb = screen().targets().find(q => q.id === 'dSec' + secOf(id)); if (sb) { screen().down({ s: { x: sb.x, y: sb.y } }); step(2); } }
    let t = screen().targets().find(q => q.id === id);
    for (let n = 0; !t && n < 4 && myCafe.tab === 'decor' && screen().targets().some(q => q.id === 'dMore'); n++) { const m = screen().targets().find(q => q.id === 'dMore'); screen().down({ s: { x: m.x, y: m.y } }); step(2); t = screen().targets().find(q => q.id === id); }
    if (!t) throw Error('no target ' + id + ' in ' + screen().targets().map(q => q.id)); screen().down({ s: { x: t.x, y: t.y } }); step(20); };
  var hud = id => { const b = hudButtons().find(q => q.id === id); if (!b) throw Error('no hud ' + id); b.tap(); step(20); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
  var stored = () => JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  var pixels = (x, y, w, h) => { const cv = document.getElementById('game'), g = cv.getContext('2d'), k = cv.width / W; return Array.from(g.getImageData(Math.round(x * k), Math.round(y * k), Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))).data); };
  var draw = () => frame(last); // a frame with no time passing, so two draws can be compared
`;
try {
  const page = await open();
  const r = await page.evaluate(HELPERS + `(() => {
    const out = {};
    save.coins = 5000; save.open.pizza = true; save.seen = null; mySeen(); persist();
    // --- themed sets: three for every café, from collections that exist
    out.themes = streetIds().map(s => (MY_THEMES[s] || []).length + ':' + [0, 1, 2].every(i => { const t = themeOf(s, i); return t.main && Object.values(t.fit).every(Boolean) && Object.keys(t.fit).length >= 6; })).join(',');
    out.cafes = streetIds().filter(s => MY_THEMES[s]).length;
    const trat = themeOf('pizza', 2);
    // own a few pieces from different sets
    own('Lemon Grove', [3, 5]); own('Daisy Meadow', [0]); own('Cherry Picnic', [1, 3, 8]); own('Rainbow Bakery', [2]);
    persist(); const stock0 = JSON.stringify(save.stock);
    at('mycafe'); myCafe.shop = 'pizza'; myCafe.tab = 'decor'; step(2);
    const before = JSON.stringify(stored().fitted || {}) + JSON.stringify(stored().rooms || {});
    draw(); const pic0 = pixels(OX + MY_CL * SC, OY + MY_IN * SC, MY_LW * SC, MY_PV_H * SC).join();
    // 1/2. a theme shows at once in the picture, with only the pieces this chef owns, and nothing is saved yet
    tapT('dTheme2'); draw(); const pic1 = pixels(OX + MY_CL * SC, OY + MY_IN * SC, MY_LW * SC, MY_PV_H * SC).join();
    const L = draftOf('pizza');
    out.preview = pic0 !== pic1; out.notSaved = JSON.stringify(stored().fitted || {}) + JSON.stringify(stored().rooms || {}) === before;
    out.themeFit = L.fit[3] === trat.fit[3].id && L.fit[5] === trat.fit[5].id && L.fit[0] === trat.fit[0].id && !L.fit[8] && !L.fit[9];
    out.themePaint = L.paint.join() === trat.paint.join(); out.themeOn = themeOn(trat, L);
    // 3. mix: swap the counter spot to a piece from another set, then Apply
    tapT('dSlot8'); out.mixed = L.fit[8] === collections.find(c => c.name === 'Cherry Picnic').id && L.fit[3] === trat.fit[3].id;
    tapT('dSlot1'); out.mix2 = L.fit[1] === collections.find(c => c.name === 'Cherry Picnic').id;
    out.dirty = myDirty('pizza');
    tapT('dApply'); const s1 = stored();
    out.applied = s1.fitted.pizza[3] === trat.fit[3].id && s1.fitted.pizza[8] === L.fit[8] && s1.rooms.pizza.join() === trat.paint.join() && !myDirty('pizza');
    out.inKitchen = (() => { startAny('pizza', 3); const room = shopRoom('pizza'); P = null; return room[5 + 3] === trat.fit[3].id && room[5 + 8] === s1.fitted.pizza[8]; })();
    at('mycafe'); myCafe.shop = 'pizza'; myCafe.tab = 'decor';
    // a spot with nothing owned says so and changes nothing
    const lampsBefore = draftOf('pizza').fit[4]; tapT('dSlot4'); out.noLamps = draftOf('pizza').fit[4] === lampsBefore && /lamps/i.test(myDeco.msg);
    // Reset: back to the plain café in the preview; Apply keeps it; every piece is still owned
    tapT('dReset'); out.resetDraft = sameLook(draftOf('pizza'), MY_EMPTY()) && stored().fitted.pizza[3] === trat.fit[3].id;
    tapT('dApply'); out.resetSaved = stored().fitted.pizza.every(v => !v) && (stored().rooms.pizza || []).every(v => !v);
    out.kept = JSON.stringify(stored().stock) === stock0 && collectionSize() === 7;
    // leaving with a look not applied asks first: Leave it changes nothing, Apply keeps it
    tapT('dTheme1'); hud('back'); out.ask = !!myDeco.ask && screenName === 'mycafe' && hudButtons().length === 0;
    tapT('aLeave'); out.left = screenName === 'title' && stored().fitted.pizza.every(v => !v);
    at('mycafe'); myCafe.shop = 'pizza'; tapT('dTheme1'); tapT('dGet'); out.ask2 = !!myDeco.ask; tapT('aApply'); out.askApply = screenName === 'boutique' && stored().rooms.pizza.join() === themeOf('pizza', 1).paint.join();
    // Colours (the Shop studio's walls, curtains & lamps and counter, now in Decor): same draft, picture, Apply and Reset.
    // A tap on a dot picks that colour; anywhere else on the tile tries the next one. A colour takes down the piece that
    // covers it (the piece stays owned). The Shop's Colours button opens this section.
    at('mycafe'); myCafe.shop = 'pizza'; myCafe.tab = 'decor'; { const D = draftOf('pizza'); D.fit = pieces.map(() => 0); D.paint = [0, 0, 0]; applyLook('pizza', true); }
    tapT('dSeccolours'); out.secColours = mySection() === 'colours' && ['dPaint0', 'dPaint1', 'dPaint2'].every(id => screen().targets().some(q => q.id === id && q.w >= 160 && q.h >= 86));
    { const t = screen().targets().find(q => q.id === 'dPaint0'); draw(); const p0 = pixels(OX + MY_CL * SC, OY + MY_IN * SC, MY_LW * SC, MY_PV_H * SC).join();
      screen().down({ s: { x: t.x + paintDotX(3), y: t.y + 16 } }); step(4); draw(); out.pickDot = draftOf('pizza').paint[0] === 3 && pixels(OX + MY_CL * SC, OY + MY_IN * SC, MY_LW * SC, MY_PV_H * SC).join() !== p0 && !stored().rooms?.pizza?.[0];
      screen().down({ s: { x: t.x, y: t.y - 24 } }); step(4); out.nextColour = draftOf('pizza').paint[0] === 4; }
    { const c = own('Lemon Grove', [5]); const D = draftOf('pizza'); D.fit[5] = c.id; const t = screen().targets().find(q => q.id === 'dPaint0');
      screen().down({ s: { x: t.x, y: t.y - 24 } }); step(4); out.coverOff = !draftOf('pizza').fit[5] && hasPiece(c, 5) && /wallpaper/i.test(myDeco.msg); }
    tapT('dApply'); out.colourApplied = stored().rooms.pizza[0] === draftOf('pizza').paint[0] && shopRoom('pizza')[0] === stored().rooms.pizza[0];
    tapT('dReset'); tapT('dApply'); out.colourReset = (stored().rooms.pizza || []).every(v => !v);
    // the Shop's Colours button opens My Café, Decor, Colours for that café, and Back goes back to the Shop
    at('shop'); mkShop = 'pizza'; shopTab = 1; screen().down({ s: { x: 500 - SP.s - 177, y: 563 } }); step(30); out.shopColours = screenName === 'mycafe' && myCafe.shop === 'pizza' && mySection() === 'colours';
    hud('back'); out.shopColoursBack = screenName === 'shop';
    // an old save keeps its colours: rooms from the studio show in the draft and the picture
    save.rooms = { ...save.rooms, taco: [2, 4, 5] }; save.open.taco = true; myDeco.drafts = {}; out.oldColours = draftOf('taco').paint.join() === '2,4,5' && savedLook('taco').paint.join() === '2,4,5';
    // the picture zooms in, and taps anywhere close it
    at('mycafe'); myCafe.shop = 'pizza'; myCafe.tab = 'decor'; tapT('dPreview'); out.zoom = myDeco.zoom && screen().targets().length === 1; draw(); tapT('zoomClose'); out.zoomOff = !myDeco.zoom;
    // 4. inventory: New / Equipped / All
    save.seen = null; mySeen(); own('Snow Day', [6]); // bought after this update: it's new
    at('mycafe'); myCafe.shop = 'pizza'; { const D = draftOf('pizza'); D.fit[2] = collections.find(c => c.name === 'Rainbow Bakery').id; D.fit[0] = collections.find(c => c.name === 'Daisy Meadow').id; applyLook('pizza', true); }
    myCafe.tab = 'inventory'; step(2);
    tapT('iFall'); out.all = myFiltered('pizza').length;
    tapT('iFnew'); out.newList = myFiltered('pizza').map(i => i.c.name + ' ' + pieces[i.slot]).join(',');
    tapT('iFon'); out.onList = myFiltered('pizza').map(i => i.c.name + ' ' + pieces[i.slot]).join(',');
    // tapping something owned puts it in the Decor preview and marks it seen
    tapT('iFnew'); tapT('iItem0'); out.useItem = myCafe.tab === 'decor' && draftOf('pizza').fit[6] === collections.find(c => c.name === 'Snow Day').id && myDirty('pizza');
    myCafe.tab = 'inventory'; tapT('iFnew'); out.newAfter = myFiltered('pizza').length;
    myDeco.drafts = {};
    // buying in the decor shop makes a piece new, even before My Café was ever opened on this save
    delete save.seen; mkShop = 'pizza'; at('boutique'); Object.assign(decorStore, { id: 'pizza', set: 0, slot: 9 }); decorCommit('buy');
    out.boughtNew = myItems('pizza').filter(i => i.isNew).map(i => i.c.name + ' ' + pieces[i.slot]).join(',');
    return out;
  })()`);
  const eq = (k, v) => assert.deepEqual(r[k], v, k + ': ' + JSON.stringify(r[k]));
  eq('cafes', 13); assert(r.themes.split(',').every(t => t === '3:true'), 'themes: ' + r.themes);
  eq('preview', true); eq('notSaved', true); eq('themeFit', true); eq('themePaint', true); eq('themeOn', true);
  eq('mixed', true); eq('mix2', true); eq('dirty', true); eq('applied', true); eq('inKitchen', true); eq('noLamps', true);
  eq('resetDraft', true); eq('resetSaved', true); eq('kept', true);
  eq('ask', true); eq('left', true); eq('ask2', true); eq('askApply', true);
  for (const k of ['secColours', 'pickDot', 'nextColour', 'coverOff', 'colourApplied', 'colourReset', 'shopColours', 'shopColoursBack', 'oldColours']) eq(k, true); eq('zoom', true); eq('zoomOff', true);
  eq('all', 8); eq('newList', 'Snow Day Booths'); eq('onList', 'Daisy Meadow Flags,Rainbow Bakery Lights');
  eq('useItem', true); eq('newAfter', 0); eq('boughtNew', 'Cherry Picnic View');
  await page.close();

  // --- 6. mastery rewards
  const m = await open();
  const mr = await m.evaluate(HELPERS + `(() => {
    const out = {};
    save.mode = 'normal'; save.open.pizza = true;
    const shift = (shop, lvl, lost, served = 6, extra) => { startAny(shop, lvl); at('play'); P.intro = false; extra && extra(); P.served = served; P.lost = lost; P.coins = 200; finishLevel(); const u = P.result?.unlock; P = null; return u; };
    // a clean rush: timed, not Relaxed, nobody walked off
    shift('pizza', 3, 0); shift('pizza', 3, 1); out.one = myData('pizza').c;
    save.mode = 'relaxed'; shift('pizza', 3, 0); save.mode = 'normal'; out.relaxed = myData('pizza').c;
    startAny('pizza', 3); P.practice = true; at('play'); P.served = 1; P.lost = 0; finishLevel(); P = null; out.practice = myData('pizza').c;
    shift('pizza', 3, 0, 0); out.nobody = myData('pizza').c;
    shift('bakery', 3, 0); out.bakery = myData('bakery').c + ':' + myData('pizza').c;
    shift('pizza', 4, 0); out.two = myData('pizza').c + ':' + myHas('pizza', MY_NEON);
    out.unlock = shift('pizza', 4, 0); out.neon = myHas('pizza', MY_NEON) + ':' + myShown('pizza', MY_NEON) + ':' + !!stored().mycafe.pizza;
    // the plate set: every recipe on the café's menu, served in its own kitchen
    const menu = cafeRecipes('pizza').map(r => r[0]); out.menu = menu.join(',');
    startAny('pizza', 14); at('play'); P.intro = false;
    const feed = items => { const c = { items, x: 300, y: 254, pat: 10, patMax: 10, sq: new Spring(1), kind: 'bunny', arr: 0 }; payCustomer(c); };
    feed([{ t: 'main', choice: 'tomato', tops: [] }, { t: 'juice' }]); feed([{ t: 'main', choice: 'pesto', tops: ['cheese'] }]);
    feed([{ t: 'gbread' }, { t: 'cone' }]); out.five = recipesDone('pizza') + ':' + myHas('pizza', MY_PLATES);
    feed([{ t: 'main', choice: 'white', tops: [] }]); out.plates = myHas('pizza', MY_PLATES) + ':' + myShown('pizza', MY_PLATES) + ':' + JSON.stringify(stored().mycafe.pizza.r).length;
    // drawn only in the chef's own kitchen
    out.ownSign = myExtraShop(MY_NEON) + ':' + myExtraShop(MY_PLATES) + ':' + trayGlowSprite(false).width;
    P.online = true; out.online = myExtraShop(MY_NEON) + ':' + myExtraShop(MY_PLATES); P.online = false;
    P.battle = { side: 0 }; out.battle = String(myExtraShop(MY_NEON)); P.battle = null;
    P = null; startAny('bakery', 3); at('play'); out.otherShop = String(myExtraShop(MY_NEON)); P = null;
    // Beat-a-friend codes, practice, clashes, online games and Team Cook count nothing
    const r0 = JSON.stringify(myData('taco')); save.open.taco = true;
    startAny('taco', 14); at('play'); P.beat = { code: 1 }; feed([{ t: 'main', choice: 'beef', tops: [] }]); P.beat = null; P.team = { size: 2 }; feed([{ t: 'main', choice: 'beef', tops: [] }]); P.team = null;
    P.online = true; feed([{ t: 'main', choice: 'beef', tops: [] }]); P.online = false; out.notCounted = JSON.stringify(myData('taco')) === r0; P = null;
    // Kids mode: progress is kept but a reward isn't put up by itself
    PROF.list[PROF.cur].kids = true; save.open.taco = true; startAny('taco', 14); at('play');
    for (const k of cafeRecipes('taco').map(r => r[0])) feed([k === 'juice' ? { t: 'juice' } : SIDES[k] ? { t: k } : { t: 'main', choice: k, tops: [] }]);
    out.kids = myHas('taco', MY_PLATES) + ':' + myShown('taco', MY_PLATES); PROF.list[PROF.cur].kids = false; P = null;
    // old saves: only what can be proved is counted, everything else starts at zero
    save.mycafe = {}; save.stats.fl = { straw: 1, vanilla: 1 }; save.stickers.first_cookie = 1; save.stickers.first_nachos = 1; save.stickers.first_cone = 1;
    myBackfill(); out.old = Object.keys(myData('bakery').r).sort().join() + '|' + Object.keys(myData('taco').r).join() + '|' + Object.keys(myData('pizza').r).join() + '|' + myData('bakery').c;
    // My Café shows progress for every café
    save.mycafe = { pizza: { c: 2, r: { tomato: 1 }, got: 0, on: 0 } };
    myCafe.tab = 'rewards'; at('mycafe'); const errs = [];
    for (const s of streetIds()) { myCafe.shop = s; try { screen().draw(); } catch (e) { errs.push(s + ': ' + e.message); } }
    out.drawErrs = errs.join(';');
    myCafe.shop = 'pizza'; out.rewardTargets = screen().targets().filter(t => /^r/.test(t.id)).map(t => t.id).join(',');
    return out;
  })()`);
  const meq = (k, v) => assert.deepEqual(mr[k], v, k + ': ' + JSON.stringify(mr[k]));
  meq('one', 1); meq('relaxed', 1); meq('practice', 1); meq('nobody', 1); meq('bakery', '1:1'); meq('two', '2:false');
  meq('unlock', 'Pizza Place neon sign earned!'); meq('neon', 'true:true:true');
  meq('menu', 'tomato,pesto,white,juice,gbread,cone'); meq('five', '5:false'); assert.match(mr.plates, /^true:true:\d+$/);
  meq('ownSign', 'pizza:pizza:' + mr.ownSign.split(':')[2]); meq('online', 'null:null'); meq('battle', 'null'); meq('otherShop', 'null');
  meq('notCounted', true); meq('kids', 'true:false');
  meq('old', 'cookie,straw,vanilla|nachos||0'); meq('drawErrs', ''); meq('rewardTargets', 'rPlay0,rPlay1');
  await m.close();

  // --- 5. decor never hurts visibility, and 7. My Café tap areas
  const KSIZES = [['568x320', 568, 320, null], ['844x390 notch', 844, 390, '0px 47px 21px 47px'], ['932x430 Pro Max', 932, 430, '0px 59px 21px 59px'],
    ['iPad 1024x768', 1024, 768, '24px 0px 20px 0px'], ['iPad 1180x820', 1180, 820, '24px 0px 20px 0px'], ['iPad Pro 1366x1024', 1366, 1024, '24px 0px 20px 0px']];
  const MENU_SIZES = ['568x320', '932x430 Pro Max', 'iPad 1180x820', 'iPad Pro 1366x1024'];
  const lines = [];
  for (const [name, w, h, pad] of KSIZES) {
    const pg = await open(w, h, pad);
    const res = await pg.evaluate(HELPERS + `(() => {
      const bad = [], n = { kitchens: 0, compared: 0 }, sx = x => OX + x * SC, sy = y => OY + y * SC;
      const hit = (a, b, gap = 0) => a.x - a.w / 2 - gap < b.x + b.w / 2 && a.x + a.w / 2 + gap > b.x - b.w / 2 && a.y - a.h / 2 - gap < b.y + b.h / 2 && a.y + a.h / 2 + gap > b.y - b.h / 2;
      Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.ovenSlot = 1; save.mode = 'normal';
      // every decor spot filled (a different set in each), the neon sign and plate set earned and on
      save.stock = {}; collections.forEach(c => save.stock[c.id] = 2047);
      const full = (shop, set) => { const one = set && collections.find(c => c.name === set); save.fitted = { ...save.fitted, [shop]: pieces.map((_, i) => one ? one.id : collections[(i * 3 + shop.length) % 31].id) }; save.rooms = { ...save.rooms, [shop]: [2, 3, 4] }; save.mycafe = { ...save.mycafe, [shop]: { c: 3, r: {}, got: 3, on: 3 } }; };
      const plain = shop => { save.fitted = { ...save.fitted, [shop]: pieces.map(() => 0) }; save.rooms = { ...save.rooms, [shop]: [0, 0, 0] }; save.mycafe = { ...save.mycafe, [shop]: { c: 0, r: {}, got: 0, on: 0 } }; };
      const kitchen = (shop, left, hold, photo) => {
        trans = null; screenName = 'play'; S().leftHand = left; timers.length = 0; T = 0; Math.random = mulberry32(342);
        for (const k of PLAY_UPS) delete save.up[upKey(k, shop)]; if (hold) save.up[upKey('holdShelf', shop)] = 1;
        save.album = photo ? { bakery: [{ t: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: true, at: 1 }] } : {};
        startAny(shop, SHOPS[shop]?.district ? 9 : 14); P.intro = false; P.nextSpawn = 1e6; const g = P.g;
        // the widest orders there are: three things each
        const big = g ? [{ t: 'main', choice: g.choices[0].id, tops: g.tops.slice(0, 2).map(t => t.id).sort() }, { t: 'juice' }, { t: SIDE_OF[shop][0] }] : [{ t: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: true }, { t: 'juice' }, { t: 'donut' }];
        for (let i = 0; i < 3; i++) { P.queue[i].items = big.map(x => ({ ...x })); spawnCustomer(); }
        for (let i = 0; i < 40; i++) { T += .05; updateFx(.05); screen().update(.05); }
        popups.length = 0; parts.length = 0; hint = null; P.room = null; bgCache.clear();
      };
      const cases = []; for (const shop of ['bakery', ...Object.keys(SHOPS)]) for (const left of [false, true]) cases.push([shop, left, false, false]);
      for (const left of [false, true]) cases.push(['bakery', left, true, false], ['bakery', left, false, true], ['bakery', left, true, true], ['pizza', left, true, false], ['district6', left, true, false]);
      // the top sets draw their own pieces (zm_luxe.js): each one whole, in three kitchens, both hands
      for (const set of ['Solid Gold', 'Candy Castle', 'Northern Lights']) for (const shop of ['bakery', 'pizza', 'district0']) for (const left of [false, true]) cases.push([shop, left, true, false, set]);
      for (const [shop, left, hold, photo, set] of cases) {
        const tag = shop + (left ? ' left' : '') + (hold ? ' +hold shelf' : '') + (photo ? ' +photo' : '') + (set ? ' ' + set : '');
        plain(shop); kitchen(shop, left, hold, photo); draw();
        const T0 = JSON.stringify(screens.play.targets().map(t => [t.id, t.x, t.y, t.w, t.h]));
        // what must look exactly the same: each order bubble's inside and each corner button
        const boxes = [...P.slots.filter(Boolean).map(c => { const b = bubbleLayout(c); return { what: 'bubble ' + c.slot, x: sx(b.bx - b.w / 2 + 16), y: sy(b.top + 12), w: (b.w - 32) * SC, h: (b.h - 30) * SC }; }),
          ...hudButtons().map(h => ({ what: 'hud ' + h.id, x: h.x + h.w * 0.25, y: h.y + h.h * 0.25, w: h.w * 0.5, h: h.h * 0.5 }))];
        const px0 = boxes.map(b => pixels(b.x, b.y, b.w, b.h).join());
        const sign0 = (() => { const q = myNeonBox(); return pixels(sx(q.x - q.w / 4), sy(q.y - q.h / 4), q.w * SC / 2, q.h * SC / 2).join(); })();
        full(shop, set); P.room = null; bgCache.clear(); draw(); n.kitchens++;
        if (myExtraShop(MY_NEON) !== shop || myExtraShop(MY_PLATES) !== shop) bad.push(tag + ': neon sign / plate set not on');
        const T1 = JSON.stringify(screens.play.targets().map(t => [t.id, t.x, t.y, t.w, t.h]));
        if (T0 !== T1) bad.push(tag + ': decor moved a tap area');
        boxes.forEach((b, i) => { n.compared++; if (pixels(b.x, b.y, b.w, b.h).join() !== px0[i]) bad.push(tag + ': ' + b.what + ' looks different with decor'); });
        // the neon sign: on screen, and clear of every tap area, guest, order bubble and corner button
        const nb = myNeonBox(), nbs = { x: sx(nb.x), y: sy(nb.y), w: nb.w * SC, h: nb.h * SC };
        if (pixels(sx(nb.x - nb.w / 4), sy(nb.y - nb.h / 4), nb.w * SC / 2, nb.h * SC / 2).join() === sign0) bad.push(tag + ': the neon sign is not drawn where it should be');
        if (sx(nb.x - nb.w / 2) < safe.l || sx(nb.x + nb.w / 2) > W - safe.r || sy(nb.y - nb.h / 2) < safe.t || sy(nb.y + nb.h / 2) > H - safe.b) bad.push(tag + ': neon sign off-screen');
        screens.play.targets().forEach(t => { if (hit(nb, t)) bad.push(tag + ': neon sign on tap area ' + t.id); });
        P.slots.filter(Boolean).forEach(c => { const b = bubbleLayout(c);
          if (hit(nb, { x: b.bx, y: b.top + b.h / 2, w: b.w, h: b.h }, 4)) bad.push(tag + ': neon sign on order bubble ' + c.slot);
          if (hit(nb, { x: c.x, y: c.y - 10, w: 150, h: 170 }, 4)) bad.push(tag + ': neon sign on guest ' + c.slot); });
        hudButtons().forEach(h => { if (hit(nbs, { x: h.x + h.w / 2, y: h.y + h.h / 2, w: h.w, h: h.h }, 4)) bad.push(tag + ': neon sign on corner button ' + h.id); });
      }
      return { bad, n };
    })()`);
    lines.push(`${name}: ${res.n.kitchens} kitchens with full decor, ${res.n.compared} bubbles and corner buttons compared, ${res.bad.length} problems`);
    res.bad.forEach(b => lines.push('   ' + b));
    if (MENU_SIZES.includes(name)) {
      const AUDIT = `(label) => {
        const T0 = screen().targets(), HB = hudButtons(), bad = [];
        const sx = x => OX + x * SC, sy = y => OY + y * SC;
        T0.forEach((t, i) => {
          const cw = t.w * SC, ch = t.h * SC, cx = sx(t.x), cy = sy(t.y);
          if (Math.min(cw, ch) < 44) bad.push(label + ' ' + t.id + ' ' + cw.toFixed(0) + 'x' + ch.toFixed(0) + ' < 44');
          if (cx < safe.l || cx > W - safe.r || cy < safe.t || cy > H - safe.b) bad.push(label + ' ' + t.id + ' off-screen');
          if (sx(t.x - t.w / 2) < safe.l - 1 && t.id !== 'zoomClose' || sx(t.x + t.w / 2) > W - safe.r + 1 && t.id !== 'zoomClose' || sy(t.y + t.h / 2) > H + 1) bad.push(label + ' ' + t.id + ' clipped');
          if (HB.some(h => sx(t.x - t.w / 2) < h.x + h.w && sx(t.x + t.w / 2) > h.x && sy(t.y - t.h / 2) < h.y + h.h && sy(t.y + t.h / 2) > h.y)) bad.push(label + ' ' + t.id + ' under a corner button');
          for (let j = i + 1; j < T0.length; j++) { const c = T0[j];
            if (Math.abs(t.x - c.x) < (t.w + c.w) / 2 && Math.abs(t.y - c.y) < (t.h + c.h) / 2) bad.push(label + ' ' + t.id + '/' + c.id + ' overlap'); }
        });
        return { n: T0.length, bad };
      }`;
      const mres = await pg.evaluate(HELPERS + `(() => { const A = ${AUDIT}, out = [];
        save.open.pizza = true; save.coins = 900; save.album = { bakery: [{ t: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: true, at: 1 }] };
        save.mycafe = { pizza: { c: 3, r: {}, got: 3, on: 1 }, bakery: { c: 1, r: { straw: 1 }, got: 0, on: 0 } };
        for (const left of [false, true]) { S().leftHand = left; const L = left ? ' left' : '';
          for (const shop of ['bakery', 'pizza']) {
            at('mycafe'); myCafe.shop = shop;
            for (const t of MYCAFE_TABS) { myCafe.tab = t.id; myDeco.page = 0; myDeco.sec = 'sets'; screen().draw(); out.push(A(shop + ' ' + t.id + L)); }
            for (const sec of ['colours', 'pieces']) { myCafe.tab = 'decor'; myDeco.sec = sec; screen().draw(); out.push(A(shop + ' decor, ' + sec + L)); }
            for (let pg = 1; pg < MY_PAGES; pg++) { myCafe.tab = 'decor'; myDeco.sec = 'pieces'; myDeco.page = pg; screen().draw(); out.push(A(shop + ' decor, page ' + (pg + 1) + L)); } myDeco.page = 0;
            myCafe.tab = 'inventory'; myDeco.inv = 'all'; screen().draw(); out.push(A(shop + ' inventory, all' + L));
            myCafe.tab = 'decor'; tapT('dTheme0'); hud('back'); screen().draw(); out.push(A(shop + ' keep your look?' + L)); myDeco.ask = null; myDeco.drafts = {};
            tapT('dPreview'); screen().draw(); out.push(A(shop + ' zoom' + L)); myDeco.zoom = false;
          }
        }
        return out; })()`);
      const mbad = mres.flatMap(x => x.bad);
      lines.push(`${name}: ${mres.reduce((a, x) => a + x.n, 0)} My Café tap areas, ${mbad.length} problems`);
      mbad.forEach(b => lines.push('   ' + b));
    }
    await pg.close();
  }
  console.log(lines.join('\n'));
  assert(!lines.some(l => l.startsWith('   ')), 'visibility or tap area problems');

  // --- pictures to look at
  if (shots) {
    for (const [name, w, h, pad, dpr] of [['iphone-932x430', 932, 430, '0px 59px 21px 59px', 3], ['ipad-1180x820', 1180, 820, '24px 0px 20px 0px', 2]]) {
      const pg = await open(w, h, pad, dpr);
      const setup = HELPERS + `(() => {
        Object.keys(SHOPS).forEach(k => save.open[k] = true); save.coins = 2000; save.mode = 'normal';
        own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]); own('Maple Lodge', [1, 3, 4, 6]); own('Snow Day', [7]);
        save.seen = null; mySeen(); own('Coral Reef', [2]);
        save.mycafe = { pizza: { c: 3, r: { tomato: 1, pesto: 1, white: 1, juice: 1, gbread: 1, cone: 1 }, got: 3, on: 0 }, bakery: { c: 2, r: { straw: 1, choc: 1, cookie: 1 }, got: 0, on: 0 } };
        myCafe.shop = 'pizza'; myCafe.tab = 'decor'; at('mycafe');
      })()`;
      await pg.evaluate(setup);
      const snap = async (file, js) => { await pg.evaluate(HELPERS + js + '; draw();'); await pg.screenshot({ path: join(shots, `${name}-${file}.png`) }); };
      await snap('1-decor', `myCafe.tab = 'decor'`);
      await snap('2-theme-preview', `tapT('dTheme2'); T += 0.3`);
      await snap('3-mix-and-rewards', `tapT('dMore'); tapT('dNeon'); tapT('dPlates'); T += 0.3`);
      await snap('4-keep-your-look', `hud('back')`);
      await snap('5-inventory-new', `myDeco.ask = null; myCafe.tab = 'inventory'; tapT('iFnew')`);
      await snap('6-inventory-all', `tapT('iFall')`);
      await snap('7-rewards-earned', `myCafe.tab = 'rewards'`);
      await snap('8-rewards-progress', `myCafe.shop = 'bakery'`);
      // kitchens with the neon sign, plate set and full decor
      for (const shop of ['bakery', 'pizza', 'district0', 'district7']) {
        await pg.evaluate(HELPERS + `(() => { const shop = '${shop}';
          collections.forEach(c => save.stock[c.id] = 2047);
          const t = themeOf(shop, 2); save.fitted = { ...save.fitted, [shop]: pieces.map((_, i) => t.fit[i]?.id || 0) }; save.rooms = { ...save.rooms, [shop]: t.paint };
          save.mycafe = { ...save.mycafe, [shop]: { c: 3, r: {}, got: 3, on: 3 } };
          trans = null; screenName = 'play'; S().leftHand = false; timers.length = 0; T = 0; Math.random = mulberry32(342); save.album = {};
          startAny(shop, SHOPS[shop]?.district ? 9 : 14); P.intro = false; P.nextSpawn = 1e6;
          for (let i = 0; i < 3; i++) spawnCustomer(); for (let i = 0; i < 40; i++) { T += .05; updateFx(.05); screen().update(.05); }
          popups.length = 0; P.room = null; bgCache.clear(); spriteCache.clear(); })()`);
        await snap('kitchen-' + shop, `0`);
      }
      await pg.close();
    }
    console.log('Pictures in ' + resolve(shots));
  }
  assert.deepEqual(errors, []);
  console.log('My Café: live preview, three themed sets in each of 13 cafés, mix / Apply / Reset with nothing lost, New / Equipped / All, neon sign and plate set earned by playing, decor clear of every station, guest, bubble and tap area, all tap areas OK');
} finally { await browser.close(); }
