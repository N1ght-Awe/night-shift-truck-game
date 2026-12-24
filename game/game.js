'use strict';
const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-k*dt)), fwd=V(0,0,-1), up=V(0,1,0);
const canvas=$('view'), renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
const scene=new THREE.Scene(), root=new THREE.Group(), camera=new THREE.PerspectiveCamera(78,1,.032,330);
scene.add(root);root.add(camera);
const moon=new THREE.DirectionalLight(0xd8e7ff,1.2);moon.position.set(6,9,-5);
scene.add(new THREE.HemisphereLight(0xc4dbff,0x927891,1.65),moon);
const cab=new THREE.PointLight(0xffce8d,8,6,1.8),back=new THREE.PointLight(0xffebc9,10,6,1.8);
cab.position.set(-.1,2.28,-1.62);back.position.set(.4,2.35,1.85);root.add(cab,back);
const seats=[V(-1.03,0,-1.94),V(0,0,-1.94),V(-1.14,0,.06),V(1.14,0,.06),V(1.03,0,-1.94)];
const colors=[0xff774c,0x52d6c4,0xffc337,0x9b92ff,0x69bfff], css=i=>'#'+colors[i].toString(16), roles=['司机','副驾','押货','救援','瞭望'], names=['阿岚','豆包','大壮','闪电','小满'];
const road=createRoad(scene),truck=createTruck(root,seats,colors),props=createProps(root);
const stations=['松灯镇','月牙港','青石岭','萤火街'],types=['soda','box','melon'], labels={soda:'玻璃汽水',empty:'空可乐瓶',box:'邮包',melon:'山地西瓜',goblin:'绿耳大盗',rail:'车沿'},shop=[['shock','加厚悬挂',110,'过坑冲击减轻 42%'],['gun','软弹枪',145,'按 F 瞄准打退小偷'],['decor','星光车饰',80,'点亮专属车身装饰'],['lamp','山路大灯',95,'主驾车灯照得更远']];
const palettes=[[24,18,32],[48,25,22],[31,42,16],[19,30,43]];
const SAVE='nightCourier.solo.1',load=()=>{try{let m=JSON.parse(localStorage.getItem(SAVE));if(m&&Number.isInteger(m.leg)&&m.leg>=0&&Number.isFinite(m.cash)&&m.up)return m}catch{}return null};
let saved=load(),canSave=true,duo=false,coop=false,seedCode=0,trial=false;
function persist(){try{localStorage.setItem(SAVE,JSON.stringify(meta));saved=load()}catch{canSave=false;saved=JSON.parse(JSON.stringify(meta))}}
const fresh=()=>({leg:0,cash:180,up:{},net:0,saved:0});
let meta=saved||fresh(),mode='home',pause=false,practice=false,mute=false,time=0,t=0,seat=0,yaw=0,pitch=0,keys={},G={},cart=[0,0,0],receipt=null,tab='buy',snackTime=0,flashTime=0,feed=[],promptText='',promptT=0,lookMode='free',mouseX=0,mouseY=0;
const audio=n=>props.sound(n);
const price=(i,s=meta.leg)=>palettes[s%4][i], payout=i=>price(i,meta.leg+1)+9, count=()=>cart.reduce((a,b)=>a+b,0), cost=()=>cart.reduce((a,b,i)=>a+b*price(i),0);
const needsParcel=()=>!count()&&meta.cash<Math.min(...palettes[meta.leg%4]);
const manifestPreview=()=>mode==='market'&&needsParcel()?[0,1,0]:cart;
// A seat locates a body. A temporarily borrowed tool only changes its work.
function duty(){const k=G.team?.kit;return k?.i===seat&&seat>0&&!crew[seat].walking&&!crew[seat].loose?k.role:seat}
function note(msg,d=2.4){promptText=msg;promptT=d}
function snack(msg){$('snack').textContent=msg;snackTime=2;$('snack').className='show'}
function flash(c='#ff6c42'){flashTime=.35;$('flash').style.boxShadow='inset 0 0 130px '+c}
function event(msg,who=-1){feed.push({msg,t,who});G.log.push({msg,who,t});if(feed.length>3)feed.shift()}
function setupRoute(repeatSeed){
 clearWild();
 const leg=meta.leg, cliff=leg%4===1;
 let rng=seedCode=repeatSeed||(1+Math.floor(Math.random()*99998)),rnd=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
 const length=[370,460,560,650][leg%4]+Math.floor(rnd()*5)*10;
 let hazards=Array.from({length:leg%4===0?4:7},(_,i)=>({s:Math.round(55+i*(length-92)/(leg%4===0?4:7)+rnd()*18),x:(rnd()<.5?-1:1)*(cliff?.75+rnd()*.72:.9+rnd()*1.15),r:.69+rnd()*.47}));
 G={edge:newEdge(),hp:100,gear:1,shifting:0,stick:false,reverse:false,cliff,started:false,runTime:0,sideSlip:0,limit:Math.floor(length/(cliff?6:9)),s:0,speed:0,x:0,steer:0,ang:0,lat:0,bounce:0,roll:0,high:false,boost:0,shield:0,bright:0,cd:[0,0,0,0,0],horn:0,marks:0,lost:[],rescues:0,hit:0,blocked:0,log:[],thief:false,stun:0,total:length,from:stations[leg%4],to:stations[(leg+1)%4],hazards,leg,brake:0};
 driveInit();setupFork();
 road.setRoute(leg,G.from,G.to,length,G.hazards,seedCode,G.fork);
}
function resetLook(){
 yaw=seat===2?PI:0;pitch=seat===2?-.42:seat===1?-.31:-.207;
 if(seat===2) yaw=PI+.43;
}
function aimAt(v){
 let p=v.clone().sub(eye());yaw=Math.atan2(-p.x,-p.z);pitch=Math.atan2(p.y,Math.hypot(p.x,p.z))
}
function eye(){let c=crew[seat],p=c.p;return V(p.x,p.y+(c.walking?.83:seat===4&&!c.loose?.83:.52),p.z+(c.loose||c.walking||seat===2?0:.14))}
function dir(){return V(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))}
function switchTo(i,quiet=false){
 if(typeof banter!=='undefined')banter.stop();
 if(typeof pocket!=='undefined')pocket.cancel();
 if(duo&&i===0){note("驾驶席由左屏控制");return}if(crew[seat]?.walking&&!quiet){note('靠近座位按 E 坐下后再换人');return}if(typeof toolsTray!=='undefined')toolsTray.clear();releaseAll();seat=i;resetLook();if(crew[i].loose)aimAt(nearRail(crew[i].p));else if(seat===2){let b=crew.find(c=>c.air&&c.loose)||(!thief?.dead&&thief)||goods.find(o=>o.kind==='soda'&&!o.dead)||goods.find(o=>!o.dead);if(b===thief)G.findThief=t+1.36;if(b)aimAt(b.p)}
 if(G.team)teamLook();
 if(!quiet){audio('click');if(!practice&&!duo&&i!==0&&G.started)G.team.coastAt=t;note(names[i]+'接手 · '+roles[i],.82)}
}
function startRun(training=false){
 practice=training;duo=coop&&!training;document.body.className=duo?"drive duo":"drive";
 $('snack').className='';snackTime=0;
 if(!training && cost()>meta.cash){snack('余额不足，请减少货物');return}
 if(training){setupRoute();cart=[1,1,1]}
 G.relief=!training&&needsParcel();
 G.spent=training?0:cost();G.before=meta.cash;meta.cash-=G.spent;if(G.relief)cart=[0,1,0];G.goods=cart.slice();
 t=0;feed=[];promptT=0;receipt=null;mode='drive';pause=false;keys={};$('menu').innerHTML='';$('play').hidden=false;$('modal').hidden=true;
 driveInit(manualStart&&!training);resetBodies(cart);teamInit();switchTo(training?2:duo?1:0,true);G.tut=0;G.held=false;G.scrolled=false;audio('start');
 if(!training){note(G.relief?'邮包已装车 · ↑ 出发　送到'+G.to+'领 ¥'+(28+meta.leg%4*4):trial?(G.cliff?'↑ 试驾　T 练崖边脱困　H 同屏':'↑ 给油　·　2 报单　5 照信封　H 同屏'):driveHint()||'↑ 给油　← → 转向　空格刹车',4);event('从'+G.from+'出发，前往'+G.to)}
 lock();resize();hud();
}
function retryRoute(){
 if(!pause||mode!=='drive'||practice)return;
 const first=seedCode, keepDuo=duo, homeDuo=coop;
 meta.cash=G.before;cart=G.relief?[0,0,0]:G.goods.slice();
 setupRoute(first);coop=keepDuo;startRun(false);coop=homeDuo;
 note('同一条路线 · 货物已重新装车',2.3)
}
function finish(){
 if(mode!=='drive'||practice||!inBay()||G.speed>.05||!G.started||unready())return;
 let items=types.map((type,i)=>goods.filter(o=>!o.dead&&o.kind===type&&onLoadBed(o)).length);
 let gross=G.relief?0:items.reduce((s,n,i)=>s+n*payout(i),0),fare=items.some(Boolean)?28+meta.leg%4*4:0,bonus=G.hit===0&&fare?12:0;
 let rush=items.some(Boolean)&&G.runTime<=G.limit?25:0;
 let relay=teamEarned(),net=gross+fare+bonus+rush+relay-G.spent;
 const log=G.log.map(item=>{
    if(!item.credit)return item;
    const c=G.team.credits.find(v=>v.key===item.credit);
    return c&&(!fare||c.parcel&&!onLoadBed(c.parcel))?{...item,msg:c.msg+' · 货损，奖金取消'}:item
 });
 receipt={...G,log,packOk:G.team?.jobs.filter(j=>j.packed&&onLoadBed(j.staged)).length||0,items,gross,fare,bonus,rush,relay,net,elapsed:Math.ceil(G.runTime),prices:types.map((ty,i)=>G.relief?0:payout(i))};
 meta.cash+=gross+fare+bonus+rush+relay;meta.saved+=G.rescues;meta.net+=net;meta.leg++;if(!trial)persist();
 enterMenu('result');audio('cash')
}
function enterMenu(which){
 if(typeof banter!=='undefined')banter.stop();
 if(typeof pocket!=='undefined')pocket.cancel();
 duo=false;if(which!=="result")trial=false;clearWild();mode=which;pause=false;practice=false;keys={};releaseAll();unlock();$('play').hidden=true;$('modal').hidden=true;props.engine(0,false);
 cart=which==='home'?[2,2,2]:[0,0,0];tab='buy';
 if(which!=='result'){setupRoute();resetBodies(manifestPreview())}
 else {G.s=G.total;G.edge=newEdge();G.x=G.speed=G.ang=G.steer=G.roll=G.bounce=G.fall=0;G.boost=0;resetBodies(receipt.items)}
 showMenu();resize()
}
function toMarket(){
 meta=saved?JSON.parse(JSON.stringify(saved)):fresh();if(!saved)persist();enterMenu('market')
}
function nextPit(){return G.hazards.find(h=>h.s>G.s&&(!h.fork||G.fork?.wrong))}
function horn(){
 if(G.cd[0]>0)return;audio('horn');G.horn=1.1;G.cd[0]=4;if(thief&&!thief.dead){G.stun=3;thief.honkedBy=names[0];event(names[0]+'鸣笛拖住小偷 3 秒',0)}else note('鸣笛！小偷靠近时能吓住它')
}
function ability(){
 if(crew[seat].loose){note('先抓车沿，向下滚轮把自己拉回来');return}
 switch(G.team?.kit?.role??seat){
 case 0: horn();break;
 case 3:{if(hands[0]?.latched){release(0);note('安全绳已松开');break}let target=crew.find(c=>c.air&&c.loose);if(!target){note('有人落车时按 B 抛出安全绳，再滚轮收回');break}aimAt(target.p);releaseAll();hands[0]={o:target,len:eye().distanceTo(target.p),age:0,reach:.1,dist:0,latched:true,gripId:'chest',gripLabel:'安全绳'};audio('grab');radioSay(seat,'抓牢了！向下滚轮收绳！');break}
 default: note('练习场 · 按 T 练救援，G 练赶贼');break;
 }
}
