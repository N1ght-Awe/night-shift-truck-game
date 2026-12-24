// 山城夜班货栈。以车斗为原点，所有店面、货台、招牌均为场景中的实体。
const marketArt=(()=>{
 'use strict';
 const T=THREE,{sin,cos,PI}=Math,tau=PI*2;
 const ink=0x192738,black=0x2c2431,red=0xc83a27,coral=0xf46535,
   brass=0xc1813e,brassHi=0xffcc72,stucco=0xffe9af,cream=0xfff3ca,
   teal=0x136166,jade=0x34ac98,dark=0x452d31,timber=0x714130,wood=0xab6340,
   oak=0xcf8650,steel=0x546476,iron=0x253445;
 const cloth=[0x135d66,0x126774,0x235870],sales=['玻璃汽水','邮包','山地西瓜','青花瓷瓶','金桔盆栽','复古收音机'];
 const gear=['防撞泡棉','抛绳救生圈','弹簧拳套','拍立得'],costs=[9,68,95,55];
 const cell={title:[0,0,1240,256],tools:[1256,0,792,208],line:[0,264,720,192],stamp:[736,264,208,192],
   ticket:[960,264,272,192],clock:[1260,218,228,228],cloth:[1504,222,148,234],gear:[1664,222,148,234],postal:[1820,222,222,224]};
 for(let i=0;i<10;i++)cell['tag'+i]=[i%5*406,468+Math.floor(i/5)*172,396,162];
 cell.slip=[0,820,264,196];cell.address=[278,820,304,196];cell.dock=[600,820,770,196];
 // 主站自有的店徽、织物和灯饰。未命名的临时站沿用松灯镇样式。
 const towns=['松灯镇','月牙港','青石岭','萤火街'];
 const dress=[
   null,
   {sign:['#132f5b','#126896','#173866'],rim:'#83e8ee',light:'#fff4c0',flag:'海风',tool:'#214777',
    awning:[0x165686,0x268ebb,0xfff1ce],annex:[0x145376,0x1ba4ad,0xa2f7ed],wood:0x274961,mat:0x94d8de,trim:0x18799a},
   {sign:['#113c39','#21775e','#0b3935'],rim:'#8be2b6',light:'#fff0b4',flag:'山岚',tool:'#214e41',
    awning:[0x11574e,0x368975,0xbcd78a],annex:[0x295c48,0x55956e,0xffdb8f],wood:0x354c3d,mat:0xafd29d,trim:0x21765f},
   {sign:['#302451','#7f3766','#402858'],rim:'#faa66a',light:'#fff19f',flag:'灯市',tool:'#573672',
    awning:[0x503780,0xa53b62,0xf78a43],annex:[0x473578,0x9e547f,0xffcc65],wood:0x493553,mat:0xffbd90,trim:0x903e66}
 ];
 let site,sheet,atlas,revision,station=-1;
 const cuts=[];
 const wind={value:0},dialCenter={value:new T.Vector2()};
 function canvas(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;return c
 }
 // 店名、手写价签和小票合用图集。只在换站或买入工具时重绘。
 function print(i){
   const key=[i.from,i.to,...i.prices,...i.payouts,...i.owned,i.stock].join('|');
   if(key===revision)return;revision=key;
   const g=sheet.getContext('2d',{alpha:false}),carmine='#af331e',pale='#fff0c9',blue='#153847',green='#11614e';
   const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const line=(c,b,...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.strokeStyle=c;g.lineWidth=b;g.stroke()};
   const ring=(x,y,r,c,b)=>{g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=c;g.lineWidth=b;g.stroke()};
   const text=(t,x,y,s,c,w,serif=false)=>{
     g.font='900 '+s+'px '+(serif?'"STKaiti","KaiTi","STZhongsong",serif':'"Microsoft YaHei","Noto Sans SC",sans-serif');
     g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,w)
   };
   function field(k,c,draw){
     const [x,y,w,h]=cell[k];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
     fill(c,0,0,w,h);draw(w,h);g.restore()
   }
   function frame(c,n,w,h,b){
     g.lineWidth=b;g.strokeStyle=c;g.strokeRect(n,n,w-n*2,h-n*2)
   }
   function letter(x,y,s,c){
     g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=c;g.lineWidth=6;
     g.strokeRect(-46,-31,92,62);line(c,5,-46,-30,0,5,46,-30);
     line(c,5,-45,29,-13,-5);line(c,5,45,29,13,-5);
     for(const s of [-1,1])for(let k=0;k<3;k++)line(c,6,56*s,17*k-18,(96-k*10)*s,17*k-18);g.restore()
   }
   const style=dress[station];
   function badge(x,y,size){
     if(!style){letter(x,y,1.04,'#ffcf72');return}
     g.save();g.translate(x,y);g.scale(size,size);
     const {rim,light}=style;
     const poly=(color,...points)=>{
       g.beginPath();g.moveTo(points[0],points[1]);
       for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
       g.closePath();g.fillStyle=color;g.fill()
     };
     if(station===1){
       // 白帆、弯月与箱船。
       g.beginPath();g.arc(43,-47,32,.435,4.459);g.arc(55,-57,29,-2.332,.945,true);g.closePath();g.fillStyle=light;g.fill();
       poly(light,-13,-78,-13,17,-73,17);poly(rim,-4,-54,-4,17,49,17);
       poly(light,-86,26,87,26,59,54,-62,54);
       for(let n=0;n<3;n++)line(rim,7,n*59-87,70,n*59-58,62,n*59-29,70)
     }else if(station===2){
       // 山脊叠在玉璧里。
       ring(0,0,81,rim,10);ring(34,-39,11,light,9);
       poly(rim,-94,41,-21,-57,11,-11,34,-25,91,41);
       poly(light,-92,41,-36,-21,-15,10,7,-8,42,41);
       line(style.sign[0],6,-76,53,-39,37,-12,51,18,22,61,47)
     }else{
       const spark=(u,v,r)=>poly(light,u,v-r,u+r*.24,v-r*.2,u+r,v,u+r*.22,v+r*.2,u,v+r,u-r*.22,v+r*.2,u-r,v,u-r*.21,v-r*.2);
       line(rim,7,-12,28,-43,36,-35,61,-71,67);
       poly(light,-71,-32,8,-76,63,-17,-13,35);poly('#ff7b52',-71,-32,-2,-21,8,-76);
       poly('#f38884',-2,-21,63,-17,-13,35);spark(49,41,29);spark(-68,12,13)
     }
     g.restore()
   }
   field('title','#922d21',(w,h)=>{
     const hues=style?.sign||['#762424','#c14225','#872526'],gold=style?.rim||'#f99851';
     const r=g.createLinearGradient(0,0,0,h);r.addColorStop(0,hues[0]);r.addColorStop(.3,hues[1]);r.addColorStop(1,hues[2]);
     fill(r,0,0,w,h);frame(gold,11,w,h,5);
     for(let k=26;k<w-22;k+=48){
       if(station===1){
         g.beginPath();g.arc(k+20,h-20,23,PI,2*PI);g.strokeStyle=gold;g.lineWidth=4;g.stroke();
         fill(gold,k,18,21,3)
       }else if(station===2)line(gold,4,k,26,k+12,17,k+24,26,k+36,17,k+48,26);
       else if(station===3){
         for(const y of [24,h-24])line(gold,5,k,y,k+6,y-5,k+12,y,k+6,y+5,k,y)
       }else{fill('#f5a04e',k,18,21,3);fill('#f5a04e',k,h-21,21,3)}
     }
     badge(138,129,1.012);
     const sign=i.from+'货栈';
     text(sign,680,140,178,style?.sign[0]||'#682525',820,true);text(sign,678,130,178,style?.light||'#ffe7a0',820,true);
     fill('#ffda8c',1118,48,79,157);text('夜',1157,91,64,carmine,65,true);text('班',1157,165,64,carmine,65,true)
   });
   field('tools',style?.tool||'#0f5555',(w,h)=>{
     frame(style?.rim||'#dbb362',9,w,h,6);
     g.save();g.translate(109,101);g.rotate(.76);ring(0,51,17,pale,12);fill(pale,-12,-34,24,74);ring(0,-35,24,pale,18);fill(style?.tool||'#0f5555',-15,-79,30,46);g.restore();
     text('随车道具',467,105,134,'#ffe9a7',576,true)
   });
   field('line','#144f55',(w,h)=>{frame('#ffcc7c',9,w,h,5);text(i.to+'  →',355,99,119,pale,632)});
   field('stamp','#e86137',(w,h)=>{frame(pale,12,w,h,5);text('邮',105,97,134,pale,163,true)});
   field('ticket','#f9dfac',(w,h)=>{frame(carmine,8,w,h,4);text('收',68,90,90,carmine,103);text('讫',196,90,90,carmine,103)});
   field('clock','#fff4ce',(w,h)=>{
     ring(114,114,108,blue,8);
     for(let k=0;k<60;k++){const a=k*PI/30,r=k%5?93:79;line(blue,k%5?2:6,114+sin(a)*r,114-cos(a)*r,114+sin(a)*99,114-cos(a)*99)}
     letter(114,154,.226,carmine)
   });
   for(const k of ['cloth','gear'])field(k,k==='cloth'?(style?.sign[1]||'#ba3624'):'#106663',(w,h)=>{
     for(let n=0;n<2;n++)text((k==='cloth'?(style?.flag||'山货'):'补给')[n],74,n*94+71,91,'#ffefbc',112,true);
     for(const y of [9,218])fill('#efbc61',6,y,136,6)
   });
   field('postal','#b73524',()=>{letter(111,108,1,pale)});
   for(let j=0;j<10;j++){
     const kit=j>=6,n=j-6,own=kit&&(n===0?i.stock>=8:i.owned[n]);
     field('tag'+j,own?'#d5f4dd':pale,(w,h)=>{
       const edge=kit?(style?.tool||'#176961'):(style?.sign[1]||'#ad3824');
       fill(edge,0,0,10,h);fill(edge,w-10,0,10,h);
       for(const x of [27,w-27])ring(x,17,4,'#a97843',4);
       text(kit?gear[n]:sales[j],w/2,44,63,blue,w-44);
       if(!kit){
         const buy=i.prices[j],sell=i.payouts[j];
         text('¥'+buy,96,121,66,carmine,136);
         line('#9b6c40',7,171,119,225,119);line('#9b6c40',7,204,99,225,119,204,139);
         text(String(sell),296,121,67,sell>buy?green:carmine,131)
       }else text(own?(n?'已购入':'已备满'):('¥'+costs[n]+(n?'':'   库存 '+(i.stock||0))),w/2,121,n?67:52,own?green:carmine,350)
     })
   }
   field('slip',pale,(w,h)=>{
     text('山 城 邮 运',128,33,31,blue,211);line(blue,3,12,56,250,56);
     for(let j=0;j<5;j++){fill('#72554a',21,69+j*22,93+(j*31)%75,4);fill('#83604f',187,69+j*22,51,4)}
     ring(193,131,46,carmine,4);text('验',194,130,51,carmine,64,true)
   });
   field('address','#f7dfa9',(w,h)=>{
     fill(carmine,0,0,w,41);text('山 城 特 快',146,20,29,pale,236);text(i.to,113,86,52,blue,184);
     for(let j=0;j<38;j++)fill(blue,18+5*j,126,1+j%4,43);
     frame('#b57347',3,w,h,4);ring(252,132,34,carmine,4);text('邮',252,134,43,carmine,58,true)
   });
   field('dock','#293443',(w,h)=>{frame('#ebac52',12,w,h,9);text('装 车 口',w/2,h/2,116,'#ffcf78',680)});
   atlas.needsUpdate=true
 }
 function build(){
   site=new T.Group();site.name='夜班货栈';
   sheet=canvas(2048,1024);atlas=new T.CanvasTexture(sheet);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
   const buf=()=>({p:[],c:[],uv:[],w:[],i:[],ends:[]}),solid=buf(),label=buf(),glare=buf();
   const col=new Map(),unit=[[0,0],[1,0],[1,1],[0,1]];
   let X=0,Z=0,A=1,B=0,wave=[0,0,0];
   // 摊位局部 +X 向右，+Z 朝顾客。几何一次转换到车厢坐标并烘焙明暗。
   function frame(x,z,yaw=0){X=x;Z=z;A=cos(yaw);B=sin(yaw)}
   function face(a,b,c,d,color,k=1,dst=solid,uv=unit){
     if(!col.has(color))col.set(color,new T.Color(color));
     const tone=col.get(color),idx=dst.p.length/3,list=d?[a,b,c,d]:[a,b,c];
     for(let j=0;j<list.length;j++){
       const [x,y,z]=list[j];dst.p.push(X+A*x+B*z,y,Z-B*x+A*z);
       dst.c.push(tone.r*k,tone.g*k,tone.b*k);dst.w.push(...wave);
       if(dst!==solid)dst.uv.push(...uv[j])
     }
     dst.i.push(idx,idx+1,idx+2);
     if(d)dst.i.push(idx,idx+2,idx+3)
   }
   function local(x,y,z,a=0,b=0,c=0){
     const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
     return (i,j,k)=>{
       const r=i*cc-j*sc,s=i*sc+j*cc,d=k*ca+s*sa;
       return [x+r*cb+d*sb,y+s*ca-k*sa,z+d*cb-r*sb]
     }
   }
   function box(x,y,z,w,h,d,c,a=0,b=0,l=0){
     const p=local(x,y,z,a,b,l),m=w*.5,n=h*.5,q=d*.5;
     const u=p(-m,-n,q),v=p(m,-n,q),r=p(m,n,q),s=p(-m,n,q),i=p(-m,-n,-q),j=p(m,-n,-q),k=p(m,n,-q),t=p(-m,n,-q);
     face(u,v,r,s,c);face(j,i,t,k,c,.67);face(i,u,s,t,c,.79);face(v,j,k,r,c,.53);
     face(s,r,k,t,c,1.26);face(v,u,i,j,c,.43)
   }
   function tube(x,y,z,lo,hi,h,c,n=10,a=0,b=0,l=0){
     const p=local(x,y,z,a,b,l),point=(k,t,r)=>p(cos(k*tau/n)*r,t*h*.5,sin(k*tau/n)*r);
     const top=p(0,h*.5,0),bt=p(0,-h*.5,0);
     for(let j=0;j<n;j++){
       const u=point(j,-1,lo),v=point(j+1,-1,lo),r=point(j+1,1,hi),s=point(j,1,hi);
       face(v,u,s,r,c,.81+.24*sin((j+.7)*tau/n));face(s,r,top,null,c,1.24);face(v,u,bt,null,c,.6)
     }
   }
   function bar(a,b,r,c){
     const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz);
     if(d>.00001)box((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,r,d,c,-Math.asin(dy/d),Math.atan2(dx,dz))
   }
   function plate(id,x,y,z,w,h,a=0,b=0,r=0,tint=0xffffff){
     const [u,v,m,n]=cell[id],x0=(u+1.7)/2048,x1=(u+m-1.7)/2048,y0=1-(v+n-1.7)/1024,y1=1-(v+1.7)/1024;
     const p=local(x,y,z,a,b,r);
     face(p(-w*.5,-h*.5,0),p(w*.5,-h*.5,0),p(w*.5,h*.5,0),p(-w*.5,h*.5,0),tint,1,label,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
   }
   function glow(x,y,z,w,h,c,gain=.26,a=0){
     const p=local(x,y,z,a);w*=.5;h*=.5;
     face(p(-w,-h,0),p(w,-h,0),p(w,h,0),p(-w,h,0),c,gain,glare)
   }
   function bloom(){
     const cv=canvas(128,128),g=cv.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
     for(const [t,v] of [[0,1],[.15,.68],[.31,.36],[.6,.1],[1,0]])r.addColorStop(t,'rgba(255,255,255,'+v+')');
     g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(cv)
   }
   function bake(data,map){
     const geometry=new T.BufferGeometry();
     for(const [attr,key,n] of [['position','p',3],['color','c',3],['swing','w',3],['uv','uv',2]])
       if(data[key].length)geometry.setAttribute(attr,new T.Float32BufferAttribute(data[key],n));
     // 公共结构的顶点只有一份。把各站要画的三角面索引连续排好，换站只需切 drawRange。
     const prefix=data.ends[0];
     if(prefix===data.i.length)geometry.setIndex(data.i);
     else{
       const Index=data.p.length/3<65535?Uint16Array:Uint32Array;
       const indices=new Index(data.i.length+prefix*(towns.length-1)),shared=data.i.slice(0,prefix),ranges=[];
       let cursor=0;
       for(let j=0;j<towns.length;j++){
         const a=data.ends[j],b=data.ends[j+1];
         indices.set(shared,cursor);indices.set(data.i.slice(a,b),cursor+prefix);
         ranges.push([cursor,prefix+b-a]);cursor+=prefix+b-a
       }
       geometry.setIndex(new T.BufferAttribute(indices,1));
       cuts.push({geometry,ranges})
     }
     geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.14;
     const m=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:map||null});
     if(data===glare){m.transparent=true;m.blending=T.AdditiveBlending;m.depthWrite=false;m.fog=false;m.forceSinglePass=true}
     // 三个批次共用一个时钟。普通挂饰标记摆幅，时针与萤火的位置由相位计算。
     m.onBeforeCompile=s=>{
       s.uniforms.stallClock=wind;s.uniforms.dialCenter=dialCenter;
       s.vertexShader='attribute vec3 swing;uniform float stallClock;uniform vec2 dialCenter;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         if(swing.y!=0.0){
           float ang=stallClock*1.85+swing.x;
           float drift=sin(ang)+0.32*sin(ang*1.7);
           transformed.x+=swing.y*drift;
           transformed.z+=swing.z*drift;
           transformed.y+=0.05*abs(swing.y)*drift*drift;
         }else if(swing.x>0.0){
           // 横向街口的站钟。三根实体指针的旋转轴都沿着车厢 +X。
           float t=swing.x>0.1?floor(stallClock):stallClock;
           float ang=swing.z+swing.x*t;
           float c=cos(ang),b=sin(ang);
           transformed.yz=dialCenter+mat2(c,-b,b,c)*(transformed.yz-dialCenter);
         }else if(swing.x<0.0){
           float t=stallClock*swing.z+swing.x;
           transformed+=vec3(0.088*sin(t*1.17),0.117*sin(t)+0.038*sin(2.74*t),0.082*cos(t*1.46));
         }`)
       if(data===glare)s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
         #include <color_vertex>
         if(swing.y==0.0&&swing.x<0.0)vColor.rgb*=0.55+0.45*sin(stallClock*2.6+swing.x);`)
     };
     const mesh=new T.Mesh(geometry,m);mesh.name=data===glare?'灯火':data===label?'木牌和货签':'夜市摊棚';
     if(data===glare)mesh.renderOrder=2;
     site.add(mesh)
   }
   function light(x,y,z,c,energy,distance){
     const lamp=new T.PointLight(c,energy,distance,1.8);
     lamp.position.set(x,y,z);site.add(lamp)
   }
   function windAt(phase,w,d){wave=[phase,A*w+B*d,-B*w+A*d]}
   function still(){wave=[0,0,0]}
   function firefly(x,y,z,p){
     wave=[-p,0,.76+.41*sin(p*.46)];
     glow(x,y,z,.177,.177,0xe6ff76,.246);
     glow(x,y,z,.046,.046,0xfff791,1.76);still()
   }
   function clock(x,y,z){
     dialCenter.value.set(y,Z-B*x+A*z);
     tube(x,y,z-.122,.358,.358,.183,ink,24,PI/2);
     tube(x,y,z-.045,.341,.341,.079,brass,24,PI/2);
     const [u,v,w,h]=cell.clock;
     const edge=a=>[x+.317*cos(a),y+.317*sin(a),z];
     const uv=(a,r=.489)=>[(u+w*(.5+r*cos(a)))/2048,1-(v+h*(.5-r*sin(a)))/1024];
     for(let j=0;j<28;j++){
       const a=j*tau/28,b=(j+1)*tau/28;
       face(edge(a),edge(b),[x,y,z],null,0xffffff,1,label,[uv(a),uv(b),uv(0,0)])
     }
     // 夜班从 22:08:26 起，指针随游戏时间走动。
     for(const [period,length,width,depth,c] of [[43200,.181,.028,.009,ink],[3600,.23,.018,.018,ink],[60,.251,.009,.027,red]]){
       const speed=tau/period;
       wave=[speed,0,(((10*60+8)*60+26)%period)*speed];
       box(x,y+length*.397,z+depth,width,length*1.207,.008,c)
     }
     still();tube(x,y,z+.039,.024,.024,.021,brass,10,PI/2)
   }
   function lantern(x,y,z,s,phase){
     const cap=y-.065*s;
     bar([x,y+.16*s,z],[x,cap,z],.018*s,brass);
     windAt(phase,.021*s,.011*s);
     tube(x,cap,z,.131*s,.121*s,.067*s,brass,12);
     const Y=y-.33*s,ring=[[.11,-.249],[.177,-.211],[.228,-.122],[.243,0],[.226,.126],[.178,.207],[.112,.249]];
     const colors=[0xef4925,0xff6728,0xff8430,0xff8430,0xff6728,0xe93920];
     for(let j=0;j<12;j++){
       const angle=j*PI/6,q=(k,a)=>[x+cos(a)*ring[k][0]*s,Y+ring[k][1]*s,z+sin(a)*ring[k][0]*s];
       for(let k=0;k<6;k++){
         face(q(k,angle),q(k,angle+.48),q(k+1,angle+.48),q(k+1,angle),colors[k],.91+.11*sin(angle));
         face(q(k,angle+.48),q(k,angle+PI/6),q(k+1,angle+PI/6),q(k+1,angle+.48),0xcd3522)
       }
     }
     for(const f of [-1,1])tube(x,Y+f*.204*s,z,.185*s,.185*s,.019*s,brassHi,12);
     glow(x,Y,z+.25*s,1.6*s,1.6*s,0xff7432,.45);
     glow(x,Y,z+.254*s,.91*s,.91*s,0xffae44,.2,-.18);
     tube(x,Y-.25*s,z,.117*s,.129*s,.063*s,brass,10);
     windAt(phase,.038*s,.019*s);
     tube(x,Y-.309*s,z,.032*s,.021*s,.088*s,brassHi,6);
     tube(x,Y-.407*s,z,.054*s,.023*s,.139*s,red,7);
     tube(x,Y-.355*s,z,.04*s,.04*s,.032*s,brassHi,7);
     still()
   }
   function strand(x1,x2,y,z,drop,count){
     const pos=j=>{const t=j/count;return [x1+(x2-x1)*t,y-4*t*(1-t)*drop,z]};
     for(let j=0;j<count;j++){
       const [x,b]=pos(j),q=j*2.17;
       bar(pos(j),pos(j+1),.017,iron);if(!j||count===7&&j===2||count===3&&j===1)continue;
       windAt(q,.011,.006);
       tube(x,b-.037,z,.027,.027,.08,brass,6);
       tube(x,b-.098,z,.045,.031,.081,cream,7);
       tube(x,b-.148,z,.023,.045,.023,0xffd785,7);
       glow(x,b-.111,z+.05,.76,.83,j%3?0xff972d:0xffd16b,.349);still()
     }
   }
   function pennant(x,y,z,s,tool=false){
     const w=.433*s,h=.69*s,q=(x+z)*3.94;
     bar([x-w*.62,y,z],[x+w*.62,y,z],.035,oak);
     for(const side of [-1,1])box(x+side*w*.38,y-.044,z,.054,.102,.024,brassHi);
     windAt(q,.018,.024);
     plate(tool?'gear':'cloth',x,y-h*.5-.05,z,w,h,.047,0,.018);
     windAt(q,.033,.048);
     for(let j=0;j<8;j++)box(x-w*.43+j*w*.123,y-h-.079,z-.018,.022,.084,.009,j%2?brassHi:oak,.05,0,.047);still()
   }
   function ticketRail(x,y,z,n=5){
     bar([x-.5,y,z],[x+.5,y,z],.014,brass);
     for(let j=0;j<n;j++){
       const u=x-.392+.174*j,b=.148+.044*(j%3),a=sin(j*2.1+x)*.1;
       windAt(x+j,.01,.033);
       plate('slip',u,y-b*.5-.009,z,.136,b,-.08,0,a,0xffedc6);
       still();box(u,y,z+.005,.024,.058,.024,j%2?red:brassHi)
     }
   }
   function signboard(id,x,y,z,w,h,c){
     box(x,y,z,w+.16,h+.136,.131,dark);
     box(x,y,z+.074,w+.084,h+.071,.049,brass);
     box(x,y,z+.108,w+.045,h+.039,.053,c);
     plate(id,x,y,z+.136,w,h);
     for(const side of [-1,1]){
       box(x+side*(w*.5+.08),y,z+.041,.072,h*.76,.116,brass);
       for(const f of [-1,1]){
         box(x+side*(w*.5+.038),y+f*(h*.5+.018),z+.127,.119,.054,.032,brassHi);
         box(x+side*(w*.5+.054),y+f*(h*.5-.021),z+.127,.044,.086,.031,brassHi)
       }
     }
   }
   function crate(x,y,z,w,h,depth,paper=false,idx=1){
     const c=paper?0xc68b52:0x895339;
     box(x,y+h*.5,z,w,h,depth,c);
     if(paper){
       box(x,y+h*.5,z,w+.011,h+.011,.063,0xeac07d);
       box(x,y+h*.5,z,.084,h+.015,depth+.013,idx%2?0x8a513c:teal);
       plate('address',x-w*.127,y+h*.52,z+depth*.5+.009,w*.487,h*.476,0,0,.053*idx,0xffd99b);
       box(x+w*.309,y+h*.74,z+depth*.5+.007,w*.136,h*.199,.013,red)
     }else{
       for(const s of [-1,1]){
         box(x+s*(w*.5-.061),y+h*.5,z+depth*.5+.027,.092,h,.06,oak);
         box(x,y+h*.5+s*(h*.5-.051),z,w+.047,.1,depth+.052,0xac7044);
         for(const f of [-1,1])box(x+s*(w*.5-.061),y+h*.5+f*h*.33,z+depth*.5+.059,.019,.019,.008,iron);
         box(x,y+h*.5+s*h*.159,z+depth*.5+.005,w-.22,.017,.013,dark)
       }
       if(idx%2)plate('stamp',x,y+h*.51,z+depth*.5+.009,h*.431,h*.41,0,0,-.076,0xfbd890)
     }
   }
   function pot(x,y,z,r){
     tube(x,y+r*.65,z,r*.64,r,r*1.31,0xb45238,8);tube(x,y+r*1.28,z,r*1.07,r*1.09,r*.24,oak,8);
     tube(x,y+r*1.397,z,r*.9,r*.9,.014,dark);
     for(let j=0;j<14;j++){
       const a=2.399*j+x,r1=r*(.72+.45*(j%4)),h=r*(2.4+1.2*sin(a*2.29));
       const p=local(x,y+1.39*r,z,0,a,0),tip=p(r1,h,0),mid=p(r1*.62,h*.85,0),b=p(0,0,0);
       for(const f of [-1,1])face(b,p(r1*.45,h*.49,f*r*.397),tip,mid,[0x3e8966,0x2d7e63,0x6e9852,0x235650][j%4],f>0?1.1:.71)
     }
   }
   // 两组柜台使用相同的实体木工结构。台面和铭牌的空间分别留给实物及操作瞄准。
   function counter(tool){
     const n=tool?4:6,w=tool?3.88:7.8,d=tool?1.01:1.14,k=tool?.94:1.26,b=tool?1.39:3.15;
     const h=tool?.334:.394,front=d*.5;
     box(0,.405,0,w-.124,.708,d-.146,tool?0x213b44:0x502c2b);
     box(0,.105,0,w-.013,.16,d-.033,iron);
     box(0,.218,front-.045,w-.046,.041,.05,brass);
     for(let j=0;j<=n;j++){
       const x=(j-n*.5)*k;
       box(x,.404,front-.061,.084,.675,.092,tool?0x267675:0xa45130);
       box(x,.273,front-.009,.091,.083,.014,brass);
       box(x,.27,front,.028,.028,.008,dark)
     }
     box(0,.727,0,w,.117,d,timber);
     box(0,.769,front,w-.017,.041,.032,brassHi);
     for(let j=0;j<5;j++)box(0,.809,(j-2)*d/5,w,.062,d*.2-.006,[0xd19055,0xc58150,0xda9c5c,0xd59555,0xce8350][j]);
     for(let j=0;j<n;j++){
       const x=j*k-b;
       const z=front+(tool?-.032:.031),pw=tool?.824:1.11,angle=tool?-.063:-.219,cy=tool?.535:.584;
       box(x,cy,z,pw+.055,h+.055,.062,tool?teal:dark,angle);
       box(x,cy+.003,z+.024,pw+.029,h+.028,.041,brass,angle);
       plate('tag'+(tool?j+6:j),x,cy+(tool?.004:.013),z+.046,pw,h,angle);
       for(const s of [-1,1]){
         box(x+s*pw*.397,tool?.739:.793,front-.002,.032,.073,.039,iron,angle);
         box(x+s*pw*.397,tool?.725:.778,front+.017,.056,.042,.017,brassHi,angle)
       }
     }
     for(const q of [-1,1]){
       box(q*(w*.5-.032),.769,0,.079,.133,d+(tool?.033:.074),brass);
       box(q*(w*.5-.032),.747,front+(tool?.019:.04),.029,.028,.016,dark)
     }
   }
   function canopy(tool){
     const edge=tool?1.994:4.12,roof=tool?2.83:3.205,slope=tool?.299:.47,depth=tool?1.86:2.92,
       f=tool?.848:.956,pole=tool?1.838:3.949,base=tool?.21:.3;
     for(const s of [-1,1]){
       for(const z of [base,f-depth+.177]){
         const x=s*pole;
         box(x,roof*.5,z,.142,roof+.016,.153,tool?teal:timber);
         box(x,.21,z,.219,.406,.222,iron);
         for(const y of [.404,1.012,2.02,roof-.172]){
           box(x,y,z,.165,.081,.172,tool?jade:brass);
           box(x,y+.032,z,.176,.016,.181,brassHi)
         }
         bar([x,roof-.865,z],[x-s*.631,roof-.18,z],.103,tool?teal:wood)
       }
       bar([s*pole,roof-.551,base],[s*pole,roof-.102,f],.079,wood);
       bar([s*pole,roof-.06,f-.165],[s*pole,roof+slope-.062,f-depth],.092,wood)
     }
     for(const [z,y] of [[f-.154,roof],[f-depth,roof+slope],[base,roof+.042]]){
       box(0,y-.066,z,edge*2+.21,.123,.123,tool?teal:timber);
       box(0,y-.113,z+.066,edge*2+.223,.026,.031,brassHi);
       for(const s of [-1,1])box(s*(edge+.12),y-.077,z,.065,.174,.166,brass)
     }
     for(let j=-1;j<=1;j++){
       const x=j*(tool?1.24:2.63),width=tool?.702:1.125,z=.165;
       box(x,roof-.267,z,width+.13,.088,.12,iron);
       box(x,roof-.316,z,width,.041,.106,cream);
       glow(x,roof-.35,z+.065,width*2.1,.591,0xffb258,.379);
       glow(x,.843,.052,width*2.31,1.417,0xff9c44,.097,-PI*.5)
     }
   }
   function textiles(tool,variant){
     const style=dress[variant],edge=tool?1.994:4.12,roof=tool?2.83:3.205,slope=tool?.299:.47,
       depth=tool?1.86:2.92,f=tool?.848:.956,pieces=tool?11:19,w=2*edge/pieces;
     const shades=style?(tool?style.annex:style.awning):tool?[0x1c7776,0x2e9991,0xd7c687]:[0xc43b27,0xe96936,0xffbd66];
     for(let j=0;j<pieces;j++){
       const x=-edge+j*w,c=shades[j%4===2?2:j%2],hh=.148+.025*sin(j*2.4);
       const pt=(a,b)=>[x+a*w,roof+b*slope-.351*b*(1-b)+.033*(1-4*a*(1-a)),f-b*depth];
       for(const a of [0,.5])for(const b of [0,.25,.5,.75])face(pt(a,b),pt(a+.5,b),pt(a+.5,b+.25),pt(a,b+.25),c,(a?.82:1)*(.82+b*.24));
       const scallop=a=>variant===1?.062*sin((j+a)*PI*.85)+.041:
         variant===2?.088*(1-Math.abs(2*a-1)):variant===3?(j%2?.153:.066)*(1-Math.abs(2*a-1)):.059*sin(a*PI);
       const drop=(a,k=0)=>[x+w*a,roof-hh-scallop(a)+k,f+.014+.024*sin(a*PI)];
       for(let m=0;m<4;m++){
         const a=m*.25,b=a+.25;
         face(pt(a,0),pt(b,0),drop(b,.019),drop(a,.019),c,1.04);
         face(drop(a,.019),drop(b,.019),drop(b),drop(a),variant===1?0xc4fbfa:variant===2?0x9ce9b3:brassHi);
         if(variant===1){
           const stripe=v=>{const q=drop(v,.065);q[2]+=.008;return q};
           face(stripe(a),stripe(b),drop(b,.08),drop(a,.08),0xd1fff8)
         }
       }
       if(variant===2&&j%4!==2){
         const y=roof-.123,m=x+w*.5,z=f+.054;
         face([m-.078,y-.018,z],[m,y+.074,z],[m+.078,y-.018,z],[m,y+.008,z],0xc6eaae)
       }
       if(variant===3&&j%2)tube(x+.5*w,drop(.5)[1]-.014,f+.044,.029,.025,.052,brassHi,5)
     }
     const n=tool?4:6,front=tool?.505:.57,k=tool?.94:1.26,b=tool?1.39:3.15;
     for(let j=0;j<n;j++){
       const x=j*k-b,center=tool?.055:.06;
       box(x,.439,front-.066,k-.101,.42,.054,style?shades[j%2]:tool?0x175b61:cloth[j%3]);
       box(x,.286,front-.036,k-.18,.014,.021,style?shades[2]:tool?jade:0x53b0a4);
       // 同一块毡垫的厚度、宽度与货物落点保持原值。
       box(x,.8404,center,k*.835,.0008,tool?.682:.756,style?(tool?style.wood:style.mat):tool?0x486571:0xf1bb78);
       for(const s of [-1,1])box(x+s*k*.379,.8411,center,.013,.0004,tool?.65:.735,style?(tool?style.mat:style.trim):tool?0xabc29a:0xc47946)
     }
   }
   function scale(x,y,z){
     // 铸铁台秤、指针、收据和印章。
     box(x,y+.052,z,.555,.091,.417,teal);
     box(x,y+.107,z,.492,.037,.388,jade);
     box(x,y+.237,z,.333,.241,.267,teal);
     box(x,y+.361,z,.12,.09,.117,iron);
     box(x,y+.437,z,.481,.072,.36,0xb3c2ba);
     for(const q of [-1,1])box(x+q*.231,y+.495,z,.034,.088,.355,steel,0,0,-q*.27);
     tube(x,y+.25,z+.145,.174,.174,.092,steel,14,PI/2);
     tube(x,y+.25,z+.2,.146,.146,.026,cream,16,PI/2);
     for(let j=-5;j<=5;j++){
       const a=j*.41;
       box(x+.119*sin(a),y+.25+.119*cos(a),z+.216,.008,j%2?.019:.031,.008,ink,0,0,-a)
     }
     bar([x,y+.25,z+.225],[x+.074,y+.329,z+.225],.014,red);
     tube(x,y+.25,z+.229,.021,.021,.019,brass,8,PI/2);
     box(x-.438,y+.021,z,.303,.039,.218,stucco,0,.128);
     plate('slip',x-.438,y+.042,z,.299,.209,-PI/2,.128);
     tube(x-.694,y+.027,z,.053,.053,.043,red,9);
     tube(x-.694,y+.097,z,.021,.034,.111,dark,8)
   }
   // 月牙港的帆船风铃。双面帆和吊索向风弯曲，水线下挂一只琉璃浮球。
   function ferryBell(s){
     const x=s*2.355,y=2.523,z=.51,phase=s*2.272;
     const p=(a,b,d=0)=>[x+s*a,y+b,z+d];
     for(const q of [-1,1])bar(p(q*.249,.477),p(q*.198,-.157),.009,stucco);
     windAt(phase,.025,.017);
     box(x,y+.077,z,.019,.598,.024,brass);
     const keel=[[-.413,-.124],[-.309,-.263],[.289,-.263],[.454,-.096]],hull=(i,d)=>p(...keel[i],d);
     for(const f of [-1,1]){
       const d=f*.073;
       face(hull(0,d),hull(1,d),hull(2,d),hull(3,d),0x95412b);
       bar(hull(0,d),hull(3,d),.033,brassHi);
       bar(hull(1,d),hull(2,d),.025,0x5fbdd5);
       for(let j=-1;j<=1;j++)tube(x+j*.144,y-.185,z+d,.024,.024,.014,cream,7,PI*.5)
     }
     for(let n=0;n<3;n++)face(hull(n,-.073),hull(n+1,-.073),hull(n+1,.073),hull(n,.073),wood);
     const sail=(f,t,k)=>p(f*(.017+(.283-.103*f)*t*k),.271-.368*t-(f>0?.078:0),.047+.073*sin(t*PI));
     for(const f of [-1,1])for(let j=0;j<4;j++){
       const a=j*.25,b=a+.25;
       face(sail(f,a,0),sail(f,a,1),sail(f,b,1),sail(f,b,0),f>0?0x9de9f0:0xffefb0,1-.08*j);
       bar(sail(f,b,0),sail(f,b,1),.011,0xcb8d4c)
     }
     face(p(0,.361,.03),p(-.163,.32,.025),p(0,.274,.03),null,0xfe5231);
     windAt(phase,.041,.019);
     bar(p(0,-.267),p(0,-.373),.014,brass);
     tube(x,y-.409,z,.069,.044,.106,0x5ad7dc,8);
     tube(x,y-.491,z,.026,.069,.056,cream,8);
     glow(x,y-.403,z+.067,.686,.739,0x68e7f4,.388);
     glow(x,y,z+.131,.627,.531,0xffcd53,.185);still()
   }
   // 青石岭。玉璧内是一对山峰，顶部串木珠，下缘用金线绕结。
   function jadeBell(s){
     const x=s*2.345,y=2.479,z=.508,phase=s*2.481;
     bar([x,3.022,z],[x,y+.248,z],.013,brassHi);
     for(let j=0;j<3;j++)tube(x,2.835+j*.052,z,.029,.021,.043,j===1?0x6ae6c4:wood,7);
     windAt(phase,.026,.016);
     const q=(j,r,d=0)=>[x+r*sin(j*PI/9),y+r*cos(j*PI/9),z+d];
     const ring=[[.188,-.022],[.19,.034],[.216,.061],[.269,.054],[.291,.019],[.281,-.045],[.188,-.022]];
     for(let j=0;j<18;j++)for(let k=0;k<6;k++){
       const a=ring[k],b=ring[k+1];
       face(q(j,...a),q(j+1,...a),q(j+1,...b),q(j,...b),
         [0x1d8575,0x81debd,0x49c59d,0xbbffcf,0x287562,0x3c9786][k],.89+.25*cos(.41*j-.68))
     }
     const at=(a,b,d=0)=>[x+a,y+b,z+d];
     for(const f of [-1,1]){
       const tip=at(f*.049,f>0?.108:.061,.034);
       face(at(f*.157,-.106),tip,at(f*.053,-.19,.039),null,0x307265);
       face(at(f*.053,-.19,.039),tip,at(-f*.072,-.179),null,0xc2e5aa);
       bar(at(.034*f,-.157,.036),at(.034*f,-.321,.033),.018,brassHi)
     }
     glow(x,y,z-.01,.818,.818,0x45d5b5,.198);
     windAt(phase,.051,.026);
     tube(x,y-.333,z,.034,.021,.067,brassHi,8);
     tube(x,y-.438,z,.053,.022,.141,red,9);still()
   }
   // 萤火街。折脊纸鸢、双飘带和星芒串各自摇摆。
   function kiteBell(s){
     const x=s*2.336,y=2.525,z=.493,phase=2.641*s;
     const at=(a,b,d=0)=>[x+a,y+b,z+d];
     bar(at(0,.49),at(0,.265),.012,brassHi);
     windAt(phase,.034,.016);
     const t=at(-.034,.314),b=at(.037,-.316),m=at(0,.037,.118);
     for(const f of [-1,1]){
       const w=at(f*.324,.094-f*.051);
       face(t,w,m,null,s*f>0?0xf14b39:0xffc966);
       face(m,w,b,null,s*f<0?0x8c5cc9:0xc73464);
       bar(t,w,.013,cream);bar(w,b,.013,brassHi);
       face(at(.167*f,.116,.073),at(.072*f,.068,.113),at(.14*f,-.02,.078),null,cream);
       face(at(.167*f,.051,.072),at(.127*f,.03,.099),at(.144*f,.087,.086),null,ink)
     }
     bar(t,m,.014,cream);bar(m,b,.014,brassHi);
     for(const f of [-1,1]){
       let prev=b;
       for(let j=1;j<=5;j++){
         windAt(phase+.151*j,.034+j*.012,.016+j*.005);
         const next=at(.037+f*(j*.028+.041*sin(j*1.689)), -.316-j*.051,.032*j);
         bar(prev,next,.017,j%2?0xff9a38:0xe44a4b);prev=next
       }
     }
     still();
     const u=x+.575*s,v=y+.108;
     bar([u,2.873,z],[u,v,z],.008,brassHi);windAt(phase+.479,.025,.023);
     const point=j=>{
       const r=j%2?.057:.161;
       return [u+r*sin(j*PI/5),v+r*cos(j*PI/5),z]
     };
     for(let j=0;j<10;j++)face(point(j),point(j+1),[u,v,z+.059],null,j%2?cream:brassHi);
     glow(u,v,z+.063,.74,.74,0xffb551,.286);
     still();firefly(x-s*.331,y-.287,z+.111,3.811+s*2.84);firefly(x+s*.382,y-.444,z+.082,2.694+s*1.74)
   }
   function localTrim(variant){
     frame(0,8.28,PI);textiles(false,variant);
     for(const s of [-1,1]){
       if(variant===1)ferryBell(s);
       else if(variant===2)jadeBell(s);
       else if(variant===3)kiteBell(s);
       else lantern(s*2.263,2.927,.507,1.08,s*2.272)
     }
     frame(4.285,5.24,-PI/2);textiles(true,variant)
   }
   function mainShop(){
     frame(0,8.28,PI);counter(false);canopy(false);
     for(const s of [-1,1]){
       box(s*1.23,2.997,.396,.063,.589,.078,brass);
       pennant(s*3.55,2.786,.344,.95);
       strand(1.56*s,4.085*s,2.989,.729,.177,7);
       // 货栈背后留空望向山路。边柜比正台暗，中央给店员和小动物。
       box(s*2.775,.439,-1.487,2.357,.855,.655,0x462e33);
       box(s*2.775,.882,-1.487,2.432,.065,.715,0x995e3c);
       box(s*2.775,.814,-1.164,2.432,.081,.08,brass);
       box(s*3.459,1.433,-1.734,.909,1.108,.091,0x4a3731);
       for(let k=0;k<6;k++)box(s*3.459,1.199+k*.138,-1.664,.887,.114,.087,0x78412e);
       ticketRail(s*2.965,2.182,-1.562,6);
       bar([s*1.953,2.182,-1.562],[s*3.95,2.182,-1.562],.024,brass);
       bar([s*1.953,2.182,-1.562],[s*1.953,3.27,-1.562],.014,timber);
       pot(s*4.546,0,.191,.291);
       firefly(s*3.788,1.863,.431,s*1.44+3.27);
       firefly(s*3.333,2.389,.217,s*2.76+4.62);
       crate(s*4.431,0,-.593,.688,.538,.55,true);
       crate(s*4.41,.549,-.604,.521,.378,.491,true,2)
     }
     signboard('title',0,2.664,.471,3.294,.698,red);
     for(const s of [-1,1]){
       // 绣球和楠木雀替。
       box(s*1.627,2.664,.36,.37,.379,.145,timber,0,0,PI/4);
       box(s*1.627,2.664,.448,.29,.29,.035,brass,0,0,PI/4);
       tube(s*1.677,2.269,.453,.041,.016,.257,red,6);
       tube(s*1.677,2.369,.453,.043,.043,.039,brassHi,6)
     }
     crate(-3.342,.916,-1.356,.837,.412,.51,false);
     crate(-3.339,1.346,-1.345,.54,.321,.443,true);
     crate(-2.515,.916,-1.343,.662,.437,.501,true,2);
     pot(-1.951,.916,-1.432,.166);
     scale(2.056,.916,-1.341);
     crate(3.36,.916,-1.359,.749,.443,.537,true);
     crate(3.472,1.364,-1.36,.455,.32,.396,true,2);
     // 货站背面低栏与货架投影。
     box(0,.165,-1.936,10.463,.301,.129,iron);
     for(let j=-5;j<=5;j++)box(j*.995,.533,-1.935,.101,.857,.106,timber);
     for(const h of [.49,.892])box(0,h,-1.934,10.322,.09,.127,wood);
     for(const x of [-2.019,2.019])light(x,2.657,7.664,0xffdfae,8.18,4.986)
   }
   function toolShop(){
     frame(4.285,5.24,-PI/2);counter(true);canopy(true);
     // 铆钉工具墙，不与主台高度相撞。
     box(0,1.403,-.798,3.744,1.417,.098,0x203745);
     for(let j=0;j<7;j++)box(0,.903+j*.175,-.731,3.71,.162,.047,j%2?0x2d4a54:0x30525a);
     for(let j=-11;j<=11;j++)for(const h of [1.414,1.79])box(j*.154,h,-.705,.026,.029,.018,iron);
     for(const x of [-1.837,0,1.837])box(x,1.429,-.713,.063,1.393,.082,brass);
     for(const y of [1.174,2.009])box(0,y,-.684,3.815,.069,.116,wood);
     for(let j=0;j<3;j++){
       const x=-1.482+j*.307,s=1-j*.123;
       const a=[x,1.91,-.606],b=[x+.085*s,1.91-.422*s,-.606];
       bar(a,b,.042,0x9badad);
       tube(a[0],a[1],a[2],.074*s,.074*s,.047,0xa8bbbe,8,PI*.5);
       tube(a[0],a[1],a[2]+.026,.033*s,.033*s,.053,iron,6,PI*.5);
       for(const f of [-1,1])bar(b,[b[0]+f*.065*s,b[1]-.081*s,b[2]],.036,0x9dadb1)
     }
     // 铁锤、螺丝刀和分类零件盒。
     for(let j=0;j<4;j++){
       const x=.852+j*.243;
       bar([x,1.544,-.611],[x,1.9,-.611],.018,0x9ab8c0);
       tube(x,1.526,-.611,.035,.05,.194,[red,brassHi,jade,red][j],7)
     }
     box(.304,1.669,-.615,.055,.41,.061,oak,0,0,.276);box(.241,1.852,-.609,.277,.103,.094,iron,0,0,.274);
     for(let j=0;j<8;j++){
       const x=-1.537+.439*j;
       box(x,1.282,-.636,.397,.159,.188,j%2?0x1b6e71:0x92462b);
       box(x,1.306,-.537,.157,.042,.018,stucco)
     }
     for(const s of [-1,1]){
       box(s*.742,2.596,.24,.071,.447,.066,brass);
       lantern(s*1.51,2.579,.39,.782,1.2+s*1.64);
       strand(s*1.119,s*1.926,2.611,.681,.092,3)
     }
     signboard('tools',0,2.36,.263,2.103,.503,teal);
     light(3.589,2.326,5.244,0xffe5bd,7.25,4.52)
   }
   function sideGate(){
     frame(-4.704,5.364,PI*.5);
     // 路边站钟立柱、挂灯、分站牌；右侧是通往邮车的木梯。
     const post=.808;
     for(const pos of [post,-2.953]){
       box(pos,.145,0,.372,.294,.332,0x394154);
       box(pos,1.577,0,.181,3.003,.178,teal);
       for(const h of [.297,.514,2.464,2.825])box(pos,h,0,.222,.088,.214,brass)
     }
     box(-.959,2.999,0,4.327,.103,.152,timber);
     box(-.959,3.055,0,4.391,.042,.158,brass);
     bar([post,2.391,0],[post-.616,2.96,0],.077,wood);
     bar([-2.953,2.47,0],[-2.383,2.96,0],.077,wood);
     clock(post,2.127,.282);
     box(-.388,1.753,.108,2.459,.118,.113,teal);
     box(-1.522,1.259,.092,.084,1.316,.091,teal);
     signboard('line',-.502,1.937,.181,1.592,.429,teal);
     // 铸铁邮筒。
     box(1.726,.11,.055,.585,.197,.621,iron);
     box(1.726,.671,.055,.514,1.056,.51,0xb73627);
     box(1.726,1.169,.055,.571,.132,.561,coral);
     box(1.726,.254,.055,.523,.046,.521,brassHi);
     box(1.726,1.019,.326,.365,.105,.044,ink);
     box(1.726,1.094,.351,.405,.046,.127,brassHi);
     plate('postal',1.726,.721,.314,.402,.395);
     crate(-1.809,0,.091,.978,.649,.792,false);
     crate(-.961,0,.073,.639,.498,.697,true);
     crate(-1.48,.675,.097,.76,.486,.529,true,2);
     pot(-2.59,0,.082,.232);
     for(const [x,y,k] of [[-2.706,1.26,2.71],[-2.42,1.54,7.09],[-2.227,1.16,11.715],[-1.976,1.865,17.12]])firefly(x,y,.358,k);
     lantern(-2.23,2.83,.199,1.09,.675);pennant(.094,2.911,.18,.839);
     strand(-2.883,.753,2.962,.225,.338,9);
     for(let j=0;j<=6;j++){
       const u=-2.946+j*.819;
       box(u,.418,-.503,.093,.846,.088,iron)
     }
     for(const y of [.48,.799])box(-.488,y,-.504,5.089,.081,.112,wood);
     frame(0,0,0);
     const cx=-3.564;
     for(let j=0;j<6;j++){
       const z=2.793-j*.292,y=-.123-.175*j;
       box(cx,y,z,1.881,.207,.328,j%2?0x80513d:0x6f443b);
       box(cx,y+.091,z-.158,1.875,.046,.057,oak)
     }
     for(const f of [-1,1]){
       const x=cx+f*.908;
       bar([x,.767,3.069],[x,-.29,1.188],.086,wood);
       for(let j=0;j<4;j++)box(x,.378-.344*j,3.066-.632*j,.083,.825,.082,iron)
     }
     // 站台两边的挡柱。中央装车口与队友位置无碰撞物。
     for(const x of [-5.184,-2.479,2.847,3.616,5.177]){
       box(x,.358,3.029,.149,.713,.135,iron);
       box(x,.726,3.029,.176,.106,.157,brassHi)
     }
     box(3.998,.625,3.029,2.379,.072,.089,wood)
   }
   function platform(){
     frame(0,0,0);
     box(0,-.616,6.63,10.72,.917,7.34,0x3a3744);
     box(0,-.123,6.63,10.72,.183,7.34,0x2d3343);
     // 旧石板的窄缝和轻微色差。只有接缝附近有细节，中心留给物品与影子。
     const dist=(x,z,w,h)=>Math.hypot(Math.max(0,Math.abs(x)-w),Math.max(0,Math.abs(z)-h));
     function shade(x,z){
       const reach=Math.min(dist(x,z-8.28,3.838,.515),dist(x-4.285,z-5.24,.435,1.853),dist(x+4.653,z-6.76,.362,.807),
         dist(x+4.649,z-3.63,.294,.31),dist(x+4.704,z-4.556,.216,.238),dist(x,z-3.125,1.611,.279));
       return .98-.67*Math.exp(-4.94*reach)-.14*Math.exp(-reach)
     }
     for(let j=0;j<11;j++){
       const z=2.96+(j+.5)*7.34/11,d=7.34/11;
       for(let k=0;k<10;k++){
         const x0=Math.max(-5.36,-5.36+(k-(j%2)*.5)*10.72/9),x1=Math.min(5.36,-5.36+(k+1-(j%2)*.5)*10.72/9);
         if(x1<=x0)continue;
         const x=(x0+x1)*.5,w=x1-x0,v=sin(k*2.21-j*4.19);
         const tile=[0x515269,0x585769,0x525366,0x5b566a][(j*7+k)%4];
         const tint=new T.Color(tile),start=solid.p.length/3;
         for(let u=0;u<=4;u++)for(let q=0;q<=3;q++){
           const px=x+(u*.25-.5)*(w-.009),pz=z+(q/3-.5)*(d-.01);
           const s=shade(px,pz)*(1+.024*sin(px*44.657+pz*72.317))*(q===3?1.086:1);
           solid.p.push(px,0,pz);solid.w.push(0,0,0);solid.c.push(tint.r*s,tint.g*s,tint.b*s);
           if(u<4&&q<3){const i=start+u*4+q;solid.i.push(i,i+1,i+4,i+1,i+5,i+4)}
         }
         if((j*7+k)%3===1&&j>1)box(x+.07*v,.00054,z+d*.5-.022,.24+.083*v,.00089,.011,0x5e5d6e)
       }
     }
     for(const s of [-1,1])box(s*5.24,.004,6.631,.238,.039,7.339,0x756056);
     for(const [x,w] of [[0,4.952],[-4.964,.791],[3.909,2.831]]){
       box(x,-.052,3.055,w,.127,.187,wood);box(x,-.055,2.963,w,.052,.036,brass)
     }
     // 装车区地贴，避开车斗和车尾中央通道。
     const a=2.986,b=3.91,left=-1.418,right=1.418;
     face([left,.015,a],[right,.015,a],[right,.015,b],[left,.015,b],0x4e4236);
     for(let j=0;j<11;j++){
       const u=left+j*.222;
       face([u,.018,a],[u+.118,.018,a],[u+.583,.018,b],[u+.465,.018,b],0xb97832)
     }
     for(const x of [left,right])box(x,.019,3.448,.048,.006,.924,brassHi);
     for(const z of [a,b])box(0,.019,z,2.843,.006,.04,brassHi);
     plate('dock',0,.023,3.451,1.384,.39,-PI/2);
     for(const x of [-1.009,1.009])for(let j=0;j<2;j++)for(const s of [-1,1]){
       const v=3.195+j*.276;
       face([x,.023,v],[x+s*.19,.023,v+.144],[x+s*.19,.023,v+.232],[x,.023,v+.089],brassHi)
     }
     for(const x of [-2.491,0,2.492])glow(x,.005,7.287,4.671,3.987,0xff913e,.173,-PI/2);
     glow(3.349,.006,5.618,3.862,5.806,0xffac55,.14,-PI/2);
     glow(-4.162,.006,6.782,3.06,3.966,0xff7e42,.124,-PI/2);
     glow(0,.026,3.59,4.12,2.93,0xffaf48,.119,-PI/2)
   }
   platform();mainShop();toolShop();sideGate();
   const mark=()=>{for(const b of [solid,label,glare])b.ends.push(b.i.length)};
   mark();
   for(let j=0;j<towns.length;j++){localTrim(j);mark()}
   bake(solid);bake(label,atlas);bake(glare,bloom())
 }
 function mount(parent,info){
   if(!site)build();
   if(site.parent!==parent)parent.add(site);
   const next=Math.max(0,towns.indexOf(info.from));
   if(next!==station){
     for(const {geometry,ranges} of cuts)geometry.setDrawRange(...ranges[next]);
     station=next
   }
   print(info);site.visible=true
 }
 function view(time){if(site?.visible)wind.value=time}
 function clear(){if(site)site.visible=false}
 return {mount,view,clear}
})();
