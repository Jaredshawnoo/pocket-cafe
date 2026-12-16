import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const out = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(pathToFileURL(resolve('index.html')).href);
await p.waitForTimeout(700);
await p.evaluate(() => { save.coins = 900; for (let k = 0; k < 15; k++) levelsOf('pizza')[k] = 3; save.open.pizza = true; mkShop = 'bakery'; trans = null; screenName = 'boutique'; screens.boutique.enter(); });
await p.waitForTimeout(300);
for (const [tag, js] of [
  ['book1', "decorStore.book=true;decorStore.page=0"],
  ['book3', "decorStore.book=true;decorStore.page=2"],
  ['locked', "Object.assign(decorStore,{book:false,set:12,slot:3,full:false})"],
  ['goldfull', "Object.assign(decorStore,{book:false,set:31,slot:0,full:true})"],
  ['goldpiece', "Object.assign(decorStore,{book:false,set:31,slot:6,full:false})"],
  ['newset', "Object.assign(decorStore,{book:false,set:27,slot:0,full:true})"],
]) { await p.evaluate(js); await p.waitForTimeout(250); await p.screenshot({ path: `${out}_${tag}.png` }); }
console.log(errs, await p.evaluate(() => [totalStars(), collections.length, collections.map(c => setOpen(c) ? 1 : 0).join('')]));
await b.close();
