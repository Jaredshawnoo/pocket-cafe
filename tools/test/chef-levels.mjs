// node tools/test/chef-levels.mjs <html>
// Chef Level (h_challenge.js, zp_levels.js) and the decor gates and prestige sets (v_boutique.js):
// the level curve, the level-up card (once per level, never in a kitchen, an intro for chefs from before levels),
// each set's gate (never later than its old star total), nothing owned or started ever locks (an old save with
// high-set pieces at low stars, after a reload), Solid Gold's rule leaves the prestige sets out, each prestige rule
// by seeded saves, the prestige stickers, Kids mode (scaled levels, prestige hidden), and no page errors.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
const errors = [];
let n = 0; const ok = (cond, what) => { assert(cond, what); n++; };
try {
  const p = await browser.newPage({ viewport: { width: 932, height: 430 }, hasTouch: true });
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await p.goto(pathToFileURL(resolve(process.argv[2])).href);
  await p.waitForFunction(() => typeof myDeco === 'object');
  const run = js => p.evaluate(js);
  const HELP = `var stars=n=>{const ids=allShops();ids.forEach(id=>{const l=levelsOf(id);for(let i=0;i<20;i++)l[i]=0;});let left=n;for(const id of ids){const l=levelsOf(id);for(let i=0;i<20&&left>0;i++){const s=Math.min(3,left);l[i]=s;left-=s;}}};
    var at=id=>{trans=null;navCard=null;navBought=null;lvCard=null;wnShow=false;screenName=id;screen().enter?.();stickerToasts.length=0;};`;
  const tap = async (x, y) => { const pt = await run(`toScreen(${x},${y})`); await p.touchscreen.tap(pt.x, pt.y); await p.waitForTimeout(80); };
  await run(HELP + `wnShow=false;save.settings.holiday='off';PROF.list[PROF.cur].kids=false;`);

  // ---- the level curve
  const curve = await run(`({LV:LV_STARS,max:LV_MAX,sn:SET_NEED.slice(0,32)})`);
  ok(curve.max === 34 && curve.LV[0] === 0 && curve.LV.at(-1) === 780, 'curve ends');
  for (let i = 1; i < curve.LV.length; i++) ok(curve.LV[i] > curve.LV[i - 1], 'curve rises');
  const gaps = curve.LV.slice(1).map((v, i) => v - curve.LV[i]);
  ok(gaps.slice(0, 7).every(g => g <= 5) && gaps.slice(-6).every(g => g >= 40), 'easy early, steeper later: ' + gaps);
  ok(await run(`[0,2,3,15,44,45,152,719,720,779,780].map(s=>chefLevel(s)).join()`) === '1,1,2,5,9,10,17,32,33,33,34', 'levels at star totals');
  ok(await run(`RANKS.every(([s,name])=>lvTitle(chefLevel(s))===name && (s===0||lvTitle(chefLevel(s-1))!==name))`), 'titles change exactly at the ranks');
  ok(await run(`(()=>{const g=lvProgress(150);return g.L===17&&g.next===18&&g.left===10&&g.need===25&&Math.abs(g.f-0.6)<1e-9;})()`), 'progress to next level');
  ok(await run(`lvProgress(780).next===0&&lvProgress(780).f===1`), 'top level');

  // ---- each set's gate: a level, never later than the old star total; locked one star short, open at it
  const gates = await run(`(()=>{save.stock={};const out=[];for(const c of collections.filter(c=>!c.prestige&&!c.story)){const L=setLv(c),s=lvStars(L);
      stars(s-1);const shut=!setOpen(c);stars(s);const open=setOpen(c)||c.gold;out.push({name:c.name,need:c.need,L,s,shut:shut||s===0,open,text:(stars(Math.max(0,s-1)),setNeedText(c))});}return out;})()`);
  for (const g of gates) { ok(g.s <= g.need && g.shut && g.open, 'gate ' + JSON.stringify(g)); if (g.s > 0 && g.name !== 'Solid Gold') ok(g.text === 'Opens at Lv ' + g.L, 'locked text ' + g.text); }
  ok(gates.filter(g => g.L === 1).length === 2 && gates.find(g => g.name === 'Solid Gold').L === 33, 'first two sets at Lv 1, Solid Gold at Lv 33');
  // Solid Gold: Lv 33 and every other set, but not the prestige sets
  ok(await run(`(()=>{const g=collections.find(c=>c.gold);stars(780);save.stock={};collections.forEach(c=>{if(!c.gold&&!c.prestige)save.stock[c.id]=2047;});const a=setOpen(g);
      delete save.stock[collections[3].id];const b=!setOpen(g)&&setNeedText(g)==='Finish every other set';save.stock[collections[3].id]=2047;stars(719);const c=!setOpen(g)&&setNeedText(g)==='Opens at Lv 33';save.stock={};return a&&b&&c;})()`), 'Solid Gold rule');
  ok(await run(`collections.findIndex(c=>c.gold)===31&&collections.slice(32,35).every(c=>c.prestige)&&collections[35].story&&collections.length===36`), 'prestige sets come after Solid Gold, then the Story\'s Grandma\'s Kitchen');

  // ---- nothing owned or started locks: an old save with high-set pieces, the chef at low stars, after a reload
  await run(`stars(4);save.stock={32:1|4,31:2047,24:8,35:1};save.fitted={bakery:[32,0,32,24,0,0,0,0,0,0,0],pizza:[0,0,0,0,0,0,0,0,0,31,0]};save.chefLv=2;persist();`);
  await p.reload(); await p.waitForFunction(() => typeof myDeco === 'object'); await run(HELP + `wnShow=false;`);
  ok(await run(`[32,31,24,35].every(id=>setOpen(collections[id-1]))&&!setOpen(collections[29])`), 'owned sets stay open at low stars');
  ok(await run(`fittedPieces('bakery').join()==='32,0,32,24,0,0,0,0,0,0,0'&&fittedPieces('pizza')[9]===31&&shopRoom('bakery')[5]===32`), 'fitted pieces stay up');
  ok(await run(`collectionSize()===2+10+1+1&&boardNumber(36,collections.length)&&!boardNumber(37,collections.length)`), 'stock bits and ids (36 sets with the Story\'s Grandma\'s Kitchen)');
  // a piece of a started set can still be bought
  ok(await run(`(()=>{save.coins=1e6;Object.assign(decorStore,{id:'bakery',set:31,slot:1});return decorCommit('buy')&&hasPiece(collections[31],1);})()`), 'buy more of a started set');

  // ---- the level-up card
  await run(`save.stock={};save.coins=500;stars(152);save.chefLv=16;at('town');document.getElementById('saveStatus').textContent='';lvDue=true;`);
  await p.waitForTimeout(300);
  ok(await run(`lvCard&&lvCard.L===17&&!lvCard.intro&&lvCard.sets.map(c=>c.name).join()==='Coral Reef'&&lvCard.title==='Master Chef'&&save.chefLv===17&&loadSave().chefLv===17&&document.getElementById('saveStatus').textContent===''`), 'card on Food Street, saved quietly (no toast on the card)');
  ok(await run(`hudButtons().length===0`), 'corner buttons hide under the card');
  await p.waitForTimeout(300); await tap(500, 30); // a tap off the card closes it
  ok(await run(`!lvCard&&screenName==='town'`), 'tap outside closes it');
  await run(`lvDue=true`); await p.waitForTimeout(200);
  ok(await run(`!lvCard`), 'shown once per level');
  // never in a kitchen: a shift that ends with a new level waits for the menu
  await run(`stars(160);startAny('bakery',0);at('play');P.intro=false;lvDue=true;`); await p.waitForTimeout(250);
  ok(await run(`!lvCard&&lvDue&&save.chefLv===17`), 'no card in a kitchen');
  await run(`P=null;at('map')`); await p.waitForTimeout(250);
  ok(await run(`lvCard&&lvCard.L===18&&lvCard.sets[0].name==='Cocoa Club'`), 'card on the next menu');
  const btn = await run(`lvTargets().map(t=>[t.id,t.x,t.y])`);
  ok(btn.length === 2 && btn[0][0] === 'lvSee', 'See decor and Hooray');
  await p.waitForTimeout(250); await tap(btn[0][1], btn[0][2]);
  await p.waitForFunction(() => screenName === 'boutique' && !trans);
  ok(await run(`collections[decorStore.set].name==='Cocoa Club'&&decorStore.full`), 'See decor opens the set');
  // a shift's stars make it due (stickersAfterLevel), and the card works on every eligible menu
  await run(`stars(201);at('title');stickersAfterLevel(0);`); await p.waitForTimeout(250);
  ok(await run(`lvCard&&lvCard.L===20&&lvCard.from===18&&lvCard.sets.length===2&&lvCard.title==='Food Street Star'`), 'two levels at once list both sets');
  await run(`lvCard=null`);
  // a chef from before levels: one "Your Chef Level" card, no fanfare
  await run(`delete save.chefLv;at('town');lvDue=true;`); await p.waitForTimeout(250);
  ok(await run(`lvCard&&lvCard.intro&&lvCard.L===20&&save.chefLv===20&&lvTargets().length===1`), 'intro card');
  await run(`lvCard=null;stars(0);delete save.chefLv;lvDue=true;`); await p.waitForTimeout(250);
  ok(await run(`!lvCard&&save.chefLv===1`), 'a new chef gets no card');
  // the title shows the level by the chef
  await run(`stars(152);at('title')`); await p.waitForTimeout(150);
  ok(await run(`(()=>{const T0=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){T0.push(String(s));return f.call(this,s,...a);};drawHud(0);CanvasRenderingContext2D.prototype.fillText=f;return T0.includes('17');})()`), 'title shows the level (17) on the chef button');
  ok(await run(`(()=>{const T0=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){T0.push(String(s));return f.call(this,s,...a);};at('town');townFree=false;screen().draw();CanvasRenderingContext2D.prototype.fillText=f;return T0.includes('Lv 17 \\u00b7 Master Chef');})()`), 'Food Street badge');

  // ---- prestige rules, by seeded saves
  const pr = await run(`(()=>{const D=collections.find(c=>c.icon==='diamond'),Pl=collections.find(c=>c.icon==='platinum'),C=collections.find(c=>c.icon==='crystal');save.stock={};stars(0);
    const r={};const ids=diamondIds();r.ids=ids.length;r.skip=[...DIAMOND_SKIP].filter(id=>!STICKERS.some(q=>q.id===id));
    save.stickers={};ids.slice(1).forEach(id=>save.stickers[id]=1);r.d1=setOpen(D);r.dText=lockInfo(D).text;save.stickers[ids[0]]=1;r.d2=setOpen(D);
    save.hard={};SHOP_LIST.forEach(id=>{for(let i=0;i<20;i++)save.hard[id+':'+i]=1;});delete save.hard['burger:19'];save.hard['sushi:3']=1;r.p1=setOpen(Pl);r.pText=lockInfo(Pl).text;save.hard['burger:19']=1;r.p2=setOpen(Pl);
    save.chal={};allShops().forEach(id=>save.chal[id]=25);save.chal.pizza=24;r.c1=setOpen(C);r.cText=lockInfo(C).text;save.chal.pizza=25;r.c2=setOpen(C);
    r.gold=setOpen(collections[31]);r.btn=[D,Pl,C].map(setNeedText);return r;})()`);
  ok(pr.skip.length === 0 && pr.ids === 115, 'Diamond counts 115 stickers; every skipped id is a real sticker: ' + JSON.stringify(pr));
  ok(!pr.d1 && pr.d2 && pr.dText === 'Stickers 114/115', 'Diamond rule');
  ok(!pr.p1 && pr.p2 && pr.pText === 'Hard wins 99/100', 'Platinum rule');
  ok(!pr.c1 && pr.c2 && pr.cText === 'Challenges 12/13', 'Crystal rule');
  ok(!pr.gold, 'prestige feats do not open Solid Gold');
  ok(pr.btn.join('|') === 'Earn every sticker|Win every level on Hard|25 in every Challenge', 'locked buttons');
  // finishing a prestige set earns its sticker; it costs Mythic prices (tier 60 or more)
  ok(await run(`(()=>{const D=collections.find(c=>c.icon==='diamond');save.coins=1e7;screenName='boutique';Object.assign(decorStore,{id:'bakery',set:D.id-1});
    for(let s=0;s<10;s++){decorStore.slot=s;decorStore.lock=0;if(!decorCommit('buy'))return false;}navBought=null;return setCount(D)===10&&save.stickers.diamond_set===1&&collections.slice(31,35).every(c=>c.tier>=60)&&pieceCost(D,0)>pieceCost(collections[31],0);})()`), 'Diamond sticker');
  // the sheen is on while a prestige piece draws and off after
  ok(await run(`(()=>{const D=collections.find(c=>c.icon==='platinum');pieceArt(D,4,0,0);emblem(D,0,0,10);return GOLD_SHEEN===null;})()`), 'sheen does not leak');

  // ---- Kids mode: scaled levels, prestige hidden (unless started) and locked
  const kids = await run(`(()=>{PROF.list[PROF.cur].kids=true;const D=collections.find(c=>c.icon==='diamond'),C=collections.find(c=>c.icon==='crystal');const r={};
    r.top=lvStars(34);r.L=chefLevel(300);r.L2=chefLevel(58);stars(0);
    r.shown=shownSets().length;r.hasD=shownSets().includes(D);r.cOpen=setOpen(C);r.gold=setStars(collections[31]);
    r.sets=collections.filter(c=>!c.prestige).every(c=>setStars(c)<=Math.ceil(c.need*300/780));
    PROF.list[PROF.cur].kids=false;return r;})()`);
  ok(kids.top === 300 && kids.L === 34 && kids.L2 === 17, 'Kids levels scale to 300: ' + JSON.stringify(kids));
  ok(kids.shown === 33 && kids.hasD && !kids.cOpen && kids.gold === 277 && kids.sets, 'Kids: prestige hidden unless started, never later than before');
  ok(await run(`(()=>{PROF.list[PROF.cur].kids=true;save.chefLvK=undefined;stars(58);at('title');lvDue=true;return true;})()`), 'kids setup');
  await p.waitForTimeout(250);
  ok(await run(`lvCard&&lvCard.intro&&lvCard.L===17&&save.chefLvK===17&&save.chefLv!==17&&lvTargets().length===1`), 'Kids mode keeps its own level and no See decor');
  await run(`lvCard=null;PROF.list[PROF.cur].kids=false`);
  ok(errors.length === 0, 'page errors ' + JSON.stringify(errors));
  console.log(`chef-levels: ${n} checks passed`);
} finally { await browser.close(); }
console.log('page errors', JSON.stringify(errors));
