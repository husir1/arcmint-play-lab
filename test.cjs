'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),A=require('./core.js');
function laps(){
 let s=A.race();
 while(!s.end){
   const pos=s.dist%1;
   const target=pos<.25?0:pos<.54?1:pos<.86?-1:0;
   A.drive(s,{go:true,left:s.lane>target+.034,right:s.lane<target-.034});
 }
 return s;
}
test('accelerate through eight pads and finish two laps without hitting a barrier',()=>{
 const s=laps();
 assert.equal(s.end,'FINISH');assert.equal(s.pads,8);assert.equal(s.hits,0);assert.deepEqual(laps(),s);
 console.log('finish frame',s.frame);
});
test('a barrier kills boost, braking stops the car and the clock expires',()=>{
 let s=A.race();Object.assign(s,{dist:.499,boost:6,speed:1});
 A.drive(s,{go:true});assert.equal(s.hits,1);assert.equal(s.boost,0);
 for(let i=0;i<1440;i++)A.drive(s,{brake:true});
 assert.equal(s.speed,0);assert.equal(s.end,'TIME UP');
});
test('a single punch only hits once and cannot reach across the ring',()=>{
 for(const [x,hp] of [[218,5],[555,4]]){
  let s=A.duel();s.x=x;for(let i=0;i<20;i++)A.fight(s,{go:true});assert.equal(s.bot,hp);
 }
});
test('parry and counter five times without taking damage',()=>{
 let s=A.duel();while(!s.end)A.fight(s,{brake:s.tick>=13&&!s.stun,go:s.stun>20});
 assert.equal(s.hp,5);assert.equal(s.parries,5);assert.equal(s.bot,0);console.log('knockout frame',s.frame);
});
test('letting the rival attack loses the match',()=>{
 let s=A.duel();while(!s.end)A.fight(s,{});assert.equal(s.hp,0);
});
test('exactly one of 24 orders satisfies the clues',()=>{
 const all=[];
 function visit(a){if(a.length===4)all.push(a);else for(let i=0;i<4;i++)if(!a.includes(i))visit(a.concat(i))}
 visit([]);assert.equal(all.length,24);assert.deepEqual(all.filter(a=>A.checks(a).every(Boolean)),[[1,2,0,3]]);
});
test('solve by input only, including a failed check and wraparound',()=>{
 let s=A.logic();
 for(const k of ['brake','left','right','go','right','go','go','right','go','brake'])A.puzzle(s,{[k]:true});
 assert.equal(s.attempts,2);assert.equal(s.end,'LINK ONLINE');assert.deepEqual(s.order,[1,2,0,3]);
});
