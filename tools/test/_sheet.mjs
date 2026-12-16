import { chromium } from 'playwright'; import fs from 'fs';
const [,, html, js, out] = process.argv;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1000, height: 625 }, deviceScaleFactor: 2 });
const errs=[]; pg.on('pageerror', e => errs.push(e.message));
await pg.goto('file://' + html); await pg.waitForTimeout(800);
await pg.evaluate(src => { wnShow = false; trans = null; screenName = 'town'; (0,eval)(src);
  window.__sheet = () => {
    ctx.setTransform(RS,0,0,RS,OX*DPR,OY*DPR);
    ctx.fillStyle = vgrad(0, 625, '#8fd6ff', '#e8f8ff'); ctx.fillRect(-50,-50,1100,800);
    const rows = [['A  Sticker', (d,x,c)=>stickerOf(d,x,0,1.25)], ['B  Chunky tile', (d,x,c)=>tileOf(d,x,0,1.1,c)], ['C  Cream badge', (d,x,c)=>badgeOf(d,x,0,1.15,c)]];
    rows.forEach(([name, f], r) => { const y = 120 + r * 190; ctx.save(); ctx.translate(0, y);
      txt(name, 40, -78, 30, '#4a2a22', 'left', 700);
      const sets = r === 0 ? [cotHome, cotBook, cotBag] : r === 1 ? [glyphHome, glyphBook, glyphBag] : [cotHome, cotBook, cotBag];
      [[sets[0],'#ff8a6a','Home'],[sets[1],'#b18cf0','Book'],[sets[2],'#ffc23d','Shop']].forEach(([d,c,l],i) => { f(d, 330+i*220, c); txt(l, 330+i*220, 80, 20, '#6a4a3a','center',600); });
      ctx.restore(); });
  };
  const draw = screens.town.draw; screens.town.draw = () => { window.__sheet(); }; hudButtons = () => [];
}, fs.readFileSync(js,'utf8'));
await pg.waitForTimeout(500); await pg.screenshot({ path: out }); console.log('errors', JSON.stringify(errs)); await b.close();
