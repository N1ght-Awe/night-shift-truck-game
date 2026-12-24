// 随车恶作剧。人、帽子和贴签跟模型走，切换座位不会把帽子复制一份。
const roadGags=(()=>{
 const T=THREE,players=truck.people,hat='BracketLeft',tag='BracketRight',slash='Slash';
 const {sin,cos,abs,max,min}=Math,unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x));
 const wrap=a=>Math.atan2(sin(a),cos(a)),sideOf=i=>i&1?-1:1;
 const nameOf=p=>names[players.indexOf(p)],capName=['邮差帽','绒球帽','猫耳帽','耳机','头灯帽'];
 const stamps=['轻拿轻放','本人拒收','严禁倒置','到付五元','此面朝上','急件勿催'];
 const paint=['#ba4627','#b72442','#1757a2','#8b3ca0','#136858','#be3722'];
 const ink=[],sheet=new T.PlaneGeometry(.508,.217,8,2);
 // 纸张顺着额头两侧轻轻弯折。贴纸属于 3D 场景，能进后视镜和相机。
 const pos=sheet.attributes.position;
 for(let n=0;n<pos.count;n++)pos.setZ(n,-.71*pos.getX(n)**2);
 function paper(k){
   if(ink[k])return ink[k];
   const c=document.createElement('canvas');c.width=512;c.height=218;
   const b=c.getContext('2d'),red=paint[k];
   b.fillStyle='#ffefc1';b.fillRect(0,0,512,218);
   b.strokeStyle=red;b.lineWidth=9;b.strokeRect(8,8,496,202);
   b.fillStyle=red;b.fillRect(17,17,478,41);
   b.textAlign='center';b.textBaseline='middle';
   b.font='900 31px "Microsoft YaHei",sans-serif';b.fillStyle='#fff9dd';b.fillText('山 城 邮 运     ·     误 贴 件',227,37);
   b.fillStyle=red;b.font='1000 110px "Microsoft YaHei",sans-serif';b.fillText(stamps[k],256,118);
   for(let x=27;x<477;x+=14){b.fillRect(x,179,4+(x%7),18);b.fillRect(x+9,179,2,18)}
   b.fillStyle='#ffc44e';b.beginPath();b.moveTo(450,0);b.lineTo(512,62);b.lineTo(450,62);b.fill();
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return ink[k]=new T.MeshBasicMaterial({map:tex})
 }
 function card(parent){
   const item=new T.Mesh(sheet,paper(0));item.visible=false;parent.add(item);return item
 }
 const wardrobe=players.map((p,i)=>{
   const original=p.headwear,fly=original.clone();fly.visible=false;root.add(fly);
   const stamp=card(p.head);stamp.rotation.y=PI;
   return {p,original,fly,stamp,k:i,tilt:0,reversed:false,label:-1,applied:-99}
 });
 const suit=p=>wardrobe.find(v=>v.p===p),owner=cap=>wardrobe.find(v=>v.original===cap);
 // 行进中的纸签正反面都印字，两位玩家看到的都是顺读文字。
 const parcel=card(root),backOfSheet=sheet.clone(),uv=backOfSheet.attributes.uv,reverse=[];
 for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
 function verso(k){
   return reverse[k]??=new T.MeshBasicMaterial({map:paper(k).map,side:T.BackSide})
 }
 const otherSide=new T.Mesh(backOfSheet,verso(0));parcel.add(otherSide);
 const panel=document.createElement('div');panel.id='roadGags';panel.hidden=true;
 const left=document.createElement('div');left.id='gagLeft';left.hidden=true;
 $('play').append(panel,left);
 let game,act,echo,revenge,voice,driver,history,peek,serial=0,restore=null,nextDriver=tag;
 // 数据只在输入和物理帧中前进。两个视口、相机和后视镜只读取当前状态。
 function parkProps(){
   parcel.visible=false;
   for(const w of wardrobe){w.fly.visible=false;w.p.headwear.visible=true}
 }
 function cancel(){
   act=revenge=echo=driver=peek=null;
   if(voice&&G.shout===voice)banter.stop();
   voice=null;parkProps();panel.hidden=left.hidden=true
 }
 function reset(){
   cancel();game=G;serial=0;history=restore=null;nextDriver=tag;
   for(const w of wardrobe){
     if(w.original.parent!==w.p.head)w.p.head.add(w.original);
     w.p.headwear=w.original;w.original.visible=true;w.original.position.set(0,0,0);w.original.rotation.set(0,0,0);
     w.tilt=0;w.reversed=false;w.label=-1;w.applied=-99;w.stamp.visible=false
   }
 }
 const friend=i=>i===seat||duo&&i===0;
 const driving=i=>!G.bazaar&&!practice&&i===0&&!crew[i].walking&&
    (G.speed>.12||keys.ArrowUp||keys.ArrowDown||seat===0&&keys.KeyW);
 const danger=()=>{
   if(mode!=='drive'||G.fall||G.edge?.level||G.gate||crew.some(c=>c.loose||c.flight)||autoGrab)return true;
   if(G.bazaar)return false;
   if(thief&&!thief.dead||G.bounce>.21||G.parcelCase?.birds?.some(d=>!d.o.dead&&!d.leave))return true;
   if(G.started&&!practice){
     if(G.reverse||G.total-G.s<18||G.edge?.stuck||G.speed>1.4&&G.braking)return true;
     const pit=nextPit();
     if(pit&&pit.s-G.s<max(5,G.speed*1.35)&&G.speed>1.3)return true
   }
   return false
 };
 function busy(){
   return G.act||G.actionWheel||G.salute||G.invite||G.gate||G.drink||G.team?.tray||G.supply?.open||
     G.courier?.state==='offer'||G.parcelCase?.scan||G.parcelCase?.touch||
     G.radio&&G.radio.until>t&&!G.radio.done&&['directions','help'].includes(G.radio.kind)
 }
 function available(i){
   const c=crew[i];if(!c||c.loose||c.flight||G.courier?.to===i||G.team?.rig?.owner===i)return false;
   if(G.bazaar&&(c.catching?.until>t||c.jolt?.until>t||G.bazaar.volley?.to===i&&G.bazaar.volley.until>t&&G.bazaar.volley.o.flight))return false;
   const grip=i===seat?hands:duo&&i===0?G.bazaar?.other?.hands:null;
   return !grip||!grip.some(h=>h&&h.o?.kind!=='camera')&&grip.filter(Boolean).length<2
 }
 const face=i=>crew[i].p.clone().addScaledVector(up,.528);
 const distance=(i,j)=>crew[i].p.distanceTo(crew[j].p);
 const limit=()=>G.bazaar?6.7:4.75;
 const eligible=(i,j)=>i!==j&&!driving(j)&&available(j)&&distance(i,j)<=limit();
 // 先看射线穿过的是谁，再看视野里的人。没人对准时只挑一个离得近的同伴。
 function aim(i,exact=false){
   const other=G.bazaar?.other,first=i===seat;
   if(first&&G.bazaar){
     // 自由光标和 Y 选人都按货站自己的准星算，手上有货时不接管视角。
     const target=bazaar.look();
     if(target?.kind==='crew'&&eligible(i,target.i))return target.i
   }
   const eyePos=first?eye():face(i),d=first?dir():fwd.clone().applyEuler(new T.Euler(other?.pitch||0,other?.yaw||0,0,'YXZ'));
   let best=-Infinity,pick=-1;
   for(const c of crew){
     const j=c.i;
     if(!eligible(i,j))continue;
     const v=face(j).sub(eyePos),dist=v.length(),n=v.dot(d);
     const off=v.addScaledVector(d,-n),miss=Math.hypot(off.x,off.z,max(0,abs(off.y-.13)-.41));
     const front=n>.09&&miss<.33+n*.18;
     if(exact&&!front)continue;
     const priority=front?30-miss/(.37+n*.18)-dist*.16:duo&&friend(j)?6:0;
     const score=priority+(front?0:n/max(.01,dist)*.63)-dist*.91;
     if(score>best){pick=j;best=score}
   }
   return pick
 }
 function direct(i){
   if(duo&&i===0&&eligible(0,seat))return seat;
   const z=aim(i,true);if(z>=0)return z;
   if(duo&&i===seat&&eligible(i,0))return 0;
   return aim(i)
 }
 function look(i,j){
   if(driving(i)||!available(i)||distance(i,j)<.65)return;
   const target=face(j).addScaledVector(up,.066);
   if(G.bazaar){
     const primary=i===seat,s=primary?G.bazaar:G.bazaar.other;
     if(crew[i].v.lengthSq()>.03||!s)return;
     const y=primary?yaw:s.yaw,x=primary?pitch:s.pitch;
     if(abs(wrap(toward(i,j)-y))>.21||abs(x)>.46){
       s.cursor=null;
       s.pan={p:target,face:true,at:t,duration:.31,yaw:y,pitch:x,gag:true}
     }
     return
   }
   if(i!==seat)return;
   const v=target.clone().sub(eye());
   if(v.normalize().dot(dir())<.963){
     aimAt(target);
     if(i===0&&!G.bazaar&&!practice&&!crew[i].walking)restore={yaw,pitch}
   }
 }
 function say(i,id){
   if(G.act||G.actionWheel||G.shout?.line?.end>t||G.radio?.until>t&&!G.radio.done)return;
   banter.call(id,i);voice=G.shout
 }
 function record(i,text){
   if(Array.isArray(G.log))G.log.push({msg:text,who:i,t,gesture:true,gag:true});
 }
 function popup(text,life=1.45,i=seat){
   peek={text,end:t+life,i}
 }
 function start(i,j,kind,code,bot=false){
   if(!available(i)||!available(j)||!eligible(i,j))return false;
   if(driving(i))return false;
   const src=players[i],dst=players[j],old=suit(src).label;
   const h=i===seat?hands:duo&&i===0?G.bazaar?.other?.hands:null;
   const isReply=old>=0&&kind===tag;
   const turn=bot||friend(j);
   const duration=turn?1.10+min(.26,distance(i,j)*.065):.41+min(.32,distance(i,j)*.079);
   const a=act={i,j,src,dst,kind,at:t,code,hand:h?.[1]?0:1,bot,duration,letGo:bot||!code,
     now:0,travel:0,third:-1,hold:0,k:isReply?old:serial%stamps.length,peel:isReply,
     target:crew[j].p.clone(),solo:!duo};
   if(!bot)look(i,j);
   if(!bot&&duo&&friend(j))look(j,i);
   if(duo&&!G.bazaar&&(i===0||j===0))driver={at:t,end:t+duration+1.66,who:i===0?j:i};
   if(!bot)revenge=null;
   history=null;
   echo=peek=null;audio(kind===hat?'release':'flick');
   return !!a
 }
 function block(a,dodge=false){
   const {i,j,kind}=a;
   if(!dodge&&kind===tag){
     // 挡签时顺手原路贴回，贴签人也能再撕下给别的同伴。
     attach(i,a.k);serial++;
   }
   const line=names[j]+(dodge?'闪开了，'+names[i]+'扑了个空':kind===hat?'护住帽子，拍开了'+names[i]+'的手':'把「'+stamps[a.k]+'」反贴给'+names[i]);
   audio(dodge?'release':'springPop');record(j,line);
   echo={...a,at:t,blocked:true,dodge,line};act=revenge=null;parkProps();
   if(!dodge)say(i,'oh')
 }
 function attach(i,k){
   const w=suit(players[i]);w.label=k;w.applied=t;w.stamp.material=paper(k);w.stamp.visible=true
 }
 function swap(i,j){
   const a=players[i],b=players[j],x=a.headwear,y=b.headwear;
   a.head.add(y);b.head.add(x);a.headwear=y;b.headwear=x;
   for(const k of [i,j]){
     const u=suit(players[k]),worn=u.p.headwear,cap=owner(worn).k;
     u.tilt=u.original===worn?0:sideOf(k)*(.155+.044*(serial%3));
     u.reversed=worn!==u.original&&cap===0&&serial%2===0
   }
 }
 function commit(a){
   const {i,j,kind,k,third}=a,recipient=third>=0?third:i;
   let line;
   if(kind===hat){
     const cap=players[j].headwear,text=capName[owner(cap).k],home=suit(players[recipient]).original===cap;
     swap(j,recipient);
     line=third>=0?names[i]+'把'+names[j]+'的'+text+'扣给了'+names[recipient]:
       names[i]+(home?'从'+names[j]+'手里抢回了'+text:'和'+names[j]+'换了帽子，戴上'+text);
     if(suit(players[recipient]).reversed)line+='，还戴反了';
   }else{
     if(a.peel){const w=suit(a.src);w.label=-1;w.stamp.visible=false}
     attach(j,k);line=names[i]+(a.peel?'把签撕下，回贴给':'给')+names[j]+(a.peel?'':'贴了')+'「'+stamps[k]+'」';
     serial++
   }
   record(i,line);audio(kind===hat?'receive':'parcelWrap');say(j,kind===tag?'worried':a.bot?'got':'what');
   parkProps();echo={...a,at:t,line};act=null;
   history={kind,attacker:a.src,victim:a.dst,at:t};
   // 机器人会等一会儿再伸手。原主换了座、太远、忙于救援时都不强行索回。
   if(!a.bot&&!friend(j)&&friend(i)&&third<0){
     revenge={from:a.dst,to:a.src,kind,when:t+(kind===hat?4.9:3.65)+.24*(j%3)}
   }else revenge=null
 }
 function driverResponse(){
   return duo&&history?.victim===players[0]&&t-history.at<4.65&&players.indexOf(history.attacker)===seat
 }
 function key(code){
   const enter=code==='Enter'||code==='NumpadEnter';
   if(!enter&&code!==hat&&code!==tag&&code!==slash)return false;
   if(mode!=='drive'||pause||G.supply?.open||G.team?.tray||G.gate||code===slash&&!duo)return false;
   if(game!==G)reset();
   const i=duo&&(enter||code===slash)?0:seat;
   const incoming=act&&act.j===i&&!act.travel;
   if(enter&&(!duo||!incoming&&!driverResponse()||G.radio?.until>t&&!G.radio.done||G.invite||G.act))return false;
   if(danger()||busy())return !enter;
   if(incoming){
     block(act);return true
   }
   if(act){
     if(i===act.i&&code!==act.code&&!act.travel){cancel();popup('收手了 · 换个人试试',.9)}
     return !enter
   }
   if(!available(i)){
     const volley=G.bazaar?.volley;
     // 应接的货物有自己的实时提示，接住的那一帧就会变回“装车”。
     if(volley?.to===i&&volley.until>t&&volley.o.flight){peek=null;return !enter}
     popup('先放下货，再捣蛋',1.1,i);peek.waitHand=true;
     return !enter
   }
   if(driving(i)){popup('司机停车后再捣蛋',1.5,i);return !enter}
   const j=direct(i);
   if(j<0){popup('再靠近同伴一点，空手就能玩',1.5,i);return !enter}
   const repeat=history?.victim===players[i]&&history.attacker===players[j];
   const kind=code===slash||enter?repeat?history.kind:nextDriver:code;
   if(!start(i,j,kind,enter?null:code))return false;
   if(code===slash)nextDriver=kind===tag?hat:tag;
   return true
 }
 function release(code){
   if(act?.code===code){act.letGo=true}
 }
 function step(dt){
   if(game!==G)reset();
   if(peek&&(t>=peek.end||peek.waitHand&&available(peek.i)))peek=null;
   if(G.bazaar){
     if(G.bazaar.pan?.gag&&(keys.KeyA||keys.KeyD||keys.KeyW||keys.KeyS))G.bazaar.pan=null;
     if(G.bazaar.other?.pan?.gag&&(keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight))G.bazaar.other.pan=null
   }
   if(restore){
     if(seat!==0||crew[0].walking||abs(restore.yaw-yaw)>.32||abs(restore.pitch-pitch)>.32)restore=null;
     else if(driving(0)){restore=null;resetLook()}
   }
   if(!act&&!revenge&&!echo&&!driver&&!voice)return;
   if(danger()||busy()){cancel();return}
   if(voice&&voice!==G.shout)voice=null;
   if(driver&&(driver.end<=t||driving(0)))driver=null;
   if(echo&&(t-echo.at>2.6||players[echo.i]!==echo.src||players[echo.j]!==echo.dst||
     G.bazaar&&(!available(echo.i)||!available(echo.j))))echo=null;
   if(revenge&&revenge.when<=t&&!act){
     const r=revenge,i=players.indexOf(r.from),j=players.indexOf(r.to);
     if(!friend(j)||friend(i)||!eligible(i,j)||t-r.when>3.4)revenge=null;
     else if(available(i)&&available(j)&&!hands.some(Boolean)){
       revenge=null;start(i,j,r.kind,null,true)
     }
   }
   const a=act;if(!a)return;
   const {i,j}=a;
   if(a.solo!==!duo||players[i]!==a.src||players[j]!==a.dst||!available(i)||!available(j)||
     !friend(a.bot?j:i)||driving(i)||driving(j)||a.third>=0&&(!eligible(i,a.third)||players[a.third]!==a.gift)){
     cancel();return
   }
   // 月台靠车的一侧只有约一米空地，横挪一个身位即可躲过伸来的手。
   if(distance(i,j)>limit()+.3||!a.travel&&crew[j].walking&&crew[j].p.distanceTo(a.target)>(G.bazaar?.78:1.55)){block(a,true);return}
   a.now=t-a.at;
   if(a.code&&!keys[a.code])a.letGo=true;
   if(!a.letGo&&a.kind===tag&&!a.peel)a.k=(serial+Math.floor(a.now/.59))%stamps.length;
   if(a.now<a.duration)return;
   if(!a.travel){
     a.hold=a.now-a.duration;
     if(a.kind===hat&&i===seat&&a.hold>.03){
       const extra=aim(i,true);
       a.third=extra!==j?extra:-1;a.gift=players[a.third]
     }
     if(!a.letGo&&a.hold<4.3)return;
     a.travel=t;audio('grab')
   }
   if(t-a.travel>=(a.kind===hat?.54:.16))commit(a)
 }
 function facing(i){return crew[i].walking?(crew[i].facing||0):i===2?PI:0}
 function toward(i,j){
   const v=crew[j].p.clone().sub(crew[i].p);
   return Math.atan2(-v.x,-v.z)
 }
 const advance=a=>smooth((a.now/a.duration-.09)/.91);
 const whichSide=(i,j)=>Math.sign(sin(toward(i,j)-facing(i)))||1;
 function path(a,back=false){
   const dest=a.third>=0?a.third:a.i;
   const i=back?dest:a.j,j=back?a.j:dest;
   const v=a.travel?unit((t-a.travel)/.54):0,w=smooth(v);
   const lift=back?0:smooth((a.now-a.duration+.065)/.229)*(1-w);
   const p=face(i),end=face(j),offset=end.clone().sub(p).setY(0).normalize().cross(up);
   const bend=sin(PI*w);
   p.lerp(end,w).addScaledVector(offset,bend*.36);
   p.y+=bend*((back?.17:.24)+min(.24,distance(i,j)*.065))+lift*(.266+.024*sin(11*a.hold));
   if(!back)p.addScaledVector(face(a.i).sub(face(a.j)).normalize(),.152*lift);
   const y=facing(i),endYaw=facing(j);
   return {p,y:y+wrap(endYaw-y)*w+sin(PI*w)*.77,roll:sideOf(i)*(.18*lift+.49*bend),bend}
 }
 function showHat(a,back){
   const p=players[back?a.third>=0?a.third:a.i:a.j],copy=owner(p.headwear).fly;
   const m=path(a,back);
   copy.visible=true;p.headwear.visible=false;
   copy.position.copy(m.p);copy.rotation.set(m.bend*.22,m.y,m.roll,'YXZ')
 }
 function tagAim(a){
   const p=face(a.j).addScaledVector(up,.247),to=face(a.i).sub(face(a.j)).setY(0).normalize();
   return p.addScaledVector(to,.337)
 }
 function view(){
   parkProps();
   const a=act;if(!a||mode!=='drive'||G.fall)return;
   if(a.kind===hat){
     if(a.now>a.duration-.056)showHat(a,false);
     if(a.travel)showHat(a,true)
   }else{
     const u=advance(a),from=face(a.i),p=tagAim(a);
     const side=p.clone().sub(from).setY(0).normalize().cross(up).multiplyScalar(a.hand?1:-1);
     from.y-=.31;
     from.addScaledVector(side,.33);
     parcel.visible=true;parcel.material=paper(a.k);otherSide.material=verso(a.k);
     parcel.position.copy(from.lerp(p,u)).addScaledVector(side,.13*sin(PI*u));
     parcel.rotation.set(-.23*(1-u),toward(a.i,a.j),.12+.47*sin(PI*u),'YXZ');
     parcel.scale.setScalar(.52+.48*u)
   }
 }
 // 伸手、捏帽沿、收回、护帽。只占一只空手，方向盘和已握住的货物不改位。
 function hand(c,j,self){
   const a=act||echo,i=c.i;
   if(!a||mode!=='drive'||c.loose||driving(i)||!available(i)||i!==a.i&&i!==a.j)return null;
   const reach=i===a.i,receiver=reach?a.j:a.i,id=reach?a.hand:whichSide(i,receiver)>0?0:1;
   if(j!==id)return null;
   const age=act?a.now:t-a.at,u=act?advance(a):1,sign=j?1:-1;
   const origin=face(i),towardOther=face(receiver).sub(origin).normalize(),top=V(0,1,0);
   const forward=towardOther.clone().setY(0).normalize(),right=forward.clone().cross(up).multiplyScalar(sign);
   let amount=1,curl=.08,kind='wow',open=.82;
   let p=origin.clone(),out=towardOther.clone().negate(),tip=top.clone();
   if(reach&&act){
     amount=smooth(u*1.82);
     const target=a.kind===hat?(a.now<a.duration-.056?face(a.j):path(a).p).addScaledVector(up,.317):parcel.position.clone();
     p.addScaledVector(right,.31);p.y-=.4;
     p.lerp(target,u).addScaledVector(towardOther,-.108*u).addScaledVector(right,.106*u);
     p.y+=(a.kind===hat?.135:.078)*sin(PI*u);
     tip.copy(towardOther).multiplyScalar(.73).addScaledVector(up,.54-.56*u).addScaledVector(right,-.52);
     out.copy(up).addScaledVector(right,.7).addScaledVector(towardOther,-.19);
     if(a.kind===hat){kind='pinch';curl=.15+.62*u;open=.58-.42*u}
     else {
       // 纸签本身已经在飞，捏住纸张下沿即可。再按伸手进度混合会让手落在纸后面。
       amount=smooth(a.now/.19);
       p.copy(target).addScaledVector(towardOther,-.069).addScaledVector(right,.052);
       p.y-=.092;
       kind='';open=.08;curl=.14;tip.copy(up).addScaledVector(right,-.25);out.copy(towardOther).negate()
     }
   }else if(!reach){
     amount=act?.56*smooth((u-.41)*1.9):1-smooth((age-.49)/.59);
     if(a.dodge||amount<.01)return null;
     if(self){
       const offset=V(sign*.209,.17,-.52).applyQuaternion(camera.quaternion);
       p.copy(camera.position).add(offset);
       out.copy(fwd).applyQuaternion(camera.quaternion).negate();
       tip.copy(V(-sign*.47,1,0).applyQuaternion(camera.quaternion))
     }else{
       p.addScaledVector(right,.337).addScaledVector(towardOther,.18);p.y+=.2;
       tip.addScaledVector(right,-.66);out.copy(right).addScaledVector(up,.39)
     }
     if(a.blocked){
       p.addScaledVector(towardOther,.189*sin(PI*unit(age/.34)));
       tip.addScaledVector(towardOther,.59);open=.98
     }else if(!act){
       kind='pinch';open=.21;curl=.56;
       if(a.kind===tag&&a.k%3===1){
         // “本人拒收”先摇头摆手，再伸手回贴。
         p.addScaledVector(right,.067*sin(23*age));kind='wave';open=1;curl=.08
       }
     }
   }else{
     amount=1-smooth(age/.51);if(!amount)return null;
     p.addScaledVector(towardOther,.47).addScaledVector(right,.24);
     p.y+=a.blocked?.08:-.19;
     tip.addScaledVector(forward,.46);kind=a.blocked?'wow':'thumb';curl=a.blocked?.04:.95;open=a.blocked?1:.06
   }
   return amount>0?{p,tip,out,amount,kind,curl,open,contact:!!(act&&reach)}:null
 }
 function pose(c,p,self){
   const w=suit(p),a=act||echo,i=c.i;
   if(mode!=='drive')return;
   const age=t-w.applied;
   w.stamp.visible=w.label>=0&&!(act?.peel&&act.src===p&&advance(act)>.1);
   if(w.stamp.visible){
     const pop=sin(age*26)*Math.exp(-7*age);
     w.stamp.position.set(.002,.254+.025*pop,-.407);
     w.stamp.rotation.set(.06+.32*pop,PI,sideOf(w.k)*.091+.052*sin(t*3.5+w.k)+.134*pop,'YXZ');
     w.stamp.scale.setScalar(1+.16*pop)
   }
   if(w.tilt){
     p.headwear.rotation.z+=w.tilt;p.headwear.rotation.y+=w.reversed?PI:w.tilt*.65;
     p.headwear.position.y+=.039
   }
   if(!a||c.loose||G.fall||driving(i)||i!==a.i&&i!==a.j&&i!==a.third)return;
   const actor=i===a.i,j=actor?a.j:a.i,u=act?advance(a):1,k=act?0:t-a.at;
   const turn=act?smooth(a.now/.253):1-smooth((k-.72)/.89);
   if(turn<=0)return;
   const sign=whichSide(i,j),yawAim=wrap(toward(i,j)-facing(i));
   const spring=sin(k*16)*Math.exp(-3.9*k),squash=act?u:.84*spring;
   const cc=clamp(yawAim,-1.65,1.65);
   const no=!actor&&a.kind===tag&&(a.k%3===1||a.blocked);
   const tilt=new T.Quaternion().setFromEuler(new T.Euler(
     actor?.046*sin(t*12):.05-.19*squash,
     cc+(no?.19*sin(21*k):0),sign*(actor?-.077:.118+.13*spring),'YXZ'));
   p.head.quaternion.slerp(tilt,turn);
   if(!actor){
     p.head.position.y-=.086*squash;
     p.head.position.x-=sign*(a.blocked?.138:.047)*squash;
     p.brows.rotation.z-=sign*.21*turn;
     p.headwear.rotation.z+=.38*spring;
     p.headwear.position.y+=.153*sin(PI*unit(k/.36))
   }
   if(!self&&!(G.shout?.line?.i===i&&t<G.shout.line.end)){
     const happy=a.blocked?!actor:actor;
     p.express(happy,!happy&&k<.65,0,true);
     if(!happy&&k>.65)p.eyes.scale.y*=.72
   }
 }
 function driverLook(){
   if(!driver||!duo||G.bazaar||driving(0)||danger())return 0;
   const w=smooth((t-driver.at)/.31)*smooth((driver.end-t)/.42);
   return toward(0,driver.who)*w
 }
 const cap=(key,text)=>'<kbd>'+key+'</kbd> '+text;
 function draw(el,body){
   el.hidden=!body;
   if(body&&body!==el._gag){el._gag=body;el.innerHTML=body}
 }
 function hud(){
   if(mode!=='drive'||pause||danger()||busy()||G.radio?.until>t&&!G.radio.done){draw(panel,'');draw(left,'');return}
   const a=act;
   let main='',other='',highlight=false;
   if(a){
     const {i,j,kind}=a,who=names[i],what=kind===hat?'摘帽':'贴签';
     const protect=kind===hat?'护帽':'反贴';
     if(j===seat&&!a.travel){
       main='<b>'+who+'要'+what+'！</b> '+cap(kind===hat?'[':']',protect);highlight=true
     }else if(i===seat){
       if(kind===hat)main=a.third>=0?'把'+names[j]+'的帽子传给 '+names[a.third]+' · 松开':
         !a.letGo&&a.now>=.25?'瞄另一人转送 · 松开自己戴':'借一下'+names[j]+'的'+capName[owner(a.dst.headwear).k];
       else main=(a.peel?'撕下来回贴':'给')+names[j]+'「'+stamps[a.k]+'」'+(!a.letGo&&!a.peel?' · 松开贴签':'')
     }else if(i===0)main='司机正在'+what;
     if(duo&&j===0&&!a.travel)other='<b>'+who+'要'+what+'！</b> '+cap('Enter',protect);
     if(duo&&i===0)other='给'+names[j]+(kind===hat?'换顶帽子':'贴「'+stamps[a.k]+'」');
   }else if(peek&&t<peek.end){
     if(duo&&peek.i===0)other=peek.text;else main=peek.text
   }
   else if(echo)main=echo.line;
   else if(!G.bazaar&&!driving(seat)&&!hands.some(Boolean)&&(!G.travel||!routes.near()&&Math.abs(G.s-G.travel.scenic)>53)){
     const seen=focus?.kind==='crew'&&eligible(seat,focus.i);
     if(seen||!G.started&&t<9||practice&&t<12){
       const toward=seen?focus.i:direct(seat);
       if(toward>=0)main='<b>'+names[toward]+'</b> '+cap('[','换帽')+'　'+cap(']',suit(players[seat]).label>=0?'回贴':'贴签')+' <small>长按转送 / 挑签</small>'
     }else if(suit(players[seat]).label>=0)main='「'+stamps[suit(players[seat]).label]+'」 '+cap(']','撕下回贴')
   }
   if(!a&&!other&&driverResponse()&&!driving(0))other=cap('Enter','回敬'+names[seat]);
   else if(duo&&!a&&main&&available(0)&&eligible(0,seat)&&!driving(0)&&(!G.started&&t<10||G.bazaar))
     other=cap('/',nextDriver===tag?'给'+names[seat]+'贴签':'和'+names[seat]+'换帽');
   panel.classList.toggle('gagBlock',highlight);panel.classList.toggle('gagPlay',!!a||!!echo||peek?.end>t);
   for(const el of [panel,left])el.classList.toggle('gagReplace',!!G.bazaar&&!!a);
   draw(panel,main);draw(left,other)
 }
 // 进站换到的帽子、贴在额头的签随人上车。跨站清掉本趟玩笑。
 function snapshot(){
    return {serial,look:wardrobe.map(w=>({k:owner(w.p.headwear).k,tilt:w.tilt,reversed:w.reversed,label:w.label}))}
 }
 function carryOver(box){
    if(!box)return;
    game=G;serial=box.serial;
    box.look.forEach((q,i)=>{
      const w=wardrobe[i],hat=wardrobe[q.k].original;
      w.p.head.add(hat);w.p.headwear=hat;hat.visible=true;
      w.tilt=q.tilt;w.reversed=q.reversed;
      if(q.label>=0){attach(players.indexOf(w.p),q.label);w.applied=-4}
    })
 }
 return {snapshot,carryOver,key,release,step,view,hud,hand,pose,reset,cancel,driverLook}
})();
