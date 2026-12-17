// node tools/test/icon-shots.mjs <html> <outdir> [variants=after:]   (the mockups used v081:,a:icons=a,...,d:icons=d)
// Icon review sheets (docs/review/icons-v2): every UI icon, each fitted to one box by glyph() so they compare fairly,
// at 48 units on the menu background, at 48 on Soft round buttons (the icon tinted by its button, as in the game) and
// at 96, plus the corner buttons drawn by the game's own drawHud(). A variant is name:query; it writes <name>-icons.png.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'icon-review', vs = 'after:'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const SHEET = `((label) => {
  const W0 = 1400, H0 = 800, k = 2, c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS; RS = k; spriteCache.clear();
  const v2 = typeof iconPaint === 'function'; // the Simple glyphs (after icons v2)
  // the icons, each drawn at its native size; glyph() fits them to the box
  const L = [['coin', () => coinIcon(0, 0, 20)], ['star', () => starIcon(0, 0, 22, true)], ['star off', () => starIcon(0, 0, 22, false)], ['lock', () => lockIcon(0, 0, 1)],
    ['heart', () => heartIcon(0, 0, 18, true)], ['trophy', () => trophyIcon(0, 0, 1)], ['map', () => mapIcon(0, 0, 44)], ['book', () => bookIcon(0, 0)],
    ['home', col => homeIcon(0, 0, col || (v2 ? null : '#ff8a6a'))], ['shop', col => shopIcon(0, 0, col || (v2 ? null : '#ffc23d'))], ['play', () => playIcon(0, 0, 40)], ['retry', () => retryIcon(0, 0, 45)],
    ['Wi-Fi', () => wifiIcon(0, 0, 1)], ['cloud', () => cloudIcon(0, 0, 24, '#8fc3ff', 'check')], ['house', () => deviceIcon(0, 0, 26)], ['shield', () => shieldIcon(0, 0, 1)],
    ['album', () => albumIcon(0, 0, 1)], ['hanger', () => hangerIcon(0, 0, 1)], ['pause', c => GLYPHS.pause(c)], ['back', c => GLYPHS.back(c)], ['hint', c => GLYPHS.help(c)],
    ['settings', c => GLYPHS.gear(c)], ['new chef', () => v2 ? iconPaint('plus') : (circ(0, 0, 15, '#ffffff', 2.25, '#9a6a0a'), line(-7, 0, 7, 0, 3.5, '#9a6a0a'), line(0, -7, 0, 7, 3.5, '#9a6a0a'))]];
  L.forEach(([n, f], i) => { GLYPHS['sheet' + i] = f; delete glyphInk['sheet' + i]; });
  const BTN = ['#ffc23d', '#ffc23d', '#c3a2f2', '#c3a2f2', '#ff8fb3', '#ff9a4a', '#c3a2f2', '#c3a2f2', '#ff8a6a', '#ffc23d', '#4fcf7a', '#ffc23d',
    '#8fc3ff', '#8fc3ff', '#7fd6c2', '#4fcf7a', '#ff8fb3', '#ff8fb3', '#c3a2f2', '#c3a2f2', '#7fd6c2', '#c3a2f2', '#ffd56b'];
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    txt('Icons: ' + label, 30, 34, 30, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    const head = (t, y) => txt(t, 30, y, 20, '#8a5a4a', 'left', 700);
    head('48 units on the menu background', 84);
    L.forEach(([n], i) => { const x = 56 + i * 57.5, y = 130; glyph('sheet' + i, x, y, 48, null); txt(n, x, y + 38, 12, '#8a5a4a', 'center', 600); });
    head('48 units on Soft buttons (tinted by the button, as in the game)', 210);
    L.forEach(([n], i) => { const x = 56 + i * 57.5, y = 262, col = BTN[i]; ctx.save(); ctx.translate(x, y); roundBtn(27, col); ctx.restore(); glyph('sheet' + i, x, y, 30, col); });
    head('96 units', 330);
    L.forEach(([n], i) => { const x = 80 + (i % 12) * 112, y = 400 + Math.floor(i / 12) * 116; glyph('sheet' + i, x, y, 96, null); });
    head('corner buttons (drawHud)', 652);
    const hb = hudButtons, kids = PROF.list[PROF.cur].kids; PROF.list[PROF.cur].kids = false;
    const ids = ['back', 'home', 'street', 'book', 'shop', 'pause', 'help', 'chefs', 'retryPractice', 'gear', 'board'];
    hudButtons = () => ids.map((id, i) => ({ id, x: 30 + i * 110, y: 680, w: 92, h: 92 }));
    try { drawHud(0); } finally { hudButtons = hb; PROF.list[PROF.cur].kids = kids; }
  });
  RS = rs; spriteCache.clear();
  return c.toDataURL('image/png');
})`;
const NAMES = { v081: 'today (v0.81)', before: 'before (v0.81)', after: 'after (Simple glyphs)', a: 'A Sticker', b: 'B Bold cartoon', c: 'C Glossy candy', d: 'D Simple glyphs' };
const browser = await chromium.launch(), errors = [];
for (const v of vs.split(',')) {
  const [name, q] = v.split(':');
  const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(src)).href + (q ? '?' + q : ''));
  await page.waitForFunction(() => typeof glyph === 'function' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { save.newSticker = true; save.coins = 9999; });
  const data = await page.evaluate(SHEET + `(${JSON.stringify(NAMES[name] || name)})`);
  await writeFile(join(out, `${name}-icons.png`), Buffer.from(data.split(',')[1], 'base64'));
  await page.close();
}
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
