// node tools/test/btn-shots.mjs <html> <outdir> [variants=now,a,b,c] [sizes=iphone] [screens=all]
// Button-style review pictures (docs/review/clean-buttons): the same screens in each button style (?btn= while it existed),
// named <variant>-<screen>-<size>.png, plus <variant>-sheet.png, a close-up of every button kind in its normal, pressed and
// disabled states, and <variant>-icons.png, every UI icon at 48 and 96 units. A variant is a style, optionally with a
// font: c+nunito loads ?btn=c&font=nunito and is named c-nunito. name:query (a:icons=a) names the pictures and loads ?query. iPhone is 932x430 with its notch and home-bar safe areas; tools/test/menu-png.py makes them small.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'btn-review', st = 'now,a,b,c', sz = 'iphone', only = 'all'] = process.argv.slice(2);
const base = pathToFileURL(resolve(src)).href;
await mkdir(out, { recursive: true });
const ALL = { iphone: [932, 430, '0px 59px 21px 59px', 2], iphone3: [932, 430, '0px 59px 21px 59px', 3], ipad: [1180, 820, '24px 0px 20px 0px', 2], small: [568, 320, null, 2] };
const HELPERS = `
  var step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
  var at = id => { trans = null; navCard = null; navBought = null; screenName = id; screen().enter?.(); step(2); };
  var own = (name, slots) => { const c = collections.find(c => c.name === name); save.stock = { ...save.stock, [c.id]: slots.reduce((m, s) => m | (1 << s), save.stock?.[c.id] | 0) }; return c; };
  var draw = () => frame(last);
`;
const SEED = `(() => {
  ['bakery', 'pizza', 'taco', 'pasta'].forEach(k => save.open[k] = true); save.coins = 3480; save.mode = 'normal';
  for (let i = 0; i < 15; i++) levelsOf('bakery')[i] = 3; for (let i = 0; i < 12; i++) levelsOf('pizza')[i] = i % 4 ? 3 : 2; for (let i = 0; i < 6; i++) levelsOf('taco')[i] = 2;
  own('Lemon Grove', [3, 5, 8, 9]); own('Daisy Meadow', [0, 1, 4]); own('Cherry Picnic', [0, 1, 2, 3, 6]); own('Rainbow Bakery', [0, 2, 5]);
  save.fitted = { pizza: [3, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0] };
  save.up.ovenSpeed = 2; save.up.ovenSlot = 1; save.up.patience = 1; save.up.bunting = 1;
  save.mycafe = { pizza: { c: 3, r: { tomato: 1, pesto: 1, white: 1, juice: 1 }, got: 1, on: 1 }, bakery: { c: 2, r: { straw: 1, choc: 1, cookie: 1 }, got: 0, on: 0 } };
  save.seen = null; if (typeof mySeen === 'function') mySeen(); S().reduceMotion = true; Math.random = mulberry32(7); T = 10; curShop = 'pizza';
  })()`;
const LIST = [
  ['title', `at('title')`],
  ['play', `at('playhub')`],
  ['food-street', `townFree = false; at('town')`],
  ['map', `curShop = 'pizza'; at('map')`],
  ['mycafe-decor', `myCafe.shop = 'pizza'; myCafe.tab = 'decor'; at('mycafe')`],
  ['shop-kitchen', `curShop = 'bakery'; mkShop = 'bakery'; shopTab = 0; backTo = 'title'; at('shop')`],
  ['results', `save.mode = 'normal'; startAny('bakery', 3); at('play'); P.intro = false; P.served = 6; P.coins = 60; P.lost = 0; finishLevel(); P.result.t = 3; step(20)`],
  ['pause', `startAny('bakery', 3); at('play'); P.intro = false; P.paused = true`],
  ['settings', `at('title'); navCard = 'settings'`],
  ['kids-title', `PROF.list[PROF.cur].kids = true; at('title')`],
  ['kitchen', `PROF.list[PROF.cur].kids = false; startAny('bakery', 3); at('play'); P.intro = false; step(90); for (let i = 0; i < 3; i++) spawnCustomer(); step(30); hint = null; screen().hint(); step(4)`],
  ['kitchen-street', `PROF.list[PROF.cur].kids = false; startAny(districtId(2), 3); at('play'); P.intro = false; step(60); for (let i = 0; i < 3; i++) spawnCustomer(); step(30); hint = null`],
  ['chef-picker', `PROF.list[PROF.cur].kids = false; chefPick = false; at('chefs')`],
  ['kitchen-moods', `PROF.list[PROF.cur].kids = false; startAny('bakery', 3); at('play'); P.intro = false; step(90); for (let i = 0; i < 3; i++) spawnCustomer(); step(30); hint = null; P.slots.filter(Boolean).forEach((c, i) => { c.mood = ['giggle', 'idle', 'sad'][i % 3]; c.moodT = 99; }); step(2)`],
  ['pick-face', `PROF.list[PROF.cur].kids = false; at('chefs'); chefPick = true; step(2)`],
  ['teamcook', `PROF.list[PROF.cur].kids = false; trans = null; screenName = 'play'; startTeam('bakery', 'small'); step(90); for (let i = 0; i < 3; i++) spawnCustomer(); step(30); hint = null`],
  ['knockout', `PROF.list[PROF.cur].kids = false; at('knockout')`],
];
// The close-up sheet: every button kind, normal / pressed / disabled, drawn with the game's own helpers.
const SHEET = `(() => {
  const W0 = 1240, H0 = 1060, c = document.createElement('canvas'), k = 2; c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS; RS = k; spriteCache.clear();
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    for (let y = 0; y < H0; y += 50) for (let x = 0; x < W0; x += 50) if (((x + y) / 50) % 2 === 0) { rr(x + 3, y + 3, 44, 44, 12); g.fillStyle = '#ffe9dc'; g.fill(); }
    txt('Buttons: __LABEL__', 40, 40, 32, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    ['normal', 'pressed', 'disabled'].forEach((h, i) => txt(h, 420 + i * 300, 40, 24, '#8a5a4a', 'center', 700));
    const row = (y, name, fn) => { txt(name, 40, y, 22, INK, 'left', 700); [0, 1, 2].forEach(i => { ctx.save(); ctx.translate(420 + i * 300, y); fn(i); ctx.restore(); }); };
    const sq = i => { if (i === 1) ctx.scale(1.06, 0.92); BTN_DOWN = i === 1; };
    const grey = '#e0d4cc', greyO = '#a89890';
    row(120, 'Title button', i => { sq(i); const col = i === 2 ? grey : '#4fcf7a'; ctx.scale(0.9, 0.9); button(0, 0, 222, 100, col); BTN_DOWN = false; playIcon(-67, -4, 34); fittedLabel('Play', 30, -4, 114, 36, '#ffffff', 700, i === 2 ? greyO : shade(col, -0.5)); });
    row(230, 'Menu button', i => { sq(i); const col = i === 2 ? grey : '#ffc23d'; button(0, 0, 220, 76, col); BTN_DOWN = false; coinIcon(-50, -4, 16); txt('120', 14, -4, 30, '#ffffff', 'center', 700, true, i === 2 ? greyO : '#9a6a0a'); });
    row(330, 'Pink / purple', i => { sq(i); const col = i === 2 ? grey : '#ff8fb3'; button(-70, 0, 130, 64, col); txt('Wear', -70, -4, 26, '#ffffff', 'center', 700, true, i === 2 ? greyO : shade(col, -0.5)); const c2 = i === 2 ? grey : '#9a6ad8'; button(72, 0, 130, 64, c2); BTN_DOWN = false; txt('Ask', 72, -4, 26, '#ffffff', 'center', 700, true, i === 2 ? greyO : shade(c2, -0.5)); });
    row(440, 'Card tiles', i => { sq(i); const col = i === 2 ? grey : '#c3a2f2'; button(-66, 0, 120, 92, col); cardIcon('map', -66, 0, col, 'Map'); const c2 = i === 2 ? grey : '#4fcf7a'; button(66, 0, 120, 92, c2); BTN_DOWN = false; cardIcon('next', 66, 0, c2, 'Next'); });
    row(560, 'Round corner', i => { [['back', '#c3a2f2'], ['home', '#ff8a6a'], ['book', '#c3a2f2'], ['shop', '#ffc23d']].forEach(([id, col], j) => { ctx.save(); ctx.translate(-105 + j * 70, 0); ctx.scale(0.6, 0.6); if (i === 1) ctx.scale(1.08, 0.92); const cc = i === 2 ? grey : col; roundBtn(46, cc);
      if (id === 'back') { ctx.beginPath(); ctx.moveTo(14, -24); ctx.lineTo(-16, 0); ctx.lineTo(14, 24); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      else if (id === 'home') homeIcon(0, 0, cc); else if (id === 'book') bookIcon(0, 0); else shopIcon(0, 0, cc); ctx.restore(); }); });
    row(650, 'Light round', i => { [0, 1].forEach(j => { ctx.save(); ctx.translate(-40 + j * 80, 0); ctx.scale(0.6, 0.6); if (i === 1) ctx.scale(1.08, 0.92); if (i === 2) ctx.globalAlpha = 0.5; roundLight(45); if (j) trophyIcon(0, -3, 1.24); else { starPath(0, 0, 31, 8, 0.74, 0); fs('#bf9079', 3, INK); circ(0, 0, 11, '#fff8ee', 3, INK); } ctx.restore(); }); });
    row(740, 'Tabs / pills', i => { sq(i); if (i === 2) ctx.globalAlpha = 0.55; button(-75, 0, 140, 56, '#7fd6c2'); txt('Decor', -75, -4, 24, '#ffffff', 'center', 700, true, shade('#7fd6c2', -0.5)); BTN_DOWN = false; pill(10, -24, 140, 48, '#ffffff', '#e0c0b0'); txt('Rewards', 80, 0, 24, '#b08070', 'center', 700); ctx.globalAlpha = 1; });
    row(830, 'Difficulty', i => { sq(i); const on = '#ffb03a'; button(-55, 0, 88, 48, i === 2 ? grey : on); BTN_DOWN = false; for (let c = 0; c < 2; c++) drawChili(-55 + (c - 0.5) * 15, -13, 0.5, '#ff4a3a'); fittedLabel('Normal', -55, 6, 82, TY.min, '#ffffff', 700, i === 2 ? greyO : shade(on, -0.5));
      offPill(5, -24, 88, 48, 24); drawChili(49, -13, 0.5, '#f0a090'); fittedLabel('Easy', 49, 6, 82, TY.min, '#b08070', 700); });
    row(920, 'Page arrow / Kids', i => { sq(i); const col = i === 2 ? grey : '#9760ad'; button(-110, 0, 80, 80, col); ctx.beginPath(); ctx.moveTo(-118, -20); ctx.lineTo(-102, -8); ctx.lineTo(-118, 4); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.stroke(); fittedLabel('More', -110, 22, 64, TY.min, '#fff', 700, '#4a2a6a');
      ctx.save(); ctx.translate(40, 0); ctx.scale(0.62, 0.62); button(0, 0, 268, 112, i === 2 ? grey : '#c3a2f2'); BTN_DOWN = false; drawCritter({ kind: 'bear', col: '#c98a5a', acc: 'none', mood: 'wow', blink: 0, arr: 3 }, -82, 6, 30); txt('Snack', 36, -20, 32, '#ffffff', 'center', 700, true, '#6a4aa8'); txt('Time', 36, 16, 32, '#ffffff', 'center', 700, true, '#6a4aa8'); ctx.restore(); });
    row(1010, 'Locked plate', i => { lockPlate(-150, -26, 166, 52, 24); lockIcon(-123, 0, 0.55); txt('Challenge', -53, -2, 24, '#826358', 'center', 700); });
    BTN_DOWN = false;
  });
  RS = rs; spriteCache.clear();
  return c.toDataURL('image/png');
})()`;
// Every UI icon on the menus' cream, at 48 units (the corner buttons' icon size) and at 96. The round corner buttons
// are drawn by the game's own drawHud() with a made-up list of buttons.
const ICONS = `(() => {
  const W0 = 1240, H0 = 900, c = document.createElement('canvas'), k = 2; c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS; RS = k; spriteCache.clear();
  const hb = hudButtons, ON = PROF.list[PROF.cur].kids; PROF.list[PROF.cur].kids = false;
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    txt('Icons: __LABEL__', 40, 40, 32, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    const I = [['coin', () => coinIcon(0, 0, 20)], ['star', () => starIcon(0, 0, 22, true)], ['star off', () => starIcon(0, 0, 22, false)], ['lock', () => lockIcon(0, 4, 1.1)],
      ['heart', () => heartIcon(0, 2, 20, true)], ['trophy', () => trophyIcon(0, 0, 0.95)], ['map', () => mapIcon(0, 0, 44)], ['book', () => { ctx.scale(0.85, 0.85); bookIcon(0, 0); }],
      ['home', () => homeIcon(0, 2, '#ff8a6a', 0.78)], ['shop', () => shopIcon(0, -2, '#ffc23d', 0.78)], ['play', () => playIcon(4, 0, 36)], ['retry', () => retryIcon(0, 2, 40)],
      ['wifi', () => wifiIcon(0, -6, 0.9, '#8fc3ff')], ['cloud', () => cloudIcon(0, 0, 24, '#8fc3ff', 'check')], ['house', () => deviceIcon(0, 0, 26)], ['shield', () => shieldIcon(0, 0, 1)],
      ['album', () => albumIcon(0, 0, 1)], ['hanger', () => hangerIcon(0, 0, 1)]];
    [[48, 120, 1], [96, 360, 2]].forEach(([box, y0, s]) => {
      txt(box + ' units', 40, y0 - 50, 22, '#8a5a4a', 'left', 700);
      I.forEach(([n, f], i) => { const per = s === 1 ? 18 : 9, x = 70 + (i % per) * (s === 1 ? 64 : 128), y = y0 + Math.floor(i / per) * 128;
        if (s === 2 && i >= 9) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = 'rgba(201,139,106,.25)'; ctx.lineWidth = 1 / s; ctx.strokeRect(-24, -24, 48, 48); f(); ctx.restore();
        if (s === 1) txt(n, x, y + 42, 13, '#8a5a4a', 'center', 600); });
    });
    if (typeof glyph === 'function') { txt('button glyphs at one visual size (glyph())', 40, 750, 22, '#8a5a4a', 'left', 700);
      ['back', 'home', 'street', 'book', 'shop', 'pause', 'help', 'retry', 'gear', 'trophy', 'map', 'play', 'wifi'].forEach((id, i) => { const x = 70 + i * 86, y = 820;
        ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#c3a2f2'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); glyph(id, 0, 0, 30, '#c3a2f2'); ctx.restore(); }); }
    txt('corner buttons (drawn by drawHud)', 40, 570, 22, '#8a5a4a', 'left', 700);
    const ids = ['back', 'home', 'street', 'book', 'shop', 'pause', 'help', 'chefs', 'retryPractice', 'gear', 'board'];
    hudButtons = () => ids.map((id, i) => ({ id, x: 40 + i * 106, y: 610, w: 92, h: 92 }));
    try { drawHud(0); } finally { hudButtons = hb; }
  });
  PROF.list[PROF.cur].kids = ON; RS = rs; spriteCache.clear();
  return c.toDataURL('image/png');
})()`;
const browser = await chromium.launch();
const errors = [];
for (const size of sz.split(',')) {
  const [w, h, pad, dpr] = ALL[size];
  for (const variant of st.split(',')) {
    // name:query (e.g. a:icons=a) names the pictures and passes the query as it is
    const [style, font] = variant.split('+'), named = variant.includes(':'), tag = named ? variant.split(':')[0] : variant.replace('+', '-'),
      q = named ? variant.split(':')[1] : [['a', 'b', 'c'].includes(style) && 'btn=' + style, font && 'font=' + font].filter(Boolean).join('&');
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: dpr });
    page.on('pageerror', e => errors.push(`${tag} ${size}: ${e.message}`));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; Object.defineProperty(screen, 'orientation', { get: () => ({ type: 'landscape-primary', addEventListener() {} }) }); });
    await page.goto(base + (q ? '?' + q : ''));
    await page.waitForFunction(() => typeof myDeco === 'object' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '#saveStatus { display: none !important; }' });
    await page.evaluate(p => { if (p) { safeProbe.style.padding = p; resize(); } wnShow = false; spriteCache.clear(); bgCache.clear(); }, pad);
        await page.evaluate(HELPERS + SEED);
    for (const [name, js] of LIST) {
      if (only !== 'all' && !only.split(',').includes(name)) continue;
      await page.evaluate(HELPERS + js + '; draw();');
      await page.screenshot({ path: join(out, `${tag}-${name}-${size}.png`) });
    }
    if (size === sz.split(',')[0] && only === 'all') {
      const sheet = await page.evaluate(() => typeof roundBtn === 'function'); // the button sheet needs this pass's helpers
      for (const [kind, js] of [...(sheet ? [['sheet', SHEET]] : []), ['icons', ICONS]]) {
        const data = await page.evaluate(js.replace('__LABEL__', tag));
        await writeFile(join(out, `${tag}-${kind}.png`), Buffer.from(data.split(',')[1], 'base64'));
      }
    }
    await page.close();
  }
}
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
