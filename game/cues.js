// The active pointer is always at the real ray. Its callout is offset from the
// target and away from the pulling hand, with a compact fallback for split views.
const actionCue=(()=>{
 const arc=$('scope'),el=$('focus'),play=$('play'),badge=$('fingers');
 const cap=(k,hint)=>'<kbd>'+k+'</kbd> '+hint;
 const range=h=>h.len.toFixed(1)+' m';
 const handName=h=>hands[0]===h?'左手':'右手';
 const guideIcon=(j,o)=>o?.kind==='crew'?avatar(o.i):j<0?icon(o?.kind==='rail'?'hand':'box'):
   '<svg viewBox="0 0 20 28" class="mouseKey"><rect x="2" y="1" width="16" height="26" rx="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 1v11M2 12h16" stroke="currentColor" fill="none"/><path d="'+(j?'M11 3q5 0 5 7h-5z':'M9 3Q4 3 4 10h5z')+'" fill="currentColor"/></svg>';

 function keysBar(){
   const me=crew[seat],pack=pocket.carrying(),picked=pack&&!me.loose&&(!duo||seat>0);
   if(picked&&pack.o.kind==='empty')return [['Q','丢空瓶'],['滚轮','收放'],['R','找货']].map(([k,v])=>'<span>'+cap(k,v)+'</span>').join('');
   if(picked)return [['Q','丢下'],['滚轮','收放'],...(pack.o.kind==='soda'?[['按住 F','偷喝']]:[]),['6','递货'],...(!practice?[['T','喊话']]:[])].map(([k,v])=>'<span>'+cap(k,v)+'</span>').join('');
   const a=duo?[['方向键','驾驶'],['空格','刹车'],['O','鸣笛'],['Enter','回应'],['H','合屏'],['6','动作']]:
    me.loose?[['按住','抓车沿'],['滚轮 ↓','自救'],['Q','求助']]:
    me.walking?[['WASD','走动'],['鼠标','抓取'],['滚轮','收放'],['E','入座'],['6','互动 / 长按选动作']]:
    practice?[['左 / 右键','伸手'],['滚轮','收放'],['6','互动 / 长按选动作'],['C','回头'],['Q','喊话']]:
    seat===0?[['↑','给油'],['← →','转向'],['空格','刹车'],['Shift','漂移'],['G','挂挡'],['Z','倒车'],['H','同屏'],['6','动作']]:
    [['1','回司机'],['H','双人分屏'],['C','回头'],['滚轮','收放'],['6','互动 / 长按选动作'],['Q','喊话']];
   return a.map(([k,v])=>'<span>'+cap(k,v)+'</span>').join('')
 }
 function drill(){
   if(!practice)return '';
   const p=G.courier;
   const q=G.drills||{},me=crew[seat],done=[q.caught,q.wound,G.triedSlap,G.passedOnce,q.rescued,q.self];
   const lessons=[['抓一瓶汽水','对准按 E 拾取，或按住左 / 右键'],['收回橡皮手','抓住货不放，滚轮向下'],['和同伴击掌','先松手，再按 6 找人击掌'],['把货递给同伴','按 R 找货，拿起后转向乘客按 6'],['救回一名同伴','按 T 弹飞队友，瞄准后抓住'],['抓车沿自救','按 X 飞出车斗，抓住车沿再下滚']];
   const n=done.findIndex(x=>!x),holding=hands.filter(h=>h?.o);
   let [lesson,how]=n<0?['练习完成！','Tab 去货站 · 也可按 G 练赶贼']:lessons[n];
   if(n===2&&holding.some(h=>h.carry))how=holding.length===1&&holding[0].o.kind==='soda'?'Q 丢下 · 或长按 F 尝尝可乐':'Q 丢下，再按 6 击掌';
   if(holding.length===1&&holding[0].o.kind==='empty'){lesson='可乐喝光了';how='Q 丢空瓶 · 稍后补一瓶'}
   if(n===3&&holding.length===1&&types.includes(holding[0].o.kind))how=crewActions.find(true)?'按 6 递货，等他接稳':'转向乘客，按 6 递货';
   if(n===3&&holding.length>1)how='递货前，先松开一只手';
   if(n===3&&seat!==2&&!holding.length)how='按 3 看货，抓起后对着乘客按 6';
   if(me.walking&&!holding.length){lesson='在车上自由走动';how=seatAction()+' · T 回车练救援'}
   if(p?.state==='offer'){const verb=hands[p.hand]?.carry?'按 E':'松手';lesson=p.ready?verb+' 完成交接':'等对方握紧';how=p.ready?'也可以再按 6 取消':'看到绿色提示后再'+verb}
   else if(p?.state==='keep'&&t-p.at<4){lesson=names[p.to]+'正在托着货';how=seat===p.to?'按 6 看货，再伸手接回':'伸手接回，或按 '+(p.to+1)+' 换到对方'}
   if(G.salute?.slap&&t-G.salute.at<1.22){lesson=G.salute.hit?'击掌成功':'伸手击掌';how=G.salute.hit?'再试试把货递过去':'两只手马上就会碰到'}
   if(thief&&!thief.dead){lesson='赶走绿耳大盗';how='R 瞄准小偷，抓住后往车外甩'}
   if(crew.some(c=>c.loose&&c.air)){lesson=me.loose?'抓车沿自救':'救回队友';how=me.loose?'按住鼠标抓车沿，向下滚轮':'R 找人，抓住后向下滚轮'}
   const tally=done.map((yes,i)=>'<i class="'+(yes?'ok':i===n?'now':'')+'"></i>').join('');
   return '<section class="drill"><div class="tally">'+tally+'</div><b>'+lesson+'</b><p>'+how+'</p><footer>'+cap('T','救人')+cap('X','自救')+cap('G','赶贼')+'</footer><small>'+cap('R','瞄准')+'　'+cap('6','互动')+' / 长按选动作</small></section>'
 }
 function paint(target,heldBy,ordinary,line,kind){
   const p=G.courier,s=G.salute,friend=crewActions.find(!!heldBy),me=crew[seat],cargo=crewActions.firstCargo(),slap=s&&t-s.at<1.18;
   const hand=heldBy||null,focusObj=hand?.o||target,idx=hand?hands.indexOf(hand):-1,
    danger=crew.some(c=>c.air&&c.loose),type=target?.kind,crewFocus=type==='crew',holding=hands.filter(h=>h?.o);
   let title='',sub='',intent='',style=kind||'guide',colour=css(seat),glyph='',extra='',who=target;
   const meter=()=>holding.map(h=>'<div class="spool"><i>'+handName(h)+'</i><u><em style="width:'+Math.round(clamp((h.len-.3)/6.55,0,1)*100)+'%"></em></u><b>'+range(h)+'</b></div>').join('');
   if(holding.length){
     title=holding.map(h=>handName(h)+' · '+label(h.o)+(h.gripLabel?' · '+h.gripLabel:'')).join('　');
     extra=meter();
     sub=hand.age<hand.reach?'伸手中…':crewFocus&&target.air?'下滚拉人 · 空手可抓车沿':
      type==='rail'?me.loose?'滚轮向下 · 爬回车上':target.mooring?'滚轮向下 · 收绞盘':'已抓牢 · 松开可移动':
      type==='crew'?'下滚拉近 · 松手放开':type==='goblin'?'甩向车外再松手':'下滚收近 · 上滚送远';
     if(type==='soda'&&(target.wear>.063||target.v.length()>7.5)){style='alert';sub='玻璃在受力 · 轻一点'}
     if(holding.length===2)title=hands[0].o===hands[1].o?'双手 · '+label(hand.o):'左 '+label(hands[0].o)+'　右 '+label(hands[1].o);
     if(hand.age>=hand.reach)intent='hold'
   }else if(target){
     title=crewFocus?names[target.i]+(target.point?.label?' · '+target.point.label:' · '+roles[target.i]):ordinary;
     if(crewFocus){
       colour=css(target.i);
       sub=target.loose?'按住抓人 · 下滚拉回':seat===0&&G.speed>.2?'停车后可击掌':me.loose?'抓住同伴 · 下滚回车':target.i===0&&G.speed>.2?'Q 提醒司机减速':'按住抓取　'+cap('6',duo&&target.i===0?'邀司机击掌':'击掌')
     }else if(type==='rail')sub=me.loose?'按住抓牢 · 下滚回车':'按住扶稳';
     else sub=type==='soda'?'按住抓取 · 易碎轻放':type==='goblin'?'抓住往车外甩':'按住左键或右键抓取'
   }
   if(line){
     if(!holding.length)title='';
     sub=line;intent=kind
   }
   if(!danger&&!G.fall&&!G.edge.level){
     if(p?.state==='offer'&&cargo){
       style=p.ready?'good':'guide';intent=p.ready?'ready':'wait';
       sub=p.ready?names[p.to]+'接住了 · '+(cargo.carry?'E 交货':'松手交货'):'别松手 · '+names[p.to]+'在接';
       extra='<div class="passbar"><i style="width:'+Math.round(clamp((t-p.at)/(p.until-p.at),0,1)*100)+'%"></i></div>';who=crew[p.to]
     }else if(p?.state==='keep'&&!holding.length&&(p.to===seat||target===p.o||target===crew[p.to])){
       if(!title){title=names[p.to]+'托着'+label(p.o);who=crew[p.to]}
       sub=target===p.o?'按住接回'+label(p.o):seat===p.to?cap('6','看货再伸手'):'对准'+label(p.o)+'再伸手';
       style='good'
     }else if(cargo&&friend&&style!=='good'&&style!=='alert'&&holding.length===1){
       sub=cap('6','递给'+names[friend.i])+' · 等对方接稳';colour=css(friend.i);who=friend
     }else if(!target&&!line&&friend&&!holding.length&&!(seat===0&&!me.walking&&G.speed>.2)&&!G.gate&&seat!==4){
       title=names[friend.i]+' · '+roles[friend.i];sub=cap('6',friend.i===0&&G.speed>.2?'挥手':'击掌');who=friend;colour=css(friend.i)
     }
   }
   if(!danger&&!G.edge.level&&!G.gate&&pocket.isItem(target)&&!sortSlot(target)?.locked&&!me.loose){
     if(!holding.length&&pocket.pickupTarget()===target&&!(duty()===3&&rigPick()?.j)){
       if(!title)title=label(target);
       sub=cap('E','拾取')+'　'+(type==='soda'?'可乐 · 易碎':'按住鼠标伸手')
     }else if(holding.length===1&&hand?.carry&&p?.state!=='offer'){
       if(type==='empty')sub=cap('Q','丢空瓶')+' · 已喝完';
       else if(style==='good'&&sortOnDuty()&&teamJob()&&sortGrip(teamJob(),hand)===1)sub=cap('E','放入货栏');
       else if(!friend&&(!line||!teamJob()||practice||me.walking))sub=(type==='soda'?cap('按住 F','偷喝')+'　':'')+cap('Q','丢下')
     }
   }
   if(!holding.length&&!danger&&!G.edge.level&&!me.walking&&!me.loose&&type==='rail'&&dir().z<-.65&&pitch>-.54&&!line){title='';sub='';target=null}
   if(!danger&&target&&sortSlot(target)?.locked&&!slap){
     title=label(target)+' · 绿带保护';
     if(hand?.buckle){
       sub='继续按住拆带，松开取消';style='alert';intent='wait';
       extra='<div class="passbar"><i style="width:'+Math.round(100*clamp(hand.age/hand.buckle,0,1))+'%"></i></div>'
     }else if(!hand){sub='长按抓取会解开绿带';style='good'}
   }
   if(hand?.o?.kind==='crew'&&!hand.o.air&&!me.loose&&hand.len<=minReel(hand)+.01)sub='已经拉近 · 转身可以甩动';
   if(me.flight){title='抓住车沿';sub='按住鼠标，向下滚轮';style='alert';who=me}
   if(G.invite&&!danger){title='等司机接掌';sub='司机按 Enter · 6 收手';who=crew[0];style='guide'}
   if(slap&&!holding.length&&!danger&&!G.edge.level){title='';sub='';extra=''} 
   if(title)glyph=guideIcon(idx,who);
   if(hands.some(h=>h?.miss)&&!holding.length){title='';sub='';intent='miss'}
   const ready=style==='good',alert=style==='alert',hot=!!(target||sub);
   play.classList.toggle('training',practice);
   play.classList.toggle('inviting',!!G.invite&&!G.speed&&!danger);
   play.classList.toggle('together',!!(s?.slap&&t-s.at<1.29&&!G.speed&&!G.edge.level&&!danger&&!G.gate&&!G.fall));
   play.classList.toggle('aiming',!!(hand||me.loose||me.walking||seat!==0||Math.abs(dir().x)>.49||dir().z>0||target));
   arc.className=(hot?'hot ':'')+(intent||'')+(slap?' greeting':'');
   const tone=ready?'#78f6ca':alert?'#ff936c':colour;
   arc.style.setProperty('--ink',tone);el.style.setProperty('--ink',tone);
   const state=(title||sub)?(ready?'good':alert?'alert':'guide'):'';
   if(el.dataset.state!==state)el.dataset.state=state;
   change('focus',state?'<div class="cueInside">'+(title?'<strong>'+glyph+'<span>'+title+'</span></strong>':'')+
     (sub?'<div class="verb">'+sub+'</div>':'')+extra+'</div>':'');
   // Asymmetric brackets show both hands independently, even when holding one item together.
   const rays=hands.map((h,j)=>h?'<i class="handArc '+(j?'r':'l')+(h.miss?' miss':h.age>=h.reach?' hit':'')+'"></i>':'').join('');
   change('fingers',rays);badge.style.setProperty('--ink',tone);
   const pane=innerWidth*(duo?.5:1),slim=pane<660;
   let side=idx===1||!hand&&crewFocus&&seat===3?-1:1;
   if(p?.state==='keep'&&target!==p.o&&!hand){
     const local=p.o.p.clone().sub(eye());side=local.x*Math.cos(yaw)-local.z*Math.sin(yaw)>0?-1:1
   }
   const d=focusObj?.p?focusObj.p.distanceTo(eye()):3,extent=focusObj?.r||.17;
   const gap=clamp(.68*innerHeight*extent/Math.max(d,.66)+26,65,Math.min(173,pane*.203));
   const place=slim?'slim':side<0?'left':'right';
   if(el.dataset.place!==place)el.dataset.place=place;
   const x=innerWidth*(duo?.75:.5);
   el.style.setProperty('--dx',Math.round(gap)+'px');el.style.setProperty('--at',x+'px');
   el.style.setProperty('--room',Math.floor(Math.max(148,pane*.47-gap))+'px');
   el.classList.toggle('double',holding.length>1);
 }
 return {paint,keysBar,drill}
})();
