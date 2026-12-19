// Run from the repo root with Playwright installed.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser=await chromium.launch();
const errors=[];
try {
  const p=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  p.on('pageerror',e=>{if(!errors.length)console.error(e);errors.push(e.message);});
  p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL(resolve(process.argv[2])).href);
  const run=js=>p.evaluate(js);
  const tap=async(x,y)=>{
    const pt=await p.evaluate(([x,y])=>toScreen(x,y),[x,y]);
    await p.touchscreen.tap(pt.x,pt.y);
  };
  const shot=async name=>{
    await p.waitForTimeout(250);
    if(process.env.SHOTS)await p.screenshot({path:resolve(process.env.SHOTS,'45-'+name+'.png')});
    assert.deepEqual(errors.slice(0,1),[]);
  };
  await run("screenName='shop';shopTab=1;mkShop='bakery';save.coins=40;save.settings.holiday='off';wnShow=false");
  await shot('decor');
  await tap(488,563);
  await p.waitForFunction("screenName==='boutique' && !trans");
  await shot('start');
  await tap(248,509);
  await shot('pin');
  await tap(631,466);
  assert(await run("save.coins===40 && pinnedPiece().slot===0 && !collectionSize()"));
  await run('save.coins=5000;decorStore.lock=0;goalNotice()');
  await tap(248,509);
  await tap(361,466);
  assert(await run("!collectionSize() && save.coins===5000"));
  await tap(248,509);
  await tap(631,466);
  assert(await run("!pinnedPiece() && collectionSize()===1 && loadSave().coins===5000-coinCost(60) && shopRoom('bakery')[5]===1"));
  assert(await run("!decorCommit('buy') && save.coins===5000-coinCost(60)"));
  // the "It's yours!" card after buying: it's on show already, and Keep shopping closes it
  assert(await run("!!navBought && navBought.equipped()"));
  await p.waitForTimeout(400);
  { const k=await run("navBoughtTargets().find(b=>b.id==='bKeep')"); await tap(k.x,k.y); }
  assert(await run("!navBought"));
  await p.waitForTimeout(460);
  await tap(328,131);
  await tap(248,509);
  assert(await run("shopRoom('pizza')[5]===1 && save.coins===5000-coinCost(60)"));
  assert(await run("decorCommit('toggle') && !shopRoom('pizza')[5] && shopRoom('bakery')[5]===1"));
  await run("Object.assign(decorStore,{slot:1,lock:0});window.original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')}");
  assert(await run("!decorCommit('buy') && collectionSize()===1 && save.coins===5000-coinCost(60)"));
  await run("Storage.prototype.setItem=original;decorStore.lock=0;document.getElementById('saveStatus').textContent=''");
  await tap(581,539);
  await shot('book');
  await tap(500,563);
  await shot('book2');
  await tap(842,450);
  assert(await run("decorStore.set===23 && decorStore.full"));
  await shot('royal');
  await tap(248,331);
  assert(await run('decorStore.zoom'));
  await shot('zoom');
  await tap(248,331);
  await tap(751,539);
  await tap(904,435);
  await shot('view');
  await tap(248,509);
  await shot('confirm');
  await tap(361,466);
  // (the Solid gold sticker pays its usual 10 coins)
  // Sets open with stars: a new chef can't buy Rose Tea (6 stars) or Solid Gold
  assert(await run("Object.assign(decorStore,{set:3,slot:0});!setOpen(collections[3]) && !decorCommit('buy') && !decorCommit('pin') && setOpen(collections[1])"));
  const cost=await p.evaluate(()=>{
    for(const id of [...SHOP_LIST,...TOWN_IDS])for(let i=0;i<LEVEL_N;i++)levelsOf(id)[i]=3;
    if(totalStars()!==780)throw Error('stars '+totalStars());
    const gold=collections.find(c=>c.gold), plain=collections.filter(c=>!c.prestige); // the prestige sets (after Solid Gold) open by feats: chef-levels.mjs
    if(setOpen(gold))throw Error('gold opened early');
    const price=plain.reduce((sum,c)=>sum+pieces.reduce((n,_,i)=>n+pieceCost(c,i),0),0);
    save.coins=price-coinCost(60);
    for(const c of plain){const set=c.id-1;
      for(let slot=0;slot<10;slot++){
        Object.assign(decorStore,{set,slot});
        if(!hasPiece(c,slot) && !decorCommit('buy'))throw Error(c.name+' '+slot);
        if(hasPiece(c,10)!==(slot===9))throw Error('bonus clock');
      }
      if(!decorCommit('set'))throw Error('set');
      if(c!==gold && plain.filter(o=>o!==gold).every(o=>setCount(o)===10)!==setOpen(gold))throw Error('gold gate');
      roomPreview('pizza',shopRoom('pizza'),0,0,400);
    }
    parts.length=0;
    return price;
  });
  // 10 coins for each sticker earned on the way: Solid gold and the Common, Rare and Epic collectors (zw_decor.js)
  assert(await run("collectionSize()===320 && save.coins===40 && loadSave().coins===40 && shopRoom('pizza').slice(5).every(n=>n===32) && save.stickers.solid_gold && save.stickers.grade_common && save.stickers.grade_rare && save.stickers.grade_epic"));
  console.log('320 purchases, 32 clock unlocks, star locks, Solid Gold last, pin, duplicate, reuse, remove and quota rollback passed. Total',cost);
  await p.reload();
  assert(await run("collectionSize()===320 && shopRoom('pizza').length===16 && !!hasPiece(collections[23],10)"));
  await run("screenName='boutique';mkShop='pizza';screens.boutique.enter();selectDecor({set:23,slot:10,full:true})");
  await p.setViewportSize({width:1024,height:768});
  await shot('owned');
  await run("screenName='play';startAny('pizza',12);P.intro=false");
  await shot('kitchen');
  await run("save.fitted.bakery=Array(11).fill(1);startAny('bakery',12);P.intro=false;");
  await shot('bakery');
  assert(await run("addChef('bear','#ffffff') && collectionSize()===0 && shopRoom('pizza').length===5 && switchChef(0) && collectionSize()===320"));
  await run("screenName='studio';mkShop='pizza';screens.studio.enter();trans=null");
  await tap(655,258);
  await tap(670,562);
  await p.waitForFunction("screenName==='shop' && !trans");
  assert(await run("shopRoom('pizza')[10]===0 && shopRoom('pizza')[13]===32 && collectionSize()===320"));
  assert.deepEqual(errors,[]);
  console.log('Reload and chef isolation passed');
} finally {await browser.close();}
