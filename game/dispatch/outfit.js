// 车队共有一只工具箱。岗位工具免费，耐用品共享，泡棉用一次少一卷。
const outfit=(()=>{
 const list=[
   {kind:'foam',name:'防撞泡棉',cost:9,info:'给汽水、瓷瓶或金桔裹一层，抵消一次撞击。',verb:'R 找货　F 包好',color:'#ffc46a'},
   {kind:'ring',name:'抛绳救生圈',cost:68,info:'隔着车斗套住落车的人，按住 F 往回收绳。',verb:'R 找人　按住 F 收绳',color:'#ff8866'},
   {kind:'punch',name:'弹簧拳套',cost:95,info:'蓄力能一拳把小偷弹出车斗，打偏也会撞货。',verb:'按住 F 蓄力　松开打',color:'#ff806e'},
   {kind:'camera',name:'拍立得',cost:55,info:'抓拍或和同伴合影。照片留在本次游戏的相册。',verb:'F 拍照　R 自拍',color:'#7fe8d0'}
 ];
 const def=k=>list.find(a=>a.kind===k);
 const countWrap=()=>practice?Infinity:Math.max(0,(Number(meta.up.foam)||0)-(G.supply?.used||0));
 const have=a=>practice||(a.kind==='foam'?countWrap()>0:!!meta.up[a.kind]);
 const self=()=>G.supply,world=()=>self()?.world||[];
 const heldKit=()=>hands.find(h=>h?.o?.item&&!h.o.dead)?.o||null;
 const title=k=>def(k)?.name||'道具';
 const top=document.createElement('section');top.id='depot';top.hidden=true;$('play').append(top);
 function shopSheet(){
   const mark=shop.findIndex(x=>x[0]==='gun'),free=meta.cash-cost();
   function option(action,price,verb){
     const short=price>free;
     return btn(action,'<span>¥'+price+' '+verb+'</span>'+(short?'<small>还差 ¥'+(price-free)+'</small>':''),short?'install short':'install')
   }
   return `<section class="card manifest depotBoard">
   <div class="row eyebrow"><span>${winged} 车队补给　/　${G.from}</span>${money(meta.cash)}</div>
   <h2>道具店 <small>游戏币购买　·　全车共用</small></h2>
   <div class="tabs">${btn('buy',needsParcel()?'免费代送':'货站进货')+btn('charter','黄签委托')+btn('gear','道具店','active')+btn('shop','车辆改装')}</div>
   <div class="stock">${list.map((a,i)=>{
      const single=a.kind==='foam',own=!!meta.up[a.kind],done=single?meta.up.foam>=8:own;
      return `<article class="reserve">
       <button class="tryPiece" data-go="kit-try${i}" title="试用${a.name}">${catalogue.gear(i)}<span>免费试用</span></button>
       <div><b>${a.name}</b><strong>${single?'库存 '+(meta.up.foam||0)+' / 8':'永久'}</strong><p>${a.info}</p></div>
       ${done?'<b class="bought">'+icon('check')+(single?'已备满':'已购入')+'</b>':option('kit-buy'+i,a.cost,single?'买 1 卷':'购入')}
      </article>`
   }).join('')}</div>
   <div class="arms">${icon('bolt')} 软弹枪　<small>空手按 F 发射</small>${meta.up.gun?'<b class="bought">已安装</b>':option('up'+mark,shop[mark][2],'安装')}</div>
   <div class="row depotFunds"><span>已预留货款 ¥${cost()}</span><b>可用 ¥${meta.cash-cost()}</b></div>
   ${btn('kit-continue',icon('box')+'返回货架选货'+icon('arrow'),'primary')}
   <div class="tiny"><strong>路上按 Tab 拿道具　·　Q 放下　·　对准队友按 6 递给他</strong><br>点图免费试用。泡棉购买时付钱，签收后扣库存。</div>
   </section>${routeStamp()}`
 }
 function shopReturn(){
   const prev=G.supply?.returnTo;
   enterMenu('market');
   if(prev){setupRoute(prev.seed);cart=prev.cart.slice();resetBodies(manifestPreview())}
   tab='gear';showMenu()
 }
 function click(a){
   if(mode==='market'&&a==='kit-continue'){tab='buy';showMenu();return true}
   if(a==='kit-samples'&&mode==='home'){toMarket();tab='gear';showMenu();return true}
   if(a==='gear'&&mode==='market'){
     if(tab==='charter')resetBodies(manifestPreview());
     tab='gear';showMenu();return true
   }
   if(mode==='drive'&&practice&&a==='kit-return'){shopReturn();return true}
   if(mode!=='market'||tab!=='gear')return false;
   if(a.startsWith('kit-try')){
     const i=+a.at(-1);if(!list[i])return true;
     const prior={seed:seedCode,cart:cart.slice()};startRun(true);G.supply.returnTo=prior;G.supply.trying=list[i].kind;equip(i);
     if(i===3||i===1)aimAt(crew[3].p.clone().add(V(0,.28,0)));
     return true
   }
   if(!a.startsWith('kit-buy'))return false;
   const d=list[+a.at(-1)];if(!d)return true;
   const repeat=d.kind==='foam',n=Number(meta.up[d.kind])||0;
   if(n>=(repeat?8:1))return true;
   if(meta.cash-cost()<d.cost){snack('还差 ¥'+(d.cost-meta.cash+cost())+(cost()?' · 已预留货款，可回货架调整':' · 点图片可以免费试用'));return true}
   record(d.cost);meta.cash-=d.cost;meta.up[d.kind]=repeat?n+1:true;persist();
   if(needsParcel())resetBodies(manifestPreview());
   audio('buy');snack(d.name+'已放进车内 · Tab 打开道具箱');showMenu();return true
 }
 let current=null;
 function reset(){
   close();
   if(current)for(const o of current.world)if(!o.dead){kitArt.dispose(o);clearProp(o)}
   current=null;kitPlay.clean()
 }
 function begin(){
   reset();current=G.supply={world:[],used:0,spent:practice||trial?0:Number(meta.prepaid)||0,open:false,key:'',trying:'',ready:false};kitPlay.start()
 }
 function record(n){meta.prepaid=(Number(meta.prepaid)||0)+n}
 function commit(){
   const s=self();if(!s||s.committed||trial||practice)return;
   s.committed=true;meta.prepaid=0;
   if(s.used)meta.up.foam=Math.max(0,(meta.up.foam||0)-s.used)
 }
 function mount(o,i){
   const h={o,len:.83,init:1.3,age:0,reach:.12,dist:1.05,carry:true,picking:true,pickAt:t,pickBy:seat};
   hands[i]=h;o.acted=t;o.actor=seat;o.handler=names[seat];o.v.set(0,0,0);o.power=o.extend=0;
   h.kit=true;audio('receive')
 }
 function stow(o,silent=false){
   if(!o||o.dead)return;
   if(G.courier?.o===o)G.courier=null;
   kitPlay.clearItem(o);kitArt.dispose(o);clearProp(o);
   if(self())G.supply.world=G.supply.world.filter(b=>b!==o);
   if(!silent)note(title(o.kind)+'收回道具箱',1.7)
 }
 function equip(i){
   const a=list[i],s=self();if(!s||!a)return;
   close();
   if(!have(a)){note('在货站的道具店购买'+a.name+' · ¥'+a.cost,2);return}
   if(!seat&&!crew[seat].walking&&G.speed>.1){note('先停车，或让其他乘员拿道具',2);return}
   if(G.courier?.state==='offer'||G.drink||G.team?.rig?.owner===seat||hands.some(h=>h?.latched||h?.o?.mooring)){
     note('先松开绳子或结束交接');return
   }
   const own=heldKit();
   if(own){if(own.kind===a.kind){stow(own);return}stow(own,true)}
   const present=world().find(o=>o.kind===a.kind&&!o.dead);
   if(present&&G.courier?.o===present&&G.courier.to!==seat){
     aimAt(present.p);note(names[G.courier.to]+'拿着它，瞄准按 E 接过来',2);return
   }
   const j=!hands[1]?1:!hands[0]?0:-1;
   if(j<0){note('两只手都占着 · Q 放下一件');return}
   const p=eye().addScaledVector(dir(),.86).addScaledVector(V(Math.cos(yaw),0,-Math.sin(yaw)),j?.28:-.28);p.y-=.23;
   const o=present||addProp(a.kind,p);
   if(!present){s.world.push(o);o.item=true}
   if(G.courier?.o===o)G.courier=null;
   if(!present||o.p.distanceTo(eye())>6){o.p.copy(p);o.obj.position.copy(p)}
   mount(o,j);
   if(G.act||G.actionWheel)banter.stop();
   G.salute=G.invite=null;s.ready=true;
   if(a.kind==='foam'||a.kind==='ring'||a.kind==='punch')kitPlay.aim(o,true);
   note(a.name+' · '+a.verb,2.4)
 }
 function close(){
   if(current)current.open=false;
   top.hidden=true;$('play').classList.remove('depotOpen')
 }
 function opens(){
   const s=self();if(!s)return;
   if(s.open){close();return}
   if(G.gate||crew[seat].loose||G.fall)return;
   if(G.drink||G.courier?.state==='offer'){note('先把手上的事做完');return}
   if(G.act||G.actionWheel)banter.stop();
   s.open=true;s.key='';audio('click');paint()
 }
 function paint(){
   const s=self();
   if(!s?.open||pause||G.fall||crew[seat].loose||G.gate){if(!top.hidden)close();return}
   top.hidden=false;$('play').classList.add('depotOpen');
   const own=heldKit(),borrow=!!(seat&&!practice&&!crew[seat].walking&&!G.parcelCase);
   const k=[seat,own?.kind,borrow,practice,countWrap(),duty()].join('.');
   if(k===s.key)return;s.key=k;
   top.innerHTML=`<header>${winged} <b>随车道具</b><span>${practice?'练习免费试用':G.speed>.3?'行车中':'车队共用'}</span></header>
    <div class="toolBins">${list.map((a,i)=>`<article class="${have(a)?'':'unowned'} ${own?.kind===a.kind?'equipped':''}">
    <kbd>${i+6}</kbd>${catalogue.gear(i)}<b>${a.name}</b><small>${!have(a)?'货站 ¥'+a.cost:own?.kind===a.kind?'再按一次收回':!i&&!practice?'还剩 '+countWrap()+' 卷':a.verb}</small></article>`).join('')}</div>
    ${borrow?'<div class="borrowKit"><b>借岗位工具</b>'+[1,2,3,4].map(n=>'<span class="'+(n===duty()?'actual':'')+'"><kbd>'+(n+1)+'</kbd>'+toolsTray.labels[n]+'</span>').join('')+'</div>':''}
    <footer>${practice?'回车  去道具店':'6 – 9  取用'}　·　Tab 收起　·　Q 放下${practice||meta.up.gun?'　·　空手 F 软弹枪':''}</footer>`
 }
 function key(code){
   const s=self();if(!s||G.gate)return false;
   if(code==='Tab'){opens();return true}
   if(s.open){
     if(/^(Digit|Numpad)[6-9]$/.test(code)){equip(+code.at(-1)-6);return true}
     if(/^(Digit|Numpad)[2-5]$/.test(code)&&seat&&!practice&&!crew[seat].walking&&!G.parcelCase){close();toolsTray.take(+code.at(-1)-1);return true}
     if(code==='KeyQ'){close();return true}
     if((code==='Enter'||code==='NumpadEnter')&&practice){close();shopReturn();return true}
     if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyO'].includes(code))return false;
     close();return true
   }
   const o=heldKit();
   if(o){
     if(code==='Backspace'){stow(o);return true}
     if(code==='KeyF'){kitPlay.use(o);return true}
     if(code==='KeyR'&&!crew[seat].loose){kitPlay.aim(o,false);return true}
     if(code==='KeyQ'||code==='KeyE'&&G.courier?.state==='offer')return pocket.key(code);
     if(code==='KeyE'&&pocket.pickupTarget()?.item)return pocket.key(code)
   }
   if(code==='KeyE'&&pocket.pickupTarget()?.item)return pocket.key(code);
   if(code==='KeyR'&&G.courier?.state==='keep'&&!crew[seat].loose&&!crew.some(c=>c.air&&c.loose)&&!hands.some(Boolean)&&(seat||G.speed<=.05)){
     const p=G.courier;aimAt(p.o.p);note(label(p.o)+' · 按 E 接回',1.9);return true
   }
   if(practice&&code==='KeyR'&&!o&&seat===2&&!crew[seat].loose&&!crew[seat].walking&&!hands.some(Boolean)&&(!thief||thief.dead)&&!crew.some(c=>c.loose&&c.air)){
     const pick=alive();if(pick.length){
       const n=pick.indexOf(G.sampleUntil>t?G.sampleObject:trace()),b=pick[(n+1)%pick.length];
       aimAt(b.p);G.sampleType=b.kind;G.sampleObject=b;G.sampleUntil=t+2.7;note(label(b)+' · E 拿起　R 换货',1.3)
     }
     return true
   }
   return false
 }
 function hud(){
   paint();
   const o=heldKit();$('play').classList.toggle('hasHardware',!!o&&!crew[seat].loose&&!crew.some(c=>c.air&&c.loose));
   if(!pause&&o&&!crew[seat].loose&&G.courier?.state!=='offer'&&!G.gate&&!G.fall&&(o.kind==='ring'||!crew.some(c=>c.loose&&c.air))){
     change('action','<b style="color:'+css(seat)+'">'+names[seat]+'</b>　<kbd>Tab</kbd> 换道具');
     change('controls',kitPlay.controls(o));
     if(G.parcelCase)change('evidence','');
   }
 }
 function step(dt){
   if(!self())return;
   if(self().open&&(crew[seat].loose||G.gate||G.fall))close();
   kitPlay.step(dt)
 }
 return {list,title,self,record,world,heldKit,begin,commit,reset,stow,click,shopSheet,close,equip,paint,key,hud,step,countWrap,have}
})();
