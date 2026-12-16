// Order size rule: at most 3 things per customer, and every order fits its bubble at 80% size or more
// on the narrowest screen. usage: node tools/test/order-size.mjs index.html
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 625 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  const report = await page.evaluate(() => {
    const fails = [], fail = m => { if (fails.length < 12) fails.push(m); };
    let worst = 1, n = 0, twins = 0, critics = 0;
    const look = (c, where) => {
      n++; if (c.twin) twins++; if (c.critic) critics++;
      // The same sum bubbleLayout makes, at the narrowest screen (no extra width).
      const total = c.items.reduce((a, it) => a + orderWidth(it, P.g), 0), scale = Math.min(1, 166 / total);
      worst = Math.min(worst, scale);
      if (c.items.length > 3) fail(where + ': ' + c.items.length + ' items');
      if (scale < 0.8) fail(where + ': bubble at ' + Math.round(scale * 100) + '% ' + JSON.stringify(c.items));
      if (c.twin && JSON.stringify(c.items[0]) !== JSON.stringify(c.items[1])) fail(where + ': twins want different food');
    };
    for (const mode of ['relaxed', 'easy', 'normal', 'hard']) {
      save.mode = mode;
      // The first five shops and the eight Food Street kitchens.
      for (const shop of [...SHOP_LIST, ...Array.from({ length: 8 }, (_, i) => districtId(i))]) for (let i = 0; i < LEVEL_N; i++) {
        startAny(shop, i);
        P.queue.forEach((c, k) => look(c, mode + ' ' + shop + ' ' + (i + 1) + ' #' + k));
        // Regulars and golden guests change their order as they arrive.
        trans = null; screenName = 'play'; P.intro = false;
        for (let k = 0; k < 4 && P.spawned < P.queue.length; k++) { spawnCustomer(); }
        P.slots.forEach(c => c && look(c, mode + ' ' + shop + ' ' + (i + 1) + ' arrived'));
      }
    }
    // The daily challenge and Kitchen Clash's Big orders twist ask for more, and still fit.
    save.mode = 'hard';
    for (const shop of ['bakery', 'taco', 'district3', 'district6']) {
      startAny(shop, LEVEL_N - 1);
      const sp = { ...P.sp, i: 60, n: 30, maxItems: 4 };
      (P.g ? genCustomersG(sp) : genCustomers(sp)).forEach((c, k) => look(c, 'big ' + shop + ' #' + k));
    }
    return { fails, worst, n, twins, critics };
  });
  assert.deepEqual(report.fails, []);
  assert.deepEqual(errors, []);
  assert(report.twins > 0 && report.critics > 0, 'twins and critics were checked');
  console.log(`Order size passed: ${report.n} orders, at most 3 things, smallest bubble ${Math.round(report.worst * 100)}% (twins ${report.twins}, critics ${report.critics})`);
} finally { await browser.close(); }
