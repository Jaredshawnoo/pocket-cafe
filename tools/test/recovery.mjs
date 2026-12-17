// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/recovery.mjs index.html
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19731;
const url = pathToFileURL(resolve(process.argv[2])).href;
const browser = await chromium.launch();
const relay = spawn(process.execPath, ['server/server.js'], {
  env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: 'inherit'
});
const errors = [];
async function player(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(12000);
  await p.goto(url);
  await p.evaluate(port => {
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
    window.interrupt = () => {
      for (const value of [true, false]) {
        Object.defineProperty(document, 'hidden', { value, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      }
    };
    S().online = true;
    screenName = 'online';
  }, port);
  return p;
}
async function tap(p, x, y) {
  const pt = await p.evaluate(([x, y]) => toScreen(x, y), [x, y]);
  await p.touchscreen.tap(pt.x, pt.y);
}
try {
  const [a, b] = await Promise.all([player(844, 390), player(1024, 768)]);
  const both = condition => Promise.all([a, b].map(p => p.waitForFunction(condition)));
  await a.evaluate('onlineHost()');
  await a.waitForFunction("ONLINE.st === 'hosting'");
  await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
  await both("ONLINE.st === 'lobby' && !!ONLINE.token");
  await a.evaluate("startOnlineBattle('burger')");
  await both("BATTLE.state === 'play' && !trans");
  await b.evaluate('interrupt()');
  await both('held() && !P.paused');
  const clocks = p => p.evaluate('[BATTLE.t, P.t]');
  const snapshots = await Promise.all([a,b].map(clocks));
  await b.waitForTimeout(350);
  assert.deepEqual(await Promise.all([a,b].map(clocks)), snapshots);
  await tap(b, 500, 372);
  assert(await b.evaluate('held() && P.online && !trans'));
  await tap(b, 620, 386);
  await both('!held()');
  console.log('Shared pause and resume passed');
  for (const p of [a,b]) {
    await p.evaluate('window.original = P; ONLINE.ws.close()');
    await both('held()');
    await both('!held() && ONLINE.ws?.readyState === 1');
    assert(await p.evaluate("P === original && P.online && BATTLE.state === 'play'"));
  }
  console.log('Host and guest each rejoined the same game');
  await a.touchscreen.tap(40, 35);
  await both('held()');
  await tap(a, 620, 386);
  await both('!held()');
  await a.touchscreen.tap(40, 35);
  await tap(a, 380, 386);
  await a.waitForFunction("screenName === 'duo' && !ONLINE.ws && !BATTLE.on");
  await b.waitForFunction("BATTLE.state === 'end' && BATTLE.winner === -2 && !ONLINE.ws");
  console.log('Stay and leave passed');
  if (process.argv.includes('--timeout')) {
    await b.evaluate('onlineQuit()');
    await both("screenName === 'duo' && !trans");
    for (const p of [a, b]) await p.evaluate("screenName = 'online'");
    await a.evaluate('onlineHost()');
    await a.waitForFunction("ONLINE.st === 'hosting'");
    await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
    await both("ONLINE.st === 'lobby' && !!ONLINE.token");
    await a.evaluate("startOnlineBattle('pizza')");
    await both("BATTLE.state === 'play' && !trans");
    await a.evaluate("window.dispatchEvent(new Event('offline')); clearTimeout(link.retry)");
    await both('held()');
    await Promise.all([a,b].map(p => p.waitForFunction(
      "BATTLE.state === 'end' && BATTLE.reason === 'connection' && !ONLINE.ws", null, { timeout: 38000 }
    )));
    console.log('Both players saw the connection timeout');
  }
  await a.reload();
  await a.evaluate(() => {
    const el = id => document.getElementById(id);
    const check = (v, msg) => { if (!v) throw Error(msg); };
    save.coins = 150; persist();
    check(el('saveStatus').textContent.includes('Saved'), 'Save notice');
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw Error('quota'); };
    save.coins = 350;
    check(!addChef('bear', '#ffffff') && PROF.list.length === 1 && save.coins === 350, 'Blocked creation');
    openParent();
    const reset = () => { el('resetBtn').click(); el('resetBtn').click(); };
    reset();
    check(save.coins === 350 && loadSave().coins === 150 && /Could not|Couldn't/.test(el('resetMsg').textContent), 'Blocked reset'); // no recovery copy, no erase (NO_COPY_MSG)
    Storage.prototype.setItem = original;
    check(addChef('bear', '#ffffff') && PROF.cur === 1, 'New chef');
    save.coins = 222;
    openParent();
    check(el('loadCode').textContent.includes('Chef 2 (Bear)'), 'Restore label');
    reset();
    check(!save.coins && !loadSave().coins, 'Reset success');
    el('characterVol').value = '0.45'; el('characterVol').dispatchEvent(new Event('input'));
    el('sfxVol').value = '0'; el('sfxVol').dispatchEvent(new Event('input'));
    el('doneBtn').click();
    check(characterVolume() === 0.45 && loadSave().settings.sfx === 0, 'Volume controls');
    check(switchChef(0) && save.coins === 350 && characterVolume() === 0.45, 'Original chef');
    Storage.prototype.setItem = () => { throw Error('quota'); };
    save.coins = 420;
    check(!switchChef(1) && PROF.cur === 0 && save.coins === 420, 'Blocked switch');
    Storage.prototype.setItem = original;
    PROF.list[0].kids = true;
    screenName = 'play'; startTeam('taco', 'big'); trans = null;
    Object.defineProperty(document, 'hidden', { value:true, configurable:true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { value:false, configurable:true });
    document.dispatchEvent(new Event('visibilitychange'));
    check(P.paused, 'Team pause');
  });
  await tap(a, 500, 372);
  assert(await a.evaluate("P.team?.shop === 'taco' && P.team.size === 'big' && !P.paused"));
  await a.evaluate('P.paused = true');
  await tap(a, 380, 372);
  await tap(a, 380, 386);
  await a.waitForFunction("screenName === 'title'");
  await b.reload();
  await b.evaluate("screenName = 'battle'; startBattle(false); BATTLE.paused = true");
  await tap(b, 410, 370);
  await tap(b, 620, 386);
  assert(await b.evaluate("BATTLE.on && !BATTLE.paused && !leaveMatch"));
  await b.evaluate('BATTLE.paused = true');
  await tap(b, 410, 370);
  await tap(b, 380, 386);
  await b.waitForFunction("!BATTLE.on && screenName === 'duo'");
  assert.deepEqual(errors, []);
  console.log('Saves, chef switching, volume controls and Kids Team Cook passed');
} finally {
  relay.kill();
  await browser.close();
}
