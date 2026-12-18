// node tools/test/head-review.mjs [index.html] [kitchen-review/headwear]
// Export a stand-alone fitting room from the actual game renderer.
import { chromium } from 'playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const [game='index.html',out='kitchen-review/headwear']=process.argv.slice(2);
const browser=await chromium.launch();
try {
  const p=await browser.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await p.goto(pathToFileURL(resolve(game)).href);
  await p.waitForFunction(()=>wardPicKey()==='p|',null,{polling:50});
  const data=await p.evaluate(()=>{
    T=0; RS=2; screenName='__wear'; S().reduceMotion=true;
    const hats=WARD.filter(q=>q.slot==='hat').map(({id,name})=>({id,name}));
    const rows=[];
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=320; cv.height=348;
    for (const {kind} of KINDS) {
      const profile=STUDIO_HEADS[kind];
      if (!profile) throw Error('Missing head scan for '+kind);
      const L={...lookOf({kind}),...WARD_BARE}, pose={stand:true};
      const head=(x,y,r)=>chPicHead(picChefCritter(L,pose),x,y,r);
      const H=head(0,0,1);
      const {temples:[l,r],eyes,contour,tilt,depth,row,ears,curl}=profile;
      const looks={};
      // Use the same framing for the guide, bare head and dressed portrait.
      for (const {id} of hats) {
        const box=paintBox(H,id);
        const top=Math.min(H.img.oy,box?.t ?? Infinity);
        const width=Math.max(H.w*1.14,2*(box?.r||0),-2*(box?.l||0));
        const scale=Math.min(304/width,332/(H.chin-top));
        const x=160, y=340-H.chin*scale;
        const {img:I,fit:F,picture}=head(x,y,scale);
        g.clearRect(0,0,320,348);
        withCtx(g,()=>drawChefLook({...L,hat:id},x,y,scale,pose));
        const image=cv.toDataURL('image/webp',.96);
        // Store the native-to-canvas mapping instead of 390 overlay images.
        const unit=I.w/CHAR_SRC[picture][0];
        looks[id]={image,x:I.ox,y:I.oy,unit,
          lift:Math.round(STUDIO_CLEARANCE.get(picture+'/'+id)||0)};
      }
      const anchor=PAINT.poses[H.picture], ratio=CHAR_SRC[H.picture][0]/240;
      rows.push({kind,looks,l,r,eyes,contour,tilt,depth,row,ears,curl,tips:profile.tips,
        raisedEyes:profile.raisedEyes,
        cx:anchor[4]*ratio,cy:anchor[5]*ratio});
    }
    return {rows,hats};
  });
  assert.deepEqual(errors,[]);
  const template=await readFile(new URL('./head-review.html',import.meta.url),'utf8');
  const fonts=(await readFile('src/a_head.html','utf8')).match(/@font-face\s*\{[^}]*\}/g).join('\n');
  const html=template.replace('/*FONT*/',()=>fonts).replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
  await mkdir(out,{recursive:true});
  const file=resolve(out,'index.html');
  await writeFile(file,html);
  await p.setViewportSize({width:1200,height:900});
  await p.goto(pathToFileURL(file).href);
  const ready=()=>p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].map(i=>i.decode()));
  });
  await ready();
  await p.screenshot({path:join(out,'preview.jpg'),quality:95,fullPage:true});
  await p.selectOption('#hat','nohat');
  await p.check('#guides');
  await ready();
  await p.screenshot({path:join(out,'profiles.jpg'),quality:95,fullPage:true});
  for (const chef of data.rows) {
    await p.selectOption('#chef',chef.kind);
    await ready();
    assert.equal(await p.locator('article').count(),data.hats.length);
  }
  await p.setViewportSize({width:375,height:800});
  await p.selectOption('#chef','all');
  await p.selectOption('#hat','toque');
  await ready();
  assert.equal(await p.locator('article').count(),data.rows.length);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log(data.rows.length+' chefs × '+data.hats.length+' looks including bare heads. '+file);
} finally {
  await browser.close();
}
