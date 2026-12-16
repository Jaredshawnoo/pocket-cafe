// usage: node street.mjs <html> <outdir> [tag]   Food Street shop strip on phone, notch phone and iPad
import { chromium } from 'playwright';
import fs from 'fs';
const [,, html, out, tag = ''] = process.argv; fs.mkdirSync(out, { recursive: true });
const SIZES = [['phone-568x320', 568, 320, null], ['notch-844x390', 844, 390, '0px 47px 21px 47px'], ['ipad-1180x820', 1180, 820, '24px 0px 20px 0px']];
const b = await chromium.launch(); const errs = [];
for (const [name, w, h, pad] of SIZES) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true });
  await pg.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
  pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  await pg.goto('file://' + html); await pg.waitForTimeout(800);
  await pg.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; save.mode = 'normal'; save.coins = 900;
    ['bakery','pizza','taco'].forEach(k => save.open[k] = true); save.village = { ...(save.village||{}), buildings: { 6: true } };
    trans = null; screenName = 'title'; go('town'); }, pad);
  await pg.waitForTimeout(1200);
  const shot = async n => { await pg.evaluate(() => { if (typeof stickerToasts !== 'undefined') stickerToasts.length = 0; }); await pg.screenshot({ path: `${out}/${name}_${tag}${n}.png` }); };
  await shot('1');
  // swipe left with a finger
  const sw = async (x0, x1) => { await pg.mouse.move(x0, h * 0.55); await pg.mouse.down(); for (let i = 1; i <= 8; i++) { await pg.mouse.move(x0 + (x1 - x0) * i / 8, h * 0.55); await pg.waitForTimeout(16); } await pg.mouse.up(); await pg.waitForTimeout(900); };
  await sw(w * 0.8, w * 0.3); await shot('2');
  await sw(w * 0.8, w * 0.3); await shot('3');
  await pg.close();
}
console.log('errors', JSON.stringify(errs)); await b.close();
