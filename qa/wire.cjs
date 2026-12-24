// 两个独立的浏览器页面，只取本地候选，不访问 STUN、TURN 或第三方服务器。不保存配对码。
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const f=path.join(__dirname,'sandbox-wire-'+process.pid+'.html');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-gpu','--enable-unsafe-swiftshader','--disable-background-networking','--disable-renderer-backgrounding','--disable-background-timer-throttling','--mute-audio','--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection']});
 const pages=[],errors=[],qa=`window._probe=q=>eval(q);window.paint=view;view=()=>{};window.realTick=tick;tick=()=>{};window.advance=n=>{for(let i=0;i<Math.round(90*n);i++)window.realTick(1/90);if(playing())hud()};window.snap=()=>{window.paint();if(playing())hud()};`;
 const raw=fs.readFileSync(path.join(__dirname,'../game/ramble/夜路快递-同车出发.html'),'utf8');
 assert(raw.includes('const iceServers=[{urls:speaker}];'));
 const html=raw.replace('const iceServers=[{urls:speaker}];','const iceServers=[];');
 fs.writeFileSync(f,html.replace("enterMenu('home');requestAnimationFrame(frame);",qa+"enterMenu('home');requestAnimationFrame(frame);"));
 try{
  async function page(id){
    const p=await browser.newPage({viewport:{width:1440,height:810}});pages.push(p);p.setDefaultTimeout(5200);
    p.on('pageerror',e=>{if(!errors.length)console.log('error',id,e.stack);errors.push(e.message)});
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('请求外部网络')});
    await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject('isolated')});
    await p.goto(pathToFileURL(f).href);
    p.q=q=>p.evaluate(q=>_probe(q),q);
    p.check=async q=>assert(await p.q('!!('+q+')'),q);
    p.until=q=>p.waitForFunction(q=>!!_probe(q),q,{timeout:8000});
    p.btn=(a,d='lan')=>p.locator('[data-'+d+'="'+a+'"]:visible').first().click();
    p.w=a=>p.btn(a,'wire');
    p.pic=async s=>{await p.waitForTimeout(420);await p.screenshot({path:path.join(__dirname,s+'.jpg'),type:'jpeg',quality:93})};
    p.key=k=>p.keyboard.press(k);
    p.stat=()=>p.q('[carLink.stage,seat,carLink.connected(),lineup.here,G.s,G.speed,G.total,names[seat],G.bazaar?.basket.length,roomSim.jobs.length,roomSim.screen?.[0],crew[0]?.walking,crew[seat]?.p?.toArray()]');
    await p.btn('lan-room','go');return p
  }
  const a=await page(0),b=await page(1);
  const tick=async n=>{await a.waitForTimeout(40);await a.evaluate(n=>advance(n),n);await b.waitForTimeout(50);await b.evaluate(n=>advance(n),n);await a.waitForTimeout(25);assert.deepEqual(errors,[])};
  await a.pic('free-invite');await a.w('host');await a.w('offer');
  await b.w('guest');await b.fill('#wireInput','192.168.0.55:33221#00000000');await b.w('answer');
  assert((await b.locator('#wireState').innerText()).length>3);
  await b.fill('#wireInput',await a.inputValue('#wireCopy'));await b.w('answer');
  await a.fill('#wireReturn',await b.inputValue('#wireCopy'));await a.w('connect');
  await a.until('carLink.connected()===2');await b.until('carLink.connected()===2');
  await b.btn('volunteer');await b.until('carLink.here()===0');await b.btn('ready');
  await a.pic('free-lobby');await a.btn('start');await b.until('carLink.yard');
  await tick(.62);await a.check('seat===1&&lineup.size===2');await b.check('seat===0&&lineup.size===2');
  await a.key('f');await tick(.27);await a.key('e');await tick(.45);await a.key('f');await tick(1.7);
  await b.check('count()>0');await b.key('Tab');await tick(.1);await b.key('e');await tick(.26);
  await b.until('carLink.road');await tick(.25);await b.check('roomSim.screen&&seat===0');await a.check('seat===1&&carLink.road');
  const entry=await b.stat();console.log('WebRTC OK',JSON.stringify(entry));
  await b.keyboard.down('w');await tick(1.4);await b.keyboard.up('w');await a.check('G.s>1&&G.speed>1');await b.keyboard.down('Space');await tick(1.6);await b.keyboard.up('Space');await tick(.1);
  await a.check('G.speed<.01');
  await a.key('Tab');await a.btn('wheel-me');await tick(.18);await b.key('e');await tick(.29);await tick(.26);
  await a.check('seat===0&&carLink.here()===0');await b.check('seat===1&&carLink.here()===1&&roomSim.screen');
  await a.keyboard.down('w');await tick(.76);await a.keyboard.up('w');await tick(.13);
  await b.check('G.speed>0');console.log('pilot OK',JSON.stringify(await b.stat()));assert.deepEqual(errors,[])
 }catch(e){
   for(const p of pages)try{console.error(await p.stat(),await p.evaluate(()=>[document.querySelector('#wireState')?.textContent?.slice(0,110),document.querySelector('.roomMessage')?.textContent?.slice(0,110),document.querySelector('.roomFlash')?.textContent?.slice(0,100)]))}catch{}
   throw e
 }finally{await browser.close();if(fs.existsSync(f))fs.unlinkSync(f)}
})().catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1});

