// node tools/test/char-overlay.mjs <outdir>  (run from the repo root with a-chefs.png and b-customers.png from docs/review/figma-characters on claude/stoic-johnson-ab6mit copied there)
// The game's lineups drawn at the concept sheets' positions and height, over the sheet at 30% (and beside it).
import { chromium } from 'playwright'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { writeFile, readFile } from 'node:fs/promises';
const [out] = process.argv.slice(2);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 932, height: 430 }, deviceScaleFactor: 1 });
await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
await p.goto(pathToFileURL(resolve('index.html')).href + '?chars=b3');
await p.waitForFunction(() => typeof drawCritter === 'function' && Object.keys(ART).every(n => artOK(n))); await p.evaluate(() => document.fonts.ready);
const sheets = {}; for (const n of ['a-chefs', 'b-customers']) sheets[n] = 'data:image/png;base64,' + (await readFile(n + '.png')).toString('base64');
const res = await p.evaluate(async (sheets) => {
  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const A = await load(sheets['a-chefs']), B = await load(sheets['b-customers']);
  const draw = (img, list, mode) => { const c = document.createElement('canvas'); c.width = 1536; c.height = 1024; const g = c.getContext('2d'), rs = RS; RS = 1; S().reduceMotion = true; T = 10; LOOK = { x: 768, y: 1400 };
    withCtx(g, () => { g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, 1536, 1024); if (mode === 'over') { g.globalAlpha = 0.3; g.drawImage(img, 0, 0, 1536, 1024); g.globalAlpha = 1; }
      list.forEach(([kind, col, x, top, feet, extra], i) => { const r = (feet - top) / 2.45; drawCritter({ kind, col, acc: 'none', mood: 'calm', blink: 0, arr: i, full: true, ...extra }, x, top + r, r); }); });
    RS = rs; return c.toDataURL('image/png'); };
  // [kind, fur, centre x, top of the head (under the hat and ears), feet] measured on the sheets
  const chefs = [['bunny', '#fff3f6', 168, 296, 808, { acc: 'chefhat', outfit: { type: 'chef', tint: '#e4505e' } }], ['panda', '#ffffff', 470, 262, 808, { acc: 'chefhat', outfit: { type: 'chef', tint: '#4a7ad8' } }],
    ['bear', '#c8915f', 772, 258, 808, { acc: 'chefhat', outfit: { type: 'chef', tint: '#4aa84a' } }], ['chick', '#ffd84d', 1075, 300, 808, { acc: 'chefhat', outfit: { type: 'chef', tint: '#f08a2a' } }],
    ['fox', '#ff9a4a', 1360, 292, 808, { acc: 'chefhat', outfit: { type: 'chef', tint: '#9a6ad0' } }]];
  const cust = [['cat', '#b8b4b4', 168, 285, 712], ['frog', '#8ad47a', 420, 340, 712], ['penguin', '#4a5068', 652, 315, 712], ['hedgehog', '#c99a6b', 880, 330, 712], ['dog', '#f2c48a', 1140, 312, 712], ['cloud', '#f6f3ff', 1370, 355, 712]];
  return { aOver: draw(A, chefs, 'over'), aOnly: draw(A, chefs), bOver: draw(B, cust, 'over'), bOnly: draw(B, cust) };
}, sheets);
for (const [k, v] of Object.entries(res)) await writeFile(`${out}/ov-${k}.png`, Buffer.from(v.split(',')[1], 'base64'));
await b.close();
