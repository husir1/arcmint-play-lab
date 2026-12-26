'use strict';
function draw(c,s,A) {
  const dark='#0b1927', white='#f8f1dd', mint='#6cf1ca', orange='#ff7652', amber='#fada66', blue='#91c7fa';
  const font='"Microsoft YaHei", "PingFang SC", sans-serif';
  function box(x,y,w,h,color,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function ink(t,x,y,size=17,color=white,align='center',bold=700){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=bold+' '+size+'px '+font;c.fillText(t,x,y);
  }
  function line(x,y,X,Y,stroke,w=2){
    c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const gradient=(a,b)=>{let g=c.createLinearGradient(0,0,0,500);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  box(0,0,960,540,dark);
  if(s.kind==='race'){
    box(0,0,960,540,'#104747');
    for(let i=0;i<300;i++){
      let x= i*461%980, y=i*i*23%541;
      if((x-480)**2/185000+(y-270)**2/45000<1.17)continue;
      circle(x,y,11+i%18,'#0c3437');circle(x-2,y-5,7+i%17,i%2?'#195953':'#1d6058');
    }
    function pos(d,l){
      const t=d*2*Math.PI-Math.PI/2;
      return [480+(341+40*l)*Math.cos(t),270+(185+40*l)*Math.sin(t),Math.atan2(185*Math.cos(t),-341*Math.sin(t))];
    }
    function local(d,l,f){c.save();c.translate(...pos(d,l).slice(0,2));c.rotate(pos(d,l)[2]);f();c.restore()}
    function ring(l,w,col,dash=[]){
      c.lineWidth=w;c.strokeStyle=col;c.setLineDash(dash);c.beginPath();
      c.ellipse(480,270,341+l*40,185+l*40,0,0,2*Math.PI);c.stroke();c.setLineDash([]);
    }
    ring(0,134,'#162931');ring(0,128,white);ring(0,128,orange,[19,19]);ring(0,116,'#263748');
    for(let i of [-.5,.5])ring(i,2,'#647883',[12,12]);
    for(let i=0;i<12;i++)for(let j=0;j<2;j++)box(470+10*j,26+10*i,10,10,(i+j)%2?white:dark);
    for(let [d,l,t] of A.marks)local(d,l,()=>{
      if(t==='boost'){
        box(-17,-14,34,28,'#127775',6);
        for(let j of [-9,2]){line(j,-8,j+7,0,mint,4);line(j,8,j+7,0,mint,4)}
      }else{
        box(-10,-15,20,30,dark,3);box(-8,-13,16,26,orange,2);
        for(let i=-12;i<12;i+=9)line(-7,i+4,7,i,white,3);
      }
    });
    local(s.dist,s.lane,()=>{
      if(s.boost){box(-47,-8,30,5,mint);box(-42,4,30,5,white)}
      box(-24,-13,46,28,dark,7);box(-22,-11,43,22,s.flash?orange:amber,6);
      box(-12,-9,22,18,dark,5);box(-9,-8,11,16,'#607488',3);box(-23,-12,4,24,white);
      for(let y of [-8,4])box(15,y,5,4,white);
    });
    ink('PINE LOOP     /     02 LAPS',480,203,15,mint);
    ink((s.frame/60).toFixed(2)+'″',480,259,59,white);
    ink('第 '+Math.min(2,Math.floor(s.dist)+1)+' 圈    ·    加速带 '+s.pads+'    ·    碰撞 '+s.hits,480,311,18,white);
    box(355,341,250,6,'#163134',3);box(355,341,s.dist*125,6,s.boost?mint:amber,3);
  }
  if(s.kind==='duel'){
    box(0,0,960,540,gradient('#282347','#ee805e'));
    circle(480,254,107,'#ffd685');
    for(let j=0;j<3;j++)for(let i=0;i<23;i++){
      let x=i*48-7*j, h=66+((i*i*31+53*j)%140)+42*(2-j);
      let fill=['#97536e','#583a5a','#302a48'][j];
      box(x,475-h,47,h,fill);line(x+8,475-h,x+8,457-h,fill,3);
      for(let k=0;k<9;k++)if((k+i+j)%4===1)box(x+8,488-h+k*16,18,4,'#ed9c77');
    }
    box(0,412,960,128,'#141b2e');box(0,412,960,8,amber);
    for(let i=0;i<24;i++)line(i*43,421,i*55-144,540,'#243046',2);
    for(let y of [443,479,531])line(0,y,960,y,'#243046');
    for(let j=0;j<2;j++){
      let x=j?892:68, dir=j?-1:1;
      ink(j?'RUST  /  CPU':'MINT  /  01',x,47,16,white,j?'right':'left');
      for(let i=0;i<5;i++)box(x+dir*i*70-(j?64:0),68,64,13,i<(j?s.bot:s.hp)?(j?orange:mint):'#503f62',3);
    }
    ink(Math.max(0,45-Math.floor(s.frame/60)),480,64,38,white);
    function robot(x,dir,col,act,guard,stun){
      c.save();c.translate(x,410);c.scale(dir,1);box(-49,1,98,10,'#101328',5);
      for(let side of [-1,1]){
        let foot=side*21;line(6*side,-51,foot,-11,dark,15);box(foot-9,-12,30,14,col,4);
      }
      c.translate(stun?-11:0,Math.sin(s.frame*.12)*2);
      box(-29,-82,58,47,dark,10);box(-24,-79,48,35,col,7);circle(4,-62,9,dark);circle(4,-62,4,white);
      line(-15,-109,-24,-131,dark,4);circle(-24,-131,5,col);
      box(-32,-119,66,42,dark,12);box(-29,-116,61,35,col,10);box(-9,-108,41,17,dark,6);
      box(9,-103,17,5,stun?orange:white,2);
      let reach=act?117:guard?27:43, y=guard?-87:-62;
      line(2,-65,reach,y,dark,15);box(reach-13,y-13,29,27,dark,6);box(reach-10,y-11,24,21,col,5);
      if(guard)box(46,-113,8,84,blue,4);
      c.restore();
    }
    robot(s.x,1,mint,s.move>=7&&s.move<=11,s.block,false);
    robot(s.b,-1,orange,s.tick>=36&&s.tick<=43,false,!!s.stun);
    if(s.tick>0&&s.tick<36)ink('!',s.b,235,36,amber);
    if(s.stun)ink('✦',s.b,240,24,white);
    if(s.flash)circle((s.x+s.b)/2,340,s.flash*2,amber);
    ink('倒计时 45 秒    /    成功格挡 '+s.parries+' 次',480,486,17,white);
  }
  if(s.kind==='logic'){
    box(0,0,960,540,gradient('#162b3d','#07131d'));
    for(let i=0;i<54;i++)for(let j=0;j<31;j++)circle(i*18,j*18,1,'#294251');
    ink('SWITCHBOARD     /     04',70,56,16,mint,'left');
    ink('校验次数   '+s.attempts,890,56,16,white,'right');
    line(142,194,815,194,'#548491',5);
    for(let i=0;i<4;i++){
      const x=146+i*222,id=s.order[i],cl=[mint,orange,amber,blue][id];
      box(x-77,107,154,169,i===s.pointer?white:'#416277',12);
      box(x-73,111,146,161,s.grab===i?cl:dark,9);
      ink('PORT   0'+(i+1),x,137,14,s.grab===i?dark:blue);
      ink('ABCD'[id],x,201,69,s.grab===i?dark:cl);
      ink(s.grab===i?'已选中':i===s.pointer?'▲':'•',x,250,15,s.grab===i?dark:white);
    }
    A.clues.forEach((t,i)=>{
      const x=i<3?86:529,y=350+i%3*52,col=s.flags?s.flags[i]?mint:orange:blue;
      circle(x,y,7,col);ink((i+1)+'   '+t,x+23,y,19,white,'left');
      if(s.flags)ink(s.flags[i]?'通过':'冲突',x+294,y,15,col,'left');
    });
  }
  if(s.end){
    box(0,0,960,540,'rgba(4,12,22,.78)');ink(s.end,480,235,49,white);
    ink((s.kind==='race'?(s.frame/60).toFixed(2)+' 秒    ·    ':'')+'R   /   再来一局',480,306,21,mint);
  }
}
if(typeof module!=='undefined')module.exports=draw;
