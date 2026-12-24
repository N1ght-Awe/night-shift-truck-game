'use strict';
module.exports=function({sub,src,read,exists,parts}){
 const add=(k,a,b)=>sub(k,a,a+b);
 const before=(k,a,b)=>sub(k,a,b+a);
 parts.push('dispatch/bulletin.js');
 sub('radio',"const hint=practice||r.done","const hint=practice||G.s>=G.total-5&&inBay()&&G.speed<.05&&!unready()||r.done");
 sub('post',"'+nightAudit.lamp(i)+'","'+seatTag(i)+'");
 sub('ui',"</span>`);\n change('crew'", "</span>`+freightStrip());\n change('crew'");
 sub('pacenote',"const loc=Math.ceil(dist)+'m '+(pitRight(h)?'右坑':'左坑');","const loc=pitRight(h)?'前方右坑':'前方左坑';");
 sub('pacenote',"'岔口 '+Math.ceil(f.split-G.s)+'m')+'，现在减速！'", "'前方岔口')+'，现在减速！'");
 sub('pacenote',"const prefix=forkArea?'分道中':paceBends();","const prefix=forkArea?'分道中':paceBends().replace(/\\d+m/g,'');");
 add('ui',"if(G.gate||G.fall)hint='';","if(G.edge.stuck&&t<G.edge.wallUntil&&!danger&&!me.walking)hint='';");
 parts.push('dispatch/kit-art.js','dispatch/outfit.js','dispatch/gearplay.js');
 sub('physics',"let obj=kind==='goblin'?critterArt.make():props.make(kind);",`let obj=kind==='goblin'?critterArt.make():['foam','ring','punch','camera'].includes(kind)?kitArt.make(kind):props.make(kind);`);
 sub('physics',"({soda:.157,goblin:.34,", "({camera:.163,ring:.227,foam:.15,punch:.166,soda:.157,goblin:.34,");
 sub('physics',"({soda:.33,goblin:.48,", "({camera:.128,ring:.243,foam:.145,punch:.146,soda:.33,goblin:.48,");
 add('physics','function label(o){',"if(o.item)return outfit.title(o.kind);");
 add('physics','function lose(o,cause){',"if(o.item){if(!o.dead)outfit.stow(o);return}if(!o.dead&&cause==='撞碎'&&kitPlay.cushion(o))return;");
 before('physics',"goods.forEach(o=>{if(!o.dead){check(o,o.r", "for(const b of outfit.world())if(!b.dead&&!held(b))check(b,b.r+.02);");
 before('physics',"if(G.parcelCase)return nightAudit.focusParcel(out);","if(out?.item)return out;");
 sub('physics','let bodies=goods.filter(o=>!o.dead);','let bodies=goods.concat(outfit.world()).filter(o=>!o.dead);');
 sub('physics',"else if(training){releaseAll();aimAt(c.p);","else if(training){const carryRing=hands.map(h=>h?.o?.kind==='ring'?h:null);releaseAll();if(carryRing.some(Boolean))hands=carryRing;aimAt(c.p);");
 sub('physics',"if(o.kind==='goblin')note('抓住了！向车外一甩再松手');","if(o.kind==='goblin')note(o.wild?'甩远点，别让它咬到':'抓住了！向车外一甩再松手');");
 sub('pocket',"types.includes(o.kind)||o.kind==='empty'","o.item||types.includes(o.kind)||o.kind==='empty'");
 before('pocket',"const g=G.drink;if(!g||g.h!==h)return;","if(o.item&&h.carry){dest.addScaledVector(y,-.071).addScaledVector(r,(i?1:-1)*.088)}");
 sub('gestures',"h?.o&&types.includes(h.o.kind)&&!h.o.dead","h?.o&&(types.includes(h.o.kind)||h.o.item)&&!h.o.dead");
 sub('gestures',"o.dead||!goods.includes(o)||mode!=='drive'","o.dead||!goods.includes(o)&&!o.item||mode!=='drive'");
 sub('gestures',"瞄准货物可随时拿回","R 看过去 · E 接回来");
 sub('gestures',"按住左键或右键，接回","按 E 接回");
 sub('cues',"lesson=names[p.to]+'正在托着货';how=seat===p.to?'按 6 看货，再伸手接回':'伸手接回，或按 '+(p.to+1)+' 换到对方'","lesson=names[p.to]+'托着'+label(p.o);how='R 看过去 · E 接回，或按 '+(p.to+1)+' 换到对方'");
 sub('cues',"sub=target===p.o?'按住接回'+label(p.o):seat===p.to?cap('6','看货再伸手'):'对准'+label(p.o)+'再伸手';","sub=target===p.o?cap('E','接回'+label(p.o)):cap('R','看向'+label(p.o));");
 add('physics','let score=s+err/limit*.6-(centered?7:o.loose?1:0);',"if((G.courier?.state==='keep'&&G.courier.o===o||practice&&G.sampleObject===o&&G.sampleUntil>t&&!hands.some(Boolean))&&err<.145&&!crew.some(c=>c.loose&&c.air))score-=6.8;");
 add('seats',"const o=pocket.pickupTarget();","if(G.courier?.state==='keep'&&!c.walking&&!hands.some(Boolean)&&!crew.some(v=>v.loose&&v.air)&&(seat||G.speed<=.05)&&!o)return 'R 看向'+label(G.courier.o);");
 sub('seats',"return 'E 拾取'+(o.kind==='soda'","return (G.courier?.state==='keep'&&o===G.courier.o?'E 接回':'E 拾取')+(o.kind==='soda'");
 sub('physics',"note('3 看向小偷 · 抓住后甩出车斗',4)","note(outfit.heldKit()?.kind==='punch'?'R 对准小偷 · 按住 F 蓄力后松开':'3 看向小偷 · 抓住后甩出车斗',2.2)");
 before('physics','critterArt.leave(thief);',"if(practice)note(who<0?'小偷失足掉下车了！':(actor||names[who])+'把小偷打出车斗了！',1.88);");
 add('coach','function hornHint(){',"if(outfit.heldKit()?.kind==='punch')return 'R 对准绿耳大盗 · 按住 F 蓄力后松开';");
 sub('ui',"else if(thief&&!thief.dead&&!practice)hint=hornHint();","else if(thief&&!thief.dead&&(!practice||outfit.heldKit()?.kind==='punch'))hint=hornHint();");
 sub('cues',"if(thief&&!thief.dead){lesson='赶走绿耳大盗';","if(thief&&!thief.dead&&outfit.heldKit()?.kind!=='punch'){lesson='赶走绿耳大盗';");
 sub('elastic',"r=(type==='soda'||type==='empty')","r=type==='punch'?.068:type==='camera'?.14:type==='ring'?.184:type==='foam'?.123:(type==='soda'||type==='empty')");
 sub('toolbox','return {clear,key,hud,pose,step,draw,labels}', 'return {clear,take,key,hud,pose,step,draw,labels}');
 before('game','if(G.parcelCase)nightAudit.launch();','outfit.begin();');
 add('game','function enterMenu(which){','outfit.reset();');
 before('game','meta.cash+=gross+fare+bonus+rush+relay;','outfit.commit();');
 add('game','function switchTo(i,quiet=false){','outfit.close();kitPlay.stop();');
 before('runtime','if(nightAudit.key(e.code))return;', "if(outfit.key(e.code))return;");
 before('runtime',"if(playing())nightAudit.release(e.code);","if(playing())kitPlay.released(e.code);");
 add('runtime',"if(show){nightAudit.resetTouch();","outfit.close();kitPlay.stop();");
 add('runtime','consign.step(dt)',';outfit.step(dt)');
 before('runtime','spotView();sortView();','if(mode==="drive")kitPlay.view();');
 before('ui','meta.cash-=p;meta.up[k]=true;', 'outfit.record(p);');
 add('ui','nightAudit.hud();','outfit.hud();');
 before('ui','if(catalogue.handle(a)||nightAudit.click(a))return;','if(outfit.click(a))return;');
 before('ui',"if(tab==='charter'){","if(tab==='gear'){$('menu').innerHTML=outfit.shopSheet()+top;return}");
 before('ui',"+btn('shop','车辆改装',!buy?", "+btn('gear','道具店')");
 sub('ui','场内免费　·　Tab 去货站','免费练习　·　Tab 道具');
 sub('ui',"let priority=e=>/用收音机", "let priority=e=>/抛绳圈|泡棉|弹簧拳套|快照|用收音机");
 sub('cues',"Tab 去货站 · 也可按 G 练赶贼","Tab 道具 · G 叫来小偷");
 sub('cues',"['抓一瓶汽水','对准按 E 拾取，或按住左 / 右键']","[G.sampleType?'试试'+labels[G.sampleType]:'抓一瓶汽水','对准按 E 拾取，或按住左 / 右键']");
 before('cues',"if(crew.some(c=>c.loose&&c.air)){lesson=",`const toy=outfit.heldKit();
   if(toy&&!p&&!(thief&&!thief.dead))[lesson,how]=kitPlay.practiceHelp(toy);
   if(toy?.kind==='punch'&&thief&&!thief.dead){lesson='给小偷一拳';how='R 对准，按住 F 蓄力后松开'}
   if(holding[0]?.o?.kind==='radio'){lesson='用音乐引贼';how='G 叫小偷 · F 放歌，趁它跳舞甩出去'}
   `);
 before('cues',"const tally=done.map",`if(toy?.kind==='ring'&&crew.some(c=>c.loose&&c.air)){lesson='用救生圈接住同伴';how='按 R 对准 · 一直按住 F 往回拉'}
   `);
 sub('cues',"cap('R','瞄准')+'　'+cap('6','互动')+' / 长按选动作</small>","cap('R',toy?.kind==='camera'?(rideAlbum.selfie()?'返回':'自拍'):p?.state==='keep'?'接回':toy?'瞄准':'换货')+'　'+cap('Tab','道具')+'　'+cap('6','互动')+'</small>");
 before('cues',"if(title)glyph=guideIcon(idx,who);",`const eq=outfit.heldKit();
   if(eq&&!me.loose&&!me.flight&&p?.state!=='offer'&&!G.gate&&(!danger||eq.kind==='ring')){
     title=outfit.title(eq.kind)+(eq.kind==='foam'&&!practice?' × '+outfit.countWrap():'');sub=kitPlay.cue(eq);who=null;
     if(eq.charging)extra='<div class="passbar"><i style="width:'+Math.round(eq.power*100)+'%"></i></div>'
   }else if(!hand&&target?.item&&!me.loose&&!danger){title=label(target);sub=cap('E',p?.state==='keep'&&p.o===target?'接回来':'拾取道具')}
   `);
 sub('teamui',"const changeTool=!practice&&seat>0&&!me.walking&&!me.loose&&!G.edge.level&&!danger;", "const changeTool=!me.loose&&!G.edge.level&&!danger&&(!seat?G.speed<.1:true);");
 sub('teamui',"toolsTray.labels[duty()]:'借工具'","toolsTray.labels[duty()]:'道具'");
 sub('seats',"练习车已驻停 · Tab 去货站开车","练习车已驻停 · Tab 再按回车去货站");
 sub('post',"['box','借用工具','2–5 号乘员按 Tab","['box','道具箱','Tab 打开或收起，6 拿泡棉、7 救生圈、8 弹簧拳套、9 拍立得。R 瞄准或自拍，F 使用，退格放回，Q 放下。瞄准队友按 6 可递给他。<br>练习全部免费。正式路线需要先在货站购买，道具全车共用。'],\n ['box','借用工具','2–5 号乘员按 Tab");
 sub('post',"(mode==='drive'?btn('abandon',practice?'退出练习':'放弃本趟','minor'):'')","(mode==='drive'?(practice?btn('kit-return','去道具店','minor'):'')+btn('abandon',practice?'退出练习':'放弃本趟','minor'):'')");
 sub('post',"'<div class=\"postFoot\"><i></i> 山城夜班","btn('kit-samples',icon('shop')+' 道具店　<small>先试再买</small>'+icon('arrow'),'homeSupply')+'<div class=\"postFoot\"><i></i> 山城夜班");
 sub('post',"橡皮手练习　·　长按 6 选动作，7 – 0 快捷互动","Tab 道具箱　·　长按 6 选动作，7 – 0 快捷互动");
 before('cargo',"case 'air0':",read('dispatch/gear-sounds.part')+'\n      ');
 if(exists('album.js')){
   parts.push('dispatch/album.js');
   before('runtime',"if(mode!=='drive')return;\n if(['Space'", "if(rideAlbum.key(e.code)){e.preventDefault();return}if(e.code==='Escape'&&G.supply?.open){e.preventDefault();outfit.close();return}\n ");
   before('runtime',"if(mode==='drive')banter.capture();","rideAlbum.view();");
   add('ui','outfit.hud();','rideAlbum.hud();');
   before('ui',"${btn('help',icon('help')", "${mode!=='market'?rideAlbum.button():''}");
   sub('post',"'+winged+' 夜班随车手册","'+rideAlbum.button()+winged+' 夜班随车手册");
 }
};

