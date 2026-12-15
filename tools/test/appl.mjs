import { chromium } from 'playwright';
const [,, html, out] = process.argv;
const b = await chromium.launch(); const errs = [];
const pg = await b.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2, hasTouch: true });
await pg.addInitScript(() => Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }));
pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForTimeout(800);
// sheet of the sticker appliance art
await pg.evaluate(() => { const c = document.createElement('canvas'); c.width = 1300; c.height = 260; c.id = 'sheet'; c.style = 'position:fixed;left:0;top:0;z-index:99;background:#fde'; document.body.appendChild(c); const x = c.getContext('2d'); let px = 0;
  Object.keys(ART).filter(k => k.startsWith('ap_')).forEach(k => { const a = ART[k]; const s = 200 / Math.max(a.w, a.h); x.drawImage(a.im, px, 20, a.w * s, a.h * s); x.fillText(k, px + 10, 12); px += 215; }); });
await pg.waitForTimeout(300); await pg.screenshot({ path: out + '/sheet.png' });
await pg.evaluate(() => document.getElementById('sheet').remove());
for (const s of ['bakery', 'pizza', 'taco', 'pasta', 'burger']) {
  await pg.evaluate(s => { wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true); Object.assign(save.up, { drinkSlot: 1 }); trans = null; screenName = 'title'; startAny(s, 12); go('play'); }, s);
  await pg.waitForTimeout(1200); await pg.evaluate(() => { P.intro = false; P.juicer = { orange: true, press: 1, fill: 0.4, squeeze: 0 }; if (P.g && P.g.cooker === 'oven') P.oven = P.oven.map((o, i) => ({ what: 'g', item: { k: 'g', choice: P.g.choices[0].id, tops: [P.g.tops[0].id] }, st: ['bake','done'][i % 2], t: 0.3 })); });
  await pg.waitForTimeout(1200); await pg.evaluate(() => { P.intro = false; if (typeof stickerToasts !== 'undefined') stickerToasts.length = 0; }); await pg.waitForTimeout(400);
  await pg.screenshot({ path: `${out}/play_${s}.png` });
}
console.log('errors', errs); await b.close();
