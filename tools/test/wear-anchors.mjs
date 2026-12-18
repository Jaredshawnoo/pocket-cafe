// node tools/test/wear-anchors.mjs <html> <outdir> [animal=bear,...]
// The anchors debug sheet (docs/review/wear/anchors-debug.jpg): for each animal, its hatless chef, toque chef and three
// guest moods with their anchor points drawn on (each eye's centre and size, the cheeks, the hat seat and top, the grip,
// the feet), then glasses, sunglasses, the witch hat (the tallest) and the whisk on each, large and at the kitchen
// badge's size; the toque and hatless chefs drawn over each other and side by side in one card box (they must not jump);
// and a motion strip across a guest's mood changes (the pieces must move with the picture). Fails on any page error.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve, join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const [src = 'index.html', out = 'docs/review/wear', animals = 'bear'] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const SHEET = `((kinds) => {
  const cw = 230, ch = 300, lh = 26, top = 70, cols = 7, rowsPer = 5 + 1 + 2, W0 = cols * cw + 40;
  const H0 = top + kinds.length * (rowsPer * (ch + lh) + 60) + 20, k = 1.4;
  const c = document.createElement('canvas'); c.width = W0 * k; c.height = H0 * k;
  const g = c.getContext('2d'), rs = RS, sn = screenName; RS = k; screenName = '__wear'; spriteCache.clear(); S().reduceMotion = true; T = 10;
  const dot = (p, r, col) => { if (p) circ(p.x, p.y, r, null, 2, col); };
  const cross = (p, col) => { if (!p) return; line(p.x - 7, p.y, p.x + 7, p.y, 2.5, col); line(p.x, p.y - 7, p.x, p.y + 7, 2.5, col); };
  function anchors(H) {
    if (!H || !H.fit) return; const F = H.fit;
    line(F.sl.x, F.sl.y, F.sr.x, F.sr.y, 2.5, '#e020c0'); dot(F.tp, 3, '#e020c0');
    if (F.ey) for (const e of [F.ey.l, F.ey.r]) { circ(e.x, e.y, e.r, null, 2, '#e03030'); circ(e.x, e.y, 2.5, '#e03030', 0); }
    dot(F.kl, 6, '#ff60a0'); dot(F.kr, 6, '#ff60a0');
    if (H.layout === 'stand') { cross(F.gp, '#202020'); line(H.x - H.w * 0.6, H.base, H.x + H.w * 0.6, H.base, 2, '#20a040'); }
  }
  let row = 0;
  const cell = (i, label, draw) => { const x0 = 20 + (i % cols) * cw, y0 = top + row * (ch + lh) + ((i / cols) | 0) * (ch + lh);
    rr(x0 + 4, y0 + 4, cw - 8, ch - 8, 14); fs(i % 2 ? '#ffe7d6' : '#fff8f0', 1.5, '#ecd0bc'); txt(label, x0 + cw / 2, y0 + ch + 9, 13, '#6a4a3a', 'center', 700);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 + 4, y0 + 4, cw - 8, ch - 8); ctx.clip(); draw(x0, y0); ctx.restore(); };
  withCtx(g, () => {
    g.scale(k, k); g.fillStyle = '#fff3e8'; g.fillRect(0, 0, W0, H0);
    txt('Anchors: eyes (red), cheeks (pink), hat seat and top (magenta), grip (black), feet (green)', 24, 38, 24, '#ff5a7a', 'left', 700, true, '#8a3a2e');
    for (const kind of kinds) {
      const base = { ...lookOf({ kind }), hat: 'nohat' }, kd = KINDS.find(q => q.kind === kind);
      const pics = [['chefb (hatless)', 'chef', 'nohat'], ['chef (toque)', 'chef', 'toque'], ['guest happy', 'happy'], ['guest waiting', 'idle'], ['guest upset', 'sad']];
      const pieces = [['anchors', {}], ['glasses', { face: 'glasses' }], ['sunglasses', { face: 'shades' }], ['witch hat', { hat: 'witch' }], ['whisk', { held: 'whisk' }], ['badge: glasses', { face: 'glasses' }, 1], ['badge: witch', { hat: 'witch' }, 1]];
      for (const [pname, how, hat] of pics) {
        pieces.forEach(([iname, patch, badge], i) => cell(i, kind + ' ' + pname + ': ' + iname, (x0, y0) => {
          const cx = x0 + cw / 2, cy = y0 + ch / 2;
          if (how === 'chef') {
            if (hat === 'toque' && patch.hat) { txt('(toque only)', cx, cy, 13, '#b08070', 'center', 600); return; }
            const L = { ...base, hat, ...patch };
            if (badge) { circ(cx, cy, 34, '#ffffff', 4, '#3f8fd8'); chefFace({ kind, ...lookFields(L) }, cx, cy + 3, 24); return; }
            const r = 64, x = cx, y = y0 + 96; drawChefLook(L, x, y, r); if (i === 0) anchors(chPicHead(picChefCritter(L, {}), x, y, r));
          } else {
            const acc = patch.face || patch.hat || 'none';
            if (patch.held) { txt('(chefs only)', cx, cy, 13, '#b08070', 'center', 600); return; }
            const r = badge ? 24 : 62, cr = { kind, col: kd.cols[0], acc, mood: how, blink: 0, arr: 0, state: 'wait' };
            drawCritter(cr, cx, cy, r); if (i === 0) anchors(chPicHead(cr, cx, cy, r));
          }
        }));
        row++;
      }
      // the toque and hatless chefs: drawn over each other at the same place (eyes and feet must meet), then in one card box
      const L0 = { ...base, hat: 'nohat' }, L1 = { ...base, hat: 'toque' };
      cell(0, kind + ': hatless over toque', (x0, y0) => { const x = x0 + cw / 2, y = y0 + 96, r = 64; ctx.globalAlpha = 0.5; drawChefLook(L1, x, y, r); drawChefLook(L0, x, y, r); ctx.globalAlpha = 1;
        const H0 = chPicHead(picChefCritter(L0, {}), x, y, r), H1 = chPicHead(picChefCritter(L1, {}), x, y, r);
        for (const H of [H0, H1]) { line(x0 + 10, H.fit.ey.l.y, x0 + cw - 10, H.fit.ey.l.y, 1.5, '#e03030'); line(x0 + 10, H.base, x0 + cw - 10, H.base, 1.5, '#20a040'); } });
      ['nohat', 'toque', 'witch', 'beanie', 'crown', 'phones'].forEach((h, i) => cell(i + 1, kind + ' card: ' + h, (x0, y0) => {
        drawChefIn({ ...base, hat: h }, x0 + 20, y0 + 20, cw - 40, ch - 40);
        const B = wardRoom({ ...base, hat: h }), r = Math.min((cw - 40) / ((B.r - B.l) * 1.05), (ch - 40) / ((B.b - B.t) * 1.05)), Y = y0 + 20 + (ch - 40) / 2 - (B.t + B.b) / 2 * r;
        const H = chPicHead(picChefCritter({ ...base, hat: 'nohat' }, {}), 0, 0, 1);
        line(x0 + 10, Y + H.fit.ey.l.y * r, x0 + cw - 10, Y + H.fit.ey.l.y * r, 1.5, '#e03030'); line(x0 + 10, Y + H.base * r, x0 + cw - 10, Y + H.base * r, 1.5, '#20a040'); }));
      row++;
      // motion: a guest with glasses, then one in a witch hat, across happy -> waiting -> upset, with breathing and sway on
      S().reduceMotion = false;
      for (const [acc, rr0] of [['glasses', 0], ['witch', 1]]) {
        const cr = { kind, col: kd.cols[0], acc, mood: 'happy', blink: 0, arr: 2, state: 'wait' };
        for (let f = 0; f < 7; f++) cell(f, kind + ' ' + acc + ' frame ' + (f + 1), (x0, y0) => {
          T = 10 + f * 0.09; cr.mood = f < 2 ? 'happy' : f < 5 ? 'idle' : 'sad'; drawCritter(cr, x0 + cw / 2, y0 + ch / 2, 62); });
        row++;
      }
      S().reduceMotion = true; T = 10; row++;
    }
  });
  RS = rs; screenName = sn; spriteCache.clear();
  return c.toDataURL('image/jpeg', 0.86);
})`;
const browser = await chromium.launch(), errors = [];
const page = await browser.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 2 });
page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await page.goto(pathToFileURL(resolve(src)).href);
await page.waitForFunction(() => typeof drawChefIn === 'function' && Object.keys(ART).every(n => artOK(n))
  && Object.values(CH_PIC_ART).every(a => a.im.complete && a.im.naturalWidth), null, { polling: 50 });
await page.evaluate(() => document.fonts.ready);
const data = await page.evaluate(SHEET + `(${JSON.stringify(animals.split(','))})`);
await writeFile(join(out, 'anchors-debug.jpg'), Buffer.from(data.split(',')[1], 'base64'));
console.log('wrote anchors-debug');
await browser.close();
console.log('page errors', JSON.stringify(errors));
process.exit(errors.length ? 1 : 0);
