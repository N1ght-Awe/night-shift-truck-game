// 雨幕与雾是沿弧长生成的一片天气，进出时平滑变化。停车不自己走，急刹的距离随接地力改变。
const weatherFront=(()=>{
 let rain=null,splashes=null,breaker=null;
 const f=()=>G.shift?.weather;
 const live=()=>runSheet.active()&&!!f();
 const dark=a=>a.failed&&!a.wired;
 function start(s){
    const k=s.plan.weather,level=s.plan.level;
    let seed=(seedCode^((G.leg+1)*0x2a919))>>>0;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const chance=(level===0?.07:k===3?.66:.30)*(meta.up.brights?.31:1);
    const pos=s.linked&&G.total<500?-1:rand()<chance||s.plan.type===4?Math.floor(G.total*(.19+.12*rand())):-1;
    s.weather={k,rain:0,haze:0,elapsed:0,pulse:0,bolt:0,grade:0,y:0,v:0,angle:0,air:false,
      failed:false,failedAt:s.plan.fault?65:pos,brokenOnce:false,wireless:0,progress:0,by:'',wired:false,
      charge:100,cell:!!s.records.length&&!G.relief,used:false,patcher:'',warn:-6,pond:0,splash:0,lit:false,seen:false};
    if(G.miles)G.miles.hills??=[];
    if(k&&s.plan.level!==0)event('气象台　'+s.plan.forecast+'　·　入弯前多留半个车身');
 }
 function build(j){
   if(!G.travel||trial||carLink.road||schoolTrip.road)return;
   const plan=shiftDesk.plan(seedCode);
   if(plan.level===0){
     G.hazards=G.hazards.filter((h,i)=>h.fork||i%2===0);
     j.boxes=j.boxes.filter((q,i)=>i%2===0);
   }
   const avoid=[...G.travel.stops.map(q=>[q.s-44,q.s+44]),...j.lane.map(q=>[q.s-9,q.end+9]),
      ...j.calls.flatMap(q=>[[q.s-22,q.s+20],[q.to-36,q.to+32]]),
      ...j.boxes.concat(j.pumps).map(q=>[q.s-23,q.s+23])];
   j.hills=[];
   const count=G.total>2500?4:2;
   for(let i=0;i<count;i++){
     const ford=(i%2===1),size=ford?30:36;
     const target=Math.round(238+(G.total-380)*(i+.31)/count);
     for(let n=0;n<100;n++){
        const lo=target+((n%2?1:-1)*Math.ceil(n/2)*4),hi=lo+size;
        if(lo<223||hi>G.total-75||avoid.some(r=>r[0]<hi&&r[1]>lo))continue;
        const h=ford?0:plan.level===0?.48:plan.level===1?1.06:1.43;
        j.hills.push({lo,hi,size,ford,h});avoid.push([lo-55,hi+55]);break
     }
   }
   G.hazards=G.hazards.filter(p=>!j.hills.some(h=>p.s>h.lo-6&&p.s<h.hi+6));
   G.pitCount=G.hazards.length
 }
 function height(h,z){return h.h*Math.sin(PI*clamp((z-h.lo)/h.size,0,1))**2}
 function paint({loc,quad}){
    const w=G.cliff?3.67:4.44;
    for(const h of G.miles.hills||[]){
       const r=loc(h.lo-20),x=w-.18;
       r.box(x,1.5,0,.12,3,.12,0xb96a42);r.sign(x,2.9,0,3,1,h.ford?'浅滩慢过':'起伏路面',h.ford?'#196074':'#ae5024');
       for(let z=h.lo;z<h.hi;z++){
          const a=loc(z),b=loc(z+1),y=height(h,z)+.034,v=height(h,z+1)+.034;
          const c=h.ford?0x43849a:G.cliff?0x90705a:0x47505a;
          quad(a.p(-w,y),a.p(w,y),b.p(w,v),b.p(-w,v),c,h.ford?.82+.15*Math.sin(z*6):1+.04*Math.sin(z*14));
          for(const sign of [-1,1]){
             const edge=w*sign;
             if(!h.ford)quad(a.p(edge,y),b.p(edge,v),b.p(edge,0),a.p(edge,0),0x55473b);
             if(z%4===0){a.box(edge,y+.24,0,.1,.53,.1,0x3b4652);a.box(edge,y+.48,0,.136,.17,.136,0xffc74b)}
             if(h.ford){
               a.box(sign*(.45+Math.abs(Math.sin(9*z))*2.5),.043,0,.74+.22*Math.sin(z),.014,.052,0x92ced3)
             }else{
               const x1=sign*(w-.23),x2=sign*(w-.1);
               quad(a.p(x1,y+.014),a.p(x2,y+.014),b.p(x2,v+.014),b.p(x1,v+.014),z%6<3?0xffffff:0xe5943e);
             }
          }
       }
    }
 }
 function effects(w,k,speed){
    const s=G.shift,a=s?.weather;
    if(!a||!live())return 1;
    const inFord=G.miles.hills?.some(r=>r.ford&&w.s>r.lo&&w.s<r.hi&&Math.abs(w.x)<4.5);
    const tire=meta.up.tread&&(k===1||inFord)?1.18:meta.up.mud&&(k===2||k===4)?1.21:1;
    const wet=(1-a.rain*(meta.up.tread?.047:.175))*(inFord?1-(meta.up.tread?.13:.29)*clamp(speed/11,.25,1):1);
    return Math.min(1.03,tire*wet*(s.plan.level===0?1.1:1))
 }
 function power(speed){
    const a=f();if(!live())return 1;
    const engine=meta.up.rally?1.18+(speed<6?.12:0):meta.up.hauler?.96:1;
    return engine*clamp(1-a.grade*(G.reverse?-1:1)*1.65,.68,1.23)
 }
 function bump(i,force){
    if(!live())return;
    const a=f();
    if(i<2&&force>7.05&&G.shift.plan.level>0&&!meta.up.brights&&!a.brokenOnce)fault(a,'前轮撞击，灯线震松了')
 }
 function fault(a,msg){
    if(a.failed||a.brokenOnce)return;
    a.brokenOnce=a.failed=true;a.bolt=t+.39;
    runSheet.announce(msg+'！Tab 开手电或借电，停稳下车能修好。',4.8);
    event(names[0]+'的车灯灭了，谁能照一下路？',0);audio('bump')
 }
 function near(c){
    return !!c?.walking&&G.speed<.1&&c.p.z<(carLink.road?-2.04:-2.35)&&c.p.z> -5.15&&Math.abs(c.p.x)<2.56
 }
 function service(s,i){
    const a=s?.weather;if(!a)return;
    if(a.failed)fix(a,i);
    if(a.used&&a.charge<100){a.charge=Math.min(100,a.charge+42);event(names[i]+'顺手给客人的电瓶回了点电',i)}
 }
 function fix(a,id){
    a.failed=a.wired=a.lit=false;a.progress=0;a.patcher=names[id];a.repairer='';
    audio('engage');event(names[id]+'接好车头灯线，照明恢复了',id);runSheet.announce(names[id]+'修好了大灯　·　靠近驾驶位按 E 回车',3)
 }
 function actions(s,command){
    const a=s.weather;
    if(!a.failed)return '';
    return command('shift-torch',a.lit?'收起手电':'拿手电照路','跟随视角，转头就能照','quickGold')+
     (a.cell&&a.charge>0?command('shift-wires',a.wired?'拔下夹子':'拆客人的电瓶','剩 '+Math.ceil(a.charge)+'% · 会影响签收','quickGold'):'')
 }
 function use(s,id){
    const a=s.weather;if(!a?.failed)return false;
    if(id==='torch'){
       a.lit=!a.lit||a.by!==names[seat];a.by=names[seat];a.remember=dir();audio('click');
       if(a.lit){event(a.by+'举手电给全车照路',seat);runSheet.announce('看向路面，手电跟着你转。')}
       return true
    }
    if(id==='wires'&&a.cell&&a.charge>0){
       a.wired=!a.wired;a.used=true;a.borrower=names[seat];audio('engage');
       const line=a.wired?'拆了客户的电瓶给车搭电':'拔了电夹，留点电交货';
       event(a.borrower+line,seat);runSheet.announce(a.borrower+line);return true
    }
    return false
 }
 function key(s,code){
   if(!s.weather.failed||code!=='KeyE'||!near(crew[seat])||hands.some(h=>h?.o))return false;
   if(s.linked){roomSim.action('head');return true}
   keys.KeyE=true;return true
 }
 function mend(s){
    const a=s.weather;
    if(!a.failed||!near(crew[seat])||hands.some(h=>h?.o))return;
    if(!a.repairer)a.repairer=names[seat]
 }
 function step(s,dt){
    const a=s.weather;if(!a)return;
    const z=G.s,k=a.k;
    const stretch=clamp((z-28)/81,0,1)*clamp((G.total-z+8)/80,0,1);
    const volume=stretch*(.69+.29*Math.sin(z*.008+G.leg));
    a.rain=k===1?volume*.72:k===3?volume:0;
    a.haze=k===2?volume:k===3?volume*.46:a.rain*.26;
    if(a.rain>.45&&!a.seen){a.seen=true;event('雨下起来了，提前刹车');runSheet.announce('雨天路滑，刹车要提早。')}
    if(a.failedAt>=0&&z>=a.failedAt&&!a.brokenOnce)fault(a,'灯泡闪了两下，线路断了');
    if(a.failed){
       if(a.wired){
          a.charge=Math.max(0,a.charge-dt*(a.k===3?1.25:.84));
          if(!a.charge){a.wired=false;runSheet.announce('电瓶见底了，先停车接好灯线。')}
       }
       const id=s.linked?names.indexOf(a.repairer):seat;
       const work=id>=0&&lineup.has(id)&&near(crew[id])&&!crew[id].loose&&!crew[id].air;
       const free=work&&!(s.linked?roomSim.actor(id):hands)?.some(h=>h?.o);
       if(free&&(s.linked||keys.KeyE)){
         a.progress+=dt*(meta.up.brights?1.44:.76);
         if(a.progress>=1){if(!s.linked)keys.KeyE=false;fix(a,id)}
       }else{a.repairer='';a.progress=Math.max(0,a.progress-1.3*dt)}
       if(s.linked&&a.lit){
          const slot=names.indexOf(a.by),state=roomSim.states[slot];
          if(!state||!lineup.has(slot)||crew[slot].loose)a.lit=false;
          else{
            const y=state.yaw,p=state.pitch;
            a.remember=V(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p))
          }
       }
    }
    const h=G.miles.hills?.find(q=>z>=q.lo-2.2&&z<=q.hi+2.2),y=h?height(h,z):0;
    a.pond=h?.ford&&z>=h.lo&&z<=h.hi?1:0;
    if(a.pond)G.speed=Math.max(0,G.speed-dt*(meta.up.tread?.65:1.32));
    a.grade=h?(height(h,z+1.97)-height(h,z-1.97))/3.94:0;
    if(!a.air){a.y=y;a.v=a.grade*G.speed*(G.reverse?-1:1)}
    if(!a.air&&h?.h&&G.speed>12&&G.speed**2*2*h.h*(PI/h.size)**2*Math.cos((z-h.lo)*2*PI/h.size)<-9.81){
       a.air=true;a.departed=z
    }
    if(a.air){
       a.v-=9.81*dt;a.y+=a.v*dt;
       if(a.y<=y&&a.v<a.grade*G.speed){
          const speed=G.speed,impact=Math.abs(a.v-a.grade*speed),gap=Math.abs(z-a.departed);
          a.y=y;a.v=0;a.air=false;
          if(gap>1.6){
            jolt(clamp(impact*1.64,1,6.7),G.x<0?-1:1,0);
            event(names[0]+'腾空越过 '+gap.toFixed(1)+' 米，'+(impact>3.4?'落地有点狠':'平稳落地'),0)
          }
       }
    }
    a.angle=ease(a.angle,a.air?Math.atan2(a.v,Math.max(3,G.speed)):Math.atan(a.grade),10,dt)
 }
 function report(s){const a=s.weather;return s.plan.forecast+(a.failed?(a.wired?' · 借电 '+Math.ceil(a.charge)+'%':' · 大灯故障'):' · 车灯好')}
 function label(){return live()?f().pond?'涉水':f().rain>.13?'雨路':f().haze>.17?'浓雾':'':''}
 function nudge(s){
    const a=s.weather;
    if(a.failed){
       if(a.repairer)return ['修',a.repairer+'在接灯线　'+Math.floor(a.progress*100)+'%','保持停车，别把人拉走','#ffd45d'];
       if(near(crew[seat]))return ['修','按住 E 接灯线　'+Math.floor(a.progress*100)+'%',hands.some(h=>h?.o)?'先松开手里的东西':'修好后走回座位按 E','#ffd45d'];
       if(s.linked)return ['灯',a.wired?'借电中　剩余 '+Math.ceil(a.charge)+'%':a.lit?a.by+'在照路':'车灯灭了，Tab 拿手电或借电','停稳后，走到驾驶舱最前面空手按 E 接线','#ffb96c'];
       if(a.wired)return ['电','借电中　电量 '+Math.ceil(a.charge)+'%','刹停后到车头按住 E 修灯　·　蓝线可回电','#ffcf5e'];
       if(!a.lit||G.speed<.1)return ['灯','车灯熄了　·　Tab 借电或开手电',G.speed>.1?'靠边刹停，别冲出路肩':'E 离座，走到车头两侧按住 E 修复','#ff9564']
    }
    const h=G.miles.hills?.find(q=>q.lo-G.s<53&&q.lo-G.s>0);
    if(h)return ['路',(h.ford?'前方浅滩':'前方坡顶')+'　'+Math.ceil(h.lo-G.s)+' m',h.ford?'松油门，留意打滑':'放慢速度，过快会把整车人颠起来','#8edafb'];
    return null
 }
 function fog(n){
    if(!live())return n;
    const a=f();
    return Math.min(.099,n+.031*a.haze+(dark(a)?((a.lit||G.spot?.on) ? .012 : .047):0))
 }
 function apply(light){
    if(!live()){light.lux.value=1;light.wet.value=G.cliff?0:1;return}
    const a=f();
    light.lux.value=dark(a)?(a.bolt>t?.21:.023):a.wired?.84:1;
    light.wet.value=a.pond||a.rain>.11?1:0;
    if(a.lit&&dark(a)){
       const aim=names[seat]===a.by?dir():V(0,-.115,-1).normalize();
       const rot=road.pose(G.s).yaw+G.ang;
       if(names[seat]===a.by)a.remember=aim.clone();
       light.spotDir.value.copy(names[seat]===a.by?aim:a.remember||aim).applyAxisAngle(up,rot);
       light.spotOrigin.value.copy(light.beamOrigin.value);light.spotOrigin.value.y+=1.15;light.spotPower.value=1.37
    }
 }
 function prepare(){
    const data=new Float32Array(6*320);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(data,3));
    rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb3d9ff,transparent:true,opacity:.33,depthWrite:false}));
    rain.frustumCulled=false;root.add(rain);
    splashes=shiftArt.group(root);
    for(let i=0;i<28;i++)shiftArt.ball(splashes,.031,.036,.067,0x9cd6de);
    breaker=shiftArt.group(root,0,.6,-3.76);
    shiftArt.box(breaker,.68,.23,.12,0x163346);
    for(const side of [-1,1]){
       const wire=shiftArt.box(breaker,.26,.046,.05,side>0?0xff7041:0x73d8ff,.115*side,0,-.08,true);
       wire.rotation.z=side*.44;
       shiftArt.ball(breaker,.055,.055,.055,0xffe2a1,.026*side,.043,-.111,true)
    }
    const tag=shiftArt.tag(breaker,'修车灯',1.43,.37,'#903820');tag.rotation.y=PI;tag.position.set(0,.4,-.18)
 }
 function hide(){if(rain)rain.visible=splashes.visible=breaker.visible=false}
 function draw(s){
    const a=s.weather;if(!rain)prepare();hide();
    root.position.y+=a.y;root.rotation.x+=a.angle;
    breaker.visible=a.failed&&G.speed<.1;
    if(a.rain>.075){
       rain.visible=true;rain.material.opacity=a.rain*.45;
       const b=rain.geometry.attributes.position;
       for(let i=0;i<320;i++){
          const x=Math.sin(i*178.92)*9.9,y=10-((i*7.533+t*(12+i%4))%10.6),z=-1-((i*9.221+G.s*.2)%26);
          if(Math.abs(x)<1.86&&z> -3.77&&y<2){b.setXYZ(i*2,0,0,0);b.setXYZ(i*2+1,0,0,0);continue}
          b.setXYZ(i*2,x,y,z);b.setXYZ(i*2+1,x-.023,y-.3,z+G.speed*.027)
       }
       b.needsUpdate=true
    }
    if(a.pond||G.miles.kind===1){
       splashes.visible=G.speed>1;
       for(let i=0;i<28;i++){
          const d=splashes.children[i],u=(i*.2383+t*3.52)%1;
          d.position.set((i%2?1:-1)*(1.42+u*.78),-1.04+u*(1-u)*Math.min(6,G.speed*.44),-1.98+u*G.speed*.16)
       }
    }
 }
 return {start,build,paint,effects,power,bump,service,actions,use,key,mend,step,report,label,nudge,apply,fog,draw,hide}
})();
