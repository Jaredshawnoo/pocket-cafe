/* All friend management lives inside the grown-up gate. */
const palEl=id=>document.getElementById(id);
function clearPalPanel(){
  palEl('palRows').replaceChildren();palEl('palInput').value='';palEl('palMsg').textContent='';
}
async function townRequest(op,data={}){
  const p=boardProfile();
  if(!p)throw Error('Off');
  const result=await queueBoard(p.key,()=>{
    if(boardProfile()?.key!==p.key)throw Error('Switched chef');
    return boardRequest({...p,op,...data});
  });
  if(boardProfile()?.key!==p.key)throw Error('Switched chef');
  return result;
}
async function managePals(op,pal){
  const msg=palEl('palMsg'),rows=palEl('palRows');
  if(!onlineOK()||!boardProfile()){msg.textContent='Enable both switches and save with Done first.';return;}
  const chef=boardChef();
  const code=Number(palEl('palInput').value);
  msg.textContent='Checking...';rows.replaceChildren();
  try{
    const r=await townRequest(op,{code,pal});
    if(chef!==boardChef()||parentEl.classList.contains('hidden'))return;
    if(op==='unlink')return managePals('parents');
    if(r.code&&boardNumber(r.code,99999999)){msg.textContent='One-use code '+r.code+' (10 minutes). Share privately. Then check requests.';return;}
    palEl('palInput').value='';
    msg.textContent=(r.all?.length?'Verify each nickname and number before approving.':'No requests or friends yet.');
    for(const f of r.all||[]){
      if(!boardNumber(f.id))continue;
      const row=document.createElement('div');row.className='row';
      row.textContent=boardName(f.alias)+' #'+f.id+' '+(f.sent?f.accepted?'Friends':'Waiting':'Request');
      for(const action of (f.sent?['Remove']:['Approve','Decline'])){
        const b=document.createElement('button');b.textContent=action;b.className='btn';
        b.onclick=()=>managePals(action==='Approve'?'approve':'unlink',f.id);
        row.appendChild(b);
      }
      rows.appendChild(row);
    }
  }catch{msg.textContent='Could not connect or code expired. Check the code and try again.';}
}
palEl('palCode').onclick=()=>managePals('invite');
palEl('palPair').onclick=()=>managePals('pair');
palEl('palList').onclick=()=>managePals('parents');
let townSeq=0;
async function loadTownBoard(page){
  const seq=++townSeq,v=village();
  plaza.data=null;plaza.status='Connecting...';
  if(!boardProfile()||(page==='friends'&&!onlineOK())){
    plaza.status=page==='friends'?'Ask a grown-up to enable scores and online play.':'Global scores are off for this chef.';
    return;
  }
  try{
    const endless=page==='endless',week=endless?-1:townWeek();
    const score=endless?v.endless||0:v.cup?.week===week?v.cup.score:0;
    const d=await (page==='friends'?townRequest('friends',{style:townSnapshot()}):page==='league'?townRequest('sync',{tab:2,page:0}):townRequest('event',{week,score,endless}));
    if(seq!==townSeq||screenName!=='plaza')return;
    plaza.data=d;plaza.status='';
    if(page==='weekly'&&d.previous?.place>0&&d.previous.place<=3&&!village().weekPrize){
      if(villageWrite({...village(),weekPrize:true}))townNote('Top three! Golden town pennant unlocked.');
    }
  }catch{if(seq===townSeq)plaza.status='Offline. Open again to retry.';}
}
function drawEvents(page){
  const d=plaza.data,v=village(),endless=page==='endless';
  townHead(endless?'Endless survival':'Weekly tournament');
  boardPanel(50,129,375,402);boardPanel(448,129,502,402);
  trophyIcon(235,203,1.07);
  fittedLabel(endless?'Keep your three hearts':'Serve for 90 seconds',238,272,344,26);
  fittedLabel(endless?'The clock gets faster':'New cup every Monday UTC',238,315,336,21);
  fittedLabel(endless?'Mistakes cost a heart':'Top 3 earn a gold pennant',238,349,336,21);
  const best=endless?v.endless:v.cup?.week===townWeek()?v.cup.score:0;
  fittedLabel('Best '+(best||0)+(d?.mine?.place?'   /   Rank '+d.mine.place:''),238,402,340,25);
  townBtn(238,469,277,'Start',()=>beginTownCook(page));
  fittedLabel('World top five',698,174,457,29);
  if(!d?.rows?.length)fittedLabel(plaza.status||'Be the first to enter!',699,314,447,22);
  (d?.rows||[]).forEach((r,i)=>{
    if(!boardNumber(r.place)||!boardNumber(r.score))return;
    const y=237+i*59;
    pill(468,y-24,462,48,'#ffe9ca');
    fittedLabel('#'+r.place,510,y,68,20);
    fittedLabel(boardName(r.alias),686,y,247,24);
    fittedLabel(String(r.score),872,y,89,24);
  });
  if(!boardProfile())townBtn(500,582,250,'Parent area',openGate,'#9666aa',49);
}
async function visitTown(f){
  try{
    let {style}=await townRequest('visit',{pal:f.id,extended:true});
    if(screenName!=='plaza'||plaza.page!=='friends')return;
    if(Array.isArray(style)&&style.length===63)style.splice(55,0,...Array(10).fill(0));
    if(!Array.isArray(style)||style.length!==73||!style.every(n=>boardNumber(n,24)))return townNote('Ask your friend to open Friends and share a town.');
    townPage('map',{guest:{...f,style},block:0});
  }catch{townNote('Town unavailable. Try later.');}
}
async function sendHeart(f){
  if(f.given)return townNote('You already sent a heart');
  try{
    await townRequest('heart',{pal:f.id});f.given=1;
    const row=plaza.data?.friends?.find(p=>p.id===f.id);if(row)row.given=1;
    townNote('Heart sent!');sfx.fanfare();
  }catch{townNote('Try again when connected');}
}
const reactions=['Hello!','Nice work!','Thank you!','Good game!'];
function reactOnline(i){
  if(T<(ONLINE.nextReaction||0))return;
  ONLINE.nextReaction=T+2.5;
  onlineSend({t:'msg',d:{k:'reaction',i}});
  ONLINE.cheer='You: '+reactions[i];ONLINE.cheerUntil=T+2.4;
}
function drawReactions(){
  if(!ONLINE.ws||BATTLE.winner===-2)return;
  reactions.forEach((s,i)=>cafeButton(212+i*192,537,182,s,'#8862a9',58));
  if(T<ONLINE.cheerUntil){pill(300,33,400,53,'#fff7dc');fittedLabel(ONLINE.cheer,500,60,380,24);}
}
let raceSocket=null,raceState={stage:'menu'};
function closeRace(){
  const old=raceSocket;raceSocket=null;if(old)old.close();
  raceState={stage:'menu'};
}
function connectRace(code){
  if(!onlineOK())return;
  if(code!==undefined&&(!boardNumber(code,9999)||code<1000))return townNote('Check the four digits.');
  closeRace();raceState={stage:'connect'};
  try{
    const ws=raceSocket=new WebSocket(onlineURL());
    const deadline=setTimeout(()=>{
      if(ws===raceSocket&&raceState.stage==='connect'){closeRace();townNote('Connection timed out. Try again.');}
    },10000);
    ws.onopen=()=>ws.send(JSON.stringify({t:'race',op:code?'join':'create',code}));
    ws.onmessage=e=>{
      if(ws!==raceSocket)return;
      let d;try{d=JSON.parse(e.data);}catch{return;}
      if(d?.t!=='race')return;
      if(['closed','invalid'].includes(d.stage)){closeRace();townNote('Room closed or code unavailable.');return;}
      if(!['wait','play','end'].includes(d.stage)||!boardNumber(d.seat,3)||!boardNumber(d.seed,5)||
        !boardNumber(d.step,3)||!Array.isArray(d.scores)||d.scores.length>4||!d.scores.every(n=>boardNumber(n,8)))return;
      clearTimeout(deadline);raceState=d;
      if(d.stage==='end'){
        const coins=d.winner===d.seat?180:60;
        save.coins+=coins;noteShift(d.scores[d.seat],coins,false,true);persist();sfx.fanfare();
        raceSocket=null;ws.close();
      }
    };
    ws.onclose=()=>{clearTimeout(deadline);if(ws===raceSocket){closeRace();townNote('Disconnected. Try again.');}};
  }catch{closeRace();townNote('Could not connect');}
}
function drawRace(){
  const r=raceState;
  townHead('Four-chef race');
  if(!onlineOK()){fittedLabel('Ask a grown-up to enable online play',500,270,760,30);townBtn(500,380,316,'Parent area',openGate);return;}
  if(r.stage==='menu'){
    fittedLabel('First to finish eight dishes wins!',500,178,875,33);
    fittedLabel('Share a four-digit code with three friends.',500,240,833,25);
    townBtn(307,357,323,'Make code',()=>connectRace(),'#23866a',87);
    townBtn(693,357,323,'Enter code',()=>raceState={stage:'digits',code:''},'#9662ad',87);
    fittedLabel('Winner earns 180 coins. Other finishers earn 60.',500,496,855,22);
  }else if(r.stage==='digits'){
    fittedLabel(r.code.padEnd(4,'_').split('').join(' '),500,159,660,43);
    for(let i=0;i<10;i++)townBtn(230+i%5*135,272+Math.floor(i/5)*105,108,''+i,()=>{if(r.code.length<4)r.code+=i;},'#9967ab',80);
    townBtn(340,510,245,'Delete',()=>r.code=r.code.slice(0,-1),'#b65956');
    if(r.code.length===4)townBtn(659,510,245,'Join',()=>connectRace(Number(r.code)));
  }else if(r.stage==='connect')fittedLabel('Connecting...',500,325,676,37);
  else if(r.stage==='wait'){
    fittedLabel('Your code',500,200,400,30);
    fittedLabel(String(r.code).split('').join(' '),500,308,675,65);
    fittedLabel(r.scores.length+' of 4 chefs ready',500,427,650,30);
  }else{
    r.scores.forEach((n,i)=>{
      const x=173+i*218; pill(x-100,118,200,59,i===r.seat?'#b9efd8':'#fff9ec');
      fittedLabel((i===r.seat?'You':'Chef '+(i+1))+'   '+n+' / 8',x,148,192,23);
    });
    if(r.stage==='end'){
      trophyIcon(500,278,1.56);
      fittedLabel(r.winner===r.seat?'You win!  +180 coins':'Chef '+(r.winner+1)+' wins!  +60 coins',500,395,804,34);
      townBtn(500,498,297,'Play again',closeRace);return;
    }
    const order=r.scores[r.seat],shop=(order+r.seed)%stalls.length;
    fittedLabel('Tap the four ingredients in order',500,240,740,29);
    for(let j=0;j<4;j++){
      const x=284+j*144,i=(j*2+Math.floor(j/2)+r.seed+order)%6;
      circ(x,346,56,j===r.step?'#ffe090':'#fff8e9',4,'#995c43');townIngredient(shop,i,x,346,1.45);
      if(j<r.step)selectionMark(x+39,307);
    }
    for(let i=0;i<6;i++)ingredientBtn(shop,i,112+i*155,519,()=>{
      if(i!==(r.step*2+Math.floor(r.step/2)+r.seed+order)%6){sfx.no();townNote('Try the highlighted ingredient');return;}
      if(raceSocket?.readyState===1)raceSocket.send(JSON.stringify({t:'race',op:'tap',step:r.step,order,index:i}));
    });
  }
}
function townSocial(){
  const d=plaza;
  if(d.page==='race')return drawRace();
  if(d.page==='boss'){
    townHead('Boss orders');trophyIcon(500,184,1.55);
    fittedLabel('The big banquet',500,289,760,38);
    fittedLabel('Serve 24 together with at least 8 from each chef.',500,357,843,27);
    fittedLabel('Make a code and choose Banquet in the host lobby.',500,406,831,21);
    townBtn(500,510,317,onlineOK()?'Online kitchen':'Parent area',onlineOK()?()=>go('online'):openGate);return;
  }
  if(d.page==='league'){
    townHead('Battle leagues');
    const wins=d.data?.mine.score||0;
    ['Bronze','Silver','Gold','Platinum','Diamond'].forEach((name,i)=>{
      const x=148+176*i,n=[0,5,15,35,75][i];boardPanel(x-79,179,158,235);
      ctx.save();ctx.globalAlpha=wins>=n?1:0.36;emblem(collections[[17,14,1,21,20][i]],x,244,41);ctx.restore();
      fittedLabel(name,x,325,144,23);fittedLabel(n+' wins',x,373,142,21);
    });
    fittedLabel(d.status||wins+' confirmed Online Clash wins',500,496,869,26);
    townBtn(500,568,283,onlineOK()?'Play online':'Parent area',onlineOK()?()=>go('online'):openGate);
    return;
  }
  townHead('Town friends');
  const friends=d.data?.friends||[];
  if(!friends.length)fittedLabel(d.status||'A grown-up can add friends in Parent area.',500,295,844,27);
  friends.slice(d.index*6,d.index*6+6).forEach((f,i)=>{
    const x=278+i%2*445,y=166+Math.floor(i/2)*119;
    townTile(x,y,424,98,boardName(f.alias),'#'+f.id+(f.heart?'   /   Sent a heart':'   /   Visit'),(x,y)=>boardFace(f.alias,x,y,24),()=>visitTown(f));
  });
  if(friends.length>6)townBtn(217,503,216,d.index?'Previous':'Next',()=>d.index=1-d.index);
  townBtn(513,503,275,'Parent area',openGate,'#9260b2');
  townBtn(804,503,221,'Refresh',()=>loadTownBoard('friends'));
  fittedLabel('Opening Friends shares your town layout with approved friends.',500,578,896,20);
}
