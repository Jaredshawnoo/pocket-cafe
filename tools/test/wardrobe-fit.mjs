// Run with node tools/test/wardrobe-fit.mjs [index.html] after building the site.
// Exercise the final canvas as well as the fit points. A missing drawing can
// have valid coordinates, and an off-centre pair of glasses can still draw.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2] || 'index.html')).href);
  await page.waitForFunction(() => wardPicKey() === 'p|', null, { polling: 50 });
  const result = await page.evaluate(() => {
    S().reduceMotion = true;
    T = 0;
    screenName = '__wear';
    const cv = document.createElement('canvas');
    cv.width = 220;
    cv.height = 292;
    const g = cv.getContext('2d', { willReadFrequently: true });
    const failures = [];
    const retired = ['phones','daisyphones','earmuffs','cherrymuffs'];
    for (const id of retired) {
      const legacy = lookOf({kind:'fox', wh:id, hat:4, wf:'pinkspecs', wi:'bao'});
      if (WARD_BY[id] || PAINT.items[id] || STUDIO_ART[id] || PAINT_ART[id] ||
          PIC_ACC[id] || WARDROBE.includes(id) || ACCS.includes(id) ||
          legacy.hat !== 'nohat' || legacy.face !== 'pinkspecs' || legacy.held !== 'bao' ||
          wardList({ward:[id,'headband']}).join() !== 'headband') {
        failures.push('Retired item ' + id + ' should be ignored without affecting other cosmetics');
      }
    }
    let chefs = 0, guests = 0, layers = 0, hats = 0, pairs = 0;
    function capture(draw) {
      g.clearRect(0, 0, cv.width, cv.height);
      withCtx(g, draw);
      return new Uint32Array(g.getImageData(0, 0, cv.width, cv.height).data.buffer);
    }
    function check(H, id, baseline, pixels, card) {
      const name = H.picture + '/' + id;
      const P = paintPlace(H, id);
      if (!PAINT.poses[H.picture] || !H.fit.unit || !P || !P.m.every(Number.isFinite)) {
        failures.push(name + ' missing fit');
        return;
      }
      function anchor([x, y], point) {
        const [a, b, c, d, e, f] = P.m;
        const dx = a*x*P.A.w + c*y*P.A.h + e - point.x;
        const dy = b*x*P.A.w + d*y*P.A.h + f - point.y;
        if (!(Math.hypot(dx, dy) < 0.1)) failures.push(name + ' missed anchor');
      }
      if (P.sp?.span) {
        const [l,r] = studioGrips(H);
        anchor(P.sp.a, {x:(l.x+r.x)/2,y:(l.y+r.y)/2});
      } else if (P.sp?.by === 'grip') anchor(P.sp.a, H.fit.gp);
      if (P.sp?.by === 'eyes') anchor(PAINT_LENS[id][0], H.fit.ey.l);
      if (P.sp?.by === 'eye' || P.sp?.by === 'eyes') anchor(PAINT_LENS[id].at(-1), H.fit.ey.r);
      let changed = 0;
      for (let i = 0; i < pixels.length; i++) {
        if (pixels[i] !== baseline[i]) changed++;
        if (card && pixels[i] && (i%220 < 20 || i%220 >= 200 || i < 20*220 || i >= 272*220)) {
          failures.push(name + ' outside card');
          break;
        }
      }
      if (changed < 4) failures.push(name + ' invisible');
    }
    // Leave room for the tip of the bill beyond the far temple.
    function checkBills(look) {
      const pose = { stand:true }, x = 89, y = 160, radius = 69;
      const H = chPicHead(picChefCritter(look, pose), x, y, radius);
      const portrait = hat => capture(() => drawChefLook({ ...look, hat }, x, y, radius, pose));
      const bare = portrait('nohat');
      const plain = portrait('cap');
      for (const id of ['cap','starcap','visor','citrusvisor']) {
        const pixels = id === 'cap' ? plain : portrait(id);
        let tip = -1, star = 0;
        for (let i = 0; i < pixels.length; i++) {
          if (pixels[i] === bare[i] || (pixels[i] >>> 24) < 180) continue;
          tip = Math.max(tip,i%cv.width);
          if (id === 'starcap' && pixels[i] !== plain[i]) star++;
        }
        const name = look.kind + '/' + id;
        if (tip < H.fit.temples[1]+.05*H.w) failures.push(name + ' short bill ' + [tip,H.fit.temples[1],H.w]);
        if (tip === cv.width-1) failures.push(name + ' exceeds test canvas');
        if (id === 'starcap' && star < 60) failures.push(name + ' hidden star ' + star);
      }
    }
    // Drawing the slightly translucent fur over cloth changes its tint.
    function sameFur(before,after) {
      return [0,8,16].every(s=>Math.abs(((before>>>s)&255)-((after>>>s)&255))<10);
    }
    // Check the visible fabric and the parts that should disappear
    // behind the near ear, in the same pose.
    function checkToque(H, piece, dressed, bare) {
      const name = H.picture + '/toque';
      const [a,b,c,d,e,f] = paintPlace(H,'toque').m;
      const width = 128*Math.hypot(a,b), height = 166*Math.hypot(c,d);
      if (width < .37*H.w || width > .66*H.w) failures.push(name + ' cuff width');
      if (height < width*.83 || height > width*1.48) failures.push(name + ' height');
      const ears=['bear','panda','bunny','cat','fox'].includes(wearKind(H.picture));
      const xs=ears ? [0,20,38,55] : [-55,-38,-20,0,20,38,55];
      const cuff = xs.map(x => [x,-26+.002*(x-10)**2]);
      for (const [x,y] of [...cuff, [ears?-28:-68,-91], [0,-123], [68,-91]]) {
        const i = Math.floor(b*x+d*y+f)*cv.width + Math.floor(a*x+c*y+e);
        if ((piece[i] >>> 24) < 250 || piece[i] !== dressed[i]) {
          failures.push(name + ' fabric interrupted at ' + [x,y]);
        }
      }
      if (ears) {
        const overlap = [0,0];
        for (let i=0; i<bare.length; i++) {
          if ((piece[i]>>>24)<250 || (bare[i]>>>24)<250 || piece[i]===bare[i]) continue;
          if (sameFur(bare[i],dressed[i])) {
            overlap[i%cv.width>e ? 1 : 0]++;
          }
        }
        if (overlap[0]<12) failures.push(name+' missing ear overlap '+overlap);
      }
      const clip = clipOn(H,'toque');
      const dx = clip.x-e, dy = clip.y-f, det = a*d-b*c;
      if (!g.isPointInPath(TOQUE_CUFF,(d*dx-c*dy)/det,(a*dy-b*dx)/det)) {
        failures.push(name + ' clip outside cuff');
      }
      // The centre can be on fabric while one loop of the bow covers
      // the ear. Check both loops against the fully layered portrait.
      const bow=paintPlace(H,'gingham','toque');
      for (const side of [-1,1]) {
        const offset=side*.34*bow.A.w;
        const x=Math.floor(clip.x+offset*bow.m[0]);
        const y=Math.floor(clip.y+offset*bow.m[1]);
        const i=y*cv.width+x;
        if ((piece[i]>>>24)<250 || piece[i]!==dressed[i]) failures.push(name+' bow off fabric '+side);
      }
    }
    // Full portrait and hat alone, using exactly the same scale and
    // origin. Test visible pixels, since a transparent brim can have a
    // bounding box touching the head while its fabric floats above it.
    function checkHeadwear(look) {
      // Leave enough headroom for the top of the frog's chef hat.
      const pose = { stand:true }, x = 110, y = 252, radius = 96;
      const H = chPicHead(picChefCritter(look, pose), x, y, radius);
      const portrait = hat => capture(() => drawChefLook({ ...look, hat }, x, y, radius, pose));
      const bare = portrait('nohat');
      const profile = STUDIO_HEADS[look.kind];
      const scale = H.img.w/CHAR_SRC[H.picture][0];
      const irises = profile.eyes.map(([l,t,r,b]) => ({
        x:H.img.ox+(l+r)*scale/2, y:H.img.oy+(t+b)*scale/2,
        rx:((r-l)/2+3)*scale, ry:((b-t)/2+3)*scale
      }));
      for (const {id,slot} of WARD) {
        if (slot !== 'hat' || id === 'nohat') continue;
        const piece = capture(() => {
          picPiecesBack({ ...look, hat:id }, H, pose);
          paintDraw(H,id);
        });
        const dressed = portrait(id);
        const name = look.kind + '/' + id;
        if (id === 'toque') checkToque(H,piece,dressed,bare);
        if (STUDIO_PIN[id] || STUDIO_PATTERNS[id] || STUDIO_BANDS.has(id)) {
          // A clip must land on visible fabric, including mirrored hats.
          const pin = clipOn(H,id);
          const i = Math.floor(pin.y)*cv.width+Math.floor(pin.x);
          if ((piece[i]>>>24)<225 || dressed[i]===bare[i]) failures.push(name+' pin misses fabric');
        }
        if (profile.ears && id!=='toque') {
          const closed = ['cap','starcap','beret','beanie','santa','nightcap','piratebandana',
            'berrywrap','heartwrap','berryberet','lilycap','hollyhat','starnight',
            'sunhat','sunflowerhat','witch','starwitch'].includes(id);
          // Compare the exposed area above each temple with the hat on
          // transparent canvas. Neither ear should reappear through the
          // fabric or stick up beyond it. Open styles retain both ears.
          const {tp}=H.fit, slope=Math.tan(profile.tilt);
          const count=[0,0];
          for (let i=0;i<bare.length;i++) {
            if ((bare[i]>>>24)<245) continue;
            const dx=i%cv.width-tp.x, dy=Math.floor(i/cv.width)-tp.y;
            if (dy-dx*slope>(profile.dome-4)*scale) continue;
            if (closed && (piece[i]>>>24)>248 && !sameFur(piece[i],dressed[i])) {
              failures.push(name+' ear cuts through fabric'); break;
            }
            if ((piece[i]>>>24)<5 && (dressed[i]>>>24)>220) count[dx<0?0:1]++;
          }
          if (closed && count.some(v=>v>0)) failures.push(name+' exposed ears '+count);
          if (['crown','headband','visor'].includes(id) && count.some(v=>v<5)) failures.push(name+' missing ears '+count);
        }
        let contact = 0;
        for (let i = 0; i < piece.length; i++) {
          if ((bare[i] >>> 24) > 160 && (piece[i] >>> 24) > 160) contact++;
        }
        if (contact < 8) failures.push(name + ' floating');
        // Check the actual front layer above the left eye, the centre
        // and the right eye. A corner touching one ear is insufficient.
        if ((studioFullBrim(id) || STUDIO_BANDS.has(id)) && id!=='toque') {
          const front=capture(()=>paintDraw(H,id));
          if (WIDE_BRIM[id]) {
            // Look at pixels belonging only to the underside. The face
            // hides the middle, leaving a visible return at each temple.
            const sides=[0,0];
            let hidden=0;
            for (let i=0;i<piece.length;i++) {
              if ((piece[i]>>>24)<245 || (front[i]>>>24)>5) continue;
              const offset=(i%cv.width-H.x)/H.w;
              if (Math.abs(offset)<.2 && sameFur(bare[i],dressed[i])) hidden++;
              if (Math.abs(offset)>.36 && sameFur(piece[i],dressed[i])) sides[+(offset>0)]++;
            }
            if (hidden<20 || sides.some(n=>n<6)) failures.push(name+' missing brim depth '+[hidden,...sides]);
            // The front edge needs extra clearance for frames. A back
            // layer can be visible beside the eye on a turned face.
            for (const eye of irises) {
              const rx=eye.rx+7*scale, ry=eye.ry+7*scale;
              let overlap=0;
              for (let v=Math.floor(eye.y-ry);v<eye.y;v++) {
                for (let u=Math.floor(eye.x-rx);u<=eye.x+rx;u++) {
                  if (Math.hypot((u+.5-eye.x)/rx,(v+.5-eye.y)/ry)>1) continue;
                  if ((front[v*cv.width+u]>>>24)>128) overlap++;
                }
              }
              if (overlap) failures.push(name+' brim crowds glasses '+overlap);
            }
          }
          for (const offset of [-.23,0,.23]) {
            const col=Math.round(H.fit.tp.x+offset*H.w);
            let overlap=0;
            for (let i=col;i<front.length;i+=cv.width) {
              if ((bare[i]>>>24)>180 && (front[i]>>>24)>180) overlap++;
            }
            if (overlap<2) failures.push(name+' brim misses forehead at '+offset);
          }
        }
        // Check clips on every chef, even when stacked with hats.
        const clipped = WARD.filter(q=>q.slot==='clip').map(({id:clip})=>
          capture(()=>drawChefLook({...look,hat:id,clip},x,y,radius,pose)));
        // Test a little extra space around the scan so the fabric
        // cannot sit directly on an iris, even with a clip attached.
        for (const eye of [...irises,H.fit.ey.l,H.fit.ey.r]) {
          const rx=eye.rx ?? eye.r*.86, ry=eye.ry ?? eye.r*.86;
          let obscured = 0;
          for (let v = Math.floor(eye.y-ry); v <= eye.y+ry; v++) {
            for (let u = Math.floor(eye.x-rx); u <= eye.x+rx; u++) {
              if (Math.hypot((u+.5-eye.x)/rx,(v+.5-eye.y)/ry)>1) continue;
              const i = v*cv.width+u;
              // Allow small antialiasing differences along the edges.
              const before = bare[i], after = dressed[i];
              if (clipped.some(p=>!sameFur(after,p[i]))) obscured++;
              if ([0, 8, 16].some(shift => Math.abs(((before >>> shift) & 255) - ((after >>> shift) & 255)) > 12)) obscured++;
            }
          }
          if (obscured) failures.push(name + ' covers ' + obscured + ' eye pixels');
        }
        hats++;
      }
    }
    // A changed pixel can be a shadow or a moved prop. Instead, compare
    // the opaque interior of each pin/sticker with the final outfit.
    function checkPairs(look) {
      const pose={stand:true}, x=110, y=154, r=74;
      const H=chPicHead(picChefCritter(look,pose),x,y,r);
      const ids=slot=>WARD.filter(it=>it.slot===slot && it.id!==WARD_BARE[slot] && PAINT.items[it.id]).map(it=>it.id); // (the painted pieces; the Story pieces are drawn in code)
      for (const [slot,other] of [['neck','held'],['cheek','face']]) {
        for (const id of ids(slot)) for (const accessory of ids(other)) {
          const L={...look,[slot]:id,[other]:accessory};
          const single=capture(()=>paintDraw(H,id,null,L));
          const full=capture(()=>drawChefLook(L,x,y,r,pose));
          let solid=0, visible=0;
          for (let i=0;i<single.length;i++) {
            if ((single[i]>>>24)<244) continue;
            solid++;
            if (sameFur(single[i],full[i])) visible++;
          }
          const name=[look.kind,id,accessory].join('/');
          if (solid<12 || visible<solid*.96) failures.push(name+' visible '+visible+'/'+solid);
          if (id==='bowtie' && PAINT.items[accessory].span) {
            const [l,r]=studioGrips(H);
            const {m,A,sp}=paintPlace(H,accessory,null,L);
            const dx=m[0]*sp.a[0]*A.w+m[2]*sp.a[1]*A.h+m[4]-(l.x+r.x)/2;
            const dy=m[1]*sp.a[0]*A.w+m[3]*sp.a[1]*A.h+m[5]-(l.y+r.y)/2;
            if (Math.hypot(dx,dy)>.1) failures.push(name+' lost grip');
          }
          pairs++;
        }
      }
    }
    for (const { kind } of KINDS) {
      const L = { ...lookOf({ kind }), ...WARD_BARE };
      const H = chPicHead(picChefCritter(L, { stand: true }), 0, 0, 120);
      function chef(look, width=180, height=252, frame={}) {
        const pixels = capture(() => Object.assign(frame,drawChefIn(look,110-width/2,146-height/2,width,height)));
        let l=220, r=0, t=292, b=0;
        for (let i=0; i<pixels.length; i++) {
          if ((pixels[i] >>> 24) < 60) continue;
          const x=i%220, y=Math.floor(i/220);
          l=Math.min(l,x); r=Math.max(r,x+1);
          t=Math.min(t,y); b=y+1;
        }
        if (r<=l || Math.abs(l+r-220)>4 || Math.abs(t+b-292)>4 ||
            r-l>=width || b-t>=height) {
          failures.push(kind+'/'+look.hat+'/'+look.held+' off centre or clipped '+[l,t,r,b]);
        }
        return pixels;
      }
      const bare = chef(L);
      chef({...L,hat:'witch',held:'balloon'},180,120);
      chef({...L,hat:'toque',held:'balloon'});
      checkHeadwear(L);
      checkBills(L);
      checkPairs(L);
      for (const { id, slot } of WARD) {
        if (slot === 'card' || slot === 'blush' || id === WARD_BARE[slot] || !PAINT.items[id]) continue; // (the Story pieces are drawn in code from the fit points)
        check(H, id, bare, chef({ ...L, [slot]: id }), true);
        chefs++;
      }
      // Remove one layer at a time. A clip or a medal can vanish behind
      // another piece even when every single-item preview is correct.
      const outfits = [
        {hat:'beanie', clip:'beeclip', face:'glasses', cheek:'heartcheek', neck:'medal', held:'cocoa', blush:'blushLilac'},
        {hat:'toque', clip:'gingham', face:'goldspecs', cheek:'starcheek', neck:'bowtie', held:'whisk', blush:'blushPeach'},
        {hat:'headband', clip:'pearlclip', face:'pinkspecs', cheek:'heartcheek', neck:'platmedal', held:'bao', blush:'blushCoral'}
      ];
      for (const outfit of outfits) {
        const look = { ...L, ...outfit };
        // Hold the camera still so reframing alone cannot pass a visibility check.
        const frame = {}, full = chef(look,180,252,frame);
        for (const [slot,id] of Object.entries(outfit)) {
          const without = capture(() => drawChefLook({ ...look, [slot]:WARD_BARE[slot] },
            frame.x,frame.y,frame.r,{stand:true}));
          const changed = full.reduce((n,v,i) => n + (v !== without[i]), 0);
          if (changed < 4) failures.push(kind + '/' + id + ' hidden in mixed look');
          layers++;
        }
      }
      for (const mood of ['happy', 'idle', 'sad']) {
        const c = { kind, mood, arr: 0, state: 'wait' };
        const guest = acc => capture(() => drawCritter({ ...c, acc }, 110, 150, 67));
        const plain = guest('none');
        for (const [acc, [, id]] of Object.entries(PIC_ACC)) {
          const head=chPicHead(c,110,150,67), dressed=guest(acc);
          check(head,id,plain,dressed,false);
          if (STUDIO_PATTERNS[id]) {
            for (const eye of [head.fit.ey.l, head.fit.ey.r]) {
              let covered=0;
              const r=eye.r*.7;
              for (let y=Math.floor(eye.y-r);y<=eye.y+r;y++) {
                for (let x=Math.floor(eye.x-r);x<=eye.x+r;x++) {
                  if (Math.hypot(x-eye.x,y-eye.y)>r) continue;
                  const i=y*cv.width+x;
                  if (!sameFur(dressed[i],plain[i])) covered++;
                }
              }
              if (covered) failures.push(head.picture+'/'+id+' obscures guest eye '+covered);
            }
          }
          guests++;
        }
      }
    }
    return { chefs, guests, layers, hats, pairs, failures };
  });
  errors.push(...result.failures);
  if (errors.length) throw Error(errors.length + ' failures\n' + errors.slice(0, 25).join('\n'));
  console.log('Wardrobe fit passed for',result.chefs,'chef and',result.guests,'guest try-ons,',result.layers,'mixed layers,',result.hats,'hat fits and',result.pairs,'accessory pairs.');
} finally {
  await browser.close();
}
