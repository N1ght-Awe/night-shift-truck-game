// 交接时视线在手、货栏或路牌上。准星下只显示此刻能做的动作。
function workFocus(target,heldBy,ordinary){
 const w=G.team;
 let line='',kind='guide';
 const show=(msg,k='guide')=>{line=msg;kind=k};
 const me=crew[seat];
 if(w&&!practice&&!G.fall&&!G.gate&&!me.walking&&!G.edge.level&&!crew.some(c=>c.air&&c.loose)){
   const todo=teamJob(),load=rigJob(),r=w.rig,aim=duty()===3&&rigPick(),tip=w.rescueTip;
   if(tip&&tip.seat===seat&&tip.until>t&&!heldBy)show(names[tip.i]+'已上车 · R 重新瞄准','good');
   else if(heldBy?.o?.kind==='goblin')show('转向车外甩出去，再松手','alert');
   else if(target?.kind==='goblin')show('按住左键抓贼 · 往车外甩','alert');
   else if(duty()===2){
     const h=todo&&sortHand(todo),err=G.sort?.miss;
     if(h){
       const v=sortGrip(todo,h);
       show(sortMoveHint(todo,h,v),v===1?'good':'guide')
     }else if(heldBy&&types.includes(heldBy.o.kind)){
       if(todo)show('拿错了 · 松手再按 B 找'+labels[todo.kind],'alert');
       else if(load)show('先放回车斗 · 按 4 绑上一件');
       else show('先放回车斗 · 2 报单或 5 照标')
     }else if(!heldBy&&err&&err.id===todo?.id&&t<err.until)show('没入栏 · '+err.reason+' · B 重试','alert');
     else if(!heldBy&&load&&!todo)show('已入栏，还没绑 · 按 4 换救援员','guide');
     else if(!heldBy&&target&&todo?.kind===target.kind)show(labels[todo.kind]+' · 按住鼠标，下滚一格')
   }else if(duty()===3&&!heldBy){
     if(r){
       const label=r.j?'绑'+labels[r.j.kind]:'保护'+names[r.o.i];
       const ok=r.stable>0;
       const msg=ok?'保持至锁紧':r.load>r.goal?'太紧，向上滚':'向下滚收紧';
       show(label+' · '+msg+'<i class="tension"><i style="left:'+100*(r.goal-r.margin)+'%;width:'+r.margin*200+'%"></i><b style="left:'+Math.round(r.load*100)+'%"></b></i>',ok?'good':'guide')
     }else if(aim?.j)show(labels[aim.j.kind]+' · B 绑货，滚轮收紧');
     else if(aim?.o){
       if(w.line?.o===aim.o)show(names[aim.o.i]+'已系好 · B 解开','good');
       else show('B 给'+names[aim.o.i]+'系保险绳')
     }else if(load)show('R 对准待绑的'+labels[load.kind]);
     else if(w.sealed?.until>t)show('已锁紧 · 绿带防颠防偷','good')
   }else if(duty()===4&&!heldBy&&G.spot?.on){
     const s=G.spot,p=s.target;
     if(s.hold>0&&s.last&&!s.last.hidden)show('已验 '+pad(s.last.j.id)+' 单 · '+sortBayWord(s.last.j.side),'good');
     else if(p&&p.d>=5&&p.d<=60)show(p.lit?'照稳 '+Math.round(p.charge*100)+'%':(s.message==='弯后再照'||s.message==='转头看前方'?s.message:'准星'+(s.message||'微调'))+' · 照稳半秒',p.lit?'good':'guide')
   }
 }
 actionCue.paint(target,heldBy,ordinary,line,kind)
}
function dispatchHint(){
 if(!G.team||practice||crew[seat].walking||G.gate||G.edge.level||G.fall)return '';
 if(!duo&&seat!==0&&t-G.team.coastAt<2.4&&!hands.some(Boolean)&&!G.speed)return '车已停稳 · 1 回司机　H 双人分屏';
 if(!duo&&seat!==0&&t-G.team.coastAt<2.4&&G.speed>0&&!hands.some(Boolean))return '松油滑行中 · 按 1 回去开车';
 if(!duo&&seat!==0&&G.team.driveTip>t)return '单人换座会滑停 · 按 1 开车，H 双人分屏';
 if(!duo&&seat!==0&&!G.speed&&!G.started)return '1 回司机给油　·　H 双人边开边分拣';
 return ''
}
function hornHint(){
 if(G.stun>0)return '小偷被吓住 '+Math.ceil(G.stun)+' 秒 · 3 押货，R 找贼再抓';
 if(duty()===2)return hands.some(h=>h?.o===thief)?'抓到了 · 甩出车外再松手':focus===thief?'对准了 · 按住抓贼，甩到车外':'按 R 找贼 · 别把货甩出去';
 if((duo||seat===0)&&G.cd[0]===0)return 'O 鸣笛能拖 3 秒 · 3 押货抓贼！';
 return '车尾有贼 · 3 押货，R 找贼再抓'
}

function recoverHint(me,danger){
 const four=crew[3],more=crew.filter(c=>c.loose&&c.air).length>1;
 if(me.loose)return (more?'先自救 · ':'')+'抓车沿，按住鼠标向下滚';
 if(four.loose&&four.air)return '4 号落车 · R 找人拉回，或切 4 抓车沿自救';
 if(duty()===3)return hands[0]?.latched?'已挂住'+names[hands[0].o.i]+' · 下滚拉回':'B 抛绳救'+names[danger.i]+' · 下滚拉回';
 return 'R 找'+names[danger.i]+'，按住鼠标下滚'+(four.walking||four.loose?'':' · 或 4 再按 B')
}
