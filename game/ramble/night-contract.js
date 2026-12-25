// 各种委托都使用本趟真实货物，是否送达仍看货物签收时的位置。途中不发钱，最后统一对账。
const nightContract=(()=>{
 const A=shiftArt;
 let ticket=null,gate=null,band=null,unit=null,hiddenSlot=null,viewer=null;
 // 暗格位于车斗靠驾驶室的一段，所有八个原始货位都在框外。
 const cubby={x:0,z:.54,rx:.63,rz:.53};
 const delivered=b=>!!b&&!b.returned&&b.o.kind===b.kind&&onLoadBed(b.o)&&goods.includes(b.o);
 const available=b=>!!b&&!b.returned&&!b.o.dead&&b.o.kind===b.kind;
 const contract=()=>G.shift?.job;
 const active=()=>runSheet.active()&&!!contract();
 const tell=runSheet.announce;
 const who=(c)=>names.indexOf(c);
 function start(s){
    const code=s.plan.type,stock=s.records;
    if(!stock.length||G.relief){
       s.plan={...s.plan,type:0,name:G.relief?'代送邮包':'空车'};return
    }
    const n=(Math.imul(seedCode+517*G.leg,2246822519)>>>0);
    const b=stock[n%stock.length],odd=(n>>>11)%3;
    let at=Math.round(G.total*.58);
    if(G.travel){
       const near=G.miles.calls.flatMap(c=>[c.s,c.to]).concat(G.miles.pumps.map(q=>q.s),G.miles.boxes.map(q=>q.s),G.travel.stops.map(q=>q.s));
       for(let i=0;i<55;i++){
         const x=at+(i%2?-1:1)*Math.floor(i/2)*5;
         if(x<G.total*.46||x>G.total*.67||near.some(y=>Math.abs(x-y)<32)||G.miles.hills?.some(h=>h.lo-19<x&&h.hi+19>x))continue;
         at=x;break
       }
    }
    const ticketMass=massList[b.k];
    const j=s.job={code,b,peak:0,odd,checkAt:at,passed:false,credit:0,hunted:false,approved:false,retry:0,
       weight:ticketMass+(odd===1?23:0),ticketMass,area:[],scan:null,scans:{},triggered:false,
       notice:-9,chilled:100,assist:0,waves:[],report:'',dealt:0,decision:null,blink:0};
    if(code===1)b.extraKG=j.weight-j.ticketMass;
    if(code===3)j.waves=[.227,.72,.87].map(f=>G.total*f);
    if(code>0)event(s.plan.name+'　·　'+b.id+' 号 '+b.name+'　·　Tab → 货单');
    if(code===2)j.passSide=(n&256)?1:-1
 }
 function actions(s,command){
    const j=s.job;if(!j||!j.code||!available(j.b))return '';
    if(j.code===1&&!j.decision&&!j.scan){
       return command('shift-'+(!j.scans.weight?'weigh':!j.scans.light?'light':'view'),!j.scans.weight?'称黄签':!j.scans.light?'照黄签':'查看黄签','Tab → 货单作判断','quickGold')
    }
    if(j.code===2&&!j.passed)return command('shift-view','找暗格件','让它落在后斗紫框里','quickGold');
    if(j.code===4&&j.chilled<93)return command('shift-ice','拆一包冷媒','消耗一卷胶带重新密封','quickGold');
    if(j.code===3&&thief&&!thief.dead)return command('shift-thief','看车尾','瞄准抓贼，向车外甩','quickGold');
    return ''
 }
 function message(j){
    if(!available(j.b))return j.b.returned?'已提交退件。':'目标货物已经不在车上。';
    if(j.code===1){
       const weight=j.scans.weight,light=j.scans.light;
       return '标重 '+j.ticketMass+' kg　·　'+(weight?weight.by+'称得 '+weight.word:'还没称重')+'　·　'+
        (light?light.by+'看见'+light.word:'还没照箱')+'。'+(j.decision?j.report||'已决定继续运送。':j.peak<G.total*.5?'证实异常可免费退，过半程再退扣 ¥12。':'已过半程，退件扣 ¥12。')
    }
    if(j.code===2)return j.passed?j.report:'把标记货物拉进靠驾驶室的紫框并松手，或者停车放进保险箱。也可从'+(j.passSide<0?'左':'右')+'侧绿灯慢行申报。闯过红灯会招来追兵。';
    if(j.code===3)return '有味道的这件会引来绿耳。可以先绑好、手扶，也可以抱起收音机引走它。';
    return '剩余冷量 '+Math.ceil(j.chilled)+'%。灯线断开时制冷停摆。搭电能同时恢复车灯和制冷。冷量 ≥ 60% 多赚 ¥65。'
 }
 function page(s,cmd){
    const j=s.job,a=s.weather;
    if(!j)return '';
    let text='';
    if(j.code){
       let buttons='';
       if(j.code===1&&available(j.b)&&!j.decision){
          buttons=cmd('shift-weigh','称重','平稳时才读得准')+cmd('shift-light','照箱','看有无活物')+
             cmd('shift-return','不符，退件',j.peak<G.total/2?'查实可免罚':'已过半程，扣 ¥12')+
             cmd('shift-keep','照常送达','若漏报需承担风险')
       }else if(j.code===2&&!j.passed&&available(j.b))buttons=cmd('shift-view','看目标货物')+cmd('shift-declare','停车提前申报','不触发追逐　+¥12');
       else if(j.code===4&&available(j.b))buttons=cmd('shift-ice','更换冷媒','消耗 1 卷胶带');
       text='<div class="billChallenge"><b>'+j.b.id+' 号 '+j.b.name+'　·　'+s.plan.name+'</b><p>'+message(j)+'</p><div>'+buttons+'</div></div>'
    }
    return text+'<small>客户附寄电瓶　'+Math.ceil(a.charge)+'% 电量　·　完好交回 +¥18，低于六成不计附加费。</small>'
 }
 function inspect(s,j,kind){
    if(j.scan||j.decision||!available(j.b)||j.code!==1)return;
    j.scan={kind,by:names[seat],p:0,wait:false};
    if(seat||G.speed<.05){aimAt(j.b.o.p);freeView.clearEdge()}
 }
 function readInstrument(j,h){
   // 这里只报仪器读数，黄签上的决定留给车队。
   const k=h.kind,light=k==='light',word=light?(j.odd===2?'一对耳朵在动':'普通的整块影子'):j.weight+' kg';
   const text=(light?'照见':'实重 ')+word;
   j.scans[k]={by:h.by,word};j.scan=null;j.blink=t+2.5;j.lastScan=k;
   tell(h.by+'　'+text+'，标重 '+j.ticketMass+' kg。Tab → 货单判定',4.2);
   event(h.by+'查了'+j.b.name+'　·　'+text,who(h.by));audio('click')
 }
 function decide(s,j,back){
    if(j.decision||!available(j.b)||j.code!==1)return;
    const o=j.b.o;
    if(!j.scans.light&&!j.scans.weight){tell('请先称重或照一次箱子。');return}
    j.decision={by:names[seat],back,at:j.peak};j.scan=null;
    if(!back){
       j.report=names[seat]+'决定把货送到底。';event(j.report,seat);tell(j.report);return
    }
    const early=j.peak<G.total/2,fee=j.odd?(early?0:12):16;
    j.credit=j.b.paid-fee;j.fee=fee;j.b.returned=true;j.b.stored=false;
    if(s.locker===j.b)s.locker=null;
    j.report=(j.odd?'查实异常':'误退正品')+'　退回进价 ¥'+j.b.paid+(fee?'，违约 −¥'+fee:'，免罚');
    if(G.courier?.o===o)G.courier=null;
    if(G.team.rig?.o===o)G.team.rig=null;
    if(G.drink?.o===o)G.drink=null;
    if(s.care?.b===j.b)s.care=null;
    // 签收会追溯已压带的实物。保留历史引用，实物标为退件，旧交接奖金随之失效。
    clearProp(o);
    if(G.sort){
       for(let k=0;k<G.sort.rack.length;k++)if(G.sort.rack[k]?.o===o)sortClear(k);
       G.sort.returning=G.sort.returning.filter(r=>r.o!==o)
    }
    for(const q of G.team.jobs){
       if(q.staged===o&&!q.packed)q.staged=null;
       if(q.kind===o.kind&&!goods.some(v=>v!==o&&v.kind===o.kind&&!v.dead))q.skip=true
    }
    event(names[seat]+'在 '+Math.floor(j.peak)+' m 申请退件。'+j.report,seat);tell(j.report+'，签收时结算',4);audio('engage')
 }
 function use(s,id){
    const j=s.job;if(!j||!available(j.b)||!j.code)return;
    const b=j.b;
    if(id==='view'){aimAt(b.o.p);freeView.clearEdge();tell(message(j),4)}
    if(id==='weigh'||id==='light')inspect(s,j,id==='weigh'?'weight':'light');
    if(id==='return'||id==='keep')decide(s,j,id==='return');
    if(id==='declare'&&!j.passed&&j.code===2){
       if(G.speed>.1){tell('停车才可以提前申报。');return}
       j.approved=true;j.passed=true;j.report=names[seat]+'提前申报了果冻，签收可得 ¥12';event(j.report,seat);tell(j.report)
    }
    if(id==='ice'&&j.code===4){
       if(j.chilled>=94){tell('冷量还够，省一卷胶带。');return}
       if(!s.rolls){tell('先去蓝色保养点领一卷胶带。');return}
       s.rolls--;j.chilled=Math.min(100,j.chilled+36);event(names[seat]+'换了冷媒，剩 '+Math.ceil(j.chilled)+'%',seat);tell('冷藏箱重新封好了。')
    }
    if(id==='thief'&&thief&&!thief.dead){aimAt(thief.p);freeView.clearEdge()}
 }
 function key(s,code){
   const j=s.job;
   if(j?.code===2&&code==='KeyR'&&!j.passed&&available(j.b)&&!G.edge.level&&!crew.some(c=>c.loose||c.air)&&!nightMiles.focus()&&(!thief||thief.dead)){
      if(hands.some(h=>h?.o===j.b.o)){aimAt(V(cubby.x,.23,cubby.z));freeView.clearEdge();tell('滚轮收放，对准紫框后，Q 松手。')}
      else use(s,'view');
      return true
   }
   return false
 }
 function flag(i){
    const h=contract()?.scan;
    return h&&h.by===names[i]?'<i class="inspecting">● '+(h.kind==='weight'?'称重':'照箱')+'</i>':''
 }
 function bait(){
    const j=contract();if(!active()||!j||j.code!==3||!available(j.b))return;
    const o=j.b.o;if(!held(o)&&!runSheet.locked(o)&&!sortProtected(o))return o
 }
 function raid(s,j){
    if(!thief||thief.dead){spawnThief();j.dealt++;return true}
    return false
 }
 function crossed(j){
    const p=j.b.o.p;
    return (j.b.stored||!held(j.b.o)&&p.y<.83&&Math.abs(p.x-cubby.x)<cubby.rx&&Math.abs(p.z-cubby.z)<cubby.rz)&&delivered(j.b)
 }
 function step(s,dt){
    const j=s.job;if(!j||!j.code)return;
    j.peak=Math.max(j.peak,G.s);
    if(!available(j.b)){j.scan=null;return}
    if(j.code===1){
       const h=j.scan;
       if(h){
          const i=who(h.by);
          if(i<0||crew[i].loose||crew[i].air){j.scan=null;return}
          h.wait=h.kind==='weight'&&(G.speed>8.5||Math.abs(G.ax)>2.7||G.bounce>.16||j.b.o.v.length()>1.7);
          h.p=clamp(h.p+dt*(h.wait?-.45:h.kind==='light'?.72:.59),0,1);
          if(h.p>=1)readInstrument(j,h)
       }
       if(j.odd&&!j.triggered&&j.peak>=G.total*.5){
          j.triggered=true;
          if(j.odd===1){
             const m=G.miles.rubber;m[2]=Math.max(17,m[2]-28);m[3]=Math.max(17,m[3]-28);
             event('虚报重量的黄签压伤了后轮。');tell('后胎吃不消了！停车，Tab → 车况与装备',4.4);jolt(2.71,1,2)
          }else{
             j.waves.push(j.peak+1);event('黄签里有东西在动！');tell('它在叫同伴，盯住车尾！')
          }
       }
    }
    if(j.code===2&&!j.passed&&j.peak>=j.checkAt){
       j.passed=true;
       if(crossed(j)){j.hidden=true;j.report='果冻没响，检查通过！'}
       else if(G.x*j.passSide>.25&&G.speed<7.3){j.approved=true;j.report='绿灯慢行申报成功。'}
       else{
          j.hunted=true;j.waves=[G.s+8,G.s+111];j.stopCount=G.blocked;
          j.report='果冻叫了！把扒车的巡查员甩下去。'
       }
       tell(j.report,4);event(names[0]+'开过检查站。'+j.report,0)
    }
    if(j.code===4){
       const powered=!s.weather.failed||s.weather.wired;
       j.chilled=clamp(j.chilled+(powered?.68:-1.24)*dt-Math.max(0,j.b.hit===t?1:0)*(j.b.torn?7:0),0,100);
       if(j.chilled<60&&j.notice+14<t){j.notice=t;tell('冷量低了，Tab → 货单换冷媒。')}
    }
    if(j.waves.length&&j.peak>=j.waves[0]&&G.total-G.s>18){
        if(raid(s,j)){j.waves.shift();j.here=t+3.5}
    }
 }
 function nudge(s){
    const j=s.job;if(!j||!available(j.b)||!j.code)return null;
    if(j.scan)return ['验',j.scan.by+(j.scan.kind==='weight'?'在称重':'在照箱')+'　'+Math.round(j.scan.p*100)+'%',j.scan.wait?'车太晃，低于 30 km/h 才读得准':'读数后请自己和队友商量','#ffce65'];
    if(j.code===1&&!j.decision&&(t<11||Math.abs(G.total/2-G.s)<71||j.peak<G.total/2&&Math.floor(t)%23<4)){
      const d=Math.ceil(G.total/2-G.s);
      return ['验',j.peak<G.total*.5?'距免罚线 '+d+' m':'已过免罚线','Tab → 货单　称重、照影、决定去留','#ffcf64']
    }
    if(j.code===2&&!j.passed&&(t<12||j.checkAt-G.s<128)){
       return ['检','检查站　'+Math.ceil(j.checkAt-G.s)+' m',crossed(j)?'紫框已藏好　·　别把货拉出来':'R 找货，放进紫框；或走'+(j.passSide<0?'左':'右')+'侧绿灯慢行申报','#e9bbff']
    }
    if(j.code===4&&j.chilled<90)return ['冰','冷藏 '+Math.ceil(j.chilled)+'%','Tab → 货单换冷媒，或恢复供电','#9be5ff'];
    if(j.here>t)return ['抓','绿耳扒上车了！','抓住往车外甩，或拿软弹枪驱赶','#92efa3'];
    return null
 }
 function settle(s,reviews){
    const j=s.job,a=s.weather,rows=[];let net=0;
    const add=(why,n)=>{net+=n;rows.push(why+(n?' '+(n>0?'+':'−')+'¥'+Math.abs(n):''))};
    if(!G.travel&&nightMiles.summary())add('路边投件',nightMiles.summary());
    if(s.plan.level===2&&runSheet.percent(s,true)>=80&&!G.relief)add('险路保全',15);
    if(meta.up.hauler&&s.records.filter(delivered).length>=4)add('大宗津贴',24);
    if(a.cell){
      const paid=a.charge>=95?18:a.charge>=60?10:0;
      add('电瓶 '+Math.ceil(a.charge)+'%',paid);
      if(a.used)reviews.push({label:'电瓶签收',score:paid===18?5:paid?3:2,line:paid===18?'车灯亮了，电也给我补回来了，谢谢。':paid?'我买的是新电瓶，怎么还附送你们的里程？':'这电量，连门铃都叫不醒。'})
    }
    const puppy=G.travel?.stops[0]?.puppy;
    if(puppy){
      if(puppy.delivered){
        add(puppy.by+'进院送件',puppy.paid);
        if(puppy.helpers.length)add(puppy.helpers.join('、')+'救场',6);
        reviews.push({label:'小院住户',score:5,line:puppy.early?'快递来了两次，第二次终于留下来了。':puppy.bitten?'裤脚的事我替它道歉，鞋盒完好！':'快递放正了，狗都没反应过来。'})
      }
      if(puppy.used){add('拆了下一单的玩具鸭',-8);reviews.push({label:'下一位收件人',score:3,line:'孩子的鸭子怎么全是狗牙印？'})}
    }
    if(j&&j.code){
      const ok=delivered(j.b);
      if(j.code===1){
        if(j.b.returned)add(j.decision.by+'退回 '+j.b.id+' 号'+j.b.name+(j.fee?'（含违约 ¥'+j.fee+'）':'，退还进价'),j.credit);
        else if(!ok)add('黄签未送到',0);
        else if(j.odd)add('漏报异常',-12);
        else if(j.decision)add('核实正品',42);
        else add('未完成查验',0);
        if(j.b.returned&&j.odd)add('查出异常',42)
      }else if(!ok)add('委托货物遗失',0);
      else if(j.code===2){
         const won=j.hidden||j.hunted&&G.blocked>j.stopCount;
         add(j.approved?'主动申报':won?'果冻安全到站':'被巡查员追上',j.approved?12:won?70:0)
      }else if(j.code===3)add('保住诱饵',60);
      else if(j.code===4)add('冷链 '+Math.floor(j.chilled)+'%',j.chilled>=60?65:j.chilled>10?15:0)
    }
    return {net,rows}
 }
 function create(){
    ticket=A.group(root);A.hoop(ticket,.395,.021,0xffda4e,0,0,0,true);
    A.box(ticket,.163,.114,.025,0xffd662,0,.41,0,true);
    band=A.group(root);
    for(let i=0;i<2;i++)A.box(band,.73,.012,.046,0x7bffec,0,.42*i-.21,0,true);
    hiddenSlot=A.group(root,cubby.x,.025,cubby.z);
    for(const d of [-1,1]){
       A.box(hiddenSlot,.05,.022,cubby.rz*2,0xcd87ff,d*cubby.rx,0,0,true);
       A.box(hiddenSlot,cubby.rx*2,.022,.05,0xcd87ff,0,0,d*cubby.rz,true)
    }
    viewer=A.group(root);
    A.box(viewer,.57,.4,.033,0x153848,0,0,0,true);
    A.box(viewer,.534,.366,.014,0x72e9cb,0,0,.026,true);
    const ears=A.group(viewer);
    A.ball(ears,.129,.082,.018,0x142539,0,-.052,.056,true);
    for(const d of [-1,1]){
       A.ball(ears,.042,.116,.018,0x142539,.063*d,.04,.055,true).rotation.z=-d*.26;
       A.ball(ears,.014,.014,.01,0xfddf86,.054*d,-.046,.077,true)
    }
    viewer.userData.ears=ears;viewer.userData.solid=A.box(viewer,.32,.18,.023,0x142539,0,0,.055,true);
    gate=A.group(scene);
    for(const d of [-1,1]){
       A.box(gate,.156,5.43,.26,0x384059,d*3.7,2.65,0);
       for(let y=0;y<5;y++)A.box(gate,.164,.34,.27,0xffc341,d*3.7,y+.23,0)
    }
    A.box(gate,7.87,.94,.3,0x0b4a4e,0,5,0);
    const sign=A.tag(gate,'申报  ≤ 26',2.95,.79,'#10605e');sign.position.set(1.84,5,.16);
    const mark=A.tag(gate,'抽查通道',2.95,.79,'#ab4030');mark.position.set(-1.84,5,.16);
    gate.userData.open=sign;gate.userData.stop=mark;
    for(let i=0;i<6;i++){
       A.box(gate,.53,.023,.44,0x6dfaab,1.8,.05,2+i*2,true);
       A.box(gate,.53,.023,.44,0xff955c,-1.8,.05,2+i*2,true)
    }
    unit=A.group(root,1.4,.62,2.6);
    A.box(unit,.368,.248,.316,0x374253);A.box(unit,.39,.074,.335,0x101e31,0,.14);
    for(const d of [-1,1])A.box(unit,.066,.06,.068,d>0?0xff533a:0x537ccc,.114*d,.209);
    A.box(unit,.252,.105,.022,0xbfffc6,0,0,-.168,true)
 }
 function hide(){if(ticket)for(const m of [ticket,gate,band,unit,hiddenSlot,viewer])m.visible=false}
 function draw(s){
    if(!ticket)create();hide();const j=s.job;
    if(!j)return;
    unit.visible=s.weather.cell;unit.position.y=.67+(s.weather.wired?.054*Math.sin(t*9):0);
    if(!j.code||!available(j.b))return;
    const a=j.b.o;
    if(j.code===2&&!j.passed){
       hiddenSlot.visible=true;
       const border=A.mat(crossed(j)?0x72f6c4:0xcd87ff,true);
       for(const edge of hiddenSlot.children)edge.material=border;
       if(Math.abs(G.s-j.checkAt)<106){
         const p=road.pose(j.checkAt);
         gate.visible=true;gate.rotation.y=p.yaw;gate.position.set(p.x,p.y,p.z);
         gate.scale.x=j.passSide;gate.userData.open.scale.x=gate.userData.stop.scale.x=j.passSide*2.95
       }
    }
    ticket.visible=j.code!==1||!j.decision;ticket.position.copy(a.p);ticket.rotation.y=Math.atan2(crew[seat].p.x-a.p.x,crew[seat].p.z-a.p.z);
    ticket.children[0].material=A.mat([0,0xffdf6b,0xc295ff,0xb0ff79,0x83e1ff][j.code],true);
    if(j.scan){band.visible=true;band.position.copy(a.p);band.position.y+=.153*Math.sin(t*9);band.rotation.y=t*3}
    if(j.code===1&&!j.decision&&(j.scan?.kind==='light'&&j.scan.p>.38||j.lastScan==='light'&&j.blink>t)){
       viewer.visible=true;viewer.position.copy(a.p);viewer.position.y+=a.h+.42;viewer.rotation.y=ticket.rotation.y;
       viewer.userData.ears.visible=j.odd===2;viewer.userData.ears.rotation.z=.13*Math.sin(t*14);
       viewer.userData.solid.visible=j.odd!==2
    }
 }
 return {start,actions,page,use,flag,key,bait,step,nudge,settle,hide,draw}
})();
