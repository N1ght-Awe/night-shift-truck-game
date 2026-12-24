// 从实际路线的转角提取连续弯。只读游戏世界，报话不会改变车速和方向。
function paceInit(){
 const turns=[];
 let open=null;
 for(let s=3;s<G.total;s+=3){
   const delta=road.pose(s+3).yaw-road.pose(s-3).yaw;
   if(Math.abs(delta)<.012)continue;
   const side=delta>0?'左':'右';
   if(!open||open.side!==side||s-open.end>12){
     open={side,start:s-3,end:s+3,peak:0};
     turns.push(open)
   }
   open.end=Math.min(G.total,s+3);
   open.peak=Math.max(open.peak,Math.abs(delta));
 }
 G.pace={turns:turns.filter(q=>q.end-q.start>=12&&Math.abs(road.pose(q.end).yaw-road.pose(q.start).yaw)>.08),pending:[],forkSlow:false};
 return G.pace
}
function paceBends(){
 const p=G.pace||paceInit();
 const next=p.turns.filter(q=>q.end>G.s+2&&q.start-G.s<145).slice(0,2);
 if(!next.length)return G.total-G.s<50?'进站慢行':'前方直行';
 return next.map(q=>(q.start>G.s?Math.ceil(q.start-G.s)+'m':'')+q.side+(q.peak>.067?'急':'')+'弯').join('接')
}
function paceLedge(){
 if(!G.cliff||G.edge.margin>=8.9)return '';
 return G.edge.margin<0?'左胎悬出 '+(-G.edge.margin).toFixed(1)+'m':'左胎距崖 '+G.edge.margin.toFixed(1)+'m'
}
function pacePit(){
 const h=nextPit();
 return h&&h.s-G.s<=85?h:null
}
function paceDecision(side){return side<0?'左绕':side>0?'右绕':'慢压'}
function paceDriverHint(){
 if(practice||G.reverse||G.fall)return '';
 const f=G.fork;
 if(f&&!f.finished&&G.s<f.split&&G.s>=f.start-29&&(f.reported||G.pace?.forkSlow)){
   return '岔口 '+Math.ceil(f.split-G.s)+'m · '+(f.reported?f.target+'走'+(f.reported<0?'左':'右'):'待选道')+(G.pace?.forkSlow?' · 减速':'')
 }
 const rear=G.pace?.pending.find(h=>h.pace&&h.s<=G.s);
 if(rear)return rear.pace.side===0?'后轮过坑 · 保持低速':'后轮过坑 · 保持'+paceDecision(rear.pace.side)+'方向';
 const h=pacePit();
 if(!h?.pace)return '';
 return Math.ceil(h.s-G.s)+'m '+(pitRight(h)?'右坑':'左坑')+' · '+(h.pace.side===0?'稳住方向，减到 18 以内':paceDecision(h.pace.side))
}
function paceStatus(){
 const f=G.fork,h=pacePit(),bends=paceBends(),ledge=paceLedge();
 const status=(title,text,action,progress=null)=>({title,text,action,progress});
 if(G.reverse)return status('倒车中','看车尾，提醒刹车','K 提醒停车');
 if(approachingFork()){
   const d=Math.ceil(f.split-G.s);
   return status(f.target+'在'+(f.side<0?'左':'右')+' · '+d+'m',paceDriverHint()||'按货票选道，错过可以倒回','J 左道　K 减速　L 右道',clamp(1-d/58,0,1))
 }
 if(h){
   const d=Math.ceil(h.s-G.s);
   const advice=h.pace?'已报'+paceDecision(h.pace.side):G.cliff||h.fork?'窄路宜慢压':'选绕行或慢压';
   return status(d+'m '+(pitRight(h)?'右':'左')+(h.r>1?'大坑':'坑')+' · '+advice,ledge?bends+' · '+ledge:bends,'J 左绕　K 慢压　L 右绕',clamp(1-d/85,0,1))
 }
 return status(bends,ledge||'看路书提醒司机','Q 报弯　K 减速')
}
function paceCall(side){
 const p=G.pace||paceInit(),f=G.fork;
 const speak=msg=>radioSay(seat,msg,'directions',0);
 if(practice){speak(side===0?'先停稳！':side<0?'往左！':'往右！');return}
 if(G.reverse){speak(side===0?'先刹停！':side<0?'车尾向左！':'车尾向右！');return}
 if(approachingFork()){
   if(side){forkCall(side);return}
   p.forkSlow=true;
   speak((f.reported?f.target+'走'+(f.reported<0?'左':'右')+'道':'岔口 '+Math.ceil(f.split-G.s)+'m')+'，现在减速！');return
 }
 const h=pacePit();
 if(!h){
   const forkArea=f&&G.s>f.split&&G.s<f.merge;
   const prefix=forkArea?'分道中':paceBends();
   speak(prefix+'，'+(side===0?'现在减速！':side<0?'靠左！':'靠右！'));return
 }
 const dist=h.s-G.s;
 // 前轮接触坑口后才喊来不及。可以提醒伙伴稳住，但不给事后补报记功。
 if(h.paceDone||h.hit||dist<=Math.max(3.4+h.r,G.speed*.48)){
   speak('已到坑边，稳住方向！');return
 }
 if(!h.pace)p.pending.push(h);
 if(h.pace?.side!==side||h.pace?.who!==names[seat]){
   h.pace={side,who:names[seat],index:seat,at:G.s,x:G.x,approach:G.speed,crossSpeed:0,unsafe:false,steered:false,wrong:false,seen:0};
 }
 const loc=Math.ceil(dist)+'m '+(pitRight(h)?'右坑':'左坑');
 speak(loc+'，'+(side===0?'全车过完前保持 18 以内！':paceDecision(side)+'，整车避开！'));
 if(G.radio?.i===seat&&G.radio.kind==='directions')G.radio.pace=h.pace
}
function paceStep(dt){
 const p=G.pace;
 if(!p||practice)return;
 if(p.forkSlow&&(!G.fork||G.fork.finished||G.s<G.fork.start-29||G.reverse))p.forkSlow=false;
 if(!p.pending.length)return;
 let wheels=null;
 for(let i=p.pending.length-1;i>=0;i--){
   const h=p.pending[i],a=h.pace,d=h.s-G.s;
   if(!a||G.fall||G.s<a.at-.5||(h.fork&&!G.fork?.wrong)){
     if(a&&a.seen)h.paceDone=true;
     h.pace=null;p.pending.splice(i,1);continue
   }
   if(G.reverse)continue;
   if(d>h.r+3)a.approach=Math.max(a.approach,G.speed);
   if(a.side*G.steer>.13)a.steered=true;
   if(d>8)continue;
   if(G.edge.level>=2||G.edge.stuck||G.edge.wallUntil>t||crew.some(c=>c.air&&c.loose))a.unsafe=true;
   if(!wheels)wheels=sampleTruck().wheels;
   let low=Infinity,high=-Infinity;
   for(let j=0;j<wheels.length;j++){
     const w=wheels[j];
     low=Math.min(low,w.s);high=Math.max(high,w.s);
     if(Math.abs(w.s-h.s)<.36){
       a.seen|=1<<j;
       if(a.side&&(a.side*(w.x-h.x)<=0||a.side*(G.x-a.x)<.25))a.wrong=true
     }
   }
   if(high>=h.s-h.r&&low<=h.s+h.r){
     a.crossSpeed=Math.max(a.crossSpeed,G.speed);
     if(a.load==null)a.load=(G.lost.length-(G.stolen||0))
   }
   if(a.load!=null&&(G.lost.length-(G.stolen||0))>a.load)a.unsafe=true;
   if(low<=h.s+h.r+.35)continue;
   h.pace=null;h.paceDone=true;p.pending.splice(i,1);
   // 旧版标记由 contact.js 结算。新路书要求四轮都从所报一侧通过，
   // 或实际减速慢压。已经低速的司机按 Enter 应答并保持全程慢速也能记功。
   if(h.marked||h.cleared||a.who===names[0])continue;
   const km=Math.round(a.crossSpeed*3.6);
   const why=a.unsafe?'过坑时失稳或掉货':a.seen!==15?'车轮未全部通过':a.side?(h.hit||a.wrong?'四轮未从同侧避开':!a.steered?'未按报路变向':''):km>18?'过坑峰值 '+km+'，需 ≤18':a.approach-a.crossSpeed<1&&!a.ack?'慢行时先按 Enter 应答':'';
   if(why||h.penalized){event('过坑未记功 · '+(why||'冲击过大'),a.index??1);continue}
   h.cleared=true;G.marks++;
   const msg=a.who+'报'+(a.side?paceDecision(a.side):'慢压')+'，'+names[0]+(a.side?'绕过了坑':'平稳慢行通过');
   if(typeof teamCredit==='function')teamCredit('pace-'+h.s,3,msg,a.index??1);
   else event(msg,a.index??1)
 }
}
