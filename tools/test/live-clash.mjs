// node tools/test/live-clash.mjs <out-prefix>   (needs network to pocket-cafe-battle.fly.dev; screenshots to <out-prefix>_*.png)
// LOCAL_RELAY=1 node tools/test/live-clash.mjs <out-prefix>   runs the same match through a local relay (server/), never the live one.
// Emulated phone (iPhone 13) vs tablet (iPad Pro 11) Online Clash through the live relay.
// The branch's index.html is served at the GitHub Pages address so the relay accepts the origin.
import { chromium, devices } from 'playwright';
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
const out = process.argv[2];
const html = readFileSync('index.html');
const local = !!process.env.LOCAL_RELAY, port = process.env.TEST_PORT || 19761;
const relay = local ? spawn(process.execPath, ['server/server.js'], { env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'https://jaredshawnoo.github.io' }, stdio: 'ignore' }) : null;
if (relay) await new Promise(r => setTimeout(r, 800));
// the page poses as the public site, so Chromium's local-network checks would block the local relay
const browser = await chromium.launch(local ? { args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] } : { proxy: { server: process.env.https_proxy } });
const errors = [];
async function player(dev, name) {
  const ctx = await browser.newContext({ ...devices[dev], ignoreHTTPSErrors: true });
  await ctx.route('https://jaredshawnoo.github.io/**', r => r.request().url().endsWith('/pocket-cafe/') ? r.fulfill({ body: html, contentType: 'text/html' }) : r.fulfill({ status: 404, body: '' }));
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(name + ': ' + e.message));
  p.setDefaultTimeout(20000);
  if (local) await ctx.route(/pocket-cafe-battle\.fly\.dev/, r => r.abort()); // never the live relay
  if (local) await ctx.addInitScript(port => { try { localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port); } catch (e) {} }, port);
  await p.goto('https://jaredshawnoo.github.io/pocket-cafe/');
  await p.waitForFunction("typeof onlineHost==='function'");
  await p.evaluate(() => { S().online = true; wnShow = false; screenName = 'online'; trans = null; });
  return p;
}
const t0 = Date.now(), ms = () => ((Date.now() - t0) / 1000).toFixed(1) + 's';
const phone = await player('iPhone 13 landscape', 'phone');
const tablet = await player('iPad Pro 11 landscape', 'tablet');
try {
  await phone.evaluate('onlineHost()');
  await phone.waitForFunction("ONLINE.st === 'hosting' && !!ONLINE.code");
  const code = await phone.evaluate('ONLINE.code');
  console.log(ms(), 'phone hosting, game number', code);
  await tablet.evaluate(c => { ONLINE.entry = c; onlineJoin(); }, code);
  await Promise.all([phone, tablet].map(p => p.waitForFunction("ONLINE.st === 'lobby' && !!ONLINE.token")));
  console.log(ms(), 'both in the lobby');
  await phone.waitForFunction('ONLINE.teamReady');
  await phone.screenshot({ path: out + '_phone_lobby.png' }); await tablet.screenshot({ path: out + '_tablet_lobby.png' });
  // pick a Food Street kitchen on the phone, the tablet sees it
  await phone.evaluate("duoShop = 'district1'; screens.online.draw(); screens.online.down({s:{x:330,y:548}})");
  await Promise.all([phone, tablet].map(p => p.waitForFunction("BATTLE.state === 'play' && !trans")));
  console.log(ms(), 'battle started', await phone.evaluate('P.shop'), await tablet.evaluate('P.shop'));
  await phone.waitForTimeout(6000);
  await phone.screenshot({ path: out + '_phone_play.png' }); await tablet.screenshot({ path: out + '_tablet_play.png' });
  const st = p => p.evaluate(() => ({ state: BATTLE.state, link: ONLINE.st, halves: BATTLE.halves?.length }));
  console.log(ms(), 'phone', JSON.stringify(await st(phone)), 'tablet', JSON.stringify(await st(tablet)));
  for (const p of [phone, tablet]) await p.evaluate('onlineQuit()');
  console.log('errors', errors);
} catch (e) { console.log('FAILED at', ms(), e.message.split('\n')[0], errors); await phone.screenshot({ path: out + '_phone_fail.png' }); await tablet.screenshot({ path: out + '_tablet_fail.png' }); }
await browser.close();
relay?.kill();
