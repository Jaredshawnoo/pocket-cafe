const { createHash } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.BOARD_DB || __dirname + '/leaderboard.sqlite');
const columns = ['stars', 'challenge', 'wins'];
const pageSize = 4;
db.exec(`CREATE TABLE IF NOT EXISTS chefs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT UNIQUE NOT NULL,
  alias INTEGER NOT NULL, stars INTEGER NOT NULL, challenge INTEGER NOT NULL,
  wins INTEGER NOT NULL DEFAULT 0
)`);
const tables = columns.map(col => {
  db.exec(`CREATE INDEX IF NOT EXISTS by_${col} ON chefs(${col} DESC,id)`);
  // Count strictly better scores so ties share a place across page breaks.
  const fields = `id, alias, ${col} score,
    (SELECT count(*)+1 FROM chefs WHERE ${col}>c.${col}) AS place`;
  return {
    count: db.prepare(`SELECT count(*) n FROM chefs WHERE ${col}>0`),
    page: db.prepare(`SELECT ${fields} FROM chefs c WHERE ${col}>0 ORDER BY ${col} DESC,id LIMIT ? OFFSET ?`),
    mine: db.prepare(`SELECT ${fields} FROM chefs c WHERE owner=?`)
  };
});
// Avoid writing to the SQLite sequence just to browse another page.
const current = db.prepare('SELECT alias,stars,challenge FROM chefs WHERE owner=?');
const put = db.prepare(`INSERT INTO chefs(owner,alias,stars,challenge) VALUES(?,?,?,?)
  ON CONFLICT(owner) DO UPDATE SET alias=excluded.alias,
  stars=max(stars,excluded.stars), challenge=max(challenge,excluded.challenge)
  WHERE alias<>excluded.alias OR stars<excluded.stars OR challenge<excluded.challenge`);
const remove = db.prepare('DELETE FROM chefs WHERE owner=?');
const win = db.prepare('UPDATE chefs SET wins=wins+1 WHERE owner=?');
const valid = (n,max) => Number.isInteger(n) && n>=0 && n<=max;
function owner(key) {
  return typeof key==='string' && /^[a-f0-9]{64}$/.test(key)
    ? createHash('sha256').update(key).digest('hex') : null;
}
function register(p) {
  const hash = owner(p?.key);
  if (!hash || !valid(p.alias,143) || !valid(p.stars,300) || !valid(p.challenge,99999)) return null;
  const row = current.get(hash);
  if (!row || row.alias!==p.alias || row.stars<p.stars || row.challenge<p.challenge)
    put.run(hash,p.alias,p.stars,p.challenge);
  return hash;
}
function request(m) {
  const hash = owner(m.key);
  if (!hash) return {error:true};
  if (m.op==='remove') { remove.run(hash); return {removed:true}; }
  if (m.op!=='sync' || !valid(m.tab,2) || !valid(m.page,1e7) || !register(m)) return {error:true};
  const table = tables[m.tab], total = table.count.get().n;
  const page = Math.min(m.page,Math.max(0,Math.ceil(total/pageSize)-1));
  const mine = table.mine.get(hash);
  if (!mine.score) mine.place = null;
  return {page,total,mine,rows:table.page.all(pageSize,page*pageSize)};
}
function round(room,host,d) {
  if (host && d?.k==='start') {
    room.playing = true;
    room.winner = null;
  } else if (host && room.playing && d?.k==='end') {
    room.playing = false;
    if (['host','guest'].includes(d.w) && ['time','hearts','served'].includes(d.why)) room.winner=d.w;
  } else if (!host && room.winner && d?.k==='confirm' && d.w===room.winner) {
    const hash = room.players[room.winner];
    room.winner = null;
    if (hash && room.players.host!==room.players.guest) win.run(hash);
  }
}
module.exports = {register,request,round};
