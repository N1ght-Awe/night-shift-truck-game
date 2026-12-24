const bench=require('./bench.cjs'),assert=require('node:assert/strict');
bench(async({p,run,key,tap,step,click,visit,walk,open,photo})=>{
 await visit(0);
 await click('duo');await click('charter-open');await click('audit-risk');await click('audit-go');
 await step(.4);await tap('3');await tap('r');
 console.log('audit',await run("[duo,!!G.parcelCase,seat,G.parcelCase?.boxes.map(b=>b.check.need)]"));
 await tap('x',.39);
 assert(await run("duo&&G.parcelCase.boxes.some(b=>b.check.flag)&&!crew[seat].walking&&!jumpMotion.airborne(crew[seat])"));
 await tap('F6',.26);assert(await run("jumpMotion.airborne(crew[seat])&&G.parcelCase.boxes.some(b=>b.check.flag)"));
 console.log('PASS  X 保留验货，F6 起跳');
 await visit(0);await click('practice');await step(.65);
 await tap('Space',.26);
 console.log('rescue',await run('[seat,crew[seat].walking,jumpMotion.airborne(crew[seat]),practice]'));
 await tap('x',.06);assert(await run("crew[seat].loose&&!jumpMotion.airborne(crew[seat])"));
 console.log('PASS  练习场跳起后切换布娃娃');
 await open(5);
 await tap('Space',.3);await tap('Tab',.15);assert(await run('pause'));
 await tap('Enter',.23);
 console.log('return',await run('[seat,pause,!!G.bazaar,document.body.dataset.jump,!!G.supply?.open]'));
 assert(await run("!pause&&!G.bazaar&&!crew.some(c=>jumpMotion.airborne(c))&&document.body.dataset.jump==='ground'"));
 console.log('PASS  腾空时进装车单，返回驾驶无残余位移');
 await visit(0);await click('yard');await step(.4);
 await tap('h',.32);await tap('Space',.18);await tap('End',.13);await tap('h',.23);
 await step(.91);
 assert(await run('!duo&&!crew.some(c=>jumpMotion.airborne(c))&&crew.every(c=>isFinite(c.p.y)&&c.p.y<1.06)'));
 console.log('PASS  腾空中合屏');
}).catch(e=>{console.error(e);process.exitCode=1})
