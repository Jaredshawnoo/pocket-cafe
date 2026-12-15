// usage: node cap2.mjs <html> <outdir> [sizes filter]   same busy state every run (seeded random)
import { chromium } from 'playwright';
import fs from 'fs';
const [,, html, out, only] = process.argv; fs.mkdirSync(out, { recursive: true });
const SIZES = [['phone-568x320', 568, 320, null], ['ipad-split-590x820', 590, 820, '24px 0px 20px 0px'], ['ipad-1180x820', 1180, 820, '24px 0px 20px 0px'], ['notch-844x390', 844, 390, '0px 47px 21px 47px']]
  .filter(s => !only || s[0].includes(only));
const b = await chromium.launch(); const errs = [];
for (const [name, w, h, pad] of SIZES) {
  const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  await pg.addInitScript(() => { Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) });
    let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
  pg.on('pageerror', e => errs.push(name + ': ' + e.message));
  await pg.goto('file://' + html); await pg.waitForTimeout(800);
  await pg.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; stickerToasts && (stickerToasts.length = 0); }, pad).catch(() => {});
  const shot = async (n, wait = 400) => { await pg.waitForTimeout(wait); await pg.evaluate(() => { if (typeof stickerToasts !== 'undefined') stickerToasts.length = 0; }); await pg.screenshot({ path: `${out}/${name}_${n}.png` }); };
  const goTo = async (n, code = '') => { await pg.evaluate(c => { eval(c); }, code + `; go('${n}');`); await pg.waitForTimeout(1000); };
  await shot('title');
  for (const s of ['bakery', 'pizza', 'taco', 'pasta', 'burger']) {
    await pg.evaluate(s => { save.mode = 'normal'; Object.keys(SHOPS).forEach(k => save.open[k] = true); save.up.ovenSlot = 1; save.up.drinkSlot = 1; trans = null; screenName = 'title'; P = null; startAny(s, 14); go('play'); }, s);
    await pg.waitForTimeout(1000); if (s === 'bakery') await shot(s + '_intro', 0);
    await pg.evaluate(() => { P.intro = false; for (let i = 0; i < 3; i++) spawnCustomer(); });
    await pg.waitForTimeout(3500);
    await pg.evaluate(s => {
      P.slots.forEach(c => { if (c) { c.state = 'wait'; c.x = CL().spots[c.slot].x; c.t = 2; c.pat = c.patMax * 0.3; } });
      if (s === 'bakery') { P.oven = P.oven.map((o, i) => ({ what: i === 1 ? 'cookie' : 'cup', st: ['bake', 'done', 'burnt'][i % 3], t: 0.3 }));
        P.trays = P.trays.map((_, i) => [{ k: 'cup', frost: 'straw', tiers: 3, spr: true, cherry: true }, { k: 'cookie' }, { k: 'batter', fill: 2 }, { k: 'cup', frost: 'choc', tiers: 2 }, null][i % 5]); }
      else { const g = SHOPS[s], c = g.choices.map(x => x.id), t = g.tops.map(x => x.id);
        P.oven = P.oven.map((o, i) => g.cooker === 'oven' ? { what: 'g', item: { k: 'g', choice: c[i % 3], tops: t.slice(0, 2) }, st: ['bake', 'done', 'burnt'][i % 3], t: 0.3 } : g.cooker !== 'grill' ? { what: 'base', st: ['bake', 'done', 'burnt'][i % 3], t: 0.3 } : { what: 'fill', id: c[i % 3], st: ['bake', 'done', 'burnt'][i % 3], t: 0.3 });
        P.trays = P.trays.map((_, i) => i === 4 ? null : { k: 'g', choice: c[i % 3], tops: t.slice(0, 1 + i % 5), cooked: true }); }
      P.sel = 1; P.juicer = { orange: true, press: 1, fill: 0.5, squeeze: 0.3 }; P.shelf = { t: 'juice' };
      if (!P.cs) initSides(); P.cs.forEach((c, k) => { c.st = k ? 'ready' : 'cook'; c.n = 2; c.t = 0.5; });
    }, s);
    await shot(s + '_busy');
  }
  await pg.evaluate(() => { P.paused = true; }); await shot('pause');
  await pg.evaluate(() => { P.paused = false; P.served = 5; finishLevel(); }).catch(() => {});
  await shot('result', 1800);
  await goTo('map', 'P = null; trans = null; screenName = "title";'); await shot('map', 200);
  await goTo('town'); await shot('town', 200);
  await goTo('shop'); await shot('shop', 200);
  await goTo('snack', 'trans = null; screenName = "title";'); await shot('snack', 1200);
  await pg.evaluate(() => { trans = null; screenName = 'title'; P = null; startTeam('burger', 'big'); go('play'); }); await pg.waitForTimeout(1000);
  await pg.evaluate(() => { P.intro = false; for (let i = 0; i < 3; i++) spawnCustomer(); }); await shot('team', 3500);
  const cb = await pg.evaluate(() => { P = null; trans = null; screenName = 'duo'; return canBattle(); });
  if (cb) { await pg.evaluate(() => { duoShop = 'burger'; startBattle(); screenName = 'battle'; BATTLE.state = 'play'; BATTLE.halves.forEach(h => inHalf(h, () => { for (let i = 0; i < 3; i++) spawnCustomer(); })); }); await shot('clash', 3500);
    await pg.evaluate(() => { BATTLE.on = false; BATTLE.halves = []; P = null; trans = null; screenName = 'title'; }); }
  await pg.evaluate(() => { trans = null; screenName = 'title'; wnShow = true; }); await shot('whatsnew', 900);
  await pg.close();
}
console.log('errors', JSON.stringify(errs)); await b.close();
