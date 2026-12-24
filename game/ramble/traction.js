// 车上和摊前共用的抓点、卷线和阻尼。受力在固定步长内求和，视图只取样。
const traction=(()=>{
 const tracks=new THREE.Group();root.add(tracks);
 const tags=[],pinGeo=new THREE.SphereGeometry(.012,6,4),hoop=new THREE.TorusGeometry(1,.023,4,36);
 const mass=o=>o.task?.kg||o.check?.kg||massList[types.indexOf(o.kind)]||({ring:6,punch:11,camera:4,foam:2,empty:1}[o.kind])||10;
 const valid=o=>o&&!o.dead&&(types.includes(o.kind)||o.kind==='empty'||o.stall!=null);
 function pin(h,i){
   if(!h||!valid(h.o))return;
   const o=h.o,a=eye(),d=dir(),p=a.clone().addScaledVector(d,o.p.clone().sub(a).dot(d)).sub(o.p);
   // 手指落在朝向自己的近侧，两个手掌分开。
   p.clampLength(0,o.r*.57).addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),(i?1:-1)*o.r*.34)
    .addScaledVector(d,-o.r*.72).clampLength(0,o.r);
   h.palm=p.applyQuaternion(o.obj.quaternion.clone().invert());h.spool=h.init||h.len;
   h.gripAt=o.p.clone().add(h.palm.clone().applyQuaternion(o.obj.quaternion));
   h.target=o.p.clone();h.force=0;h.side=i;h.owner=seat;
 }
 function tug(h,o,goal,i,dt,group=null){
   if(!valid(o)||!group&&(h.carry||G.drink?.o===o||G.courier?.o===o||o.check)){
     if(h.gripAt)h.gripAt=null;return false
   }
   if(!h.palm||!h.gripAt)pin(h,i);
   const fingers=group||hands,contacts=Math.max(1,fingers.reduce((n,v)=>n+(v?.o===o&&v.age>=v.reach?1:0),0));
   const weight=clamp(mass(o)/34,.08,1.25),rate=(group?13.6:12.2)-4.05*weight+Math.min(2,contacts-1)*2.05;
   h.spool=ease(h.spool,h.len,15.7,dt);
   const delta=h.palm.clone().applyQuaternion(o.obj.quaternion);
   h.gripAt.copy(o.p).add(delta);
   // 留一点抓点偏心，重心仍受重力。抓住两端时两人的力同权。
   const mark=goal.clone().addScaledVector(dir(),h.spool-h.len);
   mark.addScaledVector(delta,-.22);
   if(group)mark.y=Math.max(mark.y,G.bazaar?.q?-.92:.22);
   h.target.lerp(mark,1-Math.exp(-dt*31));
   const error=h.target.clone().sub(o.p),f=error.length(),lim=(group?46:50)+(1-weight)*35+Math.min(2,contacts-1)*14;
   h.force=ease(h.force,clamp(f*1.65,0,1),12,dt);
   const a=error.multiplyScalar(rate*rate).addScaledVector(o.v,-rate*(1.56+.09*contacts));
   a.clampLength(0,lim);
   o.v.addScaledVector(a,dt/contacts);
   if(group&&o._lift===t)o._hands++;else{o._lift=t;o._hands=1}
   const twist=delta.z*a.x-delta.x*a.z;
   o._omega=clamp((o._omega||0)+dt*twist*3.6/contacts,-3.4,3.4);
   o._recent=t;return true
 }
 function roadPose(list,dt){
   for(const o of list){
     if(o.dead||!Number.isFinite(o._recent)||!valid(o))continue;
     const rot=o.obj.rotation,hot=t-o._recent<dt*1.3;
     if(o.kind!=='melon'&&G.drink?.o!==o&&!o.check){
       rot.x=ease(rot.x,hot?clamp(o.v.z*.069,-.48,.48):0,10.6,dt);
       rot.y+=(o._omega||0)*dt;
     }
     o._omega=(o._omega||0)*Math.exp(-dt*(hot?5:10));
     if(!hot&&t-o._recent>1.1)o._recent=undefined
   }
 }
 function tag(n){
   if(tags[n])return tags[n];
   const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0x62f9d1,transparent:true,opacity:.85,depthWrite:false});
   const rim=new THREE.Mesh(hoop,mat);g.add(rim);
   const beads=Array.from({length:7},()=>{let b=new THREE.Mesh(pinGeo,mat);g.add(b);return b});tracks.add(g);return tags[n]={g,mat,rim,beads}
 }
 function view(list=hands){
   tags.forEach(b=>b.g.visible=false);
   for(let i=0;i<list.length;i++){
     const h=list[i];if(!h?.gripAt||!h.target||!valid(h.o)||h.age<h.reach||!Number.isFinite(h.o._recent))continue;
     const b=tag(i),o=h.o,stress=h.force||0,d=h.target.clone().sub(o.p),dist=d.length();
     b.g.visible=true;b.mat.color.setHex(i>=2?0xff9751:i===0?0x63ffcf:0x75d5ff);b.mat.color.lerp(new THREE.Color(0xffb244),stress*.69);
     b.mat.opacity=.55+stress*.35;b.rim.position.copy(h.gripAt);b.rim.scale.setScalar(.062+.015*Math.sin((t-h.reach)*10)+.023*stress);
     b.rim.quaternion.setFromUnitVectors(V(0,0,1),h.gripAt.clone().sub(o.p).normalize());
     for(let j=0;j<7;j++){
       const q=b.beads[j];q.visible=dist>o.r+.12;
       if(q.visible){const x=(j/7+t*1.52)%1;q.position.copy(o.p).addScaledVector(d,x);q.position.y-=.033*Math.sin(PI*x);q.scale.setScalar(.63+x*.83)}
     }
   }
 }
 function reset(){tags.forEach(b=>b.g.visible=false);let e=$('lineTension');if(e)e.hidden=true}
 function hud(){
   let el=$('lineTension');
   if(!el){el=document.createElement('div');el.id='lineTension';$('play').appendChild(el)}
   const h=hands.find(h=>h?.gripAt&&!h.carry&&!h.o?.dead);
   el.hidden=!h||pause||!!G.supply?.open;
   if(!el.hidden){el.style.setProperty('--line',Math.round(h.force*100)+'%');el.innerText=mass(h.o)+' kg  ·  '+h.len.toFixed(1)+' m'}
 }
 return {pin,tug,roadPose,view,reset,hud,mass}
})();
