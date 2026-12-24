'use strict';
const bench=require('./bench.cjs'),assert=require('node:assert/strict');
bench(async ({run,p,step,key,tap,open,photo,visit,walk})=>{
 let reached=0,stamps=0;
 for(let i=1;i<=8;i++){
   await open(i);
   await tap('F6',.69);
   const dist=await run("(()=>{const v=G.bazaar.trace.p.clone().sub(crew[seat].p);return Math.hypot(v.x,v.z)})()");
   await walk('w',dist/2.9,.36);
   const coords=await run("(()=>{let s=G.bazaar,w=s.street(crew[seat].p);return [s.q.name,(w.x-s.edge).toFixed(2),w.z.toFixed(2)]})()");
   await tap('F6',.63);await photo('post-'+i);
   if(coords[2]<-9.94)reached++;
   const go=async()=>{await p.keyboard.down('w');await key('Space');await step(.654);await p.keyboard.up('w');await step(.55)};
   await go();await tap('F6',.7);await go();
   const ok=await run('G.bazaar.q.jumpMark.solo');
   if(ok)stamps++;
   console.log(i,coords,ok?'两箱落地':'需要调方向');
 }
 console.log('reached',reached,'stamps',stamps);
 assert(reached===8&&stamps===8);
},{wh:[1000,662]}).catch(e=>{console.error(e);process.exitCode=1})
