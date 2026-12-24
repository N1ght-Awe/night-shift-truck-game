// 橡皮手的按键状态跟着人走，物理仍由货站/公路各自解算。抓空也有真实可卷的长度。
const softGrip=(()=>{
 const settings=['轻点保持，按住松开即收','按一次伸，再按一次收','只在按住时伸手'];
 const modes='nightCourier.handMode.2';
 let behavior=0;try{behavior=clamp(+localStorage.getItem(modes)||0,0,2)|0}catch{}
 const pressed=[null,null],continuing=[null,null];
 function changeMode(){behavior=(behavior+1)%3;try{localStorage.setItem(modes,behavior+'')}catch{}}
 function clear(){pressed.fill(null);continuing.fill(null)}
 function maintain(tracking=continuing){
   if(!playing()||G.fall)return;
   const c=crew[seat];
   for(let i=0;i<2;i++){
     const h=hands[i],k=tracking[i];
     if(!k)continue;
     if(k.owner!==c||c.flight||c.loose&&c.air||h?.carry||h?.latched||h?.o?.mooring||schoolTrip.state?.loaded){tracking[i]=null;continue}
     if(h){
       if(h.miss)k.len=h.len||k.len;
       else if(h.o){k.last=h.o;k.len=h.len||3}
       continue
     }
     if(pendingGrabs[i])continue;
     const d=dir(),a=eye(),p=k.last?.p;
     hands[i]={miss:true,sticky:!!k.sticky,len:clamp(k.len||3,.9,7.75),p:p&&p.distanceTo(a)<8?p.clone():a.addScaledVector(d,k.len||3),age:.155,
       ignore:k.last,still:d,rest:.15};
     k.last=null
   }
 }
 function free(i){return hands[i]&&!hands[i]?.latched&&!hands[i]?.o?.mooring&&!hands[i]?.carry}
 function down(i){
   if(pressed[i]&&pressed[i].owner===crew[seat])return;
   if(free(i)){continuing[i]=null;release(i);pressed[i]=null;return}
   if(hands[i])return;
   grab(i);
   if(hands[i]||pendingGrabs[i])pressed[i]={owner:crew[seat],start:performance.now(),at:t};
   if(hands[i])continuing[i]={owner:crew[seat],last:hands[i].o,len:hands[i].len};
   if(hands[i]&&behavior===1)hands[i].sticky=true
 }
 function up(i){
   const k=pressed[i];pressed[i]=null;
   if(!k||k.owner!==crew[seat]||!playing())return;
   const held=Math.max((performance.now()-k.start)/1000,t-k.at);
   if((behavior===1||behavior===0&&held<.225)&&(free(i)||pendingGrabs[i])){
      (hands[i]||pendingGrabs[i]).sticky=true;if(continuing[i])continuing[i].sticky=true;return
   }
   continuing[i]=null;releaseButton(i)
 }
 function lower(){
   let ok=false;
   for(let j=0;j<2;j++)if(free(j)||pendingGrabs[j]){pressed[j]=continuing[j]=null;release(j);ok=true}
   return ok
 }
 function wheel(e){
   let empty=false,full=false;
   const v=clamp(e.deltaY*(e.deltaMode===1?24:1)/100,-5,5);
   for(const h of hands){
     if(!h?.miss){if(h?.o)full=true;continue}
     empty=true;h.len=clamp((h.len??3)-v*.44,.66,7.85);h.manual=true
   }
   if(empty&&!full){if(!(G.lastSpool>t)){audio(v>=0?'wind':'unwind');G.lastSpool=t+.08}return true}
   return false
 }
 function seek(i,h,dt){
   if(!h.miss)return;
   const a=eye(),d=G.bazaar?bazaar.ray():dir(),o=G.bazaar?bazaar.look():trace();
   if(h.len==null)h.len=3;
   const target=o?.point?.p||o?.p,dist=target?.distanceTo(a)??99;
   if(h.still&&h.still.dot(d)<.9989){h.still=null;h.ignore=null}
   if(h.rest)h.rest=Math.max(0,h.rest-dt);
   const inReach=!h.still&&!h.rest&&!!o&&o!==h.ignore&&!o.dead&&dist<(h.manual?h.len+.38:7.92)&&!hands.some(k=>k&&k!==h&&k.o===o);
   const id=inReach?(o.kind==='rail'?'rail':o):null;
   if(id!==h.hover){h.hover=id;h.dwell=0}
   if(id)h.dwell+=dt;
   const side=(i?1:-1)*.134;
   const aim=a.clone().addScaledVector(d,h.len).add(V(Math.cos(yaw)*side,-.056,-Math.sin(yaw)*side));
   const reaching=id&&h.dwell>.052;
   if(reaching)aim.lerp(target,clamp((h.dwell-.052)*14,0,1));
   h.p.lerp(aim,1-Math.exp(-(reaching?52:35)*dt));
   if(!id||h.age<.098||h.dwell<.117||(!G.bazaar&&crew[seat].flight))return;
   const locked=h.sticky;
   hands[i]=null;
   if(G.bazaar)bazaar.grip(i,false,o);else grab(i);
   const caught=hands[i];
   if(!caught||caught.miss){hands[i]=h;h.dwell=0;return}
   // 保留同一只手的弹性轨迹，不在命中那一帧从肩膀重新出发。
   for(const k of Object.keys(h))delete h[k];
   Object.assign(h,caught,{sticky:locked,age:caught.reach||.16});
   hands[i]=h;
 }
 function badge(){
   return hands.map((h,j)=>h&&(h.miss||h.sticky)&&!h.carry?((j?'右':'左')+(h.sticky?'手保持':'手伸展')+' '+(h.len||3).toFixed(1)+' m'):'').filter(Boolean).join('　')
 }
 return {down,up,lower,clear,maintain,seek,wheel,badge,changeMode,get mode(){return behavior},get label(){return settings[behavior]}}
})();
