// node tools/test/chef-level-grid.mjs <html> <outdir> [prefix]
// Review pictures for the Chef Level fit: one grid per screen (the title's chef button, the Food Street level pill, the
// level-up card and the "Your Chef Level" card), with a row per screen size (camera cutout on the left and on the right
// for the iPhone 14 Pro Max) and a column each for right hand, left hand and Kids mode. 185 stars: Lv 19, Food Street
// Star, the longest title. Writes <prefix>-<screen>.png. The checks themselves are in layout-lint.mjs.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [src = 'index.html', out = '.', pre = 'grid'] = process.argv.slice(2);
const SIZES = [
  ['iPhone SE 667x375', 667, 375, null], ['iPhone 14 Pro Max, cutout left', 932, 430, '0px 0px 21px 59px'], ['iPhone 14 Pro Max, cutout right', 932, 430, '0px 59px 21px 0px'],
  ['iPad 1024x768', 1024, 768, '24px 0px 20px 0px'], ['iPad Pro 1366x1024', 1366, 1024, '24px 0px 20px 0px'], ['Android 640x360', 640, 360, null],
  ['Android tall 915x412, cutout left', 915, 412, '0px 0px 0px 32px'], ['568x320', 568, 320, null]];
const COLS = [['Right hand', false, false], ['Left hand', true, false], ['Kids mode', false, true]];
const HELP = `var step=(n=30)=>{for(let i=0;i<n;i++){T+=.05;updateTrans(.05);updateFx(.05);screen().update?.(.05);}};
  var at=id=>{trans=null;navCard=null;navBought=null;lvCard=null;screenName=id;screen().enter?.();step(2);stickerToasts.length=0;};
  var stars=n=>{const ids=allShops();ids.forEach(id=>{const l=levelsOf(id);for(let i=0;i<20;i++)l[i]=0;});let left=n;for(const id of ids){const l=levelsOf(id);for(let i=0;i<20&&left>0;i++){const s=Math.min(3,left);l[i]=s;left-=s;}}};`;
const SCREENS = [
  // [id, title, setup, crop (fraction of the screen: x, y, w, h) so the piece being checked is big enough to judge]
  ['title', 'Title: the chef button (top-left corner)', k => `at('title')`, [0, 0, 0.42, 0.42]],
  ['food-street', 'Food Street: the level pill (header band; Kids mode: Free Kitchen, which has no pill)', k => `townFree=${k};at('town')`, [0, 0, 1, 0.5]],
  ['level-up', 'The level-up card', k => `${k ? "at('title')" : "townFree=false;at('town')"};save[${k ? "'chefLvK'" : "'chefLv'"}]=chefLevel()-1;lvCheck(true);lvCard.t=2`],
  ['intro', 'The "Your Chef Level" card', k => `${k ? "at('title')" : "townFree=false;at('town')"};delete save[${k ? "'chefLvK'" : "'chefLv'"}];lvCheck(true);lvCard.t=2`]];
const browser = await chromium.launch();
const shots = {};
for (const [label, w, h, pad] of SIZES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  page.on('pageerror', e => console.log('page error', label, e.message));
  await page.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  await page.goto(pathToFileURL(resolve(src)).href);
  await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(p => { if (p) safeProbe.style.padding = p; resize(); wnShow = false; save.settings.holiday = 'off'; S().reduceMotion = true; save.coins = 5200; SHOP_LIST.forEach(k => save.open[k] = true); }, pad);
  for (const [id, , js, crop = [0, 0, 1, 1]] of SCREENS) for (const [col, left, kids] of COLS) {
    await page.evaluate(`(()=>{${HELP} S().leftHand=${left};PROF.list[PROF.cur].kids=${kids};resize();stars(185);${js(kids)}})()`);
    await page.waitForTimeout(300);
    // the safe area drawn as a thin dashed line, so the inset shows in the picture
    const cx = Math.round(crop[0] * w), cy = Math.round(crop[1] * h), cw = Math.round(crop[2] * w), ch = Math.round(crop[3] * h);
    const png = await page.screenshot({ clip: { x: cx, y: cy, width: cw, height: ch } });
    const s0 = await page.evaluate(() => ({ l: safe.l, r: safe.r, t: safe.t, b: safe.b }));
    // the safe area's edges, relative to the crop (an edge outside the crop is left off)
    const sa = { l: s0.l - cx, t: s0.t - cy, r: (cx + cw) - (w - s0.r), b: (cy + ch) - (h - s0.b) };
    (shots[id] ||= []).push({ label, col, w: cw, h: ch, sa, data: png.toString('base64') });
  }
  await page.evaluate(() => { S().leftHand = false; PROF.list[PROF.cur].kids = false; });
  await page.close();
}
const grid = await browser.newPage({ viewport: { width: 1560, height: 800 } });
for (const [id, title] of SCREENS) {
  const cells = shots[id], TW = id === 'title' ? 380 : 500;
  const rows = SIZES.map(([label]) => `<tr><th>${label}</th>${COLS.map(([col]) => { const c = cells.find(q => q.label === label && q.col === col), k = TW / c.w;
    return `<td><div class="f" style="width:${TW}px;height:${Math.round(c.h * k)}px"><img src="data:image/png;base64,${c.data}" width="${TW}">
      <div class="sa" style="left:${c.sa.l * k}px;top:${c.sa.t * k}px;right:${c.sa.r * k}px;bottom:${c.sa.b * k}px"></div></div></td>`; }).join('')}</tr>`).join('');
  await grid.setContent(`<html><body style="margin:16px;font:600 16px system-ui;background:#fff8f0;color:#5a3a2e">
    <style>table{border-collapse:separate;border-spacing:12px}th{text-align:right;width:120px;font-size:14px;vertical-align:middle}.f{position:relative;border-radius:6px;overflow:hidden;box-shadow:0 1px 4px #0003}.f img{display:block}.sa{position:absolute;border:1.5px dashed #2a9d8f}</style>
    <h2 style="margin:4px 12px">${title}</h2><p style="margin:4px 12px;font-weight:400">Lv 19 · Food Street Star (185 stars). The dashed line is the safe area.</p>
    <table><tr><th></th>${COLS.map(([c]) => `<th style="text-align:center;width:auto">${c}</th>`).join('')}</tr>${rows}</table></body></html>`);
  await grid.screenshot({ path: resolve(out, `${pre}-${id}.png`), fullPage: true });
}
await browser.close();
console.log('grids written to', out);
