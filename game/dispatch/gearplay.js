// 道具独立于货单，但仍参加同一个车斗的碰撞、橡皮手、递物和惯性模拟。
const kitPlay=(()=>{
 const T=THREE,ready=c=>c&&!c.dead,nowHeld=o=>hands.some(h=>h?.o===o);
 const fragile=o=>['soda','plant','vase'].includes(o.kind)&&!o.wrap&&!o.dead&&!o.check&&(!o.bruised||o.bruised<3);
 let cast=null,bop=null;
 const cordG=new T.CylinderGeometry(.012,.012,1,7),cordM=new T.MeshBasicMaterial({color:0xffae40});
 const line=new T.Mesh(cordG,cordM);line.visible=false;root.add(line);
 const carryShot=(o)=>o?.blast&&t<o.blast.at+.42;
 function retract(){
    if(cast){root.remove(cast.mesh);if(cast.by)cast.by.obj.visible=true;cast=null}
    line.visible=false
 }
 function clean(){retract();bop=null}
 function start(){clean()}
 function clearItem(o){
   if(cast?.by===o)retract();
   if(bop===o)bop=null;
   o.charging=false;o.blast=null;o.power=o.extend=0
 }
 function subjects(o){
    if(o.kind==='foam')return goods.filter(fragile);
    if(o.kind==='ring')return crew.filter(c=>c.i!==seat&&c.loose&&c.air);
    if(o.kind==='punch')return [thief,wildTarget(),...crew.filter(c=>c.i!==seat&&c.i!==0&&!c.loose),...alive().filter(a=>!sortProtected(a)&&!held(a))].filter(ready);
    return []
 }
 function traceKit(o,broad=false){
   const a=eye(),d=dir(),reach=o.kind==='punch'?4.9:o.kind==='ring'?8:5.6;
   let best=Infinity,target=null;
   for(const q of subjects(o)){
     const v=q.p.clone().sub(a),z=v.dot(d);
     if(z<.1||z>reach)continue;
     const err=v.addScaledVector(d,-z).length(),r=q.kind==='crew'?.46:q.kind==='goblin'?.45:q.r+.055;
     if(err>r+(broad?.22:.08))continue;
     const score=z+err*2-(q.kind==='goblin'&&err<.25?2:0);
     if(score<best){target=q;best=score}
   }
   return target
 }
 function aim(o,equipping=false){
    if(o.kind==='camera'){
      if(!equipping)rideAlbum.flip();return
    }
    const targets=subjects(o);
    let q=null;
    if(o.kind==='punch')q=targets.find(b=>b.kind==='goblin')||(!equipping?targets.find(b=>b.kind==='crew'):null);
    else if(targets.length){
      const k=equipping||o.aimed==null?-1:targets.indexOf(o.aimed);q=targets[(k+1)%targets.length]
    }
    if(q){aimAt(q.p);o.aimed=q;if(!equipping)note('对准了'+label(q)+' · '+outfit.list.find(a=>a.kind===o.kind).verb,1.68)}
    else if(!equipping)note(o.kind==='foam'?'只有没包好的汽水、瓷瓶和盆栽能加泡棉':o.kind==='ring'?(practice?'按 T 让队友试跳，再按住 F 收绳':'有人挂车外时，R 对准，按住 F 拉回'):'瞄准后按住 F，松开打出去',2)
 }
 function cushion(o){
    if(o.paddedUntil>t)return true;
    if(!o.wrap)return false;
    o.obj.remove(o.wrap);o.wrap=null;o.wear=0;o.paddedUntil=t+.43;
    o.v.multiplyScalar(.39);audio('cushion');
    const id=o.wrapper||names[0];
    event(id+'给'+label(o)+'裹的泡棉挡住了一撞',o.wrapBy??0);
    note(label(o)+'保住了 · 泡棉已撞开',1.9);
    G.supply.saved=(G.supply.saved||0)+1;return true
 }
 function coat(o){
   const q=traceKit(o);
   if(!q){aim(o,false);return}
   if(!outfit.countWrap()){outfit.stow(o,true);note('泡棉用光了，去货站补货');return}
   const wrap=q.wrap=kitArt.make('wrap');wrap.scale.set(q.r/.206,1,q.r/.206);
   if(q.kind==='plant')wrap.position.y=-.071;
   q.obj.add(wrap);q.wrapBy=seat;q.wrapper=names[seat];q.wear=0;
   G.supply.used++;audio('parcelWrap');event(names[seat]+'给'+label(q)+'包上了泡棉',seat);
   note('包好'+label(q)+'了 · 可以挡一次撞击'+(practice?'':'，余 '+outfit.countWrap()+' 卷'),2.1);
   if(!outfit.countWrap())outfit.stow(o,true)
 }
 function toss(o){
   if(cast)return;
   const q=traceKit(o,true);
   const mesh=kitArt.make('ring');root.add(mesh);mesh.position.copy(o.p);
   cast={by:o,owner:seat,person:q,at:t,origin:o.p.clone(),to:q?q.p.clone():eye().addScaledVector(dir(),5.2),mesh,mode:'out'};
   cast.dur=.21+cast.to.distanceTo(cast.origin)*.035;
   o.obj.visible=false;audio('slingKit')
 }
 function cord(){
   if(!cast){line.visible=false;return}
   const a=cast.by.p,b=cast.mesh.position;
   line.visible=true;line.position.copy(a).lerp(b,.5);
   const d=b.clone().sub(a);line.scale.y=Math.max(.02,d.length());
   if(d.length()>.005)line.quaternion.setFromUnitVectors(up,d.normalize())
 }
 function ringStep(dt){
   if(!cast)return;
   const c=cast,o=c.by,q=c.person,p=c.mesh.position;
   if(!nowHeld(o)||c.owner!==seat||crew[seat].loose||G.fall){retract();return}
   if(c.mode==='out'){
     const w=clamp((t-c.at)/c.dur,0,1);
     if(q?.air)c.to.lerp(q.p,Math.min(1,dt*27));
     p.copy(c.origin).lerp(c.to,w);p.y+=Math.sin(Math.PI*w)*.81;
     c.mesh.rotation.set(-1.41*w,.22,w*2*PI);
     if(w>=1){
       if(q?.air&&q.loose&&p.distanceTo(q.p)<1.17){
         c.mode='in';c.at=t;c.mesh.scale.setScalar(1.45);audio('receive');
         q.botRescue=false;q.rescuer=seat;q.lastPull=t;note('救生圈套住'+names[q.i]+'！按住 F 往回收',1.6)
       }else{c.mode='return';c.at=t;note('圈没套中 · 按 R 找落车的人',1.5)}
     }
   }else if(c.mode==='in'){
     if(!q.air||!q.loose){
       if(!q.air&&q.rescuer===seat&&!q.botRescue){
         event(names[seat]+'用抛绳圈接住了'+names[q.i],seat);
         G.supply.hauls=(G.supply.hauls||0)+1
       }
       c.mode='return';c.at=t
     }else{
       p.copy(q.p);p.y+=.12;c.mesh.rotation.set(-PI/2,.1,.09*Math.sin(t*10));
       if(keys.KeyF){
         c.at=t;
         if(!q.flight){
           const center=V(clamp(q.p.x*.18,-.82,.82),1.58,clamp(q.p.z*.34,-1.04,1.52));
           q.botRescue=false;q.lastPull=t;q.lastReel=t;q.rescuer=seat;
           pull(q,center,55,10.4,dt);
           crew[seat].sway=(crew[seat].sway||0)+clamp(q.p.x*.28,-.54,.54)*dt
         }
       }else if(t-c.at>1.4){c.mode='return';c.at=t;note('松绳太久 · 圈滑开了')}
     }
   }else{
     p.lerp(o.p,Math.min(1,dt*17));c.mesh.scale.lerp(V(1,1,1),dt*14);
     if(p.distanceTo(o.p)<.16||t-c.at>.34){retract();return}
   }
   cord()
 }
 function strike(o){
   if(!o.charging||!nowHeld(o))return;
   const k=clamp((t-o.chargeAt)/.66,0,1);
   o.charging=false;o.power=0;
   const a=o.p.clone(),end=eye().addScaledVector(dir(),4.8),q=traceKit(o);
   if(q)end.copy(q.p);
   o.blast={at:t,power:k,start:a,axis:end.sub(a).normalize(),length:1.05+k*2.65,by:seat,owner:names[seat],hit:false};
   audio('springKick')
 }
 function impact(s,q){
   const k=s.power,by=s.by;audio('springPop');
   if(q.kind==='crew'){
      const right=Math.abs(s.axis.x)>.22?Math.sign(s.axis.x):Math.sign(q.p.x)||1;
      q.boppedAt=t;q.boppedSide=right;q.boppedPower=k;
      q.lift=Math.max(q.lift||0,1.2+k*1.98);q.sway=(q.sway||0)+right*(.93+k*2.27);
      q.tugZ=s.axis.z*(.48+k*1.34);
      G.reaction={at:t,i:q.i,partner:by,kind:'carry'};
      event(s.owner+'一拳弹歪了'+names[q.i]+'的'+['帽子','绒帽','猫耳帽','耳机','头灯'][q.i],by);
      banter.call('bold',q.i);
      note(names[q.i]+'　「你胆子肥嘟嘟的！」',1.85);return
   }
   q.acted=t;q.actor=by;q.handler=s.owner;
   if(q.kind==='goblin'){
     q.grooveUntil=0;
     const out=q.wild?s.axis.clone():V(q.p.x*.63,.24,Math.max(1,.86*q.p.z)).normalize();
     q.v.copy(s.axis).lerp(out,.79).normalize().multiplyScalar(4.35+14.3*k);q.v.y+=1.4+k*2.24;
     event(s.owner+'用弹簧拳套击中'+label(q),by);
     G.supply.punches=(G.supply.punches||0)+1
   }else{
     q.v.addScaledVector(s.axis,1.81+k*6.7);q.v.y+=.8+k*1.5;
     if(k>.83&&q.kind==='plant')consign.bruise(q);
     if(k>.85&&['soda','vase'].includes(q.kind))lose(q,'撞碎');
     else note('打到了'+label(q)+'，小心货损！',1.35)
   }
 }
 function punchStep(o){
   if(o.charging)o.power=clamp((t-o.chargeAt)/.66,0,1);
   const s=o.blast;if(!s)return;
   const u=(t-s.at)/.42;
   if(u>=1){o.extend=0;o.blast=null;return}
   o.extend=s.length*(u<.39?Math.sin(u/.39*PI*.5):Math.pow((1-u)/.61,1.67));
   if(!s.hit&&u<.43){
     let best=Infinity,q=null;
     for(const b of subjects(o)){
       const v=b.p.clone().sub(o.p),d=v.dot(s.axis);
       if(d<-.18||d>o.extend+.435||d>best)continue;
       const reach=b.kind==='crew'?.46:b.kind==='goblin'?.56:b.r+.14;
       if(v.addScaledVector(s.axis,-d).length()<=reach){best=d;q=b}
     }
     if(q){s.hit=true;s.length=Math.min(s.length,Math.max(.135,best-.11));o.extend=Math.min(s.length,o.extend);impact(s,q)}
   }
 }
 function use(o){
    if(G.courier?.state==='offer'||G.drink||crew[seat].loose||G.gate||!seat&&G.speed>.15){note('先停稳或完成交接');return}
    if(o.kind==='foam')coat(o);
    if(o.kind==='ring')toss(o);
    if(o.kind==='camera'){
       if(rideAlbum.request()!==false)o.printAt=t
    }
    if(o.kind==='punch'&&!carryShot(o)){
       o.charging=true;o.chargeAt=t;bop=o;audio('windup')
    }
 }
 function released(code){
   if(code==='KeyF'&&bop){strike(bop);bop=null}
 }
 function stop(){
    if(bop){bop.charging=false;bop.power=0;bop=null}
    retract()
 }
 function step(dt){
   if(bop&&!nowHeld(bop))clearItem(bop);
   ringStep(dt);
   for(const o of outfit.world()){
     if(o.dead)continue;
     if(o.kind==='punch')punchStep(o);
     if(o.kind==='camera')o.print=o.printAt!=null?clamp((t-o.printAt)*2,0,1)*clamp((1.8-t+o.printAt)*2.5,0,1):0
   }
 }
 function view(){
    for(const o of outfit.world()){
      if(o.dead)continue;o.obj.position.copy(o.p);
      if(nowHeld(o)){
        const v=o.blast?.axis||dir(),right=v.clone().cross(up).normalize(),y=right.clone().cross(v).normalize();
        o.obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,y,v.clone().negate()));
        if(o.kind==='foam')o.obj.rotateY(.29);
        if(o.kind==='ring')o.obj.rotateY(.38)
      }
      kitArt.pose(o,time)
    }
 }
 function cue(o){
   const q=traceKit(o),x=q?label(q):'';
   const text=(s,k='F')=>'<kbd>'+k+'</kbd> '+s;
   if(o.kind==='foam')return q?text('包好'+x):text('找易碎货','R');
   if(o.kind==='camera')return text('拍照')+'　'+text(rideAlbum.selfie()?'切回抓拍':'自拍','R');
   if(o.kind==='ring')return cast?(cast.mode==='in'?text('收紧绳子','按住 F'):'正在抛收'):(q?text('套住'+x,'按住 F'):practice?text('模拟落车','T'):text('找落车同伴','R'));
   if(o.charging)return text('打出去 · '+Math.floor(100*o.power)+'%','松开 F');
   return text(x?'打'+x:'蓄力','按住 F')
 }
 function controls(o){
   const info=outfit.list.find(a=>a.kind===o.kind);
   const a=[o.kind==='camera'?(rideAlbum.selfie()?'F 合影　R 返回':'F 拍照　R 自拍'):info.verb,'6 递给同伴','Q 放下','退格 放回箱内'];
   if(o.kind==='camera'&&rideAlbum.count()>0)a[1]='P 相册 '+rideAlbum.count()+'/8';
   return a.map(s=>'<span>'+s.replace(/^(\S+) /,'<kbd>$1</kbd> ')+'</span>').join('')
 }
 function practiceHelp(o){
   const d=outfit.list.find(a=>a.kind===o.kind);
   return [d.name+' · 免费试用',
     o.kind==='ring'?'T 让队友试跳，R 瞄准，按住 F 收回':o.kind==='foam'?'R 换目标 · F 包住，撞一次试试':o.kind==='punch'?'G 叫来小偷，按住 F 蓄力后松手':'对准队友按 F 快拍，R 切自拍']
 }
 return {cue,controls,clean,start,step,view,clearItem,use,aim,released,cushion,stop,practiceHelp}
})();
