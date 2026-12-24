// 每件货自己的状态跟随实体，换手、交接、换人均不会重置。
const consign=(()=>{
 const hint=o=>({soda:'可乐 · 易碎',vase:'瓷瓶 · 别贴着栏杆拖',plant:'轻放 · '+(3-(o.bruised||0))+' 颗金桔',radio:o.onAir?'正在播歌 · 拿起可关机':'拿起按 F 播歌引贼',melon:'急弯会滚',box:'重货 · 放稳再松手'})[o.kind]||'';
 function advice(o){
   if(o.kind==='radio')return capNote('F',o.onAir?'关机 '+Math.ceil(Math.max(0,o.untilFM-t))+' 秒':'播歌引贼');
   if(o.kind==='plant')return o.bruised?'掉了 '+o.bruised+' 颗 · 少卖 ¥'+4*o.bruised:'保住三颗金桔';
   if(o.kind==='vase')return '青花瓷 · 别蹭车沿';
   return ''
 }
 const capNote=(key,s)=>'<kbd>'+key+'</kbd> '+s;
 function bruise(o){
   if(o.dead||o.bruised>=3||o.shedAt>t-.7||kitPlay.cushion(o))return;
   o.bruised=(o.bruised||0)+1;o.shedAt=t;o.wear=0;
   const who=o.actor!=null&&t-o.acted<2.5?o.actor:0;
   audio('citrus');event(names[who]+'碰掉一颗金桔，交货少 ¥4',who);
   note('金桔掉了 '+o.bruised+' / 3 · 轻放，离车沿远点',1.75)
 }
 const claim=()=>goods.reduce((d,o)=>d+(!o.dead&&o.kind==='plant'&&onLoadBed(o)?(o.bruised||0)*4:0),0);
 function tune(){
   if(G.drink||G.parcelCase||crew[seat].loose)return false;
   const h=hands.find(h=>h?.o?.kind==='radio'&&!h.o.dead&&!h.buckle);
   if(!h)return false;
   const o=h.o;
   if(o.onAir){o.onAir=false;audio('click');note('收音机关了');return true}
   for(const a of goods)if(a.kind==='radio')a.onAir=false;
   o.onAir=true;o.untilFM=t+8;o.beatFM=t;o.seqFM=0;o.dj=seat;o.djName=names[seat];
   note('音乐响 8 秒 · 放在车边引贼，靠近就能抓',2.4);
   return true
 }
 function lure(o){
   if(o.danced)return null;
   const a=goods.find(b=>!b.dead&&b.onAir&&t<b.untilFM&&b.p.y>-.1&&Math.abs(b.p.x)<1.66&&Math.abs(b.p.z)<2.95&&!sortProtected(b));
   if(!a)return null;
   if(o.p.distanceTo(a.p)<1.25){
     o.grooveUntil=t+3.5;o.danced=true;o.v.multiplyScalar(.1);
     event(a.djName+'用收音机把小偷引来跳舞',a.dj);
     note('小偷跳起来了！3 看车尾，按住抓它往外甩',2.6)
   }
   return a
 }
 function step(dt){
   for(const o of goods){
     if(!o.onAir||o.dead)continue;
     if(t>=o.untilFM){o.onAir=false;continue}
     if(t>=o.beatFM){
       audio('air'+(o.seqFM++%8));o.beatFM+=.25
     }
   }
   if(thief?.grooveUntil>t&&!thief.dead){
     if(held(thief)||t-thief.acted<.47)thief.grooveUntil=0;
     else thief.v.multiplyScalar(Math.exp(-dt*8))
   }
 }
 return {hint,advice,bruise,claim,tune,lure,step}
})();
