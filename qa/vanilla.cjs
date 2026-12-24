// 发行页面不打注入补丁，按键和点击均由独立的无头浏览器发出。
const lab=require('./lab.cjs'),assert=require('node:assert/strict');
lab(async({p,key,click,wait,snap})=>{
 assert.equal(await p.title(),'夜路快递 · 同车出发');
 assert(await p.evaluate(()=>!window._probe&&!window.realTick));
 await click('street-play');await p.waitForSelector('body.promenade #plazaHud .plRight footer:visible',{timeout:7000});
 await p.evaluate(()=>{window.seen=[];new MutationObserver(()=>seen.push(document.body.dataset.jump)).observe(document.body,{attributes:true,attributeFilter:['data-jump']})});
 await key('Space');await p.waitForFunction(()=>seen.includes('land')&&seen.includes('ground'));
 console.log('station',await p.evaluate(()=>seen));
 await key('h');await p.waitForSelector('body.duo #plazaHud .plLeft footer:visible',{timeout:7000});
 await key('End');await key('Space');await p.waitForFunction(()=>seen.filter(x=>x==='ground').length>=2);
 await key('Tab');await p.waitForSelector('.plBill:visible,.stBill:visible,#modal:not([hidden])');
 console.log('本机同屏、跳跃、装车单',await p.evaluate(()=>document.body.className));
 await p.setViewportSize({width:920,height:562});await wait(380);await snap('check-bill');
},{station:0,vanilla:true,wh:[1360,790]}).catch(e=>{console.error(e);process.exitCode=1})
