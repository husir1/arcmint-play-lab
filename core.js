// All three simulations use the same 60 Hz clock. Rendering does not change the state.
'use strict';
const Arcade = (() => {
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const marks=[[0.09,0,'boost'],[.21,-1,'block'],[.34,1,'boost'],[.5,0,'block'],[.64,-1,'boost'],[.82,1,'block'],[.93,0,'boost']];
  function race() {
    return {kind:'race',frame:0,lane:0,dist:0,speed:0,boost:0,hits:0,pads:0,flash:0,end:''};
  }
  function drive(s,k) {
    if(s.end)return;
    s.frame++;s.boost=Math.max(0,s.boost-1);s.flash=Math.max(0,s.flash-1);
    s.lane=clamp(s.lane+((+!!k.right)-(+!!k.left))*.068,-1,1);
    s.speed=clamp(s.speed+(k.go?.038:-.015)-(k.brake?.09:0),0,s.boost?1.64:1);
    const old=s.dist;
    s.dist+=s.speed/570;
    for(const [p,l,t] of marks) {
      const gate=Math.floor(old)+p;
      if(old<gate && gate<=s.dist && Math.abs(l-s.lane)<.46) {
        if(t==='boost'){s.boost=76;s.pads++}
        else {s.speed=.18;s.boost=0;s.flash=20;s.hits++}
      }
    }
    if(s.dist>=2) {s.dist=2;s.end='FINISH'}
    else if(s.frame>=60*24)s.end='TIME UP';
  }
  function duel(){
    return {kind:'duel',frame:0,x:218,b:662,hp:5,bot:5,move:0,recover:0,stun:0,block:false,tick:0,flash:0,parries:0,end:''};
  }
  function fight(s,k){
    if(s.end)return;
    s.frame++;
    for(let key of ['recover','stun','flash'])s[key]=Math.max(0,s[key]-1);
    s.block=!!k.brake && !s.move && !s.recover;
    const step=s.block?1.9:s.move?0:4.7;
    s.x=clamp(s.x+step*(Number(!!k.right)-Number(!!k.left)),74,s.b-72);
    if(k.go&&!s.recover&&!s.move&&!s.block)s.move=16;
    if(s.move===10 && s.b-s.x<=152){
      s.bot--;s.stun=19;s.tick=0;s.b=Math.min(890,s.b+70);s.flash=7;
    }
    if(s.move&&!--s.move)s.recover=23;
    if(s.bot<=0){s.end='K.O.  /  YOU WIN';return}
    if(!s.stun) {
      if(s.b-s.x>114 && s.tick===0) s.b-=Math.min(2.9,s.b-s.x-114);
      else {
        s.tick++;
        if(s.tick===38 && s.b-s.x<=160){
          if(s.block){s.stun=37;s.parries++;s.tick=0}
          else {s.hp--;s.x=Math.max(74,s.x-80);s.recover=22;s.move=0;s.flash=10}
        }
        if(s.tick>=64)s.tick=0;
      }
    }
    if(s.hp<=0)s.end='K.O.  /  TRY AGAIN';
    else if(s.frame>=60*45)s.end='TIME UP';
  }
  // Capacitors A..D must fill each of the four sockets exactly once.
  const clues=['A 在 D 的左侧','C 与 A 紧邻','B 与 D 不相邻','C 在 A 的左侧','B 不在最右端'];
  function checks(a){
    const [A,B,C,D]=[0,1,2,3].map(x=>a.indexOf(x));
    return [A<D,Math.abs(C-A)===1,Math.abs(B-D)>1,C<A,B!==3];
  }
  function logic(){return {kind:'logic',frame:0,order:[0,1,2,3],pointer:0,grab:-1,attempts:0,flags:null,end:''}}
  function puzzle(s,k){
    if(s.end)return;
    s.frame++;
    if(k.left)s.pointer=(s.pointer+3)%4;
    if(k.right)s.pointer=(s.pointer+1)%4;
    if(k.go){
      if(s.grab<0)s.grab=s.pointer;
      else{
        let a=s.order,i=s.grab,j=s.pointer;
        [a[i],a[j]]=[a[j],a[i]];
        s.grab=-1;s.flags=null;
      }
    }
    if(k.brake){
      s.grab=-1;s.attempts++;s.flags=checks(s.order);
      if(s.flags.every(Boolean))s.end='LINK ONLINE';
    }
  }
  return {race,duel,logic,drive,fight,puzzle,checks,clues,marks};
})();
if(typeof module!=='undefined')module.exports=Arcade;

