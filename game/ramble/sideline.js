// 途中带上的东西占据护栏上的实物座架，不占普通八格货位。
// 托运猫、顺风乘客与放风筝共用车身的实际惯性和颠簸。
const sideline=(()=>{
 let ride=null,flier=null,propsRoot=null,palette=[],shapes=[],windRoot=null;
 const g=(p,x=0,y=0,z=0)=>{let q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q};
 const actorName=r=>r.theme==='kiln'?'陶猫':r.theme==='cedar'?'木雕猫':r.theme==='stars'?'阿闪':'绿豆';
 function material(c,basic=false){
   let k=c+'_'+basic;
   return palette[k]??=(basic?new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}):new THREE.MeshStandardMaterial({color:c,roughness:.76,flatShading:true,side:THREE.DoubleSide}))
 }
 function shape(o){shapes.push(o);return o}
 function box(p,x,y,z,w,h,d,c,basic=false){
   let q=new THREE.Mesh(shapes[0],material(c,basic));q.position.set(x,y,z);q.scale.set(w,h,d);p.add(q);return q
 }
 function start(){
   if(propsRoot)return;
   propsRoot=g(root);windRoot=g(scene);shape(new THREE.BoxGeometry());shape(new THREE.CylinderGeometry(1,1,1,6))
 }
 function actor(stop){
   start();const isCat=stop.kind==='cat',at=V(isCat?-1.493:1.477,.744,isCat?1.01:1.736);
   const nest=g(propsRoot,at.x,at.y,at.z);
   box(nest,0,-.045,0,.647,.13,.559,0x212e3c);box(nest,0,.027,0,.64,.062,.54,isCat?0xbd4430:0x0d837a);
   for(let i of [-1,1]){
     box(nest,0,.062,.248*i,.676,.066,.056,0xffb64b);
     box(nest,0,-.178,.221*i,.206,.296,.056,0x243a47);
   }
   const model=guestArt.make(stop.theme);propsRoot.add(model);
   const base=at.clone().add(V(0,.366,0));
   ride={kind:'ride',theme:stop.theme,stop,base,p:base.clone(),v:V(),r:.315,h:.362,obj:model,dead:false,cat:isCat,
       air:false,near:0,age:0,rail:0,a:0,lift:0,damage:0,trust:0,saved:0,jump:0,need:0,touch:null,sway:0,praised:0,heldTime:0,cried:0};
   model.position.copy(at);ride.praised=t+2;ride.strap=box(propsRoot,0,0,0,1,1,1,0xffce58);ride.strap.visible=false
 }
 function blade(p,verts,c){
   const geo=shape(new THREE.BufferGeometry());
   geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
   const q=new THREE.Mesh(geo,material(c,true));p.add(q);return q
 }
 function pole(p,c){const o=new THREE.Mesh(shapes[1],material(c,true));p.add(o);return o}
 function stick(o,a,b,r){
   const d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,d.length(),r);
   if(d.lengthSq()>1e-7)o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
 }
 function launch(stop){
   start();
   const model=g(propsRoot),swallow=stop.theme==='kites',ink=swallow?0x131f48:0x28446f,c=swallow?0xf66b44:0x60e5d7;
   const parts=[],tail=[];
   for(let d of [-1,1]){
     const wing=g(model);
     blade(wing,[0,.67,0, 1.14*d,.3,.245, 0,-.19,0],d<0?0xffcd55:c);
     blade(wing,[1.14*d,.3,.245, .62*d,-.19,.22, 0,-.19,0],ink);
     blade(wing,[0,-.19,0,.59*d,-.994,.17,.48*d,-.07,.121],c);
     blade(wing,[.13*d,.296,.109,.683*d,.332,.234,.221*d,.079,.113],ink);
     box(wing,d*.225,.25,.153,.103,.084,.036,0xfff3b0,true);
     parts.push({o:wing,d});tail.push({d,parts:Array.from({length:6},(_,i)=>pole(propsRoot,i%2?c:0xffda61))});
   }
   const line=Array.from({length:8},()=>pole(propsRoot,0xffecbd)),eyelet=V(-1.48,.86,2.56);
   box(propsRoot,eyelet.x,.745,eyelet.z,.14,.38,.15,0xb15532);
   const next=G.travel.stops.find(s=>s.s>stop.s)?.s||G.total,span=next-stop.s;
   let rng=seedCode*7+stop.id;
   const ringGeo=shape(new THREE.TorusGeometry(1.62,.072,6,44)),dashGeo=shape(new THREE.TorusGeometry(1.78,.034,5,41));
   const hoops=Array.from({length:6},(_,i)=>{
     const s=Math.round(stop.s+65+(span-121)*i/5);
     const position=road.pose(s),pivot=g(windRoot,position.x,1.1+(position.y||0),position.z);
     pivot.rotation.y=position.yaw;
     rng=(Math.imul(rng,1664525)+1013904223)>>>0;
     const x=(i%2?1:-1)*((G.cliff?1.18:1.72)+(rng%100)/157),o=g(pivot,x,3.913,0);
     const hoop=new THREE.Mesh(ringGeo,material(0xffb13f,true));o.add(hoop);
     const light=new THREE.Mesh(dashGeo,material(0xffefa0,true));o.add(light);
     const things=g(o);for(let k=0;k<10;k++){
       const b=box(things,1.81*Math.sin(k*PI*.2),1.81*Math.cos(k*PI*.2),0,.175,.17,.117,k%2?0xffb64c:0xffeeba,true);b.rotation.z=-k*PI*.2
     }
     for(const sign of [-1,1])box(o,sign*.83,-1.81,.046,.12,.59,.048,sign<0?0xf45b2d:0x38c9bf,true);
     return {s,x,pivot,o,hoop,things,done:false,ok:false}
   });
   flier={theme:stop.theme,model,stop,parts,tail,line,eyelet,p:eyelet.clone(),x:0,trim:0,dx:0,rise:0,hoops,points:0,which:0,player:seat,hit:0,turn:0}
 }
 function begin(q){if(q.kind==='kite')launch(q);else actor(q)}
 function reset(){
   if(ride)guestArt.clear(ride.obj);
   propsRoot?.removeFromParent();windRoot?.removeFromParent();
   for(const q of Object.values(palette))q.dispose();
   for(const shape of shapes)shape.dispose();
   palette=[];shapes=[];propsRoot=windRoot=null;flier=ride=null
 }
 const brace=()=>hands.find(h=>h?.berth&&h.o===ride);
 const permitted=()=>ride&&!ride.dead&&!G.fall&&!G.gate&&!G.act&&!G.supply?.open&&!G.edge.level&&!crew.some(c=>c.air||c.loose)&&seat>0&&(!duo||seat!==0);
 function grip(i,help=false){
   if(!permitted()||hands[i]||brace()||autoGrab)return false;
   const o=ride,delta=o.p.clone().sub(eye()),len=delta.length(),depth=delta.dot(dir());
   if(!help&&(depth<=.083||delta.addScaledVector(dir(),-depth).length()>.34))return false;
   if(help)aimAt(o.p);
   hands[i]={o,len,init:len,age:0,dist:len,reach:.096+.018*len,berth:true,by:seat,help};
   audio('grab');return true
 }
 function drop(i){
   const h=hands[i];if(!h?.berth)return false;
   hands[i]=null;audio('release');return true
 }
 function key(code){
   if(code!=='Backspace'||!permitted()||outfit.heldKit()||hands.every(Boolean))return false;
   return grip(hands[0]?1:0,true)
 }
 function incident(r,speed){
   const title=actorName(r);r.damage=Math.min(3,r.damage+1);r.cool=t+.96;r.shake=1;
   audio('bump');r.cried=t+1.44;
   if(r.cat){
     event(names[0]+'把'+title+'颠出第 '+r.damage+' 道裂缝',0);
     note(title+'又磕了一下！乘客按住退格键托住',2.5)
   }else{
     r.rail=1;r.v.x+=.39;r.need=t+7.6;r.grace=.85;
     event(title+'滑到车外了，紧抓着行李带！',0);note('有旅客挂在右车栏！乘客按住退格键救人',2.2)
   }
 }
 function cargo(dt,r){
   if(!r||r.dead)return;
   r.age+=dt;const h=brace();
   if(h&&(h.help&&!keys.Backspace||crew[seat].loose||crew[seat].air))drop(hands.indexOf(h));
   const hand=brace(),on=hand&&hand.age>=hand.reach;
   if(hand){hand.dist=eye().distanceTo(r.p);if(hand.help)aimAt(r.p)}
   if(on){
     r.heldTime+=dt;
     if(!r.touch||r.touch!==seat){r.touch=seat;audio('wind')}
   }else r.touch=null;
   const base=r.base,sign=r.cat?-1:1,oldLift=r.lift;
   const jerk=(Math.abs(G.ax||0)*.032+Math.abs(G.roll)*1.38+Math.abs(G.sideSlip)*1.7);
   const v=G.speed,wind=clamp(v*.06,0,1);
   const magnitude=(G.bounce||0)*(1+wind*.71)+Math.max(0,jerk-.29);
   r.lift=ease(r.lift,magnitude,11,dt);
   r.shake=Math.max(0,(r.shake||0)-dt*2.47);
   r.sway=ease(r.sway,clamp(-(G.ax||0)*.055+Math.sin(t*6.1)*wind*.12,-1,1),9,dt);
   if((r.cool||0)<t&&oldLift<r.lift&&magnitude>.24&&v>3.52&&r.rail===0){
     r.cool=t+1.27;
     const jump=1.64+Math.min(4.31,magnitude*3.33);
     if(!on){r.v.y+=jump;r.v.x+=clamp(r.sway*1.43+sign*.35,-2.45,2.45);r.hit=jump;r.strike=t}
     else{
       const who=names[seat];r.praised=t+1.42;r.saved++;
       if(r.saved<=3)event(who+'一手护住'+actorName(r),seat)
     }
   }
   if(r.rail>.001){
     const grab=on?1.3:0;
     r.rail=clamp(r.rail-dt*grab,0,1);
     const goal=base.clone().add(V(r.rail*.58,-r.rail*(.94+.122*Math.sin(t*6)),Math.sin(t*8)*.13*r.rail));
     r.p.lerp(goal,1-Math.exp(-dt*8));r.v.set(0,0,0);
     if(r.rail<=.001){
       r.rail=0;r.saved++;r.praised=t+2.1;r.cool=t+2;
       event(names[seat]+'把搭便车的'+actorName(r)+'拽回来了',seat);audio('rescue');note(actorName(r)+'抓牢了！还给你留了小费',2)
     }else if(t>r.need&&!on){
       r.rail=0;r.dead=true;r.obj.visible=r.strap.visible=false;
       event(actorName(r)+'跳下车，在下一站等车去了',0);note(actorName(r)+'半路下了车，拿不到车费',1.78)
     }
   }else{
     const goal=base.clone();goal.y+=on?.035:0;
     const force=goal.sub(r.p);force.y=on?force.y:0;
     r.v.addScaledVector(force,(on?75:26)*dt);
     const damp=Math.exp(-dt*(on?13:5.1));r.v.x*=damp;r.v.z*=damp;
     r.v.x-=(G.ax||0)*dt*(on?.067:.458);r.v.z+=(G.az||0)*dt*(on?.036:.224);
     if(on)r.v.y*=Math.exp(-dt*13);else r.v.y-=10.4*dt;
     r.p.addScaledVector(r.v,dt);r.p.x=clamp(r.p.x,base.x-.44,base.x+.44);
     if(r.p.y<base.y){
       const speed=-r.v.y;r.p.y=base.y;
       if(speed>2.12&&!on&&r.damage<3&&t-(r.strike||-100)<2)incident(r,speed);
       r.v.y=speed>1.96?speed*.157:0
     }
   }
   if(!r.cat&&r.rail===0&&!r.dead&&G.horn>0&&!(r.hornAt>t)){
      r.hornAt=t+3;r.trust++;r.praised=t+2.1;audio('receive');
      if(r.trust===1){event(names[0]+'按喇叭，'+actorName(r)+'也学着叭了一声',0);note('小绿耳会跟你对暗号！',1.6)}
   }
   r.wind=wind
 }

 function windStep(dt,f){
   if(!f)return;
   const v=G.speed,life=clamp((v-1)/4,0,1);
   f.rise=ease(f.rise,life,2.5,dt);
   const permitted=!G.gate&&!G.supply?.open&&!G.act&&!G.actionWheel&&!G.fall&&!crew.some(c=>c.loose);
   const input=permitted?Number(!!keys.KeyL)-Number(!!keys.KeyJ):0;
   f.trim=clamp(f.trim+input*dt*4.27,-3.43,3.43);if(input)f.player=seat;
   const gust=.308*Math.sin(t*2.11)+.234*Math.cos(t*3.62)+clamp(G.roll*3,-.6,.6);
   const goal=f.trim+gust-1.45*G.ang;
   f.dx+=((goal-f.x)*10.4-f.dx*4.5)*dt;
   f.x+=f.dx*dt;
   f.p.set(-1.66+(1.66+f.x)*f.rise,1.43+2.49*f.rise+Math.sin(t*3.5)*.202*f.rise,3.84+2.35*f.rise);
   f.cross=G.x+f.p.x*Math.cos(G.ang)+f.p.z*Math.sin(G.ang);
   const h=f.hoops[f.which];if(!h)return;
   if(!G.reverse&&G.s-f.p.z>h.s){
     h.done=true;h.end=t;f.which++;
     const miss=Math.hypot(f.cross-h.x,f.p.y-3.913);
     if(miss<1.64){f.points++;h.ok=true;f.hit=t+1.06;audio('cash');
       event(names[f.player]+'的风筝穿过第 '+f.which+' 道风环，+¥5',f.player)}
     else {f.miss=t+1.22;audio('release')}
   }
 }
 function step(dt){cargo(dt,ride);windStep(dt,flier)}
 function kiteView(f){
   f.model.position.copy(f.p);
   f.model.rotation.set(-.27+.156*Math.cos(t*3),-.12*f.dx,clamp(f.dx*.164,-.67,.67)+Math.sin(t*4)*.133);
   f.parts.forEach(b=>b.o.rotation.y=b.d*.167*Math.sin(t*(4+G.speed*.54)));
   for(const a of f.tail){
      let last=f.p.clone().add(V(a.d*.59,-.894,.111).applyQuaternion(f.model.quaternion));
      for(let i=0;i<6;i++){
        const n=last.clone().add(V(a.d*.038+.081*Math.sin(t*7.63-i)+f.dx*.017,-.16+.124*f.rise+.04*Math.sin(t*7-i),.232));
        stick(a.parts[i],last,n,.032);last=n
      }
   }
   let last=f.eyelet;
   for(let j=0;j<f.line.length;j++){
     const u=(j+1)/f.line.length,p=f.eyelet.clone().lerp(f.p,u);
     p.y-=Math.sin(u*PI)*(.45-.27*f.rise);p.x+=Math.sin(u*PI)*Math.cos(t*3.6)*.063;
     stick(f.line[j],last,p,.011);last=p
   }
   for(let h of f.hoops){
     h.pivot.visible=Math.abs(G.s-h.s)<118&&(!h.done||t-h.end<.92);
     if(!h.pivot.visible)continue;
     h.things.rotation.z=t*(h.done?4.27:.51);
     if(h.done){h.o.scale.setScalar(h.ok?1+(t-h.end)*1.21:Math.max(.01,1-(t-h.end)));h.hoop.material=material(h.ok?0x68ffce:0x9a6070,true)}
   }
 }
 function view(){
   if(flier)kiteView(flier);
   const r=ride;if(!r||r.dead)return;
   const held=!!brace(),stim=Math.max(0,(r.praised||0)-t),lift=Math.max(0,r.p.y-r.base.y);
   const concern=Math.max(r.rail,Math.min(1,lift*2.51),r.shake||0);
   r.obj.position.copy(r.p);r.obj.position.y-=.312;
   r.obj.rotation.set(-.08+r.rail*.34,.532*(r.cat?-1:1)+(r.cat?-.58:.58)+.32*Math.sin(t*1.62),r.sway*.27*(held?.33:1)-r.rail*.36+.08*concern*Math.sin(21*t));
   guestArt.pose(r.obj,t,{fear:concern,held,damage:r.damage,cheer:Math.min(1,stim),sway:r.sway,wind:r.wind||0});
   r.strap.visible=r.rail>.001;
   if(r.strap.visible)stick(r.strap,r.base.clone().add(V(.06,-.25,0)),r.p,.036)
 }
 function pose(c,p,self){
   if(!ride||self||ride.dead||ride.rail<.1||c.walking||c.loose||c.i===0)return;
   if(c.i===3){p.head.rotation.y+=.36*ride.rail;p.head.rotation.x-=.22*ride.rail}
 }
 function hud(){
   let txt='';
   if(ride&&!ride.dead){
      const r=ride,h=brace();
      const text=h?'托住了　松手放开':r.rail>0?'还剩 '+Math.max(1,Math.ceil(r.need-t))+' 秒　乘客按住退格键':
       r.cat?(r.damage===3?'已开裂':'裂纹 '+r.damage+'/3　·　退格托住'):r.trust?'已对过暗号':'按 O 鸣笛打招呼';
      txt+='<div class="'+(r.rail>0?'urgent':'')+'"><b>'+actorName(r)+'</b> '+text+'</div>'
   }
   if(flier){
      const f=flier,h=f.hoops[f.which],badge=f.hit>t?'穿环 +5':f.miss>t?'擦过去了':'风筝 '+f.points+'/6';
      if(h){
        const u=clamp(50+h.x*10,6,94),z=clamp(50+f.cross*10,3,97);
        txt+='<div class="windGate"><b>'+badge+'</b>　'+Math.ceil(Math.max(0,h.s-G.s+f.p.z))+' m　J ◀　▶ L'+
          '<span><i style="left:'+u+'%"></i><em style="left:'+z+'%"></em></span></div>'
      }else if(G.s<f.hoops[5].s+63)txt+='<div>穿环 '+f.points+'/6　·　到站领奖 ¥'+f.points*5+'</div>'
   }
   return txt
 }
 function report(stop){
    if(stop.kind==='kite'){const n=flier?.points||0;return {money:n*5,text:'穿环 '+n+'/6 +¥'+n*5}}
    const r=ride;if(!r||r.dead)return {money:0,text:'乘客提前下车 +¥0'};
    let n=r.cat?[28,18,9,0][r.damage]:18+((r.saved||r.trust)&&r.rail===0?10:0);
    return {money:n,text:actorName(r)+(r.cat?' '+r.damage+' 道裂纹':n>18?' 含小费':' 车票')+' +¥'+n}
 }
 return {begin,step,view,reset,grip,drop,report,key,pose,hud}
})();
