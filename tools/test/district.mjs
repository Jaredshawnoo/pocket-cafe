// node tools/test/district.mjs index.html
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const browser=await chromium.launch();
try {
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
  await page.goto(pathToFileURL(resolve(process.argv[2])).href);
  await page.waitForFunction("artOK('market75')",null,{polling:50});
  const count=await page.evaluate(()=>{
    function check(ok,msg){if(!ok)throw Error((P?.shop||'town')+' '+P?.lvl+' '+msg);}
    function advance(n){
      for(let i=0;i<n;i++){T+=.05;updateFx(.05);updateTrans(.05);screen().update?.(.05);}
    }
    function click(x,y){
      screen().draw();
      screens.plaza.down({s:{x,y}});
      advance(14);
    }
    screenName='plaza';trans=null;save.mode='relaxed';save.coins=2000;
    townPage('levels',{shop:6});
    click(500,134);
    check(plaza.page==='recipes','shop ribbon');
    hudButtons().find(b=>b.id==='back').tap();
    shopTab=0;hudButtons().find(b=>b.id==='shop').tap();advance(20);
    check(screenName==='shop'&&mkShop==='district6'&&shopTab===0,'upgrade screen '+[screenName,mkShop,shopTab,plaza.page,!!trans]);
    {const i=tabUps().findIndex(u=>u.base==='ovenSlot'),c=shopPos(i);screen().draw();shopShow(i);const c2=shopPos(i);screens.shop.down({s:c2,s0:c2});screens.shop.up({s:c2,s0:c2,vy:0});advance(30);check(!!buyAsk,'are you sure first');screens.shop.down({s:buyAskTargets()[1]});advance(4);check(!navBought&&!buyAsk,'no card after buying');}
    check(save.coins<=2010-coinCost(150) && save.coins>=2000-coinCost(150) && upLv('ovenSlot','district6')===1 && !upLv('ovenSlot','district7'),'upgrade');
    hudButtons().find(b=>b.id==='back').tap();advance(40);
    check(screenName==='plaza'&&plaza.page==='levels'&&plaza.shop===6,'back to levels');
    save.village={...village(),levels:[2,0,0,0,0,0,0,10]};
    check(districtOpen(0,2)&&districtOpen(0,2,true)&&!districtOpen(0,3),'legacy access');
    check(!quickWon(0,1)&&!shopStars('district0')&&!districtCleared(7),'legacy awards');
    save.village.quickWins={1:1<<19};
    check(quickWon(1,19)&&!quickWon(1,0)&&districtOpen(1,20,true)&&!districtOpen(1,19,true),'quick wins reach level 20');
    delete save.village.quickWins;
    delete save.village.levels;
    click(150,222);
    check(screenName==='play'&&P.oven.length===3,'kitchen entry');
    let count=0;
    for(let s=0;s<8;s++)for(let i=0;i<LEVEL_N;i++){
      timers.length=0;trans=null;screenName='play';
      startAny(districtId(s),i);
      if(!i||i===MAIN_N||i===LEVEL_N-1)screen().draw();
      P.intro=false;
      for(let guard=0;guard<150&&!P.result;guard++){
        advance(10);
        const c=waiting()[0];
        if(!c)continue;
        const it=c.items.find(a=>!a.done);
        if(!it)continue;
        if(it.t==='main'){
          tapBaseG();tapChoiceG(P.g.choices.findIndex(a=>a.id===it.choice));const tray=P.sel; // (Donut Dock: the dough board starts it)
          for(const top of it.tops)tapTopG(P.g.tops.findIndex(a=>a.id===top));
          tapTrayG(tray);advance(95);
          check(P.oven[0]?.st==='done','cook');
          if(!P.served&&i===LEVEL_N-1)screen().draw();
          tapOven(0);advance(8);
          tapTrayG(P.trays.findIndex(a=>a?.cooked));
        }else if(it.t==='juice'){
          for(let j=0;j<PRESSES()+2;j++)tapJuicer();
        }else{
          const side=P.cs.findIndex(a=>a.id===it.t);
          if(P.cs[side].st==='empty'){tapSide(side);advance(130);}
          tapSide(side);
        }
        advance(10);
      }
      check(P.served===P.sp.n && P.result?.stars===3,'served '+P.served+'/'+P.sp.n+' '+JSON.stringify(waiting()[0]?.items));
      check(resultButtons().some(b=>b.id==='next')===(i<LEVEL_N-1),'next');
      if(i===MAIN_N-1)check(P.result.unlock==='Expert levels unlocked!'&&districtCleared(s)&&!districtCleared(s,LEVEL_N)&&save.stickers['champ_'+P.g.id],'expert opens '+P.result.unlock);
      if(i===LEVEL_N-1)check(P.result.unlock===P.g.name+' complete!','complete '+P.result.unlock);
      count+=P.served;
    }
    check(SHOP_LIST.length===5 && SHOP_LIST.every(shop=>!shopStars(shop)),'campaign stats');
    const saved=loadSave();
    check(stalls.every((s,i)=>districtCleared(i,LEVEL_N)&&!districtOpen(i,1,true)&&Object.values(saved.lv[districtId(i)]).reduce((a,b)=>a+b,0)===LEVEL_N*3),'reload');
    function tap({x,y}){
      const s=toScreen(x,y);
      for(const name of ['pointerdown','pointerup'])
        cv.dispatchEvent(new PointerEvent(name,{pointerId:1,clientX:s.x,clientY:s.y}));
      advance(7);
    }
    for(const left of [false,true])for(let i=0;i<8;i++){
      timers.length=0;trans=null;screenName='play';save.mode='normal';S().leftHand=left;
      startAny(districtId(i),0);advance(8);
      tap({x:500,y:466});advance(36);
      const it=waiting()[0].items[0],L=CLG();
      if(!P.g.noBase)tap(L.base);tap(L.choice[0]);
      if(it.tops.length)tap(L.tops[0]);
      tap(L.trays[0]);
      advance(88);
      check(P.oven[0]?.st==='done','touch cooking');
      tap(cookerSlot(L,0,P.oven.length));
      tap(L.trays[0]);advance(25);
      check(P.served===1,'touch serving');
      startAny(districtId(i),LEVEL_N-1);
      const g=P.g;
      for(const choice of g.choices){
        const dish={choice:choice.id,tops:g.tops.map(a=>a.id)};
        g.draw(dish,300,430,.7);
        districtTicket(g,dish,{x:300,y:130});
        // Choices that are hidden or too small on a phone get a label: sushi, smoothie, noodles, dumplings.
        const parts=orderParts({t:'main',...dish,tops:[g.tops[0].id]});
        check(parts.length===([0,3,4,6].includes(i)?2:1),g.name+' order labels');
        parts.forEach(q=>q(16));
      }
    }
    return count;
  });
  assert.deepEqual(errors,[]);
  console.log('All 160 kitchen levels passed in Relaxed mode, '+count+' customers served. Timed touch orders passed in both hand modes.');
} finally { await browser.close(); }
