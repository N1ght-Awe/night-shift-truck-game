// 跑商的发车夹。选单只约束货，不分配角色。练车沙盒用内存钱包，关闭恢复原进度。
const shiftDesk=(()=>{
 const routesByRisk=[
   ['街坊件','近邻托运','不接风险单。小院送件、路边抛件和临时救场照常开放。','看成色给小费'],
   ['查验件','空箱也超重','找黄签，核对重量和光影。过半程前申请退件能免罚。','查对 +¥42'],
   ['暗格件','检查站的怪声','夹带一箱会叫的果冻。过关前把它塞好，或者提前申报。','带到 +¥70'],
   ['诱饵件','今晚谁来守车','气味太重，一路有人扒车。护住气味箱，比跑得快有用。','保住 +¥60'],
   ['冷链件','会炸毛的雪糕','冷藏机跟车灯共用电瓶。断电太久雪糕就化了。','保冷 +¥65']
 ];
 const roads=['轻松','普通','险路'],conditions=['晴夜','过云雨','山雾','雷雨'];
 const parts=[
    ['sealer','封箱机',46,'每趟多带两卷胶带','box'],
    ['locker','单件保险箱',125,'自动锁住一件高价货，停稳可换','bolt'],
    ['tread','雨地胎',92,'积水与下雨时抓地更稳','wheel'],
    ['mud','越野胎',112,'泥地和碎石阻力降低，磨损减轻','wheel'],
    ['cradle','软胶内衬',84,'外包装碰撞损伤降低 37%','gift'],
    ['brights','防水接头',88,'降低灯线接触不良的概率，修得更快','lamp'],
    ['hauler','青背重载车',255,'增加护栏，减少颠簸，运四件以上有大宗津贴','van'],
    ['rally','红隼山地车',280,'更强低挡动力。泥地和陡坡起步更快','van'],
    ['repeater','连发软弹匣',126,'需软弹枪。射击间隔降至 0.16 秒，诱饵单有用','bolt']
 ];
 const orderNames=['自选天气','晴夜','过云雨','山雾','雷雨'];
 let choice=0,roadLevel=1,page=0,sky=-1,forcedFault=false,sandbox=false,backup=null,panel=null;
 function plan(seed=G.bazaar?.seed||seedCode){
   const skyRoll=Math.imul((seed^0x7a1b)+meta.leg*51,1597334677)>>>0;
   const weather=sky>=0?sky:roadLevel===0?0:roadLevel===2?[1,2,3,3][skyRoll>>>30]:[0,1,2,1][skyRoll>>>30];
   return {type:choice,name:routesByRisk[choice][0],level:roadLevel,weather,forecast:conditions[weather],fault:sandbox&&forcedFault}
 }
 function entry(short=false){
    if(carLink.active||schoolTrip.open()||G.bazaar?.q)return '';
    const p=plan();
    return '<button type="button" class="shiftEntry" data-shift="open">'+icon('map')+'<b>'+(sandbox?'试车 · ':'')+p.name+'　'+roads[p.level]+'</b> '+(short?'':p.forecast+'　·　')+'选单和车库 ›</button>'
 }
 const text=s=>String(s||'').replace(/[<>&"']/g,'');
 function button(id,title,sub='',pressed=false,tag=''){
    return '<button type="button" data-shift="'+id+'" aria-pressed="'+pressed+'"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+(tag?'<em>'+tag+'</em>':'')+'</button>'
 }
 function planPage(p){
    return '<div class="climateRow">'+roads.map((v,i)=>button('road'+i,v,['干路为主','随天气变化','强降水或浓雾'][i],p.level===i)).join('')+'</div>'+
     '<div class="dispatchCards">'+routesByRisk.map(([name,job,story,bonus],i)=>button('order'+i,
     '<i>'+String(i+1).padStart(2,'0')+'</i> '+name,'「'+job+'」'+story,p.type===i,bonus)).join('')+'</div>'+
     '<p class="manifestNote">'+(routes.longHaul()?'沿途到站进院或逛摊。':'直达短线没有中途站。')+'风险单随自购货走。空车或免费代送不加风险。途中 Tab → 货单，谁都能接手。</p>'
 }
 function vehicle(){
    const up=meta.up;
    return '<div class="climateRow">'+button('stock','红邮小货车','轻便，原厂动力',!up.hauler&&!up.rally)+
      ['hauler','rally'].map((k,i)=>button('chassis'+i,i?'红隼山地车':'青背重载车',up['got_'+k]?'切换车身':'先在下方购车',!!up[k])).join('')+'</div>'+
      '<div class="dispatchCards partsList">'+parts.map(([k,n,c,desc,art],j)=>{
        const chassis=k==='rally'||k==='hauler',owned=chassis?up['got_'+k]:up[k]||up['got_'+k];
        return button('install'+j,icon(art)+' '+n,desc,!!up[k],up[k]?'已安装':owned?'换装':'¥'+c)
      }).join('')+'</div><p class="manifestNote">轮胎与车身分别选一款。买过可免费切换。车库改装单独付款，永久保留。</p>'
 }
 function mail(){
    const history=Array.isArray(meta.mail)?meta.mail:[];
    return history.length?history.slice(0,6).map((s,i)=>'<details class="shiftMail" '+(i?'':'open')+'><summary>第 '+(Number(s.leg)+1)+' 趟　'+text(s.plan)+'　'+(s.percent==null?'':Number(s.percent)+'%')+'　净收入 '+sig(Number(s.net))+'</summary>'+runSheet.comments(Array.isArray(s.reviews)?s.reviews:[])+'</details>').join(''):'<p>先跑完一趟，这里保留最近六趟的留言。开箱、破损和补封都会留下痕迹。</p>'
 }
 function debug(){
    if(G.bazaar)return '<p>试车设置在首页的「快捷进货 → 选单和车库」里。请先结束本次装车。</p>';
    if(!sandbox)return '<div class="testPlan"><h3>试车场</h3><p>临时复制当前进度。可以调钱包、解锁车辆、指定起点或天气。正式存档不变，退出试车或关掉游戏会丢弃这些修改。</p>'+button('sandbox','用临时进度开始', '只影响本机跑商')+'</div>';
    return '<div class="testPlan"><label>临时钱包　¥ <input type="number" min="0" max="999999" id="deskCash" value="'+Math.round(meta.cash)+'"></label>'+button('setCash','设定余额')+button('unlock','装齐改件和道具')+button('strip','恢复原厂车')+
      '<h4>直接从指定站点出车</h4><div class="climateRow">'+stations.map((v,i)=>button('leg'+i,v,'',meta.leg%4===i)).join('')+'</div>'+
      '<h4>指定天气与故障</h4><div class="climateRow">'+orderNames.map((v,i)=>button('sky'+i,i?v:'随路线','',sky+1===i)).join('')+'</div>'+
      button('lamp','出发后 65 米断灯','',forcedFault)+button('reset','退出试车，恢复正式进度')+'</div>'
 }
 function render(hint=''){
    if(!panel)return;
    const p=plan(),q=G.bazaar,available=meta.cash-(q?warehouse.total(q):cost());
    const body=[planPage,vehicle,mail,debug][page](p);
    const label=routes.longHaul()?routes.plan(meta.leg,q?.seed||seedCode).length:G.total;
    panel.innerHTML='<header>'+postArt.wing+'<div><small>'+(sandbox?'试车场　·　临时进度':'松灯邮运　/　车队发车簿')+'</small><h2>'+G.from+'　→　'+G.to+'</h2></div><strong>可用 ¥'+available+'</strong><button data-shift="close">×</button></header>'+
     '<nav>'+['选一张单','车库','买家留言','试车设置'].map((v,i)=>button('page'+i,v,'',page===i)).join('')+'</nav>'+
     '<div class="deskBody">'+body+'</div><footer><span>'+(hint||p.name+'　·　'+p.forecast+'　·　'+label+' m'+(p.level===2?'　·　成色达标再奖 ¥15':''))+'</span>'+button('close',q?'回装车单':'回货架')+'</footer>'
 }
 function open(){
    if(!panel){panel=document.createElement('dialog');panel.id='shiftDesk';document.body.append(panel);
       panel.addEventListener('cancel',e=>{e.preventDefault();close()})}
    page=0;render();panel.showModal()
 }
 function close(){panel.close();if(G.bazaar)welcome.bill(G.bazaar);else if(mode==='market')showMenu()}
 function chassis(key){
    if(key&&!meta.up['got_'+key])return '先在下面购买这辆车。';
    meta.up.rally=key==='rally';meta.up.hauler=key==='hauler';persist();return '车身已更换。'
 }
 function install(n){
    const [key,name,price]=parts[n],u=meta.up,ch=key==='hauler'||key==='rally';
    if(u[key])return '已经装上了。';
    if(key==='repeater'&&!u.gun)return '先去车辆改装里买软弹枪。';
    if(!u['got_'+key]){
       if(meta.cash-(G.bazaar?warehouse.total(G.bazaar):cost())<price)return '已预留当前清单上的货款，余钱不够。';
       meta.cash-=price;outfit.record(price);u['got_'+key]=true;
    }
    if(ch)return chassis(key);
    if(key==='tread')u.mud=false;if(key==='mud')u.tread=false;
    u[key]=true;persist();audio('cash');return name+'已安装。'
 }
 function resetMarket(){
    cart=types.map(()=>0);tab='buy';setupRoute();resetBodies(manifestPreview());showMenu()
 }
 function control(id){
    if(G.bazaar)return;
    if(id==='sandbox'&&!sandbox){
       backup={saved,meta:JSON.parse(JSON.stringify(meta)),choice,roadLevel};
       sandbox=true;document.body.dataset.trialWallet='yes';persist();return
    }
    if(!sandbox)return;
    const n=Number(id.at(-1));
    if(id==='reset'){
       sandbox=false;delete document.body.dataset.trialWallet;forcedFault=false;sky=-1;
       ({saved,meta,choice,roadLevel}=backup);backup=null;resetMarket();return
    }
    if(id==='setCash'){
       const val=Number($('deskCash').value);if(!Number.isFinite(val))return;
       meta.cash=clamp(Math.trunc(val),0,999999);if(meta.cash<cost())cart=types.map(()=>0)
    }
    if(id==='unlock')Object.assign(meta.up,{...Object.fromEntries(parts.map(([k])=>['got_'+k,true])),...Object.fromEntries(parts.map(([k])=>[k,true])),mud:false,rally:false,gun:true,lamp:true,shock:true,decor:true,camera:true,ring:true,punch:true,foam:8,pranks:true});
    if(id==='strip')meta.up={};
    if(id==='lamp')forcedFault=!forcedFault;
    if(id.startsWith('leg'))meta.leg=n;
    if(id.startsWith('sky'))sky=n-1;
    persist();if(id.startsWith('leg')||id==='setCash')resetMarket()
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('button[data-shift]');if(!b)return;
   e.preventDefault();e.stopImmediatePropagation();
   const a=b.dataset.shift,n=Number(a.at(-1));audio('click');
   if(a==='open'&&(mode==='market'||G.bazaar&&pause)&&!carLink.active)return open();
   if(!panel?.open)return;
   if(a==='close')return close();
   let msg='';
   if(a.startsWith('page'))page=n;
   else if(a.startsWith('road'))roadLevel=n;
   else if(a.startsWith('order'))choice=n;
   else if(a==='stock')msg=chassis('');
   else if(a.startsWith('chassis'))msg=chassis(n?'rally':'hauler');
   else if(a.startsWith('install'))msg=install(n);
   else control(a);
   const top=panel.querySelector('.deskBody')?.scrollTop||0;
   render(msg);if(!a.startsWith('page'))panel.querySelector('.deskBody').scrollTop=top
 },true);
 document.addEventListener('keydown',e=>{
    if(!panel?.open)return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();close()}
 },true);
 function capture(){
    if(!sandbox)return false;
    saved=JSON.parse(JSON.stringify(meta));return true
 }
 function after(){choice=0}
 return {entry,plan,capture,after,get sandbox(){return sandbox}}
})();
