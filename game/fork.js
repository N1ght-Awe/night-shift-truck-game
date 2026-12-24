// 山城邮运分拣口。贯通的两股车流共用道路弧长，操纵方向和倒车都交给玩家。
function setupFork(){
  G.fork=null;
  if(G.leg%4!==0||G.total<330)return null;
  // 不再抽全局随机数，重跑同一种子时，货票、分道、车辙保持一致。
  const code=Math.imul(seedCode,0x9e3779b1)>>>0;
  const side=code&0x1000000?1:-1;
  const red=code&0x80000000?1:-1;
  const lane=i=>i===red?'红灯笼':'蓝月亮';
  const f=G.fork={side,target:lane(side),left:lane(-1),right:lane(1),red,
    start:78,split:108,merge:138,end:162,
    chosen:0,correct:false,wrong:false,retried:false,finished:false,
    reported:0,reporter:'',lastS:G.s,marked:false,missed:false,entered:false,
    onStripe:false,corrected:false,attempt:0};
  // 放在慢道两侧轮迹，按实际轮胎轨迹算压坑。保留原数组，路书和地形共享对象。
  for(let i=G.hazards.length-1;i>=0;i--){
    if(G.hazards[i].s>f.start&&G.hazards[i].s<f.end)G.hazards.splice(i,1);
  }
  const swap=code&0x2000000?1:-1;
  for(const k of [-1,1])G.hazards.push({
    s:k<0?121:132,x:-side*(4.35+swap*k*1.35),r:k<0?.88:.77,fork:true
  });
  G.hazards.sort((a,b)=>a.s-b.s);
  return f;
}

// 每 6 米一个道路断面，与 road.js 中的护栏、路肩和实线完全共用采样。
function forkWidth(f,s){
  if(!f||s<f.start||s>f.end)return 0;
  const i=Math.min(s-f.start,f.end-s)/6;
  const samples=[5.18,5.72,6.86,7.99,8.52];
  if(i>=4)return samples[4];
  const k=Math.floor(i);
  return samples[k]+(samples[k+1]-samples[k])*(i-k);
}
function forkBound(s){return forkWidth(G.fork,s)}

function forkStep(dt){
  const f=G.fork;
  if(!f)return;
  const s=G.s,prev=f.lastS;
  f.lastS=s;
  if(s<f.start-30||s>f.end+6)return;
  const direction=f.side<0?'左':'右';
  if(!f.entered&&s>=f.start-12&&!G.reverse){
    f.entered=true;
    audio('click');
  }
  // 沿原路退回时，实际离开分界线后才重新开票。换座或打方向不改变分道结果。
  if(!f.finished&&s<f.split-5&&prev>=f.split-5){
    if(f.missed){f.retried=true;note('已退回分流口 · 找'+f.target+'再走',3)}
    f.chosen=f.reported=0;f.reporter='';f.correct=f.wrong=f.onStripe=false;
  }
  if(s<f.split||s>f.merge+3)return;
  // 中间是可跨越的低减速带。骑线会损失动能，过带后仍以车辆的位置决定走哪条。
  const onStripe=s<f.merge&&Math.abs(G.x)<1.6;
  if(onStripe&&!f.onStripe&&G.speed>1.5){
    jolt(Math.min(4.3,G.speed*.26),Math.sign(G.x)||Math.sign(G.lat)||1,0);
    if(!f.finished)note('压到中间减速带 · 往一侧开',2);
  }
  f.onStripe=onStripe;
  const lane=onStripe?0:Math.sign(G.x);
  if(s<f.merge&&G.speed>0&&(onStripe||lane!==f.side)){
    // 碎石路与中线隆起的滚动阻力，松油只会减速。停车不会自行前进。
    const drag=onStripe?.17:.11;
    G.speed=Math.max(0,G.speed-dt*Math.min(14,drag*G.speed*G.speed));
  }
  if(f.finished||G.reverse)return;
  if(s<f.merge&&lane!==f.chosen){
    f.chosen=lane;f.correct=lane===f.side;f.wrong=!!lane&&!f.correct;
    if(!lane)return;
    const mark=lane<0?f.left:f.right;
    if(f.wrong){
      if(!f.missed)event(names[0]+'误入'+mark+'慢道',0);
      f.missed=true;
      note('慢道有坑 · 可慢行送达，或倒回分流口',3);
    }else{
      if(f.missed)f.corrected=true;
      note(mark+'直达道 · 前方合流',2.4);
    }
    // 到达分拣牌时保存实际的最后一次报告，避免在车过线之后补喊方向刷功劳。
    f.call=f.reported||0;f.caller=f.reporter||names[1];f.driver=names[0];
    f.attempt++;
  }
  if(s<f.merge)return;
  f.finished=true;
  if(f.correct){
    const paired=f.call===f.side;
    const who=paired?1:0;
    const how=f.corrected?(f.retried?'倒回重选，':'越过减速带，'):'';
    event((paired?f.caller+'报'+direction+'，':'')+(f.driver||names[0])+how+'走对了'+f.target+'直达道',who);
  }else{
    if(!f.chosen){f.wrong=true;f.missed=true}
    event(names[0]+(f.chosen?'从慢道':'压着减速带')+'合流，仍可送货',0);
  }
  note('两道合流 · 回到主路',1.8);
}
