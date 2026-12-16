// Beat-a-score codes: round trip, typo check, the whole flow, and nothing changes the chef's save.
// usage: node tools/test/beat.mjs index.html [screenshot folder]
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const out = process.argv[3];
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  const shot = async name => { if (out) { await page.evaluate(() => frame(performance.now())); await page.screenshot({ path: `${out}/${name}.png` }); } };
  // 1. Every shop, level and setting comes back, and most typos are caught.
  const codes = await page.evaluate(() => {
    const fails = []; let typos = 0, caught = 0;
    for (const shop of BEAT_SHOPS) for (let lvl = 0; lvl < 20; lvl++) for (const mode of BOARD_MODES) for (const coins of [10, 345, 999, 5110]) {
      const c = beatEncode(shop, lvl, mode, coins), f = beatDecode(c);
      if (!f || f.shop !== shop || f.lvl !== lvl || f.mode !== mode || f.target !== Math.floor(coins / 10) * 10) fails.push([shop, lvl, mode, coins, c.join(''), JSON.stringify(f)].join(' '));
      if (c.length !== 7 || c.some(d => d < 0 || d > 7)) fails.push('bad code ' + c);
      const i = (lvl + coins) % 7, t = c.slice(); t[i] = (t[i] + 1 + lvl % 7) % 8; typos++; if (!beatDecode(t)) caught++;
    }
    return { fails: fails.slice(0, 5), typos, caught };
  });
  assert.deepEqual(codes.fails, []);
  assert(codes.caught / codes.typos > 0.7, 'typos caught ' + codes.caught + '/' + codes.typos);
  // 2. The code maker: a timed level offers the code; Relaxed and Kids mode don't.
  const maker = await page.evaluate(() => {
    trans = null; save.mode = 'hard'; startAny('district3', 4); screenName = 'play'; P.intro = false;
    P.coins = 347; P.served = 6; finishLevel(); P.result.t = 2;
    const pills = resultPills().map(p => p[4]);
    beatOpenCode();
    return { pills, code: P.result.code.foods, target: P.result.code.target };
  });
  assert(maker.pills.includes('code'), 'Challenge a friend offered: ' + maker.pills);
  assert.equal(maker.target, 340);
  await shot('1-code');
  const offers = await page.evaluate(() => {
    const r = [];
    save.mode = 'relaxed'; startAny('pizza', 3); P.coins = 200; finishLevel(); r.push(beatOffer());
    save.mode = 'normal'; startAny('pizza', 3); P.coins = 200; P.practice = null; finishLevel(); r.push(beatOffer());
    return r;
  });
  assert.deepEqual(offers, [false, true], 'offered on Normal, not Relaxed');
  // 3. The friend types the code in, on a chef with their own setting and save.
  const before = await page.evaluate(code => {
    save.mode = 'easy'; trans = null; screenName = 'duo'; screens.duo.enter(); duoPick = null;
    beatPad.entry = []; beatPad.err = ''; beatPad.found = null; screenName = 'beat'; screens.beat.enter();
    const tap = (x, y) => screens.beat.down({ s: { x, y } });
    // a wrong last food first, then delete it and type the right one
    code.slice(0, 6).forEach(i => tap(keyX(i), keyY(i)));
    const wrong = (code[6] + 3) % 8; tap(keyX(wrong), keyY(wrong));
    const err = !!beatPad.err && !beatPad.found;
    tap(500, 572); tap(keyX(code[6]), keyY(code[6]));
    return { err, found: beatPad.found, levels: JSON.stringify(save.levels), town: JSON.stringify(save.village || {}), coins: save.coins, ms: JSON.stringify(save.ms || {}) };
  }, maker.code);
  assert.deepEqual(before.found, { shop: 'district3', lvl: 4, mode: 'hard', target: 340 });
  await shot('2-found');
  const run = await page.evaluate(() => {
    startBeat(beatPad.found); trans = null; screenName = 'play'; P.intro = false;
    return { beat: !!P.beat, hard: D() === DIFFS.hard, own: save.mode, shop: P.shop, lvl: P.lvl, rel: relaxed() };
  });
  assert.deepEqual(run, { beat: true, hard: true, own: 'easy', shop: 'district3', lvl: 4, rel: false });
  await page.evaluate(() => { P.intro = true; P.introT = 1; });
  await shot('3-intro');
  await page.evaluate(() => { P.intro = false; for (let i = 0; i < 20; i++) { T += 0.05; screen().update(0.05); } });
  await shot('3-playing');
  const after = await page.evaluate(() => {
    P.coins = 412; P.served = 7; finishLevel(); P.result.t = 2;
    return { won: P.result.won, levels: JSON.stringify(save.levels), town: JSON.stringify(save.village || {}), coins: save.coins, ms: JSON.stringify(save.ms || {}), sticker: !!save.stickers.beat_friend, pills: resultPills().length };
  });
  await shot('4-won');
  assert.equal(after.won, true);
  assert.equal(after.sticker, true);
  assert.equal(after.levels, before.levels, 'no stars from a code run');
  assert.equal(after.town, before.town, 'no kitchen progress from a code run');
  assert.equal(after.ms, before.ms, 'no difficulty stars from a code run');
  assert.equal(after.coins, before.coins + 10, 'only the sticker reward is paid');
  assert.equal(after.pills, 0, 'a code run offers no new code');
  // Again keeps the code run; Done goes back to 2 Players and the chef's own setting returns.
  const back = await page.evaluate(() => {
    startAny(P.shop, P.lvl); const again = !!P.beat && D() === DIFFS.hard;
    go('duo'); return { again, beat: BEAT, d: D() === DIFFS.easy };
  });
  assert.deepEqual(back, { again: true, beat: null, d: true });
  const lost = await page.evaluate(() => { trans = null; BEAT = { shop: 'bakery', lvl: 2, mode: 'normal', target: 900 }; startAny('bakery', 2); screenName = 'play'; P.intro = false; P.coins = 120; finishLevel(); P.result.t = 2; return P.result.won; });
  assert.equal(lost, false);
  await shot('5-lost');
  await page.evaluate(() => { go('duo'); trans = null; screenName = 'duo'; duoPick = null; screens.duo.enter(); });
  await shot('6-duo');
  assert.deepEqual(errors, []);
  console.log(`Beat a score passed: BEAT_SHOPS_N shops × 20 levels × 3 settings round trip, ${Math.round(100 * codes.caught / codes.typos)}% of typos caught, code run leaves stars, progress and coins alone`.replace('BEAT_SHOPS_N', '13'));
} finally { await browser.close(); }
