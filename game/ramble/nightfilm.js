// 城市夜报。行车方向右手为 X，世界中每个景物独立运动，快门使用实际游戏相机的投影。
const nightFilm=(()=>{
 const T=THREE,{sin,cos,PI}=Math,moon=0xffebb4,gold=0xffae2c,ink=0x222039,red=0xe94929,cyan=0x70f2ed;
 const journal=[
   ['月牙鲸灯','月牙跨海桥','右上方的蓝鲸花灯。鸣笛时它会翻身，喷出一串小星星。','蓝鲸翻身'],
   ['邮差飞鼠','山风口','谷底风起，披红围巾的飞鼠从左边掠过。鸣笛时它会展开邮旗。','迎风亮旗'],
   ['萤角白鹿','萤火林','白鹿在林子左边走，慢一点，等它抬头。鸣笛时鹿角会发亮。','满树流萤'],
   ['双鲤追月','灯海坡','两盏鲤鱼灯在右侧升空，鸣笛时它们会合绕月亮。','双鲤合璧']
 ];
 const location=(i,len)=>Math.round((i===0?len-149:len*(i===1?.838:i===2?.829:.844))/6)*6;
 const cache=[],node=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g};
 let current=null;
 function eyes(a,o,x,y,z,r){
    for(let f of [-1,1]){
      a.oval(o,ink,x,y,f*z,r,r*.99,r*.714);
      a.dot(o,0xfff9d8,x-.29*r,y+.29*r,f*(z+r*.653),.287*r,.26*r,.21*r)
    }
 }
 function whale(p,a){
    const o=p.actor= node(p.anchor),blue=0x3986ce,low=0x254e93;
    const belly=node(o);p.focus=node(belly,-.83,.15,0);
    a.big(belly,blue,0,0,0,4.972,2.262,2.11);
    a.big(belly,0xc7f4dc,-.716,-.719,0,4.16,1.67,2.026);
    const fins=[];
    for(const f of [-1,1]){
       a.oval(belly,0x437bd9,-2.31,.518,1.09*f,1.94,1.436,.833);
       const wing=node(belly,.18,-.11,f*1.721);fins.push(wing);
       a.oval(wing,low,.632,-.259,f*1.22,1.34,.241,1.882,0,-.286*f,.034);
       a.oval(wing,cyan,.82,-.212,f*2.56,.878,.123,.547);
       for(let j=0;j<6;j++)a.dot(belly,j%2?moon:cyan,1.148+j*.47,.566+.216*sin(j),f*(2.003-.062*j*j),.134,.144,.129);
       a.star(belly,gold,-1.023,.137,2.082*f,.504);
       a.oval(belly,0xff7e6a,-3.394,-.405,f*1.572,.431,.16,.153);
       a.stroke(belly,ink,.057,[-4.84,-.61,.0],[-4.398,-.741,f*.847],[-3.979,-.628,f*1.312]);
    }
    eyes(a,belly,-3.201,.168,1.726,.261);
    a.plate(belly,red,-2.328,1.929,0,1.116,.463,1.108);
    a.oval(belly,ink,-2.954,1.717,0,1.216,.126,1.118);
    a.box(belly,moon,-3.412,1.93,0,.143,.288,.67);
    const tail=node(belly,3.216,.087,0);
    a.oval(tail,blue,1.399,.12,0,2.026,.789,.796,0,0,.234);
    for(let f of [-1,1])a.oval(tail,0x3262b2,3.861,.97,f*.912,1.114,.31,1.341,.02,-.589*f,.119);
    const drops=Array.from({length:18},(_,i)=>{const d=node(belly);a.star(d,i%2?gold:cyan,0,0,0,.137+.114*(i%3));return d});
    p.move=(t,u)=>{
       o.position.set(6.7+2.5*sin(t*.485),9.143+1.047*sin(t*1.288)+u*1.79,2.937*sin(t*.904));
       o.rotation.y=.342+.31*sin(t*.835);
       belly.rotation.set(.06*cos(t*1.682)+u*.912,.01,.122*sin(t*1.72)-u*.195);
       fins.forEach((w,i)=>w.rotation.x=(i?-1:1)*(.196+.388*sin(t*1.822)));
       tail.rotation.z=.424*cos(t*2.317);
       drops.forEach((m,k)=>{const j=(t*.867+k*.132)%1;m.visible=!!u||k%4===1;
        m.position.set(-.338+(k%2?1:-1)*j*(1.13+k*.132),2.15+(1.32+3.86*u)*sin(j*PI),sin(k*1.424)*j*3.39);
        m.rotation.z=t*2+k;m.scale.setScalar(.48+u*.838)})
    }
 }
 function glider(p,a){
    const o=p.actor=node(p.anchor);p.focus=node(o,0,.38,0);
    const tail=node(o,-1.74,-.197,-.37),head=node(o,.34,.193,.79),fur=0xc47945;
    a.oval(tail,fur,-.907,.871,0,1.903,.936,.726,0,0,-.648);
    a.oval(tail,moon,-2.084,1.788,.036,.749,.679,.701);
    a.oval(o,fur,0,-.329,0,1.226,.851,1.419);
    a.oval(o,moon,0,-.552,.531,1.057,.793,1.081);
    a.oval(head,fur,0,.149,0,1.257,1.062,1.063);
    a.oval(head,moon,0,-.079,.359,1.19,.812,.946);
    for(let f of [-1,1]){
       a.oval(head,fur,f*.806,.871,0,.371,.514,.381,0,0,-f*.315);
       a.dot(head,0xf09072,f*.81,.992,.259,.224,.26,.174);
       a.oval(head,ink,f*.519,.142,1.163,.137,.217,.133);
       a.dot(head,moon,f*.498,.212,1.285,.059,.059,.055);
       a.stroke(head,ink,.041,[0,-.241,1.303],[f*.135,-.369,1.241],[f*.283,-.304,1.23]);
       a.fan(o,0xc48d4b,[f*1.29,-.278,.224],[[f*.721,.111,.777],[f*2.876,.555,.944],[f*2.333,-.107,-.305],[f*2.337,-.367,-1.247],[f*.733,-.456,-1.116]]);
       a.rod(o,moon,.137,[f*.81,0,.83],[f*2.875,.555,.941]);
       a.oval(o,fur,f*2.876,.544,.946,.238,.248,.212);
       a.oval(o,fur,f*2.356,-.364,-1.266,.29,.187,.263);
    }
    a.oval(head,ink,0,-.147,1.336,.19,.111,.091);
    a.oval(o,red,.352,-.321,.805,1.402,.275,1.296);
    a.oval(o,red,-1.698,.275,-.173,2.028,.116,.339,0,0,-.299);
    a.box(o,0x9f6243,.144,-1.143,.748,.811,.515,.344);
    const banner=node(o,2.584,.564,.913);
    a.rod(banner,ink,.066,[0,0,0],[0,2.476,0]);
    a.box(banner,red,-1.33,1.77,0,2.76,1.393,.079);
    a.box(banner,moon,-1.327,1.77,.058,1.555,.911,.079);
    a.stroke(banner,red,.051,[-2.062,2.151,.127],[-1.319,1.66,.127],[-.589,2.151,.127]);
    p.move=(t,u)=>{
      o.position.set(-6.739+2.164*sin(t*.539),6.114+1.17*sin(t*1.02)+u*1.37,2.955*cos(t*.651));
      o.rotation.set(-.137+.098*cos(t*2.19),.546*sin(t*.523),.341*sin(t*1.16)-.263*u);
      banner.rotation.z=.215*sin(t*5);banner.scale.setScalar(.001+.999*u);banner.visible=u>.05;
      tail.rotation.z=.271*sin(t*2.253);head.rotation.y=.254*sin(t*1.348)
    }
 }
 function deer(p,a){
   const o=p.actor=node(p.anchor),body=node(o,0,2.249,0),neck=node(body,.924,.322,0),head=node(neck,.603,1.43,0);
   p.focus=node(neck,.473,.809,0);
   a.big(body,0xffeac6,-.17,.088,0,1.693,.851,.772);
   a.oval(body,0xc0eddf,-1.778,.438,0,.603,.181,.229,0,0,-.513);
   a.oval(neck,0xfff8ea,.246,.52,0,.529,1.236,.443,0,0,-.443);
   a.oval(neck,0x429a87,.327,.79,0,.589,.154,.561,0,0,-.393);
   a.dot(neck,gold,.802,.623,.271,.216,.21,.216);
   a.oval(head,0xffefcc,.144,.134,0,.693,.673,.568);
   a.oval(head,0xffddab,.514,-.081,0,.647,.416,.428);
   a.dot(head,ink,1.039,-.057,0,.151,.121,.226);
   eyes(a,head,.372,.154,.489,.125);
   const legs=[],flowers=[];
   for(let i of [-1,1]){
     a.oval(head,0xe89d7e,-.331,.561,.472*i,.507,.231,.125,0,i*.66,-.386);
     const arm=[[-.076,.569,.199*i],[-.43,1.341,.473*i],[-.973,1.67,.694*i],[-1.32,2.137,.78*i]];
     a.stroke(head,0xeab44e,.094,...arm);
     a.stroke(head,gold,.076,arm[2],[-.735,2.046,.944*i],[-.261,2.47,1.144*i]);
     a.stroke(head,gold,.067,arm[1],[.207,1.864,.65*i],[.157,2.197,.715*i]);
     a.rod(head,gold,.08,arm[3],[-1.067,2.582,1.139*i]);
     for(const [x,y,z] of [[-.289,2.453,1.176],[.172,2.24,.741],[-1.059,2.592,1.166],[-1.313,2.132,.781],[-.42,1.319,.478]]){
        const f=node(head,x,y,z*i);flowers.push(f);
        a.flower(f,0,0,0,.151,cyan,moon)
     }
     for(let j of [-1,1]){
       const hip=node(body,1.04*j-.041,-.18,.416*i),knee=node(hip,.016,-.872,0);
       a.oval(hip,0xf3e7bf,0,-.236,0,.291,.674,.292);
       a.rod(knee,0xd9c3a9,.108,[0,.162,0],[.001,-1.071,0]);
       a.oval(knee,ink,.062,-1.092,0,.236,.113,.166);legs.push({hip,knee,f:i*j});
     }
     for(let k=0;k<6;k++)a.dot(body,0x69938d,-1.29+.31*k,.27+.166*sin(k*4),i*(.795-.039*(k-3)**2),.069,.071,.083)
   }
   p.move=(t,u)=>{
     o.position.set(-7.214+.272*sin(t),-.15,1.821*sin(t*.97));o.rotation.y=-.32;
     body.position.y=2.26+.06*cos(t*4.2);
     neck.rotation.z=-.43+.34*cos(t*1.48)+u*.596;head.rotation.y=-.831+.44*sin(t*1.18);
     head.rotation.z=.138*sin(t*2)+.217;
     for(const f of flowers){f.scale.setScalar(.826+.78*u+.129*cos(t*6+f.position.y));f.rotation.z=.28*sin(t*2)}
     for(const {hip,knee,f} of legs){
       const k=sin(t*2.1)*f;
       hip.rotation.z=.263*k;knee.rotation.z=-.318*Math.max(0,cos(t*2.1)*f)
     }
   }
 }
 function carp(p,a){
   const fish=[];
   for(let i of [-1,1]){
     const o=node(p.anchor),c=i>0?0xff6032:0xfcc346,highlight=i>0?0xfba047:0xffedb4;
     const units=[];
     a.oval(o,c,-.932,.011,0,1.624,1.22,.953);
     a.oval(o,moon,-1.243,-.534,0,1.262,.723,.883);
     a.ring(o,0xc74535,-2.483,-.243,0,.356,.336,.534,0,1.571);
     eyes(a,o,-1.429,.114,.916,.202);
     for(let f of [-1,1]){
       a.oval(o,c,-.189,-.536,f*1.143,.929,.116,.548,.571*f,-.45*f,.14);
       a.stroke(o,c,.033,[-2.251,-.386,.312*f],[-2.817,-.822,1.114*f],[-2.502,-1.138,1.571*f])
     }
     let prev=o;
     for(let j=0;j<8;j++){
       const seg=node(prev,j===0?.149:.403,0,0);prev=seg;units.push(seg);
       const r=1.126-.113*j;
       a.oval(seg,j%2?c:highlight,0,0,0,.456,r,r*.88);
       for(let f of [-1,1])a.dot(seg,moon,0,.113,f*r*.863,.147,.165,.041);
       a.fan(seg,highlight,[.126,r+.135,0],[[-.207,r-.08,0],[.511,r+.442,0],[.236,r-.181,0]])
     }
     for(let f of [-1,1])a.oval(prev,c,.542,f*.596,0,.883,.348,.146,0,0,f*.836);
     fish.push({o,i,units})
   }
   const pearl=node(p.anchor);a.big(pearl,moon,0,0,0,1.097,1.097,1.097);a.ring(pearl,gold,0,0,0,1.42,1.42,1.12);
   p.focus=pearl;p.actor=pearl;
   p.move=(t,u)=>{
     pearl.position.set(4.03,9.068+.684*sin(t*1.43),.542*sin(t*.91));
     pearl.scale.setScalar(.523+.678*u);pearl.rotation.set(t*.3,t*2.1,0);
     for(const f of fish){
        const a=t*(.556)+f.i*PI/2,arc=4.81-u*1.126;
        f.o.position.copy(pearl.position).add(V(arc*cos(a),3.028*sin(a),f.i*1.723));
        f.o.rotation.set(.15*sin(t*3),f.i>0?.038:Math.PI+.111,.32*cos(a)*f.i+.22*sin(2*a));
        f.units.forEach((q,j)=>{q.rotation.y=.134*sin(t*4.24-j*.486+f.i);q.rotation.z=.113*cos(t*4-j*.31+f.i)})
     }
   }
 }
 function build(i){
    if(cache[i])return cache[i];
    const s={},a=guestArt.kit(s),anchor=node(scene),p={i,anchor};
    [whale,glider,deer,carp][i](p,a);a.finish();
    s.paint.emissiveIntensity=.117;
    s.paint.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.57,.59,.64)*(.83+.15*normal.y+.25*normal.z);')};
    const count=i===2?107:48,g=new T.BufferGeometry(),col=new Float32Array(count*3);
    const colors=[[cyan,moon,0xa4d4ff],[moon,0xffb036,0xff5925],[0x91ffc0,moon,0xfada41],[0xffbd32,moon,0xff6325]][i];
    for(let j=0;j<count;j++)new T.Color(colors[j%3]).toArray(col,j*3);
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
    g.setAttribute('color',new T.BufferAttribute(col,3));
    p.lights=new T.Points(g,new T.PointsMaterial({vertexColors:true,size:.106,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
    p.lights.frustumCulled=false;anchor.add(p.lights);anchor.visible=false;
    return cache[i]=p
 }
 function clear(){if(current)current.anchor.visible=false;current=null}
 function step(v){
    const d=v.scenic-G.s;
    if(d>62||d< -18||G.horn<=.1||v.applause>t)return;
    v.applause=t+5.9;v.bell=names[0];
    if(!v.shot)event(v.bell+'唤出了「'+journal[v.id][3]+'」',0)
 }
 function view(v){
    const d=v.scenic-G.s;
    if(d>102||d< -104){clear();return}
    if(current&&current.i!==v.id)clear();
    const p=current=build(v.id),a=road.pose(v.scenic);
    p.anchor.visible=true;p.anchor.position.set(a.x,a.y||0,a.z);p.anchor.rotation.y=a.yaw;
    const alive=(v.applause||-100)-t,u=clamp(Math.min(alive,5.9-alive)*1.66,0,1);
    p.special=u>.15;p.move(t,u);
    const coords=p.lights.geometry.attributes.position;
    const center=p.actor.position;
    for(let j=0;j<coords.count;j++){
       const q=j*1.662+t*(.274+(j%7)*.1),f=(j%9+2)*.421*(1+u*.823);
       coords.setXYZ(j,center.x+f*sin(q),v.id===2?3+2.2*sin(t*.813+j)+.54*cos(j*4.92)+u*1.861:center.y+f*cos(q),center.z+f*1.186*cos(q*1.319+j))
    }
    coords.needsUpdate=true;p.lights.material.size=.078+.118*u+.026*sin(t*3);
    p.lights.material.opacity=.62+.38*u
 }


 function shotFrame(){
    if(!current||!current.anchor.visible)return null;
    const aim=current.focus.getWorldPosition(V()),v=aim.clone().project(camera),origin=camera.getWorldPosition(V()),len=origin.distanceTo(aim);
    if(len<3.5||len>49||v.z<=-1||v.z>=1||Math.abs(v.x)>.805||Math.abs(v.y)>.776)return null;
    return {origin,aim,len}
 }
 function opaque(node){
   if(!node.isMesh||node.material?.transparent||node.material?.depthWrite===false)return false;
   for(let f=node;f;f=f.parent)if(!f.visible||f===current?.anchor)return false;
   return true
 }
 // 在快门按下且同一帧成功出片后才计算一次遮挡，避免重复做场景射线检测。
 function capture(f){
    if(!routes.trip()||!current)return;
    const v=G.travel;if(v.shot)return;
    const framed=shotFrame();if(!framed)return;
    const {origin,aim,len}=framed,objects=[];
    scene.traverseVisible(n=>{if(opaque(n))objects.push(n)});
    const ray=new T.Raycaster(origin,aim.sub(origin).normalize(),.45,Math.max(.45,len-2.1));
    if(ray.intersectObjects(objects,false).length)return;
    const j=journal[v.id],duet=current.special,amount=duet?26:16;
    v.shot={who:f.who,amount,duet,name:j[duet?3:0],i:seat};
    f.kind=v.shot.name;
    event((duet?v.bell+'鸣笛，':'')+f.who+'拍到'+f.kind+'，稿费 +¥'+amount,seat);audio('receive')
 }
 function settle(v,rows){
   if(!v.shot)return 0;
   const a=v.shot;
   if(!trial&&!practice)meta.photoMarks=(meta.photoMarks||0)|1<<v.id;
   rows.push(a.who+'拍下'+a.name+' +¥'+a.amount);return a.amount
 }
 function key(code){
   if(code!=='F3'||!current||Math.abs(G.travel.scenic-G.s)>71||!seat||G.fall||crew.some(c=>c.air||c.loose))return false;
   const point=root.worldToLocal(current.focus.getWorldPosition(V()));
   aimAt(point);return true
 }
 function hint(v){
    const d=v.scenic-G.s;if(d>78||d< -18||v.shot||!current||G.supply?.open)return '';
    const cameraHand=hands.some(h=>h?.o?.kind==='camera');
    const title=journal[v.id][0],tab=meta.up.camera?'Tab → 9 拿相机':'看向'+(v.id===1||v.id===2?'左边':'右边');
    const state=current.special?'特别动作':d>0?'前方 '+Math.ceil(d)+' m':'回头看';
    const line=!cameraHand?(current.special?tab:'司机 O 鸣笛　'+tab):rideAlbum.selfie()?'R 切回抓拍':shotFrame()?'F 快门　'+(current.special?'特别稿 ¥26':'鸣笛有特别动作'):'F3 找景　鼠标构图';
    return '<div class="sightCard"><b>'+title+'</b> '+state+'<small>'+line+'</small></div>'
 }
 function earned(i){return !!((meta.photoMarks||0)&1<<i)}
 function badge(v){return (earned(v.id)||v.shot?'✓ ':'')+journal[v.id][0]+'　'+v.scenic+' m'}
 return {journal,location,earned,badge,step,view,hint,key,capture,settle,clear}
})();
