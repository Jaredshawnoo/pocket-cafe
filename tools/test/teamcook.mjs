// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/teamcook.mjs index.html
// Online Team Cook: the lobby has Battle and Team Cook (no Banquet); each chef sees what the other is
// doing; a finished dish dragged onto the pal's face lands on one of their plates (bakery and pizza);
// an unfinished dish stays put; the pal's face lights up when they need a dish you've made;
// anything odd a pal sends is cleaned or dropped.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19746;
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const relay = spawn(process.execPath, ['server/server.js'], {
  env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: 'inherit'
});
const errors = [];
async function player(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: true });
  p.on('pageerror', e => (console.error(e.message), errors.push(e.message)));
  p.setDefaultTimeout(12000);
  await p.goto(url);
  await p.evaluate(port => {
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
    S().online = true; wnShow = false; screenName = 'online';
  }, port);
  return p;
}
// drop plate i on the pal's face, the way a finger would
const give = i => `(() => { P.drag = { owner: 7, src: 'tray', i: ${i}, x: 778, y: 50 }; screens.play.up({ id: 7, data: { drag: { src: 'tray', i: ${i} } }, s: { x: 778, y: 50 } }); })()`;
try {
  const [a, b] = await Promise.all([player(844, 390), player(1024, 768)]);
  const both = condition => Promise.all([a, b].map(p => p.waitForFunction(condition)));
  await a.evaluate("duoShop = 'bakery'; onlineHost()");
  await a.waitForFunction("ONLINE.st === 'hosting'");
  await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
  await both("ONLINE.st === 'lobby' && !!ONLINE.token");
  await a.waitForFunction('ONLINE.teamReady');
  // no Banquet: where its button was starts nothing; Team Cook is on the right
  await a.evaluate('screens.online.down({ s: { x: 860, y: 548 } })');
  assert(await a.evaluate("screenName === 'online' && !P?.online"), 'nothing starts where Banquet was');
  await a.evaluate('screens.online.down({ s: { x: 670, y: 548 } })');
  await both("P?.coop && P.shop === 'bakery' && !trans");
  await both("BATTLE.state === 'play'");
  // each side hears what the other is doing
  await both("TEAM.pal && TEAM.pal.j === 'ready' && TEAM.pal.fr >= 3");
  await a.evaluate("P.trays[0] = { k: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: false }; P.sel = 0");
  await b.waitForFunction("TEAM.pal.j === 'make' && TEAM.pal.d?.k === 'cup' && TEAM.pal.d.frost === 'straw' && TEAM.pal.d.tiers === 3");
  await a.evaluate("P.sel = -1; P.trays[0] = null; P.bowl.add = { flour: true }");
  await b.waitForFunction("TEAM.pal.j === 'mix'");
  await a.evaluate("P.bowl.add = {}");
  // the pal's face lights up when they need a dish you've finished
  const help = await a.evaluate(() => {
    P.trays[1] = { k: 'cup', frost: 'choc', tiers: 3, spr: false, cherry: true };
    const keep = TEAM.pal; TEAM.pal = { ...keep, t: T, fr: 2, w: [{ t: 'cup', frost: 'choc', tiers: 3, spr: false, cherry: true }] };
    const yes = teamHelp() === P.trays[1];
    TEAM.pal.w = [{ t: 'cup', frost: 'straw', tiers: 3, spr: false, cherry: false }]; const no = teamHelp() === null;
    TEAM.pal = keep; return yes && no;
  });
  assert(help, 'pal needs: matches the right dish only');
  // hand over a finished cupcake: it leaves this kitchen and lands on a free plate over there
  await a.waitForFunction('TEAM.pal.fr > 0');
  await a.evaluate(give(1));
  assert(await a.evaluate('P.trays[1] === null && TEAM.sent === 1'), 'the dish leaves your plate');
  await b.waitForFunction("TEAM.got === 1 && P.trays.some(p => p && p.k === 'cup' && p.frost === 'choc' && p.cherry && p.tiers === 3)");
  await b.waitForFunction("P.trays.every(p => !p || !p.arriving)");
  // an unfinished dish stays on your plate
  await a.evaluate("P.trays[2] = { k: 'cup', frost: 'straw', tiers: 1, spr: false, cherry: false }");
  await a.evaluate(give(2));
  assert(await a.evaluate('P.trays[2] && P.trays[2].tiers === 1 && TEAM.sent === 1'), 'unfinished dishes stay');
  await a.evaluate('P.trays[2] = null');
  // odd things from a pal are cleaned or dropped, and nothing breaks
  await a.evaluate(() => {
    onlineSend({ t: 'msg', d: { k: 'gift', p: { k: 'cup', frost: '__proto__', tiers: 99 } } });
    onlineSend({ t: 'msg', d: { k: 'gift', p: { k: 'g', choice: 'x', tops: [1, 2] } } });
    onlineSend({ t: 'msg', d: { k: 'gift', p: 'cake' } });
  });
  await b.waitForTimeout(600);
  assert(await b.evaluate('TEAM.got === 1 && P.trays.filter(Boolean).length === 1'), 'bad gifts are dropped');
  await b.evaluate("TEAM.pal.w.length <= 4 && frame(performance.now())");
  if (process.env.SHOTS) {
    await a.evaluate("P.trays[0] = { k: 'cup', frost: 'vanilla', tiers: 3, spr: true, cherry: true }; P.sel = 0");
    await b.waitForTimeout(800);
    for (const [p, n] of [[a, 'team-bakery-phone'], [b, 'team-bakery-ipad']]) await p.screenshot({ path: resolve(process.env.SHOTS, n + '.png') });
  }
  // the shared goal still ends it
  await a.evaluate('P.served = 6'); await b.evaluate('P.served = 6');
  await both("BATTLE.state === 'end' && BATTLE.reason === 'team'");
  // a dish shop: a finished pizza goes across
  await a.evaluate("startOnlineBattle('pizza', true, null, false)");
  await both("P?.coop && P.shop === 'pizza' && BATTLE.state === 'play' && !trans");
  await both('TEAM.pal && TEAM.pal.fr > 0 && TEAM.got === 0');
  const pizza = await a.evaluate(() => { const g = P.g; P.trays[0] = { k: 'g', choice: g.choices[0].id, tops: [g.tops[0].id], cooked: true }; return P.trays[0]; });
  await b.waitForFunction("TEAM.pal.j === 'make' && TEAM.pal.d?.k === 'g'");
  await a.evaluate(give(0));
  await b.waitForFunction(p => TEAM.got === 1 && P.trays.some(q => q && q.k === 'g' && q.choice === p.choice && q.tops.join() === p.tops.join() && q.cooked), pizza);
  await a.evaluate("P.trays[0] = { k: 'g', choice: null, tops: [], cooked: false }");
  await a.evaluate(give(0));
  assert(await a.evaluate('P.trays[0] && TEAM.sent === 1'), 'a plain base stays');
  if (process.env.SHOTS) {
    await a.evaluate(() => { const g = P.g; P.trays[1] = { k: 'g', choice: g.choices[1].id, tops: [g.tops[1].id], cooked: true }; P.sel = 1; });
    await b.waitForTimeout(800);
    for (const [p, n] of [[a, 'team-pizza-phone'], [b, 'team-pizza-ipad']]) await p.screenshot({ path: resolve(process.env.SHOTS, n + '.png') });
  }
  assert.deepEqual(errors, []);
  console.log('Team Cook passed: no Banquet, what each chef is doing, pal needs, finished dishes go across (bakery and pizza), unfinished stay, bad gifts dropped');
} finally {
  relay.kill();
  await browser.close();
}
