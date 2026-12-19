// node tools/test/progression.mjs index.html
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport:{width:844,height:390}, hasTouch:true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await page.goto(pathToFileURL(resolve(process.argv[2])).href);
  await page.evaluate(() => {
    const check = (ok,msg) => { if(!ok)throw Error(msg); };
    const tap = point => {
      const s=toScreen(point.x,point.y);
      for(const name of ['pointerdown','pointerup'])
        cv.dispatchEvent(new PointerEvent(name,{pointerId:1,clientX:s.x,clientY:s.y}));
    };
    const advance = n => {
      for(let i=0;i<n;i++){T+=0.05;updateFx(0.05);updateTrans(0.05);screen().update?.(0.05);}
    };
    const reset = name => {trans=null;timers.length=0;screenName=name;};
    reset('play');
    save.mode='relaxed'; // a win on any setting opens the next level here (Easy, Normal and Hard each need their own: mode-locks.mjs)
    save.levels[0]=3;
    startAny('bakery',0);
    P.intro=false;P.ended=true;P.result={stars:3,t:1};
    const next=resultButtons().find(b=>b.id==='next');
    tap(next);advance(1);tap(next);advance(6);
    check(P.lvl===1,'Double Next skipped level');
    P.intro=false;P.spawned=P.sp.n;P.served=1;advance(1);
    check(P.ended && !hudButtons().some(b=>b.id==='pause'),'Pause during ending');
    startAny('bakery',2);advance(22);
    check(!P.result,'Previous finish leaked into new level');
    reset('shop');save.coins=2000;save.up.ovenSpeed=1;shopTab=0;mkShop='bakery';
    tap(shopPos(0));advance(2);tap(shopPos(0));
    check(!!buyAsk&&save.up.ovenSpeed===1,'Asks first; a double tap buys nothing');
    advance(30);tap(buyAskTargets()[1]);advance(2);tap(buyAskTargets()[1]);buyAsk=null;
    check(save.up.ovenSpeed===2,'Duplicate purchase');
    for(const shop of SHOP_LIST.slice(1))check(upLv('ovenSpeed',shop)===1,'Inherited '+shop);
    advance(8);check(!navBought,'No card after buying');tap(shopPos(0));advance(30);tap(buyAskTargets()[1]);check(save.up.ovenSpeed===3,'Second intentional purchase');
    reset('chefs');addChef('bear','#ffffff');addChef('cat','#ffffff');
    tap(chefPos(3));tap(pickPos(1));advance(1);hudButtons()[0].tap();advance(12);
    check(PROF.list.length===3,'Back created a chef');
    reset('chefs');tap(chefPos(3));tap(pickPos(3));advance(1);tap(pickPos(3));advance(12);
    check(PROF.list.length===4 && PROF.cur===3 && !addChef('cat','#ffffff'),'Chef count');
    reset('chefs');
    tap(cpDress());advance(16);
    check(screenName==='wardrobe','Wardrobe entry');
    const wtile=(tab,id)=>{tap({x:wardTabX(tab),y:wardTabY()});const t=wardScrollTo('wardrobe',id);tap(t);};
    wtile(0,'beanie');wtile(1,'glasses');wtile(2,'whisk');
    tap(wardAction('wardrobe'));advance(16);
    const look=loadProfiles().list[3];
    check(look.hat===1 && look.wh==='beanie' && look.wf==='glasses' && look.wi==='whisk','Wardrobe persistence');
    check(!loadProfiles().list[0].wh,'Chef isolation');
    reset('play');
    for(const shop of SHOP_LIST.slice(1)) {
      startFree(shop);
      P.trays[0]={k:'g',choice:P.g.choices[0].id,cooked:shop!=='pizza',tops:[]};P.sel=0;
      tapTopG(3);tapTopG(0);tap({x:814,y:37});
      check(P.trays[0].tops.join()===P.g.tops[3].id,'Undo '+shop);
      undoEdit();check(!P.trays[0].tops.length,'Undo all');
    }
    startFree();P.trays[0]={k:'cup',tiers:0};P.sel=0;
    tapFrost('straw');tapFrost('choc');tapTopping('spr');undoEdit();undoEdit();
    check(!P.trays[0].spr && P.trays[0].tiers===1 && P.trays[0].tf.length===1,'Cupcake undo');
    for(const left of [false,true]) {
      save.mode='hard';S().leftHand=left;S().reduceMotion=left;
      save.up.drinkSlot=Number(left);
      const before=JSON.stringify(save);
      for(const shop of SHOP_LIST) for(const [i,recipe] of recipes(shop).entries()) {
        reset('recipes');Object.assign(recipeBook,{shop,page:i});
        screen().draw();tap({x:500,y:553});advance(18);
        for(let j=0;j<100 && !P.result;j++) {
          advance(5);
          const sg=practiceStep();
          if(sg && !P.ended)tap(screen().targets().find(t=>t.id===sg.id));
        }
        check(P.result?.practice && P.served===1 && P.lost===0,shop+' '+recipe.name);
        check(before===JSON.stringify(save),'Practice changed progress '+recipe.name);
      }
    }
    reset('play');startAny('bakery',6);P.intro=false;
    const orders = [{t:'cup',frost:'straw'},{t:'cup',frost:'vanilla'}];
    P.slots[0]={state:'wait',items:orders};
    P.trays[0]={k:'cup',frost:'straw',tiers:1}; P.trays[1]={k:'cup',tiers:0}; P.sel=1;
    check(hintRing().id==='dispvanilla','Frost the selected cupcake');
    startAny('pizza',12);P.intro=false;
    const tomato={t:'main',choice:'tomato',tops:[]};
    P.slots[0]={state:'wait',items:[tomato,{t:'main',choice:'pesto',tops:[]}]};
    P.oven[0]={st:'bake',what:'g',item:tomato};
    P.trays[0]={k:'g',tops:[],cooked:false};P.sel=0;
    check(hintRing().id==='gch1','Reserve baking pizza');
    startAny('bakery',6);P.intro=false;
    P.arrN=3;
    const guest={items:[{t:'cookie'}],arr:3,patMax:30};
    welcomeGuest(guest);check(guest.golden && guest.items.length===2,'Golden order');
    const regular={items:[{t:'cookie'}],arr:0};
    welcomeGuest(regular);check(regular.regular && regular.items[0].frost==='straw','Favourite dish');
    for(let i=1;i<=10;i++) {
      const c={items:[{t:'cookie'}],t:12-i};
      check(serviceBonus(c)===2,'Perfect bonus');
      if([3,5,10].includes(i))check(P.milestone.combo===i,'Combo '+i);
    }
    check(serviceBonus({items:[{t:'juice'}],golden:true,t:1})===10,'Golden reward');
    check(serviceBonus({items:[{t:'cup',frost:'straw'}],close:true,t:2})===0 && !P.report.run,'Near match');
    recordShift();check(P.report.best.chain===11 && P.report.best.time===1,'Records');
  });
  assert.deepEqual(errors,[]);
  console.log('Repeat taps, level transitions, legacy upgrades, chef limits, undo, wardrobe, 31 recipes in both hand modes, hints and rewards passed');
} finally {await browser.close();}
