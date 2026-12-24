// All dynamic bodies live in the moving bed frame. Metres, seconds, semi-implicit Euler.
let goods=[],crew=[],thief=null,shots=[],hands=[null,null],focus=null,autoGrab=null;
// 自己刚被甩出时镜头还在转。按住的手等镜头对准车沿再伸，松开即取消。
const pendingGrabs=[null,null];
const held=o=>hands.some(h=>h&&h.o===o&&!h.buckle),alive=()=>goods.filter(o=>!o.dead&&o.kind!=='empty');
const net=new THREE.Group();root.add(net);
const ropeMat=new THREE.MeshBasicMaterial({color:0x65ffc4,transparent:true,opacity:.67});
for(let i=0;i<15;i++){
 const line=new THREE.Mesh(new THREE.BoxGeometry(i<9?.014:3.22,.018,i<9?1.98:.014),ropeMat);
 line.position.set(i<9?(i-4)*.395:0,.74,i<9?1.81:.84+(i-9)*.39);net.add(line)
}
const gun=props.make('gun');camera.add(gun);gun.position.set(.24,-.23,-.5);
function addProp(kind,p){
 let obj=props.make(kind);root.add(obj);obj.position.copy(p);
 let rad=kind==='soda'?.157:kind==='goblin'?.34:.245;
 return {kind,obj,p,v:V(),r:rad,h:kind==='soda'?.33:kind==='goblin'?.48:.245,dead:false,spin:0}
}
function clearProp(o){if(!o)return;o.dead=true;root.remove(o.obj);for(let i=0;i<2;i++)if(hands[i]?.o===o)hands[i]=null}
const cargoBays=[[-.48,1.42],[.34,1.45],[-1.13,2.05],[1.09,1.85],[-.32,2.34],[.47,2.32],[1.07,1.07],[-1.14,1.04]];
function resetBodies(list){
 releaseAll();goods.forEach(clearProp);shots.forEach(clearProp);clearProp(thief);thief=null;shots=[];goods=[];autoGrab=null;
 crew=seats.map((s,i)=>({kind:'crew',i,p:s.clone().add(V(0,.9,0)),v:V(),r:.35,h:.7,loose:false,lastPull:-99}));
 let slots=cargoBays;
 for(let i=0;i<3;i++)for(let n=0;n<list[i];n++){
 let [x,z]=slots[goods.length],o=addProp(types[i],V(x,i===0?.33:.245,z));goods.push(o);o.obj.rotation.y=(n%3-1)*.21
 }
}
function label(o){return o.mooring?'山壁地锚':o.kind==='crew'?names[o.i]:labels[o.kind]}
function lose(o,cause){
 if(o.dead)return;
 if(o.kind==='empty'){if(cause==='撞碎'){audio('glass');props.burst(o.p,'soda')}clearProp(o);return}
 let glass=o.kind==='soda'&&cause!=='被偷'&&cause!=='掉下车';
 if(glass){audio('glass');props.burst(o.p,o.kind);flash('#5be6de')}else audio('bump');
 let recent=o.actor!==undefined&&t-o.acted<3,who=recent?o.actor:0;
 if(cause==='被偷')G.stolen=(G.stolen||0)+1;G.lost.push(o.kind);event(cause==='被偷'?'绿耳大盗偷走了'+label(o):(recent&&o.handler||names[who])+' · '+label(o)+(glass?'撞碎了':cause),who);clearProp(o);
 if(practice){G.respawn=t+2.1;(G.missing||(G.missing=[])).push(o.kind)}
}
function spawnThief(){
 if(thief&&!thief.dead)return;
 thief=addProp('goblin',V(1.09,1.42,3.12));thief.clock=0;thief.v.z=-1.5;
 if(practice)aimAt(thief.p);event('绿耳大盗爬上车尾！');audio('thief');note('3 看向小偷 · 抓住后甩出车斗',4)
}
function repel(who,actor){
 if(!thief||thief.dead)return;
 props.burst(thief.p,'goblin');clearProp(thief);G.blocked++;if(practice&&who>=0)(G.drills??={}).chased=true;audio('rescue');event(who<0?'绿耳大盗失足摔出了车斗':(actor||names[who])+'赶走了绿耳大盗',who)
}
function fire(){
 if(!meta.up.gun&&!practice){note('在货站改装页购买软弹枪');return}
 if(t<(G.shot||0))return;
 G.shot=t+.32;audio('gun');let d=dir(),b=addProp('ball',eye().addScaledVector(d,.22));b.v.copy(d).multiplyScalar(25);b.life=.78;b.shooter=seat;b.shotBy=names[seat];shots.push(b)
}
function nearRail(p){
 let x=clamp(p.x,-1.65,1.65),z=clamp(p.z,-2.87,2.87);
 if(1.65-Math.abs(p.x)<2.87-Math.abs(p.z))x=Math.sign(x||1)*1.65;else z=Math.sign(z||1)*2.87;
 return V(x,z< -2.85?.91:.63,z)
}
function trace(){
 let a=eye(),d=dir(),best=8,out=null;
 const check=(o,r,mark=null)=>{
 let v=(mark?.p||o.p).clone().sub(a),s=v.dot(d);if(s<.11||s>7.8)return;
 let err=v.addScaledVector(d,-s).length(),limit=r+Math.min(.2,s*.046);
 if(err>limit)return;
 // R 正对落车者胸口时，优先接住他，避免前排同伴伸出的手截断准星。
 const centered=o.air&&o.loose&&!mark&&err<.105&&!held(o)||o===thief&&G.findThief>t&&err<.64&&s<6.8;
 let score=s+err/limit*.6-(centered?7:o.loose?1:0);
 if(score<best){out=o;best=score;if(o.kind==="crew")o.point=mark}
 };
 goods.forEach(o=>{if(!o.dead){check(o,o.r+.045);if(o.kind==='soda'&&!out){let p=o.p.y;o.p.y+=.175;check(o,.14);o.p.y=p}}});
 if(thief&&!thief.dead)check(thief,.39);if(wildTarget())check(wildTarget(),.47);
 crew.forEach(o=>{if(o.i!==seat) {check(o,.29);for(const mark of ragTargets(o))check(o,mark.r,mark)}});
 for(let axis of ['x','z'])for(let sign of [-1,1]){
 let edge=axis==='x'?1.66:2.89,u=(sign*edge-a[axis])/d[axis];if(!(u>.06&&u<7.5))continue;
 let p=a.clone().addScaledVector(d,u);if(Math.abs(p[axis==='x'?'z':'x'])>(axis==='x'?3.07:1.88))continue;
 let y=axis==='z'&&sign<0?.94:.65;
 if(p.y<-.18||p.y>y+.17)continue;
 const bracing=out?.air&&held(out)&&u<a.distanceTo(out.p);
 p.y=clamp(p.y,.12,y);if((crew[seat].loose&&out?.kind!=='rail')||bracing||!out||u+.35<best){out={p,kind:'rail'};best=u}
 }
 return typeof sortTarget==='function'?sortTarget(out):out
}
function grab(i){
 if(hands[i]||pendingGrabs[i])return;
 if(crew[seat].flight){pendingGrabs[i]={owner:crew[seat],wound:0};return}
 let o=trace(),p=eye();if(!o){hands[i]={miss:true,p:p.addScaledVector(dir(),3),age:0};audio('release');return}
 let range=p.distanceTo(o.point?.p||o.p);
 hands[i]={o,gripId:o.point?.id,gripLabel:o.point?.label,len:range,init:range,age:0,reach:o.kind==='rail'?clamp(.034+range*.024,.05,.19):clamp(.078+range*.021,.094,.204),dist:0};audio('grab');G.held=true;
 if(typeof sortSlot==='function'&&G.sort&&sortSlot(o)?.locked&&!heldExcept(o,i))hands[i].buckle=.285;
 function heldExcept(b,i){return hands.some((k,n)=>n!==i&&k?.o===b&&!k.buckle)}
 if(practice&&goods.includes(o))(G.drills??={}).caught=true;
 if(o.kind==='crew'&&!o.loose&&!practice)note('向下滚轮拉动'+names[o.i]+' · 用力过猛会离座',1.3);
 if(o.kind==='goblin')note('抓住了！向车外一甩再松手');
}
function release(i){
 pendingGrabs[i]=null;
 let h=hands[i];if(!h)return;if(h.buckle){hands[i]=null;return}if(typeof crewActions!=='undefined'&&playing()&&crewActions.release(i,h))return;if(G.team&&playing()&&typeof sortRelease==='function'&&sortRelease(i,h))return;hands[i]=null;if(h.o)audio('release')
}
function releaseAll(){pendingGrabs.fill(null);hands=[null,null]}
// B 抛出的安全绳、地锚由 B 解开。松鼠标、暂停和失焦只清掉鼠标控制的手。
function releaseButton(i){
 const h=hands[i];
 if(!h?.latched&&!h?.carry&&!h?.o?.mooring)release(i)
}
function releaseButtons(){releaseButton(0);releaseButton(1)}
// The empty space between the two bodies is not part of the reel.
// A falling rider or a rescue line still needs its full range.
function minReel(h){
 const o=h.o;
 if(!o||o.air||h.latched||crew[seat]?.air)return .6;
 if(o.kind==='crew')return Math.min(h.init||1.16,1.16);
 return .6
}
function windHand(h,step){
 if(h.buckle)return;
 if(h.carry)h.picking=false;
 if(step>0&&h.len>.6){
  if(practice&&goods.includes(h.o))(G.drills??={}).wound=true;
  if(h.o.kind==='crew'&&h.o.air)h.o.lastReel=t;
  else if(crew[seat].air)crew[seat].lastReel=t
 }
 if(h.o.flight)h.wound=clamp((h.wound||0)+step,-6.25,6.25);
 if(step>0&&G.team&&types.includes(h.o.kind))h.woundIn=(h.woundIn||0)+step;
 h.len=clamp(h.len-step,minReel(h),h.o.mooring?Math.max(6.85,h.init+.8):6.85);
 if(Math.abs(step)>.01&&h.len>.6&&h.len<6.85){
   if(!(G.lastSpool>t)){audio(step>0?'wind':'unwind');G.lastSpool=t+.066}
 }
 G.scrolled=true
}
function reel(e){
 if(G.team&&rigWheel(e))return;
 let step=clamp(e.deltaY*(e.deltaMode===1?24:1)/100,-4,4)*.34;
 for(const q of pendingGrabs)if(q)q.wound=clamp(q.wound+step,-6.25,6.25);
 for(const h of hands)if(h?.o)windHand(h,step)
}
function catchAfterLaunch(c){
 if(c.i===seat){
  aimAt(nearRail(c.p));
  for(let i=0;i<2;i++){
   const q=pendingGrabs[i];if(q?.owner!==c)continue;
   pendingGrabs[i]=null;grab(i);
   if(q.wound&&hands[i]?.o)windHand(hands[i],q.wound)
  }
 }else{
  // 已瞄准飞行中的队友，保留原抓点及提前收掉的长度。仅按住不应凭空收绳。
  for(const h of hands)if(h?.o===c){
   h.len=clamp(eye().distanceTo(c.p)-(h.wound||0),.6,6.85)
  }
 }
}
function startLoose(c,air){
 c.walking=c.offTruck=false;c.loose=true;c.air=air;c.since=c.outSince=t;
 c.demo=false;
 c.side=c.flight=c.tugZ=0;c.botRescue=false;c.rescuer=-1;c.lastPull=c.lastReel=-99;c.anchorName='';
 c.brakeAid={prev:G.speed,drop:0,name:''};
}
function launch(i,training,side=0){
 let c=crew[i];if(c.loose){if(i===seat)aimAt(nearRail(c.p));else aimAt(c.p);return}
 if(!training&&(c.safeUntil>t||G.team&&rigStop(c)))return;
 let self=i===seat;
 startLoose(c,true);side=c.side=Math.sign(side);
 // Give the courier ballistic velocity to clear the back board, then catch the safety line.
 const flight=.69;c.flight=flight;
 if(side)c.v.set((side*2.96-c.p.x)/flight,3.8,(clamp(c.p.z+.76,-2.35,2.35)-c.p.z)/flight);else c.v.set(((self?-.45:.13)-c.p.x)/flight,3.62,(4.03-c.p.z)/flight);
 c.follow=training;c.demo=!!training&&!practice;
 if(self){releaseAll();aimAt(V(0,1.18,-3));note('抓住车沿 · 按住鼠标，向下滚轮收手',4.5)}
 else if(training){releaseAll();aimAt(c.p);note('瞄准'+names[i]+'按住鼠标 · 滚轮向下拉进车斗',4)}
 else note(names[i]+'飞出去了！按 R 找人',3.8);
 radioSay(i,side?(side>0?'我在右边！拉我一把！':'左边！快拉我！'):'我在车尾，快拉我一把！','help',-1,side<0&&G.cliff&&road.isCliff(G.s)?'flying':'save');
 event(names[i]+'被甩出车斗',i);audio('bump')
}
// 仅记录落车期间、驾驶位确有人操作且速度实际下降的制动量。撞停或到站归零不算。
function sampleBrake(c,dt){
 const b=c.brakeAid,driver=crew[0],dv=b.prev-G.speed;
 b.prev=G.speed;
 if(practice||!c.i||driver.loose||driver.walking||(!duo&&seat!==0))return;
 const braking=keys.Space||keys.ArrowDown||(!duo&&keys.KeyS);
 if(braking&&dv>0&&dv<=(keys.Space?19.5:12.1)*dt&&G.s<G.total&&G.s>0){
  if(b.name!==names[0]){b.drop=0;b.name=names[0]}
  b.drop+=Math.min(dv,(keys.Space?16:8.6)*dt)
 }else if(dv<0)b.drop=Math.max(0,b.drop+dv)
}
function rescue(c,by){
 if(!c.loose||!c.air)return;
 const automatic=c.botRescue||by<0;
 c.loose=false;c.air=false;c.flight=0;c.v.set(0,0,0);c.p.copy(seats[c.i]).y=.9;
 c.safeUntil=t+(automatic||c.demo?1.3:4.5);c.gripPoint=c.pullGoal=null;c.shift=c.sway=c.hop=c.lift=0;
 hands.forEach((h,i)=>{if(h?.o===c)hands[i]=null});
 if(c.i===seat){releaseAll();resetLook()}
 let msg;
 if(automatic){
  if(!c.demo)G.autoRescues=(G.autoRescues||0)+1;
  msg=(by<0||by===c.i?'安全绳':names[by])+'把'+names[c.i]+'拉回车了（自动救援）';
 }else{
  if(!c.demo){G.rescues++;G.tut=2}
  if(practice&&by===seat)(G.drills??={})[by===c.i?'self':'rescued']=true;
  msg=by===c.i?names[c.i]+'抓住'+(c.anchorName||'车沿')+'，自己爬了回来':names[by]+'把'+names[c.i]+'拉回车了';
  const b=c.brakeAid;
  if(b.drop>=1.3&&b.name&&b.name!==names[by]&&b.name!==names[c.i])msg=b.name+'刹车配合，'+msg
 }
 if(c.demo)msg+='（练习弹飞，不计救场）';
 if(G.radio?.kind==='help'&&!crew.some(o=>o.air&&o.loose))G.radio=null;
 if(G.team&&seat!==c.i&&by===seat)G.team.rescueTip={until:t+3,seat,i:c.i};
 if(!automatic&&by>=0&&c.i!==by)G.reaction={at:t,i:c.i,partner:by,kind:'thanks'};
 audio('rescue');flash('#50ffc8');c.botRescue=false;note(msg,3);event(msg,by<0?c.i:by)
}
function hasRailGrip(){return hands.some(h=>h?.o?.kind==='rail'&&h.age>=h.reach)}
function rescueLoad(){return clamp((G.speed-4)*.036+Math.abs(G.ax||0)*.029,0,1)}
function rescueStatus(){
 if(!hands.some(h=>h?.o?.kind==='crew'&&h.o.loose&&h.o.air&&h.age>=h.reach))return '';
 if(hasRailGrip())return '已抓牢车沿 · 滚轮向下拉人';
 if(rescueLoad()>.42)return '拉力大 · 司机刹车或空手抓车沿';
 return '向下滚轮拉人 · 另一只手可抓车沿'
}
// 人出车后沿两人间连线收绳，转头找护栏不会把被救者甩往准星方向。
function haulCrew(me,o,h,joint,dt){
 const braced=hasRailGrip(),load=rescueLoad();
 const support=V(clamp(me.p.x,-1.12,1.12),me.p.y+.29,clamp(me.p.z,-2.15,2.15));
 const line=support.clone().sub(joint||o.p),length=line.length();
 const rest=Math.max(0,h.len-.51),tension=Math.max(0,length-rest);
 const grip=clamp((h.len-.6)/.85,0,1);
 if(length<.001)return;
 line.divideScalar(length);
 const goal=support.clone().addScaledVector(line,-Math.min(rest,length));
 o.gripPoint=joint||o.p;o.pullGoal=goal.clone();
 if(!tension)return;
 if(joint)goal.sub(joint.clone().sub(o.p).multiplyScalar(grip*.65));
 goal.y=Math.max(goal.y,1.12);
 const both=hands.every(k=>k?.o===o&&k.age>=k.reach);
 const k=braced?60-5*load:49-17*load;
 const force=goal.sub(o.p).multiplyScalar(k).clampLength(0,braced?69-3*load:64-13*load);
 const step=both?dt*.57:dt;
 o.v.addScaledVector(force,step).multiplyScalar(Math.exp(-8.4*step));
 o.lastPull=t;o.rescuer=seat;o.botRescue=false;
 // 肩膀受反向牵引；扶车沿卸力，步行者会向落车方向滑动。
 if(G.edge)G.edge.tug=(G.edge.tug||0)-force.x*step*.097;
 const reaction=step*(braced?.009:.105+.05*load);
 if(me.loose){me.v.addScaledVector(force,-reaction);return}
 me.sway=(me.sway||0)-reaction*force.x;
 me.tugZ=clamp((me.tugZ||0)-reaction*force.z,-1.33,1.33)
}
function pull(o,goal,k,drag,dt){o.v.addScaledVector(goal.clone().sub(o.p),k*dt);o.v.multiplyScalar(Math.exp(-drag*dt))}
function physics(dt){
 let me=crew[seat],a=eye(),d=dir();autoGrab=null;for(let c of crew){c.gripPoint=null;c.pullGoal=null}
 for(let i=0;i<2;i++){
 let h=hands[i];if(!h)continue;
 h.age+=dt;if(h.miss){if(h.age>.29)hands[i]=null;continue}
 let o=h.o;if(o.dead){hands[i]=null;continue}
 if(h.age<h.reach)continue;
 if(h.buckle){
   if(h.age<h.buckle)continue;
   const slot=sortSlot(o);
   for(const g of hands)if(g?.o===o)g.buckle=0;
   if(slot?.locked){
     G.team.sealed=null;
     note('绿带解开 · '+label(o)+'不再防颠防偷',2);
     audio('engage')
   }
 }
 let dest=a.clone().addScaledVector(d,h.len);if(hands[1-i]?.o&&hands[1-i].o!==o&&hands[1-i].o.kind!=='rail')dest.addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),(i-.5)*.52);
 h.dist=o.p.distanceTo(a);
 if(me.loose&&(o.kind==='rail'||o.kind==='crew'&&!o.loose)){
 me.anchorName=o.kind==='rail'?'车沿':names[o.i];
 let anchor=o.p.clone();anchor.y+=.53;
 let delta=anchor.clone().sub(me.p),len=delta.length();
 let tension=Math.max(0,len-h.len+.22);
 if(tension>0){me.v.addScaledVector(delta.normalize(),tension*59*dt);me.v.multiplyScalar(Math.exp(-5*dt));me.botRescue=false;me.lastPull=t;me.rescuer=seat}
 if(h.len<1.23){pull(me,V(clamp(anchor.x,-1.2,1.2),1.17,clamp(anchor.z,-2.2,2.2)),39,7,dt);me.botRescue=false;me.lastPull=t;me.rescuer=seat}
 continue
 }
 if(o.kind==='rail')continue;
 if(o.kind==='crew'){
 if(o.flight||(!o.loose&&o.safeUntil>t))continue;
 let joint=h.gripId!=null?ragPoint(o,h.gripId):null;
 if(o.air&&o.loose){haulCrew(me,o,h,joint,dt);continue}
 o.gripPoint=joint||o.p;o.pullGoal=dest.clone();if(joint)dest.sub(joint.clone().sub(o.p).multiplyScalar(.65));
 if(!o.loose){
 if(dest.distanceTo(o.p)<.79||h.age<.2)continue;
 startLoose(o,false);event(names[seat]+'把'+names[o.i]+'拽离了座位',seat)
 }
 dest.y=Math.max(.98,dest.y+.25);
 // A shoulder or a foot may be closer than its owner. Keep the torso
 // outside arm's length, including when the line swings sideways.
 let gap=dest.clone().sub(a);
 if(gap.lengthSq()<1.38*1.38)dest.copy(a).addScaledVector(gap.lengthSq()<.001?d:gap.normalize(),1.38);
 o.botRescue=false;o.rescuer=seat;o.lastPull=t;
 pull(o,dest,49,10,dt)
 }else{
 o.acted=t;o.actor=seat;o.handler=names[seat];
 if((h.carry||G.drink)&&typeof pocket!=='undefined')pocket.move(h,dest,i,dt);
 const offer=G.courier;
 if(offer?.state==='offer'&&offer.o===o){
   const fraction=clamp((t-offer.at)/.27,0,1);
   dest.y-=.18*fraction;
   dest.addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),(i?.156:-.156)*fraction)
 }
 dest.y-=.085;pull(o,dest,o.kind==='melon'?69:108,14.5,dt)
 }
 }
 for(let c of crew){
 if(!c.loose){
   if(c.tugZ){
    c.tugZ*=Math.exp(-(c===me&&hasRailGrip()?18:5.3)*dt);
    if(Math.abs(c.tugZ)<.003)c.tugZ=0;
    c.p.z+=c.tugZ*(c.walking?dt:.13)
   }
   continue
 }
 let age=t-c.since;
 if(c.air)sampleBrake(c,dt);
 if(c.flight){
   c.v.y-=10*dt;c.p.addScaledVector(c.v,dt);c.flight=Math.max(0,c.flight-dt);
   if(c.i===seat)aimAt(c.side?V(c.p.x-c.side,.78,c.p.z):V(c.p.x,.7,Math.min(2.87,c.p.z-1.16)));else if(c.follow)aimAt(c.p);
   if(!c.flight){c.v.set(c.side*.55,.15,c.side?0:.58);catchAfterLaunch(c)}
   continue
 }
 c.v.y-=10*dt;c.v.x+=G.ax*.32*dt;c.v.z+=G.az*.18*dt;
 let out=Math.abs(c.p.x)>1.74||Math.abs(c.p.z)>2.94;
 if(out&&!c.air){c.air=true;c.outSince=t;c.brakeAid.prev=G.speed;c.rescuer=-1;c.botRescue=false}
 if(out&&t-c.lastPull>.14){let anchor=nearRail(c.p);anchor.y=.63;
 let dv=anchor.sub(c.p);if(dv.length()>1.36)c.v.addScaledVector(dv.normalize(),(c.p.distanceTo(nearRail(c.p))-1.36)*50*dt);
 c.v.y+=(.58-c.p.y)*24*dt;c.v.multiplyScalar(Math.exp(-2.95*dt))}
 if(c.air?t-c.outSince>15&&t-c.lastReel>.33:age>2.1&&t-c.lastPull>.33&&!held(c)){
 if(c.air){
   // 抓住后一直没收绳，也要让规则同伴接手，避免两股力量互相抵消。
   hands.forEach((h,i)=>{if(h?.o===c||c.i===seat)hands[i]=null})
 }
 let by=[3,2,1,4,0].find(i=>i!==c.i&&i!==seat&&(!duo||i!==0)&&!crew[i].loose);if(by===undefined)by=c.i;
 c.rescuer=by;c.botRescue=true;autoGrab={by,c};
 pull(c,c.air?V(0,1.35,1.75):seats[c.i].clone().add(V(0,1.12,0)),30,6,dt);
 }
 c.v.clampLength(0,14);c.p.addScaledVector(c.v,dt);
 if(!c.air&&c!==me&&held(c)){
   const away=c.p.clone().sub(a),dist=away.length();
   if(dist<1.19){
     if(dist>.0001)away.divideScalar(dist);else away.copy(d);
     c.p.addScaledVector(away,1.19-dist);
     c.v.addScaledVector(away,-Math.min(0,c.v.dot(away)))
   }
 }
 if(c.p.y<.77){
  c.p.y=.77;c.v.y=Math.max(c.v.y,0);
  if(!c.air&&!held(c)){const friction=Math.exp(-4.8*dt);c.v.x*=friction;c.v.z*=friction}
 }
 if(Math.abs(c.p.x)<1.47&&Math.abs(c.p.z)<2.62&&age>.2){
 if(c.air)rescue(c,c.rescuer);
 else if(!held(c)&&age>2.3&&c.p.distanceTo(seats[c.i])<1.2){c.loose=false;c.p.copy(seats[c.i]);c.p.y=.9;c.v.set(0,0,0)}
 }
 }
 if(typeof crewActions!=='undefined')crewActions.updateParcel(dt);
 let bodies=goods.filter(o=>!o.dead);
 for(let o of bodies){
 if(G.team&&sortProtected(o))continue;
 let controlled=held(o),protectedCargo=G.shield>0&&!controlled&&o.p.z>.63&&o.p.y<1;
 o.v.y-=dt*(controlled?2.5:10.75);
 if(!protectedCargo){o.v.x+=dt*G.ax;o.v.z+=dt*G.az}
 if(protectedCargo){o.v.y=Math.min(o.v.y,0);o.v.x*=.75;o.v.z*=.75}
 o.v.clampLength(0,18);let before=o.p.clone();o.p.addScaledVector(o.v,dt);
 let impact=0,wall=false;
 if(Math.abs(o.p.x)<1.71&&Math.abs(o.p.z)<2.91&&o.p.y<o.h){
 impact=Math.max(0,-o.v.y);o.p.y=o.h;o.v.y=Math.max(0,-o.v.y*(o.kind==='melon'?.42:.16));
 let fric=Math.exp(-(o.kind==='melon'?2.45:13.8)*dt);
 o.v.x*=fric;o.v.z*=fric;
 }
 for(let axis of ['x','z']){
 let limit=axis==='x'?1.61:2.82,sg=Math.sign(o.p[axis]);
 if(Math.abs(o.p[axis])<limit-o.r||o.p.y-o.h>(axis==='z'&&sg<0?.93:.64)||Math.abs(before[axis])>limit+.02||Math.abs(o.p[axis==='x'?'z':'x'])>(axis==='x'?2.91:1.7))continue;
 wall=true;impact=Math.max(impact,sg*o.v[axis]);o.p[axis]=sg*(limit-o.r);o.v[axis]=-sg*Math.abs(o.v[axis])*.29;
 if(controlled)o.wear=(o.wear||0)+Math.min(1,o.v.length()/2+.1)*dt;
 }
 if(!wall)o.wear=Math.max(0,(o.wear||0)-dt*.35);
 for(let c of crew){
 if(c.loose||o.p.y>1.59||c.i===seat&&controlled)continue;
 let dx=o.p.x-c.p.x,dz=o.p.z-c.p.z,m=Math.hypot(dx,dz)||.01,r=o.r+.35;
 if(m<r){o.p.x+=dx/m*(r-m);o.p.z+=dz/m*(r-m);let vel=(o.v.x*dx+o.v.z*dz)/m;if(vel<0){o.v.x-=1.16*vel*dx/m;o.v.z-=1.16*vel*dz/m}}
 }
 if((o.kind==='soda'||o.kind==='empty')&&(impact>4.55||o.wear>.56))lose(o,'撞碎');
 else if(o.p.y< -1.38||o.p.length()>9)lose(o,'掉下车');
 if(o.kind==='melon'){o.obj.rotation.x+=o.v.z*dt*3.7;o.obj.rotation.z-=o.v.x*dt*3.7}
 else if(G.drink?.o!==o)o.obj.rotation.z=ease(o.obj.rotation.z,clamp(-o.v.x*.108,-.75,.75),10,dt);
 }
 for(let i=0;i<bodies.length;i++)for(let j=0;j<i;j++){
 let l=bodies[i],r=bodies[j];if(l.dead||r.dead||G.team&&(sortProtected(l)||sortProtected(r)))continue;
 let q=l.p.clone().sub(r.p),m=q.length(),dist=l.r+r.r;if(m>=dist||m===0)continue;
 q.normalize();l.p.addScaledVector(q,(dist-m)*.5);r.p.addScaledVector(q,(m-dist)*.5);
 let impulse=r.v.clone().sub(l.v).dot(q);if(impulse>0){
 l.v.addScaledVector(q,impulse*.66);r.v.addScaledVector(q,-impulse*.66);
 if(impulse>6.2)for(let o of [l,r])if(o.kind==='soda')lose(o,'撞碎')
 }
 }
 if(thief&&!thief.dead){
 let o=thief;
 if(!held(o)&&G.stun<=0){
 o.clock+=dt;let target=alive().find(b=>!held(b)&&(!G.team||!sortProtected(b)));
 let goal=target?V(target.p.x,.71,target.p.z+.31):V(0,.7,2.27);
 if(!o.acted||t-o.acted>.47)pull(o,goal,11,5,dt);
 if(o.clock>7&&target&&o.p.distanceTo(target.p)<1){
 lose(target,'被偷');clearProp(o)
 }else if(o.clock>12)clearProp(o)
 }
 o.v.clampLength(0,15);o.p.addScaledVector(o.v,dt);if(o.p.y<.48){o.p.y=.48;o.v.y=0}o.obj.rotation.y=Math.sin(t*8)*.32;
 if(Math.abs(o.p.x)>1.96||o.p.z>3.58||o.p.z<-.88||o.p.y>2.72){
   if(o.actor!=null&&t-o.acted<1.2)repel(o.actor,o.handler);
   else if(G.stun>0)repel(0,o.honkedBy);else repel(-1)
  }
 }
 for(let b of shots){
 b.p.addScaledVector(b.v,dt);b.v.y-=dt*3;b.life-=dt;
 if(thief&&!thief.dead&&b.p.distanceTo(thief.p)<.53){repel(b.shooter,b.shotBy);b.life=0}
 if(b.life<=0)clearProp(b)
 }
 shots=shots.filter(o=>!o.dead);
 if(practice&&G.respawn&&t>G.respawn){G.respawn=0;for(const ty of G.missing){let n=types.indexOf(ty),o=addProp(ty,V([-.48,.34,-1.13][n],.35,[1.42,1.45,2.05][n]));goods.push(o)}goods=goods.filter(o=>!o.dead);G.missing=[]}
}
