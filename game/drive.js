// Coordinates are relative to the road tangent. Subtracting its change preserves world heading.
function drive(dt){
 const old=G.speed,prev=road.pose(G.s),driver=crew[0],wheelFree=!driver.loose&&!driver.walking&&(duo||seat===0);
 const solo=!duo&&seat===0&&wheelFree;
 const steer=wheelFree?Number(!!(keys.ArrowRight||solo&&keys.KeyD))-Number(!!(keys.ArrowLeft||solo&&keys.KeyA)):0,gas=wheelFree&&(keys.ArrowUp||solo&&keys.KeyW);
 const sign=G.reverse?-1:1;
 for(let i=0;i<5;i++)G.cd[i]=Math.max(0,G.cd[i]-dt);
 for(let k of ['horn','shield','boost','brake','stun'])G[k]=Math.max(0,G[k]-dt);
 G.high=false;
 G.ax=G.az=0;G.bounce*=Math.exp(-dt*4.4);
 if(practice)return;
 if(G.fall){tow(dt);return}
 const prevBody=sampleTruck();
 let brake=wheelFree&&(keys.Space||keys.ArrowDown||solo&&keys.KeyS),drift=!G.reverse&&!!(keys.ShiftLeft||keys.ShiftRight)&&old>7&&steer!==0;
 if(G.started)G.runTime+=dt;
 G.weight=goods.reduce((sum,o)=>sum+(o.dead?0:o.kind==='box'?34:o.kind==='melon'?18:12),0)/1590;
 powertrain(dt,gas,brake,steer,drift);
 // 抵住障碍时不再靠每帧的位置修正贴着墙走。只有玩家反打或换向才能脱困。
 const edge=G.edge;
 if(edge.stuck){
   if(sign!==edge.wallMotion||steer*edge.stuck<0&&G.speed>0)edge.stuck=0;
   else G.speed=0;
 }
 if(G.s>=G.total+42&&!G.reverse||G.s<=0&&G.reverse)G.speed=0;
 G.drift=drift;
 if(G.speed<.0001){
  G.lat=G.speed=G.sideSlip=0;G.roll*=Math.exp(-dt*7)
 }else{
  const rate=sign*G.speed*Math.tan(G.wheelAngle)/3.85*G.edge.traction;
  // 前轮先转，速度方向滞后。此前按右漂会先向左窜。
  const oldSlip=G.sideSlip;
  G.sideSlip=clamp((oldSlip+rate*dt)*Math.exp(-dt*(drift?3.15:16)), -.46,.46);
  G.s=clamp(G.s+sign*G.speed*dt*Math.cos(G.ang+oldSlip),0,G.total+42);
  const curve=road.pose(G.s).yaw-prev.yaw;
  G.ang=clamp(G.ang-curve-rate*dt,-1.02,1.02);
  G.lat=-sign*G.speed*Math.sin(G.ang+G.sideSlip);G.x+=G.lat*dt;
  G.ax=-rate*G.speed*(drift?1.23:1);G.az=sign*(G.speed-old)/dt;
  G.roll=ease(G.roll,clamp(-G.ax*.010,-.18,.18),6,dt)
 }
 const pullSpeed=winchStep(dt);
 G.x+=(pullSpeed-G.edge.skid)*dt;
 if(G.fork)forkStep(dt);
 const body=resolveWalls(sampleTruck(),dt);
 if(G.cliff)wheelSupport(body,dt,pullSpeed);
 if(G.fall)return;
 if(!G.cliff&&!(G.fork&&forkBound(G.s))&&Math.abs(G.x)>3.5)G.speed=Math.max(0,G.speed-3.3*dt);
 crossPits(prevBody,body);
 if(!G.thief&&G.s>G.total*.48){spawnThief();G.thief=true}
 if(G.s>=G.total+42&&!G.reverse&&G.speed>0){
   if(G.speed>1.5){jolt(Math.min(6,G.speed*.45),Math.sign(G.x)||1,-2);G.hit++;event(names[0]+'冲过卸货区，撞了缓冲栏',0)}
   G.speed=G.lat=G.sideSlip=0;
 }
 if(G.s<=0&&G.reverse){G.lat=G.speed=G.sideSlip=0;note('已到出发点 · 按 Z 切前进挡',1)}
}
function braced(c){return (c.i===seat&&hands.some(h=>h?.o?.kind==='rail'))||held(c)}
function jolt(force,side,z){
 let f=force*(meta.up.shock?.58:1);G.bounce=Math.max(G.bounce,f*.048);G.pitchKick=z>0?-1:1;G.roll+=side*f*.013;
 if(f>3.5)flash();if(f>1)audio('bump');
 const risk=o=>(.74+.26*clamp(o.p.x*side,-1,1))*(z===0?1:1-.1*Math.abs(o.p.z-z));
 goods.forEach(o=>{if(o.dead||G.shield>0||held(o)||G.team&&sortProtected(o))return;let d=f*risk(o);o.v.add(V(side*d*.28,d*.78,d*.10))});
 for(let c of crew){
  if(c.loose||c.p.y<.4)continue;
  let d=f*risk(c)*(c.walking?1.38:c.i===0?.35:1)*(braced(c)?.18:1);
  c.lift=Math.min(6.9,Math.max(c.lift||0,d*.81));c.sway=(c.sway||0)+side*d*.2;
  if(!(c.safeUntil>t)&&c.i!==0&&d>4.7&&Math.abs(c.p.x)>.68)launch(c.i,false,side);
 }
}
function platform(dt){
 for(let c of crew){
  if(c.loose){c.hop=c.lift=c.sway=c.shift=0;continue}
  if(c.p.y<.4||G.fall)continue;
  let hold=braced(c),base=seats[c.i];
  c.lift=(c.lift||0)-dt*13;c.hop=Math.max(0,(c.hop||0)+c.lift*dt);
  if(!c.hop)c.lift=0;
  c.p.y=(c.walking?c.p.y:.9)+c.hop;
  let g=c.i===0?.12:hold?.06:c.walking?1.09:.76;
  let accel=G.ax*g,slide=Math.max(0,Math.abs(accel)-3.8)*Math.sign(accel);
  c.sway=((c.sway||0)+slide*dt)*Math.exp(-dt*(hold?15:2.55));
  if(c.walking){c.p.x+=c.sway*dt;c.p.z+=G.az*.035*dt}
  else{c.shift=ease(c.shift||0,0,3.4,dt)+c.sway*dt;c.p.x=base.x+c.shift;c.p.z=base.z+clamp(G.az*.009,-.15,.15)}
  const slipping=Math.abs(c.p.x)>(c.walking?1.43:1.48)&&Math.sign(c.p.x)*c.sway>.75;
  if(!(c.safeUntil>t)&&c.i!==0&&!hold&&G.speed>5&&(slipping||Math.abs(c.sway)>3.85))launch(c.i,false,Math.sign(c.sway));
 }
}
function beforeStep(){
 for(let c of crew)if(!c.loose&&c.walking)c.p.y-=c.hop||0
}
