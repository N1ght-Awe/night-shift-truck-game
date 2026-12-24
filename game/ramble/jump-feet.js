// 手递手的弧线仍能被 E/L 截住。没接住时，要比较实物顶部和收起的鞋底。
// 抛得太早、箱子太大或跳得太矮都会挡住；接住和闪开只能算一项。
const jumpFeet=(()=>{
 const T=THREE,{max,min,sin,cos,hypot}=Math;
 const shadows=[];
 let dust=null,helper;
 function under(c,o){
   const k=jumpMotion.state(c);
   const feet=c.p.y-.864+(c.walking&&k?.air?k.tuck*.191:0);
   return feet>o.p.y+o.h
 }
 function duck(s,c,o,a){
   if(!jumpMotion.airborne(c)||!under(c,o)||hypot(c.p.x-o.p.x,c.p.z-o.p.z)>1.02)return false;
   const v=V().subVectors(a.to,a.p);v.y=0;
   if(v.length()<.14&&crew[o.lastBy])v.subVectors(c.p,crew[o.lastBy].p).setY(0);
   if(v.length()<.01)v.z=-1;
   o.v.copy(v.normalize().multiplyScalar(3.75)).setY(-1.45);
   o.joke={by:c.i,at:t,dodge:true};o.passing=false;o.looseAt=t;o.gentleUntil=t+.24;s.motion=null;
   const line=names[c.i]+'收脚一跳，'+warehouse.title(o.stall)+'从鞋底飞过去了！';
   c.snicker=t+1.2;audio('wind');warehouse.say(s,line,1.8);
   G.log.push({who:c.i,t,msg:line,gag:true});return true
 }
 function caught(s,c,o,sender){
   if(!jumpMotion.airborne(c)||jumpMotion.state(c).height<.34||sender==null||sender===c.i)return;
   const line=names[sender]+'传的'+warehouse.title(o.stall)+'，'+names[c.i]+'跳起来接住了！';
   c.snicker=t+1.32;audio('tileStar');warehouse.say(s,line,1.95);
   G.log.push({who:c.i,t,msg:line,gag:true});
   if(s.q)promenadeArt.celebrate(s,o.p,false)
 }
 function contact(c,k,s){
   const ground=s?.q ? (k.pad?k.pad.top-.885:k.base-.878) : s ? .017 : c.offTruck ? k.base-.874 : .022;
   k.foot=c.p.clone().setY(ground);
 }
 function draw(active){
   if(!active&&!dust)return;
   if(!dust){
     for(let i=0;i<5;i++)shadows.push(shadow(root,0,.012,0,1.32,1.13,.74));
     dust=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.79,depthWrite:false}),40);
     dust.frustumCulled=false;dust.count=0;helper=new T.Object3D();
     const hues=[0xffd77b,0xffecd2,0xffc281,0xafeddf];
     for(let i=0;i<40;i++)dust.setColorAt(i,new T.Color(hues[i%4]));
     root.add(dust)
   }
   let n=0;
   for(let i=0;i<5;i++){
     const shade=shadows[i],c=crew[i],k=c&&jumpMotion.state(c),s=G.bazaar;
     if(!active||!c?.walking||c.loose||G.fall||!k){shade.visible=false;continue}
     const h=min(k.height,1.6);
     shade.visible=s?!!s.q:!c.offTruck&&Math.abs(c.p.x)<1.54&&Math.abs(c.p.z)<2.62&&Math.abs(k.base-.9)<.11;
     if(shade.visible){
        let y=.019;
        if(s?.q){
           const a=s.street(c.p);
           y=k.pad?k.pad.top-.875+(k.pad.post?k.pad.lid.position.y-k.pad.base:0):a.x>=s.edge?-.972+lanterns.floor(s,a):-1.032;
        }
        shade.position.set(c.p.x,y,c.p.z);shade.scale.set(1.17+.18*h,.985+.19*h,1);
        shade.material.opacity=.74/(1+h*2.25)
     }
     const u=(t-k.land)/.274;
     if(u<0||u>=1||!k.foot||k.force<.31)continue;
     for(let j=0;j<8;j++){
        const angle=j*PI*.25+.63*c.i+(k.lead||0)*.34;
        const spread=.15+(.26+.11*(j%3))*Math.sqrt(u)*k.force;
        const size=(1-u)*(.57+.09*(j%4))*k.force;
        helper.position.copy(k.foot);helper.position.x+=spread*cos(angle);helper.position.z+=spread*sin(angle);
        helper.position.y+=.022+(.053+.017*(j%3))*sin(PI*u)*k.force;
        helper.rotation.set(.17+u*2.14,-angle,.49-u*.9);
        helper.scale.set(.065*size,.021*size,.029*size);helper.updateMatrix();dust.setMatrixAt(n++,helper.matrix)
     }
   }
   dust.count=n;dust.visible=n>0;if(n)dust.instanceMatrix.needsUpdate=true
 }
 function receiver(i){return crew[i].p.clone().add(V(0,crew[i].walking?.133:.39,.04))}
 return {under,duck,caught,contact,draw,receiver}
})();
