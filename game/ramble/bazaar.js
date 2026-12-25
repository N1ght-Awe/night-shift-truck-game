// 同一月台、两套独立的手和视角。摆货、走路、抛接都走原有 90 Hz 游戏时钟。
const bazaar=(()=>{
 const W=warehouse,cur=()=>G.bazaar,at=()=>seat===0&&(!cur()?.q||duo)?cur().other:cur(),
   wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const zero=()=>types.map(()=>0);
 function other(fn){
   const k=cur()?.other;if(!k||seat===0)return fn();
   const prev={seat,yaw,pitch,hands};seat=0;yaw=k.yaw;pitch=k.pitch;hands=k.hands;
   try{return fn()}finally{k.yaw=yaw;k.pitch=pitch;k.hands=hands;seat=prev.seat;yaw=prev.yaw;pitch=prev.pitch;hands=prev.hands}
 }
 function aim(p){const v=p.clone().sub(eye());return [Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.z,v.x))]}
 function turnTo(p,o=null){
    const a=at(),[y,x]=aim(p);
    if(cur()?.q&&a.trace&&a.trace!==o&&a.trace.p!==p)a.traceUntil=0;
    a.pan={p:p.clone(),o,at:t,duration:.138+Math.abs(wrap(y-yaw))*.163,yaw,pitch};
    a.cursor=null;
 }
 function easeTurn(dt){
   const a=at(),pan=a.pan;
   if(pan){
     let u=clamp((t-pan.at)/pan.duration,0,1),k=u*u*(3-2*u);
     const [y,x]=aim(pan.face?pan.p:pan.o?.p||pan.p);yaw=pan.yaw+wrap(y-pan.yaw)*k;
     pitch=clamp(pan.pitch+(x-pan.pitch)*k,-1.28,1.09);
     if(u>=1&&!(pan.o?.task&&pan.o===a.lock&&a.lockUntil>t&&!pan.o.hidden))a.pan=null
   }
 }
 function ray(){
   const a=at();
   if(!a.cursor||seat===0)return dir();
   const f=Math.tan(fov()*.5*PI/180),right=V(Math.cos(yaw),0,-Math.sin(yaw)),d=dir();
   return d.clone().addScaledVector(right,a.cursor.x*f*camera.aspect).addScaledVector(right.cross(d),a.cursor.y*f).normalize()
 }
 function nearestFriend(id=seat){
   if(duo)return id===(cur().player??2)?0:(cur().player??2);
   const d=ray(),a=eye();
   const center=look();if(center?.kind==='crew')return center.i;
   return crew.filter(c=>c.i!==id&&!(c.i===1&&c.catching?.until>t)).map(c=>{
     const p=c.p.clone().add(V(0,.42,0)).sub(a);return [c.i,p.clone().normalize().dot(d)-.07*p.length()]
   }).sort((x,y)=>y[1]-x[1])[0][0]
 }
 function look(people=true){
   const s=cur();if(!s)return null;
   const a=at(),p=eye(),d=ray();let best=1e6,out=null;
   const parcel=courtyard.aim(s,p,d);if(parcel)return parcel;
   if(s.q&&a.lock?.task&&a.lockUntil>t&&!a.lock.hidden&&!a.lock.flight&&a.lock.p.distanceTo(p)<7.84&&!W.taken(s,a.lock))return a.lock;
   if(a.pan?.o&&!a.pan.o.dead&&!a.pan.o.hidden&&!a.pan.o.flight&&(!s.q||a.pan.o.p.distanceTo(p)<7.86))return a.pan.o;
   for(const o of s.items){
     if(o.dead||o.hidden||o.flight&&!['pass','wait','toTruck'].includes(o.flight.type))continue;
     const q=o.p.clone().sub(p),z=q.dot(d);if(z<.25||z>7.95)continue;
     const r=Math.min(.57,o.r+.082+z*.031),dy=q.y-d.y*z;
     const h=Math.sqrt(Math.max(0,q.lengthSq()-z*z-dy*dy)+dy*dy*(o.r/o.h)**2);
     if(h>r)continue;
     const k=h/r+z*.043+(o.shelf?0:-.018);
     if(k<best){out=o;best=k}
   }
   if(s.q&&out&&!stand.reachable(s,p,out.p,out))out=null;
   if(!people||out&&out.p.distanceTo(p)<1.12)return out;
   if(s.q&&out&&a.trace===out&&a.traceUntil>t)return out;
   if(out&&a.lock===out&&a.lockUntil>t)return out;
   for(const c of crew){
     if(c.i===seat)continue;
     const q=c.p.clone().sub(p),z=q.dot(d);if(z<.1||z>6.65)continue;
     q.addScaledVector(d,-z);
     const miss=Math.hypot(q.x,q.z);
     if(miss<.385&&Math.abs(q.y)<.965&&(!out||z<out.p.distanceTo(p)-.17)){out=c}
   }
   return out
 }
 function cycle(step=1,tool=false){
   if(cur().q)return promenade.cycle(cur(),at(),step,tool,turnTo);
   const s=cur(),a=at(),f=tool?'kit':'pos',n=tool?5:11;
   for(let k=0;k<n;k++){
     a[f]=((a[f]??(step>0?-1:0))+step+n)%n;let i=(tool?6:0)+a[f];
     const o=s.items.find(o=>o.stall===i&&!o.packed&&!o.flight);
     if(!o)continue;
     a.lock=o;a.lockUntil=t+1.02;turnTo(o.p,o);return
   }
 }
 function teammate(){
   const a=at(),pool=cur().q?crew.map(c=>c.i).filter(i=>i!==seat).sort((i,j)=>Number(j===(seat===0?cur().player:0))-Number(i===(seat===0?cur().player:0))):duo?[seat===0?2:0,3,4,1]:[3,4,0,1],i=pool[(a.pal=(a.pal??-1)+1)%pool.length];
   const c=crew[i];turnTo(c.p.clone().add(V(0,.632,0)),c);
   a.lock=null;a.pan.face=true
 }
 function returnFace(){
   if(cur().q)return promenade.face(cur(),at(),turnTo);
   const a=at();a.back=!a.back;
   if(dir().z>0||Math.abs(dir().x)>.72)a.back=true;else if(dir().z<-.5)a.back=false;
   for(const h of hands)if(h?.o&&h.o.kind!=='crew')h.len=Math.min(1.82,h.len);
   turnTo(a.back?V(0,.82,1.52):V(0,1.22,8.22))
 }
 function incoming(){
   const s=cur(),v=s.volley;
   return v&&v.to===seat&&v.until>=t&&v.o.flight&&v.o.flight.target===seat?v.o:null
 }
 function grip(i,latch=false,explicit=null){
   const s=cur();if(!s||pause||hands[i])return;
   const o=explicit||(latch&&incoming())||(s.q&&latch&&look(false))||look();
   if(s.q&&o?.task&&streetGames.busy(s,o))return;
   if(s.q&&o&&o.kind!=='crew'&&!explicit&&o!==incoming()&&eye().distanceTo(o.p)>8.21){W.say(s,'再走近几步，手就够得到了');return}
   if(!o){
      hands[i]={miss:true,p:eye().addScaledVector(ray(),3),age:0};
      audio('release');W.say(s,seat||s.q&&!duo?'瞄准货物再伸手　·　R 找货　T 找道具':'J / K 瞄货，L 抓住',1.65);return
   }
   if(o.kind==='crew'&&latch){
      W.say(s,'对着'+names[o.i]+'按 [ 换帽　] 贴签　·　鼠标可以拉住他',2.36);return
   }
   const a=at(),dist=eye().distanceTo(o.p),caught=o===incoming();
   if(o.courierBox)courtyard.contact(s,o,seat);
   else if(o.kind!=='crew'){W.take(s,o,seat);s.visits.add(o.stall)}
   const h=hands[i]={o,age:0,len:clamp(latch?1.53:dist,.67,7.75),init:dist,dist,
     reach:caught?.083:clamp(.072+dist*.023,.09,.234),carry:latch,owner:seat,side:i};
   if(o.kind!=='crew'){
     if(s.q){a.trace=null;a.lock=null;if(s.note?.includes('往前走几步')||s.note?.includes('走近一点'))s.until=t}
     traction.pin(h,i);h.screen=a.cursor&&{...a.cursor};
     if(o.task)streetGames.caught(s,o,seat);
      if(caught){h.spool=1.62;h.target.copy(o.p);h.o.v.multiplyScalar(.21)}
   }else{
     h.gripAt=o.p.clone().add(V(0,.36,0));h.len=Math.max(1.1,h.len);h.rest=dist;
     W.say(s,'抓住'+names[o.i]+'的背带了　·　滚轮拉一把，松手放开',1.8)
   }
   if(a.pan?.o===o){
      if(!a.pan.face)a.pan.o=null;
      a.pan.p=o.p.clone()
   }
   audio('grab')
 }
 function drop(i,quiet=false){
   const s=cur(),h=hands[i];if(!s||!h)return;
   const o=h.o;hands[i]=null;
   if(!o||o.kind==='crew')return;
   if(o.courierBox){if(!quiet)audio('release');return}
   if(W.taken(s,o)){const keeper=W.all(s).find(q=>q?.o===o)?.owner;
      if(keeper!=null&&keeper!==seat){o.lastBy=keeper;o.from=seat;o.relay=true;W.say(s,names[keeper]+' 抢到了'+W.title(o.stall)+'！　'+(keeper===0?'O':'F')+' 装车',1.67)}
      return
   }
   if(!quiet){W.parked(s,o);audio('release')}
 }
 function toggle(){
   const k=hands.findIndex(h=>h?.carry);
   if(incoming()&&hands.some(h=>!h)){grip(hands[0]?1:0,true);return}
   if(k>=0){drop(k);return}
   const active=hands.find(h=>h?.o&&h.o.kind!=='crew');
   if(active){active.carry=true;active.len=Math.min(active.len,1.63);return}
   grip(hands[0]?1:0,true)
 }
 function send(action){
   const s=cur(),h=hands.find(h=>h?.o&&h.o.kind!=='crew'),o=h?.o;
   if(o?.courierBox){if(action==='back')courtyard.resetBox(s);else courtyard.use(s,'puppy');return}
   if(!o){
     if(action==='back'){
        const q=look(false);if(q?.courierBox){courtyard.resetBox(s);return}
        if(q&&!q.flight&&!q.shelf&&!W.taken(s,q)){W.back(s,q);return}
        const loose=s.items.find(a=>!a.shelf&&!a.flight&&!a.packed&&!W.taken(s,a));if(loose){W.back(s,loose);return}
     }
     W.say(s,seat||s.q&&!duo?'先抓货　·　瞄准按 E，或者按住鼠标':'J / K 瞄货　L 拿住',1.52);return
   }
   if(s.q&&action==='truck'&&!o.task&&o.p.distanceTo(crew[s.loader].p)>10.57){
      W.say(s,'车尾在十米以外　·　先按 '+(seat===0&&duo?'分号':'C')+' 转身，往车边靠近再传');return
   }
   const both=W.all(s).some(x=>x?.o===o&&x.owner!==seat);
   if(both){W.say(s,'还有人拽着！先让一个人松手',1.7);return}
   if(h.age<h.reach){h.queued=action;return}
   for(let j=0;j<2;j++)if(hands[j]?.o===o)drop(j,true);
   if(action==='truck'&&s.q&&o.task)streetGames.redirect(s,o,seat);
   else if(action==='truck')W.relay(s,o,seat);
   else if(action==='back')W.back(s,o);
   else {const id=nearestFriend();W.volley(s,o,seat,id);turnTo(crew[id].p.clone().add(V(0,.47,0)));at().pan.duration=.44}
 }
 function wheel(e){
   const v=clamp(e.deltaY*(e.deltaMode===1?24:1)/100,-5,5);
   const h=hands.filter(h=>h?.o);
   if(h.length){for(const g of h)g.len=clamp(g.len-v*.415,g.o.kind==='crew'?1.19:.77,7.64);
     if(!(G.lastSpool>t)){audio(v>=0?'wind':'unwind');G.lastSpool=t+.059}
   }else if(Math.abs(v)>.45&&!(cur().wheelAt>t)){cycle(v>0?1:-1);cur().wheelAt=t+.125}
 }
 function mouse(e){
   const s=cur();if(!s)return;
   s.pan=s.lock=s.cursor=null;s.traceUntil=0;s.around=0
 }
 function move(dt){
   const a=at(),c=crew[seat],s=cur(),k=b=>+!!keys[b],mainPlayer=seat!==0||!duo,x=mainPlayer?k('KeyD')-k('KeyA'):k('ArrowRight')-k('ArrowLeft'),z=mainPlayer?k('KeyW')-k('KeyS'):k('ArrowUp')-k('ArrowDown');
   easeTurn(dt);
   const speed=(mainPlayer&&k('ShiftLeft')||!mainPlayer&&k('ShiftRight')?4.35:2.9)*(hands.some(h=>h?.o)?.86:1);
   const v=V(x*Math.cos(yaw)-z*Math.sin(yaw),0,-x*Math.sin(yaw)-z*Math.cos(yaw)).clampLength(0,1).multiplyScalar(speed);
   c.v.lerp(v,1-Math.exp(-dt*(x||z?13:17)));c.p.addScaledVector(c.v,dt);c.facing=yaw;
   c.stride=(c.stride||0)+c.v.length()*dt*4.13;
   c.stepPower=ease(c.stepPower||0,clamp(c.v.length()*.4,0,1),12,dt);
   if(!mainPlayer){
     if(s.q&&(k('PageUp')||k('PageDown'))){a.pan=null;pitch=clamp(pitch+(k('PageUp')-k('PageDown'))*dt*1.7,-1.31,1.12)}
     if(k('KeyI')||k('KeyU'))for(const h of hands)if(h?.o)h.len=clamp(h.len+dt*(k('KeyI')-k('KeyU'))*3.39,.79,7.64);
     if(k('KeyN')||k('KeyM')){a.pan=null;yaw+=(k('KeyN')-k('KeyM'))*dt*2.17}
   }
   if(mainPlayer&&k('KeyZ'))for(const h of hands)if(h?.o?.obj)h.o.obj.rotation.y+=dt*2.68;
 }

 function drag(s,dt,allHands){
   const c=crew[seat],a=eye(),d=ray();
   for(let i=0;i<2;i++){
     const h=hands[i];if(!h)continue;h.age+=dt;
     if(h.miss){if(h.age>.29)hands[i]=null;continue}
     const o=h.o;if(o.dead){hands[i]=null;continue}
     if(h.age<h.reach)continue;
     if(h.queued){const action=h.queued;delete h.queued;send(action);continue}
     const p=a.clone().addScaledVector(d,h.len);
     if(o.kind==='crew'){
       h.gripAt.copy(o.p).add(V(0,.328,0));
       let v=p.sub(o.p);v.y=0;v.clampLength(0,1.76);
       if(v.length()>.14){
         const l=v.length();o.v.addScaledVector(v,dt*(o.i===0&&duo||o.i===2?17:24));
         if(l>.92&&!(o.squawk>t)){o.squawk=t+2.06;o.hopAt=t;W.say(s,names[o.i]+'　“我是同事，不是快递！”',1.42);audio('wind')}
       }
       continue
     }
     if(hands[1-i]?.o&&hands[1-i].o!==o)p.addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),(i-.5)*.65);
     if(h.carry)p.y+=.078;
     h.dist=o.p.distanceTo(a);
     traction.tug(h,o,p,i,dt,allHands);
     if(h.dist>8.72){drop(i);W.say(s,'拉得太远，脱手了！　X 送回摊位',1.73)}
   }
 }
 function drift(s,dt){
   if(s.q)return promenade.drift(s,dt);
   for(const c of crew){
     const bot=c.i!==2&&(c.i!==0||!duo);
     if(bot){
       const holding=W.taken(s,c);
       if(!holding&&!c.returnAt)c.returnAt=t+1.25;
       if(holding)c.returnAt=0;
       if(!holding&&t>c.returnAt)c.v.addScaledVector(c.base.clone().sub(c.p).setY(0).clampLength(0,1.4),12*dt);
       c.v.multiplyScalar(Math.exp(-dt*(holding?6.5:8.8)));c.p.addScaledVector(c.v,dt);
       const watch=c.catching?.until>t?c.catching.o.p:crew[2].p;
       c.facing+=wrap(Math.atan2(c.p.x-watch.x,c.p.z-watch.z)-c.facing)*(1-Math.exp(-5.3*dt));
       c.stride+=c.v.length()*dt*4.13;c.stepPower=ease(c.stepPower||0,clamp(c.v.length()*.58,0,1),10,dt)
     }
     const react=c.hopAt!=null&&t-c.hopAt<.4?.119*Math.sin((t-c.hopAt)*PI/.4):0;
     const bob=c.jolt?.until>t?.12*Math.sin(PI*clamp((t-c.jolt.at)*3.67,0,1)):0;
     c.p.y=.9+.019*Math.sin(c.stride)*(c.stepPower||0)+react+bob;
     if(c.p.x<-2.606&&Math.abs(c.p.z-4.94)<.915){if(c.p.x>-2.692)c.p.x=-2.606;else c.p.z=4.94+.915*(Math.sign(c.p.z-4.94)||1)}
     c.p.x=clamp(c.p.x,-3.7,3.3);c.p.z=clamp(c.p.z,3.095,7.26)
   }
   for(let i=0;i<crew.length;i++)for(let j=0;j<i;j++){
     const a=crew[i].p,b=crew[j].p,d=a.clone().sub(b).setY(0),l=d.length();const gap=duo&&i===2&&j===0?1.23:i===2||duo&&j===0?1.02:.8;
     if(l>=gap||l<.001)continue;
     d.multiplyScalar(.526*(gap-l)/l);a.add(d);b.sub(d)
   }
 }
 function step(dt){
   const s=cur();if(!s)return;
   move(dt);if(duo)other(()=>move(dt));drift(s,dt);
   const allHands=W.all(s);drag(s,dt,allHands);if(duo)other(()=>drag(s,dt,allHands));
   if(s.q)promenade.interact(s,dt);
   W.step(s,dt);if(s.wait>0&&(t>=s.wait||!s.items.some(o=>o.flight?.type==='toTruck')&&!allHands.some(h=>h?.queued==='truck'))){s.wait=0;review();return}
   armMotion.step(dt);if(duo)other(()=>armMotion.step(dt));
   crewActions.stepMotion(dt);banter.tick();rideActing.step(dt);roadGags.step(dt);
 }
 function pose(c,p,self){
   if(self)return;
   const i=c.i,q=c.jolt,u=q?.until>t?clamp((t-q.at)/.78,0,1):1,j=Math.sin(PI*u)*Math.exp(-u*.71),
     h=c.catching,w=h?.until>t?Math.sin(PI*clamp((t-h.at)/(h.duration+.29),0,1)):0;
   if(c.jolt?.until>t)p.express(false,true,0,false);else if(c.snicker>t||w>.1)p.express(true,false,0,true);
   p.root.rotation.z+=j*.33*(q?.side||1);
   p.head.rotation.z+=.056*Math.sin(t*2.72+i*3.1)+j*.22*(q?.side||1);
   p.head.rotation.x=clamp(.034*Math.sin(t*2.34+i)+j*.41-.18*w,-.56,.67);
   if(i!==(cur()?.player??2)&&(!duo||i!==0))p.head.rotation.y=.09*Math.sin(t*1.5+i*1.33);
   else p.head.rotation.x=i===0&&duo?cur().other.pitch*.61:(seat===i?pitch:c.lastPitch||0)*.61;
   if(c.stepPower>.02)p.root.rotation.z+=Math.sin(c.stride)*.038*c.stepPower
 }
 function hand(c,j,self){
   if(self||G.act?.to===c.i||G.act?.from===c.i)return null;
   const n=c.i,a=c.catching,hit=c.jolt,f=c.facing||0,d=j?1:-1,out=V(-Math.sin(f),0,-Math.cos(f)),r=V(Math.cos(f),0,-Math.sin(f));
   let p=c.p.clone(),k=0,curl=.13,open=1;
   if(a&&t<=a.until&&!a.o.dead){
     const u=clamp((t-a.at)/a.duration,0,1),v=clamp((a.until-t)/.29,0,1);
     k=Math.sin(Math.min(1,u*1.62)*PI*.5)*v;
     p.copy(a.o.p).sub(c.p).clampLength(0,1.64).add(c.p).addScaledVector(r,d*(a.o.r+.017));
     p.y-=.054;curl=.51;open=.25
   }else if(hit?.until>t){
     k=Math.sin(PI*Math.pow((t-hit.at)/.78,.71));p.y+=.69;p.addScaledVector(r,.142*d).addScaledVector(out,.282)
   }else if(n===1&&!j){
     const u=t%6.6;if(u>2.83)return null;
     k=Math.sin(PI*u/2.83);p.addScaledVector(r,-.52+.127*Math.sin(t*10)).addScaledVector(out,.205);p.y+=1
   }else if(n===3&&j&&t%9.71>6.73){
     const u=(t%9.71-6.73)/2.98;k=Math.sin(PI*u);p.y+=.78;p.addScaledVector(r,.359).addScaledVector(out,.233);curl=.38
   }else return null;
   return {kind:'wave',amount:k,p,out,tip:V(0,1,0),curl,open,beat:.01}
 }
 function fov(){return clamp(71+(1.68-camera.aspect)*27,70.5,94)}
 function pane(){
   const c=crew[seat],j=c.jolt,tilt=j?.until>t?Math.sin(PI*(t-j.at)/.78)*.068*j.side:0;
   camera.position.copy(eye());camera.rotation.set(pitch,yaw,tilt+.01*Math.sin(c.stride)*c.stepPower||0,'YXZ');
   camera.fov=fov();camera.updateProjectionMatrix();bodies();renderer.render(scene,camera)
 }
 function render(){
   const s=cur();if(!s)return;
   scene.fog.density=.011;
   spotView();sortView();rigView();crewActions.view();workday.sceneStep();
   W.view(s);traction.view(W.all(s));roadGags.view();
   mirror.visible=liveView.visible=gun.visible=false;
   if(duo){
     renderer.setScissorTest(true);renderer.setViewport(0,0,innerWidth/2,innerHeight);renderer.setScissor(0,0,innerWidth/2,innerHeight);
     partnerIndex=s.player??2;partnerHands=hands;other(pane);
     renderer.setViewport(innerWidth/2,0,innerWidth/2,innerHeight);renderer.setScissor(innerWidth/2,0,innerWidth/2,innerHeight);
     partnerIndex=0;partnerHands=s.other.hands;
   }else partnerIndex=-1;
   pane();partnerIndex=-1;partnerHands=[];
   if(duo){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}
   counterCam.view(s);banter.capture()
 }
 function hud(){const s=cur();if(!s)return;roadGags.hud();banter.paintUI();welcome.hud(s,look(),duo?other(look):null)}
 function coopSwitch(){
   const s=cur();if(duo)other(()=>{drop(0);drop(1)});
   duo=coop=!duo;document.body.classList.toggle('duo',duo);s.cursor=null;
   if(s.q)promenade.toggleSplit(s);
   else if(duo){s.other.yaw=PI+.097;s.other.pitch=-.14;crew[0].p.set(.96,.9,3.21);s.other.pan=null}
   W.say(s,duo?'同屏逛摊　·　左屏方向键移动，J / K 选择，L 拿放':'切回单人　·　H 再次同屏',2.38);
   resize();hud()
 }
 function key(e){
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   const code=e.code;
   if(code!=='F11'&&code!=='F12')e.preventDefault();if(e.repeat)return;
   if(pause){
     if(safeStay()&&promenadeHud.onPauseKey(cur(),code))return;
     if(['Escape','KeyP','Tab','KeyB'].includes(code))resume();
     else if(code==='Enter'||code==='NumpadEnter')checkout('go');
     return
   }
   keys[code]=true;
   if((code==='Enter'||code==='NumpadEnter')&&G.act&&banter.reply())return;
   if(roadGags.key(code))return;
   if(safeStay()&&promenade.key(cur(),code,{other,toggle,turnTo,incoming,look,at,drop,send,review,grip}))return;
   if(['Tab','Enter','NumpadEnter','KeyP','Escape'].includes(code))return review();
   switch(code){
    case 'KeyH':return coopSwitch();
    case 'KeyB':{const bag=cur().items.find(o=>o.stall===10&&!o.packed&&!o.flight);if(bag){at().lock=bag;at().lockUntil=t+1.5;turnTo(bag.p,bag)}break}
    case 'KeyR':cycle(keys.ShiftLeft?-1:1);break;
    case 'KeyT':cycle(1,true);break;
    case 'KeyY':teammate();break;
    case 'KeyC':returnFace();break;
    case 'KeyE':toggle();break;
    case 'KeyF':send('truck');break;
    case 'KeyG':send('pal');break;
    case 'KeyQ':drop(0);drop(1);break;
    case 'KeyX':send('back');break;
    case 'Backspace':W.undo(cur());break;
    case 'KeyV':toggleMute();W.say(cur(),mute?'音效已关闭':'音效已开启',1.22);break;
    case 'KeyJ':case 'KeyK':if(duo)other(()=>cycle(code==='KeyJ'?-1:1));break;
    case 'KeyL':if(duo)other(toggle);break;
    case 'KeyO':if(duo)other(()=>send('truck'));break;
    case 'Period':if(duo)other(()=>send('pal'));break;
    case 'Comma':if(duo)other(teammate);break;
    case 'Semicolon':if(duo)other(returnFace);break;
    case 'Minus':case 'Equal':case 'Digit6':case 'Digit7':case 'Digit8':case 'Digit9':case 'Digit0':
      banter.key(code,true);break
   }
 }
 function up(code){if(!pause){roadGags.release(code);banter.key(code,false)}}
 function leave(){
   const s=cur();if(!s)return;
   if(s.q){promenade.exit(s,false,true);return}
   roadGags.reset();banter.stop();traction.reset();releaseAll();keys={};middleDrag=null;
   catStamp.clear();W.clear(s);G.bazaar=null;for(const c of crew)c.walking=false;
   welcome.hide();document.body.classList.remove('yard','checking');
   $('modal').hidden=true;$('modal').innerHTML='';pause=false;
 }
 function open(){
   if(cur())return;
   if(mode!=='market')toMarket();
   const seed=seedCode;setupRoute(seed);
   trial=practice=pause=false;duo=coop;mode='drive';seat=2;
   t=0;feed=[];promptT=snackTime=flashTime=0;keys={};receipt=null;focus=null;
   $('snack').className='';$('menu').innerHTML='';$('play').hidden=false;$('modal').hidden=true;
   document.body.className='drive yard'+(duo?' duo':'');roadGags.reset();traction.reset();
   driveInit(false);resetBodies(zero());teamInit();outfit.begin();
   const s=G.bazaar={main:hands,other:{hands:[null,null],yaw:PI+.097,pitch:-.14},seed,until:0,pan:null};
   const start=[[duo?.96:3.14,duo?3.21:3.15],[1.9,3.12],[-.19,4.28],[-3.14,6.05],[-2.57,3.55]];
   for(const c of crew){const [x,z]=start[c.i];c.p.set(x,.9,z);c.base=c.p.clone();c.walking=true;c.stride=c.stepPower=0;c.facing=Math.atan2(x+.09,z-4.32)}
   yaw=PI-.045;pitch=-.116;crew[2].facing=yaw;
   W.mount(s);welcome.mount();props.engine(0,false);resize();lock();hud()
 }

 function review(){
   const s=cur();if(!s||pause)return;
   if(s.items.some(o=>o.flight?.type==='toTruck')||W.all(s).some(h=>h?.queued==='truck')){
      W.say(s,'等'+names[s.q?s.loader:1]+'接住就对账…',1);s.wait=t+.98;return
   }
   if(s.q)releaseButtons();
   s.wait=0;pause=true;keys={};middleDrag=null;roadGags.cancel();banter.stop();
   unlock();document.body.classList.add('checking');welcome.bill(s)
 }
 function resume(){
   if(!cur())return;pause=false;keys={};$('modal').hidden=true;$('modal').innerHTML='';
   document.body.classList.remove('checking');cur().cursor=null;lock();hud()
 }
 function checkout(action){
   const s=cur();if(!s||!pause||s.paid)return;
   if(s.q){if(action==='go')promenade.exit(s,true);return}
   const n=W.tools(s),bag=W.pending(s),due=W.total(s),manifest=cart.slice();
   if(due>meta.cash)return snack('余额不够，先取下一件');
   if(action==='gear'&&!n)return;
   if(action==='go'&&!count()&&meta.cash-n>=Math.min(...palettes[meta.leg%4])&&!s.emptyOK){
     s.emptyOK=true;welcome.bill(s);return
   }
   s.paid=true;
   if(n){
     for(const o of bag){const key=o.kind;meta.up[key]=key==='foam'?Math.min(8,(Number(meta.up.foam)||0)+1):true}
     meta.cash-=n;outfit.record(n);persist();audio('cash')
   }
   if(action==='gear'){W.cashTools(s);s.paid=false;resume();W.say(s,'道具已入箱　·　¥'+n+'　上车后即可使用',2.17);return}
   const parcel=catStamp.snapshot(s),hats=roadGags.snapshot(),memories=G.log.filter(e=>e.gag||e.gesture).slice(-4),seed=s.seed,stats={relays:s.relays,volleys:s.volleys,quips:s.quips};
   leave();setupRoute(seed);cart=manifest;mode='market';duo=false;
   if(action==='go'){
     startRun(false);roadGags.carryOver(hats);catStamp.load(parcel);G.log.push(...memories.map(e=>({...e,t:0,msg:'货站　'+e.msg})));
     if(stats.relays||stats.volleys||stats.quips){
       G.plaza=stats;
       event('货站趣事　接力装车 '+stats.relays+' 件，空接 '+stats.volleys+' 次，砸中同事 '+stats.quips+' 次')
     }
     return
   }
   enterMenu('market');cart=manifest;setupRoute(seed);resetBodies(manifestPreview());
   tab=action==='upgrade'?'shop':action==='duck'?'charter':'buy';showMenu();
   if(n)snack('道具已入箱　−¥'+n)
 }
 function click(action){
   if(action==='yard'){open();return true}
   if(!cur())return false;
   if(action==='home')return false;
   if(!pause)return true;
   const s=cur();
   if(safeStay()&&promenadeHud.click(cur(),action))return true;
   if(action==='yard-resume')resume();
   else if(action==='yard-shift'){manualStart=!manualStart;welcome.bill(s)}
   else if(action==='yard-reroll'){let seed=1+Math.floor(Math.random()*99998);s.seed=seed;s.fresh=true;welcome.bill(s)}
   else if(action?.startsWith('takeoff-')){W.undo(s,Number(action.split('-')[1]));s.emptyOK=false;welcome.bill(s)}
   else if(action?.startsWith('settle-'))checkout(action.slice(7));
   return true
 }
 function mate(){const c=look();return c?.kind==='crew'?c:crew[nearestFriend()]}
 function safeStay(){return !!cur()?.q}
 return {turnTo,other,at,toggle,cycle,send,returnFace,mate,click,open,leave,step,render,hud,look,key,up,mouse,grip,wheel,drop,hand,pose,review,resume}
})();
