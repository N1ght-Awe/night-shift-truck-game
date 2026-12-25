// 路旁邮袋。0 绿台，1 牵引，2 车上待投，3 已付，4 抛物线，5 落地，-1 放弃。
// 飞行以世界坐标积分。瞄准线、橙色门圈和碰撞都从同一个投递点计算。
const dropRing=(()=>{
 const gravity=12.8;
 let prop=null,guide=null,marker=null;
 const waiting=()=>G.miles?.calls.find(c=>c.state>=0&&c.state!==3);
 const deck=()=>nightMiles.eligible()&&!G.fall;
 const sideX=c=>c.side*(G.cliff?3.12:3.89);
 function world(s,x,h){
    const p=road.pose(s);
    return V(p.x+Math.cos(p.yaw)*x,p.y+h,p.z-Math.sin(p.yaw)*x)
 }
 function local(w){
    const a=road.pose(G.s);
    return w.clone().sub(world(G.s,G.x,1.1)).applyAxisAngle(up,-a.yaw-G.ang)
 }
 const center=c=>world(c.to,sideX(c),2.8);
 const canFire=c=>c?.state===2&&Math.abs(c.to-G.s)<15&&!crew[seat].air&&!crew[seat].loose&&!G.gate&&!G.edge.level;
 function shot(c){
   const a=road.pose(G.s).yaw+G.ang,from=eye().add(V(.19,-.17,-.34).applyAxisAngle(up,yaw)),delta=local(center(c)).sub(from);
   const delay=clamp(delta.length()/12,.23,1.15),v=V(0,0,(G.reverse?1:-1)*G.speed*.72);
   const lead=delta.multiplyScalar(1/delay).sub(v);
   const force=clamp(lead.length(),3.5,14.7);
   const velocity=dir().multiplyScalar(force).add(v);velocity.y+=gravity*delay*.5;
   return {start:from.clone().applyAxisAngle(up,a).add(world(G.s,G.x,1.1)),velocity:velocity.applyAxisAngle(up,a),lead,delay}
 }
 function aim(c){
   for(let i=0;i<2;i++)aimAt(eye().add(shot(c).lead));
   freeView.clearEdge();
   if(carLink.live)roomSim.action('pingAim');
 }
 function toss(){
    const c=waiting();
    if(!deck()||!canFire(c)||hands.some(h=>h?.o)||carLink.guest)return;
    const {start,velocity}=shot(c);
    c.help=seat;c.thrower=names[seat];c.state=4;c.age=0;c.pos=start;c.vel=velocity;c.tries=(c.tries||0)+1;
    G.miles.launch={by:names[seat],dir:dir(),at:t};
    audio('release')
 }
 function key(code){
   if(!deck())return false;
   const c=waiting();
   if(!canFire(c)||hands.some(h=>h?.o)||lineup.members().some(v=>v.loose&&v.air))return false;
   if(code==='KeyR'){aim(c);return true}
   if(code==='KeyF'){
      if(carLink.live)roomSim.action('mailShot');else toss();
      return true
   }
   return false
 }
 function check(c,start,finish){
    const axis=V(-c.side*.61,.17,.78).normalize().applyAxisAngle(up,road.pose(c.to).yaw),goal=center(c);
    const delta=start.clone().sub(goal),end=finish.clone().sub(goal);
    const d1=delta.dot(axis),d2=end.dot(axis);
    const at=clamp(d1/(d1-d2||1e-7),0,1);
    delta.lerp(end,at);
    const d=delta.dot(axis);
    return Math.abs(d)<.27&&delta.addScaledVector(axis,-d).length()<1.04
 }
 function step(j,c,o,dt,signal,tip,release){
    if(c.state===4){
       const prev=c.pos.clone();
       c.age+=dt;c.vel.y-=dt*gravity;c.pos.addScaledVector(c.vel,dt);
       o.p.copy(local(c.pos));
       if(check(c,prev,c.pos)){
          c.state=3;
          const who=c.thrower||names[c.help],mate=c.picker||names[c.by],extra=who!==mate?8:0;
          const reward=22+extra+(c.tries===1?4:0);
          j.total+=reward;signal(2,c.help);audio('cash');
          const report=(extra?mate+'接、':'')+who+'投中'+(c.tries===1?'！一发入圈':'！捡回再投')+' +¥'+reward;
          tip(report);event(report,c.help);release(o);return
       }
       if(c.pos.y<=road.pose(c.to).y+.25||c.age>2.6){
          const goal=center(c),a=road.pose(c.to).yaw;
          const p=c.pos.clone().sub(goal).applyAxisAngle(up,-a);
          // 山壁和路肩挡下滚落的邮袋。停在真实落点附近，必须自己把车开回来。
          c.pos=world(c.to,clamp(sideX(c)+p.x,-3.12,3.12),.26).add(V(0,0,clamp(p.z,-16,16)).applyAxisAngle(up,a));
          c.state=5;o.dead=false;o.p.copy(local(c.pos));o.v.set(0,0,0);
          signal(8,c.help);audio('bump');
          tip('没进！靠近落点，R 找袋 → E 拉回来，再投一次。');
          event(c.thrower+'投偏了，邮袋落在路上',c.help)
       }
    }
    if(c.state===5)o.p.copy(local(c.pos));
    if(c.state!==3&&c.state!==4&&G.s>c.to+35){
       c.state=-1;release(o);tip('已经开远了，邮袋不计奖，也不扣钱。')
    }
 }
 function nudge(){
    if(!deck())return null;
    const c=waiting();if(!c)return null;
    const side=c.side>0?'右侧':'左侧',d=c.to-G.s;
    if(c.state===5){
       const p=G.miles.token?.p;
       const near=p&&p.distanceTo(eye())<7.7;
       return ['捡',near?'R 看邮袋，E 抓回来':(p?.z>0?'邮袋在后面，停车倒回':'邮袋在前面，靠近落点'),'投偏了，捡回来可以再投','#ffd273']
    }
    if(c.state!==2||Math.abs(d)>42)return null;
    const ready=canFire(c);
    const text=(d< -3?'回头 · ':side+' · ')+'橙色收件圈　'+Math.round(Math.abs(d))+' m';
    return ['投',text,hands.some(h=>h?.o)?'Q 腾出手，R 看圈，F 投出':ready?'R 预瞄　·　鼠标修正　·　F 抛件':'减速靠近，15 米内 R 看圈，F 投出','#ffc356']
 }
 function create(){
    const {group,rod,hoop,box}=shiftArt;
    prop=group(scene);const main=hoop(prop,1.032,.079,0xff8835,0,0,0,true);
    hoop(prop,1.148,.025,0xffec9a,0,0,0,true);
    for(let i=0;i<12;i++){
        const a=i*PI/6;
        box(prop,.151,.125,.163,i%2?0xfffbba:0x932f29,Math.cos(a)*1.032,Math.sin(a)*1.032,0).rotation.z=a
    }
    for(const x of [-.35,.35])rod(prop,V(x,-.95,0),V(x,-1.39,-.15),.052,0x534441);
    marker=main;
    guide=group(scene);
    for(let i=0;i<13;i++)shiftArt.ball(guide,.045,.045,.045,0xffede2,0,0,0,true)
 }
 function draw(){
   if(prop)prop.visible=guide.visible=false;
   if(!deck())return;
   const c=waiting();if(!c||c.supply||Math.abs(c.to-G.s)>73||c.state===0)return;
   if(!prop)create();
   prop.visible=true;prop.position.copy(center(c));
   prop.quaternion.setFromUnitVectors(V(0,0,1),V(-c.side*.61,.17,.78).normalize().applyAxisAngle(up,road.pose(c.to).yaw));
   marker.scale.setScalar(1+.025*Math.sin(t*5));
   if(!canFire(c)||hands.some(h=>h?.o)||pause)return;
   const {start,velocity,delay}=shot(c);
   const at=u=>start.clone().addScaledVector(velocity,u).add(V(0,-gravity*u*u*.5,0));
   guide.visible=true;
   let last=start,hit=false;
   for(let i=0;i<13;i++){
      const dot=guide.children[i],p=at(delay*(i+1)/12);
      dot.position.copy(p);
      if(check(c,last,p))hit=true;
      dot.visible=i>1&&p.y>.12;last=p
   }
   for(const dot of guide.children)dot.material=shiftArt.mat(hit?0x50ffd0:0xffdb8d,true)
 }
 function hud(){if(prop&&(!deck()||pause))guide.visible=false}
 function clear(){if(prop)prop.visible=guide.visible=false}
 return {step,key,hud,clear,nudge,draw,toss,waiting}
})();
