// 车斗坐标系。驾驶/抓取系统移动胸口，其他关节用带质量的 Verlet 质点求解。
const ragSystem=(()=>{
 const layout=[
  ['chest',0,0,0,.258,0,'胸口'],['neck',0,.237,0,.101,.81],
  ['head',0,.52,0,.274,.84,'头'],['pelvis',0,-.309,0,.173,.55,'腰']
 ];
 for(let i=0;i<2;i++){
  const s=i?1:-1,lr=i?'右':'左';
  layout.push(['shoulder'+i,.256*s,.18,0,.119,.92,lr+'肩'],['elbow'+i,.351*s,-.085,-.13,.104,1.39,lr+'肘'],
   ['hand'+i,.382*s,-.177,-.396,.111,1.96,lr+'手'],['hip'+i,.132*s,-.32,0,.102,.86],
   ['knee'+i,.142*s,-.393,-.297,.115,1.18,lr+'膝'],['foot'+i,.146*s,-.8,-.345,.13,1.69,lr+'脚']);
 }
 const scratch=V(),delta=V(),axis=V(),inv=new THREE.Quaternion(),basis=new THREE.Matrix4();
 function build(c){
  const a={},links=[],targets=[];
  for(const [id,x,y,z,r,w,label] of layout){
   const node={id,p:V(),old:V(),home:V(x,y,z),r,w,label};
   a[id]=node;if(label)targets.push(node)
  }
  function link(i,j,min,max=min,k=1){links.push([a[i],a[j],min,max,k])}
  function rest(i,j,k=1){const len=a[i].home.distanceTo(a[j].home);link(i,j,len,len,k)}
  // 三角框架固定肩宽、骨盆宽；区间约束给脖子、脊柱、肘、膝保留弯曲范围。
  rest('neck','chest');rest('pelvis','chest');rest('shoulder0','shoulder1');rest('hip0','hip1');
  link('neck','pelvis',.533,.546);link('neck','head',.283);link('chest','head',.473,.52);
  for(let j=0;j<2;j++){
   const S='shoulder'+j,E='elbow'+j,H='hand'+j,P='hip'+j,K='knee'+j,F='foot'+j;
   rest('chest',S);rest(S,'neck');rest('chest',P);rest(P,'pelvis');
   rest(S,'pelvis',.54);rest(S,P,.39);rest(S,'hip'+(1-j),.38);
   link('head',S,.343,.524);link('head',E,.334,9);link('head',H,.337,9);
   link(S,E,.324);link(E,H,.327);link(S,H,.178,.65);
   link(E,'chest',.29,9);link(H,'chest',.276,9);link(H,'pelvis',.237,9);
   link(P,K,.302);link(K,F,.31);link(P,F,.238,.611);
   link(K,'chest',.399,9);link(F,'chest',.323,9);link(F,'head',.4,9);
   link(K,'hip'+(1-j),.314,9);
  }
  link('knee0','knee1',.223,.732);link('foot0','foot1',.239,1.23);
  link('hand0','hand1',.192,9);
  const rig={a,links,targets,nodes:Object.values(a),arms:[0,1].map(j=>({start:a['shoulder'+j].p,mid:a['elbow'+j].p,end:a['hand'+j].p}))};
  reset(c,rig);return rig
 }
 function reset(c,r){
  const y=c.walking?(c.facing??yaw):c.i===2?Math.PI:0;
  const swing=c.walking?Math.sin(c.stride||0):0;
  for(const n of r.nodes){
   n.p.copy(n.home);
   if(c.walking){
    const side=n.id.endsWith('1')?1:-1;
    if(n.id.startsWith('foot'))n.p.set(n.home.x,-.8+Math.max(0,side*swing)*.107,.19*side*swing);
    if(n.id.startsWith('knee'))n.p.set(n.home.x,-.576,-.126+.086*side*swing)
   }
   n.p.applyAxisAngle(up,y).add(c.p)
  }
  if(!c.walking)for(let j=0;j<2;j++){
   const arm=r.arms[j];
   const display=c.sleeves?.[j]?.display;
   if(display&&c.i!==seat&&t>=display.at&&t-display.at<.091&&display.p.distanceToSquared(c.p)<.18){
     arm.end.copy(display.end).sub(display.p).add(c.p);arm.mid.copy(display.mid).sub(display.p).add(c.p)
   }else{arm.end.copy(truck.grips[c.i][j]);arm.mid.lerpVectors(arm.start,arm.end,.46);arm.mid.y-=.1}
  }
  r.active=false
 }
 function launchPose(c,r,dt){
  // 胸部获得初速度时施加偏心角动量，之后仅靠惯性、碰撞、风及牵引转动。
  const angular=V(c.v.z*.76,1.21*(c.i%2?1:-1),-c.v.x*.85);
  for(const n of r.nodes){
   delta.subVectors(n.p,c.p);
   n.old.copy(n.p).addScaledVector(c.v,-dt).addScaledVector(scratch.crossVectors(angular,delta),-dt)
  }
  r.active=true
 }
 function relax([u,v,lo,hi,k]){
  delta.subVectors(v.p,u.p);
  const d=delta.length();if(d<1e-7||d>=lo&&d<=hi)return;
  delta.multiplyScalar(k*(d-(d<lo?lo:hi))/d/(u.w+v.w));
  u.p.addScaledVector(delta,u.w);v.p.addScaledVector(delta,-v.w)
 }
 function collide(n,nearEye){
  const {p,r,old}=n,x=Math.abs(p.x),z=Math.abs(p.z);
  if(nearEye&&n.w){
   const radius=n.id==='head'?.9:n.r+.335;
   delta.subVectors(p,nearEye);
   const d2=delta.lengthSq();
   if(d2<radius*radius&&d2>.000001){
     delta.multiplyScalar(radius/Math.sqrt(d2)-1);
     p.add(delta);old.addScaledVector(delta,.91)
   }
  }
  const floor=(x<1.72&&z<2.95?0:-1.1)+r;
  if(p.y<floor){
   p.y=floor;
   old.x+=(p.x-old.x)*.23;old.z+=(p.z-old.z)*.23;
   old.y=floor-Math.max(0,old.y-floor)*.14
  }
  // 车沿有厚度，车外悬垂的手脚也会碰到外侧。
  function rail(coord,span,high){
   const s=Math.sign(p[coord])||1,d=s*p[coord]-span;
   if(p.y-r>high||Math.abs(d)>r+.067||p.y+r<-.07)return;
   if(high+r-p.y<r+.067-Math.abs(d))p.y=high+r;
   else p[coord]=s*(span+(d<0?-1:1)*(r+.067))
  }
  if(z<2.94+r)rail('x',1.666,.64);
  if(x<1.71+r)rail('z',p.z<0?2.78:2.89,p.z<0?.94:.64);
 }
 function tick(c,dt){
  if(!c.loose){
   if(c.rag)reset(c,c.rag);
   return
  }
  const r=c.rag??=build(c),a=r.a;
  if(!r.active)launchPose(c,r,dt);
  const damp=Math.exp(-1.42*dt),wind=Math.min(10,(G.speed||0)**2*.013),d2=dt*dt;
  let grip=null,dist=Infinity;
  for(const n of r.nodes){
   if(c.gripPoint&&c.pullGoal){
    const d=n.p.distanceToSquared(c.gripPoint);
    if(d<dist){dist=d;grip=n}
   }
   if(!n.w){n.p.copy(c.p);continue}
   const p=n.p;
   delta.subVectors(p,n.old).clampLength(0,dt*23);
   n.old.copy(p);
   p.addScaledVector(delta,damp);
   p.x+=(G.ax||0)*d2*.61;p.y-=9.81*d2;
   p.z+=((G.az||0)*.56+wind*n.w)*d2
  }
  if(grip?.w){
   // 拉力作用在实际被抓关节上，躯干平移由主物理负责。
   delta.subVectors(c.pullGoal,grip.p).clampLength(0,1.53);
   grip.p.addScaledVector(delta,Math.min(.18,174*d2*grip.w))
  }
  const nearEye=!c.air&&c.i!==seat&&held(c)?eye():null;
  for(let iter=0;iter<9;iter++){
   for(const link of r.links)relax(link);
   for(const n of r.nodes)if(n.w)collide(n,nearEye)
  }
 }
 function frame(out,x,y){
  y.normalize();axis.crossVectors(x,y).normalize();
  if(axis.lengthSq()<.01)return out.identity();
  x.crossVectors(y,axis).normalize();
  return out.setFromRotationMatrix(basis.makeBasis(x,y,axis))
 }
 function pose(c,person){
  const {root:p,head,hips,seated,legs}=person;
  const r=c.rag,loose=c.loose&&r?.active,walk=!loose&&c.walking;
  seated.visible=!loose&&!walk;
  for(const leg of legs)leg.thigh.visible=leg.shin.visible=leg.shoe.visible=!seated.visible;
  if(!loose){
   // 清除上一帧翻滚姿态，保留驾驶和通话动画。
   p.rotation.x=0;head.position.x=head.position.z=0;
   hips.position.set(0,.591,0);hips.quaternion.identity();
   if(!walk)return;
   p.rotation.y=c.facing??yaw;
   if(!c.rag)c.rag=build(c)
  }
  const a=c.rag.a;
  if(loose){
   frame(p.quaternion,delta.subVectors(a.shoulder1.p,a.shoulder0.p),scratch.subVectors(a.neck.p,a.pelvis.p));
   p.position.set(0,-.9,0).applyQuaternion(p.quaternion).add(c.p)
  }
  inv.copy(p.quaternion).invert();
  const local=v=>v.clone().sub(p.position).applyQuaternion(inv);
  if(loose){
   head.position.copy(local(a.head.p));
   head.quaternion.setFromUnitVectors(up,delta.subVectors(a.head.p,a.neck.p).applyQuaternion(inv).normalize());
   hips.position.copy(local(a.pelvis.p));
   frame(hips.quaternion,delta.subVectors(a.hip1.p,a.hip0.p).applyQuaternion(inv),scratch.subVectors(c.p,a.pelvis.p).applyQuaternion(inv))
  }
  for(let j=0;j<2;j++){
   const hip=local(a['hip'+j].p),knee=local(a['knee'+j].p),foot=local(a['foot'+j].p);
   const {thigh,shin,shoe}=legs[j];
   for(const [m,b,e,d] of [[thigh,hip,knee,.302],[shin,knee,foot,.31]]){
    m.position.lerpVectors(b,e,.5);
    m.scale.y=b.distanceTo(e)/d;
    m.quaternion.setFromUnitVectors(up,delta.subVectors(b,e).normalize())
   }
   shoe.position.copy(foot);shoe.quaternion.identity().slerp(shin.quaternion,loose?.85:.19)
  }
 }
 return {tick,pose,build};
})();
function ragTick(c,dt){ragSystem.tick(c,dt)}
function ragPose(c,person){ragSystem.pose(c,person)}
function ragArm(c,j){return c.loose&&c.rag?.active?c.rag.arms[j]:null}
function ragTargets(c){return (c.rag??=ragSystem.build(c)).targets}
function ragPoint(c,id){return (c.rag??=ragSystem.build(c)).a[id]?.p||c.p}
