// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/online-kitchens.mjs index.html
// Online hosts can pick a Food Street kitchen once the guest's game says it can play one.
// A guest on an older version never says so, and its host keeps the first five shops.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19733;
const url = pathToFileURL(resolve(process.argv[2])).href;
const browser = await chromium.launch();
const relay = spawn(process.execPath, ['server/server.js'], {
  env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: 'inherit'
});
const errors = [];
async function player(old = false) {
  const p = await browser.newPage({ viewport: { width: 1194, height: 834 }, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(url);
  await p.evaluate(([port, old]) => {
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
    S().online = true; wnShow = false; screenName = 'online';
    // an older guest: sends teamReady without saying it can play the kitchens
    if (old) { const send = onlineSend; onlineSend = m => send(m?.d?.k === 'teamReady' ? { t: 'msg', d: { k: 'teamReady' } } : m); }
  }, [port, old]);
  return p;
}
async function match(guestOld) {
  const [a, b] = await Promise.all([player(), player(guestOld)]);
  await a.evaluate('onlineHost()');
  await a.waitForFunction("ONLINE.st === 'hosting'");
  await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
  await Promise.all([a, b].map(p => p.waitForFunction("ONLINE.st === 'lobby' && !!ONLINE.token")));
  await a.waitForFunction('ONLINE.teamReady');
  return [a, b];
}
try {
  const [a, b] = await match(false);
  assert.equal(await a.evaluate('onlinePages().length'), 3);
  // page to the second kitchens page, pick a kitchen, and the guest sees it
  await a.evaluate("screens.online.down({s:{x:948,y:386}}); screens.online.down({s:{x:948,y:386}}); screens.online.down({s:{x:onlineCards()[1].x,y:386}}); screens.online.draw()");
  assert.equal(await a.evaluate('duoShop'), 'district5');
  await b.waitForFunction("ONLINE.visit?.shop === 'district5'");
  await b.evaluate('screens.online.draw()');
  // Battle in the kitchen: both sides cook in Donut Dock
  await a.evaluate('screens.online.down({s:{x:330,y:548}})');
  await Promise.all([a, b].map(p => p.waitForFunction("BATTLE.state === 'play' && !trans && P.shop === 'district5'")));
  await a.waitForTimeout(1500);
  await Promise.all([a, b].map(p => p.evaluate('screen().draw()')));
  for (const p of [a, b]) { await p.evaluate('onlineQuit()'); await p.close(); }
  // an older guest: the host keeps the first five shops
  const [c, d] = await match(true);
  assert.equal(await c.evaluate('onlinePages().length'), 1);
  await c.evaluate("duoShop = 'district2'; screens.online.down({s:{x:330,y:548}})");
  await d.waitForFunction("BATTLE.state === 'play' && !trans");
  assert.equal(await d.evaluate('P.shop'), 'bakery');
  assert.deepEqual(errors, []);
  console.log('Online kitchens: hosts pick a kitchen when the guest can play it, and keep the first five for older guests');
} finally {
  relay.kill();
  await browser.close();
}
