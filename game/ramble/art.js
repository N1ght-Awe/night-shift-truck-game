// 夜班邮局。主菜单只处理选择与展示，业务按钮继续进入原有场景。
const postArt=(()=>{
 const brush='<svg class="swash" viewBox="0 0 390 68" preserveAspectRatio="none"><path d="M7 10L43 7 16 4 267 3 244 1 378 4 364 10 390 11 375 20 383 22 358 34 373 34 349 48 380 44 358 53 367 58 280 62 304 66 4 64 10 56 2 55 19 45 0 43 15 30 7 28 21 18 2 18Z" fill="currentColor"/><path fill="currentColor" d="M22 0h130L19 4zm286 65 78-5-9 4-60 4zM0 61l6-3-2 5zM373 32l15-5-7 5z"/><path stroke="#fffade" opacity=".44" d="M15 9l275-4m-116 57 179-5"/></svg>';
 const wing='<svg class="postWing" viewBox="0 0 86 48" fill="currentColor"><path d="M0 6h23l3 8H11C4 14 2 9 0 6zm7 11h16v7h-6c-6 0-8-4-10-7zm10 10h6v6zM86 6H63l-3 8h15c7 0 9-5 11-8zm-7 11H63v7h6c6 0 8-4 10-7zm-10 10h-6v6z"/><g stroke="#20223b" stroke-width="2.4"><rect x="21" y="8" width="44" height="32" rx="4"/><path d="M23 37l20-17 20 17M22 10l21 17 21-17"/></g><circle cx="43" cy="26" r="4" fill="#ed5737"/></svg>';
 const star='<svg viewBox="0 0 32 42" fill="currentColor"><path d="M16 0C17 14 19 18 32 21 19 23 18 27 16 42 14 27 13 24 0 21 12 18 14 14 16 0Z"/></svg>';
 const cat='<svg class="postCat" viewBox="0 0 92 88" fill="none" stroke="#332033" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"><path fill="#ffa345" d="M10 31 12 7 35 20Q49 17 58 21L80 9 82 36Q102 74 47 78-5 74 10 31Z"/><path fill="#f56c45" stroke="none" d="m16 27 1-12 11 8m38 1 9-8 1 13"/><path fill="#fff0c6" stroke="none" d="M9 52q17 3 31-5 7-6 13 0 13 10 30 6-1 18-37 23Q14 74 9 52Z"/><path d="M26 37l3 1m35-1-3 1M39 56q5 6 8 0 4 5 8-1M3 44l9 2M1 54l11-2m77-7-9 2m10 8-10-3"/><path d="M44 51h6l-3 2z" fill="#512b34"/><path d="M19 51h5m43 0h5" stroke="#ff7952"/><ellipse fill="#332033" cx="30" cy="45" rx="2" ry="3"/><ellipse fill="#332033" cx="62" cy="45" rx="2" ry="3"/><path d="M22 19Q21 2 46 3 68 2 70 19L46 24Z" fill="#239495"/><path d="M19 23q25-10 54 0-8 12-27 7T19 23Z" fill="#195165"/><path fill="#ffe66c" stroke-width="2" d="M38 9h16v11H38zM38 10l8 5 8-5"/><path fill="#f2542d" d="M25 71q20 7 43 0l-5 8-16 6-17-6z"/><circle cx="46" cy="78" r="7" fill="#ffc544" stroke-width="2"/></svg>';
 const stamp=(title,s='05')=>'<aside class="inkSeal"><i>★ '+s+' ★</i><b>'+title+'</b><i>山 城 邮 运</i></aside>';
 const kbd=x=>String(x).replace(/(空格|滚轮|左键|右键|中键|Esc|Tab|Shift|Enter|WASD|(?<![A-Za-z0-9])[A-Z](?![A-Za-z0-9])|↑|←|→|↓)/g,'<kbd>$1</kbd>');
 const club=[
   ['ring-practice','hand','橙圈抛件','车就停在绿台边。R 找邮袋，E 拉回，开向橙圈'],
   ['yard-practice','gift','小院送件','从院门旁开始。拖着鞋盒进院，小心吉娃娃！'],
   ['night-tray','bell','夜宵试送','254 米试送，试试护汤或摇橘'],
   ['street-play','shop','中途站赶集','直接下车逛摊，碰一碰运气'],
   ['charter-open','box','谁在箱里嘎？','听箱子，接黄签验货委托'],
   ['practice','hand','橡皮手乐园','抓住同伴，练习空接和救援'],
   ['forkRun','van','岔路试驾','看路牌，走对分拣道'],
   ['trial','wheel','山崖试驾','练倒挡、漂移和脱困'],
   ['kit-samples','bolt','随车道具店','先试再买，带去下一趟']
 ];
 let group=0,idx=0,stage=null,jobPrev='';
 function mainList(){
  const entry=['yard','van','出车跑商','去'+stations[(meta.leg+1)%4]+'送货，装车时按 Tab 挑委托、换车'];
  const first=['school','hand',schoolTrip.ready?'重温第一单':'新手第一单','跟着橘站长学装车、开车和签收'];
  return [entry,['lan-room','group','同车联机','2 至 5 台电脑，合作送一趟盖章专线'],first,['arcade','star','玩点别的','直接试试抛件接力、进院躲狗、赶集和山崖试驾']]
 }
 icons.group='<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 7m1 2q5 0 5 6"/>';
 icons.star='<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>';
 icons.back='<path d="M4 9h11q7 0 6 6t-9 5M9 3 3 9l6 6"/>';
 icons.bell='<path d="M10 4q2-4 4 0c6 2 4 10 7 13H3c3-3 1-11 7-13ZM10 20q2 3 4 0"/>';
 icons.speed='<path d="M3 18a10 10 0 1 1 18 0m-9-4 6-6M6 13l1 1m0-7 2 2m3-4v2"/><circle cx="12" cy="14" r="1.8"/>';
 function list(){return group?[...club,['main','back','返回首页','继续夜班']]:mainList()}
 function row([a,s,label,tip],n){
  const tag=a==='lan-room'?'2–5 人':a==='school'&&!schoolTrip.ready?'推荐':a==='charter-open'?'委托':a==='ring-practice'||a==='yard-practice'?'新':'';
  return '<button class="posterRow'+(n===idx?' chosen':'')+'" data-go="'+a+'" data-i="'+n+'" data-tip="'+tip+'">'+brush+'<span>'+icon(s)+'</span><b>'+label+'</b>'+(tag?'<i>'+tag+'</i>':'')+'<em>'+icon('arrow')+'</em></button>'
 }
 function paintRows(){
   const m=$('posterStack');if(!m)return;
   m.classList.toggle('more',!!group);m.innerHTML='<nav>'+list().map(row).join('')+'</nav><p id="posterNote">'+list()[idx][3]+'</p>'
 }
 function pick(n,ring=false){
   const all=[...document.querySelectorAll('#posterStack .posterRow')];if(!all.length)return;
   const i=(n+all.length)%all.length;if(ring&&idx!==i)audio('click');idx=i;
   all.forEach((e,j)=>e.classList.toggle('chosen',i===j));$('posterNote').textContent=all[i].dataset.tip
 }
 function home(){
   if(!$('postCover')){group=0;idx=schoolTrip.ready||saved?.leg?0:2}
   let leg=pad(meta.leg+1),from=stations[meta.leg%4],to=stations[(meta.leg+1)%4];
   const items=list();idx=Math.min(idx,items.length-1);
   return '<main id="postCover"><div class="posterSky"></div>'+
   '<div class="posterBrand"><div class="postService">'+wing+' 山 城 邮 运 <s></s> 第 05 车队</div><h1 aria-label="夜路快递"><span>夜</span><span>路</span><span>快</span><span>递</span><i>'+star+star+'</i></h1><div class="postMotto"><s></s>五人一车，货到天亮。<s></s></div></div>'+
   '<div id="posterStack" class="'+(group?'more':'')+'"><nav>'+items.map(row).join('')+'</nav><p id="posterNote">'+items[idx][3]+'</p></div>'+
   '<aside class="posterTop">'+rideAlbum.button()+btn('video',icon('video')+' 画面','')+btn('help',icon('help')+' 玩法','')+btn('mute',icon(mute?'mute':'sound')+'<span class="offscreen">'+(mute?'恢复声音':'静音')+'</span>','')+'</aside>'+
   '<div class="posterRoute">'+btn('atlas',icon('map')+'<span><small>第 '+leg+' 趟　·　¥ '+meta.cash+'</small><b>'+from+' '+icon('arrow')+' '+to+'</b></span>','paperMap')+btn('start',icon('box')+' 快捷进货','rushBuy')+'</div>'+
   '<footer class="posterBottom">'+btn('duo',icon('group')+(coop?' 双人同屏':' 单人换座')+' <i>⇄</i>')+btn('manual',icon('wheel')+(manualStart?' 手动挡':' 自动挡')+' <i>⇄</i>')+
   '<p>'+(manualStart?'I 点火　G 选挡　Y 手刹':coop?'方向键驾驶　鼠标与 WASD 协作':'<kbd>↑</kbd><kbd>↓</kbd> 选择　<kbd>Enter</kbd> 确认　<kbd>F11</kbd> 全屏')+'</p></footer></main>'
 }
 document.addEventListener('pointerover',e=>{const b=e.target.closest('.posterRow');if(b&&+b.dataset.i!==idx)pick(+b.dataset.i)},true);
 document.addEventListener('focusin',e=>{if(e.target.matches('.posterRow'))pick(+e.target.dataset.i)},true);
 document.addEventListener('click',e=>{
    const b=e.target.closest('.posterRow');if(!b)return;
    const a=b.dataset.go;if(a==='night-tray'){e.preventDefault();e.stopImmediatePropagation();nightDish.front();return}if(a==='arcade'||a==='main'){e.preventDefault();e.stopImmediatePropagation();group=+(a==='arcade');idx=group?0:3;audio('click');paintRows()}
 },true);
 document.addEventListener('keydown',e=>{
   if(mode==='home'&&e.code==='Escape'&&!$('modal').hidden&&$('modal').querySelector('.supperStart')){e.preventDefault();e.stopImmediatePropagation();$('modal').hidden=true;return}
   if(mode!=='home'||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||!$('modal').hidden||!$('posterStack')||document.querySelector('.roomPanel:not([hidden])')?.offsetWidth)return;
   if(!['ArrowDown','ArrowUp','KeyS','KeyW','Escape','Enter','NumpadEnter'].includes(e.code))return;
   if(e.code.endsWith('Enter')&&document.activeElement?.matches('button:not(.posterRow)'))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(e.code==='Escape'){group=0;idx=3;paintRows();return}
   if(e.code.endsWith('Enter')){document.querySelector('.posterRow.chosen')?.click();return}
   if(document.activeElement?.matches('button:not(.posterRow)'))document.activeElement.blur();
   pick(idx+(['ArrowDown','KeyS'].includes(e.code)?1:-1),true)
 },true);



 // 主航向指向最近一站，停车时由站牌提示可做的事。
 const flag='<svg class="postFlag" viewBox="0 0 56 62"><path d="M9 8q22-10 43 4l-12 9 6 12Q27 25 10 33" stroke="#172039" stroke-width="3" fill="#ff693a"/><path d="M7 9l5 44" stroke="#172039" stroke-width="8" stroke-linecap="round"/><path d="M7 9l5 44" stroke="#fff7d7" stroke-width="3.8" stroke-linecap="round"/><rect x="17" y="12" width="19" height="12" rx="2" fill="#fff1c7"/><path d="m17 13 9.5 7 9.5-7" fill="none" stroke="#db4b31" stroke-width="1.6"/><circle cx="7" cy="7" r="4" fill="#ffd24e" stroke="#43263a" stroke-width="2.5"/></svg>';
 const clock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="14" r="8"/><path d="M12 10v5l3 1M12 5V2m-3 0h6m3 6 2-2"/></svg>';
 function waypoint(){
  if(practice)return '<div class="postGuide">'+icon('hand')+'<b>橡皮手练习</b></div><small>免费试用　·　中键 随身手册</small>';
  const q=routes.next(),p=routes.near(),n=G.travel&&!G.reverse&&G.s<G.total-36&&(p||q),remain=G.total-G.s,over=remain< -7;
  const d=n?Math.max(0,Math.ceil(n.s-G.s)):inBay()?0:over?Math.ceil(-remain-7):Math.max(0,Math.ceil(remain));
  const total=G.total||1,progress=clamp(G.s/total*100,0,100),stops=G.travel?.stops||[],hot=G.limit>0&&G.runTime<G.limit;
  const end=over?'已过站　倒回':inBay()?'卸货区':(n?n.name:G.to);
  const stopList=stops.map(a=>'<em class="'+(a.s<G.s||a.stamped?'done':'')+'" style="left:'+(a.s/total*100).toFixed(1)+'%"></em>').join('');
  return '<div class="destWrap'+(over?' overshot':p||d<35?' arriving':'')+'">'+flag+'<div class="destName"><small>'+(over?'请停车':n?'下一站':'终点')+'</small><b>'+end+'</b></div><strong>'+d+'<i> m</i></strong></div>'+
   '<div class="postMiles"><i style="width:'+progress.toFixed(1)+'%"></i>'+stopList+'<span style="left:'+progress.toFixed(1)+'%"></span></div>'+
   '<div class="destNote"><span>'+(n?G.to+'　'+Math.ceil(Math.max(0,remain))+' m':G.reverse?'倒挡 · 留意车后':G.cliff?'临崖慢行':'夜班邮路')+'</span>'+(runSheet.active()?'<b>'+runSheet.badge()+'</b>':hot?'<b class="'+(G.limit-G.runTime<16?'hot':'')+'">'+clock+'急件 '+Math.ceil(G.limit-G.runTime)+' s</b>':'<b>第 '+pad(meta.leg+1)+' 趟</b>')+'</div>'
 }
 function inventory(n){
   const m=practice?types.length:G.goods.reduce((a,b)=>a+b,0);
   return '<span>'+icon('coin')+' '+meta.cash+'</span><b class="'+(m>n?'short':'')+'">'+icon('box')+' '+n+' / '+m+'</b>'
 }
 function radial(a,r){const u=(a-90)*Math.PI/180;return [(76+r*Math.cos(u)).toFixed(2),(77+r*Math.sin(u)).toFixed(2)].join(' ')}
 const arc=(a,b,r)=>'M'+radial(a,r)+' A'+r+' '+r+' 0 '+(b-a>180?1:0)+' 1 '+radial(b,r);
 const ticks=Array.from({length:41},(_,j)=>'<path d="M'+radial(-129+j*6.45,54)+'L'+radial(-129+j*6.45,j%4?51:47)+'" stroke="'+(j>=34?'#fe7846':'#f7eecb')+'" stroke-width="'+(j%4?1.4:2.4)+'"/>').join('');
 const speedDial='<svg viewBox="0 0 152 140" fill="none" class="cabMeter"><circle cx="76" cy="77" r="65" fill="#0d1933" fill-opacity=".84"/><path d="'+arc(-129,129,64)+'" stroke="#142039" stroke-width="10" stroke-linecap="round"/><path d="'+arc(-129,129,63)+'" stroke="#fff1c0" stroke-opacity=".39" stroke-width="2" stroke-linecap="round"/><path d="'+arc(-129,129,58)+'" stroke="#43536b" stroke-width="4.8" stroke-linecap="round"/>'+ticks;
 function dial(){
   const k=Math.round(G.speed*3.6),z=Math.min(1,k/100),a=-129+258*z,rush=G.drift||k>79;
   const status=practice?'驻车':!G.engineOn?'熄火':G.parking?'手刹':G.drift?'漂移':(G.braking&&keys.Space)?'刹车':G.reverse?'倒车':G.shifting>0?'换挡':G.stick?'手动':'自动';
   const c=(G.braking&&keys.Space||rush)?'#ff774a':G.reverse?'#ffdc89':'#66f6cf';
   return speedDial+'<path d="'+arc(-129,Math.max(-128.95,a),58)+'" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/><path d="M'+radial(a-4,68)+' L'+radial(a+4,68)+' L'+radial(a,56)+'Z" fill="#ffc348"/>'+
    '<text x="74" y="86" text-anchor="middle" class="realSpeed" fill="#fff6db">'+k+'</text><text x="76" y="101" fill="#e5eaf2" class="realUnit" text-anchor="middle">KM/H</text></svg>'+
    '<div class="meterGear"><b>'+gearCode()+'</b><i>'+status+'</i></div>'
 }
 function hint(h){
   if(!h||duo||G.parcelCase||practice)return h;
   if(!G.stick&&!seat&&!G.fall&&!G.edge.level&&!crew[0].walking){
      if(/^↑ 给油|^↑ 试驾|^W 给油|^W 油门/.test(h)&&!trial)return '';
      if(G.started&&h.includes('给油出发'))return '';
      h=h.replace('↑ 试驾','W 试驾').replaceAll('↑ 给油','W 给油').replaceAll('← → 转向','A D 转向')
   }
   return kbd(h)
 }
 function guide(n,title,action,why){
  return '<header>'+cat+'<em>橘站长</em><i>新手第一单　'+n+' / 7</i></header><b>'+title+'</b><strong>'+kbd(action)+'</strong><small>'+why+'</small><div>'+Array.from({length:7},(_,i)=>'<i class="'+(i<n?'lit':'')+'"></i>').join('')+'</div>'
 }
 function paint(){
   const pl=$('play'),school=schoolTrip.open(),lan=carLink.live;
   if(pl.dataset.stick!==(G.stick?'yes':'no'))pl.dataset.stick=G.stick?'yes':'no';
   const go=!G.bazaar&&!duo&&!G.parcelCase,driver=go&&!seat&&!crew[0].walking&&!practice;
   const quiet=driver&&!G.stick&&!G.fall&&!G.edge.level&&!G.gate&&!G.reverse&&!G.team?.request&&!G.act&&!G.invite&&!crew.some(c=>c.loose||c.air)&&G.s<G.total-25;
   const flags=[(go?'c':'')+(driver?'d':'')+(quiet?'q':'')+(quiet&&G.started&&G.speed>1.6?'m':'')+(school?'s':'')+(lan?'l':'')+(G.bazaar?'b':'')+(practice?'p':'')+(duo?'u':'')+(seat||0),seat,G.team?.jobs?.[0]?.id];
   const flag=flags.join('-');
   if(pl.dataset.screen!==flag)pl.dataset.screen=flag;
   if(go&&!lan&&!school){
     const slip=$('order'),hw=!!(quiet&&slip.firstElementChild&&slip.textContent.includes('途中分拣'));
     if(hw!==slip.classList.contains('muted'))slip.classList.toggle('muted',hw)
   }
 }
 icons.target='<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>';
 icons.radio='<path d="m6 7 12-5M3 8h18v12H3ZM5 12h4m-4 3h4m-4 3h4M17 5h3"/><circle cx="15" cy="14" r="3"/>';
 icons.horn='<path d="M3 11q9-1 14-7v16q-5-6-14-7zM6 14l1 5h3l-1-5M21 9q2 3 0 6"/>';
 icons.gift='<path d="M2 9h20v4H2zM5 13v8h14v-8M12 21V9m0 0Q2 7 7 3q4-2 5 6 1-8 5-6 5 4-5 6Z"/>';
 icons.eye='<path d="M2 12Q12-2 22 12 12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>';
 icons.cup='<path d="m4 8 3 13h10l3-13M3 8h18M12 8l2-5h5M6 14h12"/>';
 icons.speech='<path d="M4 4h16v13H10l-5 4v-4H2V4h2ZM6 9h10M6 12h6"/>';
 icons.meme='<path d="M4 15q8 10 16 0M5 10q3-5 5 0m5-2 5 2-4 1M2 4h20v16H2Z"/>';
 const qaIcons={page0:'star',page1:'box',page2:'group',bill:'box',KeyR:'target',KeyC:'back',KeyT:'shop',KeyY:'group',KeyB:'bell',KeyF:'van',KeyG:'gift',KeyU:'eye',KeyQ:'horn',KeyX:'back',KeyM:'wheel',KeyZ:'back',KeyI:'bolt',KeyV:'sound',KeyYard:'map',KeyH:'group',F3:'pin',F4:'star',F6:'box',dish:'cup',raise:'hand',mode:'hand',pause:'help',BracketLeft:'group',BracketRight:'box'};
 function tool(id){
    if(id==='page3')return icon('map');
    if(id.startsWith('shift-')){
       const key=id.slice(6).replace(/[0-9]+$/,'');
       return icon(({weigh:'box',light:'lamp',view:'target',safe:'box',fix:'hand',duck:'gift',puppy:'pin',ice:'gift',torch:'lamp',return:'back',keep:'van',declare:'map'})[key]||'bolt')
    }
    if(id.startsWith('Digit'))return avatar(+id.at(-1)-1);
    const special=id.startsWith('meme')?['lamp','hand','speech','box','star','meme'][+id.at(-1)]:id.startsWith('equip')?['box','hand','bolt','eye','radio'][+id.at(-1)]:id.startsWith('borrow')?'group':null;
    return icon(qaIcons[id]||special||'bolt')
 }
 return {home,paint,cat,kbd,star,wing,stamp,brush,dial,waypoint,inventory,hint,guide,tool}
})();


// 正常模式按屏幕像素密度分配。可在 16:9 窗口内用 1440p 超采样，界面继续按窗口排版。
const cabScreen=(()=>{
 const storage='nightCourier.monitor.1';
 let quality=0,calm=0;
 try{
   const m=JSON.parse(localStorage.getItem(storage));if(Array.isArray(m)){
      if([0,1,2,3].includes(m[0]))quality=m[0];if(m[1]===1)calm=1
   }
 }catch{}
 icons.video='<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3M6 14l5-5 3 3 2-2 3 3"/>';
 function density(w,h){
   w=Math.max(w,1);h=Math.max(h,1);
   const limit=[1440,720,1080,1440][quality];
   const budget=Math.min(limit/h,(limit*16/9)/w);
   return Math.min(quality?3.2:window.devicePixelRatio||1,budget)+1e-8
 }
 const options=[
   ['video','实景画质',['自动','流畅','高清','2K']],
   ['eye','转头灵敏度',['慢速','标准','快速','很快']],
   ['wheel','镜头颠簸',['正常','减弱']],
   ['hand','伸手方式',['轻点保持','开关式','按住伸手']]
 ];
 function render(){
   const root=document.querySelector('#modal .cabPrefs');if(!root||$('modal').hidden)return;
   const config=[quality,freeView.speed,calm,softGrip.mode],screen=renderer.domElement;
   root.querySelectorAll('[data-pref]').forEach(b=>{
      const sel=+b.dataset.val===config[+b.dataset.pref];b.setAttribute('aria-pressed',String(sel));
   });
   root.querySelector('output').textContent=screen.width+' × '+screen.height;
   const captions=[['跟随屏幕，最高 2K','优先流畅，最高 720p','精细画面，最高 1080p','小窗口也能用 2K 采样'][quality],
     '开车时也能按 F8 切换',calm?'减轻起伏，货物照样会飞':'随车身起伏，过坑小心',softGrip.label];
   root.querySelectorAll('article small').forEach((d,i)=>d.textContent=captions[i])
 }
 function set(i,n){
   if(!options[i]||!Number.isInteger(n)||!options[i][2][n])return;
   if(i===0)quality=n;
   if(i===1)freeView.speedSet(n);
   if(i===2)calm=n;
   if(i===3)for(let j=0;j<3&&softGrip.mode!==n;j++)softGrip.changeMode();
   if(i===0||i===2)try{localStorage.setItem(storage,JSON.stringify([quality,calm]))}catch{}
   if(i===0)resize();render();
 }
 function open(){
   const m=$('modal');m.hidden=false;
   m.innerHTML='<main class="supperStart cabPrefs"><header>'+postArt.cat+'<div><small>05 号车　/　驾驶偏好</small><h2>画面与操作</h2></div>'+btn('back','×','plClose')+'</header><div class="videoRead">'+icon('video')+' 当前渲染 <output></output><span>F11　全屏</span></div>'+
   options.map(([sym,title,choices],i)=>'<article><div>'+icon(sym)+'<b>'+title+'</b><small></small></div><nav role="group" aria-label="'+title+'">'+choices.map((text,j)=>'<button data-pref="'+i+'" data-val="'+j+'">'+text+'</button>').join('')+'</nav></article>').join('')+
   '<footer><button data-postreset>恢复默认</button><span>改动即时生效</span>'+btn('back','收好　'+icon('arrow'),'sealPrefs')+'</footer></main>';
   render()
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-go="video"],.cabPrefs [data-pref],.cabPrefs [data-postreset]');
   if(!b||mode!=='home')return;
   e.preventDefault();e.stopImmediatePropagation();audio('click');
   if(b.dataset.go==='video')open();
   else if(b.hasAttribute('data-postreset'))[0,1,0,0].forEach((x,i)=>set(i,x));
   else set(+b.dataset.pref,+b.dataset.val)
 },true);
 window.addEventListener('resize',()=>requestAnimationFrame(render));
 return {density,get shake(){return calm?.26:1}}
})();

