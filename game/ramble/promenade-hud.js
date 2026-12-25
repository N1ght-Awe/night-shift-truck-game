// 同行逛站。路上的账保持不动，只有黄线内的新货才写入本次清单。
const promenadeHud=(()=>{
 const W=warehouse;
 let ui;
 function mount(panel,sides){
    unmount();ui={...sides,panel,roots:[]};
    const add=(parent,tag,cls)=>{
       const el=document.createElement(tag);el.className=cls;parent.appendChild(el);ui.roots.push(el);return el
    };
    ui.side=add(panel,'div','stErrand');
    ui.photo=add(panel,'figure','stPhoto');ui.photo.hidden=true;
    ui.main=add(sides.right,'div','stCompass');ui.second=add(sides.left,'div','stCompass');
    ui.badge=add(panel,'div','stTurn');
    ui.info.hidden=ui.items.hidden=ui.cartText.hidden=false;
    ui.tip.hidden=true
 }
 function unmount(){if(!ui)return;for(const node of ui.roots)node.remove();ui=null}
 function marker(s,pane,id,h,target,o){
   const a=id===s.player?s:s.other,tag=pane===ui.right?ui.main:ui.second;
   const c=crew[id],y=id===s.player?yaw:a.yaw;
   let point,which,color;
   if(h&&target.courierBox){point=courtyard.goal(s,id);which='小院门垫';color='#ffbf51'}
   else if(h&&target.kind!=='crew'){
      point=target.task?streetGames.goal(s,target):promenade.approach(s,c);which=target.task?s.q.fair.place:point===s.tail?'车尾':'绕到车尾';color=target.task?'#97ffdf':'#ffdf79'
   }else if(a.trace&&a.traceUntil>t&&!a.trace.hidden&&!a.trace.packed&&!a.trace.flight&&!a.trace.dead){
      point=a.trace.p;which=a.trace.stall!=null?W.title(a.trace.stall):a.visit;color='#99ffec'
   }
   if(!point){tag.hidden=true;return}
   const v=point.clone().sub(c.p),l=Math.hypot(v.x,v.z);
   if(!h&&l<3.64||h&&!target.task&&stand.dock(target.p)){tag.hidden=true;return}
   const d=Math.atan2(v.x*Math.cos(y)-v.z*Math.sin(y),-v.x*Math.sin(y)-v.z*Math.cos(y));
   const amount=clamp(d/1.27,-1,1);
   tag.hidden=false;tag.style.left=(50+amount*(duo?34:39))+'%';tag.style.color=color;
   ui.update(tag,'<i style="transform:rotate('+Math.round(d*180/PI)+'deg)">↑</i> '+which+'　'+l.toFixed(1)+' m')
 }
 function prompt(s,pane,o,right){
    const {key,update}=ui;
    const [dot,card,bar]=pane.children,id=right?s.player:0,hand=right?s.main:s.other.hands,
     h=hand.find(x=>x?.o),mark=!h&&promenade.marked(s,id),target=h?.o||mark||o,who=target?.kind==='crew',act=promenade.target(s,id);
    const use=right?'E':'L',toss=right?'F':'O',drop=right?'Q':'L',turn=right?'C':';',pass=right?'G':'.';
    let title='',guide='',action='',caption='',detail='';
    const incoming=s.volley?.to===id&&s.volley.until>t&&s.volley.o.flight?.target===id;
    const state=right?s:s.other,lit=state.traceUntil>t?state.trace:null;
    const selected=!h&&!mark&&act&&!(o&&lit===o)&&(!o||who||act==='master'&&crew[id].p.distanceTo(s.host)<crew[id].p.distanceTo(o.p)||lit?.p===s[act==='bell'?'gong':act==='master'?'host':'photo']);
    dot.style.left=dot.style.top='50%';dot.className='plAim'+(target||selected?' aimed':'')+(h?' pulling':'')+(who?' person':'');
    dot.style.setProperty('--pressure',Math.round((h?.force||0)*100)+'%');
    marker(s,pane,id,h,target,o);
    const lamps=lanterns.guide(s,id);
    if(target?.courierBox){
       title='小院的鞋盒';action=key(use,h?'放下':'抱住');detail=h?'进红灯笼院，走到门垫前再放。':'收件人要求当面放好。'
    }else if(incoming){
       title=names[s.volley.by]+'扔来'+W.title(s.volley.o.stall)+'！';action=key(use,'空接');detail='往旁边走也能躲开'
    }else if(mark&&mark.p.distanceTo(crew[id].p.clone().add(V(0,.83,0)))>7.951){
       title=W.title(mark.stall);action='走近再拿';detail='往前走到 8 m 内，按 '+use+' 拿起'
    }else if(!h&&lamps&&!mark){[title,action,detail]=lamps
    }else if(selected){
       if(act==='board'){title='驾驶室';action=key(use,'对账上车');detail='上车后自己给油'}
       if(act==='master'){
          const near=crew[id].p.distanceTo(s.host)<3.54;
          title=stationfolk.info(s.q.id)[0]+'站长';action=near?key(use,s.q.card?'聊两句':'收手信'):'再近一点';
          detail=s.q.card?'签收另奖 ¥'+s.q.card.tip:'这封信要送去'+G.to
       }
       if(act==='bell'){title='开市锣';action=key(use,'敲锣');detail='换个搭档，三秒内再敲一下'}
       if(act==='photo'){title='自助合影架';action=key(use,'拍全车合影');detail='拍完按 Tab 看相册'}
    }else if(who){
       title=names[target.i];action=h?'抓着背带':'同伴';
       detail=h?'滚轮把同伴拖过来':right?'按住鼠标拉人　[ 换帽　] 贴签':'按 / 捣蛋　Enter 反击'
    }else if(target){
       const i=target.stall,sku=s.stock[i];title=W.title(i);
       if(h){
          const ready=!target.task&&stand.dock(target.p);
          const team=W.all(s).some(x=>x?.o===target&&x.owner!==id);
          action=ready?key(drop,'松手装车'):team?'两人都在拉':target.task?key(turn,'瞄准'+s.q.fair.place):key(turn,'看车尾');
          const length=h.len.toFixed(1)+' m';
          detail=ready?'松开后才计入账单':team?'先松手的让货':target.task?'看准按 '+toss+' 抛，近了按 '+drop+' 放下':length+'　'+(right?'滚轮':'U / I')+' 收放　·　也能自己搬过去'
       }else if(target.task){
          action=key(use,'抓住');detail=target.task.kind==='spark'?'放到'+(target.task.i?'蓝圈':'红十字')+'接口':s.q.fair.help
       }else if(sku){
          action=target.packed?key(use,'从车上取下'):i===11?key(use,'拿免费委托'):'¥'+sku.cost+'　'+key(use,'拿起');
          const reason=target.packed?'取下后不会扣钱':W.reject(s,i);
          if(reason)detail=reason;
          else if(i===11)detail=s.q.story;
          else if(i<6)detail=(sku.premium?'本地特产　':sku.discount?'限量折价　':'')+'完好交货 ¥'+(payout(i)+sku.premium)+'　<em>赚 ¥'+(payout(i)+sku.premium-sku.cost)+'</em>';
          else detail=W.equip(i).info
       }
    }else{
       title=names[id];action=right?'移动鼠标转头':'N / M 转头';detail=right?'按住鼠标拉货，滚轮收放　·　F8 灵敏度':'方向键走动　·　PageUp / Down 抬头低头'
    }
    caption='<strong>'+title+'</strong><b>'+action+'</b>'+(detail?'<small>'+detail+'</small>':'');
    update(card,caption);
    if(right){
       guide=h&&!who?key('WASD','搬运')+key('F',target.task?'投出':'传给'+names[s.loader])+key('G','传同伴')+key('Q','放下')+key('X','放回')+key('Z','旋转'):
       key('WASD','走动')+key('R','找货')+key('T','道具')+key('F','委托')+key('F3','站长')+key('Z','合影 / 锣')+key('G','合灯巷')+(!duo?key('H','双人'):'')
    }else guide=h&&!who?key('方向键','走动')+key(';','转向')+key('O',target.task?'投出':'装车')+key('.','传球')+key('L','放下')+key('U I','收放'):
         key('方向键','走动')+key('N M','转头')+key('J K','选货')+key('L','拿放')+key('O','委托')+key('I','小事')+key('.','合灯巷');
    if(lamps&&!h)guide=right?key('WASD','走动')+key('1–5','换人站灯')+key('Y','看同伴')+key('C','回望车尾')+key('H','分屏'):key('方向键','走动')+key('N M','转头')+key('PageUp / Down','抬头低头')+key(';','看车尾');
    update(bar,guide)
 }
 function hud(s,o,other){
    if(!ui||pause)return;
    const {key,update,info,items,cartText,tip}=ui,f=s.q.fair,total=W.total(s),n=s.oldCount+s.packCount;
    const next=G.travel.stops.find(k=>k.s>s.q.s)?.name||G.to;
    update(info,icon('shop')+'<div><b>'+s.q.name+'</b><small>'+(trial?'试玩 · ':'')+names[s.player]+'　/　'+(duo?'两人同行':'1–5 换人')+'</small></div>');
    update(cartText,'<div><b>'+icon('coin')+' '+meta.cash+'</b><small>待付　¥'+total+'</small></div><i></i>'+key('Tab','对账上车'));
    const bays=Array.from({length:8},(_,j)=>'<i class="'+(j<s.oldCount?'old':j<n?'full':'')+'"></i>').join('');
    update(items,icon('box')+'<div>'+bays+'</div>'+n+' / 8'+(s.basket.some(x=>x.stall===11)||s.q.accepted?'<span>委托 ✓</span>':!duo?'<span>→ '+next+'</span>':''));
    const done=!!f.award;
    ui.side.classList.toggle('stDone',done);
    update(ui.side,(done?'<i>✓</i>':'<kbd>F4</kbd>')+'<div><b>'+f.name+'　'+(done?'＋¥'+f.award:streetGames.count(f)+' / '+f.labels.length)+'</b><small>'+(done?'到站随货款一起领':t<10||s.questAt>0?f.help:'可选　·　两人帮忙另奖 ¥5')+'</small></div>');
    const lamps=s.festival;
    if(lamps.here[s.player]||duo&&lamps.here[0]){
      update(ui.side,'<i>灯</i><div><b>合灯巷　'+(lamps.played?'＋¥16':'两人站稳一秒')+'</b><small>'+(duo?'各看一块牌，报给对面的人。':'走到两边读牌。踩住一盏再换人。')+'</small></div>')
    }
    const h=s.main.find(k=>k?.o);
    let note=s.until>t?s.note:h&&h.o?.task&&h.age>1.95?'对准'+s.q.fair.place+'，靠近按 Q 放下，或按 F 抛过去':
        t<5.78?'移动鼠标环顾　·　E 拿起，搬到车尾黄线内按 Q':''; 
    tip.hidden=!note;if(note)update(tip,note);
    if(duo)prompt(s,ui.left,other,false);
    prompt(s,ui.right,o,true);
    ui.photo.hidden=!(s.photoUntil>t);if(!ui.photo.hidden&&ui.photo.dataset.id!==String(s.photoUntil)){
        ui.photo.dataset.id=String(s.photoUntil);
        ui.photo.innerHTML='<img alt="车队合影" src="'+s.photoSrc+'"><figcaption>'+names[s.photographer]+'拍摄　·　Tab 看相册</figcaption>'
    }
    ui.badge.hidden=!s.shot;if(s.shot)update(ui.badge,String(Math.max(1,Math.ceil((s.shot.at-t)*2))))
 }


 function bill(s){
   const modal=$('modal'),due=W.total(s),gear=W.tools(s),q=s.q,f=q.fair,back=meta.cash-due;
   const gain=s.basket.reduce((n,o)=>n+(o.stall<6?payout(o.stall)+(o.localProduct?.premium||0)+(o.cooperative?4:0):0),0);
   const job=q.accepted||s.basket.some(o=>o.freeJob),h=W.all(s).some(h=>h?.o&&h.o.kind!=='crew');
   const items=s.basket.map((o,j)=>{
      const sku=s.stock[o.stall],i=o.stall;
      const description=i===11?'免费委托 · '+q.offer:i>=6?i===6?'耗材 · 一次一卷':'全车共用':(o.cooperative?'接力 +¥4　':'')+'完好交货 ¥'+(payout(i)+sku.premium)+(sku.premium?'　含特产加价':'');
      return '<div class="billItem">'+(i>=6?'<i>'+icon(i===11?'box':'shop')+'</i>':catalogue.thumb(i))+
       '<div><strong>'+sku.name+'</strong><small>'+description+'</small></div><b>'+(i===11?'免费':'¥'+sku.cost)+'</b>'+btn('takeoff-'+j,'取下','plRemove')+'</div>'
   }).join('');
   const pickup=btn('street-free','回摊找免费委托','plLink');
   modal.innerHTML='<main class="plBill streetBill"><header><div><small>'+(trial?'试逛　/　不写入正式进度':'途中停靠　/　'+G.from+' → '+G.to)+'</small><h2>'+q.name+'　<span>·</span>　装车单</h2></div>'+btn('yard-resume','×','plClose')+'</header>'+
     '<div class="billBody"><section><div class="billTop"><b>新装上车的物品</b><small>原货 '+s.oldCount+'　新货 '+s.packCount+'　道具 '+W.pending(s).length+'</small></div>'+
     '<div class="billList">'+(items||'<div class="plEmpty">'+icon('box')+'<b>这站还没拿货</b><p>按 E 拿货，走到车尾黄线内按 Q 放下。<br>也能按 F 交给'+names[s.loader]+'接货，空手按 F 找委托。</p></div>')+'</div>'+
     '<div class="stStamps"><span>'+q.title+'　'+(job?'✓ 已装车':'可免费接')+'</span><span>手信　'+(q.card?'✓ +¥'+q.card.tip:'找站长')+'</span><span>'+f.name+'　'+(f.award?'✓ +¥'+f.award:streetGames.count(f)+' / '+f.labels.length)+'</span>'+(q.lights?.award?'<span>合灯 ✓ +¥16</span>':'')+'</div>'+
     '<div class="plEstimate">'+(h?'手里或地上的物品留在本站，结账前请装车。':gain?'这批新货完好送达可收 ¥'+gain+'，扣进货款后赚 ¥'+(gain-due+gear):'原车货物不重复收费，手信和站前小事在终点结算。')+'</div></section>'+
     '<aside><h3>这站花了多少</h3><div>钱包 <b>¥'+meta.cash+'</b></div><div>进货 <b>−¥'+(due-gear)+'</b></div><div>道具 <b>−¥'+gear+'</b></div><div class="plDue">付完剩余 <b>¥'+back+'</b></div>'+
     '<p>'+(h?'还有人拿着东西，只有装车单上的物品会随车走。':'只收本次新装的货款和道具费。上车后按 ↑ 给油。')+'</p>'+
     btn('settle-go',(due?'支付 ¥'+due+' 上车':'全员上车')+icon('arrow'),'plPay')+btn('yard-resume','继续逛摊  ·  Tab','plBack')+
     (!job?pickup:btn('street-event',f.award?'回去拍合影':'回去帮掌柜','plLink'))+
     '</aside></div><footer>'+btn('street-help','操作说明','plLink')+btn('atlas',icon('map')+' 路线图','plLink')+rideAlbum.button()+(trial?btn('street-home','退出试玩','plLink'):'<small>Enter 结账</small>')+'</footer></main>';
   modal.hidden=false;s.controls=false
 }
 function guide(s){
   s.controls=true;
   const rows=[
    ['走动与转头','WASD 走路，Shift 快走，移动鼠标转头。F8 调速度，鼠标未锁定时按住 Alt 可以挪回中央。'],
    ['拿货与搬运','E 拿起或放下。按住鼠标左右键各出一只手，滚轮伸缩。C 看车尾，走到黄线旁放下，或按 F 交给车尾搭档。按 X 退回。'],
    ['找目标','空手时用 R 找货，T 找工具，F 找委托，F3 找站长，F4 找小事，Z 看合影架或铜锣。靠近对准按 E 互动。'],
    ['合灯巷','空手按 G 找灯巷，走到山台和海台，给搭档报出牌上写的图案。两人各踩一块并站稳一秒。单人踩住后按 1–5 换人，原角色会留下。'],
    ['同伴与抛接','按 1–5 换人，Y 看同伴，G 传给他，E 接。试试 [ 换帽、] 贴条。H 开关分屏，左边用方向键走，N M 转头，PageUp / Down 抬头低头。'],
    ['左屏搬货','J K 选货，L 拿放，空手时 U 找道具、I 找小事，拿着东西时 U I 收放，O 装车或空手找委托。逗号找同伴，句号传球，分号看车尾。'],
    ['小事与离站','抓住任务物品，C 看目的地，靠近按 Q 放下或 F 抛投。Tab 对账看照片，Enter 全员上车，↑ 给油。']
   ];
   $('modal').innerHTML='<main class="plBill streetBill"><header><h2>和搭档一起逛站</h2>'+btn('street-back','×','plClose')+'</header><section class="stGuide">'+rows.map(([n,v])=>'<div><b>'+n+'</b><p>'+v+'</p></div>').join('')+'</section><footer>'+btn('street-back','返回装车单','plLink')+btn('yard-resume','继续逛摊','plPay')+'</footer></main>'
 }
 function click(s,a){
    if(a==='street-help'){guide(s);return true}
    if(a==='street-back'){bill(s);return true}
    if(a==='street-home'&&trial){promenade.exit(s,false,true);meta=saved?JSON.parse(JSON.stringify(saved)):fresh();enterMenu('home');return true}
    if(a==='street-free'||a==='street-event'){
       bazaar.resume();bazaar.key({code:a==='street-free'?'KeyF':s.q.fair.award?'KeyZ':'F4',preventDefault(){}});return true
    }
    return false
 }
 function onPauseKey(s,k){
    if(!s.controls)return false;
    if(['Tab','Escape','Enter','NumpadEnter','KeyP'].includes(k))bill(s);
    return true
 }
 return {mount,unmount,hud,bill,onPauseKey,click}
})();

