// 活鱼不在 goods 里。鱼缸架在尾板上，鱼游动、跳跃、被接住、落地和丢失都用同一个物体。
const fishRun=(()=>{
 const T=THREE,{sin,cos,abs,max,min,hypot,exp,atan2}=Math;
 const z0=2.685,bottom=.701,rim=1.184,water=1.069,rx=.598,rz=.253;
 const kinds=[
   {name:'红豆',back:0xff5632,fin:0xff912d,mark:0xfff6dc},
   {name:'蓝莓',back:0x2489f7,fin:0x00ede3,mark:0x93fff6},
   {name:'蛋黄',back:0xffc300,fin:0xff7143,mark:0xfff1aa}
 ];
 const wrap=x=>atan2(sin(x),cos(x)),sat=x=>clamp(x,0,1),easeIn=x=>sat(x)**2*(3-2*sat(x));
 const live=()=>s&&s.owner===G&&mode==='drive'&&!practice&&!G.bazaar;
 const danger=()=>G.fall||G.edge?.level||crew.some(c=>c.loose&&c.air)||crew[seat].loose;
 const unavailable=()=>danger()||G.supply?.open||G.actionWheel||G.team?.tray||G.drink||
   G.gate||G.courier?.state==='offer'||G.team?.rig?.owner===seat;
 const wet=f=>f.state==='tank',loose=f=>!f.dead&&!wet(f)&&!held(f);
 const cup=V(0,water,z0),tmp=V(),pullPoint=V(),turn=new T.Quaternion();
 let s=null,art=null,panel=null;

 // 所有模型按需建一次，换路线时移出场景。玻璃不写深度，能从侧面看到鱼和水线。
 function build(){
   const parent=new T.Group(),pool=new T.Group();parent.add(pool);pool.position.z=z0;
   const boxGeo=new T.BoxGeometry(),round=new T.SphereGeometry(1,12,8);
   const mats=new Map();
   function material(c){
     if(c.isMaterial)return c;
     if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.48,flatShading:true}));
     return mats.get(c)
   }
   function mesh(parent,geo,c,x=0,y=0,z=0){
     const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);parent.add(m);return m
   }
   function box(p,c,x,y,z,w,h,d){const m=mesh(p,boxGeo,c,x,y,z);m.scale.set(w,h,d);return m}
   function oval(p,c,x,y,z,w,h,d){const m=mesh(p,round,c,x,y,z);m.scale.set(w,h,d);return m}
   const teal=0x066472,blue=0x123c50,gold=0xffbd4f,cream=0xfff0ce;
   const glass=new T.MeshBasicMaterial({color:0x90f8f9,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
   box(pool,blue,0,bottom,0,1.29,.082,.601);
   box(pool,teal,0,bottom+.045,0,1.274,.062,.583);
   for(const k of [-1,1]){
     box(pool,blue,k*.45,.653,.12,.116,.12,.351);
     box(pool,gold,k*.45,.589,.101,.084,.101,.047);
     box(pool,cream,0,bottom+.033,k*.3,1.194,.025,.009);
     box(pool,teal,0,rim-.04,k*.274,1.265,.044,.047);
     box(pool,cream,0,rim,k*.274,1.293,.044,.056);
     box(pool,gold,k*.628,rim-.031,0,.065,.099,.606);
     box(pool,teal,k*.625,(bottom+rim)/2,0,.041,.377,.59);
     box(pool,blue,k*.695,1.092,0,.126,.045,.32);
     box(pool,gold,k*.706,1.111,0,.11,.025,.248);
     const pane=mesh(pool,new T.PlaneGeometry(1.184,.355),glass,0,.955,k*.27);pane.renderOrder=5;
     for(const j of [-1,1]){
       box(pool,blue,k*.594,.931,j*.274,.048,.401,.052);
       box(pool,gold,k*.594,.941,j*.298,.033,.329,.011);
       for(let n=0;n<3;n++)box(pool,cream,k*.539,.841+n*.089,j*.273,.04+n*.01,.011,.008)
     }
   }
   // 尾板鱼铺的搪瓷招牌。
   const card=document.createElement('canvas');card.width=512;card.height=112;
   const ctx=card.getContext('2d');
   ctx.fillStyle='#fff1b7';ctx.fillRect(0,0,512,112);ctx.fillStyle='#104958';ctx.fillRect(5,5,502,102);
   ctx.fillStyle='#ffb746';ctx.beginPath();ctx.ellipse(74,55,42,28,0,0,2*PI);ctx.fill();
   ctx.beginPath();ctx.moveTo(101,55);ctx.lineTo(134,29);ctx.lineTo(134,79);ctx.fill();
   ctx.fillStyle='#123c50';ctx.beginPath();ctx.arc(56,49,6,0,2*PI);ctx.fill();
   ctx.font='900 70px "Microsoft YaHei",sans-serif';ctx.textBaseline='middle';
   ctx.fillStyle='#fff6de';ctx.fillText('活 鱼 专 送',157,60);
   const map=new T.CanvasTexture(card);map.colorSpace=T.SRGBColorSpace;
   mesh(pool,new T.PlaneGeometry(.579,.126),new T.MeshBasicMaterial({map}),0,.72,-.313).rotation.y=PI;

   // 同一张网格包含水面和两片会伸缩的侧面。端点采样同一个波高，不穿缸沿。
   const cols=16,rows=7,verts=[],indices=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const x=(i/cols*2-1)*rx,z=(j/rows*2-1)*rz,k=verts.length/3;
     verts.push(x,water,z);
     if(i&&j)indices.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
   }
   const count=verts.length/3;
   for(const side of [0,rows])for(let i=0;i<=cols;i++){
     const a=side*(cols+1)+i,b=verts.length/3;
     verts.push(verts[a*3],bottom+.058,verts[a*3+2]);
     if(i)indices.push(a-1,b-1,b,a-1,b,a)
   }
   const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(verts,3);
   pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);geo.setIndex(indices);
   const sheet=mesh(pool,geo,new T.MeshBasicMaterial({color:0x15d8e4,transparent:true,opacity:.39,
     side:T.DoubleSide,depthWrite:false}));sheet.renderOrder=4;sheet.frustumCulled=false;
   const white=new T.MeshBasicMaterial({color:0xb5fff6});
   const lines=new T.BufferGeometry(),linePos=new T.BufferAttribute(new Float32Array(3*2*(cols+14)),3);
   lines.setAttribute('position',linePos);
   const foam=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xe5ffff,transparent:true,opacity:.88}));
   foam.frustumCulled=false;foam.renderOrder=6;pool.add(foam);
   const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),white,46);
   spray.frustumCulled=false;spray.count=0;parent.add(spray);
   const cursor=new T.Object3D();
   function bead(n,x,y,z,r){
     cursor.position.set(x,y,z);cursor.scale.set(r,1.37*r,r);cursor.updateMatrix();spray.setMatrixAt(n,cursor.matrix)
   }
   // 橡皮手在鱼腹下方托住，尾巴、胸鳍和鱼眼跟身体一起翻滚。
   function fish(k,i){
     const obj=new T.Group(),tail=new T.Group(),side=[];parent.add(obj);obj.add(tail);tail.position.x=-.113;
     function fin(p,c,x,y,z,a,b,d,r){
       const m=mesh(p,new T.OctahedronGeometry(1,0),c,x,y,z);
       m.scale.set(a,b,d);m.rotation.z=r;return m
     }
     const white=0xfff8e2;
     oval(obj,k.back,.008,0,0,.151,.09,.077);
     oval(obj,white,.022,-.043,0,.105,.051,.064);
     fin(obj,k.fin,-.023,.082,0,.077,.041,.02,-.32);
     for(const j of [-1,1]){
       fin(tail,k.fin,-.077,.044*j,0,.098,.047,.019,-j*.51);
       const pec=fin(obj,k.fin,-.021,-.024,.077*j,.062,.027,.031,.46);
       side.push(pec);
       oval(obj,k.mark,-.065,.011,.06*j,.021,.049,.008);
       oval(obj,k.mark,-.012,.043,.057*j,.025,.021,.014);
       oval(obj,white,.089,.025,j*.058,.034,.036,.025);
       oval(obj,0x102838,.101,.026,j*.077,.019,.022,.009);
       oval(obj,white,.108,.036,j*.084,.006,.007,.005)
     }
     const lip=mesh(obj,new T.TorusGeometry(.021,.009,5,9),k.fin,.155,-.011,0);
     lip.rotation.y=PI*.5;
     const beacon=new T.Group();parent.add(beacon);
     const ink=new T.MeshBasicMaterial({color:i===0?0xff835d:i===1?0x7effff:0xffe064});
     for(const j of [-1,1])box(beacon,ink,.039*j,.034,0,.119,.027,.022).rotation.z=j*.65;
     beacon.visible=false;
     return {obj,tail,side,lip,beacon}
   }
   return {parent,pos,count,linePos,spray,bead,fish:kinds.map(fish)}
 }

 function reset(){
   if(panel)panel.hidden=true;
   if(!s)return;
   for(let j=0;j<2;j++)if(hands[j]?.fishLine)hands[j]=null;
   for(const f of s.list){
     f.dead=true;art.parent.add(f.obj);f.obj.visible=false;f.beacon.visible=false
   }
   art.parent.removeFromParent();s=null
 }
 function begin(stop){
   if(live())return false;
   if(!G||G.bazaar||practice||G.parcelCase)return false;
   reset();art??=build();root.add(art.parent);labels.pondFish='活鱼';
   const spring=stop?.theme==='springs';
   const list=kinds.map((k,i)=>{
     const a=2*PI*i/3+.46;
     return {...art.fish[i],id:i,name:spring?['桃花','青瓷','金桂'][i]:k.name,kind:'pondFish',state:'tank',r:.119,h:.088,
       p:V(.389*sin(a),.922+.031*i,z0+.131*cos(a)),v:V(),phase:a,heading:i===0?0:PI,roll:0,pitch:0,
       born:t,safe:t+1,last:-90,head:-1,landed:0,hops:0,dead:false}
   });
   s={owner:G,list,stop,shots:[],rings:[],taken:t,next:t+1.57,bounce:G.bounce||0,
     x:0,z:0,dx:0,dz:0,wave:0,pressure:0,jumps:0,saves:0,seek:null,feedback:'',until:0};
   event((spring?'温泉花鲤':'渡口鲜鱼')+'装上尾板，交货时只数缸里的鱼');
   view();return true
 }
 function splash(p,n=12){
   s.rings.push({x:p.x,z:p.z-z0,t});
   for(let i=0;i<n;i++){
     const a=i*2.399+t*3,v=.48+.45*sin(i*5.78);
     s.shots.push({p:p.clone(),v:V(cos(a)*v,1.28+.79*cos(i*2.45),sin(a)*v),r:.012+.005*sin(a),end:t+.41+.1*sin(a)})
   }
 }
 function height(x,z){
   let d=s.x*x+s.z*z+(.007+s.wave*.043)*sin(x*7+4.9*t)*cos(z*11-2.8*t);
   for(const ripple of s.rings){
     const u=t-ripple.t,r=hypot(x-ripple.x,z-ripple.z);
     d+=sin(25*(r-u))*.043*exp(-4*u-7*abs(r-u))
   }
   return clamp(water+d,.912,rim-.012)
 }
 function waterStep(dt,ax,az,kick){
   // 转弯、急刹、车身侧倾给自由水面的是加速度，停车后还有余波。
   s.dx+=(clamp(.021*ax-.27*G.roll,-.16,.16)-s.x)*61*dt;
   s.dz+=(clamp(.024*az,-.33,.33)-s.z)*98*dt;
   s.dx=(s.dx+kick*(ax<0?-2:2))*exp(-4.5*dt);
   s.dz=(s.dz+kick*(G.pitchKick||1)*2.5)*exp(-5.3*dt);
   s.x=clamp(s.x+dt*s.dx,-.223,.223);s.z=clamp(s.z+dt*s.dz,-.403,.403);
   s.wave=min(1,(s.wave+kick*3.1)*exp(-2.8*dt));
   while(s.rings.length&&t-s.rings[0].t>.88)s.rings.shift();
   for(let j=s.shots.length-1;j>=0;j--){
     const b=s.shots[j];b.v.y-=10*dt;b.p.addScaledVector(b.v,dt);
     if(t>b.end)s.shots.splice(j,1)
   }
 }
 function swim(f,dt,ax,az){
   const p=f.p,v=f.v,a=f.phase+=dt*(1.27+.185*f.id+s.wave*.76);
   const target=height(p.x,p.z-z0)-.115+.031*sin(a*2.83+f.id);
   v.x+=(.385*sin(a)-p.x)*26*dt+ax*.118*dt;
   v.y+=(max(.848,target)-p.y)*68*dt;
   v.z+=(z0+.128*cos(a)-p.z)*32*dt+az*.085*dt;
   for(const other of s.list)if(other!==f&&wet(other)){
     const d=tmp.subVectors(p,other.p),r=d.length();
     if(r<.244&&r>.001)v.addScaledVector(d,(.244-r)*91*dt/r)
   }
   v.multiplyScalar(exp(-6.65*dt));p.addScaledVector(v,dt);
   p.x=clamp(p.x,-.416,.416);p.z=clamp(p.z,z0-.146,z0+.146);
   p.y=clamp(p.y,.844,min(rim-.081,height(p.x,p.z-z0)-.053));
   f.heading+=wrap(atan2(-v.z,v.x)-f.heading)*(1-exp(-7.3*dt));
   f.pitch=ease(f.pitch,clamp(v.y*.69,-.275,.275),13,dt);f.roll=ease(f.roll,0,9,dt)
 }
 const helmet=c=>c.p.clone().add(V(0,1.023,0));
 function leap(f,ax,az){
   const p=f.p,side=Math.sign(ax||s.x||p.x||1);
   const options=[side>0?3:2,side>0?2:3,1,4].filter(i=>i!==seat&&!crew[i].loose&&!crew[i].walking&&!s.list.some(k=>k.head===i));
   const id=options.length?options[(s.jumps%3===1?1:0)%options.length]:-1;
   const goal=id>=0?helmet(crew[id]):V(side*1.13,.21,.77);
   const unsteady=s.jumps%3===2||abs(ax)+abs(az)>19;
   goal.x+=unsteady?-.68*side:.074*sin(4*t);
   const span=clamp(.69+.066*p.distanceTo(goal),.81,1.14);
   f.v.subVectors(goal,p).multiplyScalar(1/span);f.v.y+=5.04*span;
   f.state='free';f.last=t;f.hops=0;f.owner=null;f.head=-1;
   s.next=t+5.7;s.pressure=0;s.jumps++;
   splash(cup.clone().setX(p.x));audio('pop');event(f.name+'跳出鱼缸了！')
 }
 function land(f,c){
   f.state='hat';f.head=c.i;f.landed=t;
   f.p.copy(helmet(c));f.v.set(0,0,0);f.hops++;
   truck.people[c.i].head.add(f.obj);
   event(f.name+'落在'+names[c.i]+'的帽子上',c.i);audio('flick')
 }
 function leaveHat(f){
   if(f.head<0)return;
   art.parent.add(f.obj);f.head=-1;f.state='free'
 }
 function flap(f,ax){
   const c=crew[f.head],u=t-f.landed;
   f.p.copy(helmet(c));f.p.y+=.043*abs(sin(u*13));
   if(!c.loose&&!c.walking&&u<3.45&&abs(ax)<19&&G.bounce<.237)return;
   const sign=c.p.x>.14?-1:1;
   f.v.set(sign*1.19+.061*ax,1.57,c.i<2||c.i===4?2.62:1.64);
   leaveHat(f);audio('flick')
 }
 function finishCatch(f){
   const i=f.owner;
   for(let j=0;j<2;j++)if(hands[j]?.o===f)hands[j]=null;
   leaveHat(f);f.state='tank';f.safe=t+5.8;f.v.multiplyScalar(.137);
   f.p.y=min(water-.022,f.p.y);splash(f.p,14);audio('receive');
   if(i!=null){
     s.saves++;s.feedback=names[i]+'接回了'+f.name;s.until=t+2.18;
     event(s.feedback,i);G.log.at(-1).fish=true
   }else event(f.name+'自己跳回缸里了');
   f.owner=null;s.next=max(s.next,t+2.2)
 }
 function entered(f){
   const p=f.p;
   return abs(p.x)<rx-.03&&abs(p.z-z0)<rz-.016&&p.y>=bottom+.064&&p.y<=height(p.x,p.z-z0)+.021&&f.v.y<=0
 }
 function lost(f){
   f.dead=true;f.obj.visible=f.beacon.visible=false;f.state='lost';
   event((f.owner!=null?names[f.owner]+'手一松，':'')+f.name+'翻出了车斗',f.owner??-1);
   if(s.seek?.f===f)s.seek=null
 }
 // 只读取货物和乘客的位置。鱼碰撞后自行反弹，不会改动其他货物的速度或价值。
 function drift(f,dt,ax,az,kick){
   const p=f.p,v=f.v,y=p.y,x=p.x,z=p.z;
   if(kick>.019&&p.y<.42)v.y+=min(2.8,kick*11);
   v.x+=ax*(p.y<.23?.74:.095)*dt;v.z+=az*(p.y<.23?.72:.073)*dt;
   v.y-=10.08*dt;v.clampLength(0,13);p.addScaledVector(v,dt);
   if(t-f.last>.28&&entered(f)){finishCatch(f);return}
   const since=t-f.last;
   if(since>.32&&v.y<0&&!f.hops){
     for(const c of crew){
       if(c.loose||c.walking||!c.i||s.list.some(k=>k.head===c.i))continue;
       const target=helmet(c);
       if(y>=target.y-.079&&p.y<=target.y+.037&&hypot(target.x-p.x,target.z-p.z)<.408){
         land(f,c);return
       }
     }
   }
   const out=abs(p.x)>1.701||abs(p.z)>2.938;
   for(const key of ['x','z']){
     const lim=key==='x'?1.604:2.828,dir=Math.sign(p[key]),h=key==='z'&&dir<0?.928:.65;
     if(abs(key==='x'?x:z)>lim+.065||p.y>h+.086||abs(p[key])<lim-.09)continue;
     p[key]=dir*(lim-.09);v[key]=-dir*abs(v[key])*.51
   }
   if(!out){
     let floor=.088;
     for(const o of goods){
       if(o.dead||held(o)||o.p.y-o.h>p.y+.056)continue;
       const dist=hypot(p.x-o.p.x,p.z-o.p.z),d=o.r+.104;
       if(dist>d)continue;
       const top=o.p.y+o.h+.071;
       if(y>top-.037){floor=max(floor,top);continue}
       if(dist>.001&&p.y<top){
         const normal=tmp.set(p.x-o.p.x,0,p.z-o.p.z).divideScalar(dist);
         p.addScaledVector(normal,d-dist);v.addScaledVector(normal,-1.37*min(0,v.dot(normal)))
       }
     }
     for(const c of crew){
       if(c.loose||c.walking||p.y>c.p.y+.715)continue;
       const normal=tmp.set(p.x-c.p.x,0,p.z-c.p.z),r=normal.length();
       if(r<.417&&r>.0001){
         normal.divideScalar(r);p.addScaledVector(normal,.417-r);v.addScaledVector(normal,.48-1.3*min(v.dot(normal),0))
       }
     }
     if(p.y<floor){
       p.y=floor;v.y=abs(v.y)*.31;
       if(v.y<.64&&t>(f.hopAt||0)){
         const run=since>12.6;
         f.hops++;f.hopAt=t+.438+.153*sin(f.hops);
         v.y=run?4.61:1.12+.57*sin(f.hops*3.78+f.id);
         v.x=run?(p.x<0?-3.91:3.91):v.x*.53+.73*sin(t*6.7);
         v.z=run?v.z*.24:v.z*.49+.75*cos(3.6*t)+.25;
       }
       v.x*=exp(-3.5*dt);v.z*=exp(-3.5*dt)
     }
   }
   if(p.y< -1.32||p.length()>8.7){lost(f);return}
   f.pitch=ease(f.pitch,clamp(v.y*.179,-.82,.81),9.2,dt);
   f.heading+=wrap(atan2(-v.z,v.x)-f.heading)*(1-exp(-5.85*dt));
   f.roll+=dt*(p.y<.41?6.36:3.82)
 }

 // 射线优先让给救人和已瞄准的近处实物。分号只是让空手角色看向一条鱼，仍要握到入水。
 function hit(){
   if(!live()||unavailable())return null;
   const eyeAt=eye(),d=dir();let best=.99,out=null;
   for(const f of s.list)if(loose(f)&&f.head!==seat){
     const delta=tmp.subVectors(f.p,eyeAt),along=delta.dot(d);
     if(along<.21||along>7.4)continue;
     const r=f.head<0?.176:.267,miss=delta.addScaledVector(d,-along).length()/(r+.037*along);
     if(miss<best){best=miss;out=f}
   }
   if(!out)return null;
   const o=trace();
   if(o?.loose||o?.air||o?.mooring||o?.kind==='goblin'||o?.item)return null;
   if(o&&o.kind!=='rail'&&o.i!==out.head&&o.p.distanceTo(eyeAt)+.21<out.p.distanceTo(eyeAt)&&best>.39)return null;
   return out
 }
 function attach(j,f,keyboard){
   if(!f||!loose(f)||hands[j]||pendingGrabs[j])return false;
   const n=eye().distanceTo(f.p);
   hands[j]={o:f,age:0,len:n,init:n,reach:clamp(.073+n*.022,.096,.209),dist:n,owner:seat,
     fishLine:true,keyboard,progress:0,gripLabel:f.name};
   audio('grab');return true
 }
 function grip(i){
   if(!live()||!playing()||hands[i]||pendingGrabs[i]||unavailable())return false;
   const f=hit();if(!f)return false;
   s.seek=null;return attach(i,f,false)
 }
 function drop(i){
   const h=hands[i];if(!h?.fishLine)return false;
   hands[i]=null;
   if(!h.o.dead&&h.o.state==='pull'){h.o.state='free';h.o.hops++}
   if(playing())audio('release');return true
 }
 function key(code){
   if(code!=='Semicolon'||!live()||!playing()||unavailable())return false;
   if(!seat){note('按 3 到车斗，长按分号捞鱼',1.8);return true}
   if(hands.some(h=>h?.fishLine))return true;
   if(hands.every(Boolean)){note('留一只空手接鱼',1.4);return true}
   const a=eye(),possible=s.list.filter(loose).sort((p,q)=>a.distanceTo(p.p)-a.distanceTo(q.p));
   const f=hit()||possible[0];
   if(!f){note(s.list.some(wet)?'鱼在车尾的缸里，过坑前慢些':'这趟鱼都跑了',1.6);return true}
   s.seek={f,owner:seat,age:0};return true
 }
 function seek(dt){
   const q=s.seek,f=q.f;
   if(q.owner!==seat||!seat||!keys.Semicolon||!loose(f)||unavailable()||hands.every(Boolean)){s.seek=null;return}
   q.age+=dt;
   // 双人时只操作右屏。另一手已有物品时不改它的瞄准方向。
   if(!hands.some(Boolean)&&seat!==f.head){
     const d=tmp.subVectors(f.p,eye()),a=wrap(atan2(-d.x,-d.z)-yaw),b=atan2(d.y,hypot(d.x,d.z))-pitch;
     yaw+=clamp(a*(1-exp(-dt*18)),-dt*7.6,dt*7.6);
     pitch=clamp(pitch+clamp(b*(1-exp(-dt*18)),-dt*5.2,dt*5.2),-1.39,1.2);
     if((abs(a)>.104||abs(b)>.15)&&q.age<.68)return
   }
   if(q.age>=.089){
     attach(hands[0]?1:0,f,true);s.seek=null
   }
 }
 function tow(f,h,dt,ax,az){
   const p=f.p,v=f.v;
   if(!h.from){
     h.from=p.clone();h.duration=.521+min(.851,p.distanceTo(cup)*.165);
     h.rise=max(.479,1.974-p.y*.6);f.owner=h.owner;
     leaveHat(f);f.state='pull';audio('receive')
   }
   h.progress+=dt*clamp(1+(h.init-h.len)*.46,.58,2.03)/h.duration;
   const u=sat(h.progress),sweep=easeIn((u-.07)/.85);
   // 手腕托着鱼先上抬越过人和货，再下探。绳长改变收手速度，提前松手会保留当时的动量。
   pullPoint.lerpVectors(h.from,cup,sweep);pullPoint.y+=h.rise*4*u*(1-u)-.16*u;
   const omega=21.5;
   tmp.subVectors(pullPoint,p).multiplyScalar(omega*omega).addScaledVector(v,-1.91*omega);
   tmp.x+=ax*.23;tmp.z+=az*.22;
   v.addScaledVector(tmp.clampLength(0,162),dt).clampLength(0,12);
   p.addScaledVector(v,dt);h.dist=eye().distanceTo(p);
   f.roll=ease(f.roll,.36*sin(t*23),10.6,dt);f.pitch=.19*sin(t*17);
   f.heading+=wrap(atan2(-v.z,v.x)-f.heading)*(1-exp(-6*dt));
   if(entered(f)&&u>.51)finishCatch(f)
 }
 function step(dt){
   if(!live()||!playing()||G.fall)return;
   const ax=clamp(G.ax||0,-25,25),az=clamp(G.az||0,-18,18);
   const kick=max(0,(G.bounce||0)-s.bounce*exp(-dt*4.4));s.bounce=G.bounce||0;
   waterStep(dt,ax,az,kick);
   if(s.seek)seek(dt);
   for(let j=0;j<2;j++){
     const h=hands[j];
     if(h?.fishLine&&(h.owner!==seat||h.keyboard&&!keys.Semicolon||danger()||h.o.dead||wet(h.o)))drop(j)
   }
   for(const f of s.list){
     if(f.dead)continue;
     const h=hands.find(k=>k?.o===f);
     if(h&&h.age>=h.reach){tow(f,h,dt,ax,az);continue}
     if(f.state==='pull')f.state='free';
     if(wet(f))swim(f,dt,ax,az);
     else if(f.head>=0)flap(f,ax);
     else drift(f,dt,ax,az,kick)
   }
   // 舒缓行驶能把水稳下来。颠簸、连续高速、急弯和急刹共同积累跃缸风险。
   const fast=max(0,G.speed-5.55),swing=max(0,abs(ax)-3.35)+.69*max(0,abs(az)-5.4);
   const risk=(fast*.023+swing*.063+(G.drift?.164:0))*(meta.up.shock?.79:1);
   s.pressure=clamp(s.pressure+dt*(risk-(G.speed<5.56?.169:.012))+kick*4.92,0,1.06);
   if(s.pressure>=1&&t>s.next&&!danger()&&G.total-G.s>22&&G.speed>2.7){
     const f=s.list.filter(o=>wet(o)&&o.safe<t).sort((a,b)=>b.p.y-a.p.y)[0];
     if(f)leap(f,ax,az)
   }
 }

 function drawWater(){
   const {pos,count,bead,linePos}=art;
   for(let i=0;i<count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
   pos.needsUpdate=true;
   for(let i=0;i<16;i++)for(let j=0;j<2;j++)
     linePos.setXYZ(i*2+j,pos.getX(i+j),pos.getY(i+j)+.004,-rz-.002);
   for(let i=0;i<14;i++)for(let j=0;j<2;j++){
     const x=sin(i*71.63+t*.6)*.47+j*.081,z=cos(i*14.72+t*.31)*.207;
     linePos.setXYZ(32+i*2+j,x,height(x,z)+.007,z)
   }
   linePos.needsUpdate=true;
   let n=0;
   for(let i=0;i<13;i++){
     const u=(t*.71+i*.29)%1,x=cos(i*32.3)*.527+.029*sin(4*t+i),z=-.15+.061*sin(t*3.9+i);
     bead(n++,x,.805+u*(height(x,z)-.805),z0+z,.007+.004*sin(u*PI))
   }
   for(const b of s.shots)if(n<46)bead(n++,b.p.x,b.p.y,b.p.z,b.r);
   art.spray.count=n;art.spray.instanceMatrix.needsUpdate=true
 }
 function view(){
   if(!art)return;
   art.parent.visible=!!live();
   // 上层菜单、求救和交互会跳过 routes.hud，旧票不能留在画面里挡住救护提示。
   if(panel&&(!live()||!playing()||unavailable()||G.invite||G.act||crew.some(c=>c.loose||c.air)))panel.hidden=true;
   if(!live())return;
   drawWater();
   for(const f of s.list){
     f.obj.visible=!f.dead;f.beacon.visible=!f.dead&&!wet(f)&&!held(f)&&f.head!==seat;
     if(f.dead)continue;
     const u=t*(wet(f)?10.7:22.88)+f.id,shake=sin(u),k=wet(f)?.45:.87;
     f.tail.rotation.y=shake*k;f.lip.scale.y=1+.285*sin(.58*u);
     for(let j=0;j<2;j++)f.side[j].rotation.x=(j?1:-1)*(.49+shake*k);
     if(f.head<0){
       f.obj.position.copy(f.p);
       f.obj.rotation.set(f.roll,f.heading+shake*k*.26,f.pitch+.053*cos(u),'YZX')
     }
     if(f.beacon.visible){
       f.beacon.position.copy(f.p).y+=.202+.028*sin(9*t);
       f.beacon.rotation.y=yaw
     }
   }
 }
 function paint(c,p,self){
   if(!live())return;
   const f=s.list.find(o=>o.head===c.i&&!o.dead);
   if(!f)return;
   // 作为头部子节点，自拍、车内画中画和两侧视口都看到同一条鱼。
   const u=t-f.landed,sway=sin(u*19),upbeat=abs(sin(u*13));
   const high=p.headwear?.visible ? .479 : .373;
   f.obj.position.set(.086*sin(u*5.4),high+.056*upbeat,-.061);
   f.obj.rotation.set(sway*.63,sin(7*u)*.52,.25*cos(u*26),'YXZ');
   if(!self&&!G.act&&!G.drink&&!G.salute){
     p.express(false,true,0,true);
     p.brows.rotation.z=.12*sin(8*u)
   }
   f.beacon.visible=!self&&!held(f);
   if(f.beacon.visible){
     turn.copy(p.root.quaternion).multiply(p.head.quaternion);
     f.beacon.position.copy(p.head.position).applyQuaternion(p.root.quaternion).add(p.root.position)
       .add(tmp.copy(f.obj.position).applyQuaternion(turn));
     f.beacon.position.y+=.224+.026*sway;f.beacon.rotation.copy(camera.rotation)
   }
 }
 function hud(){
   if(!live()||!playing()||danger()||G.gate||G.supply?.open||G.team?.tray||G.actionWheel){
     if(panel)panel.hidden=true;return
   }
   if(!panel){
     panel=document.createElement('div');panel.id='fishTicket';$('play').appendChild(panel)
   }
   const h=hands.find(k=>k?.fishLine),free=s.list.find(loose),found=free&&hit(),n=s.list.filter(wet).length;
   let text='',bar=0,tone='';
   if(h){
     tone='pull';bar=sat((h.progress||0)*.92);
     text=h.age<h.reach?'伸手接'+h.o.name+'！':'别松手，送回缸里'
   }else if(free){
     const f=found||s.seek?.f||free;
     tone='jump';
     text=seat===0?'按 3，到后排捞鱼':s.seek?'找'+f.name+'…':found?'按住左键或右键捞起':
       (f.head>=0?(f.head===seat?'头顶有鱼':names[f.head]+'头上'):'鱼跳出来了')+' · 长按分号'
   }else if(t<s.until)text=s.feedback;
   else if(!n)text='鱼全跑了';
   else if(s.pressure>.78){text='水快洒了，慢点开';tone='jump'}
   else text='每条 ¥12';
   panel.hidden=false;panel.dataset.tone=tone;
   panel.dataset.aim=!!(found||h)&&!hands.some(k=>k&&!k.fishLine)?'1':'0';
   const html='<span class="fishMini"></span><b>活鱼 '+n+'/3</b><span>'+text+'</span>';
   if(panel._line!==html){panel.innerHTML=html;panel._line=html}
   panel.style.setProperty('--catch',Math.round(bar*100)+'%')
 }
 function report(){
   if(!s||s.owner!==G)return {money:0,text:''};
   const n=s.list.filter(wet).length;
   return {money:n*12,text:'活鱼 '+n+'/3 +¥'+n*12+(s.saves?' · 捞回 '+s.saves+' 次':'')}
 }
 return {begin,reset,step,view,hud,key,paint,grip,drop,report}
})();
