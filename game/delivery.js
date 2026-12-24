// 卸货区中心就是路书目的地。货站后留有回旋空间，冲线不会瞬停或结账。
function inBay(){return G.s>=G.total-5&&G.s<=G.total+7}
function onLoadBed(o){return !o.dead&&o.kind!=='empty'&&o.p.y>-.3&&Math.abs(o.p.x)<1.82&&Math.abs(o.p.z)<3.06}
function unready(){
 const who=crew.find(c=>c.offTruck||c.air||c.loose);
 if(who)return names[who.i]+(who.offTruck?'还在车外 · 先上车':who.air?'悬在车外 · 先救人':'没站稳 · 松手等他坐好');
 if(alive().some(o=>!onLoadBed(o)))return '货还在车外 · 收回货物或松手';
 if(G.edge.level>=2||G.fall)return '先把车拉回路面';
 return ''
}
function pitRight(p){return p.x>(p.fork&&G.fork?-G.fork.side*4.35:0)}
function bayHint(){
 if(practice||!G.started)return '';
 const remaining=G.total-G.s;
 if(remaining>50)return '';
 if(remaining< -7){
   if(G.speed>.05&&!G.reverse)return '开过站了 · 空格刹停后按 Z 倒车';
   if(!G.reverse||G.neutral)return '超出卸货区 '+Math.ceil(-remaining-7)+' m · 停稳按 Z 倒车';
   return '↑ 倒回黄色卸货区　·　空格刹车'
 }
 if(inBay())return G.speed>.05?'已进卸货区 · 空格刹停':unready()||'卸货区已停稳 · 按 Enter 签收';
 if(G.reverse)return '停稳按 Z 换前进挡 · 慢慢靠站';
 const braking=G.speed*G.speed*(1+G.weight*.48)/33.2;
 if(G.speed>1&&remaining<=braking+Math.max(1.7,G.speed*.26))return '现在长按空格刹车！';
 if(remaining<18)return '前方黄线内停车 · 空格刹车';
 return G.speed>12?'快到站了 · 松油减速':'前方卸货区 · 黄线内停稳'
}
function dockBar(){
 const el=$('dock');
 el.hidden=practice||G.total-G.s>52;
 if(el.hidden)return;
 const dist=G.total-G.s,ok=inBay(),x=clamp(50-dist*1.55,1,99),late=dist< -7;
 const title=ok?(G.speed>.05?'空格刹停':'车已停稳'):late?'开过站了':'黄色卸货区';
 const toEdge=ok?'已入区':late?'倒回 '+Math.ceil(-dist-7)+' m':Math.ceil(dist)+' m';
 change('dock','<div><b>'+title+'</b><span>'+toEdge+'</span></div><section><i style="left:'+x.toFixed(1)+'%"></i></section>')
}
