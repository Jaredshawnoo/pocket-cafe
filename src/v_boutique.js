/* Stable IDs: a collection's array position + 1 is its saved and network ID.
   Each row defines a name, two colours, a signature illustration and a price tier. */
const SET_NEED=[0,0,3,6, 10,15,20,25, 30,40,50,60, 75,90,105,120, 140,160,180,200, 230,260,290,320, 350,390,430,470,510,550,600, 720];
const collections=[
  ['Cherry Picnic','#e55869','#509b7a','cherries',1],
  ['Honeycomb','#e6a32b','#905238','bee',1],
  ['Blue Lagoon','#459cce','#61c5b1','fish',1],
  ['Rose Tea','#df729b','#935587','heart',1],
  ['Lemon Grove','#eeb533','#609950','lemon',2],
  ['Forest Walk','#499077','#d38a53','mushroom',2],
  ['Cloud Nine','#7faadf','#b69ae1','cloud',2],
  ['Berry Basket','#9768bc','#678ccb','grapes',2],
  ['Daisy Meadow','#6eb674','#ebad3b','daisy',3],
  ['Campfire','#c96842','#66588a','fire',3],
  ['Panda Pantry','#447a78','#455469','panda',3],
  ['Cotton Candy','#f281ac','#67b3dc','bow',3],
  ['Maple Lodge','#b95941','#db9b42','leaf',4],
  ['Peach Orchard','#ec8c61','#59896a','peach',4],
  ['Snow Day','#639bc2','#6575bd','snow',4],
  ['Lucky Clover','#339e74','#e1ba55','clover',4],
  ['Coral Reef','#d75d7a','#4b9bab','shell',5],
  ['Cocoa Club','#965943','#dc9e72','cookie',5],
  ['Lavender Lane','#9363c1','#659581','lavender',5],
  ['Kitten Corner','#e59a46','#b9646c','cat',5],
  ['Ruby Palace','#bf4163','#e7ab47','gem',7],
  ['Midnight Sky','#44528f','#d39c52','moon',8],
  ['Shooting Stars','#7552a5','#4089b6','star',9],
  ['Royal Garden','#266b69','#ca8b31','crown',10],
  // Added Dec 16 (Jared: "add more items"), each opening at more stars.
  ['Sunflower Farm','#e1a024','#5f8f3e','sunflower',11],
  ['Rainbow Bakery','#e2607d','#4f9fd8','rainbow',12],
  ['Ocean Breeze','#3b86b3','#e9b850','anchor',13],
  ['Strawberry Fields','#d94459','#4b955a','strawberry',14],
  ['Pumpkin Patch','#dc7428','#6b8b39','pumpkin',15],
  // Premium (Jared, Dec 17: "I want the best cool styles to be super expensive"): price tiers 24 and 30, were 16 and 18.
  ['Candy Castle','#e374b0','#8a73d2','castle',24],
  ['Northern Lights','#2f9c8d','#6a55b5','aurora',30],
  // The last one, and the hardest: every other set finished and 720 of the 780 stars. Legendary: tier 60, was 20.
  ['Solid Gold','#e8a90f','#fff1a6','trophy',60]
].map(([name,a,b,icon,tier],i)=>({name,a,b,icon,tier,id:i+1,need:SET_NEED[i],gold:icon==='trophy',edge:icon==='trophy'?'#7d4a06':shade(a,-0.45),pale:shade(a,0.74),
  rank:tier>=40?'Legendary':tier>=24?'Premium':''}));
// Prices already paid stay paid: a price only applies to a piece when it's bought, so owners keep every piece.
// The richer gold used inside the gold pieces (the wall paint stays the soft pale so food still stands out).
const GOLD_RICH='#ffd65a';
// Stars (all shops together, as in totalStars) that open each set. Kids mode has 300 stars in all, so its
// numbers shrink to match. A set with a piece already bought stays open, so nothing a chef started is locked.
STICKERS.push({id:'solid_gold',name:'Solid gold',how:'Collect every Solid Gold piece',bg:'#fff0a0',draw:r=>emblem(collections[collections.length-1],0,0,r*0.62)});
const setStars=c=>isKids()?Math.ceil(c.need*300/780):c.need;
const otherSetsDone=c=>collections.every(o=>o===c||setCount(o)===10);
function setOpen(c){
  if(setCount(c)>0)return true;
  return totalStars()>=setStars(c)&&(!c.gold||otherSetsDone(c));
}
function setNeedText(c){
  const left=setStars(c)-totalStars();
  return left>0?'Earn '+left+' more \u2605':c.gold&&!otherSetsDone(c)?'Finish every other set':'';
}
const pieces=['Flags','Planters','Lights','Curtains','Lamps','Wallpaper','Booths','Tile trim','Counter','View','Clock'];
const pieceCost=(set,slot)=>coinCost([60,90,110,135,150,180,210,230,260,300,0][slot]*set.tier);
const hasPiece=(set,slot,stock=save.stock)=>!!((stock?.[set.id]|0)&(1<<slot));
const setCount=set=>pieces.slice(0,10).filter((_,i)=>hasPiece(set,i)).length;
const collectionSize=()=>collections.reduce((n,c)=>n+setCount(c),0);
const pieceAt=(slot,room=roomStyle())=>collections[room[5+slot]-1];
function fittedPieces(id) {
  return pieces.map((_,i)=>{
    const n=save.fitted?.[id]?.[i];
    return boardNumber(n,collections.length) && n && hasPiece(collections[n-1],i)?n:0;
  });
}
// Draw small enamel badges, also used as prints, ornaments and clock faces.
// Solid Gold's metal sheen: a soft repeating band of bright streaks and a warm shadow, laid over each fill (see fs in c_art.js).
// Drawn as a gradient strip, so it stays smooth at any size, 3x phones too.
let goldTile=null;
function goldSheen(){
  if(!goldTile){
    goldTile=document.createElement('canvas');goldTile.width=4;goldTile.height=192;
    const g=goldTile.getContext('2d'),gr=g.createLinearGradient(0,0,0,192);
    for(const [t,col] of [[0,'rgba(255,255,255,0)'],[0.1,'rgba(255,255,240,.62)'],[0.16,'rgba(255,255,255,.18)'],[0.3,'rgba(255,240,190,0)'],
      [0.52,'rgba(150,78,0,.2)'],[0.66,'rgba(150,78,0,.06)'],[0.8,'rgba(255,255,230,.3)'],[0.86,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,0)']])gr.addColorStop(t,col);
    g.fillStyle=gr;g.fillRect(0,0,4,192);
  }
  const pat=ctx.createPattern(goldTile,'repeat');
  pat.setTransform?.(new DOMMatrix().rotateSelf(-32).scaleSelf(0.25));
  return pat;
}
// Run a drawing with the gold sheen on (and put back what was there, so nesting is safe).
function withGold(on,fn){const prev=GOLD_SHEEN;GOLD_SHEEN=on?goldSheen():prev;try{fn();}finally{GOLD_SHEEN=prev;}}
function emblem(c,x,y,r) {
  if(c.gold&&!GOLD_SHEEN)return withGold(true,()=>emblem(c,x,y,r));
  ctx.save();ctx.translate(x,y);ctx.scale(r/16,r/16);
  const {a,b,edge:e}=c, ivory='#fff8de',gold='#ffce53',dark='#493346',green='#459a63';
  const dot=(x,y,r,col)=>circ(x,y,r,col,1.6,e);
  const petal=(x,y,r,angle,col)=>{leafPath(x,y,r,angle);fs(col,1.2,e);};
  const poly=(coords,col)=>{ctx.beginPath();for(const [px,py] of coords)ctx.lineTo(px,py);ctx.closePath();fs(col,1.8,e);};
  const face=()=>{for(const j of [-1,1])circ(j*5,1,1.8,dark,0);ell(0,5,2,1.3,dark,0);};
  switch(c.icon){
    case 'cherries':
      line(-7,5,1,-10,2.5,green);line(8,6,1,-10,2.5,green);petal(7,-11,8,1.7,green);
      for(const j of [-7,7]){dot(j,6,7,a);circ(j-2,3,2,ivory,0);}break;
    case 'bee':
      for(const j of [-5,5])ell(j,-8,5,7,ivory,1.5,e);
      ell(0,3,14,10,gold,2,e);for(const j of [-6,1])line(j,-5,j,11,4,b);circ(8,1,2,dark,0);break;
    case 'fish':
      poly([[-5,0],[-15,-9],[-15,9]],b);ell(3,0,12,10,a,2,e);petal(0,4,6,1.3,b);dot(8,-2,2,ivory);break;
    case 'heart':heartPath(0,3,22);fs(a,2,e);ell(-6,-5,3,2,ivory,0);break;
    case 'lemon':ell(-1,2,14,11,gold,2,e);petal(7,-10,9,1.1,green);ell(-6,-2,4,2,ivory,0);break;
    case 'mushroom':rr(-6,0,12,14,4);fs(ivory,2,e);ctx.beginPath();ctx.arc(0,1,14,Math.PI,TAU);ctx.closePath();fs('#de624a',2,e);for(const j of [-7,0,7])circ(j,j?-3:-8,2.6,ivory,0);break;
    case 'cloud':for(const [u,v,s] of [[-8,3,7],[7,3,8],[0,-3,10]])dot(u,v,s,ivory);ell(0,3,13,6,ivory,0);face();break;
    case 'grapes':for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)dot((i-1+j/2)*9,j*8-5,5,a);petal(5,-13,8,1.35,green);break;
    case 'daisy':case 'clover':
      for(let i=0;i<(c.icon==='daisy'?8:4);i++){ctx.rotate(c.icon==='daisy'?Math.PI/4:Math.PI/2);ell(0,-8,c.icon==='daisy'?4:7,7,c.icon==='daisy'?ivory:a,1,e);}
      dot(0,0,5,gold);break;
    case 'fire':poly([[-13,4],[-9,-9],[-4,-4],[2,-16],[13,3],[8,12],[-6,13]],'#f06e42');poly([[-6,7],[1,-5],[6,7],[0,13]],gold);break;
    case 'panda':case 'cat':{
      const panda=c.icon==='panda';
      for(const j of [-1,1])if(panda)dot(9*j,-9,6,dark);else poly([[14*j,0],[13*j,-14],[3*j,-9]],a);
      ell(0,1,14,12,panda?ivory:a,2,e);
      if(panda)for(const j of [-6,6])ell(j,0,4,5,'#977f8a',0);
      face();break;}
    case 'bow':for(const j of [-1,1]){ell(j*9,0,6,11,a,2,e);line(j*5,0,j*11,0,2,e);}dot(0,0,5,b);break;
    case 'leaf':starPath(0,-2,15,7,0.55);fs(a,2,e);line(0,-4,0,15,2,b);break;
    case 'peach':dot(-5,2,10,a);dot(5,2,10,'#ffb58e');petal(4,-10,10,1.2,b);break;
    case 'snow':for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);for(const col of [e,ivory]){const w=col===e?4:2;line(0,0,0,-14,w,col);for(const j of [-5,5])line(0,-7,j,-11,w,col);}}break;
    case 'shell':for(let j=-2;j<=2;j++){ctx.save();ctx.translate(0,10);ctx.rotate(j*0.43);ell(0,-10,5,13,j%2?a:'#ffc2be',1,e);ctx.restore();}dot(0,10,5,ivory);break;
    case 'cookie':dot(0,0,14,'#eab26d');for(const [u,v] of [[-6,-6],[4,-8],[0,1],[8,5],[-6,7]])circ(u,v,2.6,dark,0);break;
    case 'lavender':line(0,-9,0,15,2,b);for(const j of [-1,1]){petal(5*j,9,8,j,green);for(let k=0;k<3;k++)dot(j*3,-10+5*k,3.6,a);}break;
    case 'gem':poly([[-15,-5],[-8,-12],[8,-12],[15,-5],[0,14]],a);line(-13,-5,13,-5,2,ivory);for(const j of [-5,5])line(j,-5,0,11,1.5,ivory);break;
    case 'moon':ctx.beginPath();ctx.arc(0,0,14,-1.25,1.25,true);ctx.quadraticCurveTo(-14,0,4,-13);fs(gold,2,e);starPath(9,-2,6);fs(ivory,1,e);break;
    case 'star':starPath(0,0,16,5,0.58);fs(gold,2,e);face();break;
    case 'crown':poly([[-12,10],[-15,-9],[-6,-2],[0,-14],[6,-2],[15,-9],[12,10]],gold);line(-11,6,11,6,2,e);dot(0,0,3,a);break;
    case 'sunflower':for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ell(0,-10,4,7,gold,1,e);}dot(0,0,7,'#8a5a2b');for(const [u,v] of [[-2,-2],[2,1],[-1,3]])circ(u,v,1.2,dark,0);break;
    case 'rainbow':for(const [r,col] of [[15,a],[11,gold],[7,b]]){ctx.beginPath();ctx.arc(0,6,r,Math.PI,TAU);fs(null,4,col);}for(const j of [-1,1])dot(j*12,8,4,ivory);break;
    case 'anchor':circ(0,-11,4,null,3,e);line(0,-7,0,12,4,e);line(-7,-3,7,-3,3,e);ctx.beginPath();ctx.arc(0,2,11,0.35,Math.PI-0.35);fs(null,4,e);for(const j of [-1,1])poly([[j*11,6],[j*14,1],[j*7,3]],a);break;
    case 'strawberry':ctx.beginPath();ctx.moveTo(0,14);ctx.bezierCurveTo(-18,2,-12,-10,0,-7);ctx.bezierCurveTo(12,-10,18,2,0,14);fs(a,2,e);
      for(const [u,v] of [[-5,-1],[4,-2],[0,5],[-3,8],[5,5]])ell(u,v,1,1.6,'#ffe9a0',0);for(const j of [-1,0,1])petal(j*5,-9,7,j*0.8-1.57,green);break;
    case 'pumpkin':for(const j of [-7,7,0])ell(j,3,j?8:9,11,j?shade(a,-0.08):a,2,e);rr(-2,-14,4,7,2);fs(green,1,e);petal(6,-11,6,0.4,green);break;
    case 'castle':rr(-12,-2,24,15,2);fs(b,2,e);for(const j of [-12,8]){rr(j,-10,5,23,1);fs(a,1.5,e);poly([[j-1,-10],[j+2.5,-16],[j+6,-10]],ivory);}rr(-3,4,6,9,3);fs(dark,0);starPath(0,-7,4,5);fs(gold,0);break;
    case 'aurora':for(const [y,col] of [[-6,a],[0,b],[6,'#9be3c9']]){ctx.beginPath();ctx.moveTo(-15,y);ctx.bezierCurveTo(-6,y-9,5,y+7,15,y-3);fs(null,4,col);}starPath(9,-11,4,5);fs(ivory,0);starPath(-10,10,3,5);fs(ivory,0);break;
    case 'trophy':{
      const metal=ctx.createLinearGradient(-11,-12,11,6);
      for(const [t,col] of [[0,'#fff6c4'],[0.3,'#ffd23d'],[0.55,'#e39a06'],[0.75,'#ffe680'],[1,'#b86e00']])metal.addColorStop(t,col);
      for(const j of [-1,1]){ctx.beginPath();ctx.arc(j*12,-6,5,j<0?Math.PI*0.5:Math.PI*1.5,j<0?Math.PI*1.5:Math.PI*0.5);fs(null,4.5,e);fs(null,2.2,'#ffcf3a');}
      ctx.beginPath();ctx.moveTo(-11,-12);ctx.lineTo(11,-12);ctx.quadraticCurveTo(11,5,0,6);ctx.quadraticCurveTo(-11,5,-11,-12);fs(metal,2,e);
      ctx.save();ctx.globalAlpha*=0.8;ell(-5,-6,2.2,4.5,'#ffffff',0);ctx.restore();
      rr(-3,6,6,5,1);fs('#f2b41e',1.5,e);rr(-9,11,18,5,2);fs(vgrad(11,16,'#ffe27a','#c98200'),1.5,e);starPath(1,-5,4.5,5);fs('#fffbe6',1,'#c98200');break;}
  }
  ctx.restore();
}
// The catalogue and the kitchens use the same drawings.
function pieceArt(c,slot,x,y,k=1,variant=0) {
  if(luxeArt(c,slot,x,y,k,variant))return; // the top sets draw their own pieces (zm_luxe.js)
  if(c.gold&&!GOLD_SHEEN){withGold(true,()=>pieceArt(c,slot,x,y,k,variant));return;}
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  const {a,b,edge:e,id}=c, p=c.gold?GOLD_RICH:c.pale, shape=id%4;
  const box=(x,y,w,h,r,col,lw=2)=>{rr(x,y,w,h,r);fs(col,lw,e);};
  const band=(x,y,w,h)=>box(x,y,w,h,Math.min(5,h/2),vgrad(y,y+h,shade(a,0.34),a));
  switch(slot){
    case 0:
      ctx.beginPath();ctx.moveTo(-20,-2);ctx.lineTo(20,-2);
      if(shape===0)ctx.arc(0,10,20,0,Math.PI);
      else {ctx.lineTo(18,shape===1?29:19);ctx.lineTo(0,shape===1?21:33);ctx.lineTo(-18,shape===1?29:19);}
      ctx.closePath();fs(variant===1?a:variant===2?b:p,2,e);line(-17,2,17,2,3,variant?'#ffe6a1':b);
      if(!variant)emblem(c,0,14,10);
      else {starPath(0,14,6,4);fs('#fff1bb',0);}break;
    case 1:
      for(let i=-2;i<=2;i++){
        leafPath(i*6,-33+Math.abs(i)*3,14,i*0.45);fs(i%2?'#73bf76':'#429169',1.6,'#357857');
      }
      box(-16,-22,32,22,shape*3+1,vgrad(-22,0,p,a));
      box(-19,-26,38,7,3,b);emblem(c,0,-10,9);emblem(c,0,-45,11);break;
    case 2:
      line(0,0,0,6+shape,2,e);
      if(variant){
        const bulb=variant===1?b:'#ffd470';
        circ(0,12,12,shade(bulb,0.3)+'55',0);circ(0,12,7,glow(-2,10,8,bulb),1.6,e);break;
      }
      circ(0,14,16,shade(a,0.5)+'55',0);
      if(shape===2){starPath(0,14,14,6,0.78);fs(p,1.4,e);}
      else box(-11,3,22,22,3+shape*3,p,1.5);
      emblem(c,0,14,9);break;
    case 3:
      box(-29,-30,58,60,4,p);
      for(const j of [-1,1]){box(j*20-8,-29,16,58,4,a);line(j*20,-26,j*20,26,3,p);box(j*20-9,7,18,6,2,b);}
      band(-33,-32,66,10);emblem(c,0,-6,11);break;
    case 4:
      line(0,-13,0,1,4,e);
      ctx.beginPath();ctx.moveTo(-33,31);
      if(shape===0)ctx.arc(0,31,33,Math.PI,TAU);
      else{ctx.lineTo(-9-shape*5,1);ctx.lineTo(9+shape*5,1);ctx.lineTo(33,31);}
      ctx.closePath();fs(vgrad(0,32,shade(a,0.46),a),3,e);
      ell(0,32,33,6,'#fff3bf',3,e);ell(0,34,9,5,'#fffef3',1.5,b);
      box(-8,-4,16,7,3,b);emblem(c,0,15,11);break;
    case 5:
      box(-32,-29,64,58,8,p);for(const j of [-20,0,20])line(j,-26,j,26,4,shade(a,0.54));
      emblem(c,0,0,19);break;
    case 6:
      box(-99,0,198,63,7+shape*6,vgrad(0,64,shade(a,0.4),a),3);
      stitch(-93,6,186,51,9);
      for(let j=-2;j<=2;j++)if(j) {
        if(shape%2)line(j*34,9,j*34,54,3,shade(a,-0.23));
        else circ(j*34,31,5,b,2,e);
      }
      circ(0,31,22,p,2,e);emblem(c,0,31,17);break;
    case 7:
      box(-40,-9,80,18,3,p,1);
      for(const j of [-1,1]){ctx.save();ctx.translate(j*22,0);ctx.rotate(Math.PI/4);box(-5,-5,10,10,shape,b,1);ctx.restore();}
      if(!variant)emblem(c,0,0,8);
      else{starPath(0,0,8,4);fs(b,0);}break;
    case 8:
      band(-36,-23,72,46);line(-34,-13,34,-13,4,p);line(-34,16,34,16,3,b);emblem(c,0,1,12);break;
    case 9:
      ctx.save();rr(-108,-75,216,150,14);ctx.clip();
      ctx.fillStyle=vgrad(-75,62,(id>20&&id<25)||c.icon==='aurora'?shade(a,-0.32):shade(a,0.42),p);ctx.fillRect(-108,-75,216,150);
      circ(55,-38,20,'#fff0be',0);
      for(let i=0;i<9;i++){starPath(-96+i*23,-60+(i*37)%42,i%2?3:5,4);fs('#fff',0);}
      for(let j=0;j<2;j++){
        const col=j?b:shade(b,0.38);
        if(shape===0)for(let i=-4;i<=4;i++){const h=30+(id+i*7+40)%32;box(i*34-16,65-h+j*26,30,h,3,col,1);for(let t=0;t<3;t++)line(i*34-8,74-h+j*26+t*9,i*34+6,74-h+j*26+t*9,3,p);}
        else if(shape===1)for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*64-55,75);ctx.lineTo(i*64+j*22,-24+Math.abs(i)*10+j*32);ctx.lineTo(i*64+60,75);fs(col,0);}
        else for(let i=-3;i<=3;i++)ell(i*57+j*21,shape===2?35+j*29:46+j*25,54,shape===2?48:23,col,0);
      }
      if(c.icon==='crown'){
        for(const j of [-1,0,1]){
          const x=j*27,y=j?-6:-27;
          box(x-11,y,22,70,2,'#ffdf9d');
          ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x,y-23);ctx.lineTo(x+15,y);fs(a,1.5,e);
          line(x,y+8,x,y+17,5,e);line(x,y-24,x,y-33,2,b);
          ctx.beginPath();ctx.moveTo(x,y-34);ctx.lineTo(x+12,y-30);ctx.lineTo(x,y-26);fs('#f27365',0);
        }
      } else if(c.icon==='fish'||c.icon==='shell'){
        for(let i=0;i<12;i++)circ((i*41)%200-100,60-(i*17)%94,3+i%5,'#ffffff50',1,'#ffffffe0');
        for(let j=-1;j<=1;j++){leafPath(72+j*8,49,22,j*0.4);fs('#428e76',1,e);}
      } else if(c.icon==='snow'||c.icon==='moon'||c.icon==='star'){
        for(let j=0;j<5;j++){
          const x=9+j*22;
          for(let i=0;i<3;i++){const y=3+j%2*11+i*14;
            ctx.beginPath();ctx.moveTo(x-11-i*2,y+26);ctx.lineTo(x,y);ctx.lineTo(x+11+i*2,y+26);fs(i===0?'#eefaff':'#3b7978',0);}
        }
      }
      emblem(c,-54,-37,22);ctx.restore();break;
    case 10:
      circ(0,0,30,'#efb845',3,'#985626');circ(0,0,24,p,3,e);
      for(let j=0;j<12;j++){ctx.rotate(Math.PI/6);circ(0,-20,1.8,b,0);}
      line(0,0,-10,-7,3,e);line(0,0,12,-11,3,e);circ(0,0,3,a,1,e);
      emblem(c,0,15,8);break;
  }
  // Solid Gold sparkles on every piece (no sheen on the sparkles themselves).
  if(c.gold){
    GOLD_SHEEN=null;
    for(const [u,v,q] of goldStars(slot)){starPath(u,v,q,4,0.35);fs('#fffbe0',1.2,'#c98a00');}
  }
  ctx.restore();
}
// Where each Solid Gold piece sparkles, in the piece's own units: [x, y, size].
function goldStars(slot){
  const w=[20,24,14,30,30,30,90,38,34,96,28][slot], cy=[12,-20,14,0,15,0,31,0,0,0,0][slot], r=Math.max(3,Math.min(6,w*0.18));
  return [[-0.8,-0.75,1],[0.85,-0.2,0.8],[-0.25,0.8,0.7]].map(([u,v,q])=>[u*w,cy+v*Math.min(w,40),r*q]);
}
// A gentle twinkle over the gold pieces, drawn live just above the café's cached background and under every station,
// guest and order bubble. With Reduce motion on the sparkles stay still (they're already painted on each piece).
function goldTwinkle(spots){
  if(S().reduceMotion)return;
  spots.forEach(([x,y,r],i)=>{
    const ph=(T*0.55+i*0.618)%1, s=ph<0.35?Math.sin(ph/0.35*Math.PI):0;
    if(s<=0.02)return;
    ctx.save();ctx.globalAlpha*=s;ctx.translate(x,y);ctx.rotate(ph*1.2);
    circ(0,0,r*1.25,'rgba(255,236,150,.35)',0);
    starPath(0,0,r*(0.6+0.6*s),4,0.28);fs('#fffdf0',1.4,'#d08f00');
    ctx.restore();
  });
}
// Twinkle spots for the gold pieces up in this café (stage units), by layer: 'wall' above the wall, 'front' on the counter.
function goldSpots(layer){
  const g=c=>c?.gold, out=[];
  if(layer==='wall'){
    if(g(pieceAt(9)))out.push([452,92,7],[575,170,6]);
    if(g(pieceAt(3)))out.push([368,100,6],[632,180,6]);
    if(g(pieceAt(10)))out.push([280,132,6]);
    if(g(pieceAt(4)))out.push([226,40,6],[776,46,6]);
    if(g(pieceAt(0)))out.push([140,72,5],[860,68,5]);
    if(g(pieceAt(1)))out.push([418,178,5]);
    if(g(pieceAt(2)))out.push([330,222,5],[700,226,5]);
    if(g(pieceAt(5)))out.push([60,140,5],[950,120,5]);
    if(g(pieceAt(6)))out.push([250,284,6],[755,290,6]);
  }else{
    if(g(pieceAt(8)))out.push([150,330,6],[690,338,5]);
    if(g(pieceAt(7)))out.push([420,359,5],[880,359,5]);
  }
  return out;
}
function boutiqueWall(c){
  if(luxeLayer('wall',c))return;
  ctx.save();
  for(let i=Math.floor(VX0/72);i<VX1/72;i++){
    const x=i*72;
    if(c.id%3===0)line(x,VY0,x,255,16,'rgba(255,255,255,.32)');
    for(let j=0;j<4;j++){
      const y=31+j*66, u=x+36+(j%2)*36;
      if(c.id%3===1){ctx.save();ctx.translate(u,y);ctx.rotate(Math.PI/4);rr(-21,-21,42,42,6);fs('rgba(255,255,255,.36)',0);ctx.restore();}
      if((i+j)%3===0){ctx.globalAlpha=0.32;emblem(c,u,y,13);ctx.globalAlpha=1;}
      else {starPath(u,y,5,c.id%2?4:6);fs('#ffffff99',0);}
    }
  }
  ctx.restore();
}
function boutiqueCounter(c){
  if(luxeLayer('counter',c))return;
  ctx.save();
  if(c.gold){ctx.globalAlpha=0.7;ctx.beginPath();ctx.rect(VX0-2,318,VX1-VX0+4,34);ctx.fillStyle=goldSheen();ctx.fill();ctx.globalAlpha=1;}
  for(let i=Math.floor(VX0/96);i<VX1/96;i++) {
    const x=i*96+48;
    if(i%3===1)emblem(c,x,335,12);
    else for(const j of [-24,0,24]){
      starPath(x+j,335,j?4:7,4);fs(c.pale,0);
    }
    ctx.save();ctx.globalAlpha=0.13;
    for(let y=393;y<VY1;y+=64){
      if(c.id%4===0){
        line(x-48,y-31,x,y+1,3,c.pale);line(x,y+1,x+48,y-31,3,c.pale);
        line(x-48,y+31,x,y-1,3,c.pale);line(x,y-1,x+48,y+31,3,c.pale);
        starPath(x,y,9,4);fs('#fff',0);
      }else if(c.id%4===1){
        rr(x-46,y-30,92,60,9);fs(c.pale,2,c.edge);
      }else if(c.id%4===2){
        ctx.beginPath();ctx.moveTo(x-48,y-12);ctx.bezierCurveTo(x-23,y+46,x+26,y-37,x+48,y+2);fs(null,5,c.pale);
      }else{
        rr(x-46,y-30,45,30,2);fs('#fff',0);
        rr(x+1,y+1,45,30,2);fs('#fff',0);
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
/* Purchases belong to one chef. Only what is on display varies by shop. */
const decorStore={};
function pinnedPiece(){
  const w=save.decorGoal;
  if(!w || !boardNumber(w.set,collections.length-1) || !boardNumber(w.slot,9) || !(SHOP_LIST.includes(w.id)||SHOPS[w.id]?.district)) return;
  if(!hasPiece(collections[w.set],w.slot)) return w;
}
function goalNotice(){
  const w=pinnedPiece();
  if(!w)return;
  const c=collections[w.set], left=pieceCost(c,w.slot)-save.coins;
  saveNotice(true,c.name+' '+pieces[w.slot]+(left>0?'  /  '+left+' coins to go':'  /  Ready to buy!'));
}
function decorCommit(action){
  const {id,set,slot}=decorStore,c=collections[set],owned=hasPiece(c,slot);
  const cost=pieceCost(c,slot), fitted=fittedPieces(id), next={...save};
  if(action==='pin'){
    if(owned || slot===10 || !setOpen(c))return false;
    const w=pinnedPiece();
    next.decorGoal=w?.set===set && w.slot===slot && w.id===id?null:{id,set,slot};
  }else{
    if(action==='buy'){
      if(owned || slot===10 || !setOpen(c) || !boardNumber(save.coins) || save.coins<cost)return false;
      next.coins-=cost;
      const mask=((save.stock?.[c.id]||0)&1023)|(1<<slot);
      next.stock={...save.stock,[c.id]:mask===1023?2047:mask};
      if(save.decorGoal?.set===set && save.decorGoal.slot===slot)next.decorGoal=null;
    } else if(action==='set'){
      if(setCount(c)!==10)return false;
      fitted.fill(c.id);
    } else if(action!=='toggle' || !owned)return false;
    if(action!=='set')fitted[slot]=action==='toggle' && fitted[slot]===c.id?0:c.id;
    next.fitted={...save.fitted,[id]:fitted};
  }
  if(!writeVerified(SAVE_KEY,next)){saveNotice(false,'Could not save. Check device storage.');return false;}
  save=next;bgCache.clear();
  decorStore.confirm=false;decorStore.full=false;
  decorStore.current=action!=='pin';
  decorStore.lock=T+0.35;
  if(action==='buy'){
    sfx.buy();buzz(20);
    burst(250,330,28,{shape:'star',colors:CONFETTI,speed:230,g:330,size:11});
    if(setCount(c)===10){decorStore.slot=10;decorStore.current=false;sfx.fanfare();saveNotice(true,c.gold?'Solid Gold complete! You did it!':'Set complete! Bonus clock unlocked.');if(c.gold)award('solid_gold');}
  }else sfx.pop();
  return true;
}
function decorThumb(c,i,x,y){
  const scale=[1.25,0.84,1.9,0.77,0.81,0.77,0.36,0.88,0.84,0.32,0.78][i];
  pieceArt(c,i,x,y+[ -18,23,-25,0,-10,0,-11,0,0,0,0 ][i],scale);
}
// The header standard (STYLE-GUIDE 4.1): the title pill in the middle, the coins beside Back.
function decorHeading(label){ menuTitle(label,'#b64a48'); menuCoins(); }
// Decor collections' rows: the shop buttons under the header (88 tall, SP.m apart), then the two panels.
const DC_ROW = HDR.row2 + 44, DC_TOP = DC_ROW + 44 + SP.s, DC_DY = DC_TOP - 186;
const dcShopX = i => rowLeft(5 * 164 + 4 * SP.m, HDR.row2) + 82 + i * (164 + SP.m);
// A small tag for the top sets: gold "Legendary" or purple "Premium". Short words a young reader knows from games.
function rankTag(c,x,y,k=1){
  if(!c.rank)return;
  ctx.save();ctx.translate(x,y);ctx.scale(k,k);
  // the word stays TY.min on the stage whatever the tag's scale
  const gold=c.rank==='Legendary', f=Math.max(18,TY.min/k); ctx.font=`700 ${f}px ${FONT}`; const w=Math.max(gold?128:110,ctx.measureText(c.rank).width+24), h=f+12;
  rr(-w/2,-h/2,w,h,h/2);fs(gold?goldMetal(-h/2,h/2):vgrad(-h/2,h/2,'#c9a2f2','#8a5cc4'),3,gold?'#7d4a06':'#553080');
  if(gold)withGold(true,()=>{rr(-w/2+3,-h/2+3,w-6,h*0.4,h*0.2);fs('rgba(255,255,255,.35)',0);});
  txt(c.rank,0,-1,f,'#ffffff','center',700,true,gold?'#8a5200':'#4a2a70');
  ctx.restore();
}
// Polished gold for cards and tags: deep amber, bright band, deep amber.
function goldMetal(y0,y1){
  const g=ctx.createLinearGradient(0,y0,0,y1);
  for(const [t,col] of [[0,'#fff3b8'],[0.28,'#ffd23d'],[0.55,'#e8a20c'],[0.7,'#ffe27a'],[1,'#c07a00']])g.addColorStop(t,col);
  return g;
}
// A soft light that slides across a gold card now and then (still with Reduce motion).
function goldSweep(x,y,w,h,r){
  if(S().reduceMotion)return;
  const t=(T*0.4)%1.6;if(t>1)return;
  ctx.save();rr(x,y,w,h,r);ctx.clip();
  const sx=x-60+(w+120)*t, g=ctx.createLinearGradient(sx-40,0,sx+40,0);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.translate(sx,y+h/2);ctx.transform(1,0,-0.4,1,0,0);ctx.translate(-sx,-(y+h/2));
  ctx.fillStyle=g;ctx.fillRect(sx-40,y,80,h);
  ctx.restore();
}
function setBook(){
  const d=decorStore;
  decorHeading('Collections   '+collectionSize()+' / '+collections.length*10);
  collections.slice(d.page*12,d.page*12+12).forEach((c,i)=>{
    const {x,y}=sbPos(i),n=setCount(c),open=setOpen(c);
    rr(x-106,y-63,212,126,21);fs(c.gold?goldMetal(y-63,y+63):open?'#fff9ed':'#efe4da',c.gold?4.5:3,c.gold?'#7d4a06':open?c.edge:'#c9b2a2');
    if(c.gold){rr(x-99,y-56,198,112,16);fs(null,2,'rgba(255,250,220,.8)');goldSweep(x-106,y-63,212,126,21);}
    ctx.save();if(!open)ctx.globalAlpha=0.5;circ(x,y-25,28,c.gold?'#fff6d0':c.pale,2,c.gold?'#7d4a06':c.a);emblem(c,x,y-25,21);ctx.restore();
    if(c.gold)goldTwinkle([[x-70,y-38,7],[x+66,y-14,6],[x+44,y-48,5]]);
    rankTag(c,x-52,y-58,0.8);
    fittedLabel(c.name,x,y+19,190,22,open?INK:'#8a7060');
    if(!open){lockIcon(x-80,y+44,0.5);fittedLabel(setNeedText(c),x+12,y+44,164,TY.min,'#8a5a3a');return;}
    rr(x-88,y+38,100,12,6);fs('#efdecb',0);
    if(n){rr(x-88,y+38,n*10,12,6);fs('#259769',0);}
    fittedLabel(n+'/10',x+56,y+44,72,TY.min,'#755037');
    if(n===10)selectionMark(x+82,y-40);
  });
  bookPages().forEach((label,i)=>cafeButton(bookPageX(i),SB_PAGEY,236,label,d.page===i?'#24866c':'#99715a',57));
}
// The set book's grid (STYLE-GUIDE 4.1): 4 x 3 cards SP.m apart from the first row under the header,
// slid right only as far as it takes to clear the Back button; the page buttons SP.m under it.
const sbPos=i=>({x:rowLeft(4*216+3*SP.m,HDR.row2)+108+(i%4)*(216+SP.m),y:HDR.row2+66+Math.floor(i/4)*(132+SP.m)});
const SB_PAGEY=HDR.row2+3*132+3*SP.m+43;
const bookPages=()=>Array.from({length:Math.ceil(collections.length/12)},(_,i)=>'Sets '+(i*12+1)+' to '+Math.min(collections.length,i*12+12));
const bookPageX=i=>500+(i-(bookPages().length-1)/2)*(250+SP.m);
function decorConfirm(c){
  const d=decorStore, cost=pieceCost(c,d.slot), w=pinnedPiece(), ready=save.coins>=cost;
  const pinned=w?.set===d.set && w.slot===d.slot && w.id===d.id;
  fillView('rgba(64,29,33,.56)');boardPanel(213,84,574,446);
  fittedLabel(c.name+' '+pieces[d.slot],500,134,519,32,c.gold?'#8a5200':INK);
  rankTag(c,500,99);
  circ(500,218,59,c.pale,3,c.a);ctx.save();ctx.translate(500,218);ctx.scale(1.48,1.48);
  decorThumb(c,d.slot,0,0);ctx.restore();
  fittedLabel(ready?'Buy once and use in every shop':(cost-save.coins)+' more coins needed',500,310,527,24,'#85513d');
  fittedLabel(ready?'Put it in '+SHOP_NAME(d.id)+' now':'Pin this goal to see progress after shifts',500,348,516,21);
  if(ready)fittedLabel(save.coins+' coins  -  '+cost+'  =  '+(save.coins-cost)+' left',500,388,514,23,'#207355');
  else fittedLabel('Replay levels or try Chef Challenge',500,388,514,21,'#207355');
  cafeButton(361,466,218,'Cancel','#9462b8',62);
  cafeButton(631,466,240,ready?'Buy for '+cost:pinned?'Unpin goal':'Pin goal','#218265',62);
}
function selectDecor(changes){
  Object.assign(decorStore,{current:false,full:false,confirm:false},changes);
  sfx.pop();
}
// The round Back button: closes what's open first, then leaves for the shop screen (or the kitchen's page).
function decorBack(){
  const d=decorStore,id=d.id;
  if(d.zoom)d.zoom=false;
  else if(d.confirm)d.confirm=false;
  else if(d.book)d.book=false;
  else if(SHOPS[id]?.district&&townUps!==id)backDistrict(SHOPS[id].index);
  else go('shop');
}
screens.boutique={
  enter(){
    const w=pinnedPiece();
    Object.assign(decorStore,{id:mkShop,set:0,slot:0,page:0,book:false,zoom:false,full:false,current:false,confirm:false,lock:0},w && (w.id===mkShop || (!SHOPS[mkShop]?.district && !SHOPS[w.id]?.district)) ? w : {});
  },
  draw(){
    drawMapBg(false);
    const d=decorStore,{id,slot,set}=d,c=collections[set],n=setCount(c);
    if(d.book)return setBook();
    decorHeading('Decor collections');
    if(SHOPS[id]?.district) fittedLabel(SHOP_NAME(id),500,DC_ROW,650,29);
    else SHOP_LIST.forEach((shop,i)=>cafeButton(dcShopX(i),DC_ROW,159,SHOP_NAME(shop),shop===id?'#238773':'#98705d',54));
    ctx.save(); ctx.translate(0, DC_DY); // the panels sit SP.s under the shop buttons
    const room=shopRoom(id),used=fittedPieces(id),equipped=room[5+slot]===c.id,owned=hasPiece(c,slot);
    if(d.full) room.splice(5,11,...pieces.map(()=>c.id));
    else if(!d.current)room[5+slot]=c.id;
    boardPanel(33,186,430,405);
    fittedLabel(d.full?'Full set preview':d.current?'In your shop':'Try it in '+SHOP_NAME(id),248,219,392,25,'#895031');
    roomPreview(id,room,47,246,402);
    circ(424,271,18,'#fffdf3',2,'#794830');
    circ(421,268,7,null,2.5,INK);line(426,273,433,280,3,INK);
    fittedLabel(d.full?c.name+' collection':c.name+' '+pieces[slot],248,449,401,25);
    const price=pieceCost(c,slot), open=setOpen(c), label=owned?equipped?'Remove':'Use free':slot===10?'Collect all 10':!open?setNeedText(c):save.coins>=price?'Buy for '+price:'Pin goal  /  '+(price-save.coins)+' left';
    const goal=pinnedPiece(), pinned=goal?.set===set && goal.slot===slot && goal.id===id;
    cafeButton(248,509,331,d.full?n===10?'Use full set':open?'Choose a piece':setNeedText(c):pinned && price>save.coins?'Pinned  /  '+(price-save.coins)+' left':label,!open&&!owned?'#98705d':(!owned && slot!==10 && !d.full)?'#bf6727':'#258362',58);
    fittedLabel(!open&&!owned?(c.gold?'Every other set and '+setStars(c)+' \u2605 to open':'Opens at '+setStars(c)+' \u2605  /  you have '+totalStars()):d.full?'Includes the bonus clock':owned?'Yours in every shop':slot===10?'Bonus for finishing this set':'Buy once for every shop',248,562,398,TY.min,'#825641');
    boardPanel(482,186,485,405);
    if(c.gold){rr(488,192,473,393,24);fs(null,6,goldMetal(192,585));rr(488,192,473,393,24);fs(null,1.5,'#7d4a06');goldTwinkle([[505,215,7],[945,300,6],[505,570,6]]);}
    cafeButton(532,238,66,'<','#9760ad',54);
    cafeButton(918,238,66,'>','#9760ad',54);
    fittedLabel(c.name,725,224,290,28,c.edge);
    fittedLabel((c.rank?c.rank+' set':'Set '+(set+1)+' of '+collections.length)+'  /  '+n+' owned',725,255,283,TY.min,c.gold?'#8a5200':c.rank?'#6a3fa0':'#78513d');
    for(let i=0;i<10;i++){
      const x=544+(i%5)*90,y=i<5?323:435, got=hasPiece(c,i);
      rr(x-41,y-51,82,103,14);fs(slot===i&&!d.full?c.pale:c.gold?'#fff6d6':'#fff1dc',slot===i&&!d.full?3.5:c.gold?2.5:1.5,slot===i&&!d.full?c.edge:c.gold?'#d9a414':'#e0b792');
      // the piece's name is on the left panel when it's picked; the tile keeps its picture and a TY.min status line
      decorThumb(c,i,x,y-12);
      fittedLabel(got?used[i]===c.id?'In use':'Yours':''+pieceCost(c,i),x+(got?0:10),y+32,got?78:54,TY.min,got?'#16754d':'#84420d');
      if(!got)coinIcon(x-26,y+32,9);
    }
    cafeButton(573,539,158,'All sets','#9161b7',60);
    cafeButton(759,539,158,d.full?'One piece':'Try set','#318574',60);
    circ(906,538,38,slot===10?c.pale:'#ffe3a3',3,'#bc7b32');
    pieceArt(c,10,906,538,0.93);
    if(n===10)selectionMark(933,515);
    ctx.restore();
    drawParts();
    if(d.zoom){
      fillView('rgba(64,29,33,.62)');
      boardPanel(40,63,920,500);
      fittedLabel(SHOP_NAME(id)+'   /   '+(d.full?c.name:c.name+' '+pieces[slot]),500,107,840,30);
      roomPreview(id,room,67,142,866);
      fittedLabel('Tap to go back',500,536,560,TY.body);
    }
    if(d.confirm)decorConfirm(c);
  },
  down({s}){
    const d=decorStore,{id,slot,set}=d,c=collections[set];
    if(T<d.lock)return true;
    if(d.zoom){d.zoom=false;return true;}
    if(d.confirm){
      if(inBox(s,361,466,228,70))d.confirm=false;
      if(inBox(s,631,466,250,70))decorCommit(save.coins>=pieceCost(c,slot)?'buy':'pin');
      return true;
    }
    if(d.book){
      for(let i=0;i<12;i++)if(inBox(s,sbPos(i).x,sbPos(i).y,216,132))
        selectDecor({set:d.page*12+i,book:false,full:true,slot:0});
      bookPages().forEach((_,i)=>{if(inBox(s,bookPageX(i),SB_PAGEY,250,86))d.page=i;});
      return true;
    }
    if(!SHOPS[id]?.district)for(let i=0;i<5;i++)if(inBox(s,dcShopX(i),DC_ROW,164,88))selectDecor({id:SHOP_LIST[i],full:d.full});
    s={x:s.x,y:s.y-DC_DY}; // the panels' taps, in the panels' own places
    if(inBox(s,248,331,402,170)){d.zoom=true;return true;}
    for(let i=0;i<10;i++)if(inBox(s,544+(i%5)*90,i<5?323:435,87,108))selectDecor({slot:i});
    const N=collections.length;
    if(inBox(s,532,238,86,86))selectDecor({set:(set+N-1)%N,full:d.full});
    if(inBox(s,918,238,86,86))selectDecor({set:(set+1)%N,full:d.full});
    if(inBox(s,573,539,166,86))selectDecor({book:true,page:Math.floor(set/12)});
    if(inBox(s,759,539,166,86))selectDecor({full:!d.full});
    if(inBox(s,906,538,90,90))selectDecor({slot:10});
    if(inBox(s,248,509,348,86)){
      if(d.full){if(setCount(c)===10)decorCommit('set');else selectDecor({});}
      else if(hasPiece(c,slot))decorCommit('toggle');
      else if(slot===10)selectDecor({full:true});
      else if(!setOpen(c)){sfx.no();buzz(8);}
      else d.confirm=true;
    }
    return true;
  }
};
