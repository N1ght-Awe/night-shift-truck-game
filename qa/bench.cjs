const lab=require('./lab.cjs');
module.exports=(callback,opts={})=>lab(async k=>{
 const {p,run,wait,key,click,snap}=k;
 k.waitFrame=async()=>p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))));
 k.step=async(n,expr='')=>run('(()=>{for(let n=0;n<'+Math.floor(n*90)+';n++)window.realTick(1/90);if(playing()){focus=trace();hud()}'+(expr?'return '+expr:'')+'})()');
 k.tap=async (code,sec=.71)=>{await key(code);await k.step(sec)};
 k.walk=async (code,sec,end=.11)=>{await p.keyboard.down(code);await k.step(sec);await p.keyboard.up(code);await k.step(end)};
 k.photo=async name=>{await run("window.qaFrames=3");await k.waitFrame();await snap(name)};
 k.open=async (station)=>{if(station!=null)await k.visit(station);await click('map-demo');await k.step(.5);if(!await k.run('G.bazaar?.q?.name'))throw Error('进站失败')};
 k.report=async label=>console.log(label,await run('JSON.stringify((()=>{const s=G.bazaar;return [s?.q?.fair?.kind,crew[seat].p.toArray(),hands[0]?.o?.stall,hands[0]?.o?.p.toArray(),s&&bazaar.look()?.stall,s?.q&&promenade.target(s,seat),s?.q?.fair.mask,s?.note,s?.basket?.map(o=>o.stall),+meta.cash]})(),(k,v)=>typeof v==="number"?+v.toFixed(2):v)'));
 await callback(k)
},{...opts,code:"window.qaFrames=0;window.qaView=view;view=()=>{if(window.qaFrames>0){window.qaFrames--;window.qaView()}};window.realTick=tick;tick=dt=>{if(!playing())window.realTick(dt)};"+(opts.code||'')})

