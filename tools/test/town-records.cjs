// node tools/test/town-records.cjs
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { townRecords } = require('../../server/town');
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE chefs(id INTEGER PRIMARY KEY,alias INTEGER); INSERT INTO chefs VALUES (1,1),(2,2),(3,3)');
const ask = townRecords(db);
const clock = Date.now;
let now = Date.UTC(2026, 11, 13, 23, 59, 59);
Date.now = () => now;
try {
  const {week} = ask(1,{op:'event'});
  const enter = (id,score) => ask(id,{op:'event',week,score});
  enter(1,17);
  assert.equal(enter(1,10).mine.score,17);
  assert.equal(enter(2,17).mine.place,1);
  assert.equal(enter(3,12).mine.place,3);
  assert(enter(3,301).error);
  now += 1000;
  assert(enter(1,20).error);
  const fresh = ask(1,{op:'event'});
  assert.equal(fresh.previous.score,17);
  assert.equal(fresh.mine.score,0);
  assert.equal(ask(1,{op:'event',week:-1,endless:true,score:55}).mine.score,55);
  const expired = ask(1,{op:'invite'}).code;
  now += 600001;
  assert(ask(2,{op:'pair',code:expired}).error);
  const code = ask(1,{op:'invite'}).code;
  ask(2,{op:'pair',code});
  assert(ask(3,{op:'pair',code}).error);
  const visit = {op:'visit',pal:1};
  assert(ask(2,visit).error);
  ask(1,{op:'approve',pal:2});
  const style = Array(63).fill(2);
  ask(1,{op:'friends',style});
  assert.deepEqual(ask(2,visit).style,style);
  const extended = [...style.slice(0,55),...Array(10).fill(4),...style.slice(55)];
  ask(1,{op:'friends',style:extended});
  assert.deepEqual(ask(2,visit).style,style);
  assert.deepEqual(ask(2,{...visit,extended:true}).style,extended);
  assert(ask(3,visit).error);
  db.exec('DELETE FROM chefs WHERE id=1');
  assert(ask(2,visit).error);
  for(const table of ['pals','towns','events']){
    assert.equal(db.prepare('SELECT COUNT(*) n FROM '+table+' WHERE chef=1').get().n,0);
  }
  assert.deepEqual(ask(2,{op:'parents'}).all,[]);
  console.log('UTC rollover, tied ranks, high scores, code expiry, access and record deletion passed');
} finally {
  Date.now = clock;
  db.close();
}
