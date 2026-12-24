// 两只纸箱复用几何与贴图，箱盖、胶条、小鸭分别跟随货物本身的刚体。
const duckArt=(()=>{
 const T=THREE,box=new T.BoxGeometry(1,1,1),round=new T.SphereGeometry(1,11,7),flat=new T.PlaneGeometry(1,1);
 const mats=new Map(),prints=new Map(),xray=new T.MeshBasicMaterial({color:0x45f9d6,transparent:true,opacity:.125,depthWrite:false,side:T.DoubleSide});
 function ink(c){
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.77,metalness:c===0x95a3b8?.57:0,emissive:c,emissiveIntensity:.11}));
   return mats.get(c)
 }
 function form(parent,geom,c,x,y,z,w,h,d){
   const a=new T.Mesh(geom,typeof c==='object'?c:ink(c));parent.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a
 }
 const cube=(p,...a)=>form(p,box,...a),egg=(p,...a)=>form(p,round,...a);
 function tag(id,kind){
   const key=id+kind;if(prints.has(key))return prints.get(key);
   const cv=document.createElement('canvas');cv.width=480;cv.height=200;
   const a=cv.getContext('2d'),c=kind==='mark'?'#fd7b52':kind==='ok'?'#64cbfe':'#ffbf43';
   a.fillStyle='#fff2d1';a.fillRect(0,0,480,200);
   a.fillStyle=c;a.fillRect(0,0,158,200);
   a.fillStyle='#11273c';a.textAlign='center';a.textBaseline='middle';a.font='1000 148px system-ui';a.fillText(id,79,90);
   a.font='bold 45px Microsoft YaHei, sans-serif';a.fillText(kind==='mark'?'转 特 运':kind==='ok'?'已 验 货':'待 查 验',320,52);
   a.font='bold 28px Microsoft YaHei, sans-serif';a.fillText(kind==='mark'?'另车处理  /  查验':kind==='ok'?'免检  ·  直接送':'响鸭   ·   轻放   ↑↑',320,112);
   for(let j=0;j<43;j++)a.fillRect(190+j*6.2,149,1+(j*31%5),28);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const m=new T.MeshBasicMaterial({map,toneMapped:false});prints.set(key,m);return m
 }
 function make(o){
   const r=o.check,tree=o.obj;tree.clear();
   const hull=new T.Group();tree.add(hull);
   const band=r.need?0xffb51b:0x1289bf,board=0xc07a46,lid=0xeeb676,edge=0x733d26;
   cube(hull,board,0,-.227,0,.49,.034,.49);cube(hull,edge,0,-.209,0,.46,.012,.46);
   const flaps=[],labels=[];
   for(let side of [-1,1]){
     cube(hull,board,.236*side,-.014,0,.021,.438,.489);
     cube(hull,0xd88e52,0,-.014,.235*side,.459,.44,.021);
     cube(hull,edge,0,-.186,.247*side,.474,.015,.005);
     cube(hull,band,.248*side,.094,0,.003,.05,.48);
     for(const j of [-1,1])cube(hull,band,j*.206,0,.247*side,.031,.416,.006);
     const flap=new T.Group();hull.add(flap);flap.position.set(side*.238,.209,0);
     cube(flap,lid,-side*.118,.003,0,.235,.022,.484);cube(flap,band,-side*.036,.015,0,.029,.004,.482);flaps.push({flap,side});
     const sticker=form(hull,flat,tag(r.id,'bill'),0,.008,side*.253,.359,.149,1);if(side<0)sticker.rotation.y=PI;labels.push(sticker);
     const slim=form(hull,flat,tag(r.id,'bill'),.25*side,-.036,0,.314,.133,1);slim.rotation.y=side*PI*.5;labels.push(slim)
   }
   const top=new T.Group();hull.add(top);
   cube(top,0x874421,0,.226,0,.071,.011,.492);
   const sticker=form(top,flat,tag(r.id,'bill'),0,.234,0,.322,.136,1);sticker.rotation.order='YXZ';sticker.rotation.set(-PI/2,PI,0,'YXZ');labels.push(sticker);
   const tape=new T.Group();hull.add(tape);
   for(const k of [-1,1]){
     const line=cube(tape,0x53efd3,0,.237,k*.119,.505,.011,.044);line.rotation.y=-k*.132;
     for(const s of [-1,1])cube(tape,0x40d7bf,s*.25,.161,k*(.12+.033*s),.01,.139,.041)
   }
   const toy=new T.Group();hull.add(toy);const tin=r.contents==='tin',pet=r.contents==='live';
   const color=tin?0x95a3b8:pet?0xb76d31:0xffc129,face=pet?0xfbd276:color;
   egg(toy,color,0,.007,0,.155,.112,.161);
   egg(toy,face,0,.152,-.036,.113,.123,.112);
   for(let side of [-1,1]){
     egg(toy,color,side*.131,.02,0,.046,.064,.091);
     egg(toy,0x1e212e,side*.065,.179,-.13,.018,.019,.013);
     egg(toy,0xffedc5,side*.067,.185,-.141,.005,.006,.004)
   }
   const beak=egg(toy,tin?0x526779:0xf57424,0,.12,-.144,.078,.026,.056);
   if(pet){
     egg(toy,0xf6e1ac,0,.02,-.116,.095,.077,.054);
     for(let j of [-1,0,1])egg(toy,0xdb9143,j*.023,.264,-.02,.018,.04,.028).rotation.z=-j*.52
   }
   if(tin){cube(toy,0x5b6777,0,-.093,0,.265,.052,.269);cube(toy,0xf1bf4a,0,-.093,-.134,.188,.023,.008)}
   const skins=[];for(const node of hull.children)if(node!==toy)node.traverse(n=>{if(n.isMesh)skins.push([n,n.material])});
   o.visual={hull,toy,flaps,labels,tape,top,beak,last:null,skins,x:false};
   draw(o)
 }
 function draw(o,lit=false){
   if(o.dead||!o.visual)return;
   const r=o.check,{hull,toy,flaps,labels,tape,top,beak}=o.visual;
   if(o.visual.x!==lit){for(const [obj,base] of o.visual.skins)obj.material=lit?xray:base;o.visual.x=lit;o.visual.last=null}
   if(o.visual.last!==r.flag&&!lit){for(const obj of labels)obj.material=tag(r.id,r.flag?'mark':r.need?'bill':'ok');o.visual.last=r.flag}
   let open=clamp(r.opening,0,1),wave=Math.sin(open*Math.PI*.5);
   top.visible=open<.04;tape.visible=r.sealed&&open<.12;
   for(const {flap,side} of flaps)flap.rotation.z=-side*wave*1.88;
   toy.visible=(!r.bird||r.bird.leave&&t-r.bird.leave>.92)&&(open>.19||lit);toy.scale.setScalar(lit&&open<.19?.82:1);
   const wob=r.contents==='live'?Math.sin(t*4)*.017:0;
   toy.position.y=lit&&open<.19?-.053+wob:-.137+.365*wave+wave*wob;
   toy.rotation.y=r.contents==='live'?.49*Math.sin(t*2.5):-.24;
   beak.rotation.x=r.contents==='live'?Math.abs(Math.sin(t*11))*.29:0;
   const squash=clamp((r.pressUntil-t)*4,0,1);
   hull.scale.set(1-.118*squash,1+.05*squash,1+.057*squash);
   hull.rotation.z=Math.sin((t-r.quack)*29)*clamp(1-(t-r.quack)*2.4,0,1)*.111;
 }
 function sling(){
   const obj=new T.Group();root.add(obj);const lines=[];
   const cord=()=>{const x=cube(obj,0xffb819,0,0,0,1,1,1);lines.push(x);return x};
   const stem=cord();for(let i=0;i<4;i++)cord();
   const link=egg(obj,0xffd967,0,0,0,.051,.051,.051);
   function show(o){
     obj.visible=!!(o&&!o.dead);if(!obj.visible)return;
     const top=o.p.clone().add(V(0,.48,0));link.position.copy(top);
     const start=eye().addScaledVector(dir(),.42).add(V(.16,.21,0));
     between(stem,start,top,.012);
     for(let i=0;i<4;i++)between(lines[i+1],top,o.p.clone().add(V(i%2?.209:-.209,.205,i<2?.209:-.209)),.012)
   }
   obj.visible=false;return {obj,show}
 }
 return {make,draw,sling}
})();
