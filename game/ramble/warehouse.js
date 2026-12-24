// 月台物品。每件货始终只在「摆放 / 被牵引 / 抛接 / 已装车」之一。
// 把货放到黄线上只留货，真正扣款发生在账单结算。
const warehouse=(()=>{
 const specials=outfit.list.concat([{kind:'pranks',name:'夜市整蛊袋',cost:32,info:'摇汽水喷人，扔吸盘咸鱼。对方也能挡回来。'}]);
 const equip=i=>specials[i-6],kind=i=>i<6?types[i]:equip(i).kind;
 const title=i=>G.bazaar?.q?stand.title(G.bazaar,i):i<6?labels[kind(i)]:equip(i).name;
 const tagPrice=i=>G.bazaar?.q?stand.price(G.bazaar,i):i<6?price(i):equip(i).cost;
 const pending=s=>s.basket.filter(o=>o.stall>=6&&o.stall<=10);
 const tools=s=>pending(s).reduce((n,o)=>n+tagPrice(o.stall),0);
 const total=s=>s.q?s.basket.reduce((n,o)=>n+tagPrice(o.stall),0):cost()+tools(s);
 const room=s=>meta.cash-total(s);
 const reserved=(s,i)=>s.basket.filter(o=>o.stall===i).length;
 const owned=(s,i)=>i>10?false:i===6?(s.q?outfit.countWrap():+meta.up.foam||0)+reserved(s,6)>=8:i>6&&(!!meta.up[kind(i)]||reserved(s,i)>0);
 const all=s=>s.main.concat(s.other.hands);
 const taken=(s,o)=>s.main.some(h=>h?.o===o)||s.other.hands.some(h=>h?.o===o);
 const dock=p=>G.bazaar?.q?stand.dock(p):Math.abs(p.x)<1.5&&p.z<4.02;
 const home=(i,h)=>i===10?V(-3.4,.845+h,4.94):i<6?V(3.15-i*1.26,.845+h,8.22):V(4.23,.845+h,3.85+.94*(i-6));
 const onShelf=p=>p.x>-3.94&&p.x<-2.96&&p.z>4.37&&p.z<5.51||Math.abs(p.x)<3.93&&p.z>7.7&&p.z<8.86||p.x>3.77&&p.x<4.81&&p.z>3.29&&p.z<7.2;
 function add(s,i,initial=false){
   if(s.q)return stand.spawn(s,i,initial);
   const o=i===10?{kind:'pranks',obj:satchel.make(),p:V(),v:V(),r:.25,h:.27,dead:false}:addProp(kind(i),V());if(i===10)root.add(o.obj);o.stall=i;o.home=home(i,o.h);o.p.copy(o.home);o.obj.position.copy(o.p);
   o.yaw=i===10?-PI/2:i<6?0:PI/2;o.obj.rotation.y=o.yaw;
   o.shade=shadow(root,o.p.x,.854,o.p.z,o.r*3.83,o.r*3.83,.83);
   o.shelf=true;o.born=t;o.warm=initial?1:0;o.turn=0;o.spin=0;s.items.push(o);return o
 }
 function remove(s,o){
   if(o.dead)return;
   o.shade.removeFromParent();o.shade.material.dispose();if(o.stall>=6&&o.stall<10)kitArt.dispose(o);if(s.q)stand.erase(s,o);clearProp(o);
   const n=s.items.indexOf(o);if(n>=0)s.items.splice(n,1)
 }
 function info(){return {from:G.from,to:G.to,prices:types.map((_,i)=>price(i)),payouts:types.map((_,i)=>payout(i)),
    owned:outfit.list.map(d=>!!meta.up[d.kind]),stock:+meta.up.foam||0}}
 function mount(s){
   s.items=[];s.basket=[];s.quips=0;s.volleys=0;s.relays=0;s.visits=new Set();s.serial=0;s.passes=0;
   if(s.q){stand.mount(s);return}
   marketArt.mount(root,info());stall.mount();satchel.mount(root,!!meta.up.pranks);
   for(let i=0;i<11;i++)add(s,i,true);
   cart.forEach((n,i)=>{for(let j=0;j<n;j++){
     let o=add(s,i,true);o.shelf=false;o.packed=true;s.basket.push(o);o.p.copy(bay(s,o));o.obj.position.copy(o.p)
   }})
 }
 function clear(s){
   for(const o of [...s.items])remove(s,o);
   if(s.q){stand.clear(s);return}
   marketArt.clear();satchel.clear();stall.clear()
 }
 function bay(s,o){
   if(s.q)return stand.bay(s,o);
   const r=s.basket.filter(x=>(o.stall<6)===(x.stall<6)),k=Math.max(0,r.indexOf(o));
   if(o.stall<6){const [x,z]=cargoBays[k%8];return V(x,o.h,z)}
   return V(-1.2+.466*(k%6),o.h+Math.floor(k/6)*.406,.36)
 }
 function say(s,text,n=2.25){s.note=text;s.said=t;s.until=t+n}
 function refresh(s){
   if(s.q){stand.refresh(s);return}
   cart=types.map((_,i)=>reserved(s,i));s.serial++;
   for(const x of s.basket)if(!x.flight)x.dock=bay(s,x)
 }
 function unstow(s,o,quiet){
   if(!o.packed)return;
   catStamp.unclaim(s,o);s.basket.splice(s.basket.indexOf(o),1);o.packed=false;o.dock=null;
   refresh(s);if(!quiet)say(s,'拿回了'+title(o.stall)+'　·　待付减 ¥'+tagPrice(o.stall),1.66)
 }
 function arc(o,to,span,lift,type,target=null){
   o.flight={start:t,p:o.p.clone(),to,span,lift,type,target};o.v.set(0,0,0)
 }
 function back(s,o,quiet=false){
   const i=o.stall;if(o.dead)return;
   if(s.q&&o.task){streetGames.resetOne(s,o);return}
   unstow(s,o,true);
   o.shelf=false;o.angry=0;o._recent=undefined;o.lastBy=null;o.passing=false;o.signed=null;
   if(!quiet)say(s,'已退回'+title(i)+'　·　待付 ¥'+total(s),1.54);
   arc(o,o.home,.48+Math.min(.33,o.p.distanceTo(o.home)*.042),.75,'back');
   audio('unwind')
 }
 function undo(s,n=s.basket.length-1){
   const o=s.basket[n];if(!o)return say(s,s.q?'还没往车上装新货　·　对准按 E 拿起':'车斗还空着　·　抓住货物按 F 交给豆包');
   back(s,o)
 }
 function reject(s,i){
   if(s.q)return stand.reject(s,i);
   if(owned(s,i))return i===6?'泡棉已备满 8 卷':title(i)+'已购入或已在车上';
   if(i<6&&count()>=8)return '车斗满了，最多放 8 件货';
   if(tagPrice(i)>room(s))return '还差 ¥'+(tagPrice(i)-room(s))+'，换一件试试';
   return ''
 }
 function pack(s,o,by){
   if(s.q&&o.task){streetGames.redirect(s,o,by);return false}
   const i=o.stall,why=reject(s,i);
   if(why){say(s,why);back(s,o,true);return false}
   s.basket.push(o);o.packed=true;o.shelf=false;o.passing=false;refresh(s);s.motion=o;
   o.dock=bay(s,o);arc(o,o.dock,.42+Math.min(o.p.distanceTo(o.dock)*.036,.3),.73,'pack');audio(!s.q||o.freeJob?'engage':o.kind==='soda'||o.kind==='vase'?'palletGlass':'palletWood');
   if((!s.q||stand.refill(s,i))&&!s.items.some(a=>a!==o&&a.stall===i&&!a.packed&&a.flight?.type!=='back'))add(s,i);
   const relay=o.relay&&by!=null;
   if(relay){s.relays++;G.log.push({msg:names[o.from]+'和'+names[by]+'接力装好'+title(i),who:by,t,gag:true,relay:true})}
   say(s,(relay?names[o.from]+' → '+names[by]+' 接力装车':by!=null?names[by]+'装好了':'装好了')+'  '+title(i)+'　＋¥'+tagPrice(i),2);
   if(s.q)stand.packed(s,o,by);else if(catStamp.claim(s,o)){say(s,'橘掌柜盖了爪印　·　送到这件'+title(i)+'再奖 ¥8',3.11);audio('cash')}
   o.relay=false;
   return true
 }
 function take(s,o,id){
   unstow(s,o,false);
   if(o.flight?.type==='pass'||o.flight?.type==='wait'){
     o.gentleUntil=t+.94;
     const sender=o.flight.type==='pass'?o.lastBy:s.volley?.by;
     if(o.stall<6&&id!==sender&&sender!=null&&o.flight.target===id&&t-(s.volley?.at??-1)>.09)o.signed={who:id,team:names[sender]+'和'+names[id]};
     s.volleys++;s.combo=(t-(s.lastCatch||-99)<5?(s.combo||0):0)+1;s.lastCatch=t;
     say(s,names[id]+' 空中接住'+title(o.stall)+(s.combo>1?'  × '+s.combo:'')+'！　'+(id===0?'句号键':'G')+' 再传一手',2)
   }else if(o.lastBy!=null&&o.lastBy!==id&&taken(s,o)){
     say(s,'抢起来了！两边都能用力　·　先松手的让货',2)
   }else if(o.lastBy!=null&&o.lastBy!==id){
     say(s,names[id]+'接过了'+names[o.lastBy]+'的'+title(o.stall)+'　·　'+(id===0?'O':'F')+' 传给豆包',1.85)
   }
   if(o.lastBy!=null&&o.lastBy!==id){o.relay=true;o.from=o.lastBy}
   o.lastBy=id;o.shelf=false;o.flight=null;o.passing=false;o.looseAt=0;o.dock=null;
   if(s.motion===o)s.motion=null
 }
 function parked(s,o){
   if(!o||o.dead||o.flight||taken(s,o)||o.packed)return;
   if(s.q&&o.task){streetGames.release(s,o);return}
   if(dock(o.p)&&o.p.y<3.2){pack(s,o,o.lastBy);return}
   if(o.p.distanceTo(o.home)<.335){back(s,o,true);return}
   o.looseAt=t;o.v.clampLength(0,9.6)
 }
 function receiver(id){return crew[id].p.clone().add(V(0,.39,.04))}
 function relay(s,o,id){
   o.shelf=false;o.passing=true;s.motion=o;s.passes++;
   const porter=s.q?s.loader:1;
   const to=receiver(porter).add(V(s.q?.41:-.41,.03,.12)),span=.364+Math.min(.472,o.p.distanceTo(to)*.087);
   s.monitor={o,at:t,until:t+span+1.26};
   crew[porter].catching={o,at:t,duration:span,until:t+span+.29};
   arc(o,to,span,Math.min(1.28,.14+span*.99),'toTruck',porter);
   say(s,names[id]+' → '+names[porter]+'　·　'+title(o.stall)+' 抛向装车口',span+.12);audio('release')
 }
 function volley(s,o,by,id){
   o.shelf=false;o.passing=true;s.motion=o;o.lastBy=by;
   const to=receiver(id),span=.6+Math.min(.52,o.p.distanceTo(to)*.109);
   arc(o,to,span,.36+span*.38,'pass',id);
   s.volley={by,to:id,o,at:t,until:t+span+.29};
   say(s,names[by]+' 朝'+names[id]+'扔了'+title(o.stall)+'！'+(duo?'　'+(id===0?'L':'E')+' 接住':'　当心反弹'),span);
   audio('release')
 }
 function bop(s,o,c){
   if(c.jolt?.until>t||c.i===1&&c.catching?.o===o)return;
   const p=o.p.clone().sub(c.p);p.y=0;if(p.length()<.05)p.set(.5,0,1);p.normalize();
   c.jolt={at:t,until:t+.78,side:Math.sign(p.x)||1};
   const by=o.lastBy;c.boppedAt=t;c.boppedPower=.43;c.boppedSide=c.jolt.side;
   if(by!=null&&c.i!==by){crew[by].snicker=t+1.9;G.log.push({msg:names[by]+'把'+title(o.stall)+'扣到'+names[c.i]+'头上',who:by,t,gag:true})}
   c.v.addScaledVector(p,-.82);
   const phrases=['说好传球，你传我脸上？','我工资里含这一下吗？','好接，好接。下次用手。','这单得加钱！','禁止拿同事当货架！','我只是路过啊！'];
   say(s,names[c.i]+'　“'+phrases[s.quips++%phrases.length]+'”',1.68);
   audio('hit')
 }
 function fly(s,o,dt){
   let a=o.flight,u=clamp((t-a.start)/a.span,0,1),v=u;
   if(a.type==='pass'&&u<.52)a.to.lerp(receiver(a.target),.14);
   if(a.type==='pack'||a.type==='back')v=u*u*(3-2*u);
   const prev=o.p.clone();o.p.lerpVectors(a.p,a.to,v);o.p.y+=4*u*(1-u)*a.lift;
   o.v.copy(o.p).sub(prev).multiplyScalar(1/dt);
   if(u<1)return;
   o.flight=null;o.v.set(0,0,0);
   if(a.type==='back'){
     if(s.items.some(x=>x!==o&&x.stall===o.stall&&(!x.packed&&x.flight?.type!=='back'))){remove(s,o);return}
     o.shelf=true;o.p.copy(o.home);o.obj.rotation.set(0,o.yaw,0);o._omega=0;
   }else if(a.type==='pack'){
     o.dock=bay(s,o);if(s.motion===o)s.motion=null
   }else if(a.type==='toTruck'){
     pack(s,o,o.lastBy)
   }else if(a.type==='pass'){
     const c=crew[a.target],bot=c.i!==(s.q?s.player:2)&&(!duo||c.i!==0);
     if(bot){
       const from=o.lastBy;c.catching={o,at:t-.12,duration:.14,until:t+.36};
       o.relay=true;o.from=from;volley(s,o,c.i,from);
       say(s,names[c.i]+'反手回传　·　'+(from===0?'L':'E')+' 接住，别拿脸接！',1.2)
     }else if(c.p.distanceTo(o.p)<1.08){
       o.flight={type:'wait',start:t,span:.28,lift:.062,p:o.p.clone(),to:o.p.clone(),target:c.i}
     }else{o.looseAt=t;o.v.z=.87;o.passing=false;say(s,names[c.i]+' 一个走位，躲开了！')}
   }else if(a.type==='wait'){
     o.looseAt=t;o.passing=false;
     if(crew[a.target].p.distanceTo(o.p)<1.07)bop(s,o,crew[a.target]);
     o.v.set(-.36,1.5,1.45)
   }
 }

 function motion(s,o,dt){
   const p=o.p,v=o.v,hold=taken(s,o);
   if(o.flight){fly(s,o,dt);return}
   if(o.packed){p.lerp(o.dock||bay(s,o),1-Math.exp(-dt*11));return}
   if(o.shelf)return;
   if(s.q){stand.motion(s,o,dt,hold,{bop,pack,back});return}
   const was=p.clone();v.y-=dt*(hold?3.85:11.9);v.clampLength(0,hold?8.5:11);
   p.addScaledVector(v,dt);
   // 实体台面阻挡低处的物体，抓高后可越过柜沿。
   if(onShelf(p)&&p.y-o.h<.838&&!onShelf(was)&&was.y-o.h<.758){
     if(!onShelf(V(was.x,0,p.z))){p.x=was.x;v.x*=-.24}
     else {p.z=was.z;v.z*=-.24}
   }
   const min=(onShelf(p)?.845:.011)+o.h;
   if(p.y<min){
     p.y=min;
     const speed=-v.y;
     if(speed>2.71&&!(o.clack>t)){audio(o.kind==='soda'?'click':'release');o.clack=t+.32}
     v.y=speed>1.14?speed*(o.kind==='melon'?.41:.22):Math.max(0,v.y);
     let friction=Math.exp(-dt*(hold?3.12:o.kind==='melon'?1.85:7.1));v.x*=friction;v.z*=friction
   }
   if(stall.smack(o))say(s,'掌柜一爪拍回来了！　“本店不收飞来横货。”',2.2);
   if(p.y>4.35){p.y=4.35;v.y=-Math.abs(v.y)*.28}
   for(const c of crew){
      if(c.i===o.lastBy&&(hold||t-o.looseAt<.36)||c.p.y+1<p.y)continue;
      let n=p.clone().sub(c.p);n.y=0;const d=n.length();
      if(d>.31+o.r||d<.002)continue;
      n.normalize();let speed=v.dot(n);
      if(speed<-2.48&&p.y>.8&&!(o.gentleUntil>t))bop(s,o,c);
      p.addScaledVector(n,.31+o.r-d);
      if(speed<0)v.addScaledVector(n,-speed*1.33)
   }
   if(!hold&&dock(p)&&p.y<1.61){pack(s,o,o.lastBy);return}
   if(Math.abs(p.x)>5.29||p.z>10.04||p.z<.38||!hold&&p.z<2.93||!hold&&o.looseAt&&t-o.looseAt>11.5){
     if(!hold){back(s,o,true);return}
     p.x=clamp(p.x,-5.29,5.29);p.z=clamp(p.z,.38,10.04)
   }
   if(o.kind==='melon'&&p.y<min+.018&&!hold){o.spin+=v.z*dt*3;o.turn-=v.x*dt*3}
 }
 function step(s,dt){
   for(let i=s.items.length-1;i>=0;i--){const o=s.items[i];motion(s,o,dt);if(o.dead)continue;
     o.warm=Math.min(1,o.warm+dt*3.45);o.obj.scale.setScalar(.35+.65*(1-(1-o.warm)**3));
     const r=o.obj.rotation,f=o.flight;
     if(o.shelf){r.set(0,o.yaw,0);continue}
     const carried=taken(s,o),angle=f?Math.sin(PI*clamp((t-f.start)/f.span,0,1)):0;
     if(o.packed||f){o.spin=o.turn=0;r.y=ease(r.y,o.yaw,9,dt)}
     else{r.y+=(o._omega||0)*dt;o._omega=(o._omega||0)*Math.exp(-4.7*dt)}
     r.z=ease(r.z,o.turn+clamp(-o.v.x*.063,-.47,.47)+angle*.235,11,dt);
     r.x=ease(r.x,o.spin+clamp(o.v.z*.06,-.4,.4)+angle*(o.kind==='melon'?.72:.22),11,dt);
     if(carried){o.turn=ease(o.turn,0,9,dt);o.spin=ease(o.spin,0,9,dt)}
   }
   for(let i=0;i<s.items.length;i++){
     const a=s.items[i];if(a.flight||a.packed)continue;
     for(let j=i+1;j<s.items.length;j++){
       const b=s.items[j];if(b.flight||b.packed||a.shelf&&b.shelf)continue;
       const r=a.r+b.r,d=a.p.distanceTo(b.p);if(d>r||d<.001)continue;
       const n=b.p.clone().sub(a.p).multiplyScalar(1/d),ma=a.shelf?0:b.shelf?1:traction.mass(b)/(traction.mass(a)+traction.mass(b)),mb=1-ma;
       const knock=Math.min(0,b.v.clone().sub(a.v).dot(n))*1.31;
       a.p.addScaledVector(n,-(r-d)*ma);b.p.addScaledVector(n,(r-d)*mb);
       a.v.addScaledVector(n,knock*ma);b.v.addScaledVector(n,-knock*mb);
     }
   }
 }
 function view(s){
   if(s.q)stand.view(s);else{marketArt.view(time);satchel.view(time);stall.view(s)}
   for(const o of s.items){
     o.obj.position.copy(o.p);if(o.stall<6)freightArt.pose(o,time,G);else if(o.stall<10)kitArt.pose(o,time);
     const floor=s.q?stand.surface(s,o.p)+.009:onShelf(o.p)?.85:.016;o.shade.position.set(o.p.x,floor,o.p.z);
     const f=Math.max(0,o.p.y-o.h-floor);
     o.shade.material.opacity=.88/(1+2.41*f);o.shade.scale.setScalar(o.r*3.8+.21*f)
   }
 }
 function cashTools(s){
   for(const o of pending(s)){
     s.basket.splice(s.basket.indexOf(o),1);
     if(s.motion===o)s.motion=null;remove(s,o)
   }
   refresh(s);marketArt.mount(root,info());satchel.mount(root,!!meta.up.pranks)
 }
 return {add,remove,pack,arc,equip,cashTools,dock,title,tagPrice,tools,total,room,pending,owned,all,taken,info,mount,clear,view,step,say,undo,unstow,back,take,parked,relay,volley,reject,refresh,reserved,kind}
})();
