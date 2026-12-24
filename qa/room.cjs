// Deterministic rendering test over an in-process bridge. Native TCP is checked separately.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const f=path.join(__dirname,'sandbox-room-'+process.pid+'.html');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-gpu','--enable-unsafe-swiftshader','--disable-background-networking','--disable-renderer-backgrounding','--disable-background-timer-throttling','--mute-audio']});
const errors=[],all=[],qa=`window._probe=q=>eval(q);window.paint=view;view=()=>{};window.realTick=tick;tick=()=>{};window.advance=n=>{for(let i=0;i<Math.round(90*n);i++)window.realTick(1/90);if(playing())hud()};window.snap=()=>{window.paint();window.paint();if(playing())hud()};`;
const html=fs.readFileSync(path.join(__dirname,'../game/ramble/夜路快递-同车出发.html'),'utf8');
fs.writeFileSync(f,html.replace("enterMenu('home');requestAnimationFrame(frame);",qa+"enterMenu('home');requestAnimationFrame(frame);"));
try{
 async function create(id){
   const p=await browser.newPage({viewport:{width:1192,height:690},offline:true});all.push(p);
   p.on('pageerror',error=>{console.error('ERROR',id,error.stack);errors.push(error.message)});
   p.on('request',r=>{if(/^https?:/.test(r.url()))throw Error('意外请求 '+r.url())});
   await p.addInitScript(()=>{
     window.packets=[];window.nightCarLink=2;HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject('isolated');
     window.chrome.webview={addEventListener:(t,f)=>{if(t==='message')window.incoming=data=>f({data:'nc2|'+data})},
       postMessage:x=>{if(x==='nc2|list|')incoming('list|127.0.0.1');else if(x.startsWith('nc2|host|'))incoming('host|127.0.0.1:35000#91234567');else if(x.startsWith('nc2|packet|')||x.startsWith('nc2|sample|'))packets.push(x.slice(11))}};
   });
   await p.goto(pathToFileURL(f).href);
   p.q=s=>p.evaluate(q=>_probe(q),s);
   p.check=async s=>assert(await p.q('!!('+s+')'),s);
   p.btn=async a=>p.locator('[data-lan="'+a+'"]:visible').first().click({timeout:3000});
   p.pic=async s=>{await p.evaluate(()=>snap());await p.waitForTimeout(265);await p.screenshot({path:path.join(__dirname,'team-'+s+'.jpg'),type:'jpeg',quality:92})};
   p.key=k=>p.keyboard.press(k);
   p.recv=m=>p.evaluate(s=>incoming(s),m);
   p.stat=()=>p.q('[carLink.stage,seat,t,carLink.connected(),G.s,G.speed,G.x,crew.map(c=>c.p.x.toFixed(1)),hands.map(h=>h?.o?.kind||h?.miss),cart,document.querySelector(".roomNow")?.innerText]');
   await p.locator('[data-go=lan-room]').click();return p
 }
 const host=await create(0);await host.pic('front');await host.btn('host');
 const pump=async()=>{
   for(let i=all.length-1;i>=0;i--){
     const msgs=await all[i].evaluate(()=>packets.splice(0));if(!msgs.length)continue;
     for(let j=0;j<all.length;j++)if(!i&&j||i&&!j)await all[j].evaluate(({msgs,i})=>{for(const m of msgs)incoming('data|'+i+'|'+m)},{msgs,i})
   }
   assert.deepEqual(errors,[])
 };
 const tick=async n=>{await pump();await host.evaluate(n=>advance(n),n);await pump();for(let i=1;i<all.length;i++)await all[i].evaluate(n=>advance(n),n);await pump()};
 const guest=await create(1);await guest.recv('joined|1');await host.recv('add|1');await pump();await guest.btn('ready');await pump();await host.pic('lobby');
 if(process.argv.includes('--snack')){
  await host.btn('start');await tick(.59);await guest.key('f');await tick(.17);await guest.key('e');await tick(.48);await guest.key('f');await tick(1.58);
  await host.check("count()===1");await guest.key("Tab");await host.key("Tab");
  await guest.locator('[data-side="2"]').first().click({timeout:2500});await tick(.14);await host.check('nightDish.winner()===2');
  await host.locator('[data-side="1"]').first().click({timeout:2300});await tick(.2);await guest.check('nightDish.winner()===1');
  await guest.pic('vote');await guest.btn("resume");await host.btn("depart");await tick(.31);
  await guest.check("nightDish.kind===1");await host.check("nightDish.kind===1");await guest.key("Tab");await guest.btn("dish");await tick(.49);await guest.check("nightDish.held");
  await host.keyboard.down('w');await tick(1.31);await host.keyboard.up('w');await tick(.15);
  await host.pic('soup');await guest.pic('help');await guest.check("nightDish.score>0&&nightDish.held");
  console.log('PASS 两端模拟界面投票、平票、开车和副驾伸手',await host.q('[nightDish.kind,nightDish.score,G.s]'));return
 }
 if(process.env.ROOM_PARTY==='1'){await require('./tour-flow.cjs')({all,host,guest,create,pump,tick});return}
 await host.btn('start');await tick(.64);console.log('yard',await guest.stat());
 await guest.key('f');await tick(.18);await guest.key('e');await tick(.54);await guest.pic('carry');console.log('guest picks',await guest.stat());
 await guest.check("hands[0]?.o?.stall===0");await host.check("roomSim.states[1].hands[0].o.stall===0");
 await host.key('f');await tick(.1);await host.key('e');await tick(.42);
 console.log('both',await host.stat());await host.check("hands[0]?.o===roomSim.states[1].hands[0]?.o");
 await host.key('q');await tick(.31);
 await guest.key('g');await tick(.15);await host.key('e');await tick(.34);await host.check('hands[0]?.o?.stall===0&&!roomSim.states[1].hands[0]');
 await host.key('f');await tick(1.7);console.log('packed',await host.stat());
 await host.check('cart[0]===1');await guest.check('cart[0]===1');
 await guest.key('Space');await tick(.24);await guest.check('jumpMotion.airborne(crew[1])');
 await tick(.82);await guest.keyboard.down('d');await tick(.51);await guest.keyboard.up('d');await tick(.54);
 await host.pic('yard');await guest.pic('yard2');await host.key('Tab');await host.btn('depart');await tick(.63);
 console.log('drive',await guest.stat());await guest.check('seat===1&&G.total===274&&!G.bazaar');
 await guest.key('f');await tick(.16);await guest.key('e');await tick(.3);console.log('grab road',await guest.stat());await guest.check('hands[0]?.o===goods[0]');
 await host.keyboard.down('w');await tick(1.87);await host.keyboard.up('w');await tick(.22);
 await host.check('G.s>4');await guest.check('G.s>3');console.log('after drive',await host.stat(),await guest.stat());await host.pic('road');await guest.pic('ride');
 await guest.key('q');await tick(.32);await guest.q('pitch=1.1');await guest.mouse.click(594,341);await tick(1.68);
 await guest.check('hands[0]?.miss');await guest.mouse.wheel(0,-300);await tick(.44);await guest.check('hands[0].len>3.6');
 await guest.key('q');await tick(.18);await guest.key('Space');await tick(.18);await guest.check('jumpMotion.airborne(crew[1])');await tick(.61);
 await host.key('Tab');await host.btn('back');await pump();await host.check("carLink.stage==='lobby'");await guest.check("carLink.stage==='lobby'");
 await host.btn('drive-1');await pump();await guest.btn('ready');await pump();await host.btn('start');await tick(.28);await guest.check('seat===0');await host.check('seat===1');
 await guest.key('f');await tick(.1);await guest.key('e');await tick(.38);await guest.key('f');await tick(1.6);await guest.key('Tab');await guest.btn('depart');await tick(.61);
 await guest.keyboard.down('w');await tick(1.69);await guest.keyboard.up('w');await tick(.52);await host.check('G.s>2');await guest.check('G.s>2');
 console.log('switched',await host.stat(),await guest.stat());await guest.key('Space');await tick(.5);
 await guest.key('Tab');await guest.btn('close');await host.recv('drop|1');await host.check("carLink.stage==='lobby'");
 console.log('PASS 双画面装车、抢货、接力、跳跃、行车、换司机、掉线回候车室')
}finally{await browser.close();if(fs.existsSync(f))fs.unlinkSync(f)}
})().catch(e=>{console.error(e);process.exitCode=1})
