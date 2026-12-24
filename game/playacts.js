// 车厢动作。所有时间均为游戏时间。没有弹窗、远程资源或系统语音依赖。
const banter=(()=>{
 const T=THREE,sat=x=>clamp(x,0,1),smooth=x=>sat(x)**2*(3-2*sat(x)),ramp=(u,l,h)=>smooth((u-l)/(h-l)),
  gate=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d)),sin=Math.sin,cos=Math.cos,X=V(1,0,0);
 const lines={
   chill:'让我缓缓。',shush:'小心点儿，别烫着货。',flip:'以下，犯上！',got:'懂你意思。',
   bold:'你的胆子，肥嘟嘟的！',nope:'你就说，送没送到吧！',sure:'包的，兄弟！',ok:'好，信你一回。',
   what:'我嘞个豆！',oh:'这也行？',worried:'不是，哥们儿！',save:'先把我拉上去呀！',
   flying:'我贴着悬崖呢！',steady:'慢点儿，瓶子要碎啦！'
 };
 const acts=[
   {key:'7',name:'抽烟',pose:'smoke',speech:'chill',answer:'shush',echo:'fan',duration:3.95,say:.19,reply:2.16},
   {key:'8',name:'以下犯上',pose:'reverse',speech:'flip',answer:'got',echo:'reverse',duration:3.18,say:.24,reply:1.62},
   {key:'9',name:'胆子肥嘟嘟',pose:'bold',speech:'bold',answer:'nope',echo:'shrug',duration:4.28,say:.19,reply:2.23},
   {key:'0',name:'包的兄弟',pose:'thumb',speech:'sure',answer:'ok',echo:'thumb',duration:3.21,say:.18,reply:1.46},
   {key:'−',name:'我嘞个豆',pose:'wow',speech:'what',answer:'oh',echo:'wow',duration:2.65,say:.3,reply:1.27},
   {key:'=',name:'不是哥们',pose:'facepalm',speech:'worried',answer:'what',echo:'shrug',duration:3.02,say:.24,reply:1.87}
 ];
 const pickKey=key=>({Digit7:0,Digit8:1,Digit9:2,Digit0:3,Numpad7:0,Numpad8:1,Numpad9:2,Numpad0:3,Minus:4,Equal:5})[key];
 const energy={};
 for(const [key,b64] of Object.entries(cabVoiceBank)){
   const bytes=atob(b64),levels=[];
   for(let i=0;i<bytes.length;i+=533){
     let v=0;
     for(let n=i;n<Math.min(i+533,bytes.length);n+=5)v+=Math.abs(bytes.charCodeAt(n)-128);
     levels.push(sat((v/106-13)/69))
   }
   energy[key]={length:bytes.length/16000,levels}
 }
 const hud=document.createElement('div');hud.id='banterHud';
 hud.innerHTML='<div id="actWheel" hidden></div><div id="actInset" hidden><strong></strong><i></i></div><div id="actLine" hidden></div>';
 $('play').append(hud);
 const wheel=$('actWheel'),inset=$('actInset'),sub=$('actLine');
 const height=c=>c.walking?.81:.52;
 const head=c=>c.p.clone().addScaledVector(up,height(c));
 const handBusy=c=>!!(c.loose||c.offTruck||G.courier?.to===c.i||G.team?.rig?.owner===c.i);
 const faceAngle=v=>Math.atan2(-v.x,-v.z);
 const facing=c=>c.walking?(c.facing??0):c.i===2?PI:0;
 const normalize=a=>Math.atan2(sin(a),cos(a));
 const urgent=()=>G.fall||G.gate||G.edge?.level||crew.some(c=>c.air&&c.loose);
 const canReply=c=>c&&!handBusy(c)&&(!c.walking||c===crew[seat])&&c.i!==seat&&!(c.i===0&&G.speed>.05);
 const tiltTo=(c,d)=>{const y=facing(c);return y+clamp(normalize(faceAngle(d)-y),-2.38,2.38)};
 function talk(g,id,i,at){
   if(i<0)return;
   const voice=energy[id],rate=[.987,1.066,.939,.958,1.104][[0xff774c,0x52d6c4,0xffc337,0x9b92ff,0x69bfff].indexOf(colors[i])]||1;
   const to=crew[i].p.clone().sub(eye()),pan=clamp((to.x*cos(yaw)-to.z*sin(yaw))*.205,-.55,.55);
   g.line={id,i,at,rate,end:at+voice.length/rate,voice};
   props.speak(id,rate,pan)
 }
 function call(id,i){
   if(!energy[id]||G.shout&&G.shout.line.end>t-.25&&G.shout.line.id===id)return;
   stop();
   G.shout={};talk(G.shout,id,i,t)
 }
 function stop(){
   if(G.act||G.actionWheel||G.shout)props.silence();
   G.shout=null;
   G.act=G.actionWheel=null;
   sub.hidden=inset.hidden=wheel.hidden=true;
   $('play').classList.remove('showAct','choosingAct')
 }
 function start(which){
   if(!playing()||G.gate||G.fall)return;
   const c=crew[seat],data=acts[which];
   if(G.shout?.line?.end>t){note('等队友说完 · Q 对讲',1.35);return}
   if(urgent()||c.loose){note('先稳车救人 · R 找人',1.65);return}
   if(hands.some(Boolean)||handBusy(c)||G.courier?.state==='offer'){
     note('先腾出双手 · 拿着货时轻按 6 递货',1.6);return
   }
   if(seat===0&&!c.walking&&G.speed>.05){note('停稳再做动作 · 先握好方向盘',1.6);return}
   if(G.act&&t-G.act.at<.31)return;
   if(G.act&&G.act.which===which){stop();return}
   stop();G.salute=G.invite=null;
   let other=crewActions.find();
   if(!canReply(other))other=null;
   if(!other&&(!duo||seat!==1))other=[3,2,1,4].map(i=>crew[i]).find(canReply);
   const to=other?.i??-1,need=duo&&to===0;
   const axis=dir();axis.y=0;axis.normalize();
   // Only the stationary practice scene frames a partner automatically.
   const framePractice=practice&&!c.walking&&other&&!crewActions.find();
   if(framePractice)axis.copy(head(other).sub(eye())).setY(0).normalize();
   const g=G.act={data,which,from:seat,to,axis,at:t,awaitDriver:need,heard:!need,reply:data.reply,life:data.duration};
   if(to>=0)g.back=head(c).sub(head(other)).setY(0).normalize();
   if(framePractice)g.frame={yaw,pitch,dy:normalize(faceAngle(axis)-yaw),dp:-.081-pitch};
   if(!practice&&!G.log.some(e=>e.actId===which&&e.who===seat))
     G.log.push({t,who:seat,gesture:true,actId:which,msg:names[seat]+(to>=0?'对'+names[to]:'')+(which===0?'掏出烟歇了一口':'比了个「'+data.name+'」')});
   promptT=0;audio('release')
 }
 function reply(){
   const g=G.act;
   if(!g?.awaitDriver||G.speed>.05||!duo||G.s>G.total-20||G.radio?.kind==='directions'&&G.radio.until>t)return false;
   g.heard=true;g.awaitDriver=false;g.acceptedAt=t-g.at;g.reply=Math.max(g.reply,t-g.at+.14);
   g.life=g.reply+g.data.duration-g.data.reply;
   audio('click');return true
 }
 function tick(){
   if(G.shout?.line?.end<t)G.shout=null;
   if(G.actionWheel&&(urgent()||G.actionWheel.seat!==seat))G.actionWheel=null;
   const g=G.act;if(!g)return;
   const u=t-g.at,d=g.data;
   if(g.from!==seat||urgent()||handBusy(crew[seat])||hands.some(Boolean)||G.salute||G.invite||seat===0&&G.speed>.05||u>g.life+.24){
     stop();return
   }
   if(g.frame){
      const w=ramp(u,0,.39),m=g.frame;yaw=m.yaw+m.dy*w;pitch=m.pitch+m.dp*w;
      if(w===1)g.frame=null
   }
   if(d.pose==='smoke'&&u>.46&&!g.fire){g.fire=true;audio('flick')}
   if(g.to>=0&&!canReply(crew[g.to])){g.to=-1;g.awaitDriver=false}
   if(u>=d.say&&!g.started){g.started=true;talk(g,d.speech,g.from,t)}
   if(g.to>=0&&g.heard&&!g.replied&&u>=g.reply){g.replied=true;talk(g,d.answer,g.to,t)}
   if(d.pose==='smoke'&&u>2.11&&!g.puff){g.puff=true;audio('puff')}
   if(d.pose==='bold'&&u>1.01&&!g.beat){g.beat=true;audio('pop')}
 }
 function key(code,down){
   const k=pickKey(code);
   if(down&&k!=null&&!G.gate){G.actionWheel=null;start(k);return true}
   if(code!=='Digit6'&&code!=='Numpad6')return false;
   if(down){
     if(G.gate)return true;
     if(hands.some(Boolean)||G.invite||G.courier?.to===seat||urgent()){crewActions.raise();return true}
     // Finish the previous gesture before opening the picker. Its delayed cleanup must not dismiss a new hold.
     if(G.act)stop();
     G.actionWheel={at:t,seat,x:0,y:0,pick:-1};return true
   }
   const m=G.actionWheel;G.actionWheel=null;
   if(m&&playing()&&m.seat===seat){
     if(t-m.at<.235){if(G.act)stop();crewActions.raise()}
     else if(m.pick!==-1)start(m.pick)
   }
   return true
 }
 function point(x,y){
   const m=G.actionWheel;
   if(!m||t-m.at<.235)return false;
   m.x+=x;m.y+=y;const radius=Math.hypot(m.x,m.y);
   if(radius>89){m.x*=89/radius;m.y*=89/radius}
   m.pick=radius<20?-1:(Math.round(Math.atan2(m.x,-m.y)*3/PI)+6)%6;
   return true
 }
 function paintUI(){
   const m=G.actionWheel,g=G.act||G.drink,menu=!!(m&&t-m.at>=.235);
   const ui=$('play');
   ui.classList.toggle('choosingAct',menu);wheel.hidden=!menu;
   if(menu){
     const n=m.pick;
     const k=duo?.5:1;
     wheel.style.setProperty('--sz',Math.min(innerWidth*k*.92,innerHeight*.70,464)+'px');
     wheel.style.setProperty('--colour',css(seat));
     if(wheel.dataset.pick!==String(n)){
       wheel.dataset.pick=String(n);
       wheel.innerHTML=acts.map((a,i)=>'<div class="slice '+(n===i?'select':'')+'" style="--x:'+(50+33*sin(i*PI/3))+'%;--y:'+(50-33*cos(i*PI/3))+'%"><kbd>'+a.key+'</kbd><b>'+a.name+'</b></div>').join('')+
        '<section><strong>'+(n<0?'同车动作':acts[n].name)+'</strong><small>'+(n<0?'移动鼠标选择':'松开 6 做动作')+'</small><em>回到中心取消</em></section><i class="wheelDot"></i>'
     }
     wheel.lastElementChild.style.transform='translate('+m.x+'px,'+m.y+'px)'
   }
   const active=!!g&&!menu;
   ui.classList.toggle('showAct',active);
   if(!active){inset.hidden=sub.hidden=true;return}
   const a=g.line,answer=g.awaitDriver&&G.speed<=.05&&G.s<G.total-20,caption=a&&a.end+.35>t;
   sub.hidden=!answer&&!caption;
   if(!sub.hidden){
     const txt=(caption?'<span style="--who:'+css(a.i)+'">'+avatar(a.i)+names[a.i]+'</span><b>'+lines[a.id]+'</b>':'')+(answer?'<em>司机按 Enter 接梗</em>':'');
     if(sub.innerHTML!==txt&&sub.dataset.last!==txt){sub.innerHTML=txt;sub.dataset.last=txt}
   }
   if(g.sip){
     sub.hidden=false;
     const txt='<span style="--who:'+css(g.from)+'">'+avatar(g.from)+names[g.from]+'</span><b>'+(g.gulp?'咕嘟……嗝！  少交 1 瓶':g.open?'嘶——开瓶了！':'按住 F 偷喝 · 松开取消')+'</b>';
     if(sub.dataset.last!==txt){sub.innerHTML=txt;sub.dataset.last=txt}
   }
   // In a two-player conversation both cameras show the other character.
   if(duo&&g.to===0&&g.heard&&t-g.at>(g.acceptedAt||0)+.29){
     inset.hidden=true;g.cam=null;return
   }
   const w=Math.round(Math.min(duo?innerWidth*.207:innerWidth*.247,innerHeight*.46,410)),h=Math.round(w*.685);
   const x=Math.round(innerWidth*(duo&&g.to===0?.482:.981))-w,y=Math.round(Math.max(innerHeight*.146,Math.min(96,innerHeight*.164)));
   g.cam={x,y,w,h};
   inset.hidden=false;inset.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;--who:'+css(g.from);
   const name=names[g.from]+'  /  '+g.data.name;
   if(inset.firstElementChild.textContent!==name)inset.firstElementChild.textContent=name
 }
 function actor(c){
   const g=G.act;
   if(!g||mode!=='drive')return null;
   const i=c.i,other=g.to===i,active=g.from===i;
   if(!active&&(!other||!g.heard))return null;
   const u=t-g.at-(active?0:g.reply-.1);
   const kind=active?g.data.pose:g.data.echo;
   const duration=active?[3.87,2.31,2.78,1.91,1.53,2.09][g.which]:g.data.duration-g.data.reply+.17;
   const amount=gate(u,.012,.265,duration-.46,duration);
   if(amount<.0005)return null;
   const d=active?g.axis:g.back;
   return {kind,u,d,duration,a:amount,active,g}
 }
 function turn(c,person){
   const q=G.shout?.line;
   if(q&&q.i===c.i&&q.end>=t){
     person.express(false,true,1,false);
     const amp=q.voice.levels[Math.floor((t-q.at)*q.rate*30)]||0;
     person.talk.scale.y=.12+.91*amp;person.talk.scale.x=.77+.34*amp
   }
   const g=G.act;
   if(!g||c.loose||!(g.from===c.i||g.to===c.i))return;
   const from=g.from===c.i,b=actor(c),start=from?0:(g.acceptedAt||.06);
   // Keep eye contact through the reply, independently of the arm's return.
   if(!from&&g.awaitDriver)return;
   const contact=gate(t-g.at,start,start+.36,g.life-.37,g.life+.035);
   const d=from?g.axis:g.back,turn=normalize(tiltTo(c,d)-facing(c));
   person.root.rotation.y+=clamp(turn*.71,-1.58,1.58)*contact;
   const head=person.head,look=normalize(faceAngle(d)-person.root.rotation.y);
   head.rotation.y+=(clamp(look,-1.32,1.32)-head.rotation.y)*contact;
   const listen=contact*(1-(b?.a||0));
   head.rotation.z+=listen*.087;person.brows.position.y+=listen*.021;
   if(!b)return;
   const {a,u,kind}=b;
   const lean=kind==='bold'?-.12*gate(u,.54,1.14,1.78,2.39):kind==='reverse'?.072:0;
   person.root.rotation.x+=lean*a;
   const nod=kind==='bold'?-.087+.093*sin(13*u):kind==='smoke'?.12*gate(u,.7,1.23,1.7,2.14)-.151*gate(u,2.01,2.24,3.05,3.65):
    kind==='facepalm'?-.25:kind==='reverse'?-.066:kind==='wow'?.095:.032*sin(9*u);
   head.rotation.x+=(nod-head.rotation.x)*a;
   head.rotation.z+=a*(kind==='bold'?-.158:kind==='reverse'?.145:kind==='shrug'?-.18:kind==='facepalm'?.13:.039*sin(7*u));
   const line=g.line,say=line?.i===c.i&&t<line.end,amp=say?line.voice.levels[Math.floor((t-line.at)*line.rate*30)]||0:0;
   if(say||kind==='reverse'||kind==='bold'||kind==='wow'||kind==='smoke'||kind==='facepalm'||kind==='shrug'){
     const happy=(kind==='reverse'&&u>.78||kind==='shrug'||kind==='bold'&&u>1.9)&&!say;
     person.express(happy,kind==='wow',say?1:0,kind==='bold');
     if(say){person.talk.scale.y=.12+.91*amp;person.talk.scale.x=.77+.34*amp}
     if(kind==='smoke')person.eyes.scale.y*=1-.91*gate(u,1.1,1.44,2.09,2.5);
     if(kind==='bold')person.brows.rotation.z=-.153*sin(u*5)*a;
     if(kind==='facepalm')person.eyes.scale.y*=.17
   }
 }
 function pose(c,j,self){
   const b=actor(c);if(!b)return;
   const {kind,u,a,d,active,g}=b,sg=j?1:-1;
   const f=self?fwd.clone().applyQuaternion(camera.quaternion):d.clone(),r=f.clone().cross(up).normalize(),y=r.clone().cross(f).normalize();
   const o=self?camera.position.clone():head(c);
   const dir=(x,h,z)=>r.clone().multiplyScalar(x).addScaledVector(y,h).addScaledVector(f,z);
   const pos=(x,h,z)=>dir(x,h,z).add(o);
   const width=self?clamp(camera.aspect*.9,.42,1):1;
   const act=(kind,p,out,tip,curl,open=1,beat=0)=>({kind,p,out,tip,curl,open,beat,amount:a});
   const swing=sin(u*9)*.018;
   if(kind==='reverse'){
     const rise=gate(u,.048,.48,b.duration-.49,b.duration),move=sin(u*7.3)*.014;
     const w=(.118+.104*(1-rise))*Math.max(.77,width);
     const h=(self?-.044:-.315)+sg*(.098+.008*sin(u*7.3))+move;
     const hand=pos(sg*w,h,(self?.592:.52)+.097*(1-width)+.12*(1-rise)+swing);
     return act('reverse',hand,dir(.09*sg,-.03,sg),dir(-.133*sg,-sg,.062),.91,1,.2*move)
   }
   if(kind==='bold'){
     const cheek=gate(u,.68,1.1,1.85,2.29),beat=Math.sin(17*(u-1.05))*cheek;
     if(!j){
       const w=.17+.105*cheek+.02*beat;
       return act('pinch',pos(-w*width,(self?-.198:-.34)+.116*cheek+.016*beat,.48+.048*width),
         dir(-.63,.86,.05),dir(.81,.7,.44),.39,.36)
     }
     const wag=sin(u*10.3)*.28*gate(u,.19,.38,.87,1.22)+beat*.21;
     return act('point',pos(width*(.189+wag*.098+.043*cheek),(self?-.123:-.24)+beat*.039,.52+.082*cheek+.043*sin(u*12.1)),
       dir(.81,.6,-.48),dir(-.36+wag,.74+.15*beat+wag,.67+.15*cheek),.97,.21)
   }
   if(kind==='smoke'){
     if(!j){
       if(u>1.07)return null;
       // Bring the striker to the moving right hand, even in a narrow split screen.
       const right=pose(c,1,self),toward=armMotion.basis(right.out,right.tip);
       const out=dir(-1,.39,.34),tip=dir(.72,.43,.12),basis=armMotion.basis(out,tip);
       const at=V(-.038,.156,-.112).applyQuaternion(toward).add(right.p).sub(strikeOffset.clone().applyQuaternion(basis));
       at.addScaledVector(y,-.121).addScaledVector(f,-.013).addScaledVector(r,-.015);
       at.addScaledVector(r,-.125*(1-gate(u,.12,.44,.72,.93)));
       const m=act('pinch',at,out,tip,.56,.18);
       m.amount*=gate(u,.05,.36,.71,1.07);return m
     }
     const sip=gate(u,.91,1.33,1.96,2.52),ash=gate(u,2.72,2.98,3.18,3.5)*sin(u*28);
     const lit=gate(u,.04,.43,.76,1.12);
     const wrist=pos((.272-.135*sip-.108*lit)*Math.max(.74,width),(self?-.169:-.327)+sip*(self?.095:.205)+.035*ash,
       (self?.59:.57)-sip*(self?.226:.156)+lit*.023);
     return act('smoke',wrist,dir(.31,.7,.88),dir(-1,.33+ash*.26,.16),.73,.98)
   }
   if(kind==='thumb'){
     if(!j)return null;
     const bounce=Math.exp(-4*Math.max(0,u-.21))*sin((u-.21)*18);
     return act('thumb',pos(.184*width,(self?-.092:-.25)+bounce*.086,.52+.062*bounce),
       dir(.27,.03,-1),dir(-.83,.13,.48),.97,.07)
   }
   if(kind==='facepalm'){
     if(!j)return null;
     return act('wave',pos((.048+.043*sin(7*u))*width,(self?.086:-.021)+.034*sin(4*u),self?.372:.337),dir(.25,.31,1),dir(-.74,1,-.11),.14,.44)
   }
   if(kind==='fan'){
     if(!j)return null;
     return act('wave',pos(.216+.12*sin(u*13),-.14+swing,.465),dir(.5,.084,-1),dir(.32*sin(12*u),1,.11),.1,.48)
   }
   const shrug=kind==='shrug';
   return act('wow',pos(sg*(shrug?.413:.291)*width,(self?-.143:shrug?-.232:-.12)+swing,.482),
     dir(sg*.25,shrug?-1:.28,shrug?.09:-1),dir(sg*.31,shrug?.226:.95,shrug?.83:.29),.02,.86)
 }

 // A held prop is attached to the gap between two actual articulated fingers.
 const smokeRig=new T.Group(),ember=new T.MeshBasicMaterial({color:0xff8c37});
 root.add(smokeRig);smokeRig.visible=false;
 const tube=(top,bottom,h,y,color)=>{
    const m=new T.Mesh(new T.CylinderGeometry(top,bottom,h,12),typeof color==='number'?new T.MeshStandardMaterial({color,roughness:.91}):color);
    m.position.y=y;smokeRig.add(m);return m
 };
 tube(.012,.012,.068,-.043,0xcd8542);
 tube(.0123,.0123,.008,-.011,0xf4c06c);
 tube(.0117,.0117,.16,.073,0xfff6e0);
 tube(.012,.012,.01,.157,0x714845);
 tube(.012,.012,.012,.165,ember);
 tube(.0105,.0118,.014,.176,0x8d8795);
 const glowTex=(()=>{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
   const c=canvas.getContext('2d'),g=c.createRadialGradient(32,32,1,32,32,32);
   for(const [at,a] of [[0,1],[.15,.82],[.44,.22],[.79,.05],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+a+')');
   c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(canvas)
 })();
 const burn=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,color:0xff8a23,depthWrite:false}));
 smokeRig.add(burn);burn.position.y=.166;
 const strikeOffset=V(.032,-.048,-.086),lighter=new T.Group(),cap=new T.Group(),flame=new T.Group();
 root.add(lighter);lighter.add(cap,flame);lighter.visible=false;
 const block=(group,x,y,z,w,h,d,col)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col,metalness:.23,roughness:.47}));
   mesh.position.set(x,y,z);group.add(mesh);return mesh
 };
 block(lighter,0,0,0,.075,.094,.042,0x166b80);
 block(lighter,0,.038,0,.077,.009,.044,0xe3af63);
 block(lighter,0,-.04,0,.077,.008,.044,0xedad65);
 block(lighter,.014,.061,0,.039,.031,.034,0xbc9771);
 block(lighter,-.013,.054,0,.019,.018,.03,0x372c30);
 for(const n of [-1,1])for(const j of [-1,0,1])block(lighter,.014+.011*j,.062,.0175*n,.006,.012,.002,0x22242a);
 cap.position.set(-.04,.045,0);
 block(cap,.04,.021,0,.075,.045,.042,0x166b80);
 block(cap,.04,.004,0,.076,.008,.043,0xe3af63);
 const lightGlow=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,color:0xff9f19,depthWrite:false}));
 lightGlow.position.y=.034;lightGlow.scale.setScalar(.17);flame.add(lightGlow);
 flame.position.set(.015,.074,0);
 for(const core of [false,true]){
   const m=new T.Mesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({color:core?0xfff5bd:0xff8624,transparent:true,opacity:core?1:.76,depthWrite:false}));
   m.position.set(0,core?.018:.033,core?.009:0);m.scale.set(core?.009:.015,core?.02:.035,core?.009:.015);
   m.renderOrder=core?3:2;flame.add(m)
 }
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe7edf6,transparent:true,opacity:.118,depthWrite:false}),38);
 root.add(cloud);cloud.frustumCulled=false;cloud.visible=false;
 const stamp=new T.Object3D();
 function smoke(self){
   const g=G.act,show=g&&g.which===0&&mode==='drive',u=show?t-g.at:0;
   const a=gate(u,.13,.28,3.46,3.83),puff=gate(u,1.07,1.33,2.04,2.45);
   lighter.visible=false;
   smokeRig.visible=cloud.visible=!!(show&&a>.01);
   if(!smokeRig.visible)return;
   const L=limbs[g.from][1].glove.mesh;
   smokeRig.position.copy(V(-.038,-.016,-.112).applyQuaternion(L.quaternion).add(L.position));
   smokeRig.quaternion.copy(L.quaternion);
   const character=truck.people[g.from],h=character.head;
   const mouth=V(.035,-.107,-.277).applyQuaternion(h.quaternion).add(h.position).applyQuaternion(character.root.quaternion).add(character.root.position);
   if(!self&&puff>0){
     const v=smokeRig.position.clone().sub(mouth);
     const target=V().copy(mouth).addScaledVector(v.normalize(),.079);
     smokeRig.position.lerp(target,puff*.62);
     smokeRig.quaternion.setFromUnitVectors(up,V(0,1,0).applyQuaternion(L.quaternion).lerp(v,puff).normalize())
   }
   const on=gate(u,.48,.56,3.45,3.74);
   smokeRig.scale.setScalar(a);ember.color.setHex(on?0xff4b18:0x71615b).lerp(new T.Color(0xffe6a1),puff*.83);
   burn.scale.setScalar((.116+puff*.139+sin(t*45)*.009)*on);
   const source=up.clone().applyQuaternion(smokeRig.quaternion).multiplyScalar(.172).add(smokeRig.position);
   const f=self?fwd.clone().applyQuaternion(camera.quaternion):g.axis,r=f.clone().cross(up).normalize();
   const light=gate(u,.14,.28,.81,.984);
   lighter.visible=light>.015;
   if(lighter.visible){
     const hand=limbs[g.from][0].glove.mesh,vertical=r.clone().cross(f).normalize();
     lighter.position.copy(strikeOffset).applyQuaternion(hand.quaternion).add(hand.position);
     lighter.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,vertical,f.clone().negate()));
     lighter.scale.setScalar(light);
     cap.rotation.z=2.38*gate(u,.24,.435,.72,.91);
     const flick=gate(u,.423,.486,.68,.76);
     flame.visible=flick>.01;flame.scale.y=(1+.089*sin(u*123))*flick;flame.rotation.z=.103*sin(u*51)
   }
   if(self)mouth.copy(camera.position).addScaledVector(f,.27).addScaledVector(up,-.115).addScaledVector(r,.009);
   let count=0;
   for(let i=0;i<38;i++){
     const breath=i>=19,s=i%19;
     const age=breath?(u-2.037-s*.034)/1.07:((u-.46)-s*.068)%1.292/1.292;
     if(age<=0||age>=1||(!breath&&u<.56))continue;
     const radius=breath?(.052+.127*age):(.018+.06*age);
     const scale=radius*Math.pow(sin(PI*age),.59)*a*(.93+.124*sin(i*71));
     const p=stamp.position.copy(breath?mouth:source);
     p.addScaledVector(f,breath?.54*age+.21*age*age:-.066*age);
     p.addScaledVector(r,(breath?-.15:.072)*age+.026*sin(age*6+i*.46)+age*(.034*sin(i*3)));
     p.y+=age*(breath?.205:.432)+age*age*.143;p.z+=Math.min(.47,G.speed*.032)*age*age;
     stamp.scale.set(scale,scale*.83,scale);stamp.rotation.set(age*5.2,i+age,.73*i);stamp.updateMatrix();
     cloud.setMatrixAt(count++,stamp.matrix)
   }
   cloud.count=count;cloud.instanceMatrix.needsUpdate=true
 }
 // A limited second perspective, rendered only while playing an action.
 const portrait=new T.PerspectiveCamera(40,1,.055,145);
 root.add(portrait);
 let filming=false;
 function capture(){
   const g=G.act||G.drink,rect=g?.cam;
   if(!rect||inset.hidden||mode!=='drive')return;
   const i=g.replied&&g.to>=0&&g.which!==0?g.to:g.from,c=crew[i],person=truck.people[i];
   const d=(i===g.from?g.axis:g.back).clone(),r=d.clone().cross(up).normalize();
   const center=head(c).addScaledVector(up,-.162);
   portrait.aspect=rect.w/rect.h;portrait.fov=44;
   portrait.position.copy(center).addScaledVector(d,1.7).addScaledVector(up,.135).addScaledVector(r,g.sip?(g.j?.95:-.95):g.which===0?.44:.105);
   const aim=center.clone().addScaledVector(d,.09).sub(portrait.position);
   portrait.rotation.set(Math.atan2(aim.y,Math.hypot(aim.x,aim.z)),faceAngle(aim),0,'YXZ');portrait.updateProjectionMatrix();
   const oldHead=person.head.visible,oldRoot=person.root.visible,wasGun=gun.visible;
   const hidden=[];
   for(const a of crew)if(a!==c){
     const v=a.p.clone().sub(c.p);
     if(v.dot(d)>.03&&Math.abs(v.dot(r))<.94||a.i===seat){
       for(const obj of [truck.people[a.i].root,...limbs[a.i].flatMap(l=>[l.glove.mesh,l.band.mesh,l.cord])]){
         if(obj.visible){hidden.push(obj);obj.visible=false}
       }
     }
   }
   if(i!==g.from){inset.style.setProperty('--who',css(i));inset.firstElementChild.textContent=names[i]+'  /  接梗'}
   const {x,y,w,h}=rect,sy=innerHeight-y-h;
   const oldMirror=mirror.visible,oldLive=liveView.visible;
   mirror.visible=liveView.visible=gun.visible=false;
   filming=true;
   try{
     person.head.visible=person.root.visible=true;
     if(c.i===seat){
       pocket.present(c,person,false);
       for(let j=0;j<2;j++)armMotion.paint(c,j,false,person);
       smoke(false)
     }
     renderer.setScissorTest(true);renderer.setViewport(x,sy,w,h);renderer.setScissor(x,sy,w,h);
     renderer.render(scene,portrait)
   }finally{
     renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);
     person.head.visible=oldHead;person.root.visible=oldRoot;
     for(const obj of hidden)obj.visible=true;
     gun.visible=wasGun;mirror.visible=oldMirror;liveView.visible=oldLive;
     filming=false;
     if(c.i===seat){
       pocket.present(c,person,true);
       for(let j=0;j<2;j++)armMotion.paint(c,j,true,person);
       smoke(true)
     }
   }
 }
 function driverLook(){
   const g=G.act;
   if(!g||g.to!==0||!g.heard||G.speed>.05||G.gate)return 0;
   return faceAngle(g.back)*gate(t-g.at,g.acceptedAt||0,(g.acceptedAt||0)+.37,g.life-.51,g.life+.08)
 }
 return {start,reply,call,tick,stop,point,key,paintUI,pose,turn,smoke,capture,driverLook,get filming(){return filming}}
})();
