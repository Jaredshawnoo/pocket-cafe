// node tools/test/play-upgrades.mjs index.html
// Upgrades that change how you play: the Extra prep tray, the Holding shelf and the Ticket rail.
// Every shop lists and buys its own (a real tap on the card, the bakery's four-across Kitchen tab too);
// the prep tray adds one plate up to five; they stay off in Chef Challenge, Team Cook, Kitchen Clash
// (both halves), Knockout, online clashes, practice and Free Kitchen; the holding shelf takes only
// finished dishes, by tap or drag, serves them, gives them back to a plate and throws them out; the
// ticket rail pins one guest, who waits twice as long and is served first, never in Relaxed; and a
// real shift played by following the hint rings works with all three in the bakery, Pizza Place and
// a Food Street kitchen, both hands.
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
  await page.waitForFunction(() => typeof playUp === 'function');
  const r = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    const ptr = (n, pt) => { const s = toScreen(pt.x, pt.y); cv.dispatchEvent(new PointerEvent(n, { pointerId: 1, clientX: s.x, clientY: s.y })); };
    const tap = pt => { ptr('pointerdown', pt); ptr('pointerup', pt); };
    const drag = (a, b) => { ptr('pointerdown', a); for (let k = 1; k <= 6; k++) ptr('pointermove', { x: a.x + (b.x - a.x) * k / 6, y: a.y + (b.y - a.y) * k / 6 }); ptr('pointerup', b); };
    const adv = n => { for (let i = 0; i < n; i++) { T += 0.05; updateFx(0.05); updateTrans(0.05); screen().update?.(0.05); } };
    const own = (shop, on = 1) => { for (const k of PLAY_UPS) save.up[upKey(k, shop)] = on; };
    const play = (shop, lvl) => { trans = null; screenName = 'play'; startAny(shop, lvl); P.intro = false; P.nextSpawn = 1e6; bgCache.clear(); };
    const target = id => screens.play.targets().find(t => t.id === id);
    // a guest who wants exactly this
    // (set after arriving: the dish of the day may change a new guest's order)
    const guest = item => { spawnCustomer(); const c = P.slots.find(c => c && c.arr === P.arrN - 1); c.items = [{ ...item, done: false, pending: false }]; adv(25); return c; };
    wnShow = false; save.mode = 'normal'; S().leftHand = false; save.coins = 20000;
    const all = ['bakery', ...Object.keys(SHOPS)];
    all.forEach(s => { save.open[s] = true; own(s, 0); });

    // --- the shop: every shop has its own three, with a picture and a line about what each does ---
    for (const s of all) {
      const mine = UPS.filter(u => u.shop === s && PLAY_UPS.includes(u.base || u.id));
      check(mine.length === 3, s + ' lists the three play upgrades: ' + mine.length);
      check(mine.every(u => u.max === 1 && u.cost[0] > 0 && u.name && u.info), s + ' play upgrades have a price, name and info');
      check(mine.find(u => (u.base || u.id) === 'ticketRail')?.tab === 3 && mine.filter(u => u.tab === 0).length === 2, s + ' tray and shelf on Kitchen, rail on Guests');
    }
    // buy by a real tap on the card: the bakery's Kitchen tab has ten cards, two rows in view and the rest a scroll away
    trans = null; townUps = null; go('shop'); trans = null; screenName = 'shop'; mkShop = 'bakery'; shopTab = 0; adv(4);
    check(tabUps().length === 10 && shopLong() && shopMax() > 0, 'bakery Kitchen tab: ten cards in a list that scrolls');
    const K = shopCardK(), h = shopCardH() * K;
    for (const at of [0, shopMax()]) {
      SHOP_SC.y = at;
      const boxes = tabUps().map((u, i) => [u, i]).filter(([, i]) => shopSeen(i)).map(([, i]) => shopPos(i)).map(c => [c.x - 142 * K, c.x + 142 * K, c.y - h / 2, c.y + h / 2]);
      check(boxes.length >= 4 && boxes.every((a, i) => boxes.every((b, j) => i === j || a[1] <= b[0] || b[1] <= a[0] || a[3] <= b[2] || b[3] <= a[2])), 'shop cards do not overlap (scrolled ' + Math.round(at) + ')');
      check(boxes.every(b => b[0] >= VX0 && b[1] <= VX1 && b[3] <= VY1), 'shop cards stay on screen (scrolled ' + Math.round(at) + ')');
    }
    SHOP_SC.y = 0;
    for (const [s, id] of [['bakery', 'prepTray'], ['bakery', 'holdShelf'], ['district2', 'prepTray']]) {
      trans = null; townUps = SHOPS[s]?.district ? s : null; go('shop'); trans = null; screenName = 'shop'; mkShop = s; shopTab = 0; adv(10);
      save.stickers.upgrade = 1; // (the first upgrade's sticker pays 10 coins)
      const i = tabUps().findIndex(u => (u.base || u.id) === id); shopShow(i); const c = shopPos(i), coins = save.coins, cost = tabUps()[i].cost[0];
      tap(c); adv(30);
      check(!!buyAsk && save.coins === coins, s + ' ' + id + ': "are you sure?" first, nothing spent yet');
      tap(buyAskTargets()[1]); adv(4);
      check(upLv(id, s) === 1 && save.coins === coins - cost, `${s} ${id} bought by a tap and Buy (${coins} -> ${save.coins}, cost ${cost})`);
      check(!navBought && !buyAsk, s + ' ' + id + ': no card after buying');
      check(upLv(id, 'pizza') === 0, s + ' ' + id + ' is that shop\'s own');
    }
    townUps = null; all.forEach(s => own(s, 0));

    // --- base kitchens are unchanged ---
    play('bakery', 3);
    check(P.trays.length === 3 && !holdOn() && !target('hold') && !playUp('ticketRail'), 'no upgrades: 3 plates, no shelf, no rail');

    // --- Extra prep tray: one more plate, up to five ---
    for (const s of ['bakery', 'pizza', 'district2']) {
      own(s);
      const n = [0, 4, 9].map(l => { play(s, l); return P.trays.length; });
      check(n.join() === '4,5,5', s + ' plates with the prep tray at levels 1, 5, 10: ' + n);
      play(s, 0); check(CL().trays.length === 4 && CL().TK === trayScale(4), s + ' lays out four plates');
      own(s, 0);
    }
    // --- off where everyone must be equal, or nothing is timed ---
    own('bakery'); own('pizza');
    const offs = [
      ['Chef Challenge', () => { startChallenge('bakery'); }],
      ['Team Cook', () => { startTeam('bakery', 'little'); }],
      ['Knockout', () => { koNewGame('pizza', 4, false); }],
      ['online clash', () => { P = null; chalBoot = true; KIT_BOOT = clashKit('pizza', save, false); try { startAny('pizza', BATTLE_LVL); } finally { chalBoot = false; KIT_BOOT = null; } }],
      ['practice', () => { recipeBook.shop = 'bakery'; startPractice(); }],
      ['Free Kitchen', () => { startFree('bakery'); }]];
    for (const [name, fn] of offs) {
      trans = null; fn(); screenName = 'play';
      check(!P.own || PLAY_UPS.every(k => !playUp(k)), name + ': play upgrades are off');
      check(!target('hold'), name + ': no holding shelf');
      check(name === 'Free Kitchen' || name === 'practice' || P.trays.length === trayCount(P.lvl), name + ': normal plate count ' + P.trays.length);
      KO.on = false;
    }
    // Kitchen Clash on one iPad: both halves cook without them
    duoShop = 'bakery'; startBattle(); screenName = 'battle';
    BATTLE.halves.forEach((h, i) => inHalf(h, () => check(PLAY_UPS.every(k => !playUp(k)) && P.trays.length === trayCount(P.lvl) && !target('hold'), 'clash half ' + i + ': off')));
    for (let k = 0; k < 40; k++) { T += 0.05; screens.battle.update(0.05); }
    BATTLE.on = false; BATTLE.halves = []; P = null;
    // and the next normal level has them back
    play('bakery', 3); check(P.trays.length === 4 && holdOn() && playUp('ticketRail') === 1, 'back in a normal shift they work again');

    // --- Holding shelf (bakery) ---
    const cup = { k: 'cup', frost: 'choc', tiers: 3, spr: false, cherry: false };
    play('bakery', 6); P.trays[0] = { ...cup }; P.trays[1] = { k: 'batter', fill: 2 }; P.sel = 1;
    const H = target('hold'); check(!!H, 'holding shelf tap zone');
    tap(H); adv(10);
    check(P.hold && P.hold.frost === 'choc' && !P.trays[0] && P.trays[1]?.k === 'batter', 'tap: the finished cupcake goes to the shelf, the batter stays');
    P.sel = 1; P.trays[2] = { k: 'batter', fill: 2 }; const was = { ...P.hold };
    tap(H); adv(10);
    check(P.trays.filter(Boolean).length === 3 && !P.hold, 'tap again, nobody wants it: back onto a free plate');
    P.hold = null; P.trays = P.trays.map(() => null); P.trays[0] = { k: 'batter', fill: 2 }; P.sel = 0;
    tap(H); adv(6); check(!P.hold && P.trays[0]?.k === 'batter', 'raw batter cannot wait on the shelf');
    // drag a finished plate onto the shelf, then hand it to the guest who asks for it
    P.trays[0] = { ...cup }; drag(CL().trays[0], CL().hold); adv(10);
    check(P.hold && !P.trays[0], 'drag a finished plate onto the shelf');
    const c1 = guest({ t: 'cup', frost: 'choc', spr: false, cherry: false });
    const hs = holdSuggest(); check(hs && Math.abs(hs.x - CL().hold.x) < 1, 'hint points at the shelf when a guest wants the dish');
    tap(H); adv(30);
    check(!P.hold && P.served === 1, 'tap the shelf: the waiting guest gets the dish');
    // drag from the shelf to the bin
    P.trays[0] = { k: 'cookie' }; tap(H); adv(10); check(P.hold?.k === 'cookie', 'cookie on the shelf');
    drag(CL().hold, CL().trash); adv(10); check(!P.hold, 'drag from the shelf to the bin throws it out');

    // --- Holding shelf in a shared-engine shop and a Food Street kitchen, left hand ---
    for (const s of ['pizza', 'district2']) {
      S().leftHand = true; own(s); play(s, 6); const g = P.g;
      const dish = { k: 'g', choice: g.choices[0].id, tops: [], cooked: true };
      P.trays[0] = { ...dish };
      check(CL().hold.x < 500, s + ' left hand: the shelf is on the left');
      drag(CL().trays[0], CL().hold); adv(10);
      check(P.hold && P.hold.choice === dish.choice && !P.trays[0], s + ': finished dish dragged onto the shelf');
      const c = guest({ t: 'main', choice: dish.choice, tops: [] });
      drag(CL().hold, { x: c.x, y: c.y }); adv(30);
      check(!P.hold && P.served === 1, s + ': drag from the shelf to the guest serves it');
      S().leftHand = false;
    }

    // --- Ticket rail ---
    play('bakery', 6); P.queue.forEach(q => q.items = [{ t: 'cookie' }]);
    spawnCustomer(); spawnCustomer(); adv(25);
    const [a, b] = waiting(); check(a && b && waiting()[0] === a, 'two guests, first come first');
    tap({ x: b.x, y: b.y }); adv(1);
    check(P.pin === b && waiting()[0] === b, 'tap a guest: pinned, and now first in line');
    const pa = a.pat, pb = b.pat; adv(40);
    const da = pa - a.pat, db = pb - b.pat;
    check(Math.abs(db - da * RAIL_SLOW) < 0.05, `pinned guest waits twice as long (${da.toFixed(2)} vs ${db.toFixed(2)})`);
    P.trays[0] = { k: 'cookie' }; tap(CL().trays[0]); adv(30);
    check(b.state !== 'wait' && a.state === 'wait', 'a tap on the plate serves the pinned guest first');
    check(!P.pin, 'pin comes off when the guest is served');
    tap({ x: a.x, y: a.y }); check(P.pin === a, 'pin another'); tap({ x: a.x, y: a.y }); check(!P.pin, 'tap again to unpin');
    save.mode = 'relaxed'; play('bakery', 6); spawnCustomer(); adv(25);
    const rc = waiting()[0]; tap({ x: rc.x, y: rc.y }); check(!P.pin, 'no pins in Relaxed (nobody waits there)');
    save.mode = 'normal';

    // --- a real shift with all three, played by following the hint rings ---
    const shifts = [];
    for (const [s, left] of [['bakery', false], ['pizza', true], ['district2', false]]) {
      S().leftHand = left; own(s); trans = null; screenName = 'play'; startAny(s, 5); P.intro = false; bgCache.clear();
      let k = 0; while (!P.result && k < 6000) { k++; if (k % 4 === 0) { const h = hintRing(); if (h) tap({ x: h.vx ?? h.x, y: h.vy ?? h.y }); } adv(1); if (k % 300 === 0 && waiting().length) tapPin(waiting()[waiting().length - 1]); frame(performance.now()); }
      shifts.push(`${s}${left ? ' (left)' : ''}: served ${P.served}, lost ${P.lost}, coins ${P.coins}, plates ${P.trays.length}`);
      check(P.result && P.served >= 4, s + ' shift finishes with dishes served: ' + shifts.at(-1));
    }
    S().leftHand = false;
    return { fails, shifts };
  });
  console.log(r.shifts.join('\n'));
  assert.deepEqual(r.fails, []);
  assert.deepEqual(errors, []);
  console.log('play upgrades: all checks passed');
} finally { await browser.close(); }
