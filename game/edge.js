// 不随速度短路。各轮、车角都先投影到各自所在的路段。
function newEdge(){
 return {level:0,roll:0,pitch:0,tip:0,spin:0,margin:9,front:true,loss:[0,0,0,0],
   episode:null,wallUntil:0,wallSide:0,warnAfter:0,skid:0,traction:1,
   stuck:0,wallPressure:0,wallTouch:-1,wallMotion:0};
}
function resolveWalls(cur,dt){
 const e=G.edge;
 let obstacle=0,side=0,wall=false,front=false;
 for(const p of cur.corners){
   const dir=Math.sign(p.x);
   // 站台到山路的过渡渐变，左崖在路外没有刚性护栏。
   if(dir<0&&G.cliff&&p.f>0)continue;
   const bound=G.fork&&forkBound(p.s)|| (G.cliff?6.48-2.88*Math.min(1,p.f*3):road.hasRail(p.s,dir)?5.18:6.48);
   const depth=Math.abs(p.x)-bound;
   if(depth>obstacle){obstacle=depth;side=dir;wall=p.f>0;front=p.z<0}
 }
 if(!side){
   if(t-e.wallTouch>.12)e.wallPressure=0;
   return cur;
 }
 const speed=G.speed,normal=Math.max(0,G.lat*side);
 // 只消解穿透的法线分量，不把方向盘回正；玩家需自行打方向。
 G.x-=side*(obstacle+.003);
 const impact=e.wallSide!==side||e.wallUntil<t;
 // 连续顶墙才会卡住。数毫米的防穿透间隙会使低速接触隔几帧发生一次。
 // 沿墙平行驶过、掠碰、反打方向都不累积。斜顶越深，停下越快。
 const motion=G.reverse?-1:1,into=-motion*side*Math.sin(G.ang+G.sideSlip);
 const elapsed=t-e.wallTouch,renew=e.wallSide!==side||e.wallMotion!==motion||elapsed>.12;
 if(renew)e.wallPressure=0;
 if(!e.stuck&&speed>.08&&into>.085&&G.steer*side>-.12){
   e.wallPressure+=(renew?dt:Math.min(elapsed,.1))*clamp(into/.20,.5,2);
 }else e.wallPressure=0;
 e.wallTouch=t;e.wallMotion=motion;
 e.wallUntil=t+.53;e.wallSide=side;e.wall=wall;
 if(normal>.01||obstacle>.035||Math.abs(G.steer)>.16){
   if(impact&&G.brake<=0&&speed>.3){
     G.brake=.86;
     const strength=Math.max(normal,speed*.25);
     if(strength>1.1)G.hit++;
     event(names[0]+'的'+(side>0?'右':'左')+(front?'前':'后')+'角碰到'+(wall?'岩壁':'路边'),0);
     jolt(Math.min(6,strength*.52),side,front?-2:1.9);
     if(strength<2)audio('bump');
     if(strength>2)flash('#ff9955');
     G.speed*=clamp(.88-normal*.042,.22,.88);
   }
   G.speed=Math.max(0,G.speed-dt*(1.2+normal*.85));G.sideSlip*=.85;
   G.lat=0;
 }
 if(e.wallPressure>=.40){
   e.stuck=side;e.wallPressure=0;
   G.speed=G.lat=G.sideSlip=0;
 }
 return sampleTruck()
}
function tumble(){
 if(G.fall)return;
 closeGate(true);G.fall=.001;G.speed=G.lat=G.sideSlip=0;G.drift=false;G.hit++;keys={};releaseAll();
 flash();audio('bump');event(names[0]+'冲出崖边 · 拖车出动',0);
 const secured=o=>G.team&&typeof sortProtected==='function'&&sortProtected(o)?1:0;
 const victim=alive().sort((a,b)=>secured(a)-secured(b)||a.p.x-b.p.x)[0];
 if(victim){victim.actor=0;victim.handler=names[0];victim.acted=t;lose(victim,'掉下车')}
 G.edge.lostLabel=victim?label(victim):'';
 note('冲下悬崖！',1.6)
}
function tow(dt){
 G.fall+=dt;
 if(G.fall<1.72)return;
 G.fall=0;G.x=G.ang=G.sideSlip=G.steer=G.roll=G.speed=G.lat=G.bounce=G.ax=G.az=0;
 G.s=Math.max(0,G.s-12);G.reverse=false;G.gear=1;G.neutral=false;G.parking=false;G.engineOn=true;G.stall=0;G.shifting=0;G.edge=newEdge();G.brake=0;
 G.hazards.forEach(p=>{p.contactMask=0});
 clearWild();
 for(let c of crew){
   c.loose=c.air=c.walking=c.offTruck=c.botRescue=false;c.flight=c.shift=c.lift=c.sway=c.hop=0;
   c.p.copy(seats[c.i]);c.p.y=.9;c.v.set(0,0,0);c.rag=null;c.safeUntil=t+1.3
 }
 // 拖回时重新系牢幸存货物，不能沿用坠落中的速度二次扣货。
 const bays=cargoBays;
 alive().forEach((o,i)=>{o.v.set(0,0,0);o.p.set(bays[i][0],o.h,bays[i][1]);o.wear=0});
 releaseAll();keys={};G.radio=null;resetLook();note('拖车已送回山道 · ↑ 重新给油',3)
}
function wheelSupport(cur,dt,winding){
 const e=G.edge,previous=e.level;
 let margin=9,worst=0,depth=0,frontOver=false,rearOver=false;
 for(let i=0;i<4;i++){
   const p=cur.wheels[i];
   const rootF=clamp(p.f*4,0,1);
   // 将胎宽投影在轮位的路面法线上；边缘缓坡仍能托住一部分轮胎。
   const width=.269*Math.max(.42,Math.abs(Math.cos(road.pose(G.s).yaw+G.ang-road.pose(p.s).yaw)));
   const d=p.x+3.6-width;
   const fraction=clamp(-d/(2*width),0,1)*rootF;
   e.loss[i]=fraction;
   if(rootF>0&&d<margin){margin=d;worst=i}
   depth=Math.max(depth,fraction)
 }
 for(const p of cur.corners)if(p.f>0&&p.x< -3.6){
   if(p.z<0)frontOver=true;else rearOver=true
 }
 const l=e.loss;
 const front=Math.max(l[0],l[1]),rear=Math.max(l[2],l[3]);
 e.balance=depth>0?balanceMargin(cur,l,e):1;
 const failing=e.balance<-.008;
 e.level=failing?3:depth>=.5?2:margin<.52||frontOver||rearOver?1:0;
 const closing=(e.margin-margin)/dt;
 e.closing=ease(e.closing||0,clamp(closing,0,12),8,dt);
 e.approach=G.speed>5&&!G.reverse&&margin<1.95&&e.closing>.85&&margin/e.closing<.95;
 e.margin=margin;e.front=worst<2;
 e.over=frontOver?'车头':rearOver?'车尾':'';
 e.wheel=['左前轮','右前轮','左后轮','右后轮'][worst];
 const brake=keys.Space||keys.ArrowDown||seat===0&&!duo&&keys.KeyS;
 if(e.level>previous&&(t>=e.warnAfter||e.level>=2)){
   audio(e.level===1?'gravel':'strain');e.warnAfter=t+1.35;
   if(e.level>=2){flash('#ff8538');G.bounce=Math.max(.064,G.bounce)}
 }
 if(e.level>=2&&!e.episode){
   e.episode={driver:names[0],pull:0,who:-1,braked:false};
   event(names[0]+'开到崖边，'+e.wheel+'失去支撑',0)
 }
 if(e.episode){
   if(brake&&G.speed>1&&(duo||seat===0)&&!crew[0].loose&&!crew[0].walking){
     e.episode.slowed=(e.episode.slowed||0)+Math.min(Math.max(0,G.reverse?G.az:-G.az),16)*dt;
     if(e.episode.slowed>1.25){e.episode.braked=true;e.episode.driver=names[0]}
   }
   if(winding>.02){e.episode.pull+=winding*dt;e.episode.who=seat;e.episode.name=names[seat]}
   if(e.level<=1&&margin>.1&&e.tip<.4){
     const a=e.episode,help=a.pull>.08&&a.who>=0;
     if(help)G.rescues++;
     event(help?(a.braked?a.driver+'刹车，':'')+a.name+'用地锚把车拉回路面':names[0]+'让四轮重新着地',help?a.who:0);
     e.episode=null;if(help&&!duo)note('车轮回到路面 · 按 1 接手驾驶',3.2);audio('rescue');flash('#55ebc4')
   }
 }
 // 简化绕支撑边缘的转动。倾覆角速度由偏载力矩、侧向惯性和地锚张力共同决定。
 const out=Math.max(0,-G.lat);
 const moment=-.69*e.balance+(failing?.078*out:0)-winding*.66;
 e.spin=clamp(e.spin+dt*(moment-e.spin*.82),-1.35,1.85);
 e.tip=Math.max(0,e.tip+dt*e.spin);
 if(e.tip===0)e.spin=Math.max(e.spin,0);
 e.skid=failing?Math.max(0,e.skid+dt*(2.9*Math.sin(e.roll)*(brake?.25:1)-winding*1.1-1.7*e.skid)):0;
 e.traction=1-.32*depth-.25*Math.min(front,rear);
 const tilt=.123*depth+.098*Math.min(front,rear)+.58*e.tip;
 e.roll=ease(e.roll,tilt,7.6,dt);
 e.pitch=ease(e.pitch,(rear-front)*.094,7.2,dt);
 // 斜台沿车斗坐标的重力分量，影响滚货、悬挂的同伴、站立时的脚步。
 G.ax-=9.81*Math.sin(e.roll);G.az+=9.81*Math.sin(e.pitch);
 if(e.tip>=.75||G.x< -4.08&&road.cliffFactor(G.s)>.22)tumble()
}

function ridgePractice(){
 if(!trial||!G.cliff||G.started||G.speed>.05||crew.some(c=>c.loose||c.walking)){note('新开山路试驾，起步前按 T 练脱困');return}
 releaseAll();clearWild();keys={};G.edge=newEdge();
 G.s=40.3;G.ang=.49;G.x=-1.82;G.reverse=false;G.gear=1;G.neutral=false;G.parking=false;G.engineOn=true;G.stall=0;G.steer=G.roll=G.sideSlip=0;G.drill=true;
 switchTo(duo?1:0,true);
 event('脱困练习 · 把左前轮救回路面');
}
