// 车体坐标与 truck.js 共用，局部 -Z 为车头，角度只含车身偏航，不含漂移速度方向。
function sampleTruck(){
 const center=road.pose(G.s),angle=center.yaw+G.ang;
 const x0=center.x+G.x*Math.cos(center.yaw),z0=center.z-G.x*Math.sin(center.yaw);
 const cos=Math.cos(angle),sin=Math.sin(angle);
 function point(side,half,z){
   const u=side*half,wx=x0+u*cos+z*sin,wz=z0-u*sin+z*cos;
   let s=G.s,x=0;
   // 用每个接触点自己的道路切线，避免弯中用车心法线判定车头和车尾。
   for(let i=0;i<5;i++){
     const q=road.pose(s),a=Math.cos(q.yaw),b=Math.sin(q.yaw);
     const dx=wx-q.x,dz=wz-q.z;
     x=dx*a-dz*b;
     const along=-dx*b-dz*a;
     if(Math.abs(along)<.0001||i===4)break;
     s+=along;
   }
   return {s,x,side,z,wx,wz,f:road.cliffFactor(s)};
 }
 return {
   wheels:[point(-1,1.403,-1.98),point(1,1.403,-1.98),point(-1,1.403,1.87),point(1,1.403,1.87)],
   corners:[point(-1,1.8115,-3.712),point(1,1.8115,-3.712),point(-1,1.76,3.05),point(1,1.76,3.05)]
 };
}

// 把坑心设为原点。轮胎与地面的接触线宽 .538 m，相邻两帧扫过四边形。
// 车轮没有离开坑口时保持触发锁，倒回坑中仍能再次颠簸。
function crossPits(prev,cur){
 const before=prev.wheels,after=cur.wheels;
 const low=a=>Math.min(a[0].s,a[1].s,a[2].s,a[3].s);
 const high=a=>Math.max(a[0].s,a[1].s,a[2].s,a[3].s);
 const from=low(before),to=low(after),least=Math.min(from,to),most=Math.max(high(before),high(after));
 function distance2(x,z,y,w){
   const dx=y-x,dz=w-z,v=dx*dx+dz*dz;
   const t=v?Math.max(0,Math.min(1,-(x*dx+z*dz)/v)):0;
   return (x+dx*t)**2+(z+dz*t)**2;
 }
 function contains(a,b,c){return (a>0&&b>0&&c>0)||(a<0&&b<0&&c<0)}
 const widthRatio=.269/(2*1.403);
 const ux=(before[1].wx-before[0].wx)*widthRatio,uz=(before[1].wz-before[0].wz)*widthRatio;
 const vx=(after[1].wx-after[0].wx)*widthRatio,vz=(after[1].wz-after[0].wz)*widthRatio;
 for(const h of G.hazards){
   const r=h.r??.92;
   if(h.s<least-r-.7||h.s>most+r+.7){h.contactMask=0;continue}
   // 同 road.js 的 loc(h.s).p(h.x,0)，不能把弧长与横向米数直接当平面坐标。
   const p=road.pose(h.s),px=p.x+Math.cos(p.yaw)*h.x,pz=p.z-Math.sin(p.yaw)*h.x;
   for(let order=0;order<4;order++){
     const i=G.reverse?(order^2):order;
     const a=before[i],b=after[i],bit=1<<i;
     const x=a.wx-px,z=a.wz-pz,y=b.wx-px,w=b.wz-pz;
     const ax=x-ux,az=z-uz,bx=x+ux,bz=z+uz,cx=y+vx,cz=w+vz,dx=y-vx,dz=w-vz;
     const endDistance=distance2(cx,cz,dx,dz);
     if(h.contactMask&bit){
       if(endDistance>(r+.025)**2)h.contactMask&=~bit;
       continue;
     }
     const travel=Math.hypot(y-x,w-z);
     if(travel<1e-7||G.speed<.0001)continue;
     const inside=contains(ax*bz-az*bx,bx*cz-bz*cx,cx*az-cz*ax)||
                  contains(cx*dz-cz*dx,dx*az-dz*ax,ax*cz-az*cx);
     if(!inside&&Math.min(endDistance,distance2(ax,az,bx,bz),distance2(bx,bz,cx,cz),
        distance2(dx,dz,ax,az),distance2(ax,az,cx,cz))>=r*r)continue;
     if(endDistance<=(r+.025)**2)h.contactMask|=bit;
     // 擦到边缘的震动较小。取坑心到轮迹的横距，避免震幅取决于帧间步长。
     const miss=Math.abs(x*w-z*y)/travel;
     const severity=Math.max(0,1-(miss/(r+.269))**2);
     const impulse=G.speed*(.16+.24*severity)*(.68+.35*r);
     if(!h.hit){
       h.hit=true;
       event((b.side>0?'右':'左')+(b.z<0?'前':'后')+'轮压坑 · '+Math.round(G.speed*3.6)+' km/h',0);
     }
     if(impulse>2.2&&!h.penalized){h.penalized=true;G.hit++}
     jolt(impulse,b.side,b.z);
   }
   // 四个轮胎都越过远端，才算成功避坑。反复倒车不会重复领功。
   const clear=h.s+r+.35;
   if(!G.reverse&&h.marked&&(!h.fork||G.fork?.wrong)&&!h.hit&&!h.cleared&&from<=clear&&to>clear){
     h.cleared=true;G.marks++;event(names[0]+'按'+(h.caller||names[1])+'的报路绕开了坑',1);
   }
 }
}
