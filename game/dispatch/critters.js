// 绿耳山贼。只读车斗坐标，碰撞、损失归属和抓取一概由原物理处理。
// addProp('goblin') 的 obj 使用 make()。每个 tick 末调 step(dt)，分屏前调一次 view()。
// 被偷前 leave(o,target)，击退前 leave(thief) / leave(foe)，超时 leave(o,null,true)。
// 路外野怪本次攻击命中时调 bite(foe)。
const critterArt=(()=>{
 'use strict';
 const T=THREE, {PI,sin,cos,atan2,hypot,min,max,abs,exp,sqrt}=Math;
 const ink=0x241831, shirt=0x46325b, plum=0x71436e, boot=0x48263b;
 const skin=0x91db43, leaf=0x4fa946, lime=0xd5f657, coral=0xff9973;
 const ember=0xe64436, wine=0x9b2741, gold=0xffb22b, mint=0x4aefd1, ivory=0xfff1bd;
 const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,emissive:0x100b1c});
 const glow=new T.MeshBasicMaterial({vertexColors:true});
 const library=new Map(), rigs=new WeakMap(), departures=[];
 const v=()=>new T.Vector3(), sat=n=>min(1,max(0,n)), mix=(a,b,k)=>a+(b-a)*k;
 const smooth=x=>(x=sat(x),x*x*(3-2*x)), wrap=a=>atan2(sin(a),cos(a));
 const follow=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 // 以关节为单位烘焙静态顶点和色块。不同角色共享几何、材质，不逐帧造网格。
 function piece(parent,key,build,lit=true){
   let geo=library.get(key);
   if(!geo){
     const xyz=[],rgb=[],mat=new T.Matrix4(),e=new T.Euler(),q=v(),col=new T.Color();
     function put(g,c,x,y,z,rx=0,ry=0,rz=0){
       mat.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
       col.setHex(c);
       const a=g.attributes.position,idx=g.index;
       for(let i=0,n=idx?idx.count:a.count;i<n;i++){
         q.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(mat);
         xyz.push(q.x,q.y,q.z);rgb.push(col.r,col.g,col.b)
       }
     }
     const box=(c,x,y,z,w,h,d,...r)=>put(new T.BoxGeometry(w,h,d),c,x,y,z,...r);
     const ball=(c,x,y,z,w,h,d,...r)=>put(new T.SphereGeometry(1,8,5).scale(w,h,d),c,x,y,z,...r);
     const ring=(c,x,y,z,u,b,h,n=8,...r)=>put(new T.CylinderGeometry(u,b,h,n),c,x,y,z,...r);
     // 不对称棱锥、耳廓和帽尖。
     function peak(c,points,tip){
       const a=[];
       for(let i=0;i<points.length;i++)a.push(...points[i],...points[(i+1)%points.length],...tip);
       const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
       put(g,c,0,0,0)
     }
     build(box,ball,ring,peak,put);
     geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
     geo.computeVertexNormals();geo.computeBoundingSphere();library.set(key,geo)
   }
   const m=new T.Mesh(geo,lit?paint:glow);m.name=key;parent.add(m);return m
 }
 function make(){
   const obj=new T.Group(),yaw=group(obj),body=group(yaw),head=group(body,0,.212,-.04);
   const r={obj,yaw,body,head,pairs:[],age:0,stride:0,turn:0,look:0,nod:0,pace:0,fear:0,tug:0,flung:0,
     hit:0,bob:0,last:v(),goal:v(),width:.15,goalWeight:0,dance:0,hop:0,beat:0,climb:0,rail:v(),clock:0};
   rigs.set(obj,r);
   piece(body,'coat',(box,ball,ring)=>{
     ball(shirt,0,-.091,0,.184,.193,.144);
     ring(plum,0,-.133,0,.164,.191,.151,10);
     ring(ink,0,-.166,0,.185,.193,.062,10);
     box(gold,0,-.165,-.184,.088,.066,.015);
     box(boot,0,-.165,-.196,.052,.034,.011);
     box(boot,0,-.061,-.152,.049,.345,.018,0,0,-.86);
     box(gold,.049,-.022,-.167,.054,.029,.011,0,0,-.86);
     ring(0x08676f,0,.025,0,.148,.184,.066,10);
     ring(0x14b6a5,0,.056,0,.171,.188,.046,10);
     box(mint,.036,.031,-.178,.122,.048,.018,0,0,-.27)
   });
   r.scarf=piece(body,'knot',(box,ball)=>{
     ball(0x1acab4,0,0,0,.055,.049,.047);
     box(0x078786,.051,-.043,.061,.07,.029,.183,.51,.53,.24);
     box(mint,.084,-.073,.105,.071,.032,.029,.51,.53,.24);
     box(0x17bba2,.115,.012,.079,.06,.023,.265,-.13,.85,.25);
     box(mint,.182,.018,.136,.061,.025,.028,-.13,.85,.25)
   });
   r.scarf.position.set(.148,.036,-.012);
   r.sack=piece(body,'sack',(box,ball,ring)=>{
     ball(0xa3522c,0,-.062,.045,.167,.165,.135);
     ring(0xdf883e,0,-.001,.039,.125,.167,.104,9);
     ring(0x84402c,0,.08,.041,.048,.127,.065,9);
     ring(0xd99741,0,.139,.041,.089,.042,.068,7);
     ring(gold,0,.11,.041,.063,.065,.028,8);
     box(0x813525,.005,-.049,.169,.138,.106,.019,0,0,.19);
     box(ivory,.005,-.047,.18,.114,.085,.014,0,0,.19);
     box(ember,-.002,-.044,.189,.046,.046,.009,0,0,.97);
     box(ivory,-.002,-.044,.195,.015,.016,.008,0,0,.97)
   });
   r.sack.position.set(-.062,-.033,.143);
   piece(head,'muzzle',(box,ball,ring)=>{
     // 近似方形的脸沿用五位车组成员的倒角轮廓。
     ring(skin,0,.058,0,.217,.246,.153,8,0,PI/8);
     ring(skin,0,-.058,0,.246,.206,.081,8,0,PI/8);
     ring(0x72bf3b,0,-.126,0,.206,.129,.054,8,0,PI/8);
     for(const s of [-1,1]){
       ball(skin,.152*s,-.058,-.136,.073,.062,.069);
       ball(lime,.174*s,-.063,-.192,.024,.013,.012,0,-s*.39,s*.23);
       ball(ink,.099*s,.024,-.198,.13,.091,.049,0,-s*.25,.105*s);
       box(ink,.217*s,.029,-.039,.019,.055,.181,0,0,.015*s);
       ring(ivory,.067*s,-.089,-.211,.003,.023,.066,5,-.26,0,-.15*s)
     }
     box(ink,0,.023,-.216,.11,.065,.031);
     ball(leaf,0,-.034,-.227,.049,.029,.039);
     ball(lime,-.004,-.026,-.24,.041,.024,.035)
   });
   r.mouth=piece(head,'mouth',(_,ball)=>{
     ball(ink,0,0,0,.085,.033,.017);
     ball(0xff725e,.008,-.011,-.012,.044,.015,.007)
   });
   r.mouth.position.set(0,-.09,-.201);
   r.eyes=piece(head,'amber',(_,ball)=>{
     for(const s of [-1,1])ball(0xffe277,s*.097,0,0,.077,.057,.024,0,-s*.165,.13*s)
   },false);
   r.eyes.position.set(0,.021,-.238);
   r.pupils=piece(head,'pupils',(_,ball)=>{
     for(const s of [-1,1]){
       ball(ink,s*.092,0,0,.029,.046,.012);
       ball(0xfff9c8,s*.092-.009,.019,-.012,.009,.012,.004)
     }
   },false);
   r.cap=group(head,0,.113,0);
   r.hat=piece(r.cap,'red-cap',(box,ball,ring)=>{
     ring(wine,0,.031,.011,.237,.249,.094,10);
     ring(ember,0,.012,.002,.255,.255,.073,10);
     ring(0xf86135,0,-.022,.002,.257,.256,.013,10);
     ring(0xc42e3a,.025,.105,.017,.118,.214,.105,10,.06,0,-.32);
     ring(wine,.111,.151,.018,.039,.129,.112,8,.085,0,-1.14);
     ball(gold,.205,.137,.018,.061,.061,.061);
     ring(0xffdb66,.204,.139,.018,.063,.064,.014,8);
     box(ink,.207,.115,-.038,.012,.021,.008);
     box(gold,0,.013,-.245,.084,.084,.012,0,0,.785);
     box(wine,0,.013,-.254,.033,.033,.009,0,0,.785);
     for(const i of [-1,0,1])box(ivory,-.112+i*.026,.044,-.218+i*-.016,.01,.04,.012,0,.54,-.38)
   });
   r.mane=piece(r.cap,'wild',(box,ball,ring)=>{
     ring(0x26344a,0,.042,0,.196,.253,.113,10);
     ring(0x465474,0,.129,.015,.129,.21,.09,10);
     for(const s of [-1,1]){
       ring(0xc07b42,.17*s,.106,-.064,.053,.073,.11,7,-.13,0,-s*.49);
       ring(ivory,.195*s,.2,-.066,.001,.055,.136,7,.09,0,-s*.035);
       box(ember,.099*s,.021,-.212,.065,.032,.025,0,-s*.42,-s*.42)
     }
     for(let i=-1;i<=1;i++)ring(0xff6334,0,.172+i*.018,i*.082,.002,.077,.19,5,.53,0,-.22)
   });
   r.mane.visible=false;
   for(const s of [-1,1]){
     const ear=piece(head,'ear'+s,(_,ball,ring,peak,put)=>{
       const rim=[[0,-.075,0],[.126,-.034,-.006],[.26,.119,.065],[.076,.086,.007],[0,.048,0]];
       const side=(tip,c,pts,flip)=>peak(c,(flip?pts.slice().reverse():pts).map(([x,y,z])=>[s*x,y,z]),[s*tip[0],tip[1],tip[2]]);
       side([.112,.022,-.066],skin,rim,s>0);
       side([.112,.018,.082],leaf,rim,s<0);
       side([.11,.022,-.07],coral,[[.035,-.038,-.03],[.113,-.015,-.031],[.207,.089,.028],[.085,.059,-.026]],s>0);
       if(s>0)put(new T.TorusGeometry(.042,.011,5,10),gold,.109,-.059,-.018,.07,.32,-.15);
       else ball(gold,-.095,-.032,-.03,.018,.018,.018)
     });
     ear.position.set(.19*s,.012,.009);
     const brow=piece(head,'brow',(box)=>box(ink,0,0,0,.164,.034,.021));
     const upper=piece(yaw,'sleeve',(_,ball,ring)=>{
       ring(plum,0,0,0,.064,.067,.203,8);
       ring(shirt,0,-.027,0,.067,.07,.045,8);
       ball(shirt,0,.09,0,.064,.053,.064)
     });
     const lower=piece(yaw,'cuff',(_,ball,ring)=>{
       ring(ink,0,0,0,.059,.046,.197,8);
       ball(plum,0,.091,0,.061,.06,.06);
       ring(boot,0,-.037,0,.063,.061,.089,8);
       ring(gold,0,-.071,0,.064,.063,.018,8)
     });
     const mitt=piece(yaw,'grab'+s,(box,ball,ring)=>{
       ball(skin,0,0,0,.073,.067,.071);
       for(let i=-1;i<=1;i++){
         const z=-.041-i*i*-.016;
         ball(leaf,i*.042,-.029,z,.024,.049,.036,.29,0,i*.08);
         ring(ivory,i*.042,-.069,z-.017,.017,.002,.034,5,.52)
       }
       ball(lime,-s*.049,.013,-.051,.033,.048,.033,-.39,0,-s*.33)
     });
     const thigh=piece(yaw,'thigh',(_,ball,ring)=>{
       ring(ink,0,0,0,.073,.061,.167,7);
       ball(shirt,0,-.065,0,.063,.062,.063)
     });
     const shin=piece(yaw,'shin',(_,ball,ring)=>{
       ring(boot,0,0,0,.063,.053,.153,7);
       ring(0xa95635,0,.043,0,.069,.068,.043,7)
     });
     const foot=piece(yaw,'boot',(box,ball)=>{
       ball(boot,0,0,-.021,.083,.059,.119);
       box(ink,0,-.036,-.021,.153,.038,.198);
       box(gold,0,.027,-.076,.061,.023,.043,.39)
     });
     r.pairs.push({s,ear,brow,upper,lower,mitt,thigh,shin,foot})
   }
   r.stars=piece(yaw,'stars',(box,ball)=>{
     for(let i=0;i<3;i++){
       const a=i*2*PI/3,x=.288*sin(a),z=.288*cos(a);
       for(let k=0;k<2;k++)box(i===1?mint:gold,x,.042*i,z,.035,.126,.036,0,a,k*PI/2+.45);
       ball(ivory,.26*sin(a+.45),.025,.26*cos(a+.45),.018,.018,.018)
     }
   },false);
   r.stars.visible=false;
   pose(r);
   return obj
 }
 // 两节手脚从肩 / 胯向道具或地面求解，肘膝取向由 pole 确定。
 const down=v().set(0,-1,0),axis=v().set(0,1,0),d=v(),pole=v(),mid=v(),line=v();
 const base=v(),tip=v(),aim=v(),tmp=v();
 function bone(mesh,a,b,len){
   mesh.position.lerpVectors(a,b,.5);
   line.subVectors(b,a);
   mesh.scale.y=line.length()/len;
   mesh.quaternion.setFromUnitVectors(down,line.normalize())
 }
 function bend(a,b,m,n,L1,L2,limit){
   d.subVectors(b,a);let length=d.length();
   if(length<.01){d.set(0,-1,0);length=.01}else d.divideScalar(length);
   length=min(length,limit);b.copy(a).addScaledVector(d,length);
   pole.addScaledVector(d,-pole.dot(d)).normalize();
   const h=(L1+L2)*.5;
   mid.lerpVectors(a,b,.5).addScaledVector(pole,sqrt(max(.00012,h*h-length*length*.25)));
   bone(m,a,mid,L1);bone(n,mid,b,L2)
 }
 function pose(r){
   const {age:a,pace,stride,fear,tug,flung,dance,beat,hit,wild,climb,hop,goalWeight:reach}=r;
   const out=r.exit,air=out?out.u:0,stolen=out?.loot,thrown=!!out?.thrown;
   const scare=max(fear,tug,flung),wave=sin(a*22),sway=sin(beat),bounce=abs(sway);
   const walk=pace*sin(stride),tense=sin(15*a);
   const wobble=sin(a*5)*.014+sin(stride*2)*.018*pace+.017*scare*wave;
   const hurry=smooth((r.clock-4.9)/1.73);
   const pluck=(.5+.5*sin(a*5.9+max(0,r.clock-5)*5.4))*reach;
   const airborne=max(flung,tug),stumble=fear*(1-airborne);
   const roll=thrown?out.roll*air*PI*1.36:0;
   r.yaw.rotation.set(0,r.turn,roll,'YXZ');
   r.yaw.position.y=r.bob;
   r.body.position.set(.078*dance*sway,wobble+.088*dance*bounce-.041*pluck-.06*hit,
     -.111*hit+.118*reach+.051*tug);
   r.body.rotation.set(-.13*pace-.11*reach-.36*hit+.29*scare-.21*climb,
      -.15*walk+dance*.36*sway+.22*tug*tense,.09*walk+.15*tug*wave-.24*dance*sway-.05*reach,'YXZ');
   r.head.position.set(0,.212+.021*reach,-.04+.041*reach);
   r.head.rotation.set(r.nod+.083*scare+.17*dance*cos(beat*2)+.12*hit+.038*sin(a*4.8),
     r.look-.46*dance*sway+.095*scare*wave,.03*tense+.34*dance*cos(beat)+.18*scare*sin(13*a)+.24*pluck,'YXZ');
   r.cap.rotation.z=.032*sin(a*6)+.11*scare*wave+.15*dance*sway;
   r.cap.position.y=.113+.019*hop+.017*abs(walk);
   r.hat.visible=!wild;r.mane.visible=!!wild;
   r.scarf.rotation.set(.25+pace*.77+.27*sin(a*16)+.43*scare,walk*.32,scare*.55);
   r.sack.rotation.x=.18*abs(walk)+.11*sin(a*7)+.26*dance*bounce+.4*tug;
   r.sack.position.y=-.033+.022*walk+.048*dance*bounce;
   const blink=1-smooth((sin(2.4*a-2.2)-.978)*54)*(1-scare);
   const widen=.88+.28*scare+.14*hit-.24*reach+.12*dance;
   r.eyes.scale.y=max(.069,blink*widen);
   r.pupils.scale.set(1-.39*scare,r.eyes.scale.y*(1-.41*scare),1);
   r.pupils.position.set(-.012*sin(r.look*2)+.01*scare*sin(a*14),.021+.012*r.nod,-.26);
   r.mouth.scale.set(1-.38*scare,.42+1.04*scare+.93*hit+.56*dance+.16*pluck,1);
   r.mouth.rotation.z=.26*(1-scare)*(1-hit);
   r.stars.visible=fear>.2||thrown;
   if(r.stars.visible){r.stars.position.y=.57+wobble;r.stars.rotation.y=a*6.4}
   for(const pair of r.pairs){
     const {s,brow,ear,upper,lower,mitt,thigh,shin,foot}=pair;
     const swing=s*walk,flap=s*wave,stamp=max(0,s*sway);
     ear.rotation.z=s*(.12*sin(7*a+s)+.41*scare+.41*dance*sin(beat*2)-.31*hit-.22*climb);
     ear.rotation.y=s*(-.27*pace-.58*scare+.27*reach);
     brow.position.set(s*.099,.075+.033*scare+.016*dance+(s>0?.016*pluck:0),-.254);
     brow.rotation.set(0,-s*.16,s*(.30+.19*hit-.62*scare-.26*dance));
     base.set(s*.143,.006,0).applyQuaternion(r.body.quaternion).add(r.body.position);
     tip.set(.225*s,-.29+.083*abs(swing)+.031*sin(a*6+s),-.11-swing*.22);
     if(wild)tip.add(tmp.set(s*.039,.104,-.085));
     if(reach>0){
       aim.copy(r.goal).add(tmp.set(s*r.width,.039+.039*sin(a*8+s)+.092*hurry,.034));
       tip.lerp(aim,reach*(1-(1-hurry)*(.154-.154*sin(a*7+s))))
     }
     if(climb>0){
       aim.copy(r.rail);aim.x+=s*.204;aim.applyAxisAngle(axis,-r.turn);
       tip.lerp(aim,climb)
     }
     if(hit>0)tip.lerp(aim.set(s*.165,.111,-.58),hit);
     if(dance>0)tip.lerp(aim.set(s*(.334+.055*bounce),.079+.259*s*sway,-.127-.088*cos(beat)),dance);
     if(stolen)tip.lerp(aim.set(s*out.width,-.122,-.412),smooth(air*6));
     if(scare>0)tip.lerp(aim.set(s*(.363+.046*flap),.176+.16*flap-.17*tug,-.111-.188*s*tense),scare);
     pole.set(s,-.53,.55);bend(base,tip,upper,lower,.203,.197,.502);
     mitt.position.copy(tip);mitt.rotation.set(.26+.53*reach+1.21*hit+1.64*scare+.83*dance,-s*(.39+.43*reach),s*(.06+scare*flap));
     base.set(s*.093,-.191,.012).applyQuaternion(r.body.quaternion).add(r.body.position);
     tip.set(s*(.127+.057*dance+.043*stumble),-.453+.105*max(0,swing)+.133*stamp*dance+.04*stumble*max(0,flap),
       swing*.157+.038*s+.037*dance*sway+.057*reach);
     if(hop>0)tip.lerp(aim.set(s*.172,-.289+.08*s,.133+.105*s),hop);
     if(airborne>0)tip.lerp(aim.set(s*.187,-.33+.09*flap,s*.177*tense),airborne);
     pole.set(.21*s,0,-1);bend(base,tip,thigh,shin,.167,.153,.35);
     foot.position.copy(tip);foot.rotation.set(.31*swing-.28*hop+.42*scare*flap+.41*dance*stamp,-s*.27,.27*scare*tense)
   }
 }
 function advance(o,dt){
   if(!o||o.dead)return;
   const r=rigs.get(o.obj);if(!r||r.exit)return;
   const wild=r.wild=!!o.wild,p=o.p,scale=o.obj.scale.x;
   const first=r.age===0;
   const speed=first?0:hypot(r.last.x-p.x,r.last.z-p.z)/dt;
   r.last.copy(p);r.age+=dt;r.clock=o.clock||0;
   const a=r.age,grabbed=held(o),recent=o.acted!=null&&t-o.acted<.47;
   const panicked=(!wild&&G.stun>0),flying=(!grabbed&&recent&&o.v.lengthSq()>3);
   r.tug=follow(r.tug,+grabbed,23,dt);
   r.fear=follow(r.fear,+panicked,panicked?22:6,dt);
   r.flung=follow(r.flung,+flying,21,dt);
   r.hit=max(0,r.hit-2.65*dt);
   const alert=max(r.tug,r.fear,r.flung);
   const music=o.grooveUntil>t&&!grabbed&&!recent&&!panicked&&r.hit<=0&&(wild||a>.62);
   r.dance=follow(r.dance,+music,music?16:29,dt);
   r.beat=music?(3.5-o.grooveUntil+t)*2*PI:r.beat+dt*2*PI;
   r.hop=wild?0:(1-smooth((a-.18)/.46))*(1-alert);
   r.climb=wild?0:(1-smooth((a-.1)/.21))*(1-alert);
   r.pace=follow(r.pace,sat(speed*.56)*(1-alert)*(1-r.dance),11,dt);
   r.stride+=dt*(3.9+min(9,speed*3.4));
   const watch=crew[seat]?.p||p;
   const target=wild?null:('critterMark' in o?o.critterMark:
      goods.find(b=>!b.dead&&b.kind!=='empty'&&!held(b)&&(!G.team||!sortProtected(b))));
   const focus=wild?watch:target?.p||watch;
   const dx=focus.x-p.x,dz=focus.z-p.z,dist=hypot(dx,dz);
   const angle=atan2(-dx,-dz);
   const player=atan2(p.x-watch.x,p.z-watch.z);
   const facing=grabbed||panicked||music?player:angle*(1-r.climb);
   r.turn=first?facing:r.turn+wrap(facing-r.turn)*(1-exp(-dt*(wild?12:8)));
   const glance=wild||alert>.2||music?1:smooth((sin(2.84*a-.68)-.24)*1.5);
   const glanceAngle=wrap(angle+wrap(player-angle)*glance-r.turn);
   r.look=follow(r.look,min(1.1,max(-1.1,glanceAngle)),12,dt);
   const lookDown=wild?.18:target?-.178:0;
   r.nod=follow(r.nod,mix(lookDown,wild?.23:alert>.2?.17:.355,glance),9,dt);
   const reaching=target?smooth((1.01-dist)/.52)*smooth((a-.44)/.44)*(1-alert)*(1-r.dance):0;
   r.goalWeight=follow(r.goalWeight,reaching,12,dt);
   // 双手先撑尾栏，身体跃过挡板。着地后让脚贴车斗，抓起时回归实体位置。
   const floor=.51+.64*smooth((p.z-2.625)/.235);
   const landing=wild?-.141*abs(sin(t*10))/scale*(1-r.pace*.58):min(.15,max(-.225,floor-p.y))*smooth((a-.31)/.38);
   const leap=wild?0:-.332*r.climb+.155*sin(PI*sat((a-.108)/.396));
   r.bob=(landing+leap)*(1-max(r.tug,r.flung));
   r.rail.set(0,.686-p.y-r.bob,2.882-p.z);
   if(target){
     r.goal.subVectors(target.p,p).applyAxisAngle(axis,-r.turn).divideScalar(scale);
     r.goal.y-=r.bob;r.width=min(.249,target.r*.91+.018)
   }
 }
 function bite(o){
   const r=rigs.get(o.obj);if(r)r.hit=1
 }
 // 离场由纯视觉副本承接，原碰撞体和货物仍在命中那一帧完成结算。
 function leave(o,target=null,timeout=false){
   if(!o||o.dead)return;
   const r=rigs.get(o.obj);if(!r||r.exit)return;
   const carrier=group(root);
   carrier.position.copy(o.p);carrier.scale.copy(o.obj.scale);carrier.add(r.yaw);r.obj=carrier;
   rigs.delete(o.obj);
   const thrown=!target&&!timeout,roll=o.v.x?Math.sign(o.v.x):o.p.x>=0?1:-1;
   const start=o.p.clone(),push=v().set(roll*.78,0,3.9);
   if(thrown){
     push.set(o.v.x,0,o.v.z);
     if(push.lengthSq()<2)push.subVectors(o.p,crew[seat].p).setY(0);
     if(push.lengthSq()<.01)push.z=1;
     push.normalize().multiplyScalar(4.1)
   }
   if(!thrown)push.z=max(3.2,4.75-o.p.z);
   const loot=target?target.obj.clone():null;
   if(loot){carrier.add(loot);loot.position.subVectors(target.p,o.p)}
   const e=r.exit={r,route:G,start,push,thrown,roll,u:0,loot,turn:r.turn,bob:r.bob,
     at:loot?.position.clone(),width:min(.234,(target?.r||.16)+.019)};
   r.wild=!!o.wild;r.hit=r.climb=r.dance=r.tug=r.goalWeight=0;
   r.flung=+thrown;r.fear=+thrown;
   departures.push(e)
 }
 function departuresTick(dt){
   for(let i=departures.length-1;i>=0;i--){
     const e=departures[i],{r,thrown,loot}=e;
     const u=e.u+=dt/(thrown?.9:1.22);
     if(mode!=='drive'||e.route!==G||u>=1){
       r.obj.removeFromParent();departures.splice(i,1);continue
     }
     if(!dt)continue;
     const f=thrown?u:smooth(u);
     r.obj.position.copy(e.start).addScaledVector(e.push,f);
     r.obj.position.y+=4*u*(1-u)*(thrown?1.41:1.1)-u*u*1.62;
     r.age+=dt;r.stride+=dt*13;r.pace=thrown?0:1;
     r.hop=sin(u*PI);r.bob=e.bob*(1-smooth(u*5));
     r.turn=e.turn+e.roll*(thrown?u*3.9:smooth(u)*1.74);
     r.look=thrown?0:-e.roll*.58*sin(u*PI);r.nod=thrown?.12:.18;
     if(loot){
       aim.set(0,-.164+r.bob,-.414).applyAxisAngle(axis,r.turn);
       loot.position.lerpVectors(e.at,aim,smooth(u*5.6));loot.rotation.y=r.turn
     }
   }
 }
 function step(dt){
   if(!(dt>0))return;
   advance(thief,dt);advance(wildTarget(),dt);departuresTick(dt)
 }
 function draw(o){
   if(!o||o.dead)return;
   const r=rigs.get(o.obj);if(!r||r.exit)return;
   o.obj.rotation.set(0,0,0);o.obj.position.copy(o.p);pose(r)
 }
 function view(){
   draw(thief);draw(wildTarget());departuresTick(0);
   for(const e of departures)pose(e.r)
 }
 return {make,step,view,leave,bite}
})();
