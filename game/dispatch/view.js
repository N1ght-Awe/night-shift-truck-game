function nightPaper({state,pref,target,underHand,kind,suspicious,looseBird,last}){
 const tape=()=>state()?.tape??0;
 function counter(){return '<b class="gold">封箱胶 × '+tape()+'</b>'}
 const toggle=(go,label,on)=>btn(go,label,'ncPick'+(on?' selected':''));
 const line=(i,txt)=>'<div class="ncLine"><span>'+i+'</span>'+txt+'</div>';
 const brand=()=>'<div class="ncBrand">'+winged+' 夜路快递　/　货站委托</div>';
 const head=()=>'<div class="ncOpts">'+rideAlbum.button()+btn('help',icon('help')+' 玩法','minor')+btn('mute',icon(mute?'mute':'sound'),'minor')+'</div>';

 function ticket(){
   // 只在菜单里预览四个空箱子。正式货物由路单种子在发车时抽取。
   if(G.prevRisk!==pref.n||goods.length!==4||!goods.every(b=>b.check)){
     resetBodies([0,4,0]);G.prevRisk=pref.n;
     goods.forEach((o,i)=>{
       o.check={id:'ABCD'[i],contents:'toy',need:i<pref.n,opening:0,pressUntil:-10,quack:-10,flag:false};
       duckArt.make(o)
     })
   }
   const control=(n,label)=>toggle(['audit-clear','audit-risk','audit-two'][n],label,n===pref.n);
   const s=pref.n;
   return `<section class="card manifest dispatchCard">
    <div class="row eyebrow"><span>${winged} 货站委托　№ ${pad(meta.leg+1)}</span> ${money(meta.cash)}</div>
    <h2>${G.from} ${icon('arrow')} ${G.to}</h2>
    <div class="row opts">${btn("reroll","↻ "+(G.cliff?"悬崖山道":G.leg%4===0?"山城岔路":"山城公路")+" · "+G.total+" m","minor")}${btn("duo",coop?"双人同屏":"单人换座","minor")}${btn("manual",manualStart?"手动挡":"自动挡","minor")}</div>
    <div class="tabs">${btn('buy',needsParcel()?'免费代送':'货站进货')+btn('charter','黄签委托','active')+btn('gear','道具店')+btn('shop','车辆改装')}</div>
    <div class="parcelLabel">
       <svg viewBox="0 0 104 87" aria-hidden="true"><path d="m11 47 42-20 44 20v26L54 86 11 73Z" fill="#b87541"/><circle cx="55" cy="29" r="26" fill="#ffb92b"/><path d="M34 29H21Q7 30 16 37Q28 44 43 36Z" fill="#ed6827"/><circle cx="48" cy="21" r="5" fill="#132938"/><circle cx="49" cy="20" r="1.65" fill="white"/><path d="m10 47 45 11v28L10 73Z" fill="#e6a25c"/><path d="m55 58 42-11 7 10-43 12ZM10 47 0 56l44 11 11-9Z" fill="#ffd191"/><rect x="22" y="64" width="16" height="9" fill="#fffadd"/></svg>
       <div><strong>谁在箱里嘎？</strong><small>货站备好四箱，接单无需垫钱</small></div><b>封箱胶 × 1</b>
    </div>
    <div class="ncGroup ncTriple">${control(0,'全免验')+control(1,'1 箱黄签')+control(2,'2 箱黄签')}</div>
    <article class="dispatchPrices">
      <div><span>蓝签免验　${4-s} 箱</span><b>每箱 ¥18</b></div>
      ${s?'<div><span>黄签　'+s+' 箱</span><b>正常 ¥32　特运 ¥42</b></div><small>黄签也可能正常。2 号读单，3 号试响，4 号称重，5 号照箱。按 X 改派异常件。漏报得 ¥8，误报得 ¥9，未补封少 ¥8。</small>':'<div><span>四箱送齐</span><b>合计 ¥72</b></div><small>这批已由货站验完。照路书选道，遇坑放慢，别把货颠出去。</small>'}
    </article>
    <div class="row dispatchCount"><span>全程 ${G.total} 米　·　${s?'半程线 '+(G.total/2)+' 米':'不用验货'}</span><b>最高运费 ¥${72+s*24}</b></div>
    ${btn('audit-go',icon('van')+' 接委托 · 去'+G.to+icon('arrow'),'primary')}
    <div class="tiny">${s?'查实异常可按住 T 退件，线前免罚，过线扣 ¥12。':'只承运这四箱，其他选货不会扣款。'}<br>按 P 看操作　·　签收后入账，可改装车辆</div>
    </section>${routeStamp()}`
 }

 function outcome(){
   const r=last(),normal=r.entries.filter(a=>!a.need),show=r.entries.filter(a=>a.need||!r.n&&a.id==='A');
   return `<section class="ncResult">
    ${brand()}<div class="ncHeadline"><h2>${r.to}签收</h2><strong>${r.total<0?'−¥'+(-r.total):'+¥'+r.total}</strong></div>
    <p>${r.verified?'普通免验单':'黄签 '+r.n+' 箱'}　·　${r.entries.filter(a=>a.returned).length?'按单送达 '+r.entries.filter(a=>a.correct).length+' 箱　退件 '+r.entries.filter(a=>a.returned).length+' 箱':r.entries.filter(a=>a.correct).length+' / 4 箱分流正确'}　·　${r.distance} m　·　${r.elapsed} 秒 </p>
    <p class="ncSummary">蓝签送到 ${normal.filter(a=>a.paid>0).length} / ${normal.length} 箱，共 ¥${normal.reduce((n,a)=>a.paid+n,0)}${r.n?'　·　黄签明细':'　·　节选一条买家评价'}</p><div class="reviews">${show.map(a=>`<article>
       <header><b>${a.id} 号　${a.kind}</b><span>${a.paid<0?'−¥'+(-a.paid):'¥'+a.paid}</span></header>
       <p class="ncBill">${a.title}　${a.due<0?'−¥'+(-a.due):'¥'+a.due}${a.cost?' − 拆封 ¥8':''}</p>
       <p class="ncWho">${a.attribution}</p>
       <section><b>${a.buyer}</b><span>${a.returned?'退件记录':'★'.repeat(a.stars)+'☆'.repeat(5-a.stars)}</span></section>
       <p class="ncQuote">“${a.quote}”</p>
     </article>`).join('')}</div>
     ${moneyStrip(G.before,G.supply?.spent,r.total,meta.cash)}<div class="dcSum"><span>本趟运费 ¥${r.service}${r.relay?'　协作 +¥'+r.relay:''}${r.waiver?'　减免 ¥'+r.waiver:''}</span><b>余额 ¥${meta.cash}</b></div>
     ${r.highlights.length?'<div class="dcHls">'+r.highlights.map(e=>Math.floor(e.t)+' 秒　'+e.msg).join('<br>')+'</div>':''}
     <div class="ncActions">${btn('start','下一趟 · 去货站'+icon('arrow'),'ncStart')}</div>
     <small>${r.trail?r.trail+'。':''}${canSave?'本次进度已保存。':'浏览器不支持存档，进度只在当前页面有效。'}</small>
    </section>`
 }
 function menu(){
   document.body.className='nc dsReceipt';
   $('menu').innerHTML=outcome()+head()
 }
 function help(){
   $('modal').hidden=false;
   $('modal').innerHTML=`<section class="ncHelp">
    <h2>${mode==='drive'?'验货暂停':'车队验货须知'} ${rideAlbum.button()}</h2>
    <p>可在出发前验，也可以边开边查。蓝签直接送，只看黄签。每批标重看副驾原单。同重也可能装了活鸭，玩具捏下就响，松手即停。头像下亮黄灯表示队友正在操作。</p>
    ${line('1 司机','↑ 给油，← → 转向，空格刹车。开到黄线内停稳，按 Enter 签收。手动挡按 I 点火、G 选挡、Y 松手刹。')}
    ${line('2 副驾','F 读货签。帮队友对照重量和声音，还要留意前面的坑。')}
    ${line('3 押货','R 换目标，E 拿起，轻按 F 试响。按住 F 会撕封查货。已拆的箱子按住 E 补封，Q 放下。')}
    ${line('4 救援','对准黄签箱或拿在手里，按住 F 称重。猛转弯时让司机稳一下。')}
    ${line('5 瞭望','对准黄签箱或拿在手里，按住 F 照轮廓。看影子会不会自己动。')}
    ${line('一起定','准星对箱子按 X 贴特运签，再按撤回。拿在手上也能贴。未补封少收 ¥8。')}
    ${line('过半程','查实后按住 T 退件，按下瞬间记里程。到本趟 '+(G.total/2)+' 米之前免罚，过线后退件或遗失该异常箱扣 ¥12，倒车无效。退回不结运费，不再扣封签费。')}
    ${line('救场','铸铁鸭拖偏方向时降到 21 km/h。活鸭抢喇叭时让司机放慢，押货员空手按 R 找蓝签箱，再按 F 捏响玩具。')}
    <p>单人 1–5 换人。双人左屏开车，右屏用鼠标和 2–5 验货。按 Tab 拿道具。未锁定鼠标时按住中键拖动转头。P 暂停。</p>
    <div class="ncActions">${mode==='drive'?btn('audit-return','返回货站','ncChoice')+btn('audit-retry','同单重试','ncChoice'):''}${btn('back','知道了','ncStart')}</div>
   </section>`
 }

 function notes(o){
   const a=o.check;
   if(a.refund)return a.refund.late?'退件 −¥12':'线前已退 · 免罚';if(o.dead)return '丢失';
   if(!a.need)return '蓝签免查';
   if(a.event&&a.contents==='live')return (a.recalled?'活鸭已哄回':'鸭子在驾驶室')+(a.sealed?' · 封条完好':a.opened?' · 已拆封':'');
   if(a.event&&!a.opened)return '超重摆件';
   if(a.opened)return kind(a)+(a.sealed?' · 已补封':' · 已拆封');
   const seen=[a.measured?a.kg+' kg':'',a.sensed,a.shadow].filter(Boolean);
   return seen.length?seen.join(' / '):'待查验'
 }
 function pace(){
   const s=state(),r=underHand()?.check;if(!s||s.quick)return '';
   const duck=looseBird(s),tape=r?.opened&&!r.sealed&&s.tape;
   if(!duck&&!tape)return '';
   const slow=Math.round(G.speed*3.6)<=21,action=duck?'哄鸭':'补封';
   return '<div class="ncPace '+(slow?'safe':'')+'">'+(slow?'✓ 可以'+action:action+' ≤ 21 km/h')+'</div>'
 }
 function hud(){
   const s=state();if(!s)return;
   const o=target(),g=underHand(),a=o?.check,loose=crew.some(c=>c.air&&c.loose);
   const el=$('evidence'),list=$('ledger');
   const urgent=loose||G.gate||G.fall||G.edge.level||crew[seat].walking||G.actionWheel||G.act;
   const face=seat===0&&!duo,driver=face||duo;
   const isReading=seat===1&&!crew[seat].walking;
   $('play').classList.toggle('hasLedger',!urgent);
   el.hidden=!!urgent;list.hidden=!!urgent||isReading||face&&G.total-G.s<=30&&!foundAtFront();
   function foundAtFront(){return s.boxes.some(b=>!b.dead&&suspicious(b))}
   if(urgent)return;
   change('feed','');change('order','');
   const off=s.quick?'试手 · 回车试签':inBay()?(G.speed>.05?'按空格刹停':'回车签收'):G.to;
   if(s.quick){change('route','<b>'+icon('box')+' 货站试手</b>　<strong>回车试签</strong>');change('dashboard','<span>已驻车</span>')}
   let title=seat===0?'驾驶席':whoTitle(),text='',hint='',accent='';
   const h=s.touch||s.scan,bird=looseBird(s),found=s.boxes.find(o=>!o.dead&&suspicious(o));
   const doing=seat===3?'称重':seat===4?'照箱':'';
   if(h&&!h.done){
     const time=h.period||.59,part=Math.floor(clamp((t-h.at)/time,0,1)*100);
     title=h.o.check.id+' 箱 · '+(h.kind==='return'?(h.late?'确认退件 −¥12':'申请已记时，继续按住免罚退件'):h.kind==='tape'?'压紧胶带':h.kind==='tear'?'松开试响，继续按会拆封':h.by===3?'称重中':'照箱中');
     text='<div class="ncProgress"><i style="width:'+part+'%"></i></div>';
   }else if(bird&&seat>0&&a&&!a.need){
     const ok=Math.round(G.speed*3.6)<=21;
     title=ok?'速度合适，按 F 哄鸭回来':'车太快，喊司机慢一点';
     text=ok?'捏响蓝签箱里的玩具鸭':'低于或等于 21 km/h 就能按 F';
     hint='现在 '+Math.round(G.speed*3.6)+' km/h';accent=ok?'normal':'amber'
   }else if(g&&a.opened&&!a.sealed&&s.tape&&!s.quick&&!bird){
     const ok=Math.round(G.speed*3.6)<=21;
     title=a.id+' 箱 · '+kind(a)+' · 已拆封';
     text=ok?'车速可以了，按住 E 补封':'请司机慢到 21 km/h 以内再补封';
     hint='Q 放下　·　X 改派　·　不补封少 ¥8';accent=ok?'normal':'amber'
   }else if(s.caption?.until>t&&!bird){title=s.caption.line;accent=s.caption.theme;text=bird?(seat===0?'按 3 找押货员，按 R 找蓝签箱，F 捏响':a&&!a.need?'朝蓝签箱按 F 捏响玩具':'先放下手上货物，R 找蓝签，F 捏响'):s.caption.line.includes('申请于')?'本件不结运费，其他箱继续送。':g?(a.opened&&!a.sealed&&s.tape?'按住 E 补封　·　X 特运　·　Q 放下':s.verified?'Q 放下　·　R 看下一箱':'X 改派或撤回　·　Q 放下'):s.n===1?'R 找黄签　·　2 读货签':s.verified?'直接送到站':'R 换黄签　·　2 读货签'}
   else if(bird&&(seat===0||!a?.need||!g&&!s.lureUntil&&seat===2)){
     title=bird.o.check.sealed?'活鸭钻出箱缝抢喇叭，封条还在！':'活鸭抢喇叭！把它哄回来';text=seat===0?'空格降到 21 km/h，叫 3 号捏响蓝签箱':g?.check.need?'Q 先放下，再按 R 找蓝签箱':a&&!a.need?'朝蓝签箱按 F，捏响里面的玩具':'空手按 R 找蓝签箱，F 捏响玩具';hint='也可按住 T 退件　−¥12';accent='amber'
   }else if(a&&!a.need&&seat!==0){title=a.id+' 号蓝签箱　已验货';text=s.verified?'整车免验，放心送去签收。':'这箱直接送。按 R 找黄签。';hint=g?'Q 放下':s.quick?'回车试签':'1 回驾驶席　·　到站签收'}
   else if(g){
     title=a.id+' 号箱　'+(a.flag?'特运':'普通')+'　'+notes(o);
     text=doing?'按住 F '+doing+'　·　换 3 号试响或拆封':a.opened?(!a.sealed&&s.tape?'按住 E 补封，保住 ¥8':'看准了按 X 改派或撤回'):(s.verified?'轻按 F 听响':'轻按 F 听响　/　长按 F 拆封');
     hint='Q 放下　'+(s.verified?'':' X 特运标记')+(a.opened&&!a.sealed&&s.tape?'　按住 E 补封':'')
   }else if(face){
     title=s.quick?'车已停好，去后排看看':Math.abs(s.massShift)>.018?'车身偏'+(s.massShift<0?'右':'左')+'，后排看看哪箱重！':'开稳点，别把箱子甩出去';
     text=s.quick?'3 试响　4 称重　5 照箱':'↑ 给油　← → 转向　空格刹车';hint='3 查货　2 看货签'
   }else if(isReading){
     title='原单　洗澡响鸭　'+s.spec+' kg / 箱';text='捏下就响，松手即停。F 报出本批标重。';hint='3 试响　4 称重　5 照箱'
   }else{
     title=a?a.id+' 号响鸭箱　'+(a.flag?'已改特运':'普通配送'):'准星对准黄签';
     text=!a?s.verified?'这趟免查，可以直接送。':'按 R 快速找黄签':seat===3?'按住 F 称重，对照副驾货签':seat===4?'按住 F 照箱，看影子会不会动':'E 拿起试响　·　2 读货签';
     hint=(s.n===1?'R 找黄签　':'R 换黄签　')+(s.verified?'':'X 改派或撤回')
   }
   const returning=h?.kind==='return'?h:null,remaining=s.boxes.filter(b=>!b.dead&&b.check.need);
   const timeTip=s.quick||s.verified||!remaining.length?'':returning?returning.o.check.id+' 箱申请 '+(Math.floor(returning.km*10)/10)+' m · '+(returning.late?'违约 −¥12':'免罚锁定'):s.past?'已过半程　退件 −¥12':'距半程线 '+Math.max(1,Math.ceil(s.mid-G.s))+' m　查实免罚退';
   const showReturn=!returning&&found&&(suspicious(o)||seat===0||s.n===1),retObj=showReturn?(suspicious(o)?a:found.check):null;
   change('ledger',`<div class="ncLedgerHead">${s.bill?'货签 '+s.spec+' kg / 箱':'蓝签免查 '+s.boxes.filter(b=>!b.check.need&&!b.dead).length+' 箱'} <span>${s.verified?'直接送':'黄签 '+s.n+' 箱'}</span></div>`+
      s.boxes.filter(b=>b.check.need).map(b=>`<div class="ncBoxLine ${b===o?'inside':''}"><b>${b.check.id}</b><span>${notes(b)}</span><i class="${b.check.flag?'reRoute':''}">${b.dead?'—':b.check.flag?'特运':'普通'}</i></div>`).join('')+(timeTip?'<div class="ncMid '+(s.past&&!(returning&&!returning.late)?'past':'')+'">'+timeTip+'</div>':'')+(showReturn?'<div class="ncBack">按住 T 退 '+retObj.id+' 箱'+(s.quick?'　免罚':'')+'　·　'+(retObj.flag?'已标特运':seat===0?'3 号 X 改派':'X 改派特运')+'</div>':''));
   change('evidence',`<div class="ncEvidence ${accent}"><b>${title}</b><div>${text}</div>${hint?'<small>'+hint+'</small>':''}</div>`);
   change('action','<b style="color:'+css(seat)+'">'+names[seat]+'</b> '+roles[seat]+'　'+(s.quick?'试手':off));
   if(!G.edge.stuck&&!G.invite&&(!bayHint()||s.quick)&&!(G.radio?.until>t))change('prompt','');
   if(!s.quick&&bayHint()&&driver)change('prompt',bayHint());
   if(s.quick)change('prompt','');
   change('controls',(duo?'左屏 ↑ 驾驶　·　右屏 ':'1 驾驶　')+'2 货签　3 试响　4 称重　5 照箱　'+(s.quick?'回车试签':'停车签收')+'　Tab 道具')
 }
 function whoTitle(){return roles[seat]+' · '+names[seat]}
 return {menu,ticket,help,hud,counter,pace}
}
