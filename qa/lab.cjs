const {chromium}=require('playwright'),{pathToFileURL}=require('url'),fs=require('fs'),path=require('path');
module.exports=async function lab(probe,{station=1,transform=x=>x,wh=[1280,720],vanilla=false,unlocked=true,code='',pathName='../game/ramble/夜路快递-同车出发.html'}={}){
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-gpu','--enable-unsafe-swiftshader','--disable-background-networking','--mute-audio']});
 try{
  const page=await browser.newPage({offline:true,viewport:{width:wh[0],height:wh[1]}}),p=page,errors=[],all=[];
  p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!/WebGL|THREE|gpu|deprecated/i.test(m.text()))console.log(m.text().slice(0,280))});
  p.on('pageerror',e=>{if(errors.length<2)console.error(e.stack);errors.push(e.message)});
  p.on('request',r=>{if(/^https?:/.test(r.url()))all.push(r.url())});
  if(unlocked)await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject('Locked by environment')});
  let f=path.resolve(__dirname,pathName);
  if(!vanilla){
     const str=transform(fs.readFileSync(f,'utf8')).replace("enterMenu('home');requestAnimationFrame(frame);",()=>("window._probe=function(q){return eval(q)};"+code+";enterMenu('home');requestAnimationFrame(frame);"));
     f=path.join(__dirname,'sandbox-'+process.pid+'.html');fs.writeFileSync(f,str)
  }
  const url=pathToFileURL(f).href;
  const visit=async n=>{await p.goto('about:blank');await p.goto(url+(n?'#post-'+n:''));await wait(350)};
  const run=q=>p.evaluate(s=>window._probe(s),q),wait=x=>p.waitForTimeout(x);
  const snap=async (x,quality=92)=>p.screenshot({path:path.join(__dirname,x+'.jpg'),quality,type:'jpeg',timeout:12000});
  const key=(k,delay=0)=>p.keyboard.press(k).then(()=>delay?wait(delay):null);
  const until=async(cond,deadline=12200)=>{const st=Date.now();do{if(errors.length)throw new Error(errors[0]);if(await run(cond))return;await wait(64)}while(Date.now()-st<deadline);throw Error('timeout '+cond)};
  const advance=async n=>{const after=await run('t+'+n);await until('t>='+after)};
  const click=async a=>{
    const item=p.locator('[data-go="'+a+'"]:visible').first();
    if(!await item.count()&&await p.locator('#posterStack').count()&&['night-tray','street-play','charter-open','practice','forkRun','trial','kit-samples','yard','school','lan-room'].includes(a))
     await p.locator('#posterStack button[data-go="arcade"],#posterStack button[data-go="main"]').first().click({timeout:2900});
    return item.click({timeout:5000})
  };
  const describe=()=>run('(()=>{const s=G.bazaar;return [mode,!!s,seat,duo,pause,+(+t).toFixed(2),+yaw.toFixed(2),+pitch.toFixed(2),G.s,s?.q?.name,s?.q?.fair?.name,s?.items.length,s?.basket.map(o=>warehouse.title(o.stall)),s?.note,hands.map(h=>h?.o?.stall),s&&bazaar.look()?.stall,meta.cash]})()');
  const show=async hint=>console.log(hint,JSON.stringify(await describe()));
  const start=async()=>{await click('map-demo');await wait(550);if(!vanilla)await until('G.bazaar?.q&&t>.14')};
  await visit(station);await probe({p,page,visit,run,start,wait,snap,key,advance,until,click,show,describe,errors,url});
  if(!vanilla)fs.unlinkSync(f);
  if(errors.length)throw Error(errors.join(' // ').slice(0,250));
  if(all.length)throw Error('联网请求 '+all)
 }finally{await browser.close()}
};

