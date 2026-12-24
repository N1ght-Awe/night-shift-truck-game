// 中途站客座与易碎托运品。坐垫中心为局部原点，正脸朝 -Z。
// 外层位置、速度及碰撞均由支线控制；这里只修改挂在外层之下的关节。
const guestArt=(()=>{
 const T=THREE,{sin,cos,sqrt,abs,max,min,PI}=Math,up=new T.Vector3(0,1,0);
 const models=new WeakMap(),v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const sat=x=>max(0,min(1,x||0)),mix=(a,b,k)=>a+(b-a)*k;
 const smooth=x=>sat(x)**2*(3-2*sat(x)),tau=PI*2;
 const ink=0x2d2031,pearl=0xfff4d4,snow=0xfffef5,butter=0xffdb69,scarlet=0xe64732;
 const gold=0xf4a831,bronze=0xa95a25,pink=0xff8a85,sea=0x1d4b5d,dusk=0x26355a;
 function joint(parent,x=0,y=0,z=0){
   const n=new T.Group();parent.add(n);n.position.set(x,y,z);return n
 }
 function link(node,a,b){
   const d=b.clone().sub(a);
   node.position.lerpVectors(a,b,.5);
   node.scale.y=max(.0001,d.length());
   node.quaternion.setFromUnitVectors(up,d.normalize())
 }
 // 仅保留单位形状的三角形坐标。一个活动关节上的所有色块烘成一次绘制。
 function vertices(g){
   const triangles=g.index?g.toNonIndexed():g;
   const points=triangles.attributes.position.array.slice();
   if(triangles!==g)triangles.dispose();
   g.dispose();return points
 }
 const primitive={
   round:vertices(new T.SphereGeometry(1,10,7)),
   big:vertices(new T.SphereGeometry(1,18,12)),
   dot:vertices(new T.SphereGeometry(1,7,5)),
   box:vertices(new T.BoxGeometry(1,1,1)),
   pipe:vertices(new T.CylinderGeometry(1,1,1,8)),
   plate:vertices(new T.CylinderGeometry(1,1,1,18)),
   loop:vertices(new T.TorusGeometry(1,.12,6,20))
 };
 function shop(s){
   const batches=new Map(),palette=new Map();
   function batch(parent,color){
     let b=batches.get(parent);
     if(!b){b={xyz:[],rgb:[]};batches.set(parent,b)}
     if(!palette.has(color))palette.set(color,new T.Color(color));
     return [b,palette.get(color)]
   }
   function emit(b,col,p){
     b.xyz.push(p.x,p.y,p.z);b.rgb.push(col.r,col.g,col.b)
   }
   function part(parent,kind,col,x,y,z,a,b,c,rx=0,ry=0,rz=0){
     const [data,color]=batch(parent,col),raw=primitive[kind];
     const q=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
     const pos=v(x,y,z),pt=v();
     for(let i=0;i<raw.length;i+=3){
       pt.set(raw[i]*a,raw[i+1]*b,raw[i+2]*c).applyQuaternion(q).add(pos);
       emit(data,color,pt)
     }
   }
   const oval=(p,c,...a)=>part(p,'round',c,...a);
   const dot=(p,c,...a)=>part(p,'dot',c,...a);
   const big=(p,c,...a)=>part(p,'big',c,...a);
   const box=(p,c,...a)=>part(p,'box',c,...a);
   const plate=(p,c,...a)=>part(p,'plate',c,...a);
   const ring=(p,c,...a)=>part(p,'loop',c,...a);
   function rod(p,col,r,a,b){
     const start=v(...a),end=v(...b),pt=start.clone().lerp(end,.5),d=end.sub(start);
     const dist=d.length();if(dist<1e-5)return;
     part(p,'pipe',col,pt.x,pt.y,pt.z,r,dist,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
   }
   function stroke(p,col,r,...xy){
     for(let n=1;n<xy.length;n++)rod(p,col,r,xy[n-1],xy[n])
   }
   function fan(p,col,center,pts){
     const [data,color]=batch(p,col);
     for(let i=0;i<pts.length;i++){
       emit(data,color,v(...center));
       emit(data,color,v(...pts[i]));
       emit(data,color,v(...pts[(i+1)%pts.length]))
     }
   }
   function star(p,col,x,y,z,r,n=5){
     const outline=[];
     for(let k=0;k<2*n;k++){
       const q=k*PI/n,d=k%2?r*.47:r;outline.push([x+d*sin(q),y+d*cos(q),z])
     }
     fan(p,col,[x,y,z-r*.22],outline)
   }
   function flower(p,x,y,z,r,petal,core){
     for(let i=0;i<5;i++)dot(p,petal,x+sin(tau*i/5)*r*.59,y+cos(tau*i/5)*r*.59,z,r*.461,r*.41,r*.225);
     dot(p,core,x,y,z-r*.187,r*.32,r*.32,r*.23)
   }
   function finish(){
     s.paint=new T.MeshStandardMaterial({
       vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:s.glaze?.284:s.wood?.84:.667,
       metalness:s.glaze?.076:.018,emissive:0x160e0c,emissiveIntensity:.24
     });
     s.geometries=[];
     for(const [p,b] of batches){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3));
       g.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
       g.computeVertexNormals();g.computeBoundingSphere();
       p.add(new T.Mesh(g,s.paint));s.geometries.push(g)
     }
   }
   return {oval,big,dot,box,plate,ring,rod,stroke,fan,star,flower,finish}
 }
 function passenger(s,a){
   const {oval,dot,big,box,plate,ring,rod,stroke,fan,star}=a;
   const starry=s.stars;
   const green=starry?0x83dbb2:0xa8d966,shade=starry?0x37a993:0x6da93e,pale=starry?0xc9f6c3:0xe0f59d;
   const coat=starry?0x6851b5:0xe95739,hem=starry?0x3c306b:0xaa352a,cloth=starry?0x2b386a:0x174c5b;
   const scarf=starry?0x53cdd6:0xffb630,strap=starry?0x433556:0x773e23,trim=starry?0x9185db:0xe69a47;
   const root=s.root,body=s.body=joint(root,0,.107,0),head=s.head=joint(body,0,.421,-.006);
   s.ears=[];s.legs=[];s.arms=[];s.eyes=[];s.brows=[];
   // 膝盖和脚各自成组，脚跟与坐垫底面平齐，衣角盖住腿根。
   oval(root,cloth,0,.077,.008,.158,.075,.122);
   for(const side of [-1,1]){
     const boot=joint(root,side*.089,.095,-.073);s.legs.push(boot);
     oval(boot,cloth,0,.002,-.034,.079,.072,.103);
     oval(boot,scarf,0,-.011,-.097,.055,.057,.063);
     oval(boot,ink,0,-.046,-.155,.071,.05,.085);
     oval(boot,strap,0,-.023,-.155,.072,.061,.084);
     oval(boot,trim,0,-.016,-.213,.058,.038,.026);
     for(const x of [-.017,.017])box(boot,pearl,x,.025,-.183,.013,.008,.036,-.34,0,.26)
   }
   oval(body,hem,0,.078,.01,.173,.099,.134);
   big(body,coat,0,.139,0,.17,.168,.132);
   oval(body,cloth,0,.176,.102,.162,.159,.068);
   box(body,scarf,0,.137,-.127,.014,.144,.011);
   for(let n=0;n<3;n++)dot(body,butter,.013,.106+.034*n,-.133,.009,.009,.006);
   // 大耳外轮廓是一片厚实的叶形，前后两层与内耳共用一处旋转中心。
   big(head,green,0,.002,.002,.181,.161,.155);
   oval(head,pale,0,-.05,-.119,.123,.076,.047);
   for(const side of [-1,1]){
     const ear=joint(head,side*.137,.013,.013);s.ears.push(ear);
     const outline=[[0,.045,0],[side*.073,.079,.006],[side*.131,.094,.019],
       [side*.125,.049,.012],[side*.098,-.003,0],[side*.059,-.046,0],[side*.017,-.052,.003]];
     fan(ear,green,[side*.054,.028,-.048],outline);
     fan(ear,shade,[side*.054,.028,.029],outline);
     fan(ear,starry?0xe3bfac:0xffbd84,[side*.071,.027,-.049],[
       [side*.023,.032,-.033],[side*.108,.069,-.011],[side*.081,.012,-.03],[side*.045,-.023,-.028]
     ]);
     if(side===(starry?1:-1))ring(ear,gold,side*.074,-.036,-.007,.014,.021,.016);
     const eye=joint(head,side*.071,.001,-.14);s.eyes.push(eye);
     oval(eye,pearl,0,0,0,.042,.048,.018);
     oval(eye,ink,-side*.005,.001,-.013,.032,.04,.014);
     dot(eye,starry?0x593a78:0x5a4928,-side*.005,-.013,-.023,.024,.019,.007);
     dot(eye,snow,-.011,.016,-.028,.01,.011,.005);
     dot(eye,butter,.008,-.012,-.03,.004,.004,.003);
     const brow=joint(head,side*.076,.061,-.126);s.brows.push(brow);
     rod(brow,cloth,.007,[-.021,0,-.007],[.021,.006,.004]);
     oval(head,0xff997b,side*.111,-.047,-.121,.027,.014,.009,0,-side*.52);
     for(const n of [0,1])dot(head,shade,side*(.09+.011*n),-.065+.003*n,-.145+.006*n,.004,.004,.004);
     stroke(head,shade,.005,[side*.029,-.084,-.157],[side*.05,-.076,-.149],[side*.057,-.067,-.145])
   }
   s.closed=joint(head);
   for(const side of [-1,1])stroke(s.closed,ink,.007,[side*.043,-.007,-.156],[side*.071,.012,-.15],[side*.099,-.007,-.137]);
   dot(head,shade,0,-.039,-.166,.017,.01,.009);
   s.smile=joint(head,0,-.078,-.164);
   oval(s.smile,ink,0,0,0,.041,.023,.008);
   oval(s.smile,pink,0,-.009,-.006,.025,.012,.005);
   box(s.smile,snow,-.011,.012,-.009,.014,.009,.006);
   s.gasp=joint(head,0,-.079,-.163);
   oval(s.gasp,ink,0,0,0,.026,.032,.008);oval(s.gasp,pink,0,-.017,-.006,.014,.009,.004);
   // 围巾与帽子单独随风，桥头客捂着票袋，观星客胸前垂着双筒望远镜。
   oval(body,scarf,0,.265,-.006,.18,.051,.143);
   oval(body,starry?0x8beeea:butter,0,.249,-.005,.169,.029,.141);
   s.tassel=joint(body,.136,.249,.014);
   box(s.tassel,scarf,.035,-.057,.012,.079,.126,.037,.07,0,.31);
   for(const d of [0,.017])box(s.tassel,pearl,.05,-.091-d,-.01,.076,.008,.013,.07,0,.31);
   for(let k=0;k<5;k++)rod(s.tassel,scarf,.006,[.023+.016*k,-.107+.004*k,0],[.036+.016*k,-.14+.004*k,.003]);
   const hat=s.hat=joint(head,0,.095,-.002);
   if(starry){
     oval(hat,cloth,0,.043,.006,.176,.113,.159);
     oval(hat,coat,0,.017,0,.185,.041,.168);
     oval(hat,0x8f86ea,0,.036,0,.18,.022,.163);
     for(const side of [-1,1]){
       star(hat,butter,side*.094,.043,-.143,.019,4);
       star(hat,pearl,side*.041,.072,-.148,.012,4)
     }
     star(hat,butter,0,.018,-.177,.046);
     dot(hat,pearl,0,.018,-.191,.009,.009,.005);
     s.pom=joint(hat,.035,.135,.011);
     oval(s.pom,scarf,.018,.031,0,.051,.049,.049);
     dot(s.pom,pearl,.003,.044,-.03,.016,.015,.016);
     for(const side of [-1,1])rod(body,strap,.008,[side*.118,.249,-.094],[side*.068,.148,-.153]);
     const lens=s.prop=joint(body,0,.143,-.151);
     box(lens,bronze,0,0,0,.134,.026,.044);
     for(const side of [-1,1]){
       const tube=joint(lens,side*.05,0,0);tube.rotation.x=-.32;
       plate(tube,ink,0,0,0,.041,.117,.041,PI/2);
       plate(tube,gold,0,0,-.043,.044,.018,.044,PI/2);
       plate(tube,0x1a657e,0,0,-.062,.034,.014,.034,PI/2);
       dot(tube,0x78f9f0,-.009,.009,-.071,.013,.009,.005);
       dot(tube,snow,.009,-.009,-.071,.005,.004,.005)
     }
   }else{
     oval(hat,cloth,0,.057,.004,.179,.093,.158);
     oval(hat,scarlet,0,.026,-.013,.184,.037,.16);
     oval(hat,sea,0,.002,-.117,.156,.018,.096,.058);
     oval(hat,gold,0,-.003,-.137,.145,.008,.078,.058);
     box(hat,bronze,0,.056,-.161,.087,.054,.01);
     box(hat,butter,0,.057,-.168,.074,.044,.009);
     stroke(hat,scarlet,.005,[-.024,.066,-.178],[0,.048,-.178],[.024,.066,-.178]);
     rod(body,strap,.017,[-.125,.222,-.094],[.105,.068,-.148]);
     const bag=s.prop=joint(body,.053,.106,-.136);
     box(bag,strap,0,-.007,0,.163,.096,.058);
     box(bag,0xc27631,0,.011,-.029,.169,.055,.022);
     box(bag,butter,0,-.009,-.045,.03,.027,.008);
     box(bag,bronze,0,-.01,-.05,.018,.011,.005);
     const ticket=joint(bag,-.033,.065,-.016);ticket.rotation.z=.19;
     box(ticket,pearl,0,0,0,.086,.068,.01);
     box(ticket,scarlet,0,.026,-.007,.083,.009,.005);
     for(const y of [.01,-.004])box(ticket,cloth,-.009,y,-.007,.042,.005,.003);
     for(let n=0;n<4;n++)dot(ticket,bronze,.023,.014-.01*n,-.009,.0022,.0022,.002)
   }
   for(const side of [-1,1]){
     const upper=joint(body),fore=joint(body),palm=joint(body);
     oval(upper,hem,0,0,0,.048,.56,.048);
     oval(fore,coat,0,0,0,.043,.57,.043);
     plate(fore,scarf,0,.347,0,.044,.153,.044);
     oval(palm,green,0,.004,0,.041,.042,.034);
     oval(palm,pale,0,.005,-.024,.023,.025,.012);
     for(let n=-1;n<=1;n++)dot(palm,green,n*.022,.038-.005*abs(n),0,.014,.028,.015,0,0,-n*.19);
     dot(palm,green,-side*.034,.011,-.006,.019,.025,.019,0,0,side*.7);
     s.arms.push({upper,fore,palm,side,shoulder:v(side*.122,.201,0)})
   }
 }
 function lucky(s,a){
   const {oval,big,dot,box,plate,ring,rod,stroke,fan,flower}=a;
   const wood=s.wood,base=wood?0xd6934f:0xfff8e3,light=wood?0xf5c577:0xfffef3;
   const edge=wood?0x8c4524:0x2863a9,tint=wood?0x542a22:0x142b5b;
   const earIn=wood?0x9a4e29:0xf58274,collar=wood?0x267868:scarlet;
   const body=s.body=joint(s.root,0,.069,.006),head=s.head=joint(body,0,.448,-.012);
   s.raise=wood?-1:1;s.cracks=[[],[],[]];s.ears=[];s.cheeks=[];s.eyes=[];
   // 底托、后爪和拢在体侧的尾巴，能从车厢后方辨认两种材质。
   oval(s.root,wood?0x713b20:0xb63327,0,.038,.007,.239,.041,.184);
   oval(s.root,wood?0xa3622c:0xee503b,0,.056,.006,.236,.036,.181);
   ring(s.root,gold,0,.048,.008,.226,.176,.127,PI/2);
   big(body,base,0,.167,0,.198,.184,.151);
   for(const side of [-1,1]){
     oval(body,light,side*.114,.055,-.105,.087,.057,.082);
     for(let n=-1;n<=1;n++)dot(body,wood?0xe3a253:0xf7c280,side*.114+n*.031,.045,-.18+.005*abs(n),.014,.015,.007)
   }
   const tail=s.tail=joint(body,-s.raise*.128,.092,.047);
   oval(tail,edge,-s.raise*.04,.073,.047,.046,.126,.045,0,0,s.raise*.37);
   oval(tail,base,-s.raise*.05,.163,.057,.042,.065,.043,0,0,-s.raise*.42);
   dot(tail,edge,-s.raise*.024,.2,.057,.037,.04,.037);
   // 裂缝与雕刻线使用椭球表面高度，头一歪细线仍贴在釉面上。
   const radii=[.217,.189,.181],torso=[.198,.184,.151];
   const surface=(dims,x,y,pad=0)=>-dims[2]*sqrt(max(.02,1-(x/dims[0])**2-(y/dims[1])**2))-pad;
   function outline(p,dims,col,r,path,offset=0){
     const pts=[];
     for(let k=0;k<path.length-1;k++){
       const [x,y]=path[k],[a,b]=path[k+1],n=Math.ceil(Math.hypot(a-x,b-y)/.021);
       for(let j=0;j<n;j++){
         const u=j/n,X=mix(x,a,u),Y=mix(y,b,u);
         pts.push([X,Y+offset,surface(dims,X,Y,.001)])
       }
     }
     const [x,y]=path.at(-1);pts.push([x,y+offset,surface(dims,x,y,.001)]);
     stroke(p,col,r,...pts)
   }
   function crack(n,points,chest=false){
     const flaw=joint(chest?body:head);s.cracks[n].push(flaw);flaw.visible=false;
     const dims=chest?torso:radii,y=chest?.167:0;
     outline(flaw,dims,wood?0x562512:0x4b3030,.0037+.0003*n,points,y);
     if(n>0)outline(flaw,dims,wood?0xffcb74:0xe5973b,.0019,points.map(([x,y])=>[x-.004,y+.002]),y)
   }
   big(head,base,0,0,0,...radii);
   for(const side of [-1,1]){
     const ear=joint(head,.124*side,.108,.001);s.ears.push(ear);
     const contour=[[-.092*side,-.023,0],[-.065*side,.038,-.008],[.034*side,.173,.011],
       [.057*side,.161,.002],[.084*side,.016,.004],[.056*side,-.051,.002]];
     fan(ear,base,[.008*side,.067,-.091],contour);
     fan(ear,wood?edge:0xf4b259,[.006*side,.057,.061],contour);
     fan(ear,earIn,[.009*side,.072,-.096],[
       [-.051*side,.034,-.047],[.034*side,.143,-.03],[.05*side,.028,-.052]
     ]);
     stroke(ear,wood?light:gold,.005,[side*.042,.14,-.029],[side*.059,.048,-.028],[side*.05,.022,-.043]);
     const eye=joint(head,side*.082,.005,-.17);s.eyes.push(eye);
     eye.rotation.y=-side*.335;
     oval(eye,tint,0,0,0,.022,.03,.007);
     dot(eye,light,-.004,.009,-.007,.007,.008,.004);
     outline(head,radii,edge,.005,[[side*.059,.045],[side*.079,.051],[side*.104,.044]]);
     const cheek=joint(head,side*.048,-.055,-.171);s.cheeks.push(cheek);
     oval(cheek,light,0,0,0,.054,.044,.023);
     for(const k of [-1,0,1]){
       stroke(cheek,wood?0x753619:0xb36031,.003,
         [side*.029,-.009+.012*k,-.019],[side*.092,-.012+.023*k,.016],[side*.129,-.014+.031*k,.055])
     }
     dot(head,wood?0xbf6637:0xff998b,side*.129,-.041,-.146,.027,.018,.011,0,-side*.4);
     if(!wood)flower(head,side*.162,.06,-.108,.022,edge,butter);
     for(let n=0;n<3;n++){
       const x=.093+.029*n,y=.125-.022*n;
       outline(head,radii,wood?0xab5a2b:0xa0bfe3,.0038,[
         [side*(x-.024),y-.004],[side*x,y+.007],[side*(x+.019),y-.011]
       ])
     }
   }
   s.closed=joint(head);
   for(const side of [-1,1])outline(s.closed,radii,tint,.007,
     [[side*.043,-.003],[side*.063,.011],[side*.088,.016],[side*.117,-.002]]);
   fan(head,wood?0x58251c:scarlet,[0,-.038,-.206],[[-.023,-.025,-.196],[.023,-.025,-.196],[0,-.048,-.205]]);
   for(const side of [-1,1])stroke(head,tint,.004,[0,-.046,-.201],[side*.014,-.063,-.199],[side*.031,-.064,-.197],[side*.046,-.055,-.197]);
   oval(head,earIn,0,-.079,-.193,.016,.014,.005);
   if(wood){
     for(let n=-2;n<=2;n++){
       const x=n*.021;
       outline(head,radii,n%2?0x975025:0xb96331,.0036,[[x-.012,.164-abs(n)*.009],[x-.001,.12],[x+.009,.109],[x+.006,.079+.006*abs(n)]])
     }
     for(const side of [-1,1]){
       for(let n=0;n<3;n++){
         const x=side*(.114+.018*n);
         outline(body,torso,n%2?0x99471d:0xb2642f,.0038,[[x-.012,.086],[x,.035],[x+.014,-.03],[x-.006,-.085]],.167)
       }
     }
   }else{
     flower(head,0,.1,-.156,.036,0x3479c7,butter);
     for(const side of [-1,1])outline(head,radii,edge,.0047,[[side*.025,.101],[side*.042,.116],[side*.054,.113],[side*.053,.097]]);
     for(let i=0;i<5;i++){
       const q=i*tau/5;
       flower(body,.138*sin(q),.182+.091*cos(q),.117,.028,edge,gold)
     }
   }
   oval(body,collar,0,.315,-.012,.193,.038,.163);
   oval(body,wood?0x55b29b:0xb62731,0,.3,-.014,.187,.026,.161);
   const bell=s.bell=joint(body,0,.311,-.18);
   ring(bell,bronze,0,-.007,0,.019,.021,.021);
   oval(bell,gold,0,-.054,-.011,.047,.044,.046);
   plate(bell,butter,0,-.052,-.011,.049,.012,.049);
   dot(bell,bronze,0,-.069,-.052,.01,.009,.006);
   rod(bell,bronze,.003,[0,-.068,-.055],[0,-.086,-.044]);
   dot(bell,pearl,-.016,-.032,-.048,.011,.008,.005);
   // 一只爪抱住带肉垫印的椭圆金币，另一只招手。
   const token=joint(body,-s.raise*.068,.136,-.157);token.rotation.z=-.17*s.raise;
   oval(token,bronze,0,0,0,.087,.115,.018);
   oval(token,butter,0,0,-.009,.078,.105,.019);
   ring(token,gold,0,0,-.025,.062,.085,.04);
   dot(token,bronze,0,-.018,-.031,.034,.026,.006);
   for(let n=-1;n<=1;n++)dot(token,bronze,n*.031,.028-.012*abs(n),-.031,.013,.017,.006);
   oval(body,light,-s.raise*.149,.181,-.106,.057,.077,.058,0,0,-s.raise*.4);
   dot(body,light,-s.raise*.139,.147,-.16,.049,.046,.043);
   const hand=s.paw=joint(body,s.raise*.171,.162,-.084);
   oval(hand,base,0,.083,-.033,.053,.143,.063,.19);
   const pad=s.pad=joint(hand,0,.197,-.075);
   oval(pad,light,0,.047,0,.06,.078,.052);
   dot(pad,earIn,0,.037,-.049,.028,.023,.011);
   for(let n=-1;n<=1;n++){
     dot(pad,light,n*.031,.092-.011*abs(n),-.023,.024,.031,.025);
     dot(pad,earIn,n*.031,.092-.011*abs(n),-.044,.012,.016,.007)
   }
   crack(0,[[.091,.169],[.078,.145],[.091,.124],[.069,.102],[.082,.079]]);
   crack(0,[[.091,.124],[.108,.117],[.121,.098]]);
   crack(1,[[-.198,.057],[-.174,.033],[-.165,.013],[-.143,-.006],[-.153,-.032],[-.136,-.071],[-.112,-.093]]);
   crack(1,[[-.143,-.006],[-.123,.017],[-.123,.046]]);
   crack(1,[[.116,.095],[.088,.067],[.104,.037],[.073,.018],[.09,-.006]],true);
   crack(2,[[-.035,.176],[-.052,.125],[-.041,.104],[-.061,.093],[-.034,.068],[-.04,.037],[-.022,.015],[-.034,-.018]]);
   crack(2,[[.002,-.17],[.045,-.129],[.055,-.112],[.107,-.101],[.122,-.076],[.148,-.065]]);
   crack(2,[[.09,-.006],[.079,-.022],[.107,-.064],[.087,-.096],[.099,-.126]],true)
 }
 function ride(s,t,fear,held,cheer,sway,wind){
   const q=t+(s.stars?1.97:0),shake=sin(q*23)*fear,breath=sin(q*3.22);
   const panic=smooth((fear-.23)/.56),grip=max(panic,held?.67:0);
   const wave=max(cheer,smooth((sin(q*1.23)-.36)/.53))*(1-grip);
   const smile=(cheer>.43||held&&fear<.29)&&panic<.15;
   const blink=smooth((abs(q%3.17-.121)-.026)/.073);
   const rock=sin(q*12.6)*wind;
   s.body.position.y=.107+.006*breath-.018*panic+.011*wave*abs(sin(q*5));
   s.body.rotation.set(-.053-.19*panic+.038*wind,.052*sin(q*1.88),.066*sway+.026*shake,'YXZ');
   s.head.position.y=.421+.005*sin(q*2.89)+.009*cheer;
   s.head.rotation.set(.041*breath+.111*panic+.057*cheer,.205*sin(q*1.26)*(1-panic)+.082*sway,
     -.126*sway+.066*sin(q*2.21)+.036*shake,'YXZ');
   s.hat.rotation.set(.022+.064*wind+.018*rock,.032*rock,-.072*sway+.04*shake,'YXZ');
   s.tassel.rotation.x=-.08-.69*wind-.16*rock;
   s.tassel.rotation.z=.119*sway+.056*sin(q*6);
   s.prop.rotation.x=.067*breath+.144*wind+.067*shake;
   s.prop.rotation.z=-.183*sway+.049*cos(q*4.21);
   if(s.pom)s.pom.rotation.z=.41*sway+.25*rock+.17*sin(q*6.5);
   s.closed.visible=smile||blink<.16;
   s.smile.visible=panic<.39;s.gasp.visible=!s.smile.visible;
   s.gasp.scale.setScalar(.87+.18*panic+.11*shake);
   s.smile.scale.set(1+.13*cheer,.68+.42*cheer+.16*breath,1);
   for(let n=0;n<2;n++){
     const {upper,fore,palm,side,shoulder}=s.arms[n];
     const eye=s.eyes[n],hatHand=n===0,smallWave=hatHand?0:wave;
     eye.visible=!s.closed.visible;eye.scale.y=max(.075,blink)*(1+.165*panic);
     s.brows[n].position.y=.061+.015*panic+.004*cheer;
     s.brows[n].rotation.z=-side*(panic*.56+.059*sin(q*1.84));
     s.ears[n].rotation.z=side*(.074*sin(q*4.62+n)+.116*cheer-.33*panic+.057*rock);
     s.ears[n].rotation.y=-side*(.18*wind+.046*sin(q*4.24));
     s.ears[n].scale.x=1-.18*panic;
     s.legs[n].rotation.x=.094*sin(q*4.55+n*PI)*(.76+cheer)+.064*panic;
     const waveBeat=sin(q*10.4);
     // 左手扶帽、右手打招呼。快掉下去时双肘收拢、掌心翻下去攀车栏。
     const end=v(
       side*(hatHand?.146:.131+smallWave*(.036+.023*waveBeat)),
       hatHand?.485+.008*rock:.104+smallWave*(.309+.024*cos(q*10.4)),
       hatHand?-.145-.026*wind:-.171-.047*smallWave
     );
     end.lerp(v(side*.125,.164+.013*shake,-.272),grip);
     const elbow=v(side*(.202+smallWave*.011),hatHand?.312:.137+.128*smallWave,-.079-.037*smallWave);
     elbow.lerp(v(side*.196,.183+.019*shake,-.133),grip);
     link(upper,shoulder,elbow);link(fore,elbow,end);
     palm.position.copy(end);
     palm.rotation.set(mix(hatHand?.164:-.24,-1.56,grip),side*(.15+.19*grip),
       mix(hatHand?-.35:.39+.61*waveBeat*smallWave,side*.06,grip),'YXZ')
   }
 }
 function beckon(s,t,fear,held,damage,cheer,sway,wind){
   const n=s.wood?1.97:0,q=t+n,rate=s.wood?3.67:4.45;
   const bob=sin(q*rate),tip=sin(q*(rate*.5)),impact=sin(q*22)*fear;
   const amount=(.39+.175*cheer)*(1-.137*damage)*(held?.65:1);
   s.body.rotation.set(.034*wind+.026*impact,0,.053*sway+.033*impact,'YXZ');
   s.head.rotation.set(.021*bob+.054*fear,.087*tip,-.073*sway+.049*tip+.024*impact,'YXZ');
   s.paw.rotation.set(-.128+.12*bob,-.101*s.raise,-s.raise*(.043+.04*bob),'YXZ');
   s.pad.rotation.x=-.443+amount*(bob+.24*sin(q*rate*2));
   s.pad.rotation.z=.057*tip;
   s.bell.rotation.set(-.138*wind+.12*impact,.283*tip,-.58*sway+.192*sin(q*rate+.86)+.37*impact,'YXZ');
   s.tail.rotation.z=s.raise*(.087*tip+.054*wind);
   s.closed.visible=cheer>.38||q%3.82<.165||s.glaze&&tip>.14&&fear<.41;
   for(let k=0;k<2;k++){
     s.eyes[k].visible=!s.closed.visible;
     s.eyes[k].scale.y=1+.145*fear;
     s.ears[k].rotation.z=(k?1:-1)*(.028*tip-.038*damage+.06*impact);
     s.cheeks[k].scale.y=1+.072*cheer
   }
   for(let k=0;k<3;k++)for(const mesh of s.cracks[k])mesh.visible=damage>k
 }
 function pose(model,time,state={}){
   const s=models.get(model);if(!s)return;
   const t=Number.isFinite(time)?time:0,p=state||{};
   const fear=sat(p.fear),cheer=sat(p.cheer),wind=sat(p.wind),held=!!p.held;
   const sway=max(-1,min(1,p.sway||0)),damage=max(0,min(3,Math.floor(p.damage||0)));
   if(s.wood||s.glaze)beckon(s,t,fear,held,damage,cheer,sway,wind);
   else ride(s,t,fear,held,cheer,sway,wind)
 }
 function make(theme){
   const root=new T.Group();
   root.name='guest-'+theme;
   const s={root,stars:theme==='stars',wood:theme==='cedar',glaze:theme==='kiln'};
   const a=shop(s);
   if(s.wood||s.glaze)lucky(s,a);else passenger(s,a);
   a.finish();models.set(root,s);
   pose(root,0);return root
 }
 function clear(model){
   const s=models.get(model);if(!s)return;
   model.removeFromParent();model.clear();
   for(const g of s.geometries)g.dispose();
   s.paint.dispose();models.delete(model)
 }
 return {make,pose,clear,kit:shop}
})();
