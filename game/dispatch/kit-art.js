// 夜路快递 · 随车装备。主展示面朝局部 -Z，所有尺寸以米计。
const kitArt=(()=>{
  'use strict';
  const T=THREE,pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos,V=(...v)=>new T.Vector3(...v);
  const ink=0x172937,steel=0x9fbfca,gold=0xffb633,brass=0xc37b2d,red=0xe63624,mint=0x61cfb7,teal=0x126966,milk=0xfff4d7;
  const cells={
    foam:[0,0,768,384],ring:[0,384,1024,256],back:[0,640,512,224],photo:[512,640,280,338],
    lens:[768,0,256,256],mark:[768,256,128,128],bolt:[896,256,128,128],end:[792,640,224,224],
    plate:[0,864,304,128]
  };
  function artwork(){
    if(typeof document==='undefined')return null;
    const c=document.createElement('canvas');c.width=c.height=1024;
    const g=c.getContext('2d',{alpha:false});g.fillStyle='#fff';g.fillRect(0,0,1024,1024);
    const blue='#18374c',ivory='#fff8e3',sun='#ffb42e',scarlet='#e52d20',sea='#126b69';
    function area(id,draw){
      const [x,y,w,h]=cells[id];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore()
    }
    const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
    const ring=(c,x,y,r,t)=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.arc(x,y,r,0,tau);g.stroke()};
    function path(p){
      g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    }
    function poly(c,...p){path(p);g.closePath();g.fillStyle=c;g.fill()}
    function line(c,w,...p){path(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    function word(c,text,x,y,h,w){
      g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='900 '+h+'px "Microsoft YaHei",sans-serif';g.fillText(text,x,y,w)
    }
    function mail(x,y,r,c,bg){
      box(c,x-r,y-r*.65,2*r,1.3*r);line(bg,.15*r,x-r,y-.59*r,x,y+.13*r,x+r,y-.59*r)
    }
    area('foam',(w,h)=>{
      box(ivory,0,0,w,h);
      for(let i=-3;i<8;i++){
        const x=i*128;poly(sun,x,0,x+69,0,x+325,h,x+256,h)
      }
      for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=18){
        const a=x+(y%16?9:0);dot('#cc87194f',a,y,3);dot('#fffefb66',a,y-1,2.5)
      }
      for(let i=0;i<2;i++){
        const y=96+i*192;
        // 卷材展开后纵向每像素约为横向的五倍，压低印标保持字形易读。
        g.save();g.translate(w*.5,y);if(!i)g.rotate(pi);g.scale(1.1,.62);
        box(sea,-151,-30,302,60);box('#145252',-145,-27,290,54);
        poly(sun,-122,-20,-65,-20,-71,9,-94,22,-117,9);
        poly(sea,-97,-15,-81,-15,-92,-2,-80,-2,-102,15,-97,2,-108,2);
        g.scale(1.68,.8);word(ivory,'防 撞',22,0,46,110);g.restore()
      }
    });
    area('end',(w,h)=>{
      box('#f3dfad',0,0,w,h);
      for(let i=0;i<4;i++){
        const p=[],edge=[];
        for(let j=0;j<=90;j++){
          const a=tau*j/90,r=31+18*(i+j/90);
          p.push(112+r*cos(a),112+r*sin(a));edge.push(112+(r+4)*cos(a),112+(r+4)*sin(a))
        }
        line('#d19843',4,...p);line('#fff8d4',5,...edge)
      }
      ring('#ffbf40',112,112,107,8);dot('#c8823e',112,112,32);ring('#804026',112,112,27,3)
    });
    area('ring',(w,h)=>{
      box(scarlet,0,0,w,h);
      for(let i=0;i<4;i++){
        const x=128+i*256;
        box('#ba2816',x-54,0,108,h);box(ivory,x-49,0,98,h);
        for(const sign of [-1,1]){
          box('#ffb638',x+sign*40-3,0,6,h);
          for(let j=0;j<32;j++)box('#c28947',x+sign*33,8*j,2,4)
        }
        for(let j=0;j<12;j++)for(const y of [0,128])box('#ecaa8c',x+65+11*j,y,6,2)
      }
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
        g.save();g.translate(256+512*i,64+128*j);if(i!==j)g.rotate(pi);
        word(ivory,i?'S O S':'夜路救援',0,1,i?37:29,129);g.restore()
      }
      for(const x of [0,512,1024])for(const y of [64,192]){dot('#ab261b',x,y,26);mail(x,y,17,ivory,scarlet)}
    });
    area('lens',(w,h)=>{
      const f=g.createRadialGradient(113,120,12,128,128,128);
      for(const [s,c] of [[0,'#091023'],[.37,'#0a2239'],[.53,'#305376'],[.61,'#133249'],[.79,'#0c2234'],[.92,'#26869c'],[1,'#0e2433']])f.addColorStop(s,c);
      box(f,0,0,w,h);
      for(let i=0;i<6;i++){
        const a=i*tau/6;poly('#34607866',128+48*sin(a),128+48*cos(a),128+64*sin(a+.8),128+64*cos(a+.8),128+23*sin(a+.6),128+23*cos(a+.6))
      }
      dot('#90eedcba',79,70,28);dot('#d4fff8',107,92,9);dot('#b194fff0',169,196,9);
      ring('#51b4cf',128,128,106,2)
    });
    area('mark',()=>{dot(sea,64,64,94);ring(sun,64,64,56,7);mail(64,64,36,ivory,sea)});
    area('bolt',()=>{
      dot('#bb231e',64,64,96);ring('#ffd690',64,64,59,6);
      poly('#ffc648',66,14,101,14,72,56,101,56,39,116,54,72,27,72);
      poly(ivory,66,14,78,14,45,68,27,72)
    });
    area('plate',(w,h)=>{
      box(sea,0,0,w,h);box(sun,5,5,294,118);box(sea,10,10,284,108);mail(61,64,32,ivory,sea);
      word(ivory,'山 城',193,66,57,159)
    });
    area('back',(w,h)=>{
      box('#1f4948',0,0,w,h);box('#287470',5,5,w-10,h-10);
      box('#164441',23,24,466,176);box('#377b73',26,27,460,170);
      for(let i=0;i<13;i++)box('#205657',38+34*i,140,26,14);
      word('#ffe799','瞬  间   •   0 5',257,73,41,280);
      word(ivory,'N I G H T    P O S T',255,111,19,292);
      for(const x of [45,467])for(const y of [46,177])dot('#e8d193',x,y,6)
    });
    area('photo',(w,h)=>{
      box('#fff6dc',0,0,w,h);g.save();g.translate(15,15);g.beginPath();g.rect(0,0,250,255);g.clip();
      const sky=g.createLinearGradient(0,0,0,255);sky.addColorStop(0,'#173060');sky.addColorStop(.47,'#8d7ca8');sky.addColorStop(1,'#ffc278');
      box(sky,0,0,250,255);dot('#ffdfa2',187,55,28);
      for(let i=0;i<50;i++)dot('#fff0c3',i*71%251,i*37%103,i%6===1?1.4:.7);
      poly('#3e527d',0,105,30,70,88,127,134,79,181,118,210,98,250,139,250,255,0,255);
      poly('#263758',0,129,76,101,156,145,203,114,251,132,251,255,0,255);
      for(let i=0;i<11;i++){
        const x=i*25,y=140-21*cos(i*4);box('#203451',x,y,29,53);
        for(let j=0;j<6;j++)box(j%3===i%3?'#e77d43':'#ffd484',x+5+12*(j%2),y+5+10*(j>>1),5,5)
      }
      box('#20314a',0,177,250,80);poly('#495472',54,255,99,175,154,175,235,255);line(sun,4,124,180,132,255);
      box('#7c2627',62,184,100,45);box(scarlet,72,163,78,51);box('#87c1cf',78,169,66,21);
      box('#b83928',145,189,36,32);box('#8b3628',63,191,90,25);box('#f49950',62,218,116,6);
      for(const x of [77,138]){dot('#191f31',x,228,10);dot(ivory,x,205,7)}
      mail(109,206,13,ivory,scarlet);dot('#141c30',167,225,10);g.restore();
      word(sea,'山 城 夜 班',140,302,26,213)
    });
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }
  const material=()=>new T.MeshPhongMaterial({map:artwork(),flatShading:true,vertexColors:true,specular:0x404652,shininess:41,emissive:0x090a10});
  let paint,wire;
  const group=name=>{const g=new T.Group();g.name=name;return g};
  // 每个静态部分合并为一份几何，卷材和浮圈沿各自的曲面铺设图案。
  class Batch{
    constructor(){this.p=[];this.c=[];this.u=[]}
    push(geo,tint,x=0,y=0,z=0,rx=0,ry=0,rz=0,tex){
      const {position:p,uv:u}=geo.attributes,idx=geo.index,col=new T.Color(tint);
      const [sx,sy,w,h]=cells[tex]||[907,929,0,0];
      geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z);
      for(let i=0,n=idx?idx.count:p.count;i<n;i++){
        const k=idx?idx.getX(i):i;
        this.p.push(p.getX(k),p.getY(k),p.getZ(k));this.c.push(col.r,col.g,col.b);
        this.u.push((sx+1+(tex?(w-2)*u.getX(k):0))/1024,1-(sy+1+(tex?(h-2)*(1-u.getY(k)):0))/1024)
      }
    }
    block(c,x,y,z,w,h,d,...rot){this.push(new T.BoxGeometry(w,h,d),c,x,y,z,...rot)}
    slab(c,x,y,z,w,h,d,r,e){
      const a=w*.5-e,b=h*.5-e,s=new T.Shape();
      s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);
      s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
      const depth=d-2*e;
      const geo=new T.ExtrudeGeometry(s,{depth,steps:1,curveSegments:3,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:1});
      this.push(geo,c,x,y,z-.5*depth)
    }
    cyl(c,x,y,z,r,r2,h,n=16,rx=-pi*.5,ry=0,rz=0){
      this.push(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,rx,ry,rz)
    }
    tube(c,points,r,n,segments=5,closed=false){
      this.push(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p)),closed),n,r,segments,closed),c)
    }
    torus(c,x,y,z,r,d,k=5,n=20,...rot){this.push(new T.TorusGeometry(r,d,k,n),c,x,y,z,...rot)}
    oval(c,x,y,z,w,h,d,...rot){
      this.push(new T.IcosahedronGeometry(1,1).scale(w/2,h/2,d/2),c,x,y,z,...rot)
    }
    print(id,x,y,z,w,h,ry=pi,rx=0,rz=0){this.push(new T.PlaneGeometry(w,h),0xffffff,x,y,z,rx,ry,rz,id)}
    disk(id,x,y,z,r,ry=pi,rx=0,rz=0){
      this.push(new T.CircleGeometry(r,24),0xffffff,x,y,z,rx,ry,rz,id)
    }
    finish(name){
      const g=new T.BufferGeometry();
      for(const [key,arr,n] of [['position',this.p,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
      g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      const mesh=new T.Mesh(g,paint);mesh.name=name;return mesh
    }
  }
  function foam(){
    const b=new Batch(),root=group('foam');
    // 轴向横置，外层沿切线铺向底部的自由端。两端的卷芯贯通。
    const body=new T.PlaneGeometry(1,1,1,32),{position:p,uv}=body.attributes;
    for(let i=0;i<p.count;i++){
      const a=(uv.getY(i)-.25)*tau;
      p.setXYZ(i,(.5-uv.getX(i))*.341,.003+.139*sin(a),-.139*cos(a))
    }
    b.push(body,0xffffff,0,0,0,0,0,0,'foam');
    b.block(0xeab34e,0,-.136,-.074,.337,.018,.148);
    b.block(milk,0,-.141,-.075,.337,.008,.15);
    for(const side of [-1,1]){
      b.push(new T.RingGeometry(.036,.139,32),0xffffff,.171*side,.003,0,0,side*pi/2,0,'end');
      b.torus(0xfbd78a,.171*side,.003,0,.037,.004,4,20,0,pi/2);
      b.torus(0xffefbc,.169*side,.003,0,.137,.0028,5,32,0,pi/2);
      // 捆带有单独的浅色包边和搭扣。
      const x=.102*side;
      b.push(new T.CylinderGeometry(.141,.141,.023,32,1,true),teal,x,.003,0,0,0,-pi/2);
      for(const d of [-1,1])b.torus(0x83debd,x+.01*d,.0025,0,.141,.0015,4,32,0,pi/2);
      b.block(0x184e4b,x,.003,.1425,.031,.019,.015);
      b.block(ink,x,.119,-.082,.035,.012,.038,-.615);
      b.block(0xffcf74,x,.122,-.085,.022,.014,.02,-.615)
    }
    // 内壁朝向空心处。
    const core=new T.CylinderGeometry(.036,.036,.342,24,1,true);
    core.scale(-1,1,1);b.push(core,0x754127,0,.003,0,0,0,pi/2);
    root.add(b.finish('pad'));return root
  }
  function wrap(){
    const root=group('wrap'),b=new Batch();
    // 交叉弹性网保留大面积空隙。几何内外面均可见，套好后还可辨认货物。
    for(const s of [-1,1]){
      const y=.197*s;
      b.push(new T.CylinderGeometry(.209,.209,.025,32,1,true),gold,0,y);
      b.push(new T.CylinderGeometry(.209,.209,.012,32,1,true).scale(-1,1,1),brass,0,y);
      for(const d of [-1,1])b.torus(milk,0,y+.01*d,0,.207,.003,4,32,pi/2);
      b.block(teal,0,y,-.205,.06,.025,.006);
      b.block(brass,0,y,-.2085,.026,.017,.003);
      for(let i=0;i<10;i++){
        const points=[];
        for(let k=0;k<=10;k++){
          const a=(i+s*k/4)*tau/10;
          points.push([sin(a)*.202,(k/10-.5)*.392,cos(a)*.202])
        }
        b.tube(s>0?0xffc03f:0xfff0b2,points,.007,10,4)
      }
    }
    root.add(b.finish('net'));return root
  }
  function ring(){
    const b=new Batch(),root=group('ring');
    b.push(new T.TorusGeometry(.169,.06,14,64),0xffffff,0,0,0,0,0,0,'ring');
    const line=[];
    for(let i=0;i<64;i++){
      const a=i*tau/64,r=.236+.0075*cos(4*a);
      line.push([r*cos(a),r*sin(a),.012*sin(4*a)])
    }
    b.tube(0xf7c761,line,.0065,64,6,true);
    // 浮绳在四个白色反光段穿过帆布扣。
    for(let i=0;i<4;i++){
      const a=pi/4+i*pi/2;
      b.block(0x8c4527,.227*cos(a),.227*sin(a),0,.027,.031,.033,0,0,a);
      b.block(milk,.225*cos(a),.225*sin(a),0,.026,.021,.037,0,0,a);
      for(const d of [-1,1]){
        const u=a+d*.111;
        b.push(new T.TorusGeometry(.058,.002,4,12).rotateX(pi/2).rotateZ(u),0xffbe43,.169*cos(u),.169*sin(u),0)
      }
    }
    // 下缘的短系绳与锁扣不挡住伸手抓人的中孔。
    for(let i=0;i<3;i++){
      const pts=[];
      for(let j=0;j<16;j++){
        const a=j*tau/16;pts.push([cos(a)*(.063-i*.005),-.219+.016*sin(a)+i*.002,-.029-i*.007])
      }
      b.tube(i===1?0xda883d:0xffcb67,pts,.004,16,5,true)
    }
    b.block(ink,0,-.218,-.041,.023,.036,.029);
    b.block(gold,0,-.218,-.056,.014,.03,.004);
    root.add(b.finish('lifebuoy'));return root
  }
  // 弹簧采用固定匝数的圆截面钢丝。轴向展开时只改变螺距，线径保持不变。
  const turns=8,segs=turns*14,sides=6,coilStart=.132,rest=.18;
  const arc=Array.from({length:segs+1},(_,i)=>[cos(i*tau/14),sin(i*tau/14)]);
  const section=Array.from({length:sides},(_,j)=>[cos(j*tau/sides),sin(j*tau/sides)]);
  function wind(g,len){
    const p=g.attributes.position,n=g.attributes.normal;
    const radius=.051,omega=tau*turns*radius,hyp=Math.hypot(len,omega),f=len/hyp,d=omega/hyp;
    for(let i=0;i<=segs;i++){
      const [x,y]=arc[i],z=coilStart-len*i/segs;
      for(let j=0;j<sides;j++){
        const [v,w]=section[j],a=x*v+y*f*w,b=y*v-x*f*w,c=-d*w,k=i*sides+j;
        n.setXYZ(k,a,b,c);p.setXYZ(k,radius*x+.00475*a,.035+radius*y+.00475*b,z+.00475*c)
      }
    }
    p.needsUpdate=n.needsUpdate=true;
    g.boundingBox.min.set(-.056,-.021,coilStart-len-.005);
    g.boundingBox.max.set(.056,.091,coilStart+.005);
    g.boundingBox.getBoundingSphere(g.boundingSphere);
  }
  function spring(){
    const g=new T.BufferGeometry(),idx=[];
    for(const key of ['position','normal']){
      const a=new T.BufferAttribute(new Float32Array((segs+1)*sides*3),3);
      a.setUsage(T.DynamicDrawUsage);g.setAttribute(key,a)
    }
    for(let i=0;i<segs;i++)for(let j=0;j<sides;j++){
      const u=i*sides+j,v=i*sides+(j+1)%sides;
      idx.push(u,v,v+sides,u,v+sides,u+sides)
    }
    g.setIndex(idx);g.boundingSphere=new T.Sphere();g.boundingBox=new T.Box3();
    wind(g,rest);
    if(!wire)wire=new T.MeshPhongMaterial({color:0xb7d7e1,flatShading:true,specular:0xaacbe1,shininess:40,emissive:0x242e3a});
    const mesh=new T.Mesh(g,wire);mesh.name='spring';return mesh
  }
  function punch(){
    const root=group('punch'),b=new Batch(),f=new Batch();
    // 握把、护弓、扳机、尾端安全钮和金属底座均固定。
    b.slab(ink,0,-.047,.196,.079,.186,.079,.009,.005);
    for(let i=0;i<5;i++)b.block(0x3b5359,0,-.123+i*.019,.197,.083,.009,.08);
    b.tube(brass,[[0,-.085,.168],[0,-.084,.115],[0,-.074,.094],[0,-.034,.089],[0,-.009,.145]],.008,9,6);
    b.tube(red,[[0,-.013,.138],[0,-.045,.135],[0,-.056,.125]],.012,6,6);
    b.cyl(teal,0,.035,.188,.072,.066,.084,20);
    b.cyl(ink,0,.035,.233,.058,.055,.016,18);
    b.cyl(red,0,.035,.246,.029,.032,.008,16);
    b.cyl(gold,0,.035,.148,.081,.08,.02,20);
    b.cyl(ink,0,.035,.136,.069,.069,.011,20);
    b.cyl(steel,0,.035,.128,.058,.06,.01,20);
    for(const s of [-1,1]){
      b.cyl(brass,.07*s,.035,.191,.025,.025,.009,12,0,0,-s*pi/2);
      b.cyl(milk,.076*s,.035,.191,.017,.017,.005,10,0,0,-s*pi/2);
      b.block(ink,.08*s,.035,.191,.004,.005,.02,.45)
    }
    // 前拳一整组沿 -Z 弹出，连接件和腕带也随手套移动。
    f.cyl(ink,0,.035,-.056,.076,.068,.022,20);
    f.cyl(gold,0,.035,-.077,.084,.078,.039,20);
    f.cyl(0x9d2427,0,.035,-.095,.091,.085,.016,20);
    f.cyl(0x8e2521,0,.035,-.106,.087,.085,.018,20);
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      f.block(ink,.081*cos(a),.035+.081*sin(a),-.076,.008,.016,.024,.45,0,a)
    }
    // 手指、拇指和掌缝分开塑形。拳面中心略平，给闪电徽章留下实面。
    f.slab(0xe33021,-.015,.034,-.171,.24,.202,.153,.045,.029);
    f.oval(0xba241f,.072,-.007,-.153,.115,.118,.108,.58,.12,-.52);
    f.oval(0xf34128,.083,-.001,-.16,.103,.108,.11,.48,.22,-.5);
    f.tube(0x96202a,[[.087,.033,-.199],[.096,.035,-.183],[.109,.028,-.156],[.105,.002,-.117],[.082,-.031,-.12]],.0036,9);
    f.tube(0x941c24,[[-.118,.075,-.131],[-.097,.113,-.129],[-.06,.132,-.132],[.029,.133,-.134],[.081,.112,-.136],[.097,.08,-.136]],.0035,13);
    f.tube(0xff8961,[[-.074,.119,-.22],[-.047,.124,-.229],[-.006,.124,-.229]],.0036,6);
    f.disk('bolt',-.008,.036,-.25,.062);
    for(let i=0;i<6;i++)f.block(0xffc291,-.072+i*.024,.135,-.157,.011,.0025,.004);
    // 轴心伸缩导杆细于弹簧，起止点始终接到弹簧两端。
    const pin=new Batch();pin.cyl(0x365968,0,0,-.5,.013,.016,1,8);
    const rod=pin.finish('pin');rod.position.set(0,.035,coilStart);rod.scale.z=rest;
    root.add(b.finish('grip'),f.finish('glove'),spring(),rod);return root
  }
  const slot=-.099,slotZ=-.049,cardLength=.174,angle=.393;
  function camera(){
    const root=group('camera'),b=new Batch(),card=new Batch();
    b.slab(teal,0,0,.029,.349,.26,.119,.025,.009);
    b.slab(mint,0,.007,.004,.35,.245,.106,.026,.009);
    b.slab(0x286159,0,-.097,.012,.335,.064,.123,.018,.005);
    b.slab(0xffebbd,0,.083,.003,.348,.088,.109,.018,.004);
    b.slab(mint,0,.075,.002,.347,.087,.111,.019,.005);
    // 前壳的邮政黄条、双色滚边及出片仓。
    b.block(gold,.01,.02,-.054,.039,.193,.003);
    b.block(red,-.015,.02,-.054,.007,.193,.003);
    b.block(teal,.035,.02,-.054,.007,.193,.003);
    b.block(ink,0,slot,-.051,.247,.019,.007);
    b.block(0x0a1b24,0,slot,-.055,.222,.011,.005);
    b.block(steel,0,slot+.011,-.054,.229,.004,.003);
    b.block(0x9adbc4,0,slot-.012,-.054,.23,.005,.003);
    // 镜筒、变焦齿、光圈、多层反光玻璃。
    b.cyl(teal,0,-.009,-.06,.073,.084,.02,32);
    b.cyl(ink,0,-.009,-.074,.066,.069,.02,32);
    for(let i=0;i<22;i++){
      const a=tau*i/22;
      b.block(0x425563,.067*cos(a),-.009+.067*sin(a),-.078,.004,.004,.012,0,0,a)
    }
    b.cyl(steel,0,-.009,-.084,.057,.061,.008,32);
    b.cyl(ink,0,-.009,-.09,.052,.055,.007,32);
    b.torus(0x558b93,0,-.009,-.092,.046,.003,5,32);
    b.disk('lens',0,-.009,-.095,.0438);
    // 左上取景窗和右上带分段透镜的闪光灯。
    b.slab(teal,.106,.075,-.056,.081,.057,.013,.009,.003);
    b.slab(ink,.106,.075,-.062,.069,.048,.009,.008,.002);
    b.slab(0x2c5175,.106,.075,-.067,.051,.032,.005,.005,.001);
    b.block(0xb4f0eb,.117,.081,-.07,.014,.006,.003,0,0,-.38);
    b.slab(teal,-.099,.074,-.056,.107,.052,.014,.009,.004);
    b.slab(milk,-.099,.074,-.063,.095,.042,.007,.006,.002);
    for(let i=0;i<10;i++){
      b.block(i%2?0xd7e9dd:0xfffcee,-.137+i*.0085,.074,-.067,.004,.033,.002)
    }
    b.cyl(ink,-.115,.003,-.056,.027,.031,.012,18);
    b.cyl(0xff522c,-.115,.003,-.065,.022,.024,.011,18);
    b.cyl(0xfacf42,-.114,.004,-.072,.014,.016,.004,16);
    b.print('plate',.116,-.007,-.051,.074,.031);
    b.cyl(0x1f675e,.126,-.048,-.05,.009,.009,.006,10);
    b.cyl(red,.126,-.048,-.054,.005,.005,.004,10);
    // 背板、计数窗、拇指轮。
    b.slab(ink,.103,.079,.089,.083,.055,.01,.007,.003);
    b.slab(0x4e7d88,.103,.079,.094,.062,.04,.002,.004,.0006);
    b.slab(teal,0,-.023,.089,.304,.144,.009,.012,.002);
    b.print('back',0,-.023,.094,.285,.126,0);
    b.cyl(ink,-.112,.077,.089,.025,.025,.01,16,pi/2);
    b.disk('mark',-.112,.077,.095,.022,0);
    b.block(gold,-.045,.078,.089,.054,.017,.006);
    for(let i=0;i<6;i++)b.block(brass,-.066+.008*i,.077,.094,.002,.012,.002);
    card.block(0xfff3d5,0,0,0,.147,cardLength,.0018);
    card.print('photo',0,0,-.001,.145,.172);
    const inst=card.finish('print');inst.rotation.x=angle;inst.visible=false;
    feed(inst,0);root.add(b.finish('cameraShell'),inst);return root
  }
  function feed(card,value){
    // 整张相纸从暗仓穿过出片口，保持边框与图像比例。
    const center=(.5-value)*cardLength;
    card.position.set(0,slot+center*cos(angle),slotZ+center*sin(angle));
    card.visible=value>.001
  }
  const makers={foam,wrap,ring,punch,camera},models=Object.create(null),state=new WeakMap();
  function make(kind){
    if(!Object.prototype.hasOwnProperty.call(makers,kind))return null;
    if(!paint)paint=material();
    const obj=(models[kind]??=makers[kind]()).clone();
    return obj
  }
  const clamp=(v,hi=1)=>Math.max(0,Math.min(hi,Number(v)||0));
  function pose(o,time){
    const obj=o?.obj||o;
    if(!obj?.isObject3D||o.dead)return;
    let s=state.get(obj);
    if(!s){
      const glove=obj.getObjectByName('glove'),card=obj.getObjectByName('print');
      s={glove,card,rod:obj.getObjectByName('pin'),spring:obj.getObjectByName('spring'),len:rest};
      state.set(obj,s)
    }
    if(s.card)feed(s.card,clamp(o.print));
    if(!s.glove||!s.spring||!s.rod)return;
    const reach=clamp(o.extend,3.7)-.1*clamp(o.power);
    const len=rest+reach;
    if(s.len===len)return;
    // 只有第一回蓄力时才复制可变的线圈缓冲区，其他零件一直共用。
    if(!s.own){
      s.spring.geometry=s.spring.geometry.clone();
      for(const key of ['position','normal'])s.spring.geometry.attributes[key].setUsage(T.DynamicDrawUsage);
      s.own=true
    }
    wind(s.spring.geometry,len);s.rod.scale.z=len;s.glove.position.z=-reach;s.len=len
  }
  // 一台相机共享一张本地相纸纹理，货架模型仍沿用印刷图案。
  const photos=new WeakMap();
  function expose(o,src){
    let f=photos.get(o.obj);
    if(!f){
      const c=document.createElement('canvas');c.width=336;c.height=224;
      const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
      const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false});
      const monitor=new T.Mesh(new T.PlaneGeometry(.187,.124),mat);
      monitor.position.set(-.025,-.023,.0949);
      const paper=new T.Mesh(new T.PlaneGeometry(.132,.088),mat);
      paper.position.set(0,.022,.00156);
      const out=paper.clone();out.position.z=-.00156;out.rotation.y=pi;
      const card=o.obj.getObjectByName('print');
      card.add(paper,out);o.obj.add(monitor);
      f={c,texture,mat,paper,monitor};photos.set(o.obj,f)
    }
    const ctx=f.c.getContext('2d'),s=Math.min(f.c.width/src.width,f.c.height/src.height),w=src.width*s,h=src.height*s;
    ctx.fillStyle='#102938';ctx.fillRect(0,0,f.c.width,f.c.height);
    ctx.drawImage(src,(f.c.width-w)*.5,(f.c.height-h)*.5,w,h);f.texture.needsUpdate=true;f.monitor.visible=true
  }
  function screenOff(o){const f=photos.get(o.obj);if(f)f.monitor.visible=false}
  function dispose(o){
    const st=state.get(o.obj);if(st?.own)st.spring.geometry.dispose();
    const f=photos.get(o.obj);if(f){f.paper.geometry.dispose();f.monitor.geometry.dispose();f.mat.dispose();f.texture.dispose();photos.delete(o.obj)}
    state.delete(o.obj)
  }
  return {make,pose,dispose,expose,screenOff}
})();
