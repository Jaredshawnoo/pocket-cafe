// Run from the project root. Writes review images only, never the saved reference.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const [out='kitchen-review',w='1000',h='625',hand='right']=process.argv.slice(2);
// HOLIDAY=newyear (or any Seasonal look setting) renders every kitchen in that look; PARTY=1 puts up the New Year party
// garland (My Café) in every kitchen. Both leave the layout checks as they are.
const look={holiday:process.env.HOLIDAY||null,party:process.env.PARTY==='1'};
const width=Number(w),height=Number(h);
assert(width>=height && height>0 && ['left','right'].includes(hand));
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
  await page.goto(pathToFileURL(resolve('index.html')).href);
  await page.waitForFunction(()=>Object.keys(ART).every(n=>artOK(n)),null,{polling:50});
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(({holiday,party})=>{
    if(holiday){S().holiday=holiday;seasonMemo.t=-1;}
    if(party){save.party=1;for(const s of streetIds())myDataW(s).on|=MY_PARTY;}
  },look);
  const missing=await page.evaluate(()=>{
    const required=[...Array.from({length:63},(_,i)=>i).filter(i=>i!==59),63,76,77,78,...Object.values(smallCuts)];
    const supplies=Array.from({length:stalls.length*6},(_,i)=>supplyPicture(i));
    return [...required.filter(n=>!townPicture(n)),...supplies.filter(key=>!artOK(key))];
  });
  assert.deepEqual(missing,[],'Missing Town artwork');
  const [berry,mango,mixed,reversed]=await page.evaluate(()=>
    [[19],[20],[19,20],[20,19]].map(smoothieColor));
  assert.equal(mixed,reversed,'Fruit order changed the blended colour');
  assert(![berry,mango].includes(mixed),'The glass should reflect both fruits');

  // Free Kitchen lets the player add all five extras, including ingredients
  // borrowed from another shop. Exercise the open and finished dishes.
  await page.evaluate(()=>{
    for(const i of [0,1,2,3,4,5,6,7]){
      const g=SHOPS[districtId(i)];
      for(const choice of g.choices)for(let count=0;count<=g.tops.length;count++){
        const tops=g.tops.slice(0,count).map(t=>t.id);
        for(const cooked of [false,true])
          g.draw({choice:choice.id,tops,cooked},120,200,1);
      }
    }
  });

  const shops=await page.evaluate(()=>['bakery',...Object.keys(SHOPS)]);
  // Test the painted supply, ignoring transparent padding and soft shadows.
  // A shared origin alone cannot catch an ingredient floating over its board.
  const misplaced=await page.evaluate(()=>{
    const failures=[];
    for(let n=0;n<stalls.length*6;n++){
      const c=districtBin(n),data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let first=c.height,last=-1;
      for(let j=3;j<data.length;j+=4)if(data[j]>128){
        const y=Math.floor(j/(4*c.width));
        first=Math.min(first,y);last=y;
      }
      const foot=(last+1)*120/c.height-60;
      if(first===0 || Math.abs(foot-supplyFoot)>3)
        failures.push({supply:stalls[Math.floor(n/6)].foods[n%6],first,foot});
    }
    return failures;
  });
  assert.deepEqual(misplaced,[],'Town supplies must clear the top and meet the shelf');
  const options=[];
  let bakery;
  for(const shop of shops){
    const {name,anchors,noBase}=await page.evaluate(({shop,hand})=>{
      trans=null;screenName='play';save.mode='normal';S().leftHand=hand==='left';
      // Repeat the same busy counter, without a different animation phase per shop.
      timers.length=0;T=0;Math.random=mulberry32(342);
      save.up[upKey('ovenSlot',shop)]=1;
      startAny(shop,SHOPS[shop]?.district?9:14);
      P.intro=false;P.nextSpawn=1e6;
      const g=P.g;
      const dish=i=>g?{k:'g',choice:g.choices[i%3].id,cooked:true,
        tops:g.tops.slice(0,i%4).map(t=>t.id).sort()}:
        i===3?{k:'cookie'}:{k:'cup',tiers:i?3:0,frost:[null,'choc','straw'][i],spr:i===2,cherry:i===2};
      for(let i=0;i<3;i++){
        P.queue[i].items=[trayItem(dish(i+1))];
        spawnCustomer();
      }
      for(let i=0;i<34;i++){T+=.05;updateFx(.05);screen().update(.05);}
      popups.length=0;
      P.trays=P.trays.map((_,i)=>i<4?dish(i):null);P.sel=2;
      P.oven=P.oven.map((_,i)=>{
        const portion=!g?{what:i===1?'cookie':'cup'}:
          g.mode==='fill'?{what:'fill',id:g.choices[i].id}:
          g.mode==='base'?{what:'base'}:{what:'g',item:{...dish(i+1),cooked:false}};
        return {...portion,st:i===2?'done':'bake',t:i===2?0:P.bakeTime*(.25+i*.45)};
      });
      frame(performance.now());
      const L=CL();
      const bins=g?[...L.choice,...L.tops]:[];
      const upper=g?[...(g.noBase?[]:[L.base]),...bins.filter(q=>!q.row)]:[...Object.values(L.ing),L.bowl];
      const lower=(g?bins.filter(q=>q.row):Object.values(L.disp)).map(({x,y})=>({x,y}));
      return {name:SHOP_NAME(shop),noBase:!!g?.noBase,anchors:{
        upperX:upper.map(p=>p.x),upperY:upper.slice(0,5).map(p=>p.y),lower,
        cooker:L.oven,plates:L.trays,customers:L.spots,press:L.juicer,trash:L.trash
      }};
    },{shop,hand});
    if(shop==='bakery')bakery=anchors;
    // A kitchen with no base board (Donut Dock) keeps every counter item on a bakery column, with one column empty.
    if(noBase){assert.ok(anchors.upperX.every(x=>bakery.upperX.includes(x)),name+' has a counter item off the bakery grid');
      assert.deepEqual({...anchors,upperX:null},{...bakery,upperX:null},name+' has drifted from the bakery grid');}
    else assert.deepEqual(anchors,bakery,name+' has drifted from the bakery grid');
    await page.screenshot({path:join(out,shop+'.png')});
    if(shop!=='bakery')options.push('<option value="'+shop+'">'+name+'</option>');
  }
  assert.deepEqual(errors,[]);
  await writeFile(join(out,'review.html'),`<!doctype html><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1"><title>Kitchen comparison</title>
    <style>body{font:18px system-ui;color:#4a2a22;background:#fff8f0;margin:2%}
    section{display:grid;grid-template-columns:1fr 1fr;gap:12px}img{width:100%}
    select{font:inherit;color:inherit}p{margin:8px 0}@media(max-width:950px){section{display:block}}</style>
    <section><div><p>Pocket Caf&eacute; &middot; ${width} &times; ${height} &middot; ${hand} hand</p>
    <img src="bakery.png" alt="Bakery"></div>
    <div><p><select aria-label="Compare shop" onchange="document.querySelector('#shop').src=this.value+'.png'">${options.join('')}</select></p>
    <img id="shop" src="${shops[1]}.png" alt="Selected kitchen"></div></section>
    <p>Check shelf contact, front rims, food size, timer clearance and ticket readability.</p>`);
  console.log(shops.length+' shop layouts checked. Open '+resolve(out,'review.html'));
} finally {await browser.close();}
