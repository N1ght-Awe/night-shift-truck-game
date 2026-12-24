// 人物只决定外观。工具状态跟着人，任务进度和绑好的货物留在车上。
const sharedKit=(()=>{
 const all=['自由行动','路书','货钩','绳盘','探灯'];
 function suggest(){
   if(crew[seat].loose||practice)return;
   const k=G.edge?.level||rigJob()?3:teamJob()?2:G.spot?.target?.j&&!G.spot.target.j.read?4:1;
   select(k)
 }
 function commands(draw){
   const jobs=[null,'看弯 / 报单','找货 / 入栏','绑带 / 救援','打开验标灯'];
   if(rigJob())jobs[3]='有货待加固';
   if(teamJob())jobs[2]='找'+labels[teamJob().kind];
   return [1,2,3,4].map(k=>draw('borrow'+k,(duty()===k?'收起':'')+all[k],duty()===k?'当前工具':jobs[k],duty()===k?'quickGold':'')).join('')
 }
 function select(k){
    if(!G.team||crew[seat].loose||G.fall||practice||G.parcelCase)return;
    const next=duty()===k?0:k;
    toolsTray.take(next);if(duty()!==next)return;
    if(!next){if(!crew[seat].walking&&!hands.some(Boolean)){resetLook();freeView.clearEdge()}return}
    if(k===1){
      if(teamTicket())teamKey('KeyB');else nightMiles.roadCall()
    }else if(k===2){
      if(!hands.some(Boolean))teamLook()
    }else if(k===3){
      if(!hands.some(Boolean)&&!G.edge.level&&rigJob()){teamLook();rigAttach()}
    }
    freeView.clearEdge()
 }
 function restore(){
   if(!G.team||!crew[seat]||practice||carLink.live||G.parcelCase)return;
   const role=crew[seat].tool||0;
   G.team.kit=role?{i:seat,role,at:t}:null
 }
 function carry(a,b){
   for(const attr of ['tool','auditTool']) [crew[a][attr],crew[b][attr]]=[crew[b][attr],crew[a][attr]];
   if(!a||!b)nightMiles.swap(b===0?a:b);
   for(const k of ['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','Space'])keys[k]=false
 }
 function swap(n){
    if(!lineup.has(0)||!lineup.has(n)||n<1||carLink.live)return;
    if(G.speed>.05||G.fall){note('先刹停，再换驾驶员');return}
    if(crew[0].loose||crew[n].loose||crew[n].offTruck||crew[0].offTruck){note('先让两人回车上，再交接');return}
    if(hands.some(h=>h?.o)){note('先松开手里的东西，再交接');return}
    toolsTray.clear();G.salute=G.reaction=G.courier=null;
    carry(n,0);lineup.swap(0,n);
    for(const i of [0,n]){
      const c=crew[i];c.walking=c.offTruck=false;c.facing=0;
      c.p.copy(seats[i]);c.p.y=.9;c.v.set(0,0,0);c.hop=c.lift=c.sway=c.shift=0;jumpMotion.clear(c)
    }
    switchTo(duo?n:0,true);audio('engage');const a=names[0]+'接过方向盘';event(a,0);note(a+'　·　'+(duo?'左屏 ↑ 给油':'W 给油'),2)
 }
 const namesOfChecks=['听响 / 开箱','读货签','称重量','照轮廓'];
 const current=()=>crew[seat]?.auditTool||0;
 const audit=draw=>namesOfChecks.map((s,i)=>draw('checkkit'+i,s,i===current()?'使用中':i===1?'立刻读单':i?'按住 F':'轻按 F',i===current()?'quickGold':'')).join('');
 function examine(n){
    if(!G.parcelCase)return;
    crew[seat].auditTool=n;nightAudit.resetTouch();
    if(n===1)nightAudit.key('KeyF');
    else{if(!hands.some(h=>h?.o))nightAudit.key('KeyR');note(namesOfChecks[n]+(n===0?' · E 拿起，轻按 F 听响':' · 对准后按住 F'))}
 }
 return {commands,suggest,select,restore,carry,swap,examine,audit,current}
})();

