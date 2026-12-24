'use strict';
module.exports=({sub,insert,patch,src})=>{
 const e=(name,a,b)=>patch('ramble/'+name+'.js',a,b),r=(a,b)=>sub('runtime',a,b);
 sub('playacts','const g=G.act;if(!g)return;\n   const u=t-g.at,d=g.data;', 'const g=G.act;if(!g)return;\n   if(carLink.live&&g.from!==seat){roomSim.as(g.from,tick);return}\n   const u=t-g.at,d=g.data;');
 sub('playacts','return {start,reply,call,tick,stop,point,key,paintUI', `function networkPose(a){
    if(!a.length){if(G.act)stop();return}
    const [which,from,at,x,z]=a;
    if(!Number.isInteger(which)||!acts[which]||!Number.isInteger(from)||!crew[from])return;
    if(G.act&&G.act.from===from&&Math.abs(G.act.at-at)<.01)return;
    stop();const data=acts[which];
    G.act={data,which,from,to:-1,axis:V(x,0,z),at,awaitDriver:false,heard:false,reply:data.reply,life:data.duration}
 }
 return {networkPose,start,reply,call,tick,stop,point,key,paintUI`);
 insert('car-link');insert('room-mark');insert('room-sim');
 sub('game','if(schoolTrip.open())return;try{','if(schoolTrip.open()||carLink.active)return;try{');
 sub('game','const length=schoolTrip.road?99:','const length=carLink.road?274:schoolTrip.road?99:');
 sub('game','if(schoolTrip.road){G.hazards=[];', 'if(carLink.road){G.hazards=[{s:96,x:-1.68,r:.74},{s:179,x:1.62,r:.78}];G.pitCount=2;G.thief=true;G.limit=0}if(schoolTrip.road){G.hazards=[];');
 sub('road','(end===99&&route===0?.083:1)','(end===99&&route===0?.083:end===274&&route===0?.45:1)');
 sub('ui','function hud(){easy.hud();','function hud(){if(carLink.live){roomSim.hud();return}easy.hud();');
 r('function pauseGame(show){if(schoolTrip.open())','function pauseGame(show){if(carLink.live){if(show&&!roomSim.waiting())roomSim.openMenu();return}if(schoolTrip.open())');
 r('if(easy.handle(e)){','if(carLink.key(e)||easy.handle(e)){');
 r("document.addEventListener('keyup',e=>{keys[e.code]=false;","document.addEventListener('keyup',e=>{if(carLink.live){roomSim.keyUp(e);return}keys[e.code]=false;");
 r('softGrip.down(e.button===0?0:1)','if(carLink.live)roomSim.button(e.button===0?0:1,true);else softGrip.down(e.button===0?0:1)');
 r('softGrip.up(e.button===0?0:1)','if(carLink.live)roomSim.button(e.button===0?0:1,false);else softGrip.up(e.button===0?0:1)');
 r('t-md.at<.39&&playing())easy.open()', 't-md.at<.39&&playing()){if(carLink.live)roomSim.openMenu();else easy.open()}');
 r('if(playing()){e.preventDefault();schoolTrip.wheel();','if(playing()){if(carLink.live&&roomSim.waiting())return;e.preventDefault();if(carLink.live){roomSim.wheel(e);return}schoolTrip.wheel();');
 r('if(G.bazaar?.q)promenade.before(G.bazaar,dt);','if(carLink.live){roomSim.before(dt);if(carLink.guest){roomSim.guestTick(dt);return}}if(G.bazaar?.q)promenade.before(G.bazaar,dt);');
 r('schoolTrip.update();return}', 'schoolTrip.update();if(carLink.live)roomSim.next(dt);return}');
 r('if(!G.fall)walk(dt);','if(!G.fall){if(carLink.live)roomSim.moveRoad(dt);else walk(dt)}');
 r('drive(dt);if(G.fall){','if(carLink.live)roomSim.pilot(dt);else drive(dt);if(G.fall){');
 r('physics(dt);teamStep(dt);routes.step(dt);','physics(dt);if(!carLink.live){teamStep(dt);routes.step(dt)}');
 r('critterArt.step(dt)}','critterArt.step(dt)}if(carLink.live)roomSim.next(dt);');
 r('rideFluid.finish(c,person,self);','rideFluid.finish(c,person,self);if(carLink.live)roomSim.look(c,person);');
 sub('elastic','i===partnerIndex?partnerHands[j]:null,','i===partnerIndex?partnerHands[j]:carLink.live?roomSim.peerHands(i)?.[j]:null,');
 sub('elastic','actor=self||i===partnerIndex,','actor=self||i===partnerIndex||roomSim.active(i),');
 // 第三人也能抓同一件货。每人施力一次，再对全车只做一次重力、碰撞和损坏。
 sub('physics','const held=o=>hands.some','const held=o=>(carLink.live?roomSim.all():hands).some');
 sub('physics','c.gripPoint=null;c.pullGoal=null}\n for(let i=0;i<2;i++){','c.gripPoint=null;c.pullGoal=null}\n function tether(){const me=crew[seat],a=eye(),d=dir();\n for(let i=0;i<2;i++){');
 sub('physics',' for(let c of crew){\n if(!c.loose){\n   if(c.tugZ){',' }\n tether();if(carLink.live)roomSim.peers(tether);\n for(let c of crew){\n if(!c.loose){\n   if(c.tugZ){');
 sub('physics','const automatic=c.botRescue||by<0;','const automatic=c.botRescue||by<0;if(carLink.live)roomSim.rescueOK(c,by,automatic);');
 sub('drive','function braced(c){return (c.i===seat','function braced(c){return (carLink.live&&roomSim.actor(c.i)?.some(h=>h?.o?.kind==="rail"))||(c.i===seat');
 e('jump','return {ask,road,','return {init,ask,road,');
 e('jump','const held=s?(c.i===0&&duo?s.other.hands:s.main):hands;','const held=carLink.live?roomSim.actor(c.i):s?(c.i===0&&duo?s.other.hands:s.main):hands;');
 e('warehouse','const all=s=>s.main.concat(s.other.hands);','const all=s=>carLink.live?roomSim.all():s.main.concat(s.other.hands);');
 e('warehouse','const taken=(s,o)=>s.main.some','const taken=(s,o)=>carLink.live?roomSim.all().some(h=>h?.o===o):s.main.some');
 e('warehouse','function reject(s,i){','function reject(s,i){if(carLink.live&&roomSim.reject(s,i))return roomSim.reject(s,i);');
 e('warehouse','s.basket.push(o);o.packed=true;o.shelf=false;o.passing=false;','s.basket.push(o);o.packed=true;o.shelf=false;o.passing=false;roomSim.packed(o,by);');
 e('bazaar','at=()=>seat===0&&','at=()=>carLink.live?(seat===carLink.here()?cur():roomSim.data(seat)||cur()):seat===0&&');
 e('bazaar','const bot=c.i!==2&&','const bot=carLink.live?!carLink.occupied(c.i):c.i!==2&&');
 e('bazaar','move(dt);if(duo)other(()=>move(dt));drift(s,dt);','move(dt);if(duo)other(()=>move(dt));if(carLink.live)roomSim.peers(()=>move(dt));drift(s,dt);');
 e('bazaar','if(duo)other(()=>drag(s,dt,allHands));','if(duo)other(()=>drag(s,dt,allHands));if(carLink.live)roomSim.peers(()=>drag(s,dt,allHands));');
 e('bazaar','if(duo)other(()=>armMotion.step(dt));','if(duo)other(()=>armMotion.step(dt));if(carLink.live)roomSim.peers(()=>armMotion.step(dt));');
 e('freeview','function mouse(e){','function mouse(e){if(carLink.live&&roomSim.waiting())return;');
};
