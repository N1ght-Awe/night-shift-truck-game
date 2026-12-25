// 一件货只有一条记录。记录保留对原货物的引用，摔碎、被偷、喝掉后不能靠修包装把它找回来。
const runSheet=(()=>{
 const active=()=>!!G.shift&&mode==='drive'&&!G.bazaar&&!G.parcelCase&&!practice&&(G.shift.linked?carLink.road:!carLink.live);
 const point=()=>hands.find(h=>h?.o?.bill)?.o||focus;
 const lockable=o=>!!o?.bill&&!o.dead&&o.kind!=='empty'&&onLoadBed(o);
 const locked=o=>!!o?.bill?.stored&&!o.dead;
 const stable=()=>G.speed<.25||G.speed<10&&Math.abs(G.ax)<2.65&&G.miles?.noise<.48&&Math.abs(G.bounce)<.2;
 function attach(o,paid){
    const s=G.shift;
    if(!s||o.bill||!types.includes(o.kind))return;
    const k=types.indexOf(o.kind);
    const b=o.bill={id:s.records.length+1,kind:o.kind,name:o.localProduct?.name||labels[o.kind],k,paid:paid??(G.relief?0:price(k)),o,
       quality:100,patched:0,hit:-2,last:'',stored:false,torn:false};
    s.records.push(b);return b
 }
 function start(){
    const linked=carLink.road;
    const preview=G.travel?.preview;
    if(!linked&&(trial&&!preview||practice||carLink.active||nightDish.rush||G.parcelCase||schoolTrip.open()))return;
    const s=G.shift={linked,records:[],rolls:linked?2:1+(meta.up.sealer?2:0),care:null,patched:0,
      advice:'',until:0,plan:linked?fleetBill.plan():shiftDesk.plan(),locker:null};
    G.limit=0;
    if(preview)s.plan={type:0,name:'临时试送',level:0,weather:0,forecast:'晴夜',fault:false};
    for(const o of goods)attach(o);
    if(!linked)nightContract.start(s);
    if(!linked&&meta.up.locker){
       const manual=s.job?.code===2||s.job?.code===3;
       const best=s.records.filter(b=>!manual||s.job.b!==b).sort((a,b)=>rank(b)-rank(a))[0];
       if(best)store(best,true)
    }
    weatherFront.start(s);
    if(linked)return;
    if(s.records.length)note('按成色结账　·　Tab 看货单，破了包装能补。'+(s.locker?'保险箱里是'+s.locker.name+'。':''),4.3)
 }
 const rank=b=>payout(b.k)+(['soda','vase'].includes(b.kind)?38:0);
 function announce(text,d=2.8){
    if(!G.shift)return;
    G.shift.advice=text;G.shift.until=t+d
 }
 function loss(b){
    if(b.returned)return '已退件';
    if(b.o.kind==='empty')return '喝掉了';
    if(b.o.dead||!goods.includes(b.o))return b.cause||'遗失';
    return ''
 }
 function quality(b){return Math.max(0,b.quality-9*(b.o.bruised||0))}
 function percent(s=G.shift,final=false){
    let sum=0,count=0;
    for(const b of s.records){
       if(b.returned)continue;
       count++;if(!loss(b)&&(!final||onLoadBed(b.o)))sum+=quality(b)
    }
    return count?Math.round(sum/count):null
 }
 function badge(){
    const a=percent();
    return a==null?'空载':'成色 '+a+'%'
 }
 function store(b,automatic=false){
    const s=G.shift,o=b.o;
    if(!meta.up.locker||!lockable(o))return;
    if(!automatic&&G.speed>.15)return announce('靠边停稳，才能改放保险箱。');
    if(!automatic&&held(o))return announce('先把货放在车斗内。');
    const prev=s.locker;
    if(prev)prev.stored=false;
    if(prev===b){s.locker=null;announce(b.name+'已取出');return}
    s.locker=b;b.stored=true;b.pin=o.p.clone();o.v.set(0,0,0);
    if(!automatic){audio('engage');announce('锁好 '+b.name+'，行车中不会摔坏')}
 }
 function knock(o,force,wall){
    const b=o.bill;
    if(!b||!active()||b.stored||o.dead||o.kind==='empty'||o.wrap||o.paddedUntil>t||b.hit+.42>t)return;
    const scrape=wall&&o.wear>.3;
    if(!scrape&&force<3.05)return;
    // 外皮只受实体碰撞与刮擦影响。缺果在原来的货值列中另算，避免同一撞打两次折。
    if(o.kind==='plant'&&(force>3.85||o.wear>.58))return;
    const loss=Math.ceil(clamp((force-2.5)*4.7+(scrape?7:0),4,30)*(meta.up.cradle?.63:1));
    const before=b.quality;
    b.quality=Math.max(18,b.quality-loss);b.hit=t;
    if(b.quality===before)return;
    const recent=o.actor!=null&&t-o.acted<2.8;
    b.last=recent?(o.handler||names[o.actor]):names[0];b.torn=true;
    if(before===100||before>=65&&b.quality<65){
       const id=recent?o.actor:0;
       event(b.last+'把'+b.name+'的包装'+(scrape?'蹭破':'磕瘪')+'了，剩 '+b.quality+'%',id);
       announce(b.name+'外包装 '+b.quality+'%　·　Tab → 货单，趁稳补封')
    }
 }
 function patch(b){
    const s=G.shift;if(!s||!b||loss(b)||!b.torn)return;
    if(s.care){
       if(s.care.by!==names[seat])return announce(s.care.by+'正在补封，请帮忙扶稳货物。');
       s.care=null;announce('已收回胶带，没有消耗。');return
    }
    if(!s.rolls)return announce('胶带用完了，沿途蓝线保养点能补一卷。');
    if(crew[seat].loose||crew[seat].air)return;
    if(b.stored)return announce('先从保险箱取出再补封。');
    if(!onLoadBed(b.o)&&!held(b.o))return announce('先将它拉回车斗。');
    s.care={b,by:names[seat],value:0,left:13};audio('engage');
    if(seat||G.speed<.15){aimAt(b.o.p);freeView.clearEdge()}
 }
 function step(dt){
    if(!active()||carLink.guest)return;
    const s=G.shift,c=s.care;
    if(s.locker){
       const a=s.locker,o=a.o;
       if(loss(a)){a.stored=false;s.locker=null}
       else if(held(o)){a.stored=false;s.locker=null;announce('已把'+a.name+'从保险箱取出')}
       else if(G.team&&sortProtected(o)){a.pin.copy(o.p)}
       else{o.p.copy(a.pin);o.v.set(0,0,0)}
    }
    if(c){
       const b=c.b,who=names.indexOf(c.by),o=b.o;
       if(loss(b)||!lineup.has(who)||crew[who].loose||b.stored||!onLoadBed(o)&&!held(o)||!s.rolls||(c.left-=dt)<0){
          s.care=null;announce('补封中断，没浪费胶带。')
       }else{
          const steady=stable()&&o.v.length()<2.55;
          c.value=clamp(c.value+dt*(steady?(held(o)?.97:.59):-.24),0,1);
          c.wait=!steady;
          if(c.value>=1){
             s.rolls--;s.patched++;s.care=null;b.patched++;b.torn=false;b.lastPatched=t;b.repairedBy=c.by;
             b.quality=Math.max(b.quality,Math.min(100,b.quality+55));
             o.wear=0;audio('engage');
             const msg=c.by+'补封了'+b.name+'，包装 '+b.quality+'%';
             event(msg,who);announce(msg);
          }
       }
    }
    weatherFront.step(s,dt);nightContract.step(s,dt)
 }
 function actions(command){
    if(!active())return '';
    const s=G.shift,first=s.records.find(b=>!loss(b)&&b.torn&&!b.stored);
    let html=nightContract.actions(s,command)+weatherFront.actions(s,command);
    if(first)html+=command('shift-fix'+first.id,s.care?'取消补封':'补封'+first.name,'余 '+s.rolls+' 卷 · 需要平稳','quickGold');
    return html
 }
 function page(command){
    if(!active())return '';
    const s=G.shift;
    return '<div class="wayList"><div class="wayPlan"><b>'+s.plan.name+'　·　'+weatherFront.report(s)+'</b><b>'+badge()+'　胶带 ×'+s.rolls+'</b></div>'+
      nightContract.page(s,command)+
      s.records.map(b=>{
        const problem=loss(b),canStore=meta.up.locker&&!problem;
        return '<div class="wayParcel"><span>'+catalogue.thumb(b.k)+'</span><div><b>'+b.id+'　'+b.name+'</b><small>'+
          (problem||[b.stored?'保险箱':b.torn?'外包装破损':b.patched?'已补封':'外包装完好',quality(b)+'%',b.o.bruised?'少 '+b.o.bruised+' 颗果':''].filter(Boolean).join('　'))+'</small></div>'+
          (canStore?command('shift-safe'+b.id,b.stored?'取出':'锁进箱'):'')+
          (!problem&&b.torn&&!b.stored?command('shift-fix'+b.id,s.care?'收胶带':'补封','','quickGold'):'')+'</div>'
      }).join('')+
      '<small>碎货失去卖价。补封修复外包装，掉下来的金桔和被喝掉的可乐回不来。' + (meta.up.locker?'停车后可指定一件货放保险箱。':'')+'</small></div>'
 }
 function use(id){
    if(G.bazaar?.yardJob){courtyard.use(G.bazaar,id);return}
    if(!active())return;
    const b=G.shift.records[Number(id.slice(id.startsWith('safe')?4:3))-1];
    if(id.startsWith('fix'))patch(b);
    else if(id.startsWith('safe')&&b)store(b);
    else if(!weatherFront.use(G.shift,id))nightContract.use(G.shift,id)
 }
 function key(code){
    if(!active()||G.gate||G.fall||G.edge.level||G.supply?.open||crew[seat].loose||G.invite||G.act)return false;
    if(weatherFront.key(G.shift,code)||dropRing.key(code)||nightContract.key(G.shift,code))return true;
    const b=point()?.bill;
    if(code==='KeyF'&&b?.torn&&!loss(b)&&!['soda','radio'].includes(b.kind)&&!outfit.heldKit()&&!duty()){
       patch(b);return true
    }
    return false
 }
 function nudge(){
    if(!active())return null;
    const s=G.shift,c=s.care;
    if(c)return ['补',c.by+'在补'+c.b.name+'　'+Math.round(c.value*100)+'%',c.wait?'太晃了，稳住货，车速放到 35 以下':'保持平稳　·　扶住货补得更快','#62ebce'];
    if(s.until>t)return ['单',s.advice,'','#ffe187'];
    const urgent=weatherFront.nudge(s)||nightContract.nudge(s);
    if(urgent)return urgent;
    const b=point()?.bill;
    if(b&&!loss(b)&&b.torn)return ['补',b.name+'　包装 '+b.quality+'%','Tab → 货单　余 '+s.rolls+' 卷胶带','#ffb36b'];
    return null
 }
 function sign(items){
    const s=G.shift;if(!s)return null;
    const a=percent(s,true),discounts=types.map(()=>0),reviews=[];
    let lostCost=0;
    for(const b of s.records){
       if(b.returned)continue;
       const missing=loss(b)||(!onLoadBed(b.o)?'不在车上':'');
       const damage=missing||G.relief?0:Math.round((100-b.quality)*payout(b.k)*.0045);
       if(missing)lostCost+=b.paid;
       discounts[b.k]+=damage;
       const score=missing?1:Math.max(1,Math.ceil(quality(b)/20));
       const line=missing?(missing==='喝掉了'?'我买的是汽水，你送的是瓶子的回忆。':'平台说到了。麻烦问一下，到了哪儿？'):
         b.o.bruised?'三颗金桔变成了 '+(3-b.o.bruised)+' 颗，你们车上也过秋天？':
         b.patched?'胶带绕得像礼物。看在你们补过的份上，签了。':
         b.quality<65?'说好送个方盒子，怎么到手是颗球？':
         b.torn?'箱角有牙印？先说好，我家狗今天没出门。':
         ({soda:'一口气都没跑。开盖那下，把猫吓飞了。',box:'十箱汉堡一箱没少。我是一个人吃的，别问。',melon:'瓜没熟，车技倒是挺熟。',vase:'瓶口没缺，跟老照片里一个样。',plant:'树到家了，金桔也都在。',radio:'旋钮正好停在爷爷爱听的那台。'})[b.kind];
       const last=missing&&b.o.handler?b.o.handler:b.last;
       const detail=[missing||'',last?(missing?'最后经手 ':'碰撞时经手 ')+last:'',b.repairedBy?b.repairedBy+'补封':'',damage?'折价 ¥'+damage:''].filter(Boolean).join('　·　');
       reviews.push({label:b.id+' 号 '+b.name,score,line,damage,missing,by:last,detail})
    }
    const premium=items.some(Boolean)&&!G.relief?Math.round(25*(a/100)**2):0;
    const reward=nightContract.settle(s,reviews);
    s.result=reward;
    reviews.sort((a,b)=>a.score-b.score);
    const discount=discounts.reduce((a,b)=>a+b,0);
    return {percent:a,discounts,discount,lostCost,premium,reviews,patched:s.patched,reward,plan:s.plan.name}
 }
 function remember(r){
   if(!r||trial)return;
   const a=Array.isArray(meta.mail)?meta.mail:[];
   const record={leg:meta.leg,plan:r.plan,percent:r.percent,net:receipt.net,reviews:r.reviews.slice(0,12)};
   meta.mail=[record,...a].slice(0,6);
   if(typeof shiftDesk!=='undefined')shiftDesk.after(r)
 }
 function comments(list){
    const clean=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    return list.map(m=>{
      const n=clamp(Number(m.score)||1,1,5);
      return '<div class="customerLine"><strong>'+clean(m.label)+' <i>'+'★'.repeat(n)+'☆'.repeat(5-n)+'</i></strong><span>'+clean(m.line)+'</span>'+(m.detail?'<small>'+clean(m.detail)+'</small>':'')+'</div>'
    }).join('')
 }
 function resultRow(r){
    if(!r.review)return '';
    const v=r.review.reward;
    return (v.rows.length?'<div class="wayEarnings"><b>'+r.review.plan+'　'+sig(v.net)+'</b><small>'+v.rows.join('　/　')+'</small></div>':'')+
      (r.review.reviews.length?'<details class="wayStories"><summary>收件人留言　'+r.review.reviews.length+'　·　'+r.review.reviews[0].line+'</summary>'+comments(r.review.reviews)+'</details>':'')
 }
 function receiptHtml(r){
    const a=r.review;
    if(!a)return '<div class="row">无碰撞 +'+r.bonus+'　急件 +'+r.rush+'<b>'+r.elapsed+' / '+r.limit+' 秒</b></div>';
    return '<div class="row">无碰撞 +'+r.bonus+'　'+(a.percent==null?'无货':('成色 '+a.percent+'%　小费 +'+a.premium))+'<b>'+r.elapsed+' 秒</b></div>'+
       (a.discount?'<small>包装折价 ¥'+a.discount+' 已从售货款减去。'+(a.patched?'补封 '+a.patched+' 件。':'')+'</small>':'')+resultRow(r)
 }
 function view(){
    if(active()){shiftArt.draw(G.shift);weatherFront.draw(G.shift);nightContract.draw(G.shift)}
    else {shiftArt.hide();weatherFront.hide();nightContract.hide()}
 }
 function hud(){
    if(G.bazaar?.yardJob)courtyard.hud(G.bazaar);
    else courtyard.hideHud();
    dropRing.hud()
 }
 function close(){shiftArt.hide();weatherFront.hide();nightContract.hide();dropRing.clear();courtyard.clear()}
 return {start,attach,active,locked,knock,patch,step,view,close,sign,receipt:receiptHtml,remember,comments,announce,actions,page,use,key,badge,nudge,hud,percent}
})();
