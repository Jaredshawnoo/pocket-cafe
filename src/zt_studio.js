/* The chef studio. One shop ID per accessory. The base sprite, its face
   measurements and its two grips change together when the player changes kind.
   Guest hats use the same patterns with separate landmarks for each mood. */
/*STUDIO*/
// The metal and fabric variants share the same pattern and attachment
// points. Their finish is drawn at display resolution.
PAINT.items.goldspecs = PAINT.items.glasses;
PAINT_LENS.goldspecs = PAINT_LENS.glasses;
PAINT.items.gingham = { by:'clip', a:[.5,.5], w:.28 };
for (const [kind, shape] of Object.entries(STUDIO.chefs)) {
  const id = 'chefb-' + kind, [w,h] = CHAR_SRC[id] = STUDIO_SRC[id];
  const [cx,width,chin] = shape.head, [lx,ly,rx,ry,,cy] = PAINT.poses[id];
  const eye = (ly+ry)*w/480, top = cy*w/240;
  const [gx,gy] = shape.paws[1];
  // picPlace also uses these anchors outside the wardrobe, e.g. the title
  // and kitchen badges. wardrobeFit supplies the more detailed landmarks.
  Object.assign(CHAR_ANCH[id], {
    hx:cx/w, hy:(top+chin)/(2*h), hw:width/w, top:top/h, chin:chin/h,
    foot:1, handx:gx/w, handy:gy/h, eye:eye/h, elx:lx/240, erx:rx/240,
    ew:(rx-lx)/600, ey:[lx/240,ly*w/(240*h),.08,rx/240,ry*w/(240*h),.075]
  });
}

// All hats use a point on their actual lower edge. Seat that point
// against the forehead, independently of the amount of fabric above it.
// Distances are measured down from the crown, in native portrait pixels.
// The centre of a brim and the feet of a tiara sit at different heights.
// Generated from the actual portrait by tools/scan_heads.py. The chef
// hat keeps its separately approved cuff and ear contours.
const STUDIO_HEADS = STUDIO.heads;
// Distances are cached in portrait pixels, so one calculation covers
// the wardrobe, the card and a tiny badge regardless of canvas scale.
const STUDIO_CLEARANCE = new Map();
function studioClearEyes(H,id,m,A) {
  const hem=STUDIO.hems[id];
  if (!hem) return;
  const key=H.picture+'/'+id, I=H.img, u=I.w/CHAR_SRC[H.picture][0];
  if (!STUDIO_CLEARANCE.has(key)) {
    const {eyes}=STUDIO_HEADS[wearKind(H.picture)];
    const [a,b,c,d,e,f]=m;
    let lift=0;
    for (let i=0;i<hem.length;i++) {
      if (!hem[i]) continue;
      const x=(i+.5)*A.w/hem.length, y=hem[i]*A.h;
      const X=(e-I.ox+a*x+c*y)/u, Y=(f-I.oy+b*x+d*y)/u;
      for (const [l,t,r,bot] of eyes) {
        const dx=(X-(l+r)/2)/((r-l)/2+10);
        if (Math.abs(dx)>1) continue;
        const upper=(t+bot)/2-((bot-t)/2+12)*Math.sqrt(1-dx*dx);
        lift=Math.max(lift,Y-upper);
      }
    }
    STUDIO_CLEARANCE.set(key,lift);
  }
  m[5]-=STUDIO_CLEARANCE.get(key)*u;
}

// Back of the folded band, under the portrait. Only the short returns
// outside the temples should remain visible after drawing the front.
function studioBandBack(H,id,placement) {
  const type=STUDIO_PATTERNS[id];
  if (!type || type==='chef') return;
  const {m}=placement || studioPattern(H,wearKind(H.picture),id);
  ctx.save();
  ctx.transform(...m);
  if (type==='brim') {
    const sun=id==='sunhat' || id==='sunflowerhat';
    const lining=ctx.createLinearGradient(0,0,0,43);
    lining.addColorStop(0,sun?'#985020':'#331942');
    lining.addColorStop(1,sun?'#f7b347':'#70488a');
    ctx.fillStyle=lining;
    ctx.strokeStyle=sun?'#8e481d':'#482548';
    ctx.lineWidth=3.4;
    ctx.fill(WIDE_BRIM[id].back);
    ctx.stroke(WIDE_BRIM[id].back);
    ctx.restore();
    return;
  }
  ctx.fillStyle=type==='knit' ? '#334a8b' : type==='stocking' ?
    '#c79680' : id==='citrusvisor' ? '#53782f' : '#932b3e';
  ctx.strokeStyle='#653527';
  ctx.lineWidth=2.6;
  ctx.fill(STUDIO_BACK_RIM);
  ctx.stroke(STUDIO_BACK_RIM);
  ctx.restore();
}
const STUDIO_BACK_RIM=new Path2D('M-98 1 C-99 36 94 18 98 -9 L96 9 C54 35 -84 43 -98 22Z');

// Cast a narrow shadow from the actual silhouette of a painted hat.
// Clip it to the scanned head rather than darkening the card behind it.
const STUDIO_SHADOWS=new Map();
function studioContact(H,id,P) {
  const kind=wearKind(H.picture), profile=STUDIO_HEADS[kind];
  const brim=WIDE_BRIM[id];
  if (!brim && !STUDIO_SHADOWS.has(id)) {
    const canvas=document.createElement('canvas');
    canvas.width=P.A.w; canvas.height=P.A.h;
    const g=canvas.getContext('2d');
    g.drawImage(P.A.im,0,0);
    g.globalCompositeOperation='source-in';
    g.fillStyle='#733517';
    g.fillRect(0,0,canvas.width,canvas.height);
    STUDIO_SHADOWS.set(id,canvas);
  }
  if (!profile.clip) {
    const p=new Path2D(), points=profile.contour;
    for (const [x,y] of points) p.lineTo(x,y);
    const base=Math.max(...profile.eyes.map(box=>box[3]));
    p.lineTo(points.at(-1)[0],base); p.lineTo(points[0][0],base); p.closePath();
    profile.clip=p;
  }
  const I=H.img, u=I.w/CHAR_SRC[H.picture][0];
  ctx.save();
  const stage=ctx.getTransform();
  ctx.translate(I.ox,I.oy);
  ctx.scale(u,u);
  ctx.clip(profile.clip);
  const tuck=studioTuck(kind,id);
  if (tuck) ctx.clip(tuck.mask);
  ctx.setTransform(stage);
  ctx.translate(u,(brim ? 7 : 4)*u);
  ctx.transform(...P.m);
  ctx.globalAlpha*=brim ? .22 : .18;
  if (brim) {
    ctx.fillStyle='#733517';
    ctx.fill(brim.front);
  } else ctx.drawImage(STUDIO_SHADOWS.get(id),0,0);
  ctx.restore();
}
// Fractional x,y of the contact point in each sprite. Shapes with knots,
// projecting peaks and pom-poms have asymmetric outlines.
const STUDIO_RIMS = {
  berryberet:[.50,.77], lilycap:[.50,.80],
  hollyhat:[.56,.70], starnight:[.56,.57],
  piratebandana:[.625,.59], berrywrap:[.635,.60], heartwrap:[.625,.54],
  goggles:[.5,.67],
  crown:[.5,.90], starcrown:[.5,.78], tiara:[.5,.86], heartcrown:[.5,.83],
  rainbowtiara:[.5,.76], partyhat:[.5,.98], flowercrown:[.5,.46], rosecrown:[.5,.57]
};
const STUDIO_CROWNS = new Set(['crown','starcrown','tiara','heartcrown','rainbowtiara','partyhat','flowercrown','rosecrown']);
// Attachment points in the original artwork. A clip moves with the
// fabric even when the hat is mirrored or the character changes.
const STUDIO_PIN = {
  berrywrap:[.67,.49], heartwrap:[.64,.39], piratebandana:[.85,.49],
  berryberet:[.69,.42], lilycap:[.46,.62], starnight:[.58,.46], hollyhat:[.71,.52]
};
function studioPin(H,id) {
  const placement=paintPlace(H,id);
  if (!placement) return H.fit.cl;
  const {m:[a,b,c,d,e,f],A}=placement;
  const [u,v]=STUDIO_PIN[id], x=u*A.w, y=v*A.h;
  return {x:e+x*a+y*c,y:f+x*b+y*d,a:Math.atan2(-c,d)-.10};
}
function studioFullBrim(id) {
  return !!(STUDIO_PATTERNS[id] || STUDIO_PIN[id] || id==='headband');
}
// The upper contour passes under the fabric. Close the path below
// the feet so that the rest of the sprite, including tails, stays intact.
function studioTuck(kind,id) {
  const profile=STUDIO_HEADS[kind];
  if (!profile?.tuck || !studioFullBrim(id) || ['toque','visor','citrusvisor','headband'].includes(id)) return null;
  const [w,h]=CHAR_SRC['chefb-'+kind];
  return profile.tuckPaths ??= {
    edge:wearPath(profile.tuck),
    mask:wearPath(profile.tuck+' H'+w+' V'+h+' H0 Z')
  };
}
function studioHat(kind,id,sp) {
  const fit = STUDIO_HEADS[kind], n = 'chefb-'+kind;
  const [near,far]=fit.temples;
  const bandWidth=(far-near)*(fit.fluff ? .98 : .93);
  const scale = CHAR_SRC[n][0]/240;
  const band = PAINT.poses[n][6]*scale, brow = PAINT.poses[n][7]*scale;
  const crest = STUDIO_CROWNS.has(id);
  let x = (near+far)*.12, y = crest ? fit.crest : fit.depth;
  let width = sp.w*bandWidth;
  if (id === 'goggles') {
    y -= 9;
    width*=1.04;
    sp.r=4;
  } else if (id === 'flowercrown') {
    y -= 2;
    sp.sy=kind==='frog' ? .76 : .9;
  } else if (id==='rosecrown') {
    y+=3;
  } else if (crest) {
    // Small pieces follow the space between the ears, independent
    // of the much wider brim that would reach both temples.
    if (kind==='bunny') { x+=17; width*=.84; y-=3; }
    if (kind==='fox' || kind==='cat') { x+=6; width*=.91; y-=3; }
    if (kind==='penguin' || kind==='cloud') y+=2;
    if (kind==='chick') { x+=10; width*=1.09; }
    if (id==='partyhat') { width*=1.1; sp.r=4; }
    // Set the two ends of the circlet just inside the ear roots.
    if (fit.ears) { y-=5; width*=.95; }
    if (kind==='frog') { y-=5; width*=1.04; }
  } else if (['berrywrap','heartwrap','piratebandana'].includes(id)) {
    // Centre the cloth between the temples and keep the knot clear of the eye.
    width = (far-near)*(id==='berrywrap' ? 1.29 : 1.27);
    sp.sy = fit.fluff ? .88 : .92;
    sp.r = id==='berrywrap' ? -7 : -2;
    x = (near+far)/2+8;
    y -= id==='berrywrap' ? 24 : id==='heartwrap' ? 12 : 2;
    if (kind==='bunny' && id==='piratebandana') x+=9;
    if (kind==='frog') {
      // Centre the fabric across both brows with the knot just
      // outside the left eye. The berry knot takes extra room.
      x-=5; sp.r+=4;
      if (id==='berrywrap') { x-=8; y+=20; width*=1.12; sp.r=-2; }
    }
  }
  if (id==='lilycap' || id==='berryberet') {
    width*=id==='berryberet' ? 1.12 : 1.08;
    y+=fit.fluff ? -2 : 2;
    x-=id==='berryberet' ? 1 : 5;
    sp.sy=.94;
  }
  if (id==='starnight' || id==='hollyhat') {
    width*=fit.ears ? 1.08 : 1.05;
    x-=5;
    y-=6;
    sp.r=kind==='frog' ? 4 : 1;
    if (id==='hollyhat' && fit.ears) {
      // Put the embroidered side over the far ear. Mirror the brim
      // anchor as well so the asymmetric tail moves with the hat.
      sp.mirror=true;
      x+=14;
      y-=8;
      sp.r=-5;
    }
  }
  if (kind==='hedgehog' && ['berrywrap','hollyhat'].includes(id)) {
    x -= 6;
    y += 6;
  }
  if (kind === 'bunny' && ['starnight','hollyhat'].includes(id)) {
    width *= .94;
    sp.sy = .86;
    y += 3;
  }
  // Let the brim settle into spines and soft curls. The measured
  // hem still stops above either eye and leaves room for glasses.
  if (fit.fluff && STUDIO_PIN[id]) y+=11;
  const [ax,ay]=STUDIO_RIMS[id];
  return { ...sp, r:(sp.r||0)+fit.turn, a:[sp.mirror ? 1-ax : ax,ay], on:0,
    w:width/band, dx:x/band, dy:(y-brow)/band };
}
function studioSpec(kind,id) {
  const base = STUDIO.overrides[id] || PAINT.items[id];
  if (!base) return null;
  const sp = { ...base };
  if (sp.by === 'seat' && STUDIO_RIMS[id]) return studioHat(kind,id,sp);
  if (kind === 'frog') {
    if (id==='bow' || id==='flower') { sp.dy=-.048; sp.dx=-.01; sp.w=.24; }
    if (id === 'gingham') sp.w=.25;
    if (sp.by === 'eyes') sp.lens = .78;
    if (sp.by === 'clip') sp.w *= .72;
  }
  return sp;
}

// The centre of a cup or basket belongs in the gap between the two
// mittens. The grip of a tool belongs inside the right mitten instead.
function studioGrips(H) {
  const chef = STUDIO.chefs[wearKind(H.picture)], I = H.img;
  const u = I.w / CHAR_SRC[H.picture][0];
  return chef.paws.map(([x,y,rx,ry]) => ({
    x:I.ox+x*u, y:I.oy+y*u, rx:rx*u, ry:ry*u
  }));
}

// Fit the pin to the visible fabric. A medal hangs from its ribbon,
// whereas a bow is anchored at the knot. Keep both clear of the paws.
function studioPinFit(H, id, sp) {
  const [left,right]=studioGrips(H), w=H.w;
  if (id==='bowtie') {
    sp.w=.21;
    return {x:(left.x+right.x)/2, y:H.fit.pn.y-.012*w};
  }
  sp.w=.105;
  return {x:left.x-.112*w, y:left.y-left.ry-.118*w};
}

// Keep a sticker just outside the near lens. A monocle sits on the
// opposite eye. Moving along the cheek avoids dropping it off the chin.
function studioSticker(H, face) {
  const {kl,ey:{l,r}}=H.fit;
  if (face==='monocle' || face==='noface' || !face) return kl;
  const dx=kl.x-l.x, dy=kl.y-l.y, d=Math.hypot(dx,dy);
  const reach=Math.hypot(r.x-l.x,r.y-l.y)*(face==='shades' ? .39 : .355);
  const gap=clamp(reach+.077*H.w-d,0,.075*H.w);
  return {x:kl.x-gap*.68, y:kl.y+gap*.74};
}

const STUDIO_BANDS = new Set(['headband','hearts','bunnyband']);
// In native portrait pixels, follow the hairline from one temple to
// the other. The control points set the bend over the forehead. All
// trim and clips use points on this same curve.
const BAND_ARCS = {
  bear:     [ 42,113, 72, 51,198, 21,244, 76],
  bunny:    [ 28,169, 57,113,156, 90,211,141],
  chick:    [ 22,130, 42, 62,165, 31,218, 88],
  fox:      [ 51,156, 76, 89,198, 61,260,114],
  frog:     [ 29, 70, 42, 21,199,  4,251, 45],
  cat:      [ 55,154, 97, 85,204, 60,257,111],
  cloud:    [ 27,120, 49, 28,180,-10,251, 76],
  hedgehog: [ 49,119, 71, 41,196,  1,241, 70],
  panda:    [ 37,107, 75, 38,189, 11,242, 70],
  penguin:  [ 16, 99, 43, 15,187,-10,243, 65]
};
function studioBand(H,id,A) {
  const kind=wearKind(H.picture), u=H.img.w/CHAR_SRC[H.picture][0];
  if (!H.picture.startsWith('chefb-')) {
    // Guests turn the other way. Span the temples in the current mood
    // and let the frog's raised eyes hide the ends of the band.
    const {sl,sr,tp}=H.fit, frog=kind==='frog';
    const a=Math.atan2(sr.y-sl.y,sr.x-sl.x), scale=Math.hypot(sr.x-sl.x,sr.y-sl.y)/200;
    const c=Math.cos(a)*scale, s=Math.sin(a)*scale;
    const drop=frog ? 0 : 3;
    const m=[c,s,-s,c,tp.x-drop*s,tp.y+drop*c];
    const depth=frog ? 31 : kind==='hedgehog' ? 95 : 76;
    const top=frog ? 13 : kind==='cloud' ? -4 : -8;
    return bandPlacement(kind,id,A,m,[-85,depth,-66,top,73,top,94,depth+10],frog);
  }
  return bandPlacement(kind,id,A,[u,0,0,u,H.img.ox,H.img.oy],BAND_ARCS[kind]);
}
function bandPlacement(kind,id,A,m,arc,raisedEyes=false) {
  const cloth=id==='headband';
  const hearts=id==='hearts', bow=id==='bunnyband' && kind==='bunny';
  const [left,y0,x1,y1,x2,y2,right,y3]=arc;
  // The scarf wraps to the outline, while the rigid bands end on the fur.
  const x0=left-(cloth ? 5 : 0), x3=right+(cloth ? 5 : 0);
  // The folded chef scarf is broader and flatter than a rigid band.
  const deep=kind==='frog' ? 8 : kind==='bunny' ? 10 : 16;
  // The cloud dips between two lobes. Follow the dip instead of
  // bridging the gap.
  const dip=kind==='cloud' ? 16 : 0;
  const cy1=y1+(cloth ? deep : 0), cy2=y2+(cloth ? deep : dip);
  const start=y0-(cloth ? 6 : 0);
  const end=y3-(cloth ? 5 : 10);
  function at(t) {
    const q=1-t;
    const axis=(a,b,c,d)=>a*q*q*q+3*b*q*q*t+3*c*q*t*t+d*t*t*t;
    const tangent=(a,b,c,d)=>q*q*(b-a)+2*t*q*(c-b)+t*t*(d-c);
    return {x:axis(x0,x1,x2,x3),y:axis(start,cy1,cy2,end),
      a:Math.atan2(tangent(start,cy1,cy2,end),tangent(x0,x1,x2,x3))};
  }
  const pin=at(cloth ? .32 : .44);
  const clip={x:m[4]+m[0]*pin.x+m[2]*pin.y,y:m[5]+m[1]*pin.x+m[3]*pin.y,a:pin.a};
  const arch=new Path2D();
  arch.moveTo(x0,start);
  arch.bezierCurveTo(x1,cy1,x2,cy2,x3,end);
  function draw() {
    ctx.lineCap='round'; ctx.lineJoin='round';
    function stroke(path,color,width,dy=0) {
      ctx.save(); ctx.translate(0,dy); ctx.strokeStyle=color;
      ctx.lineWidth=width; ctx.stroke(path); ctx.restore();
    }
    function fill(path,color,edge,weight=3.4) {
      ctx.fillStyle=color; ctx.fill(path);
      if (edge) stroke(path,edge,weight);
    }
    function satin(y,h,light,mid,shade) {
      const g=ctx.createLinearGradient(0,y,0,y+h);
      g.addColorStop(0,light);g.addColorStop(.55,mid);g.addColorStop(1,shade);
      return g;
    }
    if (cloth) {
      const seam='#854d39', cream=satin(-10,55,'#fffefa','#ffefdf','#e9b9ab');
      const hem=kind==='frog' ? 14 : 19;
      const scarf=new Path2D();
      scarf.moveTo(x0-7,start+9);
      scarf.bezierCurveTo(x0-8,start-3,x0-8,start-9,x0,start-13);
      scarf.bezierCurveTo(x1,cy1-hem-4,x2,cy2-hem-4,x3,end-13);
      scarf.quadraticCurveTo(x3+8,end-4,x3+5,end+9);
      scarf.quadraticCurveTo(x3+4,end+15,x3-3,end+12);
      scarf.bezierCurveTo(x2,cy2+hem+4,x1,cy1+hem+4,x0+5,start+15);
      scarf.closePath();
      fill(scarf,'#78371940');
      ctx.save();ctx.translate(0,-4);
      fill(scarf,satin(cy2-10,start-cy2+20,'#fffaf6','#fff5ed','#eac2b5'),seam);
      ctx.save();ctx.clip(scarf);
      stroke(arch,'#e6b7ac',5,9);stroke(arch,'#fff',6,-6);
      ctx.setLineDash([5,5]);stroke(arch,'#cc968e',1.8,5);
      ctx.restore();ctx.restore();
      ctx.save();ctx.translate(x0,start-4);ctx.rotate(-.16);
      fill(new Path2D('M3 1 Q-22 -24 -42 -3 Q-35 16 -6 8 Q-33 16 -23 43 Q2 35 5 7Z'),cream,seam);
      stroke(new Path2D('M-27 -1 L-6 2 M-15 28 L-4 8'),'#c58373',2.6);
      fill(new Path2D('M-12 -9 Q-1 -23 12 -12 Q21 0 8 13 Q-7 22 -15 9Z'),cream,seam);
      stroke(new Path2D('M-9 -3 Q-5 -11 2 -10'),'#fff',4);
      ctx.restore();
      return;
    }
    // Put each decoration directly on the arch. A bunny's own ears
    // already come through it, so that chef gets a stitched bow.
    if (!bow) for (const side of [-1,1]) {
      const point=at(.5+(raisedEyes ? .115 : .235)*side);
      ctx.save(); ctx.translate(point.x,point.y);ctx.rotate(point.a*.55+side*.15);
      if (hearts) {
        if (raisedEyes) {
          const stem=new Path2D('M0 0 L0 -16');
          stroke(stem,'#9e4051',5.5);stroke(stem,'#ffb598',2);
          ctx.translate(0,-16);
        }
        const spring=new Path2D('M0 0 Q-11 -3 0 -7 Q10 -10 0 -14 Q-10 -18 0 -21 L0 -27');
        stroke(spring,'#9e4051',5.5);stroke(spring,'#ffb598',2);
        fill(new Path2D('M0 -21 C-7 -26 -39 -42 -25 -61 Q-14 -74 0 -59 Q16 -75 27 -60 C38 -41 11 -28 0 -21Z'),
          satin(-68,47,'#ffb0a5','#fa6478','#d3315c'),'#973044');
        stroke(new Path2D('M-19 -51 Q-18 -60 -11 -58'),'#fff1d8',4);
      } else {
        fill(new Path2D('M-17 4 C-37 -40 -26 -105 -2 -105 C26 -105 34 -41 15 4Z'),
          satin(-106,110,'#fffdf5','#fff5e8','#f3cdbe'),'#8d4b38');
        fill(new Path2D('M-9 -6 C-21 -44 -14 -84 0 -84 C15 -84 17 -41 8 -6Z'),
          satin(-84,80,'#ffc4b5','#ff918f','#ec6c7b'));
      }
      ctx.restore();
    }
    stroke(arch,'#73351744',19,4);
    stroke(arch,'#873a46',17);
    stroke(arch,'#ed698b',11);
    stroke(arch,'#ffb8bc',6,-2);
    stroke(arch,'#fff2d9',2,-3);
    if (bow && paintReady(PAINT_ART.bow.im)) {
      const p=at(.65);
      ctx.translate(p.x,p.y);ctx.rotate(p.a);
      ctx.drawImage(PAINT_ART.bow.im,-30,-22,60,44);
    }
  }
  const reach=cloth ? 52 : 12;
  const rise=cloth ? 29 : bow ? 25 : raisedEyes ? 90 : hearts ? 73 : 111;
  const bounds={l:x0-reach,r:x3+12,t:at(.57).y-rise,b:start+reach};
  return {A,m,bounds,clip,draw};
}

function studioHold(H, id) {
  const I=H.img, hand=studioGrips(H), both=PAINT.items[id].span;
  ctx.save();
  ctx.beginPath();
  for (const q of both ? hand : [hand[1]]) {
    ctx.moveTo(q.x+q.rx,q.y);
    ctx.ellipse(q.x,q.y,q.rx,q.ry,0,0,TAU);
  }
  ctx.clip();
  ctx.drawImage(CH_PIC_ART[H.picture].im,I.ox,I.oy,I.w,I.h);
  ctx.restore();
}

// Draw a narrow metal frame for each eye, separately. The bridge and
// earpieces follow the angle of this face, even for the frog's wide eyes.
function studioFrames(H,id) {
  const F = H.fit, {l,r} = F.ey, u = F.unit;
  const pink = id === 'pinkspecs', gold = id === 'goldspecs';
  const edge = pink ? '#943b50' : gold ? '#995013' : '#532f29';
  const metal = pink ? '#ff9ab1' : gold ? '#ffcf52' : '#995735';
  const dx = r.x-l.x, dy = r.y-l.y, len = Math.hypot(dx,dy);
  const rad = Math.min(len*.34, u*30);
  const stroke = (w,col) => { ctx.lineWidth=w*u; ctx.strokeStyle=col; ctx.stroke(); };
  ctx.save();
  ctx.lineCap='round';
  for (const [q,side,end] of [[l,-1,F.temples[0]],[r,1,F.temples[1]]]) {
    const rim = q.x+side*rad*dx/len * (side<0 ? 1 : .91);
    if ((end-rim)*side <= 0) continue;
    ctx.beginPath();
    ctx.moveTo(rim,q.y+side*rad*dy/len);
    ctx.lineTo(end,q.y-u*7);
    stroke(5,edge);stroke(2.5,metal);
  }
  ctx.translate(l.x,l.y);ctx.rotate(Math.atan2(dy,dx));
  ctx.beginPath();ctx.moveTo(rad*.99,0);ctx.quadraticCurveTo(len/2,-rad*.24,len-rad*.90,0);
  stroke(6,edge);stroke(3,metal);
  for (const x of [0,len]) {
    const radius = x ? rad*.91 : rad;
    ctx.beginPath();ctx.arc(x,0,radius,0,TAU);
    ctx.fillStyle='#fff9da10';ctx.fill();
    stroke(6.4,edge);stroke(3.5,metal);
    ctx.beginPath();ctx.arc(x,0,radius,3.9,5.15);stroke(1.8,'#ffefcc');
  }
  ctx.restore();
}

// Wraparound headwear is drawn in a frame aligned with the eye line.
const STUDIO_PATTERNS = {
  toque:'chef', cap:'bill', starcap:'bill', visor:'bill', citrusvisor:'bill',
  beanie:'knit', beret:'beret',
  santa:'stocking', nightcap:'stocking', sunhat:'brim', witch:'brim',
  sunflowerhat:'brim', starwitch:'brim'
};
// Centre of the lower edge relative to the skull, cuff width, total
// height and tilt relative to the eyes. Sizes use native portrait pixels.
const TOQUE_FIT = {
  bear:     [ -7,23,164,146, 0],
  panda:    [ -7,19,169,147, 1],
  bunny:    [ 21,13, 99,139, 4],
  cat:      [  2,13,123,146, 0],
  fox:      [ 11,14,124,147, 1],
  chick:    [ -6,15,152,149, 0],
  frog:     [ -1,24,155,149, 1],
  cloud:    [ -9,48,173,164,-2],
  hedgehog: [  0,33,161,152, 0],
  penguin:  [ -7,28,166,161, 0]
};
function studioToque(H,kind) {
  // Start new portraits from the scan until their cuff is art-directed.
  const head=STUDIO_HEADS[kind], span=head.temples[1]-head.temples[0];
  const [x,y,width,height,tilt] = TOQUE_FIT[kind] ??
    [0,head.crest,span*(head.ears ? .52 : .64),span*.62,head.turn];
  const {tp,ey} = H.fit, u=H.img.w/CHAR_SRC[H.picture][0];
  const a = Math.atan2(ey.r.y-ey.l.y,ey.r.x-ey.l.x) + tilt*Math.PI/180;
  const c=Math.cos(a), s=Math.sin(a), w=width*u/128, h=height*u/166;
  const m=[w*c,w*s,-h*s,h*c,tp.x+u*(c*x-s*y),tp.y+u*(s*x+c*y)];
  // Centre a clip in the fabric remaining after the ear overlaps it.
  const offset=STUDIO_TOQUE_EARS[kind]?.clipX ?? -18;
  const rise=27;
  const clip={x:m[4]+offset*m[0]-rise*m[2],y:m[5]+offset*m[1]-rise*m[3],a:a-.12};
  return {m,clip,bounds:{l:-107,t:-166,r:104,b:16},draw:()=>drawStudioHat('toque','chef',kind)};
}
// A rounded band turns away at each temple. The puff gathers at its
// upper seam, leaving room for the animal's ear at the near end.
const TOQUE_SEAM = 'M-64 -40 C-44 -59 39 -63 62 -45';
const TOQUE_CUFF = new Path2D(TOQUE_SEAM+
  ' Q66 -37 63 1 Q62 10 53 5 C28 -5 -24 -1 -53 10 Q-61 14 -63 4 Q-67 -24 -64 -40Z');
const TOQUE_CROWN = new Path2D(
  'M-57 -34 C-107 -38 -121 -103 -82 -115 C-80 -142 -52 -155 -35 -142 '+
  'C-21 -170 22 -170 37 -145 C57 -157 85 -137 82 -112 '+
  'C119 -105 106 -48 57 -38 Q0 -29 -57 -34Z');

function drawToque(shape,gradient,oval) {
  const edge='#774633';
  shape('M-62 6 Q-17 -14 62 2 Q65 15 53 13 Q8 2 -52 16 Q-61 17 -62 6','#843e223a',null);
  shape(TOQUE_CROWN,gradient(-9,-163,5,-40,'#fffef8','#fff9ef','#fff1e1','#e7c8b5'),edge,3.5);
  ctx.save();ctx.clip(TOQUE_CROWN);
  // Two soft side folds taper into the front panel above the seam.
  for (const side of [-1,1]) {
    ctx.save();ctx.scale(side,1);
    shape('M36 -144 C56 -111 55 -71 35 -50 L17 -48 Q48 -77 36 -144',
      gradient(42,-141,40,-52,'#b4785c08','#b6795c3b','#9c573c7d'),null);
    shape('M81 -115 Q74 -83 46 -50 L60 -43 Q85 -75 81 -115',
      gradient(80,-115,54,-46,'#b6755500','#b473566b'),null);
    shape('M40 -144 Q78 -126 74 -77 Q70 -119 55 -116 Q55 -126 40 -144',
      gradient(46,-135,66,-91,'#fffefbce','#fffefa00'),null);
    shape('M95 -115 Q94 -63 51 -49 L63 -30 L110 -46Z',
      gradient(85,-110,88,-49,'#b0654400','#ad684756'),null);
    ctx.restore();
  }
  const light=ctx.createRadialGradient(-12,-133,7,0,-113,61);
  light.addColorStop(0,'#ffffffe8');
  light.addColorStop(.7,'#fff7e953');
  light.addColorStop(1,'#fff0dc00');
  oval(0,-112,58,69,light);
  shape('M-33 -139 Q-8 -171 23 -149 Q-5 -158 -33 -139','#ffffffd9',null);
  oval(-69,-123,10,4,'#ffffffbc',null,0,-.65);
  for(const x of [-50,-24,8,37,58]) {
    ctx.save();ctx.translate(x,-54+.0027*(x-8)**2);ctx.rotate(x*.005);
    shape('M-8 5 Q-2 -4 -2 -24 Q1 -7 9 5Z',gradient(0,-24,0,4,'#b87e5600','#ae705169'),null);
    ctx.restore();
  }
  ctx.restore();
  const band=gradient(-65,0,65,0,'#d4ac96','#f7deca','#fff3e4','#fffaf1','#fff7e9','#e9c6ae');
  shape(TOQUE_CUFF,band,null);
  ctx.save();ctx.clip(TOQUE_CUFF);
  shape(TOQUE_SEAM,null,'#aa654336',11);
  shape('M-65 -35 C-42 -49 37 -53 63 -41',null,'#fffef8cb',3);
  for (const x of [-50,-30,-3,25,49]) {
    ctx.save();ctx.translate(x,-52);ctx.rotate(-x*.0006);
    shape('M0 6 Q-2 26 0 64',null,'#a665464f',2);
    shape('M3 6 Q1 26 3 64',null,'#fffefaad',2.5);
    ctx.restore();
  }
  shape('M-63 7 C-31 -6 28 -10 62 2',null,'#ad684439',2.3);
  ctx.restore();
  shape(TOQUE_CUFF,null,edge,3.3);
}


// A wide brim curls down at each temple. The darker underside belongs
// behind the portrait, while the crown and rolled edge cover the hair.
const WIDE_BRIM = {
  sunhat:{
    back:new Path2D('M-144 21 C-143 61 -36 53 8 49 C87 45 148 30 144 6 Q27 -41 -144 21Z'),
    front:new Path2D('M-144 21 Q-138 -4 -92 -18 Q7 -39 95 -24 Q140 -15 144 6 Q147 23 125 17 C76 -10 -49 -5 -120 34 Q-143 45 -144 21Z'),
    bounds:{l:-147,r:147,t:-108,b:54}
  },
  witch:{
    back:new Path2D('M-141 20 Q-123 72 14 45 Q123 37 143 -4 Q14 -36 -141 20Z'),
    front:new Path2D('M-141 20 Q-130 -2 -85 -16 Q-11 -38 90 -23 Q121 -10 142 -12 C155 1 117 21 84 9 C36 -7 -39 -2 -101 27 Q-141 44 -141 20Z'),
    bounds:{l:-145,r:149,t:-155,b:52}
  }
};
WIDE_BRIM.sunflowerhat=WIDE_BRIM.sunhat;
WIDE_BRIM.starwitch=WIDE_BRIM.witch;
// The guest portraits turn the opposite way to the chefs. Use each
// expression's forehead and eye line, not the chef's portrait scan.
function guestPattern(H,id) {
  const {sl,sr,ey,unit}=H.fit, type=STUDIO_PATTERNS[id];
  const kind=wearKind(H.picture), frog=kind==='frog';
  const a=Math.atan2(sr.y-sl.y,sr.x-sl.x), c=Math.cos(a), s=Math.sin(a);
  const span=Math.hypot(sr.x-sl.x,sr.y-sl.y);
  const width=Math.max(span*(frog ? .98 : 1.03), H.w*(frog ? .76 : kind==='fox' ? .82 : .90))/200;
  const height=width*(frog ? .78 : .94);
  const x=(sl.x+sr.x)/2, y=(sl.y+sr.y)/2;
  const drop=Math.min(...[ey.l,ey.r].map(q=>(q.y-y)*c-(q.x-x)*s-q.r-10*height));
  const shift=frog ? (type==='brim' ? -25 : -5)*unit : Math.min(drop, (type==='brim' ? 5 : 0)*unit);
  const m=[width*c,width*s,-height*s,height*c,x-shift*s,y+shift*c];
  const bounds=WIDE_BRIM[id]?.bounds || {l:-110,r:type==='knit'?110:162,t:-155,b:54};
  return {m,bounds,draw:()=>drawStudioHat(id,type,kind)};
}

// Erasing a soft ear cutout leaves a faint rim. Clip the whole portrait
// below an arc inside the hat instead. Cache one contour per mood.
const GUEST_TUCKS=new Map();
function guestTuck(H) {
  const n=H.picture;
  if (GUEST_TUCKS.has(n)) return GUEST_TUCKS.get(n);
  const [w,h]=CHAR_SRC[n];
  const {m:[a,b,,,x,y]}=guestPattern(H,'beanie'), u=w/H.img.w;
  const transform=new DOMMatrix([a*u,b*u,-b*u,a*u,(x-H.img.ox)*u,(y-H.img.oy)*u]);
  const edge=new Path2D();
  edge.addPath(new Path2D('M-220 80 Q-124 80 -107 43 Q-86 -35 -48 -35 H40 Q80 -35 99 8 Q130 68 220 68'),transform);
  const mask=new Path2D(edge);
  mask.lineTo(w,h); mask.lineTo(0,h); mask.closePath();
  const tuck={mask,edge};
  GUEST_TUCKS.set(n,tuck);
  return tuck;
}
function studioWideBrim(H,kind,id) {
  const {temples:[l,r],depth,tilt,eyeTop,fluff}=STUDIO_HEADS[kind];
  const u=H.img.w/CHAR_SRC[H.picture][0], {tp}=H.fit;
  // Measure the opening, not the projecting sides. Keep the hat's
  // height proportional to the face even on a very wide head.
  const width=(r-l)/200, height=width*(kind==='fox' ? .87 : fluff ? .92 : 1);
  // The witch brim dips farther near the far eye. Reserve space
  // there for a glasses rim and the cast shadow.
  const clearance=(WIDE_BRIM[id]===WIDE_BRIM.witch ? 27 : 24)*height;
  const x=(l+r)/2, y=Math.min(depth+(fluff?12:1),eyeTop-clearance);
  const c=Math.cos(tilt),s=Math.sin(tilt);
  const m=[u*width*c,u*width*s,-u*height*s,u*height*c,
    tp.x+u*(c*x-s*y),tp.y+u*(s*x+c*y)];
  const px=id==='starwitch' ? -53 : -35,py=-40;
  const clip={x:m[4]+m[0]*px+m[2]*py,y:m[5]+m[1]*px+m[3]*py,a:tilt-.08};
  return {m,clip,bounds:WIDE_BRIM[id].bounds,draw:()=>drawStudioHat(id,'brim',kind)};
}

function drawWideBrim(id,shape,gradient,oval,star) {
  const front=WIDE_BRIM[id].front;
  if (id==='witch' || id==='starwitch') {
    const midnight=id==='starwitch';
    const ink='#472344';
    const plum=gradient(-57,-138,31,-10,'#be91dd','#9561bd','#70429d','#46276a');
    shape('M-89 -11 C-77 -63 -50 -140 11 -150 C45 -155 52 -116 102 -103 C111 -99 88 -76 47 -93 Q79 -60 88 -14Z',plum,ink,3.8);
    shape('M26 -119 Q36 -94 48 -93 Q72 -83 94 -97 Q76 -85 42 -101 Q34 -105 26 -119','#55266188',null);
    shape('M30 -111 Q40 -92 48 -93 M-74 -48 Q-52 -70 -25 -70',null,'#4a245b99',3);
    shape('M-44 -99 Q-26 -128 0 -137 M10 -139 L15 -140',null,'#f8d3ff7a',6);
    shape('M-85 -17 L-76 -52 C-34 -61 31 -65 76 -58 L91 -19Z',
      midnight ? gradient(-70,-60,74,-22,'#942d75','#fe92cb','#c7479a','#873578') :
      gradient(-70,-60,74,-22,'#df6221','#ffc54d','#ff9b2c','#c75623'),midnight?'#60214f':'#783323',3.4);
    shape('M-69 -46 Q-32 -54 23 -54',null,midnight?'#ffd7f4':'#ffe789bf',4);
    shape(front,gradient(-84,-20,87,24,'#a370cc','#8551b2','#714395','#572d75'),ink,3.6);
    shape('M-131 20 Q-86 -11 -15 -12 M-1 -13 L11 -14 M94 -12 Q119 -1 134 -5',null,'#ecd6ff6b',4);
    shape('M-122 25 Q-67 -2 22 -4',null,'#52225480',2.5);
    if (midnight) {
      for (const [x,y,r] of [[-28,-87,9],[11,-123,7],[59,-105,6],[42,-77,5]]) star(x,y,r);
      oval(12,-30,37,26,'#56204960');
      star(12,-37,37);
    } else {
      oval(49,-33,26,21,'#56204960');
      star(49,-39,26);
    }
    return;
  }
  const straw='#96511f', seam='#cc77346b', berry='#9a3840';
  shape('M-95 -11 C-91 -73 -57 -103 2 -104 C54 -106 89 -78 95 -16Z',
    gradient(-63,-96,22,-12,'#fff5b4','#ffe38a','#f8b955','#df8836'),straw,3.6);
  shape('M-75 -64 C-51 -76 35 -84 78 -69 M-62 -79 C-30 -91 25 -93 60 -85',
    null,seam,2.6);
  shape('M-55 -79 Q-32 -96 -3 -95 M10 -95 L15 -95',null,'#fffbd0cb',5);
  const sunflower=id==='sunflowerhat';
  const rose=sunflower ? gradient(-39,-66,-31,-15,'#ffdd83','#ffab41','#ce6022')
    : gradient(-39,-66,-31,-15,'#ffb6ad','#ff8494','#d64b63');
  shape('M-96 -12 L-90 -45 C-56 -60 45 -69 89 -53 L97 -17Z',rose,berry,3);
  shape('M-84 -41 Q-40 -56 28 -55',null,'#ffdadeac',4);
  shape(front,gradient(-30,-25,-20,32,'#ffc35e','#fff2a0','#ffce65','#dd8731'),straw,3.6);
  shape('M-134 17 C-93 -21 57 -33 129 0 M-126 26 Q-55 -14 55 -11',null,seam,2.5);
  shape('M-131 26 Q-92 0 -35 -6 M-24 -8 L-17 -9',null,'#fffad3',3.4);
  if (sunflower) {
    ctx.save();ctx.translate(54,-45);ctx.rotate(.14);
    shape('M-12 4 Q-50 -16 -57 14 Q-36 22 -12 4 M15 3 Q39 -9 53 17 Q25 23 15 3',
      gradient(-9,-5,0,20,'#b9d556','#49833b'),'#52662a',3);
    const petal=gradient(-20,-32,10,32,'#fff393','#ffc22b','#f2821c');
    for (let i=0;i<12;i++) {
      const a=i*TAU/12;
      oval(25*Math.cos(a),25*Math.sin(a),15,8.6,petal,'#a6561b',2.6,a);
    }
    oval(0,0,20,19,gradient(-5,-18,7,17,'#d58b3e','#955125','#653019'),'#71391d',3);
    oval(-6,-7,7,3,'#ffda9088');
    ctx.restore();
    return;
  }
  // The bow is tied around the ribbon on the far side of the face.
  ctx.save();ctx.translate(61,-39);ctx.rotate(.13);
  oval(2,8,39,20,'#a3453c42');
  shape('M-7 1 Q-10 15 -23 28 L-11 27 L-7 35 L5 7 L20 31 L23 23 L34 23 Q21 16 11 -3Z',rose,berry,3);
  const satin=gradient(0,-24,0,16,'#ffb8b8','#ff8997','#ef586d');
  shape('M-3 -8 C-32 -32 -46 -25 -40 6 Q-39 31 -6 10 L5 9 C37 28 38 10 35 -11 Q32 -34 4 -9Z',satin,berry,3.2);
  shape('M-27 -5 Q-18 -7 -8 1 L-22 5 M23 -7 L8 0 L23 4',null,'#c63a5077',3);
  shape('M-34 -9 Q-35 -21 -22 -15 M17 -13 Q28 -22 29 -11',null,'#ffe2cfb0',4);
  oval(0,0,10,13,satin,berry,3);
  oval(-2,-6,4,2.6,'#ffddd4');
  ctx.restore();
}

function studioPattern(H,kind,id) {
  if (id==='toque') return studioToque(H,kind);
  if (WIDE_BRIM[id]) return studioWideBrim(H,kind,id);
  const {temples:[l,r], depth, tilt, fluff, eyeTop} = STUDIO_HEADS[kind];
  const type = STUDIO_PATTERNS[id], {tp} = H.fit;
  const slouch = type==='beret';
  const a = tilt + (slouch ? -.11 : 0);
  const c = Math.cos(a), s = Math.sin(a), u = H.img.w/CHAR_SRC[H.picture][0];
  const x = (l+r)/2 - (slouch && kind!=='chick' ? 14 : 0);
  const round = kind==='bear' || kind==='panda';
  const bill = type==='bill', stocking=type==='stocking';
  const lift = slouch && kind==='chick' ? 11 :
    round && (type==='knit' || stocking) ? -3 : kind==='bunny' ? 0 : 4;
  const visor = id==='visor' || id==='citrusvisor';
  const trim = id==='santa' ? 8 : bill ? 10 : 0;
  // The frog has a shallow notch at the centre. Seat the cuff
  // against the brow ridges on either side of the notch.
  const contour = fluff ? 10 : kind==='frog' ? (slouch ? -10 : -7) : 0;
  const width=(r-l)/200 * (slouch ? .99 : type==='knit' ? 1.05 : 1.02);
  // Use the temple span for the cuff, but limit the fabric above it on
  // wider heads. A visor needs room for the natural ears and the bill.
  const height=width*(visor ? (round ? .72 : .88) :
    stocking && kind==='bunny' ? .93 : kind==='fox' || fluff ? .93 : 1);
  const room=(bill ? 22 : 20)*height;
  const y=Math.min(depth-lift-trim+contour+(visor ? 5 : 0),eyeTop-room);
  const w=u*width, h=u*height;
  const m = [w*c,w*s,-h*s,h*c,tp.x+u*(c*x-s*y),tp.y+u*(s*x+c*y)];
  // Bounds include the projected bill and pom-pom so card, shop and
  // badge previews all make room for exactly the same silhouette.
  const bounds = {l:-106,t:-94,r:106,b:34};
  if (bill) { bounds.r = 146; bounds.t=-106; }
  if (type==='knit') bounds.t = -155;
  if (stocking) { bounds.t = -140; bounds.r = 162; bounds.b = 54; }
  if (type==='beret') { bounds.l = -133; bounds.t=-113; }
  if (id==='visor' || id==='citrusvisor') bounds.t = -54;
  return {m,bounds,draw:()=>drawStudioHat(id,type,kind)};
}

// The cap and visor share one curved bill. The short side turns away
// from the viewer while the long underside projects beyond the face.
function drawStudioHat(id,type,kind) {
  const frog=kind==='frog';
  ctx.lineJoin='round'; ctx.lineCap='round';
  const outline = '#673326';
  function gradient(x,y,X,Y,...colors) {
    const g=ctx.createLinearGradient(x,y,X,Y);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function shape(path,fill,edge=outline,width=3.2) {
    const p = typeof path === 'string' ? new Path2D(path) : path;
    if (fill) { ctx.fillStyle=fill; ctx.fill(p); }
    if (edge) { ctx.lineWidth=width; ctx.strokeStyle=edge; ctx.stroke(p); }
  }
  function oval(x,y,rx,ry,color,edge=null,width,turn=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,turn,0,TAU);
    shape(p,color,edge,width);
  }
  function star(x,y,size) {
    const p=new Path2D();
    for(let i=0;i<10;i++) {
      const a = (i/5-.5)*Math.PI, d=size*(i%2 ? .55 : 1);
      p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    p.closePath();
    shape(p,gradient(0,y-size,0,y+size,'#fffbc4','#ffdc50','#f39a2c'),'#9e4c21',size*.15);
    oval(x-size*.15,y-size*.16,size*.19,size*.09,'#fffce5');
  }
  if (type==='chef') return drawToque(shape,gradient,oval);
  if (type==='brim') return drawWideBrim(id,shape,gradient,oval,star);
  const red=gradient(-38,-100,9,20,'#ffac82','#fc6154','#dc3740','#ab2134');
  const cream=gradient(0,-34,5,19,'#fffbed','#fff4dc','#e1bca8');
  const blue=gradient(-32,-112,10,10,'#ace1ff','#649fea','#3c69c4','#343e87');
  const rib=type==='knit', blueHat=rib || id==='nightcap';
  const green=id==='citrusvisor', pink=id==='visor', open=green || pink;
  const cloth=green ? gradient(0,-39,2,20,'#e3f78e','#9ed858','#56983e')
    : pink ? gradient(0,-36,1,20,'#ffccda','#ff8eaa','#df5879') : red;
  const ink=blueHat ? '#343961' : green ? '#546433' : pink ? '#993d53' : outline;
  const pom=(x,y,size)=>{
    ctx.save();ctx.translate(x,y);ctx.scale(size,size);
    shape('M-19 4 Q-26 -4 -18 -11 Q-17 -20 -8 -19 Q0 -26 8 -20 Q18 -20 19 -12 Q27 -5 21 3 Q24 12 14 15 Q10 24 2 21 Q-7 25 -13 18 Q-23 16 -19 4Z',
      gradient(-7,-21,7,22,'#fffef1','#ffefd5','#deb89f'),outline,2.6);
    shape('M-17 1 Q-13 13 -4 10 Q1 16 9 10 Q15 11 21 3 Q22 14 13 14 Q6 25 -4 19 Q-16 20 -17 1','#d7987544',null);
    oval(-7,-10,7,4,'#ffffffbd');ctx.restore();
  };
  // A narrow contact shadow follows the hem, including the downward
  // turn at the visible temple.
  shape('M-98 20 C-67 -15 77 -21 99 10 L97 20 C51 -1 -56 6 -94 33Z','#7e301937',null);
  if (type==='beret') {
    shape('M-92 27 Q-103 9 -91 -10 Q-2 -46 91 -10 L98 14 C64 -9 -50 -3 -92 27Z',
      gradient(-94,0,94,0,'#972237','#f34c52','#a31c32'));
    shape('M-29 -77 Q-47 -107 -34 -109 Q-26 -111 -19 -82Z',red);
    shape('M-92 16 C-142 21 -139 -45 -87 -72 C-24 -106 81 -90 99 -32 Q111 3 91 5 C41 -23 -37 -17 -92 16Z',red);
    shape('M-122 -13 Q-113 12 -79 -5 Q-28 -29 51 -11 Q-29 -19 -92 16 Q-120 18 -122 -13','#951b3777',null);
    shape('M-102 -42 Q-79 -72 -32 -74 M-16 -76 L-10 -76',null,'#ffddad88',6);
    shape('M-66 -9 C-20 -29 54 -29 87 -6',null,'#ff9c899c',3);
    return;
  }
  if (type==='stocking') {
    // The far fold hangs past the ear. The dark return underneath
    // separates it from the fitted part of the stocking.
    shape('M-97 9 Q-98 -37 -82 -55 C-72 -96 -31 -135 31 -133 C108 -132 148 -70 132 19 Q107 4 85 -58 L96 -10 Q-25 -28 -97 9Z',
      blueHat?gradient(-30,-124,20,-12,'#9adfff','#507dd7','#313a94')
        :gradient(-30,-124,30,-16,'#ff9070','#f23e39','#b41d37'),ink);
    shape('M44 -96 Q80 -79 85 -58 L96 -18 L70 -21 Q72 -65 44 -96',blueHat?'#283777aa':'#89123799',null);
    shape('M44 -96 Q74 -84 85 -58',null,ink,3);
    shape('M-64 -73 Q-39 -111 12 -118 M101 -89 Q119 -72 122 -44',null,'#fff9d659',6);
    shape('M-83 -53 Q-45 -85 -4 -78 Q-50 -73 -79 -44Z',blueHat?'#30448761':'#9e283151',null);
    if (blueHat) for (const q of [[-11,-98,12],[27,-69,14],[-38,-58,10],[74,-103,10],[109,-57,9],[31,-116,6]]) star(...q);
    pom(129,20,1.26);
  } else if (!open) {
    if (rib) {
      const dome=new Path2D('M-99 17 C-104 -56 -64 -109 0 -109 C66 -109 101 -51 99 8 Q8 -27 -99 17Z');
      shape(dome,blue,ink);
      ctx.save();ctx.clip(dome);
      for (const x of [-85,-55,-23,13,49,79]) {
        const seam='M0 -108 Q'+x+' -95 '+x+' 0';
        shape(seam,null,'#283c8966',3);
        ctx.save();ctx.translate(3,0);shape(seam,null,'#ffffff36',2);ctx.restore();
      }
      shape('M-104 8 C-85 -48 56 -64 104 -33 V22 H-104Z','#233b783f',null);
      ctx.restore();
      pom(kind==='bunny' ? 27 : 0,-122,1.28);
    } else {
      shape('M-99 19 C-102 -45 -75 -94 -3 -94 C68 -94 100 -58 99 9 C69 -8 -52 -6 -99 19Z',red,ink);
      shape('M-76 6 Q-71 -72 0 -94 Q-14 -68 -4 -8 M0 -94 Q66 -81 74 -7',null,'#972431aa',2.8);
      shape('M-61 -46 Q-49 -69 -26 -77 M3 -80 Q0 -56 2 -32',null,'#fff1cb6a',4);
      oval(kind==='bunny'?12:0,-94,11,6,red,ink,3);
      if (id==='starcap') {
        if (frog) star(20,-48,20);
        else if (kind==='fox') star(18,-53,16);
        else if (kind==='panda' || kind==='bear') star(11,-56,20);
        else if (kind==='cat') star(12,-54,17);
        else star(36,-48,20);
      }
    }
  }
  if (open || rib || type==='stocking') {
    const cuff=rib ? gradient(-3,-40,7,19,'#88caff','#6199ee','#4569c3')
      : type==='stocking' ? cream : cloth;
    if (id==='santa') {
      shape(STUDIO_SANTA_EDGE+' Q111 -15 105 -3 Q109 16 95 16 Q82 20 74 11 Q60 15 50 6 Q32 10 22 4 Q6 10 -5 5 Q-14 13 -30 9 Q-41 19 -57 16 Q-66 28 -78 24 Q-88 35 -95 29Z',cream);
    } else {
      shape('M-98 28 Q-108 20 -101 -7 C-95 -37 59 -58 95 -28 Q104 -20 103 9 Q103 17 96 15 C64 -6 -55 -1 -93 28 Q-96 30 -98 28Z',cuff,rib?ink:open?ink:outline);
    }
    shape('M-94 -6 C-66 -32 59 -45 90 -23',null,'#fffdf685',4);
    if (rib) {
      for (let x=-90;x<=90;x+=18) {
        const y=-38+.0027*(x-22)**2;
        shape('M'+x+' '+y+' q-4 15 1 30',null,'#28398588',2.5);
        shape('M'+(x+4)+' '+y+' q-4 15 1 27',null,'#dbefff59',2);
      }
    } else if (open) {
      shape('M-100 12 C-59 -20 65 -31 100 -7',null,green?'#fff9bc':pink?'#ffe1d5':'#d6b4bd',green?7:3);
    }
  }
  if (type==='bill') {
    if (!open) {
      shape(STUDIO_CAP_BAND,gradient(-80,-18,-75,22,'#ff9071','#f65542','#cd2731'),ink,2.8);
      shape('M-96 4 Q-76 -11 -25 -16',null,'#ffc097ab',2.6);
    }
    shape('M-51 8 C28 -31 145 -5 142 16 Q139 32 107 23 C65 11 9 15 -43 16Z',green?'#46743c':pink?'#ae4564':'#962036',ink);
    shape('M-54 8 C-8 -23 75 -26 105 -9 Q142 5 142 15 Q141 22 129 21 C73 3 15 18 -46 15 Q-59 15 -54 8Z',
      gradient(0,-13,2,17,...(green ? ['#d8f579','#98cb3d','#6d9f28'] : pink ? ['#ffd2e0','#ff93b5','#e85470'] : ['#ff9873','#fa4e4a','#bf2334'])),ink);
    shape('M-42 8 C14 -8 91 -10 130 14',null,'#fff8cf88',3.2);
    if (green) {
      shape('M-55 -21 Q-81 -15 -82 -49 Q-54 -48 -55 -21', '#739f35',ink);
      oval(-50,-21,21,21,'#fff2ad',ink,3);
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        oval(-50+10*Math.cos(a),-21+10*Math.sin(a),6.8,3.5,'#f49b33',null,0,a);
      }
    }
  }
}


// The near ear turns in front of a chef's hat. Trace the ear down to
// its root rather than clipping it at the straight edge of the cuff.
const STUDIO_TOQUE_EARS = {};
for (const [kind,[edge,clipX]] of Object.entries({
  bear:['M110 45 Q116 62 103 76',14],
  panda:['M103 37 Q115 54 104 65',17],
  bunny:['M105 79 Q109 110 105 127',10],
  cat:['M123 59 Q137 73 140 82',19],
  fox:['M143 59 Q160 77 160 89',27]
})) {
  STUDIO_TOQUE_EARS[kind]={
    clipX,
    outline:new Path2D(edge),
    mask:new Path2D(edge+' v35 H0 V0 H142 Z')
  };
}
const STUDIO_CAP_EDGE = 'M-101 0 C-81 -20 -9 -28 50 -23 Q86 -21 99 -10';
const STUDIO_CAP_BAND = new Path2D(STUDIO_CAP_EDGE+' L99 8 Q-17 -13 -92 24 Q-103 28 -101 0Z');
const STUDIO_SANTA_EDGE = 'M-95 29 Q-111 23 -104 7 Q-110 -7 -94 -16 Q-92 -28 -71 -29 Q-61 -41 -44 -37 Q-31 -49 -12 -43 Q3 -52 19 -45 Q38 -52 52 -43 Q71 -47 82 -37 Q99 -36 99 -23';
function studioEarOpenings(H,id) {
  const kind = wearKind(H.picture);
  const {ears,curl} = STUDIO_HEADS[kind];
  if (curl && ['headband','visor','citrusvisor'].includes(id)) {
    const I = H.img, a = CH_PIC_ART[H.picture];
    ctx.save();
    ctx.translate(I.ox,I.oy);ctx.scale(I.w/a.w,I.h/a.h);
    ctx.clip(wearPath(curl));ctx.drawImage(a.im,0,0);ctx.restore();
    return;
  }
  if (id==='toque') {
    const ear=STUDIO_TOQUE_EARS[kind];
    if (ear) {
      const I=H.img, a=CH_PIC_ART[H.picture];
      ctx.save();
      ctx.translate(I.ox,I.oy);ctx.scale(I.w/a.w,I.h/a.h);
      ctx.lineCap='round';
      ctx.lineWidth=8;ctx.strokeStyle='#7a422537';ctx.stroke(ear.outline);
      ctx.save();ctx.clip(ear.mask);
      ctx.drawImage(a.im,0,0);
      ctx.restore();
      ctx.lineWidth=4;ctx.strokeStyle='#6a3926';ctx.stroke(ear.outline);
      ctx.restore();
    } else if (ears) {
      const I=H.img, a=CH_PIC_ART[H.picture];
      ctx.save();
      ctx.translate(I.ox,I.oy);ctx.scale(I.w/a.w,I.h/a.h);
      ctx.clip(wearPath(ears[0]));ctx.drawImage(a.im,0,0);ctx.restore();
    }
  }
}
// Fabric bows are clipped to two curved loops. Use the same local space
// as the painted bow so a clip can move with a band or the ear beneath it.
function studioBow(A) {
  ctx.save();
  ctx.scale(A.w/100,A.h/82);
  ctx.translate(50,41);
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1);
    ctx.beginPath();ctx.moveTo(3,-7);
    ctx.bezierCurveTo(38,-39,47,-31,46,-3);
    ctx.bezierCurveTo(47,28,37,31,3,8);ctx.closePath();
    const g=ctx.createLinearGradient(0,-25,0,23);
    g.addColorStop(0,'#fffad6');g.addColorStop(.6,'#e7ed9b');g.addColorStop(1,'#94b546');
    ctx.fillStyle=g;ctx.fill();
    ctx.save();ctx.clip();ctx.fillStyle='#648e22a0';
    for(let i=-26;i<47;i+=16) {
      ctx.fillRect(i,-36,8,72);ctx.fillRect(0,i,50,8);
    }
    ctx.restore();ctx.lineWidth=3;ctx.strokeStyle='#6e451d';ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();ctx.ellipse(0,0,12,14,0,0,TAU);ctx.fillStyle='#aac83a';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle='#6e451d';ctx.stroke();
  ctx.restore();
}
