const bench=require('./bench.cjs'),assert=require('assert/strict');
bench(async ({p,run,tap,step,photo,click,key,errors})=>{
 const check=async expr=>assert(await run('!!('+expr+')'),expr);
 const test=async name=>{
  await run("pitch=1.025;if(G.bazaar)bazaar.mouse({})");await step(.25);
  await p.mouse.move(633,355);await run('pitch=1.02');await p.mouse.down();await step(2.3);
  await check("hands[0]?.miss&&hands[0].age>2&&hands[0].p.distanceTo(eye())>2.8");
  await p.mouse.wheel(0,-300);await step(.33);
  await check("hands[0]?.len>4&&hands[0].p.distanceTo(eye())>4");
  await p.mouse.up();await step(.27);await check("!hands[0]");
  await p.mouse.click(633,355,{button:'right'});await step(1.5);
  await check("hands[1]?.miss&&hands[1].sticky");
  await p.mouse.click(633,355);await step(1.5);await check("hands.every(h=>h?.miss&&h.sticky)");
  await run("pitch=.44");await step(.5);await photo(name+"-hold");
  await p.mouse.click(633,355,{button:'right'});await step(.2);await check("!hands[1]&&hands[0]?.miss");
  if(name==='yard')await tap('r',1.02);else{await run("aimAt(goods[0].p)");await step(.4)}
  await check('hands[0]?.o&&hands[0].sticky');await photo(name+'-caught');
  await p.mouse.click(633,355);await step(.32);await check("!hands[0]");assert.deepEqual(errors,[]);
  console.log(name,'双手持续伸展、滚轮、再按收手、扫中抓取通过')
 };
 await click('yard');await step(.65);await test('yard');
 await run("bazaar.mouse({});pitch=1.16");await p.mouse.click(633,355);await step(.62);
 await tap('r',.92);await check('hands[0]?.o?.stall===1');
 await tap('f',1.77);await check("hands[0]?.miss&&hands[0]?.sticky&&count()===1");await photo("continuous");
 await tap('r',1.1);await check('hands[0]?.o?.stall===2');await photo('continuous-pick');
 await tap("q",1.2);await check("!hands[0]");console.log("PASS 传货后保持伸手，转向下件自动牵引，Q 收回");
 await run("bazaar.leave();enterMenu('home')");
 await click('practice');await step(.6);await test('road')
},{station:0}).catch(e=>{console.error(e);process.exitCode=1})

