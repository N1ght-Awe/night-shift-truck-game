const icons={
 van:'<path d="M3 15V6h11v9M14 9h4l3 4v3h-2M9 16h6M3 16H2"/><circle cx="6" cy="16" r="2.3"/><circle cx="17" cy="16" r="2.3"/>',
 box:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5v4"/>',
 soda:'<path d="M10 3h4v5l3 5v7q0 1-2 1H9q-2 0-2-1v-7l3-5ZM7 13h10M7 17h10M9 3h6"/>',
 melon:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
 coin:'<circle cx="12" cy="12" r="9"/><path d="m9 8 3 4 3-4m-3 4v5M9 12h6m-6 3h6"/>',
 wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M3 10l7 2m4 0 7-2m-9 4v7"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 lamp:'<path d="M5 17q-6-5 0-10h5v10zm9-9 7-3m-7 7h8m-8 4 7 3"/>',
 arrow:'<path d="M3 12h17m-6-7 7 7-7 7"/>',
 shop:'<path d="m2 10 3-6h14l3 6q-3 4-6 0-4 4-8 0-3 4-6 0zm2 3v7h16v-7m-11 7v-5h5v5"/>',
 hand:'<path d="M7 13V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12 5l-5-6q0-4 5-1z"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3v.2"/>',
 pin:'<path d="M19 10q0 4-7 12-7-8-7-12a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[n]}</svg>`;
const btn=(action,text,cls='')=>`<button class="${cls}" data-go="${action}">${text}</button>`,money=n=>`<b class="gold">${icon('coin')} ${n}</b>`,pad=n=>String(n).padStart(2,'0'),sig=n=>n>0?'+'+n:''+n;
const badge=()=>`<div class="brand">${icon('van')} 山 城 邮 运 <i></i> 夜班专线</div>`;
const change=(id,s)=>{let el=$(id);if(el._html!==s){el.innerHTML=s;el._html=s}};
function compactEvents(rows){
 const folded=[];
 for(const item of rows){
   const prev=folded.at(-1);
   if(prev&&prev.who===item.who&&prev.raw===item.msg&&Math.abs(item.t-prev.t)<1.45){
     prev.qty++;prev.msg=prev.raw+' ×'+prev.qty
   }else folded.push({...item,raw:item.msg,qty:1})
 }
 return folded
}
function showMenu(){
 document.body.className=mode;
 let menu='';
 let top=`<div class="topbar">${mode!=='home'?btn('home','‹　回到首页','minor'):''}${btn('help',icon('help')+' 怎么玩','minor')}${btn('mute',icon(mute?'mute':'sound'),'minor')}</div>`;
 if(mode==='home'){
 menu=homePage();
 }else if(mode==='market'){
 let buy=tab==='buy',relief=needsParcel(),fare=28+meta.leg%4*4;
 const routeTip=cart[0]>=3?'玻璃易碎 · 过坑减至 18 km/h，货到终点才交':'信封只照灯验标 · 货留车上，终点黄线内签收';
 let rows=types.map((ty,i)=>`<div class="item"><div class="symbol ${ty}">${cargoArt(i)}</div><div class="grow"><strong>${labels[ty]}</strong><small>${['可乐 · 易碎 12 kg','结实 · 34 kg','易滚 · 18 kg'][i]}</small></div><div class="price">¥${price(i)} <em>→</em> ${payout(i)}<small class="${payout(i)>price(i)?'mint':'coral'}">每件 ${sig(payout(i)-price(i))}</small></div><div class="step">${btn('dec'+i,'−')}<strong>${cart[i]}</strong>${btn('inc'+i,'+')}</div></div>`).join('');
 let extras=shop.map(([key,text,cost,desc],i)=>`<div class="item"><div class="symbol">${icon(['van','bolt','lamp','lamp'][i])}</div><div class="grow"><strong>${text}</strong><small>${desc}</small></div>${meta.up[key]?'<b class="mint">已安装</b>':btn('up'+i,'¥'+cost+' 安装','install')}</div>`).join('');
 if(relief)rows=`<div class="reliefSlip"><header><span>${cargoArt(1)}</span><div><small>货站代送　·　免垫资</small><b>给你备好了一件邮包</b></div><strong>¥0</strong></header><p>本站进货至少要 ¥${Math.min(...palettes[meta.leg%4])}，先接一趟代送。<br>邮包已装车，路边信封只需用灯照。</p><footer>${icon('pin')} 到${G.to}黄线内停稳，按 Enter <b>运费 +¥${fare}</b></footer></div>`;
 menu=`<section class="card manifest${relief?' loan':''}">
 <div class="row eyebrow"><span>${winged} 夜班发车单　№ ${pad(meta.leg+1)}</span> ${money(meta.cash)}</div>
 <h2>${G.from} ${icon('arrow')} ${G.to}</h2>
 <div class="row opts">${btn("reroll","↻ "+(G.cliff?"悬崖山道":G.leg%4===0?"上手公路":"山城公路")+" · "+G.total+" m","minor")}${btn("duo",coop?"双人同屏":"单人换座","minor")}${btn("manual",manualStart?"手动挡":"自动挡","minor")}</div>
 <div class="tabs">${btn('buy',relief?'免费代送':'货站进货',buy?'active':'')+btn('shop','车辆改装',!buy?'active':'')}</div>
 <div class="items">${buy?rows:extras}</div>
 <div class="loadBar">${Array.from({length:8},(_,i)=>i<(relief?1:count())?"<i class=fill></i>":"<i></i>").join("")}</div>
 ${relief?'<div class="row"><span>1/8 件　34 kg　垫付 ¥0</span><b class="mint">完好送达可领运费</b></div>':`<div class="row"><span>${count()}/8 件　${loadKg()} kg　进货 ¥${cost()}</span><span>完好货物差价 <b class="${cart.reduce((v,n,i)=>v+n*(payout(i)-price(i)),0)>=0?'mint':'coral'}">${sig(cart.reduce((v,n,i)=>v+n*(payout(i)-price(i)),0))}</b></span></div>`}
 ${btn('go',icon('van')+(count()?'确认进货，出发':relief?'免费代送 · 出发去'+G.to:'空车出发 · 无收入')+icon('arrow'),'primary')}
 <div class="tiny">${relief?'邮包丢失后仍可接代送单，无须重新开档':`运费 ¥${fare}　·　${G.limit} 秒内 +¥25　·　每单绑好加 8 秒<br><strong>${routeTip}</strong>`}</div>
 </section>${routeStamp()}`
 }else{
 let r=receipt,reliefNext=!trial&&meta.cash<Math.min(...palettes[meta.leg%4]);let costLost=r.relief?0:r.goods.reduce((sum,n,i)=>sum+(n-r.items[i])*palettes[r.leg%4][i],0);
 let priority=e=>/偷喝|拉回|爬了回来|赶走|重新着地|直达道|慢道|保险绳拦住|压紧/.test(e.msg)?3:/碎|偷走|掉下车|离了座位/.test(e.msg)?2:e.radio?0:1;
 let log=compactEvents(r.log.filter(x=>x.who>=0).sort((a,b)=>priority(b)-priority(a)||a.t-b.t));
 menu=`<section class="card result"><div class="row eyebrow"><span>${winged} 签收回执　№ ${pad(meta.leg)}</span> ${money(meta.cash)}</div>
 <h2>${r.to}到站 <span class="${r.net>=0?'mint':'coral'}">${sig(r.net)}</span></h2>
 <div class="sheet">${types.map((k,i)=>r.goods[i]?`<div class="row">${labels[k]}　${r.items[i]} / ${r.goods[i]} 件 <b>¥${r.prices[i]*r.items[i]}</b></div>`:'').join('')}
 <div class="row">货款 +${r.gross}　运费 +${r.fare}<b>进货 −${r.spent}</b></div>
 <div class="row">无碰撞 +${r.bonus}　急件 +${r.rush}${r.team?.grace?'（宽限 '+r.team.grace+' 秒）':''}<b>${r.elapsed} / ${r.limit} 秒</b></div>
 ${crewReceipt(r)}${r.consumed?'<div class="row">偷喝可乐 <b>减少交货 '+r.consumed+' 瓶</b></div>':''}<small>损失的进货成本 ¥${costLost} 已计入进货，不重复扣款。</small></div>
 <div class="row eyebrow">车上见闻${log.length>4?' ↓ 滚动查看':''}　·　救场 ${r.rescues} 次${r.autoRescues?" · 自动 "+r.autoRescues+" 次":""} <span>累计净额 ¥${meta.net}</span></div>
 <div class="log">${log.length?log.map(e=>`<div><i style="background:${css(e.who)}"></i>${e.msg}<small>${Math.floor(e.t)} 秒</small></div>`).join(''):'一路平稳，全员到站。'}</div>
 ${btn('start',(trial?'结束试驾 · 返回货站':reliefNext?'下一趟 · 领免费代送单':'下一趟 · 去货站')+icon('arrow'),'primary')}
 <div class="tiny">${trial?'试驾不影响正式进度':reliefNext?'余额不足也能发车 · 送达邮包可领 ¥'+(28+meta.leg%4*4)+' 运费':canSave?'进度已保存在当前浏览器':'当前浏览器限制存档，本次进度只在页面内保留'}</div></section>`
 }
 $('menu').innerHTML=menu+top
}
function pausePanel(){cabHelp()}
function toggleMute(){mute=!mute;props.mute(mute);if(mode!=='drive')showMenu();else note(mute?'已静音':'已恢复音效')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const a=b.dataset.go;audio('click');
 if(a==='start'){toMarket();return}
 if(a==='home'||a==='abandon'){meta=saved?JSON.parse(JSON.stringify(saved)):fresh();enterMenu('home');return}
 if(a==='practice'){startRun(true);return}
 if(a==='forkRun'){trial=true;meta=fresh();setupRoute();cart=[2,1,1];startRun(false);return}
 if(a==='trial'){trial=true;meta={...fresh(),leg:1,up:{lamp:true}};setupRoute();cart=[1,2,1];startRun(false);return}
 if(a==='go'){startRun();return}
 if(a==='retry'){retryRoute();return}
 if(a==='manual'){manualStart=!manualStart;showMenu();return}
 if(a==='duo'){coop=!coop;showMenu();return}
 if(a==='reroll'){setupRoute();showMenu();return}
 if(a==='help'){pausePanel();return}
 if(a==='back'){if(mode==='drive')pauseGame(false);else $('modal').hidden=true;return}
 if(a==='mute'){toggleMute();return}
 if(a==='shop'||a==='buy')tab=a;
 let i=+a.slice(-1);
 if(a.startsWith('inc')){
 if(count()>=8)return snack('车斗已满，最多装 8 件');
 if(cost()+price(i)>meta.cash)return snack('进货余额不足');
 cart[i]++;audio('buy');resetBodies(cart)
 }
 if(a.startsWith('dec')){cart[i]=Math.max(0,cart[i]-1);resetBodies(cart)}
 if(a.startsWith('up')){
 let [k,title,p]=shop[i];if(meta.up[k])return;
 if(meta.cash<cost()+p)return snack('余额不足，已预留选购的货款');
 meta.cash-=p;meta.up[k]=true;if(needsParcel())resetBodies(manifestPreview());persist();audio('cash');snack(title+' 已安装')
 }
 showMenu()
});
function hud(){
 radioHud();dangerHud();dashUI();dockBar();
 let live=alive().filter(onLoadBed),me=crew[seat],p=nextPit(),heldBy=hands.find(h=>h?.o),left=Math.ceil(G.s>G.total+7?G.s-G.total-7:G.total-G.s);
 change('route',practice?`<b>${icon('hand')} 橡皮手练习</b><small>场内免费　·　Tab 去货站</small>`:`<div class="row"><b>${icon('pin')} ${G.to}</b>${G.runTime<G.limit?'<span class="rush">急件 '+Math.ceil(G.limit-G.runTime)+' s</span>':''}<strong>${G.s>G.total+7?"过站 ":""}${inBay()?0:left} m</strong></div><div class="track"><i style="width:${clamp(100*G.s/G.total,0,100)}%"></i>${G.hazards.filter(h=>h.marked||h.pace).map(h=>`<u style="left:${h.s/G.total*100}%"></u>`).join('')}</div>`);
 change('account',money(meta.cash)+`<b>${icon('box')} ${live.length} / ${practice?3:G.goods.reduce((a,b)=>a+b,0)}</b><kbd>P</kbd> 暂停`);
 change('dashboard',`<div><strong>${Math.round(G.speed*3.6)}</strong> km/h</div><span>${practice?'驻车练习':G.drift?'甩尾中':G.braking&&keys.Space?'制动':gearName()} ${G.high?'· 远光':''}</span>`);
 change('crew',crewStrip());
 teamUI();
 let target=heldBy?.o||focus;
 $('scope').className=target?'hot':'';
 workFocus(target,heldBy,target?`${heldBy?(hands[0]===heldBy?'左手':'右手')+' · ':''}${label(target)}${heldBy?.gripLabel||target.point?.label||""}${heldBy?'　'+heldBy.len.toFixed(1)+' m':''}`:'');
 change('feed',compactEvents(feed.filter(f=>t-f.t<4.8)).map(f=>`<div>${f.msg}</div>`).join(''));
 change('controls',actionCue.keysBar());
 let hint=promptT>0?promptText:'';
 let danger=crew.find(c=>c.loose&&c.air);
 if(me.walking){hint="生命 "+G.hp+" · "+(reachableSeat(me)>=0?seatAction():(hint||G.wildHint))}
 else if(danger)hint=recoverHint(me,danger);
 else if(thief&&!thief.dead&&!practice)hint=hornHint();
 else if(thief&&!thief.dead&&seat!==2)hint=`车尾有贼！按 3 押货，${practice||meta.up.gun?'按 F 开枪':'抓住甩到车外'}`;
 else if(bayHint())hint=bayHint();
 
 else if(duo&&G.team?.request)hint=G.team.request.by+'请减速 · 刹到 20 km/h 以下';
 else if(!practice&&paceDriverHint()&&(duo||seat===0))hint=paceDriverHint();
 else if(!practice&&(duo||seat===0)&&!hint&&G.s>=14&&G.s<51&&G.team?.jobs.length&&alive().length&&!G.team.jobs[0].read)hint='路边信封用灯照 · 货送到'+G.to+'黄线内';
 else if(trial&&!G.started&&!G.drill&&!hint&&seat===0)hint=G.cliff?'↑ 试驾　T 练崖边脱困　H 同屏':'↑ 试驾　2 看路书　H 同屏练报路';
 else if(!practice&&!G.started&&!hint)hint=duo?'左屏 ↑ 开车　·　右屏 2–5 换岗':seat===0?'↑ 给油出发 · 停车按 E 离座':dispatchHint();
 if(G.fall||G.edge.level&&!danger&&!me.walking)hint='';
 if(rescueStatus()&&!G.fall)hint=rescueStatus();
 
 if(!practice&&!G.edge.level&&!danger&&!me.walking&&G.s>=G.total-17)hint=bayHint()||hint;
 if(G.edge.stuck&&!G.fall&&!G.edge.level&&!danger&&!me.walking)hint=(G.edge.stuck<0?'左侧顶住了':'右侧顶住了')+' · 往反方向打轮给油，或停稳按 Z 换向';
 if(!practice&&inControl()&&!danger&&!G.fall&&driveHint()&&(!inBay()||unready()||G.speed>.05))hint=driveHint();
 if(!danger&&G.team?.catchNotice?.until>t&&!G.edge.level&&!G.fall)hint=G.team.catchNotice.msg;
 if(!danger&&dispatchHint()&&(!hint||G.team.driveTip>t))hint=dispatchHint();
 if(G.invite&&crewActions.validInvite())hint=names[G.invite.from]+'想和你击掌 · 司机按 Enter 接掌';
 if(!practice&&!duo&&seat!==0&&!me.walking&&!danger&&!G.edge.level&&t-G.team.coastAt<2.4&&(!hint||hint.includes('接手'))&&dispatchHint())hint=dispatchHint();
 if(duo&&me.walking&&!danger)hint=G.speed>.05?(reachableSeat(me)===0?'同伴想换司机 · 请先停车':''):'';
 if(practice&&(danger||G.courier?.state==='offer'||me.loose))hint='';
 if(G.gate||G.fall)hint='';
 change('prompt',hint);
 change('guide',actionCue.drill());
 change('map',!practice&&duty()===1&&!me.walking?routeBook():'');
 banter.paintUI();toolsTray.hud();$('flash').style.opacity=flashTime*2.4;
}
