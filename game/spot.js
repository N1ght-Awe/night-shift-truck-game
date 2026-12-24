// 瞭望位的灯固定在车上。转头只改变灯轴，邮标用车体的真实姿态投影到准星。
function spotInit(){
 const pins=(G.team?.jobs||[]).map(j=>{
   const a=road.pose(j.s),side=j.side;
   const rim=(typeof forkWidth==='function'&&forkWidth(G.fork,j.s))||
     (5.18-1.63*(road.cliffFactor?.(j.s)??(G.cliff?1:0)));
   const mount=road.spotMount?.(j.s,side)||{inset:.50,height:3.96};
   const offset=(rim-mount.inset)*side;
   return {j,side,inset:mount.inset,text:labels[j.kind],yaw:a.yaw,
     p:V(a.x+Math.cos(a.yaw)*offset,mount.height+(a.y||0),a.z-Math.sin(a.yaw)*offset),
     charge:0,lit:false,hidden:!!(j.skip||j.expired||j.missed)};
 });
 G.spot={pins,on:false,used:false,active:false,aim:V(0,-.08,-1).normalize(),
   q:new THREE.Quaternion(),view:new THREE.Quaternion(),inverse:new THREE.Quaternion(),
   rot:new THREE.Euler(),eye:V(),axis:V(),delta:V(),
   origin:V(),target:null,message:'',last:null,hold:0};
}

function spotKey(code){
 const s=G.spot;
 if(code!=='KeyB'||!s||mode!=='drive'||practice||(G.team?.kit?.role??seat)!==4||crew[seat]?.walking||crew[seat]?.loose)return false;
 // 第一次接手的同一帧就按 B，效果也与默认开灯后按 B 相同。
 s.on=s.used?!s.on:false;s.used=true;
 if(typeof audio==='function')audio('click');
 return true;
}

function spotStep(dt){
 const s=G.spot;
 if(!s||mode!=='drive'||practice)return;
 s.active=(G.team?.kit?.role??seat)===4&&!crew[seat]?.loose&&!crew[seat]?.walking&&!G.fall;
 if(s.active){
   if(!s.used){s.on=s.used=true}
   if(s.on)s.aim.copy(dir());
 }
 const a=road.pose(G.s),b=G.bounce,e=G.edge||{roll:0,pitch:0};
 // 与 runtime.view 的 YXZ 旋转顺序一致。物理判定不依赖上一帧渲染的矩阵。
 s.q.setFromEuler(s.rot.set(e.pitch+b*(G.pitchKick||1)*Math.sin(t*21)*.48,
   a.yaw+G.ang,G.roll+b*Math.cos(t*24)*.25+e.roll,'YXZ'));
 s.origin.set(a.x+Math.cos(a.yaw)*G.x,1.1+a.y+b*Math.sin(t*23)*.32-Math.sin(e.roll)*.98-Math.abs(e.pitch)*.56,
   a.z-Math.sin(a.yaw)*G.x);
 s.eye.set(1.03,1.73,-1.80);
 if(s.active)s.eye.copy(eye());
 s.eye.applyQuaternion(s.q).add(s.origin);
 s.axis.copy(s.aim).applyQuaternion(s.q);
 if(s.active&&s.on)s.inverse.copy(s.q).multiply(s.view.setFromEuler(s.rot.set(pitch,yaw,0,'YXZ'))).invert();
 s.target=null;s.hold=Math.max(0,s.hold-dt);
 for(const pin of s.pins){
   const j=pin.j,d=j.s-G.s;
   pin.d=d;pin.lit=false;pin.hidden=!!(j.skip||j.expired||j.missed);
   if(j.read||pin.hidden||d<0||d>85){pin.charge=0;continue}
   if(!s.target)s.target=pin;
   if(!s.active||!s.on||d<5||d>60){
     pin.charge=Math.max(0,pin.charge-dt*1.5);continue;
   }
   const off=s.delta.subVectors(pin.p,s.eye).applyQuaternion(s.inverse),depth=Math.max(0,-off.z);
   // 先抬灯到信封高度。跟上后多留一点上下容差，让颠簸和手抖都能修正。
   const mx=1.18+.025*depth,my=.77+.005*depth+(pin.charge>0 ? .39 : 0);
   pin.lit=depth>0&&Math.hypot(off.x/mx,off.y/my)<=1;
   const blocked=pin.lit&&road.spotBlocked?.(G.s,s.eye,pin);
   if(blocked)pin.lit=false;
   pin.charge=pin.lit?Math.min(1,pin.charge+dt/.44):Math.max(0,pin.charge-dt*1.55);
   if(pin.lit)s.target=pin;
   if(pin.charge>=1){
     s.last=pin;s.hold=2.25;teamRead(j);continue;
   }
   if(pin===s.target){
     const left=off.x<0?'往左':'往右',above=off.y>0?'抬高':'压低';
     s.message=blocked?'弯后再照':off.z>0?'转头看前方':(Math.abs(off.x)>mx*.68?left:'')+(Math.abs(off.y)>my*.68?above:'');
   }
 }
}

function spotView(){
 if(G.spot&&mode==='drive'&&!practice&&!G.fall)road.setSpot?.(G.spot);
}

function spotStatus(){
 const s=G.spot,p=s?.target;
 if(!s||!s.on)return {title:'探照灯已收起',text:'开灯后转头瞄准信封',action:'开灯',progress:null};
 let title='探照灯',text='转头给司机照路',progress=null;
 if(!s.pins.length){
   text='本趟无邮标 · 转头照路';
 }else if(s.hold>0&&s.last&&!s.last.hidden){
   title='已读 · '+s.last.text;text=(s.last.side<0?'送左栏':'送右栏')+' · Q 再报一次';
 }else if(!p){
   if(s.pins.some(pin=>pin.j.s>G.s&&!pin.j.read&&!pin.hidden))text='留意路旁的发光信封';
   else text='沿途邮标已过 · 转头照路';
 }else{
   title='邮标 '+p.j.id+' · 路'+(p.side<0?'左':'右')+'侧 '+Math.ceil(p.d)+' m';
   text=p.d>60?'靠近到 60 m 内再照':p.d<5?'距离太近 · 可倒车':p.lit?'照稳信封…':(s.message==='弯后再照'||s.message==='转头看前方'?s.message:'准星'+(s.message||'微调'))+' · 瞄准信封';
   if(p.d>=5&&p.d<=60)progress=p.charge;
 }
 return {title,text,action:'关灯',progress};
}
