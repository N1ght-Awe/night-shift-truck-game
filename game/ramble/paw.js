// 橘掌柜的爪印只跟一件实物走。按种类与同类序号重建，交付时检查原物，不能用另一件顶替。
const catStamp=(()=>{
 const amount=8;
 const rootTag=new THREE.Group();root.add(rootTag);rootTag.visible=false;
 let badge,ribbon,tagged,wearer,tagTime=-10;
 function make(){
   if(badge)return;
   const c=document.createElement('canvas');c.width=c.height=192;
   const q=c.getContext('2d');
   function oval(x,y,w,h,a,fill){q.fillStyle=fill;q.beginPath();q.ellipse(x,y,w,h,a,0,Math.PI*2);q.fill()}
   const cream='#fff3ca',red='#ad321d';
   oval(96,96,92,92,0,'#622418');oval(96,96,88,88,0,'#ffb034');oval(96,96,79,79,0,red);oval(96,96,72,72,0,cream);
   for(const [x,y,a] of [[54,86,-.36],[81,63,-.15],[113,63,.15],[139,86,.36]])oval(x,y,11.4,15,a,red);
   oval(96,111,29,24,0,red);oval(81,121,22,17,-.48,red);oval(111,121,22,17,.48,red);
   oval(96,134,16,5,0,cream);q.fillStyle=cream;q.font='900 20px Arial';q.textAlign='center';q.fillText('+8',96,118);
   const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
   badge=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,alphaTest:.37,fog:false}));
   badge.renderOrder=46;rootTag.add(badge);
   ribbon=new THREE.Mesh(new THREE.TorusGeometry(1,.089,5,28),new THREE.MeshStandardMaterial({color:0xff9f27,emissive:0xa63d11,roughness:.47}));
   ribbon.rotation.x=Math.PI*.5;rootTag.add(ribbon)
 }
 function clear(){rootTag.visible=false;tagged=wearer=null}
 function attach(o){make();tagged=o;tagTime=t}
 function claim(s,o){
    if(o.stall>=6||!o.signed||s.stamped)return false;
    s.stamped=o;s.stampAt=t;attach(o);
    return true
 }
 function unclaim(s,o){
    if(s.stamped!==o)return;
    s.stamped=null;clear()
 }
 function snapshot(s){
   const o=s.stamped;
   if(!o||!o.packed)return null;
   const index=s.basket.filter(k=>k.stall===o.stall).indexOf(o);
   return {kind:o.kind,index,who:o.signed.who,team:o.signed.team}
 }
 function load(p){
   if(!p)return;
   const o=goods.filter(q=>q.kind===p.kind)[p.index];
   if(!o)return;
   G.paw={...p};wearer=o;attach(o);
   G.log.push({msg:p.team+'给'+label(o)+'挣到爪印，送达另奖 ¥'+amount,who:p.who,t:0,gag:true})
 }
 function settle(){
   if(!G.paw)return 0;
   const p=G.paw;
   const deliver=wearer&&!wearer.dead&&wearer.kind===p.kind&&goods.includes(wearer)&&onLoadBed(wearer);
   p.bonus=deliver?amount:0;
   G.log.push({msg:p.team+'的爪印'+labels[p.kind]+(deliver?'送达，奖励 ¥'+amount:'没交上，爪印失效'),who:p.who,t,gag:true});
   return p.bonus
 }
 function slip(r){
   if(!r.paw)return '';
   const win=r.paw.bonus;
   return '<div class="row plBonus"><span>猫爪接力　'+labels[r.paw.kind]+'　·　'+r.paw.team+'</span><b>'+(win?'奖励 +¥'+win:'未送到　+¥0')+'</b></div>'
 }
 function view(){
   const o=tagged;rootTag.visible=!!(o&&mode==='drive'&&!o.dead&&o.kind!=='empty'&&!G.fall);
   if(!rootTag.visible)return;
   const a=Math.sin(Math.PI*clamp((t-tagTime)/.63,0,1)),size=o.r*.74;
   rootTag.position.copy(o.p);badge.position.set(o.r*.5,o.h+.09+.025*Math.sin(t*3.1)+a*.07,0);
   badge.scale.setScalar(size*(1+.67*a));badge.material.rotation=.06*Math.sin(4*t);
   ribbon.position.y=o.h*.87;ribbon.scale.setScalar(o.r*(o.kind==='soda'?.48:o.kind==='melon'?.53:o.kind==='box'?1.27:.92))
 }
 return {claim,unclaim,snapshot,load,clear,settle,slip,view}
})();
