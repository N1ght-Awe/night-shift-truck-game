const test=require('./bench.cjs'),assert=require('node:assert/strict');
test(async({p,run,click,step,photo,key,tap,errors,show,wait})=>{
 const party=async(a,i)=>p.locator('[data-party="'+a+'"]'+(i?'[data-id="'+i+'"]':'')).first().click({timeout:3500});
 const check=async expr=>assert(await run('!!('+expr+')'),expr);
 await check('lineup.plan.length===1');
 await click('crew-plan');await party('size',3);await party('lead',2);await wait(550);await photo('free-party');await party('save');
 await check('lineup.size===3&&lineup.id(0)===2');
 await click('crew-plan');await party('size',1);await party('save');await click('yard');await step(.63);
 await check('lineup.solo&&lineup.id(seat)===2');
 await tap('f');await tap('e');await tap('f',1.7);await show('yard');
 await tap('Tab',.1);await tap('e',.41);await show('ride');
 await run('window.qaView()');
 await check('!G.bazaar&&lineup.size===1&&lineup.has(0)&&lineup.id(0)===2&&!truck.people[1].root.visible');
 console.log('PLAY OK',await run('[G.total,G.travel?.length,names[seat],lineup.here]'));
 if(process.argv.includes('--brief')){
    console.log('places',await run('[G.miles.lane.length,G.miles.calls.length,G.miles.pumps.length,G.miles.boxes.length,G.miles.enabled]'));
    await check('nightMiles.eligible()&&G.miles.calls.length');
    await run('(()=>{let c=G.miles.calls[0];G.s=c.s-4.48;G.x=0;G.ang=0;G.speed=0})()');
    await step(.1);await tap('r',.1);await photo('free-satchel');
    await check('trace()?.postbag');await tap('e',.8);
    console.log('bag',await run('[G.miles.calls[0].state,hands.map(h=>h?.o?.kind)]'));
    await check('G.miles.calls[0].state===2');
    await run('G.s=G.miles.calls[0].to');await step(.11);await check('G.miles.total===22');
    await run('G.s=G.miles.lane[0].s-13;G.x=0;G.ang=0;yaw=0;pitch=-.13;G.miles.tipTo=-1;G.speed=9.6;G.started=true');
    await step(.12);await photo('free-miles');
  }
  if(process.argv.includes('--tools')){
   await tap('Tab',.15);await wait(420);await photo('free-access');
   for(const n of [1,4,2,3,3]){
     if(!await run('easy.showing'))await tap('Tab',.11);
     await p.locator('[data-quick="borrow'+n+'"]').click({timeout:2500});
     await step(.09);console.log('kit',n,await run('duty()'));
   }
   await check('!duty()&&seat===0&&lineup.solo');
 }
 assert.deepEqual(errors,[])
},{station:0,wh:[1440,810]}).catch(e=>{console.error(e.stack);process.exitCode=1});

