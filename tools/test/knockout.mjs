// node tools/test/knockout.mjs index.html
// Knockout: the 2 Players menu opens it (not in Kids mode); a round is played for real by following the hint
// rings; points for orders, points lost for missed customers and burnt food; the lowest is out each round;
// knocked out, the critters finish the game; winning gives the crown, coins and stickers; Mix changes shop
// every round; pausing can start over or leave; leaving the kitchen ends the Knockout.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  await page.waitForFunction(() => typeof koNewGame === 'function');
  const r = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    const tap = pt => { const s = toScreen(pt.x, pt.y); for (const n of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(n, { pointerId: 1, clientX: s.x, clientY: s.y })); };
    const adv = n => { for (let i = 0; i < n; i++) { T += 0.05; updateFx(0.05); updateTrans(0.05); screen().update?.(0.05); } };
    wnShow = false; save.mode = 'normal';
    // the menu card opens the setup; Kids mode has no Knockout
    trans = null; screenName = 'duo'; duoPick = null;
    const card = duoModes().find(c => c.id === 'dKo'); check(!!card, 'Knockout card on the 2 Players menu');
    screens.duo.down({ s: { x: card.x, y: 330 } }); adv(10); check(screenName === 'knockout', 'card opens Knockout: ' + screenName);
    const kid = PROF.list[PROF.cur]; kid.kids = true; duoPick = null; screens.duo.enter(); check(duoPick === 'team', 'Kids mode skips the menu, so no Knockout'); kid.kids = false; duoPick = null; screenName = 'knockout';
    // setup: 6 chefs, Pizza, Start
    screens.knockout.down({ s: { x: koSizeX(1), y: KO_ROW } }); check(koSize === 6, 'pick 6 chefs');
    screens.knockout.down({ s: { x: 500 - 170, y: 232 } }); check(duoShop === 'pizza' && !koMix, 'pick Pizza Place');
    screens.knockout.down({ s: { x: 500, y: KO_GO } }); adv(10);
    check(KO.on && screenName === 'play' && P.ko && P.shop === 'pizza' && KO.players.length === 6 && KO.state === 'count', 'Knockout starts with 6 chefs');
    check(new Set(KO.players.map(p => p.look.kind)).size === 6, 'every chef a different animal');
    // a real round, played by following the hint rings
    adv(80); check(KO.state === 'play', 'countdown, then cook');
    let k = 0; while (KO.state === 'play' && k < 3000) { k++; const h = hintRing(); if (h) tap({ x: h.vx ?? h.x, y: h.vy ?? h.y }); adv(6); }
    check(KO.state === 'roundEnd' && P.served >= 3, 'round played: ' + P.served + ' served');
    check(koAlive().length === 5 && KO.out && KO.out.place === 6, 'lowest is out after round 1');
    const ranked = KO.lastRanked; check(ranked.every((p, i) => i === 0 || p.score <= ranked[i - 1].score), 'standings in score order');
    check(KO.out === ranked[ranked.length - 1], 'the knocked-out chef was last');
    const meR = ranked.find(p => p.me), human = { score: meR.score, rank: ranked.indexOf(meR) + 1, served: P.served };
    check(meR.score >= P.served * 10, 'points for every order: ' + meR.score);
    // scoring rules in a fresh round
    if (KO.me.out) { koNewGame('pizza', 6, false); adv(80); } else { KO.endT = 2; koCardDown({ x: 500, y: 562 }); adv(80); }
    check(KO.state === 'play' && koAlive().every(p => p.score === 0), 'next round starts from zero');
    const c = { items: [{}, {}], pat: 30, patMax: 30, x: 500, y: 300 }; const s0 = KO.me.score; koServed(c);
    check(KO.me.score - s0 === 25, 'two dishes served quickly: 25 points, got ' + (KO.me.score - s0));
    c.koGold = true; c.pat = 1; const s1 = KO.me.score; koServed(c); check(KO.me.score - s1 === 40, 'golden order doubles: 40');
    const s2 = KO.me.score; P.lost++; adv(1); check(s2 - KO.me.score === 15 && KO.me.miss === 1, 'missed customer: -15');
    KO.me.score = 3; P.lost++; adv(1); check(KO.me.score === 0, 'points never go below zero');
    // knocked out: the critters finish it, places 1..6 once each, coins for the place
    for (const p of koAlive()) p.score = p.me ? 0 : 50; KO.me.miss = 9; save.stickers.ko_play = 1; const coins0 = save.coins, size = KO.size;
    KO.t = KO.time; adv(1);
    check(KO.me.out && KO.state === 'roundEnd' && KO.coins === 5 * (size - KO.me.place + 1) && save.coins - coins0 >= KO.coins, 'knocked out: coins for the place');
    koSimulateRest(); const places = KO.players.map(p => p.place).sort((a, b) => a - b).join();
    check(KO.state === 'final' && KO.champ && !KO.champ.me && places === '1,2,3,4,5,6', 'critters play it out: ' + places);
    // winning: crown, +30, stickers; 10 chefs gives the extra sticker
    koNewGame('bakery', 10, true); adv(80); delete save.stickers.ko_champ; delete save.stickers.ko_ten;
    const shops = []; let guard = 0;
    while (!KO.champ && guard++ < 12) { shops.push(P.shop || 'bakery'); for (const p of koAlive()) p.score = p.me ? 999 : p.id; KO.t = KO.time; adv(1); if (!KO.champ) { KO.endT = 2; koCardDown({ x: 500, y: 562 }); adv(80); } }
    check(KO.champ === KO.me && KO.me.place === 1, 'last chef cooking wins');
    check(KO.coins === 5 * 10 + 30 && save.stickers.ko_champ && save.stickers.ko_ten, 'winner: 80 coins and both stickers');
    check(shops.length === 9 && new Set(shops).size === 5 && shops[0] === 'bakery' && shops[1] === 'pizza', 'Mix: a new shop every round, 9 rounds for 10 chefs: ' + shops.join());
    // pause card: Again starts over; Map leaves (after asking)
    koNewGame('taco', 4, false); adv(80); P.paused = true; pauseDown({ s: { x: 500, y: 380 } });
    check(KO.on && KO.round === 1 && P.shop === 'taco' && koAlive().length === 4, 'Again starts the Knockout over');
    go('map'); check(!KO.on, 'leaving the kitchen ends the Knockout');
    return { fails, human };
  });
  assert.deepEqual(r.fails, []);
  assert.deepEqual(errors, []);
  console.log(`Knockout passed: menu and setup, a real round (${r.human.served} served, ${r.human.score} points, ${r.human.rank} of 6), points and slip-ups, lowest out, critters finish, winner's crown and stickers, Mix shops, pause and leave`);
} finally { await browser.close(); }
