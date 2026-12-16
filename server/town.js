// Town records use the same anonymous chef as the leaderboard.
// Only a mutually approved pair can read a town or leave a heart.
const {randomInt}=require('node:crypto');
const day=86400000;
const weekAt=now=>Math.floor((now/day+3)/7);
const codes=new Map();
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
function townRecords(db){
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS events(
      chef INTEGER REFERENCES chefs(id) ON DELETE CASCADE, season INTEGER,
      score INTEGER, PRIMARY KEY(chef,season));
    CREATE INDEX IF NOT EXISTS eventRanks ON events(season,score DESC);
    CREATE TABLE IF NOT EXISTS towns(
      chef INTEGER PRIMARY KEY REFERENCES chefs(id) ON DELETE CASCADE, style TEXT);
    CREATE TABLE IF NOT EXISTS pals(
      chef INTEGER REFERENCES chefs(id) ON DELETE CASCADE,
      pal INTEGER REFERENCES chefs(id) ON DELETE CASCADE,
      approved INTEGER DEFAULT 0, liked INTEGER DEFAULT 0, PRIMARY KEY(chef,pal));`);
  const q=sql=>db.prepare(sql);
  const standing=q('SELECT COUNT(*)+1 place FROM events WHERE season=? AND score>?');
  const record=q('SELECT score FROM events WHERE season=? AND chef=?');
  function place(id,season){
    const score=record.get(season,id)?.score||0;
    return {score,place:score?standing.get(season,score).place:0};
  }
  const list=q(`SELECT c.id,c.alias,p.approved sent,r.approved accepted,r.liked heart,p.liked given
    FROM pals p JOIN chefs c ON c.id=p.pal JOIN pals r ON r.chef=p.pal AND r.pal=p.chef
    WHERE p.chef=? ORDER BY c.id`);
  function cancel(id){for(const [k,v] of codes)if(v.id===id||v.until<Date.now())codes.delete(k);}
  return function request(id,m){
    const week=weekAt(Date.now()), error={error:true};
    if(m.op==='event'){
      const season=m.endless===true?-1:week;
      if(m.score){
        if(!valid(m.score,season===-1?99999:300)||m.week!==season)return error;
        q('INSERT INTO events VALUES(?,?,?) ON CONFLICT(chef,season) DO UPDATE SET score=max(score,excluded.score)').run(id,season,m.score);
      }
      const rows=q(`SELECT id,alias,score,RANK() OVER(ORDER BY score DESC) place
        FROM events JOIN chefs ON chef=id WHERE season=? ORDER BY score DESC,id LIMIT 5`).all(season);
      return {week,rows,mine:place(id,season),previous:place(id,week-1)};
    }
    if(m.op==='unlink'){
      cancel(id);
      if(m.pal)q('DELETE FROM pals WHERE (chef=? AND pal=?) OR (chef=? AND pal=?)').run(id,m.pal,m.pal,id);
      else{
        q('DELETE FROM pals WHERE chef=? OR pal=?').run(id,id);
        q('DELETE FROM towns WHERE chef=?').run(id);
      }
      return {done:true};
    }
    if(m.op==='invite'){
      cancel(id);
      if(codes.size>=1000)return error;
      let code;
      do{code=randomInt(10000000,100000000);}while(codes.has(code));
      codes.set(code,{id,until:Date.now()+600000});
      return {code};
    }
    if(m.op==='pair'){
      const entry=codes.get(m.code), other=entry?.id;
      if(!entry||entry.until<Date.now()||other===id||list.all(id).length>=12||list.all(other).length>=12)return error;
      codes.delete(m.code);
      const add=q('INSERT OR IGNORE INTO pals(chef,pal,approved) VALUES(?,?,?)');
      add.run(id,other,1);add.run(other,id,0);
    }
    if(m.op==='approve' && valid(m.pal,1e9))
      q('UPDATE pals SET approved=1 WHERE chef=? AND pal=?').run(id,m.pal);
    const all=list.all(id), friends=all.filter(p=>p.sent && p.accepted);
    if(m.op==='visit'||m.op==='heart'){
      if(!friends.some(p=>p.id===m.pal))return error;
      if(m.op==='heart')q('UPDATE pals SET liked=1 WHERE chef=? AND pal=?').run(id,m.pal);
      const style=q('SELECT style FROM towns WHERE chef=?').get(m.pal)?.style;
      const layout=style?JSON.parse(style):null;
      if(layout?.length===73&&!m.extended)layout.splice(55,10);
      return {style:layout};
    }
    if(m.op==='friends'){
      if(Array.isArray(m.style)&&[63,73].includes(m.style.length)&&m.style.every(n=>valid(n,24)))
        q('INSERT OR REPLACE INTO towns VALUES(?,?)').run(id,JSON.stringify(m.style));
      return {friends};
    }
    return {all};
  };
}

// Short-lived four-seat kitchen races. The relay checks each ordered tap
// against the same recipe on every device and owns the finish line.
const races=new Map();
function raceView(r,send){
  for(const p of r.players)send(p.ws,{t:'race',code:r.code,seat:p.seat,stage:r.stage,
    scores:r.players.map(s=>s.score),winner:r.winner,seed:r.seed,step:p.step});
}
function leave(ws,send){
  const r=ws.race;
  if(!r)return;
  races.delete(r.code);clearTimeout(r.timer);
  for(const p of r.players){p.ws.race=null;if(p.ws!==ws)send(p.ws,{t:'race',stage:'closed'});}
}
function race(ws,m,send){
  let r=ws.race;
  const reject=()=>send(ws,{t:'race',stage:'invalid'});
  if(!r){
    if(m.op==='create'&&races.size<400){
      let code;do{code=randomInt(1000,10000);}while(races.has(code));
      r={code,players:[],stage:'wait',seed:randomInt(0,6)};
      races.set(code,r);
      r.timer=setTimeout(()=>{send(ws,{t:'race',stage:'closed'});leave(ws,send);},600000);
    }else if(m.op==='join')r=races.get(m.code);
    if(!r||r.stage!=='wait'||r.players.length>=4)return reject();
    ws.race=r;r.players.push({ws,seat:r.players.length,score:0,step:0});
    if(r.players.length===4)r.stage='play';
  }else if(m.op==='tap' && r.stage==='play'){
    const p=r.players.find(s=>s.ws===ws);
    if(m.order!==p.score||m.step!==p.step)return;
    const expected=(p.step*2+Math.floor(p.step/2)+r.seed+p.score)%6;
    if(m.index!==expected)return;
    if(++p.step===4){p.step=0;if(++p.score===8){r.stage='end';r.winner=p.seat;}}
  }else return;
  raceView(r,send);
}
module.exports={townRecords,race,leave};
