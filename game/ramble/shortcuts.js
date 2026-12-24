// 中键打开可点击的随身手册，传统快捷键仍调用同一套玩法。
const easy=(()=>{
 let panel,palm,expanded=false,forward=false,page=0;
 const key=(k,label)=>'<span><kbd>'+k+'</kbd> '+label+'</span>';
 const safe=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;');
 const command=(id,name,sub='',cl='')=>'<button class="'+cl+'" data-quick="'+id+'">'+postArt.tool(id)+'<span><b>'+name+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></button>';
 const roleAction=['鸣笛','报路书','分拣','拉绳','照信封'];
 function run(code,hold=0){
   forward=true;
   try{document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}))}finally{forward=false}
   const up=()=>document.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
   if(hold){const scope=G;setTimeout(()=>{if(G===scope)up()},hold)}else up()
 }
 function deck(){
   const s=G.bazaar,h=hands.find(h=>h?.o),kit=outfit.heldKit(),crewName=names[seat];
   const heading=s?s.q?s.q.name:'露天货站':practice?'橡皮手练习':G.to+'方向';
   let actions='',extra='',title='';
   if(s){
     title='找货和搭档';
     actions=command('bill',s.q?'对账上车':'装车清单','查看货款和车上的货','quickGold')+command('KeyR','下一件货','自动对准')+command('KeyT','随车道具','找到道具摊位')+command('KeyC','看车尾','转身')+
       command('KeyY','找同伴','挨个看向同伴')+command(h?'KeyG':'KeyB',h?'抛给同伴':'整蛊袋',h?'让他接住':'对准货架');
     if(h)actions+=command('KeyF',h.o.task?'朝目标投出':'传到车上','交给接货人')+command('KeyX','退回货架','把货放回原处');
     if(s.q){
        title='站里的去处';
        extra=command('F3','找站长','听消息、收手信')+command('KeyZ','合影或敲锣','再选一次切换')+command('F4','镇上趣事','找活动目标')+
          command('F6','一跳双响','找脚印箱')+(!h?command('KeyG','合灯巷','和同伴站灯')+command('KeyF','免费委托','找任务货物'):'')
     }
   }else{
     actions=command('KeyR','寻找目标','人、货、危险')+command('KeyC','向后看','再按一次回头')+command('raise','击掌或递货','朝向同伴')+
      (practice?command('KeyX','练自救','从车边荡回')+command('KeyT','练救人','拉住同伴')+command('KeyG','练赶贼','抓起往外甩'):
       command('KeyB',roleAction[duty()]||'岗位操作','使用岗位能力')+command('KeyQ','呼叫同伴','空手时发出提醒')+command('KeyU','后视窗','开关倒车影像'));
     title='拿取随车装备';
     extra=outfit.list.map((x,i)=>command('equip'+i,x.name,kit?.kind===x.kind?'收回':practice||outfit.have(x)?x.verb:'货站 ¥'+x.cost,'quickKit')).join('');
     if(!practice&&seat&&!G.parcelCase&&!crew[seat].walking)extra+=[1,2,3,4].map(n=>command('borrow'+n,'借'+roles[n]+'工具',toolsTray.labels[n])).join('');
     if(!seat&&!practice)extra+=command('KeyM',G.stick?'换自动挡':'换手动挡','驾驶设置')+command('KeyZ',G.reverse?'切前进挡':'切倒挡','停车后切换')+command('KeyI',G.engineOn?'熄火':'点火','发动机')+command('KeyY',G.parking?'松手刹':'拉手刹','停车制动')
   }
   if(!extra)title='玩点花样';
   const alt=command('BracketLeft','偷换帽子','空手靠近同伴')+command('BracketRight','贴到付签','看向同伴')+
     ['抽烟','以下犯上','胆子肥嘟嘟','包的，兄弟','我嘞个豆','不是哥们'].map((v,i)=>command('meme'+i,v)).join('');
   const seats=!s&&!crew[seat].walking?'<div class="quickSeats">'+crew.map((c,i)=>duo&&!i?'':command('Digit'+(i+1),roles[i],safe(names[i]),seat===i?'here':'')).join('')+'</div>':'';
   panel.innerHTML='<section><header>'+postArt.wing+'<div><small>'+heading+'　/　'+safe(crewName)+'</small><h2>随身手册</h2></div><button data-quick="back">回到游戏　×</button></header>'+
     '<nav class="quickNav">'+['常用',extra?title:null,'同伴互动'].map((v,i)=>v?command('page'+i,v,'',page===i?'quickGold':''):'').join('')+'</nav>'+
     (page===0?seats+'<div class="quickGrid">'+actions+'</div>':page===1?'<div class="quickGrid">'+extra+'</div>':'<div class="quickGrid fun">'+alt+'</div>')+
     '<div class="quickTip">'+(page===2?'对准身边的人再做动作，空手更方便。':s?'轻点鼠标保持伸手，滚轮收放。Tab 查看货单，E 确认。':practice?'先瞄准物体，轻点鼠标伸手。想收回时再点一次。':'空格刹车或跳跃，E 上下座或拿货。停在终点黄线内，E 签收。')+'</div>'+
     '<footer>'+command('mode','橡皮手　⇄',softGrip.label)+(!practice?command('KeyH',duo?'切回单人':'本机同屏','两人共用键盘'):'')+command('KeyV',mute?'打开声音':'静音')+command('pause',s?'装车清单':'暂停菜单')+'</footer></section>'
 }
 function open(){
   if(!playing()||G.fall||G.gate||schoolTrip.open())return;
   if(!panel){panel=document.createElement('div');panel.id='quickBook';document.body.append(panel)}
   if(G.supply?.open)outfit.close();
   if(G.actionWheel)banter.stop();
   if(!G.bazaar)closeGate(true);
   for(let j=0;j<2;j++)if(hands[j]&&!hands[j].carry&&!hands[j].latched)hands[j].sticky=true;
   pause=true;keys={};softGrip.clear();middleDrag=null;unlock();props.engine(0,false);
   expanded=true;page=0;deck();panel.hidden=false;panel.querySelector('section').scrollTop=0
 }
 function close(relock=true){
   if(!expanded)return;expanded=false;panel.hidden=true;pause=false;keys={};
   if(relock&&mode==='drive')lock()
 }
 function click(action){
   if(!expanded)return;
   if(action.startsWith('page')){page=+action.at(-1);deck();return}
   if(action==='book'){return}
   if(action==='mode'){softGrip.changeMode();deck();return}
   const s=G.bazaar;
   close(!['bill','pause'].includes(action));
   if(action==='back')return;
   if(action==='bill'||action==='pause'){pauseGame(true);return}
   if(action==='raise'){crewActions.raise();return}
   if(action.startsWith('meme')){banter.start(+action.at(-1));return}
   if(action.startsWith('equip')){outfit.equip(+action.at(-1));outfit.close();return}
   if(action.startsWith('borrow')){toolsTray.take(+action.at(-1));return}
   if(action==='KeyQ'&&!s&&hands.some(h=>h?.o)){if(!teamKey('KeyQ'))radioKey('KeyQ');return}
   run(action,action.startsWith('Bracket')?750:0)
 }
 function handle(e){
   const c=e.code,press=!e.repeat;
   if(forward||e.altKey||e.ctrlKey||e.metaKey)return false;
   if(expanded){
     if(press){
       if(['Tab','Escape','KeyQ','KeyP','KeyE'].includes(c))close();
       else if(!G.bazaar&&/^(Digit|Numpad)[6-9]$/.test(c))click('equip'+(+c.at(-1)-6));
       else if(!G.bazaar&&seat&&!practice&&!crew[seat].walking&&!G.parcelCase&&/^(Digit|Numpad)[2-5]$/.test(c))click('borrow'+(+c.at(-1)-1));
       else if(c==='Enter'||c==='NumpadEnter'){
         if(practice){close(false);outfit.key('Tab');outfit.key('Enter')}
         else click(G.bazaar?'bill':'back')
       }
     }
     return true
   }
   if(schoolTrip.open()){
      if(!press)return c!=='F11';
      if(schoolTrip.key(c))return true
   }
   if(mode!=='drive'||c==='F11'||c==='F12')return false;
   const s=G.bazaar;
   if(pause){
      if(s&&c==='KeyE'&&document.body.classList.contains('checking')&&!$('modal').hidden&&!$('modal').querySelector('.albumPage')){
         if(press)run('Enter');return true
      }
      return false
   }
   if(G.gate||G.fall||!press)return false;
   if(c==='KeyQ'){
      softGrip.clear();
      if(hands.some(h=>h?.miss)||hands.some(h=>h?.sticky&&!h.carry&&!h.o?.item&&!types.includes(h.o?.kind))){
        softGrip.lower();return true
      }
   }
   if(c==='KeyE'&&hands.some(h=>h?.miss)){for(let n=0;n<2;n++)if(hands[n]?.miss)release(n)}
   if(s){
      if(c==='KeyF'&&!s.q&&!hands.some(h=>h?.o)){bazaar.cycle(1);return true}
      if(c==='KeyE'&&!s.q&&!hands.some(h=>h?.o)&&s.basket.length&&!bazaar.look()&&!s.volley){bazaar.review();return true}
      return false
   }
   if(c==='Tab'&&!G.supply?.open){open();return true}
   if(c==='KeyE'&&!practice&&inBay()&&G.started&&!crew[seat].walking&&!crew[seat].loose&&!unready()&&G.speed<.05){run('Enter');return true}
   if(c==='KeyE'&&(G.invite||G.act)&&!hands.some(Boolean)&&!G.parcelCase){
       if(G.invite&&crewActions.reply()||G.act&&banter.reply())return true
   }
   // 自动挡只在停稳后新按 W 或 S 时换向。方向键仍按当前挡位给油。
   if((c==='KeyW'||c==='KeyS')&&seat===0&&!duo&&!practice&&inControl()&&!G.stick&&!G.neutral&&G.speed<.05){
     if(G.reverse!==(c==='KeyS'))changeGear(c==='KeyS'?-1:1,false)
   }
   if(c==='KeyF'&&!G.parcelCase&&!practice&&!G.supply?.open&&!hands.some(h=>h?.o)&&!outfit.heldKit()&&!crew[seat].walking&&!crew[seat].loose){
      if(!seat){horn();return true}
      if(!meta.up.gun){run('KeyB');return true}
   }
   return false
 }
 function yardBar(s,h,o){
   const who=h?.o?.kind==='crew',next=h?.o?.task?'投出':s.q?'传到车尾':'交给豆包';
   if(h)return key('滚轮','收放')+(who?'':key('F',next))+key('Q','放下')+key('中键','手册')+key('Tab','对账');
   if(hands.some(x=>x?.miss))return key('准星','停住抓取')+key('滚轮','收放')+key('Q','收手')+key('中键','手册');
   return key('WASD','走动')+key('空格','跳')+key('E',!s.q&&s.basket.length&&!o?'对账':'互动')+key('F',s.q?'委托':'找货')+key('中键','手册')
 }
 function roadBar(){
   const w=crew[seat],hand=hands.find(h=>h?.o),loose=crew.some(c=>c.loose&&c.air);
   if(duo||G.parcelCase||G.gate||G.stick||G.fall||G.supply?.open||G.edge.level||loose)return actionCue.keysBar();
   if(!practice&&inBay()&&G.started&&!w.walking)return key('空格','停稳')+key('E','签收')+key('Tab','手册');
   if(hand||hands.some(h=>h?.miss))return key('滚轮','收放')+key('Q','放下')+key('中键','手册');
   if(w.walking)return key('WASD','走动')+key('空格','跳')+key('E','互动 / 入座')+key('Tab','手册');
   if(!seat&&!practice)return key('W','给油')+key('A D','转向')+key('S','停稳倒车')+key('空格','刹车')+key('E','离座')+key('Tab','手册');
   return key('鼠标','伸手')+key('E','互动')+key('F',practice||meta.up.gun?'软弹枪':roleAction[duty()])+key('Q','呼叫')+key('Tab','手册')
 }
 function hud(){
   if(!palm){palm=document.createElement('div');palm.id='openHand';$('play').append(palm)}
   const text=softGrip.badge();palm.hidden=!text||pause;
   if(text&&palm.textContent!==text)palm.textContent=text;
   if(schoolTrip.open())schoolTrip.show()
 }
 document.addEventListener('click',e=>{
    const x=e.target.closest('button');if(!x)return;
    const a=x.dataset.quick,b=x.dataset.school,c=x.dataset.go;
    if(c==='open-book'&&G.bazaar){e.preventDefault();e.stopImmediatePropagation();$('modal').hidden=true;document.body.classList.remove('checking');pause=false;open();return}
    if(a!=null||b!=null||c==='school'){
       e.preventDefault();e.stopImmediatePropagation();
       if(a!=null)click(a);else schoolTrip.act(b||'start')
    }
 },true);
 function quickHelp(){
   const tips=[['hand','伸手和交接','轻点左、右键保持伸手，再点收回。准星停在货物上抓住，滚轮调距离。也可按 E 拿，Q 放。'],
     ['wheel','走路和开车','WASD 走动，空格跳。驾驶位按 E 上下座，自动挡 W 给油、A D 转向、停稳按 S 倒车，空格刹车。'],
     ['box','装车和结账','货栈空手 F 找货，拿起后 F 传给豆包。Tab 看清单，E 付款。开到终点黄线内刹停，按 E 签收。'],
     ['van','和朋友一起','中键点开随身手册，选道具或和队友互动。H 两人同屏。Windows 版点「同车联机」，用同网房间口令一起试跑。']];
   return tips.map(([ico,title,words])=>'<article><b>'+icon(ico)+' '+title+'</b><p>'+words+'</p></article>').join('')
 }
 return {quickHelp,open,handle,hud,roadBar,yardBar,close,click,run,get showing(){return expanded}}
})();
