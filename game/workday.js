// 动作只读取路况和分拣进度。不会替玩家报单、验标、搬货、触发保险或驾驶。
const workday=(()=>{
 const clamp01=n=>clamp(n,0,1),weight=n=>clamp01(n)**2*(3-2*clamp01(n));
 const bell=(n,l,r,w)=>weight((n-l)/w)*weight((r-n)/w);
 const {sin,cos,abs}=Math;
 function set(c,kind,p,amount,j=1){
   if(!p||amount<.012)return;
   c.task={kind,p,amount,j}
 }
 function step(){
   for(const c of crew)c.task=null;
   if(practice||!G.team||G.fall||G.act||G.invite||G.salute||G.edge.level>0||!G.started||crew.some(c=>c.air))return;
   const w=G.team,moving=weight(G.speed/3),p=nextPit(),d=p?p.s-G.s:300,post=G.spot?.target;
   const easeIn=weight((G.s-1)/4),pass=G.reverse?0:moving*easeIn;
   // One fingertip follows the printed turn, the other hand keeps the book still.
   const note=crew[1],danger=bell(d,4,35,7);
   const turn=road.pose(G.s+Math.min(24,G.total-G.s)).yaw-road.pose(G.s).yaw;
   const x=clamp(-turn*.56+.029*sin(2*t),-.078,.078),row=.044+.065*sin(t*1.7);
   set(note,'book',V(x-.064,.878+row*.66,-2.423-row*.7),(.64+.21*sin(t*2.65)+.14*danger)*pass,0);
   if(post&&!G.spot.on&&!post.j.read){
     const n=post.p.clone().sub(G.spot.origin).applyQuaternion(G.spot.q.clone().invert());
     set(crew[4],'scan',n,pass*bell(post.d,3,41,7),1)
   }
   const j=teamJob(),load=rigJob(),hand=crew[2],tech=crew[3];
   const item=j?sortPick(j):alive().find(o=>!held(o)&&!sortSlot(o));
   if(item&&!held(item)&&item.p.z>.32&&G.courier?.o!==item){
     const show=j?.id?bell((t+j.id*2.37)%5.2,0,2.7,.56):danger;
     set(hand,'hold',item.p.clone().add(V(0,item.h+.14,0)),(j?.id ? .88 : .68)*show*pass,0)
   }
   if(!w.rig){
     if(load)set(tech,'tape',rigMount(load).add(V(0,.16,0)),(.55+.32*sin(t*2.8))*pass,1);
     else if(danger)set(tech,'brace',V(1.58,.74,-.14),danger*pass,1)
   }
   for(const c of crew)if(c.walking||c.loose||c.i===seat||held(c)||G.courier?.to===c.i||G.speaker===c.i&&t<G.spokeUntil)c.task=null
 }
 function look(c,person){
   const q=c.task;
   if(!q||!person.root.visible)return;
   let v=q.p.clone().sub(c.p).sub(V(0,.52,0));
   const h=person.head,amount=q.amount*(1-(c.attention||0));
   if(q.kind==='brace')return;
   const facing=c.i===2?PI:0;
   let swing=Math.atan2(-v.x,-v.z)-facing;
   swing=Math.atan2(sin(swing),cos(swing));
   if(q.kind==='tape'){
     const torso=swing*.43*amount;
     person.root.rotation.y+=torso;swing-=torso
   }
   const nod=clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),-.59,.44);
   h.rotation.x+=(nod-h.rotation.x)*amount;
   h.rotation.y+=(clamp(swing,-1.43,1.43)-h.rotation.y)*amount;
 }
 function pose(c,j,self){
   const q=c.task;
   if(!q||self||q.j!==j||mode!=='drive')return null;
   const a=q.amount,b=q.kind,p=q.p.clone(),dir=p.clone().sub(c.p).normalize();
   if(b==='book')return {kind:'point',amount:a,p,out:V(-.65,1,.31),tip:V(.46,-.14,-1),curl:.85,open:.28};
   if(b==='scan'){
     const f=p.sub(c.p).normalize(),s=f.clone().cross(up).normalize();
     p.copy(c.p).add(V(.25,.71,.04)).addScaledVector(f,.38).addScaledVector(s,.07);
     return {kind:'',amount:a,p,out:V(1,.41,0),tip:V(-.43,.24,-1),curl:.48,open:.22}
   }
   const r=b==='hold'?.72:b==='tape'?.64:.97;
   if(b!=='brace')p.lerp(c.p,.19).add(V(0,.018*sin(5*t),0));
   return {kind:b==='tape'?'point':'',amount:a*r,p,out:V(.2,1,.19),tip:dir,curl:b==='hold'?.17:b==='tape'?.92:.69,open:.1}
 }
 // Passing sodium light, dust and two small firefly swarms outside the truck.
 const dustGeo=new THREE.IcosahedronGeometry(1,0);
 const dust=new THREE.InstancedMesh(dustGeo,new THREE.MeshBasicMaterial({transparent:true,opacity:.126,depthWrite:false}),48);
 dust.frustumCulled=false;root.add(dust);
 const motes=new THREE.InstancedMesh(dustGeo,new THREE.MeshBasicMaterial({color:0xffe695,fog:true}),48);
 motes.frustumCulled=false;scene.add(motes);
 const node=new THREE.Object3D(),colour=new THREE.Color();
 const locs=[];
 let route=null;
 function sceneStep(){
   const s=G.s,steep=G.cliff&&road.isCliff(s),m=mode==='drive'&&G.speed>1.2&&!G.fall;
   // The highlight travels from the bonnet to the rear bed and never changes headlight range.
   const lamp=road.cabLamp?.()||0;
   cab.intensity=7.3+lamp*2.33+G.bounce*.56;
   back.intensity=8.66+lamp*2.6;
   cab.color.setHex(0xffd19e).lerp(colour.setHex(0xffa853),lamp*.49);
   back.color.setHex(0xffebc9).lerp(colour.setHex(0xffb66e),lamp*.55);
   const intensity=m?clamp01((G.speed-2.5)/12)*(steep?.75:G.drift?.9:.26):0;
   dust.visible=intensity>.02;
   if(dust.visible){
     dust.material.color.setHex(steep?0xb69b80:0x94b4cd);
     dust.material.opacity=.05+.109*intensity;
     const up=G.drift||steep?1:.51;
     for(let i=0;i<48;i++){
       const f=(.094*s+i*.73517)%1,side=i%2?-1:1;
       node.position.set(1.52*side+sin(i*4.12)*(.19+.42*f)+G.lat*f*.267,-.96+f*(.83+sin(i*3.7)*.27)*up,1.91+f*7.4);
       const r=.132+f*(.46+.25*cos(i))*intensity;
       node.scale.set(r*1.33,r*.77,r*1.62);node.rotation.set(i,f*1.3,i*.12);node.updateMatrix();dust.setMatrixAt(i,node.matrix)
     }
     dust.instanceMatrix.needsUpdate=true
   }
   if(route!==G){
     route=G;locs.length=0;
     for(let n=35;n<G.total-27;n+=21)for(let k=0;k<6;k++){
       const p=road.pose(n+k*1.23),x=(G.cliff?-1:k%2?1:-1)*(4.36+sin(n+k*4.13)*.67);
       locs.push({s:n,x:p.x+x*cos(p.yaw),y:p.y+1.24+.96*cos(n*k+7),z:p.z-x*sin(p.yaw),n:n*4.19+k*2.297})
     }
   }
   let count=0;
   for(const v of locs){
     if(Math.abs(v.s-s)>58)continue;
     const phase=v.n+time*.68;
     node.position.set(v.x+sin(phase*1.3)*.37,v.y+.34*cos(phase),v.z+.42*sin(phase));
     node.scale.setScalar(.0128+.0145*weight(.5+.5*sin(2.31*phase)));
     node.updateMatrix();motes.setMatrixAt(count++,node.matrix)
   }
   motes.count=count;motes.visible=!!count;motes.instanceMatrix.needsUpdate=true
 }
 return {look,pose,step,sceneStep}
})();
