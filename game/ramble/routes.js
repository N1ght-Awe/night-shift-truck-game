// 四段独立夜班，八个可以开过、停车或倒回来接单的中转站。
const routes=(()=>{
 const lines=[
   {title:'去海边吹风',area:'城郊 · 海港',km:1152,c:'#ffb959',code:'01',desc:'穿过山城分流门，越过制陶区，在长桥尽头看见海。'},
   {title:'挂在山腰的路',area:'悬崖 · 峡谷',km:1272,c:'#7ce6d7',code:'02',desc:'左侧是深谷，右边是山壁。过了索道，副驾要盯紧下一条窄弯。'},
   {title:'穿过杉木林',area:'山泉 · 林场',km:1440,c:'#b6d878',code:'03',desc:'温泉边捞鱼，再走一段有水车和林场的路。路上别让整车货跳起来。'},
   {title:'追着星星回家',area:'风场 · 星台',km:1608,c:'#c8b0ff',code:'04',desc:'把风筝送上天，穿过观星台，绕回亮着灯的松灯镇。'}
 ];
 const table=[
   ['红窑坡','kiln','捎只招财猫','陶猫托运','陶猫还没烧牢，颠狠了会开裂。过坑前让一名同伴伸手护住。','cat'],
   ['烟波渡','harbor','活鱼寄运','渡口鲜鱼','送三条活鱼。鱼蹦到人头上，瞄准它伸手，把它送回水里。','fish'],
   ['云索关','cliff','云上放鸢','索道邮袋','让风筝穿过山口的金色风环，司机走线，乘客管绳。','kite'],
   ['绳桥头','bridge','捎个乘客','错站乘客','小绿耳抱着行李要搭便车。别把它当小偷，急转时记得伸手稳住它。','guest'],
   ['白雾泉','springs','温泉捞鱼','温泉花鲤','这几条鱼太精神，谁都能接，离开水太久会跑掉。','fish'],
   ['老杉坞','cedar','捎只木头猫','木猫进城','木匠在猫肚里藏了铃铛，晃得越响，越该找人稳住它。','cat'],
   ['风筝坪','kites','放飞燕子','燕子捎信','车尾放起一只大燕子。跟着前方的风环左右走线，攒一串邮戳。','kite'],
   ['星落台','stars','星星旅客','最后的夜班车','追星的小绿耳错过末班车。给它留个座，别让望远镜飞下去。','guest']
 ];
 const stopInfo=j=>{
   let [name,theme,offer,title,story,kind]=table[j];
   return {id:j,name,theme,offer,title,story,kind,cliff:j===2||j===3,c:lines[j>>1].c}
 };
 let extended=true,overlay='',index=0,selected=-1,spot=null,hintEl,jobEl,blocked=false,origin='';
 const pathId=()=>meta.leg%4;
 function plan(leg,seed){
   const i=leg%4,line=lines[i],n=(seed*37+i*17)%71;
   const length=line.km+12*(n%11);
   const stops=[0,1].map((j)=>{
     const stop=stopInfo(i*2+j);stop.s=Math.round((length*(j?.69:.325)+((n*(j+3))%17-8)*3)/6)*6;
     return {...stop,seen:false,stamped:false,accepted:false,bought:0}
   });
   return {id:i,from:stations[i],to:stations[(i+1)%4],stops,length,seed,scenic:nightFilm.location(i,length),
    limit:Math.floor(length/(i===1?5.85:8.55))+13,spent:0,bonus:0,stats:[],entered:0}
 }
 function pits(v,rnd){
   let result=[];
   for(let at=55;at<v.length-56;at+=Math.round((v.id===1?60:85)+rnd()*39)){
     const s=Math.round(at+rnd()*15);
     if(v.stops.some(q=>Math.abs(q.s-s)<35))continue;
     const sign=rnd()<.5?-1:1;
     result.push({s,x:sign*((v.id===1?.72:.88)+rnd()*1.03),r:.69+rnd()*.48})
   }
   return result
 }
 function meters(){return G.travel?.length||(extended&&!trial&&tab!=='charter'?plan(meta.leg,seedCode).length:G.total)}
 function begin(){
   if(!G.travel)return;
   G.travel.peak=G.s;G.travel.initialGoods=G.goods.slice();
   G.travel.original??={...meta.up};
   for(const stop of G.travel.stops)stop.near=false;
   event('夜班途经 '+G.travel.stops.map(q=>q.name).join('、')+'　·　F2 路线图')
 }
 function reset(){
   overlay='';spot=null;blocked=false;nightExpress.clear();stationfolk.reset();nightFilm.clear();
   if(hintEl)hintEl.hidden=jobEl.hidden=true;
   document.body.classList.remove('routeOpen');
   if(typeof fishRun!=='undefined')fishRun.reset();
   if(typeof fairground!=='undefined')fairground.reset();
   if(typeof sideline!=='undefined')sideline.reset();
 }
 function settle(){
   const v=G.travel;
   if(!v)return {gain:0,spent:0,rows:[]};
   let rows=[],gain=stationfolk.settle(v,rows)+nightFilm.settle(v,rows)+stand.settle(v,rows);
   if(v.skyBonus){gain+=v.skyBonus;rows.push('飞艇回信 +6')}
   const stamps=v.stops.filter(s=>s.stamped).length;
   if(stamps===2){gain+=12;rows.push('集齐两枚站戳 +12')}
   for(const stop of v.stops){
     if(!stop.accepted)continue;
     const r=stop.kind==='fish'?(typeof fishRun!=='undefined'?fishRun.report():null):sideline.report(stop);
     if(r){rows.push(r.text);gain+=Math.max(0,Math.floor(r.money||0))}
   }
   const collectible=passport.award(v);if(collectible)rows.push(collectible);
   if(rows.length)G.log.push({msg:'途中委托　'+rows.join('，'),who:1,t});
   return {rows,gain,spent:v.spent,stamps}
 }
 function slip(r){
   const a=r.enroute;if(!a?.rows.length&&!a?.spent)return '';
   return '<div class="roadSlip"><div class="row"><span>中途站　'+a.stamps+'/2 站戳</span><b>委托 +¥'+a.gain+'　补给 −¥'+a.spent+'</b></div>'+
      (a.rows.length?'<small>'+a.rows.join('　/　')+'</small>':'')+'</div>'
 }
 const near=()=>G.travel?.stops.find(p=>Math.abs(p.s-G.s)<=10.45);
 function next(){
   const q=G.travel?.stops||[];
   if(G.reverse)return [...q].reverse().find(p=>p.s<=G.s+10.45);
   return q.find(p=>p.s>=G.s-10.45)
 }
 function canPark(){return !G.edge.level&&!G.fall&&!crew.some(c=>c.loose||c.air)&&Math.abs(G.x)<(G.cliff?2.8:5.45)&&G.speed<.13}
 function trip(){return G.travel&&mode==='drive'&&!G.bazaar&&!G.parcelCase&&!practice}
 function step(dt){
   if(!trip())return;
   const v=G.travel;v.peak=Math.max(v.peak,G.s);
   const stop=next();
   if(stop&&Math.abs(G.s-stop.s)<66&&!stop.seen){stop.seen=true;audio('click');event(names[1]+'看见'+stop.name+'的灯牌　·　可以停靠',1)}
   nightExpress.step(v);stationfolk.step(v,dt);nightFilm.step(v);if(typeof fishRun!=='undefined')fishRun.step(dt);sideline.step(dt);
 }
 function pose(c,p,self){if(trip())sideline.pose(c,p,self)}
 function view(){
   if(!trip())return;
   nightExpress.view(G.travel);stationfolk.view(G.travel);nightFilm.view(G.travel);sideline.view();if(typeof fishRun!=='undefined')fishRun.view()
 }
 function changeAt(el,html){if(!html){el.hidden=true;return}el.hidden=false;if(el.latest!==html){el.innerHTML=html;el.latest=html}}
 function hud(){
   if(!hintEl){
     hintEl=document.createElement('aside');hintEl.id='routeWatch';jobEl=document.createElement('aside');jobEl.id='routeJobs';
     $('play').append(hintEl,jobEl)
   }
   if(!trip()||pause||G.fall||G.invite||G.supply?.open||G.actionWheel||G.edge.level||G.gate||G.act||crew.some(c=>c.loose||c.air)){hintEl.hidden=jobEl.hidden=true;return}
   if(typeof fishRun!=='undefined')fishRun.hud();
   const q=next(),s=near(),a=s||q,d=a?Math.max(0,Math.ceil(Math.abs(a.s-G.s))):0;
   const urgent=G.radio&&!G.radio.done&&G.radio.until>t;
   let hint='';
   if(a&&G.s<G.total-36){
     let close=!!s,soon=d<=74;
     hintEl.className=(close?'here':soon?'close':'')+(duo?' driverSide':'');
     const iconText=s?'停':(G.reverse?'↓':'↑');
     hint='<i>'+iconText+'</i><div><strong>'+a.name+'</strong> <b>'+(s?'靠站区':d+' m')+'</b><small>'+
      (s?(canPark()?(G.shift&&s===G.travel.stops[0]&&!s.puppy?.delivered?'<kbd>Enter</kbd> 下车 · 给小院送件':'<kbd>Enter</kbd> 下车逛摊 · 可跳过'):G.speed>=.13?'空格刹停 · Enter 下车':'摆正车辆，先救人再靠站'):
         soon?'在彩线中刹停　·　'+a.offer:'<kbd>F2</kbd> 看地图　'+a.offer)+'</small></div>';
   }else if(G.s<G.total-60)hint='<i>终</i><div><b>'+G.to+'</b><small><kbd>F2</kbd> 地图与委托</small></div>';
   changeAt(hintEl,hint);
   changeAt(jobEl,urgent?null:stationfolk.hint()+(s?'':nightFilm.hint(G.travel)+nightExpress.hint()+sideline.hud()))
 }
 function openScreen(kind,stop){
   if(kind==='stop'){
      if(overlay){overlay='';spot=null;document.body.classList.remove('routeOpen');$('modal').hidden=true;$('modal').innerHTML=''}
      promenade.enter(stop);return
   }
   if(mode==='drive'&&!pause){
      blocked=true;pauseGame(true);blocked=false;if(!pause)return;
   }else if(mode==='drive')unlock();
   if(!overlay)origin=G.bazaar?'yard':mode;
   overlay=kind;spot=stop||null;document.body.classList.add('routeOpen');$('modal').hidden=false;
   atlas.draw(index,selected)
 }
 function atlasOpen(i=null,j=-1){index=i??(G.travel?.id??pathId());selected=j;openScreen('atlas')}
 function close(){
    if(!overlay)return;
    const where=origin;spot=null;overlay='';document.body.classList.remove('routeOpen');
    $('modal').hidden=true;$('modal').innerHTML='';
    if(where==='yard'&&G.bazaar)welcome.bill(G.bazaar);
    else if(mode==='drive'&&pause)pauseGame(false);
    else if(mode!=='drive')showMenu()
 }
 function demo(i,j,preview=''){
   close();
   if(mode==='drive')return;
   meta={...fresh(),cash:340,leg:i,up:j>=0&&j<2?{...fresh().up,foam:1}:{foam:2,ring:true,punch:true,pranks:true,camera:true}};
   trial=true;practice=false;setupRoute(seedCode||6751,true);
   if(preview)G.travel.preview=preview;
   cart=[1,1,1,0,1,1];startRun(false);
   if(preview==='ring'){
      const c=G.miles.calls.find(c=>!c.supply);
      if(c){
         for(const q of G.miles.calls)if(q.s<c.s)q.state=-1;
         G.s=c.s-3.1;G.x=c.side*.8;G.ang=G.speed=0;
         G.travel.spawn=G.travel.peak=G.s;G.thief=true;G.started=false;
         if(G.team)G.team.highWater=G.s;
         const o=nightMiles.focus();if(o){aimAt(o.p);freeView.clearEdge()}
         note('E 把绿台邮袋拉回，再开到橙圈前　·　R 预瞄，F 投出。',6);
         return
      }
   }
   if(j===2){
     G.s=G.travel.scenic-25;G.ang=G.x=G.speed=0;G.travel.peak=G.s;G.thief=true;
     if(G.team)G.team.highWater=G.s;
     G.travel.spawn=G.s;G.started=false;
     note('取景试车　·　司机 O 鸣笛，切 5 号　Tab → 9 拿相机　F3 找景　F 快门',8)
   }else if(j>=0){
     const stop=G.travel.stops[j];
     G.s=stop.s+1.85;G.ang=G.x=G.speed=0;G.travel.peak=G.s;G.thief=G.s>G.total*.48;
     if(G.team)G.team.highWater=G.s;
     G.travel.spawn=G.s;G.started=false;
     openScreen('stop',stop);
     if(preview==='yard'&&G.bazaar?.yardJob)courtyard.practiceAtGate(G.bazaar)
   }else note('地图试车　·　↑ 给油　靠站刹停按 Enter　F2 看地图',4.4);
 }
 function click(a){
   if(a==='yard-practice'&&mode==='home'){demo(0,0,'yard');return true}
   if(a==='ring-practice'&&mode==='home'){demo(0,-1,'ring');return true}
   if(a==='street-play'&&mode==='home'){const n=Math.floor(Math.random()*8);demo(n>>1,n%2);return true}
   if(a==='atlas'){atlasOpen();return true}
   if(!overlay)return false;
   if(a==='map-back'){close();return true}
   if(a==='map-stall'){close();bazaar.open();return true}
   if(a==='map-retry'){atlasOpen(G.travel.id);return true}
   if(a==='map-here'&&near()&&canPark()){openScreen('stop',near());return true}
   if(a==='map-distance'){
     if(!trip()){extended=!extended;atlas.draw(index,selected)}return true
   }
   if(a?.startsWith('map-line-')){index=+a.slice(9);selected=-1;atlas.draw(index,selected);return true}
   if(a?.startsWith('map-pin-')){const j=+a.slice(8);index=j>>1;selected=j%2;atlas.draw(index,selected);return true}
   if(a==='map-photo'){if(mode!=='drive')demo(index,2);return true}
   if(a==='map-demo'&&mode!=='drive'){demo(index,selected);return true}
   
   return true
 }
 function routeKey(e){
   if(e.altKey||e.metaKey||e.ctrlKey)return false;
   const code=e.code,enter=code==='Enter'||code==='NumpadEnter';
   if(overlay){
     e.preventDefault();if(e.repeat)return true;
     if(code==='Escape'||code==='KeyP'||code==='F2'||code==='Tab'){close();return true}
     if(overlay==='atlas'){
       if(code==='ArrowLeft'||code==='ArrowRight'){index=(index+(code==='ArrowLeft'?3:1))%4;selected=-1;atlas.draw(index,selected)}
       if(enter&&mode!=='drive')demo(index,selected)
     }else if(enter)close();
     return true
   }
   if(blocked||e.repeat)return false;
   if(code==='F2'&&(mode==='home'||mode==='market'||trip()&&!pause||G.bazaar)){
     e.preventDefault();atlasOpen();return true
   }
   if(!trip()||pause||G.supply?.open||G.gate||G.fall)return false;
   const stop=near();
   if((enter||code==='KeyE'&&seat===0&&!crew[0].walking&&!hands.some(Boolean))&&stop&&canPark()&&!G.act){
      e.preventDefault();openScreen('stop',stop);return true
   }
   if(nightFilm.key(code)||stationfolk.key(code)){e.preventDefault();return true}
   if(sideline.key(code)){keys[code]=true;e.preventDefault();return true}
   return false
 }
 return {plan,pits,meters,reset,begin,step,hud,pose,view,settle,slip,click,routeKey,near,next,canPark,close,trip,stopInfo,lines,longHaul:()=>extended,origin:()=>origin}
})();
