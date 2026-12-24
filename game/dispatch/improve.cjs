'use strict';
// 使用同一套碰撞、装车、举手和计价逻辑。只在本版打包时挂接。
module.exports=function({src,sub,read,parts,exists}){
 const swap=(k,a,b)=>{if(!src[k].includes(a))throw Error('找不到 '+k+' '+a);src[k]=src[k].split(a).join(b)};
 const patch=(k,pairs)=>pairs.forEach(([a,b])=>sub(k,a,b));
 patch('game',[
  ["types=['soda','box','melon']","types=['soda','box','melon','vase','plant','radio']"],
  ["melon:'山地西瓜',","melon:'山地西瓜',vase:'青花瓷瓶',plant:'金桔盆栽',radio:'复古收音机',"],
  ["[[24,18,32],[48,25,22],[31,42,16],[19,30,43]]","[[24,18,32,45,27,39],[48,25,22,73,26,56],[31,42,16,49,42,76],[19,30,43,38,31,47]]"],
  ["which==='home'?[2,2,2]","which==='home'?[1,1,1,1,1,1]"],
  ["cart=[1,1,1]","cart=[1,1,1,1,1,1]"],
  ["let gross=G.relief?0:items.reduce((s,n,i)=>s+n*payout(i),0)","const bruise=G.relief?0:consign.claim();let gross=G.relief?0:items.reduce((s,n,i)=>s+n*payout(i),0)-bruise"],
  ["items,gross,fare,bonus,rush,relay,net,elapsed","items,gross,bruise,fare,bonus,rush,relay,net,elapsed"]
 ]);
 swap('game','[0,0,0]', 'types.map(()=>0)');
 swap('game','[0,1,0]', 'types.map((_,i)=>+(i===1))');
 patch('physics',[
   ["return typeof sortTarget==='function'?sortTarget(out):out","if(G.parcelCase)return nightAudit.focusParcel(out);return typeof sortTarget==='function'?sortTarget(out):out"],
   ["let rad=kind==='soda'?.157:kind==='goblin'?.34:.245;","let rad=({soda:.157,goblin:.34,vase:.205,plant:.24,radio:.26})[kind]||.245;"],
   ["h:kind==='soda'?.33:kind==='goblin'?.48:.245","h:({soda:.33,goblin:.48,vase:.305,plant:.31,radio:.225})[kind]||.245"],
   ["for(let i=0;i<3;i++)for(let n=0;n<list[i];n++){","for(let i=0;i<types.length;i++)for(let n=0;n<(list[i]||0);n++){"],
   ["goods.push(o);o.obj.rotation.y=","o.p.y=o.h;o.obj.position.copy(o.p);goods.push(o);o.obj.rotation.y="],
   ["let glass=o.kind==='soda'&&cause","let glass=(o.kind==='soda'||o.kind==='vase')&&cause"],
   ["if(o.kind==='soda'&&!out)","if((o.kind==='soda'||o.kind==='vase')&&!out)"],
   ["if((o.kind==='soda'||o.kind==='empty')&&(impact>4.55||o.wear>.56))lose(o,'撞碎');", "if(o.kind==='plant'&&(impact>3.85||o.wear>.58))consign.bruise(o);if(o.kind==='vase'&&(impact>4.1||o.wear>.48)||(o.kind==='soda'||o.kind==='empty')&&(impact>4.55||o.wear>.56))lose(o,'撞碎');"],
   ["if(impulse>6.2)for(let o of [l,r])if(o.kind==='soda')lose(o,'撞碎')","if(impulse>5.8)for(let o of [l,r]){if(o.kind==='plant')consign.bruise(o);if(o.kind==='vase'||o.kind==='soda'&&impulse>6.2)lose(o,'撞碎')}"],
   ["let target=alive().find(b=>!held(b)&&(!G.team||!sortProtected(b)));","let target=consign.lure(o)||alive().find(b=>!held(b)&&(!G.team||!sortProtected(b)));o.critterMark=target;"],
   ["if(!held(o)&&G.stun<=0){","if(!held(o)&&G.stun<=0&&!(o.grooveUntil>t)){"],
   ["if(o.clock>7&&target&&o.p.distanceTo(target.p)<1){","if(o.clock>7&&target&&!held(target)&&!(o.grooveUntil>t)&&o.p.distanceTo(target.p)<1){"],
   ["V([-.48,.34,-1.13][n],.35,[1.42,1.45,2.05][n])","V(cargoBays[n][0],.35,cargoBays[n][1])"]
 ]);
 for(const k of ['drive','balance'])sub(k,"o.check?o.check.kg:o.kind==='box'?34:o.kind==='melon'?18:12","(o.check?.kg??massList[types.indexOf(o.kind)]??12)");
 sub('rig','soda:.34,melon:.54,box:.74,crew:.46','soda:.34,melon:.54,box:.74,vase:.27,plant:.42,radio:.62,crew:.46');
 sub('post','massList=[12,34,18]','massList=[12,34,18,23,16,26]');
 sub('book',"['汽水','邮包','西瓜'][i]","['汽水','邮包','西瓜','瓷瓶','金桔','电台'][i]");
 sub('team',"const glass=kind==='soda';","const glass=kind==='soda'||kind==='vase';");
 sub('team',"glass?'玻璃瓶':'货'","glass?(kind==='vase'?'瓷瓶':'玻璃瓶'):'货'");
 patch('elastic',[
  ["type==='melon'?.255:","type==='vase'?.19:type==='plant'?.23:type==='radio'?.26:type==='melon'?.255:"],
  ["type==='melon'||type==='box'?.39","type==='melon'||type==='radio'||type==='plant'||type==='box'?.39:type==='vase'?.48"]
 ]);
 sub('pocket',"if(k==='KeyF')return drink();","if(k==='KeyF')return consign.tune()||drink();");
 sub('cargo','melon:[0xf24144,','vase:[0x0f4caa,0xe0efff,0x99caff,0xfff6ea,0x3a74b8],\n    plant:[0xffaa16,0xf9c222,0xff891b,0x69ae45],\n    melon:[0xf24144,');
 sub('cargo',"case 'thief':",read('dispatch/melody.part')+"\n      case 'thief':");
 patch('cues',[
  ["...(pack.o.kind==='soda'?[['按住 F','偷喝']]:[])", "...(pack.o.kind==='soda'?[['按住 F','偷喝']]:pack.o.kind==='radio'?[['F',pack.o.onAir?'关机':'播歌引贼']]:[])"],
  ["if(type==='soda'&&(target.wear>","if((type==='soda'||type==='vase')&&(target.wear>"],
  ["sub='玻璃在受力 · 轻一点'","sub=(type==='vase'?'瓷瓶':'玻璃')+'在受力 · 轻一点'"],
  ["(type==='soda'?'可乐 · 易碎':'按住鼠标伸手')","(consign.hint(target)||'按住鼠标伸手')"],
  ["if(target?.check&&!danger","if(!danger&&hand&&!G.parcelCase&&!G.edge.level&&!G.gate&&!me.loose&&style!=='good'&&style!=='alert'&&p?.state!=='offer'&&!friend){const h=consign.advice(hand.o);if(h){title=label(hand.o);sub=h+'　'+cap('Q','放下')}}\n   if(target?.check&&!danger"]
 ]);
 const insert=(file,base)=>{src[base]=read('dispatch/'+file+'.js')+'\n;\n'+src[base]};
 if(exists('freight.js')){
   insert('freight','cargo');
   sub('cargo','function make(type){','function make(type){const made=freightArt.make(type);if(made)return made;');
   sub('runtime','nightAudit.view();','nightAudit.view();for(const o of goods)if(!o.dead&&!o.check)freightArt.pose(o,time,G);');
 }
 if(exists('critters.js')){
   parts.push('dispatch/critters.js');
   patch('physics',[
    ["let obj=props.make(kind);","let obj=kind==='goblin'?critterArt.make():props.make(kind);"],
    ["lose(target,'被偷');","critterArt.leave(o,target);lose(target,'被偷');"],
    ["props.burst(thief.p,'goblin');","critterArt.leave(thief);props.burst(thief.p,'goblin');"],
    ["else if(o.clock>12)clearProp(o)","else if(o.clock>12){critterArt.leave(o,null,true);clearProp(o)}"]
   ]);
   patch('walk',[
     ["props.burst(foe.p,'goblin');","critterArt.leave(foe);props.burst(foe.p,'goblin');"],
     ["nextBite=t+1.04;","critterArt.bite(foe);nextBite=t+1.04;"]
   ]);
   sub('runtime','nightAudit.step(dt)','nightAudit.step(dt);critterArt.step(dt)');
   sub('runtime','nightAudit.view();','nightAudit.view();critterArt.view();');
 }
 if(exists('acting.js')){
   parts.push('dispatch/acting.js');
   sub('runtime','nightAudit.step(dt)','nightAudit.step(dt);rideActing.step(dt)');
   sub('runtime','for(let j=0;j<2;j++)armMotion.paint(c,j,self,person)','rideActing.lean(c,person,self);for(let j=0;j<2;j++)armMotion.paint(c,j,self,person);rideActing.pose(c,person,self)');
   sub('elastic','||workday.pose(c,j,self);','||workday.pose(c,j,self)||rideActing.hand(c,j,self);');
 }
 parts.push('dispatch/consign.js');
 sub('ui','practice?3:G.goods.reduce','practice?types.length:G.goods.reduce');
 sub('physics','function label(o){if(o.check)',"function label(o){if(o.wild)return '路边野怪';if(o.check)");
 sub('cues',"type==='goblin'?'抓住往车外甩'","type==='goblin'?(target.wild?'抓住往远处甩':'抓住往车外甩')");
 sub('coach','function hornHint(){',"function hornHint(){if(thief?.grooveUntil>t&&!held(thief))return '跟拍跳舞 '+Math.ceil(thief.grooveUntil-t)+' 秒 · 3 看车尾，抓它甩出去';");
 sub('runtime','nightAudit.step(dt)','nightAudit.step(dt);consign.step(dt)');
 require('./papers.cjs')({sub,src,read,exists,parts});
 require('./supplies.cjs')({sub,src,read,exists,parts});
 require('./wardrobe.cjs')({sub,src,parts});
};

