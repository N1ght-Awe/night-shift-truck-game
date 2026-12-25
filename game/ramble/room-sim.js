// 所有碰撞、收钱与装车由房主的同一个 90 Hz 世界结算。
// 乘员只提供视线、按键与手部意图。每人有自己的运动、两只手和卷绳长度。
const roomSim=(()=>{
 const L=carLink, W=warehouse;
 const VECTORS=['s','x','speed','steer','ang','roll','bounce','wheelAngle','gear','rpm','weight','runTime','ax','az','throttle','sideSlip','high','braking','drift','reverse','started','hit','rescues','boost','bright','horn'];
 const BUTTONS=['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 const bits=obj=>BUTTONS.reduce((v,k,n)=>obj[k]?v|(1<<n):v,0);
 const nums=(a,n,lo=-100000,hi=100000)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isFinite(v)&&v>=lo&&v<=hi);
 const round=x=>Number.isFinite(x)?Math.round(x*1000)/1000:0;
 const point=p=>[round(p.x),round(p.y),round(p.z)];
 const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
 const validStats=v=>Array.isArray(v)&&v.length===5&&v.every(r=>nums(r,4,0,9999));
 const manifest=(b,c)=>nums(b,6,0,8)&&b.every(Number.isInteger)&&b.reduce((a,v)=>a+v,0)<=8&&b.some(Boolean)&&validStats(c);
 const summaryOK=x=>Array.isArray(x)&&x.length===8&&nums(x.slice(0,6),6,0,100000)&&validStats(x[6])&&Number.isInteger(x[7]);
 let states=[],stats=[],stamp=[],bag=[],runSeed=0,timer=0,video=null,menuOpen=false,first=true,lastMask=-1,sequence=0;
 let message=[-1,0,0,0],offer=null,lastOffer=-4,announceId=0,beacon=null,anchor=null,hudEl=null,focusIdx=-1;
 let taps=[null,null],pendingWheel=-1,askWheel=null,queuedRun=false;
 const data=i=>states[i],active=i=>L.live&&L.occupied(i)&&!!states[i];
 const actor=i=>i===seat?hands:states[i]?.hands;
 const all=()=>states.flatMap((k,i)=>L.occupied(i)?(actor(i)||[]):[]);
 const peerHands=i=>active(i)?actor(i):null;
 function as(i,fn){
   if(i===seat)return fn();
   const prev={seat,hands,yaw,pitch,keys,focus},k=states[i];
   if(!k)return;
   if(states[seat]){states[seat].hands=hands;states[seat].yaw=yaw;states[seat].pitch=pitch;states[seat].keys=keys}
   seat=i;hands=k.hands;yaw=k.yaw;pitch=k.pitch;keys=k.keys;focus=null;
   try{return fn()}finally{
     k.hands=hands;k.yaw=yaw;k.pitch=pitch;k.keys=keys;
     seat=prev.seat;hands=prev.hands;yaw=prev.yaw;pitch=prev.pitch;keys=prev.keys;focus=prev.focus
   }
 }
 function peers(fn){for(let i=0;i<5;i++)if(i!==L.here()&&active(i))as(i,()=>fn(i))}
 function clear(){
   menuOpen=false;states=[];video=null;pendingWheel=-1;askWheel=null;queuedRun=false;offer=null;stamp=[];
   if(hudEl)hudEl.hidden=true;
   if(beacon){beacon.removeFromParent();beacon.traverse(x=>{x.geometry?.dispose();x.material?.map?.dispose();x.material?.dispose()});beacon=null}
   if(anchor){anchor.removeFromParent();anchor.geometry.dispose();anchor.material.dispose();anchor=null}
   taps=[null,null];softGrip.clear()
 }
 function begin(stage,code,goodsIn,oldStats){
   if(G.bazaar)bazaar.leave();
   clear();meta=fresh();manualStart=coop=duo=false;
   runSeed=code;timer=0;first=true;lastMask=-1;sequence=0;focusIdx=-1;lastOffer=-4;
   message=[-1,0,0,0];announceId=0;
   stats=oldStats||Array.from({length:5},()=>[0,0,0,0]);
   const yard=stage==='yard',me=L.here();
   if(yard){
     enterMenu('market');seedCode=code;bazaar.open();
     G.bazaar.player=me;seat=me;
     const spots=[[-.44,4.15],[1.41,4.02],[2.76,3.62],[-2.34,6.04],[-2.05,3.47]];
     for(const c of crew){c.p.set(spots[c.i][0],.9,spots[c.i][1]);c.base=c.p.clone();c.facing=PI}
     G.bazaar.serialNet=11;G.bazaar.items.forEach((o,n)=>o.netId=n+1);
     yaw=PI;pitch=-.13;G.bazaar.main=hands;bag=[]
   }else{
     cart=goodsIn.slice();bag=cart.slice();setupRoute(code);trial=true;startRun(false);
     G.thief=true;G.team.jobs=[];G.radio=null;G.limit=0;promptT=0;feed=[];
     switchTo(me,true);resetLook();
     if(me&&goods[0])aimAt(goods[0].p);
     // 单据顺序固定在出发这一刻。每一扇邮戳门必须用车上的实体货物通过。
     stamp=[60,134,211].map((s,i)=>[s,(i+code)%goods.length,0,-1,-1,0]);
     beacon=roomMark.make();scene.add(beacon);anchor=roomMark.ring();root.add(anchor);
   }
   states=crew.map((c,i)=>({hands:i===me?hands:[null,null],keys:i===me?keys:{},yaw:i===me?yaw:yard||i===2?PI:0,
     pitch:i===me?pitch:-.14,last:t,pan:null,lock:null,handIdx:-1,buttons:[-1,-1],continuing:[null,null],heldMask:0,stepAt:0}));
   document.body.classList.add('roomRun');$('play').hidden=false;L.panel.hidden=true;
   if(!hudEl){hudEl=document.createElement('div');hudEl.id='roomHud';document.body.append(hudEl)}
   hudEl.hidden=false;hudEl.innerHTML='<div class="roomTop"></div><div class="roomCrew"></div><div class="roomNow"></div><div class="roomFoot"></div><div class="roomFlash"></div>';
   keys={};states[me].keys=keys;pause=false;freeView.reset(true);jumpMotion.status();hud();if(L.hosting())publish()
 }
 function freeze(){
   pause=true;keys={};menuOpen=false;unlock();props.engine(0,false);if(hudEl)hudEl.hidden=true
 }
 function packed(o,by){
   if(!L.live||!L.hosting())return;
   const i=o.lastBy??by;if(!Number.isInteger(i)||!stats[i])return;
   if(o.stall<6){stats[i][0]++;tell(1,i,o.stall)}
 }
 function reject(s,i){
   if(!L.live)return '';
   if(i>=6)return '试跑先送摊上六种货，装备可在单机货站购买。';
   return ''
 }
 function drop(i){
   if(!states[i])return;
   as(i,()=>{for(let n=0;n<2;n++)if(hands[n])release(n);keys={}});
   if(offer?.by===i)offer=null;
   if(!G.bazaar&&crew[i].walking&&!crew[i].loose){crew[i].walking=false;crew[i].p.copy(seats[i]);crew[i].p.y=.9;jumpMotion.clear(crew[i])}
   tell(11,i,0)
 }
 function tell(n,i=seat,x=0){message=[n,i,x,t+2.32,++announceId]}
 function mission(){return stamp.find(m=>!m[2])}
 function relayCount(m){return Math.max(0,[0,1,2,3,4].filter(i=>m[5]&(1<<i)).length-1)}
 function freshHands(m,holder){
    const people=[0,1,2,3,4].filter(i=>active(i)&&i!==holder&&!(m[5]&(1<<i))&&!crew[i].loose);
    return people.length?people[(Math.max(0,stamp.indexOf(m))+runSeed)%people.length]:-1
 }
 function target(){const m=mission();return m&&!goods[m[1]]?.dead?goods[m[1]]:null}
 function heldBy(o){
   if(!o)return -1;
   return crew.findIndex(c=>L.occupied(c.i)&&actor(c.i)?.some(h=>h?.o===o&&h.age>=(h.reach||0)))
 }
 function current(){return hands.find(h=>h?.o&&h.o.kind!=='rail'&&h.o.kind!=='crew')}
 function nearest(){
   const s=G.bazaar,k=states[seat],o=k?.pointing;
   if(o&&!o.dead&&!o.packed&&!o.flight&&k.endFocus>t){
     const axis=o.p.clone().sub(eye());
     if(axis.length()<7.7&&axis.normalize().dot(dir())>.985)return o
   }
   if(s)return bazaar.look();
   return trace()
 }
 function releaseBoth(){for(let i=0;i<2;i++)if(hands[i])release(i)}
 function grabAt(o,n,stay=true){
   if(!o||o.dead||hands[n])return;
   if(G.bazaar){bazaar.grip(n,stay,o);return}
   const range=eye().distanceTo(o.p);if(range>7.7)return;
   const h=hands[n]={o,init:range,len:range,age:0,reach:.13,dist:range,sticky:stay,owner:seat,side:n};
   traction.pin(h,n);audio('grab')
 }
 function handover(){
   const offerHand=offer&&actor(offer.by)?.find(h=>h?.o===offer.o);
   if(!offerHand||offer.by===seat||offer.o.dead||crew[seat].loose)return false;
   const o=offer.o,by=offer.by;
   if(eye().distanceTo(o.p)>7.5||hands.every(h=>h?.o))return false;
   for(let n=0;n<2;n++)if(hands[n]?.miss)release(n);
   const free=hands.findIndex(h=>!h);
   if(free<0)return false;
   as(by,()=>{for(let n=0;n<2;n++)if(hands[n]?.o===o){if(G.bazaar)bazaar.drop(n,true);else hands[n]=null}});
   grabAt(o,free,true);
   const h=hands[free];
   if(h?.o!==o){offer=null;return false}
   h.sticky=true;h.len=Math.min(1.85,h.len);
   if(!G.bazaar){
      const m=mission();
      if(m&&goods[m[1]]===o){
         const was=m[5];m[5]|=(1<<by)|(1<<seat);m[4]=seat;
         if(!(was&(1<<seat)))stats[seat][1]++
      }
   }else{o.from=by;o.relay=true;stats[seat][1]++}
   tell(2,seat,by);offer=null;audio('receive');return true
 }
 function pass(o){
   if(!o||t-lastOffer<.38)return;
   if(offer?.by===seat&&offer.o===o){offer=null;return}
   offer={by:seat,o,until:t+5};lastOffer=t;tell(3,seat,G.bazaar?o.stall:types.indexOf(o.kind))
 }
 function focusOn(){
   const s=G.bazaar;let o;
   if(s){
     for(let j=0;j<6;j++){
       focusIdx=(focusIdx+1)%6;
       o=s.items.find(x=>x.stall===focusIdx&&!x.packed&&!x.flight&&!x.dead);
       if(o)break
     }
   }else{
     const danger=lineup.members().find(c=>c.loose&&c!==crew[seat]);
     o=crew[seat].loose?nearRail(crew[seat].p):danger||target()||goods.find(x=>!x.dead)
   }
   if(!o)return;
   if(s)bazaar.mouse({});
   const p=o.isVector3?o:o.p;aimAt(p);
   if(s){s.lock=o;s.lockUntil=t+.45}
   freeView.clearEdge();const k=states[seat];k.pointing=o.kind&&o.kind!=='crew'?o:null;k.endFocus=t+.83;send('pingAim',1,s?focusIdx:-1);
 }
 function press(n,action,value){
   const c=crew[seat],s=G.bazaar,k=states[seat];
   if(!c||!k)return;
   if(!s&&['seal','torch','wires','head'].includes(action)){fleetBill.command(action,value);return}
   if(action==='down'){
      if(hands[n]){k.continuing[n]=null;release(n);k.buttons[n]=-1;return}
      if(c.flight){k.buttons[n]=t;return}
      k.buttons[n]=t;grab(n);if(hands[n])k.continuing[n]={owner:c,last:hands[n].o,len:hands[n].len};return
   }
   if(action==='up'){
      if(k.buttons[n]<0)return;
      k.buttons[n]=-1;
      if(!hands[n])return;
      if(value===1){hands[n].sticky=true;if(k.continuing[n])k.continuing[n].sticky=true}else{k.continuing[n]=null;release(n)};
      return
   }
   if(action==='wheel'){
      const e={deltaY:value*100,deltaMode:0};
      if(!softGrip.wheel(e)){
         if(s){if(hands.some(h=>h?.o))bazaar.wheel(e)}
         else for(const h of hands)if(h?.o)windHand(h,value*.34)
      }
      return
   }
   if(action==='drop'){k.continuing.fill(null);releaseBoth();return}
   if(action==='jump'){
      if(!s&&!seat&&!c.walking)return;
      if(!c.walking&&!c.loose){c.walking=true;c.facing=yaw;c.p.y=.9;c.hop=0;c.lift=0;action='jump'}
      jumpMotion.ask(c);return
   }
   if(action==='wheelSwap'){
      if(seat)requestDriver(seat);
      else if(active(value)&&value>0)requestDriver(value,true);
      return
   }
   if(action==='seat'&&!s&&!c.loose){
      if(!seat){stepOut(c);return}
      if(closeToWheel(c)&&crew[0].walking){requestDriver(seat);return}
      if(jumpMotion.airborne(c))return;
      c.walking=!c.walking;jumpMotion.clear(c);c.p.copy(seats[seat]);c.p.y=.9;c.facing=yaw;c.v.set(0,0,0);return
   }
   const h=current();
   if(action==='offer'){if(h)pass(h.o);return}
   if(action==='signal'){
      if(h){
         if(s){
            if(h.o.stall>=6){bazaar.send('back');tell(9,seat);return}
            if(all().some(q=>q?.o===h.o&&q.owner!==seat)){tell(18,seat);return}
            if(W.reject(s,h.o.stall)){tell(count()>=8?19:20,seat);return}
            bazaar.send('truck')
         }else pass(h.o);
      }else if(seat===0&&!s){horn();tell(7,0)}
      else if(!s)tell(8,seat);
      return
   }
   if(action==='meme'){
     if(!Number.isInteger(value)||value<0||value>5)return;
     if(hands.some(Boolean)||c.loose||(!s&&!seat&&G.speed>.05)){tell(17,seat);return}
     banter.start(value);
     if(G.act?.from===seat){
        // 同伴的真人玩家自行回应。
        G.act.to=-1;G.act.heard=false;G.act.awaitDriver=false;
        tell(16,seat,value)
     }
     return
   }
   if(action==='ping'){if(Number.isInteger(value)&&value>=0&&value<4)tell(15,seat,value);return}
   if(action==='take'){
      if(!s&&inBay()&&G.speed<.05&&G.started){deliver();return}
      if(!s&&!c.loose&&crew[0].walking&&closeToWheel(c)){
         if(seat)requestDriver(seat);else stepOut(c);
         return
      }
      if(!s&&!seat&&askWheel?.until>t&&G.speed<.05&&active(askWheel.id)){requestDriver(askWheel.id,true);return}
      if(handover())return;
      for(let i=0;i<2;i++)if(hands[i]?.miss)release(i);
      const o=nearest();
      if(h){k.continuing.fill(null);releaseBoth();return}
      if(s&&o?.stall>=6){tell(9,seat);return}
      if(o&&o.kind!=='crew'&&o.kind!=='rail'){
         const i=hands.findIndex(h=>!h);
         if(i>=0){grabAt(o,i,true);if(hands[i]){hands[i].sticky=true;hands[i].len=Math.min(o.postbag?1.12:2.12,hands[i].len)}}
      }else if(s){tell(12,seat)}
      else if(!c.loose)press(0,'seat',0);
      return
   }
   if(action==='depart'&&s&&!seat){
      if(count()<1){tell(10,0);return}
      if(s.items.some(o=>o.flight?.type==='toTruck')){tell(14,0);return}
      queuedRun=true
   }
 }
 function closeToWheel(c){
   return !c.loose&&!jumpMotion.airborne(c)&&Math.hypot(c.p.x-seats[0].x,c.p.z-seats[0].z)<1.46
 }
 function emergency(){
   G.speed=G.lat=G.sideSlip=G.steer=G.wheelAngle=G.throttle=0;
   if(states[0]){states[0].keys={};states[0].heldMask=0}
 }
 function stepOut(c){
   if(c.loose||jumpMotion.airborne(c))return;
   if(G.speed>=.05){tell(21,c.i);return}
   if(c.walking&&!closeToWheel(c)){tell(25,c.i);return}
   emergency();keys={};c.walking=!c.walking;jumpMotion.clear(c);
   c.p.copy(seats[0]);c.p.y=.9;c.facing=yaw;c.v.set(0,0,0);
   if(c.walking){c.p.z+=.88;c.p.x+=.38;tell(24,c.i)}
   else{yaw=0;pitch=-.17;tell(26,c.i)}
 }
 function requestDriver(n,consent=false){
   if(!L.hosting()||!active(n)||n<1||crew[n].loose||jumpMotion.airborne(crew[n]))return;
   if(!G.bazaar&&!consent&&!crew[0].walking){
     askWheel={id:n,until:t+9};tell(22,n);message[3]=t+5.5;return
   }
   if(!G.bazaar&&G.speed>=.05){tell(21,n);return}
   if(!G.bazaar&&!consent&&!closeToWheel(crew[n])){tell(25,n);return}
   if(pendingWheel<0)pendingWheel=n
 }
 function rotate(n){
   if(!states.length||!states[n]||n<=0)return;
   const moved=i=>i===n?0:i===0?n:i,sw=a=>{[a[0],a[n]]=[a[n],a[0]]};
   const bitswap=m=>m&1?m>>n&1?m:m^1^(1<<n):m>>n&1?m^1^(1<<n):m;
   Object.assign(states[seat],{hands,yaw,pitch,keys});
   const yard=G.bazaar;
   sw(states);sw(stats);sw(crew);crew[0].i=0;crew[n].i=n;
   for(const i of [0,n]){
      const c=crew[i],k=states[i];k.heldMask=0;k.keys={};k.last=t;
      if(!yard&&(i===0||!c.walking)){
        c.p.copy(seats[i]);c.p.y=.9;c.v.set(0,0,0);c.walking=false;c.shift=c.hop=c.lift=c.sway=0;
        jumpMotion.clear(c);c.facing=k.yaw=i===2?PI:0;k.pitch=-.15
      }
      for(const h of k.hands)if(h)h.owner=i
   }
   if(yard){
      for(const o of yard.items)for(const key of ['lastBy','from','heldBy'])if(Number.isInteger(o[key]))o[key]=moved(o[key])
   }
   for(const m of stamp){m[3]=moved(m[3]);m[4]=moved(m[4]);m[5]=bitswap(m[5])}
   if(offer)offer.by=moved(offer.by);
   nightDish.rotate(n,bitswap);if(G.act)G.act.from=moved(G.act.from);
   emergency();lineup.network();seat=L.here();const k=states[seat];
   hands=k.hands;yaw=k.yaw;pitch=k.pitch;keys=k.keys;focus=null;
   if(yard){yard.player=seat;yard.main=hands;yard.lock=null}
   first=true;video=null;lastMask=-1;pendingWheel=-1;askWheel=null;queuedRun=false;
   tell(23,0);if(menuOpen)openMenu();
   if(L.hosting())publish()
 }
 function routeTick(){
   const m=mission();if(!m)return;
   const range=m[0]-G.s,o=goods[m[1]],holder=heldBy(o);
   if(range< -10||o?.dead){
      m[2]=-1;tell(6,0,types.indexOf(o.kind));return
   }
   if(range<10&&G.speed*3.6<=32.01&&holder>=0&&!crew[holder].loose){
     m[2]=1;m[3]=holder;stats[holder][2]++;tell(5,holder,types.indexOf(o.kind));audio('cash')
   }
 }
 function deliver(){
   const why=unready();if(why){tell(13,0);return}
   const n=bag.reduce((a,b)=>a+b,0),sell=alive().filter(onLoadBed).reduce((v,o)=>v+payout(types.indexOf(o.kind)),0);
   const seals=stamp.filter(m=>m[2]===1);
   L.end([Math.ceil(G.runTime),G.spent,sell,seals.length,seals.reduce((a,m)=>a+relayCount(m),0),G.rescues||0,stats,n-alive().filter(onLoadBed).length])
 }

 const operations=['','down','up','wheel','jump','offer','signal','take','drop','seat','ping','wheelSwap','depart','pingAim','meme'];
 function orient(previous,now){
   if(G.bazaar||seat!==0||crew[0].walking||G.speed>.05)return;
   const added=now&~previous;
   if((added&1)&&G.reverse)changeGear(1,false);
   if((added&4)&&!G.reverse)changeGear(-1,false)
 }
 function send(action='',n=0,value=0){
   if(!L.live||!states[L.here()])return;
   const mask=bits(keys),k=states[L.here()];
   if(L.hosting()){
     if(k.heldMask!==mask)orient(k.heldMask,mask);
     k.heldMask=mask;k.hands=hands;k.yaw=yaw;k.pitch=pitch;k.keys=keys;k.last=t;
     if(action&&action!=='pingAim')press(n,action,value);return
   }
   const arg=[operations.indexOf(action),n,value,round(wrap(yaw)),round(pitch),mask];
   L.packet(['k',L.seq,arg],!action&&lastMask===mask);lastMask=mask
 }
 function receive(i,a){
   if(!active(i)||!nums(a,6,-10,1100)||!Number.isInteger(a[0])||a[0]<0||a[0]>=operations.length||
     (a[1]!==0&&a[1]!==1)||Math.abs(a[2])>8||Math.abs(a[3])>3.16||Math.abs(a[4])>1.5||!Number.isInteger(a[5])||a[5]<0||a[5]>=1024)return;
   const [cmd,n,value,y,p,mask]=a,k=states[i];k.last=t;
   as(i,()=>{
      yaw=y;pitch=p;orient(k.heldMask,mask);k.heldMask=mask;
      BUTTONS.forEach((b,j)=>keys[b]=!!(mask&(1<<j)));
      if(operations[cmd]==='pingAim'&&n===1){
         const o=G.bazaar?G.bazaar.items.find(x=>x.stall===value&&x.stall<6&&!x.packed&&!x.flight):target();
         k.pointing=o||null;k.endFocus=t+.83
      }
      if(cmd)press(n,operations[cmd],value)
   })
 }
 function button(i,down){
   if(!L.live||menuOpen)return;
   if(down){
      taps[i]={at:performance.now(),clock:t};send('down',i);return
   }
   const k=taps[i];taps[i]=null;if(!k)return;
   const hold=Math.max((performance.now()-k.at)/1000,t-k.clock);
   send('up',i,+(softGrip.mode===1||softGrip.mode===0&&hold<.225))
 }
 function wheel(e){
   if(!menuOpen)send('wheel',0,clamp(e.deltaY*(e.deltaMode===1?24:1)/100,-5,5))
 }
 function waiting(){return L.live&&menuOpen}
 function openMenu(check=false){
   if(!L.live)return;
   if(!menuOpen){
     for(let i=0;i<2;i++)if(taps[i])button(i,false);
     menuOpen=true;keys={};send('pingAim');unlock()
   }
   const driver=!L.here(),yard=L.yard;
   const b=L.node,tools=b('focus',yard?'找一件货':'找目标')+b('turn','向后看')+
     (yard?'':(driver?b('beep','鸣笛'):'')+b('chair',crew[seat].walking?(driver?'坐回驾驶位':'坐回车上'):'站起走动'))+
     (driver?lineup.here.filter(i=>i>0).map(i=>b('wheel-'+i,'交给'+names[i]+'开')).join(''):b('wheel-me',yard?'我先开车':'申请换我开'))+
     b('pass','递给同伴')+b('roll','手臂模式　⇄')+
     [0,1,2,3].map((x)=>b('say-'+x,['等我一下','慢点开','接一下货','漂亮！'][x])).join('')+
     ['抽烟','以下犯上','胆子肥嘟嘟','包的兄弟','我嘞个豆','不是哥们'].map((x,i)=>b('joke-'+i,x,'roomJoke')).join('');
   const load=yard?'<div class="roomLoad"><div class="roomOrder">'+(cart.map((n,i)=>n?'<span>'+catalogue.thumb(i)+warehouse.title(i)+' × '+n+'</span>':'').join('')||'<span>还没装货</span>')+'</div><p>合计 '+count()+' 件　·　进货 ¥'+cost()+'　·　余额 ¥'+(meta.cash-cost())+'</p></div>':'';
   L.popup(names[L.here()]+'　·　'+(driver?(yard?'首发驾驶':crew[0].walking?'离开驾驶位':'驾驶中'):'自由行动'),yard?'装车清单':'同车手册',
      load+'<div class="roomTools">'+tools+'</div><div class="roomHelp">橡皮手　'+softGrip.label+'。菜单打开时，队友仍然在活动。'+(yard?(driver?' 至少装一件，确认后一起上车。':' 等司机确认发车。'):' 盯住金色标记，F 找货，E 拿稳。拿货后 F 递出，队友 E 接。每扇门限速 32，盖戳奖 ¥12，每多一位不同乘员接力再加 ¥6。')+'</div>',
      b('close',L.hosting()?'关闭房间':'退出房间')+(L.hosting()?b('back','回候车室'):'')+b('resume','继续')+(driver&&yard&&count()?b('depart','E　确认发车','go'):''),'wide')
 }
 function resume(pressLock=true){
   if(!menuOpen)return;
   menuOpen=false;L.panel.hidden=true;keys={};if(pressLock)lock()
 }
 function menu(a){
   if(a.startsWith('work-')){resume();fleetBill.send(a);return}
   if(a==='roll'){softGrip.changeMode();openMenu();return}
   resume(a!=='depart');
   if(a==='pass')send('offer');
   else if(a==='depart')send('depart');
   else if(a==='chair')send('seat');
   else if(a.startsWith('wheel-'))send('wheelSwap',0,a==='wheel-me'?0:+a.slice(-1));
   else if(a==='focus'){focusOn()}
   else if(a==='turn'){yaw+=PI;pitch=-.21;freeView.clearEdge();send('pingAim')}
   else if(a==='beep')send('signal');
   else if(a.startsWith('joke-'))send('meme',0,+a.slice(-1));
   else if(a.startsWith('say-'))send('ping',0,+a.slice(-1))
 }
 function key(e){
   const code=e.code;
   if(e.ctrlKey||e.altKey||e.metaKey)return false;
   if(e.repeat)return true;
   if(menuOpen){
     if(['Escape','Tab','KeyP'].includes(code))resume();
     else if(['KeyE','Enter'].includes(code)){if(L.yard&&!L.here()&&count())menu('depart');else resume()}
     return true
   }
   if(['Escape','Tab','KeyP'].includes(code)){openMenu();return true}
   if(BUTTONS.includes(code)){
     keys[code]=true;
     if(code==='Space'&&(L.yard||L.here()||crew[seat].walking))send('jump');else send();return true
   }
   if(code==='KeyV'){toggleMute();return true}
   if(code==='KeyQ')send('drop');
   else if(code==='KeyE'||code==='Enter'){
      if(L.yard&&!L.here()&&code==='Enter'){openMenu();return true}
      send('take')
   }
   else if(code==='KeyF'){
      if(!current()&&(L.yard||L.here()||crew[seat].loose)){
         focusOn();
         if(!L.yard&&L.here())send('signal')
      }else send('signal')
   }
   else if(code==='KeyR'){focusOn()}
   else if(code==='KeyG')send('offer');
   else if(code==='KeyC'){yaw+=PI;pitch=-.15;freeView.clearEdge();send('pingAim')}
   else if(code==='KeyB')send('seat');
   else if(['Digit7','Digit8','Digit9','Digit0','Minus','Equal'].includes(code))send('meme',0,['Digit7','Digit8','Digit9','Digit0','Minus','Equal'].indexOf(code));
   return true
 }
 function keyUp(e){if(BUTTONS.includes(e.code)){keys[e.code]=false;if(!menuOpen)send()}}
 function before(dt){
   if(!states.length)return;
   const k=states[L.here()];k.yaw=yaw;k.pitch=pitch;k.keys=keys;k.hands=hands;
   if(!L.hosting())return;
   if(pendingWheel>0){
      const id=pendingWheel;pendingWheel=-1;queuedRun=false;
      if(active(id)&&!crew[id].loose&&(G.bazaar||G.speed<.05))L.transfer(id);
      else tell(21,id);return
   }
   if(queuedRun){
      queuedRun=false;
      if(G.bazaar&&count()>0&&!G.bazaar.items.some(o=>o.flight?.type==='toTruck'))L.go(cart.slice(),stats.map(r=>r.slice()));
      return
   }
   softGrip.maintain(k.continuing);peers(i=>softGrip.maintain(states[i].continuing));
   for(let i=0;i<5;i++)if(i!==L.here()&&active(i)){
      const q=states[i];if(t-q.last>.7){q.keys={};q.heldMask=0}
      if(t-q.last>2.5&&q.hands.some(Boolean)){q.continuing.fill(null);as(i,releaseBoth)}
   }
   if(offer&&(t>=offer.until||!actor(offer.by)?.some(h=>h?.o===offer.o)))offer=null
 }
 function moveRoad(dt){
   for(const c of crew){
     if(!active(c.i)||!c.i&&!c.walking||c.loose||c.fallingOff)continue;
     const k=states[c.i].keys,a=+!!k.KeyD-+!!k.KeyA,b=+!!k.KeyW-+!!k.KeyS,v=states[c.i].yaw;
     if(!c.walking&&(a||b)){c.walking=true;c.hop=0;c.lift=0;c.p.y=.9}
     if(c.walking){
       const speed=2.75/Math.max(1,Math.hypot(a,b));
       jumpMotion.moveRoad(c,(a*Math.cos(v)-b*Math.sin(v))*speed,(-a*Math.sin(v)-b*Math.cos(v))*speed,dt);
       c.facing=v;c.p.x=clamp(c.p.x,-1.41,1.41);c.p.z=clamp(c.p.z,-2.56,2.6);
       c.stepPower=ease(c.stepPower||0,(a||b)?1:0,13,dt);
       c.stride=(c.stride||0)+c.stepPower*dt*10.3
     }
   }
 }
 function pilot(dt){as(0,()=>drive(dt))}
 function rescueOK(c,by,automatic){
   if(!L.live||!states.length)return;
   for(const k of states)for(let n=0;n<2;n++)if(k.hands[n]?.o===c||k===states[c.i])k.hands[n]=null;
   if(!automatic&&by>=0){stats[by][3]++;tell(4,by,c.i)}
 }
 function next(dt){
    if(!L.live||!states.length)return;
    if(!L.yard)routeTick();
    if(!G.bazaar)peers(()=>armMotion.step(dt));
    timer+=dt;
    if(timer>=.05){timer%=.05;publish()}
 }

 // 数值快照只含车、身体、手和货物；不在网络中传递脚本、DOM 或用户文件。
 function idOf(o){
   if(!o)return 0;if(o.kind==='rail')return -10;
   if(o.kind==='crew')return -1-o.i;
   return G.bazaar?o.netId:goods.indexOf(o)+1
 }
 function byId(n){
   if(n<0&&n>=-5)return crew[-n-1];
   if(n>0)return G.bazaar?G.bazaar.items.find(x=>x.netId===n):goods[n-1]
 }
 function handOut(h){
    if(!h)return null;
    const p=h.miss?h.p:h.o?.p;if(!p)return null;
    return [idOf(h.o),...point(p),round(h.len),round(h.age),round(h.reach||.155),+!!h.sticky,+!!h.carry,round(h.dist),round(h.init),round(h.force)]
 }
 function publish(){
   if(!states.length||!L.live||!L.hosting())return;
   const s=G.bazaar,things=s?s.items:goods;
   const veh=VECTORS.map(field=>round(+G[field]));
   const bodies=crew.map((c,i)=>{
     const k=states[i],j=jumpMotion.state(c)||{},a=actor(i)||[];
     return [[...point(c.p),...point(c.v),round(c.facing||0),round(c.stride||0),round(c.stepPower||0),+!!c.walking,+!!c.loose,+!!c.air,round(j.height),round(j.tuck),round(j.bend),+!!j.air,round(wrap(i===seat?yaw:k.yaw)),round(i===seat?pitch:k.pitch),round(c.since||0),round(c.flight),round(j.reach),round(j.kick)],
       handOut(a[0]),handOut(a[1])]
   });
   const items=things.map((o,i)=>{
     if(s&&!o.netId)o.netId=++s.serialNet;
     return [s?o.netId:i+1,s?o.stall:types.indexOf(o.kind),...point(o.p),...point(o.v),...point(o.obj.rotation),+!!o.dead,+!!o.packed,+!!o.shelf,+!!o.flight]
   });
   const outgoing=offer?[offer.by,idOf(offer.o),round(offer.until)]:[];
   const g=G.act,pose=g?[g.which,g.from,round(g.at),round(g.axis.x),round(g.axis.z)]:[];
   L.packet(['s',L.seq,[++sequence,round(t),veh,bodies,items,stamp,outgoing,message,stats,pose]],true)
 }
 function validFrame(a){
    if(!Array.isArray(a)||a.length!==10||!(nums(a[9],5)||nums(a[9],0))||!Number.isInteger(a[0])||!Number.isFinite(a[1])||
       !nums(a[2],VECTORS.length)||!Array.isArray(a[3])||a[3].length!==5||
       !a[3].every(r=>Array.isArray(r)&&r.length===3&&nums(r[0],22)&&r.slice(1).every(h=>!h||nums(h,12)))||
       !Array.isArray(a[4])||a[4].length>38||
       !a[4].every(x=>nums(x,15)&&Number.isInteger(x[0])&&x[0]>0&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<=(L.yard?10:5))||
       !Array.isArray(a[5])||a[5].length!==(L.yard?0:3)||!a[5].every(m=>nums(m,6)&&Number.isInteger(m[1])&&m[1]>=0&&m[1]<goods.length)||
       !(nums(a[6],3)||nums(a[6],0))||!(nums(a[7],5)||nums(a[7],4))||!validStats(a[8]))return false;
    if(!L.yard&&a[4].length!==goods.length)return false;
    return true
 }
 function syncHand(i,n,r){
    const k=states[i],a=k.hands;
    if(!r){a[n]=null;return}
    const [id,x,y,z,len,age,reach,sticky,carry,dist,init,force]=r;
    let h=a[n];
    if(!h||h.remoteId!==id){
       const p=V(x,y,z),o=id===-10?{p,kind:'rail'}:byId(id);
       if(id&&!o){a[n]=null;return}
       h=a[n]={o,miss:!o,p,remoteId:id,owner:i,side:n}
    }
    Object.assign(h,{age,len,reach:Math.max(.01,reach),sticky:!!sticky,carry:!!carry,init,dist,force});
    h.p.set(x,y,z);if(id===-10)h.o.p.copy(h.p)
 }
 function apply(a){
   if(!L.guest||!states.length||!validFrame(a)||video&&a[0]<=video[0])return;
   video=a;const [seq,clock,v,bodies,items,list,pass,alert,counts]=a,s=G.bazaar;
   if(first||Math.abs(clock-t)>.39)t=clock;
   if(s){
      const ids=new Set(items.map(x=>x[0]));
      for(const o of [...s.items])if(!ids.has(o.netId))W.remove(s,o);
      s.basket=[];
   }
   for(const r of items){
      let o=byId(r[0]);
      if(!o&&s){o=W.add(s,r[1],true);o.netId=r[0];o.p.set(r[2],r[3],r[4])}
      if(!o)continue;
      if(r[11]&&!o.dead){clearProp(o);if(!s)audio('glass')}
      if(s){
         o.packed=!!r[12];o.shelf=!!r[13];o.flight=r[14]?{type:'pass'}:null;
         if(o.packed)s.basket.push(o)
      }
      o.v.set(r[5],r[6],r[7]);o.obj.rotation.set(r[8],r[9],r[10])
   }
   if(s)W.refresh(s);
   if(alert[4]&&alert[4]!==announceId){
     announceId=alert[4];audio(alert[0]===5?'cash':alert[0]===7?'horn':alert[0]===6?'bump':'receive')
   }
   stats=counts;message=alert;stamp=list;banter.networkPose(a[9]);
   offer=pass.length===3&&byId(pass[1])?{by:pass[0],o:byId(pass[1]),until:pass[2]}:null;
   for(let i=0;i<5;i++){
     const [r,l,h]=bodies[i],c=crew[i],k=states[i];
     if(i!==L.here()){k.yaw=r[16];k.pitch=r[17]}
     c.v.set(r[3],r[4],r[5]);c.walking=!!r[9];c.loose=!!r[10];c.air=!!r[11];c.since=r[18];c.flight=r[19];
     const j=jumpMotion.init(c);Object.assign(j,{height:r[12],tuck:r[13],bend:r[14],air:!!r[15],reach:r[20],kick:r[21]});
     const was=i===seat&&hands.some(h=>h?.o);
     syncHand(i,0,l);syncHand(i,1,h);
     if(i===seat&&!was&&hands.some(h=>h?.o))audio('grab')
   }
   if(first){sample(1);first=false}
 }
 function sample(f){
   if(!video)return;
   const [,clock,v,bodies,items]=video;
   for(let j=0;j<VECTORS.length;j++){
     const field=VECTORS[j];
     if(j<8)G[field]=((+G[field]||0)*(1-f)+v[j]*f);
     else G[field]=j>=16&&j<=20?!!v[j]:v[j]
   }
   for(let i=0;i<5;i++){
      const r=bodies[i][0],c=crew[i];
      c.p.lerp(V(r[0],r[1],r[2]),f);
      c.facing=(c.facing||0)+wrap(r[6]-(c.facing||0))*f;
      c.stride=(c.stride||0)*(1-f)+r[7]*f;c.stepPower=r[8]
   }
   for(const r of items){const o=byId(r[0]);if(o)o.p.lerp(V(r[2],r[3],r[4]),f)}
 }
 function guestTick(dt){
    if(!states.length)return;
    timer+=dt;
    if(timer>=.04){timer%=.04;send()}
    if(!video)return;
    sample(1-Math.exp(-dt*28));
    for(const c of crew)ragTick(c,dt);
    armMotion.step(dt);peers(()=>armMotion.step(dt));
    if(!G.bazaar){rideActing.step(dt);crewActions.stepMotion(dt)}
    banter.tick();rideFluid.step(dt);jumpMotion.status()
 }
 function look(c,p){
    if(!active(c.i)||c.i===seat||c.loose)return;
    const a=states[c.i];
    p.head.rotation.y=clamp(wrap(a.yaw-p.root.rotation.y),-1.29,1.29);
    p.head.rotation.x=clamp(a.pitch,-.86,.78)
 }

 function roomNote(){
   const [n,i,x,end]=message;
   if(!(end>t)||n<0)return '';
   const who=names[i]||'同伴',item=labels[types[x]]||'货物';
   return ['',
     who+'装好了'+item,who+'接过了'+(names[x]||'同伴')+'的货',who+'在递'+item,who+'拉回了'+(names[x]||'同伴'),
     who+'盖到一枚邮戳！'+item+' +¥12','错过了'+item+'的邮戳，接着跑',who+'按响喇叭',who+'在找要盖戳的货',
     '联机试跑只收六种货，摊位道具留给正式跑商','先装一件货再走','一位乘员下车了',who+'没对准，按 F 找货',
     '有人或货还在车外，先拉回来','等货物落进车斗',
     who+'　“'+(['等我一下！','慢点开！','接一下货！','漂亮！'][x]||'收到！')+'”',who+'　'+(['掏烟歇了一口','以下犯上！','你的胆子肥嘟嘟的！','包的，兄弟！','我嘞个豆！','不是哥们！'][x]||'挥手'),who+'，停车腾出手再做动作','两人都在拉，同伴先松手才能传货','八件已满，先取下不需要的货','车队钱不够，换个便宜点的吧',
     '停车后才能换驾驶，先把车刹停',who+'想接手。停稳后驾驶员按 E 交车。',who+'接过方向盘',who+'离座了。走到方向盘旁按 E 接手。','驾驶位在车头左边，走近再按 E',who+'坐回驾驶位'
   ][n]||''
 }
 function hud(){
   if(!hudEl||!states.length||!L.live)return;
   const s=G.bazaar,who=L.here(),c=crew[who],h=current();
   const [top,peeps,now,foot,flash]=hudEl.children;
   const set=(el,html)=>{if(el._last!==html){el.innerHTML=html;el._last=html}};
   let task='',how='',bar='',small='',detail='';
   const k=(code,x)=>'<span><kbd>'+code+'</kbd> '+x+'</span>';
   const badge=softGrip.badge();
   if(s){
     task='松灯镇　·　合伙装车';
     small=count()+' / 8 件　待付 ¥'+cost()+'　钱包 ¥'+meta.cash;
     const o=h?.o||bazaar.look();
     detail=o?.stall!=null?warehouse.title(o.stall)+(o.stall<6?'　¥'+price(o.stall)+' → ¥'+payout(o.stall):'　试跑暂不售'):'';
     how=h?'F 传到车上　·　G 递给队友':!count()?'先挑一件货，按 F 对准，E 拿起':!who?'Tab 看清单，确认后全员出发':'继续搬货，或等司机发车';
     bar=k('WASD','走动')+k('空格','跳')+k('E','拿放')+k('F',h?'装车':'找货')+k('Tab',who?'手册':'发车')
   }else{
     const m=mission(),o=target(),range=m?Math.ceil(m[0]-G.s):0,holder=heldBy(o),next=m?freshHands(m,holder):-1;
     task='月牙港　'+Math.max(0,Math.ceil(G.total-G.s))+' m';small='盖戳 '+stamp.filter(r=>r[2]===1).length+'/3　接力 '+stamp.reduce((a,m)=>a+relayCount(m),0)+' 次';
     if(beacon){
       beacon.visible=!!m;if(m)roomMark.position(beacon,m[0],o?.kind||'box',holder>=0);
       anchor.visible=!!o;if(o){anchor.position.copy(o.p);anchor.position.y+=o.h+.16+.04*Math.sin(3*t);anchor.rotation.y=t}
     }
     if(m){
       detail='第 '+(stamp.indexOf(m)+1)+' 枚　'+(labels[o?.kind]||'货物')+'　·　'+(range>10?range+' m':'正在过门');
       if(holder>=0)detail+='　'+names[holder]+'已拿稳';
       if(!who&&!c.walking&&range<33&&G.speed>8.89)how='降到 32 km/h 以内过门！';
       else if(holder===who)how=next>=0?'拿稳就能盖戳，也可以 F 递给同伴　+¥6':'拿稳通过邮戳门　·　限速 32';
       else if(holder>=0)how=!who?'保持 32 km/h 以内通过邮戳门':'可以接力，喊'+names[holder]+'按 F 递给你，E 接住';
       else how=who?'F 找目标货　·　E 拿稳等过门':'让人拿稳货，慢速过门。你也能 R 找货，E 拿稳';
     }else{
       detail='剩余 '+alive().length+' 件　·　送到月牙港';
       how=who?'把货放稳，提醒司机进黄线':'开到黄线内，空格刹停'
     }
     if(G.s>=G.total-35)how=who?(inBay()&&G.speed<.05?'放好货物，E 签收分账':'把货放进车斗，提醒司机停车'):inBay()?G.speed>.05?'空格刹停！':'E 签收分账':G.s>G.total+7?'停稳按 S 倒回黄线':'松油门，准备刹车';
     if(G.edge.stuck)how='车身顶住了，反打方向或停稳按 S 倒车';
     const fallen=lineup.members().find(x=>x.air&&x.loose);
     if(fallen){detail=names[fallen.i]+'掉下去了！';how=fallen===c?'F 看向车沿　点鼠标抓住，向下滚轮收回':'F 找人　点鼠标抓住，向下滚轮拉回'}
     if(crew[0].walking&&!fallen)how=closeToWheel(c)?'E 坐上驾驶位':'驾驶位空着，走到车头左侧按 E 上座';
     bar=who||c.walking?k('WASD','走动')+k('空格','跳')+k('F',h?'递货':'找货')+k('E','拿放')+k('Q','松手')+k('Tab','手册'):
       k('W','油门')+k('A D','方向')+k('S','倒车')+k('空格','刹车')+k('F','鸣笛')+k('Tab','手册')
   }
   if(offer?.o&&offer.until>t){
      const text=labels[offer.o.kind]||'货物';
      detail=names[offer.by]+'递出'+text;
      how=offer.by===who?'等同伴按 E 接住　·　再次递出可取消':'按 E 接住'+names[offer.by]+'递来的货！'
   }
   if(badge&&hands.some(h=>h?.miss))how='准星停在目标上就能抓住　·　Q 收回';
   if(L.guest&&L.age>1650)how='正在等待房主画面…';
   set(top,'<b>'+icon('pin')+' '+task+'</b><small>'+small+'</small>');
   set(peeps,lineup.here.map(i=>'<i style="--paint:'+css(i)+'" class="'+(L.occupied(i)?'online':'')+(i===who?' you':'')+'">'+avatar(i)+names[i]+(i===who?' · 我':'')+(!i&&(s||!crew[0].walking)?' · 驾驶':'')+'</i>').join(''));
   set(now,(detail?'<strong>'+detail+'</strong>':'')+'<b>'+how+'</b>'+(badge?'<small>'+badge+'</small>':''));
   set(foot,bar);flash.textContent=roomNote();flash.hidden=!flash.textContent;
   if(s)document.querySelector('.plRight .plAim')?.classList.toggle('aimed',!!bazaar.look());
   else {$('scope').className=nearest()?'hot':'';change('dashboard','<div><strong>'+Math.round(G.speed*3.6)+'</strong> km/h</div><span>'+gearName()+'</span>')}
   if(!menuOpen&&hudEl.hidden)hudEl.hidden=false;
   const bitsNow=[L.stage,L.here(),count(),round(G.s),round(G.speed),hands.filter(h=>h?.o).length,hands.filter(h=>h?.miss).length,Math.round(c.p.x*100),Math.round(c.p.z*100),+jumpMotion.airborne(c),L.connected(),stamp.filter(r=>r[2]===1).length,round(t),states.filter(q=>q.hands.some(Boolean)).length,round(c.p.y)];
   hudEl.dataset.run=bitsNow.join(',')
 }
 return {begin,clear,menu,freeze,drop,receive,publish,apply,manifest,summaryOK,as,peers,actor,active,peerHands,all,data,packed,reject,key,keyUp,button,wheel,waiting,openMenu,before,moveRoad,pilot,next,guestTick,look,hud,rescueOK,focusOn,
   rotate,requestDriver,emergency,get states(){return states},get jobs(){return stamp},get screen(){return video}}
})();
