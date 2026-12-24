// 米制车体坐标。凸包内距离为正，负值是重力对倾覆轴的力臂。
// 轮胎只剩薄边时，形变和松散崖肩会限制承载，逐渐缩短它的有效力臂。
function balanceMargin(cur,loss,e){
 let mass=1240,x=0,z=0;
 function add(kg,p){mass+=kg;x+=p.x*kg;z+=p.z*kg}
 for(const c of crew)if(!c.offTruck)add(c.loose?c.air?(held(c)?55:30):65:70,c.p);
 for(const o of alive())add(o.kind==='box'?34:o.kind==='melon'?18:12,o.p);
 // 人在车外时，救援者手上额外的瞬时牵引在车沿产生侧倾力矩。
 const tug=clamp(e.tug||0,-.13,.13);
 e.tug=0;
 e.cgX=tug+x/mass-.94*Math.sin(e.roll)+clamp(G.ax*.016,-.2,.2);
 e.cgZ=z/mass+.94*Math.sin(e.pitch)+clamp(G.az*.013,-.15,.15);
 let points=[],cx=0,cz=0,sum=0;
 for(let i=0;i<4;i++){
   const w=cur.wheels[i],f=1-loss[i],a=1.403*w.side;
   if(f<=0)continue;
   sum+=f;cx+=f*a;cz+=f*w.z;
   for(const u of [a+.269-.538*f,a+.269])for(const v of [w.z-.065,w.z+.065])
     points.push({x:u,z:v,k:Math.min(1,f/.29)})
 }
 if(!sum)return -2;
 for(const q of points){
   q.x=q.x*q.k+cx/sum*(1-q.k);q.z=q.z*q.k+cz/sum*(1-q.k)
 }
 points.sort((a,b)=>a.x-b.x||a.z-b.z);
 function area(a,b,c){return (b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x)}
 function half(list){
   const h=[];
   for(const q of list){
     while(h.length>1&&area(h[h.length-2],h[h.length-1],q)<1e-9)h.pop();
     h.push(q)
   }
   h.pop();return h
 }
 const hull=half(points).concat(half(points.reverse())),cg={x:e.cgX,z:e.cgZ};
 if(hull.length<3)return -2;
 let gap=Infinity;
 for(let j=0;j<hull.length;j++){
   const a=hull[j],b=hull[(j+1)%hull.length];
   gap=Math.min(gap,area(a,b,cg)/Math.hypot(b.z-a.z,b.x-a.x))
 }
 return gap
}
