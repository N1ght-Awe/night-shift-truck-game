// 半程退件只认本趟的最远位置，倒车不会刷新退货窗口。
const auditRoad=(()=>{
 const T=THREE,plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(1,1,1);
 const gold=new T.MeshBasicMaterial({color:0xffc566}),grey=new T.MeshStandardMaterial({color:0x233953}),white=new T.MeshBasicMaterial({color:0xbfffe8}),red=new T.MeshBasicMaterial({color:0xff7855});
 function bar(g,m,x,y,z,w,h,d){const p=new T.Mesh(cube,m);p.position.set(x,y,z);p.scale.set(w,h,d);g.add(p);return p}
 let board=null;
 function gate(){
   if(board)return board;
   const cv=document.createElement('canvas');cv.width=1024;cv.height=224;
   const c=cv.getContext('2d');c.fillStyle='#0e2739';c.fillRect(0,0,1024,224);c.strokeStyle='#ffcc6e';c.lineWidth=9;c.strokeRect(6,6,1012,212);
   c.fillStyle='#ffc464';c.fillRect(14,14,261,196);
   c.fillStyle='#172c3b';c.textAlign='center';c.textBaseline='middle';c.font='900 88px system-ui';c.fillText('50%',144,105);
   c.fillStyle='#fff4de';c.font='900 79px Microsoft YaHei, sans-serif';c.fillText('半 程 退 件 线',649,76);
   c.fillStyle='#ffce78';c.font='700 48px Microsoft YaHei, sans-serif';c.fillText('过线后退件　违约费 12 元',647,165);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   board=new T.MeshBasicMaterial({map,toneMapped:false});return board
 }
 function install(s){
   s.mid=G.total/2;s.past=false;s.returns=[];s.birds=[];s.pulses=[];s.swerve=0;
   if(s.quick||s.verified)return;
   const g=s.marker=new T.Group(),p=road.pose(s.mid);
   g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;scene.add(g);
   for(const side of [-1,1]){
     bar(g,grey,side*5.26,2.59,0,.104,5.18,.132);
     for(let j=0;j<4;j++)bar(g,j%2?gold:grey,side*5.26,.15+.29*j,.081,.193,.29,.19);
     bar(g,gold,side*5.26,4.69,.13,.18,.32,.21)
   }
   bar(g,grey,0,5,0,10.54,.124,.12);
   const sign=new T.Mesh(plane,gate());sign.scale.set(5.37,1.17,1);sign.position.set(0,4.72,.14);g.add(sign);
   bar(g,gold,0,.06,0,10.12,.022,.128);
   for(let i=-10;i<=10;i++)bar(g,white,i*.485,.06,.27,.22,.024,.17);
 }
 function clear(s){
   if(!s)return;
   if(s.marker)scene.remove(s.marker);
   for(const p of s.returns||[])root.remove(p.body);
   for(const d of s.birds||[])root.remove(d.toy)
 }
 function jump(s,o,i){
   const r=o.check;
   const toy=o.visual.toy.clone();root.add(toy);toy.visible=true;
   toy.scale.setScalar(.91);const d={o,toy,born:t,leave:0,peck:t+1.24,initial:o.p.clone(),i};
   s.birds.push(d);r.bird=d;audio('realQuack')
 }
 function sendBack(s,d){
   if(d.leave)return;
   d.leave=t;d.start=d.toy.position.clone();d.o.check.recalled=true;audio('rubberQuack')
 }
 function returnBox(s,o){
   const r=o.check,body=new T.Group();root.add(body);
   const visual=o.visual.hull.clone();body.add(visual);visual.rotation.copy(o.obj.rotation);
   if(r.bird)visual.children.at(-1).visible=false;
   const c=bar(body,grey,0,.508,0,.32,.105,.26);
   bar(body,white,0,.503,-.14,.205,.034,.023);
   const rotors=[];
   for(const k of [-1,1]){
     bar(body,grey,k*.22,.5,0,.21,.036,.052);
     rotors.push(bar(body,gold,k*.315,.572,0,.26,.014,.028));
     bar(body,gold,k*.129,.353,0,.014,.235,.014);
   }
   body.position.copy(o.p);s.returns.push({body,p:o.p.clone(),rotors,at:t})
 }
 function draw(s){
   for(const d of s.birds){
     const a=clamp((t-(d.leave||d.born))/.94,0,1),b=a*a*(3-2*a);
     const bob=clamp(.5+.5*Math.cos((t-d.born-1.24)*Math.PI*2/3),0,1)**12;
     const wheel=V(-.873+d.i*.22,1.04-.108*bob,-2.456);
     const start=d.leave?d.start:d.initial,end=d.leave?(d.o.dead?V(.7,3,2):d.o.p):wheel;
     const dY=d.leave?1.43:1.36;
     d.toy.position.copy(start).lerp(end,b);d.toy.position.y+=Math.sin(Math.PI*b)*dY;
     d.toy.rotation.set(-.52*bob+.155,2.41+Math.sin(t*2.9)*.49,Math.sin(t*8)*.093);
     d.toy.visible=!d.leave||a<1;
   }
   for(const d of s.returns){
     const a=clamp((t-d.at)/1.23,0,1);d.body.position.copy(d.p);
     d.body.position.y+=a*a*5.6;d.body.position.x+=1.8*a*a;d.body.position.z+=a*1.3;
     d.rotors.forEach(r=>r.rotation.y=t*54);d.body.visible=a<1
   }
 }
 return {install,clear,jump,sendBack,returnBox,draw}
})();
