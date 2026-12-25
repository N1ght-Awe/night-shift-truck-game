// 联机专线不读个人存档。房主根据车上实物计算损伤、耗材和账单。
// 线上只传序号、数字和受限的状态枚举，昵称与物品名始终按本地数据生成。
const fleetBill=(()=>{
 const present=()=>carLink.road&&G.shift?.linked;
 const round=x=>Math.round(x*1000)/1000,at=name=>names.indexOf(name);
 const index=n=>Number.isInteger(n)&&n>=0&&n<5;
 const val=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi;
 const int=(v,lo,hi)=>Number.isInteger(v)&&val(v,lo,hi);
 const sized=(a,n)=>Array.isArray(a)&&a.length===n;
 function plan(){
   const weather=G.total<500?0:1+(seedCode%3);
   return {type:0,name:'同车接力',level:G.total<500?0:1,weather,forecast:['晴夜','过云雨','山雾','雷雨'][weather],fault:false}
 }
 function tools(b){
   if(!present())return '';
   const s=G.shift,a=s.weather;
   const active=s.care;
   let items='';
   if(a.failed){
      items+=b('work-torch',a.lit?'收起手电':'拿手电照路');
      if(a.charge>0)items+=b('work-wires',(a.wired?'拔电夹':'借客户电瓶')+' '+Math.ceil(a.charge)+'%');
      items+=b('work-head','车头接线 · 停稳靠近')
   }
   if(active&&active.by===names[seat])items+=b('work-seal'+active.b.id,'收回胶带');
   if(!active&&s.rolls)for(const b0 of s.records)if(!b0.o.dead&&b0.torn)items+=b('work-seal'+b0.id,'补封 '+b0.id+' 号 '+b0.name);
   return items
 }
 function line(){
   if(!present())return '';
   const s=G.shift;
   const cards=s.records.map(b=>'<span class="'+(b.o.dead?'gone':b.torn?'damaged':'')+'">'+b.id+' '+b.name+' '+(b.o.dead?'丢了':b.quality+'%')+'</span>').join('');
   return '<div class="roomBill"><b>'+weatherFront.report(s)+'　·　胶带 ×'+s.rolls+'　·　'+runSheet.badge()+'</b><div>'+cards+'</div><small>稳住车和包裹再补封。绿台拉邮袋，橙圈前空手 R 预瞄，F 投出。换人接力多赚 ¥8。</small></div>'
 }
 function send(a){
    const n=/^work-seal([1-8])$/.exec(a);
    if(n){
       const id=Number(n[1]),o=G.shift?.records[id-1]?.o;
       if(o&&!o.dead&&(seat||G.speed<.1)){aimAt(o.p);freeView.clearEdge()}
       roomSim.action('seal',0,id)
    }else if(a==='work-torch')roomSim.action('torch');
    else if(a==='work-wires')roomSim.action('wires');
    else if(a==='work-head')roomSim.action('head')
 }
 function command(id,value){
    if(!present()||!carLink.hosting()||!lineup.has(seat)||crew[seat].loose||crew[seat].air||G.fall)return;
    const s=G.shift;
    if(id==='seal'){
       if(!int(value,1,s.records.length))return;
       runSheet.patch(s.records[value-1])
    }else if(id==='wires'||id==='torch')weatherFront.use(s,id);
    else if(id==='head')weatherFront.mend(s)
 }
 function pack(){
    if(!present())return [];
    const s=G.shift,a=s.weather,c=s.care;
    return [
      s.records.map(b=>[b.quality,+b.torn,b.patched,at(b.last)]),s.rolls,
      c?[c.b.id,at(c.by),round(c.value),+!!c.wait]:[],
      [round(a.rain),round(a.haze),+a.failed,+a.wired,+a.lit,at(a.by),round(a.charge),round(a.progress),at(a.repairer),+a.used],
      a.remember?[round(a.remember.x),round(a.remember.y),round(a.remember.z)]:[],
      throwPose()
    ]
 }
 function throwPose(){
    const a=G.miles.launch;
    return a&&t-a.at<.54?[at(a.by),round(a.at),round(a.dir.x),round(a.dir.y),round(a.dir.z)]:[]
 }
 function receive(frame,checkOnly){
    if(!present())return sized(frame,0);
    if(!sized(frame,6))return false;
    const s=G.shift,[bills,rolls,care,light,aim,gesture]=frame;
    if(!sized(bills,s.records.length)||!bills.every(b=>sized(b,4)&&int(b[0],0,100)&&int(b[1],0,1)&&int(b[2],0,64)&&int(b[3],-1,4))||!int(rolls,0,64))return false;
    if(!sized(care,0)&&!(sized(care,4)&&int(care[0],1,bills.length)&&index(care[1])&&val(care[2],0,1)&&int(care[3],0,1)))return false;
    if(!sized(light,10)||!val(light[0],0,1)||!val(light[1],0,1)||![2,3,4,9].every(i=>int(light[i],0,1))||!int(light[5],-1,4)||!val(light[6],0,100)||!val(light[7],0,1)||!int(light[8],-1,4))return false;
    if(!sized(aim,0)&&!(sized(aim,3)&&aim.every(n=>val(n,-1,1))))return false;
    if(!sized(gesture,0)&&!(sized(gesture,5)&&index(gesture[0])&&val(gesture[1],0,100000)&&gesture.slice(2).every(n=>val(n,-1,1))))return false;
    if(checkOnly)return true;
    if(gesture.length)G.miles.launch={by:names[gesture[0]],at:gesture[1],dir:V(...gesture.slice(2))};
    if(rolls<s.rolls&&s.care)runSheet.announce(s.care.by+'补封了'+s.care.b.name);
    s.rolls=rolls;
    for(let i=0;i<bills.length;i++){
       const b=s.records[i],[quality,torn,patched,last]=bills[i];
       if(b.quality>quality&&b.quality===100)runSheet.announce((names[last]||'同伴')+'碰瘪了'+b.name+'　·　Tab 补封');
       if(b.patched<patched)b.lastPatched=t;
       Object.assign(b,{quality,torn:!!torn,patched,last:names[last]||''})
    }
    s.care=care.length?{b:s.records[care[0]-1],by:names[care[1]],value:care[2],wait:!!care[3]}:null;
    const a=s.weather;
    if(a.failed&&!light[2])runSheet.announce('车灯接好了，继续出发！');
    if(!a.failed&&light[2])a.bolt=t+.39;
    Object.assign(a,{rain:light[0],haze:light[1],failed:!!light[2],wired:!!light[3],lit:!!light[4],by:names[light[5]]||'',charge:light[6],progress:light[7],repairer:names[light[8]]||'',used:!!light[9],remember:aim.length?V(...aim):null});
    return true
 }
 function receipt(){
    const s=G.shift;
    const grade=runSheet.percent(s,true)||0;
    const loss=s.records.reduce((n,b)=>n+(onLoadBed(b.o)?Math.round((100-b.quality)*payout(b.k)*.0045):0),0);
    const premium=Math.round(25*(grade/100)**2);
    const power=s.weather.charge,cell=power>=95?18:power>=60?10:0;
    const seals=s.records.reduce((n,b)=>n+b.patched,0);
    return [grade,loss,premium,seals,cell]
 }
 const valid=a=>sized(a,5)&&int(a[0],0,100)&&int(a[1],0,2000)&&int(a[2],0,25)&&int(a[3],0,64)&&int(a[4],0,18);
 function summary(v){
    return '<br>成色 '+v[0]+'%　小费 +¥'+v[2]+'　包装折价 −¥'+v[1]+'　补封 '+v[3]+' 次　电瓶 +¥'+v[4]
 }
 return {plan,tools,line,send,command,pack,receive,receipt,valid,summary}
})();
