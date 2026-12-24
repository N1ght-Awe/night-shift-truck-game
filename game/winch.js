// 地锚固定在山壁。只重用左手的收放长度，钩住后不会自行收绳。
const wallWinch=(()=>{
 const T=THREE,spacing=7,count=13;
 const fixed=new T.Group(),mount=V(1.696,.71,.34),temp=new T.Object3D();
 const pieces=[],yellow=0xffbd24,steel=0x45465a;
 scene.add(fixed);
 function part(geo,col,x,y,rot=0){
   const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:col}),count);
   mesh.frustumCulled=false;fixed.add(mesh);pieces.push({mesh,x,y,rot});
 }
 // 支座埋入岩层，环面朝着驶近的车辆，只有窄窄的挂环探到路边。
 part(new T.BoxGeometry(1.47,.155,.152),steel,.806,0);
 part(new T.BoxGeometry(.118,1.41,.17),0x494652,.17,-.636);
 part(new T.BoxGeometry(.152,.24,.217),yellow,.17,-.43);
 part(new T.BoxGeometry(.154,.112,.223),0xfff2b0,.17,-.25);
 part(new T.TorusGeometry(.142,.039,6,16),yellow,0,0,-1.17);
 const cable=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshBasicMaterial(),12);
 const ring=new T.Mesh(new T.TorusGeometry(.234,.02,5,22),new T.MeshBasicMaterial({color:0xffec89}));
 cable.frustumCulled=false;ring.visible=cable.visible=fixed.visible=false;
 root.add(cable,ring);
 const warm=new T.Color(yellow),white=new T.Color(0xfff7cd),vertical=V(0,1,0);
 let lastRoad=null,lastStart=-999;
 function anchor(s){
   const p=road.pose(s);
   return V(p.x+3.44*Math.cos(p.yaw),1.3+p.y,p.z-3.44*Math.sin(p.yaw));
 }
 function layout(){
   const start=Math.floor(G.s/spacing)-4;
   if(start===lastStart&&G===lastRoad)return;
   lastStart=start;lastRoad=G;
   let n=0;
   for(let i=0;i<count;i++){
     const s=(i+start)*spacing;
     if(s<28||s>G.total-12)continue;
     const a=anchor(s),yaw=road.pose(s).yaw;
     for(const {mesh,x,y,rot} of pieces){
       temp.position.set(a.x+x*Math.cos(yaw),a.y+y,a.z-x*Math.sin(yaw));
       temp.rotation.set(0,yaw+rot,0);temp.scale.setScalar(1);temp.updateMatrix();
       mesh.setMatrixAt(n,temp.matrix);
     }
     n++;
   }
   for(const {mesh} of pieces){mesh.count=n;mesh.instanceMatrix.needsUpdate=true}
 }
 function ready(){
   return !!(G.cliff&&!G.fall&&G.edge?.level>=1&&G.edge.loss.some(n=>n<.95)&&G.speed<2.5&&(G.team?.kit?.role??seat)===3&&
     !crew[seat].loose&&!crew[seat].walking&&!crew.some(c=>c.loose&&c.air));
 }
 function attach(){
   if(!ready())return false;
   if(hands[0]?.o?.mooring){release(0);G.winchPull=0;return true}
   // 只选前方的地锚。若正好被旁座挡住，再试下一只。
   const eyePos=eye(),first=Math.max(28,Math.ceil((G.s+.08)/spacing)*spacing);
   let chosen=null;
   for(const s of [first,first-spacing,first+spacing]){
     if(s<21||s>G.total-12)continue;
     const world=anchor(s),p=root.worldToLocal(world.clone()),line=p.clone().sub(eyePos);
     // 缆绳由右舷伸出，禁止掉头穿过车斗或跨越过远的锚点。
     if(p.x<=mount.x+.14||p.distanceTo(mount)>10.8)continue;
     const hidden=crew.some(c=>{
       if(c.i===3||c.loose)return false;
       const to=c.p.clone().add(V(0,.44,0)).sub(eyePos);
       const t=to.dot(line)/Math.max(.001,line.lengthSq());
       return t>0&&t<1&&to.addScaledVector(line,-t).length()<.32;
     });
     const next={kind:'rail',mooring:true,world,p,s};

     if(!hidden){chosen=next;break}
   }
   if(!chosen){note('锚点被挡住了 · 挪动车身后再试');return true}
   release(0);aimAt(chosen.p);
   const len=mount.distanceTo(chosen.p)+.09;
   hands[0]={o:chosen,age:0,reach:Math.min(.21,.028*len),len,init:len,dist:len};
   G.winchPull=0;G.held=true;
   audio('grab');note('地锚已挂好 · 滚轮向下拉车 · B 松钩',3);
   return true;
 }
 function detachIfNeeded(){
   const h=hands[0];
   if(!h?.o?.mooring){G.winchPull=0;return null}
   if(ready()&&h.o.p.x>mount.x&&mount.distanceTo(h.o.p)<11.1)return h;
   // 成功回正由 wheelSupport 统一记功，此处只松钩。
   release(0);G.winchPull=0;return null;
 }
 function step(dt){
   const h=detachIfNeeded();
   if(!h||h.age<h.reach||h.len>=h.init-.001||dt<=0)return G.winchPull=0;
   // 每个物理步都从当前路姿重算绳索矢量，不等渲染帧更新车身。
   const p=road.pose(G.s),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
   const roll=G.edge.roll||0,pitch=G.edge.pitch||0;
   const hook=mount.clone().applyEuler(new T.Euler(pitch,p.yaw+G.ang,roll+(G.roll||0),'YXZ'));
   hook.x+=p.x+c*G.x;hook.z+=p.z-s*G.x;hook.y+=p.y+1.1-Math.sin(roll)*.98-Math.abs(pitch)*.56;
   const line=h.o.world.clone().sub(hook),distance=Math.max(.001,line.length());
   const lateral=(line.x*c-line.z*s)/distance,stretch=distance-h.len;
   if(stretch<=0||lateral<=0)return G.winchPull=0;
   // 张力只取道路右向分量，不改变前进速度和方向。绳一松就停止牵引。
   const pull=Math.min(1.65,stretch*7*lateral,stretch/(dt*lateral));
   return G.winchPull=pull;
 }
 function draw(){
   fixed.visible=mode==='drive'&&!!G.cliff;
   cable.visible=ring.visible=false;
   if(!fixed.visible)return;
   layout();
   const h=detachIfNeeded();if(!h)return;
   const end=h.o.p.copy(h.o.world);
   root.worldToLocal(end);
   const progress=Math.min(1,h.age/h.reach);
   const slack=Math.max(0,h.len-mount.distanceTo(end)),droop=Math.min(.78,Math.sqrt(slack)*.62);
   const tip=mount.clone().lerp(end,progress),a=mount.clone(),b=V(),delta=V();
   for(let i=0;i<cable.count;i++){
     const f=(i+1)/cable.count;
     b.copy(mount).lerp(tip,f);b.y-=droop*4*f*(1-f);
     delta.subVectors(b,a);
     temp.position.copy(a).lerp(b,.5);
     temp.scale.set(.023,Math.max(.0001,delta.length()),.023);
     temp.quaternion.setFromUnitVectors(vertical,delta.normalize());
     temp.updateMatrix();cable.setMatrixAt(i,temp.matrix);
     cable.setColorAt(i,i%3===0?white:warm);a.copy(b);
   }
   cable.instanceMatrix.needsUpdate=cable.instanceColor.needsUpdate=true;
   ring.position.copy(tip);ring.quaternion.setFromUnitVectors(V(0,0,1),mount.clone().sub(end).normalize());
   ring.scale.setScalar(.98+.13*Math.sin(t*8));
   ring.visible=cable.visible=true;
 }
 return {attach,step,draw};
})();
function winchAction(){return wallWinch.attach()}
function winchStep(dt){return wallWinch.step(dt)}
function winchView(){wallWinch.draw()}
