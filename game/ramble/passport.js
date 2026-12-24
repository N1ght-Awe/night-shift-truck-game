// 签收后把车站印章收进车队集章本。小灯是实际装在车上的模型。
const passport=(()=>{
 let rack,lantern,stars,frame,marks=0;
 const stamp=n=>!!(Number(meta.stamps||0)&1<<n);
 function earned(){return Array.from({length:8},(_,i)=>+stamp(i)).reduce((a,b)=>a+b,0)}
 function award(v){
   if(trial||practice)return '';
   const before=earned();
   for(const q of v.stops)if(q.stamped)meta.stamps=(Number(meta.stamps)||0)|(1<<q.id);
   const n=earned();
   if(n>before){
     marks=-1;
     return n===8?'集齐八站　点亮流星尾灯':n>=4&&before<4?'四站集章　领到橘猫挂灯':'集章本 '+n+'/8'
   }
   return ''
 }
 function mount(){
   if(rack)return;
   rack=new THREE.Group();root.add(rack);
   const lampMat=new THREE.MeshBasicMaterial({color:0xffc64a});
   const orb=new THREE.SphereGeometry(1,10,7),ball=(parent,x,y,z,a,b,c,color,light=false)=>{
      let m=new THREE.Mesh(orb,light?new THREE.MeshBasicMaterial({color}):new THREE.MeshStandardMaterial({color,flatShading:true}));
      m.scale.set(a,b,c);m.position.set(x,y,z);parent.add(m);return m
   };
   lantern=new THREE.Group();rack.add(lantern);lantern.position.set(-1.517,1.62,2.48);
   let post=new THREE.Mesh(new THREE.CylinderGeometry(.026,.033,1,7),new THREE.MeshStandardMaterial({color:0x4d534d}));post.position.set(-1.607,1.139,2.48);rack.add(post);
   const slat=new THREE.Mesh(new THREE.BoxGeometry(.302,.056,.064),lampMat);slat.position.set(-1.486,1.633,2.48);rack.add(slat);
   ball(lantern,0,-.071,0,.02,.11,.02,0xec7647);
   ball(lantern,0,-.278,0,.18,.174,.159,0xffae33,true);
   ball(lantern,0,-.47,0,.044,.089,.044,0xe34d34);
   for(let i of [-1,1]){
     ball(lantern,i*.12,-.147,0,.044,.069,.063,0xff9b33,true);
     for(let j of [-1,1])ball(lantern,.064*i,-.26,.151*j,.016,.031,.016,0x442124);
   }
   for(let j of [-1,1])ball(lantern,0,-.32,.15*j,.023,.018,.015,0xa83622);
   stars=[];
   const geo=new THREE.OctahedronGeometry(1,0);
   for(let j=0;j<2;j++){
     let mat=new THREE.MeshBasicMaterial({color:j?0x75fae5:0xffdf75,transparent:true,opacity:.87,depthWrite:false});
     for(let n=0;n<10;n++){
       const star=new THREE.Mesh(geo,mat);rack.add(star);stars.push({m:star,i:j,n})
     }
   }
 }
 function view(){
   const n=earned();
   if(n<4||G.bazaar){if(rack)rack.visible=false;return}
   mount();rack.visible=true;lantern.rotation.z=.092*Math.sin(time*2.3)+clamp(G.ax*.025||0,-.33,.33);
   lantern.rotation.x=.15*Math.cos(time*3.3)+clamp(G.az*.024||0,-.31,.31);
   for(const a of stars){
     const k=(a.n/10+time*.74)%1;
     a.m.visible=n===8&&G.speed>1;
     a.m.position.set((a.i?1:-1)*(1.4+.18*k*Math.sin(time*5+a.n)),.52+.315*k+.182*Math.sin(a.n*37+time*4),
       2.985+Math.min(5,G.speed*.3)*k);
     a.m.scale.setScalar(.082*Math.sin(PI*k));a.m.rotation.set(time+a.n,time*2,0)
   }
 }
 function label(){const n=earned();return '集章 '+n+'/8　·　'+(n===8?'流星尾灯已点亮':n>=4?'集齐 8 站点亮流星尾灯':'集齐 4 站领橘猫挂灯')}
 return {award,stamp,label,view}
})();
