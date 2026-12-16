// Screenshot each Café Town kitchen with a dish being built. usage: node tools/test/town-shots.mjs <abs html> <outdir>
import { chromium } from 'playwright';
const [,, html, outdir] = process.argv;
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.addInitScript(()=>window.requestAnimationFrame=()=>0);
await pg.goto('file://'+html);
await pg.waitForFunction(() => Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
for (let s=0;s<8;s++){
  await pg.evaluate((s)=>{
    const advance=n=>{for(let i=0;i<n;i++){T+=.05;updateFx(.05);updateTrans(.05);screen().update?.(.05);}};
    const tap=({x,y})=>{const q=toScreen(x,y);for(const name of ['pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(name,{pointerId:1,clientX:q.x,clientY:q.y}));advance(7);};
    timers.length=0;trans=null;screenName='play';save.mode='relaxed';
    startAny(districtId(s),6);advance(8);tap({x:500,y:466});advance(36);
    const L=CLG();
    tap(L.base);tap(L.choice[0]);for(const t of L.tops.slice(0,3))tap(t);tap(L.trays[0]);tap(L.base);tap(L.choice[1]||L.choice[0]);tap(L.tops[0]);
    advance(5);stickerToasts&&(stickerToasts.length=0);screen().draw();
  },s);
  await pg.screenshot({path:`${outdir}/shop${s}.png`});
}
console.log(errs);await b.close();
