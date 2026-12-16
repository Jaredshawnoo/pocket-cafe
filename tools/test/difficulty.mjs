// node tools/test/difficulty.mjs index.html
// Each step up in difficulty must be harder (more customers and food, less patience, faster burning)
// and pay a bigger end-of-level bonus. Relaxed keeps no timers and no bonus.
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
  await page.waitForFunction(() => typeof startAny === 'function');
  const report = await page.evaluate(() => {
    const modes = ['easy', 'normal', 'hard'], fails = [];
    const check = (ok, msg) => { if (!ok) fails.push(msg); };
    for (const shop of ['bakery', 'pizza', 'burger', 'district1', 'district3', 'district5', 'district7'])
      for (const lvl of [1, 5, 9]) {
        const at = {};
        for (const mode of ['relaxed', ...modes]) {
          save.mode = mode; startAny(shop, lvl);
          const items = P.queue.flatMap(c => c.items);
          at[mode] = { n: P.sp.n, items: items.length, maxItems: P.sp.maxItems, pat: P.sp.patience, gap: P.sp.gap, burn: BURN(), timers: !relaxed(), bonus: diffBonus() };
        }
        const tag = shop + ' level ' + (lvl + 1);
        check(!at.relaxed.timers && at.relaxed.bonus === 0, tag + ': Relaxed has no timers and no bonus');
        for (let i = 1; i < modes.length; i++) {
          const a = at[modes[i - 1]], b = at[modes[i]], step = tag + ' ' + modes[i - 1] + ' to ' + modes[i];
          check(b.timers && a.timers, step + ': timers on');
          check(b.n >= a.n && b.maxItems >= a.maxItems, step + ': more customers and bigger orders');
          check(b.pat < a.pat && b.gap < a.gap && b.burn < a.burn, step + ': less patience, quicker arrivals, faster burning');
          check(b.bonus > a.bonus, step + ': a bigger bonus');
        }
        check(at.hard.items > at.easy.items, tag + ': Hard serves more food than Easy');
      }
    // The bonus is paid on top of the coins earned, and the star goals don't move.
    const pay = {};
    for (const mode of ['relaxed', ...modes]) {
      save.mode = mode; startAny('district5', 2); screenName = 'play'; trans = null; P.intro = false;
      const goals = P.goals.slice(); P.coins = 200; P.served = 6; const before = save.coins; finishLevel();
      pay[mode] = { bonus: P.result.bonus, banked: save.coins - before, goals };
      check(P.result.bonus === Math.round(200 * diffBonus()), mode + ': bonus is the setting\'s share of the coins earned');
      check(save.coins - before >= 200 + P.result.bonus, mode + ': bonus is banked');
    }
    check(pay.relaxed.bonus === 0 && pay.easy.bonus < pay.normal.bonus && pay.normal.bonus < pay.hard.bonus, 'bonus grows with difficulty');
    // Battles are always Normal and pay no bonus.
    if (typeof BATTLE !== 'undefined') { const was = BATTLE.on; BATTLE.on = true; save.mode = 'hard'; check(diffBonus() === 0 && D() === DIFFS.normal, 'battles stay Normal without a bonus'); BATTLE.on = was; }
    // The level map shows the stars won on the chosen difficulty (Relaxed shows the best).
    save.ms = { easy: { pizza: { 0: 3, 1: 1 } }, hard: { pizza: { 0: 2 } } }; save.hard = { 'pizza:1': 1 };
    const at = (mode, i, best) => { save.mode = mode; return modeStarsAt('pizza', i, best); };
    check(at('relaxed', 0, 3) === 3 && at('easy', 0, 3) === 3 && at('easy', 1, 3) === 1, 'map stars follow the difficulty');
    check(at('normal', 0, 3) === 0 && at('hard', 0, 3) === 2 && at('hard', 1, 3) === 1 && at('hard', 2, 3) === 0, 'Hard map stars, old Hard wins count one');
    check(at('easy', 0, 2) === 2, 'never more than the best stars');
    return { fails, pay };
  });
  assert.deepEqual(report.fails, []);
  assert.deepEqual(errors, []);
  const p = report.pay;
  console.log(`Difficulty passed: each step is harder in 7 shops at 3 levels. Bonus on 200 coins: Relaxed ${p.relaxed.bonus}, Easy ${p.easy.bonus}, Normal ${p.normal.bonus}, Hard ${p.hard.bonus}`);
} finally { await browser.close(); }
