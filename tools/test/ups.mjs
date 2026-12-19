// usage: node ups.mjs <html> <outdir>   Kitchen upgrades per shop: screenshots + logic checks
import { chromium } from 'playwright';
import fs from 'fs';
const [,, html, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch(); const errs = [], res = [];
for (const [name, w, h] of [['phone-568x320', 568, 320], ['ipad-1180x820', 1180, 820]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  await pg.addInitScript(() => Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }));
  pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  await pg.goto('file://' + html); await pg.waitForTimeout(800);
  // an old save: shared turbo oven 1, bigger oven, juicer 2, shelf
  await pg.evaluate(() => { wnShow = false; Object.keys(SHOPS).forEach(k => save.open[k] = true); Object.assign(save.up, { ovenSpeed: 1, ovenSlot: 1, drinkSpeed: 2, drinkSlot: 1 }); save.coins = 400; P = null; trans = null; shopTab = 0; curShop = 'pizza'; go('shop'); });
  await pg.waitForTimeout(1200);
  for (const s of ['pizza', 'bakery', 'taco', 'pasta', 'burger']) {
    await pg.evaluate(s => { mkShop = s; stickerToasts.length = 0; }, s); await pg.waitForTimeout(500);
    if (name.startsWith('phone') || s === 'pizza' || s === 'bakery') await pg.screenshot({ path: `${out}/${name}_kitchen_${s}.png` });
    res.push(await pg.evaluate(s => s + ': ' + tabUps().map(u => u.name + '=' + upNow(u)).join(', '), s));
  }
  // buy the pizza oven speed through a real tap on its card
  await pg.evaluate(() => { mkShop = 'pizza'; });
  const before = await pg.evaluate(() => [save.coins, upLv('ovenSpeed', 'pizza'), upLv('ovenSpeed', 'bakery')]);
  const pt = await pg.evaluate(() => { const c = shopPos(0); return [OX + lx(c.x) * SC, OY + c.y * SC]; }).catch(() => pg.evaluate(() => { const c = shopPos(0); return [OX + c.x * SC, OY + c.y * SC]; }));
  await pg.touchscreen.tap(pt[0], pt[1]); await pg.waitForTimeout(400);
  // "Are you sure?" first: tap Buy
  const asked = await pg.evaluate(() => !!buyAsk);
  res.push(name + ' asks before buying: ' + (asked ? 'yes' : 'NO'));
  const yp = await pg.evaluate(() => { const t = buyAskTargets()[1]; return [OX + t.x * SC, OY + t.y * SC]; });
  await pg.touchscreen.tap(yp[0], yp[1]); await pg.waitForTimeout(400);
  const after = await pg.evaluate(() => [save.coins, upLv('ovenSpeed', 'pizza'), upLv('ovenSpeed', 'bakery'), upLv('ovenSpeed', 'taco')]);
  res.push(`${name} buy pizza oven by tap: coins ${before[0]}->${after[0]}, pizza ${before[1]}->${after[1]}, bakery ${before[2]}->${after[2]}, taco ${after[3]}`);
  res.push(name + ' no card after buying: ' + (await pg.evaluate(() => !navBought && !buyAsk) ? 'yes' : 'NO'));
  // pill tap switches shop
  const pp = await pg.evaluate(() => { const i = SHOP_LIST.indexOf('burger'); return [OX + mkPillX(i) * SC, OY + sectionY * SC]; });
  await pg.touchscreen.tap(pp[0], pp[1]); await pg.waitForTimeout(300);
  res.push(name + ' pill tap -> ' + await pg.evaluate(() => mkShop));
  // in play: each shop uses its own levels
  const play = await pg.evaluate(() => ['bakery', 'pizza', 'taco'].map(s => { trans = null; screenName = 'title'; startAny(s, 3); const r = s + ' oven slots ' + P.oven.length + ' bake ' + P.bakeTime.toFixed(2) + ' presses ' + PRESSES(); return r; }));
  res.push(...play.map(x => name + ' ' + x));
  await pg.close();
}
console.log(res.join('\n')); console.log('errors:', errs.length ? errs : 'none'); await b.close();
