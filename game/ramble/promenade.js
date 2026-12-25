// 下车期间不推进路上的物理和委托时钟，所有人仍在同一辆车、同一段路旁。
// 道路采样在站台前后 27 米为直线。相同世界点同时用于摊位、角色碰撞与准星。
const promenade=(()=>{
 const W=warehouse,axis=V(0,1,0),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const human=(s,id)=>id===s.player||duo&&id===0;
 const lookup=(s,id)=>id===s.player?s:s.other;
 const porter=s=>[1,3,4,2,0].find(i=>!human(s,i)&&!crew[i]?.stay)??[1,3,4,2,0].find(i=>!human(s,i));
 const welcomeAt=(s,z=.25)=>s.local(s.edge+1.32,1.464,z);
 const driver=c=>Math.abs(c.p.x)<2.86&&Math.abs(c.p.z+1.667)<2.42;
 function enter(q){
   if(!q||!G.travel||G.bazaar||!routes.canPark())return false;
   if(pause){pause=false;$('modal').hidden=true;$('modal').innerHTML=''}
   if(!q.stamped){q.stamped=true;G.travel.entered++;event(names[0]+'把车停在'+q.name+'，全车下去逛摊',0)}
   if(crew.some(c=>c.walking))clearWild();
   else onFoot.clear();
   outfit.close();kitPlay.stop();banter.stop();pocket.cancel();roadGags.cancel();fairground.cancel();traction.reset();closeGate(true);
   releaseButtons();pendingGrabs.fill(null);
   const look=roadGags.snapshot();
   G.speed=G.steer=G.sideSlip=G.lat=G.roll=G.bounce=0;
   const previous={G,t,crew,hands,seat,yaw,pitch,cart,feed,promptT,promptText,flashTime,look,focus,duo};
   G={...G,log:[],team:null,spot:null,sort:null,act:null,radio:null,invite:null,courier:null,actionWheel:null,
     started:true,horn:0,edge:newEdge(),speed:0,braking:false,drift:0,high:false,parking:true,runTime:0,rpm:0,engineOn:false};
   t=0;keys={};cart=types.map(()=>0);hands=[null,null];feed=[];promptT=flashTime=snackTime=0;promptText='';middleDrag=null;focus=autoGrab=null;
   $('snack').className='';$('flash').style.opacity=0;
   if(duo&&seat===0)seat=2;
   const s=G.bazaar={q,previous,player:seat,main:hands,other:{hands:[null,null],yaw:0,pitch:0},seed:seedCode,until:0,pan:null,
        angle:G.ang,edge:q.cliff?3.76:5.035,minX:q.cliff?-3.17:-4.54,offset:G.s-q.s,paid:false};
   const x0=G.x,z0=s.offset;
   s.local=(x,y,z)=>V(x-x0,y-1.1,z+z0).applyAxisAngle(axis,-s.angle);
   s.street=p=>p.clone().applyAxisAngle(axis,s.angle).add(V(x0,1.1,-z0));
   s.host=s.local(s.edge+.49,1.425,1.418);
   s.tail=V(.314,-.193,4.293);s.loader=porter(s);
   // 进站站位与本车所在车道相连。在偏离停车线中央时，要真的沿路走过去。
   const right=(z=0)=>{
      const p=s.street(V(2.473,-.202,z));
      return s.local(clamp(p.x,Math.min(.426,x0+1.991),s.edge-.788),.901,p.z)
   };
   const m=right(.096),n=right(1.718);
   let bot=0;
   crew=previous.crew.map((old,i)=>{
      const pos=i===s.player?m:i===0&&duo?n:i===s.loader?V(-1.91,-.19,4.086):
        [s.local(s.edge-.489,.921,-4.576),s.local(s.edge-.675,.931,4.685),s.local(s.edge-1.284,.928,-7.13)][bot++]||n;
      return {kind:'crew',i,p:pos.clone(),base:pos.clone(),r:.35,h:.7,v:V(),loose:false,walking:true,offTruck:true,
         stride:old.stride||0,stepPower:0,facing:0,lastPull:-99,hopAt:-25,visitAt:t+4.6+.794*i,phase:i}
   });
   for(const c of crew){
      obstacle(s,c);c.facing=Math.atan2(c.p.x-s.host.x,c.p.z-s.host.z);
      c.base.copy(c.p);
   }
   const point=welcomeAt(s,-.401);
   aimAt(point);crew[seat].facing=yaw;
   const ray=welcomeAt(s,1.047).sub(crew[0].p.clone().add(V(0,.8,0)));
   s.other.yaw=Math.atan2(-ray.x,-ray.z);s.other.pitch=Math.atan2(ray.y,Math.hypot(ray.x,ray.z));
   if(duo)crew[0].facing=s.other.yaw;
   document.body.className='drive yard promenade'+(duo?' duo':'');
   roadGags.reset();roadGags.carryOver(look);
   W.mount(s);welcome.mount();props.engine(0,false);audio('engage');
   resize();lock();hud();
   return true
 }
 function exit(s,pay,abandon=false){
    if(!s||s.paid||s!==G.bazaar)return false;
    if(pay&&W.total(s)>meta.cash){W.say(s,'钱不够了，先取下一件');return false}
    if(pay&&s.items.some(o=>o.flight?.type==='toTruck')){W.say(s,'还有一件在空中，等落稳再走');return false}
    const old=s.previous,q=s.q,saveHats=roadGags.snapshot(),events=G.log.slice(),n=s.packCount,due=W.total(s);
    const wasDuo=duo;
    if(pay&&!stand.commit(s))return false;
    if(pay)old.G.spent=G.spent;
    s.paid=true;promenadeHud.unmount();welcome.hide();roadGags.cancel();banter.stop();traction.reset();
    hands=[null,null];W.clear(s);G.bazaar=null;
    G=old.G;t=old.t;crew=old.crew;hands=old.hands;seat=old.seat;yaw=old.yaw;pitch=old.pitch;
    cart=old.cart;feed=old.feed;promptText=old.promptText;promptT=old.promptT;flashTime=old.flashTime;pause=false;
    keys={};middleDrag=null;focus=autoGrab=null;
    duo=wasDuo;if(duo&&seat===0){releaseAll();seat=1;resetLook()}
    if(!duo&&old.duo){releaseAll();seat=0;resetLook()}
    
    document.body.className='drive'+(duo?' duo':'');
    $('modal').hidden=true;$('modal').innerHTML='';$('snack').className='';
    roadGags.reset();roadGags.carryOver(saveHats);
    if(abandon)return true;
    for(const a of events)if(a.gag||a.station||a.gesture)G.log.push({...a,t,msg:q.name+'　'+a.msg});
    if(s.takeJob){
       if(q.kind==='fish')fishRun.begin(q);else sideline.begin(q);
       event(q.name+'装上了'+q.title+'　·　随车到'+G.to,s.player)
    }
    let text=pay?(due?'付款 ¥'+due+(n?'　新货 '+n+' 件':''):s.takeJob?'委托已上车':'全部上车'):'已退回本次未付货物';
    if(pay&&due>0)event(q.name+'买了 '+n+' 件货　·　购物合计 −¥'+due,s.player);
    if(q.fair?.award&&!q.fair.announced){q.fair.announced=true;event('帮'+q.name+'完成'+q.fair.name+'，到站另奖 ¥'+q.fair.award,q.fair.who)}
    text+='　·　'+(duo||seat===0?'↑ 给油':'1 回司机')+'　下一站 '+(G.travel.stops.find(k=>k.s>q.s)?.name||G.to);
    G.speed=G.steer=G.lat=G.bounce=G.roll=0;G.started=true;
    note(text,3.4);audio(due&&pay?'cash':'engage');resize();lock();hud();return true
 }
 function obstacle(s,c){
   let p=c.p;
   const eject=(q,x,z,rx,rz)=>{
      const vx=q.x-x,vz=q.z-z,m=rx-Math.abs(vx),n=rz-Math.abs(vz);if(m<=0||n<=0)return;
      if(m<n)q.x=x+(Math.sign(vx)||1)*rx;else q.z=z+(Math.sign(vz)||1)*rz
   };
   eject(p,0,-.236,1.973,3.519);
   const w=s.street(p);
   w.x=clamp(w.x,s.minX,14.31);w.z=clamp(w.z,s.yardJob&&w.x>2.65?-24.48:-21.68,21.67);
   for(const b of s.peopleBlock||[])eject(w,b.x,b.z,b.rx+.296,b.rz+.302);
   // 灯架、靠站立柱、挡车桩。
   for(const z of [-9.945,0,9.945])eject(w,s.edge+.28,z,.426,.431);
   eject(w,s.edge+.638,-8.92,.431,.441);
   p.copy(s.local(w.x,w.y,w.z));eject(p,0,-.236,1.966,3.514);
   const bob=c.jolt?.until>t?.135*Math.sin(PI*clamp((t-c.jolt.at)*3.67,0,1)):0;
   const hop=t-c.hopAt>=0&&t-c.hopAt<.4?.142*Math.sin((t-c.hopAt)*PI/.4):0;
   const level=-.188+.091*clamp((w.x-s.edge+.195)*2.822,0,1);
   p.y=level+lanterns.floor(s,w)+.021*Math.sin(c.stride)*c.stepPower+bob+hop
 }
 function drift(s,dt){
   for(const c of crew){
      if(!human(s,c.i)){
         const held=W.taken(s,c),port=c.i===s.loader;
         if(!held&&!port&&!c.stay&&t>=c.visitAt){
            c.visitAt=t+4.9+Math.abs(Math.sin(c.i*2.73+t))*4.66;c.phase++;
            const spots=[[-.75,-5.618],[-.41,-3.688],[-.887,3.845],[-.845,6.11],[-.75,1.411],[-2.67,8.38],[-1.13,-9.97]];
            const [x,z]=spots[(c.phase*3+c.i)%spots.length];
            c.base.copy(s.local(s.edge+x,.922,z))
         }
         if(!held&&port)c.base.set(-1.924,-.19,4.119);
         if(c.stay&&!held){c.base.copy(c.stay.pt);c.visitAt=t+4.4}
         const offset=c.base.clone().sub(c.p).setY(0);
         // 空手闲逛的伙伴避开玩家的视线。被人抓着或接货时照旧受力。
         if(!held&&!port&&!c.catching?.o&&!c.stay){
           for(const id of duo?[s.player,0]:[s.player]){
             const person=crew[id],f=person.facing,rel=c.p.clone().sub(person.p),d=rel.length();
             if(d>3.8)continue;
             const z=-rel.x*Math.sin(f)-rel.z*Math.cos(f);
             const x=rel.x*Math.cos(f)-rel.z*Math.sin(f);
             if(z>.24&&Math.abs(x)<1.238){
                const side=Math.sign(x)||1;
                offset.addScaledVector(V(Math.cos(f),0,-Math.sin(f)),side*(1.29-Math.abs(x))*4.386);
                if(z<2.236)c.v.addScaledVector(V(Math.cos(f),0,-Math.sin(f)),dt*side*(1.24-Math.abs(x))*15.863)
             }
             if(d<1.544)offset.addScaledVector(rel,(1.544-d)*3.3)
           }
         }
         if(!held&&!c.catching?.o) c.v.addScaledVector(offset.clampLength(0,1.517),dt*9.78);
         else if(c.catching?.until<t)c.catching=null;
         c.v.multiplyScalar(Math.exp(-dt*(held?5.42:7.71)));c.p.addScaledVector(c.v,dt);
         const selected=s.main.find(h=>h?.o)?.o;
         const target=c.catching?.until>t?c.catching.o.p:held?crew[s.player].p:c.v.length()>.65?c.base:port?crew[s.player].p:selected?.p||s.host;
         const direction=Math.atan2(c.p.x-target.x,c.p.z-target.z);
         c.facing+=wrap(direction-c.facing)*(1-Math.exp(-dt*6.78));
         c.stride+=c.v.length()*dt*4.13;c.stepPower=ease(c.stepPower,clamp(c.v.length()*.561,0,1),11,dt)
      }
      obstacle(s,c)
   }
   for(let i=0;i<crew.length;i++)for(let j=0;j<i;j++){
      const a=crew[i],b=crew[j],v=a.p.clone().sub(b.p).setY(0),len=v.length()||.00001;
      const gap=human(s,i)&&human(s,j)?1.12:human(s,i)||human(s,j)?.914:.762;
      if(len>=gap)continue;
      if(len<.002)v.set(.005,0,0);
      v.normalize().multiplyScalar(gap-len);
      const take=human(s,i)===human(s,j)?.5:human(s,i)?.079:.921;
      a.p.addScaledVector(v,take);b.p.addScaledVector(v,-(1-take));
      obstacle(s,a);obstacle(s,b)
   }
 }

 function approach(s,c){
    const side=c.p.x>0?1:-1;
    return c.p.z<2.363&&Math.abs(c.p.x)>1.70?V(2.08*side,-.151,4.478):s.tail
 }
 function face(s,a,turn){
   const h=hands.find(h=>h?.o&&h.o.kind!=='crew'),goal=h?.o.task?streetGames.goal(s,h.o):approach(s,crew[seat]);
   const aim=goal.clone().sub(eye()).normalize().dot(dir());
   a.trace=null;a.lock=null;
   if(h||aim<.73||goal!==s.tail){
      if(h){
         const distance=eye().distanceTo(goal),length=clamp(distance,.964,6.62);
         for(const v of hands)if(v?.o&&v.o.kind!=='crew')v.len=v.o.task&&distance<4.28?length:Math.min(v.len,Math.min(1.772,length))
      }
      turn(goal.clone().add(V(0,h?.o.task?.08:.064,0)));
      if(goal!==s.tail&&!h?.o.task){a.around=t+5.22;W.say(s,'绕到车尾　·　沿车身向前走，再按 '+(seat===0&&duo?'分号':'C')+' 看黄线',2.8)}
   }else turn(welcomeAt(s,-.37));
   freeView.clearEdge()
 }
 function select(s,a,o,turn){
   if(!o)return W.say(s,'这一栏已经售完了');
   a.lock=o;a.lockUntil=t+1.41;a.trace=o;a.traceUntil=t+(eye().distanceTo(o.p)>7.65?10.41:5.17);turn(o.p,o);freeView.clearEdge();
   if(eye().distanceTo(o.p)>7.65)W.say(s,'朝'+W.title(o.stall)+'走近一点再拿',1.66)
 }
 function cycle(s,a,step,tool,turn){
    const dir=step>0?1:-1,f=tool?'wares':'food',list=tool?s.gear:[...s.offers,11];
    for(let n=0;n<list.length;n++){
      a[f]=((a[f]??(dir>0?-1:0))+dir+list.length)%list.length;
      const o=s.items.find(x=>x.stall===list[a[f]]&&!x.packed&&!x.flight&&!x.dead);
      if(o){select(s,a,o,turn);return}
    }
    W.say(s,tool?'本站的道具都挑完了':'货架上已经空了')
 }
 function visualHit(s,id,p,max,rad){
   const c=crew[id],state=lookup(s,id),y=id===s.player?yaw:state.yaw,ph=id===s.player?pitch:state.pitch;
   const d=V(-Math.sin(y)*Math.cos(ph),Math.sin(ph),-Math.cos(y)*Math.cos(ph));
   const v=p.clone().sub(c.p).sub(V(0,.83,0)),l=v.dot(d);
   return l>.01&&l<max&&v.addScaledVector(d,-l).length()<rad+.045*l
 }
 function target(s,id){
    if(visualHit(s,id,s.host,6.58,.536))return 'master';
    if(visualHit(s,id,s.gong,4.66,.465))return 'bell';
    if(visualHit(s,id,s.photo,4.9,.462))return 'photo';
    if(driver(crew[id])&&visualHit(s,id,V((crew[id].p.x<0?-1:1)*1.38,.61,-1.729),3.19,1.035))return 'board';
    return ''
 }
 function interactNode(s,id,key){
    const name=stationfolk.info(s.q.id)[0],q=s.q;
    if(key==='board'){bazaar.review();return}
    if(key==='master'){
      const pos=crew[id].p.distanceTo(s.host);
      if(pos>3.54){W.say(s,'站长招手了　·　再走近几步');return}
      q.met=true;s.exclaim=t+2.25;crew[id].hopAt=t;
      if(!q.card){
         const driver=q.called>s.previous.t?q.driver:'';
         q.card={who:names[id],assist:driver,tip:driver?9:6};
         W.say(s,name+'把手信递给'+names[id]+'了　·　签收 +¥'+q.card.tip,2.348);
         G.log.push({msg:names[id]+'向'+name+'收了手信',t,who:id,station:true});audio('marketMail')
      }else{
         const sayings=[stationfolk.info(q.id)[2],stationfolk.info(q.id)[1],s.sceneEvent?.help||'车尾黄线就是装货的地方。'];
         q.ask=(q.ask??-1)+1;W.say(s,name+'　“'+sayings[q.ask%sayings.length]+'”',4.2);audio('click')
      }
      return
    }
    if(key==='bell'){
       if(s.chime&&t-s.chime<.332)return;
       s.chime=t;s.ringer=id;
       const near=crew.filter(c=>c.i!==id&&c.p.distanceTo(s.gong)<5.2);
       for(const c of near){c.hopAt=t;c.jolt={at:t,until:t+.608,side:c.p.x>crew[id].p.x?1:-1}}
       const collab=s.otherBell&&t-s.otherBell.at<2.88&&s.otherBell.by!==id;
       if(collab)promenadeArt.celebrate(s,s.gong,true);
       s.otherBell={at:t,by:id};promenadeArt.ring(s,collab);
       W.say(s,collab?'两人接锣，整条街的灯都亮了！':near.length?names[id]+'突然敲锣，'+names[near[0].i]+'原地蹦了起来':'锣响了　·　喊个搭档赶快接一下',2.26);
       if(!s.heard){s.heard=true;G.log.push({msg:names[id]+'敲了站前铜锣，惊动了'+near.length+'个同事',who:id,t,gag:true})}
       return
    }
    if(key==='photo')promenadeArt.shutter(s,id)
 }
 function choose(s,i){
   if(duo&&i===0)return W.say(s,'左屏已经在控制'+names[0]+'。右屏可选 2–5 号');
   if(i===s.player)return;
   if(s.main.some(Boolean)||G.act)return W.say(s,'先把手中的东西放下再换人');
   const c=crew[i];seat=s.player=i;s.loader=porter(s);
   yaw=c.facing;pitch=-.13;s.cursor=s.pan=s.lock=s.trace=null;s.around=0;
   W.say(s,'换到'+names[i]+'　·　'+names[s.loader]+'在车尾帮你接货',1.76)
 }
 function toggleSplit(s){
   if(duo){
      if(s.player===0){
        const old=crew[0];s.other.hands=s.main;s.other.yaw=yaw;s.other.pitch=pitch;
        s.main=hands=[null,null];s.player=seat=2;pitch=-.12;yaw=crew[seat].facing;
        old.facing=s.other.yaw
      }else{s.other.yaw=crew[0].facing;s.other.pitch=-.14}
   }
   s.loader=porter(s);s.other.pan=s.other.cursor=null;s.trace=null;s.other.trace=null
 }
 function marked(s,id){
   const a=lookup(s,id),o=a.trace;
   if(a.traceUntil<=t||o?.stall==null||o.dead||o.hidden||o.flight||o.packed||W.taken(s,o))return null;
   if(a.pan?.o===o)return o;
   const c=crew[id],v=o.p.clone().sub(c.p).sub(V(0,.83,0)),y=id===s.player?yaw:a.yaw,r=id===s.player?pitch:a.pitch;
   return v.normalize().dot(V(-Math.sin(y)*Math.cos(r),Math.sin(r),-Math.cos(y)*Math.cos(r)))>.954?o:null
 }
 function key(s,code,b){
   if(courtyard.key(s,code))return true;
   if(/^Digit[1-5]$/.test(code)){choose(s,+code[5]-1);return true}
   function use(){
      if(!hands.some(Boolean)&&!b.incoming()){
         const chosen=marked(s,seat);
         if(chosen){
            const range=eye().distanceTo(chosen.p);
            if(range>7.951){
               W.say(s,W.title(chosen.stall)+'还差 '+Math.max(.1,range-7.94).toFixed(1)+' m　·　往前走几步再拿',1.93);return
            }
            b.grip(0,true,chosen);return
         }
         const a=target(s,seat),o=b.look(false);
         const state=b.at(),explicit=state.traceUntil>t&&state.trace===o;
         if(a&&!explicit&&(!o||a==='master'&&eye().distanceTo(s.host)<eye().distanceTo(o.p)||state.traceUntil>t&&state.trace?.p===s[a==='bell'?'gong':a==='master'?'host':'photo']))return interactNode(s,seat,a);
         if(!o&&state.traceUntil>t&&state.trace?.p&&eye().distanceTo(state.trace.p)>7.36)return W.say(s,'再往前几步，靠近后按 '+(duo&&seat===0?'L':'E')+' 拿起')
      }
      b.toggle()
   }
   if(code==='KeyE'){use();return true}
   if(duo&&code==='KeyL'){b.other(use);return true}
   if(code==='KeyG'&&!hands.some(Boolean)){lanterns.aim(s,b.at(),b.turnTo);return true}
   if(duo&&code==='Period'&&!s.other.hands.some(Boolean)){b.other(()=>lanterns.aim(s,b.at(),b.turnTo));return true}
   if(code==='KeyZ'&&!hands.some(Boolean)){
      const a=b.at(),cycle=a.tripFocus=((a.tripFocus??-1)+1)%2,point=cycle?s.gong:s.photo;
      a.lock=null;a.visit=cycle?'开市锣':'合影架';a.trace={p:point};a.traceUntil=t+7.2;
      b.turnTo(point);freeView.clearEdge();W.say(s,a.visit+'　·　靠近后按 E '+(cycle?'敲锣':'拍全车合照')+'　再按 Z 切换');return true
   }
   if(code==='F3'){
     const state=b.at();state.lock=null;state.visit='站长';state.trace={p:s.host};state.traceUntil=t+6.75;b.turnTo(s.host);freeView.clearEdge();
     W.say(s,'找'+stationfolk.info(s.q.id)[0]+'站长　·　走近按 E '+(s.q.card?'闲聊':'收信'));return true
   }
   if(duo&&code==='KeyI'&&!s.other.hands.some(Boolean)){b.other(()=>streetGames.find(s,b.at(),b.turnTo));return true}
   if(duo&&code==='KeyU'&&!s.other.hands.some(Boolean)){b.other(()=>cycle(s,b.at(),1,true,b.turnTo));return true}
   if(code==='F4'||code==='KeyI'&&!duo){streetGames.find(s,b.at(),b.turnTo);return true}
   if(code==='KeyV'){toggleMute();W.say(s,mute?'声音已关闭':'声音已开启');return true}
   if(code==='KeyB'){select(s,b.at(),s.items.find(o=>o.stall===10&&!o.packed&&!o.flight),b.turnTo);return true}
   if(code==='KeyF'&&!hands.some(Boolean)){
      const card=s.items.find(o=>o.stall===11&&!o.packed&&!o.flight);
      if(card)select(s,b.at(),card,b.turnTo);else W.say(s,'这站的免费委托已经上车了');
      return true
   }
   if(code==='KeyO'&&duo&&!s.other.hands.some(Boolean)){
     b.other(()=>{const card=s.items.find(o=>o.stall===11&&!o.packed&&!o.flight);if(card)select(s,b.at(),card,b.turnTo);else W.say(s,'这站的免费委托已经上车了')});return true
   }
   return false
 }
 function before(s,dt){s.dwell=(s.dwell||0)+dt;streetGames.step(s,dt)}
 function interact(s,dt){lanterns.step(s,dt);promenadeArt.step(s,dt);courtyard.step(s,dt)}
 return {enter,exit,approach,marked,before,drift,interact,cycle,face,key,target,toggleSplit,human}
})();
