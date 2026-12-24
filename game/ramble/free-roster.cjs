'use strict';
// 旧场景保留五个物理槽位用于序列化。只让当前名单进入物理与交互遍历，初始化和快照保持固定顺序。
module.exports=kit=>{
 const {sub,src,insert,patch,read}=kit;
 const part=(file,a,b)=>patch('ramble/'+file+'.js',a,b);
 const cut=(n,a,b,body)=>{
   const s=src[n],i=s.indexOf(a),j=s.indexOf(b,i+a.length);
   if(i<0||j<0)throw Error('找不到游戏入口 '+a);src[n]=s.slice(0,i)+body+'\n'+s.slice(j)
 };
 insert('lineup');insert('long-link');
 
 sub('physics','function resetBodies(list){','function resetBodies(list){lineup.assign();');
 sub('physics','crew.forEach(o=>{if(o.i!==seat)', 'lineup.members().forEach(o=>{if(o.i!==seat)');
 sub('runtime','let i=c.i,self=i===seat&&active,person=truck.people[i];','let i=c.i,self=i===seat&&active,person=truck.people[i];if(!lineup.visibility(i))continue;');
 sub('runtime','if(/^Digit[1-5]$/.test(e.code))switchTo(+e.code.slice(-1)-1);',`if(/^Digit[1-5]$/.test(e.code))switchTo(lineup.pick(+e.code.slice(-1)));`);
 sub('runtime',"duo=!duo;document.body.className=duo?'drive duo':'drive';switchTo(duo?1:0)","duo=!duo;lineup.pair();document.body.className=duo?'drive duo':'drive';switchTo(duo?1:lineup.first())");
 sub('game','function switchTo(i,quiet=false){',`function switchTo(i,quiet=false){
 if(!lineup.has(i)){if(!quiet)note('本趟 '+lineup.size+' 人，按 Tab 直接选要做的事');return}
 `);
 sub('game','function enterMenu(which){',`function enterMenu(which){if(which==='result')lineup.photo();`);
 sub('game',"roles=['司机','副驾','押货','救援','瞭望']","roles=['驾驶','前中','后左','后右','前右']");
 sub('game',"note(names[i]+'接手 · '+roles[i],.82)","note(names[i]+(i?'　Tab 自由选工具':'　握住方向盘'),1.35)");
 sub('game','↑ 给油　·　2 报单　5 照信封　H 同屏','W 给油　·　Tab 随身工具　H 同屏');
 sub('seats','for(let a of [names,colors,limbs,truck.people]) [a[old],a[j]]=[a[j],a[old]];','lineup.swap(old,j);');
 sub('gearbox','const inControl=()=>!!(','const inControl=()=>!!(lineup.has(0)&&');
 sub('drive','wheelFree=!driver.loose','wheelFree=lineup.has(0)&&!driver.loose');
 cut('post','function crewStrip(){','function approachingFork(){','function crewStrip(){return lineup.strip()}');
 part('art','五人一车，货到天亮。','一人也出发，一车更热闹。');
 part('art',"btn('duo',icon('group')+(coop?' 双人同屏':' 单人换座')+' <i>⇄</i>')","btn('crew-plan',lineup.screenLine(),'partyBtn')");
 part('art','2 至 5 台电脑，合作送一趟盖章专线','跨网络邀请或同网口令，2 至 5 人即可');

 part('art',"$('modal').querySelector('.supperStart')","$('modal').querySelector('.supperStart:not(.crewPlan)')");
 part('bazaar','resetBodies(zero());teamInit();','resetBodies(zero());lineup.assign(true);teamInit();');
 part('bazaar','duo=coop=!duo;document.body.classList.toggle','duo=coop=!duo;lineup.pair(!s.q);document.body.classList.toggle');
 part('bazaar',')[0][0]',')[0]?.[0]??-1');
 part('bazaar',"const a=at(),pool=cur().q?crew.map(c=>c.i).filter(i=>i!==seat).sort((i,j)=>Number(j===(seat===0?cur().player:0))-Number(i===(seat===0?cur().player:0))):duo?[seat===0?2:0,3,4,1]:[3,4,0,1],i=pool[(a.pal=(a.pal??-1)+1)%pool.length];",`const a=at(),pool=lineup.here.filter(i=>i!==seat).sort((i,j)=>Number(j===(seat===0?cur().player:0))-Number(i===(seat===0?cur().player:0)));
   if(!pool.length){W.say(cur(),'这趟一个人，F 可以直接把货抛到车尾。');return}
   const i=pool[(a.pal=(a.pal??-1)+1)%pool.length];`);
 part('bazaar',"if(s.q&&action==='truck'&&!o.task&&o.p.distanceTo(crew[s.loader].p)>10.57){",`if(action==='pal'&&lineup.solo){W.say(s,'单人可按 F 抛到车尾，或自己拖到装车线。');return}
   if(s.q&&action==='truck'&&!o.task&&o.p.distanceTo(s.tail)>10.57){`);
 part('bazaar',"'等'+names[s.q?s.loader:1]+'接住就对账…'","'等货物落进车斗就对账…'");
 part('warehouse','const porter=s.q?s.loader:1;',`const porter=schoolTrip.open()?1:-1;
    if(porter<0){
      const to=s.q?s.tail.clone().add(V(0,1.37,-.8)):V(.09,1.11,3.12);
      const duration=.364+Math.min(.472,o.p.distanceTo(to)*.087);
      s.monitor={o,at:t,until:t+duration+1.26};
      arc(o,to,duration,Math.min(1.28,.14+duration*.99),'toTruck',-1);
      say(s,names[id]+'把'+title(o.stall)+'抛向车尾',duration+.12);audio('release');return
    }`);
 part('stall','for(const c of crew){','for(const c of crew){shadows[c.i].visible=lineup.has(c.i);');
 for(const f of ['bazaar','promenade']){
   part(f,'for(let i=0;i<crew.length;i++)for(let j=0;j<i;j++){','for(let i=0;i<crew.length;i++)for(let j=0;j<i;j++){if(!lineup.has(i)||!lineup.has(j))continue;');
 }
 part('promenade','if(duo&&seat===0)seat=2;','if(duo&&seat===0)seat=lineup.pick(2);');
 part('promenade','s.main=hands=[null,null];s.player=seat=2;','s.main=hands=[null,null];s.player=seat=lineup.pick(2);');
 part('promenade','choose(s,+code[5]-1);',"if(lineup.pick(+code[5])>=0)choose(s,lineup.pick(+code[5]));else W.say(s,'这趟只有 '+lineup.size+' 人');");
 part('promenade',"。右屏可选 2–5 号","，右屏可以自由走动");
 part('promenade',"+'　·　'+names[s.loader]+'在车尾帮你接货'","+'　·　F 可以直接抛到车尾'");
 part('routes',"event(names[1]+'看见'+stop.name+'的灯牌　·　可以停靠',1)","event('前方是'+stop.name+'　·　可以停靠',seat)");
 part('portrait','for(const i of [2,3]){','for(const i of [2,3]){if(!lineup.has(i))continue;');
 part('gags','const c=crew[i];if(!c||c.loose','const c=crew[i];if(!lineup.has(i)||!c||c.loose');
 sub('rig','return crew[i].walking||crew[i].loose?null:crew[i]','return lineup.members().find(c=>c.i!==seat&&c.i!==0&&!c.walking&&!c.loose&&(c.p.x>0)===(i===4))||null');
 // 动作、场景模型和联机增强在最后接入。
 const helper={...kit,part,cut};
 for(const f of ['miles','shared-tools','exchange','small-team'])if(kit.has(f+'.cjs'))require('./'+f+'.cjs')(helper);
 return function recast(s,name){
   if(['ramble/lineup.js','ramble/long-link.js','ramble/room-sim.js','ramble/car-link.js'].includes(name))return s;
   // 过滤逐人交互；crew.map / crew[i] 仍为固定槽位，空位不会导致索引错位。
   if(!['runtime','ramble/bazaar.js','ramble/promenade.js','ramble/stall.js'].includes(name))s=s.replace(/\bof crew\)/g,'of lineup.members())');
   if(name==='runtime')s=s.replaceAll('of crew)ragTick','of lineup.members())ragTick');
   if(name==='ramble/bazaar.js')s=s.replace('for(const c of crew){\n     const bot=', 'for(const c of lineup.members()){\n     const bot=').replace('if(c.i===seat)continue;','if(!lineup.has(c.i)||c.i===seat)continue;');
   if(name==='ramble/promenade.js')s=s.replace('if(!human(s,c.i)){','if(!lineup.has(c.i))continue;if(!human(s,c.i)){');
   s=s.replace(/\bcrew\.(find|filter|some|every)\(/g,'lineup.members().$1(');
   if(!['ramble/school-trip.js'].includes(name))s=s.replaceAll('传给豆包','抛到车尾').replaceAll('交给豆包','抛到车尾').replaceAll('等豆包把飞来的货放好','等货物落进车斗').replaceAll('交给装车搭档','抛到车尾').replaceAll('交给接货人','对准车尾抛投').replaceAll('传给装车搭档','抛到车尾');
   return require('./dialogue.cjs')(s,name)
 };
};

