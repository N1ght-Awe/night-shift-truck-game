'use strict';
// 接在自由组队之后。主线与试驾、练习、旧委托共用底层物理，玩法状态只在实际出车时建立。
module.exports=({insert,sub,patch})=>{
 for(const name of ['shift-art','shift-desk','run-sheet','weather-front','courtyard','drop-ring','night-contract','fleet-bill'])insert(name);
 const quick=(a,b)=>patch('ramble/shortcuts.js',a,b);
 sub('game','nightDish.begin();lock();','nightDish.begin();runSheet.start();lock();');
 sub('game','if(schoolTrip.open()||carLink.active)return;try{localStorage.setItem(SAVE,','if(schoolTrip.open()||carLink.active||shiftDesk.capture())return;try{localStorage.setItem(SAVE,');
 sub('drive','let f=force*(meta.up.shock?.58:1);','let f=force*(meta.up.shock?.58:1)*(G.shift&&meta.up.hauler?.78:1);');
 sub('physics','G.shot=t+.32;','G.shot=t+(G.shift&&meta.up.repeater?.16:.32);');
 sub('road','beamHigh:{value:0},','beamHigh:{value:0},lux:{value:1},');
 sub('road','uniform float beamHigh,spotPower,wet;', 'uniform float beamHigh,spotPower,wet,lux;');
 sub('road','diffuseColor.rgb+=lit*','diffuseColor.rgb+=lux*lit*');
 sub('road','update,cabLamp:()=>cabinGlow','update,lighting:fn=>fn(light),cabLamp:()=>cabinGlow');
 sub('runtime','spotView();sortView();','spotView();road.lighting(weatherFront.apply);sortView();');
 sub('runtime',"scene.fog.density=mode!=='drive'||practice?.0155:G.high||meta.up.lamp?.018:seat===0?.041:.027;","scene.fog.density=weatherFront.fog(mode!=='drive'||practice?.0155:G.high||meta.up.lamp?.018:seat===0?.041:.027);");
 for(const density of ['.041','.027']){
    sub('runtime','scene.fog.density=G.high||meta.up.lamp?.018:'+density+';','scene.fog.density=weatherFront.fog(G.high||meta.up.lamp?.018:'+density+');');
 }
 sub('game','function enterMenu(which){','function enterMenu(which){runSheet.close();');
 sub('game','let rush=items.some(Boolean)&&G.runTime<=G.limit?25:0;',`const review=runSheet.sign(items);
 let rush=review?review.premium:items.some(Boolean)&&G.runTime<=G.limit?25:0;
 if(review)gross-=review.discount;`);
 sub('game','receipt={...G,enroute,nightPlate,log,','receipt={...G,review,enroute,nightPlate,log,');
 sub('game','j=>j.packed&&onLoadBed(j.staged)','j=>j.packed&&j.staged&&onLoadBed(j.staged)');
 sub('game','net=nightPlate[2]+gross','net=(review?.reward.net||0)+nightPlate[2]+gross');
 sub('game','meta.cash+=nightPlate[2]+gross','meta.cash+=(review?.reward.net||0)+nightPlate[2]+gross');
 // 违约和拆件费用只扣到钱包为零，免得余额不足又接不了免费代送。
 sub('game','const log=G.log.map(item=>{',`if(review){
   const shortfall=-(meta.cash+net+G.spent+enroute.spent);
   if(shortfall>0){review.reward.net+=shortfall;review.reward.rows.push('免去超出余额部分 +¥'+shortfall);net+=shortfall}
 }
 const log=G.log.map(item=>{`);
 sub('ui','let costLost=r.relief?0:', 'let costLost=r.review?r.review.lostCost:r.relief?0:');
 sub('physics',"if(o.check)nightAudit.discarded(o,cause);","if(o.bill)o.bill.cause=cause;if(o.check)nightAudit.discarded(o,cause);");
 sub('game','meta.net+=net;meta.leg++;','meta.net+=net;runSheet.remember(review);meta.leg++;');
 sub('physics','if(G.team&&sortProtected(o))continue;', 'if(runSheet.locked(o)||G.team&&sortProtected(o))continue;');
 sub('physics','if(!wall)o.wear=', 'runSheet.knock(o,impact,wall);if(!wall)o.wear=');
 sub('physics','if(impulse>5.8)for(let o of [l,r])','if(impulse>3.1){runSheet.knock(l,impulse,false);runSheet.knock(r,impulse,false)}if(impulse>5.8)for(let o of [l,r])');
 sub('physics','if(l.dead||r.dead||G.team&&','if(l.dead||r.dead||runSheet.locked(l)||runSheet.locked(r)||G.team&&');
 sub('physics','if(o.item){if(!o.dead)outfit.stow(o);return}',"if(runSheet.locked(o))return;if(o.item){if(!o.dead)outfit.stow(o);return}");
 sub('physics','let range=p.distanceTo(o.point?.p||o.p);',"if(runSheet.locked(o)){note('这件货锁在保险箱，Tab → 货单里可以取出');return}let range=p.distanceTo(o.point?.p||o.p);");
 sub('physics','alive().find(b=>!held(b)&&','alive().find(b=>!runSheet.locked(b)&&!held(b)&&');
 sub('physics','let target=consign.lure(o)||','let target=consign.lure(o)||nightContract.bait()||');
 sub('physics',"if(o.postbag)return '路边邮袋';","if(o.postbag)return o.call.supply?'路边补给箱':'路边邮袋';");
 sub('elastic','const gesture=(!G.bazaar&&fairground.hand(c,j,self))||','const gesture=shiftArt.hand(c,j)||(!G.bazaar&&fairground.hand(c,j,self))||');
 sub('runtime','nightMiles.step(dt);nightDish.step(dt);','nightMiles.step(dt);runSheet.step(dt);nightDish.step(dt);');
 sub('runtime','nightMiles.show();winchView();','nightMiles.show();runSheet.view();winchView();');
 sub('ui','nightDish.hud();nightMiles.hud()', 'nightDish.hud();nightMiles.hud();runSheet.hud()');
 sub('ui','r.prices[i]*r.items[i]-(k===\'plant\'?r.bruise:0)', "r.prices[i]*r.items[i]-(k==='plant'?r.bruise:0)-(r.review?.discounts[i]||0)");
 sub('ui','<div class="row">无碰撞 +${r.bonus}　急件 +${r.rush}${r.team?.grace?\'（宽限 \'+r.team.grace+\' 秒）\':\'\'}<b>${r.elapsed} / ${r.limit} 秒</b></div>', '${runSheet.receipt(r)}');
 sub('ui','${G.limit} 秒内 +¥25　·　每单绑好加 8 秒','看成色给小费　·　保全货物最高 +¥25');
 sub('ui','空车出发 · 无收入','空车出发 · 无基础运费');
 sub('ui',"'试驾不影响正式进度':reliefNext?", "'试驾不影响正式进度':shiftDesk.sandbox?'试车场 · 不写入正式存档':reliefNext?");
 sub('ui','<div class="items">${buy?rows:extras}</div>', '${shiftDesk.entry()}<div class="items">${buy?rows:extras}</div>');
 sub('ui',"let priority=e=>/抛绳圈","let priority=e=>/补封|送进|挣脱|拉出|搭电|修好|投中|抛绳圈");
 sub('team','G.limit+=8;G.team.grace=(G.team.grace||0)+8;','if(!G.shift){G.limit+=8;G.team.grace=(G.team.grace||0)+8;}');
 sub('team','锁紧，急件多 8 秒！','锁紧，这件稳了！');
 sub('team','if(!j){teamSay(seat,paceBends());return true}',"if(!j){if(runSheet.active())nightMiles.roadCall();else teamSay(seat,paceBends());return true}");
 sub('teamui','锁紧 · +8 秒','锁紧 · 防撞');
 sub('teamui','绑好可防偷 · 急件加 8 秒','绑好可防偷，减轻颠簸');
 sub('post','绑好每单加 8 秒。','护好货物，按成色拿小费。');
 quick("if(!extra)title='玩点花样';","if(runSheet.active())actions=runSheet.actions(command)+actions;else if(s?.yardJob)actions=courtyard.actions(s,command)+actions;if(!extra)title='玩点花样';");
 quick("['常用',extra?title:null,'同伴互动']", "['常用',extra?title:null,'同伴互动',runSheet.active()?'货单':null]");
 quick("(page===0?seats+", "(page===3?runSheet.page(command):page===0?seats+");
 quick("if(action==='back')return;", "if(action==='back')return;if(action.startsWith('shift-')){runSheet.use(action.slice(6));return}");
 quick("if(nightMiles.key(c))return true;","if(runSheet.key(c)||nightMiles.key(c))return true;");
 quick("if(h)return key('滚轮','收放')", "if(h?.o?.courierBox)return key('F','找院门')+key('E','放件')+key('B','玩具鸭 −¥8')+key('Q','放手');if(h)return key('滚轮','收放')");
 patch('ramble/welcome.js',"btn('yard-shift',icon('wheel')", "shiftDesk.entry(true)+btn('yard-shift',icon('wheel')");
 patch('ramble/school-trip.js','正式跑商还有运费和急件奖','正式跑商还有运费和完好小费');
 patch('ramble/promenade-hud.js',"'<div class=\"stStamps\"><span>'","'<div class=\"stStamps\">'+courtyard.receipt(s)+'<span>'");
 const room=(a,b)=>patch('ramble/room-sim.js',a,b);
 const link=(a,b)=>patch('ramble/car-link.js',a,b);
 room("'meme','vote','dish']", "'meme','vote','dish','mailShot','seal','torch','wires','head']");
 room("if(action==='fixTire'&&!s){",`if(!s&&['seal','torch','wires','head'].includes(action)){fleetBill.command(action,value);return}
   if(action==='mailShot'&&!s){dropRing.toss();return}
   if(action==='fixTire'&&!s){`);
 room('x.length===10&&Number.isInteger(x[9])', 'x.length===11&&fleetBill.valid(x[10])&&Number.isInteger(x[9])');
 room('nightMiles.summary()])','nightMiles.summary(),fleetBill.receipt()])');
 room('const b=L.node,tools=(!yard','const b=L.node,tools=fleetBill.tools(b)+(!yard');
 room("nightDish.choices(true):nightMiles.chart()","nightDish.choices(true):nightMiles.chart()+fleetBill.line()");
 link('counts,broken,plate,post]=summary','counts,broken,plate,post,bill]=summary');
 link('relay*6-cost+plate[2]+post','relay*6-cost+plate[2]+post+bill[2]+bill[4]-bill[1]');
 link("'<br>路上捎信 +¥'+post", "fleetBill.summary(bill)+'<br>路上抛件 +¥'+post");
};
