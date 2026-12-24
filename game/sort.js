// 押货员。车身坐标 x<0 是左栏，转头面对车尾时它在屏幕右侧。
// 输入、判定、物理与渲染分离。分拣不复制货物，也不改变买卖价格。
const sortBayX=1.16,sortBayZ=2.38,sortBayY=.70;
const sortBayName=side=>side<0?'左栏':'右栏';
const sortBayColor=side=>side<0?'蓝':'橙';
const sortBayWord=side=>sortBayColor(side)+sortBayName(side);
const sortOnDuty=()=>duty()===2&&!practice&&!G.fall&&!!G.team&&!crew[seat]?.loose&&!crew[seat]?.walking;
function sortInit(){G.sort={rack:[null,null],returning:[]}}
function sortPending(){
 if(!G.team||practice||typeof teamJob!=='function')return null;
 const j=teamJob();
 return j&&!j.staged&&j.kind&&j.side?j:null
}
function sortSlot(o){
 return o&&G.sort?.rack.find(r=>r&&r.o===o)
}
function sortProtected(o){
 if(!o||o.dead||held(o))return false;
 const r=sortSlot(o);
 return !!(r?.locked||G.sort?.returning?.some(a=>a.o===o))
}
function sortMatch(o,j){
 return !!(o&&j&&o.kind===j.kind&&!o.dead&&!held(o)&&sortSlot(o)?.locked!==false)
}
function sortPick(j){
 let best=null,d=Infinity;const a=eye();
 for(const o of goods)if(sortMatch(o,j)){
   const slot=sortSlot(o);
   const cost=o.p.distanceTo(a)+(slot?(slot.locked?2:7):0);
   if(cost<d){d=cost;best=o}
 }
 return best
}
// 只吸附于准星附近的正确货物，不覆盖救人、抓贼或另一只手固定车沿的意图。
function sortTarget(out){
 if(!sortOnDuty()||out?.air||out?.loose||out?.kind==='goblin'||out?.kind==='rail'&&hands.some(h=>h?.o?.air))return out;
 const j=sortPending();if(!j||sortMatch(out,j))return out;
 const a=eye(),d=dir();let best=.165,pick=out;
 for(const o of goods)if(sortMatch(o,j)){
  const v=o.p.clone().sub(a),s=v.dot(d);
  if(s<.25||s>5.9)continue;
  const error=v.addScaledVector(d,-s).length();
  if(error>o.r+.15||error/s>=best)continue;
  best=error/s;pick=o
 }
 return pick
}
function sortAngle(side){
 const p=eye(),d=dir(),x=side*sortBayX-p.x,z=sortBayZ-p.z;
 // 正角在屏幕右侧。小角度用扇区，不要求中心像素命中标牌。
 return Math.atan2(d.x*z-d.z*x,d.x*x+d.z*z)
}
function sortAim(j){
 const a=sortAngle(j.side),abs=Math.abs(a),dy=dir().y;
 if(abs>.32||abs>Math.abs(sortAngle(-j.side)))return a<0?'← 往屏幕左转':'往屏幕右转 →';
 if(dy<-.36)return '往上抬，越过栏杆';
 if(dy>.37)return '稍低头看亮框';
 return ''
}
function sortHand(j){
 return hands.find(h=>!h?.buckle&&h?.o?.kind===j.kind&&!h.o.dead)
}
function sortGrip(j,h){
 if(!h||h.buckle||h.o.kind!==j.kind||h.o.dead)return 0;
 if(!h.sortFrom||h.age<h.reach+.075)return .2;
 // 至少卷入一小段绳。已经收到底的近处货物可以抬起或横移。
 // 直接把货托进真实栏口也能放下。远距离交接先收手，避免误碰就自动回收。
 const b=h.o,near=Math.hypot(b.p.x-j.side*sortBayX,b.p.z-sortBayZ)<.69;
 if(near&&Math.abs(b.p.y-b.h-sortBayY)<.38&&b.p.distanceTo(h.sortFrom)>.17&&!sortAim(j))return 1;
 const wound=Math.max(h.woundIn||0,h.init-h.len);
 if(wound<.08&&!(h.len<=.61&&h.init<.73))return .36;
 const o=h.o;
 if(o.p.distanceTo(h.sortFrom)<.042&&h.age<.4)return .49;
 if(o.p.distanceTo(eye())>3.72||o.p.y<0||Math.abs(o.p.x)>2||o.p.z>3.25)return .53;
 if(o.p.y<o.h+.19)return .59;
 if(sortAim(j))return .7;
 // 要等货物随手实际进入接货扇区，不能隔着整个车斗瞬移换边。
 const p=eye(),u=o.p.x-p.x,v=o.p.z-p.z;
 const a=Math.atan2(u*(sortBayZ-p.z)-v*(j.side*sortBayX-p.x),u*(j.side*sortBayX-p.x)+v*(sortBayZ-p.z));
 return Math.abs(a)<.57||Math.hypot(u,v)<.53?1:.86
}
function sortSay(text){
 note(text,1.6);
}
function sortClear(k){
 const r=G.sort.rack[k];
 if(!r)return;
 // 未压带的货必须真的还在栏里。压过带的订单保留交接记录。
 if(!r.j.packed&&!r.locked&&r.j.staged===r.o){
  r.j.staged=null;
  if(!r.o.dead&&!r.j.expired)sortSay(sortBayWord(r.side)+'被取走 · 需重新入栏')
 }
 G.sort.rack[k]=null
}
// 换件时先将原件带回空位。新包裹挤入同一空间会把旧瓶顶飞。
// 压带只护送到落地，中途伸手仍能取走，下架完成后重新受惯性和偷窃影响。
function sortLower(r){
 const o=r.o,from=o.p.clone();
 let to=null,score=-Infinity;
 for(const [x,z] of cargoBays){
  const p=V(x,o.h,z);
  let space=.4;
  for(const q of goods)if(q!==o&&!q.dead)space=Math.min(space,p.distanceTo(q.p)-o.r-q.r);
  const rank=space*6-p.distanceTo(from)-.45*Math.abs(x);
  if(rank>score){to=p;score=rank}
 }
 o.v.set(0,0,0);
 G.sort.returning.push({o,from,to,age:0})
}
function sortPlace(j,h){
 if(!sortOnDuty()||!G.sort||j!==sortPending()||sortGrip(j,h)!==1)return false;
 const o=h.o,k=j.side<0?0:1;
 if(teamStage(j,o)===false)return false;
 for(let i=0;i<2;i++)if(hands[i]?.o===o)hands[i]=null;
 const old=G.sort.rack[k];
 if(old&&old.o!==o&&!old.o.dead&&!held(old.o))sortLower(old);
 for(let i=0;i<2;i++)if(i===k||G.sort.rack[i]?.o===o)sortClear(i);
 G.sort.rack[k]={o,j,side:j.side,age:0,locked:!!j.packed};
 o.v.multiplyScalar(.08);o.wear=0;
 audio('engage');
 return true
}
// 只接正常的松手事件。切座、失焦与暂停走 releaseAll 或 pause 分支。
function sortRelease(i,h){
 if(!sortOnDuty()||pause||!h?.o||!types.includes(h.o.kind))return false;
 const j=sortPending();
 if(!j)return false;
 if(h.o.kind===j.kind&&sortPlace(j,h))return true;
 const why=h.o.kind!==j.kind?'拿错了，要'+labels[j.kind]:sortMoveHint(j,h,sortGrip(j,h));
 G.sort.miss={id:j.id,reason:why,until:t+3};
 return false
}
function sortKey(code){
 if(code!=='KeyB'||!sortOnDuty())return false;
 const j=sortPending();
 if(!j){if(thief&&!thief.dead)aimAt(thief.p);else recenter();sortSay(sortStatus().text);return true}
 const h=sortHand(j);
 if(h){
   if(!sortPlace(j,h))sortSay(sortStatus().text);
 }else if(hands.some(hand=>hand?.o))sortSay('先松手，再抓'+labels[j.kind]);
 else{
   const o=sortPick(j);
   if(!o){sortSay('缺少'+labels[j.kind]+' · 先护住其他货');return true}
   aimAt(o.p);audio('click');sortSay('按住抓'+labels[j.kind]+' · 下滚一格，往上抬')
 }
 return true
}
function sortPacked(j){
 if(!j)return false;
 const r=G.sort?.rack.find(s=>s&&s.j===j);
 if(!r||r.o.dead||held(r.o))return false;
 r.locked=true;return true
}
function sortStep(dt){
 if(!G.team||practice)return;
 if(!G.sort)sortInit();
 for(const h of hands)if(h?.o&&!h.sortFrom&&types.includes(h.o.kind))h.sortFrom=h.o.p.clone();
 for(let k=G.sort.returning.length-1;k>=0;k--){
  const a=G.sort.returning[k],o=a.o;
  if(o.dead||held(o)){G.sort.returning.splice(k,1);continue}
  const u=Math.min(1,(a.age+=dt)/.55);
  o.p.lerpVectors(a.from,a.to,u*u*(3-2*u));
  o.p.y-=.16*Math.sin(PI*u)*(1-u);
  o.v.set(0,0,0);
  if(u===1)G.sort.returning.splice(k,1)
 }
 for(let k=0;k<2;k++){
  const r=G.sort.rack[k];if(!r)continue;
  const o=r.o;
  if(o.dead||held(o)||!goods.includes(o)){sortClear(k);continue}
  r.age+=dt;
  if(r.j.packed)r.locked=true;
  const s=r.side;
  // 进入框时先抬过床板再靠拢，空压带时允许急弯/过坑有少量位移。
  const locked=r.locked, bedding=r.age<.36;
  const speed=bedding?14:locked?35:11;
  const u=1-Math.exp(-dt*speed);
  const shake=locked?0:clamp((o.v.y||0)*.023,0,.12);
  const tx=s*sortBayX+(locked?0:clamp(G.ax*.003,-.10,.10));
  const tz=sortBayZ+(locked?0:clamp(G.az*.003,-.08,.08));
  const lift=bedding?.32*Math.sin(Math.PI*r.age/.36):0;
  o.p.x+=(tx-o.p.x)*u;
  o.p.z+=(tz-o.p.z)*u;
  o.p.y+=(sortBayY+o.h+lift+shake-o.p.y)*Math.min(1,u*1.42);
  o.v.multiplyScalar(locked?.06:.34)
 }
}
function sortMoveHint(j,h,v){
 if(v<.3)return '按住鼠标，等手抓牢';
 if(v===.36)return '先向下滚一格收手';
 if(v===.49)return '抬起货物再转身';
 if(v===.53)return '货物太远 · 下滚拉回';
 if(v===.59)return '鼠标上移，抬离地板';
 if(v<.8)return sortAim(j);
 if(v<1)return '对准货栏，等货物跟上';
 return '绿框亮了 · 松手入栏'
}
function sortStatus(){
 const j=sortPending(),done=G.sort?.rack.find(r=>r&&!r.locked&&!r.o.dead);
 if(!j){
  if(thief&&!thief.dead)return {title:'车尾有贼',text:'抓贼甩出车外 · 有枪按 F',action:'看车尾',progress:null};
  if(done)return {title:sortBayWord(done.side)+'已入栏',text:'按 4 接手 · B 挂扣收紧',action:'等加固',progress:1};
  if(!G.team?.jobs?.some(q=>!q.skip&&!q.packed&&!q.expired))return {title:'分拣结束',text:'看紧车尾 · 防贼救人',action:'护货',progress:1};
  return {title:'押货清单',text:'按 2 再按 B 报单，或 5 照标',action:'等报单',progress:null}
 }
 const a=sortAngle(j.side),arrow=Math.abs(a)>.32&&dir().z>0?(a<0?'← 屏幕左':'屏幕右 →'):'';
 const title=labels[j.kind]+' · '+(arrow?sortBayColor(j.side)+'栏 '+arrow:sortBayWord(j.side));
 const h=sortHand(j);
 if(!h){
   if(hands.some(g=>g?.o))return {title,text:'松开再抓'+labels[j.kind],action:'换货',progress:0};
   return {title,text:'B 找货 · 按住左键或右键',action:'找货',progress:0}
 }
 const progress=sortGrip(j,h);
 return {title,text:progress===1?'松手或按 B 入栏':sortMoveHint(j,h,progress),action:progress===1?'入栏':'调整',progress}
}
// 两个低矮的带灯托架固定在车尾。标牌仅展示给正在分拣的乘员。
let sortArt=null;
function sortCreateArt(){
 const art=new THREE.Group();root.add(art);
 const geo=new THREE.BoxGeometry(1,1,1);
 const matte=c=>new THREE.MeshStandardMaterial({color:c,roughness:.76});
 const lamp=c=>new THREE.MeshBasicMaterial({color:c});
 const steel=matte(0x203748),rim=matte(0x4b5966),white=lamp(0xffe9bc),lock=lamp(0x64f5be);
 function box(parent,m,x,y,z,w,h,d){
   const b=new THREE.Mesh(geo,m);b.position.set(x,y,z);b.scale.set(w,h,d);parent.add(b);return b
 }
 function sign(s,color){
   const c=document.createElement('canvas');c.width=256;c.height=92;
   const ctx=c.getContext('2d');
   ctx.fillStyle='#102437';ctx.fillRect(0,0,c.width,c.height);
   ctx.lineWidth=7;ctx.strokeStyle=color;ctx.strokeRect(4,4,248,84);
   ctx.fillStyle=color;ctx.font='bold 53px "Microsoft YaHei", sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.fillText(sortBayWord(s),128,48);
   const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
   const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,depthWrite:false}));spr.scale.set(.82,.295,1);
   spr.position.set(0,.93,.23);return spr
 }
 const slots=[-1,1].map(side=>{
   const holder=new THREE.Group();art.add(holder);
   holder.position.set(side*sortBayX,sortBayY,sortBayZ);
   const item=lamp(side<0?0x60d4ff:0xffa552);
   const tag=sign(side,side<0?'#6cd7ff':'#ffb15f');holder.add(tag);
   // 净空让真实货物能被抓走。窄条框代替实心底板，避免遮住地板上的包裹。
   for(const k of [-1,1]){
     box(holder,rim,.305*k,-.058,.02,.05,.072,.66);
     box(holder,steel,.305*k,-.19,.32,.05,.55,.06);
     box(holder,item,.305*k,.01,.32,.083,.11,.095)
   }
   box(holder,item,0,-.033,-.28,.65,.067,.065);
   box(holder,steel,0,-.041,.32,.66,.084,.08);
   const belt=new THREE.Group();holder.add(belt);
   box(belt,lock,0,.67,0,.083,.039,.63);
   box(belt,lock,0,.33,-.30,.083,.67,.04);
   box(belt,white,0,.34,-.325,.129,.094,.027);
   const pad=new THREE.Mesh(new THREE.RingGeometry(.224,.286,24),item);
   pad.position.y=.013;pad.rotation.x=-PI/2;holder.add(pad);
   return {side,item,tag,belt,pad}
 });
 const halo=new THREE.Mesh(new THREE.RingGeometry(.74,1,24),white);halo.rotation.x=-PI/2;art.add(halo);
 return {art,slots,halo}
}
function sortView(){
 const enabled=mode==='drive'&&!practice&&!!G.team&&!!G.sort;
 if(!enabled){if(sortArt)sortArt.art.visible=false;return}
 if(!sortArt)sortArt=sortCreateArt();
 const {art,slots,halo}=sortArt;art.visible=true;
 const j=sortOnDuty()?sortPending():null,h=j&&sortHand(j),ready=h&&sortGrip(j,h)===1;
 const pulse=.5+.5*Math.sin(t*6);
 for(let k=0;k<2;k++){
   const {side,item,tag,belt,pad}=slots[k],r=G.sort.rack[k];
   const waiting=!!(r&&!r.locked&&!r.o.dead);
   const active=j&&j.side===side||waiting&&duty()===3;
   item.color.set(active&&ready?0x53ffc5:side<0?0x60d4ff:0xffa552);
   item.color.multiplyScalar(active?.85+pulse*.26:waiting?.56+pulse*.34:.42);
   tag.visible=!!active;pad.visible=!!active;
   pad.scale.setScalar(1+pulse*.09);
   belt.visible=!!r&&r.locked&&!r.o.dead;
   if(belt.visible)belt.scale.y=r.o.h/.33
 }
 const target=j&&!h&&sortPick(j);
 halo.visible=!!target;
 if(halo.visible){
  halo.position.copy(target.p);halo.position.y-=target.h-.024;
  halo.scale.setScalar(target.r+.095+.03*pulse)
 }
}
