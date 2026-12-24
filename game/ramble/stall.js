// 守夜的橘猫。耳朵和爪子响应扔到柜台后方的商品。
const stall=(()=>{
 let stand,head,paws=[],eyes=[],ears=[],tail,bell,body,actor,lookAt,alarm=-10,clock=0,shadows=[];
 const smell=V(0,1.82,9.21),fur=0xffa142,cream=0xffecd0,brown=0x602f24,orange=0xba4d22,ink=0x232332;
 let geos,mats;
 function clear(){
   if(!stand)return;root.remove(stand);geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
   for(const m of shadows){m.removeFromParent();m.material.dispose()}shadows=[];stand=null;actor=null
 }
 function mount(){
   clear();stand=new THREE.Group();root.add(stand);lookAt=V(0,1.65,5.1);
   geos=[new THREE.SphereGeometry(1,12,9),new THREE.BoxGeometry(1,1,1),new THREE.ConeGeometry(1,1,3),new THREE.CylinderGeometry(1,1,1,10)];
   mats=new Map();
   const g=(p,x=0,y=0,z=0)=>{const q=new THREE.Group();p.add(q);q.position.set(x,y,z);return q};
   const m=(p,col,x,y,z,w,h,l,type=0,angle=0,rx=0)=>{
      if(!mats.has(col))mats.set(col,new THREE.MeshStandardMaterial({color:col,flatShading:true,roughness:.81}));
      const q=new THREE.Mesh(geos[type],mats.get(col));
      q.position.set(x,y,z);q.scale.set(w,h,l);q.rotation.set(rx,0,angle);p.add(q);return q
   };
   const b=(...a)=>m(...a,1);
   actor=g(stand,0,0,9.21);body=g(actor);
   b(actor,0x6c3530,0,.49,0,.83,.98,.61);b(actor,0xa65930,0,.99,0,.93,.079,.71);
   for(const x of [-.355,.355])b(actor,0xcb7041,x,.5,-.33,.076,.9,.06);
   m(body,fur,0,1.34,0,.344,.405,.28);m(body,cream,0,1.37,-.083,.236,.35,.22);
   const teal=0x156466;
   m(body,teal,0,1.25,-.067,.36,.275,.259);
   b(body,teal,0,1.385,-.29,.355,.244,.076);
   b(body,0xffd04e,0,1.36,-.336,.06,.12,.018);b(body,0xffd04e,0,1.36,-.336,.13,.055,.019);
   m(body,0xc33124,0,1.557,-.073,.31,.081,.274);
   bell=m(body,0xffc333,0,1.542,-.361,.077,.074,.076);
   b(body,brown,0,1.527,-.432,.05,.011,.015);
   head=g(body,0,1.836,-.023);m(head,fur,0,0,0,.42,.343,.337);
   m(head,cream,0,-.114,-.058,.394,.222,.30);
   ears=[];eyes=[];paws=[];
   for(let d of [-1,1]){
     let ear=g(head,d*.254,.158,0);ears.push(ear);
     m(ear,orange,0,.116,0,.18,.371,.21,2,-d*.22).rotation.y=PI;
     m(ear,0xff9782,0,.112,-.066,.144,.255,.165,2,-d*.22).rotation.y=PI;
     m(head,orange,d*.342,.083,-.144,.079,.029,.068,0,-d*.32);
     let eye=g(head,d*.158,.036,-.306);eyes.push(eye);
     m(eye,ink,0,0,0,.048,.061,.027);
     m(eye,0xfff9d1,.009,.022,-.025,.013,.016,.008);
     m(head,0xe88255,d*.264,-.054,-.262,.051,.022,.012);
     for(let j of [-1,1])m(head,brown,d*.368,-.088+j*.037,-.273,.223,.009,.009,1,d*j*.14);
     m(head,0xfff2de,d*.083,-.104,-.313,.112,.075,.052);
     m(head,brown,d*.034,-.12,-.37,.082,.014,.014,1,d*.32);
     let paw=g(body,d*.313,1.297,-.061);paws.push(paw);
     m(paw,fur,0,0,-.192,.105,.114,.244);
     m(paw,cream,0,.018,-.392,.123,.115,.14);
     m(paw,0xff9076,0,.015,-.525,.048,.039,.008);
     for(const j of [-1,0,1])m(paw,0xdb6550,.049*j,.069,-.49,.016,.015,.016)
   }
   for(let i=-1;i<2;i++)m(head,orange,i*.092,.229,-.219,.031,.11-Math.abs(i)*.026,.034,0,-i*.245,-.6);
   m(head,0xab4632,0,-.069,-.37,.047,.03,.02);
   tail=g(body,.24,1.183,.15);
   for(let j=0;j<=9;j++)m(tail,j>7?cream:j%3===0?orange:fur,Math.sin(j*.31)*.41+.09*j,.049*j+.074*Math.cos(j*.72),.06*Math.sin(j),.115,.101,.09);
   shadows=crew.map(c=>shadow(stand,0,.012,0,1.25,1.14,.79));alarm=-10;clock=0
 }
 function smack(o){
   if(!actor||o.p.z<8.78||o.p.y<1.33||o.v.z<.95||o.p.distanceTo(smell)>.414+o.r)return false;
   alarm=t;o.v.z=-Math.max(2.3,Math.abs(o.v.z)*.74);o.v.x+=(o.p.x>=0?1:-1)*.97;o.v.y=1.9;
   audio('click');return true
 }
 function view(s){
   if(!actor)return;
   const dt=Math.min(.08,Math.max(0,t-clock));clock=t;
   const o=s.motion||hands.find(h=>h?.o)?.o||s.other.hands.find(h=>h?.o)?.o;
   lookAt.lerp(o&&!o.dead?o.p:eye(),1-Math.exp(-dt*6.7));
   const start=t-alarm,alert=Math.max(0,1-start/.81),blink=clamp((Math.sin(t*1.978)-.967)*39,0,.925);
   body.position.y=.021*Math.sin(t*3.1)+alert*.1*Math.sin(start*14);
   head.rotation.y=clamp(Math.atan2(-lookAt.x,Math.max(1,9.21-lookAt.z)),-.76,.76);
   head.rotation.x=clamp((lookAt.y-1.79)*.33,-.52,.31)+.061*Math.sin(t*1.65)+.23*alert;
   head.rotation.z=.07*Math.sin(t*1.2)+alert*.211*Math.cos(start*19);
   eyes.forEach((a,i)=>{
     a.scale.y=(1-blink)*(1+.38*alert);
     ears[i].rotation.z=(i?1:-1)*(.81*alert+.092*Math.sin(t*4.1+i));
     const lively=i===1&&t%6.3<2.5?Math.sin((t%6.3)/2.5*PI):0;
     paws[i].rotation.x=.092*Math.sin(t*3.34+i)+alert*1.05+lively*(1.04+.47*Math.cos(t*12.2));
     paws[i].rotation.y=(i?-1:1)*(.13+.3*lively);
   });
   tail.rotation.z=.21*Math.sin(t*2)+.54*alert;tail.rotation.y=.42*Math.sin(t*3.14);
   for(const c of crew){shadows[c.i].position.set(c.p.x,.012,c.p.z)}
 }
 return {mount,smack,view,clear}
})();
