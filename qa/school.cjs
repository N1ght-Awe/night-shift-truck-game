const b=require('./bench.cjs'),assert=require('node:assert/strict');
b(async({p,click,tap,run,step,photo,walk,key,show,errors})=>{
 const stat=()=>run("[schoolTrip.state?.stage,schoolTrip.state?.dialog,pause,G.s,G.x,G.speed,G.total,G.edge.stuck,crew.some(c=>c.loose),G.reverse]");
 const initial=await run("localStorage.getItem(SAVE)");
 await photo("school-home");await click("school");await step(.35);
 await walk('w',.31,.75);await photo("school-find");console.log('walk',await stat());
 await tap('e',.51);await show("picked");assert(await run("hands.some(h=>h?.o?.stall<6)"));
 await p.mouse.wheel(0,200);await step(.52);await photo('school-carry');
 await tap('f',1.57);console.log('load',await stat());
 assert.equal(await run('schoolTrip.state.stage'),4);
 await tap('e',.12);await photo('school-bill');await tap('e',.58);console.log('road',await stat());
 assert(await run('!pause&&!G.bazaar&&G.speed===0&&G.total===99'));
 await step(3);assert(await run("G.s===0&&G.speed===0"));
 await p.keyboard.down('w');await step(4.3);await photo("school-drive");
 for(let i=0;i<116;i++){if(await run("G.total-G.s<G.speed**2*(1+G.weight*.48)/33.2+1.8"))break;await step(.08)}
 console.log('brake',await stat());await p.keyboard.up('w');await walk('Space',2.8);
 console.log("arrived",await stat());await photo('school-stopped');
 assert(await run("inBay()&&G.speed===0"));
 await tap("e",.2);await photo("school-done");
 assert(await run("schoolTrip.state.dialog==='done'"));await p.locator('[data-school=quit]').click();
 assert.equal(await run('localStorage.getItem(SAVE)'),initial);console.log('PASS 流程和存档',errors)
},{station:0,wh:[1360,768]}).catch(e=>{console.error(e);process.exitCode=1})
