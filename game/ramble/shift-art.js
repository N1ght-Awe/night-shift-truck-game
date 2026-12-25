// 货架、院子和邮圈共用有限的低模几何体。实例能拆掉，几何和纯色材质不随每趟重建。
const shiftArt=(()=>{
 const T=THREE,cache=new Map(),unit=V(0,1,0);
 const boxGeo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1),bar=new T.CylinderGeometry(1,1,1,8);
 const cones=new T.ConeGeometry(1,1,7);
 function mat(c,lit=false){
    const key=c+(lit?0x1000000:0);
    if(!cache.has(key))cache.set(key,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.72,emissive:c,emissiveIntensity:.24}));
    return cache.get(key)
 }
 function group(parent,x=0,y=0,z=0){
    const f=new T.Group();parent.add(f);f.position.set(x,y,z);return f
 }
 function shape(parent,geo,w,h,d,c,x,y,z,lit){
    const v=new T.Mesh(geo,mat(c,lit));v.scale.set(w,h,d);v.position.set(x,y,z);parent.add(v);return v
 }
 const box=(p,w,h,d,c,x=0,y=0,z=0,lit=false)=>shape(p,boxGeo,w,h,d,c,x,y,z,lit);
 const ball=(p,w,h,d,c,x=0,y=0,z=0,lit=false)=>shape(p,orb,w,h,d,c,x,y,z,lit);
 const cone=(p,w,h,d,c,x=0,y=0,z=0,lit=false)=>shape(p,cones,w,h,d,c,x,y,z,lit);
 const hoop=(p,radius,thick,c,x=0,y=0,z=0,lit=false)=>{
    const key='hoop'+Math.round(thick/radius*1000);
    if(!cache.has(key))cache.set(key,new T.TorusGeometry(1,thick/radius,7,40));
    return shape(p,cache.get(key),radius,radius,radius,c,x,y,z,lit)
 };
 function line(o,a,b,r=.023){
    const axis=b.clone().sub(a);
    o.scale.set(r,Math.max(.0001,axis.length()),r);o.position.lerpVectors(a,b,.5);
    if(axis.lengthSq()>1e-8)o.quaternion.setFromUnitVectors(unit,axis.normalize());
    return o
 }
 const rod=(p,a,b,r,c,lit=false)=>line(shape(p,bar,1,1,1,c,0,0,0,lit),a,b,r);
 function crate(p,c=0xf7a953,w=.49){
   const g=group(p);g.scale.setScalar(w/.49);
   box(g,.48,.365,.4,c);box(g,.5,.073,.42,c,0,.156);
   for(const d of [-1,1]){
     box(g,.044,.4,.435,0x714b39,.162*d,.005);
     box(g,.063,.06,.017,0xf5d093,.162*d,.065,.226)
   }
   box(g,.183,.094,.019,0xffedc2,0,-.021,.208);
   for(let j=0;j<4;j++)box(g,.014,.06,.009,0x2a2c41,-.056+.03*j,-.021,.221);
   box(g,.20,.01,.14,0xffeecf,0,.195,.04);box(g,.062,.014,.087,0xe75933,.051,.197,.045);
   return g
 }
 function tag(parent,text,w,h,c,ink='#fff1bf'){
    const key='sign:'+text+c+ink;
    if(!cache.has(key)){
      const image=document.createElement('canvas');image.width=512;image.height=132;
      const ctx=image.getContext('2d');
      ctx.fillStyle=c;ctx.fillRect(0,0,512,132);ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeRect(10,10,492,112);
      ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 74px "Microsoft YaHei",sans-serif';ctx.fillText(text,256,68,452);
      const tx=new T.CanvasTexture(image);tx.colorSpace=T.SRGBColorSpace;
      cache.set(key,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}))
    }
    if(!cache.has('plane'))cache.set('plane',new T.PlaneGeometry());
    const sign=new T.Mesh(cache.get('plane'),cache.get(key));sign.scale.set(w,h,1);parent.add(sign);return sign
 }
 let locker,spool,trails=[],cartop=null;
 function makeLocker(){
    const g=group(root),black=0x1f3446,gold=0xffc159;
    for(const x of [-1,1])for(const z of [-1,1]){
       box(g,.048,.69,.048,black,x*.315,0,z*.315);
       for(const y of [-1,1])box(g,.096,.105,.096,gold,.315*x,.315*y,.315*z)
    }
    for(const y of [-.313,.313])for(const u of [-.315,.315]){
       box(g,.636,.05,.045,black,0,y,u);box(g,.045,.05,.636,black,u,y,0)
    }
    box(g,.186,.111,.068,gold,0,.322,.325);box(g,.04,.079,.076,black,0,.322,.325);
    return g
 }
 function makeSpool(){
    const g=group(root);
    for(const z of [-.025,.025])hoop(g,.106,.036,0xf2ad43,0,0,z);
    hoop(g,.081,.013,0xfff2c2);box(g,.19,.023,.091,0xffce6a,.121,-.101,0);return g
 }
 function flag(){
    const g=group(root);
    box(g,.21,.015,.02,0x273145,0,0,0);
    const meter=box(g,.19,.019,.022,0xf8734b,0,.004,.001,true);
    for(const side of [-1,1]){
       const m=box(g,.058,.15,.023,0xffc052,.035*side,.106,0);
       m.rotation.z=side*.75
    }
    g.userData.meter=meter;
    return g
 }
 function rack(){
    const g=group(root);
    for(const x of [-1.56,1.56]){
       box(g,.08,.14,3.62,0x345169,x,.7,1.12);
       for(let k=0;k<6;k++)box(g,.087,.071,.23,0xffd168,x,.72,-.48+.63*k,true);
       for(const z of [-.47,1.25,2.76])box(g,.082,.38,.083,0x254353,x,.55,z)
    }
    box(g,3.18,.141,.095,0x366577,0,.708,2.825);
    for(let i=0;i<9;i++)box(g,.195,.06,.109,i%2?0xffb645:0xfff1d0,(i-4)*.322,.714,2.83,true).rotation.z=.08;
    return g
 }
 function hide(){
    for(const m of [locker,spool,cartop,...trails])if(m)m.visible=false
 }
 function draw(s){
    hide();
    if(meta.up.hauler){cartop??=rack();cartop.visible=true}
    if(s.locker&&!s.locker.o.dead){
       const o=s.locker.o;locker??=makeLocker();locker.visible=true;
       locker.position.copy(o.p);locker.scale.set(o.r*3.75,o.h*3.38,o.r*3.75)
    }
    let count=0;
    for(const b of s.records){
       const o=b.o;if(o.dead||!b.torn&&!(b.patched&&t-b.lastPatched<5))continue;
       const m=trails[count]??=flag();count++;
       m.visible=true;m.position.copy(o.p);m.position.y+=o.h+.095+.014*Math.sin(time*3);
       m.rotation.y=Math.atan2(crew[seat].p.x-o.p.x,crew[seat].p.z-o.p.z);
       m.userData.meter.scale.x=.198*b.quality/100;
       m.userData.meter.material=mat(b.torn?0xff8253:0x4ce6ba,true)
    }
    const a=s.care;
    if(!a)return;
    const turn=a.value*PI*4;
    spool??=makeSpool();spool.visible=true;
    spool.position.copy(spoolAt(a));spool.rotation.set(PI*.5,0,turn)
 }
 function spoolAt(a){
   const o=a.b.o,r=o.r+.113,angle=a.value*PI*4;
   return o.p.clone().add(V(r*Math.sin(angle),o.h*.44,r*Math.cos(angle)))
 }
 // 使用同一套有弹性的袖筒。玩家握着货或正在摔倒时，优先原本的手部约束。
 function hand(c,j){
   if(mode!=='drive'||G.bazaar||c.loose||c.air||G.fall||j!==1)return null;
   const player=names[c.i],s=G.shift,launch=G.miles?.launch;
   const age=launch?t-launch.at:-1;
   const start=c.p.clone().add(V(0,c.walking?.59:.35,0));
   if(age>=0&&age<.51&&launch.by===player){
      const forward=launch.dir,side=forward.clone().cross(up).normalize();
      const follow=Math.sin(Math.min(1,age/.24)*PI*.5);
      const power=Math.min(1,Math.max(0,(.51-age)/.33));
      const p=start.addScaledVector(forward,.52+.97*follow).addScaledVector(side,.32-.17*follow);
      p.y+=.28-.34*follow;
      return {kind:'wave',amount:power,p,out:forward,tip:up.clone().addScaledVector(forward,.45),curl:.04,open:.94,beat:power}
   }
   if(!s)return null;
   let p,amount=1;
   const a=s.care,h=s.job?.scan;
   if(a&&a.by===player){p=spoolAt(a);amount=clamp(.14+6*a.value,0,1)}
   else if(h&&h.by===player){p=s.job.b.o.p.clone();p.y+=.35+.08*Math.sin(t*9);amount=clamp(h.p*7,0,1)}
   else if(s.weather?.progress>0&&(s.linked?s.weather.repairer===player:c.i===seat)){
      p=V(.09*Math.sin(t*16),.68,-3.76);amount=clamp(s.weather.progress*7,0,1)
   }else return null;
   const tip=p.clone().sub(start).normalize();
   return {kind:'grip',amount,p,out:V(.07,-1,-.06),tip,curl:.76,open:.08,beat:.15}
 }
 return {group,box,ball,cone,hoop,mat,line,rod,crate,tag,draw,hide,hand}
})();
