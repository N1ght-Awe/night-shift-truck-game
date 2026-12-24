// 车头短讯只显示即时信息。席位状态使用实际动作，与订单判断分开。
function seatTag(i){
 const a=nightAudit.lamp(i);if(a)return a;
 if(crew[i].loose||G.gate||G.fall||G.edge.level||crew.some(c=>c.loose&&c.air))return '';
 const carried=G.courier?.to===i&&G.courier.state==='keep'?G.courier.o:null;
 const o=i===seat?outfit.heldKit():null;
 const name=crew[i].walking?(crew[i].offTruck?'车外':'走动'):G.drink?.from===i?'在喝':o?.charging?'蓄力':o?.kind==='camera'?'拍照':o?.kind==='ring'?'救生圈':carried?(carried.item?'帮拿':'接货'):G.team?.rig?.owner===i?'拉绳':G.spot?.on&&i===4&&G.spot.hold>0?'照标':G.courier?.from===i&&G.courier.state==='offer'?'递物':'';
 if(!name)return '';
 return '<i class="partnerStatus">'+name+'</i>'
}
function freightStrip(){
 if(practice||G.parcelCase||seat===0||duo||!goods.length||G.gate)return '';
 const strip=goods.map(o=>{
   const k=o.kind==='empty'?'soda':o.kind,bad=o.dead||o.kind==='empty';
   return '<i class="'+(bad?'missing':o.wrap?'wrapped':o.bruised?'bruised':sortProtected(o)?'secure':'')+'">'+icon(k)+'</i>'
 }).join('');
 return '<div class="onTruck" style="--slots:'+Math.max(5,goods.length)+'">'+strip+'</div>'
}
