const { createHash } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const NAMES = require('./names');
const db = new DatabaseSync(process.env.BOARD_DB || __dirname + '/leaderboard.sqlite');
// Tabs (their index is the protocol's tab number): 0 stars and 1 challenge are the old all-difficulty boards,
// kept for games that haven't updated; 2 battle wins; 3-5 stars and 6-8 challenge on Easy, Normal and Hard.
const columns = ['stars', 'challenge', 'wins', 'starsEasy', 'starsNormal', 'starsHard', 'chalEasy', 'chalNormal', 'chalHard'];
const scores = columns.filter(c => c !== 'wins'), MODES = ['Easy', 'Normal', 'Hard'];
// The old all-difficulty stars board counts the first five shops (300 stars). From v0.90 the Easy, Normal and Hard
// boards count every kitchen, Food Street too (13 shops of 60 stars now); 1200 leaves room for new kitchens.
const maxOf = col => col === 'stars' ? 300 : col.startsWith('stars') ? 1200 : 99999;
const pageSize = 4;
db.exec(`CREATE TABLE IF NOT EXISTS chefs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT UNIQUE NOT NULL,
  alias INTEGER NOT NULL, stars INTEGER NOT NULL, challenge INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0
)`);
for (const col of scores)
  if (!db.prepare('PRAGMA table_info(chefs)').all().some(field=>field.name===col))
    db.exec(`ALTER TABLE chefs ADD COLUMN ${col} INTEGER NOT NULL DEFAULT 0`);
// Usernames (Dec 2026): a chef's name only arrives once a grown-up has approved it behind the parent gate, and
// it passes the same filter here as on the device (names.js). One name per board, case aside. A chef with no
// name shows as "Chef" and their row number. `alias` (the old pre-made nicknames) stays for older games.
if (!db.prepare('PRAGMA table_info(chefs)').all().some(field=>field.name==='name'))
  db.exec('ALTER TABLE chefs ADD COLUMN name TEXT');
db.exec('CREATE UNIQUE INDEX IF NOT EXISTS chefs_name ON chefs(lower(name)) WHERE name IS NOT NULL');
// The old Cafe Town tables (weekly cups, town looks, friend links) are no longer used by the game: drop them
// so nothing is kept that a chef can no longer see or remove.
db.exec('DROP TABLE IF EXISTS pals; DROP TABLE IF EXISTS towns; DROP TABLE IF EXISTS events;');
const tables = columns.map(col => {
  const tie=col+'Tie';
  if (!db.prepare('PRAGMA table_info(chefs)').all().some(field=>field.name===tie))
    db.exec(`ALTER TABLE chefs ADD COLUMN ${tie} INTEGER NOT NULL DEFAULT 0`);
  db.exec(`CREATE INDEX IF NOT EXISTS ranked_${col} ON chefs(${col} DESC,${tie} DESC,id)`);
  // Count strictly better scores so ties share a place across page breaks.
  const fields = `id, alias, name, ${col} score, ${tie} breaks,
    (SELECT count(*)+1 FROM chefs WHERE (${col},${tie})>(c.${col},c.${tie})) AS place`;
  return {
    tied: db.prepare(`SELECT count(*) n FROM chefs WHERE ${col}=? AND ${tie}=?`),
    advance: db.prepare(`UPDATE chefs SET ${tie}=${tie}+1 WHERE owner=? AND ${col}=? AND ${tie}=?`),
    count: db.prepare(`SELECT count(*) n FROM chefs WHERE ${col}>0`),
    page: db.prepare(`SELECT ${fields} FROM chefs c WHERE ${col}>0 ORDER BY ${col} DESC,${tie} DESC,id LIMIT ? OFFSET ?`),
    mine: db.prepare(`SELECT ${fields} FROM chefs c WHERE owner=?`)
  };
});
// Avoid writing to the SQLite sequence just to browse another page.
const current = db.prepare(`SELECT alias,${scores.join(',')} FROM chefs WHERE owner=?`);
// Scores only go up; a better score clears that board's tie-break wins.
const put = db.prepare(`INSERT INTO chefs(owner,alias,${scores.join(',')}) VALUES(?,?,${scores.map(()=>'?').join(',')})
  ON CONFLICT(owner) DO UPDATE SET alias=excluded.alias,
  ${scores.map(c=>`${c}Tie=CASE WHEN excluded.${c}>${c} THEN 0 ELSE ${c}Tie END`).join(',\n  ')},
  ${scores.map(c=>`${c}=max(${c},excluded.${c})`).join(', ')}
  WHERE alias<>excluded.alias OR ${scores.map(c=>`${c}<excluded.${c}`).join(' OR ')}`);
const remove = db.prepare('DELETE FROM chefs WHERE owner=?');
const nameOwner = db.prepare('SELECT owner FROM chefs WHERE lower(name)=?');
const setName = db.prepare('UPDATE chefs SET name=? WHERE owner=?');
const win = db.prepare('UPDATE chefs SET wins=wins+1 WHERE owner=?');
const valid = (n,max) => Number.isInteger(n) && n>=0 && n<=max;
function owner(key) {
  return typeof key==='string' && /^[a-f0-9]{64}$/.test(key)
    ? createHash('sha256').update(key).digest('hex') : null;
}
// Games from v0.55 also send modes: {stars:[easy,normal,hard], challenge:[easy,normal,hard]}. Older games
// leave it out, and their difficulty scores stay as they were.
function register(p) {
  const hash = owner(p?.key);
  if (!hash || !valid(p.alias,143) || !valid(p.stars,300) || !valid(p.challenge,99999)) return null;
  const m = p.modes, v = {stars:p.stars, challenge:p.challenge};
  if (m !== undefined) {
    if (!m || !Array.isArray(m.stars) || !Array.isArray(m.challenge) || m.stars.length!==3 || m.challenge.length!==3) return null;
    MODES.forEach((name,i)=>{ v['stars'+name]=m.stars[i]; v['chal'+name]=m.challenge[i]; });
  }
  for (const c of scores) { v[c] ??= 0; if (!valid(v[c],maxOf(c))) return null; }
  const row = current.get(hash);
  if (!row || row.alias!==p.alias || scores.some(c=>row[c]<v[c]))
    put.run(hash,p.alias,...scores.map(c=>v[c]));
  return hash;
}
function request(m) {
  const hash = owner(m.key);
  if (!hash) return {error:true};
  if (m.op==='remove') {
    remove.run(hash); return {removed:true}; }
  // A grown-up approved this chef's name (or cleared it with name null). Sent with the chef's scores, as a sync.
  if (m.op==='name') {
    if (!register(m)) return {error:true};
    if (m.name===null) { setName.run(null,hash); return {named:null}; }
    const ok = NAMES.check(m.name);
    if (!ok.ok) return {named:false,why:'blocked'};
    const other = nameOwner.get(NAMES.key(ok.name));
    if (other && other.owner!==hash) return {named:false,why:'taken'};
    setName.run(ok.name,hash);
    return {named:ok.name};
  }
  if (m.op!=='sync' || !valid(m.tab,columns.length-1) || !valid(m.page,1e7) || !register(m)) return {error:true};
  const table = tables[m.tab], total = table.count.get().n;
  const page = Math.min(m.page,Math.max(0,Math.ceil(total/pageSize)-1));
  const mine = table.mine.get(hash);
  if (!mine.score) mine.place = null;
  mine.tied=!!mine.score && table.tied.get(mine.score,mine.breaks).n>1;
  return {page,total,mine,rows:table.page.all(pageSize,page*pageSize)};
}
function opponentGroup(hash,tab) {
  if(!hash || !valid(tab,columns.length-1)) return;
  const t=tables[tab],row=t.mine.get(hash);
  if(row?.score && t.tied.get(row.score,row.breaks).n>1)
    return {tab,score:row.score,breaks:row.breaks};
}
function eligible(room) {
  const g=room.group;
  return Object.values(room.players).every(hash=>{
    const now=opponentGroup(hash,g.tab);
    return now && now.score===g.score && now.breaks===g.breaks;
  });
}
function round(room,host,d) {
  if (host && d?.k==='start') {
    room.playing = !d.coop;
    room.winner = null;
  } else if (host && room.playing && d?.k==='end') {
    room.playing = false;
    if (['host','guest'].includes(d.w) && ['time','hearts','served'].includes(d.why)) room.winner=d.w;
  } else if (!host && room.winner && d?.k==='confirm' && d.w===room.winner) {
    const hash = room.players[room.winner];
    room.winner = null;
    if (!hash || room.players.host===room.players.guest) return;
    const g=room.group;
    if (g && !eligible(room)) return;
    // A battle win already separates players on the wins board.
    if (g && g.tab!==2) tables[g.tab].advance.run(hash,g.score,g.breaks);
    win.run(hash);
  }
}
module.exports = {register,request,round,opponentGroup,eligible};
