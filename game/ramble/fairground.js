// 夜市整蛊袋。玩具不入 goods，压力、飞行和反击只用行车物理时钟。
const fairground=(()=>{
 const T=THREE,{sin,cos,min,max,abs}=Math,people=truck.people;
 const soda='Backslash',fish='Quote',pilot='Backquote',button=k=>k===soda?'\\':k===fish?"'":String.fromCharCode(96);
 const one=x=>clamp(x,0,1),ease=x=>one(x)**2*(3-2*one(x)),wrap=x=>Math.atan2(sin(x),cos(x));
 const human=i=>i===seat||duo&&i===0,owns=()=>!!meta.up?.pranks;
 const point=i=>crew[i].p.clone().addScaledVector(up,.525);
 const aim=(i,j)=>point(j).sub(point(i)).normalize();
 const side=(d,sign=1)=>d.clone().cross(up).normalize().multiplyScalar(sign);
 const turn=(i,j)=>{const d=aim(i,j);return Math.atan2(-d.x,-d.z)};
 const forward=i=>crew[i].walking?crew[i].facing||0:i===2?PI:0;
 const id=p=>people.indexOf(p),keyFor=(i,k)=>duo&&i===0?pilot:k;
 const road=()=>mode==='drive'&&!G.bazaar&&!pause;
 const moving=()=>!practice&&(G.speed>.1||keys.ArrowUp||keys.ArrowDown||!seat&&!crew[0]?.walking&&keys.KeyW);
 const layer=document.createElement('div');
 layer.id='ffBag';
 layer.innerHTML='<div class="ffFoam" hidden></div><div class="ffMain" hidden></div><div class="ffPilot" hidden></div>';
 $('play').append(layer);
 const [lens,main,left]=layer.children;
 for(let n=0;n<14;n++){
   const dot=document.createElement('i');
   dot.style.cssText='left:'+(n%2?95-n%4*2:2+n%5*1.9)+'%;top:'+(12+n*17%71)+'%;width:'+(2+n%6)+'%;';
   lens.append(dot)
 }
 const suits=people.map(p=>({p,wet:0,until:-1,from:null,mark:null,foam:null}));
 const suit=i=>suits.find(s=>s.p===people[i]);
 const wet=i=>suit(i)?.until>t;
 let actors,can,tab,tail,fin,toy,jet,burst,seen,back,round,cling,prompt,driver,restore,seq=0,voice;
 const dummy=new T.Object3D();
 // 在原有的声音总线上生成四种小动静，同步静音和暂停设置。
 function sound(name,tone,noise){
   if(name==='ffShake'){
     noise(2150,.097,.104);noise(3920,.059,.068,.066);
     tone(396,681,.077,.068,.026,'triangle');tone(810,507,.074,.045,.076)
   }else if(name==='ffSpray'){
     tone(584,235,.083,.097,0,'triangle');noise(5100,.079,.195);
     for(let n=0;n<6;n++){
       noise(1810+n*311,.192,.085,.042+n*.052);
       tone(407+n*84,860+n*151,.091,.047,.063+n*.061)
     }
   }else if(name==='ffFish'){
     for(const [f,x,d] of [[450,0,.132],[720,.112,.184],[344,.285,.138]]){
       tone(f,f*.53,d,.063,x,'triangle',.048);
       tone(f*1.91,f*.88,d,.027,x+.021,'sawtooth');noise(590,.095,.054,x)
     }
   }else if(name==='ffBoing'){
     tone(206,971,.093,.099,0,'triangle');
     tone(951,312,.189,.079,.064);tone(323,588,.131,.048,.171);
     noise(1360,.078,.118)
   }
 }
 // 果味喷罐、吸盘鱼和泡沫均为模型。第一次掏出来才分配网格。
 function model(){
   if(actors)return;
   const group=p=>{const q=new T.Group();p.add(q);return q};
   const material=new Map();
   const bead=new T.SphereGeometry(1,10,7),cube=new T.BoxGeometry(1,1,1),
     disk=new T.CylinderGeometry(1,1,1,16),ring=new T.TorusGeometry(1,.15,6,18);
   function block(parent,shape,tint,x,y,z,a,b,c){
     if(!material.has(tint))material.set(tint,new T.MeshStandardMaterial({
       color:tint,roughness:.53,emissive:tint,emissiveIntensity:.13,flatShading:true
     }));
     const mesh=new T.Mesh(shape,material.get(tint));
     mesh.position.set(x,y,z);mesh.scale.set(a,b,c);parent.add(mesh);return mesh
   }
   const mint=0x22baba,cream=0xfff3cf,orange=0xff802c,red=0xd33c30,navy=0x162d45,
     steel=0xc1e0db,sky=0x82daff,white=0xfffdf5;
   actors=group(root);
   can=group(actors);
   block(can,disk,mint,0,0,0,.096,.252,.096);
   for(const s of [-1,1]){
     block(can,disk,steel,0,s*.136,0,.091,.027,.091);
     block(can,disk,cream,0,s*.103,0,.098,.021,.098);
     block(can,disk,orange,0,0,s*.097,.074,.009,.074).rotation.x=PI/2;
     block(can,disk,cream,0,0,s*.104,.059,.008,.059).rotation.x=PI/2;
     for(let q=0;q<3;q++)block(can,cube,orange,0,0,s*.109,.105,.009,.006).rotation.z=PI*q/3
   }
   block(can,disk,navy,0,.151,-.036,.027,.009,.031);
   tab=block(can,ring,cream,0,.155,.019,.023,.042,.026);
   tab.rotation.x=PI*.48;
   toy=group(root);
   // 鱼嘴朝 -X，尾鳍单独摆动；眼睛在两侧，来回拍都看得见。
   block(toy,bead,0xffb236,0,0,0,.201,.112,.097);
   block(toy,bead,cream,-.015,-.042,0,.167,.074,.091);
   block(toy,disk,red,-.192,0,0,.036,.08,.036).rotation.z=PI/2;
   block(toy,new T.CylinderGeometry(.081,.035,.053,14),red,-.247,0,0,1,1,1).rotation.z=PI/2;
   block(toy,ring,0xf95d44,-.273,0,0,.077,.077,.077).rotation.y=PI/2;
   fin=block(toy,bead,orange,.03,.088,0,.085,.066,.018);fin.rotation.z=-.42;
   for(const s of [-1,1]){
     block(toy,bead,white,-.121,.043,.065*s,.053,.053,.043);
     block(toy,bead,navy,-.137,.044,.101*s,.024,.026,.012);
     block(toy,bead,white,-.143,.054,.112*s,.008,.009,.007);
     block(toy,bead,red,-.107,-.017,.082*s,.029,.016,.009);
     block(toy,bead,orange,.044,-.023,.099*s,.057,.025,.014).rotation.z=-.4;
     for(let n=0;n<2;n++)block(toy,bead,red,.071+.055*n,.041,.078*s-.02*s*n,.013,.053,.011).rotation.z=.27
   }
   tail=group(toy);tail.position.x=.167;
   for(const s of [-1,1])block(tail,bead,orange,.06,.055*s,0,.101,.043,.027).rotation.z=s*.67;
   for(const w of suits){
      const g=w.foam=group(w.p.head);g.visible=false;
      for(let n=0;n<15;n++){
        const x=n<10?-.179+.04*n:(n%2?1:-1)*(.135+.022*(n%4));
        const y=n<10?-.079+.018*cos(n*2.7):.03+.025*(n%3);
        const r=n<10?.039+.012*(n%3):.031+.013*(n%3);
        block(g,bead,n%3?white:0xa5efff,x,y,-.292-.017*sin(n),r,r*.93,r)
      }
   }
   jet=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:white}),42);
   for(let n=0;n<42;n++)jet.setColorAt(n,new T.Color([sky,white,0xc7ffef,0xfff3cb][n%4]));
   jet.frustumCulled=false;actors.add(jet);
   actors.visible=toy.visible=can.visible=jet.visible=false
 }
 function park(){
   if(!actors)return;
   actors.visible=toy.visible=can.visible=jet.visible=false;
   if(toy.parent!==root)root.add(toy)
 }
 function cancel(){
   round=prompt=cling=back=burst=driver=null;
   if(voice&&G.shout===voice)banter.stop();
   voice=null;
   park();lens.hidden=main.hidden=left.hidden=true;
   for(const w of suits){w.until=-1;w.mark=w.from=null;if(w.foam)w.foam.visible=false}
 }
 function reset(){cancel();seen=G;seq=0;restore=null}
 function danger(){
   if(!road()||G.fall||G.edge?.level||G.gate||G.edge?.stuck||G.bounce>.22||autoGrab||
      crew.some(c=>c.loose||c.flight)||thief&&!thief.dead||G.parcelCase?.birds?.some(b=>!b.o.dead&&!b.leave))return true;
   if(!practice&&G.started){
     if(G.reverse||G.total-G.s<19||G.braking&&G.speed>1.5)return true;
     const q=nextPit();if(q&&G.speed>1.4&&q.s-G.s<max(5,G.speed*1.4))return true
   }
   return false
 }
 const busy=()=>G.act||G.actionWheel||G.salute||G.invite||G.drink||G.supply?.open||G.team?.tray||
    G.courier?.state==='offer'||G.parcelCase?.scan||G.parcelCase?.touch||
    G.radio&&G.radio.until>t&&!G.radio.done&&['directions','help'].includes(G.radio.kind);
 function free(i){
   if(!crew[i]||crew[i].loose||crew[i].flight||G.team?.rig?.owner===i||G.courier?.to===i)return false;
   if(!i&&moving())return false;
   return i!==seat||!hands.some(Boolean)
 }
 const near=(i,j)=>i!==j&&free(j)&&crew[i].p.distanceTo(crew[j].p)<4.64;
 function pick(i,exact=false){
   if(duo&&i===0)return near(0,seat)?seat:-1;
   const p=eye(),d=dir();
   let best=-1,rank=-Infinity;
   for(const c of crew){
     const j=c.i;if(!near(i,j))continue;
     const v=point(j).sub(p),z=v.dot(d),l=v.length();
     v.addScaledVector(d,-z);
     const miss=Math.hypot(v.x,v.z,max(0,abs(v.y-.12)-.38));
     const hit=z>.1&&miss<.334+.133*z;
     if(!hit&&exact)continue;
     const n=hit?20-2.1*miss-l*.19:(duo&&!j?8:0)+z/max(.1,l)-l*.77;
     if(n>rank){best=j;rank=n}
   }
   return best
 }
 function tell(line,i=seat,duration=1.9){prompt={line,i,until:t+duration}}
 function log(i,line){
   if(Array.isArray(G.log))G.log.push({who:i,t,msg:line,gesture:true,gag:true});
   tell(line,i)
 }
 function say(i,kind){
   if(G.shout?.line?.end>t||G.radio?.until>t&&!G.radio.done||busy())return;
   banter.call(kind,i);voice=G.shout
 }
 function look(i,j){
   if(i===seat&&!crew[i].walking&&!hands.some(Boolean)&&aim(i,j).dot(dir())<.908){
     aimAt(point(j));if(!i)restore={yaw,pitch}
   }
   if(duo&&(i===0||j===0))driver={who:i===0?j:i,at:t,until:t+3.52}
 }
 function driverLook(){
   if(!driver||!duo||moving()||!road()||driver.until<t)return 0;
   return turn(0,driver.who)*ease((t-driver.at)/.32)*ease((driver.until-t)/.43)
 }
 function react(i,j,kind,span=.82){
   suit(i).mark={who:people[j],at:t,kind,span}
 }
 function start(i,j,k,code,bot=false){
   if(!free(i)||!near(i,j))return false;
   model();
   roadGags.cancel();
   if(!bot)look(i,j);
   if(duo&&i===0&&j===seat)look(j,i);
   const fromFish=k===fish&&cling&&id(cling.p)>=0?point(id(cling.p)):null;
   if(fromFish){fromFish.y-=.061;cling=null;audio('ffBoing')}
   const wipe=k===soda&&wet(i);
   if(wipe){suit(i).until=min(suit(i).until,t+.29);react(i,j,'wipe',.35)}
   back=prompt=null;
   round={i,j,src:people[i],dst:people[j],k,code,bot,at:t,release:bot?t+.58:null,
      u:0,power:0,launch:null,shake:-1,deflect:false,hops:0,fromFish,wipe,sameDuo:duo};
   audio(k===fish?'wind':'ffShake');
   return true
 }
 function key(code){
   if(!road()||!owns())return false;
   if(seen!==G)reset();
   if(['BracketLeft','BracketRight','Slash'].includes(code)){
     if(round||back||prompt||driver){round=back=prompt=driver=null;park()}
     return false
   }
   if(code!==soda&&code!==fish&&!(duo&&code===pilot))return false;
   if(danger()||busy())return true;
   const i=code===pilot?0:seat;
   if(!free(i)){tell(!i&&moving()?'司机停稳再玩':'先放下手里的东西',i);return true}
   if(round){
     if(round.j===i&&!round.self&&code===keyFor(i,round.k)){
       round.deflect=true;react(i,round.i,'block',1.08);audio('wind')
     }else if(round.i===i&&code!==round.code&&!round.launch){
       round=driver=null;park();tell('收手，没被发现。',i,1)
     }
     return true
   }
   const mine=cling?.p===people[i],w=suit(i);
   const k=code===pilot?(mine?fish:wet(i)?soda:seq%2?soda:fish):code;
   const previous=k===fish&&mine?cling.by:k===soda&&wet(i)?w.from:null;
   let j=pick(i,true);
   if(j<0&&previous&&near(i,id(previous)))j=id(previous);
   if(j<0)j=pick(i);
   if(j<0){tell('靠近一位空手的同伴',i);return true}
   if(start(i,j,k,code)&&code===pilot)seq++;
   return true
 }
 function release(code){
   if(round?.code===code&&round.release==null)round.release=t
 }
 // 手里的玩具与飞出的玩具用同一个出手点。摇罐按松手时的压力定射程。
 function grip(a){
   const {i,j}=a,d=aim(i,j),r=side(d),age=t-a.at;
   const hold=a.launch!=null?1:a.power;
   const wave=a.k===soda&&a.launch==null?sin(age*(27+age*4))*(.6+.4*hold):0;
   const push=a.launch!=null?sin(PI*min(1,a.u*1.85)):0;
   const base=point(i);
   if(crew[i].walking||i===4)base.y+=.21;
   base.addScaledVector(d,.467+.038*wave+.134*push);
   base.addScaledVector(r,.212+.032*wave+.046*hold);
   base.y+=-.156+.067*wave+.041*push;
   if(a.fromFish)base.lerp(a.fromFish,1-ease(age/.317));
   if(a.wipe)base.lerp(point(i).addScaledVector(d,.32).addScaledVector(r,.09),1-ease(age/.284));
   const axis=up.clone().addScaledVector(d,.25+wave*.47+(a.launch!=null?1.31:0)).normalize();
   return {base,d,r,axis}
 }
 function launch(a,over){
   const {i,j}=a;
   a.launch=t;a.self=over;
   const {base,d,axis}=grip(a),splash=a.k===soda;
   a.origin=base.clone();
   if(splash)a.origin.addScaledVector(axis,.155);
   const distance=point(i).distanceTo(point(j));
   a.spent=splash&&!over&&distance>2.1+2.93*a.power;
   a.end=over?point(i).addScaledVector(d,.242):point(j).addScaledVector(d,splash?-.26:-.529);
   if(a.spent)a.end.lerp(a.origin,.21);
   a.mark=crew[j].p.clone();
   a.span=over?.29:(human(j)?.74:.416)+.074*distance-.167*a.power;
   audio(splash?'ffSpray':'ffBoing');
   if(over){react(i,j,'wipe');a.deflect=false}
   if(!human(j)&&!over){
     const hit=suit(j).mark;
     if(hit&&hit.kind==='got'&&hit.who===a.src&&t-hit.at<1.61)a.deflect=true
   }
 }
 function path(a,u){
   const q=one(u),h=4*q*(1-q),p=a.origin.clone().lerp(a.end,q);
   p.y+=h*(a.k===fish?.135+.185*(1-a.power):.045+.064*(1-a.power));
   return p
 }
 function rebound(a,slip){
   const {i,j}=a;
   const start=path(a,a.u);
   if(slip){const w=suit(j);w.until=t+.09;w.from=null}
   [a.src,a.dst]=[a.dst,a.src];a.i=j;a.j=i;
   a.hops++;a.u=0;a.deflect=false;a.launch=t;a.self=a.spent=false;
   a.origin=start;a.end=point(i).addScaledVector(aim(i,j),a.k===fish?.529:.26);
   a.span=max(.43,(human(i)?.89:.62)-.073*a.hops);a.mark=crew[i].p.clone();
   react(j,i,'block',.54);audio('ffBoing');
   log(j,names[j]+(slip?'脸上一滑，咸鱼弹回了':a.k===fish?'把咸鱼拍回了':'把泡泡挡回了')+names[i]+(a.hops>1?'　连弹 ×'+a.hops:''))
 }
 function land(a,miss){
   const i=a.i,j=a.self?i:a.j,n=names[i],v=names[j],k=a.k;
   round=null;
   if(miss){
     react(a.j,i,'dodge');audio('unwind');
     log(a.spent?i:a.j,a.spent?n+'的泡泡还没喷到'+v+'就散了':v+'闪开了，'+n+'又打了个空');
     return
   }
   if(k===soda){
     const w=suit(j);w.wet=t;w.until=t+2.95+a.power*2.12;w.from=a.src;
     burst={p:a.end.clone(),since:t};
     audio('pop');
     log(i,a.self?n+'摇得太猛，自己长了泡泡胡子':n+'把'+v+(people[j]===suits[1].p?'的眼镜喷成了奶盖':'喷成了白胡子'))
   }else{
     cling={p:people[j],by:people[i],at:t,end:t+6.15,squeak:t+1.32};
     audio('ffFish');log(i,n+'把吸盘咸鱼贴在了'+v+'脸上'+(a.hops?'　来回 '+a.hops+' 次':''))
   }
   if(!a.self)react(i,j,'happy',.84);
   react(j,a.self?a.j:i,'got',1.66);say(j,'what');
   if(!human(j)&&human(i))back={from:people[j],to:people[i],kind:k,at:t+(k===fish?2.14:1.73)}
 }
 function step(dt){
   if(seen!==G)reset();
   if(restore){
     if(seat!==0||abs(wrap(yaw-restore.yaw))>.28||abs(pitch-restore.pitch)>.32)restore=null;
     else if(moving()){restore=null;resetLook()}
   }
   if(!actors&&!prompt)return;
   if(!owns()||danger()){cancel();return}
   if(voice&&voice!==G.shout)voice=null;
   if(driver&&(moving()||!duo||driver.until<t))driver=null;
   if(prompt?.until<t)prompt=null;
   if(burst&&t-burst.since>.49)burst=null;
   for(const w of suits){
     if(w.mark&&t-w.mark.at>w.mark.span)w.mark=null;
     if(id(w.p)===0&&moving()){w.until=-1;w.mark=null}
     if(w.until<t&&w.foam)w.foam.visible=false
   }
   if(cling){
     const j=id(cling.p);
     if(j<0||!j&&moving()||t>cling.end){cling=null;if(back?.kind===fish)back=null}
     else if(t>cling.squeak&&!busy()){
       audio('ffFish');cling.squeak=t+1.91
     }
   }
   if(busy()){
     round=driver=back=prompt=null;
     if(actors){can.visible=false;jet.visible=false}
     return
   }
   if(back&&!round&&t>=back.at){
     const b=back,i=id(b.from),j=id(b.to);
     const ready=b.kind===fish?cling?.p===b.from:wet(i);
     if(!ready||i<0||j<0||human(i)||!human(j)||!near(i,j)||!free(i)||t-b.at>1.39)back=null;
     else if(!hands.some(Boolean))start(i,j,b.kind,null,true)
   }
   const a=round;
   if(!a)return;
   const {i,j}=a;
   if(a.sameDuo!==duo||a.src!==people[i]||a.dst!==people[j]||!free(i)||!free(j)||!human(i)&&!human(j)){
     round=driver=null;park();return
   }
   if(a.launch==null){
     if(a.release==null&&a.code&&!keys[a.code])a.release=t;
     const age=t-a.at,held=(a.release??t)-a.at;
     a.power=one(.24+held/1.94);
     if(!a.bot&&i===seat&&!a.deflect&&a.release==null&&age>.21){
       const z=pick(i,true);
       if(z>=0&&z!==j){a.j=z;a.dst=people[z];if(duo&&!z)look(i,z)}
     }
     if(a.k===soda){
       const beat=Math.floor(age*5.3);
       if(beat!==a.shake&&a.release==null){a.shake=beat;if(beat>0)audio('ffShake')}
     }
     const minTime=(a.fromFish||a.wipe)?.456:.318;
     if(age>=minTime&&(a.release!=null||age>=1.724))launch(a,a.k===soda&&held>=1.71);
     return
   }
   a.u=one((t-a.launch)/a.span);
   const miss=!a.self&&(a.spent||crew[j].p.distanceTo(a.mark)>.77);
   if(!a.self&&!miss&&a.u>=.77&&(a.deflect||a.k===fish&&wet(j))){
     rebound(a,!a.deflect);return
   }
   if(a.u>=1)land(a,miss)
 }
 function spray(a){
   let count=0;
   function add(p,r,k){
     dummy.position.copy(p);dummy.rotation.set(k*5,t*8+3*k,0);
     dummy.scale.setScalar(r);dummy.updateMatrix();jet.setMatrixAt(count++,dummy.matrix)
   }
   if(a?.k===soda&&a.launch!=null){
     const u=a.u;
     for(let n=0;n<28;n++){
       const q=u-n*.023;
       if(q<0)break;
       const p=path(a,q),z=t*16+7.2*n,s=.012+(.025+.05*a.power)*q;
       p.x+=s*sin(z);p.y+=s*cos(z*.811);p.z+=s*sin(z*.623);
       add(p,(.013+.008*(n%4))*(1+a.power*.29),n)
     }
   }
   if(burst){
     const u=one((t-burst.since)/.49);
     for(let n=0;n<14;n++){
       const p=burst.p.clone(),angle=n*2.4;
       p.x+=u*cos(angle)*.358;p.z+=u*sin(angle)*.253;
       p.y+=u*(.13+.121*(n%5))-.54*u*u;
       add(p,(.022+.011*(n%3))*(1-u),n)
     }
   }
   jet.visible=!!count;jet.count=count;
   if(count)jet.instanceMatrix.needsUpdate=true
 }
 function view(){
   if(!actors)return;
   if(!road()||!owns()){park();return}
   const a=round;
   actors.visible=!!a||!!burst;
   can.visible=!!a&&a.k===soda&&!a.hops;
   if(can.visible){
     const g=grip(a);
     can.position.copy(g.base);
     can.quaternion.setFromUnitVectors(up,g.axis);
     can.rotateY(turn(a.i,a.j));can.scale.setScalar(.68+.32*ease((t-a.at)/.19));
     tab.rotation.x=PI*(a.launch!=null?.12:.47)
   }
   spray(a);
   if(toy.parent!==root&&!cling)root.add(toy);
   toy.visible=!!cling||a?.k===fish;
   if(toy.visible){
     tail.rotation.y=.69*sin(t*(cling?21:14));fin.rotation.z=-.42+.17*cos(t*18);
     if(cling){
       const head=cling.p.head;if(toy.parent!==head)head.add(toy);
       const age=t-cling.at,f=sin(age*22)*Math.exp(-age*4.2);
       toy.position.set(.147,-.073-.019*sin(age*9),-.436);
       toy.rotation.set(.31*sin(age*11),.691+.082*sin(age*12),-.24+.38*f+.105*sin(age*9),'YXZ')
     }else{
       const g=grip(a),f=a.launch==null?0:a.u;
       toy.position.copy(a.launch==null?g.base:path(a,f));
       toy.rotation.set(.31*sin(t*13),Math.atan2(g.d.z,-g.d.x),-.064+.214*sin(f*PI)+.139*sin(t*9),'YXZ')
     }
   }
 }
 // 只向现有手臂骨架提供目标点。握实物和救援时不改写橡皮手。
 function hand(c,j,self){
   const i=c.i,a=round;
   if(!actors||!road()||!free(i)||busy())return null;
   const m=suit(i).mark;
   let b=null;
   if(a&&a.i===i)b=a.j;
   else if(a&&a.j===i&&!a.self)b=a.i;
   else if(m)b=id(m.who);
   if(b==null||b<0||i===b)return null;
   const d=aim(i,b),r=side(d,j?1:-1),out=d.clone().negate(),tip=up.clone();
   const p=point(i);let kind='wow',curl=.08,open=.91,amount=1,contact=false;
   if(a&&a.i===i&&!a.hops){
     if(!j)return null;
     const g=grip(a),canInHand=a.k===soda,age=t-a.at;
     p.copy(g.base).addScaledVector(d,-.068).addScaledVector(r,.039);
     p.y-=canInHand?.047:.053;
     out.copy(d).addScaledVector(r,-.64).addScaledVector(up,.14);
     tip.copy(canInHand?g.axis:up).addScaledVector(r,-.24);
     amount=ease(age/.136);
     if(!canInHand&&a.launch!=null){
       amount*=1-ease((a.u-.18)/.52);
       p.addScaledVector(d,.203*sin(a.u*PI));tip.addScaledVector(d,1.22)
     }else{
       kind='pinch';open=.12;curl=canInHand?.86:.63;contact=true
     }
   }else if(a&&a.j===i&&!a.self&&a.deflect){
     if(j)return null;
     p.addScaledVector(d,.432+.164*ease(a.u/.83)).addScaledVector(r,.098);
     p.y+=.053;out.copy(d);tip.addScaledVector(r,.16);open=1
   }else if(m){
     const age=t-m.at,v=one(age/m.span);
     amount=ease(age/.104)*(1-ease((v-.62)/.38));
     if(m.kind==='happy'){
       if(!j)return null;
       p.addScaledVector(d,.388).addScaledVector(r,.266);p.y-=.13;
       kind='thumb';curl=.93;open=.04;out.copy(d)
     }else if(m.kind==='block'){
       if(j)return null;
       p.addScaledVector(d,.41+.24*sin(PI*v)).addScaledVector(r,.24*cos(v*PI));
       tip.addScaledVector(d,v*1.27);out.copy(d)
     }else{
       if(j&&m.kind!=='dodge')return null;
       if(self){
         p.copy(camera.position).add(V(j?.34:-.34,.035,-.548).applyQuaternion(camera.quaternion));
         out.copy(fwd).applyQuaternion(camera.quaternion).negate()
       }else{
         p.addScaledVector(d,.28).addScaledVector(r,.293);p.y+=.066
       }
       if(m.kind==='got'){
         p.addScaledVector(r,.105*cos(age*12));tip.addScaledVector(r,.44*sin(age*12));
         if(cling?.p===people[i]){kind='pinch';open=.19;curl=.77}
       }else if(m.kind==='dodge')p.y+=.118*sin(v*PI)
     }
   }else return null;
   return amount>.005?{p,tip,out,curl,amount,open,kind,contact}:null
 }
 function pose(c,p,self){
   if(!actors||!road())return;
   const i=c.i,w=suit(i),a=round,m=w.mark;
   const damp=w.until>t&&!(i===0&&moving());
   w.foam.visible=damp;
   if(damp){
     const u=1+.05*sin(t*11+i);
     w.foam.scale.setScalar(u*ease((w.until-t)/.41)*(.7+.3*ease((t-w.wet)/.119)));
     w.foam.position.y=-.021*one((t-w.wet)/4)+.008*sin(t*6.1)
   }
   if(c.loose||busy()||!free(i))return;
   const active=a&&(i===a.i||i===a.j&&!a.self);
   const j=active?(i===a.i?a.j:a.i):m?id(m.who):-1;
   if(j<0||j===i)return;
   const defender=active&&i===a.j;
   const age=active?t-a.at:t-m.at,u=active?1:one(age/m.span);
   const wgt=active?ease(age/.235):1-ease((u-.42)/.58);
   const got=m&&m.kind==='got',dodge=m&&m.kind==='dodge',smug=m&&m.kind==='happy';
   const delta=wrap(turn(i,j)-forward(i)),s=Math.sign(delta)||1;
   const recoil=got?sin(21*age)*Math.exp(-4*age):0;
   const duck=dodge?sin(u*PI):0,shake=got?.128*sin(age*19):0;
   const q=new T.Quaternion().setFromEuler(new T.Euler(
     -.16*recoil-.22*duck+(defender&&a.deflect?.21:0),
     clamp(delta,-1.56,1.56)+shake,
     s*(defender?-.134:.084)+.26*recoil+s*.35*duck,'YXZ'));
   p.head.quaternion.slerp(q,wgt);
   p.head.position.y-=.074*recoil+.154*duck;
   p.brows.rotation.z+=wgt*(defender?.19:-.122);
   if(!self&&!(G.shout?.line?.i===i&&t<G.shout.line.end)){
     p.express(!!(smug||active&&!defender||dodge),!!(got||defender),0,true);
     if(got||damp)p.eyes.scale.y*=.42+.25*abs(sin(age*14))
   }
 }
 const cap=(k,text)=>'<kbd>'+button(k)+'</kbd> '+text;
 function show(el,s){
   el.hidden=!s;
   if(s&&el._ff!==s){el._ff=s;el.innerHTML=s}
 }
 function hint(i){
   const a=round;
   if(a&&i===a.j&&!a.self){
     const k=keyFor(i,a.k);
     if(a.deflect)return '<strong>挡好啦</strong>　等'+names[a.i]+'接招';
     return '<strong>'+names[a.i]+(a.k===soda?'要喷你':'扔来咸鱼')+'！</strong>　'+cap(k,a.k===soda?'挡回去':'拍回去')
   }
   if(a&&i===a.i){
     if(a.self)return '砰！摇过头了';
     if(a.launch!=null)return (a.hops?'来回 ×'+a.hops+'　':'')+(a.k===soda?'泡泡冲向':'咸鱼飞向')+names[a.j];
     if(a.k===fish)return (a.fromFish?'揭下咸鱼':'吸盘咸鱼')+'　→　'+names[a.j]+'　松开扔';
     const pressure=one((t-a.at)/1.71);
     return '<b class="ffGauge"><i style="width:'+Math.round(100*pressure)+'%"></i></b>　'+
       (pressure>.78?'<strong>要炸了！快松开</strong>':'松开喷'+names[a.j]+'　过头喷自己')
   }
   if(prompt&&prompt.until>t&&(i===prompt.i||i===seat&&!human(prompt.i)))return prompt.line;
   if(!free(i))return '';
   if(cling?.p===people[i])return '咸鱼上脸！　'+cap(keyFor(i,fish),'揭下再扔');
   if(wet(i))return '泡沫能弹鱼　'+cap(keyFor(i,soda),'擦脸反喷');
   if(a)return '';
   if(duo&&i===0&&t<12)return cap(pilot,seq%2?'摇汽水':'扔咸鱼')+'　再按可挡';
   if(i===seat&&(focus?.kind==='crew'||!G.started&&t<11||practice&&t<11)&&t%7<3.35)
     return cap(soda,'摇汽水')+'　'+cap(fish,'扔咸鱼')+'　同键反击';
   return ''
 }
 function hud(){
   if(!owns()||!road()||danger()||busy()||G.radio?.until>t&&!G.radio.done||!round&&G.travel&&(routes.near()||Math.abs(G.s-G.travel.scenic)<53)){
     lens.hidden=main.hidden=left.hidden=true;return
   }
   const old=$('roadGags');
   if(!round&&old&&!old.hidden&&old.classList.contains('gagPlay')){
     lens.hidden=main.hidden=left.hidden=true;return
   }
   const damp=seat!==0&&wet(seat);
   lens.hidden=!damp;
   if(damp){
     const w=suit(seat);lens.style.opacity=String(.76*one((w.until-t)/.74));
     lens.style.transform='translateY('+Math.round(6*one((t-w.wet)/3))+'%)'
   }
   show(main,hint(seat));show(left,duo?hint(0):'')
 }
 return {key,release,step,view,hud,hand,pose,reset,cancel,driverLook,sound}
})();
