// 排练两人站位后用游戏按键起跳；画面由游戏实时渲染。
const bench=require('./bench.cjs');
bench(async({p,run,open,visit,step,tap,walk,key,photo,click})=>{
 await visit(0);await click('yard');await step(.49);await tap('h',.41);
 await walk('ArrowLeft',.46,.34);
 await tap('r',.55);await tap('e',.53);await key('g');await step(.05);
 const delay=await run("G.bazaar.volley.o.flight.span");await step(delay-.413);await key('End');await step(.24);
 await photo('air-pass');await step(.13);await photo('jump-over');await step(.34);await photo('flying-cola');
 await open(5);await tap('h',.32);
 await run("(()=>{let s=G.bazaar;for(const [i,x,z] of [[seat,-2.9,-10.89],[0,-1.325,-13.912]]){const c=crew[i];c.p.copy(s.local(s.edge+x,.91,z));c.v.set(0,0,0);jumpMotion.clear(c)}bazaar.turnTo(s.local(s.edge+.112,1.175,-13.416))})()");
 await step(.71);await tap('Home',.52);await p.keyboard.down('ArrowUp');await key('End');await step(.326);
 await photo('sky-pair');await p.keyboard.up('ArrowUp');await key('h');await step(.041);await photo('sky-solo');
 console.log(await run('[t,duo,crew.map(c=>jumpMotion.airborne(c))]'))
},{wh:[1500,892]}).catch(e=>{console.error(e);process.exitCode=1})
