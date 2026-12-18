// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/visits.mjs index.html
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19744;
const url = pathToFileURL(resolve(process.argv[2])).href;
const browser = await chromium.launch();
const relay = spawn(process.execPath, ['server/server.js'], {
  env: { ...process.env, BOARD_DB: ':memory:', PORT: port, ALLOWED_ORIGINS: 'null' }, stdio: 'inherit'
});
const errors = [];
async function player(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: true });
  p.on('pageerror', e => (console.error(e.message),errors.push(e.message)));
  p.setDefaultTimeout(12000);
  await p.goto(url);
  await p.evaluate(port => {
    localStorage.setItem('pocketcafe.devserver', 'ws://127.0.0.1:' + port);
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
  const shot = async (p,name) => {
    await p.waitForTimeout(250);
    if (process.env.SHOTS) await p.screenshot({path:resolve(process.env.SHOTS,name+'.png')});
  };
  const ready = p => p.waitForFunction("ranks.state==='ready' && !trans");
  await a.evaluate("screenName='shop';shopTab=1;mkShop='bakery';SHOP_LIST.forEach(s=>decorKeys.forEach(k=>save.up[s==='bakery'?k:s+'_'+k]=1))");
  // The studio now opens only for a café that isn't open yet (the rest use My Café's Colours), so go there directly.
  await a.evaluate("navReturn='shop';go('studio')");
  await a.waitForFunction("screenName==='studio' && !trans");
  const chips = await a.evaluate('SHOP_LIST.map((_,i)=>[dcShopX(i),DC_ROW])'), saveX = await a.evaluate('500+SP.s+160');
  for(let i=0;i<5;i++){
    await tap(a,...chips[i]);
    await tap(a,594+61*(i+1),258);
    await tap(a,594+61*3,355);
    await tap(a,594+61*2,452);
  }
  await shot(a,'44-studio');
  await tap(a,saveX,562);
  await a.waitForFunction("screenName==='shop' && !trans");
  assert(await a.evaluate("SHOP_LIST.every((id,i)=>loadSave().rooms[id][0]===i+1)"));
  for(const p of [a,b]) await p.evaluate("screenName='online';duoShop='burger'");
  await a.evaluate('save.stock={24:2047};save.fitted={burger:Array(11).fill(24)}');
  await a.evaluate('onlineHost()');
  await a.waitForFunction("ONLINE.st === 'hosting'");
  await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
  await both("ONLINE.st === 'lobby' && !!ONLINE.token");
  await a.waitForFunction('ONLINE.teamReady');
  await tap(a,350,386);
  await b.waitForFunction("ONLINE.visit?.shop==='pizza'");
  await tap(a,800,386);
  await b.waitForFunction("ONLINE.visit?.shop==='burger'");
  assert.deepEqual(await b.evaluate('ONLINE.visit.room'),[5,3,2,63,0,...Array(11).fill(24)]);
  await shot(b,'45-visit');
  await shot(a,'44-lobby');
  await tap(a,670,548);
  await both("P?.coop && BATTLE.state==='play' && !trans");
  assert.deepEqual(await b.evaluate("roomStyle()"),[5,3,2,63,0,...Array(11).fill(24)]);
  assert(await b.evaluate("!save.rooms && !save.stock && !save.fitted && !save.up.lights && relaxed()"));
  await a.evaluate("P.served=5");
  await b.evaluate("P.served=4");
  await both("ONLINE.remote.served+ONLINE.half.seenServed===9");
  await b.waitForTimeout(1800);
  await shot(b,'45-team');
  await b.evaluate("P.served=7");
  await both("BATTLE.state==='end' && BATTLE.reason==='team' && save.stats.team===1 && !save.stats.battles");
  await a.evaluate("startOnlineBattle('pizza')");
  await both("P?.shop==='pizza' && !P.coop && BATTLE.state==='play' && !trans");
  assert.deepEqual(await b.evaluate("roomStyle()"),[2,3,2,63,0]);
  await shot(b,'44-battle');
  await a.evaluate("endOnline(-1,'served')");
  await both("BATTLE.state==='end'");
  console.log('Studio, host styling, guest isolation, shared goal and competitive rematch passed');
  for(const p of [a,b]){
    await p.evaluate("onlineQuit();trans=null;screenName='board';save.levels[0]=3;save.mode='normal';save.ms={normal:{bakery:{0:3}}};openParent();optBoard.checked=true;optBoard.dispatchEvent(new Event('change'));optTie.checked=true;document.getElementById('doneBtn').click()");
    await ready(p);
  }
  await a.evaluate('refreshBoard()');
  await both("ranks.data?.mine.tied && boardChef().ties");
  for(const p of [a,b]){
    await tap(p,...await p.evaluate('[breakTieX(),HDR.y]'));
    await p.waitForFunction("screenName==='rival' && !trans");
    await shot(p,'44-rival');
    await tap(p,656,492);
    if(p===a) await p.waitForFunction("ONLINE.st==='searching'");
  }
  await both("ONLINE.ranked && screenName==='play' && BATTLE.state==='play' && !trans");
  await a.evaluate("endOnline(1,'hearts')");
  await both("BATTLE.state==='end' && BATTLE.endT>1");
  for(const p of [a,b]) await tap(p,500,404);
  await both("screenName==='board' && !trans && ranks.state==='ready'");
  assert(await a.evaluate("ranks.data.mine.place===2 && ranks.data.mine.score===3"));
  assert(await b.evaluate("ranks.data.mine.place===1 && ranks.data.mine.breaks===1 && !ranks.data.mine.tied"));
  await shot(b,'44-rank');
  await b.evaluate("ranks.tab=2;refreshBoard()");
  assert(await b.evaluate("ranks.data.mine.score===1"));
  assert.deepEqual(errors,[]);
  console.log('Matched tie, single round, guest win and rank change passed');
} finally {
  relay.kill();
  await browser.close();
}
