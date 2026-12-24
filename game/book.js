function routeBook(){
 const at=Math.floor(G.s),a=road.pose(at),f=G.fork,split=approachingFork();
 const branches=['',''],points=[],guide=G.hazards.filter(h=>h.s>G.s&&(!h.fork||f?.wrong));
 const ledge=typeof paceLedge==='function'?paceLedge():'';
 const turns=typeof paceBends==='function'?paceBends():'副驾路书';
 let symbols='',cliff='';
 // 远端急弯压缩到图内，保留近处车身和坑的相对横向位置。
 function project(s){
  const q=road.pose(s);
  const lateral=(q.x-a.x)*Math.cos(a.yaw)-(q.z-a.z)*Math.sin(a.yaw);
  return [91+59*Math.tanh(lateral/30),154-(s-at)*1.34]
 }
 const pair=(x,y)=>x.toFixed(1)+','+y.toFixed(1)+' ';
 for(let d=0;d<=105;d+=3){
  const s=at+d,[x,y]=project(s);
  points.push(pair(x,y));
  if(G.cliff&&road.cliffFactor(s)>.25)cliff+=pair(x-18,y);
  if(f&&s>=f.start&&s<=f.end){
   const spread=Math.min(1,(s-f.start)/24,(f.end-s)/24)*22;
   for(let side of [-1,1])branches[(side+1)/2]+=pair(x+side*spread,y)
  }
 }
 if(cliff)symbols+='<polyline points="'+cliff+'" fill="none" stroke="#ff805b" stroke-width="3" stroke-dasharray="6 4"/>';
 if(f&&branches[0])symbols+=branches.map((pts,i)=>'<polyline points="'+pts+'" fill="none" stroke="'+(2*i-1===f.red?'#ff845e':'#84d5ff')+'" stroke-width="'+(f.reported===2*i-1?9:5)+'"/>').join('');
 for(const h of guide){
  if(h.s>at+105)break;
  const [x,y]=project(h.s);
  symbols+='<circle cx="'+(x+5*h.x).toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(h.r>1?6:5)+'" fill="#461d1e" stroke="'+(h.pace||h.marked?'#ffe497':'#ff8356')+'" stroke-width="3"/>'
 }
 const path=points.join(''),carX=(91+G.x*5).toFixed(1),rows=[];
 if(split)rows.push('<small style="color:#ffd482">'+f.target+'　'+(f.side<0?'← J 左道':'L 右道 →')+(f.reported?'　已报'+(f.reported<0?'左':'右'):'')+'</small>');
 if(ledge)rows.push('<small style="color:'+(G.edge.margin<.65?'#ff9670':'#95e4cf')+'">'+ledge+'</small>');
 for(const h of guide.slice(0,2-rows.length)){
  if(h.s-G.s>105)break;
  rows.push('<small>'+Math.ceil(h.s-G.s)+'m　'+(pitRight(h)?'右':'左')+(h.r>1?'大坑':'坑')+(h.pace?'　已报'+paceDecision(h.pace.side):'')+'</small>')
 }
 const keys=split?'J 左道　K 慢　L 右道':G.reverse?'K 提醒刹车':guide[0]?.s-G.s<=85?'J 左绕　K 慢压　L 右绕':'Q 报弯　K 减速';
 return '<div class="glass book"><b style="font-size:.87em">'+turns+'</b><svg viewBox="0 0 182 174"><polyline points="'+path+'" fill="none" stroke="#56737c" stroke-width="36"/><polyline points="'+path+'" fill="none" stroke="#ffd580" stroke-dasharray="4 6" stroke-width="2"/>'+symbols+'<path transform="translate('+carX+' 154) rotate('+(-G.ang*57.3).toFixed(1)+')" d="M0-14l-8 20 8-4 8 4Z" fill="#fff4ce" stroke="#314359" stroke-width="1.6"/></svg>'+rows.join('')+'<small>'+keys+'</small></div>'
}
function cargoBook(){
 return types.map((k,i)=>G.goods[i]?['汽水','邮包','西瓜'][i]+' '+alive().filter(o=>o.kind===k&&onLoadBed(o)).length+'/'+G.goods[i]:'').filter(Boolean).join('　')
}
