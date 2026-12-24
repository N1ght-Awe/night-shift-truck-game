// Reach, tension and recoil are stepped in truck space at the physics rate.
// No rendering state advances in a mirror or a second viewport.
const armMotion=(()=>{
 const T=THREE,Q=()=>new T.Quaternion(), X=V(1,0,0),Z=V(0,0,1),mat=new T.Matrix4();
 const sat=x=>clamp(x,0,1),smooth=x=>sat(x)**2*(3-2*sat(x));
 const basis=(out,tip)=>{
   const z=tip.clone().negate().normalize(),x=out.clone().cross(z);
   if(x.lengthSq()<1e-6)x.copy(X).cross(z);
   if(x.lengthSq()<1e-6)x.copy(up).cross(z);
   x.normalize();
   return Q().setFromRotationMatrix(mat.makeBasis(x,z.clone().cross(x),z))
 };
 const motion=()=>({h:null,p:V(),old:V(),v:V(),lag:V(),stretch:0,reel:0,slack:0,kick:0,life:0,age:0,lastLen:0});
 function arm(c,j){return (c.sleeves??=[motion(),motion()])[j]}
 function spring(u,v,target,speed,damping,dt){
   v.addScaledVector(u,-speed*speed*dt).addScaledVector(target,speed*speed*dt).multiplyScalar(Math.exp(-damping*dt));
   u.addScaledVector(v,dt)
 }
 function point(h){
   const o=h.o;
   return o?.kind==='crew'&&h.gripId!=null?ragPoint(o,h.gripId)||o.p:o?.p||h.p
 }
 function step(dt){
   const c=crew[seat],a=eye();
   const recent=(t-(c.lookTime??-1))<dt*1.6;
   const dy=recent?Math.atan2(Math.sin(yaw-c.lastYaw),Math.cos(yaw-c.lastYaw)):0;
   const dp=recent?pitch-c.lastPitch:0;
   c.lookTime=t;c.lastYaw=yaw;c.lastPitch=pitch;
   c.viewSway=ease(c.viewSway||0,clamp(dy*.28/dt,-.76,.76),13,dt);
   c.viewDrop=ease(c.viewDrop||0,clamp(dp*.25/dt,-.56,.56),13,dt);
   const near=Math.max(0,...crew.filter(o=>o!==c&&(o.attention||0)>.1).map(o=>(o.attention||0)*sat((1.9-c.p.distanceTo(o.p))*1.14)));
   c.wide=ease(c.wide||0,Math.max(near,(G.salute?.slap||G.courier?.state==='offer')?.49:0),6.9,dt);
   c.roll=ease(c.roll||0,clamp((G.ax||0)*.0019,-.036,.036),6.3,dt);
   for(let j=0;j<2;j++){
     const s=arm(c,j),h=hands[j];
     s.age+=dt;s.life=Math.max(0,s.life-dt);s.reel*=Math.exp(-12*dt);s.kick*=Math.exp(-9*dt);
     if(h){
       const p=point(h);
       if(!p)continue;
       if(s.h!==h){
         s.life=0;s.age=0;s.old.copy(p);s.p.copy(a);s.lastLen=h.len||3;s.v.set(0,0,0);s.lag.set(0,0,0);
         s.kick=.8;s.reel=0;s.got=false;
         s.takeoff=s.own&&t-s.own.at<.11?s.own:null
       }
       const frac=h.miss?Math.sin(PI*sat(h.age/.29)):1-Math.pow(1-sat(h.age/h.reach),1.55);
       const r=h.len||3,delta=clamp(s.lastLen-r,-1.1,1.1);
       if(delta){s.reel=clamp(s.reel+delta*1.4,-1,1);s.kick=.66;s.lastLen=r}
       if(!h.miss&&!s.got&&h.age>=h.reach){s.kick=1;s.got=true;s.age=0}
       s.p.lerpVectors(a,p,frac);
       const d=s.old.clone().sub(p).multiplyScalar(.064/dt).clampLength(0,.48);
       if(h.o?.kind==='crew'&&h.o.loose)d.y-=.04;
       d.y+=s.reel*.16;d.x+=s.kick*(j?.09:-.09);
       spring(s.lag,s.v,d,26,19,dt);
       s.lag.clampLength(0,.31);s.old.copy(p);
       s.stretch=frac*sat(Math.max(0,p.distanceTo(a)-.6)*.13+Math.max(0,p.distanceTo(a)-r)*.71);
       s.slack=frac
     }else{
       if(s.h){
         s.life=s.returnTime=.224+Math.min(.21,s.p.distanceTo(a)*.042);
         s.age=0;s.kick=1;
         s.lastRelease=s.contact?.h===s.h&&t-s.contact.at<.09?s.contact:null;
         if(s.lastRelease)s.p.copy(s.lastRelease.p);
         s.contact=null;
         const pull=s.p.clone().sub(a).normalize();s.v.addScaledVector(pull,-1.4);s.v.y+=1.35;
         if(s.h.miss)s.life=0
       }
       spring(s.lag,s.v,V(),21,13,dt);s.stretch*=Math.exp(-16*dt)
     }
     s.h=h
   }
 }
 function build(colour,i,j){
   const sign=j?1:-1,cord=piece(cylinder,0xffc434);
   cord.visible=false;
   return {band:makeFlexSleeve(colour,sign),glove:makePostalGlove(sign,colour,i),tip:V(),cord}
 }
 function paint(c,j,self,person){
   const i=c.i,L=limbs[i][j],{band,glove,cord}=L,s=arm(c,j),sign=j?1:-1;
   const active=mode==='drive',h=self||banter.filming&&i===seat?hands[j]:i===partnerIndex?partnerHands[j]:null,
    actor=self||i===partnerIndex,rag=!self&&ragArm(c,j),
    turnQ=self?camera.quaternion:person.root.quaternion,side=X.clone().applyQuaternion(turnQ),ahead=fwd.clone().applyQuaternion(turnQ),
    high=up.clone().applyQuaternion(turnQ),walk=c.walking?sign*Math.sin(c.stride||0):0;
   let start=V(.268*sign,1.09,.004).applyQuaternion(person.root.quaternion).add(person.root.position);
   const end=truck.grips[i][j].clone();
   let curl=i===0||i===3?.89:.59,open=0,kind='',pulse=0,roll=0,taut=0,wave=0;
   let out=side.clone().multiplyScalar(.54*sign).addScaledVector(high,.86),tip=ahead.clone().addScaledVector(high,-.47),q;
   const before=active&&actor&&!h&&s.life>0;
   // The owner sees their shoulders just off the bottom of their lens.
   const pan=Math.max(Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)))-.38,Math.abs(pitch)-.46);
   const ready=self&&partnerIndex<0?(c.walking||i===2||c.loose?1:smooth(pan/.49)):0;
   if(self)start.copy(V(.304*sign,i===0?-.605+ready*.283:-.322,.064).applyQuaternion(turnQ).add(camera.position));
   if(self&&(ready===1||c.loose)){
     const elbowRoom=clamp(camera.aspect*.64,.53,1.03);
     const sw=Math.sin(time*2.43+i+j*.7),rise=.007*sw+.016*Math.abs(walk)+.014*(G.bounce||0);
     const assist=hands[1-j]?.o?Math.min(.095,hands[1-j].age*.29):0;
     end.copy(V((.329*elbowRoom+walk*.026)*sign+(c.viewSway||0)*.044,-.305+rise-(c.viewDrop||0)*.056+assist*.32,-.522+.054*walk+.008*sw-assist*.44).applyQuaternion(turnQ).add(camera.position));
     roll=(c.viewSway||0)*.17-assist*sign;
     out.copy(side).multiplyScalar(.39*sign).addScaledVector(high,.97);
     tip.copy(ahead).addScaledVector(side,-.42*sign).addScaledVector(high,.42+.051*sw);
     curl=(c.loose?.13:.36)+.039*sw;open=c.loose?.85:.37
   }else if(c.walking){
     end.copy(start).addScaledVector(side,.11*sign).addScaledVector(up,-.42).addScaledVector(ahead,.21+walk*.17);
     tip.copy(ahead).multiplyScalar(.39).addScaledVector(up,-1);out.copy(side).multiplyScalar(sign);curl=.39
   }else if(!c.loose&&i===0){
     const wheelQ=truck.wheel.quaternion,normal=V(sign*.94,.342,0).applyQuaternion(wheelQ),backZ=Z.clone().applyQuaternion(wheelQ),shift=j?truck.handShift:0;
     end.addScaledVector(normal,.052*(1-shift)).addScaledVector(backZ,.012*(1-shift)).addScaledVector(up,.052*shift);
     out.copy(normal).addScaledVector(backZ,.96).lerp(V(.54*sign,1,0),shift);
     tip.copy(backZ).multiplyScalar(-.71).addScaledVector(normal,.9).addScaledVector(up,.29).lerp(V(0,-.1,-1),shift);
     curl=1-shift*.2
   }else if(!c.loose&&i===1){
     tip.copy(ahead).addScaledVector(side,-.21*sign);end.y+=.055;curl=.29
   }else if(!c.loose&&i===3){
     end.y+=.045;tip.copy(ahead).addScaledVector(side,-.26*sign);curl=.81
   }else if(!c.loose&&i===4){
     tip.copy(ahead).addScaledVector(side,-.23*sign);end.y+=.04;curl=j?.71:.33
   }else if(!c.loose){
     tip.copy(ahead).addScaledVector(high,-.44);curl=.41
   }
   if(!self&&!c.walking&&!c.loose&&autoGrab?.by===i)end.copy(autoGrab.c.p).add(V(.17*sign,.13,0));
   else if(!h&&!c.loose&&!c.walking&&!rag){
     if(i===0&&G.horn>0&&j){end.lerp(V(-1.03,.78,-2.346),Math.sin(sat(G.horn/1.1)*PI));curl=.28}
     if(active&&G.team){
       if(i===3&&G.team.rig&&j){const a=G.team.rig;end.copy(c.p).add(V(.36,.15,.07)).lerp(a.o.p,.37+.12*a.load)}
       if(!self&&i===4&&G.spot?.on&&j){end.copy(c.p).add(V(.28,.72,-.1)).addScaledVector(G.spot.aim,.41);tip.copy(G.spot.aim);kind='point';curl=.89}
     }
   }
   q=basis(out,tip);
   if(self&&ready>0&&ready<1&&!c.loose){
     const spare=V(.329*clamp(camera.aspect*.64,.53,1.03)*sign,-.305,-.522).applyQuaternion(turnQ).add(camera.position);
     end.lerp(spare,ready);end.addScaledVector(high,.073*Math.sin(PI*ready));
     q.slerp(basis(side.clone().multiplyScalar(.39*sign).addScaledVector(high,.97),ahead.clone().addScaledVector(side,-.42*sign).addScaledVector(high,.42)),ready);
     curl+=(.36-curl)*ready;open=.37*ready
   }
   if(rag){start.copy(rag.start);end.copy(rag.end);q=basis(out,rag.end.clone().sub(rag.mid));curl=.13;open=.78}
   if(active&&!rag&&!h&&typeof signalPose==='function'){
     const gesture=pocket.otherHand(c,j,self)||banter.pose(c,j,self)||signalPose(c,j,end.clone(),self)||toolsTray.pose(c,j,self)||workday.pose(c,j,self);
     if(gesture){
       const a=gesture.amount;
       kind=gesture.kind;end.lerp(gesture.p,a);
       q.slerp(basis(gesture.out,gesture.tip),a);curl+=(gesture.curl-curl)*a;open=gesture.open*a;
       pulse=gesture.beat||0
     }
   }else if(!active&&mode==='home'&&(i===4&&j)){
     end.copy(c.p).add(V(.49+.11*Math.sin(time*5.7),1.044,-.18));
     q=basis(V(.12,0,1),V(.4*Math.sin(time*5.7),1,.1));kind='wave';open=1;curl=.02
   }
   if(h&&point(h)){
     const hit=h.visualPoint||point(h),type=h.o?.kind||'',a=self?eye():c.p.clone().add(V(0,c.walking||i===4?.83:.52,0));
     const f=hit.clone().sub(a).normalize(),right=f.clone().cross(up);
     if(right.lengthSq()<.001)right.copy(side);else right.normalize();
     const u=right.clone().cross(f).normalize(),
       v=h.miss?sat(h.age/.29):sat(h.age/h.reach),p=h.miss?Math.sin(v*PI):1-Math.pow(1-v,1.55);
     const aim=hit.clone(),r=(type==='soda'||type==='empty')?.165:type==='box'?.242:type==='melon'?.255:type==='goblin'?.28:type==='crew'?.121:.05;
     const closed=smooth((h.age-(h.reach||.28)*.63)/.097),latch=h.miss?0:closed;
     if(type==='rail'){
       aim.y+=.04;aim.addScaledVector(f,-.042);
       out.copy(u).addScaledVector(right,.38*sign);tip.copy(f).addScaledVector(u,-.04)
     }else if(type==='crew'){
       const sideGap=h.gripId?.includes('hand')?.082:h.gripId==='head'?.295:!h.gripId||h.gripId==='chest'?.235:r;
       aim.addScaledVector(right,.58*sign*sideGap).addScaledVector(f,-sideGap*.996).addScaledVector(u,-.019);
       out.copy(right).multiplyScalar(sign*.71).addScaledVector(u,.38).addScaledVector(f,-.7);
       tip.copy(f).multiplyScalar(.35).addScaledVector(right,-.64*sign).addScaledVector(u,.73)
     }else{
       aim.addScaledVector(right,(r+.019)*sign*.96).addScaledVector(f,-r*(type==='box'?.93:.55));
       aim.addScaledVector(u,-.051);
       out.copy(right).multiplyScalar(sign*.76).addScaledVector(u,.28).addScaledVector(f,-.74);
       tip.copy(f).multiplyScalar(.33).addScaledVector(right,-sign*(type==='box'?.62:.33)).addScaledVector(u,.91)
     }
     if(G.drink?.h===h&&G.drink.axisBottle){const k=G.drink.amount||0;tip.lerp(G.drink.axisBottle,k*.86);aim.addScaledVector(f,.049*k)}
     if(self&&s.takeoff&&p<1){end.copy(s.takeoff.p);q.copy(s.takeoff.q)}
     end.lerp(aim,p).addScaledVector(u,.118*Math.sin(PI*p)).addScaledVector(right,.068*sign*Math.sin(PI*p));
     q.slerp(basis(out,tip),smooth(p*1.5));
     open=1-latch;curl=.057+(type==='melon'||type==='box'?.39:(type==='soda'||type==='empty')?.53:.72)*latch;
     if(h.miss){open=p;curl=.42-.38*p}
     taut=s.stretch;wave=s.kick;roll=sign*(s.reel*.13+Math.sin(34*s.age)*s.kick*.08);
     pulse=Math.sin(31*s.age)*s.kick*.17;
     if(!h.miss&&h.age>=h.reach){curl=Math.min(1,curl+.071*s.kick+.04*s.stretch);roll+=sign*.05*s.stretch}
   }else if(before){
     const x=sat(1-s.life/s.returnTime),w=Math.cos(x*7.72)*Math.exp(-x*5.6)*(1-smooth((x-.64)/.36));
     end.lerp(s.p,Math.max(-.121/Math.max(.6,s.p.distanceTo(end)),w)).addScaledVector(high,.117*Math.sin(PI*x)*Math.exp(-1.6*x));
     end.addScaledVector(side,.104*sign*Math.sin(PI*x*2)*(1-x));
     roll=-sign*.47*Math.sin(x*PI*2.4)*(1-x);curl+=(.04-curl)*(1-smooth((x-.12)*1.65));open=1-smooth(x*1.54);
     wave=(1-x);pulse=wave;
     if(s.lastRelease){q.slerp(s.lastRelease.q,1-smooth(x*2.6));curl+=(s.lastRelease.curl-curl)*(1-smooth(x*4.2))}
   }
   if(roll)q.multiply(Q().setFromAxisAngle(Z,roll));
   // The cuff socket is behind the palm, not at the centre of the held object.
   const socket=V(0,0,.104).applyQuaternion(q).add(end),length=socket.distanceTo(start);
   const mid=start.clone().lerp(socket,.5),bend=Math.min(.211,.32*length)*(1-.73*taut);
   mid.addScaledVector(side,sign*bend*.62).addScaledVector(self?high:up,-bend);
   if((h||before)&&actor){
     mid.addScaledVector(s.lag,.76);
     mid.addScaledVector(side,sign*.083*smooth(length/.9)*(1-.62*taut));
     mid.addScaledVector(up,-Math.min(.135,length*.047)*(1-.92*taut))
   }
   const ripple=(h||before)&&actor?s.lag.clone().multiplyScalar(.59):V();
   if(rag)mid.copy(rag.mid);
   if(h||before)ripple.addScaledVector(high,.105*wave).addScaledVector(side,.046*sign*wave);
   if(self&&!h&&!banter.filming&&active&&partnerIndex<0)s.own={at:t,p:end.clone(),q:q.clone()};
   if(self&&h)s.contact={h,at:t,p:end.clone(),q:q.clone(),curl};
   if(!self&&!c.loose&&c.rag&&active&&!banter.filming){
     const part=c.rag.arms[j];part.end.copy(end);part.mid.copy(mid);
     s.display={at:t,end:end.clone(),mid:mid.clone(),p:c.p.clone()}
   }
   L.tip.copy(end);glove.mesh.position.copy(end);glove.mesh.quaternion.copy(q);glove.flex(curl,open,kind,pulse);
   band.shape(start,mid,socket,ripple,taut,wave,s.age*31,!!rag);
   cord.visible=c.loose&&!j;if(cord.visible)between(cord,c.p,nearRail(c.p),.016)
 }
 return {build,step,paint,arm,point,basis}
})();
