'use strict';
const bench=require('./bench.cjs'),assert=require('node:assert/strict');
bench(async ({run,p,step,key,tap,open,photo,visit,walk})=>{
 const state=async n=>console.log(n,await run("(()=>{const s=G.bazaar;return [s.q.name,+yaw.toFixed(3),s.note,...[...new Set([seat,0])].map(i=>{let c=crew[i],w=s.street(c.p);return [+(w.x-s.edge).toFixed(2),+w.y.toFixed(2),+w.z.toFixed(2),jumpMotion.state(c)?.on?.id]})]})()"));
 const stride=async (keyName,jumpKey,duration,settle=.67)=>{await p.keyboard.down(keyName);await key(jumpKey);await step(duration);await p.keyboard.up(keyName);await step(settle)};
 const aimBox=async ()=>{await tap('F6',.83);await state('aim')};
 await open();await aimBox();
 const d=await run("(()=>{const v=G.bazaar.trace.p.clone().sub(crew[seat].p);return Math.hypot(v.x,v.z)})()");
 await walk('w',d/2.9,.51);await state('approach');await aimBox();await photo('boxes');
 await stride('w','Space',.655);await state('1');await photo('stampA');
 await aimBox();await stride('w','Space',.659);await state('2');await photo('stampB');
 console.log('单人',await run('G.bazaar.q.jumpMark'));assert(await run('G.bazaar.q.jumpMark.solo'),'没有踩出双响');
 await tap('h',.35);
 const prep=async()=>run("(()=>{const s=G.bazaar;for(const [i,j] of [[seat,0],[0,1]]){const c=crew[i],b=s.jumpPost.boxes[j];c.p.copy(s.local(s.edge-1.18,.92,b.z));c.v.set(0,0,0);jumpMotion.clear(c)}s.jumpPost.last=null})()");
 await prep();await step(.3);
 await key('Home');await aimBox();await photo('team-at-post');
 await p.keyboard.down('ArrowUp');await p.keyboard.down('w');await key('End');await key('Space');
 await step(.63);await p.keyboard.up('w');await p.keyboard.up('ArrowUp');await step(.18);await state('duo');
 await photo('team-hit');
 assert(await run('G.bazaar.q.jumpMark.pair'),'没有合拍');
 await step(.92);await state('rest');
 await tap('h',.46);await tap('F6',.56);
 await walk('s',.68,.15);await state('off box');
 await step(.96);await state('floor');assert(await run('!jumpMotion.airborne(crew[seat])&&!jumpMotion.state(crew[seat]).on'),'悬空');
}).catch(e=>{console.error(e);process.exitCode=1})
