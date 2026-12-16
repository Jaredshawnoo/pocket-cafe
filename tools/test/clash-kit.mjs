// node tools/test/clash-kit.mjs index.html
// Kitchen Clash kitchens: Upgraded brings each player's own boosts (one level of each at most),
// Equal gives both every boost, ranked online is always Equal, Team Cook keeps the whole shop,
// and nothing from a clash kitchen leaks into the next normal level.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  await page.waitForFunction(() => typeof startBattle === 'function');
  const r = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    save.mode = 'normal';
    Object.assign(save.up, { pasta_ovenSpeed: 3, pasta_ovenSlot: 1, pasta_patience: 2, pasta_drinkSpeed: 0, pasta_drinkSlot: 0, mixer: 2, ovenSpeed: 0, ovenSlot: 0 });
    // a second family chef with only a faster drink press in Pasta Palace
    PROF.list.push({ id: 7, kind: 'fox', col: '#ffb070' });
    localStorage.setItem(profKey(7), JSON.stringify({ up: { pasta_drinkSpeed: 2 } }));
    const kit = clashKit('pasta', save, false);
    check(kit.ovenSpeed === 1 && kit.ovenSlot === 1 && kit.patience === 1 && kit.drinkSpeed === 0, 'own boosts, capped at one level: ' + JSON.stringify(kit));
    check(kitBoosts('pasta', kit).join() === 'true,true,false,true', 'boost row for Pasta Palace');
    check(boostList('bakery').length === 5 && boostList('pasta').length === 4, 'bakery tools only in the bakery');
    // same iPad, Upgraded: the top player is the family chef
    S().clashEqual = false; duoShop = 'pasta'; duoRounds = 1; duoP2 = duoPool().findIndex(c => c.prof && c.prof.id === 7);
    startBattle();
    const [a, b] = BATTLE.halves.map(h => h.P);
    check(a.oven.length === 3 && a.bakeTime === 3.2, 'bottom brings 3 spots and a faster cooker: ' + a.oven.length + ' ' + a.bakeTime);
    check(b.oven.length === 2 && b.bakeTime === 4, 'top family chef has no cooker upgrades: ' + b.oven.length + ' ' + b.bakeTime);
    check(b.kit.drinkSpeed === 1 && a.kit.drinkSpeed === 0, 'top brings their quicker drinks');
    check(a.sp.gap === b.sp.gap, 'both kitchens get customers at the same pace');
    // the leftover battle kitchen must not leak into the next normal level
    P = a; quitBattle('map'); P = a;
    startAny('pasta', 3);
    check(!P.kit && P.oven.length === 3 && P.bakeTime === 1.9, 'normal level uses the whole shop again: ' + P.oven.length + ' ' + P.bakeTime);
    // Equal: both kitchens get every boost
    S().clashEqual = true; startBattle();
    const [e1, e2] = BATTLE.halves.map(h => h.P);
    check(e1.oven.length === 3 && e2.oven.length === 3 && e1.bakeTime === 3.2 && e2.bakeTime === 3.2, 'Equal: every boost for both');
    quitBattle('map');
    // a visiting animal brings no boosts in Upgraded
    S().clashEqual = false; duoP2 = duoPool().findIndex(c => !c.prof); startBattle();
    check(BATTLE.halves[1].P.oven.length === 2 && BATTLE.halves[1].P.bakeTime === 4, 'guest animal has no boosts');
    quitBattle('map');
    // bakery: tools capped at one level in a clash, the full set again afterwards
    duoShop = 'bakery'; startBattle();
    const bk = BATTLE.halves[0]; const clashWhisks = inHalf(bk, () => whisks());
    quitBattle('map'); startAny('bakery', 3);
    check(clashWhisks === 2 && whisks() === 1, 'bakery mixer: 2 whisks in a clash, 1 at home');
    // online: Equal unless the host picked Upgraded; ranked always Equal; Team Cook keeps the shop
    ONLINE.host = false; ONLINE.ranked = false;
    onlineMsg({ t: 'msg', d: { k: 'visit', shop: 'pasta', room: shopRoom('pasta'), ups: true } });
    check(ONLINE.visit && ONLINE.visit.ups === true, 'guest lobby learns the host picked Upgraded');
    onlineMsg({ t: 'msg', d: { k: 'visit', shop: 'pasta', room: shopRoom('pasta') } });
    check(ONLINE.visit.ups === false, 'an older host reads as Equal');
    startOnlineBattle('pasta', false, null, false, false);
    check(P.kit && P.oven.length === 3 && P.bakeTime === 3.2, 'online Equal');
    startOnlineBattle('pasta', false, null, false, true);
    check(P.kit && P.oven.length === 3 && P.bakeTime === 3.2 && P.kit.drinkSpeed === 0, 'online Upgraded uses this chef\'s own boosts');
    ONLINE.ranked = true; save.up.pasta_ovenSlot = 0;
    startOnlineBattle('pasta', false, null, false, true);
    check(P.kit.ovenSlot === 1 && P.oven.length === 3, 'ranked is always Equal');
    ONLINE.ranked = false; save.up.pasta_ovenSlot = 1;
    startOnlineBattle('pasta', true, null, false, true);
    check(!P.kit && P.bakeTime === 1.9, 'online Team Cook keeps the whole shop');
    BATTLE.on = false; ONLINE.half = null;
    startAny('pasta', 3);
    check(!P.kit && P.bakeTime === 1.9, 'after online play the whole shop is back');
    return { fails };
  });
  assert.deepEqual(r.fails, []);
  assert.deepEqual(errors, []);
  console.log('Clash kitchens passed: own boosts capped at one level, family chef on top, guests none, Equal for all, ranked Equal, Team Cook whole shop, no leaks');
} finally { await browser.close(); }
