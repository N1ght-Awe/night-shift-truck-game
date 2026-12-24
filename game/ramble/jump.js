// 起跳和落脚共用 90 Hz 的人物模拟。p.y 是车身坐标中的骨盆高度。
// 只在一次平面移动和全部碰撞求解后积分一次。不是把镜头贴着地面做正弦晃动。
const jumpMotion=(()=>{
 const {abs,min,max,sin,cos,exp,hypot}=Math;
 const states=new WeakMap();
 const state=c=>states.get(c);
 function init(c){
   let k=state(c);
   if(!k){
     k={air:false,y:c.p.y,vy:0,base:c.p.y,queue:-99,land:-99,off:-99,start:-99,height:0,force:0,
        on:null,pad:null,cap:0,tuck:0,bend:0,reach:0,kick:0,lead:c.i%2?1:-1,mx:0,mz:0};
     states.set(c,k)
   }
   return k
 }
 function clear(c){if(c){states.delete(c);c.lift=c.hop=0}}
 const airborne=c=>!!(c?.walking&&!c.loose&&state(c)?.air);
 function ask(c){
   if(!c||c.loose||!c.walking||G.fall||c.fallingOff)return;
   const k=init(c);
   if(k.air){
     // 只缓存马上落地前点下的下一跳。不会在空中再补一次冲量。
     if(k.vy<0&&k.height<.46)k.queue=t+.111;
     else if(t-k.off<.08)k.queue=t+.106;
     return
   }
   k.queue=t+.157
 }
 function roadKey(code){
   const c=crew[seat];
   if(!c)return false;
   // 验货委托的 X 是给箱子改派，分屏路上也可用 F6 起跳。
   if(duo?code!=='F6'&&(code!=='KeyX'||G.parcelCase):code!=='Space')return false;
   if(!seat&&!c.walking)return false; // 驾驶位保留制动。
   if(G.supply?.open||G.actionWheel||G.gate&&!duo)return true;
   if(c.loose||c.fallingOff){if(c.loose)note('先伸手抓住车沿，滚轮收回来',1.1);return true}
   if(!c.walking){
     if(G.team?.rig?.owner===seat||hands.some(h=>h?.buckle||h?.o?.mooring)){note('先松开固定绳，或按 E 离座',1.3);return true}
     // 和乘员按下 WASD 时一样，原地站起。保留双手和朝向。
     c.walking=true;c.offTruck=false;c.stride=0;c.facing=yaw;c.v.set(0,0,0);
   }
   ask(c);return true
 }
 function yardKey(s,code){
   if(code==='Space'){ask(crew[s.player??2]);return true}
   if(duo&&(code==='End'||code==='Numpad0')){ask(crew[0]);return true}
   if(code==='Home'&&duo&&s.q){bazaar.other(()=>jumpPost.guide(s));return true}
   if(code==='F6'&&s.q){jumpPost.guide(s);return true}
   return false
 }
 const blend=(k,goal,rate,dt)=>goal+(k-goal)*exp(-dt*rate);
 function moveRoad(c,x,z,dt){
   const k=init(c),d=hypot(x,z),speed=airborne(c)?(d?5.6:2.76):42;
   k.mx=blend(k.mx,x,speed,dt);k.mz=blend(k.mz,z,speed,dt);
   if(abs(k.mx)<.015)k.mx=0;if(abs(k.mz)<.015)k.mz=0;
   c.p.x+=k.mx*dt;c.p.z+=k.mz*dt
 }
 function take(c,k,base,s){
   const held=s?(c.i===0&&duo?s.other.hands:s.main):hands;
   const carry=held?.some(h=>h?.o&&h.o.kind!=='crew'&&h.o.kind!=='rail');
   const deck=!s&&!c.offTruck;
   k.air=true;k.y=base;k.start=t;k.off=-99;k.queue=-99;k.on=null;k.land=-99;
   k.vy=(deck?5.39:6.43)*(carry?.905:1);k.cap=k.vy;
   k.lead=sin(c.stride||0)>.05?1:-k.lead;
   c.stay=null;
   audio(deck?'jumpWood':'jumpStep')
 }
 function pose(k,dt){
   // 过顶时收膝最紧，下落时打开双臂。落地的弯膝让脚跟保持在承重面上。
   const u=clamp((t-k.land)/.236,0,1);
   k.bend=sin(PI*Math.sqrt(u))*(1-u*.52)*k.force;
   const high=k.air?clamp(k.height/.44,0,1):0;
   const lift=k.air?clamp(k.vy/6,-1,1):0;
   k.tuck=blend(k.tuck,high*(1-abs(lift)*.66),23,dt);
   k.reach=blend(k.reach,high*(.79-lift*.21),18,dt);
   k.kick=blend(k.kick,lift,20,dt)
 }
 function integrate(c,k,ground,dt,s,impulse){
   const gravity=16.8;
   if(k.on&&!k.air&&k.y-ground>.185){
      k.air=true;k.vy=0;k.start=t;k.off=t;k.on=null
   }
   if(impulse>0&&!k.air){
      k.air=true;k.vy=impulse;k.start=t;k.cap=impulse;k.off=-99;k.y=ground;k.queue=-99
   }
   if(k.queue>=t&&(!k.air||t-k.off<.08)&&t-k.land>.066)take(c,k,k.air?k.y:ground,s);
   if(k.air){
      k.y+=k.vy*dt-.5*gravity*dt*dt;
      k.vy-=gravity*dt;
      if(k.y<=ground&&(k.vy<=0||ground>k.y+.24)){
         const fall=-k.vy;
         k.air=false;k.y=ground;k.vy=0;k.on=k.pad;k.off=-99;
         if(fall>1.25){
            k.land=t;k.force=clamp(fall/6.4,.33,1.25);k.base=ground;jumpFeet.contact(c,k,s);
            if(s?.q&&k.pad?.post)jumpPost.land(s,c,k.pad);
            else audio(!s&&!c.offTruck?'landWood':'landStep');
         }
      }else if(k.y<ground)k.y=ground
   }else{
      k.y=ground;k.vy=0;k.on=k.pad
   }
   k.base=ground;k.height=max(0,k.y-ground);
   c.p.y=k.y;
   pose(k,dt)
 }
 function road(c,dt){
   if(c.fallingOff){clear(c);return}
   const k=init(c),external=Number(c.lift)||0;
   k.pad=null;
   integrate(c,k,c.p.y,dt,null,external);
   // 车上的坑洼仍可将站立者抛起，但腾空时脚下的下一次震动不会叠第二次跳。
   c.hop=k.height;c.lift=k.vy
 }
 function solid(s,c,w,eject){
   const k=init(c);k.pad=null;
   const atop=(x,z,rx,rz,top,pad)=>{
      const near=abs(w.x-x)<rx+.276&&abs(w.z-z)<rz+.276;
      if(!near)return;
      const high=k.y>=top-.036;
      if(high){
         if(abs(w.x-x)<rx+.124&&abs(w.z-z)<rz+.124&&(!k.pad||k.pad.top<top))k.pad=pad
      }else eject(w,x,z,rx+.231,rz+.231)
   };
   for(const b of s.stepPads||[])atop(b.x,b.z,b.rx,b.rz,b.top,b)
 }
 function yard(s,dt){
   for(const c of crew){
      const k=init(c);
      const ground=k.pad?max(k.pad.top,c.p.y):c.p.y;
      integrate(c,k,ground,dt,s,0);
   }
   if(s.q)jumpPost.step(s,dt)
 }
 function status(){
   const c=crew[seat],k=c?.walking&&!c.loose?state(c):null;
   const tag=k?.air?'air':k&&t-k.land<.236?'land':'ground';
   if(document.body.dataset.jump!==tag)document.body.dataset.jump=tag
 }
 function eyeDip(c){
   if(!c?.walking||c.loose)return 0;
   const k=state(c);
   return k?-.096*k.bend+.018*k.tuck:0
 }
 return {ask,road,roadKey,yard,yardKey,solid,status,airborne,eyeDip,moveRoad,clear,state}
})();
