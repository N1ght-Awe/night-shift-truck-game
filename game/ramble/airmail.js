// 头顶穿过的夜邮飞艇。司机鸣笛，或乘员做手势，便会收到不同颜色的烟花回信。
const nightExpress=(()=>{
 let balloon,pilot,tail,propellers=[],lanterns=[],aim,location,vfx,particles,texture,active,when=0;
 const T=THREE,geo={},mats={};
 function group(p,x=0,y=0,z=0){
   const o=new T.Group();p.add(o);o.position.set(x,y,z);return o
 }
 function mesh(p,t,c,x,y,z,w,h,d,light=false){
   const m=c+(light?'lit':'solid');
   geo[t]??=t===0?new T.SphereGeometry(1,14,9):t===1?new T.BoxGeometry(1,1,1):t===2?new T.ConeGeometry(1,1,5):new T.CylinderGeometry(1,1,1,8);
   mats[m]??=light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.79,flatShading:true,emissive:c,emissiveIntensity:.18});
   const o=new T.Mesh(geo[t],mats[m]);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o
 }
 function launch(){
   if(balloon)return;
   location=group(scene);balloon=group(location);
   const cream=0xfaded0,red=0xce432c,ink=0x392739,gold=0xffad40;
   mesh(balloon,0,gold,0,0,0,5.3,2.55,2.56);
   mesh(balloon,0,cream,-.9,-.85,.02,4.1,1.99,2.54);
   for(const d of [-1,1]){
     const cuff=mesh(balloon,3,red,2.35*d,0,0,2.38,.41,2.38);cuff.rotation.z=Math.PI/2;
     for(let k=0;k<6;k++){
       const ang=k*PI/3;
       mesh(balloon,0,0xffe29c,2.35*d,2.4*Math.cos(ang),2.4*Math.sin(ang),.117,.138,.134,true)
     }
     const wing=mesh(balloon,1,red,4.32,d*1.26,0,2.34,1.82,.19);wing.rotation.z=d*.34;
     mesh(balloon,1,gold,4.42,0,1.65*d,2.46,.18,1.69).rotation.y=.16*d;
     const prop=group(balloon,1.2,-2.15,2.17*d);
     mesh(prop,3,ink,0,0,0,.22,.89,.22).rotation.z=PI/2;
     const fan=group(prop,-.53,0,0);
     mesh(fan,1,0x79d8da,0,0,0,.15,.18,2.43,true);
     mesh(fan,1,0x76c4bb,0,0,0,.15,2.43,.18,true);
     propellers.push(fan)
   }
   pilot=group(balloon,-3.21,.22,.87);
   mesh(pilot,0,0xffac40,0,0,0,1.97,1.93,1.78);
   mesh(pilot,0,0xffeac5,-.11,-.54,.54,1.79,1.33,1.46);
   for(let d of [-1,1]){
     mesh(pilot,2,0xe36634,d*1.15,1.67,0,.77,1.8,.87).rotation.z=-d*.25;
     mesh(pilot,0,ink,d*.65,.23,1.78,.16,.254,.121);
     mesh(pilot,0,0xffcc7c,d*.62,.32,1.886,.064,.072,.036,true);
     mesh(pilot,1,ink,d*.154,-.457,2.024,.39,.083,.069).rotation.z=.25*d;
   }
   mesh(pilot,0,red,0,-.29,2.01,.185,.12,.121);
   mesh(pilot,0,red,0,1.61,.537,1.29,.514,1.02);
   mesh(pilot,0,ink,0,1.3,1.09,1.42,.12,.873);
   mesh(pilot,1,0xffd65f,0,1.72,1.526,.664,.41,.091,true);
   mesh(balloon,1,0x9d3829,0,-3.44,0,3.37,1.18,1.86);
   mesh(balloon,1,0x203846,0,-4.11,0,3.54,.24,2.1);
   for(let j=0;j<5;j++)lanterns.push(mesh(balloon,1,0xffefaa,(j-2)*.613,-3.35,.98,.423,.49,.095,true));
   for(let d of [-1,1])mesh(balloon,3,0xffcc66,1.27*d,-2.71,0,.052,1.63,.052,true);
   tail=group(balloon,4.89,-.97,0);
   for(let k=0;k<7;k++)mesh(tail,1,k%2?0xffca4a:0xef5947,.49*k,-.24*k,0,.56,.52,.14,true);
   vfx=group(scene);
   const pos=new Float32Array(144*3),colors=new Float32Array(144*3),s=new T.BufferGeometry();
   s.setAttribute('position',new T.BufferAttribute(pos,3));s.setAttribute('color',new T.BufferAttribute(colors,3));
   particles=new T.Points(s,new T.PointsMaterial({size:.195,transparent:true,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false}));
   vfx.add(particles);particles.frustumCulled=false;vfx.visible=false;location.visible=false
 }
 function play(v,who){
   const seq=v.fly;seq.sent=true;seq.actor=who;seq.reply=t;seq.gesture=!!G.act;
   v.skyBonus=6;
   event(names[who]+(seq.gesture?'挥手叫醒猫头邮艇':'鸣笛和猫头邮艇对上暗号')+'　回信 +¥6',who);audio('receive');
   const tint=particles.geometry.attributes.color;
   const colors=seq.gesture?[0x6ffbd7,0xff65ba,0xa7afff]:[0xffbf56,0xff7255,0x9cffe7];
   for(let j=0;j<144;j++)new T.Color(colors[j%3]).toArray(tint.array,j*3);
   tint.needsUpdate=true;vfx.position.copy(balloon.getWorldPosition(V()));vfx.rotation.copy(location.rotation);
 }
 function step(v){
   if(!v)return;
   if(!v.fly){launch();v.fly={s:Math.round(v.length*.213),sent:false,reply:-100}}
   const seq=v.fly;
   if(!seq.sent&&seq.s-G.s< -22&&seq.s<v.length*.41)seq.s=Math.round(v.length*.574);
   const d=seq.s-G.s;
   if(!seq.sent&&d>14&&d<67&&(G.horn>.14||G.act?.from!=null))play(v,G.act?.from??0)
 }
 function hint(){
   const v=G.travel,seq=v?.fly;
   if(!seq||seq.sent||seq.s-G.s<13||seq.s-G.s>72||G.supply?.open||G.fall||G.edge.level)return '';
   return '<div class="shipHint"><b>猫头邮艇</b> O 鸣笛或 8 比手势</div>'
 }
 function view(v){
   const seq=v?.fly;
   if(!location||!seq){clear();return}
   const d=seq.s-G.s;
   location.visible=d<123&&d> -27;
   if(location.visible){
     const p=road.pose(seq.s);
     location.position.set(p.x,9.86+(p.y||0),p.z);
     location.rotation.set(0,p.yaw,0);
     const wave=seq.sent?clamp(1-(t-seq.reply)/2,0,1):0;
     balloon.position.set(clamp((d-34)*.27,-19,19)+2.53*Math.sin(t*1.23),.65*Math.sin(t*.93),0);
     balloon.rotation.set(Math.sin(t*1.77)*.052,-.17+.16*Math.sin(t*.66),.063*Math.sin(t*.78)+wave*.31*Math.sin(t*9.4));
     pilot.rotation.z=.105*Math.sin(2*t)+wave*.34*Math.sin(t*13);tail.rotation.z=.32*Math.sin(t*4);
     for(let i=0;i<lanterns.length;i++)lanterns[i].visible=!wave||Math.sin(t*14+i*.92)>-.47;
     for(const a of propellers)a.rotation.x=t*15
   }
   const age=t-seq.reply;vfx.visible=age>=0&&age<2.84;
   if(vfx.visible){
     const p=particles.geometry.attributes.position;
     for(let j=0;j<144;j++){
       const m=j%3,a=Math.max(0,age-m*.25),phi=(j%41)/41*PI*2,r=a*(2.5+(j%8)*.48);
       p.setXYZ(j,(m-1)*(2.87+2*a)+Math.cos(phi)*r,a*5.32-3.7*a*a+Math.sin(phi)*r,Math.sin(j*8.03)*r*.46)
     }
     p.needsUpdate=true;particles.material.opacity=clamp((2.84-age)*.76,0,1)
   }
 }
 function clear(){if(location)location.visible=vfx.visible=false}
 return {view,step,clear,hint}
})();
