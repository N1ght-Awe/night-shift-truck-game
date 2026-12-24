// Walking uses the truck frame for interaction, and the road frame for obstacles.
// Reuse the markers between stops, keeping pickups keyed to their actual route locations.
const onFoot = (()=>{
 'use strict';
 const {sin,cos,abs,sign,hypot,max,min,floor}=Math;
 const markers=new THREE.Group();root.add(markers);markers.visible=false;
 let base=null, foe=null, nextSpawn=0, nextBite=0, warning=0,drop=0;
 const block=new THREE.BoxGeometry(1,1,1), ring=new THREE.RingGeometry(.39,.43,28);
 const mats={};
 function part(parent,geometry,color,x,y,z,w,h,d){
   const m=mats[color]||(mats[color]=new THREE.MeshBasicMaterial({color}));
   const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function caption(parent,txt,col,width){
   const elem=document.createElement('canvas');elem.width=512;elem.height=112;
   const ctx=elem.getContext('2d');
   ctx.fillStyle='#101d30';ctx.fillRect(0,0,512,112);
   ctx.strokeStyle=col;ctx.lineWidth=7;ctx.strokeRect(4,4,504,104);
   ctx.fillStyle=col;ctx.font='bold 65px "Microsoft YaHei",sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,256,58,470);
   const tex=new THREE.CanvasTexture(elem);tex.colorSpace=THREE.SRGBColorSpace;
   const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
   label.scale.set(width,width*112/512,1);parent.add(label);return label
 }
 function pickup(med){
   const o=new THREE.Group(),model=new THREE.Group();
   o.add(model);markers.add(o);
   const c=med?0xf76155:0x10bea3,b=med?0xffae85:0x82ffeb;
   part(o,ring,b,0,.044,0,1,1,1).rotation.x=-PI/2;
   part(model,block,c,0,0,0,.55,.42,.34);
   part(model,block,0xfff5df,0,.23,0,.29,.07,.08);
   part(model,block,0x143d51,0,-.155,0,.57,.04,.364);
   for(const k of [-1,1]){
     if(med){
       part(model,block,0xfffada,0,0,k*.18,.237,.068,.027);
       part(model,block,0xfffada,0,0,k*.18,.068,.244,.027)
     }else{
       for(let j=-1;j<=1;j++){
         part(model,block,0xffffde,j*.125,.029,k*.18,.022,.223,.025);
         part(model,block,0xffffde,0,.029+j*.087,k*.18,.33,.021,.025)
       }
     }
   }
   const tag=caption(o,med?'急救 +40':'货网 +15秒',med?'#ffb899':'#83ffdc',1.4);tag.position.y=1.27;
   return {o,model,med}
 }
 const items=[pickup(false),pickup(true),pickup(false),pickup(true)];
 const dangerFlag=new THREE.Group();markers.add(dangerFlag);
 const brink=caption(markers,'当心悬崖','#ff9547',1.23);brink.visible=false;
 caption(dangerFlag,'野怪追击','#ff925d',1.08).position.y=1.54;
 part(dangerFlag,ring,0xff6840,0,.052,0,1.46,1.46,1.46).rotation.x=-PI/2;
 function cliff(s){
   return road.cliffFactor(s)>0
 }
 function setBase(){
   const p=road.pose(G.s),a=p.yaw+G.ang;
   base={x:p.x+G.x*cos(p.yaw),z:p.z-G.x*sin(p.yaw),u:cos(a),v:sin(a)}
 }
 function truckPoint(s,x,y=-1.1){
   const p=road.pose(s),dx=p.x+x*cos(p.yaw)-base.x,dz=p.z-x*sin(p.yaw)-base.z;
   return V(dx*base.u-dz*base.v,y,dx*base.v+dz*base.u)
 }
 function street(p){
   const x=base.x+p.x*base.u+p.z*base.v,z=base.z-p.x*base.v+p.z*base.u;
   // Project a point on the curved centre line by successive tangent projections.
   let s=G.s;
   for(let i=0;i<5;i++){
     const q=road.pose(s),dx=x-q.x,dz=z-q.z;
     const along=-dx*sin(q.yaw)-dz*cos(q.yaw);
     if(abs(along)<.001||i===4)return {s,x:dx*cos(q.yaw)-dz*sin(q.yaw)};
     s+=along
   }
 }
 function town(s){return !cliff(s)&&min(abs(s),G.total>=580?abs(s-G.total*.51):Infinity,abs(s-G.total))<60}
 function grade(s,x){return !G.cliff&&town(s)&&abs(x)>5.06?.12:0}
 function placeItems(){
   let n=0;
   for(const it of items)it.o.visible=false;
   G.wildUsed??={};
   for(let side=0;side<2;side++){
     const offset=side?-7:8;
     for(let k=Math.ceil((G.s-21-offset)/32);k*32+offset<=G.s+21;k++){
       const s=k*32+offset;
       if(G.fork&&s>=G.fork.start&&s<=G.fork.end||s>G.total-12||G.wildUsed[s]||abs(s-G.s)<4.9)continue;
       const x=(side?1:-1)*(cliff(s)?2.81:4.03);
       const it=items[n*2+side];
       if(!it)continue;
       it.o.visible=true;it.s=s;it.o.position.copy(truckPoint(s,x));n++
     }
     n=0
   }
 }
 function refreshItems(c){
   for(const it of items){
     if(!it.o.visible)continue;
     const p=it.o.position;
     it.model.position.y=.57+.066*sin(t*3+it.s);
     it.model.rotation.y=t*1.9;
     if(!c.walking||hypot(c.p.x-p.x,c.p.z-p.z)>.87)continue;
     if(it.med&&G.hp>=100){
       if(t>warning){note('生命已满 · 受伤后再来取急救包',1.5);warning=t+3}
       continue
     }
     const gain=min(40,100-G.hp);
     if(it.med)G.hp+=gain;else G.shield=max(0,G.shield||0)+15;
     G.wildUsed[it.s]=true;it.o.visible=false;audio('rescue');flash('#45ebbe');
     const msg=names[seat]+(it.med?'捡到急救包 · 生命 +'+gain:'捡到货网 · 护货 +15 秒');
     note(msg,2.5);event(msg,seat)
   }
 }
 function removeFoe(){
   if(foe)clearProp(foe);
   foe=null;dangerFlag.visible=false
 }
 function clear(){
   removeFoe();base=null;markers.visible=brink.visible=false;nextSpawn=nextBite=drop=warning=0;
   G.wildDanger=false;G.wildHint=''
 }
 function back(c){
   if(!c?.walking)return;
   if(c.i===seat){
     releaseAll();
     for(const k of ['KeyW','KeyA','KeyS','KeyD'])keys[k]=false;
     clear()
   }
   c.walking=false;c.offTruck=false;c.air=false;c.loose=false;c.flight=0;c.v.set(0,0,0);
   c.p.copy(seats[c.i]);c.p.y=.9;c.stride=c.shift=c.hop=c.lift=c.sway=0
 }
 function rescueWalker(c,reason){
   back(c);resetLook();G.hp=100;
   audio('rescue');flash('#ff6432');
   const line=names[c.i]+reason+'，队友把人拖回了车上';
   event(line,c.i);note(line,3.3)
 }
 function repelWild(){
   props.burst(foe.p,'goblin');removeFoe();nextSpawn=t+5;
   audio('rescue');event(names[seat]+'赶走了路边的野怪',seat);note('野怪暂时跑了 · 趁现在回到白线内')
 }
 function encounter(c,r,dt){
   if(!foe){
     if(t<nextSpawn)return;
     const signZ=dir().z>0?-1:1;
     const spawn=truckPoint(clamp(r.s+3.1*signZ,G.s-23,G.s+23),sign(r.x)*5.67,-.44);
     foe=addProp('goblin',spawn);foe.wild=true;
     foe.obj.scale.setScalar(1.26);nextBite=t+1.2;
     audio('thief');note('野怪在追你！退回白线内，或靠近座位按 E 上车',2.5)
   }
   const p=foe.p;
   const dx=c.p.x-p.x,dz=c.p.z-p.z,d=hypot(dx,dz)||.001;
   if(held(foe)||(foe.acted!==undefined&&t-foe.acted<.45)){
     foe.v.clampLength(0,17);p.addScaledVector(foe.v,dt);
     if(p.y>1.14||p.y< -1||d>5.4||(!held(foe)&&foe.v.length()>5.5)){repelWild();return}
   }else{
     const step=clamp(d-.91,-3.1*dt,4.88*dt)/d;
     p.x+=dx*step;p.z+=dz*step;
     p.y=-.45+grade(r.s,r.x)+abs(sin(t*10))*.141;
     foe.v.set(0,0,0)
   }
   dangerFlag.visible=true;dangerFlag.position.set(p.x,-1.1+grade(r.s,r.x),p.z);
   foe.obj.position.copy(p);foe.obj.rotation.set(0,Math.atan2(-dx,-dz),.12*sin(t*10));
   for(const b of shots)if(!b.dead&&b.life>0&&b.p.distanceToSquared(p)<.53*.53){
     b.life=0;repelWild();return
   }
   if(!held(foe)&&d<1.24&&t>=nextBite){
     nextBite=t+1.04;G.hp=max(0,G.hp-20);
     audio('bump');flash('#ff3415');note('遭到袭击 · 生命 −20　回到车旁按 E',1);
     if(G.hp<=0)rescueWalker(c,'体力耗尽')
   }
 }
 function pushFrom(p,x,z,r){
   const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz);
   if(d>=r)return;
   if(d<.0001){p.x=x+r;return}
   p.x=x+dx*r/d;p.z=z+dz*r/d
 }
 function seatedBodies(p,dx,dz){
   // Guide the walker through the two narrow gaps in the front row.
   if(abs(dz)>abs(dx)&&abs(p.z+1.94)<.85&&abs(p.x)<1.55){
     const side=p.x>0?1:-1;
     if(!crew[1].loose&&seat!==1&&seat!==(side>0?4:0)&&!crew[side>0?4:0].loose)
       p.x+=clamp(.515*side-p.x,-abs(dz)*1.5,abs(dz)*1.5)
   }
   for(const other of crew)if(other.i!==seat&&!other.loose){
     const x=other.p.x,z=other.p.z;
     // Sidestep along the seat so a head-on approach doesn't trap the player.
     if(hypot(p.x-x,p.z-z)<.493){
       if(abs(p.z-z)<.26&&abs(dx)>abs(dz))p.z+=abs(dx)*.74*(p.z-z<-.03?-1:1);
       if(abs(p.x-x)<.36&&abs(dz)>abs(dx))p.x+=abs(dz)*.92*(abs(x)>.7?-sign(x):p.x-x<-.03?-1:1);
       pushFrom(p,x,z,.493)
     }
   }
 }
 function constrain(p){
   const r=street(p);
   // Shop entrances, gate posts and roadside lamp bases. Leave the pavement navigable.
   const lamp=Math.round(r.s/24)*24;
   const post=(s,x,rad)=>{if(abs(r.s-s)<1.1&&abs(r.x-x)<1){const q=truckPoint(s,x);pushFrom(p,q.x,q.z,rad)}};
   if(!cliff(lamp))post(lamp,lamp%48===0?5.96:-5.96,.45);
   for(const s of [24,G.total-19])for(const i of [-1,1])post(s,5.65*i,.74);
   if(!G.cliff)for(let m=200;m<G.total-90;m+=250)post(G.total-m,5.84,.4);
   if(abs(r.x)>5.9)for(const center of [0,G.total])for(let d=-3;d<=3;d+=2)
     post(center+d,6.52*sign(r.x),.44);
   const q=street(p),s=clamp(q.s,G.s-22,G.s+22);
   const wall=cliff(s),rail=road.hasRail?.(s,sign(q.x));
   const edge=G.fork&&forkBound(s)?forkBound(s)-.18:wall?3.46:rail?4.99:town(s)?6.73:6.49;
   const x=clamp(q.x,wall?-6.73:-edge,edge);
   if(x!==q.x||s!==q.s){
     const v=truckPoint(s,x);
     p.x=v.x;p.z=v.z;
     if(t>warning){
       note(s!==q.s?'快离车太远了 · 靠近座位按 E':wall?'前方是山壁':rail?'前方有护栏':town(s)?'店铺打烊了 · 沿街走走吧':'前方已离开公路',1.25);warning=t+2.4
     }
   }
   return {x,s}
 }
 function tick(dt){
   const c=crew[seat];
   if(!c||c.loose){
     if(c)c.walking=c.offTruck=false;
     if(base)clear();
     return
   }
   const parked=abs(G.speed)<.05;
   if(!parked&&base)clear();
   if(seat===0&&!c.walking&&!practice)return;
   if(parked&&!base){
     setBase();placeItems();markers.visible=true;dangerFlag.visible=false
   }
   if(!Number.isFinite(G.hp))G.hp=100;
   const a=(keys.KeyD?1:0)-(keys.KeyA?1:0),b=(keys.KeyW?1:0)-(keys.KeyS?1:0),moving=hypot(a,b);
   if(!c.walking&&!moving){if(parked)refreshItems(c);return}
   if(!c.walking){
     c.walking=true;c.stride=0;c.v.set(0,0,0);c.air=false;c.loose=false;
     note(parked?'离座步行 · 靠近补给自动拾取 · 靠近座位按 E':'车内走动 · 靠近座位按 E · 停稳后可下车',2.2)
   }
   if(drop>0){
     drop+=dt;c.p.y-=13*drop*dt;
     const r=street(c.p),q=truckPoint(r.s,r.x-2.91*dt);
     c.p.x=q.x;c.p.z=q.z;
     if(drop>.75)rescueWalker(c,'滑落山崖');
     return
   }
   const p=c.p,dist=max(abs(p.x)-1.74,p.z-3,-p.z-3.67);
   const beforeX=p.x,beforeZ=p.z;
   if(moving){
     const pace=(dist<.22?2.72:4.26)*dt/moving;
     p.x+=(a*cos(yaw)-b*sin(yaw))*pace;
     p.z+=(-a*sin(yaw)-b*cos(yaw))*pace;
     c.stride+=dt*(dist<.22?10:13)
   }
   seatedBodies(p,p.x-beforeX,p.z-beforeZ);
   if(!parked){
     c.offTruck=false;G.wildDanger=false;G.wildHint='车内走动 · 停稳后可下车 · 靠近座位按 E';
     p.x=clamp(p.x,-1.44,1.44);p.z=clamp(p.z,-2.4,2.66);
     p.y=.9+(moving?.021*sin(c.stride):0);
     return
   }
   const r=constrain(p),wall=cliff(r.s),x=abs(r.x);
   // The camera steps up over the cabin, tailgate and guardrail, then settles onto the street.
   const ground=-.2+grade(r.s,r.x);
   const hood=clamp((-p.z-2.28)/.52,0,1);
   const board=max(.94*hood,.69*clamp(1+dist/.5,0,1));
   const height=ground+(.9+board-ground)*clamp(1-(dist-.04)/.67,0,1);
   p.y=ease(p.y,height+(moving?.021*sin(c.stride):0),22,dt);
   const safe=dist<.33;
   c.offTruck=!safe;
   G.wildDanger=!safe&&(wall?r.x< -2.5:x>4.73);
   G.wildHint=G.wildDanger?(wall?'靠近悬崖 · 靠近座位按 E':'白线外有野怪 · 靠近座位按 E'):'靠近补给自动拾取 · 靠近座位按 E';
   brink.visible=wall&&r.x<-.3;
   if(brink.visible)brink.position.copy(truckPoint(r.s+(dir().z>0?-2.1:2.1),-3.56,.08));
   if(!safe&&wall&&r.x< -3.6){
     drop=.01;releaseAll();flash('#ff4024');audio('bump');note('失足坠崖！',1);
     return
   }
   refreshItems(c);
   if(G.wildDanger&&!wall)encounter(c,r,dt);else removeFoe()
 }
 return {tick,back,clear,target:()=>foe}
})();
function walk(dt){onFoot.tick(dt)}
function returnToSeat(c){onFoot.back(c)}
function clearWild(){for(const c of crew)if(c.walking)onFoot.back(c);onFoot.clear()}
function wildTarget(){return onFoot.target()}
