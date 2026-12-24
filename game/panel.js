function dangerHud(){
 const e=G.edge,el=$('dangerPanel'),touch=t<e.wallUntil;
 const level=G.fall?4:e.level||0;
 if(practice||!level&&!touch&&!e.approach){
   if(!el.hidden)el.hidden=true;
   $('play').classList.remove('hazard');return
 }
 el.hidden=false;$('play').classList.add('hazard');
 el.dataset.level=level;
 let title,help;
 if(G.fall){
   title='失去支撑 · 正在拖回';help=e.lostLabel?'损失一件'+e.lostLabel:'空车无货损'
 }else if(!level&&e.approach&&!touch){
   title='正在冲向左侧悬崖';help='空格刹车 · 轻打右方向'
 }else if(!level){
   title=(e.wallSide>0?'右侧':'左侧')+(e.wall?'碰到岩壁':'碰到路边');help=e.stuck?'停稳按 Z 可换向退出':'松油减速，往另一侧打方向'
 }else{
   const rear=!e.front;
   title=level===3?'重心越界 · 正在侧翻':level===2?e.wheel+(e.loss.some(v=>v>.97)?'悬空':'支撑不足'):
     e.over?e.over+'探出崖边':e.wheel+'靠近崖边';
   if(level===1&&e.loss.some(v=>v>.02))title=e.wheel+'压到崖沿';
   if(hands[0]?.o?.mooring)help=(G.winchPull>.035?'绳已绷紧':'地锚已挂')+' · 向下滚轮收绳 · B 松钩';
   else if(crew.some(c=>c.air&&c.loose))help=crew[3].loose?'司机刹车 · 4 先抓车沿自救':'司机空格刹车 · 4 先救人，再挂锚';
   else if(G.speed>=2.5)help=level===1?'左侧临崖 · 松油靠右':level===3?'空格急刹 · 高速侧翻无法挂锚':'空格刹车 · 低于 9 km/h 可挂锚';
   else if(crew[seat].walking)help='往右侧走帮忙压车 · 靠近座位按 E';
   else if(seat===3)help='B 挂右侧地锚 · 向下滚轮拉车';
   else if(level===3)help='快按 4 → B 挂锚 · 向下滚轮拉车';
   else if(level===2){
     const forward=G.ang<-.08||Math.abs(G.ang)<.08&&rear;
     help=(forward?(G.reverse?'Z 切前进挡':'↑ 慢速向前'):(G.reverse?'↑ 缓慢倒车':'停稳按 Z 倒车'))+' · 4 → B 挂锚';
   }else help='靠右慢行 · 4 → B 可挂地锚'
 }
 const colors=e.loss.map((v,i)=>v>.5||level===4?'#ff6f52':v>.01||level===1&&(i===0||i===2)?'#ffca54':'#70ecce');
 const tiles=colors.map((c,i)=>'<rect x="'+(i%2?31:1)+'" y="'+(i<2?4:34)+'" width="8" height="14" rx="2" fill="'+c+'"/>').join('');
 const diagram='<svg viewBox="0 0 40 56"><path d="M11 12h18M11 41h18M20 12v29" opacity=".7" stroke="#a8c7da" stroke-width="3"/><path d="m20 0 5 6H15Z" fill="currentColor"/>'+tiles+'</svg>';
 change('dangerPanel',diagram+'<div><b>'+title+'</b><small>'+help+'</small></div>')
}
