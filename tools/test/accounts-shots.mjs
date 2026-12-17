// node tools/test/accounts-shots.mjs <html> <out dir> <before|after>: the account, username and number-code screens at iphone, ipad and small (docs/review/accounts/). Screens the build doesn't have yet are skipped.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [html, out, prefix] = process.argv.slice(2);
const url = pathToFileURL(resolve(html)).href;
const SIZES = [['iphone', 932, 430, '0px 59px 21px 59px', 3], ['ipad', 1180, 820, '24px 0px 20px 0px', 2], ['small', 568, 320, null, 2]];
const H = `var step=(n=30)=>{for(let i=0;i<n;i++){T+=.05;updateTrans(.05);updateFx(.05);screen().update?.(.05);}};
var at=id=>{trans=null;navCard=null;screenName=id;screen().enter?.();step(2);};
var draw=()=>frame(last);
var hideOv=()=>{gateEl.classList.add('hidden');document.querySelectorAll('.ov').forEach(o=>o.classList.add('hidden'));};`;
const LIST = [
  ['first-open', `typeof screens.welcome==='object' ? at('welcome') : at('title')`],
  ['leaderboard', `ranks.from='title'; at('board'); ranks.state='ready'; ranks.data={page:0,total:3,mine:{id:1234,alias:5,score:42,place:2,breaks:0,name:null},rows:[{id:77,alias:1,score:60,place:1,breaks:0,name:'Pancake42'},{id:1234,alias:5,score:42,place:2,breaks:0,name:null},{id:905,alias:9,score:12,place:3,breaks:0,name:null}]}`],
  ['username', `ranks.from='title'; at('board'); if (typeof unameCard==='function') unameCard(); else { ranks.picking=true; ranks.draft=ranks.original=5; }`],
  ['sync', `at('sync')`],
  ['account-signup', `at('sync'); if (typeof acctCard==='function') acctCard('signup'); else return 'skip'`],
  ['account-signin', `at('sync'); if (typeof acctCard==='function') acctCard('signin'); else return 'skip'`],
  ['account-forgot', `at('sync'); if (typeof acctCard==='function') acctCard('forgot'); else return 'skip'`],
  ['recovery-key', `at('sync'); if (typeof acctCard==='function') { SY.meta.acct={id:'x',key:'apple tiger cloud kite moon 913',lid:'0'.repeat(64),ek:''}; keyCard('recovery'); } else return 'skip'`],
  ['account-page', `if (typeof acctCard!=='function') return 'skip'; ACC.meta={email:'parent@example.com',token:'t',box:true}; SY.meta.acct={id:'x',key:'apple tiger cloud kite moon 913',lid:'0'.repeat(64),ek:''}; at('sync'); SY.page='account'; step(2)`],
  ['sync-summary', `if (typeof acctCard!=='function') return 'skip'; at('sync'); ACC.summary={added:2,backed:1,left:2}; step(2)`],
  ['online-join', `S().online = true; at('online'); ONLINE.st = 'join'; ONLINE.entry = [4, 7]; ONLINE.err = ''`],
  ['online-code', `S().online = true; at('online'); ONLINE.st = 'hosting'; ONLINE.code = [3, 0, 7, 5]`],
  ['family-key', `at('sync'); SY.meta.acct = { id: 'x', key: makeFamilyKey(), lid: '0'.repeat(64), ek: '' }; keyCard('show')`],
  ['family-settings', `at('title'); openParent(); const e=document.getElementById(document.getElementById('nameRow')?'nameRow':'optBoard'); e.scrollIntoView({block:'center'})`],
];
const browser = await chromium.launch();
for (const [size, w, h, pad, dpr] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
  page.on('pageerror', e => console.log(size, 'pageerror', e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(url);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready); await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
  await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; S().reduceMotion = true; }, pad);
  for (const [name, js] of LIST) {
    const r = await page.evaluate(`(() => { ${H} hideOv(); if (typeof onlineClose==='function') onlineClose(); if (typeof ACC==='object') { ACC.meta=null; ACC.summary=null; } SY.meta.acct=null; SY.ask=null; SY.page='main'; PROF.list[PROF.cur].kids=false; ${js}; step(4); draw(); })()`).catch(e => 'err ' + e.message.split('\n')[0]);
    if (r) { console.log(size, name, r); continue; }
    await page.screenshot({ path: `${out}/${prefix}-${name}-${size}.png` });
  }
  await page.close();
}
await browser.close();
