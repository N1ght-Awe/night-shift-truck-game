function headwearPose(c,p){
 const u=t-(c.boppedAt??-20),a=p.headwear;
 let kick=0,angle=0;
 if(u<2.95&&u>=0&&mode==='drive'){
   const w=c.boppedSide||1,fall=clamp((2.95-u)/.68,0,1);
   kick=(.076+.087*c.boppedPower)*Math.sin(clamp(u/.39,0,1)*PI)+.026*fall;
   angle=w*(.096+.143*c.boppedPower)*fall*(1-Math.cos(u*20)*Math.exp(-6.5*u));
   if(!c.loose){
     p.head.rotation.z+=w*.27*Math.sin(u*16)*Math.exp(-3.5*u);
     p.head.rotation.x-=.302*Math.sin(clamp(u/.54,0,1)*PI);
     p.brows.rotation.z+=.14*fall*w
   }
 }
 a.position.set(angle*.154,kick,.062*kick);a.rotation.set(-kick*.38,angle*.9,angle)
}
function equipmentBill(r){
 const b=r.supply;if(!b)return '';
 const lines=[b.used?'用了 '+b.used+' 卷泡棉':'',b.saved?'挡撞 '+b.saved+' 次':'',b.hauls?'抛圈救人 '+b.hauls+' 次':'',b.punches?'拳套命中 '+b.punches+' 次':''].filter(Boolean);
 return (lines.length?'<div class="row gearBill">'+lines.join('　')+'</div>':'')+moneyStrip(r.before,b.spent,r.net,meta.cash)
}
// 显示进站前后的钱包。购入时已经付款，签收页只解释变化。
function moneyStrip(before,gear,net,after){
 if(!gear)return '';
 return '<section class="settleStrip"><span>进站<b>¥'+(before+gear)+'</b></span><span>补给和改装<b>−¥'+gear+'</b></span><span>本趟净额<b>'+(net>=0?'+':'−')+'¥'+Math.abs(net)+'</b></span><span>现有余额<b>¥'+after+'</b></span></section>'
}
