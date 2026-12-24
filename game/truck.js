// 夜路快递 / 五座邮车。车斗地板是本地坐标原点，车头指向 -Z。
(() => {
  'use strict';
  window.createTruck = function createTruck(root, seats, colors) {
    const T=THREE, PI=Math.PI, H=PI/2, sin=Math.sin, cos=Math.cos;
    const v=(...a)=>new T.Vector3(...a);
    function group(parent,x=0,y=0,z=0) {
      const o=new T.Group(); o.position.set(x,y,z); parent.add(o); return o;
    }
    const red=0xf44827, darkRed=0xa12f26, cream=0xffefbe, gold=0xffb323,
      ink=0x142033, iron=0x374457, ash=0x76899a, leather=0x3d5566, steel=0xadbdc5, black=0x0f1522,
      mint=0x81fcec, white=0xfff7d9, warm=0xffc456;
    const paint=new T.MeshLambertMaterial({vertexColors:true});
    const light=new T.MeshBasicMaterial({vertexColors:true});
    const pending=new Map();
    // Group parts by joint and material. Visual detail doesn't require a draw call per rivet.
    function part(p,g,c,x,y,z,a=0,b=0,r=0,m=paint) {
      if(g.index) g=g.toNonIndexed();
      const arr=new Float32Array(g.attributes.position.count*3);
      const col=new T.Color(c);
      for(let i=0;i<arr.length;i+=3) col.toArray(arr,i);
      g.setAttribute('color',new T.BufferAttribute(arr,3));
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,r,'YXZ'))).translate(x,y,z);
      if(!pending.has(p)) pending.set(p,new Map());
      const mats=pending.get(p);
      if(!mats.has(m)) mats.set(m,[]);
      mats.get(m).push(g);
    }
    function bake() {
      for(const [p,mats] of pending) for(const [m,gs] of mats) {
        const mesh=new T.Mesh(gs.length===1 ? gs[0] : mergeGeometries(gs),m);
        p.add(mesh);
      }
      pending.clear();
    }
    function box(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=paint) {
      part(p,new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,m);
    }
    // Chamfered box with faceted edges.
    function soft(p,c,x,y,z,w,h,d,rad,rx=0,ry=0,rz=0,m=paint) {
      const g=new T.BoxGeometry(2,2,2,3,3,3).toNonIndexed(), a=g.attributes.position;
      const q=v(),u=v(); rad=Math.min(rad,w*.49,h*.49,d*.49);
      for(let i=0;i<a.count;i++) {
        q.fromBufferAttribute(a,i);
        u.copy(q).set(Math.trunc(q.x),Math.trunc(q.y),Math.trunc(q.z)).normalize().multiplyScalar(rad);
        a.setXYZ(i,Math.sign(q.x)*(w*.5-rad)+u.x,Math.sign(q.y)*(h*.5-rad)+u.y,Math.sign(q.z)*(d*.5-rad)+u.z);
      }
      g.computeVertexNormals();
      part(p,g,c,x,y,z,rx,ry,rz,m);
    }
    function tube(p,c,x,y,z,r,h,a=0,b=0,k=0,n=12,m=paint,rb=r) {
      const g=new T.CylinderGeometry(r,rb,h,n).toNonIndexed(); g.computeVertexNormals();
      part(p,g,c,x,y,z,a,b,k,m);
    }
    function ball(p,c,x,y,z,w,h,d,n=10,m=paint) {
      const g=new T.SphereGeometry(1,n,8).scale(w,h,d).toNonIndexed();g.computeVertexNormals();part(p,g,c,x,y,z,0,0,0,m);
    }
    function link(p,c,x,y,z,X,Y,Z,r) {
      const dir=v(X-x,Y-y,Z-z), l=dir.length();
      const geom=new T.CylinderGeometry(r,r,l,8);
      geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),dir.normalize()));
      part(p,geom,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5);
    }
    function canvas(w,h,draw) {
      const node=document.createElement('canvas'); node.width=w;node.height=h;
      const c=node.getContext('2d'); c.textAlign='center';c.textBaseline='middle';
      draw(c,w,h);
      const tex=new T.CanvasTexture(node);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      return tex;
    }
    function panel(p,tex,x,y,z,w,h,a=0,b=0,r=0,emissive=true) {
      if(!tex.userData.m) tex.userData.m=new (emissive?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:tex,alphaTest:.5});
      part(p,new T.PlaneGeometry(w,h),0xffffff,x,y,z,a,b,r,tex.userData.m);
    }
    function label(c,text,x,y,size,color) {
      c.fillStyle=color; c.font='900 '+size+'px "Microsoft YaHei",sans-serif';c.fillText(text,x,y);
    }
    const logo=canvas(512,128,(c,w,h)=>{
      c.fillStyle='#ffeecc';c.beginPath();c.roundRect(0,0,w,h,25);c.fill();
      c.save(); c.translate(68,64); c.rotate(-.16);
      c.fillStyle='#dc4522'; c.fillRect(-43,-31,86,62); c.strokeStyle='#fff3c5'; c.lineWidth=6;
      c.beginPath();c.moveTo(-44,-31);c.lineTo(0,3);c.lineTo(44,-31);c.stroke();
      c.restore(); label(c,'夜 路 快 递',313,65,75,'#ac3123');
    });
    const plate=canvas(256,64,c=>{
      c.fillStyle='#fdb743';c.fillRect(0,0,256,64);
      label(c,'夜  •  0505',128,32,46,'#14182a');
    });
    function dialFace(revs){
      return canvas(512,512,c=>{
        c.translate(256,256);
        const g=c.createRadialGradient(-42,-122,8,0,0,256);
        g.addColorStop(0,'#264d57');g.addColorStop(.76,'#102931');g.addColorStop(1,'#091e28');
        c.fillStyle=g;c.beginPath();c.arc(0,0,256,0,2*PI);c.fill();
        const count=revs?28:50;
        for(let i=0;i<=count;i++){
          const a=-2.3+4.6*i/count,big=i%(revs?4:10)===0;
          c.save();c.rotate(a);
          c.fillStyle=i>=count*.83?'#ff9164':'#90ffdc';
          c.fillRect(big?-5:-2.5,-238,big?10:5,big?33:17);
          if(big){
            c.translate(0,revs?-168:-164);c.rotate(-a);
            label(c,String(revs?i/4:i*2),0,0,revs?53:51,i>=count*.83?'#ff9470':'#fff1c8')
          }
          c.restore()
        }
        c.beginPath();c.arc(0,0,243,-2.35-H,2.35-H);c.lineWidth=4;c.strokeStyle='#87cec0';c.stroke();
        c.beginPath();c.arc(0,0,246,.8-H,2.32-H);c.strokeStyle='#ffa366';c.stroke();
        label(c,revs?'RPM':'km/h',0,84,revs?44:42,'#a2ead2');
        label(c,revs?'×1000':'N • 05',0,151,37,'#f7bf68');
      })
    }
    const gearTex=canvas(256,256,()=>{});
    let lastReadout='';
    function refreshGears(state){
      const {engineOn=true,parking=false,stick=false,gear=1,shifting=0,reverse=false,neutral=false,clutch=false,braking=false}=state;
      const selecting=Number.isInteger(state.pick);
      const mode=selecting?(state.pick<0?'R':state.pick===0?'N':'M'+state.pick)
        :!engineOn?'OFF':neutral?'N':reverse?'R':(stick?'M':'D')+gear;
      const sub=selecting?'预选':parking?'驻车':clutch?'离合':braking?'制动':shifting>0?'换挡':!engineOn?'熄火':neutral?'空挡':reverse?'倒车':stick?'手动':'自动';
      const key=mode+sub;
      if(lastReadout===key)return;
      lastReadout=key;
      const c=gearTex.image.getContext('2d');
      c.fillStyle='#091b22';c.fillRect(0,0,256,256);
      c.fillStyle='#273f40';c.fillRect(18,169,220,3);
      label(c,mode,128,94,mode==='OFF'?92:136,mode==='R'?'#ff9066':mode==='OFF'?'#749da0':'#ffdc7b');
      label(c,sub,128,211,56,sub==='驻车'||sub==='制动'?'#ff8358':'#a4ffdf');
      gearTex.needsUpdate=true
    }
    const mapTex=canvas(768,512,()=>{});
    let lastMap=null,lastTravel=-1,lastMark=-1;
    function refreshBook(nav) {
      // Integer arc distance matches the list at the navigator's elbow. Compress the plot
      // laterally on tight curves to keep the paper legend clear of the road.
      const at=nav?(nav.s>nav.total?Math.ceil(nav.s):Math.floor(nav.s)):0,hazards=nav?.hazards||[];
      const fork=nav?.fork;
      let mark=fork?((fork.target==='红灯笼'?2:4)+(fork.wrong?1:0)):0;
      for(const h of hazards)if(h.marked||h.pace)mark+=8;
      if(lastMap===nav?.hazards&&lastTravel===at&&mark===lastMark)return;
      lastMap=nav?.hazards;lastTravel=at;lastMark=mark;
      const c=mapTex.image.getContext('2d'),w=768,h=512;
      c.fillStyle='#f6e5ba';c.fillRect(0,0,w,h);
      c.save();c.strokeStyle='#d1c698';c.lineWidth=2;
      for(let i=0;i<24;i++){c.beginPath();c.moveTo(i*38-14,0);c.lineTo(i*38-14,h);c.moveTo(0,i*38);c.lineTo(w,i*38);c.stroke()}
      // A postage-stamp border and a moving strip chart. Left and right match the road book.
      for(const side of [0,h-9])for(let i=0;i<=w;i+=38){
        c.fillStyle=i%76?'#c44431':'#256177';c.fillRect(i,side,26,9)
      }
      c.fillStyle='#263f46';c.fillRect(19,22,214,72);label(c,'夜 班 路 书',126,60,35,'#fff1c9');
      const origin=nav?.road?.pose(at);
      function xy(d){
        const p=nav?.road?.pose(at+d);
        const x=p?(p.x-origin.x)*cos(origin.yaw)-(p.z-origin.z)*sin(origin.yaw):-d*.3+4*sin(d*.09);
        return [384+85*Math.tanh(x/16),423-3.67*d]
      }
      const range=nav?Math.min(106,Math.max(0,nav.total-at)):103;
      c.lineCap='round';c.lineJoin='round';
      c.beginPath();c.moveTo(...xy(-16));for(let d=-14;d<=range;d+=2)c.lineTo(...xy(d));
      c.strokeStyle='#294347';c.lineWidth=102;c.stroke();
      c.strokeStyle='#69958a';c.lineWidth=88;c.stroke();
      c.strokeStyle='#fff0bf';c.lineWidth=5;c.setLineDash([10,13]);c.stroke();c.setLineDash([]);
      const ahead=hazards.filter(q=>q.s>at&&(!q.fork||fork?.wrong));
      // A fork pit's x is relative to the whole road. Read it from the centre of the slow lane.
      const pitSide=q=>Math.sign(q.fork?q.x+fork.side*4.35:q.x);
      const marks=nav?ahead:[{s:66,x:-1.4}];
      for(const q of marks){
        if(q.s-at>range)continue;
        const [x,y]=xy(q.s-at),cx=x+pitSide(q)*23;
        c.fillStyle='#712b22';c.beginPath();c.arc(cx,y,17,0,2*PI);c.fill();
        c.fillStyle=q.marked||q.pace?'#ffc13c':'#ff6438';c.beginPath();c.arc(cx,y,12,0,2*PI);c.fill()
      }
      if(range<105){
        const [x,y]=xy(nav?Math.max(-15,nav.total-at):range);c.fillStyle='#1d3e4f';c.fillRect(x-45,y-12,90,24);
        for(let i=0;i<8;i++)c.fillStyle='#fff6dd',c.fillRect(x-45+11*i,y-12+12*(i%2),11,12)
      }
      c.fillStyle='#ffe8b3';c.strokeStyle='#7a331c';c.lineWidth=5;
      c.beginPath();c.moveTo(384,384);c.lineTo(410,448);c.lineTo(384,437);c.lineTo(358,448);c.closePath();c.fill();c.stroke();
      if(nav){
        c.fillStyle='#d9c695';c.fillRect(24,115,190,115);
        // Match delivery.js: the bay starts 5 m before the station and ends 7 m past it.
        const remaining=nav.total-at,passed=remaining< -7;
        const meters=passed?-remaining-7:remaining>5?remaining:0;
        label(c,passed?'倒 回':meters?'还 有':'已 到',119,143,31,'#724326');label(c,meters+' m',119,195,50,passed?'#ae4328':'#2b4649');
        c.fillStyle='#ffefcd';c.fillRect(524,23,219,199);
        label(c,'前 方 坑 位',635,56,31,'#324947');
        for(let i=0;i<2;i++){
          const q=ahead[i];label(c,q?((pitSide(q)>0?'右 ':'左 ')+(q.s-at)+'m'):'—',635,121+62*i,q?.s-at>99?42:48,'#ae4328')
        }
        if(fork&&at<fork.merge){
          // The stamp tells the reader which sign to look for. The crew must spot the matching lane.
          const ink=fork.target==='红灯笼'?'#a53625':'#155382';
          c.save();c.translate(624,270);c.rotate(-.08);c.strokeStyle=ink;c.lineWidth=5;
          c.strokeRect(-91,-33,182,66);label(c,fork.target,0,1,49,ink);c.restore()
        }
      }
      c.fillStyle='rgba(91,70,25,.14)';c.fillRect(253,10,8,493);c.fillRect(510,10,8,493);
      c.restore();mapTex.needsUpdate=true
    }
    refreshBook(null);refreshGears({});
    const glowTex=canvas(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.24,'rgba(255,255,255,.36)');g.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    });
    function halo(p,x,y,z,size,c,opacity) {
      // One-sided halos avoid bleeding the headlights back into the driver's eyes.
      const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:glowTex,color:c,blending:T.AdditiveBlending,transparent:true,opacity,depthWrite:false}));
      if(z<0)o.rotation.y=PI;
      o.position.set(x,y,z);o.scale.setScalar(size);p.add(o);return o;
    }
    const body=group(root), wheels=[], flares=[];
    // Steel frame, timber bed, cab floor, running boards.
    soft(body,ink,0,-.295,0,2.98,.39,5.82,.1);
    soft(body,darkRed,0,-.109,0,3.41,.19,5.86,.058);
    box(body,leather,0,-.016,-1.585,3.32,.03,2.63);
    box(body,0x3c2c2a,0,-.021,1.3,3.3,.025,3.15);
    for(let i=-6;i<=6;i++) {
      box(body,[0xac6540,0xa96139,0xaf6b40,0xa25c39][(i+6)%4],i*.25,-.01,1.30,.245,.021,3.13);
      for(const z of [-.16,2.66]) tube(body,iron,i*.25,.002,z,.014,.008,0,0,0,6);
    }
    for(const z of [-.23,2.74]) box(body,steel,0,.01,z,3.26,.018,.059);
    for(const side of [-1,1]) {
      soft(body,iron,side*1.626,-.34,-.06,.32,.15,2.15,.05);
      box(body,ash,side*1.768,-.30,-.06,.055,.043,2.04);
      soft(body,red,side*1.666,.245,.05,.137,.56,5.77,.038);
      box(body,darkRed,side*1.588,.24,.38,.028,.395,4.81);
      box(body,cream,side*1.74,.354,.15,.019,.131,5.41);
      box(body,gold,side*1.74,.22,.15,.02,.043,5.41);
      soft(body,cream,side*1.666,.561,.01,.163,.115,5.84,.029);
      soft(body,iron,side*1.666,.623,.05,.147,.033,5.71,.011);
      for(const z of [-2.7,-1.15,.19,1.62,2.782]) {
        box(body,iron,side*1.568,.29,z,.058,.526,.103);
        box(body,red,side*1.753,.224,z,.041,.587,.108);
        box(body,gold,side*1.548,.431,z,.035,.145,.075,0,0,0,light);
        for(const y of [.02,.451]) tube(body,steel,1.776*side,y,z,.023,.019,0,0,H,6);
        box(body,warm,side*1.758,.023,z+.141,.04,.065,.156,0,0,0,light);
      }
      for(const z of [.86,2.21,-.52]) {
        for(const l of [-1,1]) box(body,ash,side*1.569,.348,z+.192*l,.112,.045,.045);
        soft(body,gold,side*1.498,.348,z,.067,.066,.443,.024);
      }
      panel(body,logo,side*1.778,.256,-1.932,1.18,.295,0,side*H,0,false);
      // Two pairs of tires with hubs, chunky fenders and mudflaps.
      for(const z of [-1.98,1.87]) {
        const wh=group(root,side*1.403,-.572,z); wheels.push(wh);
        tube(wh,black,0,0,0,.524,.538,0,0,H,20);
        tube(wh,ink,side*.27,0,0,.449,.063,0,0,H,20);
        tube(wh,ash,side*.314,0,0,.321,.055,0,0,H,16);
        tube(wh,iron,side*.35,0,0,.25,.04,0,0,H,14);
        tube(wh,red,side*.377,0,0,.153,.052,0,0,H,10);
        for(let i=0;i<6;i++) tube(wh,cream,side*.379,.2*cos(i*PI/3),.2*sin(i*PI/3),.028,.033,0,0,H,6);
        soft(body,darkRed,side*1.543,-.009,z,.55,.151,1.19,.047);
        for(const l of [-1,1]) box(body,darkRed,side*1.55,-.163,z+l*.621,.49,.123,.40,.96*l);
        box(body,ink,side*1.388,-.542,z+.693,.48,.53,.075);
      }
    }
    // Tailgate with reflective chevrons and banded bumper.
    soft(body,red,0,.239,2.9,3.43,.59,.123,.045);
    box(body,darkRed,0,.231,2.829,3.145,.414,.034);
    soft(body,cream,0,.56,2.882,3.468,.118,.16,.035);
    soft(body,iron,0,.623,2.882,3.446,.035,.142,.014);
    soft(body,iron,0,-.242,2.944,3.52,.195,.212,.046);
    panel(body,logo,0,.249,2.97,1.315,.326,0,0,0,false);
    panel(body,plate,0,-.223,3.055,.73,.178);
    for(const side of [-1,1]) {
      for(const x of [.49,1.399]) box(body,ash,x*side,.237,2.797,.11,.535,.036);
      for(let i=0;i<4;i++) box(body,i%2?cream:red,side*(.83+.15*i),.267,2.975,.114,.198,.031,0,0,-side*.516,light);
      for(const x of [.5,1.405]) box(body,warm,x*side,.456,2.769,.077,.113,.026,0,0,0,light);
      soft(body,black,side*1.304,-.183,3.025,.625,.235,.124,.04);
      for(let i=0;i<3;i++) box(body,i===2?gold:0xff3222,side*(1.122+i*.183),-.18,3.091,.163,.149,.02,0,0,0,light);
      halo(body,side*1.232,-.18,3.1,.752,0xff2316,.735);
    }
    // Short blunt nose, vent grille, chrome bumper and round twin lamps.
    soft(body,0xc0442d,0,.214,-3.099,3.48,1.18,.908,.147);
    soft(body,cream,0,.402,-3.39,3.49,.416,.365,.087);
    soft(body,ink,0,.239,-3.586,1.811,.498,.131,.065);
    for(let i=0;i<5;i++) box(body,ash,0,.073+i*.079,-3.655,1.728,.027,.028);
    soft(body,darkRed,0,.277,-3.69,1.069,.283,.067,.03);
    panel(body,logo,0,.277,-3.727,1.01,.25,0,PI,0,false);
    soft(body,iron,0,-.234,-3.526,3.623,.249,.372,.067);
    soft(body,steel,0,-.144,-3.685,3.504,.042,.054,.02);
    panel(body,plate,0,-.256,-3.717,.795,.199,0,PI);
    for(const side of [-1,1]) {
      const x=side*1.266;
      tube(body,darkRed,x,.354,-3.564,.32,.119,H,0,0,16);
      tube(body,iron,x,.354,-3.649,.269,.058,H,0,0,16);
      tube(body,steel,x,.354,-3.684,.222,.035,H,0,0,16);
      tube(body,0xfff3b9,x,.354,-3.714,.179,.047,H,0,0,16,light);
      flares.push(halo(body,x,.354,-3.79,1.52,0xffd78c,.67));
      soft(body,gold,side*1.554,.023,-3.582,.206,.093,.059,.022,0,0,0,light);
      box(body,gold,x,-.409,-3.56,.357,.11,.155);
      link(body,iron,side*1.669,.739,-2.861,side*1.91,1.035,-2.841,.03);
      soft(body,ink,side*1.91,1.139,-2.845,.276,.386,.108,.053,0,-side*.53);
      soft(body,0x72a4b6,side*1.877,1.139,-2.789,.235,.334,.032,.016,0,-side*.53);
      soft(body,0xc8e3ec,side*1.877,1.238,-2.779,.219,.042,.034,.015,0,-side*.53);
    }
    // The instrument binnacle sits above the dash, clear of the driver's sightline to the road.
    const pine=0x215558,shadow=0x102c35,walnut=0x883c2c,russet=0xbf603b,brass=0xe0ad5f,linen=0xffdda0;
    soft(body,pine,0,.574,-2.817,3.406,.385,.359,.061);
    soft(body,shadow,0,.742,-2.836,3.409,.097,.394,.037);
    soft(body,walnut,0,.65,-2.628,3.318,.133,.034,.016);
    box(body,brass,0,.573,-2.624,3.318,.016,.036);
    for(let x=-1.63;x<1.63;x+=.043)box(body,linen,x,.692,-2.608,.022,.004,.004);
    for(const x of [-1.61,-1.442,-.616,.614,1.434,1.61])tube(body,brass,x,.639,-2.597,.017,.012,H,0,0,8);
    // Low bonnet with two stamped ribs, amber clearance lamps and a slim mail-service stripe.
    for(const x of [-1.52,-.68,.68,1.52]){
      soft(body,darkRed,x,.804,-3.241,.043,.019,.424,.008);
      box(body,red,x,.816,-3.25,.021,.004,.409);
    }
    for(const x of [-1.454,1.454]){
      soft(body,ink,x,.818,-3.35,.182,.043,.081,.018);
      soft(body,warm,x,.843,-3.35,.142,.026,.062,.01,0,0,0,light)
    }
    for(const x of [-.148,.148])box(body,0xdab987,x,.807,-3.19,.052,.006,.441);
    for(const s of [-1,1]){
      const x=s*.696;
      soft(body,shadow,x,.814,-3.063,.641,.027,.104,.012);
      for(let i=0;i<10;i++)box(body,iron,x-.282+i*.062,.831,-3.063,.011,.016,.093);
      link(body,brass,1.643*s,.798,-3.032,1.622*s,1.088,-2.905,.018);
      link(body,iron,1.622*s,1.088,-2.905,1.657*s,.788,-2.705,.023);
      tube(body,brass,1.622*s,1.088,-2.905,.029,.022,H);
    }
    // Five o'clock post route. Analogue faces are painted once. Needles and gear readout move independently.
    const cluster=group(root,-1.03,.892,-2.854);cluster.scale.setScalar(.875);
    cluster.rotation.x=-.428;
    soft(cluster,shadow,0,0,-.034,1.024,.356,.185,.064);
    soft(cluster,walnut,0,.006,.044,.982,.313,.047,.034);
    soft(cluster,brass,0,.007,.067,.948,.297,.011,.015);
    soft(cluster,0x13383f,0,.007,.074,.936,.282,.011,.011);
    for(const x of [-.433,.433])for(const y of [-.101,.114]){
      tube(cluster,brass,x,y,.086,.013,.014,H,0,0,8);box(cluster,ink,x,y,.094,.018,.004,.002,0,0,.34)
    }
    function gauge(x,r,revs){
      const dial=group(cluster,x,.007,.08);
      tube(dial,black,0,0,.002,r+.018,.044,H,0,0,32);
      tube(dial,brass,0,0,.022,r+.01,.014,H,0,0,32);
      tube(dial,shadow,0,0,.031,r+.004,.011,H,0,0,32);
      panel(dial,dialFace(revs),0,0,.038,r*2,r*2);
      const pointer=group(dial,0,0,.042);
      box(pointer,0xf66f39,0,.32*r,0,r*.078,r*1.035,.004,0,0,0,light);
      box(pointer,0xffd06a,0,.611*r,.002,r*.026,r*.498,.004,0,0,0,light);
      tube(pointer,brass,0,0,.005,.118*r,.009,H,0,0,12,light);
      tube(pointer,black,0,0,.012,.066*r,.006,H,0,0,12);
      return pointer
    }
    const needle=gauge(0,.14,false),tach=gauge(-.29,.101,true);
    soft(cluster,black,.285,.011,.097,.203,.224,.037,.018);
    soft(cluster,brass,.285,.011,.116,.187,.208,.007,.01);
    panel(cluster,gearTex,.285,.011,.122,.179,.199);
    const highLamp=group(root);
    const tell=[]; // Headlights, clutch, brake, parking brake.
    for(let i=0;i<4;i++){
      const x=i<2?-.446:.446,y=.052-(i%2)*.08;
      tube(cluster,ink,x,y,.09,.02,.015,H);
      const lamp=group(cluster,x,y,.101);tell.push(lamp);
      tube(lamp,[0x89ddff,mint,warm,0xff5d43][i],0,0,0,.013,.008,H,0,0,10,light);
    }
    // Leather three-spoke steering wheel with raised stitching, a horn button and a brass centre ring.
    const grips=seats.map(()=>[v(),v()]);
    const wheel=group(root,-1.03,.735,-2.45);wheel.rotation.x=-.638;
    link(body,shadow,-1.03,.536,-2.813,-1.03,.735,-2.45,.061);
    part(wheel,new T.TorusGeometry(.226,.027,10,40),0x552b26,0,0,0);
    part(wheel,new T.TorusGeometry(.226,.012,7,40),walnut,0,0,.014);
    for(let i=0;i<74;i++){
      const a=i*PI/37;
      box(wheel,linen,sin(a)*.216,cos(a)*.216,.026,.009,.003,.002,0,0,-a)
    }
    for(const s of [-1,1]){
      soft(wheel,0x1d343d,s*.106,-.023,0,.207,.055,.033,.013,0,0,s*.13);
      soft(wheel,brass,s*.116,-.018,.02,.091,.025,.009,.004,0,0,s*.13);
      for(let i=0;i<3;i++)tube(wheel,black,s*(.093+.024*i),-.02+.003*i,.026,.006,.004,H);
      for(let i=-1;i<=1;i++)box(wheel,0x39211f,.225*s,.046*i,0,.069,.027,.067,0,0,s*i*.195)
    }
    soft(wheel,shadow,0,-.116,0,.063,.213,.034,.011);
    box(wheel,brass,0,-.146,.018,.022,.122,.006);
    tube(wheel,shadow,0,0,.011,.093,.059,H,0,0,24);
    tube(wheel,brass,0,0,.046,.083,.012,H,0,0,24,light);
    tube(wheel,darkRed,0,0,.058,.075,.016,H,0,0,24);
    tube(wheel,red,0,0,.069,.063,.01,H,0,0,24);
    box(wheel,gold,0,.226,0,.028,.058,.058,0,0,0,light);
    box(wheel,cream,0,0,.078,.065,.043,.006,0,0,0,light);
    for(const i of [-1,1])box(wheel,red,i*.015,.01,.082,.036,.006,.004,0,0,i*.51);
    // Five-speed floor selector, boot and bolted metal surround between driver and navigator.
    const shifter=group(root,-.545,.568,-2.487);
    soft(body,shadow,-.545,.252,-2.506,.269,.558,.347,.029);
    soft(body,brass,-.545,.531,-2.503,.235,.026,.31,.012);
    soft(body,black,-.545,.547,-2.508,.199,.023,.231,.009);
    for(const x of [-.093,.093])for(const z of [-.126,.126])tube(body,steel,-.545+x,.55,-2.503+z,.009,.014);
    for(let i=0;i<4;i++)tube(shifter,ink,0,.018*i,0,.082-i*.012,.025,0,0,0,10,paint,.095-i*.012);
    tube(shifter,steel,0,.154,0,.017,.193);
    tube(shifter,brass,0,.225,0,.037,.022);
    soft(shifter,russet,0,.269,0,.115,.099,.119,.028);
    soft(shifter,shadow,0,.318,0,.094,.012,.093,.006);
    const shiftFace=canvas(192,192,c=>{
      c.fillStyle='#152f32';c.fillRect(0,0,192,192);
      c.fillStyle='#f3e2b2';c.fillRect(32,92,128,7);
      for(let i=0;i<3;i++){
        c.fillStyle='#f3e2b2';c.fillRect(28+64*i,62,7,70);
        label(c,String(1+i*2),32+64*i,34,44,'#f3e2b2');
        label(c,i===2?'R':String(2+i*2),32+64*i,159,44,i===2?'#ff7446':'#f3e2b2')
      }
    });
    panel(shifter,shiftFace,0,.325,0,.088,.088,-H);
    const shiftTip=v();
    // An enamel airmail token on the left mirror stalk, swaying with the steering and suspension.
    const trinket=group(root,-1.884,.985,-2.79);
    link(body,ink,-1.882,.965,-2.808,-1.884,.989,-2.77,.014);
    tube(body,brass,-1.884,.958,-2.789,.026,.024);
    link(trinket,russet,0,0,0,.051,-.137,.112,.006);
    const tag=group(trinket,.053,-.159,.118);tag.rotation.y=.75;
    soft(tag,darkRed,0,0,0,.124,.094,.022,.009);
    box(tag,cream,0,0,.012,.109,.073,.004,0,0,0,light);
    tube(tag,red,0,-.002,.019,.013,.008,H,0,0,8,light);
    for(const i of [-1,1]){
      box(tag,red,i*.026,.015,.017,.057,.008,.004,0,0,i*.56);
      link(tag,red,.013*i,-.045,0,.021*i,-.118,.026,.008)
    }
    // Route book and headlamp switch.
    const book=group(root,0,.801,-2.535);book.rotation.x=-.811;
    soft(book,ink,0,0,-.023,.628,.419,.059,.025);
    panel(book,mapTex,0,0,.009,.578,.375);
    box(book,gold,0,.192,.02,.164,.045,.023);
    for(const l of [-1,1]) {
      grips[1][(l+1)/2].set(.32*l,.731,-2.426);
      grips[2][(l+1)/2].set(-1.14-.32*l,.665,.37);
    }
    soft(body,iron,1.03,.756,-2.624,.722,.295,.106,.047,-.26);
    for(let i=0;i<5;i++) {
      box(body,black,.859,.693+i*.036,-2.554-i*.011,.252,.018,.026,-.26);
    }
    link(body,steel,.711,.691,-2.555,.711,.691,-2.462,.026);
    link(body,steel,.711,.691,-2.462,1.037,.691,-2.462,.03);
    link(body,steel,1.037,.691,-2.462,1.037,.691,-2.555,.026);
    grips[4][0].set(.81,.696,-2.456);
    const switcher=group(root,1.183,.775,-2.598);
    tube(switcher,ink,0,0,.051,.068,.113,H);
    soft(switcher,gold,0,0,.123,.131,.069,.065,.02);
    grips[4][1].set(1.184,.775,-2.476);
    for(let j=0;j<4;j++) box(highLamp,mint,1.1+j*.05,.875,-2.576,.029,.054,.028,-.25,0,0,light);
    // Rescue station with an amber capstan and a rope status lamp.
    const levers=[],towingLight=group(root);
    soft(body,iron,1.14,.353,-.632,.731,.714,.304,.068);
    soft(body,ink,1.14,.702,-.643,.721,.097,.38,.038);
    for(let i=0;i<2;i++){
      const x=.927+.424*i;
      soft(body,black,x,.746,-.642,.091,.028,.316,.013);
      for(let j=0;j<5;j++) box(body,j===0?red:cream,x+.084*(i?1:-1),.756,-.756+.058*j,.041,.009,.01);
      const lever=group(root,x,.721,-.596);levers.push(lever);
      tube(lever,steel,0,.142,0,.023,.274);
      soft(lever,i?red:gold,0,.266,0,.165,.114,.098,.033);
      box(lever,cream,0,.269,.051,.087,.028,.009);
    }
    for(let i=0;i<5;i++)box(towingLight,gold,1.038+i*.051,.655,-.465,.03,.061,.042,0,0,0,light);
    const winchFace=canvas(384,104,c=>{
      c.fillStyle='#0f242d';c.fillRect(0,0,384,104);
      label(c,'救 援 绞 盘',192,53,64,'#ffc66c')
    });
    panel(body,winchFace,1.14,.76,-.526,.267,.068,-H);
    const reel=group(root,1.14,.823,-.703);
    for(const s of [-1,1]){
      soft(body,steel,1.14+s*.125,.785,-.705,.026,.096,.07,.008);
      tube(reel,brass,s*.103,0,0,.069,.021,0,0,H)
    }
    for(let j=0;j<12;j++)tube(reel,j%4?gold:cream,(j-5.5)*.015,0,0,.056,.013,0,0,H,12);
    box(reel,shadow,0,.055,0,.18,.006,.015);
    // Cab seats with colored seam, cargo watch faces the rear.
    seats.forEach(({x,z},i)=>{
      const sign=i===2?-1:1;
      soft(body,iron,x,.239,z,.59,.474,.5,.05);
      soft(body,leather,x,.446,z,.697,.114,.585,.052);
      soft(body,ink,x,.664,z+.279*sign,.707,.617,.136,.064,.086*sign);
      const badge=group(body,x,.69,z+.359*sign);
      badge.rotation.y=i===2?PI:0;
      badge.rotation.x=.086*sign;
      const seatFace=canvas(344,90,c=>{
        c.fillStyle='#1c373e';c.fillRect(0,0,344,90);
        c.fillStyle='#e0ad5f';c.fillRect(1,0,91,90);
        label(c,'0'+(i+1),45,47,60,'#102731');
        label(c,['司 机','副 驾','押 货','救 援','瞭 望'][i],222,45,53,'#ffebc4')
      });
      soft(badge,iron,0,0,0,.48,.136,.02,.01);
      panel(badge,seatFace,0,0,.012,.456,.12);
      for(const side of [-1,1]){
        tube(badge,brass,.289*side,0,0,.017,.019,H,0,0,8);
        box(badge,iron,.289*side,0,.01,.017,.004,.002,0,0,.6)
      }
      soft(body,leather,x,.673,z+.229*sign,.652,.556,.088,.042,.086*sign);
      soft(body,linen,x,.851,z+.374*sign,.539,.039,.026,.012);
      if(i===2) for(const s of [-1,1]) {
        link(body,ash,x+.32*s,.462,z-.15,x+.32*s,.66,z+.1,.028);
        soft(body,gold,x+.32*s,.666,z+.226,.073,.073,.379,.03);
      }
    });
    // Decorative upgrade: dashboard duck on a spring and side marker lights.
    const decor=group(root), duck=group(decor,-.527,.967,-2.919);
    tube(duck,darkRed,0,.005,0,.097,.023);tube(duck,ash,0,.039,0,.03,.059);
    ball(duck,gold,0,.094,0,.108,.077,.088);ball(duck,gold,0,.181,.017,.079,.073,.074);
    for(const s of [-1,1]) {
      ball(duck,ink,s*.036,.195,.081,.011,.014,.009);
      ball(duck,cream,s*.092,.105,0,.028,.042,.051);
      for(let i=0;i<13;i++) tube(decor,[mint,gold,0xff7e6f][i%3],s*1.666,.656,-2.54+.413*i,.036,.049,0,0,0,8,light);
    }
    soft(duck,red,0,.163,.102,.101,.03,.043,.011);
    // Crew: each head has a separate pivot for looking at cargo and blinking.
    const people=seats.map(({x,y,z},i)=>{
      const p=group(root,x,y,z), head=group(p,0,1.42,0), eyes=group(head,0,.006,-.257);
      const c=colors[i], shade=new T.Color(c).multiplyScalar(.45), skin=[0xffbc88,0xffd4b0,0xffcb9e,0xd98b61,0xffc696][i],
        hair=[0x321f22,0x582f26,0x80412a,0x2d2534,0x542932][i],
        eye=0x261e29, blush=0xf57f60;
      if(i===2) p.rotation.y=PI;
      const seated=group(p), hips=group(p,0,.591,0), legs=[];
      const mouth=group(head,0,-.101,-.248),laugh=group(head,0,-.103,-.253),
        talk=group(head,0,-.108,-.252),brows=group(head,0,.083,-.254),smilingEyes=group(head,0,.006,-.264);
      for(const s of [-1,1]){
        box(laugh,eye,s*.03,0,0,.072,.015,.017,0,0,s*.39);
        box(laugh,blush,s*.178,.052,.018,.054,.016,.012,0,-s*.3);
        for(const n of [-1,1])box(smilingEyes,eye,.109*s+n*.017,.009,0,.048,.013,.019,0,0,-n*.59)
      }
      ball(talk,eye,0,0,0,.051,.047,.016);
      ball(talk,blush,0,-.023,-.009,.034,.019,.012);
      box(talk,cream,0,.021,-.016,.062,.017,.008);
      laugh.visible=talk.visible=smilingEyes.visible=false;
      function express(amused,shock,radio,reach){
        mouth.visible=!amused&&!radio&&!shock;laugh.visible=!!amused&&!radio&&!shock;
        smilingEyes.visible=!!amused&&!shock;eyes.visible=!smilingEyes.visible;
        talk.visible=!!(radio||shock);talk.scale.y=shock?1.02:Math.max(.21,.58+.27*sin(29*radio)+.18*cos(21*radio));
        talk.scale.x=shock?.77:1;brows.position.y=.083+(shock?.031:reach?.017:amused?.019:0);
        if(shock)eyes.scale.y=1.18;
        eyes.position.y=.006+(reach?.011:0)
      }
      for(const side of [-1,1]) {
        soft(seated,iron,side*.133,.531,-.109,.235,.212,.488,.061,.048);
        soft(seated,iron,side*.141,.324,-.309,.208,.45,.221,.06,.163);
        soft(seated,black,side*.145,.097,-.374,.228,.169,.325,.05);
        box(seated,leather,side*.145,.048,-.377,.235,.044,.336);
        soft(seated,c,side*.145,.15,-.414,.222,.055,.045,.017,.24);
        const thigh=group(p),shin=group(p),shoe=group(p);
        thigh.visible=shin.visible=shoe.visible=false;
        soft(thigh,iron,0,0,0,.226,.39,.224,.068);
        ball(shin,iron,0,.145,0,.109,.11,.112,8);
        soft(shin,iron,0,0,0,.203,.34,.206,.061);
        soft(shin,leather,0,.119,-.083,.164,.135,.077,.033);
        soft(shoe,black,0,0,-.046,.228,.169,.325,.05);
        box(shoe,leather,0,-.075,-.049,.235,.044,.336);
        soft(shoe,c,0,.053,-.086,.222,.055,.045,.017,.24);
        legs.push({thigh,shin,shoe});
      }
      soft(p,c,0,.88,0,.503,.607,.386,.098);
      soft(hips,shade,0,.048,0,.514,.107,.391,.037);
      box(hips,ash,0,.052,-.206,.103,.074,.031);
      soft(hips,iron,0,-.027,0,.433,.131,.276,.055);
      box(p,cream,0,.865,-.198,.018,.406,.014);
      for(const side of [-1,1]) {
        soft(p,cream,.16*side,.928,-.183,.053,.345,.038,.018,0,0,-side*.091);
        soft(p,cream,.149*side,.906,.19,.059,.361,.032,.015,0,0,-side*.135);
        soft(p,shade,.124*side,.782,-.191,.162,.113,.052,.023);
        box(p,c,.124*side,.813,-.224,.14,.024,.016);
      }
      box(p,cream,0,.951,.198,.454,.057,.022);
      soft(p,ink,0,1.124,0,.474,.121,.403,.048);
      soft(p,cream,.092,1.003,-.209,.114,.079,.013,.005);
      for(const s of [-1,1]) box(p,red,.092+s*.022,1.015,-.217,.053,.01,.007,0,0,-s*.58);
      tube(p,skin,0,1.174,0,.115,.177);
      // Warm faces and deep hair caps. The local viewing direction is -Z.
      soft(head,skin,0,.004,-.021,.534,.485,.466,.123);
      soft(head,hair,0,.058,.107,.571,.493,.369,.112);
      for(const s of [-1,1]){
        ball(head,skin,s*.263,-.034,-.024,.052,.073,.059);
        soft(head,hair,s*.239,.108,-.107,.076,.19,.207,.032,-.184);
        box(head,blush,s*.17,-.069,-.239,.064,.027,.015,0,-s*.351);
        soft(eyes,eye,s*.109,0,0,.041,.077,.025,.012);
        box(eyes,0xfff8dd,s*.109+.005,.016,-.014,.014,.018,.004);
        soft(brows,hair,s*.114,0,0,.072,.019,.01,.004,0,0,s*(i===3?.25:-.11));
      }
      for(let j=-1;j<=1;j++) soft(head,hair,j*.117,.18,-.188,.145,.116,.17,.039,0,0,-.197);
      if(i===2) {
        ball(mouth,eye,0,-.001,.001,.038,.033,.014);
        ball(mouth,blush,0,-.015,-.006,.026,.014,.01);
      } else {
        for(const s of [-1,1]) box(mouth,eye,s*.022,.001,-.001,.052,.015,.014,0,0,s*(i===3?-.13:.397));
      }
      if(i===0) { // Driver's postal cap.
        soft(head,c,0,.275,.002,.633,.25,.597,.098);
        soft(head,shade,0,.18,-.289,.611,.056,.246,.027,-.104);
        box(head,cream,0,.27,-.299,.171,.11,.012);
        for(const s of [-1,1]) box(head,c,s*.036,.282,-.307,.087,.017,.009,0,0,-s*.578);
        tube(head,cream,0,.409,0,.045,.027);
        box(head,shade,0,.215,.298,.274,.053,.014);
        for(const s of [-1,1]) soft(head,hair,s*.042,-.077,-.259,.092,.024,.021,.01,0,0,-s*.18);
      } else if(i===1) { // Round glasses and a bobble hat.
        soft(head,c,0,.261,.018,.624,.248,.583,.107);
        soft(head,cream,0,.178,.008,.643,.104,.605,.044);
        ball(head,c,0,.427,.034,.083,.084,.081);
        for(const s of [-1,1]){
          part(head,new T.TorusGeometry(.089,.009,6,16),iron,s*.117,.001,-.277);
          box(head,iron,s*.239,.015,-.163,.017,.022,.228,0,s*.21);
          soft(head,hair,s*.252,-.081,.122,.106,.312,.269,.044);
        }
        box(head,iron,0,.019,-.277,.063,.018,.018);
      } else if(i===2) { // Pointed cat ears on the cargo watch's hood.
        soft(head,c,0,.232,.015,.648,.244,.605,.105);
        for(const s of [-1,1]) {
          soft(head,c,s*.265,.036,.086,.118,.332,.399,.059);
          tube(head,c,s*.217,.38,-.038,.021,.213,0,.794,-s*.252,4,paint,.16);
          tube(head,cream,s*.217,.381,-.113,.004,.12,0,.794,-s*.252,4,paint,.077);
        }
        box(head,cream,0,.21,-.295,.156,.056,.023);
        soft(head,c,0,0,.243,.508,.351,.158,.073);
      } else if(i===3) { // Racing headset and boom microphone.
        for(let j=-1;j<=1;j++) soft(head,hair,.134*j,.236,-.041,.158,.178,.457,.054,.133,0,-.161);
        soft(head,ink,0,.296,0,.631,.098,.134,.041);
        soft(head,c,0,.333,0,.574,.038,.111,.016);
        for(const s of [-1,1]){
          box(head,ink,.301*s,.144,0,.057,.271,.131);
          tube(head,ink,.303*s,0,-.015,.132,.108,0,0,H);
          tube(head,c,.358*s,0,-.015,.109,.036,0,0,H);
          tube(head,cream,.382*s,0,-.015,.037,.024,0,0,H,6);
        }
        link(head,ink,-.335,-.058,-.014,-.276,-.105,-.284,.014);
        link(head,ink,-.276,-.105,-.284,-.1,-.118,-.303,.014);
        ball(head,ink,-.101,-.118,-.303,.052,.033,.03);
      } else { // Night scout's head lamp.
        soft(head,c,0,.244,0,.646,.295,.59,.133);
        soft(head,shade,0,.146,0,.676,.066,.629,.032);
        soft(head,ink,0,.221,0,.67,.069,.612,.033);
        tube(head,ink,0,.224,-.305,.102,.096,H);
        tube(head,steel,0,.224,-.359,.083,.028,H);
        tube(head,0xfff4b2,0,.224,-.378,.061,.016,H,0,0,12,light);
        soft(head,hair,0,-.057,.29,.197,.296,.154,.068,-.358);
      }
      return {root:p,head,eyes,seated,hips,legs,express,mouth,brows,laugh,talk,smilingEyes};
    });
    bake();
    let last=0,handShift=0,wasReverse=false,directionChange=false;
    function update(t,state={}) {
      const {speed=0,steer=0,high=false,boost=false}=state;
      const dt=Math.min(.1,Math.max(0,t-last));last=t;
      const jitter=Math.min(1,Math.abs(speed)/17), lean=Math.min(1,Math.max(-1,steer));
      for(const [j,o] of wheels.entries()){
        const lost=state.edge?.loss?.[[0,2,1,3][j]]||0;
        const sag=(state.edge?.roll||0),pitch=(state.edge?.pitch||0);
        const suspension=Math.min(.21,Math.max(-.21,.98*sin(sag)+.56*Math.abs(pitch)-o.position.x*sin(sag)+o.position.z*sin(pitch)));
        o.position.y=-.572+suspension*(1-lost)-lost*.17;
        o.rotation.order='YXZ';o.rotation.y=j%2===0?-lean*.32:0;
        o.rotation.x-=speed*dt/.524;
      }
      wheel.rotation.z=-lean*1.13;
      if(Number.isFinite(state.wheelAngle))for(const j of [0,2])wheels[j].rotation.y=-state.wheelAngle;
      const {engineOn=true,neutral=false,gear=1,stick=false,shifting=0,reverse=false,rpm=0,braking=false,parking=false,clutch=false}=state;
      needle.rotation.z=2.3-4.6*Math.min(1,Math.abs(speed)*.036);
      tach.rotation.z=2.3-4.6*Math.min(1,engineOn?Math.max(0,rpm)/7000:0);
      refreshGears(state);refreshBook(state.nav);
      highLamp.visible=!!high;towingLight.visible=!!state.hooked;reel.rotation.x+=(state.winchPull||0)*dt*4;
      tell[0].visible=high;tell[1].visible=clutch;tell[2].visible=braking;tell[3].visible=parking;
      switcher.rotation.z=high?.69:-.33;
      decor.visible=!!state.decor;
      duck.rotation.z=-lean*.54+sin(t*6.2)*.097;
      duck.rotation.y=.24*sin(t*3);
      // Keep the automatic selector in its forward detent through torque changes.
      // Holding G moves the hand and lever before the gearbox engages on release.
      if(shifting<=0)directionChange=false;
      else if(reverse!==wasReverse)directionChange=true;
      wasReverse=reverse;
      const selecting=Number.isInteger(state.pick);
      const hold=selecting||shifting>0&&(stick||reverse||directionChange);
      handShift+=((hold?1:0)-handShift)*(1-Math.exp(-dt*(hold?34:18)));
      const slot=selecting?state.pick:neutral?0:reverse?-1:stick?gear:3;
      const lane=slot===0?0:slot<0?1:Math.floor((slot-1)*.5)-1;
      const targetZ=slot===0?0:slot<0?.23:(slot%2?-.213:.213);
      const follow=1-Math.exp(-dt*32);
      shifter.rotation.z+=(-lane*.136-shifter.rotation.z)*follow;
      const cross=Math.min(1,Math.abs(shifter.rotation.z+lane*.136)*14);
      shifter.rotation.x+=(targetZ*(1-cross)-shifter.rotation.x)*follow;
      trinket.rotation.z+=(-.45*lean*jitter+(state.roll||0)*.49+.038*sin(t*4)-trinket.rotation.z)*Math.min(1,dt*8);
      trinket.rotation.x=(braking?-.27:0)+.05*sin(t*7)*jitter;
      for(const flare of flares)flare.scale.setScalar(high?2.54:1.46);
      for(let i=0;i<2;i++) {
        grips[0][i].set(i?.212:-.212,.077,.009).applyQuaternion(wheel.quaternion).add(wheel.position);
        levers[i].rotation.x=state.hooked?-.18-(state.winchPull||0)*.16:.26;
        grips[3][i].set(0,.266,0).applyQuaternion(levers[i].quaternion).add(levers[i].position);
      }
      if(handShift>.001){
        shiftTip.set(0,.282,.022).applyQuaternion(shifter.quaternion).add(shifter.position);
        grips[0][1].lerp(shiftTip,handShift);
        grips[0][1].y+=.064*sin(handShift*PI);
      }
      for(let i=0;i<5;i++) {
        const {head,eyes}=people[i];
        head.position.y=1.42+sin(t*3.21+i*1.41)*.009+jitter*sin(t*14+i*.51)*.009;
        head.rotation.x=(i===1?-.137:0)+.043*sin(t*2.22+i)+jitter*.028*sin(t*14);
        head.rotation.y=sin(t*1.36+i*2.3)*.169+sin(t*.54+i)*.11-.17*lean;
        head.rotation.z=.04*cos(t*1.723+i)+.106*lean*jitter;
        const blink=(t+i*.879)%(3.57+i*.21);
        eyes.scale.y=Math.min(1,.12+Math.abs(blink-.13)*12);
      }
    }
    update(0);
    return {people,grips,update,wheel,get handShift(){return handShift}};
  };
})();
