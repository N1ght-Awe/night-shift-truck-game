// Passengers can take another tool from the shared kit without changing bodies.
// Position, hands, name, and first-person camera stay with the actual player.
const toolsTray=(()=>{
 const T=THREE,lamp=0x77e8ea,ink=0x122e42,steel=0x506477,red=0xd85134,sand=0xffdf9a;
 const labels=['','路书','货钩','绳盘','探灯'],sig=['','map','box','hand','lamp'];
 const usage=['','B 报单　J / K / L 报路','B 找货　E 拾取入栏','R 找货　B 挂扣后滚轮收紧','转头照信封　B 开关灯'];
 const tray=document.createElement('div');tray.id='toolsTray';tray.hidden=true;$('play').append(tray);
 const sat=x=>clamp(x,0,1),ease=x=>sat(x)**2*(3-2*sat(x));
 const parts=[null],mat={};
 const assets=new T.Group();assets.visible=false;root.add(assets);
 for(let k=1;k<=4;k++){
    const group=new T.Group();parts.push(group);assets.add(group);
    const mesh=(g,c,x,y,z)=>{const m=mat[c]||=(c===lamp?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.64}));const a=new T.Mesh(g,m);group.add(a);a.position.set(x,y,z);return a};
    const block=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z),
      disc=(c,x,y,z,r,len)=>{const a=mesh(new T.CylinderGeometry(r,r,len,12),c,x,y,z);a.rotation.x=1.571;return a};
    if(k===1){
      block(0x157267,0,0,0,.27,.196,.024);
      for(let j of [-1,1]){
        block(0xffedc8,.064*j,0,.016,.118,.173,.017).rotation.y=.081*j;
        for(let l=0;l<4;l++)block(l===1?red:0x54888a,.065*j,.05-l*.034,.031,.066+((l+j+1)%2)*.022,.009,.004).rotation.z=.097*(l-2);
      }
      block(red,.025,-.088,.032,.016,.065,.005)
    }else if(k===2){
      block(ink,0,-.058,0,.056,.16,.057);block(sand,0,-.036,.023,.059,.052,.025);
      for(const j of [-1,1]){
        block(steel,j*.057,.045,0,.034,.164,.043).rotation.z=-j*.67;
        block(0xff9145,j*.103,.115,.001,.043,.076,.047).rotation.z=j*.38
      }
      disc(ink,0,0,0,.042,.074);disc(lamp,0,0,.04,.018,.01)
    }else if(k===3){
      block(ink,0,-.073,0,.065,.145,.062);
      disc(steel,0,.046,-.04,.104,.035);disc(0xffbb44,0,.046,0,.092,.079);
      for(let j=0;j<3;j++)disc(j===1?red:sand,0,.046,-.022+j*.022,.095,.006);
      disc(ink,0,.046,.047,.106,.02);disc(0xffc244,0,.046,.062,.078,.012);
      disc(steel,0,.046,.079,.037,.024);block(ink,.038,.044,.102,.105,.018,.013);disc(ink,.09,.046,.115,.018,.034)
    }else{
      block(steel,0,-.056,.027,.064,.17,.073);block(0xffdb78,0,-.028,.067,.039,.042,.017);
      disc(ink,0,.043,-.019,.066,.217);disc(0xf39d3b,0,.043,.093,.069,.025);
      disc(steel,0,.043,.112,.046,.015);disc(sand,0,.043,-.114,.091,.066);
      disc(ink,0,.043,-.154,.084,.027);disc(lamp,0,.043,-.17,.063,.009)
    }
 }
 function clear(){
   const w=G.team;if(!w)return;
   if(w.kit?.role===3&&w.rig?.owner===w.kit.i)w.rig=null;
   w.kit=null;w.tray=false;tray.hidden=true;assets.visible=false;
   $('play').classList.remove('kitOpen')
 }
 function take(role){
   const w=G.team;w.tray=false;
   if(G.drink||hands.some(h=>h?.latched||h?.o?.mooring||h?.o?.kind==='crew')){note('稳住手里的绳子，再换工具');return}
   const old=duty();if(old===role)return;
   if(w.rig&&(w.rig.owner===seat||role===3))w.rig=null;
   const k=w.kit=role===seat?null:{i:seat,role,at:t};
   if(!hands.some(Boolean)&&role!==1){
     if(role===4){yaw=0;pitch=.017}
     if(role===2||role===3)teamLook()
   }
   if(role===4)G.spot.used=G.spot.on=true;
   if(role===1&&!hands.some(Boolean)){yaw=0;pitch=-.19}
   if(k){
     G.reaction={i:role,at:t,partner:seat,kind:'borrow'};
     if(!G.log.some(e=>e.tool===role&&e.who===seat))G.log.push({who:seat,msg:names[seat]+'接过了'+labels[role],t,tool:role})
   }
   note((k?'已借':'换回')+labels[role]+' · '+usage[role],2.65);audio('receive')
 }
 function key(code){
   const w=G.team;if(!w||practice||!seat||crew[seat].walking||crew[seat].loose||G.gate||G.fall)return false;
   if(code==='Tab'){
     if(G.drink||G.courier?.state==='offer'){note('先把手上的事做完');return true}
     if(G.act||G.actionWheel)banter.stop();
     w.tray=!w.tray;audio('click');return true
   }
   if(!w.tray)return false;
   if(/^Digit[2-5]$/.test(code)){take(+code.slice(-1)-1);return true}
   if(code==='KeyQ'){w.tray=false;return true}
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','Enter','KeyO'].includes(code))return false;
   w.tray=false;return false
 }
 function step(){
   const w=G.team;if(!w)return;
   if((w.kit||w.tray)&&(!seat||crew[seat].loose||crew[seat].walking||G.fall)){clear();return}
   if(G.gate||crew.some(c=>c.loose&&c.air))w.tray=false
 }
 function hud(){
   const w=G.team,show=!!(w?.tray&&!practice&&!G.fall&&!pause&&seat);
   tray.hidden=!show;$('play').classList.toggle('kitOpen',show);
   if(!show)return;
   const id=seat+'-'+duty();
   if(tray.dataset.job===id)return;
   tray.dataset.job=id;
   tray.innerHTML='<header>'+avatar(seat)+'<b>'+names[seat]+'的随车工具</b><span>人留原位</span></header>'+
    labels.map((title,i)=>!i?'':'<div class="'+(i===duty()?'selected':'')+'" style="--color:'+css(i)+'"><kbd>'+(i+1)+'</kbd>'+icon(sig[i])+'<section><b>'+title+(i===duty()?' · 使用中':'')+'</b><small>'+usage[i]+'</small></section></div>').join('')+
    '<footer>按 2–5 拿工具　·　Tab 收起　·　行车继续</footer>'
 }
 function visible(){
   return mode==='drive'&&G.team?.kit&&!G.act&&!G.salute&&!G.invite&&!G.drink&&!G.courier&&!G.team.tray&&!crew.some(c=>c.air)&&!G.edge.level
 }
 function pose(c,j,self){
   if(!visible())return;
   const k=G.team.kit,age=t-k.at,receiver=crew[k.i],heldHands=partnerIndex===k.i?partnerHands:hands;
   if(heldHands[0])return;
   if(c.i===k.i&&!j){
     const f=self?fwd.clone().applyQuaternion(camera.quaternion):dir(),r=f.clone().cross(up).normalize(),h=r.clone().cross(f).normalize();
     const w=self?clamp(.34*camera.aspect,.16,.438):.35;
     const o=self?camera.position:receiver.p.clone().addScaledVector(up,.48);
     const p=o.clone().addScaledVector(f,.609).addScaledVector(h,self?-.39:-.36).addScaledVector(r,-w);
     p.y+=.072*Math.sin(Math.PI*sat(age/.68));
     return {kind:'grip',amount:ease(age/.26),out:r.clone().multiplyScalar(-1).addScaledVector(h,.56),tip:f.clone().addScaledVector(h,.48),p,curl:.88,open:.02}
   }
   if(c.i===k.role&&j&&age<.83&&!c.loose&&!c.walking){
     const v=receiver.p.clone().sub(c.p).normalize();
     const p=c.p.clone().lerp(receiver.p,.39).addScaledVector(up,.21);
     return {kind:'wave',amount:ease(age/.22)*(1-ease((age-.36)/.47)),out:v.clone().negate(),tip:up.clone().addScaledVector(v,.27),p,curl:.11,open:.57}
   }
 }
 function draw(){
   assets.visible=false;
   if(!visible())return;
   const k=G.team.kit,m=parts[k.role],age=t-k.at;
   if((partnerIndex===k.i?partnerHands:hands)[0])return;
   assets.visible=true;
   for(const p of parts)if(p)p.visible=p===m;
   const f=dir(),r=f.clone().cross(up).normalize(),y=r.clone().cross(f).normalize(),p=limbs[k.i][0].tip;
   const a=ease((age-.107)/.435);
   m.position.copy(p).addScaledVector(y,.092).addScaledVector(r,.034);
   if(a<1)m.position.lerp(limbs[k.role][1].tip,1-a).addScaledVector(up,.125*Math.sin(Math.PI*a));
   m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,y,f.clone().negate()));
   m.rotateY(.32+(1-a)*.71);m.rotateZ(.13);m.rotateX(k.role===1?-.46:-.12);
   m.scale.setScalar(.82*ease(age/.143))
 }
 return {clear,key,hud,pose,step,draw,labels}
})();
