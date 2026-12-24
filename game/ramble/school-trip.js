// 第一单只借用普通货栈和驾驶场景，退出时归还存档与驾驶偏好。
const schoolTrip=(()=>{
 const doneKey='nightCourier.school.done.1';
 let session=null,card,flag,slip,completed=false;
 try{completed=localStorage.getItem(doneKey)==='yes'}catch{}
 const open=()=>!!session;
 function mount(){
   if(card)return;
   card=document.createElement('section');card.id='schoolCard';
   flag=document.createElement('div');flag.id='schoolArrow';
   slip=document.createElement('section');slip.id='schoolSlip';
   document.body.append(card,flag,slip);hide()
 }
 function hide(){if(card){card.hidden=flag.hidden=slip.hidden=true}}
 function begin(){
   if(session)leave(false);
   const old={meta,coop,manualStart};
   meta=fresh();coop=manualStart=false;
   session={old,stage:1,walked:false,loaded:null,tutorial:true};
   mount();enterMenu('market');bazaar.open();document.body.classList.add('school');
   const s=G.bazaar;
   session.origin=crew[seat].p.clone();session.tar=s.items.find(a=>a.stall===0);session.seed=s.seed;
   session.noteUntil=0;session.help='';session.hadWheel=false;session.ack=false;
   session.startYaw=yaw;show();audio('click')
 }
 function leave(home=true){
   if(!session)return;
   if(G.bazaar)bazaar.leave();
   const old=session.old;
   session=null;meta=old.meta;coop=old.coop;manualStart=old.manualStart;
   trial=false;pause=false;document.body.classList.remove('school');hide();
   if(home)enterMenu('home')
 }
 function toRoad(){
   const b=session;if(!b?.loaded)return;
   if(G.bazaar)bazaar.leave();slip.hidden=true;
   meta=fresh();cart=types.map((_,i)=>+(i===b.loaded.item));b.stage=5;b.road=true;
   setupRoute(5267);trial=true;startRun(false);G.thief=true;
   G.limit=0;G.team.jobs=[];G.radio=null;promptT=0;feed=[];
   b.noteUntil=0;b.driveAt=t;document.body.classList.add('school');show()
 }
 function info(text,sec=1.55){const b=session;b.help=text;b.noteUntil=t+sec}
 function focusItem(){
   const b=session,s=G.bazaar;
   if(!s)return;
   const item=s.items.find(x=>x.stall===0&&!x.flight&&!x.packed);
   if(!item)return;
   b.tar=item;b.walked=true;
   if(eye().distanceTo(item.p)>7.6){
     crew[seat].p.copy(b.origin);crew[seat].v.set(0,0,0);jumpMotion.clear(crew[seat])
   }
   s.lock=item;s.lockUntil=t+1.5;bazaar.turnTo(item.p,item);freeView.clearEdge()
 }
 function panel(tag,title,note,body,cta,act,back,act2){
   card.hidden=flag.hidden=true;
   pause=true;keys={};middleDrag=null;unlock();props.engine(0,false);softGrip.clear();
   slip.hidden=false;slip.innerHTML='<div class="schoolTicket"><div class="postmark">'+icon('box')+' '+tag+'<i>练习单</i></div><h2>'+title+'</h2><p>'+note+'</p>'+body+
     '<div class="schoolActions"><button data-school="'+act+'" class="go">'+cta+' '+icon('arrow')+'</button><button data-school="'+act2+'">'+back+'</button></div>'+
     '<button data-school="quit" class="schoolClose">返回首页</button></div>'
 }
 function bill(){
   const b=session,x=b.loaded;if(!x)return;
   b.dialog='bill';panel('松灯镇　→　月牙港','货已装好，轮到你开车','练习用的钱和商品不会写入正式存档。',ticket(false),'E　上车出发','road','继续练搬货','again')
 }
 function ticket(end){
   const b=session,x=b.loaded,lost=end&&alive().filter(onLoadBed).length===0,sold=lost?0:x.sell;
   return '<div class="schoolOrder">'+catalogue.thumb(x.item)+'<div><b>'+x.name+'</b><small>'+(lost?'已损坏或遗失':end?'已签收':'豆包已收货')+'</small></div><strong>'+(end?(sold-x.buy>0?'+':'')+'¥'+(sold-x.buy):'× 1')+'</strong></div>'+
   '<div class="schoolCost"><span>进价 <b>¥'+x.buy+'</b></span><span>'+(end?'卖出':'预计卖出')+' <b>¥'+sold+'</b></span><span>差价 <b>¥'+(sold-x.buy)+'</b></span></div>'
 }
 function finish(){
   if(!session||!session.road||!inBay()||G.speed>=.05||!G.started)return;
   const b=session;
   b.dialog='done';b.stage=7;completed=true;
   try{localStorage.setItem(doneKey,'yes')}catch{}
   audio('cash');panel('第一单　·　已签收','第一单送到了！','用时 '+Math.ceil(G.runTime)+' 秒。正式跑商还有运费和急件奖，下面只算这件货的差价。',ticket(true),'E　去逛正式货站','play','再练一次','again')
 }
 function act(a){
   if(a==='start'||a==='again'){begin();return}
   if(!session)return;
   if(a==='play'){leave();bazaar.open();return}
   if(a==='quit'){leave();return}
   if(a==='road'){session.dialog=null;toRoad();return}
   if(a==='resume'){session.dialog=null;slip.hidden=true;pause=false;keys={};lock();show();return}
   if(a==='pause'&&!session.dialog){
      session.dialog='pause';
      panel('新手第一单　·　'+session.stage+' / 7','歇一会儿','练习不扣钱，随时可以从头来过。',session.road?'<button class="schoolReset" data-school="road">从起跑线重新开车</button>':'','E　继续练习','resume','从头练','again')
   }
 }
 function update(){
   const b=session;if(!b||b.dialog||!playing())return;
   const s=G.bazaar;
   if(s){
     const h=hands.find(h=>h?.o?.stall!=null&&h.o.stall<6),moving=crew[seat].p.distanceTo(b.origin)>.16;
     if(moving&&!b.walked){focusItem();audio('click')}
     if(h||hands.some(h=>h?.miss))b.walked=true;
     const packing=s.items.find(o=>o.stall<6&&o.flight?.type==='toTruck');
     if(packing)b.sent=packing;
     const packed=s.basket.find(o=>o.stall<6);
     if(packed&&!b.loaded){
       const i=packed.stall;
       b.loaded={item:i,name:warehouse.title(i),buy:price(i),sell:payout(i)};
       b.stage=4;b.noteUntil=0;audio('receive')
     }else if(!b.loaded){
       if(!h&&!packing)b.stage=b.walked?2:1;
       if(h){b.stage=3;if(!b.firstGrab)b.firstGrab=t}
     }
   }else if(b.road){
     b.stage=G.s>G.total-39?inBay()&&G.speed<.05?7:6:5;
   }
 }
 function wheel(){const b=session;if(b&&G.bazaar&&hands.some(h=>h?.o))b.hadWheel=true}
 function key(code){
   const b=session;if(!b)return false;
   if(code==='F11'||code==='F12')return false;
   if(b.dialog){
     if(['KeyE','Enter','NumpadEnter'].includes(code))act(b.dialog==='bill'?'road':b.dialog==='done'?'play':'resume');
     if(code==='Escape')act(b.dialog==='pause'?'resume':'quit');
     return true
   }
   if(['Escape','KeyP'].includes(code)){act('pause');return true}
   const e=code==='KeyE'||code==='Enter'||code==='NumpadEnter';
   if(G.bazaar){
     const h=hands.find(h=>h?.o?.stall!=null),s=G.bazaar;
     if(b.loaded&&(e||code==='Tab'||code==='KeyF')){bill();return true}
     if(b.loaded&&code==='KeyQ')return false;
     if(code==='Tab'){info('先装一件货，就能核单出发');return true}
     if(h&&h.o.stall>=6&&(code==='KeyF'||e)){
        bazaar.send('back');focusItem();info('先练送货，道具留到正式货站再买');return true
     }
     if(code==='KeyF'||code==='KeyR'){
        if(h&&code==='KeyF'){bazaar.send('truck');return true}
        softGrip.lower();focusItem();return true
     }
     if(e){
       if(h){h.len=Math.max(.94,h.len-.59);b.hadWheel=true;return true}
       if(!bazaar.look(false)||bazaar.look(false).stall>=6){softGrip.lower();focusItem();info('对准汽水了，再按 E 拿起');return true}
       for(let j=0;j<2;j++)if(hands[j]?.miss)release(j);
       bazaar.toggle();return true
     }
     return !['KeyW','KeyA','KeyS','KeyD','ShiftLeft','KeyQ','Space'].includes(code)
   }
   if(e||code==='Tab'){
     if(inBay()&&G.speed<.05&&G.started)finish();
     else info(G.speed>.05?'到黄线内，长按空格刹停':'停在黄线内再签收');
     return true
   }
   if(code==='KeyF'||code==='KeyR'){
     if(G.edge.stuck||G.s>G.total+7||crew.some(c=>c.air||c.loose)){toRoad();return true}
     resetLook();b.noteUntil=0;return true
   }
   return !['KeyW','KeyA','KeyS','KeyD','KeyZ','KeyQ','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(code)
 }
 function point(o){
   flag.hidden=true;if(!o||o.dead||!G.bazaar||o.flight||o.packed)return;
   const v=root.localToWorld(o.p.clone().add(V(0,(o.h||.3)+.12,0))).project(camera);
   if(!isFinite(v.x)||v.z>1||v.z< -1||Math.abs(v.x)>.93||Math.abs(v.y)>.88)return;
   flag.hidden=false;flag.style.left=(50+v.x*50)+'%';flag.style.top=(50-v.y*50)+'%';
   flag.textContent=warehouse.title(o.stall)+' ↓'
 }
 function show(){
   const b=session;if(!b||b.dialog||!playing())return;update();
   let title,action,why,progress=b.stage;
   flag.hidden=true;card.hidden=false;
   if(G.bazaar){
     const h=hands.find(h=>h?.o),assist=hands.some(h=>h?.miss),s=G.bazaar;
     if(b.stage===1){
       title='走近摊位';action='WASD 走几步';why='移动鼠标看四周，空格能跳。'
     }else if(b.stage===2){
       title=assist?'保持伸手，扫向货物':'从摊上拿件货';action=assist?'准星停在货物上':'点左键伸手　或 E 拿起';
       why=assist?'不用反复点。滚轮收放，Q 收回。':'再点一次松开。找不到货就按 F 对准。';
       point(b.tar);
       if(h?.o.kind==='crew'){title='抓到同伴了';action='Q 松手　再按 F 找货';why='滚轮能把同伴拉近，路上可以救人。'}
     }else if(b.stage===3){
       const moving=!h&&b.sent;
       title=moving?'豆包正在接货':'把'+(h?warehouse.title(h.o.stall):'货物')+'交给豆包';
       action=moving?'等货物落到车上':b.hadWheel?'F 传给装车搭档':'滚轮收放　F 传货';
       why=moving?'装上车才会记入账单。':'想换一件就按 Q 放下。也能自己拖到车尾。'
     }else{
       title='货物就位';action='E 核对练习单';why='只结算这件货，练习不花正式存档的钱。'
     }
   }else{
     const remain=G.total-G.s,v=G.speed,d=v*v*(1+(G.weight||0)*.48)/33.2;
     const left=Math.ceil(Math.max(0,remain)),danger=G.edge.stuck||crew.some(c=>c.air||c.loose);
     if(danger){
       title='先把车停稳';action='F 回起跑线';why='正式线路上可以倒车脱困、伸手救人。'
     }else if(remain< -7){
       title='开过了 '+Math.ceil(-remain-7)+' 米';action=v>.05&&!G.reverse?'长按空格刹停':G.reverse?'S 慢慢倒回黄线内':'停稳按 S 倒车';why='也可以按 F 从起跑线重新练。'
     }else if(inBay()&&v<.05){
       title='已经停稳';action='E 签收';why='只有停在黄色卸货区内才能交货。'
     }else if(inBay()||v>1&&remain<=d+Math.max(2.2,v*.32)){
       title='到站了，刹车！';action='长按空格直到停稳';why='还剩 '+left+' 米。刹早了，轻点 W 往前挪。'
     }else if(remain<=39){
       title='靠近黄线　'+left+' m';action=v>5?'松开 W　准备刹车':'轻点 W 往前挪';why='让车停在黄色卸货区，别冲过头。'
     }else{
       title='自己开到月牙港　'+left+' m';action='W 油门　A / D 转向';why='空格刹车。自动挡只换挡，松油会滑停。'
     }
     if(Math.cos(yaw)<.53||Math.abs(pitch)>.55)why='按 F 看回正前方。'
   }
   if(b.noteUntil>t)why=b.help;
   const hash=[progress,title,action,why].join('|');
   if(card.dataset.state!==hash){
     card.dataset.state=hash;card.dataset.step=progress;
     card.innerHTML=postArt.guide(progress,title,action,why)
   }
 }
 return {begin,act,leave,open,update,key,show,wheel,get road(){return !!session?.road},get ready(){return completed},get state(){return session}}
})();
