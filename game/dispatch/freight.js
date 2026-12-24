// 夜路快递 · 六件山城货物。米制，Y 轴朝上，货物的刚体原点在模型中心。
// 贴纸、釉彩、印刷、果皮和金属丝网共用一张本地绘制的图集。
const freightArt=(()=>{
  'use strict';
  const T=THREE,pi=Math.PI,turn=2*pi,sin=Math.sin,cos=Math.cos;
  const ink=0x172b34,ivory=0xffedbd,bronze=0xbd7739,brass=0xf2b853;
  const rects={
    vase:[0,0,1152,544], melon:[0,544,768,384], soda:[1152,0,896,240],
    post:[1152,240,400,400], side:[1552,240,400,400], pot:[768,544,384,96],
    fm:[768,640,640,352], am:[1408,640,600,352], sweet:[0,928,96,96],
    luck:[96,928,96,96], wax:[192,928,96,96], top:[288,928,96,96],
    postage:[384,928,216,96], origin:[600,928,152,96]
  };
  let enamel,glass;
  function texture(){
    if(typeof document==='undefined')return null;
    const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1024;
    const g=sheet.getContext('2d',{alpha:false});g.fillStyle='#fff';g.fillRect(0,0,sheet.width,sheet.height);
    const paper='#fff0cb',dark='#193444',red='#cf3725',teal='#157273',blue='#154593';
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    function area(name,draw){
      const [x,y,w,h]=rects[name];g.save();g.translate(x,y);
      g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()
    }
    function circle(c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,turn);g.fill()}
    function line(c,w,...p){
      g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.lineWidth=w;g.strokeStyle=c;g.stroke()
    }
    function poly(c,...p){
      g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
      g.closePath();g.fillStyle=c;g.fill()
    }
    function word(c,t,x,y,size,max,style='sans-serif'){
      g.fillStyle=c;g.font='900 '+size+'px "Microsoft YaHei",'+style;
      g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y,max)
    }
    function star(c,x,y,r){
      poly(c,x,y-r,x+r*.23,y-r*.23,x+r*.85,y,x+r*.23,y+r*.23,x,y+r,x-r*.23,y+r*.23,x-r*.85,y,x-r*.23,y-r*.23)
    }
    function letter(x,y,r,c,bg){
      box(c,x-r,y-r*.68,2*r,1.36*r);line(bg,.16*r,x-r,y-.6*r,x,y+.11*r,x+r,y-.6*r)
    }
    function ring(c,x,y,r,w){g.beginPath();g.arc(x,y,r,0,turn);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    // 青花釉下的双面山水。近景用深钴蓝楼阁，远景沿瓶肩留出白雾。
    area('vase',(w,h)=>{
      const f=g.createLinearGradient(0,0,0,h);
      for(const [stop,c] of [[0,'#b7e4e5'],[.16,'#e7faf4'],[.45,'#e1f6ef'],[.73,'#fcfff0'],[1,'#98c8d4']])f.addColorStop(stop,c);
      box(f,0,0,w,h);
      for(let i=0;i<24;i++){
        const x=i*48+24;
        poly('#4f94c2',x-20,46,x,110,x+20,46,x,33);poly(blue,x-12,42,x,90,x+12,42,x,35);
        poly(blue,x-22,204,x,232,x+22,204);circle('#648ec5',x,237,3);
        poly(blue,x-22,468,x,429,x+22,468);poly('#82b2d4',x-10,469,x,445,x+10,469);
        circle(blue,x+24,445,4)
      }
      for(let i=0;i<12;i++){
        const x=i*96+48;line(blue,5,x-48,168,x-28,172,x,159,x+24,133,x+46,137,x+48,142);
        for(let j=0;j<6;j++){
          const a=j*turn/6;circle('#2162a8',x+cos(a)*14,145+sin(a)*14,9)
        }
        circle('#f2f9ed',x,145,7);circle(blue,x,145,4);
        poly('#3369a7',x+19,157,x+30,170,x+47,171,x+33,159)
      }
      for(const [y,d] of [[14,5],[24,10],[111,4],[184,4],[193,10],[467,7],[482,3],[507,6]])box(blue,0,y,w,d);
      for(let j=0;j<2;j++){
        g.save();g.translate(576*j,0);
        poly('#a3cedb',0,329,52,280,70,297,124,260,147,279,198,252,259,312,306,282,339,298,411,239,495,302,540,281,576,329,576,358,0,358);
        poly('#6aa2cf',0,322,57,307,69,318,145,275,179,295,204,291,262,334,320,322,398,272,452,311,478,300,576,331,576,363,0,363);
        poly('#3473b6',0,345,78,296,116,325,156,302,192,315,206,340,245,353,211,355,288,372,228,378,0,375);
        poly('#23549b',576,349,512,297,472,342,453,325,380,352,354,366,576,374);
        for(let i=0;i<7;i++)line('#eef6eb',4,54+i*12,341+i,72+i*12,312+i,83+i*12,327+i);
        circle('#2768b7',285,269,15);circle('#e2f4ec',292,263,15);
        for(let i=0;i<3;i++){
          const x=[226,254,319][i],y=[296,305,284][i];line(blue,3,x-12,y-5,x,y+1,x+8,y-8)
        }
        box('#bfdee1',0,376,576,48);
        for(let i=0;i<27;i++)box(i%3===1?'#628fc8':'#f1f8ee',(i*71)%465,375+(i*17)%43,27+i*3,2);
        poly(blue,140,380,207,355,234,348,310,350,348,359,476,382,388,385,354,380,330,387,306,379);
        for(let i=0;i<3;i++){
          const x=275,y=344-25*i,r=61-i*12;
          box(blue,x-.47*r,y-15,r*.94,27);for(let j=-1;j<=1;j++)box('#91bddc',x-2+j*r*.26,y-8,5,15);
          poly(blue,x-r,y-23,x-r*.55,y-22,x,y-40,x+r*.55,y-22,x+r,y-24,x+r*.71,y-13,x-r*.71,y-13)
        }
        line(blue,4,275,241,275,267);
        for(const [x,y,k] of [[68,350,31],[95,360,18],[182,375,28],[395,358,34],[434,354,25],[488,347,42],[504,363,24]]){
          line('#173982',4,x,y,x+4,y-k*1.3,x-5,y-k*2.1);
          for(let i=0;i<3;i++)poly('#153883',x-k+i*3,y-k*(.47+i*.52),x-2,y-k*(1.24+i*.55),x+k-i*3,y-k*(.5+i*.52),x+3,y-k*(.38+i*.5))
        }
        poly('#173982',0,349,67,340,144,368,247,386,136,392,0,382);
        poly('#173982',576,349,497,340,379,362,322,374,414,381,576,382);
        poly(blue,241,402,303,402,290,408,253,408);poly(blue,256,399,276,384,275,399);
        for(let i=0;i<12;i++){const x=i*48;line(blue,3,x-24,424,x-12,419,x,424,x+12,429,x+24,424)}
        g.restore()
      }
    });
    area('melon',(w,h)=>{
      const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#5c9835');f.addColorStop(.42,'#91cd48');f.addColorStop(.8,'#7aba39');f.addColorStop(1,'#d7d35e');box(f,0,0,w,h);
      // 不规则锯齿纹果皮及其两边的浅色条带。
      for(let j=0;j<10;j++){
        const x=(j+.5)*76.8,p=[],q=[];
        for(let k=0;k<=40;k++){
          const u=k/40,y=u*h,mid=x+3*sin(23*u+j)+5*sin(u*11+j*.42)+2*cos(k*2.7+j);
          const r=10+5*sin(pi*u)+3*sin(1.8*k+j)+3*cos(7*k+2*j);
          p.push(mid-r,y);q.unshift(mid+r+3*sin(j+5*k),y)
        }
        const coords=p.concat(q);
        line('#53a13e',12,...coords);poly('#156239',...coords);line('#327f36',4,...coords)
      }
      for(let i=0;i<1100;i++)circle(i%2?'#c9fa7a42':'#07542133',(i*79.7)%w,(i*149.23)%h,.45+(i%5)*.38)
    });
    area('soda',(w,h)=>{
      box('#f03c27',0,0,w,h);box('#c71c27',0,h*.7,w,h*.3);
      for(let i=0;i<2;i++){
        g.save();g.translate(i*448,0);
        poly('#ffb023',0,188,448,21,448,58,0,210);poly('#fff5c6',0,189,448,52,448,66,0,197);
        for(const x of [28,415]){circle('#fdbc31',x,117,18);star('#fff5cf',x,117,17);circle('#fff9d2',x,76,7);circle('#ffcf51',x,161,5)}
        g.translate(224,123);g.rotate(-.09);
        word('#6c2021','可乐',1,16,131,315);word('#fff6cf','可乐',-5,8,131,315);
        word('#fff9db','S H A N   C H E N G',0,-75,20,266);word('#ffe699','橘 香 汽 水',0,81,25,245);g.restore()
      }
      for(const y of [0,224])box(paper,0,y,w,16);
      for(const y of [13,222])box('#00a89e',0,y,w,5)
    });
    area('post',(w,h)=>{
      box('#b47537',0,0,w,h);box(paper,4,4,w-8,h-8);
      box(dark,5,6,390,76);letter(56,44,33,paper,dark);word(paper,'山 城 邮 运',234,47,42,255);
      word(dark,'夜  路  快  递',198,129,46,358);line(red,4,22,166,379,166);
      for(let i=0;i<4;i++)box(i>1?teal:dark,24,184+i*24,[215,159,198,128][i],8);
      g.save();g.translate(308,232);g.rotate(-.2);ring(red,0,0,57,5);ring(red,0,0,49,2);word(red,'急',0,3,69,75);g.restore();
      for(let i=0;i<59;i++)box(dark,25+6*i,304,2+(i*7%4),i%9===0?57:47);
      word(dark,'SC  05    277 613   086',201,374,21,336)
    });
    area('side',(w,h)=>{
      box('#a65a28',0,0,w,h);box('#edba76',4,4,w-8,h-8);box(dark,19,19,362,362);box('#edba76',24,24,352,352);
      for(let i=0;i<8;i++){box(red,29+45*i,31,25,14);box(red,29+45*i,356,25,14)}
      for(const x of [133,267])poly(dark,x-62,147,x,67,x+62,147,x+20,147,x+20,224,x-20,224,x-20,147);
      box(dark,67,236,266,16);word(dark,'向  上',203,303,68,236)
    });
    area('pot',(w,h)=>{
      box('#f9dca2',0,0,w,h);for(const y of [0,h-8])box(teal,0,y,w,8);
      for(let i=0;i<8;i++){const x=24+i*48;poly(teal,x-21,48,x,16,x+21,48,x,80);circle('#ffca68',x,48,7)}
    });
    for(const [name,ch,bg,fg] of [['sweet','甜','#fbe893','#ce3021'],['luck','吉','#cd251e','#ffec9f'],['wax','邮','#c9231e','#ffe28c'],['top','橘','#e22c27','#fff9bd']]){
      area(name,()=>{
        box(bg,0,0,96,96);ring(fg,48,48,43,4);word(fg,ch,48,51,57,66)
      })
    }
    area('postage',(w,h)=>{
      box('#fff0cf',0,0,w,h);box(red,6,6,w-12,h-12);letter(45,48,27,'#ffd994',red);
      word('#fff6d1','特快',141,49,50,111)
    });
    area('origin',(w,h)=>{
      box(paper,0,0,w,h);box(teal,6,6,140,84);circle('#ffd57e',40,31,14);
      poly('#b5dfc6',15,68,43,34,57,48,90,16,137,62,137,79,15,79);
      poly('#49777c',15,76,48,56,70,70,102,36,137,56,137,84,15,84);
      word(paper,'松 灯 镇',74,72,23,118)
    });
    function panel(w,h,rear){
      box('#173536',0,0,w,h);
      const ox=rear?168:176;
      ring('#835e36',ox,176,155,9);ring('#ba9056',ox,176,147,5);
      const f=g.createRadialGradient(ox,176,29,ox,176,146);f.addColorStop(0,'#846245');f.addColorStop(.55,'#be9965');f.addColorStop(1,'#755735');
      circle(f,ox,176,144);
      for(let j=-12;j<13;j++)for(let i=-12;i<13;i++){
        const x=i*12+6*(j&1),y=j*11;
        if(x*x+y*y>138*138)continue;
        circle('#ecd699',ox+x,176+y+1.5,4.9);circle('#302d27',ox+x,176+y,4.75)
      }
      circle('#cd9657',ox,176,38);circle('#144445',ox,176,32);letter(ox,176,20,paper,teal);
      const r=w-25,x=rear?341:356;
      if(rear){
        box('#253634',x,26,r-x,131);
        for(let j=0;j<6;j++)box('#73867a',x+10,32+20*j,r-x-20,7);
        box('#c39e64',x,175,r-x,154);box('#704d32',x+7,182,r-x-14,140);
        word(paper,'山城电器',x+(r-x)/2,217,37,r-x-27);line(paper,2,x+10,249,r-10,249);
        word(paper,'SC  •  505',x+(r-x)/2,276,28,r-x-23);word(paper,'AM   /   FM   88–108',x+(r-x)/2,304,16,r-x-24)
      }else{
        box('#c5914d',x,28,r-x,140);box('#ffdd92',x+5,33,r-x-10,130);box('#723e24',x+10,40,r-x-20,24);
        word('#fff4bf','F M      •      M H z',(x+r)/2,52,19,203);
        for(let i=0;i<21;i++)box('#412c1e',x+14+i*11.3,76,3,i%4===0?30:15);
        for(let i=0;i<6;i++)word('#382f27',String(88+i*4),x+19+i*44,124,20,39);
        box('#793c23',x+11,145,r-x-22,6);
        word('#ffdfa9','山 城    ·    5 0 5',(x+r)/2,199,29,r-x-9);
        for(let i=0;i<=12;i++)for(const px of [421,548]){
          const a=(i-6)*.35;line('#efce95',2,px+48*sin(a),280-48*cos(a),px+55*sin(a),280-55*cos(a))
        }
      }
    }
    area('fm',(w,h)=>panel(w,h,false));area('am',(w,h)=>panel(w,h,true));
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }
  function materials(){
    if(enamel)return;
    enamel=new T.MeshPhongMaterial({vertexColors:true,map:texture(),flatShading:true,shininess:35,specular:0x32343f,emissive:0x0b0b10});
    glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.29,depthWrite:false,flatShading:true,specular:0xdefafa,shininess:60})
  }
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),white=0xffffff;
  const group=name=>{const o=new T.Group();o.name=name;return o};
  function uv(name,u,v){
    if(!name)return [2000/2048,1-400/1024];
    const [a,b,w,h]=rects[name];return [(a+1+u*(w-2))/2048,1-(b+1+(1-v)*(h-2))/1024]
  }
  // 合并同一活动节点的顶点。静态部件共用一套 UV，纯色区域采样图集的白色留边。
  class Batch{
    constructor(){this.p=[];this.c=[];this.uv=[]}
    vertex(x,y,z,col,tex,u,v){
      this.p.push(x,y,z);this.c.push(col.r,col.g,col.b);this.uv.push(...uv(tex,u,v))
    }
    push(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,tex=null){
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z);
      const {position:p,uv:t}=g.attributes,col=new T.Color(c),count=g.index?g.index.count:p.count;
      for(let i=0;i<count;i++){
        const k=g.index?g.index.getX(i):i;
        this.vertex(p.getX(k),p.getY(k),p.getZ(k),col,tex,t?.getX(k),t?.getY(k))
      }
    }
    cube(c,x,y,z,w,h,d,...rot){this.push(new T.BoxGeometry(w,h,d),c,x,y,z,...rot)}
    ell(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=1){
      this.push(new T.IcosahedronGeometry(1,n).scale(w*.5,h*.5,d*.5),c,x,y,z,rx,ry,rz)
    }
    cyl(c,x,y,z,rt,rb,h,n=12,...rot){this.push(new T.CylinderGeometry(rt,rb,h,n),c,x,y,z,...rot)}
    band(c,x,y,z,r,d,rx=pi/2,n=20){this.push(new T.TorusGeometry(r,d,4,n),c,x,y,z,rx)}
    rod(c,a,b,r,s=r,n=6){
      const from=V(...a),to=V(...b),d=to.clone().sub(from);
      const g=new T.CylinderGeometry(s,r,d.length(),n,1,true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));
      this.push(g,c,...from.lerp(to,.5).toArray())
    }
    tube(c,p,r,n=12,s=5,closed=false){
      this.push(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v)),closed),n,r,s,closed),c)
    }
    panel(name,x,y,z,w,h,ry=0,rx=0,rz=0){
      this.push(new T.PlaneGeometry(w,h),white,x,y,z,rx,ry,rz,name)
    }
    emblem(name,x,y,z,r,ry=0,rx=0,rz=0){
      this.push(new T.CircleGeometry(r,20),white,x,y,z,rx,ry,rz,name)
    }
    // 顺时针轮廓以外的转折也画出来，瓶口内沿和底足因此能从高、低视角看见。
    lathe(c,profile,n=20,tex=null,min=-1,max=1){
      const col=new T.Color(c);
      for(let i=0;i<n;i++){
        const emit=(k,j)=>{
          const [r,y]=profile[j],u=k/n,t=u*turn-pi*.5;
          this.vertex(sin(t)*r,y,cos(t)*r,col,tex,u,(y-min)/(max-min))
        };
        for(let j=0;j<profile.length-1;j++){
          if(profile[j][0]){emit(i,j);emit(i+1,j);emit(i+1,j+1)}
          if(profile[j+1][0]){emit(i,j);emit(i+1,j+1);emit(i,j+1)}
        }
      }
    }
    // 直身圆角方壳。三层截面形成实体倒角，避开圆角贴花的透明排序。
    slab(c,x,y,z,w,h,d,r,e=.006){
      const side=(shrink,depth)=>{
        const p=[];
        for(let i=0;i<4;i++)for(let j=0;j<=3;j++){
          const a=(i+j/3)*pi*.5;
          p.push([x+(i===0||i===3?1:-1)*(w*.5-r)+(r-shrink)*cos(a),y+(i<2?1:-1)*(h*.5-r)+(r-shrink)*sin(a),z+depth])
        }
        return p
      };
      const rows=[side(e,-d/2),side(0,-d/2+e),side(0,d/2-e),side(e,d/2)],col=new T.Color(c);
      const tri=(a,b,c)=>{for(const p of [a,b,c])this.vertex(...p,col)};
      for(let i=0;i<16;i++){
        const j=(i+1)%16;
        tri([x,y,z-d/2],rows[0][j],rows[0][i]);tri([x,y,z+d/2],rows[3][i],rows[3][j]);
        for(let k=0;k<3;k++){
          const u=rows[k],v=rows[k+1];tri(u[i],u[j],v[j]);tri(u[i],v[j],v[i])
        }
      }
    }
    finish(name,mat=enamel){
      const geo=new T.BufferGeometry();
      for(const [key,a,n] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
      geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
      const mesh=new T.Mesh(geo,mat);mesh.name=name;return mesh
    }
  }
  // 叶片基部略收，边缘垂下，中脉带浅色折光，两面均可见。
  function leaf(b,origin,a,length,w,rise,palette,curve=.012){
    const p=(u,d,lift=0)=>[origin[0]+length*u*sin(a)+d*cos(a),origin[1]+u*rise+sin(pi*u)*curve+lift,origin[2]+length*u*cos(a)-d*sin(a)];
    const tip=p(1,0),mid=p(.5,0,.008),left=p(.36,-w),right=p(.39,w);
    for(const [i,v] of [[0,left],[1,right]]){
      for(const [j,pts] of [[0,[origin,v,mid]],[1,[mid,v,tip]]]){
        const c=new T.Color(palette[i+j]);
        for(const t of [0,1,2,2,1,0])b.vertex(...pts[t],c)
      }
    }
  }
  function soda(){
    const out=group('soda'),body=new Batch(),shell=new Batch(),cap=new Batch(),cola=new Batch(),foam=new Batch();
    const mint=0x91f7ee;
    shell.lathe(0x74fff0,[[0,-.33],[.108,-.33],[.139,-.321],[.149,-.295],[.147,-.262],[.135,-.235],[.14,-.192],[.14,.046],[.149,.066],[.148,.095],[.138,.126],[.119,.151],[.077,.186],[.061,.208],[.052,.264],[.053,.288]],20);
    body.lathe(0x1e938f,[[0,-.33],[.119,-.33],[.144,-.314],[.147,-.297],[.142,-.293],[.139,-.304],[.112,-.319],[0,-.319]],20);
    body.lathe(white,[[.141,-.193],[.143,-.183],[.143,.036],[.14,.047]],28,'soda',-.193,.047);
    body.lathe(0x27aa9b,[[.053,.252],[.061,.257],[.061,.267],[.052,.270],[.052,.285],[.045,.294],[.04,.290],[.038,.25]],20);
    body.band(mint,0,.287,0,.051,.009);body.band(0x76d9c1,0,-.278,0,.146,.004);
    body.band(0x4de5da,0,.077,0,.147,.004);
    body.cyl(0x103b42,0,.266,0,.043,.041,.004,16);
    for(const s of [-1,1]){
      body.tube(mint,[[.084*s,.083,.124*s],[.079*s,.116,.119*s],[.07*s,.144,.105*s],[.052*s,.164,.089*s]],.008,5,4);
      body.ell(0xc8fff1,-.095*s,.096,.114*s,.014,.024,.011,.25,0,.22);
      body.ell(mint,.074*s,-.235,.115*s,.011,.048,.012,s*.17,.2,.11)
    }
    // cola 的局部原点在瓶底，pocket.move 会沿 Y 缩放它，同时拧走单独的瓶盖。
    cola.lathe(0x722221,[[0,0],[.119,0],[.135,.017],[.126,.083],[.129,.136],[.129,.355],[.14,.385],[.137,.412],[.119,.449],[.097,.467],[0,.467]],20);
    foam.cyl(0x9b482c,0,.001,0,.098,.102,.011,20);
    foam.band(0xe7a660,0,.006,0,.092,.005);
    for(let j=0;j<12;j++){
      const a=j*2.403,r=.114+(j%4)*.0074;
      foam.ell(0xffda96,sin(a)*r,-.011-(j%4)*.012,cos(a)*r,.009,.013,.009,0,0,0,0)
    }
    cap.lathe(0xe53522,[[0,-.026],[.069,-.026],[.072,-.023],[.067,.019],[.059,.029],[0,.029]],24);
    for(let j=0;j<18;j++){
      const a=j*turn/18;cap.cube(j%3?0xff7d22:0xffce5c,.069*sin(a),-.003,.069*cos(a),.007,.036,.005,0,a)
    }
    cap.emblem('top',0,.03,0,.057,pi,-pi*.5);
    const liquid=cola.finish('cola'),head=foam.finish('foam'),lid=cap.finish('cap');
    head.position.y=.467;liquid.add(head);liquid.position.y=-.312;lid.position.y=.3;
    out.add(body.finish('label'),shell.finish('glass',glass),liquid,lid);return out
  }
  function box(){
    const out=group('box'),b=new Batch(),hemp=0xcb8641,hempLight=0xffdc8e;
    b.slab(0xcc8b4e,0,-.012,0,.458,.445,.452,.019,.012);
    b.slab(0xe7ae67,0,.145,0,.464,.136,.46,.016,.009);
    b.cube(0x975124,0,.078,0,.461,.007,.457);
    b.cube(0xf1bd7e,0,.079,0,.079,.272,.461);
    b.cube(0x976131,0,.215,0,.004,.002,.45);
    for(const s of [-1,1]){
      b.cube(0xa66530,.201*s,.213,0,.004,.002,.438);
      b.cube(0x8d5832,.012,-.143,.227*s,.419,.005,.003);
      b.cube(0xb8753e,.227*s,-.143,.002,.003,.005,.408);
      b.panel('post',-.044,-.047,.232*s,.245,.245,s<0?pi:0,0,-.035);
      b.panel('side',s*.234,-.042,-.044,.205,.205,s*pi/2,0,.026);
      b.panel('postage',-.097,.15,.232*s,.151,.067,s<0?pi:0,0,-.06)
    }
    // 一根绕长边，一根绕短边。打结位置偏向角落，留出整张托运单。
    const x=.12,z=.126;
    function loop(coordinate,lift,flip){
      const p=[[-.215,-.237-lift],[-.235,-.224],[-.236,.205],[-.223,.219+lift],[.223,.219+lift],[.235,.205],[.234,-.224],[.215,-.237-lift]];
      for(let i=0;i<p.length;i++){
        const v=(j,off)=>flip?[coordinate+off,p[j][1],p[j][0]]:[p[j][0],p[j][1],coordinate+off];
        const j=(i+1)%p.length;
        for(const d of [-1,1])b.rod(d===1?hemp:hempLight,v(i,d*.0037),v(j,d*.0037),.006,.006,6)
      }
      for(let i=0;i<4;i++){
        const p1=p[i*2],pt=flip?[coordinate,p1[1],p1[0]]:[p1[0],p1[1],coordinate];
        b.ell(hempLight,...pt,.015,.013,.014,0,0,0,0)
      }
    }
    loop(x,0,true);loop(z,.002,false);
    b.panel('origin',-.076,.217,-.105,.155,.098,pi,-pi/2,-.14);
    b.emblem('wax',-.143,.219,-.044,.039,pi,-pi/2,.183);
    for(const s of [-1,1]){
      b.tube(hempLight,[[x,.228,z],[x+.046*s,.233,z-.032*s],[x+.075*s,.233,z-.012*s],[x+.048*s,.228,z+.009*s],[x,.227,z]],.007,10);
      b.tube(hemp,[[x,.227,z],[x-.023*s,.229,z-.039*s],[x-.014*s,.218,z-.083*s]],.006,5)
    }
    b.cyl(0x97261d,x,.229,z,.035,.034,.022,12);
    b.emblem('wax',x,.241,z,.032,pi,-pi/2,-.09);
    for(const i of [-1,1])for(const j of [-1,1]){
      b.cube(0x9b6031,i*.177,-.2375,j*.164,.07,.015,.085)
    }
    out.add(b.finish('parcel'));return out
  }
  function melon(){
    const out=group('melon'),b=new Batch(),vine=new Batch();
    const rows=[];
    for(let j=0;j<=16;j++){
      const a=j*pi/16;rows.push([j===0||j===16?0:.242*sin(a),Math.max(-.245,-.026-.22*cos(a))])
    }
    b.lathe(white,rows,32,'melon',-.245,.194);
    b.cyl(0xe6ba63,0,-.244,0,.021,.015,.002,8);
    for(const s of [-1,1]){
      const ang=(s<0?pi:0)-.298;
      // 商标顺着瓜皮的曲率贴合，以免边缘悬空。
      const sticker=new T.RingGeometry(0,.052,20,3),pos=sticker.attributes.position;
      for(let i=0;i<pos.count;i++){
        const v=.285+pos.getY(i)/.22,a=ang+pos.getX(i)/(.242*cos(v));
        pos.setXYZ(i,.2449*cos(v)*sin(a),-.026+.223*sin(v),.2449*cos(v)*cos(a))
      }
      b.push(sticker,white,0,0,0,0,0,0,'sweet');
      for(let j=0;j<3;j++){
        const u=.43+.36*j;const yy=.078-.023*j,r=.242*Math.sqrt(1-((yy+.026)/.22)**2);
        b.ell(0xbeeb94,s*sin(u)*r,yy,s*cos(u)*r,.011+j*.003,.019,.01,-.41,u+(s<0?pi:0),.13)
      }
    }
    vine.tube(0x897237,[[0,-.007,0],[.001,.026,.004],[.021,.043,0],[.048,.044,-.009]],.011,7,6);
    vine.tube(0x558125,[[0,.024,0],[-.033,.046,-.021],[-.051,.025,-.044],[-.052,.014,-.02],[-.046,.025,-.014]],.004,11,4);
    leaf(vine,[.01,.035,0],1.18,.114,.044,-.042,[0x53851e,0xb2db3a,0x8db728]);
    leaf(vine,[.002,.027,0],-1.08,.081,.029,-.03,[0x2c6924,0x80b32c,0x559526]);
    const stalk=vine.finish('vine');stalk.position.y=.189;
    out.add(b.finish('rind'),stalk);return out
  }
  function vase(){
    const out=group('vase'),b=new Batch(),tag=new Batch(),blue=0x173e87;
    // 花梨木托、压边铜件与瓶底青花足。
    b.lathe(0x572c21,[[0,-.286],[.167,-.286],[.177,-.274],[.177,-.26],[.17,-.251],[.154,-.244],[0,-.244]],12);
    b.cyl(0xc08c45,0,-.265,0,.18,.18,.005,12);
    for(let i=0;i<6;i++){
      const a=(i+.5)*turn/6,x=.128*sin(a),z=.128*cos(a);
      b.cube(0x643221,x,-.294,z,.071,.022,.042,0,a);b.cube(brass,x,-.292,z,.073,.005,.044,0,a);
      b.cyl(bronze,.16*sin(a),-.246,.16*cos(a),.009,.012,.025,6)
    }
    b.lathe(white,[[0,-.244],[.113,-.244],[.119,-.231],[.117,-.219],[.138,-.206],[.167,-.179],[.186,-.14],[.196,-.094],[.196,-.044],[.185,.004],[.159,.07],[.123,.107],[.09,.13],[.075,.147],[.064,.175],[.062,.208],[.071,.249],[.088,.277],[.105,.291],[.101,.305],[.086,.305],[.081,.289]],24,'vase',-.244,.305);
    b.lathe(0x80bace,[[.081,.289],[.05,.24],[.047,.185],[.06,.13],[0,.105]],24);
    b.cyl(0x1b477b,0,.161,0,.058,.057,.004,20);
    b.band(blue,0,.3,0,.102,.004,pi/2,24);b.band(0x285c9e,0,-.231,0,.118,.004);
    for(let i=0;i<3;i++)b.band(i===1?0xd28d39:0xffd57b,0,.175+.011*i,0,.066,.007);
    // 瓶颈系红签。吊绳随车身横摆，两面均留出山水主画。
    for(const s of [-1,1]){
      b.tube(0xd73b22,[[.038,.19,-.056],[.036+s*.028,.21,-.061],[.034+s*.042,.192,-.065],[.037+s*.022,.181,-.064],[.039,.19,-.058]],.0055,10);
    }
    b.ell(0xb82719,.039,.19,-.058,.035,.032,.034);
    tag.tube(0xe54524,[[0,0,0],[.009,-.032,-.018],[.021,-.066,-.043],[.027,-.087,-.066]],.0045,9);
    tag.cyl(brass,.027,-.091,-.067,.009,.013,.017,8);
    for(let i=-2;i<=2;i++)tag.rod(i%2?0xf35d27:0xb62621,[.027,-.094,-.066],[.033+.01*i,-.142+.002*i*i,-.117],.004,.006,4);
    const tassel=tag.finish('tassel');tassel.position.set(.039,.19,-.058);
    out.add(b.finish('porcelain'),tassel);return out
  }
  function plant(){
    const out=group('plant'),pot=new Batch(),crown=new Batch();
    const leafSets=[[0x1b6540,0x429d45,0x8bb82e],[0x246434,0x65a138,0x94c442],[0x11543e,0x25804a,0x509d4c]];
    pot.lathe(0xbe5130,[[0,-.31],[.094,-.31],[.101,-.302],[.105,-.277],[.128,-.156],[.141,-.149],[.141,-.115],[.132,-.103],[.117,-.103],[.115,-.134]],16);
    pot.lathe(white,[[.118,-.215],[.124,-.188]],16,'pot',-.215,-.188);
    pot.lathe(0xeb8750,[[.14,-.142],[.146,-.136],[.145,-.119],[.139,-.115]],16);
    pot.band(0xffbc69,0,-.111,0,.135,.006,pi/2,16);pot.band(0x80362c,0,-.293,0,.1,.007,pi/2,16);
    pot.cyl(0x55332b,0,-.131,0,.119,.117,.012,16);
    for(let i=0;i<13;i++){
      const a=2.4*i,r=.035+.006*i;
      pot.ell([0x916138,0x70503b,0xb78d5a][i%3],sin(a)*r,-.122,cos(a)*r,.032,.018,.029,0,a,0,0)
    }
    for(const s of [-1,1]){
      const a=s<0?pi:0;
      pot.cube(0xf5b844,0,-.213,.125*s,.105,.105,.006,-.18*s,0,.7854);
      pot.cube(0xcd251e,0,-.213,.128*s,.094,.094,.006,-.18*s,0,.7854);
      pot.emblem('luck',0,-.213,.134*s,.042,a,-.18)
    }
    // 主干弯曲，枝条末端错开三个高度。下垂果子与叶片的重心错位。
    crown.tube(0x684124,[[0,-.012,0],[-.015,.079,.012],[.017,.144,.011],[.007,.25,0],[.045,.326,-.017]],.016,10,6);
    for(let i=0;i<9;i++){
      const a=i*2.399+.38,r=i<6?.123:.091,y=.186+.018*i;
      const end=[r*sin(a),y,r*cos(a)],start=[.01,.075+i*.02,.003];
      crown.rod(0x916035,start,end,.008,.004,5);
      for(let j=0;j<4;j++){
        leaf(crown,end,a+(j-1.5)*.96,.088+(i%3)*.009,.032+(j%2)*.009,(j===1?.055:j===2?-.032:.021)+.018*cos(i*3.03+j),leafSets[(i+j)%3],.021)
      }
    }
    for(let i=0;i<6;i++){
      leaf(crown,[.043,.321,-.015],i*turn/6,.106,.037,.076+.018*sin(i*2.4),leafSets[i%3],.027)
    }
    for(let i=0;i<15;i++){
      const a=i*2.4,r=.087+.021*cos(i*2.7);
      const base=[r*sin(a),.18+.029*(i%5),r*cos(a)];
      crown.rod(0x5c6f29,[0,base[1]-.039,0],base,.004,.002,5);
      leaf(crown,base,a-.23,.122,.045,.08*cos(i*1.81),leafSets[i%3],.024)
    }
    // 优先掉最靠镜头一侧的三枚。每枚有独立支点，其余果子随树冠合批。
    const fruitPos=[[-.113,.191,-.139],[.13,.228,-.122],[.004,.301,-.112],
      [-.154,.267,.032],[.13,.127,.076],[-.028,.176,.139],[.06,.307,.111],[-.068,.259,.122],[.109,.334,.018],[.009,.157,-.107]];
    const node=group('canopy');node.position.y=-.119;
    for(const [i,pos] of fruitPos.entries()){
      const [x,y,z]=pos,b=i<3?new Batch():crown,[X,Y,Z]=i<3?[0,0,0]:pos;
      const s=.042+(i%3)*.003;
      crown.rod(0x648728,[x*.59,y+.042,z*.64],[x,y+s*.89,z],.005,.003,5);
      b.ell([0xff9220,0xffac19,0xff7919][i%3],X,Y,Z,s*2,s*2.23,s*2,0,.58*i,0);
      b.ell(0x39772b,X,Y+s*1.036,Z,.034,.012,.031,0,0,0,0);
      b.ell(0xffdd67,X+s*.49,Y+s*.55,Z-s*.7,.011,.016,.01,0,.23,-.31,0);
      if(i<3){
        const fruit=b.finish('fruit'+i);fruit.position.set(x,y,z);node.add(fruit)
      }
    }
    node.add(crown.finish('branches'));out.add(pot.finish('pot'),node);return out
  }
  function radio(){
    const out=group('radio'),b=new Batch(),lights=new Batch(),needle=new Batch(),arch=new Batch();
    const frame=0x0d6868,trim=0x63bbb2,metal=0x97afab,leather=0x7a3922;
    b.slab(frame,0,-.044,0,.47,.328,.189,.038,.011);
    b.slab(trim,0,-.044,.004,.474,.332,.13,.041,.01);
    for(const s of [-1,1]){
      const front=s<0;
      b.slab(brass,0,-.044,s*.093,.46,.311,.013,.028,.005);
      b.slab(front?ivory:frame,0,-.044,s*.101,.449,.3,.012,.026,.004);
      b.panel(front?'fm':'am',0,-.044,s*.108,.41,.238,front?pi:0);
      // 网罩的黄铜外圈、徽牌和螺栓在箱体之外，刻度与孔眼在里层。
      const x=front?.092:-.09;
      b.band(front?0xeac082:bronze,x,-.044,s*.11,.095,.005,0,32);
      b.band(0xcfa461,x,-.044,s*.11,.024,.0025,0,16);
      for(const xs of [-1,1])for(const ys of [-1,1]){
        b.cyl(0x7a5833,xs*.204,-.044+ys*.127,s*.108,.006,.006,.004,8,pi/2);
        b.cube(0xe2bc82,xs*.204,-.044+ys*.127,s*.111,.007,.002,.001,0,0,.7)
      }
      b.cube(ink,s*.155,-.217,0,.078,.016,.108);
      b.cube(ink,s*.237,-.045,0,.003,.155,.077);
      for(let j=0;j<6;j++)b.cube(0x327e79,s*.239,-.104+j*.023,0,.005,.009,.072);
      b.cube(0x375153,s*.126,.128,.017,.057,.02,.06);
      b.cyl(brass,s*.126,.143,-.012,.014,.014,.011,10,pi/2);
      arch.rod(leather,[s*.125,0,0],[s*.125,.056,0],.015,.015,8)
    }
    arch.slab(leather,0,.059,0,.279,.041,.038,.019,.005);
    arch.cube(0x9f5032,0,.074,0,.225,.012,.04);
    for(let j=0;j<12;j++)arch.cube(brass,-.105+.019*j,.062,-.019,.01,.002,.002);
    const grip=arch.finish('handle');grip.position.set(0,.145,.018);
    b.cyl(ink,.198,.126,.023,.021,.021,.014,12);
    b.cyl(metal,.198,.147,.023,.008,.012,.046,8);
    b.ell(brass,.198,.173,.023,.021,.021,.021,0,0,0,0);
    b.cube(ink,0,.124,.006,.181,.006,.049);
    for(let i=0;i<6;i++)b.cube(i===0?0xe34425:ivory,-.071+i*.0285,.133,.003,.024,i===3?.009:.02,.038);
    for(const x of [-.065,-.146]){
      b.cyl(ink,x,-.114,-.119,.028,.031,.02,18,-pi/2);
      b.cyl(brass,x,-.114,-.131,.024,.027,.01,18,-pi/2);
      b.cyl(ivory,x,-.114,-.138,.02,.022,.005,18,-pi/2);
      b.cube(ink,x-.003,-.102,-.141,.003,.012,.002,0,0,.31)
    }
    b.cyl(0x63231c,-.029,.009,-.109,.007,.007,.006,10,-pi/2);
    lights.cyl(0xff552e,-.029,.009,-.114,.006,.006,.005,10,-pi/2);
    lights.cube(0xffc12f,-.107,-.025,-.11,.14,.006,.003);
    lights.cube(0xffca52,-.107,.024,-.11,.14,.004,.003);
    // 指示灯在手提时也可从顶部和背面看到。
    lights.cube(0xffab35,-.175,.121,-.011,.04,.009,.011);
    for(let j=0;j<4;j++)lights.cube(0x92ffab,.05+j*.028,.03,.111,.02,.006,.003);
    needle.cube(0xf72517,0,.003,-.111,.004,.066,.003);
    const cursor=needle.finish('tuner');cursor.position.x=-.113;
    const glow=new T.MeshBasicMaterial({vertexColors:true}),lit=lights.finish('onAir',glow);lit.visible=false;
    const notes=new Batch();
    for(const [x,y,c] of [[0,0,0xffdd63],[-.046,.012,0xffdd63],[-.101,-.033,0x76ffde]]){
      notes.ell(c,x,y,0,.029,.021,.012,0,0,-.39,0);
      notes.cube(c,x-.009,y+.024,0,.007,.05,.007)
    }
    notes.cube(0xffdd63,-.032,.052,0,.054,.013,.007,0,0,-.255);
    notes.cube(0x76ffde,-.098,.012,0,.026,.011,.007,0,0,-.3);
    const music=notes.finish('notes',glow);music.visible=false;
    out.add(b.finish('receiver'),grip,cursor,lit,music);return out
  }
  const builders={soda,box,melon,vase,plant,radio},models=Object.create(null),parts=new WeakMap();
  function make(kind){
    const key=kind==='empty'?'soda':kind;
    if(!Object.prototype.hasOwnProperty.call(builders,key))return null;
    materials();
    const obj=(models[key]??=builders[key]()).clone();
    if(kind==='empty'){obj.getObjectByName('cap').visible=false;obj.getObjectByName('cola').scale.y=.001}
    return obj
  }
  function find(obj){
    let p=parts.get(obj);if(p)return p;
    p=Object.create(null);obj.traverse(q=>{if(q.name)p[q.name]=q});
    if(p.canopy){
      p.fruit=[p.fruit0,p.fruit1,p.fruit2].map(node=>({node,home:node.position.clone(),at:null}))
    }
    parts.set(obj,p);return p
  }
  // 仅调整内部部件。相同的 time 可以重复调用，双机位和后视镜不会叠加位移。
  function pose(o,time,G){
    const obj=o?.obj||o;if(!obj?.isObject3D||o.dead||!obj.visible)return;
    const kind=o.kind||obj.name;if(kind==='box')return;
    const p=find(obj),clock=time||0,id=obj.id%31;
    const vx=o.v?.x||0,vy=o.v?.y||0,vz=o.v?.z||0;
    const x=Math.tanh((G?.ax||0)*.055-vx*.23),z=Math.tanh((G?.az||0)*.045-vz*.23);
    const bump=Math.min(1,(Math.abs(G?.speed||0)+Math.abs(vy)*7)*.048);
    const sway=sin(clock*3+id)*.014+bump*sin(clock*18+id)*.025;
    if(p.canopy){
      p.canopy.rotation.z=-.088*x+sway;p.canopy.rotation.x=.08*z+cos(clock*3.1+id)*.013;
      const fallen=Math.min(3,Math.max(0,o.bruised|0));
      for(let i=0;i<3;i++){
        const f=p.fruit[i],lost=i<fallen,n=f.node;
        if(!lost){f.at=null;n.visible=true;n.position.copy(f.home);continue}
        if(f.at==null)f.at=p.lastCount==null||i<p.lastCount?-Infinity:clock;
        const dt=clock-f.at;
        n.visible=dt>=0&&dt<.33;
        if(n.visible){
          n.position.copy(f.home);n.position.y+=dt*(.37-dt*6.8);
          n.position.x+=(i===1?.26:-.23)*dt;n.position.z-=dt*.19
        }
      }
      p.lastCount=fallen
    }else if(p.tuner){
      const on=!!o.onAir;
      p.onAir.visible=p.notes.visible=on;
      p.notes.position.set(-.095,.205+.022*sin(clock*5+id),-.09);
      p.notes.rotation.z=.18*sin(clock*5+id);
      p.tuner.position.x=-.113+(on?.017*sin(clock*2.8)+.005*sin(clock*9):0);
      p.handle.rotation.x=.086*z+.36*sway+(on?.022*sin(clock*15):0)
    }else if(p.foam){
      p.foam.rotation.z=-.14*x+.85*sway;
      p.foam.rotation.x=.13*z+.012*sin(clock*6+id);
      p.foam.rotation.y=clock*.49;
      p.foam.position.y=.467+.0015*sin(clock*5.6+id);
      // 拧盖、抛盖和饮用过渡由 pocket 控制，绝不抢占其动画。
      if(kind==='empty'&&G?.drink?.o!==o){p.cap.visible=p.cola.visible=false;p.cola.scale.y=.001}
    }else if(p.vine){
      p.vine.rotation.z=sway*2-.082*x;
      p.vine.rotation.x=.048*z
    }else if(p.tassel){
      p.tassel.rotation.z=.35*x+2.3*sway;
      p.tassel.rotation.x=.09*z+.22*sway
    }
  }
  return {make,pose}
})();
