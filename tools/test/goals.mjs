// node tools/test/goals.mjs <html>
// Daily and weekly goals (src/zq_goals.js) with a faked clock: three goals a day, the same all day (and after a reload),
// new ones at local midnight, weekly goals new on Monday only, a finished goal left uncollected is paid at the rollover;
// only goals the chef can do (open shops, Hard after a Hard win, the Chef Challenge once open, nothing timed on Relaxed,
// Kids mode's own goals in their own list); progress from real shifts (served, wins, stars, coins, challenge) and none
// from practice, a friend's code or Free Kitchen; rewards paid once (real taps on Collect), the weekly bonus and its
// sticker once; no "Goal done" note during play; progress kept after a reload; an old save (v0.48) and a broken goals
// field load fine; the title's Goals button and its badge; no page errors.
import { chromium } from 'playwright';
import { resolve, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const here = dirname(fileURLToPath(import.meta.url));
const base = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
let n = 0; const ok = (cond, what) => { assert(cond, what); n++; };
// local time, as the device clock would read it
const local = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi).getTime();
try {
  const p = await browser.newPage({ viewport: { width: 932, height: 430 }, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await p.addInitScript(() => {
    Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) });
    // a clock that can be moved: window.__off ms ahead of the real one (set from the page's #off= on load)
    const RD = Date; window.__off = +((/off=(-?\d+)/.exec(location.hash) || [])[1] || 0);
    class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + window.__off); } static now() { return RD.now() + window.__off; } }
    window.Date = FD;
  });
  const load = async (ms, setup) => {
    await p.goto(base + '#off=' + (ms - Date.now())); if (setup) { await p.evaluate(setup); await p.reload(); }
    await p.waitForFunction(() => typeof myDeco === 'object'); await p.evaluate(`wnShow=false;S().holiday='off';stickerToasts.length=0;`);
  };
  const run = js => p.evaluate(js);
  const clock = ms => run(`window.__off=${ms}-Date.now()+window.__off`); // move the clock without reloading
  const tap = async (x, y) => { const pt = await run(`toScreen(${x},${y})`); await p.touchscreen.tap(pt.x, pt.y); await p.waitForTimeout(80); };
  const HELP = `var at=id=>{trans=null;navCard=null;navBought=null;lvCard=null;wnShow=false;screenName=id;screen().enter?.();};
    var shift=(shop,lvl,served,coins,o={})=>{save.mode=o.mode||save.mode;startAny(shop,lvl);if(o.practice)P.practice=true;if(o.beat)P.beat={target:1,mode:save.mode};if(o.free)P.free=true;screenName='play';P.intro=false;P.served=served;P.coins=coins;P.lost=0;finishLevel();return P.result;};
    var kinds=()=>goalsState().d.map(q=>q.k).join();`;
  const fresh = `localStorage.clear();`;

  // ---- three goals a day, the same all day, after a reload, and picked by date and chef
  await load(local(2026, 12, 16, 9), fresh); await run(HELP);
  const day1 = await run(`JSON.stringify(goalsState().d)`);
  ok(JSON.parse(day1).length === 3 && new Set(JSON.parse(day1).map(q => q.k)).size === 3, 'three different goals: ' + day1);
  await clock(local(2026, 12, 16, 23, 59));
  ok(await run(`JSON.stringify(goalsState().d)`) === day1, 'same goals at 23:59');
  await load(local(2026, 12, 16, 20)); await run(HELP);
  ok(await run(`JSON.stringify(goalsState().d)`) === day1, 'same goals after a reload');
  ok(await run(`(()=>{const a=JSON.stringify(goalsState().d);delete save.goals;return JSON.stringify(goalsState().d)===a;})()`), 'seeded by date and chef: picked the same again');

  // ---- local midnight: new goals, and a finished one left uncollected is paid ("kept for you")
  ok(await run(`(()=>{const q=goalsState().d[0];q.got=q.n;goalToasts.length=0;window.__pay=q.pay;window.__c0=save.coins;return true;})()`), 'finish one');
  await clock(local(2026, 12, 17, 0, 1));
  const roll = await run(`(()=>{const g=goalsState();return {day:g.day,d:JSON.stringify(g.d),coins:save.coins-window.__c0,pay:window.__pay,toast:goalToasts.some(t=>t.kept===window.__pay)};})()`);
  ok(roll.day === await run(`dayNum()`) && roll.d !== day1, 'new goals after midnight');
  ok(roll.coins === roll.pay && roll.toast, 'an uncollected finished goal is paid at the rollover: ' + JSON.stringify(roll));
  ok(await run(`(()=>{const c=save.coins;goalsState();return save.coins===c;})()`), 'paid once');
  ok(await run(`goalsState().d.every(q=>(q.got|0)===0&&!q.paid)`), 'the new day starts at zero');

  // ---- weekly goals: Monday to Monday
  await clock(local(2026, 12, 14, 10)); // a Monday
  const wk = await run(`(()=>{const g=goalsWeek();return {wk:g.wk,w:JSON.stringify(g.w)};})()`);
  ok(JSON.parse(wk.w).length === 3, 'three weekly goals');
  for (const [d, h] of [[15, 9], [17, 18], [20, 23]]) { await clock(local(2026, 12, d, h, 59)); ok(await run(`goalsWeek().wk`) === wk.wk && await run(`JSON.stringify(goalsWeek().w)`) === wk.w, 'same week on Dec ' + d); }
  await run(`(()=>{const g=goalsWeek();g.w.forEach(q=>{q.got=q.n;q.paid=1;});window.__c0=save.coins;window.__b=g.wbPay;})()`);
  await clock(local(2026, 12, 21, 0, 1)); // the next Monday
  const nw = await run(`(()=>{const g=goalsWeek();return {wk:g.wk,w:JSON.stringify(g.w),coins:save.coins-window.__c0,b:window.__b,wb:g.wb};})()`);
  ok(nw.wk === wk.wk + 1 && nw.w !== wk.w && nw.wb === 0, 'new week on Monday');
  ok(nw.coins === nw.b, 'a ready weekly bonus left uncollected is paid at the rollover');
  ok(await run(`weekNum(dayNum())===weekNum(dayNum()-1)+1`), 'Sunday and Monday are in different weeks');

  // ---- what a chef can do: over 300 days and 60 weeks
  const scan = async (setup, label) => run(`(()=>{${setup};const seen={},wseen={},bad=[];const shops=goalShops();
      for(let d=0;d<300;d++){save.goals={};const day=20000+d;const D=Date;window.__off=(day*864e5+12*36e5+new D(day*864e5).getTimezoneOffset()*6e4)-D.now()+window.__off;
        const g=goalsState();if(g.d.length!==3)bad.push('len '+d);g.d.forEach(q=>{seen[q.k]=(seen[q.k]||0)+1;if(q.shop&&!shops.includes(q.shop))bad.push('shop '+q.shop);if(q.mode)seen['m:'+q.mode]=1;});
        if(d%5===0)goalsWeek().w.forEach(q=>{wseen[q.k]=(wseen[q.k]||0)+1;if(q.k==='wshops'&&q.n>shops.length)bad.push('wshops '+q.n);});}
      return {seen,wseen,bad,shops};})()`);
  await load(local(2026, 12, 17, 12), fresh); await run(HELP);
  let s = await scan(`save.mode='normal'`, 'fresh');
  ok(!s.bad.length, 'fresh chef: ' + s.bad);
  ok(!s.seen.chal && !s.wseen.wchal && !s.seen['m:hard'] && !s.wseen.whard, 'no Chef Challenge or Hard goals for a fresh chef: ' + JSON.stringify(s.seen));
  ok(!s.seen.serveShop && !s.wseen.wshops, 'no other-shop goals with only the bakery open');
  ok(s.seen.winMode && s.seen.combo, 'Normal chef gets timed goals');
  s = await scan(`save.mode='relaxed'`);
  ok(!s.seen.winMode && !s.seen.combo && !s.seen.chal && !s.wseen.whard && !s.wseen.wchal, 'nothing timed on Relaxed: ' + JSON.stringify(s.seen));
  s = await scan(`save.mode='normal';['pizza','taco','pasta'].forEach(k=>save.open[k]=true);for(let i=0;i<6;i++){levelsOf('bakery')[i]=3;levelsOf('pizza')[i]=3;}save.hard={'bakery:0':1}`);
  ok(!s.bad.length && s.seen.chal && s.seen['m:hard'] && s.wseen.whard && s.wseen.wchal && s.seen.serveShop && s.wseen.wshops, 'open shops, Hard and the Chef Challenge appear once open: ' + JSON.stringify([s.seen, s.wseen]));
  ok(s.shops.join() === 'bakery,pizza,taco,pasta', 'only opened shops: ' + s.shops);
  s = await scan(`save.mode='normal';save.hard={};['pizza','taco','pasta'].forEach(k=>save.open[k]=true)`);
  ok(!s.seen['m:hard'] && !s.wseen.whard, 'no Hard goals before a Hard win');
  // Kids mode: its own gentle goals, in their own list; the grown-up list is untouched
  ok(await run(`(()=>{save.goals={};const a=JSON.stringify(goalsState());PROF.list[PROF.cur].kids=true;const k=goalsState(),w=goalsWeek();
      const r=k.d.every(q=>/^k/.test(q.k))&&w.w.every(q=>/^k/.test(q.k))&&!!save.goalsK&&JSON.stringify(save.goals)===a;PROF.list[PROF.cur].kids=false;return r&&JSON.stringify(goalsState())===a;})()`), 'Kids mode has its own goals and list');

  // ---- progress from real shifts
  await load(local(2026, 12, 17, 12), fresh); await run(HELP);
  await run(`save.mode='normal';goalsData();save.goals.d=[{k:'win',n:2,got:0,pay:35,paid:0},{k:'coins',n:300,got:0,pay:30,paid:0},{k:'stars3',n:1,got:0,pay:35,paid:0}];
    save.goals.w=[{k:'wstars',n:15,got:0,pay:120,paid:0},{k:'wshops',n:3,got:0,pay:140,paid:0,set:[]},{k:'wserve',n:150,got:0,pay:120,paid:0}];save.goals.day=dayNum();save.goals.wk=weekNum(dayNum());`);
  const r1 = await run(`(()=>{const r=shift('bakery',0,6,400);return {stars:r.stars,bonus:r.bonus,d:goalsState().d.map(q=>q.got),w:goalsWeek().w.map(q=>q.got)};})()`);
  ok(r1.d[0] === 1 && r1.d[1] === Math.min(300, 400 + r1.bonus) && r1.d[2] === (r1.stars === 3 ? 1 : 0) && r1.w[0] === r1.stars && r1.w[1] === 1, 'a won shift counts: ' + JSON.stringify(r1));
  ok(await run(`(()=>{shift('bakery',0,6,400);const w=goalsWeek().w[1];return w.got===1&&w.set.join()==='bakery';})()`), 'the same shop counts once for different shops');
  ok(await run(`(()=>{const a=JSON.stringify(save.goals);shift('bakery',0,6,400,{practice:1});shift('bakery',0,6,400,{beat:1});BEAT=null;P=null;screenName='title';return JSON.stringify(save.goals)===a;})()`), 'practice and a friend\'s code count nothing');
  ok(await run(`(()=>{const a=JSON.stringify(save.goals);startAny('bakery',0);P.free=true;screenName='play';P.intro=false;const c=P.queue[0];Object.assign(c,{x:300,y:254,pat:10,patMax:10,state:'wait',arr:1,sq:new Spring(1)});payCustomer(c);P=null;screenName='title';return JSON.stringify(save.goals)===a;})()`), 'Free Kitchen counts nothing for grown-ups');
  // a served customer through the real payCustomer
  ok(await run(`(()=>{save.mode='normal';startAny('bakery',0);screenName='play';P.intro=false;const c=P.queue[0];Object.assign(c,{x:300,y:254,pat:10,patMax:10,state:'wait',arr:1,sq:new Spring(1)});const w=goalsWeek().w[2].got;payCustomer(c);return goalsWeek().w[2].got===w+1;})()`), 'a served customer counts');
  // the Chef Challenge
  ok(await run(`(()=>{save.goals.d[0]={k:'chal',n:1,got:0,pay:40,paid:0};levelsOf('bakery')[4]=3;save.mode='normal';startChallenge('bakery');screenName='play';P.intro=false;P.served=4;P.coins=50;finishLevel();return P.result.chal&&goalsState().d[0].got===1;})()`), 'a Chef Challenge counts');
  // Kids mode: Snack Time counts for the kids list only
  ok(await run(`(()=>{PROF.list[PROF.cur].kids=true;save.goalsK={};const g=goalsState();g.d=[{k:'kSnack',n:8,got:0,pay:20,paid:0},{k:'kFull',n:1,got:0,pay:25,paid:0},{k:'kFree',n:6,got:0,pay:20,paid:0}];
      at('snack');SN.phase='eat';SN.eaten=0;snackArrive({id:SN.slots[0].id,i:0});SN.eaten=SNACK_FULL;snackFull();const r=g.d[0].got===1&&g.d[1].got===1;PROF.list[PROF.cur].kids=false;screenName='title';return r;})()`), 'Snack Time counts for a kids chef');

  // ---- no note during play; it waits for the results card
  ok(await run(`(()=>{save.goals.d[1]={k:'serve',n:1,got:0,pay:30,paid:0};save.mode='normal';startAny('bakery',0);screenName='play';P.intro=false;goalToasts.length=0;stickerToasts.length=0;goalBump('serve');
      const during=goalToastShowing();P.served=5;P.coins=300;finishLevel();P.result.t=0.5;const early=goalToastShowing();P.result.t=2;stickerToasts.length=0;lvCard=null;navCard=null;trans=null;return goalToasts.length>0&&!during&&!early&&goalToastShowing();})()`), 'no goal note during play, shown on the results card');

  // ---- collect: real taps, paid once, then the weekly bonus and its sticker once
  await run(`save.goals.d=[{k:'serve',n:12,got:12,pay:30,paid:0},{k:'win',n:2,got:1,pay:35,paid:0},{k:'coins',n:300,got:300,pay:30,paid:0}];
    save.goals.w=[{k:'wstars',n:15,got:15,pay:120,paid:0},{k:'wwin',n:10,got:10,pay:120,paid:0},{k:'wserve',n:150,got:150,pay:120,paid:0}];save.goals.wb=0;save.goals.wbPay=100;delete save.stickers.goal_week;save.coins=1000;persist();`);
  await run(HELP + `save.chefLv=chefLevel();lvDue=false;at('title');stickerToasts.length=0;goalToasts.length=0;`);
  ok(await run(`hudButtons().some(b=>b.id==='goals')&&goalsReady()===5`), 'Goals button on the title, 5 rewards ready');
  { const b = await run(`(()=>{const b=hudButtons().find(b=>b.id==='goals');return {x:b.x+b.w/2,y:b.y+b.h/2};})()`); await p.touchscreen.tap(b.x, b.y); await p.waitForTimeout(900); }
  { const st = await run(`JSON.stringify({s:screenName,tab:goalsTab,t:!!trans,to:trans&&trans.to,lv:!!lvCard,nav:navCard,wn:wnShow,ids:hudButtons().map(b=>b.id)})`); ok(await run(`(screenName==='goals'||(trans&&trans.to==='goals'))&&goalsTab==='day'`), 'tapping it opens Goals ' + st); }
  await p.waitForFunction(() => screenName === 'goals' && !trans, null, { timeout: 15000 });
  const tg = async id => run(`(()=>{const t=screens.goals.targets().find(t=>t.id==='${id}');return t?{x:t.x,y:t.y}:null;})()`);
  let t0 = await tg('gc0'); ok(t0 && !(await tg('gc1')), 'Collect only on finished goals');
  await tap(t0.x, t0.y); ok(await run(`save.coins===1030&&save.goals.d[0].paid===1`), 'collect pays');
  await tap(t0.x, t0.y); ok(await run(`save.coins===1030`), 'a second tap pays nothing');
  ok(await run(`!goalCollect(save.goals.d[0])&&save.coins===1030`), 'paid once');
  await tap((await tg('gc2')).x, (await tg('gc2')).y); ok(await run(`save.coins===1060`), 'third goal');
  const wt = await tg('gtweek'); await tap(wt.x, wt.y); ok(await run(`goalsTab==='week'`), 'This week tab');
  ok(!(await tg('gbonus')), 'no bonus before all three are collected');
  for (const i of [0, 1, 2]) { const t = await tg('gc' + i); await tap(t.x, t.y); }
  ok(await run(`save.coins===1060+360&&goalBonusReady()`), 'weeklies collected, bonus ready');
  const bt = await tg('gbonus'); await tap(bt.x, bt.y);
  ok(await run(`save.coins===1420+100+10&&save.stickers.goal_week===1&&save.goals.wb===1&&save.goals.wins===1`), 'bonus and sticker (+10) once');
  await tap(bt.x, bt.y); ok(await run(`save.coins===1530&&!goalCollectBonus()`), 'bonus paid once');
  ok(await run(`goalsReady()===0`), 'nothing left to collect');
  ok(await run(`!diamondIds().includes('goal_week')`), 'the week sticker does not change Diamond');

  // ---- kept after a reload
  await load(local(2026, 12, 17, 15)); await run(HELP);
  ok(await run(`save.coins===1530&&save.goals.d[0].paid===1&&save.goals.wb===1&&goalsState().d[1].got===1`), 'progress and rewards kept after a reload');

  // ---- an old save and a broken goals field load fine
  const old = JSON.parse(readFileSync(resolve(here, 'fixtures/lost-stars-v048.json'), 'utf8')).save;
  ok(!('goals' in old), 'fixture has no goals');
  await load(local(2026, 12, 17, 12), `localStorage.clear();localStorage.setItem('pocketcafe.v1',${JSON.stringify(JSON.stringify(old))});`); await run(HELP);
  ok(await run(`goalsState().d.length===3&&goalsWeek().w.length===3&&goalsReady()===0`), 'old save gets goals');
  ok(await run(`(()=>{at('goals');frame(performance.now());at('title');frame(performance.now());return true;})()`), 'screens draw with an old save');
  ok(await run(`(()=>{save.goals='oops';const a=goalsState().d.length;save.goals=[1,2];const b=goalsWeek().w.length;save.goals={day:dayNum(),d:'x'};return a===3&&b===3&&goalsState().d.length===3;})()`), 'a broken goals field is replaced');
  ok(await run(`(()=>{save.goals={};goalsState();const k=Object.keys(save.goals).sort().join();return k==='d,day';})()`), 'only goals data is added');
  // Kids title has the button too
  ok(await run(`(()=>{PROF.list[PROF.cur].kids=true;at('title');const r=hudButtons().some(b=>b.id==='goals');PROF.list[PROF.cur].kids=false;return r;})()`), 'Kids title has the Goals button');
} finally { await browser.close(); }
ok(!errors.length, 'page errors: ' + JSON.stringify(errors));
console.log(`goals: ${n} checks passed`);
