'use strict';
// 在原跑商工程上增加可选的四箱委托。保留原 HTML，另存新版本。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const names=read('build.cjs').match(/const inputs=\[([^\]]+)\]/)[1].match(/[a-z]+/g);
assert.equal(names.at(-1),'runtime');
const src=Object.fromEntries(names.map(k=>[k,read(k+'.js')]));
function sub(k,a,b){
 const s=src[k],n=s.indexOf(a);
 assert(n>=0&&n===s.lastIndexOf(a),'锚点不唯一 '+k+' '+a);
 src[k]=s.slice(0,n)+b+s.slice(n+a.length)
}
sub('ui',"change('dashboard',`<div><strong>", "change('dashboard',nightAudit.pace()+`<div><strong>");
sub('ui',"change('account',money(meta.cash)+","change('account',(G.parcelCase?nightAudit.counter():money(meta.cash))+");
sub('ui',"$('flash').style.opacity=flashTime*2.4;", "$('flash').style.opacity=flashTime*2.4;nightAudit.hud();");
sub('physics',"function label(o){return o.mooring?", "function label(o){if(o.check)return o.check.id+' 号响鸭箱';return o.mooring?");
sub('physics','if(o.dead)return;\n if(o.kind===\'empty\')','if(o.dead)return;\n if(o.check)nightAudit.discarded(o,cause);\n if(o.kind===\'empty\')');
sub('physics','function clearProp(o){if(!o)return;','function clearProp(o){if(!o)return;if(o.check)nightAudit.lost(o);');
sub('team','if(!practice&&stock.length){','if(!nightAudit.loading()&&!practice&&stock.length){');
sub('drive',"o.dead?0:o.kind==='box'?34","o.dead?0:o.check?o.check.kg:o.kind==='box'?34");
sub('drive','if(!G.thief&&G.s>G.total*.48){spawnThief();G.thief=true}', 'if(!G.parcelCase&&!G.thief&&G.s>G.total*.48){spawnThief();G.thief=true}');
sub('drive','const curve=road.pose(G.s).yaw-prev.yaw;', 'const curve=road.pose(G.s).yaw-prev.yaw;G.ang-=(G.parcelCase?.swerve||0)*G.speed*dt;');
sub('drive','if(practice)return;','if(practice||nightAudit.parked())return;');
sub('balance',"add(o.kind==='box'?34","add(o.check?o.check.kg:o.kind==='box'?34");
sub('post',"+(help?'救我':role)+'</strong></div>'", "+(help?'救我':role)+'</strong>'+nightAudit.lamp(i)+'</div>'");
sub('delivery','if(remaining>50)return','if(remaining>(G.parcelCase?Math.max(30,G.speed*G.speed/22+10):50))return');
sub('delivery','el.hidden=practice||G.total-G.s>52;', 'el.hidden=practice||(G.parcelCase?G.total-G.s>30||!duo&&seat!==0:G.total-G.s>52);');
sub('cues','if(me.flight){title=',`if(target?.check&&!danger&&!G.edge.level&&!G.gate&&!me.loose&&!me.walking&&p?.state!=='offer'&&G.parcelCase){
     const which=target.check,tool=seat===3?'称重':seat===4?'照箱':'',grabbed=!!hand?.o?.check;
     if(!which.need)sub=G.parcelCase.birds.some(d=>!d.leave&&!d.o.dead)&&seat>0?cap('F','引回活鸭'):'已验货 · 直接送';
     else if(tool)sub=cap('按住 F',tool)+(grabbed?'　'+cap('Q','放下'):'');
     else if(seat===2)sub=grabbed?(which.opened?(!which.sealed&&G.parcelCase.tape?cap('按住 E','补封'):cap('Q','放下')):cap('F','试响')+'　长按拆封'):cap('E','拿起试响');
     if(which.need&&seat===1&&!grabbed)sub=cap('F','读货签');
   }
   if(me.flight){title=`);
sub('runtime',"if(pause||G.fall)return;keys[e.code]=true;","if(pause||G.fall)return;keys[e.code]=true;if(nightAudit.key(e.code))return;");
sub('runtime',"keys[e.code]=false;if(playing()","keys[e.code]=false;if(playing())nightAudit.release(e.code);if(playing()");
sub('runtime','if(show){banter.stop();','if(show){nightAudit.resetTouch();banter.stop();');
sub('runtime','banter.tick();workday.step();toolsTray.step()','banter.tick();workday.step();toolsTray.step();nightAudit.step(dt)');
sub('runtime','road.update(G.s,G.high,','nightAudit.view();road.update(G.s,G.high,');
sub('cargo',"case 'engage':",read('inspection/sounds.part')+"\n      case 'engage':");

sub('game',"const SAVE='nightCourier.solo.1'", "const SAVE='nightCourier.charter.1'");
sub('game','if(!training && cost()>meta.cash)', 'if(!training&&!nightAudit.loading()&&cost()>meta.cash)');
sub('game','G.spent=training?0:cost();', 'G.spent=training||nightAudit.loading()?0:cost();');
sub('game','resetBodies(cart);teamInit();','resetBodies(cart);teamInit();if(nightAudit.loading())nightAudit.mount();');
sub('game','lock();resize();hud();','if(G.parcelCase)nightAudit.launch();lock();resize();hud();');
sub('game','function retryRoute(){','function retryRoute(){if(G.parcelCase)return nightAudit.again();');
sub('game','function finish(){','function finish(){if(G.parcelCase)return nightAudit.sign();');
sub('game','if(G.team)teamLook();','if(G.team)teamLook();nightAudit.onSwitch();');
sub('game','return V(p.x,p.y+(c.walking?',`const lean=seat===4&&G.parcelCase&&!c.loose&&!c.walking;return V(p.x-(lean?.655:0),p.y+(lean?.31:0)+(c.walking?`);
sub('game','function switchTo(i,quiet=false){','function switchTo(i,quiet=false){nightAudit.resetTouch();');
sub('game','function enterMenu(which){','function enterMenu(which){nightAudit.unmount();');
sub('ui','function showMenu(){',"function showMenu(){if(mode==='result'&&receipt?.charter)return nightAudit.menu();");
sub('ui',"let buy=tab==='buy',relief=needsParcel()", "if(tab==='charter'){$('menu').innerHTML=nightAudit.ticket()+top;return}let buy=tab==='buy',relief=needsParcel()");
sub('ui',"+btn('shop','车辆改装',!buy?","+btn('charter','黄签委托','charterTab')+btn('shop','车辆改装',!buy?");
sub('ui','function pausePanel(){cabHelp()}',"function pausePanel(){if(G.parcelCase||mode==='market'&&tab==='charter'||mode==='result'&&receipt?.charter)nightAudit.help();else cabHelp()}");
sub('ui',"const a=b.dataset.go;audio('click');","const a=b.dataset.go;audio('click');if(nightAudit.click(a))return;");
sub('ui','G.runTime<G.limit?', '!G.parcelCase&&G.runTime<G.limit?');
sub('post', "'<div class=\"twins routes\">'+btn('forkRun'", "btn('charter-open','<span>新委托</span> 谁在箱里嘎？ <small>可选验货</small>'+icon('arrow'),'charterHome')+'<div class=\"twins routes\">'+btn('forkRun'");
sub('post',"'+loadKg()+' kg</b>", "'+(tab==='charter'?'承运 4 箱':loadKg()+' kg')+'</b>");
const parts=['inspection/parcels.js','dispatch/half.js','dispatch/order.js','dispatch/view.js'];
require('./improve.cjs')({src,sub,read,parts,exists:n=>fs.existsSync(path.join(__dirname,n))});
const game=names.map(n=>n==='runtime'?parts.map(read).concat(src[n]).join('\n;\n'):src[n]).join('\n;\n');
new Function(game);
const style=['style','post','team','cues','playacts','inspection/scene','dispatch/dock','dispatch/theme','dispatch/outfit',...(fs.existsSync(path.join(__dirname,'album.css'))?['dispatch/album']:[])].map(n=>read(n+'.css')).join('\n');
const combined='/*\n'+read('vendor/THREE-LICENSE.txt')+'*/\n'+read('vendor/three.min.js')+'\n;(()=>{\n'+game+'\n})();';
const page=read('shell.html').replace('夜路快递 · 山城夜班','夜路快递 · 货站委托').replace('/*CSS*/',()=>style)
.replace('<div id="route"','<div id="evidence" hidden></div><div id="ledger" hidden></div><div id="route"')
.replace('/*GAME*/',()=>combined.replace(/<\/script/gi,'<\\/script'));
assert(!/nightCourier\.solo\.1|D:\\GPTworkplace|C:\\Users|ws:\/\//.test(game));
const output=path.join(__dirname,'夜路快递-货站委托.html');
fs.writeFileSync(output,page);
console.log(output,Buffer.byteLength(page),require('node:crypto').createHash('sha256').update(page).digest('hex'));

