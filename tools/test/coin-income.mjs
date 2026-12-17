// node tools/test/coin-income.mjs index.html [easy|normal|hard] [seconds between taps]
// Plays shifts in fast game time by tapping the hint ring (a fresh chef, network off, so nothing reaches the leaderboard)
// and prints what each 3-star shift pays (pay: the shift and its difficulty bonus; banked: with first-time stickers).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [,, html, mode='normal', pace='0.5', ups='none'] = process.argv;
const b = await chromium.launch();
const pg = await b.newPage({ viewport:{width:1180,height:820} });
const errs=[]; pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>{ window.requestAnimationFrame=()=>0; window.fetch=()=>Promise.reject(Error('offline')); window.WebSocket=function(){throw Error('offline')}; });
await pg.goto(pathToFileURL(resolve(html)).href);
const out = await pg.evaluate(([mode,pace,ups])=>{
  wnShow=false; save.mode=mode; Object.keys(SHOPS).forEach(k=>save.open[k]=true);
  const tap=p=>{const s=toScreen(p.x,p.y);for(const n of ['pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(n,{pointerId:1,clientX:s.x,clientY:s.y}));};
  const adv=dt=>{T+=dt;updateFx(dt);updateTrans(dt);screen().update?.(dt);};
  const rows=[];
  const shops=(globalThis.__shops||['bakery','pizza','taco','pasta','burger',...Object.keys(SHOPS).filter(k=>SHOPS[k].district).slice(0,3)]);
  for(const shop of shops){
    if(ups==='all'){ for(const u of UPS) if(u.shop===shop||!u.shop){ if(u.base) {/* skip */} else save.up[u.id]=u.max; } }
    for(const lvl of [0,4,9,14,19]){
      trans=null;timers.length=0;screenName='play';
      const before=save.coins; save.stickers={...save.stickers};
      startAny(shop,lvl); P.intro=false;
      let t=0,acc=0;
      while(!P.result && t<400){ adv(0.05); t+=0.05; acc+=0.05;
        if(acc>=+pace){acc=0;const h=hintRing(); if(h) tap(h);} }
      rows.push({shop,lvl:lvl+1,stars:P.result?.stars,served:P.served,lost:P.lost,pay:P.coins+(P.result?.bonus||0),banked:save.coins-before,secs:Math.round(t)});
    }
  }
  return rows;
},[mode,pace,ups]);
console.table(out);
console.log('errors',errs.slice(0,5));
await b.close();
