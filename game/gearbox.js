// 车速为非负标量，行驶方向由 reverse 保存；空挡或离合断开时保持原来的滑行方向。
let manualStart=false;
const gearMax=[0,6.95,10.8,15.2,19.7,24.5];
const ratioFor=v=>[1,2,3,4,5].find(i=>v<=gearMax[i]*.94)||5;
const inControl=()=>!!((duo||seat===0)&&!crew[0].loose&&!crew[0].walking);
function driveInit(manual=false){
 Object.assign(G,{gear:1,stick:manual,neutral:manual,reverse:false,parking:manual,engineOn:!manual,
  clutch:false,gate:null,wheelAngle:0,braking:false,shifting:0,throttle:0,rpm:manual?0:820,stall:0,weight:0,slip:0,
  revView:true,tripStarted:false});
}
function gearCode(){
 return G.neutral?'N':G.reverse?'R':(G.stick?'M':'D')+G.gear
}
function gearName(){
 return gearCode()+(G.neutral?' 空挡':G.reverse?' 倒挡':G.stick?' 手动挡':' 自动挡')
}
function driveHint(){
 if(!G.engineOn)return 'I 点火启动'+(G.stall?'　·　先挂入一挡':'');
 if(G.neutral&&G.reverse&&G.speed>.16)return '仍在向后滑 · 空格停稳再挂一挡';
 if(G.neutral)return '按住 G 选 1 挡　·　M 切回自动挡';
 if(G.parking)return 'Y 松开手刹　·　'+(G.reverse?'↑ 倒车':'↑ 给油');
 if(G.stick&&!G.reverse&&G.speed<1.4&&G.gear>1)return '挡位过高　·　按住 G 选 1 挡';
 return ''
}
function changeGear(n,manual){
 if(n<0&&!G.reverse&&G.speed>.16||n>0&&G.reverse&&G.speed>.16){
   note('先踩空格停稳，再切换前进或倒车');audio('bump');return false
 }
 if(n>0&&G.speed>gearMax[n]*1.075){note('这个挡位转速过高，先刹车减速');return false}
 if(n!==0){G.gear=Math.max(1,n);G.reverse=n<0}
 G.neutral=n===0;G.stick=manual;G.shifting=.17;G.stall=G.engineOn?0:G.stall;
 audio('engage');note(driveHint()||gearName()+(G.neutral?'':G.reverse?'　↑ 倒车':'　↑ 给油'),1.35);return true
}
function openGate(){
 if(G.gate)return;
 G.clutch=true;
 G.gate={x:0,y:0,pick:G.neutral?0:G.reverse?-1:G.gear,was:G.stick,moved:false};
 if(!duo)releaseAll();
 audio('click')
}
function gateMouse(dx,dy){
 const b=G.gate;if(!b||duo)return false;
 b.x=clamp(b.x+dx,-90,90);b.y=clamp(b.y+dy,-80,80);
 if(!b.moved&&Math.hypot(b.x,b.y)<6)return true;
 b.moved=true;
 const slot=Math.abs(b.y)<17?0:1+(b.x< -23?0:b.x>23?4:2)+(b.y>0?1:0);
 const pick=slot===6?-1:slot;
 if(b.pick!==pick){b.pick=pick;audio('click')}
 return true
}
function closeGate(cancel=false){
 const b=G.gate;if(!b)return;
 G.gate=null;G.clutch=false;
 if(!cancel&&b.moved&&inControl())changeGear(b.pick,true);
}
function transmission(code){
 if(practice)return false;
 if(G.gate){
   if(duo&&(code==='KeyE'||/^Digit[1-5]$/.test(code)))return false;
   if(code==='Comma'||code==='Period'){
     G.gate.pick=clamp(G.gate.pick+(code==='Period'?1:-1),-1,5);
     G.gate.moved=true;audio('click');return true
   }
   if(/^Numpad[0-5]$/.test(code)||['Digit0','Digit1','Digit2','Digit3','Digit4','Digit5','KeyZ','KeyN'].includes(code)){
     G.gate.pick=code==='KeyZ'?-1:code==='KeyN'?0:+code.slice(-1);
     G.gate.moved=true;audio('click');return true
   }
   if(['KeyM','KeyI','KeyE','Comma','Period','KeyH'].includes(code))return true
 }
 if(!['KeyM','KeyZ','Comma','Period','KeyG','KeyI','KeyY','KeyN','KeyU'].includes(code))return false;
 if(!inControl()){note('在驾驶位操作，或用 H 开启同屏');return true}
 if(code==='KeyG'){openGate();return true}
 if(code==='KeyU'){G.revView=!G.revView;note('倒车后视窗'+(G.revView?'已开启':'已收起'));return true}
 if(code==='KeyI'){
   G.engineOn=!G.engineOn;G.stall=0;G.throttle=0;
   audio(G.engineOn?'ignition':'engage');note(G.engineOn?'发动机已启动':'熄火 · I 重新点火',1.6);return true
 }
 if(code==='KeyY'){G.parking=!G.parking;audio('engage');note(G.parking?'手刹已拉起 · Y 释放':'手刹已松开');return true}
 if(code==='KeyZ'){changeGear(G.reverse&&!G.neutral?1:-1,G.stick);return true}
 if(code==='KeyN'){changeGear(0,true);return true}
 if(code==='KeyM'){
   if(G.stick)changeGear(G.reverse&&(!G.neutral||G.speed>.16)?-1:ratioFor(G.speed),false);
   else changeGear(G.reverse?-1:G.gear,true);
   return true
 }
 if(G.reverse&&!G.neutral){note('先停稳，按 Z 换回前进挡');return true}
 changeGear(G.neutral?1:clamp(G.gear+(code==='Period'?1:-1),1,5),true);return true
}
function powertrain(dt,gas,brake,steer,drift){
 const v=G.speed;
 G.shifting=Math.max(0,G.shifting-dt);
 if(!G.stick&&!G.reverse&&!G.neutral&&!G.shifting&&!G.clutch&&G.engineOn){
   const g=G.gear;
   if(g<5&&v>=gearMax[g]*.905)G.gear++;
   else if(g>1&&v<gearMax[g-1]*.69)G.gear--;
   if(g!==G.gear){G.shifting=.16;audio('click')}
 }
 const gear=G.reverse?1:G.gear;
 const cap=G.reverse?5.4:gearMax[gear],fraction=v/cap;
 const connected=!G.neutral&&!G.clutch&&!G.shifting;
 G.throttle=ease(G.throttle,gas&&G.engineOn&&!brake?1:0,gas?11:23,dt);
 const rev=connected?Math.max(830,850+fraction*3920+G.throttle*325):810+G.throttle*4260;
 G.rpm=ease(G.rpm,G.engineOn?Math.min(rev,5400):0,G.engineOn?9:6,dt);
 G.braking=!!(brake||G.parking);
 // 离合断开可以轰油，动力不会传到车轮。松油后不靠怠速向前爬。
 const driveOn=gas&&!G.braking&&G.engineOn&&connected;
 if(driveOn&&G.stick&&gear>2&&v<1.45){
   G.stall+=dt;
   if(G.stall>.58){
     G.engineOn=false;G.throttle=0;audio('bump');note('高挡起步熄火 · I 点火，按住 G 选 1 挡',4);
     event(names[0]+'用'+gear+'挡起步，发动机熄火',0)
   }
 }else if(G.engineOn)G.stall=gear>2&&v<1.45?Math.max(0,G.stall-dt*1.65):0;
 if(driveOn&&G.engineOn){
   G.started=true;
   // 低挡扭矩大，高挡起步乏力，货物重量影响加速和制动距离。
   const torque=G.reverse?4.38:[0,7.35,6.18,5.17,4.32,3.52][gear];
   const lug=gear<2?1:clamp(v/(gearMax[gear-1]*.55),gear===2?.55:.14,1);
   const pull=torque*lug*(1-.24*Math.max(0,fraction-.58)*2.2)*(.34+.66*G.throttle)/(1+G.weight);
   G.speed=v>cap?Math.max(cap,v-dt*4.6):Math.min(cap,v+dt*pull*(drift?.55:1)*G.edge.traction)
 }else{
   const drag=brake&&keys.Space?16.6/(1+G.weight*.48):G.parking?11:brake?8.65:connected&&G.engineOn?2.11+v*.097+1.4/gear:1.29+v*.045;
   G.speed=Math.max(0,v-dt*drag)
 }
 // 低速能打满，速度上升后同样的键程只给较小的前轮角。
 G.steer=ease(G.steer,steer,steer?7.4:13.6,dt);
 G.wheelAngle=G.steer*(.454/(1+.0063*v*v))*(drift?1.28:1)
}
function drawGate(){
 const b=G.gate,el=$('gearbox');if(!b){el.hidden=true;return}
 el.hidden=false;
 const positions=[[110,83],[36,26],[36,142],[110,26],[110,142],[184,26],[184,142]];
 const i=b.pick<0?6:b.pick,[x,y]=positions[i];
 const slots=positions.map(([x,y],j)=>'<g class="'+(i===j?'chosen':'')+'"><circle cx="'+x+'" cy="'+y+'" r="'+(j?17:12)+'"/><text x="'+x+'" y="'+(y+6)+'">'+(j?j===6?'R':j:'N')+'</text></g>').join('');
 change('gearbox','<div class="gbTitle"><span>离合已踩下</span><b>'+Math.round(G.rpm/100)*100+' rpm</b></div><svg viewBox="0 0 220 168"><path d="M36 26V142M110 26V142M184 26V142M36 83H184" class="gridGear"/><path d="M110 83H'+x+'V'+y+'" class="traceGear"/>'+slots+'</svg><b>松开 G · '+(i===0?'空挡':i===6?'倒挡':'挂入 '+i+' 挡')+'</b><small>'+(duo?'逗号 / 句号或小键盘选挡　N 空挡　Z 倒挡':'移动鼠标或按 1–5、N、Z 选挡')+'</small>')
}
