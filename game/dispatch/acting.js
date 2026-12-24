// 同车人的反应只读物理状态。动作时钟跟着 tick，分屏、镜子和特写共用同一拍。
const rideActing=(()=>{
 const {sin,abs,atan2,hypot,max}=Math;
 const sat=x=>clamp(x,0,1),smooth=x=>sat(x)**2*(3-2*sat(x));
 const pulse=(u,a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)));
 const wrap=a=>atan2(sin(a),Math.cos(a)),rear=i=>i===2?-1:1;
 const H=.606,pivot=V(0,H,0),delta=V(),rot=new THREE.Euler(),turn=new THREE.Quaternion();
 const mirror=V(-1.84,1.16,-2.76),book=V(0,.83,-2.55),horn=V(-.87,1.04,-2.46);
 const lever=V(1.02,.92,-.63),shelf=V(-.35,.38,1.56);
 const newPart=()=>({kind:'',amount:0,aim:V()});
 const actor=()=>({roll:0,pitch:0,twist:0,rollV:0,pitchV:0,yaw:0,nod:0,cock:0,
   squint:0,wide:0,happy:0,shrug:0,eye:0,mask:0,arms:[newPart(),newPart()]});
 let cast,actors,subject,at,sliding,until,lastBump,kick,impact;

 // 较小的撞击也要先压肩再回弹。司机握方向盘，身体比后排乘客更稳。
 function spring(a,name,goal,speed,dt){
   const v=name+'V';
   a[v]+=((goal-a[name])*speed*speed-a[v]*1.39*speed)*dt;
   a[name]+=a[v]*dt
 }
 function sense(){
   const s=G.parcelCase,fallen=crew.find(c=>c.loose&&c.air)||crew.find(c=>c.loose);
   const thiefHere=thief&&!thief.dead&&thief.p.y>-.8;
   const duck=s?.birds.find(d=>!d.o.dead&&(!d.leave||t-d.leave<.9));
   const job=s?.scan||s?.touch;
   const sound=s?.boxes.find(o=>!o.dead&&t-o.check.quack<.94);
   if(G.bounce>lastBump+.031){impact=t;kick=sat(G.bounce*4.8)}
   lastBump=G.bounce;
   let slip=1.05,music=null,fruit=null;
   for(const o of goods){
     if(!o.dead&&o.onAir&&o.untilFM>t)music=o;
     if(!o.dead&&t-o.shedAt<1.08)fruit=o;
     if(o.dead||held(o)||o.p.y>1.54||o.p.y<0||abs(o.p.x)>1.84||abs(o.p.z)>3)continue;
     const v=hypot(o.v.x,o.v.z)+max(0,o.v.y-1.7)*.32;
     if(v>slip){slip=v;sliding=o;until=t+.52}
   }
   if(t>until||sliding?.dead||sliding&&held(sliding))sliding=null;
   const key=fallen||(thiefHere&&thief)||duck||job||sound||sliding||null;
   if(subject!==key){at=t;subject=key}
   const pit=G.started&&G.speed>3&&!G.reverse&&!practice&&nextPit();
   const near=pit?smooth(1.9-(pit.s-G.s)/G.speed):0;
   const pitPoint=near?V(pit.x-G.x,-.8,-max(pit.s-G.s,3)):null;
   const jolt=kick*pulse(t-impact,0,.069,.128,.59);
   const stop=G.braking?sat(G.speed/5):0;
   const curve=clamp((G.ax||0)/10,-1,1);
   const edge=sat((G.edge?.level||0)*.61);
   return {fallen,thiefHere,duck,job,sound,near,pitPoint,jolt,stop,curve,edge,music,fruit}
 }
 function decide(c,a,s,dt){
   const i=c.i,sign=rear(i),back=i===2||i===3,driver=i===0;
   const {fallen,thiefHere,duck,job,sound,near,pitPoint,jolt,stop,curve,edge,music,fruit}=s;
   const u=t-at-[.11,.15,.04,0,.21][i],phase=t+i*1.39;
   const cycle=(t+(G.leg||0)*2.4)%14.6;
   const brake=stop*[.62,1,.92,.71,1.07][i];
   const rock=clamp((G.az||0)/14,-1,.44);
   const danger=max(jolt,brake*.86,edge,abs(curve)*.47);
   let face=null,nod=0,cock=0,lean=0,reach=0,shock=0,happy=0,alert=0;
   let hand='',weight=0,index=1,point=null;
   const lookAt=(m)=>crew[m].p.clone().add(V(0,.5,0));
   const signal=(kind,n,j=1,target=face)=>{hand=kind;weight=n;index=j;point=target};
   const moving=G.speed>.5,lookRoad=driver&&moving;
   const busy=c.task&&c.task.amount>.17;
   // 平路上的交接目光分两拍。副驾看完路书才抬头，押货和救援从两侧对视。
   if(driver){
     nod=G.shifting?-.19:-.03;
     if(!moving&&cycle>.24&&cycle<1.67)face=lookAt(1);
     else if(cycle>8.1&&cycle<8.72)face=mirror
   }else if(i===1){
     const page=cycle>2.3&&cycle<4.4||cycle>9.6&&cycle<11.45;
     face=cycle<1.56?lookAt(0):cycle>5.32&&cycle<6.73?lookAt(4):page?book:null;
     lean=page?.069:0;
     if(cycle<1.56)nod=.095*sin(9.7*cycle);
     if(page)signal('glasses',pulse(cycle,2.68,3.04,3.42,3.9));
   }else if(i===2){
     const glance=cycle>1.36&&cycle<3.23||cycle>10.04&&cycle<11.6;
     face=glance?lookAt(3):busy?null:goods.find(o=>!o.dead&&o.p.z>.53)?.p||shelf;
     if(glance){cock=.103;happy=pulse(cycle,1.5,1.8,2.5,2.94)}
     else lean=.048
   }else if(i===3){
     if(cycle>1.9&&cycle<3.79||cycle>9.27&&cycle<11.23){
       face=lookAt(2);nod=.132*sin(10*cycle)*pulse(cycle,2.14,2.43,2.99,3.3);
       if(!busy)signal('thumb',pulse(cycle,2.07,2.46,2.88,3.31),0)
     }else if(cycle>6.2&&cycle<7.3)face=lever
   }else{
     if(cycle>4.93&&cycle<6.29){face=lookAt(1);cock=-.093;happy=.79}
     else if(!busy&&cycle>10.2&&cycle<11.24)signal('shade',pulse(cycle,10.2,10.46,10.87,11.24))
   }
   // 先找出事情所在的位置，再决定谁抬手。眼神领先手腕，手先收回，视线稍后移开。
   const radio=G.radio;
   if(radio&&radio.i!==i&&radio.i>=0&&t<radio.until-1.88&&(!lookRoad||G.speed<4)){
     face=lookAt(radio.i);cock=i%2?-.095:.071;hand='';alert=.33
   }
   const saved=G.reaction;
   if(saved?.kind==='thanks'&&saved.i!==i&&t-saved.at<1.21&&!lookRoad){
     const age=t-saved.at;
     face=lookAt(saved.i);happy=pulse(age,.07,.28,.84,1.2);nod=.081*sin(age*10);
     if(back&&!busy)signal('thumb',pulse(age,.16,.43,.74,1.06),0)
   }
   if(near&&!back){
     face=pitPoint;hand='';lean=.055*near;alert=.47*near;
     if(i===1)signal('route',near,1)
   }
   if(sliding&&back){
     face=sliding.p;lean=i===2?.15:.047;alert=.73;happy=0;
     if(i===2)signal('guard',.89,sliding.p.x>c.p.x?0:1);
     else signal('point',.8,0)
   }
   if(fruit&&back){
     face=fruit.p;happy=0;alert=1;shock=pulse(t-fruit.shedAt,.01,.13,.4,.92);
     if(i===3)signal('point',.86,0);else cock=-.162
   }
   if(job||sound){
     const o=job?.o||sound;
     if(!o.dead&&(!driver||!moving)){
       face=o.p;alert=.66;hand='';happy=0;
       const r=o.check,age=t-r.quack;
       if(i===2){lean=.14;cock=job?.by===4?-.145:.092;signal('point',.66,0)}
       if(job?.by===3&&i===3){
         lean=.135;
       const p=eye().addScaledVector(dir(),.42).add(V(.16,.21,0))
         .lerp(o.p.clone().add(V(0,.48,0)),.38);
         signal('scale',1,0,p)
       }
       if(job?.by===4&&i===4){reach=-.109;lean=.081;signal('lamp',1,0)}
       if(sound===o&&age<.94){
         shock=(i===2||i===3?1:.48)*pulse(age,0,.096,.27,.68);
         cock+=.16*pulse(age,.18,.35,.55,.89)*(i%2?1:-1);
         lean-=.16*shock
       }
     }
   }
   if(duck){
     const age=t-duck.born,home=duck.leave;
     const f=smooth((t-(home||duck.born))/.94);
     const p=(home?duck.start:duck.initial).clone().lerp(home?duck.o.p:horn,f);
     p.y+=sin(PI*f)*1.36;
     face=p;hand='';happy=0;alert=.95;
     const peck=G.horn>0?sat(G.horn*2.9):0;
     shock=max(pulse(age,.15,.36,1.19,1.61),peck)*(back?.54:1);
     if(driver){
       lean=-.083*shock;cock=.081*shock;
       if(moving&&age>1.8&&peck<.12)face=null
     }else if(i===1){
       reach=-.08;lean=.07-.16*shock;
       signal(peck>.1?'guard':'point',max(peck,pulse(age,.54,.78,1.79,2.25)),0)
     }else if(i===4){
       signal('startle',max(peck*.86,pulse(age,.39,.71,1.56,1.95)),1);
       happy=home?.9:0
     }else if(i===3)signal('point',pulse(age,.47,.78,1.53,2.02),0)
   }
   if(fallen||thiefHere){
     const aim=fallen||thief,warning=pulse(u,.01,.14,.52,1.13);
     face=driver&&moving?mirror:aim.p.clone().add(V(0,fallen?.31:.19,0));
     hand='';happy=0;alert=1;shock=warning*[.68,.85,1,.41,.96][i];lean=0;
     const attention=pulse(u%3.52,.15,.39,fallen?1.35:.99,1.72);
     if(i===2){
       lean=.127-.117*warning;
       signal(fallen?'guard':'point',attention,aim.p.x>c.p.x?0:1)
     }else if(i===3){
       reach=clamp((aim.p.x-c.p.x)*.063,-.115,.1);
       signal(fallen?'offer':'point',max(attention,fallen?.38:0),aim.p.x>c.p.x?1:0)
     }else if(i===4){
       signal('startle',warning,1);cock=-.11*warning
     }else if(i===1&&u>1&&moving){
       face=lookAt(0);nod=sin(u*9)*.089*attention
     }
   }
   // 收音机每四分之一秒出一个音。救援跟着打拍子，押货隔拍晃肩，仍由玩家实际抓贼。
   const dance=thiefHere&&thief.grooveUntil>t;
   if((music||dance)&&!fallen&&!fruit&&!sliding&&!near&&!driver&&danger<.22&&(!thiefHere||dance)){
     const beat=((music?.untilFM||thief.grooveUntil)-t)*PI*4;
     if(back){
       face=dance?thief.p:music.p;
       shock=0;happy=dance?.98:.36;alert=.52;
       if(i===3){
         nod+=.15*sin(beat);signal('pump',.82+.13*sin(beat),0)
       }else{
         hand='';reach=.062*sin(beat*.5);cock=.12*sin(beat*.5-.56)
       }
     }else if(i===4)cock+=.071*sin(beat*.5)
   }
   if(danger>.52&&!fallen&&!thiefHere&&!duck&&!job&&!driver){
     happy=0;
     if(!back){
       face=pitPoint;lean=0;cock=0;alert=.57;
       signal(i===4?'startle':'guard',danger,1,book)
     }
     if(i===2&&!sliding)signal('guard',danger,0,shelf)
   }
   let yawAim=0;
   if(face){
     const dx=face.x-c.p.x,dy=face.y-c.p.y-.52,dz=face.z-c.p.z;
     let pan=wrap(atan2(-dx,-dz)-(i===2?PI:0));
     // 正后方的目标晃过中线时，从车厢内侧回看，避免在左右肩之间跳转。
     if(abs(pan)>2.73)pan=(i>1?1:-1)*abs(pan);
     yawAim=clamp(pan,lookRoad?-.49:-2.07,lookRoad?.49:2.07);
     nod+=clamp(atan2(dy,hypot(dx,dz)),driver?-.34:-.61,.49);
   }
   if(driver){
     yawAim+=-.32*G.steer;lean+=brake*.04;reach+=.047*G.steer
   }
   // 转弯和刹车遵循车厢坐标系。后向座位只翻转局部的探身方向。
   const stiffness=[17,12.7,10.6,14.8,11.7][i],mass=[.52,.86,1.08,.74,1][i];
   const j=jolt*sin((t-impact)*19-i*.27);
   const dynamic=mass*(.139*rock-.063*brake-.111*j*(G.pitchKick||1));
   const bend=clamp(dynamic-sign*lean+.009*sin(phase*2.18),-.24,.18);
   const leanSide=clamp(-curve*mass*.174-reach+G.roll*.23-(G.edge?.roll||0)*.17,-.218,.218);
   spring(a,'pitch',bend,stiffness,dt);spring(a,'roll',leanSide,stiffness*.93,dt);
   a.twist=ease(a.twist,clamp(yawAim*.34,driver?-.14:-.68,driver?.14:.68),8.4,dt);
   a.eye=ease(a.eye,clamp(a.yaw+a.twist-yawAim,-.86,.86)*.019,27,dt);
   a.yaw=ease(a.yaw,clamp(yawAim-a.twist,-1.42,1.42),12.5,dt);
   a.nod=ease(a.nod,nod-.125*j-.053*brake,12.6,dt);
   a.cock=ease(a.cock,cock+.08*curve*sign+.069*j,10.4,dt);
   a.shrug=ease(a.shrug,max(jolt,brake*.71,shock*.67),13,dt);
   a.squint=ease(a.squint,max(jolt,brake*.72),21,dt);
   a.wide=ease(a.wide,max(shock,edge*.9),14,dt);
   a.happy=ease(a.happy,happy,10,dt);
   const gaze=(face||driver||alert>.18)?.94:busy?0:.42;
   a.mask=ease(a.mask,gaze,11,dt);
   for(let k=0;k<2;k++){
     const part=a.arms[k],want=k===index&&hand&&weight>.01;
     if(want&&part.kind!==hand&&part.amount<.056){part.kind=hand;part.aim.copy(point||c.p)}
     const on=want&&part.kind===hand;
     if(on&&point)part.aim.lerp(point,1-Math.exp(-22*dt));
     part.amount=ease(part.amount,on?weight:0,on?13:17,dt)
   }
 }
 function step(dt){
   if(mode!=='drive'||G.fall)return;
   if(cast!==crew){
     cast=crew;actors=crew.map(actor);subject=sliding=null;lastBump=kick=0;impact=until=-10
   }
   const scene=sense();
   for(const c of crew){
     if(c.loose||c.walking||c.offTruck){actors[c.i]=null;continue}
     if(!actors[c.i])actors[c.i]=actor();
     decide(c,actors[c.i],scene,dt)
   }
 }
 function available(c,self){
   if(self||cast!==crew||mode!=='drive'||G.fall||c.loose||c.walking||c.offTruck||!actors[c.i])return false;
   const i=c.i,owns=q=>q&&(q.from===i||q.to===i);
   if(owns(G.act)||owns(G.salute)||owns(G.invite)||owns(G.drink)||owns(G.courier)||G.reaction?.i===i||
     autoGrab?.by===i||G.shout?.line?.i===i&&G.shout.line.end>=t||G.speaker===i&&t<G.spokeUntil||
     G.radio?.to===i&&G.radio.until>t+1.86||
     i===3&&G.team?.rig||i===4&&G.spot?.on&&G.spot.active&&!G.parcelCase?.scan||
     G.team?.kit?.i===i||i===0&&G.gate)return false;
   return !(partnerIndex<0?hands:partnerHands).some(h=>h?.o===c||h&&(i===partnerIndex||i===seat&&!duo))
 }
 function lean(c,person,self){
   const {root:p,head:h,seated,hips,eyes}=person;
   // 这三个局部量没有由基础模型逐帧复位，第二个视口和退出驾驶都必须还原。
   seated.position.set(0,0,0);seated.quaternion.identity();eyes.position.x=0;
   if(!available(c,self))return;
   const i=c.i,a=actors[i];
   const contact=sat((c.attention||0)*1.35),w=(1-contact)*a.mask;
   const twist=a.twist*(1-contact);
   // 以腰为轴转上身。反向变换座下双腿，鞋和腰带不跟着肩膀离开座位。
   delta.copy(pivot).applyQuaternion(p.quaternion);
   turn.setFromEuler(rot.set(a.pitch,twist,a.roll,'YXZ'));
   seated.quaternion.copy(p.quaternion);
   p.quaternion.premultiply(turn);
   seated.quaternion.premultiply(turn.copy(p.quaternion).invert());
   seated.position.copy(pivot).applyQuaternion(seated.quaternion).negate().add(pivot);
   hips.quaternion.copy(seated.quaternion);
   p.position.add(delta).sub(delta.copy(pivot).applyQuaternion(p.quaternion));
   // 先转向再低头，回首时的俯仰保持在颈部本地坐标，避免出现侧歪。
   turn.setFromEuler(rot.set(a.nod,a.yaw,0,'YXZ'));
   h.quaternion.slerp(turn,w);h.rotateZ(a.cock*(1-contact));
   const chin=sat(-a.nod*1.75)*w;
   h.position.y+=.041*chin-a.shrug*.033;
   h.position.z-=.032*chin+.017*a.shrug;
 }
 function hand(c,j,self){
   if(!available(c,self)||!c.i||c.i===partnerIndex&&!G.parcelCase?.scan||
     c.i===4&&j===1&&G.spot?.on&&!G.parcelCase)return null;
   const a=actors[c.i],g=a.arms[j];
   if(g.amount<.018)return null;
   const sign=j?1:-1,body=truck.people[c.i],q=body.root.quaternion;
   const start=V(.263*sign,1.08,0).applyQuaternion(q).add(body.root.position);
   const side=V(sign,0,0).applyQuaternion(q),forward=fwd.clone().applyQuaternion(q);
   const d=g.aim.clone().sub(start).normalize();
   let p=start.clone(),tip=up.clone(),out=side.clone(),kind='',curl=.12,open=.62;
   switch(g.kind){
     case 'shade':
     case 'glasses':{
       const shade=g.kind==='shade',h=body.head;
       const axis=h.quaternion.clone().premultiply(q);
       p.copy(h.position).applyQuaternion(q).add(body.root.position)
         .add(V(shade?.196:.267,shade?.16:-.046,shade?-.438:-.316).applyQuaternion(axis));
       tip.set(-1,shade?0:.44,.11).applyQuaternion(axis);out.set(.35,1,.17).applyQuaternion(axis);
       kind=shade?'':'pinch';curl=shade?.12:.59;open=shade?.14:.55;break
     }
     case 'thumb':
       p.addScaledVector(side,.126).addScaledVector(forward,.385);p.y+=.125;
       tip.copy(side).negate();out.copy(forward).negate();kind='thumb';curl=.97;open=.08;break;
     case 'pump':
       p.addScaledVector(side,.18).addScaledVector(forward,.24);p.y+=.324;
       tip.addScaledVector(forward,.32);out.copy(side);curl=.94;open=.09;break;
     case 'startle':
       p.addScaledVector(side,.188).addScaledVector(forward,.296);p.y+=.397;
       tip.addScaledVector(side,.25);out.copy(forward).negate();kind='wow';open=1;break;
     case 'scale':
       p.copy(g.aim);out.copy(side).addScaledVector(up,.3);
       tip.copy(forward).addScaledVector(up,-.73);curl=.84;open=.12;break;
     case 'lamp':{
       const h=body.head,axis=h.quaternion.clone().premultiply(q);
       p.copy(h.position).applyQuaternion(q).add(body.root.position)
         .add(V(-.207,.177,-.366).applyQuaternion(axis));
       tip.set(1,.31,-.06).applyQuaternion(axis);out.set(-.42,1,.1).applyQuaternion(axis);
       kind='pinch';curl=.58;open=.38;break
     }
     case 'route':
       // 指在路书上沿，司机余光可以看见，食指朝向坑而不遮挡正前方。
       p.set(-.32+clamp(g.aim.x*.062,-.088,.12),1.096,-2.797);
       tip.copy(g.aim).sub(p).normalize();out.set(.35,1,0);kind='point';curl=.91;open=.13;break;
     default:{
       const point=g.kind==='point',offer=g.kind==='offer';
       p.addScaledVector(d,offer?.7:point?.51:.39).addScaledVector(side,.091);
       p.y=max(p.y,offer?.76:point?.93:1.02);
       if(point){tip.copy(g.aim).sub(p).normalize();out.addScaledVector(up,.83);kind='point';curl=.87;open=.14}
       else {out.copy(d).negate();tip.addScaledVector(side,.35);kind='wow';open=1}
     }
   }
   return {p,tip,out,kind,amount:g.amount,curl,open}
 }
 function pose(c,person,self){
   if(!available(c,self))return;
   const a=actors[c.i];
   if(a.wide>.48)person.express(false,true,0,true);
   else if(a.happy>.63&&a.squint<.18&&G.bounce<.12)person.express(true,false,0,false);
   person.eyes.position.x=a.eye;
   person.eyes.scale.y*=1-.77*a.squint;
   person.brows.rotation.z+=a.cock*.71;
   person.brows.position.y+=a.shrug*.014;
 }
 return {step,lean,hand,pose}
})();
