// The controls belong to the seat. An exchange carries the character's name, colour and model.
function reachableSeat(c=crew[seat]){
 if(!c||!c.walking||c.loose)return -1;
 let best=1.54,j=-1;
 for(let i=0;i<seats.length;i++){
  if(crew[i].loose)continue;
  let gap=Math.hypot(c.p.x-seats[i].x,c.p.z-seats[i].z);
  if(gap<best){best=gap;j=i}
 }
 return j
}
function standOrSit(){
 let c=crew[seat];
 if(c.loose){note('先抓住车沿爬回来');return}
 if(!c.walking){
   if(seat===0&&G.speed>.05){note('空格刹车，停稳再离开驾驶座');return}
   const taken=hands.map(h=>h?.carry?h:null);releaseAll();hands=taken;c.walking=true;c.offTruck=false;c.stride=0;
   c.p.z+=seat===2?.64:.79;c.p.y=.9;c.facing=yaw;c.v.set(0,0,0);c.hop=c.lift=c.sway=c.shift=0;
   for(const k of ['KeyW','KeyA','KeyS','KeyD'])keys[k]=false;
   note('WASD 走到座位旁 · E 入座',2);return
 }
 const j=reachableSeat(c);
 if(j<0){note('再靠近座位一点，驾驶位在车头左侧');return}
 if((j===0||seat===0)&&G.speed>.05){note('先让车停稳再交接方向盘');return}
 const who=names[seat],old=seat,taken=hands.map(h=>h?.carry?h:null);
 returnToSeat(c);
 if(old!==j){
   if(G.courier&&(G.courier.to===old||G.courier.to===j))G.courier=null;
   G.salute=G.reaction=null;
   for(let a of [names,colors,limbs,truck.people]) [a[old],a[j]]=[a[j],a[old]];
   event(who+'换到'+roles[j]+'位',j);
 }
 for(let i of [old,j]){
  crew[i].rag=null;crew[i].shift=crew[i].sway=crew[i].hop=crew[i].lift=0;
  crew[i].p.copy(seats[i]);crew[i].p.y=.9
 }
 if(old===0||j===0){closeGate(true);for(const k of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'])keys[k]=false}
 for(const k of ['KeyW','KeyA','KeyS','KeyD'])keys[k]=false;
 switchTo(duo&&j===0?old:j,true);if(j!==0)hands=taken;audio('click');
 note(j===0&&practice?'练习车已驻停 · Tab 去货站开车':j===0?who+'接过方向盘'+(duo?' · 左屏驾驶':' · W 或 ↑ 给油'):who+'坐上了'+roles[j]+'位',2.5)
}
function seatAction(){
 const c=crew[seat],j=reachableSeat(c);
 if(c.loose)return '抓住车沿自救';
 if(typeof pocket!=='undefined'){
    if(G.courier?.from===seat&&G.courier.state==='offer')return G.courier.ready?'E 交货':'等队友接稳';
    if(G.team?.rig?.owner===seat&&!c.walking)return '调张力';
    if(sortOnDuty()&&teamJob()&&pocket.carrying()?.carry&&sortGrip(teamJob(),pocket.carrying())===1)return 'E 入栏';
    const o=pocket.pickupTarget();
    if(o&&!sortSlot(o)?.locked)return 'E 拾取'+(o.kind==='soda'?'可乐':label(o));
    if(pocket.carrying()?.carry)return 'Q 丢下'
 }
 if(c.walking&&(j===0||seat===0)&&j>=0&&G.speed>.05)return '请司机先停车再换位';
 if(c.walking)return j>=0?'E 坐上'+roles[j]+'位':'靠近座位按 E';
 return 'E 离座'
}
function recenter(){
 if(crew[seat].walking){const target=crew.find(c=>c.loose&&c.air);if(target)aimAt(target.p);else{yaw=0;pitch=-.21}return}
 resetLook();
 let d=crew.find(o=>o.loose&&o.air);
 if(crew[seat].loose)aimAt(nearRail(crew[seat].p));
 else if(d)aimAt(d.p);
 else if(duty()===2){let o=(!thief?.dead&&thief)||alive()[0];if(o===thief)G.findThief=t+1.36;if(o)aimAt(o.p)}
}
