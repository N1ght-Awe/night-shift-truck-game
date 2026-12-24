const nightAudit=(()=>{
 const VISIBLE=['玩具响鸭','会动的活鸭','铸铁鸭摆件'];
 const who=k=>names[k]||'同伴';
 let pref={quick:false,verified:false,n:1},plan=null,lastRun=null,boarding=false;
 const loading=()=>boarding;
 const state=()=>G?.parcelCase,playable=()=>mode==='drive'&&state();
 const underHand=()=>hands.map(h=>h?.o).find(o=>o?.check&&!o.dead);
 const sight=()=>{const o=trace();return o?.check?o:null};
 const target=()=>underHand()||sight();
 const parked=()=>!!state()?.quick;
 const resetTouch=()=>{const s=state();if(s){s.touch=null;s.scan=null}};
 function onSwitch(){
  const s=state();if(!s)return;s.caption=null;
  if(seat<2||crew[seat].loose||crew[seat].walking||atRisk())return;
  let o=s.boxes[s.cursor];if(!o||o.dead||!o.check.need)o=s.boxes.find(q=>q.check.need&&!q.dead)||s.boxes.find(q=>!q.dead);if(o){aimAt(o.p);s.pendingNext=false}
 }
 const atRisk=()=>crew.some(c=>c.loose&&c.air)||G.edge.level||G.fall||G.gate;
 function start(same=false){
   if(same?!(mode==='drive'&&state()&&pause):!(mode==='market'&&tab==='charter'))return;
   const code=seedCode;
   if(!same||!plan){
     const first=code%2,maybe=[false,false,false,false],pair=['toy','toy','toy','toy'];
     for(let i=0;i<pref.n;i++){
       const k=(first+i)%2;
       maybe[k]=true;
       const roll=(i===0?Math.floor(code/2):Math.floor(code/40)+11)%20;
       // 货签位置与异常种类分开抽取，换批后 A、B 都可能是活鸭或铁鸭。
       if(roll<9)pair[k]=(i+code+Math.floor(code/800))%2?'live':'tin'
     }
     // 发货批次决定普通箱的标重。活鸭可能与货签同重，称重属于一条证据。
     const spec=Math.floor(code/1600)%2?8:4;
     const birdKg=Math.floor(code/3200)%2?4:8;
     plan={quick:pref.quick,verified:pref.n===0,n:pref.n,pair,maybe,first:pref.n===1?first:0,code,spec,birdKg};
   }
   if(pause){pause=false;unlock()}
   if(state())unmount();
   trial=false;setupRoute(plan.code);
   cart=[0,4,0,0,0,0];boarding=true;
   try{startRun(false)}finally{boarding=false}
 }
 function again(){start(true)}
 function mount(){
   const s=G.parcelCase={...plan,tape:1,cursor:plan.first,unknown:!plan.verified,touch:null,scan:null,caption:null,stamps:[],massShift:0,confirmed:false};
   G.spent=0;G.limit=0;
   s.boxes=goods.slice();s.boxes.forEach((o,i)=>{
     const contents=s.pair[i],kg={toy:s.spec,live:s.birdKg,tin:34}[contents];
     const id='ABCD'[i];
     const r=o.check={id,kg,spec:s.spec,need:s.maybe[i],contents,opened:false,sealed:false,flag:false,measured:false,watched:false,heard:false,opening:0,pressUntil:-10,quack:-10,flagBy:'',openedBy:'',sealBy:'',squeezeBy:'',scanBy:''};
     o.p.set([-.55,.49,-1.03,1.02][i],.246,i<2?1.43:2.31);o.obj.position.copy(o.p);o.obj.rotation.y=i?.056:-.056;
     duckArt.make(o)
   });
   auditRoad.install(s);s.sling=duckArt.sling();
   s.lamp=new THREE.SpotLight(0xb5fcff,0,7,.132,.36,1.7);
   root.add(s.lamp,s.lamp.target);s.lamp.visible=false
 }
 function launch(){
   const s=state();switchTo(s.quick||duo?2:0,true);
   if(seat===2)aimAt(s.boxes[s.cursor].p);
   $('play').classList.add('inspectMode');
   promptT=0;feed=[];G.log=[];
   event('从'+G.from+'去'+G.to+' · 到站停车，回车签收')
 }
 function unmount(){
   const s=state();
   auditRoad.clear(s);
   if(s?.lamp){root.remove(s.lamp,s.lamp.target,s.sling.obj);s.lamp.dispose?.()}
   if(s)delete G.parcelCase;
   $('play').classList.remove('inspectMode','hasLedger','contractFork');$('ledger').hidden=$('evidence').hidden=true
 }
 function lost(o){if(!playable())return;const s=state();if(s.touch?.o===o)s.touch=null;if(s.scan?.o===o)s.scan=null}
 function say(line,span=2.5,theme='normal'){
   const s=state();s.caption={line,theme,until:t+span}
 }
 function stamp(o,txt,person=seat){
   const a=o.check,statement=who(person)+' · '+a.id+' 箱'+txt;
   event(statement,person);state().stamps.push(statement);return statement
 }
 // 读箱时瞄准箱面优先于角色的手肘。离开箱面、走动或有人遇险时立即交还普通抓取。
 function focusParcel(other){
   const s=state();if(!s||mode!=='drive'||seat<2||crew[seat].walking||crew[seat].loose||atRisk()||other?.kind==='goblin'||other?.item)return other;
   const a=eye(),d=dir();let best=Infinity,out=other;
   for(const b of s.boxes){
     if(b.dead||held(b))continue;
     const v=b.p.clone().sub(a),z=v.dot(d);
     if(z<.22||z>5.9)continue;
     const dist=v.addScaledVector(d,-z).length();
     if(dist>(other?.kind==='crew'?.168:.23))continue;
     const score=dist+z*.012;
     if(score<best){best=score;out=b}
   }
   return out
 }
 function pickNext(){
   const s=state(),tgt=sight();
   if(underHand()){say('先按 Q 放下，再找另一箱。',1.6);return}
   const list=s.boxes.filter(b=>!b.dead&&(s.verified||b.check.need));
   if(!list.length){say(s.verified?'车斗内没有可查的货件。':s.boxes.some(b=>b.check.refund)?'黄签已处理，蓝签直接送到站。':'黄签件已丢失，仍可交其余货物。');return}
   let o=tgt&&list.includes(tgt)&&!s.pendingNext?list[(list.indexOf(tgt)+1)%list.length]:list.find(b=>b===s.boxes[s.cursor])||list[0];
   s.cursor=s.boxes.indexOf(o);s.pendingNext=false;
   aimAt(o.p);audio('click');s.caption=null
 }
 function flag(o){
   const a=o.check;a.flag=!a.flag;a.flagBy=a.flag?who(seat):'';
   audio('quickBeep');say(stamp(o,a.flag?'改走特运':'恢复普通配送'),1.4,a.flag?'amber':'normal');
 }
 function squeeze(o,by){
   const r=o.check;
   r.pressUntil=t+.24;r.squeezeBy=who(by);
   if(r.contents==='live'){
     audio('click');r.reply={at:t+.53,by};
     say(r.id+' 箱捏着没响……',.51)
   }else{
     r.heard=true;r.quack=t;const toy=r.contents==='toy';
     audio(toy?'rubberQuack':'tinDuck');
     const msg=toy?'一捏就“吱”了一声。':'咣当！硬邦邦，还带金属回声。';
     say(stamp(o,msg,by),2.55);r.sensed=toy?'即捏即响':'金属碰撞声'
   }
 }
 function expose(o,by){
   const r=o.check;if(r.opened)return;
   r.opened=true;r.openedBy=who(by);audio('tapeRasp');
   say(stamp(o,'开箱了，里面是'+kind(r),by),2.5,'amber')
 }
 function repair(o,by){
   const s=state(),r=o.check;
   if(r.sealed||!r.opened)return;
   if(s.tape<=0){say('胶带已用完，这箱拆封少 ¥8。',2);return}
   s.tape--;r.sealed=true;r.sealBy=who(by);audio('tapeRasp');
   say(stamp(o,'重新封好，保住 ¥8',by),2.1)
 }
 function kind(r){return VISIBLE[{toy:0,live:1,tin:2}[r.contents]]}
 function key(code){
   const s=state();if(!s||G.gate)return false;
   if(code==='Enter'||code==='NumpadEnter'){
     if(s.quick||inBay()){sign();return true}
     return false
   }
   if(s.quick&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)&&!crew[seat].walking){say('货站试手时车已停好。想开车可在选单页选「短途送件」。',2.2);return true}
   if(atRisk()||crew[seat].loose)return false;
   if(halfKey(s,code))return true;
   if(code==='KeyR'&&seat>0&&!crew[seat].walking){pickNext();return true}
   if(code==='KeyF'&&seat===1&&!underHand()&&!crew[seat].walking){
     s.bill=who(1);const msg='货签写着每箱 '+s.spec+' 公斤，捏下就响，松手就停。';teamSay(1,msg);say(msg,3.2);return true
   }
   if(!['KeyE','KeyX','KeyF','KeyQ'].includes(code))return false;
   const grip=underHand(),o=target();
   if(!o){
     if(code==='KeyF'||code==='KeyX'){say(seat===0?'按 3 去车斗验货。':'没瞄准纸箱，按 R 找箱子。',1.5);return true}
     return false
   }
   if(code==='KeyQ'){if(grip){s.cursor=(s.boxes.indexOf(grip)+1)%2;s.pendingNext=true}resetTouch();s.caption=null;return false}
   if(!o.check.need&&['KeyF','KeyX'].includes(code)){say('蓝签免验，直接交货。'+(s.verified?'':'R 只找黄签。'));return true}
   if(code==='KeyX'){
     if(s.verified){say('已经验过，普通配送即可。');return true}
     if(!seat&&!crew[seat].walking){say('副驾或后排可以贴特运签。');return true}
     flag(o);return true
   }
   if(code==='KeyE'&&grip){
     if(grip.check.opened&&!grip.check.sealed){
       if(hands.filter(Boolean).length>1){say('先空一只手拿胶带。');return true}
       if(Math.round(G.speed*3.6)>21&&!s.quick){say('先喊司机减到 21 km/h 以内，再贴胶带。',2.4,'amber');return true}
       if(!s.tape){say('仅有的一卷封箱胶已经用完。');return true}
       s.touch={o:grip,at:t,by:seat,kind:'tape',period:.56,key:code};return true
     }
     say('手上已经拿着一箱。按 Q 放下再换箱。',1.6);return true
   }
   if(code==='KeyE'&&s.scan){s.scan=null}
   if(code==='KeyE'){s.caption=null;s.cursor=s.boxes.indexOf(o)}
   if(code!=='KeyF')return false;
   if((seat===3||seat===4)&&!crew[seat].walking){
     s.scan={o,at:t,by:seat};s.caption=null;return true
   }
   if(!grip){say('用 E 拿起再轻按 F 试响，按住 F 可以拆封。');return true}
   if(grip.check.opened){say(grip.check.id+' 箱 · '+kind(grip.check)+(grip.check.sealed?'，已补封。':'，按住 E 补封。'));return true}
   if(!grip.check.need){say('包裹已验，放心交货。');return true}
   s.touch={o:grip,at:t,by:seat,kind:'tear',period:1.08,key:code};return true
 }
 function release(code){
   const s=state();if(!s)return;
   const h=s.touch;if(h&&h.key===code){
     if(h.kind==='return')say('已取消退件，货还在车上。',1.45);
     else if(h.kind==='tear'&&underHand()===h.o&&h.by===seat&&t-h.at<h.period)squeeze(h.o,h.by);
     else if(h.kind==='tape'&&!h.o.check.sealed)say('还差一点，按住 E 到胶带贴满。',1.4);
     s.touch=null
   }
   if(code==='KeyF')s.scan=null
 }

 // X 负责改派，T 负责退回。Q 仍是松手。按下 T 时记下位置，确认过程中不用抢动画。
 function suspicious(o){const r=o?.check;return !!(r?.need&&r.contents!=='toy'&&(r.heard||r.measured&&(r.kg===34||state()?.bill&&r.kg!==r.spec)||r.watched||r.opened||r.event))}
 function looseBird(s){return s?.birds?.find(b=>!b.leave&&!b.o.dead)}
 function rejectable(s){
   const current=target();
   if(current?.check?.need)return current;
   if(seat===0||s.n===1)return s.boxes.find(o=>!o.dead&&suspicious(o));
   return null
 }
 function halfKey(s,code){
   if(s.touch?.kind==='return'&&['KeyF','KeyX','KeyT','KeyE','KeyR','KeyQ'].includes(code))return true;
   const bird=looseBird(s),box=target();
   if(code==='KeyR'&&seat>0&&bird&&!underHand()){
     const regular=s.boxes.filter(o=>!o.dead&&!o.check.need);
     if(regular.length){
       let to=regular[(regular.indexOf(box)+1)%regular.length];aimAt(to.p);
       s.cursor=s.boxes.indexOf(to);s.caption=null;s.lureUntil=t+6;return true
     }
   }
   if(code==='KeyF'&&bird&&seat>0&&box&&!box.check.need){
     const r=box.check;r.pressUntil=t+.25;r.quack=t;audio('rubberQuack');
     if(Math.round(G.speed*3.6)>21){s.caption=null;return true}
     bird.o.check.helpedBy=who(seat);auditRoad.sendBack(s,bird);stamp(bird.o,'被玩具的叫声引回来了');
     say(bird.o.check.flag?'哄回来了！这只活鸭已标特运。':'哄回来了！按 R 找黄签箱，X 改派活鸭。',3.1);s.lureUntil=0;return true
   }
   if(code!=='KeyT')return false;
   const o=rejectable(s);
   if(!o||o.dead||!suspicious(o)){
      say(s.verified?'蓝签已经核验，本趟无须退件。':'先称重、试响或照箱，证实货不对单才能退。',2.15);return true
   }
   if(!onLoadBed(o)&&!held(o)){say('退件得在车上办，把箱子拉回来。',1.6);return true}
   if(s.touch||s.scan){say('先松开手里的工具再申请。',1.5);return true}
   s.touch={kind:'return',o,by:seat,at:t,key:code,km:G.s,late:s.past||G.s>=s.mid,period:.53};
   s.caption=null;return true
 }
 function refund(s,h){
   const o=h.o,r=o.check;
   if(o.dead||r.refund)return;
   const at=Math.floor(h.km*10)/10;
   r.refund={at,late:h.late,by:who(h.by)};
   if(r.bird)auditRoad.sendBack(s,r.bird);
   if(G.courier?.o===o)G.courier=null;
   if(!h.late)audio('receive');else audio('tinDuck');
   auditRoad.returnBox(s,o);clearProp(o);
   const text=(h.late?'退件，违约 −¥12':'已退货，免收违约费')+' · 申请于 '+at+' m';
   stamp(o,text,h.by);say(r.id+' 箱'+text,3.1,h.late?'amber':'normal')
 }
 function discarded(o,cause){
   const s=state(),r=o.check;if(!s||s.quick||r?.refund||!r?.need||r.contents==='toy')return;
   if(r.bird)auditRoad.sendBack(s,r.bird);
   if(s.past||G.s>=s.mid){
     r.refund={at:Math.floor(G.s*10)/10,late:true,fell:true,by:o.handler||who(0)};
     say(r.id+' 箱过线后遗失，违约 −¥12',3,'amber')
   }
 }
 function halfStep(s,dt){
   if(s.quick||s.verified)return;
   if(!s.past&&G.s>=s.mid){s.past=true;s.crossAt=t}
   let force=0;
   if(s.past)for(const o of s.boxes){
     const r=o.check;
     if(o.dead||!r.need||r.contents==='toy'||r.refund)continue;
     if(s.touch?.kind==='return'&&s.touch.o===o&&!s.touch.late)continue;
     if(!r.event){
       r.event=true;r.alertAt=t;
       if(r.contents==='live'){
         auditRoad.jump(s,o,s.birds.length);
         say(r.id+' 箱里跑出一只活鸭！刹车，找蓝签箱捏响引它回来。',3,'amber');event(r.id+' 箱活鸭来抢方向盘啦')
       }else{
         audio('tinDuck');r.quack=t;G.bounce=Math.max(G.bounce,.066);
         say(r.id+' 箱铸铁鸭压偏了车！慢到 21 km/h 内，或拿到中间。',3,'amber');event(r.id+' 箱超重 · 小心车身跑偏')
       }
     }
     if(r.contents==='tin'&&!held(o)){
       const skew=clamp(o.p.x*1.65,-1,1);
       force+=skew*clamp((G.speed-5.9)/3.9,0,1)*.00265;
     }
   }
   s.swerve=ease(s.swerve,force,8,dt);
   for(const d of s.birds){
     if(!d.leave&&t>d.peck&&!d.o.dead){
       d.peck+=3;
       if(d.peck-d.born<12){audio('horn');G.horn=.7}else audio('realQuack')
     }
   }
 }


 function step(dt){
   const s=state();if(!s)return;
   if(G.speed>.25&&s.movedAt==null)s.movedAt=t;
   if(atRisk())resetTouch();
   const a=s.touch;
   if(a){
     if(a.kind==='return'){
        if(seat!==a.by||a.o.dead||!keys[a.key]||crew[seat].loose)s.touch=null;
        else if(t-a.at>=a.period){s.touch=null;refund(s,a)}
     }else if(seat!==a.by||underHand()!==a.o||!keys[a.key]||crew[seat].loose){s.touch=null}
     else if(a.kind==='tape'&&Math.round(G.speed*3.6)>21){s.touch=null;say('车速太快，先稳住！胶带还在。',1.7,'amber')}
     else if(t-a.at>=a.period){s.touch=null;if(a.kind==='tear')expose(a.o,a.by);else repair(a.o,a.by)}
   }
   const p=s.scan;
   if(p){
     if(p.by===3&&!p.o.dead&&keys.KeyF&&!held(p.o)&&!crew[seat].loose&&p.o.p.y<.64){
       const weight=p.o.check.kg,move=Math.min(1,(t-p.at)*4);
       const lift=move*(.178-weight*.0037);
       const push=clamp((.245+lift-p.o.p.y)*144-p.o.v.y*21,-10,19);
       p.o.v.y+=(10.75+push)*dt
     }
     if(!keys.KeyF||p.by!==seat||p.o.dead||crew[seat].loose)s.scan=null;
     else if((!onLoadBed(p.o)&&underHand()!==p.o)||p.o.p.distanceTo(eye())>5.85){s.scan=null;say('箱子滑出车斗，先伸手把它捞回来。',1.8)}
     else if(p.by===4&&underHand()!==p.o&&p.o.p.clone().sub(eye()).normalize().dot(dir())<.963){s.scan=null;say('光束离开箱子了。按 R 重瞄，再稳住半秒。',1.55)}
     else if(t-p.at>.59&&!p.done){
       const r=p.o.check;p.done=true;audio('quickBeep');
       if(!held(p.o)&&p.o.p.clone().sub(eye()).normalize().dot(dir())>.968)aimAt(p.o.p);
       if(p.by===3){
         const drift=G.speed>5&&Math.abs(G.ax)>3;
         if(drift){s.scan=null;say('车在甩，秤读不准！请司机收油。',2.1);return}
         r.measured=true;r.weighedBy=who(p.by);
         const advice=r.kg===34?'，明显超重。':!s.bill?'，让 2 号按 F 读货签。':r.kg===s.spec?(r.heard&&r.watched?'，和货签相符。':r.heard?'，重量相符，5 号可照影子。':r.watched?'，重量相符，3 号可试响。':'，重量相符，再试响或照影子。'):'，与货签上的 '+s.spec+' kg 不符。';
         say(stamp(p.o,'称重 '+r.kg+' kg'+advice,p.by),3)
       }else{
         r.watched=true;r.scanBy=who(p.by);
         r.shadow=r.contents==='tin'?'遮光严实，底下方方的':r.contents==='live'?'影子自己扭头了':'空心轮廓，影子不动';
         say(stamp(p.o,r.shadow,p.by),3)
       }
     }
   }
   halfStep(s,dt);
   let moment=0;
   for(const o of s.boxes){
     if(o.dead)continue;const r=o.check;
     r.opening=ease(r.opening,r.opened&&!r.sealed?1:0,8.7,dt);
     if(r.reply&&t>=r.reply.at){
       const hold=r.reply;r.reply=null;r.heard=true;r.sensed='松手后自己叫';r.quack=t;
       audio('realQuack');say(stamp(o,'松手后才回了两声“嘎嘎”！',hold.by),2.8)
     }
     if(!r.checkedAt&&r.need&&(r.measured||r.heard||r.watched||r.opened)){
       r.checkedAt={way:s.movedAt==null?'站内查验':G.speed>.35?'行驶中查验':'途中停车查验',meter:Math.floor(G.s),time:t}
     }
     if(onLoadBed(o))moment+=o.p.x*r.kg
   }
   s.massShift=ease(s.massShift,clamp(-moment*.0022,-.065,.065),4,dt)
 }
 function view(){
   const s=state();if(!s)return;
   root.rotation.z+=s.massShift;auditRoad.draw(s);
   for(const o of s.boxes)duckArt.draw(o,s.scan?.by===4&&s.scan.o===o);
   s.sling.show(s.scan?.by===3?s.scan.o:null);
   const p=s.scan;s.lamp.visible=!!p&&p.by===4;
   if(s.lamp.visible){s.lamp.position.copy(eye()).add(V(.06,.12,0));s.lamp.target.position.copy(p.o.p);s.lamp.intensity=4}
 }


 function row(o,s){
   const a=o.check,miss=!onLoadBed(o),special=a.contents!=='toy',right=a.flag===special,normal=a.need?32:18;
   if(a.refund){
     const e=a.refund;
     return {id:a.id,need:a.need,kind:kind(a),stars:0,buyer:'货站退件联',quote:e.late?'已越过半程线，本件只收违约费。':'申报与实物不符，已交回货站，免收违约费。',title:e.late?'过线违约':'线前免罚',due:e.late?-12:0,cost:0,paid:e.late?-12:0,attribution:e.by+'在 '+e.at+' m '+(e.fell?'丢下此件':'申请退回')+' · 不计本件运费',correct:false,returned:true}
   }
   const due=miss?0:right?(special?42:normal):special?8:9;
   const cost=!miss&&a.opened&&!a.sealed?8:0,paid=due-cost;
   const title=miss?'未送达':right?(special?'改派正确':'照单签收'):special?'漏报异常':'普通件误报';
   const buyer=a.contents==='live'?'荷塘阿姨':a.contents==='tin'?'老铁修车铺':a.id==='A'?'小圆澡堂':'一格浴池';
   let stars=miss?1:right?5:special?2:3;
   if(cost)stars=Math.max(1,stars-1);
   let quote=miss?'快递没到，门口那只鸭子是我自己的。':a.contents==='live'?
      (right?'活鸭走了专车，路上还多下了俩蛋。给司机留一个。':'说好捏了才叫，怎么我没捏它还追着我跑？'):a.contents==='tin'?
      (right?'多亏转了重货车。镇店的鸭子，终于能镇住我的门了。':'你们当它是塑料的？我家迎宾垫现在有个坑。'):
      !right?'一只澡盆玩具坐了趟专车。它比我先坐上头等舱。':
      a.opened&&a.sealed?'胶带贴得挺平。就是鸭子到家第一声叫的像“冤枉”。':
      a.heard?'这只我还没捏呢，怎么听着就有点哑了？':
      a.watched?'鸭子收到。它好像见过大世面，一见手电就摆姿势。':
      a.id==='A'?'响就行，别问。我们这儿洗澡下班靠它打铃。':'本人身高一格，浴池只占一格。这鸭子怎么比池子还大？';
   if(!miss&&a.helpedBy&&right)quote='车到门口只响一声喇叭，鸭子自己接了两声。五星给把它哄回去的那位！';
   if(cost)quote='箱口没封！'+quote;
   if(!miss&&special&&a.sealed&&right)quote+=' 封箱胶收到了，挺结实。';
   const attribution=[
     a.weighedBy&&a.weighedBy+'称了 '+a.kg+' kg',
     a.scanBy&&a.scanBy+'照过箱',
     a.squeezeBy&&a.squeezeBy+'试响',
     a.openedBy&&a.openedBy+'拆封',
     a.sealBy&&a.sealBy+'补封',
     a.helpedBy&&a.helpedBy+'哄回活鸭',a.flagBy&&a.flagBy+'改派'
   ].filter(Boolean).join(' · ')||'未开箱，按原单运送';
   return {id:a.id,need:a.need,kind:kind(a),stars,buyer,quote,title,due,cost,paid,attribution,correct:right&&!miss}
 }
 function sign(){
   const s=state();if(!s||mode!=='drive'||pause)return;
   if(!s.quick&&(!inBay()||G.speed>.05||!G.started)){say('进黄色卸货区后按空格刹停，回车签收。');return}
   if(unready()){say(unready());return}
   if(s.touch||s.scan){say('先松开验货工具。',1.8);return}
   const checked=s.boxes.some(o=>{let a=o.check;return a.flag||a.opened||a.watched||a.measured||a.heard});
   if(s.quick&&!checked&&!s.verified&&!(s.confirmed>t)){
     s.confirmed=t+3.5;say('尚未查验。确定照单送出？再按一次回车。',3.5,'amber');return
   }
   const entries=s.boxes.map(o=>row(o,s));
   const relay=teamEarned(),service=entries.reduce((v,o)=>v+o.paid,0);
   const waiver=Math.max(0,-(meta.cash+service+relay)),total=service+relay+waiver;
   const together=s.boxes.filter(o=>o.check.checkedAt).map(o=>o.check);
   const ways=[...new Set(together.map(r=>r.checkedAt.way))];
   const trail=[s.bill&&s.bill+'读单',...ways.map(w=>together.filter(r=>r.checkedAt.way===w).map(r=>r.id).join('、')+' 箱'+w)].filter(Boolean).join('  ·  ');
   const to=G.to,from=G.from,before=meta.cash;
   // 委托随车代送，不垫货款。所有收入和违约费只在停车签收时入账。
   outfit.commit();meta.cash+=total;meta.saved+=G.rescues;meta.net+=total;meta.leg++;persist();
   const highlights=compactEvents(G.log.filter(e=>e.who>=0&&/拉回|爬了回来|跌落|救回|提前报|报坑|分流|慢道|直达道|掉下车|改走/.test(e.msg))).slice(-4);
   lastRun={quick:false,verified:s.verified,n:s.n,entries,total,relay,service,waiver,before,from,to,highlights,code:plan.code,stamps:s.stamps.slice(),trail,elapsed:t.toFixed(1),distance:G.total};
   receipt={charter:true,items:[0,entries.filter(e=>e.due>0).length,0]};enterMenu('result');audio('cash')
 }
 function click(a){
   if(a==='charter-open'&&mode==='home'){toMarket();tab='charter';showMenu();return true}
   if(mode==='market'){
     if(a==='charter'){tab='charter';showMenu();return true}
     if(tab!=='charter')return false;
     if(a==='buy'||a==='shop'){tab=a;resetBodies(manifestPreview());showMenu();return true}
     if(['audit-clear','audit-risk','audit-two'].includes(a)){
       pref.n=['audit-clear','audit-risk','audit-two'].indexOf(a);pref.verified=!pref.n;showMenu();return true
     }
     if(a==='audit-go'){start();return true}
   }
   if(a==='audit-retry'){again();return true}
   if(a==='audit-return'&&pause&&state()){
     pause=false;unlock();toMarket();tab='charter';showMenu();return true
   }
   return false
 }
 // 只传达队友正在做什么，不自动报路、裁决异常或控制车辆。
 function lamp(i){
   const s=state(),a=s?.touch||s?.scan;
   if(!s||!a||i!==a.by||a.done||a.o.dead||atRisk()||crew[i].loose||pause)return '';
   const tip=({tape:'封箱',tear:'试响',return:'退件'})[a.kind]||(i===3?'称重':'照箱');
   return '<i class="ncTask"><em></em>'+a.o.check.id+' '+tip+'中</i>'
 }
 const display=nightPaper({state,pref,target,underHand,kind,suspicious,looseBird,last:()=>lastRun});
 return {loading,lamp,focusParcel,mount,launch,onSwitch,unmount,lost,discarded,start,again,parked,resetTouch,step,view,sign,key,release,click,...display}
})();
