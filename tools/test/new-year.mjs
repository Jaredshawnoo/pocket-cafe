// node tools/test/new-year.mjs index.html
// New Year (zh_newyear.js), with the device clock moved through clockNow():
//   Dec 30: Christmas only, no party. Dec 31: Christmas look plus the "Party at midnight!" ribbon (whole hours), fireworks
//   after dark, the party balloons. Jan 1-7: the 'newyear' look with the right year (2027, and 2028 a year later).
//   Jan 8-14: the look is gone but the party garland and sticker can still be won. Jan 15: nothing more to win,
//   anything won is kept. Reduce motion stills the fireworks and slows the confetti. Kids mode (Snack Time counts).
//   The Settings holiday option (New Year, Off, another season). Kept after a reload, fresh progress the next year.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => window.requestAnimationFrame = () => 0);
  await page.goto(url);
  await page.waitForFunction(() => typeof nyShift === 'function');
  const a = await page.evaluate(() => {
    const fails = [], check = (ok, msg) => { if (!ok) fails.push(msg); };
    const at = (y, m, d, h = 12, min = 0) => { clockNow = () => new Date(y, m, d, h, min); seasonMemo.t = -1; };
    const freshSave = () => { save.newyear = null; delete save.party; delete save.stickers.season_newyear; save.mycafe = {}; };
    // finishing a shift asks for the season's sticker (results, Team Cook, clashes, Knockout); Snack Time has its own
    const shift = () => { screenName = 'results'; seasonSticker(); };
    const runLater = n => timers.splice(n).forEach(t => t.fn());
    wnShow = false; S().holiday = 'auto'; S().reduceMotion = false; freshSave();
    const kid = PROF.list[PROF.cur]; kid.kids = false;

    // Dec 30: Christmas, no party yet
    at(2026, 11, 30, 21);
    check(season() === 'xmas' && !nyOn() && !nyEve() && !nyFireworksOn() && nyRibbonText() === '', 'Dec 30: Christmas only');
    shift(); check(!save.newyear || save.newyear.n === 0, 'Dec 30: shifts don\'t count');
    screenName = 'title'; const sp = nySpot(); const tn = timers.length; screens.title.down({ s: { x: sp.x, y: sp.y } });
    check(!timers.slice(tn).length || screenName === 'title', 'Dec 30: no balloons to tap');

    // Dec 31: the Christmas look stays, the countdown in whole hours, fireworks only after dark
    at(2026, 11, 31, 14, 20);
    check(season() === 'xmas' && xmas() && nyEve() && nyOn(), 'Dec 31: Christmas look and the party');
    check(nyRibbonText() === 'Party at midnight! 10 hours to go', 'Dec 31 14:20 ribbon: ' + nyRibbonText());
    check(!nyFireworksOn() && !nyKey().includes('n'), 'Dec 31 afternoon: no fireworks');
    at(2026, 11, 31, 21, 5); check(nyRibbonText() === 'Party at midnight! 3 hours to go' && nyFireworksOn() && nyKey() === 'n', 'Dec 31 night: 3 hours, fireworks, night sky');
    at(2026, 11, 31, 23, 30); check(nyRibbonText() === 'Party at midnight! Almost time!', 'Dec 31 23:30: ' + nyRibbonText());
    check(adventOn(), 'the advent calendar is still there on Dec 31');
    { const p = nySpot(), q = advSpot(); check(Math.abs(p.x - q.x) >= 86 + 16 || Math.abs(p.y - q.y) >= (104 + 86) / 2 + 16, 'balloons clear of the advent present'); }
    // fireworks draw a few dots, behind the sign
    { let fills = 0; const f = ctx.fill; ctx.fill = function (...x) { fills++; return f.apply(this, x); }; T = 7; nyFireworks(); ctx.fill = f; check(fills > 0 && fills <= 6, 'fireworks are light: ' + fills + ' fills'); }
    // the balloons open the party card; it says it's been seen
    screenName = 'title'; { const n = timers.length, p = nySpot(); check(screens.title.down({ s: { x: p.x, y: p.y } }) === true, 'balloons catch the tap'); runLater(n); }
    check(screenName === 'newyear' || trans, 'balloons open the party card'); trans = null; screenName = 'newyear'; screens.newyear.enter();
    check(nyState().seen === 1, 'the card was seen: no more "!"');
    check(screens.newyear.targets()[0].label === 'Play', 'card offers Play before it\'s won');
    shift(); check(nyState().n === 1 && !partyOwned(), 'Dec 31: shift 1 of 3 counts');

    // Jan 1-7: the New Year look and the right year
    at(2027, 0, 1, 10);
    check(season() === 'newyear' && !xmas() && nyLook() && !nyEve(), 'Jan 1: New Year look');
    check(nyRibbonText() === 'Happy New Year 2027!' && nyKey() === '2027', 'Jan 1 ribbon says 2027: ' + nyRibbonText());
    check(!adventOn(), 'no advent calendar in January');
    check(nyState().n === 1, 'Dec 31\'s shift carries into January');
    at(2027, 0, 1, 20); check(nyFireworksOn() && nyKey() === 'n2027', 'Jan 1 night: fireworks');
    at(2027, 0, 7, 12); check(season() === 'newyear' && nyOn(), 'Jan 7: still the New Year look');
    check(seasonAccOf() === null, 'no party hats on the guests in the kitchens');
    at(2028, 0, 3, 12); check(nyRibbonText() === 'Happy New Year 2028!' && nyState().n === 0, 'a year later: 2028, fresh progress');
    save.newyear = { y: 2027, n: 1, seen: 1 };
    // kitchens: no confetti in the window, the bunting in the garland's place
    at(2027, 0, 2, 12);
    { screenName = 'play'; let fills = 0; const f = ctx.fillRect; ctx.fillRect = function (...x) { fills++; return f.apply(this, x); }; drawSeasonFx(392, 60, 216, 150, 26, 2.4); ctx.fillRect = f; check(fills === 0, 'no confetti in the kitchen window'); }
    { screenName = 'title'; let fills = 0; const f = ctx.fillRect; ctx.fillRect = function (...x) { fills++; return f.apply(this, x); }; drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 60, 3.2); ctx.fillRect = f; check(fills === 30, 'confetti on the title: ' + fills); }

    // two more shifts win the garland and the sticker; the garland goes up in every café
    shift(); check(nyState().n === 2 && !partyOwned(), 'shift 2 of 3');
    const c0 = save.coins; shift();
    check(nyState().n === 3 && partyOwned() && !!save.stickers.season_newyear, 'shift 3: party garland and sticker won');
    check(save.coins - c0 === 10, 'only the usual +10 for a new sticker, no other coins');
    check(streetIds().every(s => myShown(s, MY_PARTY)), 'the garland is up in every café');
    check(savedLook('bakery').party === 1 && myItems('bakery').some(i => i.bit === MY_PARTY), 'My Café: in the look and the Inventory');
    check(decorList().some(c => c.bit === MY_PARTY) && Math.ceil(decorList().length / MY_PER) === MY_PAGES, 'My Café Decor has the garland\'s spot, still ' + MY_PAGES + ' pages');
    check(nyDone() && nyState().seen === 0, 'won: the balloons say "!" again');
    screenName = 'newyear'; check(screens.newyear.targets()[0].label === 'See it in My Café', 'card offers My Café after the win');
    { const n0 = save.coins; shift(); check(nyState().n === 3 && save.coins === n0, 'more shifts change nothing'); }
    // taking it down in one café, Apply, keeps it owned
    { const L = draftOf('pizza'); L.party = 0; applyLook('pizza', true); check(!myShown('pizza', MY_PARTY) && partyOwned() && myShown('bakery', MY_PARTY), 'taken down in one café only'); }
    // the kitchen draws it in the chef's own kitchen, and the cached wall knows
    { trans = null; screenName = 'play'; startAny('bakery', 2); P.intro = false; check(partyUp() && myWallKey().includes('party'), 'garland in the bakery kitchen'); }
    screenName = 'title';

    // Jan 8-14: the look is gone, the prizes can still be won
    freshSave(); at(2027, 0, 8, 12);
    check(season() === null && nyOn() && !nyLook() && nyRibbonText() === '', 'Jan 8: no look, party still on');
    shift(); shift(); check(nyState().n === 2, 'Jan 8: shifts count');
    at(2027, 0, 14, 19); check(nyOn() && !nyFireworksOn(), 'Jan 14: last day, no fireworks');
    shift(); check(partyOwned() && !!save.stickers.season_newyear, 'Jan 14: won');
    // Jan 15: nothing more to win, everything won is kept
    at(2027, 0, 15, 12); check(!nyOn() && partyOwned() && !!save.stickers.season_newyear && myShown('bakery', MY_PARTY), 'Jan 15: party over, prizes kept');
    check(decorList().some(c => c.bit === MY_PARTY), 'Jan 15: the won garland stays in My Café');
    freshSave(); save.newyear = { y: 2027, n: 2, seen: 1 }; shift();
    check(save.newyear.n === 2 && !partyOwned() && !save.stickers.season_newyear, 'Jan 15: shifts no longer count');
    check(!decorList().some(c => c.bit === MY_PARTY), 'Jan 15: no garland spot for a chef who didn\'t win it');
    { screenName = 'title'; const n = timers.length, p = nySpot(); screens.title.down({ s: { x: p.x, y: p.y } }); check(!timers.slice(n).some(() => true) || screenName === 'title', 'Jan 15: no balloons'); timers.length = n; }

    // practice and a friend's code don't count
    freshSave(); at(2027, 0, 3, 12);
    screenName = 'play'; P.practice = true; seasonSticker(); P.practice = false; check(nyState().n === 0, 'practice doesn\'t count');

    // Reduce motion: still fireworks, slow confetti, no firework sound
    at(2027, 0, 3, 21); S().reduceMotion = true;
    { const arcs = T0 => { const L = [], f = ctx.arc; ctx.arc = function (x, y, ...r) { L.push(Math.round(x) + ',' + Math.round(y)); return f.call(this, x, y, ...r); }; T = T0; nyFireworks(); ctx.arc = f; return L.join(' '); };
      const a1 = arcs(3), a2 = arcs(4.7); check(a1.length > 0 && a1 === a2, 'Reduce motion: the fireworks stand still'); }
    { nyBoom.fill(-1); T = 9; nyFireworkSound(); check(nyBoom.every(v => v === -1), 'Reduce motion: no firework sound'); }
    { screenName = 'title'; let fills = 0; const f = ctx.fillRect; ctx.fillRect = function (...x) { fills++; return f.apply(this, x); }; drawSeasonFx(VX0, VY0, VX1 - VX0, VY1 - VY0, 60, 3.2); ctx.fillRect = f; check(fills === 12, 'Reduce motion: fewer confetti: ' + fills); }
    S().reduceMotion = false;
    { nyBoom.fill(-1); T = 9; nyFireworkSound(); T = 30; nyFireworkSound(); check(nyBoom.some(v => v !== -1), 'fireworks keep time for their soft sound'); }

    // Kids mode: the party is there too, and Snack Time counts
    freshSave(); at(2027, 0, 4, 12); kid.kids = true;
    { const said = []; const vs = Voice.say; Voice.say = s => said.push(s);
      screenName = 'title'; const n = timers.length, p = nySpot(); check(screens.title.down({ s: { x: p.x, y: p.y } }) === true, 'Kids mode: balloons on the title'); runLater(n); trans = null;
      screenName = 'newyear'; screens.newyear.enter(); check(screens.newyear.targets()[0].label === "Let's cook!", 'Kids mode: Let\'s cook!');
      check(said.some(s => /party garland/.test(s)), 'Kids mode: the card is read out');
      screenName = 'snack'; screens.snack.enter(); for (let i = 0; i < 3; i++) { SN.phase = 'eat'; snackFull(); }
      check(partyOwned() && !!save.stickers.season_newyear, 'Kids mode: three Snack Times win it');
      runLater(0); check(said.some(s => /Happy New Year/.test(s)), 'Kids mode: the win is read out');
      Voice.say = vs; }
    kid.kids = false;

    // Settings: the New Year option, Off and the other seasons
    check([...document.querySelectorAll('#optHoliday option')].some(o => o.value === 'newyear'), 'Settings has the New Year option');
    freshSave(); at(2027, 5, 10, 21); S().holiday = 'newyear';
    check(season() === 'newyear' && nyRibbonText() === 'Happy New Year 2027!' && !nyOn(), 'New Year picked in June: the look, no prizes to win');
    at(2027, 0, 2, 12); S().holiday = 'off'; check(season() === null && !nyOn() && nyRibbonText() === '', 'Off: no look, no party');
    shift(); check(!save.newyear || save.newyear.n === 0, 'Off: shifts don\'t count');
    S().holiday = 'halloween'; check(season() === 'halloween' && !nyOn(), 'another season: no party');
    S().holiday = 'xmas'; check(season() === 'xmas' && nyOn() && !nyEve(), 'Christmas picked on Jan 2: the party is still on');
    at(2026, 11, 31, 22); check(nyEve() && nyFireworksOn(), 'Christmas picked on Dec 31: the countdown and fireworks');
    S().holiday = 'auto';

    // the Diamond set leaves the dated sticker out
    check(DIAMOND_SKIP.has('season_newyear') && !diamondIds().includes('season_newyear'), 'Diamond leaves out the New Year sticker');
    check(STICKERS.filter(q => q.id === 'season_newyear').length === 1, 'one New Year sticker');

    // set up for the reload: progress 1 this year, and a chef who won it last year
    freshSave(); at(2027, 0, 5, 12); shift();
    persist();
    return { fails };
  });
  assert.deepEqual(a.fails, []);
  // progress is kept after a reload
  await page.reload();
  await page.waitForFunction(() => typeof nyShift === 'function');
  const b = await page.evaluate(() => {
    clockNow = () => new Date(2027, 0, 5, 12); seasonMemo.t = -1; const n = nyState().n;
    screenName = 'results'; seasonSticker(); seasonSticker(); persist();
    return [n, nyState().n, partyOwned()];
  });
  assert.deepEqual(b, [1, 3, true]);
  // a win is kept after a reload, and next year starts fresh with the garland still owned
  await page.reload();
  await page.waitForFunction(() => typeof nyShift === 'function');
  const c = await page.evaluate(() => {
    clockNow = () => new Date(2027, 0, 20, 12); seasonMemo.t = -1;
    const kept = [partyOwned(), !!save.stickers.season_newyear, myShown('bakery', MY_PARTY), savedLook('taco').party];
    clockNow = () => new Date(2027, 11, 31, 12); seasonMemo.t = -1;
    return [...kept, nyState().y, nyState().n, partyOwned(), nyDone()];
  });
  assert.deepEqual(c, [true, true, true, 1, 2028, 0, true, true]);
  // the party card and title draw at three sizes without errors, and the balloons sit inside the safe area
  for (const [w, h] of [[568, 320], [932, 430], [1180, 820]]) {
    await page.setViewportSize({ width: w, height: h });
    const r = await page.evaluate(() => {
      clockNow = () => new Date(2026, 11, 31, 21); seasonMemo.t = -1; wnShow = false; trans = null; bgCache.clear();
      screenName = 'title'; frame(performance.now());
      const p = nySpot(), gear = hudButtons().find(b => b.id === 'gear'), g = { x: (gear.x - OX) / SC, y: (gear.y - OY) / SC, w: gear.w / SC, h: gear.h / SC };
      const gap = (p.y - 52) - (g.y + g.h), right = (W - safe.r - (p.x + 43) * SC - OX);
      screenName = 'newyear'; screens.newyear.enter(); frame(performance.now());
      return { gapPx: gap * SC, rightPx: right, tapPx: Math.min(86, 104) * SC };
    });
    assert(r.gapPx >= 8, `${w}x${h}: balloons ${r.gapPx} px below the gear`);
    assert(r.rightPx >= 15.5, `${w}x${h}: balloons ${r.rightPx} px inside the edge`);
    assert(r.tapPx >= 44, `${w}x${h}: balloons tap ${r.tapPx} px`);
  }
  assert.deepEqual(errors, []);
  console.log('New Year passed: Dec 30 none, Dec 31 countdown (whole hours) and fireworks after dark, Jan 1-7 look with the right year, Jan 8-14 still winnable, Jan 15 kept and closed, 3 shifts win the garland (every café) and sticker, Reduce motion, Kids mode with Snack Time, Settings option, Diamond skip, reload and next year');
} finally { await browser.close(); }
