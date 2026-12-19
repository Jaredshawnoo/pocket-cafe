// node tools/test/fronts.mjs index.html [screenshot folder]
// Shop fronts (Jared, Dec 19: "more customization for the main screen shop ... do it how the decor collections is"):
// the café on the title wears a front made of pieces from 35 sets (ten pieces and a bonus crest each). Tapping the café
// on the title or Shop fronts on the Shop's Decor tab opens them; Back goes back there. A piece is bought once and goes up
// straight away; tapping it again takes it down; Buy all buys what's missing; a finished set's Use full set puts all of it
// up. Locked sets and short coins buy nothing. It's saved, Kids mode doesn't open it, and the plain makeover pictures
// (stickers) don't change; the Makeovers tab shows the café's front (Dec 19).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdirSync } from 'node:fs';
const file = pathToFileURL(resolve(process.argv[2] || 'index.html')).href, out = process.argv[3];
if (out) mkdirSync(out, { recursive: true });
let pass = 0, fail = 0;
const check = (name, ok, info = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? '  ' + info : '')); ok ? pass++ : fail++; };
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); });
  await page.goto(file);
  await page.waitForFunction("typeof screens !== 'undefined' && typeof openFronts === 'function'", null, { polling: 50 });
  const shot = async n => { if (out) await page.screenshot({ path: join(out, n + '.png') }); };
  const run = js => page.evaluate(js);
  await run(() => {
    window.step = (n = 10) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } frame(last + 16); };
    window.tapAt = (x, y) => { screen().down({ s: { x, y } }); step(4); };
    window.plainMini = () => { const c = storeMini(cafeTier()); return c.toDataURL ? c.toDataURL() : String(c.width); };
    wnShow = false; navCard = null; save.settings.holiday = 'off'; save.fstock = {}; save.front = undefined; save.coins = 0; go('title'); step(30);
  });

  // 1. the title: a tap on the café opens the fronts, Back comes back
  const t = await run(() => { window.mini0 = plainMini(); tapAt(500, 330); step(30); const opened = screenName === 'fronts' && frontStore.from === 'title';
    hudButtons().find(b => b.id === 'back').tap(); step(30); return { opened, back: screenName === 'title' }; });
  check('tapping the café on the title opens Shop fronts', t.opened);
  check('Back goes back to the title', t.back);
  const kids = await run(() => { const pr = PROF.list[PROF.cur], k = pr.kids; pr.kids = true; tapAt(500, 330); step(30); const s = screenName; pr.kids = k; if (s !== 'title') go('title'); step(30); return s; });
  check('Kids mode: the café tap does nothing', kids === 'title', kids);

  // 2. buying a piece
  await run(() => { openFronts('title'); step(30); });
  const poor = await run(() => { Object.assign(frontStore, { set: 0, slot: 0, full: false, confirm: false, lock: 0 }); save.coins = 5; tapAt(248, 509 + DC_DY);
    return { asked: !!frontStore.confirm, coins: save.coins, owned: hasFront(collections[0], 0) }; });
  check('short of coins: no card, nothing bought', !poor.asked && poor.coins === 5 && !poor.owned);
  const buy = await run(() => { const c = collections[0], cost = frontCost(c, 0); save.coins = cost + 50; frontStore.lock = 0; tapAt(248, 509 + DC_DY);
    const asked = frontStore.confirm === true; frontStore.lock = 0; tapAt(631, 466);
    return { asked, cost, coins: save.coins, owned: hasFront(c, 0), fitted: frontFitted()[0], sig: frontSig(), sticker: !!save.stickers?.front_first }; });
  check('a piece asks first, then is bought for its price (the sticker adds 10)', buy.asked && buy.owned && buy.coins === 60, JSON.stringify(buy));
  check('a bought piece goes up on the café straight away', buy.fitted === 1 && buy.sig !== '', buy.sig);
  check('the first piece gives the New shop front sticker', buy.sticker);
  await shot('bought');
  const off = await run(() => { frontStore.lock = 0; tapAt(248, 509 + DC_DY); const down = frontFitted()[0]; frontStore.lock = 0; tapAt(248, 509 + DC_DY); return [down, frontFitted()[0], hasFront(collections[0], 0)]; });
  check('tapping an owned piece takes it down and puts it back up (still yours)', off[0] === 0 && off[1] === 1 && off[2], JSON.stringify(off));

  // 3. a locked set
  const lock = await run(() => { const L = shownSets().find(c => !frontOpen(c) && !c.prestige); if (!L) return 'none';
    Object.assign(frontStore, { set: L.id - 1, slot: 0, full: false, confirm: false, lock: 0 }); save.coins = 999999; tapAt(248, 509 + DC_DY);
    const one = !!frontStore.confirm; frontStore.lock = 0; frontStore.full = true; tapAt(248, 509 + DC_DY);
    return { one, all: !!frontStore.confirm, coins: save.coins, n: frontCount(L), ok: frontCommit('buyall') }; });
  check('a locked set can\'t be bought, one piece or all', lock !== 'none' && !lock.one && !lock.all && lock.n === 0 && !lock.ok && lock.coins === 999999, JSON.stringify(lock));

  // 4. Buy all, then Use full set
  const all = await run(() => { const c = collections[0], left = frontLeft(c).length, cost = frontLeftCost(c); save.coins = cost + 7;
    Object.assign(frontStore, { set: 0, slot: 0, full: true, confirm: false, lock: 0 }); tapAt(248, 509 + DC_DY); const asked = frontStore.confirm === 'all';
    frontStore.lock = 0; tapAt(361, 466); const cancelled = !frontStore.confirm && save.coins === cost + 7;
    Object.assign(frontStore, { full: true, lock: 0 }); tapAt(248, 509 + DC_DY); frontStore.lock = 0; tapAt(631, 466);
    return { left, asked, cancelled, coins: save.coins, n: frontCount(c), crest: hasFront(c, 10), fit: frontFitted().every(n => n === 1), sticker: !!save.stickers?.front_set }; });
  check('Buy all asks first, and Cancel changes nothing', all.asked && all.cancelled);
  check('Buy all buys the 9 missing pieces and the crest, and puts it all up', all.left === 9 && all.n === 10 && all.crest && all.fit && all.coins === 17, JSON.stringify(all));
  check('finishing a set gives the Fancy front sticker', all.sticker);
  await shot('complete');
  const full = await run(() => { const f = frontFitted(); f[3] = 0; save.front = f; Object.assign(frontStore, { set: 0, full: true, confirm: false, lock: 0 }); tapAt(248, 509 + DC_DY); return frontFitted().every(n => n === 1); });
  check('Use full set puts the whole finished set back up', full);

  // 5. the book, the zoom, the plain makeover picture
  await run(() => { frontStore.lock = 0; tapAt(582, 539 + DC_DY); });
  await shot('book');
  const book = await run(() => { const inBook = frontStore.book; frontStore.lock = 0; tapAt(sbPos(1).x, sbPos(1).y); return { inBook, set: frontStore.set, want: shownSets()[1].id - 1, out: !frontStore.book }; });
  check('All sets opens the book, and a card opens its set', book.inBook && book.out && book.set === book.want, JSON.stringify(book));
  const zoom = await run(() => { frontStore.lock = 0; tapAt(248, 336 + DC_DY); const z = frontStore.zoom; step(4); frontStore.lock = 0; tapAt(500, 300); return [z, frontStore.zoom]; });
  check('the preview zooms in and a tap closes it', zoom[0] && !zoom[1]);
  check('the plain makeover picture (Makeovers tab, stickers) is unchanged', await run(() => plainMini() === mini0));

  // 6. the Shop's Decor tab
  const shop = await run(() => { go('shop'); step(30); shopTab = 1; mkShop = 'bakery'; step(4); tapAt(DECOR_ROW[2][0], 563); step(30); const opened = screenName === 'fronts' && frontStore.from === 'shop';
    hudButtons().find(b => b.id === 'back').tap(); step(30); return { opened, back: screenName === 'shop' && shopTab === 1 }; });
  check('Shop fronts on the Shop\'s Decor tab opens them, and Back goes back to the Shop', shop.opened && shop.back, JSON.stringify(shop));

  // 7. My Café: the Front tab (tap a spot for the next piece you own, Plain, Get more) and the Chef tab
  const my = await run(() => { myCafe.shop = 'bakery'; myCafe.tab = 'front'; go('mycafe'); step(30);
    const T = () => screens.mycafe.targets(), tapId = id => { const t = T().find(q => q.id === id); screens.mycafe.down({ s: { x: t.x, y: t.y } }); step(4); };
    const tabs = myTabs().map(t => t.label).join(','), a = frontFitted()[0];
    tapId('fSlot0'); const b = frontFitted()[0]; // the only awning owned is set 1's: next is the café's own
    tapId('fSlot0'); const c = frontFitted()[0];
    const lanterns = frontFitted()[6]; save.fstock = { ...save.fstock, 3: (save.fstock[3] | 0) | (1 << 6) }; tapId('fSlot6'); const l2 = frontFitted()[6];
    tapId('fPlain'); const plain = frontFitted().every(n => n === 0), still = frontCount(collections[0]) === 10;
    tapId('fGet'); step(30); const got = screenName === 'fronts' && frontStore.from === 'mycafe'; hudButtons().find(b => b.id === 'back').tap(); step(30);
    const backMy = screenName === 'mycafe' && myTab().id === 'front';
    myCafe.tab = 'chef'; step(2); tapId('cKind1'); step(30); const dress = screenName === 'wardrobe' && WD.tab === 1;
    hudButtons().find(b => b.id === 'back').tap(); step(30); const back2 = screenName === 'mycafe' && myTab().id === 'chef';
    tapId('cGet'); step(30); const shop = screenName === 'shop' && shopTab === 4; hudButtons().find(b => b.id === 'back').tap(); step(30);
    return { tabs, a, b, c, lanterns, l2, plain, still, got, backMy, dress, back2, shop, back3: screenName === 'mycafe' }; });
  check('My Café has Decor, Front, Chef, Kitchen, Items and Rewards tabs', my.tabs === 'Decor,Front,Chef,Kitchen,Items,Rewards', my.tabs);
  check('Front: a spot turns through the café\'s own piece and each one you own', my.a === 1 && my.b === 0 && my.c === 1 && my.lanterns === 1 && my.l2 === 3, JSON.stringify(my));
  check('Front: Plain takes every piece down, and they stay yours', my.plain && my.still);
  check('Front: Get more opens Shop fronts, and Back comes back to the Front tab', my.got && my.backMy);
  check('Chef: a kind opens Dress up at it, and Back comes back to the Chef tab', my.dress && my.back2);
  check('Chef: Get more opens the Shop\'s Chef tab, and Back comes back to My Café', my.shop && my.back3);
  // one place for every collection (Jared, Dec 19): the decor page's row ends with Shop front, which shows the front sets
  // in the same page at once; a café's button goes back to its decor sets, and Back still goes where the page was opened from
  const row = await run(() => { go('shop'); step(30); mkShop = 'bakery'; navReturn = 'shop'; go('boutique'); step(30);
    const r = { n: 0 }; r.boutique = screenName === 'boutique';
    tapAt(dcChips().x(5), DC_ROW); r.front = screenName === 'fronts' && !trans && frontStore.from === 'shop';
    tapAt(dcChips().x(1), DC_ROW); r.pizza = screenName === 'boutique' && !trans && decorStore.id === 'pizza';
    hudButtons().find(b => b.id === 'back').tap(); step(30); r.back = screenName === 'shop';
    openFronts('title'); step(30); tapAt(dcChips().x(0), DC_ROW); r.toCafe = screenName === 'boutique' && decorStore.id === 'bakery';
    hudButtons().find(b => b.id === 'back').tap(); step(30); r.back2 = screenName === 'title';
    const pr = PROF.list[PROF.cur], k = pr.kids; pr.kids = true; mkShop = 'bakery'; go('boutique'); step(30); const x5 = dcChips().x(4) + dcChips().c + SP.m;
    tapAt(x5, DC_ROW); r.kids = screenName === 'boutique' && Math.abs(dcChips().x(2) - 500) < 1; pr.kids = k; go('title'); step(30); return r; });
  check('Decor collections: Shop front shows the front sets in the same page, a café button goes back to its decor', row.boutique && row.front && row.pizza, JSON.stringify(row));
  check('Decor collections: Back from either goes where the page was opened from (the Shop, the title)', row.back && row.toCafe && row.back2, JSON.stringify(row));
  check('Kids mode: the decor page keeps its five café buttons (no shop fronts)', row.kids, JSON.stringify(row));
  // the upgrades in the previews (Jared, Dec 19): the Makeovers tab's Now and Next pictures wear the café's front, and the
  // decor preview is the real kitchen (its own draw code, painted once), leaving the page's state as it was
  const pv = await run(() => { const f = frontFitted(); f[0] = 1; save.fstock[1] = (save.fstock[1] | 0) | 1; save.front = f; const t = cafeTier();
    go('shop'); step(30); shopTab = 2; mkShop = 'bakery'; screen().draw(); const sig = frontSig(frontLook());
    const mk = sig !== '' && [...spriteCache.keys()].some(k => k === 'storeMini' + t + '|' + sig || k === 'storeMini' + (t + 1) + '|' + sig);
    mkShop = 'bakery'; navReturn = 'shop'; go('boutique'); step(30); for (const k of [...spriteCache.keys()]) if (k.startsWith('once|rp|')) spriteCache.delete(k);
    screen().draw(); const kit = [...spriteCache.keys()].some(k => k.startsWith('once|rp|k|bakery|'));
    return { mk, kit, same: P === null && screenName === 'boutique' && VX1 - VX0 < 1500 && !KSHOT }; });
  check('Makeovers tab: the Now and Next pictures wear the café\'s shop front', pv.mk, JSON.stringify(pv));
  check('decor preview: the real kitchen with its upgrades, and the page is left as it was', pv.kit && pv.same, JSON.stringify(pv));
  await run(() => { const f = frontFitted(); f.fill(1); save.front = f; writeVerified(SAVE_KEY, save); });

  // 8. saved
  const keep = await run(() => JSON.stringify([save.fstock, frontFitted()]));
  await page.reload();
  await page.waitForFunction("typeof screens !== 'undefined' && typeof openFronts === 'function'", null, { polling: 50 });
  check('the pieces and the front are saved', await run(() => JSON.stringify([save.fstock, frontFitted()])) === keep, keep);
  check('the title draws with the front', await run(() => { wnShow = false; go('title'); for (let i = 0; i < 30; i++) { T += .05; updateTrans(.05); } frame(last + 16); return frontSig() !== ''; }));
  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
