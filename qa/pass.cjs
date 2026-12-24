const bench=require('./bench.cjs'),assert=require('node:assert/strict');
bench(async({key,run,p,step,tap,open,photo,visit,click,walk})=>{
 const runMode=async(action)=>{
   await visit(0);await click('yard');await step(.5);await tap('h',.32);await tap('r',.74);await tap('e',.58);
   const item=await run("hands.find(h=>h?.o)?.o?.kind");assert(item);
   await key('g');await step(.02);
   const delay=await run("G.bazaar.volley?.o.flight.span");assert(delay,'No pass');
   await step(delay-.394);
   if(action!=='bop')await key('End');
   await step(.31);
   if(action==='catch')await tap('l',.05);
   if(action==='dodge')await photo('leap-catch');
   await step(.44);
   const result=await run("(()=>{const s=G.bazaar;return [s.quips,s.volleys,G.log.at(-1)?.msg,s.note,s.other.hands.find(h=>h?.o)?.o?.kind,s.volley?.o?.kind,crew[0].p.y]})()");
   console.log(action,item,JSON.stringify(result));
   if(action==='bop')assert.equal(result[0],1);
   if(action==='dodge'){assert.equal(result[0],0);assert(result[2].includes('鞋底'));assert(/跳过|鞋底/.test(result[3]));await photo('leap-dodge')}
   if(action==='catch'){assert.equal(result[1],1);assert.equal(result[4],item);assert(result[2].includes('跳起来接住'));await photo('leap-grab')}
 };
 for(const action of ['bop','dodge','catch'])await runMode(action);
}).catch(e=>{console.error(e);process.exitCode=1})
