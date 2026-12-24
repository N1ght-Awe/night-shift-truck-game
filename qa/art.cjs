// 只截单一画面，直接定位到签收线，不做整趟通关。
const b=require('./bench.cjs'),assert=require('node:assert/strict');
const pick=process.argv.slice(2),want=name=>!pick.length||pick.includes(name),some=(...ns)=>ns.some(want);
b(async({p,run,tap,walk,step,click,photo,key,wait,snap,errors})=>{
 const shot=async n=>{if(!want(n))return;if(await run("mode!=='drive'"))await p.mouse.move(9,15);if(await run('pause'))await run('window.qaView()');await wait(330);await photo('art-'+n);console.log(n)};
 const home=async()=>{await run("if(schoolTrip.open())schoolTrip.leave();else enterMenu('home')");await wait(110)};
 await shot('home');if(want('home2k')){await p.setViewportSize({width:2560,height:1440});await wait(750);await p.screenshot({path:require('path').join(__dirname,'art-home2k.png'),type:'png'});await p.setViewportSize({width:1360,height:768})}
 if(want('prefs')){
    await p.setViewportSize({width:1280,height:720});await click('video');
    const choose=(k,v)=>p.locator('[data-pref="'+k+'"][data-val="'+v+'"]').click({timeout:3000});
    await choose(0,3);await choose(2,1);await choose(3,1);
    const pref=await run("[canvas.width,canvas.height,cabScreen.shake,softGrip.mode]");
    console.log('画质及互动',pref);assert.deepEqual(pref,[2560,1440,.26,1]);
    await shot('prefs');await p.locator('[data-postreset]').click({timeout:3000});await click('back');
    assert.deepEqual(await run("[canvas.width,canvas.height,cabScreen.shake,softGrip.mode]"),[1280,720,1,0]);
    await p.setViewportSize({width:1360,height:768})
 }
 if(want('compact')){await p.setViewportSize({width:930,height:580});await shot('compact');await p.setViewportSize({width:1360,height:768})}
 if(want('club')){await click('arcade');await shot('club');await click('main')}
 if(want('room')){await click('lan-room');await shot('room');await p.locator('[data-lan="close"]').first().click({timeout:1800}).catch(()=>{});await home()}
 if(some('canteen','shake','hand')){
   await click('night-tray');await shot('canteen');
   await p.locator('[data-dish-ride="2"]').first().click({timeout:2700});await step(.43);
   await walk('w',2.2,.06);await tap('Tab',.08);await p.locator('[data-quick="dish"]').click({timeout:2750});await step(.27);
   await shot('hand');const pulled=await run('nightDish.held');console.log("握住夹单",pulled);assert(pulled);
   for(let k=0;k<5;k++){await p.mouse.wheel(0,k%2?250:-250);await step(.19)}
   await shot('shake');console.log("手摇",await run('[nightDish.score,nightDish.kind,nightDish.held]'));
   await home()
 }
 if(some('tutor','lesson','training')){
   await click('school');await walk('w',.25,.58);await shot('tutor');
   if(some('lesson','training')){await tap('f');await tap('e');await tap('f',1.6);await tap('e');await shot('lesson');await tap('e');await walk('w',2.46,.1);await shot('training')}
   await home()
 }
 if(some('yard','cargo','bill','ride','book','signed','extra','companion','plain','wheels','pass','pause','album','ride2k')){
   await click('yard');await step(.55);await tap('f');await shot('yard');await tap('e');await shot('cargo');await tap('f',1.66);await tap('Tab',.04);
   if(await p.locator('[data-side="1"]').count()&&some('extra','ride','ride2k','companion','signed','album'))await p.locator('[data-side="1"]').first().click();
   await shot('bill');await tap('e',.65);
   assert(await run('!G.bazaar&&playing()&&G.goods[0]===1'));await shot('plain');
   await walk('w',2.56,.12);await shot('ride');console.log('搭单',await run('[nightDish.kind,nightDish.score,nightDish.bonus]'));
   if(want('ride2k')){
     await p.setViewportSize({width:2560,height:1440});await run("resize();hud();window.qaView()");
     assert.deepEqual(await run("[canvas.width,canvas.height]"),[2560,1440]);await wait(350);
     await p.screenshot({path:require('path').join(__dirname,'art-ride2k.png'),type:'png'});await p.setViewportSize({width:1360,height:768})
   }
   if(want('book')){await tap('Tab',.1);await shot('book');if(want('fun')){await p.locator('[data-quick=page2]').click({timeout:2700});await shot('fun')}await tap('Tab',.1)}
   if(want('pause')){await tap('Escape',.1);await shot('pause');await tap('Escape',.1)}
   if(want('wheels')){await p.setViewportSize({width:930,height:580});await shot('wheels');await p.setViewportSize({width:1360,height:768})}
   if(some('companion','pass')){await tap('3',.43);await shot('companion');await tap('1',.3)}
   if(want('extra')){await run("G.s=G.total*.52");await step(.22);await shot('extra')}
   if(some('signed','album')){await run("G.s=G.total;G.speed=0;G.x=0;G.ang=0;G.started=true;finish()");await shot('signed');await p.locator('[data-photo=next]').click({timeout:3400});await p.locator('[data-photo=snap]').click({timeout:3400});assert(await run('rideAlbum.count()===1'));await p.locator('[data-go=album-open]').first().click();await shot('album');await p.locator('[data-film=close]').first().click({timeout:2100});console.log('receipt',await run('[mode,receipt?.net,receipt?.nightPlate]'))}
   await home()
 }
 if(some('market','store')){await click('start');await step(.23);await shot('market');if(want('store')){await click('gear');await shot('store')}await home()}
 if(want('practice')){await click('practice');await step(.35);await shot('practice')}
 assert.deepEqual(errors,[]);
},{station:0,wh:[1360,768]}).catch(e=>{console.error(e);process.exitCode=1})
