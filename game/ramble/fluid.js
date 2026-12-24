// 只给模型做过渡。原物理取样、击掌到达时间、夹持点、抓取射线都保留在 elastic 里。
const rideFluid=(()=>{
 const {sin,cos,hypot,min,max,exp}=Math,Q=()=>new THREE.Quaternion();
 const smooth=x=>{const p=clamp(x,0,1);return p*p*(3-2*p)};
 const actors=new WeakMap(),hip=V(0,.606,0);
 const touched=c=>held(c)||partnerIndex>=0&&partnerHands.some(h=>h?.o===c);
 const vector=()=>({x:V(),v:V()}),joint=()=>({x:Q(),v:V()});
 const arm=()=>({at:-1,tip:vector(),bend:vector(),wrist:joint(),fingers:[],carriage:V(),walking:false});
 const view=()=>({at:-1,body:joint(),base:V(),location:vector(),head:joint(),neck:vector(),hands:[arm(),arm()],pending:[]});
 function get(c){
   let a=actors.get(c);
   if(!a){
     a={p:c.p.clone(),motion:V(),swing:0,power:0,loose:c.loose,settled:-10,offset:V(),views:[view(),view()]};
     actors.set(c,a)
   }
   return a
 }
 // 采用车厢坐标中的实际位移。撞到障碍、停步或掉帧时，不会把脚停在半空。
 function step(dt){
   if(!playing())return;
   for(const c of crew){
     const a=get(c);
     if(a.loose&&!c.loose&&!c.walking){
       a.settled=t;a.offset.subVectors(a.p,c.p).clampLength(0,2.2)
     }
     a.loose=c.loose;
     if(c.walking&&!c.loose){
       const x=c.p.x-a.p.x,z=c.p.z-a.p.z,d=hypot(x,z);
       const speed=d<.25?min(5.7,d/dt):0;
       if(speed>.02){
         a.motion.lerp(V(x/d,0,z/d),1-exp(-dt*17));
         a.swing+=min(14.4,speed*3.73)*dt
       }
       a.power=ease(a.power,smooth(speed/1.61),speed>.02?13:17,dt)
     }else{
       a.motion.set(0,0,0);a.power=a.swing=0
     }
     a.p.copy(c.p)
   }
 }
 // 解析积分临界阻尼弹簧。角度误差始终沿四元数的短弧，不线性混合 yaw。
 const e=V(),m=V(),r=Q();
 function advance(v,rate,dt,cap){
   const k=exp(-rate*dt);
   m.copy(e).multiplyScalar(rate).sub(v).multiplyScalar(dt);
   v.addScaledVector(m,rate).multiplyScalar(k).clampLength(0,cap);
   e.multiplyScalar(1-k).addScaledVector(m,-k).clampLength(0,cap*dt)
 }
 function follow(s,to,rate,dt,cap,contact=0){
   if(dt<0||contact>=1){s.x.copy(to);s.v.set(0,0,0)}
   else if(dt>0){
     e.subVectors(to,s.x);advance(s.v,rate,dt,cap);s.x.add(e);
     if(contact){s.x.lerp(to,contact);s.v.multiplyScalar(1-contact)}
   }
   return s.x
 }
 function turn(s,to,rate,dt,cap,contact=0){
   if(dt<0||contact>=1){s.x.copy(to);s.v.set(0,0,0)}
   else if(dt>0){
     r.copy(s.x).invert().multiply(to);
     e.set(r.x,r.y,r.z);const len=e.length();
     if(len>1e-9)e.multiplyScalar(2*Math.atan2(len,Math.abs(r.w))*(r.w<0?-1:1)/len);
     advance(s.v,rate,dt,cap);
     const angle=e.length();
     if(angle>1e-9)s.x.multiply(r.setFromAxisAngle(e.multiplyScalar(1/angle),angle)).normalize();
     if(contact){s.x.slerp(to,contact);s.v.multiplyScalar(1-contact)}
   }
   return s.x
 }
 const elapsed=at=>at<0||t<at||t-at>.19?-1:t-at;
 const local=V(),tmp=V(),rot=Q(),angles=new THREE.Euler();
 function gait(a,q){
   local.copy(a.motion).applyQuaternion(rot.copy(q).invert());local.y=0;
   return local
 }
 // 确定显示用的肩线。手腕的原始接触点和 pose 里的迎人、撞击动作已经全部就位。
 function prepare(c,p,self){
   if(mode!=='drive')return;
   const a=get(c),v=a.views[+self],body=p.root,dt=elapsed(v.at);
   v.dt=dt;v.at=t;
   const q=body.quaternion.clone(),w=a.power;
   const recovering=t-a.settled,settle=1-smooth(recovering/.279);
   const locked=c.loose||G.drink?.from===c.i||touched(c);
   if(c.walking&&w){
     const dir=gait(a,q);
     q.multiply(rot.setFromEuler(angles.set(w*(.067*dir.z+.013*cos(2*a.swing)),
       .084*w*sin(a.swing),w*(.042*sin(a.swing+.49)-.063*dir.x),'YXZ')))
   }
   if(!locked&&!c.walking&&!c.i){
     const lean=clamp(G.steer,-1,1);
     q.multiply(rot.setFromEuler(angles.set(G.braking?-.068:0,-lean*.094,-lean*.052,'YXZ')))
   }
   const final=turn(v.body,q,settle?24:35,dt,settle?8.3:6.4,+!!locked);
   v.base.copy(body.position).add(tmp.copy(hip).applyQuaternion(body.quaternion)).sub(tmp.copy(hip).applyQuaternion(final));
   if(c.walking&&w){
     v.base.y+=w*(.025-.019*cos(a.swing*2));
     v.base.add(tmp.set(.037*w*sin(a.swing+.38),0,0).applyQuaternion(final))
   }else if(settle&&!locked){
     v.base.addScaledVector(a.offset,settle);
     v.base.y+=.18*sin(PI*(1-settle))-.064*sin(PI*clamp(recovering/.42,0,1)*2)
   }
   v.base.copy(follow(v.location,v.base,settle?53:43,dt,settle?14:3.4,+(!!locked||!!c.walking)))
 }
 function limbsTo(leg,h,knee,toe){
   for(const [part,from,to,len] of [[leg.thigh,h,knee,.302],[leg.shin,knee,toe,.31]]){
     part.position.lerpVectors(from,to,.5);part.scale.y=from.distanceTo(to)/len;
     part.quaternion.setFromUnitVectors(up,tmp.subVectors(from,to).normalize())
   }
   leg.shoe.position.copy(toe)
 }
 // 步行时由髋、脚的位置解析求膝。摆腿和落脚分相，膝盖始终朝前，闲站时双脚并置。
 function walk(c,p,a){
   const body=p.root,u=sin(a.swing),w=a.power,dir=gait(a,body.quaternion);
   const inv=rot.copy(body.quaternion).invert();
   const front=tmp.set(0,0,-1).applyQuaternion(body.quaternion);
   const facing=r.setFromAxisAngle(up,Math.atan2(-front.x,-front.z));
   for(let j=0;j<2;j++){
     const sign=j?1:-1,leg=p.legs[j];
     const h=V(sign*.132,.596,0);
     const rise=max(0,sign*cos(a.swing))*w;
     const toe=V(sign*(.145+.092*w*u*dir.x),-.802+.139*rise,-.026+sign*w*u*dir.z*.268)
       .applyQuaternion(facing).add(c.p).sub(body.position).applyQuaternion(inv);
     const axis=toe.clone().sub(h).normalize(),d=h.distanceTo(toe);
     const pole=V(0,0,-1).addScaledVector(axis,axis.z).normalize();
     const knee=h.clone().lerp(toe,.49).addScaledVector(pole,Math.sqrt(max(.002,.302*.302-.25*d*d)));
     limbsTo(leg,h,knee,toe);leg.shoe.quaternion.copy(inv).multiply(facing);
     leg.shoe.rotateX(-.24*rise*sign*u)
   }
 }
 // 先收膝再让鞋跟落下。只读取最后一帧的布娃娃骨骼，不回写 Verlet 质点。
 function land(p,v,age){
   const s=p.seated;
   s.visible=false;
   for(let j=0;j<2;j++){
     const leg=p.legs[j],prior=v.fall[j],side=j?1:-1;
     const at=(x,y,z)=>V(x*side,y,z).applyQuaternion(s.quaternion).add(s.position);
     leg.thigh.visible=leg.shin.visible=leg.shoe.visible=true;
     const knee=prior.knee.clone().lerp(at(.14,.474,-.304),smooth(age/.231));
     const toe=prior.toe.clone().lerp(at(.144,.103,-.344),smooth(age/.29));
     knee.y+=.067*sin(PI*clamp(age/.23,0,1));
     limbsTo(leg,at(.133,.573,0),knee,toe);
     leg.shoe.quaternion.copy(prior.q).slerp(s.quaternion,smooth(age/.29))
   }
 }
 function finish(c,p,self){
   if(mode!=='drive')return;
   const a=get(c),v=a.views[+self],body=p.root,head=p.head;
   prepare(c,p,self);
   for(let j=0;j<2;j++)if(v.pending[j]){
     paint(c,j,self,...v.pending[j]);v.pending[j]=null
   }
   if(c.loose){
     if(c.rag?.active){
       v.fall??=p.legs.map(()=>({knee:V(),toe:V(),q:Q()}));
       p.legs.forEach(({shin,shoe},j)=>{
         const f=v.fall[j];
         f.knee.copy(up).multiplyScalar(.155*shin.scale.y).applyQuaternion(shin.quaternion).add(shin.position);
         f.toe.copy(shoe.position);f.q.copy(shoe.quaternion)
       })
     }
   }else{
     // 与同伴说话时只转腰。双腿不跟着肩线横穿座位扶手。
     const neutral=!c.walking&&!G.bazaar;
     const forward=neutral?r.setFromEuler(angles.set(0,c.i===2?PI:0,-G.roll*.88,'XYZ')):body.quaternion;
     const inv=rot.copy(v.body.x).invert().multiply(forward);
     if(neutral){p.seated.position.set(0,0,0);p.seated.quaternion.identity();p.hips.quaternion.identity()}
     p.seated.position.sub(hip).applyQuaternion(inv).add(hip);
     p.seated.quaternion.premultiply(inv);p.hips.quaternion.premultiply(inv);
     body.position.copy(v.base);body.quaternion.copy(v.body.x);
     if(c.walking)walk(c,p,a);
     else if(v.fall&&t-a.settled<.294)land(p,v,t-a.settled)
   }
   const locked=+(c.loose||G.drink?.from===c.i||!!touched(c));
   if(c.walking&&a.power)head.rotateZ(-a.power*.031*sin(a.swing));
   head.quaternion.copy(turn(v.head,head.quaternion,40,v.dt,9.4,locked));
   head.position.copy(follow(v.neck,head.position,38,v.dt,.95,locked))
 }

 function hand(c,j,self,...data){
   // 捂脸特写有一次单独的手臂绘制，不经过整套 bodies。
   if(banter.filming)paint(c,j,self,...data);
   else get(c).views[+self].pending[j]=data
 }
 function paint(c,j,self,p,L,h,rag,before,act,start,mid,socket,end,q,ripple,taut,wave,age,curl,open,kind,pulse){
   const a=get(c),v=a.views[+self],s=v.hands[j],dt=elapsed(s.at),sign=j?1:-1;
   s.at=t;
   const g=L.glove,mesh=g.mesh,inv=rot.copy(camera.quaternion).invert();
   const offset=mid.clone().sub(tmp.lerpVectors(start,socket,.5));
   if(!self&&!rag&&!banter.filming)start.set(.268*sign,1.09,.004).applyQuaternion(v.body.x).add(v.base);
   const stride=c.walking&&!h&&!act&&!before&&!rag;
   if(stride){
     const phase=sign*sin(a.swing)*a.power,old=sign*sin(c.stride||0);
     if(self){
       end.add(tmp.set(sign*(phase-old)*.026,.016*(Math.abs(phase)-Math.abs(old)),
         .054*(phase-old)).applyQuaternion(camera.quaternion))
     }else{
       // 空手随肩线平移，脚迈向前时同侧手向后摆。跑下车时手臂不留在空中。
       if(dt>0&&s.walking)s.tip.x.add(tmp.subVectors(c.p,s.carriage));
       end.copy(start).add(tmp.set(sign*(.089+.021*phase*phase),-.438+.066*phase*phase,
         -.111+.219*phase).applyQuaternion(v.body.x))
     }
     q.multiply(r.setFromAxisAngle(V(1,0,0),-.22*phase))
   }
   s.walking=!!stride;s.carriage.copy(c.p);
   // 视角内的空手跟镜头一起转，车上的人和外部接触使用车厢坐标。
   if(self){end.sub(camera.position).applyQuaternion(inv);q.premultiply(inv);offset.applyQuaternion(inv)}
   const realGrip=h&&!h.miss?smooth((h.age/max(.001,h.reach||.001)-.15)/.72):0;
   const passing=act&&(act.contact||kind==='slap'||kind==='take'||kind==='smoke'||G.drink||
     G.bazaar&&act.contact===undefined&&c.catching?.until>t);
   const meet=passing?smooth((act.amount-.21)/.67):0;
   const driver=!c.i&&!h&&!before&&!act&&!c.walking&&!c.loose;
   if(!driver)s.offWheel=t;
   const wheel=driver?smooth((t-(s.offWheel??-1))/.133):0;
   const exact=max(realGrip,meet,+!!(!self&&autoGrab?.by===c.i));
   const followGrip=max(exact,h?.65:0,passing?.78:0,+!!rag);
   const recover=t-a.settled<.39;
   const goal=follow(s.tip,end,h?64:before?41:recover?24:39,dt,h||before?23:recover?10.6:6.7,max(wheel,followGrip));
   const orientation=turn(s.wrist,q,h||driver?56:37,dt,driver?17.5:14.4,rag&&!touched(c)?0:followGrip);
   const flex=follow(s.bend,offset,31,dt,4.6,+!!rag);
   mesh.position.copy(goal);mesh.quaternion.copy(orientation);
   if(self){mesh.position.applyQuaternion(camera.quaternion).add(camera.position);mesh.quaternion.premultiply(camera.quaternion)}
   g.flex(curl,open,kind,pulse);
   const bones=mesh.skeleton.bones,alpha=dt<0?1:dt===0?0:exact+(1-exact)*(1-exp(-dt*31));
   for(let n=1;n<bones.length;n++){
     const bone=bones[n],saved=s.fingers[n]??=bone.quaternion.clone();
     saved.slerp(bone.quaternion,alpha);bone.quaternion.copy(saved)
   }
   socket.set(0,0,.104).applyQuaternion(mesh.quaternion).add(mesh.position);
   mid.lerpVectors(start,socket,.5).add(self?tmp.copy(flex).applyQuaternion(camera.quaternion):flex);
   L.band.shape(start,mid,socket,ripple,taut,wave,age*31,!!rag)
 }
 return {step,hand,finish}
})();
