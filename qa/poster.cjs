// 排印现有游戏标题和封面，不展示玩家存档、按钮或输入提示。
const lab=require('./lab.cjs'),path=require('node:path'),assert=require('node:assert/strict');
lab(async({p,errors,wait})=>{
 await p.locator('#postCover').waitFor({state:'visible',timeout:5500});
 await p.addStyleTag({content:`
   #postCover > :not(.posterSky):not(.posterBrand){display:none!important}
   #postCover,#postCover *{animation:none!important;transition:none!important}
   #postCover{--logo:7.82vw;--l:4.65vw}
   #postCover .posterBrand{top:17.65vh;transform:rotate(-6deg)}
   #postCover h1{letter-spacing:.004em;-webkit-text-stroke:.027em}
   #postCover .postMotto{letter-spacing:.23em;margin-top:1.53em;font-size:1.15em}
   #postCover .postService{margin-left:.8em;letter-spacing:.18em}
   #postCover h1 i{top:-.25em;right:.37em}
 `});
 await p.evaluate(()=>document.fonts.ready.then(()=>true));await wait(450);
 assert.deepEqual(errors,[]);
 await p.screenshot({type:'png',path:path.join(__dirname,'art-title2k.png')});
 console.log('2K 标题海报已排印')
},{vanilla:true,station:0,wh:[2560,1440]}).catch(e=>{console.error(e);process.exitCode=1})

