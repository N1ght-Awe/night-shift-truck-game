'use strict';
module.exports=({part,sub,src,cut,insert,read,patch})=>{
 const easy=(a,b)=>part('shortcuts',a,b);
 insert('public-kit');
 sub('game','k?.i===seat&&seat>0&&!crew[seat].walking&&!crew[seat].loose?k.role:seat','k?.i===seat&&!crew[seat].loose?k.role:0');
 sub('game',"if(crew[seat]?.walking&&!quiet){note('靠近座位按 E 坐下后再换人');return}","if(crew[seat]?.offTruck&&!quiet){note('先回到车上再换人');return}");
 sub('game','if(G.team)teamLook();nightAudit.onSwitch();','if(G.team){sharedKit.restore();teamLook()}nightAudit.onSwitch();');
 sub('seats','lineup.swap(old,j);','sharedKit.carry(old,j);lineup.swap(old,j);');
 sub('team','if(!G.team||practice||crew[seat].walking||crew[seat].loose','if(!G.team||practice||crew[seat].loose');
 sub('team','if(!G.team||practice||crew[seat].walking||crew.some','if(!G.team||practice||crew.some');
 sub('team',"(seat===3?'我来绑！':names[3]+'来绑货！')","(lineup.solo?'再用绳盘收紧！':'谁顺手绑一下！')");
 sub('team',"names[3]+'，快收紧'","'谁来收紧'");
 sub('team',"s+=86+Math.floor(random()*13)","s+=(G.total>1600?165:86)+Math.floor(random()*23)");
 sub('toolbox',"const labels=['','路书','货钩','绳盘','探灯']","const labels=['空手','路书','货钩','绳盘','探灯']");
 sub('toolbox','const k=w.kit=role===seat?null:{i:seat,role,at:t};','crew[seat].tool=role;const k=w.kit=role?{i:seat,role,at:t}:null;');
 sub('toolbox',"G.reaction={i:role,at:t,partner:seat,kind:'borrow'};","G.reaction=null;");
 sub('toolbox',"note((k?'已借':'换回')+labels[role]+' · '+usage[role],2.65);","note(k?labels[role]+'　·　'+usage[role]:'工具已收好',1.95);");
 sub('toolbox','!w||practice||!seat||crew[seat].walking||crew[seat].loose','!w||practice||crew[seat].loose');
 sub('toolbox','(!seat||crew[seat].loose||crew[seat].walking||G.fall)','(crew[seat].loose||G.fall)');
 sub('toolbox','!G.fall&&!pause&&seat','!G.fall&&!pause');
 cut('toolbox','   if(c.i===k.role&&j&&age<.83',' function draw(){',' }');
 sub('toolbox','if(a<1)m.position.lerp(limbs[k.role][1].tip,1-a).addScaledVector(up,.125*Math.sin(Math.PI*a));','if(a<1)m.position.addScaledVector(y,-.16*(1-a)).addScaledVector(r,-.13*(1-a));');
 for(const id of ['spot','winch','radio'])src[id]=src[id].replaceAll('(G.team?.kit?.role??seat)','duty()').replaceAll('||crew[seat]?.walking','').replaceAll('&&!crew[seat]?.walking','').replaceAll('&&!crew[seat].walking','');
 sub('radio','if(crew[seat].walking||crew[seat].loose)','if(crew[seat].loose)');
 sub('sort','&&!crew[seat]?.loose&&!crew[seat]?.walking','&&!crew[seat]?.loose');
 sub('rig','||crew[seat].loose||crew[seat].walking||hands','||crew[seat].loose||hands');
 sub('rig','if(crew[owner].loose||crew[owner].walking||','if(crew[owner].loose||');
 sub('teamui','||crew[seat].loose||crew[seat].walking||G.edge.level','||crew[seat].loose||G.edge.level');
 sub('teamui','if(seat===0){','if(!duty()){');
 sub('teamui','const changeTool=!me.loose&&!G.edge.level&&!danger&&(!seat?G.speed<.1:true);','const changeTool=!me.loose&&!G.edge.level&&!danger;');
 sub('teamui','let action=seat===0?','let action=!duty()&&seat===0?');
 sub('teamui',"else if(todo)st={title:teamLabel(todo),text:'3 入栏 → 4 绑货 · 急件加 8 秒'};",`else if(todo)st={title:teamLabel(todo),text:'Tab 取货钩入栏，再用绳盘绑好'};`);
 sub('teamui',"text:'4 救援挂扣 · 转弯慢一点'","text:'Tab 取绳盘　·　下滚收紧'");
 sub('teamui',"text:'2 报单　5 照标　3 入栏　4 收带'","text:'路书报单　·　探灯验标可加钱'");
 easy("if(!practice&&seat&&!G.parcelCase&&!crew[seat].walking)extra+=[1,2,3,4].map(n=>command('borrow'+n,'借'+roles[n]+'工具',toolsTray.labels[n])).join('');",`if(!practice){
        if(!G.parcelCase){
           actions=sharedKit.commands(command)+actions;
           extra=command('service',nightMiles.pump()?'免费整备':'停车检修',nightMiles.stats(),'quickGold')+extra
        }else actions=sharedKit.audit(command)+actions;
        if(lineup.size>1){
           const m=lineup.here.filter(i=>i>0&&(!seat||i===seat));
           extra=m.map(i=>command('handoff'+i,seat?'我来开':'交给'+names[i]+'开','停车交换驾驶位')).join('')+extra
        }
      }`);
 easy("command('KeyB',roleAction[duty()]||'岗位操作','使用岗位能力')+command('KeyQ','呼叫同伴','空手时发出提醒')+command('KeyU','后视窗','开关倒车影像')","command('KeyQ','呼叫同伴','空手对讲')+command('KeyU','后视窗','开关倒车影像')");
 easy("page===1?'<div class=\"quickGrid\">'+extra", "page===1?(!s?nightMiles.chart():'')+'<div class=\"quickGrid\">'+extra");
 easy("title='拿取随车装备';","title='车况与装备';");
 easy("const seats=!s&&!crew[seat].walking?'<div class=\"quickSeats\">'+crew.map((c,i)=>duo&&!i?'':command('Digit'+(i+1),roles[i],safe(names[i]),seat===i?'here':'')).join('')+'</div>':'';",`const seats=!s&&lineup.size>1?'<div class="quickSeats">'+lineup.here.map(i=>duo&&!i?'':command('Digit'+lineup.pos(i),safe(names[i]),!i&&!crew[i].walking?'驾驶中':i===seat?'当前人物':'切换',seat===i?'here':'')).join('')+'</div>':'';`);
 easy("if(action.startsWith('borrow')){toolsTray.take(+action.at(-1));return}",`if(action.startsWith('borrow')){sharedKit.select(+action.at(-1));return}
   if(action.startsWith('handoff')){sharedKit.swap(+action.at(-1));return}
   if(action.startsWith('checkkit')){sharedKit.examine(+action.at(-1));return}
   if(action==='service'){nightMiles.patch();return}`);
 easy("else if(!G.bazaar&&seat&&!practice&&!crew[seat].walking&&!G.parcelCase&&/^(Digit|Numpad)[2-5]$/.test(c))","else if(!G.bazaar&&!practice&&!G.parcelCase&&/^(Digit|Numpad)[2-5]$/.test(c))");
 easy("if(!seat){horn();return true}","if(duty()){run('KeyB');return true}if(!seat){horn();return true}if(!meta.up.gun){sharedKit.suggest();return true}");
 easy("if(w.walking)return key('WASD'","if(duty()&&!practice)return key('B',roleAction[duty()])+key('R','找目标')+key('Tab','换工具')+key('E','拿放')+(!seat&&!w.walking?key('空格','刹车'):'');if(w.walking)return key('WASD'");
 easy("practice||meta.up.gun?'软弹枪':roleAction[duty()]","practice||meta.up.gun?'软弹枪':'帮把手'");
 easy("空格刹车或跳跃，E 上下座或拿货。停在终点黄线内，E 签收。","谁都能拿工具。选中后 B 操作，再选一次收起。停车换驾驶或检修请看「车况与装备」。");
};

