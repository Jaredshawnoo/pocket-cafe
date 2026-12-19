// node tools/test/scenes.mjs index.html
// Story scenes (zz_scenes.js): every scene's script is well formed (known cast, known emotes and actions, short
// bubbles that fit the speech box), every scene plays to its end by tapping, in Normal and with Reduce motion, on
// a tablet and a phone, drawing every frame with no errors; Skip marks scenes seen and ends at once; choices are saved
// and come back in the epilogue; reading again changes nothing in the save; the Recipe Book opens found pages only;
// the story map has the Recipe Book button; the after-win scenes follow the levels they come after.
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const url = pathToFileURL(resolve(process.argv[2] || 'index.html')).href;
const browser = await chromium.launch();
const errors = [];
try {
  for (const [w, h] of [[1000, 625], [812, 375]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true });
    page.on('pageerror', e => errors.push(w + ': ' + e.message));
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await page.goto(url);
    await page.waitForFunction("typeof playScenes==='function' && typeof navMain==='function'", null, { polling: 50 });
    const r = await page.evaluate(`(() => {
      const out = {}; wnShow = false;
      const step = (n = 30) => { for (let i = 0; i < n; i++) { T += .05; updateTrans(.05); updateFx(.05); screen().update?.(.05); } };
      const at = id => { trans = null; screenName = id; screen().enter?.(); step(2); };
      const tap = (x, y) => { screen().down({ s: { x, y }, s0: { x, y } }); step(8); };
      const draw = () => { screen().draw(); drawHud?.(0); };
      save.mode = 'normal'; delete save.story; save.tut = 2;
      // --- the script
      const bad = [], E = ['!', '?', 'heart', 'sweat', 'anger', 'dots', 'idea', 'zzz', 'note', 'sparkle'], A = ['hop', 'shake', 'droop', 'spin', 'fly', 'tumble'];
      const FX = ['confetti', 'hearts', 'sparkle', 'flour', 'rain', 'rainbow', 'pages'];
      ctx.font = '600 ' + TY.label + 'px ' + FONT; let words = 0, longest = 0;
      const lineOk = (id, who, text, opts, cast) => {
        if (who !== 'you' && who !== 'nar' && !SC_CAST[who]) bad.push(id + ' who ' + who);
        if (who !== 'you' && who !== 'nar' && !cast.includes(who)) bad.push(id + ' not on stage ' + who);
        const t = scText(text), n = t.split(' ').length; words += n; longest = Math.max(longest, n);
        if (n > 14) bad.push(id + ' long: ' + t);
        // it fits the speech box in three lines at most
        let lines = 1, cur = ''; for (const wd of t.split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tr).width > SC_BOX.w - 80 && cur) { lines++; cur = wd; } else cur = tr; }
        if (lines > 2) bad.push(id + ' lines ' + lines + ': ' + t);
        for (const o of String(opts || '').split(/\\s+/).filter(Boolean)) { const [k, a, b] = o.split(':');
          if (k === 'e' && !E.includes(a)) bad.push(id + ' emote ' + a);
          if (k === 'a' && !A.includes(a)) bad.push(id + ' action ' + a);
          if ((k === 'in' || k === 'out') && !cast.includes(a)) bad.push(id + ' ' + k + ' ' + a);
          if (k === 'fx' && !FX.includes(a)) bad.push(id + ' fx ' + a);
          if (k === 'sfx' && !sfx[a]) bad.push(id + ' sfx ' + a);
          if (!['e', 'ex', 'a', 'ax', 'in', 'out', 'fx', 'sfx', 'zoom', 'quake'].includes(k)) bad.push(id + ' option ' + o); }
      };
      for (const [id, sc] of Object.entries(SCENES)) {
        const cast = sc.cast.map(s => s.replace('+', '').split('@')[0]);
        cast.forEach(c => { if (c !== 'you' && !SC_CAST[c]) bad.push(id + ' cast ' + c); });
        if (!['street', 'sky', 'sunset'].includes(sc.bg) && !SHOPS[sc.bg] && sc.bg !== 'bakery') bad.push(id + ' bg ' + sc.bg);
        sc.lines.forEach(L => {
          if (Array.isArray(L)) lineOk(id, L[0], L[1], L[2], cast);
          else if (L.choice) { if (!SC_CB[L.choice]) bad.push(id + ' choice ' + L.choice); L.opts.forEach(o => lineOk(id, o[2][0], o[2][1], o[2][2], cast)); }
          else if (L.page != null) { if (!(L.page === 'crumble' || STORY[L.page])) bad.push(id + ' page ' + L.page); }
          else if (!L.panels && !L.banner && !L.photo) bad.push(id + ' line ' + JSON.stringify(L));
        });
      }
      // every chapter has its arrival and finale with its page; every after-win scene is for a level that has a next one
      STORY.forEach((C, c) => { if (!SCENES['a' + c]) bad.push('no a' + c); if (!SCENES['f' + c]?.lines.some(L => L.page === c)) bad.push('f' + c + ' page');
        if (SCENES['a' + c].title !== c) bad.push('a' + c + ' title'); if (SCENES['a' + c].bg !== C.shop) bad.push('a' + c + ' bg'); });
      Object.keys(SCENES).filter(id => id[0] === 'b').forEach(id => { const [c, l] = id.slice(1).split('.').map(Number); if (!STORY[c] || l >= STORY[c].levels.length - 1) bad.push(id + ' level'); });
      out.bad = bad.join(' | '); out.words = words; out.longest = longest; out.n = Object.keys(SCENES).length;
      // --- every scene plays to its end by tapping, drawing every frame (Normal, then Reduce motion)
      const playAll = () => { const fails = [];
        for (const id of Object.keys(SCENES)) { let ended = false; at('title'); playScenes([id], () => { ended = true; }); step(12);
          if (screenName !== 'scene') { fails.push(id + ' not shown'); continue; }
          for (let i = 0; i < 200 && !ended; i++) { if (SCN) { SCN.lt = 9; if (SCN.titleT >= 0) SCN.titleT = 1; if (SCN.line?.choice) { draw(); scPick(i % 2); draw(); continue; } } draw(); tap(500, 600); }
          if (!ended) fails.push(id + ' stuck at ' + SCN?.li); }
        return fails.join(','); };
      out.play = playAll();
      S().reduceMotion = true; out.playRm = playAll(); S().reduceMotion = false;
      out.seen = Object.keys(SCENES).every(scSeen);
      // --- Skip: ends at once and marks every queued scene seen
      delete save.story.sc; at('title'); let done = 0; playScenes(['a3', 'b3.0', 'f3'], () => { done++; }); step(30);
      const sk = hudButtons().find(b => b.id === 'scSkip'); out.skipBtn = !!sk && sk.x + sk.w <= W - safe.r;
      sk.tap(); step(4); out.skip = done + ':' + ['a3', 'b3.0', 'f3'].every(scSeen) + ':' + !scSeen('a4');
      // --- choices: saved, and the epilogue's lines follow them
      save.story.pick = { pro: 1, b4: 0, b8: 1 };
      out.cb = SCENES.end.lines.filter(L => Array.isArray(L) && /\\{cb/.test(L[1])).map(L => scText(L[1])).join(' / ');
      // --- reading again writes nothing
      const before = JSON.stringify(save); let back = 0; playScenes(scChapter(0), () => { back++; }, { reread: true }); step(12);
      out.rereadLabel = hudButtons().find(b => b.id === 'scSkip') ? 'ok' : 'none';
      for (let i = 0; i < 400 && !back; i++) { if (SCN) { SCN.lt = 9; if (SCN.titleT >= 0) SCN.titleT = 1; if (SCN.line?.choice) { scPick(SCN.line.opts.length - 1); continue; } } tap(500, 600); }
      // a choice made while reading again is kept, like any choice; nothing else changes
      const after = JSON.parse(JSON.stringify(save)); after.story.pick = JSON.parse(before).story.pick;
      out.reread = back + ':' + (JSON.stringify(after) === before);
      // --- the scene never reaches a level's guests or the kitchen's save (kitchenShot reads levelsOf)
      { const id = 'district4', had = id in (save.lv || {}); scShot(id); out.noLv = had || !(id in (save.lv || {})); }
      // --- the story map's Recipe Book button, and the Recipe Book
      storyUI.ch = -1; storyUI.reward = -1; storyUI.secret = false; at('story'); draw();
      const bk = hudButtons().find(b => b.id === 'book'); out.bookBtn = !!bk; bk.tap(); step(30); out.book = screenName; draw();
      delete save.story.got; delete save.story.lv;
      const t = screens.storybook.targets(); out.slots = t.length; t[0].fn(); out.lockedSel = RB.sel;
      STORY[0].levels.forEach((_, l) => storyS().lv['0.' + l] = 1); storyS().got = { 0: 1 }; t[0].fn(); RB.t = 1; draw();
      out.sel = RB.sel + ':' + screens.storybook.targets().map(q => q.id).join(',');
      const rd = screens.storybook.targets().find(q => q.id === 'rbRead'); rd.fn(); step(30); out.bookRead = screenName + ':' + SCN?.reread + ':' + SCN?.ids.join();
      scSkip(); step(30); out.bookBack = screenName; draw();
      hudButtons().find(b => b.id === 'back').tap(); out.cardClosed = RB.sel; hudButtons().find(b => b.id === 'back').tap(); step(30); out.bookOut = screenName;
      // --- the living map: a page flutters over the chapter you're on
      draw();
      return out;
    })()`);
    console.log(w, r);
    assert.equal(r.bad, '', r.bad);
    assert.ok(r.n >= 45, 'scenes ' + r.n);
    assert.ok(r.words >= 1400, 'a long story: ' + r.words + ' words');
    assert.equal(r.play, '', 'every scene plays to its end: ' + r.play);
    assert.equal(r.playRm, '', 'and with Reduce motion: ' + r.playRm);
    assert.ok(r.seen);
    assert.ok(r.skipBtn, 'Skip on screen');
    assert.equal(r.skip, '1:true:true', 'Skip ends at once and marks only the queued scenes seen');
    assert.ok(/brave|go!/i.test(r.cb.split(' / ')[0]) && /said hi/.test(r.cb) && /misty/.test(r.cb), r.cb);
    assert.equal(r.reread, '1:true', 'reading again writes nothing');
    assert.ok(r.noLv, 'a backdrop leaves save.lv as it was');
    assert.equal(r.bookBtn, true); assert.equal(r.book, 'storybook');
    assert.equal(r.slots, 10); assert.equal(r.lockedSel, -1, 'a page not found does not open');
    assert.equal(r.sel, '0:rbRead,rbOk');
    assert.equal(r.bookRead, 'scene:true:pro,a0,b0.0,b0.1,b0.2,f0');
    assert.equal(r.bookBack, 'storybook');
    assert.equal(r.cardClosed, -1); assert.equal(r.bookOut, 'story');
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log('scenes: ok');
} finally { await browser.close(); }
