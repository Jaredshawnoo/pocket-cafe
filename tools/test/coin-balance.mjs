// node tools/test/coin-balance.mjs index.html [before.html]
// The coin balance of Dec 17 2026 (docs/review/coin-balance):
// 1. Replay pay: a level already 3-starred on the same setting pays half its shift and bonus; first clears,
//    levels not yet 3-starred there and other settings pay in full; Relaxed pays half on a level already finished on
//    Relaxed; the results card says "Replay pay".
// 2. Stars unchanged for the same play: every shop on Easy, Normal and Hard, one seeded shift played by the hint ring
//    (a quick and a slow player) with today's coin values and again with pay set back to the star values (the old economy): the same stars,
//    served, lost, star points, and the old run's coins equal the new run's star points. With before.html (a build
//    from before the balance) the same seeded shifts must give the same stars there too.
// 3. Goals scaled: grown-ups' goal rewards, weekly bonus and "Earn N coins" targets are ×GOAL_PAY_K, Kids mode's
//    are not, and goals already picked keep their reward.
// 4. No negative or NaN coins anywhere (shifts on every setting, replays, Chef Challenge, Team Cook).
// A fresh chef with the network off: nothing reaches the leaderboard or the relay.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [,, html, beforeHtml] = process.argv;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const b = await chromium.launch();
async function open(file) {
  const pg = await b.newPage({ viewport: { width: 1180, height: 820 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => {
    window.requestAnimationFrame = () => 0; window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); };
    let s = 1; window.__seed = n => { s = n; };
    Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  });
  await pg.goto(pathToFileURL(resolve(file)).href);
  await pg.evaluate(() => {
    wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true);
    const tap = p => { const s = toScreen(p.x, p.y); for (const n of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(n, { pointerId: 1, clientX: s.x, clientY: s.y })); };
    const adv = dt => { T += dt; updateFx(dt); updateTrans(dt); screen().update?.(dt); };
    // one shift from a fixed seed and clock, played by the hint ring; what it paid, net of first-time stickers
    window.__play = (shop, lvl, mode, seed, start = () => startAny(shop, lvl), pace = 0.5) => {
      save.mode = mode; trans = null; timers.length = 0; screenName = 'play'; T = 1000; __seed(seed);
      const c0 = save.coins, st0 = Object.keys(save.stickers).length;
      start(); P.intro = false;
      let t = 0, acc = 0;
      while (!P.result && t < 600) { adv(0.05); t += 0.05; acc += 0.05; if (acc >= pace) { acc = 0; const h = hintRing(); if (h) tap(h); } }
      const r = P.result || {}, stickers = Object.keys(save.stickers).length - st0;
      return { stars: r.stars, served: P.served, lost: P.lost, coins: P.coins, score: P.score, rCoins: r.coins, bonus: r.bonus, replay: !!r.replay,
        banked: save.coins - c0 - 10 * stickers - (P.daily?.coins || 0), done: !!P.result };
    };
  });
  return { pg, errs };
}
const { pg, errs } = await open(html);
const run = (f, a) => pg.evaluate(f, a);

// ---------- 1. Replay pay ----------
{
  const r = await run(() => {
    const out = {};
    out.first = __play('pizza', 2, 'normal', 11);
    out.replay = __play('pizza', 2, 'normal', 11);
    out.hardFirst = __play('pizza', 2, 'hard', 11); // 3 stars on Normal only: Hard pays in full
    save.ms.easy = save.ms.easy || {}; (save.ms.easy.taco ||= {})[3] = 2; levelsOf('taco')[3] = 2;
    out.twoStar = __play('taco', 3, 'easy', 12); // 2 stars before: full pay
    out.relaxed1 = __play('pasta', 1, 'relaxed', 13); out.relaxed2 = __play('pasta', 1, 'relaxed', 13); // Relaxed: first full, replay half
    out.relaxedOther = __play('pasta', 2, 'relaxed', 13); // another level: full
    PROF.list[PROF.cur].kids = true; startAny('bakery', 0); save.mode = 'normal'; (save.ms.normal.bakery ||= {})[0] = 3; out.kids = replayPay(); P = null;
    PROF.list[PROF.cur].kids = false;
    // the results card of a replay, for the picture and the line
    __play('burger', 4, 'normal', 14); out.card = __play('burger', 4, 'normal', 14);
    P.result.t = 3; screenName = 'play'; ctx.save(); ctx.translate(OX, OY); ctx.scale(SC, SC); screen().draw(); ctx.restore(); out.cardText = P.result.replay;
    return out;
  });
  const f = r.first, p = r.replay;
  ok(f.stars === 3 && !f.replay && f.rCoins === f.coins && f.banked === f.coins + f.bonus, 'first 3-star clear pays in full: ' + JSON.stringify(f));
  ok(p.stars === 3 && p.replay && p.rCoins === Math.round(p.coins * 0.5) && p.bonus === Math.round(Math.round(p.coins * 0.1) * 0.5) && p.banked === p.rCoins + p.bonus,
    'a replay of a 3-starred level pays half, bonus too: ' + JSON.stringify(p));
  ok(!r.hardFirst.replay && r.hardFirst.banked === r.hardFirst.coins + r.hardFirst.bonus, 'another setting pays in full (Hard after a Normal 3-star)');
  ok(!r.twoStar.replay && r.twoStar.banked === r.twoStar.coins + r.twoStar.bonus, 'a level with 2 stars on this setting pays in full');
  ok(!r.relaxed1.replay && r.relaxed1.banked === r.relaxed1.coins + r.relaxed1.bonus, 'a first Relaxed finish pays in full: ' + JSON.stringify(r.relaxed1));
  ok(r.relaxed2.replay && r.relaxed2.rCoins === Math.round(r.relaxed2.coins * 0.5) && r.relaxed2.banked === r.relaxed2.rCoins + r.relaxed2.bonus,
    'a Relaxed replay pays half: ' + JSON.stringify(r.relaxed2));
  ok(!r.relaxedOther.replay && r.relaxedOther.banked === r.relaxedOther.coins + r.relaxedOther.bonus, 'another Relaxed level pays in full');
  ok(r.kids === false, 'Kids mode has no Replay pay');
  ok(r.card.replay && r.cardText, 'the results card carries the Replay pay line');
}
// the card picture at 568x320 (the layout-lint size) and on an iPad
for (const [w, h, name] of [[568, 320, 'results-replay-568x320.png'], [1180, 820, 'results-replay-ipad.png']]) {
  const shot = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await shot.addInitScript(() => { window.fetch = () => Promise.reject(Error('offline')); window.WebSocket = function () { throw Error('offline'); }; });
  await shot.goto(pathToFileURL(resolve(html)).href);
  await shot.evaluate(() => {
    wnShow = false; save.mode = 'normal'; save.stickers.perfect = 1; levelsOf('bakery')[3] = 3; ((save.ms ||= {}).normal ||= {}).bakery = { 3: 3 };
    startAny('bakery', 3); screenName = 'play'; trans = null; P.intro = false; P.served = 7; P.lost = 0; P.score = 400; P.coins = Math.round(400 * payK());
    finishLevel(); P.result.t = 3;
  });
  await shot.waitForTimeout(600);
  await shot.screenshot({ path: resolve('docs/review/coin-balance', name) });
  await shot.close();
}

// ---------- 2. Stars unchanged for the same play ----------
const SHOP_IDS = await run(() => ['bakery', ...SHOP_LIST.filter(s => s !== 'bakery'), ...TOWN_IDS]);
const plan = []; for (const shop of SHOP_IDS) for (const mode of ['easy', 'normal', 'hard']) for (const lvl of [0, 9, 19]) for (const pace of [0.5, 1.4]) plan.push([shop, mode, lvl, pace]);
// each run in a fresh page, so stickers, the Dish of the day and goals start the same
async function starsRun(file, oldPay) {
  const R = await open(file);
  const rows = await R.pg.evaluate(([plan, oldPay]) => {
    if (oldPay) for (const d of Object.values(DIFFS)) d.coin = d.star; // pay at the star values: the economy before Dec 17 2026
    return plan.map(([shop, mode, lvl, pace], i) => __play(shop, lvl, mode, 100 + i, undefined, pace));
  }, [plan, oldPay]);
  await R.pg.close(); return { rows, errs: R.errs };
}
const cur = (await starsRun(html, false)).rows, old = (await starsRun(html, true)).rows;
let same = 0, diff = [];
cur.forEach((c, i) => { const o = old[i]; if (c.done && c.stars === o.stars && c.served === o.served && c.lost === o.lost && c.score === o.score && o.coins === o.score) same++; else diff.push([plan[i], c, o]); });
ok(diff.length === 0, `same play, same stars with old and new pay: ${same}/${plan.length} shifts (${SHOP_IDS.length} shops × 3 settings × 3 levels × a quick and a slow player)` + (diff.length ? ' ' + JSON.stringify(diff.slice(0, 3)) : ''));
const dist = s => [0, 1, 2, 3].map(n => s.filter(x => x.stars === n).length).join('/');
console.log('     stars 0/1/2/3:', dist(cur), '  coins new/old:', (cur.reduce((a, x) => a + x.coins, 0) / old.reduce((a, x) => a + x.coins, 0)).toFixed(3));
if (beforeHtml) {
  const B = await starsRun(beforeHtml, false), prev = B.rows;
  let d2 = []; cur.forEach((c, i) => { const o = prev[i]; if (!(c.stars === o.stars && c.served === o.served && c.lost === o.lost && c.score === o.coins)) d2.push([plan[i], c, o]); });
  ok(d2.length === 0, `same play, same stars as the build before the balance: ${plan.length - d2.length}/${plan.length}` + (d2.length ? ' ' + JSON.stringify(d2.slice(0, 3)) : ''));
  ok(B.errs.length === 0, 'no errors in the earlier build ' + B.errs.slice(0, 2));
}

// ---------- 3. Goals scaled ----------
{
  const r = await run(() => {
    save.mode = 'normal'; const out = { bad: [] };
    const expect = (pool, seed, kids) => {
      const c = kids ? {} : goalCan(), rr = mulberry32(seed), k = goalK(), ok = pool.filter(([, can]) => can(c)), res = [];
      while (res.length < 3 && ok.length) { const [kind, , make] = ok.splice((rr() * ok.length) | 0, 1)[0]; const q = make(c, rr); res.push({ k: kind, n: q.n, pay: r5(q.pay * k * (kids ? 1 : 0.62)) }); }
      return res;
    };
    for (const seed of [1, 2, 3, 77, 1234, 99999]) for (const [pool, kids] of [[GOALS_DAY, false], [GOALS_WEEK, false], [GOALS_KIDS_DAY, true]]) {
      PROF.list[PROF.cur].kids = kids;
      const got = goalPick(pool, seed).map(q => ({ k: q.k, n: q.n, pay: q.pay })), want = expect(pool, seed, kids);
      if (JSON.stringify(got) !== JSON.stringify(want)) out.bad.push({ seed, got, want });
    }
    PROF.list[PROF.cur].kids = false;
    out.k = GOAL_PAY_K; out.coinN = goalCan().coinN; out.L = chefLevel(); out.bonus = goalBonus(); out.goalK = goalK();
    PROF.list[PROF.cur].kids = true; out.kidsBonus = goalBonus(); PROF.list[PROF.cur].kids = false;
    // a goal picked before keeps its reward
    goalsData(); save.goals.day = dayNum(); save.goals.d = [{ k: 'serve', n: 12, got: 0, pay: 30, paid: 0 }, { k: 'win', n: 2, got: 0, pay: 35, paid: 0 }, { k: 'coins', n: 300, got: 0, pay: 30, paid: 0 }];
    out.kept = goalsState().d.map(q => q.pay).join(',');
    return out;
  });
  ok(r.bad.length === 0, 'goal rewards are the pool ×Chef Level ×' + r.k + ' for grown-ups, unscaled in Kids mode' + (r.bad.length ? ' ' + JSON.stringify(r.bad[0]) : ''));
  ok(r.coinN === Math.max(50, Math.round((150 + r.L * 15) * 0.62 / 50) * 50), '"Earn N coins" target scaled: ' + r.coinN);
  ok(r.bonus === Math.max(5, Math.round(100 * r.goalK * 0.62 / 5) * 5) && r.kidsBonus === 60, `weekly bonus scaled (${r.bonus}), Kids mode's not (${r.kidsBonus})`);
  ok(r.kept === '30,35,30', 'goals picked before the change keep their reward');
  ok(await run(() => DAILY_EACH === 3 && DAILY_DONE === 15), 'Dish of the day pays +3 and +15');
}

// ---------- 4. No negative or NaN coins ----------
{
  const r = await run(() => {
    const out = [], c0 = save.coins;
    for (const mode of ['relaxed', 'easy', 'normal', 'hard']) for (const shop of ['bakery', 'district4']) { out.push(__play(shop, 5, mode, 7)); out.push(__play(shop, 5, mode, 7)); }
    for (let i = 0; i < 15; i++) levelsOf('pizza')[i] = 3;
    for (const mode of ['normal', 'hard']) out.push(__play('pizza', 0, mode, 9, () => startChallenge('pizza')));
    out.push(__play('taco', 0, 'normal', 10, () => startTeam('taco', 'small')));
    return { out, coins: save.coins, grew: save.coins >= c0 };
  });
  const bad = r.out.filter(x => [x.coins, x.score ?? 0, x.rCoins ?? 0, x.bonus ?? 0, x.banked].some(v => !Number.isInteger(v) || v < 0));
  ok(bad.length === 0 && Number.isInteger(r.coins) && r.coins >= 0 && r.grew, `no negative or NaN coins in ${r.out.length} shifts (relaxed to hard, replays, challenge, Team Cook); jar ${r.coins}` + (bad.length ? ' ' + JSON.stringify(bad[0]) : ''));
}
ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
await b.close();
console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
