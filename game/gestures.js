// 同车互动。滚轮轻点或 6 发出手势；按住中键拖动仍然只转视角。
// 击掌的两只手在车斗空间相遇，交货在双方都握住同一件货后才转移控制。
const crewActions=(()=>{
 const T=THREE, X=V(1,0,0),sat=x=>clamp(x,0,1),smooth=x=>sat(x)**2*(3-2*sat(x)),
 ramp=(u,a,b)=>smooth((u-a)/(b-a)),step=(u,a,b,c,d)=>ramp(u,a,b)*(1-ramp(u,c,d));
 const facing=c=>c.walking?c.facing||0:c.i===2?PI:0;
 const right=c=>X.clone().applyAxisAngle(up,facing(c));
 const face=c=>c.p.clone().add(V(0,c.walking?.75:.47,0));
 const able=c=>c&&!c.loose&&!c.offTruck&&!(c.i===0&&!c.walking&&G.speed>.2);
 function find(pass=false){
  const a=eye(),d=dir();let best=Infinity,pick=null;
  for(const c of crew){
    if(c.i===seat||c.offTruck||c.loose||pass&&(c.i===0||c.walking||G.team?.rig?.owner===c.i))continue;
    const v=face(c).sub(a),n=v.dot(d);
    if(n<.48||n>4.75)continue;
    v.addScaledVector(d,-n);
    const offset=Math.hypot(v.x,v.z,Math.max(0,Math.abs(v.y+.16)-.32));
    if(offset<.275+n*(pass?.21:.115)&&offset/n<best){pick=c;best=offset/n}
  }
  return pick
 }
 function firstCargo(){return hands.find(h=>h?.o&&types.includes(h.o.kind)&&!h.o.dead)}
 function raise(){
   const me=crew[seat];
   if(!playing()||G.gate||G.fall)return;
   if(me.loose||crew.some(c=>c.air&&c.loose)){note('先救人 · R 找人，抓紧后向下滚');return}
   if(G.edge.level>=2){note('先稳车，拉回路面再互动');return}
   if(!able(me)){note('驾驶时请握好方向盘 · 停车后再击掌');return}
   const cargo=firstCargo(),p=G.courier;
   if(p&&p.state==='keep'&&p.to===seat&&!hands.some(Boolean)){
     aimAt(p.o.p);note('按住左键或右键，接回'+label(p.o));return
   }
   if(cargo){
     if(p?.state==='keep'){note(names[p.to]+'正托着'+label(p.o)+'，先接回来');return}
     if(p?.state==='offer'){G.courier=null;note('已取消递货');return}
     const other=find(true);
     if(!other){note('对着车上的乘客按 6 递货 · 司机要握方向盘');return}
     if(hands.filter(h=>h?.o===cargo.o).length>1){note('松开一只手再递货');return}
     if(cargo.o.p.distanceTo(other.p)>4.88){note('离得远，先下滚把货拉近');return}
     const hand=right(other).dot(me.p.clone().sub(other.p))>0?1:0;
     G.salute=null;
     G.courier={state:'offer',from:seat,to:other.i,j:hand,o:cargo.o,hand:hands.indexOf(cargo),at:t,until:t+.23+.047*cargo.o.p.distanceTo(other.p)};
     audio('grab');note('先别放 · '+names[other.i]+'正在伸手',.6);return
   }
   if(hands.some(Boolean)){note('先松开手，再向同伴打招呼');return}
   if(G.salute&&t-G.salute.at<.82)return;
   let other=find();
   if(practice&&!other){
     other=[3,2,1,4,0].map(i=>crew[i]).find(o=>o!==me&&able(o)&&!o.walking&&o.p.distanceTo(me.p)>.92);
     if(other){const pp=face(other);pp.y-=.136;aimAt(pp)}
   }
   const slap=!!(able(other)&&other.p.distanceTo(me.p)>.84&&p?.to!==other.i&&!(G.team?.rig?.owner===other.i));
   const buddy=slap?other:other||crew.find(o=>o!==me&&o.i!==0&&able(o)&&!o.walking);
   const axis=slap?face(buddy).sub(eye()).normalize():dir();
   const side=axis.clone().cross(up).normalize(),meet=slap?eye().lerp(face(buddy),.48).addScaledVector(side,.23).addScaledVector(up,-.128):null;
   const j=slap&&right(buddy).dot(meet.clone().sub(buddy.p))<0?0:1;
   const salute={at:t,from:seat,to:buddy?.i??-1,j,slap,hit:false,axis,side,meet,face:dir(),
      normal:axis.clone().addScaledVector(side,-.92).normalize()};
   if(duo&&slap&&buddy.i===0){
     if(G.invite){G.invite=null;note('已收手',1.3);return}
     if(G.s>=G.total-17||G.speed>.05||me.walking){note('停车后再邀请司机击掌');return}
     G.invite=salute;audio('click');return
   }
   G.salute=salute;audio('release')
 }
 function validInvite(){
   const h=G.invite;
   return !!(h&&duo&&!G.gate&&G.speed<.05&&seat===h.from&&t-h.at<4.6&&!G.edge.level&&!G.fall&&G.s<G.total-17&&
    !hands.some(Boolean)&&!crew.some(c=>c.loose&&c.air)&&!crew[h.from].walking&&!crew[0].walking&&!crew[0].loose)
 }
 function reply(){
   if(!validInvite())return false;
   G.salute=G.invite;G.invite=null;
   G.salute.at=t;G.salute.confirmed=true;audio('release');
   return true
 }
 function driverLook(){
   const s=G.salute;
   if(!s?.confirmed||!s.slap||!duo||G.speed>.05||G.gate)return 0;
   const a=step(t-s.at,0,.29,.87,1.32);
   const d=face(crew[s.from]).sub(eye());
   return a*Math.atan2(-d.x,-d.z)
 }
 function release(i,h){
   const p=G.courier;
   if(!p||p.state!=='offer'||p.hand!==i||p.o!==h.o)return false;
   if(t<p.until||!able(crew[p.to])){
     note('对方还没接住 · 下次等绿光再松手');G.courier=null;return false
   }
   p.state='keep';G.passedOnce=true;p.at=t;p.initial=p.o.p.clone();p.o.actor=seat;p.o.handler=names[seat];p.o.acted=t;
   hands[i]=null;audio('receive');
   const msg=names[p.from]+'把'+label(p.o)+'递给了'+names[p.to];
   event(msg,p.from);note(names[p.to]+'接稳了 · 瞄准货物可随时拿回',2.7);
   G.reaction={at:t,i:p.to,partner:p.from,kind:'carry'};
   return true
 }
 function letGo(p,msg){
   if(!p)return;
   G.courier=null;if(msg)note(msg)
 }
 function updateParcel(dt){
   const p=G.courier;if(!p)return;
   const c=crew[p.to],o=p.o;
   if(o.dead||!goods.includes(o)||mode!=='drive'){letGo(p);return}
   if(!able(c)||c.walking||G.fall||G.edge.level>=2){letGo(p,names[p.to]+'没站稳，快接住'+label(o));return}
   if(p.state==='offer'){
     if(seat!==p.from||hands[p.hand]?.o!==o||o.p.distanceTo(c.p)>5.48||crew[p.from].loose){letGo(p);return}
     if(!p.ready&&t>=p.until){p.ready=true;audio('receive');note(names[p.to]+'握住了 · '+(hands[p.hand].carry?'E':'松手')+' 交货，6 取消',2.2)}
     return
   }
   if(held(o)){
     const h=hands.find(h=>h?.o===o);
     if(h.age>=h.reach){letGo(p);note('你接过了'+names[p.to]+'手里的'+label(o),1.7)}
     return
   }
   if(t-p.at>.49&&(o.p.distanceTo(c.p)>2.36||Math.abs(G.ax||0)>22||G.bounce>.46)){
     letGo(p,'颠得太狠 · '+names[p.to]+'松手了');return
   }
   const dest=c.p.clone().add(V(c.i===2?.61:c.i===3?-.61:c.i===4?-.24:.22,.075,c.i>=2&&c.i<=3?.67:.76));
   if(c.i===1||c.i===4)dest.z+=.12;
   // A moving spring pulls the same parcel. Walls, glass breakage and impacts remain active.
   const goal=p.initial.clone().lerp(dest,ramp(t-p.at,0,.47));
   goal.y+=.18*Math.sin(Math.PI*sat((t-p.at)/.47));
   pull(o,goal,107,14.8,dt);o.acted=t;
   if(t-p.at>1.2&&o.p.distanceTo(dest)>.96)letGo(p,names[p.to]+'手滑了 · 快接货')
 }
 function stepMotion(dt){
   if(G.invite&&!validInvite())G.invite=null;
   const s=G.salute,watch=find();
   for(const c of crew){
     const looking=c===watch&&!hands.some(Boolean)&&!c.loose&&(!c.walking)&&(!G.edge.level)&&!(c.i===0&&G.speed>0);
     c.contactTime=looking?(c.contactTime||0)+dt:0;
     c.attention=ease(c.attention||0,(c.contactTime>.17&&c.contactTime<3.5)?1:0,7,dt)
   }
   if(s){
     if(t-s.at>1.48||s.confirmed&&(!duo||seat!==s.from||G.speed>.05)||!able(crew[s.from])||s.slap&&!able(crew[s.to])||G.fall||crew.some(c=>c.air&&c.loose)||
       seat===s.from&&hands[1]||seat===s.to&&hands[s.j]||s.slap&&crew[s.from].p.distanceTo(crew[s.to].p)>4.9){G.salute=null}
     else if(s.slap&&!s.hit&&t-s.at>=.355){
       s.hit=true;audio('slap');
       G.log.push({msg:names[s.from]+'和'+names[s.to]+'击了个掌',who:s.from,t,gesture:true});
       if(practice)G.triedSlap=true
     }
   }
   if(G.reaction&&t-G.reaction.at>1.84)G.reaction=null
 }
 function facePose(c,person){
   const s=G.salute,p=G.courier,i=c.i,h=person.head,live=mode==='drive';
   const happy=live?(s?.hit&&(s.from===i||s.to===i)&&t-s.at<1.28||G.reaction?.i===i&&t-G.reaction.at<1.08):mode==='home'&&i===4;
   const grabbed=live&&(held(c)||i!==seat&&i!==partnerIndex&&partnerIndex>=0&&partnerHands.some(h=>h?.o===c));
   const shock=live&&(c.loose||G.bounce>.22||grabbed||G.edge.level>1&&!c.walking);
   person.express(happy,shock,live&&G.speaker===i&&t<G.spokeUntil?t:0,p?.to===i||c.attention>.32);
   if(!live||c.loose)return;
   let target,amount=0,lift=0,nod=0,tilt=0;
   if(grabbed){target=crew[partnerIndex<0?seat:partnerIndex];amount=.98;tilt=.1*Math.sin(15*t);lift=.034}
   else if(s&&(i===s.to||i===s.from)){
     const u=t-s.at;
     target=i===s.to?crew[s.from]:crew[s.to];amount=step(u,.01,.29,1.12,1.45);
     nod=.116*Math.sin((u-.42)*17)*step(u,.28,.38,.89,1.16);tilt=.128*Math.sin(u*PI)*amount;
     lift=.056*step(u,.28,.52,.72,1.22);
     if(s.hit&&u<.52)person.eyes.scale.y=.22;
   }else if(p&&p.to===i){
     target=p.state==='offer'?crew[p.from]:p.o;
     amount=p.state==='offer'?ramp(t-p.at,0,.2):.73;nod=.09*Math.sin((t-p.at)*14)*step(t-p.at,.01,.15,.52,.76)
   }else if(G.reaction?.i===i){
     let r=G.reaction,u=t-r.at;target=crew[r.partner];amount=step(u,.01,.23,1.22,1.7);
     nod=step(u,.02,.18,1,1.46)*Math.sin(14*u)*.19
   }else if(G.radio&&G.radio.to===i&&G.radio.until>t){
     const u=t-(G.radio.until-3.2);target=crew[G.radio.i];amount=step(u,.08,.29,.89,1.31);nod=-.08
   }
   if(!target&&c.attention>.005&&i!==seat&&c.i!==partnerIndex){target=crew[partnerIndex<0?seat:partnerIndex];amount=c.attention*.93;tilt=-.046*amount;nod=.041*Math.sin(6*t)}
   if(!target)return;
   const d=(target.kind==='crew'?face(target):target.p.clone()).sub(face(c));
   const rel=Math.atan2(-d.x,-d.z)-person.root.rotation.y;
   if(c.i===0&&G.speed>0)amount*=.22;
   h.rotation.y+=(clamp(Math.atan2(Math.sin(rel),Math.cos(rel)),-1.53,1.53)-h.rotation.y)*amount;
   h.rotation.x+=(clamp(Math.atan2(d.y,Math.hypot(d.x,d.z)),-.76,.62)+nod-h.rotation.x)*amount;
   h.rotation.z+=tilt;h.position.y+=lift
 }
 function pose(c,j,rest,self){
   const i=c.i,sign=j?1:-1,p=G.courier,s=G.salute,r=G.reaction;
   const basic=(kind,amount,pos,out,tip,curl=.09,open=1,beat=0)=>({kind,amount,p:pos,out,tip,curl,open,beat});
   const forward=self?dir():fwd.clone().applyAxisAngle(up,facing(c)),side=self?forward.clone().cross(up).normalize():right(c);
   if(p&&p.to===i&&p.j===j&&!p.o.dead){
     const a=p.state==='keep'?1:ramp(t-p.at,0,p.until-p.at),k=p.o.p.clone().sub(c.p).normalize(),
       n=k.clone().cross(up).normalize().multiplyScalar(sign),pos=p.o.p.clone().addScaledVector(n,p.o.r*.85).addScaledVector(k,-p.o.r*.7);
     pos.y+=.12*Math.sin(a*PI);
     return basic('take',a,pos,n.clone().addScaledVector(up,.56),k.addScaledVector(n,.44),.061+.61*a,1-a)
   }
   if(G.invite?.from===i&&j){
     const inv=G.invite;
     const pos=inv.meet.clone().addScaledVector(inv.normal,-.24);pos.y+=.034*Math.cos((t-inv.at)*6);
     return basic('slap',ramp(t-inv.at,0,.23),pos,inv.normal.clone().negate(),up,.05,1)
   }
   if(s&&(s.from===i&&j===1||s.to===i&&j===s.j)){
     const from=s.from===i,u=t-s.at;
     if(s.slap){
       const cycle=from?u:u-.059,sgn=from?1:-1;
       const a=from&&s.confirmed?1-ramp(cycle,.65,1.09):step(cycle,0,from?.347:.289,.65,1.09);
       const recoil=.094*step(u,.384,.54,.61,.92);
       const hit=s.meet.clone().addScaledVector(s.normal,-sgn*(.048+recoil));
       hit.y+=.067*Math.sin(a*PI)-.042*ramp(u,.42,.94);
       if(from&&s.confirmed)hit.addScaledVector(s.normal,-.192*(1-ramp(u,0,.35)));
       return basic('slap',a,hit,s.normal.clone().multiplyScalar(-sgn),V(0,1,0).addScaledVector(s.side,sgn*.09),.02,1,step(u,.2,.35,.5,.67))
     }
     const x=from?u:u-.247;
     if(x<0||!able(c))return null;
     const front=from?s.face:face(crew[s.from]).sub(face(c)).normalize();
     const d=front.clone().cross(up).normalize();
     const pos=(self?eye():face(c)).addScaledVector(front,self?.61:.37).addScaledVector(d,sign*(self?.31:.41)+Math.sin(x*15)*.073);
     pos.y+=self?.012:.25;
     return basic('wave',step(x,0,.2,.82,1.18),pos,front.clone().negate(),up.clone().addScaledVector(d,.48*Math.sin(x*15)),.01,1)
   }
   if(!j||c.walking||c.loose||i===0&&G.gate||i===3&&G.team?.rig)return null;
   const ra=r?.i===i&&r.kind!=='carry'?r:null;
   if(ra||i===G.speaker&&G.radio&&t<G.spokeUntil){
     const ack=ra||G.radio.kind==='ack',age=t-(ra?ra.at:G.spokeUntil-1.35),
       a=step(age,0,.23,ack?.82:.64,1.19);
     if(a<.002||self&&i===0&&G.speed>0)return null;
     let d=ra?face(crew[ra.partner]).sub(face(c)).normalize():forward.clone();
     if(!ack&&G.radio?.kind==='directions')d.addScaledVector(side,G.radio.msg.includes('左')?-.88:G.radio.msg.includes('右')?.88:0).normalize();
     if(ack){
       const n=d.clone().cross(up).normalize();
       const pos=face(c).addScaledVector(d,.48).addScaledVector(n,.33);
       pos.y+=-.11+.05*Math.sin(age*7);
       return basic('thumb',a,pos,d.clone().negate(),n.negate().addScaledVector(up,.15),.98,.07)
     }
     if(self&&i===4&&G.spot?.on)return null;
     const pos=face(c).addScaledVector(d,self?.63:.76).addScaledVector(side,.28);
     pos.y-=.13+.042*Math.sin(age*14);
     return basic('point',a,pos,side.addScaledVector(up,.62),d,.91,.17)
   }
   return null
 }
 // The burst is a little ring of individually lit paper stars, in 3D at the point of contact.
 const flash=new T.Group();root.add(flash);flash.visible=false;
 const star=new T.OctahedronGeometry(1),mats=[0xffcd52,0xfff6d5,0x64ffdf].map(color=>new T.MeshBasicMaterial({color,depthWrite:false}));
 for(let i=0;i<13;i++){const m=new T.Mesh(star,mats[i%3]);flash.add(m)}
 function view(){
   const s=G.salute,u=s?.hit?(t-s.at-.355)/.395:-1;
   flash.visible=mode==='drive'&&u>=0&&u<1;
   if(!flash.visible)return;
   flash.position.copy(s.meet);
   for(const [i,m] of flash.children.entries()){
     const a=i*2*PI/13+.074*(i%3),r=.082+(.24+.063*(i%3))*Math.sqrt(u),
       scale=Math.sin((.11+u*.89)*PI);
     m.position.copy(s.side).multiplyScalar(Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r-.09*u*u).addScaledVector(s.axis,.054*(i%2?1:-1));
     m.quaternion.setFromUnitVectors(up,m.position.clone().normalize());
     m.scale.set(.014*scale,(i%4?.041:.069)*scale,.012*scale)
   }
 }
 return {find,firstCargo,raise,pose,view,release,stepMotion,updateParcel,facePose,reply,driverLook,validInvite}
})();
function signalPose(c,j,end,self){return crewActions.pose(c,j,end,self)}
