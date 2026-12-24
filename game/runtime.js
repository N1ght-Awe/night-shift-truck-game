const cylinder=new THREE.CylinderGeometry(1,1,1,9),orb=new THREE.SphereGeometry(1,10,7),matCache={};
function piece(geo,c,parent=root){
 let o=new THREE.Mesh(geo,matCache[c]||(matCache[c]=new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true})));
 parent.add(o);return o
}
function between(o,p,q,r){o.position.copy(p).lerp(q,.5);let diff=q.clone().sub(p);o.scale.set(r,Math.max(.001,diff.length()),r);o.quaternion.setFromUnitVectors(up,diff.normalize())}
const limbs=colors.map((colour,i)=>[0,1].map(j=>armMotion.build(colour,i,j)));
// Soft grounding shadows for the truck, seats and loose parcels.
const shadowMap=(()=>{
 const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d');
 let g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(13,8,19,.88)');g.addColorStop(.45,'rgba(13,8,19,.61)');g.addColorStop(1,'rgba(13,8,19,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)
})();
const padGeo=new THREE.PlaneGeometry(1,1);
function shadow(parent,x,y,z,w,h,alpha){
 const mesh=new THREE.Mesh(padGeo,new THREE.MeshBasicMaterial({map:shadowMap,depthWrite:false,transparent:true,opacity:alpha}));
 mesh.rotation.x=-PI/2;mesh.position.set(x,y,z);mesh.scale.set(w,h,1);parent.add(mesh);return mesh
}
const chassisShade=new THREE.Group();scene.add(chassisShade);
shadow(chassisShade,0,.033,-.2,6,10,.92);
for(let x of [-1.44,1.44])for(let z of [-1.98,1.87])shadow(chassisShade,x,.036,z,1.74,2.2,.93);
for(let p of seats)shadow(root,p.x,.009,p.z,1.41,1.52,.72);
const itemShades=Array.from({length:9},()=>shadow(root,0,.006,0,1,1,.8));
// Small rear bed camera in the driver's mirror. Render at 9 Hz when facing forward.
const rearCam=new THREE.PerspectiveCamera(80,.71,.12,160),monitor=new THREE.WebGLRenderTarget(160,224);
monitor.texture.repeat.x=-1;monitor.texture.offset.x=1;
rearCam.position.set(0,2.95,-1.31);rearCam.rotation.set(-.616,PI,0,'YXZ');root.add(rearCam);
const mirror=new THREE.Mesh(new THREE.PlaneGeometry(.224,.32),new THREE.MeshBasicMaterial({map:monitor.texture}));
mirror.rotation.y=.53;mirror.position.set(-1.858,1.139,-2.755);root.add(mirror);
let rearUpdate=-1,backUpdate=-1;
const backCam=new THREE.PerspectiveCamera(65,2.16,.07,140),blind=new THREE.WebGLRenderTarget(480,222);
backCam.position.set(0,1.67,2.87);backCam.rotation.set(-.423,PI,0,'YXZ');root.add(backCam);
blind.texture.repeat.x=-1;blind.texture.offset.x=1;
const liveView=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blind.texture,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
liveView.renderOrder=220;liveView.frustumCulled=false;camera.add(liveView);liveView.visible=false;
function driverMirror(){
 mirror.visible=liveView.visible=false;
 if(time-rearUpdate>.11){
  renderer.setRenderTarget(monitor);renderer.render(scene,rearCam);renderer.setRenderTarget(null);rearUpdate=time
 }
 mirror.visible=true;
 if(G.reverse&&(!G.neutral||G.speed>.16)&&G.revView&&!G.fall&&!G.gate){
   if(time-backUpdate>.045){
     renderer.setRenderTarget(blind);renderer.render(scene,backCam);renderer.setRenderTarget(null);backUpdate=time
   }
   const k=.155*Math.tan(camera.fov*Math.PI/360),h=Math.min(.205,.64*camera.aspect/2.16);
   liveView.position.set(0,-k*(1-2*.101-h),-.155);liveView.scale.set(k*2*h*2.16,k*2*h,1);
   liveView.visible=true
 }
}
function bodies(){
 let active=mode==='drive';
 let cargo=[...alive(),thief];
 itemShades.forEach((s,k)=>{let o=cargo[k];s.visible=!!o&&!o.dead&&o.p.y>0&&Math.abs(o.p.x)<1.55&&Math.abs(o.p.z)<2.84;if(!s.visible)return;
 s.position.set(o.p.x,.008,o.p.z);s.material.opacity=.88/(1+Math.max(0,o.p.y-o.h)*2);let size=o.r*3.8;s.scale.set(size,size,1)});
 chassisShade.visible=!G.fall&&!G.edge?.level;
 chassisShade.position.set(root.position.x,0,root.position.z);chassisShade.rotation.y=root.rotation.y;
 truck.update(time,{speed:G.reverse?-G.speed:G.speed,steer:G.steer,wheelAngle:G.wheelAngle,gear:G.gear,pick:G.gate?.pick,stick:G.stick,reverse:G.reverse,neutral:G.neutral,clutch:G.clutch,engineOn:G.engineOn,rpm:G.rpm,parking:G.parking,shifting:G.shifting,roll:G.roll+G.edge.roll,braking:G.braking,hooked:!!(hands[0]?.o?.mooring||partnerIndex>=0&&partnerHands[0]?.o?.mooring),winchPull:G.winchPull||0,nav:{road,s:G.s,hazards:G.hazards,total:G.total,fork:G.fork},high:G.high,edge:G.edge,boost:G.drift,decor:meta.up.decor});
 for(let c of crew){
 let i=c.i,self=i===seat&&active,person=truck.people[i];
 person.root.visible=!self;person.head.visible=!(active&&crew[seat].walking&&!c.loose&&camera.position.distanceTo(c.p.clone().add(V(0,.52,0)))<.79);person.root.position.copy(c.p);person.root.position.y-=.9;
 person.root.rotation.y=c.loose?0:c.walking&&c.facing!=null?c.facing:i===2?PI:0;
 person.root.rotation.z=c.loose?clamp(-c.v.x*.07+Math.sin(t*6)*.17,-.8,.8):-G.roll*.88;
 if(!self&&!c.loose){
 if(active&&i===3&&seat===2&&dir().z<0)person.head.rotation.y=1.42+Math.sin(time*2)*.12;
 if(active&&i===3&&seat===0&&dir().z>0)person.head.rotation.y=.79+Math.sin(time*2)*.09;
 if(i===2&&thief&&!thief.dead)person.head.rotation.y=-.53;
 if(crew.some(x=>x.loose)&&i!==2)person.head.rotation.y=(i===0?-1:1)*1.25
 }
 if(active&&G.team&&!c.walking&&!c.loose&&!self&&!crew.some(o=>o.air&&o.loose)){
   if(i===4&&G.spot?.on){const d=G.spot.aim;person.head.rotation.y=clamp(Math.atan2(-d.x,-d.z),-1.4,1.4);person.head.rotation.x=clamp(Math.asin(d.y),-.89,.74)}
   if(i===1&&G.speaker===1&&t<G.spokeUntil)person.head.rotation.y=.93;
   if(i===3&&G.team.rig){const d=G.team.rig.o.p.clone().sub(c.p);person.head.rotation.y=clamp(Math.atan2(-d.x,-d.z),-1.39,1.39)}
 }
 if(G.speaker===i&&t<G.spokeUntil&&!c.loose)person.head.rotation.x+=Math.sin(t*21)*.17;
 ragPose(c,person);
 person.brows.rotation.z=0;
 workday.look(c,person);
 crewActions.facePose(c,person);
 banter.turn(c,person);pocket.turn(c,person);pocket.present(c,person,self);
 for(let j=0;j<2;j++)armMotion.paint(c,j,self,person)
 }
 banter.smoke(partnerIndex<0);toolsTray.draw();
 for(let b of [...goods,...shots,thief])if(b&&!b.dead&&G.drink?.o!==b)b.obj.position.copy(b.p);
 net.visible=G.shield>0;gun.visible=!!(active&&(practice||meta.up.gun)&&t<(G.shot||0)+.35&&G.shot>0);
}
function resize(){
 const w=innerWidth,h=innerHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2420000/(w*h))));
 renderer.setSize(w,h,false);camera.aspect=(duo?.5:1)*w/h;
 camera.clearViewOffset();
 if(mode!=='drive'){let small=w/h<=1.2;camera.setViewOffset(w,h,small&&mode==='home'?0:-Math.min(w*(small?.287:.202),360),small&&mode==='home'?-h*.027:0,w,h)}
 camera.updateProjectionMatrix();
}
let partnerIndex=-1,partnerHands=[];
function view(){
 let p=road.pose(G.s),a=p.yaw;
 root.position.set(p.x+Math.cos(a)*G.x,1.1+p.y+G.bounce*Math.sin(t*23)*.32,p.z-Math.sin(a)*G.x);
 root.rotation.set(0,a+G.ang,G.roll+G.bounce*Math.cos(t*24)*.25,'YXZ');
 const e=G.edge;
 root.rotation.z+=e.roll;root.rotation.x+=e.pitch;
 root.position.y-=Math.sin(e.roll)*.98+Math.abs(e.pitch)*.56;
 if(G.fall){
   const slip=G.fall*3.6;
   root.position.x-=slip*Math.cos(a);root.position.z+=slip*Math.sin(a);
   root.position.y-=G.fall*G.fall*5.8;root.rotation.z+=Math.min(1.7,G.fall*1.9)
 }
 root.rotation.x+=G.bounce*(G.pitchKick||1)*Math.sin(t*21)*.48;
 winchView();
 road.update(G.s,G.high,G.leg,G.x,G.ang,meta.up.lamp?2:G.high?1:0);
 spotView();sortView();rigView();crewActions.view();workday.sceneStep();
 scene.fog.density=mode!=='drive'||practice?.0155:G.high||meta.up.lamp?.018:seat===0?.041:.027;
 if(duo&&mode==='drive'){
   renderer.setScissorTest(true);renderer.setViewport(0,0,innerWidth/2,innerHeight);renderer.setScissor(0,0,innerWidth/2,innerHeight);
   partnerIndex=seat;partnerHands=hands;hands=[null,null];seat=0;
   scene.fog.density=G.high||meta.up.lamp?.018:.041;
   camera.position.copy(eye());
   const see=crewActions.driverLook()||banter.driverLook(),weight=Math.min(1,Math.abs(see));
   camera.rotation.set(-.14,see,0,'YXZ');camera.fov=82+(camera.aspect<.7?12:6)*weight;
   camera.position.addScaledVector(fwd.clone().applyQuaternion(camera.quaternion),-weight*(camera.aspect<.7?.395:.164));
   camera.updateProjectionMatrix();
   bodies();driverMirror();renderer.render(scene,camera);liveView.visible=false;mirror.visible=false;
   seat=partnerIndex;hands=partnerHands;partnerIndex=-1;
   scene.fog.density=G.high||meta.up.lamp?.018:.027;
   renderer.setViewport(innerWidth/2,0,innerWidth/2,innerHeight);renderer.setScissor(innerWidth/2,0,innerWidth/2,innerHeight)
 }
 if(mode==='drive'){
 camera.position.copy(eye());camera.position.y+=Math.sin(t*12)*G.speed*.00063;
 const c=crew[seat],wide=c.wide||0;
 camera.rotation.set(pitch,yaw,c.roll||0,'YXZ');camera.fov=78+Math.max(0,G.speed-16)*.35+wide*8.5+(duo?2.5:0);
 const greeting=G.salute;
 if((G.act||G.invite||c.wide>.05)&&seat!==0&&!c.loose&&!hands.some(Boolean)){
    const pullback=clamp(1.2-camera.aspect,0,.87)*(G.act?.to===0||G.invite?1:c.wide||0);
    camera.position.addScaledVector(dir(),-.431*pullback);camera.fov+=pullback*13
 }
 if(greeting?.slap&&!G.speed&&greeting.from===seat&&!hands.some(Boolean)){
   const u=t-greeting.at,w=Math.min(1,clamp(u/.27,0,1),clamp((1.25-u)/.41,0,1)),a=w*w*(3-2*w);
   camera.position.addScaledVector(dir(),-a*(camera.aspect<.7?.19:.082));
   camera.fov+=a*(camera.aspect<.7?9:3)
 }
 }else{
 let home=mode==='home',r=home?10.6:8.8,angle=(home?-2.49:.68)+Math.sin(time*.22)*.075;
 if(camera.aspect<1.45)r*=((home&&camera.aspect<=1.2)?1.08:1.39)/Math.max(.68,camera.aspect);
 // 货站两侧是实际建筑，窄窗口沿道路纵向后退，避免镜头退进屋内。
 const cx=clamp(r*Math.sin(angle),-5.94,5.82);
 camera.position.set(cx,home?3.15:5.2,(home?-1:1)*Math.sqrt(r*r-cx*cx));
 let v=V(0,home?.46:.44,home?-.35:.12).sub(camera.position);
 camera.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)),Math.atan2(-v.x,-v.z),0,'YXZ');camera.fov=home?44:47
 }
 camera.updateProjectionMatrix();bodies();
 const useMirror=mode==='drive'&&seat===0&&!crew[0].loose&&!crew[0].walking&&dir().z<-.3;
 mirror.visible=liveView.visible=false;
 if(useMirror)driverMirror();
 mirror.visible=useMirror;renderer.render(scene,camera);if(duo){renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)}
 if(mode==='drive')banter.capture();
}
function lock(){
 lookMode='free';if(document.pointerLockElement===canvas){lookMode='locked';return}
 try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
}
function unlock(){lookMode='free';if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{
 let before=lookMode;lookMode=document.pointerLockElement===canvas?'locked':'free';
 if(before==='locked'&&lookMode==='free'&&mode==='drive'&&!pause)pauseGame(true)
});
function pauseGame(show){
 if(mode!=='drive')return;pause=show;releaseButtons();keys={};
 if(show){banter.stop();pocket.cancel();if(G.team)G.team.tray=false;middleDrag=null;closeGate(true);unlock();props.engine(0,false);pausePanel()}else{$('modal').hidden=true;lock()}
}
const playing=()=>mode==='drive'&&!pause;
let middleDrag=null;
function turn(x,y){yaw-=x;pitch=clamp(pitch-y,-1.4,1.23)}
document.addEventListener('mousemove',e=>{
 if(!playing())return;
 if(G.act?.frame&&Math.abs(e.movementX)+Math.abs(e.movementY)>1)G.act.frame=null;
 if(middleDrag)middleDrag.travel+=Math.abs(e.movementX)+Math.abs(e.movementY);
 if(gateMouse(e.movementX,e.movementY)||banter.point(e.movementX,e.movementY))return;
 if(lookMode==='locked'||(e.buttons&4))turn(e.movementX*.00265,e.movementY*.00265);
 mouseX=e.clientX;mouseY=e.clientY
});
canvas.addEventListener('mousedown',e=>{
 if(!playing()||G.fall)return;e.preventDefault();
 if(G.act||G.actionWheel)banter.stop();if(G.team)G.team.tray=false;
 if(e.button===1){middleDrag={at:t,travel:0,owner:seat};return}
 if(G.gate&&!duo)return;
 if(lookMode!=='locked'&&e.button===0)lock();
 grab(e.button===0?0:1)
});
document.addEventListener('mouseup',e=>{
 if(e.button!==1){releaseButton(e.button===0?0:1);return}
 const md=middleDrag;middleDrag=null;
 if(md&&md.owner===seat&&md.travel<8&&t-md.at<.39&&playing())crewActions.raise()
});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(playing()){e.preventDefault();reel(e)}},{passive:false});
document.addEventListener('keydown',e=>{
 if(mode!=='drive')return;
 if(['Space','Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='KeyP'||e.code==='Escape'){pauseGame(!pause);return}
 if(pause||G.fall)return;keys[e.code]=true;
 if((e.code==='Enter'||e.code==='NumpadEnter')&&!practice&&!G.gate&&G.s>=G.total-5){
   if(inBay()&&G.speed<.05&&!unready()){finish();return}
   if(!G.radio||G.radio.until<t||G.radio.i===0||G.radio.done){note(bayHint(),1.7);return}
 }
 if((e.code==='Enter'||e.code==='NumpadEnter')&&G.invite&&crewActions.reply())return;
 if((e.code==='Enter'||e.code==='NumpadEnter')&&G.act&&banter.reply())return;
 if(typeof toolsTray!=='undefined'&&toolsTray.key(e.code))return;
 if(typeof pocket!=='undefined'&&pocket.key(e.code))return;
 if(e.code==='KeyT'&&!practice&&hands.some(h=>h?.o&&types.includes(h.o.kind)&&!h.buckle)){
   if(seat&&G.speed>5.5&&!G.edge.level&&!crew.some(c=>c.loose&&c.air)&&!crew[seat].loose&&!hands.some(h=>h?.o?.mooring)){
      const j=teamJob(),cargo=hands.find(h=>h?.o&&types.includes(h.o.kind)&&!h.buckle);
      teamSlow(j&&sortHand(j)?j:null,cargo.o.kind)
   }else if(!teamKey('KeyQ'))radioKey('KeyQ');
   return
 }
 if(transmission(e.code)||teamKey(e.code)||radioKey(e.code))return;
 if(typeof banter!=='undefined'&&banter.key(e.code,true))return;
 if(/^Digit[1-5]$/.test(e.code))switchTo(+e.code.slice(-1)-1);
 switch(e.code){
 case 'Digit6':case 'Numpad6':crewActions.raise();break;
 case 'KeyC':if(crew[seat].walking){yaw+=PI;break}if(seat===2&&dir().z>0){yaw=-.61;pitch=-.15}else if(seat===2){switchTo(seat,true)}else if(dir().z<0){yaw=PI+(seat===0?.58:seat===4||seat===3?-.58:0);pitch=-.15}else resetLook();break;
 case 'KeyR':recenter();teamLook();break;
 case 'KeyE':standOrSit();break;
 case 'KeyB':if(winchAction())break;if(crew[seat].walking)note('先按 E 坐上岗位');else ability();break;
 case 'KeyF':fire();break;
 case 'KeyH':if(crew[seat].walking){note('先靠近座位按 E 坐下');break}if(!practice){duo=!duo;document.body.className=duo?'drive duo':'drive';switchTo(duo?1:0);resize()}break;
 case 'KeyX':if(practice&&crew[seat].walking)returnToSeat(crew[seat]);if(!crew[seat].walking)launch(seat,true);else note('先靠近座位按 E 坐下');break;
 case 'KeyT':if(practice){
   if(crew[seat].loose){note('先抓车沿自救，再按 T 练救人');break}
   if(crew[seat].walking)returnToSeat(crew[seat]);
   if(seat!==2&&seat!==3&&!crew[2].loose)switchTo(2,true);
   launch(seat===3?2:3,true)
 }else if(trial&&G.cliff)ridgePractice();break;
 case 'KeyG':if(practice){if(crew[seat].walking)returnToSeat(crew[seat]);if(!crew[2].loose&&seat!==2)switchTo(2,true);spawnThief();}break;
 case 'KeyV':toggleMute();break;
 case 'Tab':if(practice){meta=saved?JSON.parse(JSON.stringify(saved)):fresh();enterMenu('market')}else pauseGame(true);break;
 }
});
document.addEventListener('keyup',e=>{keys[e.code]=false;if(playing()&&typeof banter!=='undefined')banter.key(e.code,false);if(e.code==='KeyG'&&playing())closeGate()});
window.addEventListener('blur',()=>{keys={};if(playing())pauseGame(true);else releaseButtons()});
window.addEventListener('resize',()=>{resize();if(!pause&&playing())hud();view()});
function tick(dt){
 if(pause)return;
 time+=dt;
 if(snackTime>0&&(snackTime-=dt)<=0)$('snack').className='';
 if(!playing())return;
 t+=dt;promptT-=dt;flashTime=Math.max(0,flashTime-dt);
 if(!G.fall)beforeStep();
 let c=crew[seat];
 if(c.offTruck&&keys.ArrowUp){note('同伴还在车外，等他靠近座位按 E 上车',1);keys.ArrowUp=false}
 if(!G.fall)walk(dt);
 if(c.walking)c.facing=yaw;
 drive(dt);if(G.fall){if(typeof pocket!=='undefined')pocket.cancel();if(typeof banter!=='undefined'&&G.act)banter.stop();return}platform(dt);physics(dt);teamStep(dt);
 for(let person of crew)ragTick(person,dt);
 if(typeof armMotion!=='undefined'){armMotion.step(dt);crewActions.stepMotion(dt);pocket.step();banter.tick();workday.step();toolsTray.step()}
}
let then=0,carry=0;
function frame(ts){
 let dt=then?Math.min(.125,(ts-then)*.001):0;then=ts;
 carry+=dt;while(carry>=1/90){tick(1/90);carry-=1/90}
 if(!pause){props.update(dt);if(playing()){focus=trace();hud();props.engine(G.speed,G.drift,G.rpm,G.throttle)}view()}
 requestAnimationFrame(frame)
}
enterMenu('home');requestAnimationFrame(frame);
