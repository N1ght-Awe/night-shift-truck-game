// 途中分拣。订单由已装车货物、路线和存档种子决定。倒车与重复报话不会补发奖金。
function teamInit(){
 const jobs=[],stock=goods.map(o=>o.kind);
 if(!practice&&stock.length){
   let seed=seedCode^(G.leg*7717),random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   let pick=[],last=0;
   for(let s=52;s<G.total-29;s+=86+Math.floor(random()*13)){
     if(!pick.length)pick=stock.slice();
     let i=Math.floor(random()*pick.length);
     if(pick[i]===jobs.at(-1)?.kind&&pick.some(k=>k!==pick[i]))i=pick.findIndex(k=>k!==pick[i]);
     const side=last&&random()<.74?-last:random()<.5?-1:1;
     jobs.push({id:jobs.length+1,s,transfer:jobs.length%3===1,kind:pick.splice(i,1)[0],side,read:false,announced:false,staged:null,packed:false});
     last=side;
   }
 }
 G.team={jobs,credits:[],highWater:0,rig:null,line:null,request:null};
 sortInit();spotInit();paceInit()
}
function teamCredit(key,amount,msg,who,parcel=null){
 if(!G.team||practice||G.team.credits.some(x=>x.key===key))return false;
 G.team.credits.push({key,amount,msg,who,parcel});event(msg+' · +¥'+amount,who);if(G.log?.length)G.log.at(-1).credit=key;return true
}
function teamEarned(){
 if(!G.team||!goods.some(onLoadBed))return 0;
 return G.team.credits.reduce((sum,k)=>sum+(!k.parcel||onLoadBed(k.parcel)?k.amount:0),0)
}
function teamSay(i,msg){radioSay(i,msg,'relay')}
function teamPending(j){return !!(j?.transfer&&!j.read&&!j.passed&&!j.skip&&!j.expired)}
function transferOrder(){return G.team?.jobs.find(j=>j.announced&&teamPending(j))}
function teamLabel(j){return labels[j.kind]+(teamPending(j)?' · 等瞭望定栏':'送'+sortBayWord(j.side))}
function teamOpen(j){return !j.expired&&!j.packed&&!j.skip}
function teamJob(){
 const jobs=G.team?.jobs||[];
 for(const j of jobs){
   if(!teamOpen(j)||j.staged||teamPending(j)||!(j.read||j.announced||j.passed))continue;
   if(jobs.some(q=>teamOpen(q)&&q.staged&&q.side===j.side))continue;
   if(goods.some(o=>!o.dead&&j.kind===o.kind&&!jobs.some(q=>teamOpen(q)&&q.staged===o)))return j
 }
 return null
}
function teamTicket(){return G.team?.jobs.find(j=>!j.announced&&!j.skip&&!j.expired&&j.s>=G.s-2&&j.s-G.s<=103)}
function teamRead(j){
 if(j.read||j.skip||j.expired)return;
 j.read=true;j.reader=names[seat];j.readerSeat=seat;
 teamSay(seat,'第 '+j.id+' 单，'+teamLabel(j)+(j.announced&&!j.transfer?'，和路书一致！':'！'));
 if(j.packed)teamEndorse(j)
}
function teamEndorse(j){
 if(!j.packed||!j.staged||j.staged.dead)return;
 if(j.read)teamCredit('scan'+j.id,3,j.reader+'验明第 '+j.id+' 号邮标',j.readerSeat??4,j.staged);
 if(j.announced)teamCredit('bill'+j.id,2,j.caller+'提前核对分拣单',j.callerSeat??1,j.staged)
}
function teamStage(j,o){
 if(!j||j!==teamJob()||o.kind!==j.kind||o.dead)return false;
 j.staged=o;j.handler=names[seat];j.handlerSeat=seat;j.loaded=t;
 teamSay(seat,sortBayWord(j.side)+'放好了，'+(seat===3?'我来绑！':names[3]+'来绑货！'));
 return true
}
function teamPack(j){
 if(!j.staged||!teamOpen(j)||!sortPacked(j))return false;
 j.packed=true;j.rigger=names[seat];j.riggerSeat=seat;G.limit+=8;G.team.grace=(G.team.grace||0)+8;G.team.sealed={j,until:t+3.5};
 teamCredit('pack'+j.id,7,j.handler+(j.handler===j.rigger?'独自入栏并锁好'+labels[j.kind]:'递'+labels[j.kind]+'，'+j.rigger+'压紧'+sortBayWord(j.side)),seat,j.staged);
 if(j.steadied&&t-j.steadiedAt<8)teamCredit('slow'+j.id,2,j.steadied+'按要求减速配合收货',0,j.staged);
 teamEndorse(j);audio('engage');teamSay(seat,sortBayWord(j.side)+'锁紧，急件多 8 秒！');return true
}
function teamSlow(j,kind){
 if(j)G.team.request={at:t,speed:G.speed,by:names[seat],j};
 const glass=kind==='soda';
 radioSay(seat,(glass?'玻璃瓶':'货')+'在晃，减到 20 以下再走！','help',0,glass?'steady':null);return true
}
function teamKey(code){
 if(code==='KeyO'&&!practice&&(duo||seat===0)&&!crew[0].walking&&!crew[0].loose){horn();return true}
 if(!G.team||practice||crew[seat].walking||crew[seat].loose||G.fall)return false;
 if(!duo&&seat!==0&&['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(code)){
    G.team.driveTip=t+2.5
 }
 const danger=crew.some(c=>c.air&&c.loose);
 if(code==='KeyB'){
   if(duty()===1){
     const j=teamTicket();
     if(!j){teamSay(seat,paceBends());return true}
     j.announced=true;j.caller=names[seat];j.callerSeat=seat;G.team.sent={j,until:t+3.3};
     teamSay(seat,teamPending(j)?'临时单 '+j.id+'，'+labels[j.kind]+'送哪栏？照一下信封！':'第 '+j.id+' 单，'+teamLabel(j)+(j.read?'，核过了！':'，瞭望帮忙验标！'));
     if(j.packed)teamEndorse(j);return true
   }
   if(duty()===3&&!danger&&G.edge.level&&G.speed>=2.5&&!hands[0]?.o?.mooring){note('先刹到 9 km/h 以下再挂地锚');return true}
   if(duty()===3&&!danger&&!G.edge.level&&!hands[0]?.o?.mooring&&!hands[0]?.latched)return rigAttach();
   return sortKey(code)||spotKey(code)
 }
 if(code==='KeyQ'&&duty()>=2&&!danger&&!G.edge.level&&!hands[0]?.o?.mooring){
   const j=rigJob(),a=teamJob(),s=G.spot;
   if(duty()===4&&s?.last&&s.last.j.s>G.s-60){teamSay(seat,'邮标 '+s.last.j.id+'，'+teamLabel(s.last.j)+'！');return true}
   if(thief&&!thief.dead){radioSay(seat,'车尾有贼！司机按 O 鸣笛，我来抓！','help',0);return true}
   if(duty()===2&&j&&!hands.some(Boolean)){teamSay(seat,names[3]+'，快收紧'+sortBayWord(j.side)+'！');return true}
   if((duty()===2&&a&&sortHand(a)||duty()===3&&j)&&G.speed>5.5){
      const order=duty()===3?j:a;return teamSlow(order,order.kind)
   }
   if(duty()===3&&!j&&rigRisk()&&G.team.line?.o!==rigRisk()){teamSay(seat,names[rigRisk().i]+'，抓好车沿，我给你系绳！');return true}
   if(duty()===3&&a){teamSay(seat,names[2]+'，'+sortBayWord(a.side)+'准备好了！');return true}
   if(duty()===2&&!a&&!j&&transferOrder()){teamSay(seat,names[4]+'，帮忙照一下临时单！');return true}
   if(duty()===2&&!a&&!j&&G.team.jobs.some(teamOpen)){teamSay(seat,'下一单怎么分？看路书或照邮标！');return true}
 }
 return false
}
function teamStep(dt){
 if(!G.team||practice)return;
 const w=G.team;
 w.highWater=Math.max(w.highWater,G.s);
 spotStep(dt);paceStep(dt);sortStep(dt);
 for(const j of w.jobs){
   if(!teamOpen(j))continue;
   if(!goods.some(o=>o.kind===j.kind&&!o.dead)){j.skip=true;continue}
   if(j.staged&&!G.sort.rack.some(r=>r?.j===j)){j.staged=null}
   // 漏报仍能在经过邮标后补分。已经入栏的货允许停车收紧。
   if(w.highWater>=j.s-3)j.passed=true;
   if(!j.staged&&w.highWater>j.s+90&&w.jobs.at(-1)!==j&&!hands.some(h=>h?.o?.kind===j.kind))j.expired=true
 }
 const r=w.request;
 if(r){
  if(G.braking)r.braked=true;
  if(t-r.at>7||!teamOpen(r.j)||!r.j.staged&&!sortHand(r.j))w.request=null;
  else if(r.braked&&G.speed<=20/3.6&&r.speed-G.speed>=1.3){
    r.j.steadied=names[0];r.j.steadiedAt=t;w.request=null;
    event(names[0]+'配合'+r.by+'减速稳车',0)
  }
 }
 rigStep(dt)
}
function teamLook(){
 if(!G.team||practice||crew[seat].walking||crew.some(c=>c.air&&c.loose)||G.edge.level)return;
 if(duty()===3){
   const a=G.team.rig,j=a?a.j:rigJob(),o=a?.o||rigRisk();
   if(j)aimAt(rigMount(j));else if(o)aimAt(o.p)
 }else if(duty()===2&&(!thief||thief.dead)){
   const j=teamJob(),o=j&&sortPick(j);if(o)aimAt(o.p)
 }
}
