// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/leaderboard.mjs index.html
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19739;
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
  await a.evaluate("screenName='title'; wnShow=false");
  await shot(a,'43-title');
  const target=await a.evaluate("hudButtons().find(b=>b.id==='board')");
  await a.touchscreen.tap(target.x+target.w/2,target.y+target.h/2);
  await a.waitForFunction("screenName==='board' && !trans");
  assert.equal(await a.evaluate('ranks.state'),'off');
  await shot(a,'43-off');
  // Dec 2026: no pre-made nicknames. The board has no name button (Jared, Dec 17): it points to the chef page, whose
  // "Pick a name" opens the name card; the name waits for a grown-up (accounts.mjs covers the rules, the filter and approval).
  await tap(a,202,535); await a.waitForTimeout(150);
  assert(await a.locator('#uname').isHidden(),'no name button on the leaderboard');
  assert(await a.evaluate(()=>{const T0=[];const t0=txt;txt=function(s){T0.push(String(s));return t0.apply(this,arguments);};try{screens.board.draw();}finally{txt=t0;}return /Pick a name on/.test(T0.join(' '))&&!/Change name/.test(T0.join(' '));}),'the board points to the chef page');
  await a.evaluate("trans=null; go('chefs')"); await a.waitForFunction("screenName==='chefs' && !trans");
  { const q=await a.evaluate('cpName()'); await tap(a,q.x,q.y); }
  await a.waitForSelector('#uname:not(.hidden)');
  await shot(a,'43-names');
  await a.fill('#unInput','Waffle7'); await a.click('#unSave');
  assert.deepEqual(await a.evaluate('boardChef().uname'),{want:'Waffle7'});
  assert(await a.locator('#unAsk').isVisible()); await a.click('#unCancel'); // "Later": the grown-up shortcut is accounts.mjs's
  await a.evaluate("trans=null; go('board')"); await a.waitForFunction("screenName==='board' && !trans");
  for (const [p,alias,stars,best] of [[a,13,3,24],[b,13,2,32]]) {
    await p.evaluate(([alias,stars,best])=>{
      boardChef().alias=alias;
      save.levels[0]=stars; save.mode='normal';
      save.chal={bakery:1,pizza:best};
      save.ms={normal:{bakery:{0:stars}}}; save.chalM={normal:{bakery:1,pizza:best}};
      openParent();
      optBoard.checked=true;
      document.getElementById('doneBtn').click();
    },[alias,stars,best]);
    await ready(p);
    assert(await p.evaluate("!atob(saveCodeOf().slice(4)).includes(boardChef().boardKey)"));
  }
  assert(await b.evaluate('ranks.data.mine.place===2 && ranks.data.total===2'));
  assert(await a.evaluate(async()=>{
    const key='f'.repeat(64);
    // The old all-difficulty board holds the first five shops (300 stars); the difficulty boards count every kitchen (up to 1200).
    for (const bad of [{alias:'bad'},{alias:144},{stars:301},{challenge:-1},{modes:{stars:[0,0,1201],challenge:[0,0,0]}}]) {
      try { await boardRequest({op:'sync',key,page:0,tab:0,stars:3,challenge:20,alias:1,...bad}); return false; }
      catch {}
    }
    const big=await boardRequest({op:'sync',key:'e'.repeat(64),page:0,tab:5,stars:300,challenge:0,alias:0,modes:{stars:[0,0,780],challenge:[0,0,0]}});
    if (big.mine.score!==780) return false;
    await boardRequest({op:'remove',key:'e'.repeat(64)});
    for (const [i,alias,stars] of [[1,0,287],[2,143,258],[3,117,258],[4,68,3]]) {
      await boardRequest({op:'sync',key:String(i).repeat(64),alias,stars,challenge:30,page:0,tab:0,wins:99,modes:{stars:[0,stars,0],challenge:[0,30,0]}});
    }
    await refreshBoard();
    return ranks.data.rows.map(r=>r.place).join()==='1,2,2,4' && !JSON.stringify(ranks.data).includes('owner');
  }));
  await a.waitForTimeout(1400);
  await shot(a,'43-stars');
  await tap(a,851,541);
  await a.waitForFunction('ranks.data?.page===1');
  assert(await a.evaluate('ranks.data.rows[0].place===4 && ranks.data.mine.place===4'));
  await tap(a,500,140);
  await a.waitForFunction('ranks.tab===1 && !!ranks.data');
  assert(await a.evaluate('ranks.data.mine.score===24 && ranks.data.mine.place===6'));
  await b.evaluate("screenName='board'; screens.board.enter()");
  await ready(b);
  await tap(b,500,140);
  await b.waitForFunction('ranks.tab===1 && !!ranks.data');
  await shot(b,'43-challenge');
  // Easy, Normal and Hard boards: an Easy score stays off the Hard board
  await tap(a,205,140);
  await a.waitForFunction('ranks.tab===0 && ranks.diff===1 && ranks.data?.total===6');
  await a.evaluate("save.ms.easy={bakery:{0:3,1:3}}; save.chalM.easy={pizza:90}; refreshBoard()");
  await a.waitForFunction("ranks.state==='ready'");
  await tap(a,516,229);
  await a.waitForFunction("ranks.diff===0 && ranks.state==='ready' && ranks.data?.mine.score===6");
  assert(await a.evaluate('ranks.data.total===1 && ranks.data.mine.place===1'));
  await shot(a,'43-easy');
  await tap(a,796,229);
  await a.waitForFunction("ranks.diff===2 && ranks.state==='ready' && !!ranks.data");
  assert(await a.evaluate('ranks.data.total===0 && ranks.data.mine.score===0'));
  // a relay that hasn't been updated refuses the difficulty boards: the old board shows instead
  assert(await a.evaluate(async()=>{
    const real=boardRequest; boardRequest=p=>p.tab>=3?Promise.reject(Error('refused')):real(p);
    try { ranks.tab=0; ranks.legacy=false; await refreshBoard(); return ranks.legacy && ranks.state==='ready' && ranks.data.total===6; }
    finally { boardRequest=real; ranks.legacy=false; }
  }));
  await tap(a,795,140);
  await a.waitForFunction('ranks.tab===2 && !!ranks.data');
  assert(await a.evaluate('ranks.data.total===0'));
  console.log('Privacy, approved names, score bounds, ties, paging, Easy/Normal/Hard boards and the old-relay fallback passed');
  for(const p of [a,b]) await p.evaluate("screenName='online'");
  await a.evaluate('onlineHost()');
  await a.waitForFunction("ONLINE.st === 'hosting'");
  await b.evaluate(code => { ONLINE.entry = code; onlineJoin(); }, await a.evaluate('ONLINE.code'));
  await both("ONLINE.st === 'lobby' && !!ONLINE.token");
  await a.evaluate("startOnlineBattle('burger')");
  await both("BATTLE.state === 'play' && !trans");
  await a.evaluate("endOnline(0,'hearts')");
  await both("BATTLE.state==='end'");
  await b.evaluate("onlineSend({t:'msg',d:{k:'confirm',w:'host'}})");
  await a.waitForFunction("refreshBoard().then(()=>ranks.data?.mine.score===1)",null,{polling:300});
  await b.evaluate("ranks.tab=2; refreshBoard()");
  await ready(b);
  assert(await b.evaluate('ranks.data.mine.score===0 && ranks.data.total===1'));
  await a.evaluate("startOnlineBattle('pizza')");
  await both("BATTLE.state === 'play' && !trans");
  await a.evaluate("endOnline(-1,'served')");
  await both("BATTLE.state==='end'");
  await b.evaluate("refreshBoard()");
  assert(await b.evaluate('ranks.data.mine.score===0 && ranks.data.rows[0].score===1'));
  await a.evaluate("onlineQuit(); window.url=onlineURL(); localStorage.setItem('pocketcafe.devserver','ws://127.0.0.1:1'); openParent(); optBoard.checked=false; document.getElementById('doneBtn').click()");
  await a.waitForFunction('boardChef().removing && !boardJobs.size');
  assert(await a.evaluate('!boardProfile()'));
  await a.evaluate("localStorage.setItem('pocketcafe.devserver',window.url);window.dispatchEvent(new Event('online'))");
  await a.waitForFunction('!boardChef().boardKey');
  await b.evaluate('refreshBoard()');
  assert(await b.evaluate('ranks.data.total===0'));
  await b.evaluate("openParent(); optKids.checked=true; document.getElementById('doneBtn').click()");
  await b.waitForFunction('!boardChef().boardKey');
  assert(await b.evaluate('isKids() && !boardProfile()'));
  assert.deepEqual(errors,[]);
  console.log('Confirmed win, duplicate result, opt-out and Kids mode passed');
} finally {
  relay.kill();
  await browser.close();
}
