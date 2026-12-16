// From repo root with Playwright and the relay's dependencies installed.
// node tools/test/town.mjs index.html
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const port = process.env.TEST_PORT || 19759;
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
  const [a,b,c,d]=await Promise.all([player(844,390),player(1024,768),player(667,375),player(932,430)]);
  const pages=[a,b,c,d], both=expr=>Promise.all([a,b].map(p=>p.waitForFunction(expr)));
  const snap=async(p,name)=>{await p.waitForTimeout(300);if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,'46-'+name+'.png')});};
  await a.evaluate("screenName='town';townFree=false;save.coins=5000");
  // The street pages are reachable directly, without entering the activity hub.
  await tap(a,286,167);
  await a.waitForFunction("screenName==='plaza' && plaza.page==='stalls' && plaza.shop===4 && !trans");
  await click(198,167);
  await a.waitForFunction("plaza.shop===0");
  await click(188,436);
  await click(500,134);
  await a.waitForFunction("plaza.page==='recipes'");
  await hud('back');
  await a.waitForFunction("plaza.page==='levels'");
  await hud('street');
  await a.waitForFunction("plaza.page==='stalls'");
  await click(110,167);
  await a.waitForFunction("screenName==='town' && !trans");
  await tap(a,819,167);
  await a.waitForFunction("screenName==='plaza'&&!trans");
  async function click(x,y){await a.waitForFunction("plaza.actions.length && T>=(plaza.lock||0)");await tap(a,x,y);}
  await a.waitForFunction(()=>Array.from({length:76},(_,i)=>artOK('market'+i)).every(Boolean));
  await click(195,246);await click(188,291);await click(380,485);
  await click(500,134);
  await a.waitForFunction("plaza.page==='recipes' && plaza.quick");
  await hud('back');
  await a.waitForFunction("plaza.page==='levels' && plaza.quick");
  await click(150,222);
  await a.waitForFunction("plaza.page==='cook'");
  async function hud(id){
    const pt=await a.evaluate(id=>{const b=hudButtons().find(b=>b.id===id);return [b.x+b.w/2,b.y+b.h/2];},id);
    await a.touchscreen.tap(...pt);
  }
  await hud('help');
  assert(await a.evaluate('shiftTown.helpUntil>T'));
  await hud('pause');
  await a.waitForFunction('shiftTown.paused');
  await click(646,435);
  await a.waitForFunction('!shiftTown.paused');
  for(let i=0;i<3;i++){
    for(const n of await a.evaluate('shiftTown.recipe'))await click(306+122*n,427);
    if(i===1)await click(133,479);
    else await click(610,553);
    await a.waitForFunction(i=>shiftTown.score===i,i+1);
  }
  assert(await a.evaluate("quickWon(0,0) && districtOpen(0,1,true) && !districtOpen(0,1) && !shopStars('district0') && shiftTown.ended && save.coins>5000"));
  for(const shop of [6,7]){
    await a.evaluate("townPage('stalls')");
    await click(286,167);
    await click(188+208*(shop%4),436);await click(630,388);
    assert(await a.evaluate(i=>townOpen(i+5),shop));
    await click(188+208*(shop%4),516);await click(150,222);
    await a.waitForFunction(i=>plaza.page==='cook'&&shiftTown.shop===i,shop);
    for(const n of await a.evaluate('shiftTown.recipe'))await click(306+122*n,427);
    if(shop===6){
      for(const x of [490,610,730])await click(x,564);
      assert.equal(await a.evaluate('shiftTown.folds'),3);
      await click(610,553);
    }else{
      await a.evaluate('S().reduceMotion=true');
      await a.waitForTimeout(100);
      await click(610,568);
      assert.equal(await a.evaluate('shiftTown.bonus'),10);
    }
    await a.waitForFunction('shiftTown.score===1');
  }
  await a.evaluate(()=>{
    const check=(ok,s)=>{if(!ok)throw Error(s);};
    for(let i=0;i<8;i++)for(let lvl=0;lvl<10;lvl++){
      beginTownCook('stalls',i,lvl);
      while(!shiftTown.ended){
        check(shiftTown.recipe.every(n=>n>=0&&n<=5),'ingredient');
        shiftTown.stack=shiftTown.recipe.slice();shiftTown.wait=0.01;updateTownCook(0.02);
      }
    }
    const wins=loadSave().village.quickWins;
    check(stalls.every((s,i)=>wins[i]===1023&&districtMastered(i)&&!districtOpen(i,1)),'progress');
    beginTownCook('endless');for(let i=0;i<3;i++)townMistake();
    check(shiftTown.ended,'hearts');
    beginTownCook('festival');shiftTown.score=7;shiftTown.wait=0.01;updateTownCook(0.02);
    check(!!village().festival,'festival');
    beginTownCook('mystery');townMistake();check(!shiftTown.ended,'gentle clues');
    townPage('daily');
  });
  const coins=await a.evaluate('save.coins');
  await click(770,178);await click(770,178);
  assert.equal(await a.evaluate('save.coins'),coins+60);
  await a.evaluate("townPage('fashion',{index:1})");await click(500,563);await click(630,388);
  assert(await a.evaluate("wearing('fashion:0')===1"));
  console.log('Touch cooking, all 80 shift goals, survival, festival, purchases and daily claim passed');
  for(const [p,i] of [[a,0],[b,1]]){
    await p.evaluate(i=>{
      boardChef().alias=i;openParent();optBoard.checked=true;optPlay.checked=true;
      document.getElementById('doneBtn').click();
    },i);
    await p.waitForFunction("ranks.state==='ready'");
  }
  await a.evaluate("openParent();managePals('invite')");
  const code=await a.evaluate("palEl('palMsg').textContent.match(/[0-9]{8}/)?.[0]");
  assert(code);
  await b.evaluate(code=>{openParent();palEl('palInput').value=code;return managePals('pair');},code);
  await a.evaluate("managePals('parents')");
  assert(await a.evaluate("palEl('palRows').textContent.includes('Approve')"));
  assert(await b.evaluate("townRequest('friends').then(d=>!d.friends.length)"));
  await a.evaluate("palEl('palRows').querySelector('button').click()");
  await a.waitForFunction("palEl('palRows').textContent.includes('Friends')");
  for(const p of [a,b]){
    await p.evaluate("document.getElementById('doneBtn').click();screenName='plaza';townPage('friends');loadTownBoard('friends')");
    await p.waitForFunction("plaza.data?.friends?.length===1");
  }
  await b.evaluate("visitTown(plaza.data.friends[0])");
  await b.waitForFunction("plaza.page==='map'");
  await b.evaluate("sendHeart(plaza.guest)");
  await a.evaluate("loadTownBoard('friends')");
  assert(await a.evaluate('plaza.data.friends[0].heart===1'));
  await a.evaluate("townRequest('unlink',{pal:plaza.data.friends[0].id})");
  assert(await b.evaluate("townRequest('visit',{pal:plaza.guest.id}).then(()=>false,()=>true)"));
  await a.evaluate("beginTownCook('weekly');shiftTown.score=10;updateTownCook(91)");
  await a.waitForFunction("plaza.data?.mine?.score===10");
  await b.evaluate("townPage('weekly');loadTownBoard('weekly')");
  assert(await b.evaluate("plaza.data.rows[0].score===10"));
  console.log('Mutual approval, visits, hearts, unlink and weekly rankings passed');
  for(const p of pages)await p.evaluate("screenName='plaza';townPage('race')");
  await a.evaluate('connectRace(0)');
  assert.equal(await a.evaluate('raceState.stage'),'menu');
  await a.evaluate('connectRace()');await a.waitForFunction("raceState.stage==='wait'");
  const number=await a.evaluate('raceState.code');
  await Promise.all(pages.slice(1).map(p=>p.evaluate(code=>connectRace(code),number)));
  await Promise.all(pages.map(p=>p.waitForFunction("raceState.stage==='play'")));
  await snap(a,'race');
  for(let j=0;j<32;j++){
    const idx=await a.evaluate("((raceState.step*2+Math.floor(raceState.step/2)+raceState.seed+raceState.scores[0])%6)");
    await click(112+155*idx,519);
    await a.waitForFunction(j=>raceState.scores[0]*4+raceState.step===j,j+1);
  }
  await Promise.all(pages.map(p=>p.waitForFunction("raceState.stage==='end' && raceState.winner===0")));
  console.log('Four connected chefs completed a race');
  for(const p of [a,b])await p.evaluate("screenName='online';duoShop='taco'");
  await a.evaluate('onlineHost()');await a.waitForFunction("ONLINE.st==='hosting'");
  await b.evaluate(code=>{ONLINE.entry=code;onlineJoin();},await a.evaluate('ONLINE.code'));
  await a.waitForFunction('ONLINE.teamReady');
  await tap(a,798,548);
  await both("P?.boss && BATTLE.state==='play' && !trans");
  await a.evaluate('P.served=18');await b.evaluate('P.served=6');
  await a.waitForFunction('ONLINE.remote.served===6');
  assert(await a.evaluate("BATTLE.state==='play'"));
  await b.evaluate('P.served=8');
  await both("village().boss && BATTLE.state==='end' && BATTLE.endT>1");
  await tap(a,404,537);
  await b.waitForFunction("ONLINE.cheer?.includes('Nice work')");
  await snap(b,'boss');
  assert.deepEqual(errors,[]);
  console.log('Shared banquet minimums, rewards and reactions passed');
}finally{relay.kill();await browser.close();}
