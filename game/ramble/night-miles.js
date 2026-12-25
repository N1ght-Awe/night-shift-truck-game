// 夜班线路。全部事件用路线种子和弧长生成，操控、判定、路标读取同一份表。
// 路面数值每个物理步按四个轮胎的落点取样，车头越过湿区不等于后轮也出了湿区。
const nightMiles=(()=>{
 const netLengths=[274,1920,3240],netLabels=['练手 274 m','夜班 1.92 km','远行 3.24 km'];
 const localLabels=['短途','夜班','远行'],preference='nightCourier.mileage.v1';
 const tireNames=['左前','右前','左后','右后'];
 const paths=[
  {title:'干燥',mu:1,roll:0,dent:0,salt:0,col:0x3a444d,tip:'留意前方弯道'},
  {title:'积水',mu:.63,roll:.19,dent:.05,salt:0,col:0x5198b5,tip:'先减速，再轻打方向'},
  {title:'碎石',mu:.74,roll:.81,dent:.75,salt:.012,col:0xcf9868,tip:'避开深色车辙，护好货'},
  {title:'搓板路',mu:.84,roll:.41,dent:1,salt:.006,col:0xa99882,tip:'压低车速，伸手扶货'},
  {title:'泥浆',mu:.55,roll:1.36,dent:.46,salt:.003,col:0x895d4f,tip:'少打方向，走硬路肩'}
 ];
 let local=1,net=1;
 try{const k=localStorage.getItem(preference);if(['0','1','2'].includes(k))local=+k}catch{}
 const length=(base)=>Math.round(base*[1,1.86,2.56][local]/6)*6;
 function choose(i){if(![0,1,2].includes(i))return;local=i;try{localStorage.setItem(preference,String(i))}catch{}}
 function netSelect(i){if([0,1,2].includes(i))net=i}
 function lobby(host){
    return '<div class="mileagePicks"><small>线路</small>'+netLabels.map((s,i)=>'<button data-lan="distance-'+i+'" aria-pressed="'+(i===net)+'" '+(host?'':'disabled')+'>'+s+'</button>').join('')+'</div>'
 }
 function chooseLine(i){
   return '<div class="mileagePicks localMiles"><b>跑商路程</b>'+localLabels.map((s,j)=>'<button data-party="miles" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+s+'　'+['1.2–1.7','2.1–3.2','2.9–4.4'][j]+' km</button>').join('')+'</div>'
 }
 const mile=()=>G.miles;
 const online=()=>carLink.road;
 const gates=()=>G.total===274?[60,134,211]:Array.from({length:G.total>2500?8:6},(_,i)=>Math.round(80+i*(G.total-155)/(G.total>2500?7:5)));
 const safeLabel=k=>paths[k]?.title||paths[0].title;
 function build(){
   if(G.miles)G.miles.enabled=false;
   const j=G.miles={lane:[],calls:[],boxes:[],pumps:[],heat:0,rubber:[100,100,100,100],kits:2,mu:1,front:1,back:1,drag:0,noise:0,kind:0,fx:0,vib:0,pitch:0,roll:0,load:0,peak:0,shock:0,lat:0,steer:0,yawRate:0,slide:0,drive:0,brake:0,step:0,stamp:-10,tip:'',tipTo:0,total:0,flags:0,notify:0,mark:0,trail:null,token:null};
   if(G.total<240||schoolTrip.road)return;
   let seed=(seedCode*5+G.leg*67897+0x3105)>>>0;
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const end=G.total,starts=G.fork?214:0;
   const stops=G.travel?.stops.map(s=>s.s)||[],posts=online()?gates():[];
   const ok=(s,margin=0)=>s>starts+8&&s<end-52&&stops.every(q=>Math.abs(q-s)>48+margin)&&posts.every(q=>Math.abs(q-s)>39+margin);
   const busy=[];
   function place(goal,range=62,margin=0){
     for(let i=0;i<=range;i+=6)for(const s of [goal-i,goal+i])if(ok(s,margin)&&busy.every(q=>Math.abs(q-s)>49+margin)){busy.push(s);return s}
     return 0
   }
   if(end>=650){
     if(online()){
       G.hazards=[];
       for(let s=142;s<end-56;s+=104+Math.floor(rand()*32)){
         const side=rand()<.5?-1:1;
         if(ok(s))G.hazards.push({s,x:side*(.97+rand()*.98),r:.64+rand()*.41})
       }
     }
     for(let s=starts+Math.floor(89+rand()*28);s<end-102;s+=205+Math.floor(rand()*86)){
       const at=place(s,84);if(!at)continue;
       const from=rand()<.5?-1:1,span=Math.floor(33+rand()*32);
       let kind=1+Math.floor(rand()*4);if(j.lane.at(-1)?.kind===kind)kind=1+kind%4;
       j.lane.push({s:at,end:at+span,kind,edge:from,wide:kind===3||rand()<.31});
     }
     for(let k=0;k<Math.max(1,Math.round(end/1080));k++){
       const s=place(Math.round((k+.6)*end/Math.max(1,Math.round(end/1080))),155);
       if(s)j.pumps.push({s,used:0})
     }
     const side=rand()<.5?-1:1;
     for(let i=0,s=starts+Math.floor(115+rand()*80);s<end-255;s+=Math.floor(659+rand()*148),i++){
       const pickup=place(s,149);
       if(!pickup)continue;
       const drop=place(pickup+223+Math.floor(rand()*55),104);
       if(drop-pickup>95)j.calls.push({s:pickup,to:drop,side:i%2?-side:side,state:0,by:-1,help:-1,age:0,mask:0});
     }
     for(let s=starts+Math.floor(252+rand()*103);s<end-72;s+=396+Math.floor(rand()*122)){
       const at=place(s,134);if(at)j.boxes.push({s:at,side:rand()<.5?-1:1,start:-1,hit:0})
     }
     // 先给邮袋留出完整的牵引、投递、倒车拾回窗口，再在其间放置可抓的补给。
     if(!j.calls.length){
       const easy=[];
       for(let z=starts+38;z<end-66;z+=5)if(ok(z,-9)&&j.pumps.concat(j.boxes).every(p=>Math.abs(z-p.s)>21))easy.push(z);
       const s=easy[0],to=easy.find(z=>z>s+131);
       if(to)j.calls.push({s,to,side,state:0,by:-1,help:-1,age:0,mask:0})
     }
     if((G.travel&&!trial||online())&&end>950){
       const safe=z=>ok(z,-6)&&busy.every(p=>Math.abs(p-z)>30)&&j.calls.every(c=>z<c.s-38||z>c.to+50);
       for(let zone=0;zone<(end>2550?2:1);zone++){
          const start=starts+Math.round((end-starts)*((zone?.63:.22)+.07*rand()));
          for(let n=0;n<136;n++){
             const s=start+(n%2?-1:1)*Math.ceil(n/2)*7;
             if(!safe(s))continue;
             j.calls.push({s,to:s,side:rand()<.5?-1:1,supply:true,state:0,by:-1,help:-1,age:0,mask:0});break
          }
       }
     }
     j.calls.sort((a,b)=>a.s-b.s);
     // 不让坑洞被临时摊位、邮包板或滚桶遮住。
     const data=j.calls.flatMap(x=>[x.s,x.to]).concat(j.pumps.map(x=>x.s),j.boxes.map(x=>x.s));
     G.hazards=G.hazards.filter(h=>h.fork||data.every(s=>Math.abs(h.s-s)>10));G.pitCount=G.hazards.length;
     weatherFront.build(j)
   }else{
     const s=end===274?82:Math.max(82,Math.round(end*.56));
     j.lane.push({s,end:s+27,kind:1,wide:false,edge:1});
     if(end>=240)j.calls.push({s:31,to:157,side:rand()<.5?-1:1,state:0,by:-1,help:-1,age:0,mask:0})
   }
 }
 function init(){
   const j=mile();if(!j)return;
   j.enabled=!!(mode==='drive'&&!G.bazaar&&!practice&&!G.parcelCase&&!schoolTrip.road);
   if(!j.enabled)return;
   j.fresh=true;
   j.kits=G.total>2300?3:2;
 }
 const eligible=()=>!!mile()?.enabled&&mode==='drive'&&!practice&&!G.bazaar&&!G.parcelCase&&!schoolTrip.open();
 function roadAt(j,w){
   for(const lane of j.lane){
     if(w.s<lane.s||w.s>lane.end)continue;
     if(Math.abs(w.x)> (G.cliff?3.69:4.42))continue;
     if(lane.wide||lane.edge*w.x>-.1+Math.sin(.37*w.s)*.19)return lane.kind
   }
   return 0
 }
 function sample(body,dt){
   const j=mile();if(!j)return;
   let front=0,back=0,drag=0,noise=0,kind=0,left=0,right=0;
   const enabled=eligible(),speed=G.speed;
   for(let i=0;i<4;i++){
     const p=body.wheels[i],k=enabled?roadAt(j,p):0,s=paths[k];
     if(k)kind=k;
     const tire=1-Math.max(0,100-j.rubber[i])*.0031;
     const mu=(1-(1-s.mu)*clamp(.51+speed*.036,.52,1))*tire*weatherFront.effects(p,k,speed);
     if(i<2)front+=mu*.5;else back+=mu*.5;
     if(i&1)right+=mu*.5;else left+=mu*.5;
     const offRoad=G.shift&&meta.up.mud&&(k===4||k===2);
     drag+=s.roll*(offRoad?.14:.25);noise+=s.dent*.25;
     if(enabled&&speed>5)j.rubber[i]=Math.max(17,j.rubber[i]-dt*speed*(s.salt*(offRoad?.54:1)+(G.drift&&i>=2?.116:0)))
   }
   j.front=front;j.back=back;j.mu=(front+back)*.5;j.pull=right-left;
   j.kind=kind;j.drag=drag;j.noise=noise;
   j.load=Math.round(G.weight*1590)+goods.reduce((n,o)=>n+(!o.dead&&o.bill?.kind===o.kind?o.bill.extraKG||0:0),0);
   // 乘员、货物都增加惯性，人数只计当前车内的真人和本机选中的同伴。
   G.weight=(j.load*1.75+Math.max(0,lineup.members().filter(c=>!c.loose&&!c.offTruck).length-1)*61)/1480;
   j.peak=Math.max(j.peak,G.s);j.heat=Math.max(0,j.heat-dt*(2.46+speed*.18));
 }
 function transmission(dt,gas,brake,steer,drift){
    const j=mile(),v=G.speed;
    j.drive=ease(j.drive,gas&&!brake&&G.engineOn&&!G.parking?1:0,gas?5.6:10,dt);
    G.throttle=j.drive;
    j.brake=ease(j.brake,brake||G.parking?1:0,brake?15:25,dt);
    const response=clamp(3.25-v*.074,1.42,3.25);
    const reversing=steer*j.steer<0;
    const rate=!steer?4.28+v*.076:reversing?5.47:response;
    j.steer=clamp(j.steer+clamp(steer-j.steer,-rate*dt,rate*dt),-1,1);
    const cmd=j.steer*(.55+.45*Math.abs(j.steer));
    G.steer=ease(G.steer,cmd,steer?16:22,dt);
    if(!steer&&Math.abs(G.steer)<.0007)G.steer=0;
    const travel=.476/(1+.0144*v*v);
    G.wheelAngle=travel*G.steer*(drift?1.33:1)
 }
 function drag(dt,v,brake,connected,gear){
   const j=mile(),r=G.parking?10.6:keys.Space?12.55:8.68,fade=1-.27*clamp((j.heat-68)/32,0,1);
   const coast=.82+.04*v+.0016*v*v+(connected&&G.engineOn?.84/gear:0);
   const force=(brake||G.parking)?Math.max(coast,r*j.mu*fade*(.26+.74*j.brake)/(1+.76*G.weight)):coast;
   if(brake&&v>.44)j.heat=Math.min(100,j.heat+dt*v*force*.183);
   return Math.max(0,v-dt*(force+j.drag))
 }
 function force(dt,pull){
   const j=mile();
   return Math.max(.34,pull*(.63+.37*j.back)*weatherFront.power(G.speed)-j.drag*.82)*G.edge.traction
 }
 function lateral(dt,sign,drift,brake){
    const j=mile(),v=G.speed;
    const mix=clamp((v-1.8)/7,0,1);
    // 接地力与刹车共用。路面给的是侧向力上限，没有任何指向路中心的角度修正。
    const available=9.55*j.front*(1-(brake?.24:0))*(1-.28*G.weight);
    j.slide=ease(j.slide,drift?1:0,drift?6.6:4.8,dt);
    const wish=sign*v*Math.tan(G.wheelAngle)/3.85,limit=available/Math.max(2,v);
    const actual=clamp(wish,-limit,limit)*(1+j.slide*.39)*G.edge.traction;
    j.yawRate=ease(j.yawRate,actual,Math.max(6.2,15.2*j.front-4*j.slide),dt);
    const slip=clamp(j.yawRate*(.039+mix*((1-j.back)*.18+.322*j.slide)), -.39,.39);
    G.sideSlip=ease(G.sideSlip,slip,7.9*j.back+4.1-4.6*j.slide,dt);
    if(!drift&&Math.abs(G.sideSlip)<.0003)G.sideSlip=0;
    return j.yawRate+(brake?-j.pull*.044*sign*mix:0)
 }
 function stopped(dt){
   const j=mile();if(!j)return;j.slide=j.yawRate=0;j.brake=G.braking?1:0
 }
 function damage(index,force){
   if(!eligible()||force<1.8)return;
   weatherFront.bump(index,force);
   const j=mile();j.rubber[index]=Math.max(17,j.rubber[index]-(force-1.8)*(meta.up.shock?1.22:2.55));
   if(j.rubber[index]<62&&t-j.stamp>7){j.stamp=t;tip(tireNames[index]+'轮磨损　·　停车后 Tab 检修')}
 }
 function tip(text,until=3.25){const j=mile();if(j){j.tip=text;j.tipTo=t+until}}
 function ride(dt){
   const j=mile();if(!j)return;
   const mag=Math.min(1,G.speed/15),pull=G.az;
   j.step+=G.speed*dt;
   const roadShake=j.noise*mag*(meta.up.shock?.57:1);
   const roughness=roadShake*(Math.sin(j.step*4.7)*.68+Math.sin(j.step*9.1)*.32);
   j.vib=ease(j.vib,roughness*.039,23,dt);
   j.pitch=ease(j.pitch,clamp(pull*.0031,-.043,.027)+roughness*.009,6,dt);
   j.roll=ease(j.roll,clamp(-G.ax*.0023,-.04,.04)+j.vib*.32,8.2,dt);
   if(!eligible())return;
   if(roadShake>.57&&G.speed>10&&!carLink.guest&&j.step>j.shock){
      j.shock=j.step+4.8;jolt(.59*roadShake,Math.sin(j.step)>0?1:-1,0)
   }
 }

 // 路面覆盖层使用原道路的分块和灯光着色器，不新增按米绘制的网格。
 function paint({loc,quad}){
   const j=mile();if(!j)return;
   weatherFront.paint({loc,quad});
   const width=G.cliff?3.69:4.42;
   let seed=seedCode>>>0;
   const rand=()=>((seed=Math.imul(seed,747796405)+2891336453>>>0)/4294967296);
   const mark=(s,text,side,col='#11695e',w=3.15)=>{
      const {box,sign,glow}=loc(s),x=side*(width+.08);
      box(x,1.48,.1,.102,2.96,.12,0x384259);
      box(x,2.87,.12,w+.12,1.07,.112,0xffdf9e);
      sign(x,2.87,.037,w,1,text,col,'#fff6d3');
      box(x,3.52,0,.64,.11,.13,0xffcf5a);glow(x,3.56,-.17,1.67,1,0xffca63);
      box(x,.82,0,.138,.32,.14,0xff9a36)
   };
   for(const l of j.lane){
     const info=paths[l.kind],wet=l.kind===1||l.kind===4;
     mark(l.s-24,(l.wide?'':l.edge>0?'右侧':'左侧')+info.title,l.edge,wet?'#205775':'#96552c',3.32);
     const profile=(s)=>{
       const edge=Math.sin(.37*s)*.19-.1,rim=width-.04;
       return l.wide?[-rim,rim]:l.edge>0?[edge,rim]:[-rim,-edge]
     };
     for(let s=l.s;s<l.end;s+=1){
       const a=loc(s).p,b=loc(s+1).p,[x1,x2]=profile(s),[x3,x4]=profile(s+1),f=(s-l.s);
       const d=.029;
       // 轮迹按左右车轮距离排布，道床边缘用短碎片过渡，不跨过白线。
       for(const sign of [-1,1]){
         if(!l.wide&&l.edge!==sign)continue;
         const x=sign*(1.405+.085*Math.sin(.27*s)),pad=.233+rand()*.162;
         const r=wet?.038:.05;
         quad(a(x-pad,r),a(x+pad,r),b(x+pad,.041),b(x-pad,.041),l.kind===1?0x7fb7c9:l.kind===4?0x563a34:l.kind===2?0x97826a:0x9a8068,wet?.8:.83);
       }
       if(f===0||s+1===l.end){
         const lead=f===0?-1:1;
         for(let k=0;k<14;k++){
            const c=x1+(x2-x1)*(k+.5)/14,w=(x2-x1)/13.9,len=rand()*2.7+.06;
            loc(s+(lead>0?1:0)+lead*len*.5).box(c,.02,0,w,.018,len,info.col)
         }
       }
       quad(a(x1,d),a(x2,d),b(x4,d),b(x3,d),info.col,wet?.61+rand()*.024:.79+rand()*.12);
       if(l.kind===3){
          for(const u of [.12,.57])loc(s+u).box((x1+x2)/2,.041,0,(x2-x1)*.95,.049,.126,0xc9b089)
       }else{
          const {box}=loc(s+.5);
          for(let n=0;n<(wet?4:10);n++){
            const x=x1+.09+rand()*(x2-x1-.18),wide=rand()*(wet?.93:.18)+.045;
            box(x,wet?.036:.05,rand()-.5,Math.min(x2-x+.08,wide),wet?.006:.048+rand()*.06,wet?.043:.068+rand()*.17,
              l.kind===1?(n%3?0x6695a3:0x9fc4d4):l.kind===4?(n%3?0x7f614f:0x9e8c6b):(n%3?0x998876:0xc8bd9a))
          }
       }
       if(f%7===0){
          const {box,glow}=loc(s),x=l.edge*(width-.05);
          box(x,.37,0,.124,.72,.125,0x323b49);box(x,.71,0,.152,.19,.157,0xffb441);glow(x,.71,-.09,.82,.81,0xfb9e45)
       }
     }
   }
   for(const call of j.calls){
     for(const stop of call.supply?[0]:[0,1]){
       const side=call.side,s=stop?call.to:call.s,x=side*(width-.18),col=call.supply?0x447dd1:stop?0xf79c35:0x27ac99;
       const {box,glow}=loc(s);
       mark(s+(stop?4.8:1),call.supply?'伸手补给':stop?'抛进橙圈':'招手捎信',side,call.supply?'#195377':stop?'#ad4a2d':'#166458',3.18);
       box(x,.1,0,1.04,.19,1.26,0x272e48);box(x,.88,0,.77,1.52,.91,col);box(x,1.65,0,.9,.096,1.02,0xffe4ae);
       box(x,1.28,-.49,.6,.16,.07,0x192642);box(x,1.54,-.51,.54,.054,.076,0xfee269);
       box(x,1.88,.26,.085,.71,.085,0x1a2b41);glow(x,2.22,.23,2.85,2.85,col);box(x,2.25,.22,.35,.28,.35,col);
       for(const d of [-7,7]){
          const c=loc(s+d);for(let i=-4;i<=4;i++)c.box(i*.81,.041,0,.58,.023,.23,col)
       }
     }
   }
   for(const r of j.pumps){
      mark(r.s+2,'停靠补胎',1,'#285a74',3.43);
      const x=width+.04,{box,glow}=loc(r.s);
      box(x,.21,.12,1,.42,1.17,0x34364b);box(x,1.06,.12,.78,1.53,.83,0x5872a3);
      box(x,1.42,-.317,.55,.49,.066,0xb1f1de);box(x,2.06,0,1.27,.17,1.07,0xffce61);glow(x,2.06,-.35,2.6,1.12,0x75ffc7);
      for(const d of [-9,9])for(let i=0;i<5;i++)loc(r.s+d).box(i*.85,.043,0,.64,.025,.21,0x5be4cd);
   }
   for(const o of j.boxes)mark(o.s+5,'滚桶出没',o.side,'#954632',3.15)
 }
 const bagScale=.355;
 const modelCache={};
 function prop(kind){
   if(modelCache[kind])return modelCache[kind];
   const T=THREE,g=new T.Group(),color=c=>new T.MeshStandardMaterial({color:c,roughness:.68,flatShading:true,emissive:c,emissiveIntensity:.31});
   const piece=(geo,c,x,y,z)=>{const m=new T.Mesh(geo,color(c));g.add(m);m.position.set(x,y,z);return m};
   const box=(x,y,z,w,h,d,c)=>piece(new T.BoxGeometry(w,h,d),c,x,y,z);
   const ring=(x,y,z,w,h,c)=>piece(new T.CylinderGeometry(w,w,h,12),c,x,y,z);
   const dark=0x272f4b,cream=0xffedb3;
   if(kind==='supply'){
     shiftArt.crate(g,0x4375b3,.58);
     for(const side of [-1,1]){
        box(0,0,.257*side,.137,.038,.02,cream);
        box(0,0,.257*side,.038,.137,.02,cream)
     }
     g.userData.edge=piece(new T.TorusGeometry(.49,.02,5,32),0xb8ecff,0,0,0);
     root.add(g)
   }else if(kind==='bag'){
     box(0,-.019,0,.61,.461,.32,0x16ad99);
     box(0,.108,.072,.657,.253,.234,0x5cdeba);box(0,.053,.189,.233,.074,.034,0x136857);
     for(const side of [-1,1]){box(side*.223,0,0,.065,.492,.365,0x243e4c);box(side*.223,-.03,.193,.095,.108,.03,0xffbf3e)}
     box(0,.336,0,.252,.04,.077,cream);
     for(const sign of [-1,1])box(sign*.113,.276,0,.04,.139,.077,cream);
     box(0,-.045,.224,.224,.167,.028,cream);
     for(const sign of [-1,1])box(sign*.054,-.013,.244,.132,.022,.016,0xaf623c).rotation.z=sign*.52;
     const hoop=piece(new T.TorusGeometry(.49,.016,5,32),0xffca55,0,0,0);g.userData.edge=hoop;
     root.add(g)
   }else{
     const h=new T.Group();g.add(h);const items=[];
     items.push(ring(0,0,0,.511,1.15,0xf77a2e));
     for(const y of [-.55,.55,-.22,.22])items.push(ring(0,y,0,.538,Math.abs(y)>.3?.09:.154,Math.abs(y)>.3?dark:cream));
     for(let i=0;i<6;i++){const u=i*Math.PI/3;items.push(box(.509*Math.sin(u),.005,.509*Math.cos(u),.126,.24,.016,0x763728));items.at(-1).rotation.y=u}
     for(const m of items)h.add(m);h.rotation.x=Math.PI/2;
     scene.add(g)
   }
   g.visible=false;modelCache[kind]=g;return g
 }
 function localPoint(s,x,height){
   const p=road.pose(s),q=road.pose(G.s),a=q.yaw+G.ang;
   const dx=p.x+x*Math.cos(p.yaw)-q.x-G.x*Math.cos(q.yaw),dz=p.z-x*Math.sin(p.yaw)-q.z+G.x*Math.sin(q.yaw);
   return V(dx*Math.cos(a)-dz*Math.sin(a),height-1.1,dx*Math.sin(a)+dz*Math.cos(a))
 }
 function bag(j,call){
   if(!call)return null;
   if(!j.token||j.token.call!==call){
     const obj=prop(call.supply?'supply':'bag');j.token={kind:'mail',postbag:true,call,obj,p:V(0,0,0),v:V(0,0,0),r:bagScale,h:.245}
   }
   const o=j.token;
   if(call.state===0)o.p.copy(localPoint(call.s,call.side*(G.cliff?3.03:3.68),2.57+.064*Math.sin(t*4)));
   if(call.state===2)o.p.set(-1.27,1.16,.42);
   return o
 }
 const current=()=>mile()?.calls.find(c=>c.state>=0&&c.state!==3);
 function focus(){
    if(!eligible())return;
    const c=current();if(!c||![0,5].includes(c.state)||!c.state&&Math.abs(c.s-G.s)>9)return;
    const o=bag(mile(),c);return eye().distanceTo(o.p)<7.7?o:null
 }
 function aimed(other){
    const o=focus();if(!o||other?.loose||crew[seat].loose)return other;
    const ray=o.p.clone().sub(eye()),len=ray.length();return ray.normalize().dot(dir())>Math.cos(Math.atan2(.71,len)+.029)?o:other
 }
 function distant(){
    const j=mile();return j?.token?.call.state===1?j.token:focus()
 }
 function tug(o,h,dest,dt){
   const c=o.call;
   if(![0,1,5].includes(c.state))return;
   if(c.state!==1){c.state=1;c.by=seat;c.picker=names[seat];c.age=0;o.v.set(0,0,0);tip(names[seat]+'勾住'+(c.supply?'补给箱':'邮袋')+'了！向下滚轮，把它拉进车里')}
   c.mask|=1<<seat;
   const aim=dest.clone();aim.y=clamp(aim.y,.62,2.0);
   if(h.len<=1.26){aim.x=clamp(aim.x,-1.3,1.3);aim.z=clamp(aim.z,-2.35,2.45)}
   const error=aim.sub(o.p);h.force=clamp(error.length()*.75,0,1);
   const f=error.multiplyScalar(135).addScaledVector(o.v,-18).clampLength(0,94);
   o.v.addScaledVector(f,dt);
 }
 function releaseBag(o){
    o.dead=true;
    for(const i of lineup.here){const a=carLink.live?roomSim.actor(i):i===seat?hands:null;
      if(a)for(let n=0;n<a.length;n++)if(a[n]?.o===o)a[n]=null
    }
 }
 function updateBag(j,c,dt){
   if(!c)return;
   if(c.state===0){
      if(G.s>c.s+11)c.state=-1;
      else if(Math.abs(G.s-c.s)<16)bag(j,c);
      return
   }
   const o=bag(j,c);
   if(c.state===1){
      c.age+=dt;const linked=held(o);
      o.v.y-=dt*4.7;o.v.multiplyScalar(Math.exp(-dt*1.1));o.p.addScaledVector(o.v,dt);
      const inside=Math.abs(o.p.x)<1.68&&o.p.z> -2.9&&o.p.z<2.98&&o.p.y>-.16;
      if(inside&&c.age>.175){
        if(c.supply){
          releaseBag(o);c.state=3;j.kits=Math.min(4,j.kits+1);
          if(G.shift)G.shift.rolls++;
          const msg=names[c.by]+'捞到了补给！胶带 +1，补胎工具至多带 4 份';
          tip(msg);event(msg,c.by);signal(9,c.by);audio('receive');return
        }
        releaseBag(o);c.state=2;signal(1,c.by);audio('receive');tip(names[c.by]+'收好信袋　·　靠近橙圈后 R 看圈，F 抛投');
        event(names[c.by]+'收到了路边邮袋',c.by)
      }else if(!linked&&c.age>.32){
        releaseBag(o);
        if(c.pos){c.state=5;o.dead=false;tip('没拉上来，还能再伸手。')}
        else if(Math.abs(c.s-G.s)<9){c.state=0;o.dead=false;tip('没拉上来，靠近再抓一次。')}
        else {c.state=-1;tip('没拉进车，继续下一站。')}
      }
   }
   dropRing.step(j,c,o,dt,signal,tip,releaseBag)
 }

 function rolling(j){return j.boxes.find(b=>b.s-G.s<86&&b.s-G.s> -18&&!b.hit)}
 function barrelX(b){return b.side*(4.51-clamp((t-b.start)/3.62,0,1)*9.65)}
 function barrels(j){
    const b=rolling(j);if(!b)return;
    if(b.start<0&&b.s-G.s<Math.max(16,G.speed*1.78+4.3)&&G.speed>.2)b.start=t;
    if(b.start<0||b.hit)return;
    const x=barrelX(b);
    if(t-b.start>4.14){b.hit=2;return}
    const p=localPoint(b.s,x,.54);
    if(Math.abs(p.x)<2.19&&p.z> -4.04&&p.z<3.47){
       const side=p.x<0?-1:1,index=(p.z>0?2:0)+(side===1?1:0);
       b.hit=1;const thump=.6+G.speed*.25;
       if(G.speed>4){G.hit++;G.speed*=.73;signal(4,0);damage(index,thump*1.56);tip('碰到滚桶了！'+tireNames[index]+'轮受损');event(names[0]+'碰到了滚桶',0)}
       else tip('放慢速度，蹭开了路上的空桶');
       jolt(thump,side,p.z);G.sideSlip+=side*.026;
    }
 }
 function step(dt){
    if(!eligible())return;const j=mile();
    if(carLink.guest)return;
    updateBag(j,current(),dt);barrels(j)
 }
 function clear(){
   if(G.miles)G.miles.enabled=false;
   for(const o of Object.values(modelCache))o.visible=false;
   if(panel)panel.hidden=true
 }
 function show(){
    dropRing.draw();
    for(const o of Object.values(modelCache))o.visible=false;
    if(!eligible())return;
    const j=mile(),b=rolling(j),c=current();
    root.position.y+=j.vib*cabScreen.shake;root.rotation.x+=j.pitch*cabScreen.shake;root.rotation.z+=j.roll*cabScreen.shake;
    if(b){
      const barrel=prop('barrel'),p=road.pose(b.s),x=b.start>=0?barrelX(b):b.side*4.51;
      barrel.visible=true;barrel.position.set(p.x+x*Math.cos(p.yaw),.549,p.z-x*Math.sin(p.yaw));
      barrel.rotation.set(0,p.yaw,-x/.53,'YXZ')
    }
    if(c&&(c.state>0||Math.abs(c.s-G.s)<65)){
      const o=bag(j,c);o.obj.visible=true;o.obj.userData.edge.visible=!c.state||c.state===5;
      o.obj.position.copy(o.p);o.obj.rotation.set(0,c.state===2?1.63:.13*Math.sin(t*2.55),c.state===1?clamp(-o.v.x*.14,-1,1):.068*Math.sin(t*3))
    }
 }
 function pump(){return eligible()&&mile().pumps.find(p=>Math.abs(p.s-G.s)<=9&&!p.used)}
 function patch(i=seat){
   const j=mile();if(!eligible()||!lineup.has(i))return;
   if(G.speed>=.05){signal(6,i);tip('先停车，再给轮胎打补丁。');return}
   if(crew[i].loose)return;
   const free=pump(),worst=Math.min(...j.rubber);
   if(free){
      free.used=1;j.kits=Math.min(4,j.kits+1);j.heat=0;
      if(G.shift){G.shift.rolls++;weatherFront.service(G.shift,i)}
      j.rubber.fill(100);signal(0,i);audio('engage');tip(names[i]+'补好了四条胎，工具 +1'+(G.shift?'　胶带 +1':''));event(names[i]+'在保养点整备了车',i);return
   }
   if(!j.kits){signal(5,i);tip('工具用光了，前方找蓝色停靠点。');return}
   if(worst>=99&&j.heat<28){signal(7,i);tip('车况良好，留着补胎工具吧。');return}
   const ix=j.rubber.indexOf(worst);j.rubber[ix]=100;j.heat=0;j.kits--;signal(3,i);audio('engage');
   tip(names[i]+'修好了'+tireNames[ix]+'轮，刹车也冷却了');event(names[i]+'检修了'+tireNames[ix]+'轮',i)
 }
 function roadCall(who=seat){
   if(!eligible())return;
   const sign=G.reverse?-1:1,reach=Math.max(0,Math.min(168,G.reverse?G.s:G.total-G.s));
   const next=preview(reach);
   if(!online()&&(!next||next.tag==='弯')&&!G.reverse){teamSay(who,paceBends());return}
   flashCall(next||{title:'未见路标',dist:Math.floor(reach),s:G.s+sign*reach},who)
 }
 const calls=['未见路标','前方左弯','前方右弯','左侧有坑','右侧有坑','积水','碎石','搓板路','泥浆','左侧捎信','右侧捎信','橙色邮台','左边有滚桶','右边有滚桶','免费保养点','左侧补给箱','右侧补给箱',
   '浅滩','起伏路面','左侧申报','右侧申报',...paths.slice(1).flatMap(l=>['左侧'+l.title,'右侧'+l.title])];
 function flashCall(text,i){
    const j=mile();j.notify=1+i;j.mark=t+5.5;
    const code=Math.max(0,calls.indexOf(text.title));
    j.alert=[code,text.s,i,j.mark];
    const word=(G.reverse?'往后 ':'')+text.dist+' 米'+(code?'，'+text.title+'！':'内未见路标。');
    if(!online()){
       const extra=code&&['水','坡','路','险','坑','检'].includes(text.tag)?' '+text.tip:'';
       radioSay(i,word+extra,i?'directions':'relay',0)
    }else tip(names[i]+'　“'+word+'”',3.6);
    G.speaker=i;G.spokeUntil=t+3.6
 }
 // 路书、队友报路和驾驶提示共用路面边界，倒车时先遇到的是路段的另一端。
 function terrain(j,add){
    for(const h of j.hills||[]){
       const at=G.reverse?h.hi:h.lo;
       if(h.ford)add(at,'浅滩','提前收油，保持直行过水','水','#8cdef5');
       else add(at,'起伏路面','坡前减速，抓稳包裹和车沿','坡','#ffca7c')
    }
    const job=G.shift?.job;
    if(job?.code===2&&!job.passed&&!job.b.o.dead&&job.b.o.kind===job.b.kind){
       add(job.checkAt,(job.passSide<0?'左':'右')+'侧申报','绿灯侧降到 26 km/h 以内，或先藏好暗格件','检','#d6b6ff')
    }
 }
 function chart(){
    if(!eligible())return '';
    const j=mile(),x0=G.s,sign=G.reverse?-1:1,max=Math.min(G.reverse?G.s:G.total-G.s,160),end=G.total;
    const entries=[],add=(x,word,col)=>{
      const ahead=(x-x0)*sign;
      if(ahead< -2||x<0||x>end)return;
      entries.push({x,word,col,ahead})
    };
    for(const l of j.lane)add(G.reverse?l.end:l.s,(l.wide?'':l.edge>0?'右':'左')+paths[l.kind].title,'#84cef2');
    terrain(j,(at,title,tip,tag,color)=>add(at,tag==='检'?title+' ≤26':title,color));
    for(const h of G.hazards)if(!h.fork)add(h.s,(h.x<0?'左轮':'右轮')+'有坑','#f4bf7e');
    for(const c of j.calls)if(c.state>=0&&c.state!==3)add(c.state?c.to:c.s,c.supply?(c.side<0?'左':'右')+'侧补给箱':c.state?'抛进橙圈':(c.side<0?'左':'右')+'侧邮袋',c.supply?'#86d9ff':'#92ebc6');
    for(const b of j.boxes)if(!b.hit)add(b.s,'滚桶从'+(b.side<0?'左':'右')+'来','#ff9b72');
    for(const r of j.pumps)if(!r.used)add(r.s,'保养点','#64d7f6');
    for(const v of G.travel?.stops||[])add(v.s,v.name,'#99ddbb');
    if(carLink.road)for(const m of roomSim.jobs)if(!m[2])add(m[0],'盖戳 32 以内','#f4be53');
    if(G.reverse)add(0,'倒车 · 起点','#ffe478');else add(G.total,'黄线签收','#ffe478');
    entries.sort((a,b)=>a.ahead-b.ahead);
    const info=entries.slice(0,3).map(e=>'<div class="logStop"><b style="color:'+e.col+'">'+e.word+'</b><small>'+Math.max(0,Math.ceil(e.ahead))+' m</small></div>').join('');
    const wheels=[0,1,2,3].map(i=>'<em style="color:'+(j.rubber[i]<66?'#ff9d7e':'#99e6c9')+'">'+tireNames[i]+' '+Math.round(j.rubber[i])+'%</em>').join('');
    const pts=[],a=road.pose(G.s);
    for(let d=0;d<=max;d+=4){
       const p=road.pose(G.s+sign*d),offset=(p.x-a.x)*Math.cos(a.yaw)-(p.z-a.z)*Math.sin(a.yaw);
       pts.push((5+d*.77).toFixed(2)+','+(31+clamp(offset*.53,-25,24)).toFixed(2))
    }
    const track=pts.join(' ');
    return '<div class="onboardChart"><div class="tirePlot">'+wheels+'</div><svg viewBox="0 0 136 62"><polyline stroke="#409295" stroke-width="10" fill="none" points="'+track+'"/><polyline stroke="#ffebbb" stroke-dasharray="4 4" fill="none" points="'+track+'"/><path fill="#ffcc57" d="M1 24L16 31 1 38Z"/></svg><div class="roadDiagrams">'+info+'</div></div>'
 }
 function preview(maximum=68){
   const j=mile();if(!j)return null;
   let best;
   function add(s,title,tip,tag,color){
     const d=G.reverse?G.s-s:s-G.s;
     if(d< -9||d>maximum)return;
     const dist=Math.max(0,Math.ceil(d));
     if(!best||dist<best.dist)best={s,title,tip,dist,tag,color}
   }
   const c=current();
   if(c){
      if(!c.state&&c.supply)add(c.s,(c.side<0?'左':'右')+'侧补给箱','R 看蓝箱　·　E 拉进来补胶带和工具','补','#86d9ff');
      else if(!c.state)add(c.s,(c.side<0?'左':'右')+'侧捎信','靠近绿台，R 看邮袋，E 拉进车','信','#63e5bf');
      else if(c.state===2)add(c.to,'橙色邮台','R 看圈，F 抛件　·　成功 +¥22 起','投','#ffc05c')
   }
   for(const b of j.boxes)if(!b.hit)add(b.s,(b.side<0?'左':'右')+'边有滚桶','收油让它滚过，或绕开','险','#ff9875');
   for(const p of j.pumps)if(!p.used)add(p.s,'免费保养点','蓝线内刹停　·　E 整备并补工具','修','#84d9ff');
   const d=G.reverse?-1:1,a=road.pose(G.s).yaw;
   terrain(j,add);
   for(const l of j.lane){
      const at=G.reverse?l.end:l.s;
      if((at-G.s)*d>2)add(at,(l.wide?'':l.edge<0?'左侧':'右侧')+safeLabel(l.kind),paths[l.kind].tip,'路','#94d5ff')
   }
   for(const h of G.hazards)if(!h.fork&&(h.s-G.s)*d>1)add(h.s,(h.x<0?'左':'右')+'侧有坑','减速或让两轮跨过坑','坑','#fdc574');
   for(let s=10;s<=Math.min(maximum,75)&&G.s+d*s>=0&&G.s+d*s<G.total-9;s+=5){
      const angle=road.pose(G.s+d*s).yaw-a;
      if(Math.abs(angle)>.245){add(G.s+d*s,angle>0?'前方左弯':'前方右弯','入弯前收油，出弯再加速','弯','#c6d9ff');break}
   }
   return best
 }
 function key(code){
   if(!eligible()||G.fall||crew[seat].loose)return false;
   const online=carLink.live;
   if(online&&G.shift?.linked&&weatherFront.key(G.shift,code))return true;
   if(code==='KeyE'&&pump()&&G.speed<.05&&!hands.some(h=>h?.o)){
     if(online)roomSim.action('fixTire');else patch();return true
   }
    if(dropRing.key(code))return true;
    const target=focus();
   if(code==='KeyR'&&target&&!lineup.members().some(c=>c.loose&&c.air)){
     aimAt(target.p);freeView.clearEdge();if(online)roomSim.action('pingAim');tip('E 拿稳，或点鼠标抓住后下滚回收');return true
   }
   if(!online&&code==='KeyE'&&target&&aimed(null)===target&&hands.some(h=>!h)){
      const i=hands.findIndex(h=>!h);grab(i);
      if(hands[i]?.o?.postbag){hands[i].len=1.1;hands[i].sticky=true}return true
   }
   return false
 }
 let panel=null;
 function hud(){
   if(!eligible()||G.fall||pause||G.gate||carLink.live&&roomSim.waiting()){
     if(panel)panel.hidden=true;return
   }
   if(!panel){panel=document.createElement('aside');panel.id='tripStrip';document.body.appendChild(panel)}
   panel.hidden=false;
   const j=mile(),w=Math.round(Math.min(...j.rubber)),heat=Math.round(j.heat),near=pump(),c=current(),side=seat!==0||duty()===1;
   const n=preview(side?115:42);
   const color=w<54?'#ff9770':w<76?'#f9bf57':'#91ecc7';
   const kind=paths[j.kind]||paths[0];
   const human=j.alert&&j.alert[3]>t&&lineup.has(j.alert[2])&&(online()||!G.radio||G.radio.until<=t);
   const closed=duo||innerWidth<840;
   let focus='',key='',small='',ink='#ffcd62';
   if(j.tipTo>t){focus=j.tip;key='信'}
   else if(c?.state===1){focus='抓住了！滚轮向下，把'+(c.supply?'补给箱':'邮袋')+'拉进车';key='拉'}
   else if(near){focus=G.speed>.05?'蓝线内停车，免费换胎':'E　全车整备，补一份工具';key='修';ink='#82dafe'}
   else if(n&&n.tag!=='弯'&&(!['坑','路'].includes(n.tag)||side||n.dist<29)){
     focus=n.title+'　'+(n.dist>1?n.dist+' m':'就在这里');small=n.tip;key=n.tag;ink=n.color
   }else if(j.kind){focus=kind.tip;key='路'}
   else if(heat>68){focus='刹车发热，松油门让它散热';key='热';ink='#ff9770'}
   else if(w<55){focus=tireNames[j.rubber.indexOf(Math.min(...j.rubber))]+'磨损　·　停车后 Tab 检修';key='修'}
   else if(c?.state===2){focus='瞄准橙色邮圈　'+Math.max(0,Math.ceil(c.to-G.s))+' m';key='投'}
   if(human&&j.alert[2]!==seat){focus=names[j.alert[2]]+'　'+calls[j.alert[0]]+'　'+Math.max(0,Math.ceil((j.alert[1]-G.s)*(G.reverse?-1:1)))+' m';key='报';small=G.reverse?'同伴报路 · 倒车方向':'同伴报路';ink='#a6f0c4'}
   const liveJob=dropRing.nudge()||runSheet.nudge();
   if(liveJob&&j.tipTo<=t&&!G.fall&&!G.edge.level&&!crew.some(c=>c.air&&c.loose)&&!near&&!(human&&j.alert[2]!==seat)){
      [key,focus,small,ink]=liveJob
   }
   const badge=j.kind?kind.title:weatherFront.label()||'干燥';
   const html='<div class="axleStatus"><b>'+badge+'</b><span style="color:'+color+'">胎 '+w+'%</span><em>刹车 '+(heat>68?'烫':heat>40?'热':'稳')+'</em>'+(closed?'':'<i>'+j.load+' kg</i>')+'</div>'+
    (focus?'<div class="tripNudge" style="--ink:'+ink+'"><i>'+key+'</i><div><b>'+focus+'</b>'+(small?'<small>'+small+'</small>':'')+'</div></div>':'');
   if(panel._old!==html){panel._old=html;panel.innerHTML=html}
 }
 function summary(){
    const j=mile();return j?.total||0
 }
 function stats(){
   const j=mile();if(!j)return '';
   return '胎 '+Math.round(Math.min(...j.rubber))+'%　·　'+j.kits+' 份工具'
 }
 function swap(n,other=0){
   const j=mile();if(!j||n===other)return;
   const moved=i=>i===n?other:i===other?n:i;
   if(j.alert){j.alert[2]=moved(j.alert[2]);j.notify=1+j.alert[2]}
   if(G.speaker!=null)G.speaker=moved(G.speaker);
   if(G.radio&&moved(G.radio.i)!==G.radio.i)G.radio={...G.radio,i:moved(G.radio.i)};
   for(const c of j.calls){c.by=moved(c.by);c.help=moved(c.help)}
 }
 // 网络传递状态，不传入可执行文本。地图及静态模型均由双方独立按同一种子生成。
 const vector=v=>[v.x,v.y,v.z].map(n=>Math.round(n*1000)/1000);
 function wire(){
    const j=mile();if(!carLink.road||!j)return [];
    return [[...j.rubber,j.heat,j.kits,j.kind,j.total,j.notify,j.mark,j.load,j.pitch,j.roll,j.vib].map(n=>Math.round(n*1000)/1000),
      j.calls.map(c=>[c.state,c.by,c.help]),j.pumps.map(p=>p.used),j.boxes.map(b=>[b.hit,b.start]),[1,4,5].includes(j.token?.call.state)?vector(j.token.p):[],j.flash||[],j.alert||[],fleetBill.pack()]
 }
 function read(x,validOnly){
    const j=mile();if(!Array.isArray(x))return false;
    if(!carLink.road)return !x.length;
    if(!j||x.length!==8||!fleetBill.receive(x[7],true))return false;
    const list=(a,n)=>Array.isArray(a)&&a.length===n,nums=(a,n)=>list(a,n)&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<1e6);
    if(!nums(x[0],14)||!Number.isInteger(x[0][6])||!paths[x[0][6]]||!list(x[1],j.calls.length)||!x[1].every(a=>nums(a,3)&&a.every(Number.isInteger)&&a[0]>=-1&&a[0]<=5&&a.slice(1).every(k=>k>=-1&&k<5))||
      !nums(x[2],j.pumps.length)||!list(x[3],j.boxes.length)||!x[3].every(a=>nums(a,2))||
      !(nums(x[4],0)||nums(x[4],3))||!(nums(x[5],0)||nums(x[5],3))||!(nums(x[6],0)||nums(x[6],4)&&Number.isInteger(x[6][0])&&calls[x[6][0]]))return false;
    if(validOnly)return true;
    fleetBill.receive(x[7],false);
    j.rubber=x[0].slice(0,4);j.alert=x[6].length?x[6]:null;
    [j.heat,j.kits,j.kind,j.total,j.notify,j.mark,j.load,j.pitch,j.roll,j.vib]=x[0].slice(4);
    j.calls.forEach((c,i)=>{[c.state,c.by,c.help]=x[1][i]});j.pumps.forEach((p,i)=>p.used=x[2][i]);j.boxes.forEach((b,i)=>{[b.hit,b.start]=x[3][i]});
    const c=current();if(x[4].length&&c&&[1,4,5].includes(c.state)){const o=bag(j,c);o.dead=false;o.p.set(...x[4])}
    if(x[5].length&&j.lastFlash!==x[5][0]){
       j.lastFlash=x[5][0];const [,text,i]=x[5],name=names[i]||'同伴';
       tip([name+'在免费保养点补好了车',name+'捎到了路边信袋',name+'投中了　+'+j.total+' 元（累计）',name+'刚给车补好了胎','滚桶撞上车了，注意车况','没有补胎工具了，留意保养点','先停稳再检修','无需检修，先留着补胎工具',name+'投偏了，R 找邮袋再捡回来！',name+'拉回补给箱，胶带和工具已补充'][text]||'收到')
    }
    return true
 }
 function signal(n,who=seat){if(carLink.road&&carLink.hosting())mile().flash=[++mile().flags,n,who]}
 return {chart,choose,chooseLine,netSelect,lobby,length,get net(){return net},get local(){return local},get meters(){return netLengths[net]},gates,build,init,paint,clear,sample,transmission,drag,force,lateral,stopped,damage,ride,step,show,hud,key,aimed,distant,focus,tug,patch,pump,roadCall,summary,stats,swap,wire,read,eligible,preview}
})();

