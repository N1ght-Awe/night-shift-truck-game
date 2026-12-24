// 邮戳门建在道路的世界坐标里，远近与遮挡和同车场景一致。
const roomMark=(()=>{
 function make(){
   const g=new THREE.Group();
   const box=(x,y,z,w,h,d,color)=>{
     const obj=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));obj.position.set(x,y,z);g.add(obj);return obj
   };
   const lights=[];
   for(const side of [-1,1]){
     const x=side*4.94;
     box(x,2.53,0,.18,5.06,.22,0x9b4130);
     box(x,.5,0,.45,1,.49,0x4a3a40);
     for(let i=0;i<6;i++)lights.push(box(x,1.25+i*.7,.124,.17,.36,.06,0xffc260));
     for(const z of [-10,10]){
        box(x,.58,z,.15,1.16,.16,0xa75531);
        lights.push(box(x,1.17,z,.32,.25,.33,0xffd768));
        lights.push(box(side*3.7,.045,z,2,.032,.18,0xffd768))
     }
     for(let n=-4;n<=4;n++)lights.push(box(side*4.4,.047,n*2,.07,.035,1.22,0xffd768))
   }
   box(0,5.05,0,10.6,.28,.35,0xde6632);lights.push(box(0,5.26,0,10.97,.115,.4,0xffd550));
   const paper=document.createElement('canvas');paper.width=768;paper.height=176;
   const tex=new THREE.CanvasTexture(paper);if(THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;
   const label=new THREE.Mesh(new THREE.PlaneGeometry(5.16,1.18),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
   label.position.set(0,4.85,.24);g.add(label);g.userData={paper,tex,lights};return g
 }
 function position(g,s,type,ok){
   const p=road.pose(s);g.position.set(p.x,p.y||0,p.z);g.rotation.y=p.yaw;
   const u=g.userData,key=type+ok;if(u.key===key)return;u.key=key;
   const ctx=u.paper.getContext('2d'),col=ok?'#7bffda':'#ffcd63';
   for(const o of u.lights)o.material.color.set(col);
   ctx.fillStyle='#13263f';ctx.fillRect(0,0,768,176);ctx.strokeStyle=col;ctx.lineWidth=7;ctx.strokeRect(6,6,756,164);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=col;ctx.font='900 66px Microsoft Yahei';ctx.fillText('盖戳　'+labels[type],384,65);
   ctx.font='bold 35px Microsoft Yahei';ctx.fillStyle='#fff9de';ctx.fillText(ok?'货已就位　≤ 32 km/h':'拿稳货物　≤ 32 km/h',384,132);u.tex.needsUpdate=true
 }
 function ring(){
   const g=new THREE.Mesh(new THREE.OctahedronGeometry(.117),new THREE.MeshBasicMaterial({color:0xffcb44,wireframe:false}));g.scale.y=1.5;return g
 }
 return {make,position,ring}
})();
