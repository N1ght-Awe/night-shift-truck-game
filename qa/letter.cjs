'use strict';
const bench=require('./bench.cjs'),assert=require('node:assert/strict');
// 固定为飞信局，保留实际人物、相机与信件轨迹求解器。
bench(async({run,tap,open,step,photo,key})=>{
 await open(3);
 assert.equal(await run('G.bazaar.q.fair.kind'),'post');
 await run('G.bazaar.q.fair.seed=0');
 let closest=50;
 for(let k=0;k<6;k++){
   if(k===2)await tap('h',.71);
   const d=await run("(()=>{const s=G.bazaar,items=s.items.filter(o=>o.task?.kind==='post');let nearest=50;for(let i=0;i<89;i++){if(i===0){jumpMotion.ask(crew[seat]);if(duo)jumpMotion.ask(crew[0])}window.realTick(1/90);for(let a of items)for(let idx of duo?[seat,0]:[seat])nearest=Math.min(nearest,a.p.distanceTo(crew[idx].p.clone().add(V(0,.83+jumpMotion.eyeDip(crew[idx]),0))))}return nearest})()");
   closest=Math.min(closest,d);
   if(k===0){await tap('Space',.23);await photo('flight-up');await step(.71)}
 }
 console.log('最近距离',closest,'m');assert(closest>.71);
 await tap('F4',.69);await tap('e',.45);
 const got=await run("hands.find(h=>h?.o)?.o?.task?.kind");
 console.log('接回',got);assert.equal(got,'post')
},{transform:s=>s.replace('types[x];\n   return {kind,name,help,action,place,value,labels,colors,mask','types[3];\n   return {kind,name,help,action,place,value,labels,colors,mask')}).catch(e=>{console.error(e);process.exitCode=1})
