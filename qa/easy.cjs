const b=require('./bench.cjs'),assert=require('node:assert/strict');
b(async({p,run,tap,visit,walk,photo,key,step,click,open,errors})=>{
 const menu=async()=>{await p.mouse.click(602,310,{button:'middle'});await step(.18);assert(await run('easy.showing&&pause'))};
 const select=async a=>{if(a.startsWith('meme')||a.startsWith('equip'))await p.locator('[data-quick="page'+(a.startsWith('meme')?2:1)+'"]').click();await p.locator('[data-quick="'+a+'"]').click({timeout:3200});await step(.63)};
 await click('yard');await step(.48);await menu();await photo('quick-yard');
 await select('mode');await select('mode');await select('mode');await select('KeyR');
 await tap('e');assert(await run("hands.some(h=>h?.o?.stall===0)"));
 await tap('f',1.4);await tap('Tab',.05);await tap('e',.4);
 assert(await run('playing()&&!G.bazaar&&G.speed===0&&G.goods[0]===1'));
 await walk('w',1.54);await walk('Space',1.86);const at=await run('G.s');
 await walk('s',.88);assert(await run("G.reverse&&G.s<"+at));
 await walk("Space",.87);await walk('w',.64);assert(await run("!G.reverse&&G.speed>0"));
 await tap("Tab");await photo('quick-road');await select("Digit3");assert.equal(await run("seat"),2);
 await menu();await select("meme1");await photo("quick-meme");assert.deepEqual(errors,[]);
 await visit(0);await click("practice");await step(.36);await menu();await select('equip1');
 console.log('装备',await run("outfit.heldKit()?.kind"));assert(await run("!!outfit.heldKit()"));
 await open(1);await menu();await select('page1');await select('F3');assert(await run("G.bazaar.visit==='站长'"));
 await p.setViewportSize({width:928,height:600});await photo('quick-town');await menu();await photo('quick-townbook');await select('back');
 await visit(0);await photo('small-home');await click('school');await step(.45);
 await tap('Escape');await photo('small-pause');await tap('e');await tap('f');await tap('e');await tap('f',1.5);await tap('e');await tap('e');
 assert(await run("schoolTrip.road&&!pause"));await walk('w',7.6);await walk('Space',2);
 console.log('开过站',await run("[G.s,G.speed,G.reverse]"));assert(await run("G.s>G.total+7"));
 await p.keyboard.down('s');for(let j=0;j<119;j++)if(await step(.125,'inBay()'))break;await p.keyboard.up('s');await walk('Space',1);
 await tap('e');assert.equal(await run('schoolTrip.state.dialog'),'done');
 console.log('PASS 手册、点取装备、换座、站点操作、练习过站倒车与签收')
},{station:0,wh:[1280,720]}).catch(e=>{console.error(e);process.exitCode=1})
