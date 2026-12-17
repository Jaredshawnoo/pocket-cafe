// node tools/test/memory.mjs index.html
// Older iPads give a page only so much canvas memory. 3x phones draw at full sharpness with a bigger budget. After a tour of all 13 shops and the menus, the
// drawing caches must stay within budget, and no screen may redraw its cache every frame (that would stutter).
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser = await chromium.launch();
try {
  // an older iPad (2x) and an iPhone 14 Pro Max (3x, the widest and sharpest screen)
  for (const [name, view, dpr] of [['iPad', { width: 1024, height: 768 }, 2], ['iPhone 14 Pro Max', { width: 932, height: 430 }, 3]]) {
  const page = await browser.newPage({ viewport: view, deviceScaleFactor: dpr });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  await page.waitForFunction(() => typeof ART !== 'undefined' && Object.keys(ART).every(n => artOK(n)), null, { polling: 50 });
  const r = await page.evaluate(() => {
    const px = m => { let n = 0; for (const c of m.values()) n += c.width * c.height; return n; };
    let made = 0; const make = document.createElement.bind(document);
    document.createElement = t => { if (t === 'canvas') made++; return make(t); };
    const steady = () => { for (let i = 0; i < 5; i++) frame(performance.now() + i * 16.7); made = 0; for (let i = 0; i < 20; i++) frame(performance.now() + i * 16.7); return made; };
    const thrash = []; wnShow = false; save.mode = 'normal';
    for (const s of ['bakery', ...SHOP_LIST.filter(s => s !== 'bakery'), ...TOWN_IDS]) {
      trans = null; startAny(s, 9); P.intro = false; screenName = 'play'; if (steady()) thrash.push(s);
    }
    for (const sc of ['map', 'title', 'shop', 'book', 'duo', 'town', 'studio', 'boutique', 'album', 'chefs']) {
      if (!screens[sc]) continue; trans = null; screenName = sc; try { screens[sc].enter && screens[sc].enter(); } catch (e) {}
      if (steady()) thrash.push(sc);
    }
    return { thrash, sprites: px(spriteCache), bgs: bgCache.size, budget: spriteBudget(), keep: BG_KEEP, dpr: DPR };
  });
  assert.deepEqual(r.thrash, [], 'screens that redraw their cache every frame');
  assert(r.sprites <= r.budget, 'small drawings over budget: ' + r.sprites);
  assert(r.bgs <= r.keep, 'too many backgrounds kept: ' + r.bgs);
  assert.equal(r.dpr, dpr, 'draws at the screen\'s own sharpness');
  assert.deepEqual(errors, []);
  console.log(`Memory passed on ${name} (${dpr}x): ${(r.sprites * 4 / 1e6).toFixed(0)} MB of drawings and ${r.bgs} backgrounds kept after all 13 shops and the menus, no screen redraws every frame`);
  await page.close();
  }
} finally { await browser.close(); }
