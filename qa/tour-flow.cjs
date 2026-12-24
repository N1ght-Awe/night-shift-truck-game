// Exercise all five independent renderers. The test stages road positions instead of re-driving full routes.
const assert=require('node:assert/strict');
module.exports=async({all,host,guest,create,pump,tick})=>{
 for(let i=2;i<5;i++){
    const p=await create(i);await p.recv("joined|"+i);await host.recv('add|'+i);await pump();await p.btn("ready");await pump();
 }
 await host.pic('5-lobby');await host.btn('start');await tick(.47);
 for(let i=0;i<5;i++)await all[i].check("seat==="+i+"&&carLink.connected()===5");
 console.log('PASS 5 个独立角色进站');
 await all[2].key('Tab');await all[2].btn('joke-2');await tick(.82);
 for(const p of all)await p.check("G.act?.from===2&&G.act?.which===2&&G.act?.line?.id==='bold'");
 await all[2].pic("5-gesture");await tick(4.8);
 console.log('PASS 全车同步梗动作和台词事件');
 for(const p of all.slice(1))await p.key("Space");await tick(.25);
 await host.check('crew.slice(1).every(c=>jumpMotion.airborne(c))');await host.pic('5-hop');await tick(.64);
 for(let i=1;i<5;i++){
   const p=all[i];for(let j=0;j<i;j++)await p.key('f')
 }
 await tick(.16);for(const p of all.slice(1))await p.key('e');await tick(.56);
 console.log('hands',await host.q("roomSim.states.map(k=>k.hands[0]?.o?.stall)"));
 await host.check('roomSim.states.slice(1).every((k,i)=>k.hands[0]?.o?.stall===i)');
 await host.pic('5-hands');for(const p of all.slice(1))await p.key('f');await tick(1.63);
 for(const p of all)await p.check('count()===4&&cart.slice(0,4).every(x=>x===1)');
 console.log('PASS 货栈四件同时交货');
 await host.key('Tab');await host.btn('depart');await tick(.72);
 const kind=await host.q("goods[roomSim.jobs[0][1]].kind");
 await guest.key('f');await tick(.17);await guest.key('e');await tick(.48);
 console.log('target',kind,await guest.stat());
 await guest.check("hands[0]?.o?.kind==='"+kind+"'");
 const give=async(i,j)=>{
   await all[i].key('f');await tick(.16);await all[j].key('e');await tick(.49);
   await all[i].check('!hands.some(h=>h?.o)');await all[j].check("hands[0]?.o?.kind==='"+kind+"'")
 };
 await give(1,2);await give(2,1);await give(1,2);
 await host.check("roomSim.jobs[0][5]===6");await give(2,3);await give(3,4);
 for(const p of all)await p.check("roomSim.jobs[0][5]===30");
 console.log('PASS 四人接力，同两人重复交接不重复计奖');
 const set=async(s,v)=>{await host.q("Object.assign(G,{ang:0,s:"+s+",speed:"+v+",x:0,started:true}).s");await tick(.16)};
 await set(37,0);await host.pic('5-gate');await tick(.22);await all[4].pic('5-last');
 await set(51,12);await host.check("roomSim.jobs[0][2]===0");
 await host.keyboard.down("Space");await tick(.5);await host.keyboard.up("Space");await tick(.31);
 console.log('gates',await host.q('roomSim.jobs'));for(const p of all)await p.check("roomSim.jobs[0][2]===1");
 await all[4].key('q');await tick(.77);
 await set(274,0);await tick(1.2);await host.key('e');await tick(.25);
 console.log("end",await host.stat());
 const bills=[];
 for(const p of all){
    await p.check("carLink.stage==='done'");bills.push(await p.locator('.roomPanel h2').textContent())
 }
 assert.equal(new Set(bills).size,1);await host.pic("5-done");console.log('PASS 五方同账',bills);
 await host.btn('back');await pump();
 for(const p of all)await p.check("carLink.stage==='lobby'&&localStorage.getItem(SAVE)==null");
 console.log('PASS 返回候车室，未改动正式存档')
}
