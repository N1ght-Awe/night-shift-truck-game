// 夜市整蛊袋。推车和商品各自独立，取走或补货只碰仓库里的那一件。
const satchel=(()=>{
 const T=THREE,{sin,cos,PI}=Math,H=PI/2;
 const ink=0x203046,plum=0x572451,grape=0x824281,berry=0xb64770,rose=0xe0586b,
   milk=0xffefce,white=0xfffdf1,tangerine=0xff7d29,lemon=0xffc443,red=0xcd342b,
   jade=0x22baba,deep=0x115966,mint=0x8dfff1,steel=0xc1e0db,oak=0xb16d39,wood=0x653438;
 let moulds,paint,bright,stock,cart;
 const tickets=[];
 function init(){
   if(moulds)return;
   moulds={
     box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,10,7),disk:new T.CylinderGeometry(1,1,1,14),
     cone:new T.CylinderGeometry(1,.46,1,12),ring:new T.TorusGeometry(1,.103,6,20),
     arc:new T.TorusGeometry(1,.109,6,16,PI),gem:new T.OctahedronGeometry()
   };
   paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,flatShading:true,emissive:0x1c0c19});
   bright=new T.MeshBasicMaterial({vertexColors:true})
 }
 // 每批零件烘成一个彩色网格。场景里同时有多只手提袋也复用相同的缓冲区。
 function bake(draw){
   init();
   const xyz=[],rgb=[],p=new T.Vector3(),tone=new T.Color(),rot=new T.Quaternion(),e=new T.Euler();
   const offset=new T.Vector3(),size=new T.Vector3(),mat=new T.Matrix4();
   let parent=new T.Matrix4();
   function transform(x,y,z,w,h,d,a=0,b=0,c=0){
     rot.setFromEuler(e.set(a,b,c,'YXZ'));
     return mat.compose(offset.set(x,y,z),rot,size.set(w,h,d)).premultiply(parent)
   }
   function part(type,color,x,y,z,w,h,d,a,b,c){
     const geo=moulds[type]||type,v=geo.attributes.position,idx=geo.index;
     transform(x,y,z,w,h,d,a,b,c);tone.setHex(color);
     for(let i=0,n=idx?idx.count:v.count;i<n;i++){
       p.fromBufferAttribute(v,idx?idx.getX(i):i).applyMatrix4(mat);
       xyz.push(p.x,p.y,p.z);rgb.push(tone.r,tone.g,tone.b)
     }
   }
   function local(x,y,z,a,b,c,fn){
     const old=parent;parent=transform(x,y,z,1,1,1,a,b,c).clone();
     fn();parent=old
   }
   draw(part,local);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.computeVertexNormals();geo.computeBoundingSphere();return geo
 }
 function mesh(parent,geo,mat=paint,x=0,y=0,z=0){
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
 }
 // 帆布袋有平底，侧面鼓起，袋口向内收。每一圈都与前一圈共用轮廓。
 function pouch(){
   const rows=[[-.27,.166,.145],[-.249,.201,.177],[-.194,.227,.206],[-.103,.231,.215],
     [-.043,.217,.191],[-.014,.199,.176],[.014,.21,.182]];
   const geo=new T.CylinderGeometry(1,1,1,16,rows.length-1),v=geo.attributes.position;
   for(let i=0;i<v.count;i++){
     const [y,x,z]=rows[Math.round((v.getY(i)+.5)*(rows.length-1))];
     v.setXYZ(i,x*v.getX(i),y,z*v.getZ(i))
   }
   return geo
 }
 function product(){
   const body=bake((m,local)=>{
     m(pouch(),grape,0,0,0,1,1,1);
     m('ring',plum,0,-.244,0,.19,.168,.128,H);
     m('disk',plum,0,.016,0,.196,.014,.169);
     m('ring',lemon,0,.005,0,.21,.185,.161,H);
     m('ring',berry,0,-.026,0,.202,.179,.131,H);
     m('arc',plum,0,.012,.117,.188,.181,.16);
     m('arc',rose,0,.008,.127,.184,.19,.133);
     for(const side of [-1,1]){
       m('box',berry,.157*side,-.091,-.14,.041,.199,.04,0,-side*.67,side*.134);
       m('box',lemon,.163*side,-.051,-.157,.056,.043,.022,0,-side*.67);
       m('box',plum,.162*side,-.051,-.170,.032,.019,.008,0,-side*.67);
       m('ball',berry,.221*side,-.066,.033,.029,.038,.036);
       m('ball',lemon,.221*side,-.114,.033,.03,.03,.03)
     }
     // 正面是吐舌眨眼的零钱包，背面缝一枚山城邮戳。
     m('ball',plum,0,-.137,-.186,.148,.104,.04);
     m('ball',milk,0,-.132,-.195,.139,.096,.041);
     m('ball',ink,.057,-.113,-.232,.019,.025,.007);
     m('ball',white,.052,-.106,-.238,.006,.008,.003);
     for(const j of [-1,1]){
       m('box',ink,-.053+.014*j,-.112,-.233,.038,.012,.01,0,0,-j*.62);
       m('ball',rose,.085*j,-.148,-.225,.021,.011,.006)
     }
     m('arc',ink,0,-.14,-.238,.041,.034,.047,0,0,PI);
     m('ball',rose,-.011,-.174,-.237,.021,.024,.008);
     m('disk',lemon,0,-.13,.204,.077,.022,.077,H);
     m('box',red,0,-.128,.219,.112,.074,.012);
     for(const side of [-1,1])m('box',milk,.026*side,-.12,.227,.066,.009,.005,0,0,side*.54);
     // 果味汽水罐。提环已经拉起，罐口留有半圈白沫。
     local(.096,.082,-.016,.06,.06,-.156,()=>{
       m('disk',jade,0,0,0,.078,.196,.078);
       m('disk',milk,0,.071,0,.079,.015,.079);
       m('disk',steel,0,.1,0,.073,.014,.073);
       m('ring',white,0,.107,0,.071,.071,.057,H);
       m('disk',ink,0,.11,-.028,.024,.006,.02);
       m('ring',milk,.009,.12,.018,.019,.029,.027,H-.45);
       m('disk',milk,0,.014,-.071,.056,.017,.056,H);
       m('disk',tangerine,0,.014,-.082,.047,.006,.047,H);
       for(let k=0;k<3;k++)m('box',milk,0,.014,-.088,.087,.005,.004,0,0,k*PI/3);
       for(let j=0;j<4;j++)m('ball',white,.016*j-.028,.111+(j%2)*.008,-.037,.017,.016,.018)
     });
     // 软胶咸鱼露出两片尾鳍，吸盘正对顾客，造型与车上能扔出的玩具相同。
     local(-.091,.079,-.053,.087,-.12,.196,()=>{
       m('ball',0xffb236,0,.034,0,.078,.122,.075);
       m('ball',milk,0,.006,-.028,.072,.068,.059);
       for(const side of [-1,1]){
         m('ball',tangerine,side*.035,.143,.007,.034,.059,.018,0,0,-side*.7);
         m('ball',tangerine,side*.074,.041,.017,.022,.047,.025,0,0,-side*.54);
         m('ball',white,side*.039,.052,-.054,.032,.035,.029);
         m('ball',ink,side*.038,.051,-.08,.015,.019,.007);
         m('ball',white,side*.033,.059,-.086,.005,.005,.003);
         m('ball',red,side*.061,.019,-.049,.015,.01,.008)
       }
       m('disk',red,0,.003,-.083,.024,.051,.024,H);
       m('cone',red,0,.003,-.114,.052,.034,.052,-H);
       m('ring',rose,0,.003,-.132,.05,.051,.056);
       m('disk',0x91253d,0,.003,-.132,.043,.002,.043,H)
     })
   });
   const bubbles=bake(m=>{
     for(const [x,y,z,r] of [[.106,.222,-.044,.023],[.147,.251,-.019,.015],[.164,.216,-.072,.011],[.072,.249,-.02,.009]]){
       m('ball',mint,x,y,z,r,r,r);
       m('ball',white,x+.25*r,y+.34*r,z-.81*r,r*.38,r*.31,r*.24)
     }
   });
   return {body,bubbles}
 }
 function make(){
   stock??=product();
   const p=new T.Group();p.name='夜市整蛊袋';
   mesh(p,stock.body,paint);mesh(p,stock.bubbles,bright);
   return p
 }

 // 价签朝本地 -Z，转到摊前正好朝 +X。画布保持正读，两个库存状态各缓存一次。
 function ticket(owned){
   const id=owned?1:0;
   if(tickets[id])return tickets[id];
   const c=document.createElement('canvas');c.width=896;c.height=424;
   const b=c.getContext('2d',{alpha:false});
   const rect=(x,y,w,h,fill)=>{b.fillStyle=fill;b.fillRect(x,y,w,h)};
   function text(str,x,y,size,width,color){
     b.fillStyle=color;b.font='900 '+size+'px "Microsoft YaHei","Noto Sans SC",sans-serif';
     b.textAlign='center';b.textBaseline='middle';b.fillText(str,x,y,width)
   }
   const paper='#ffeaba',pink='#a82e55',base='#2e2044',green='#046963';
   rect(0,0,896,424,paper);rect(10,10,876,404,pink);rect(19,19,858,386,paper);
   rect(24,24,848,172,base);
   for(const x of [59,837])for(const y of [57,109,161]){
     b.save();b.translate(x,y);b.rotate(PI/4);rect(-11,-11,22,22,y===109?'#98ede2':'#ffb738');b.restore()
   }
   text('夜市整蛊袋',448,116,136,729,paper);
   text(owned?'已买':'¥32',228,307,142,368,owned?green:pink);
   rect(428,232,6,136,'#d79c62');rect(471,235,119,132,green);
   text('B',530,303,115,98,'#fffae3');text('找我',722,307,113,212,base);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return tickets[id]=new T.MeshBasicMaterial({map:tex})
 }
 function wagon(){
   const g=new T.Group();g.name='整蛊袋小推车';
   const fixed=bake(m=>{
     for(const x of [-.331,.331])for(const z of [-.292,.292]){
       const sign=Math.sign(z);
       m('disk',ink,x,.151,z,.151,.083,.151,H);
       m('disk',oak,x,.151,z+.046*sign,.112,.024,.112,H);
       m('ring',lemon,x,.151,z+.059*sign,.096,.096,.052);
       m('disk',plum,x,.151,z+.067*sign,.044,.021,.044,H)
     }
     m('box',ink,0,.293,.016,.976,.114,.693);
     m('box',plum,0,.51,.016,.937,.446,.657);
     m('box',berry,0,.514,-.321,.832,.336,.038);
     for(let j=-2;j<=2;j++){
       m('gem',j%2?rose:lemon,j*.151,.515,-.346,.071,.137,.028);
       m('gem',j%2?milk:plum,j*.151,.515,-.367,.032,.065,.015)
     }
     for(const sign of [-1,1]){
       m('box',lemon,0,.511+.18*sign,-.337,.942,.023,.036);
       m('box',wood,sign*.44,.519,-.31,.077,.403,.091);
       m('box',oak,sign*.451,1.239,.371,.052,1.521,.056);
       for(const y of [.348,.664,1.495,1.852])m('ball',lemon,sign*.441,y,y<1?-.361:.294,.021,.021,.015)
     }
     m('box',wood,0,.751,0,1.046,.093,.754);
     m('box',lemon,0,.767,-.379,1.038,.027,.021);
     for(let j=-2;j<=2;j++)m('box',j%2?0xe2a25f:0xd28c50,0,.818,j*.156,1.063,.044,.154);
     m('box',deep,0,.841,0,.676,.002,.599);
     for(const i of [-1,1])m('box',mint,i*.303,.8422,0,.011,.0004,.572);
     // 背板、两条立柱和上方的小篷只占小车占地，不在台面中间塞东西。
     m('box',wood,0,1.688,.325,1.053,.53,.091);
     m('box',lemon,0,1.688,.269,1.017,.496,.025);
     m('box',plum,0,2.001,.088,1.056,.054,.779,-.106);
     for(let j=-3;j<=3;j++){
       const color=j%2?rose:milk;
       m('box',color,j*.151,2.049,.088,.15,.055,.791,-.106);
       m('ball',color,j*.151,1.966,-.299,.076,.072,.029)
     }
     for(let i=0;i<4;i++)m('ball',lemon,.402,1.151+i*.058,.314,.022,.025,.022);
     m('ball',tangerine,.402,1.064,.314,.061,.091,.058);
     m('disk',plum,.402,.969,.314,.034,.026,.034)
   });
   mesh(g,fixed,paint);
   const price=mesh(g,new T.PlaneGeometry(.985,.466),ticket(false),0,1.688,.254);
   price.rotation.y=PI;
   const blade=bake(m=>{
     for(let j=0;j<6;j++){
       const a=j*PI/3;
       m('gem',[mint,lemon,rose][j%3],.059*cos(a),.059*sin(a),0,.057,.029,.019,0,0,a+.17)
     }
     m('ball',milk,0,0,-.019,.029,.029,.018)
   });
   const spinner=mesh(g,blade,bright,-.424,1.284,.301);
   const lightGeo=bake(m=>{
     for(let j=-3;j<=3;j++)m('ball',j%2?0xffe69c:0xffb84f,j*.151,1.964,-.329,.025,.025,.017)
   });
   const bulbs=mesh(g,lightGeo,new T.MeshBasicMaterial({vertexColors:true}));
   g.position.set(-3.4,0,4.94);g.rotation.y=-H;
   return {g,price,spinner,bulbs}
 }
 function clear(){if(cart)cart.g.removeFromParent()}
 function mount(parent,owned){
   clear();cart??=wagon();
   cart.price.material=ticket(!!owned);
   parent.add(cart.g);view(0)
 }
 function view(time){
   if(!cart?.g.parent)return;
   cart.spinner.rotation.z=time*1.73+.32*sin(time*2.48);
   cart.bulbs.material.color.setScalar(.91+.09*sin(time*3.7))
 }
 return {mount,clear,view,make}
})();
