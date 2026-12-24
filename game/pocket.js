// E uses the same physical grasp as the mouse. A keyboard grip remains latched
// after the hand reaches the item. No inventory copy or automatic resale.
const pocket=(()=>{
 const bound=x=>clamp(x,0,1),ramp=(x,a,b)=>{const k=bound((x-a)/(b-a));return k*k*(3-2*k)};
 const isItem=o=>!!(o&&!o.dead&&(types.includes(o.kind)||o.kind==='empty'));
 const carrying=()=>hands.find(h=>isItem(h?.o)&&!h.buckle);
 const view=()=>dir().setY(0).normalize();
 const full=o=>o.kind==='soda';
 function pickupTarget(){
   const c=crew[seat];
   if(c.loose||G.gate||G.fall||G.team?.rig?.owner===seat||!c.walking&&!seat&&G.speed>.05)return null;
   const o=trace();
   if(!isItem(o)||o.p.distanceTo(eye())>5.95||held(o))return null;
   const v=o.p.clone().sub(eye());
   // Prioritize sitting when only the outer edge of an item crosses the ray.
   if(c.walking&&reachableSeat(c)>=0&&v.normalize().dot(dir())<.985)return null;
   return o
 }
 function take(){
   const p=G.courier,h=carrying(),c=crew[seat];
   if(p?.state==='offer'&&p.from===seat){
     if(!p.ready)note('等队友握稳 · 亮绿后 E 交货');
     else release(p.hand);
     return true
   }
   if(G.drink){note('Q 放下瓶子');return true}
   if(G.team?.rig?.owner===seat&&!crew[seat].walking&&duty()===3){note('在调绑带 · 先按 B 解扣');return true}
   if(h&&h.carry&&G.team&&sortOnDuty()&&teamJob()&&sortGrip(teamJob(),h)===1){
     release(hands.indexOf(h));return true
   }
   const o=pickupTarget();
   if(!o)return false;
   if(sortSlot(o)?.locked){note('绿带保护中 · 长按鼠标才能解开');return true}
   const i=!hands[1]?1:!hands[0]?0:-1;
   if(i<0){note('双手已经拿满 · Q 放下货物');return true}
   if(G.act||G.actionWheel)banter.stop();
   G.invite=G.salute=null;
   grab(i);
   const g=hands[i];
   if(g?.o===o){
     g.carry=true;g.picking=true;g.pickAt=t;g.pickBy=seat;
     promptT=0;audio('receive')
   }
   return true
 }
 function discard(){
   const h=hands.filter(h=>isItem(h?.o)).sort((a,b)=>(b.pickAt??t-b.age)-(a.pickAt??t-a.age))[0];
   if(!h){
     const q=G.courier;
     if(q?.state==='keep'&&q.to===seat){G.courier=null;audio('release');note('松开了'+label(q.o));return true}
     return false
   }
   if(h.buckle){hands[hands.indexOf(h)]=null;return true}
   const o=h.o;
   if(G.courier?.o===o)G.courier=null;
   if(G.drink)cancel();
   for(let j=0;j<2;j++)if(hands[j]?.o===o)hands[j]=null;
   if(h.age>=h.reach){
     o.v.addScaledVector(dir(),.83);o.acted=t;o.actor=seat;o.handler=names[seat]
   }
   audio('release');note('丢下了'+label(o),1.15);return true
 }
 function drink(){
   if(G.drink)return true;
   const h=hands.find(h=>isItem(h?.o)&&full(h.o)&&!h.buckle);
   if(!h){
     if(carrying()?.o.kind==='empty'){note('这只瓶子已经空了 · Q 丢下');return true}
     return false
   }
   if(crew[seat].loose||G.gate||G.fall||G.edge.level||crew.some(c=>c.air&&c.loose)||!seat&&G.speed>.05){note('先稳车救人');return true}
   if(hands.filter(Boolean).length>1||G.courier?.state==='offer'){
     note('先腾出一只手开瓶');return true
   }
   if(G.act||G.actionWheel)banter.stop();
   G.drink={h,o:h.o,j:hands.indexOf(h),from:seat,to:-1,at:t+.02,axis:view(),data:{name:'偷喝可乐'},which:6,sip:true};
   G.salute=G.invite=null;promptT=0;
   return true
 }
 function cancel(){
   const a=G.drink;if(!a)return;
   a.h.visualPoint=null;a.o.obj.position.copy(a.o.p);a.o.obj.quaternion.identity();
   const lid=a.o.obj.getObjectByName('cap'),juice=a.o.obj.getObjectByName('cola');
   if(lid){lid.visible=full(a.o);lid.position.set(0,.3,0);lid.rotation.set(0,0,0)}
   if(juice)juice.scale.y=full(a.o)?1:.001;
   G.drink=null
 }
 function key(k){
   if(k==='KeyE')return take();
   if(k==='KeyQ'&&!crew[seat].loose)return discard();
   if(k==='KeyF')return drink();
   if(G.drink&&(k==='Digit6'||k==='Numpad6'||k==='KeyB'))return true;
   return false
 }
 function move(h,dest,i,dt){
   const o=h.o;
   if(!isItem(o))return;
   const f=dir(),r=f.clone().cross(up).normalize(),y=r.clone().cross(f).normalize(),a=eye();
   if(h.picking){
     const prev=h.len;
     h.len=Math.max(.825,h.len-Math.min(6.1,1.1+9.9*(h.len-.825))*dt);
     if(h.len<=.83)h.picking=false;
     h.woundIn=(h.woundIn||0)+Math.max(0,prev-h.len);
     if(h.woundIn>.08&&practice)(G.drills??={}).wound=true
   }
   if(h.carry){
     const easing=ramp(h.age,h.reach,h.reach+.25);
     if(h.picking||h.len<.846)dest.addScaledVector(f,h.len-dest.clone().sub(a).dot(f));
     if(!hands[1-i])dest.addScaledVector(r,(i?1:-1)*.183*easing);
     dest.addScaledVector(y,-.057*easing)
   }
   const g=G.drink;if(!g||g.h!==h)return;
   const u=t-g.at,sg=i?1:-1;
   g.axis.copy(view());
   const ready=ramp(u,0,.48),back=1-ramp(u,1.6,2.1);
   const lift=ramp(u,.54,1.003)*back;
   g.amount=lift;
   const tilt=1.609*lift+.034*Math.sin(u*34)*lift;
   const neck=up.clone().lerp(y,ready*back).normalize().multiplyScalar(Math.cos(tilt)).addScaledVector(f,-Math.sin(tilt)).addScaledVector(r,-.187*sg*lift).normalize();
   const goal=a.clone().addScaledVector(f,.62-.493*lift).addScaledVector(r,(.205-.118*lift)*sg).addScaledVector(y,-.165+.010*lift+.013*Math.sin(u*27)*lift);
   if(lift>0)goal.addScaledVector(neck,-.268*lift);
   dest.lerp(goal,ready*back);
   dest.y+=.102*ready*back;
   g.axisBottle=neck;
   o.obj.quaternion.setFromUnitVectors(up,neck);
   const lid=o.obj.getObjectByName('cap'),juice=o.obj.getObjectByName('cola');
   if(!g.open&&u>=.54&&o.p.distanceTo(a)<1.25){
     g.open=t;audio('openCan')
   }
   if(!g.open&&lid)lid.rotation.y=4.13*ramp(u,.29,.55);
   if(g.open&&lid){
     const d=t-g.open;
     lid.visible=d<.48;lid.position.set(-sg*d*.73,.3+1.9*d-3*d*d,.53*d);lid.rotation.z=sg*d*18
   }
   if(g.open&&!g.gulp&&u>=.97&&o.p.distanceTo(a)<.65){
     // An opened, consumed bottle is still a collidable prop, but no longer
     // a deliverable parcel. Breaking or discarding it later cannot lose it twice.
     g.gulp=true;o.kind='empty';o.drankAt=t;G.lost.push('soda');
     G.consumed=(G.consumed||0)+1;
     G.hp=Math.min(100,(G.hp??100)+15);
     event(names[seat]+'偷喝了 1 瓶可乐 · 少交 1 瓶',seat);audio('gulp');
     if(practice){G.respawn=t+2.35;(G.missing||=[]).push('soda')}
   }
   if(g.gulp){
     if(juice)juice.scale.y=Math.max(.001,1-ramp(u,.97,1.54));
     if(u>1.56&&!g.burp){
       g.burp=true;audio('burp');
       const other=crew.find(o=>o.i!==seat&&!o.loose&&!o.walking&&o.i>0);
       if(other){G.reaction={i:other.i,at:t,kind:'stolen',partner:seat};g.witness=other.i}
     }
   }
 }
 function step(){
   const a=G.drink;
   if(a){
     const u=t-a.at;
     if(a.from!==seat||a.h!==hands[a.j]||hands[1-a.j]||a.o.dead||crew[seat].loose||G.gate||G.fall||G.edge.level||crew.some(c=>c.air&&c.loose)||!seat&&G.speed>.05){cancel()}
     else if(!a.open&&!keys.KeyF&&u<.54){cancel();note('按住 F 才会偷喝 · 喝了就卖不掉',1.8)}
     else if(u>2.14){
       cancel();
       if(a.gulp){
         if(a.witness!=null)radioSay(a.witness,names[seat]+'！这瓶可乐要送给客人的！','relay',seat,'worried');
         note(practice?'练习场会补货 · Q 丢空瓶':'已少 1 瓶 · Q 丢空瓶',2.3)
       }else note('没喝到 · 先把瓶子收近再试')
     }
   }
   if(practice)for(const o of goods)if(o.kind==='empty'&&!o.dead&&!held(o)&&t-o.drankAt>4.3)clearProp(o)
 }
 function otherHand(c,j,self){
   const a=G.drink;if(!a||c.i!==a.from||j===a.j||!a.axisBottle||!a.o.obj.visible)return;
   const u=t-a.at,q=ramp(u,.12,.45)*(1-ramp(u,.57,.84));if(q<=0)return;
   const r=a.axis.clone().cross(up).normalize();
   const hand=a.o.p.clone().addScaledVector(a.axisBottle,.306).addScaledVector(r,j?.087:-.087);
   hand.addScaledVector(a.axis,.087*Math.sin(ramp(u,.28,.57)*3.14));
   return {kind:'pinch',p:hand,out:up.clone().addScaledVector(a.axis,-.57),tip:r.clone().multiplyScalar(j?-1:1).addScaledVector(up,.046),amount:q,curl:.77,open:.17,beat:0}
 }
 function turn(c,person){
   const a=G.drink;if(!a||c.i!==a.from)return;
   const u=t-a.at,amt=ramp(u,.03,.45)*(1-ramp(u,1.69,2.14)),d=a.axis;
   const delta=Math.atan2(-d.x,-d.z)-person.root.rotation.y;
   const facing=Math.atan2(Math.sin(delta),Math.cos(delta));
   person.root.rotation.y+=facing*.73*amt;
   person.head.rotation.y+=(facing*.27-person.head.rotation.y)*amt;
   person.head.rotation.x+=((a.amount||0)*.24-.13)*amt;
   person.eyes.scale.y*=1-.89*ramp(u,.73,1.08)*(1-ramp(u,1.39,1.68))
 }
 // The first-person camera sits further forward than the character's lips.
 // Rebuild the same grip about the mouth pivot for the other two cameras only.
 function present(c,person,self){
   const a=G.drink;
   if(!a||a.from!==c.i||!a.axisBottle)return;
   const {o,h}=a;
   h.visualPoint=null;
   o.obj.position.copy(o.p);
   o.obj.quaternion.setFromUnitVectors(up,a.axisBottle);
   if(self||!a.amount)return;
   const mouth=V(0,-.104,-.273).applyQuaternion(person.head.quaternion).add(person.head.position).applyQuaternion(person.root.quaternion).add(person.root.position);
   const right=a.axis.clone().cross(up).normalize(),side=a.j?1:-1;
   const neck=a.axis.clone().negate().addScaledVector(right,-.267*side).addScaledVector(up,.045+.035*Math.sin(27*t)).normalize();
   const target=mouth.addScaledVector(neck,-.288);
   o.obj.position.lerp(target,a.amount);
   o.obj.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(up,neck),a.amount);
   h.visualPoint=o.obj.position.clone()
 }
 return {present,take,discard,pickupTarget,carrying,isItem,key,move,otherHand,turn,cancel,step}
})();
