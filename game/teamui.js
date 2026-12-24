function crewOrder(){
 const w=G.team;
 if(!w||practice||G.fall||G.gate&&!duo||crew[seat].loose||crew[seat].walking||G.edge.level||crew.some(c=>c.air&&c.loose))return null;
 const transfer=transferOrder(),todo=teamJob(),load=rigJob(),bill=teamTicket(),pin=G.spot.target?.j;
 let j=load||todo||transfer||bill||pin,st;
 if(seat===0){
    if(G.reverse||G.s>G.total-30)return null;
    if(!alive().length&&G.lost.length)return {title:'货已全损 · 仍可签收',text:'继续开往'+G.to+'，或 P 同路重试',fine:'没有剩余货物，本趟无运费'};
    if(w.request){st={title:w.request.by+'请你稳车',text:'减至 20 km/h 以下 · 空格刹车'}}
    else if(load)st={title:sortBayWord(load.side)+'待加固',text:'4 救援挂扣 · 转弯慢一点'};
    else if(todo)st={title:teamLabel(todo),text:'3 入栏 → 4 绑货 · 急件加 8 秒'};
    else if(transfer)st={title:'临时单 · '+labels[transfer.kind],text:'5 照路旁信封，确认分拣栏'};
    else if(bill||pin)st={title:'途中分拣 · 第 '+j.id+' 单',text:'2 报单　5 照标　3 入栏　4 收带'};
    else return null
 }else if(duty()===1){
   const sent=w.sent?.until>t?w.sent.j:null;
   j=bill||sent||transfer||pin;const s=paceStatus();
   st={title:s.title,text:s.action,action:bill?'报单':'报弯',fine:bill?'B 报单 · '+teamLabel(bill):sent?'已报 '+pad(sent.id)+' 单 · '+(teamPending(sent)?'5 照标定栏':sent.read?'3 接货':'5 照标复核'):transfer?'临时单已报 · 5 照标定栏':s.text}
 }else if(duty()===2){
   j=todo||load||transfer||bill||pin;st=sortStatus();
   if(transfer&&!todo&&!load)st={title:labels[transfer.kind]+' · 临时单',text:'Q 请瞭望照标 · 过牌后可补分'};
   st.fine=hands.some(h=>h?.o&&types.includes(h.o.kind))&&G.speed>5.5?'T 喊司机刹到 20 以内':G.shield?'货网保护 '+Math.ceil(G.shield)+' 秒':cargoBook()
 }else if(duty()===3){
   st=rigStatus();j=w.rig?.j||rigPick()?.j||load||todo||transfer||bill||pin;
   if(w.rig?.j&&G.speed>5.5)st.fine='Q 喊司机刹到 20 以内';
   else if(load&&!w.rig&&rigPick()?.o?.kind==='crew')st.fine='R 转向'+sortBayWord(load.side)+'待绑货';
   else if(!load&&rigRisk()&&!w.rig)st.fine='副驾报坑 · '+names[rigRisk().i]+'一侧当心';
   else if(!load&&todo&&!w.rig)st.fine='等押货交接 · '+teamLabel(todo)
 }else{
   j=G.spot.hold>0?G.spot.last?.j:pin||bill||todo;st=spotStatus()
 }
 if(duty()===3&&!w.rig&&!load&&w.sealed?.until>t&&!rigPick()){
   const done=w.sealed.j;j=done;
   st={title:sortBayWord(done.side)+'锁紧 · +8 秒',text:duo?'可以开车了 · 2 看路书':'按 1 回驾驶位继续开',fine:'绿带护货 · 瞄准队友可系保险'}
 }
 if(!w.jobs.some(a=>!a.skip)&&!load&&duty()===2)st={title:'暂无货物',text:'留意同伴 · 遇险按 R 找人',action:'看车尾'};
 if(!w.jobs.some(teamOpen)&&duty()===2&&alive().length&&(!thief||thief.dead))st={title:'分拣已结束',text:'留意车尾 · 护送剩余货物',fine:cargoBook(),action:'看车尾'};
 if(duty()===4&&j&&G.spot?.hold>0&&j.read&&!j.packed)st.fine=load?'4 有待绑货，先锁紧':'按 3 抓货，绿色亮起松手';
 if(duty()===4&&G.spot?.on&&pin&&G.spot.hold<=0&&!pin.read)st.fine='照稳半秒验标 · 货留车上';
 const back=load||todo;
 if((duty()===1||duty()===4)&&back&&(!j||back.id!==j.id))st.other='车尾 '+pad(back.id)+' 单 · '+(load?'4 待锁紧':'3 待入栏');
 if(back&&duty()===2&&j===todo&&!todo.read&&!todo.passed&&!hands.some(Boolean))st.fine='可直接分拣 · 5 验标多 ¥3';
 if(duty()===1&&j&&!j.announced&&!bill)st.fine='Q 报弯 · J / K / L 报路';
 if(duty()===2&&load&&!todo&&(!thief||thief.dead))st.fine='绑好可防偷 · 急件加 8 秒';
 if(duty()===2&&G.spot.hold>0&&G.spot.last?.j&&todo&&G.spot.last.j.id>todo.id)st.other='已验 '+pad(G.spot.last.j.id)+' 单 · 先做 '+pad(todo.id)+' 单';
 if(seat===0&&j?.id===1&&!load&&!todo&&!transfer&&!G.team.request)st.fine='信封只照灯 · 在'+G.to+'黄线交货';
 if(duo&&duty()===3&&w.rig?.j&&G.speed>5.5)st.fine='Q 请司机减速 · 不用停车';
 if(seat&&hands.some(h=>h?.o&&types.includes(h.o.kind)&&!h.buckle)){
   if(st.fine?.includes('Q '))st.fine='Q 丢下 · T 喊话';
   if(st.text?.startsWith('Q '))st.text='请瞭望照标 · 过牌后可补分';
   if(G.speed>5.5)st.fine='T 喊司机刹到 20 以内'
 }
 st.j=j;return st
}
function shiftCard(s){
 if(!s)return '';
 const j=s.j,a=s.gauge,earn=teamEarned();
 const stripe=(j?['报单','验标','入栏','锁紧'].map((n,i)=>'<span class="'+([j.announced,j.read,!!j.staged,j.packed][i]?'yes':duty()===[1,4,2,3][i]?'now':'')+'">'+[2,5,3,4][i]+' '+n+'</span>').join(''):'');
 const progress=a?'<div class="tension"><i style="left:'+100*(a.goal-a.margin)+'%;width:'+200*a.margin+'%"></i><b style="left:'+Math.round(100*a.load)+'%"></b></div>':s.progress!=null?'<div class="proof"><i style="width:'+Math.round(100*s.progress)+'%"></i></div>':'';
 return '<section class="slip" style="--c:'+css(seat)+'"><header><span>'+icon(duty()===1?'map':duty()===2?'box':duty()===3?'hand':duty()===4?'lamp':'van')+' '+(j?(duty()===1?'路书 ':duty()===4?'邮标 ':duty()===3||duty()===2?'车斗 ':'分拣单 ')+pad(j.id):roles[seat]+'值班')+'</span><strong>待结 ¥'+earn+'</strong></header><article><b>'+s.title+'</b><p>'+s.text+'</p>'+progress+(s.fine?'<em>'+s.fine+'</em>':'')+(s.other?'<small>'+s.other+'</small>':'')+'</article>'+(stripe&&seat?'<footer>'+stripe+'</footer>':'')+'</section>'
}
function teamUI(){
 const s=crewOrder();
 change('order',shiftCard(s));
 const me=crew[seat],danger=crew.some(c=>c.air&&c.loose);
 let action=seat===0?(G.cd[0]>0?Math.ceil(G.cd[0])+' 秒':'鸣笛'):duty()===3&&(danger||hands[0]?.latched||hands[0]?.o?.mooring||G.edge.level)?hands[0]?.latched?'松绳':hands[0]?.o?.mooring?'松钩':danger?'抛救援绳':'挂地锚':s?.action;
 if(duty()===3&&G.edge.level&&G.speed>=2.5&&!danger&&!hands[0]?.o?.mooring)action=null;
 if(duty()===2&&action&&!['找货','入栏','看车尾'].includes(action))action=null;
 const changeTool=!practice&&seat>0&&!me.walking&&!me.loose&&!G.edge.level&&!danger;
 const toolHint=changeTool?' <span class="kit"><kbd>Tab</kbd> '+(G.team.kit?toolsTray.labels[duty()]:'借工具')+'</span>':'';
 change('action','<b style="color:'+css(seat)+'">'+names[seat]+'　</b>'+seatAction()+toolHint+(me.walking||me.loose||!action?'':' <kbd>'+(seat===0?'O':'B')+'</kbd> '+action))
}
function crewReceipt(r){
 const jobs=r.team?.jobs||[];
 if(!jobs.length&&!r.relay)return '';
 const ok=r.packOk;
 return '<div class="row crewBill"><span>报单 '+jobs.filter(j=>j.announced).length+'　验标 '+jobs.filter(j=>j.read).length+'　交接 '+ok+'/'+jobs.length+'　配合过坑 '+r.marks+'</span><b>协作 +'+r.relay+'</b></div>'
}
