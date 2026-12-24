// 每趟为各站抽一次签。状态挂在站点而非菜单上，倒车回来可以继续，奖金只付一次。
const streetGames=(()=>{
 const W=warehouse;
 const types=[
  ['duck','鸭子越狱','两只鸭子溜了，抓住送回红围栏。','领回鸭子','鸭舍',17,['黄帽阿嘎','蓝帽阿嘎'],[0xe65038,0x358cf3]],
  ['spark','灯串罢工','找两节电池，红十字、蓝圆圈各归各位。','接通电池','充电架',18,['红色十字电池','蓝色圆圈电池'],[0xfe5243,0x32caf6]],
  ['melon','滚瓜上街','三颗瓜在滚，拦下来装进竹筐。','收回滚瓜','瓜筐',21,['大笑瓜','青皮瓜','蜜糖瓜'],[0x5fbb5e,0x9dc845,0xffb82e]],
  ['post','信长翅膀了','抬手抓飞信，交给搭档或直接投进邮箱。','寄回飞信','夜邮筒',18,['珊瑚飞信','薄荷飞信'],[0xe85d50,0x32c6c1]],
  ['bun','包子投篮','把两只包子抛进来回移动的蒸笼，近了也能放。','蒸笼命中','游走蒸笼',20,['草莓包子','抹茶包子'],[0xfb7167,0x92ca64]]
 ];
 const finished=(f,i)=>!!(f.mask&(1<<i));
 const count=f=>f.mask.toString(2).split('1').length-1;
 function roll(s){
   // 同一段路的两站不重样，正式出车和逛站预览都支持随机事件。
   const q=s.q,base=(G.travel.seed||s.seed||1)>>>0;
   let m=(Math.imul(base+Math.floor(q.id/2)*343,2654435761)>>>0);
   const x=(m%types.length+q.id%2*(1+(m>>>12)%4))%types.length;
   const [kind,name,help,action,place,value,labels,colors]=types[x];
   return {kind,name,help,action,place,value,labels,colors,mask:0,award:0,seed:m,players:[],credit:[]}
 }
 function init(s,f,i){
    const w=s.edge,drift=.21*Math.sin(f.seed%71+i*4.22),k=f.kind;
    if(k==='duck')return s.local(w-.93+drift,.324,-4.16-i*2.974);
    if(k==='spark')return s.local(w-.533+drift,.291,i===0?-2.425:3.242);
    if(k==='melon')return s.local(w-1+drift,.288,-2.74-i*3.141);
    if(k==='post')return s.local(w-.879+drift,2.248,-2.189-i*5.134);
    return s.local(w+.148,.359,-2.733-i*1.145)
 }
 function mount(s){
    const f=s.q.fair??=roll(s);s.sceneEvent={...f,f,pieces:[]};
    for(let i=0;i<f.labels.length;i++){
       const k=f.kind,piece={id:12+i,i,name:f.labels[i],kind:k,col:f.colors[i],rolling:k==='melon',kg:({melon:11,spark:8,bun:3,duck:6,post:2})[k]};
       s.sceneEvent.pieces.push(piece);
       if(finished(f,i))continue;
       const p=init(s,f,i),r=({post:.269,duck:.247,spark:.197,bun:.211,melon:.245})[k],h=({post:.181,duck:.267,spark:.24,bun:.216,melon:.245})[k],
         obj=features.make(k,i,piece.col),yaw=PI/2-s.angle;
       root.add(obj);obj.position.copy(p);obj.rotation.y=yaw;
       s.items.push({kind:'fairpiece',task:piece,obj,stall:piece.id,p,v:V(),home:p.clone(),r,h,dead:false,shelf:false,yaw,warm:1,born:t,
            live:k==='post'||k==='duck'||k==='melon',shade:shadow(root,p.x,p.y-h,p.z,r*3,r*3,.74),spin:0,turn:0,panic:0,flight:null})
    }
 }
 const goal=(s,o,u=t)=>{
   const k=s.q.fair.kind,offset=k==='spark'?(o.task.i===0?-.51:.51):k==='bun'?.589*Math.sin(1.55*u):0;
   return s.local(s.edge+1.073,k==='post'?1.346:k==='spark'?1.163:1.102,-5.625+offset)
 };
 function inBasket(s,o,kind){
    const d=o.p.clone().sub(goal(s,o)).applyAxisAngle(V(0,1,0),s.angle);
    return Math.abs(d.x)<(kind==='post'?.748:.811)&&Math.abs(d.z)<(kind==='spark'?.49:kind==='bun'?.567:1.054)&&d.y>=-.547&&d.y<.628
 }
 function finish(s,o){
   const f=s.q.fair,i=o.task.i;
   if(o.hidden||o.lastBy==null||finished(f,i))return;
   f.mask|=1<<i;
   for(const who of o.team||[o.lastBy])if(who!=null&&!f.players.includes(who))f.players.push(who);
   f.credit.push({msg:names[o.lastBy]+'送回'+o.task.name,id:o.lastBy});f.who=o.lastBy;
   const done=count(f)===f.labels.length;
   s.popTime=t;o.live=false;o.hidden=true;o.shelf=true;o.flight=null;o.obj.visible=o.shade.visible=false;
   o.v.set(0,0,0);o.p.set(0,-50-i,0);if(s.motion===o)s.motion=null;
   const point=goal(s,o);
   promenadeArt.celebrate(s,point,done);
   audio(({duck:'rubberQuack',spark:'sparkCharge',post:'marketMail',melon:'melonBasket',bun:'bunHoop'})[f.kind]);
   if(done)audio('cash');
   if(done){
      const pair=f.players.length>1;
      f.award=f.value+(pair?5:0);
      f.team=f.players.map(i=>names[i]).join('、');
      W.say(s,f.team+' 完成「'+f.name+'」'+(pair?'　含搭档奖 ¥5':'')+'　到站 +¥'+f.award,3.6);
      G.log.push({msg:f.team+'帮掌柜完成了'+f.name,who:o.lastBy,t,station:true})
   }else W.say(s,names[o.lastBy]+'收回了'+o.task.name+'　'+count(f)+' / '+f.labels.length+'　·　F4 找下一个',2.15)
 }
 function wrong(s,o){
    if(o.task.kind!=='spark')return false;
    const d=goal(s,{task:{i:1-o.task.i}}).sub(o.p);
    if(Math.abs(d.y)<.61&&Math.hypot(d.x,d.z)<.597){
        o.v.copy(V(-2.72,2.846,.83).applyAxisAngle(V(0,1,0),-s.angle));
        W.say(s,'接反了！被弹出来了　·　'+(o.task.i?'蓝色接圆圈':'红色接十字'));audio('hit');return true
    }return false
 }
 function animate(s,o,dt,held){
    if(held)return false;
    const a=o.task,i=a.i,k=a.kind,u=t+(s.q.fair.seed%19)*.31+i*1.613;
    if(!o.live)return false;
    if(k==='post'){
       const p=s.local(s.edge-.87+.56*Math.cos(u*1.51),2.016+.58*Math.sin(1.664*u),-2.756-i*4.626+1.524*Math.sin(.943*u));
       // 飞信绕开视线，两屏玩家的头部都算。手一抓住就交还给原来的牵引物理。
       const avoid=(pos,gap)=>{
         for(const id of duo?[s.player,0]:[s.player]){
           const c=crew[id],y=Math.abs(pos.y-c.p.y-.83);
           if(y>.98)continue;
           const dx=pos.x-c.p.x,dz=pos.z-c.p.z,d=Math.hypot(dx,dz);
           const radius=gap*Math.sqrt(Math.max(0,1-y*y/.9604));
           if(d>=radius)continue;
           const safety=radius-d;pos.x+=safety*(d>.001?dx/d:1);pos.z+=safety*(d>.001?dz/d:0)
         }
       };
       avoid(p,1.145);
       o.v.copy(p).sub(o.p).multiplyScalar(5.83).clampLength(0,2.57);o.p.addScaledVector(o.v,dt);
       avoid(o.p,.887);
       o.obj.rotation.y=o.yaw+.49*Math.sin(2.24*u);return true
    }
    if(k!=='duck'&&k!=='melon')return false;
    // 自由游走只在摊位前沿发生。货车停偏时避让轮胎，抓住后切换真实牵引。
    const v=s.street(o.p),w=s.edge;
    const nearby=crew.find(c=>promenade.human(s,c.i)&&Math.hypot(c.p.x-o.p.x,c.p.z-o.p.z)<1.391);
    if(nearby&&k==='duck'&&!(o.tired>t)){
       o.panic=t+.86;o.tired=t+3.915;o.swerve=s.street(nearby.p).z<v.z?1:-1;
       if(!(s.quacked>t)){s.quacked=t+1.401;audio('realQuack')}
    }
    const z=o.panic>t?v.z+o.swerve*2.68:k==='duck'?-3.42-i*3.321+2.15*Math.sin(u*.844):-2.89-i*3.181+2.87*Math.sin(u*.682);
    const x=clamp(w-(k==='duck'?1.22:.648)+.54*Math.cos(u*.913),w-1.9,w-.274);
    const speed=o.panic>t?3.92:k==='duck'?1.625:2.576;
    const delta=s.local(x,o.h,clamp(z,-11.12,.954)).sub(o.p).setY(0).multiplyScalar(3.916).clampLength(0,speed);
    o.v.lerp(delta,1-Math.exp(-dt*5.944));o.p.addScaledVector(o.v,dt);
    if(Math.abs(o.p.x)<1.98&&Math.abs(o.p.z+.23)<3.58){o.p.x=1.99;o.v.x=Math.max(0,o.v.x)}
    o.p.y=stand.surface(s,o.p)+o.h+(k==='duck'?.051*Math.abs(Math.sin(12.34*u)):.012);o.v.y=0;
    if(k==='duck'&&o.v.lengthSq()>.121){
       const d=Math.atan2(-o.v.x,-o.v.z)-o.obj.rotation.y;
       o.obj.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*7.73))
    }else if(k==='melon'){o.spin+=o.v.z*dt*3.71;o.turn-=o.v.x*dt*3.71}
    return true
 }
 function caught(s,o,id){
    o.live=false;o.looseAt=0;o.flingAt=0;
    o.team??=[];if(!o.team.includes(id))o.team.push(id);s.questAt=t;
    const k=o.task.kind;
    W.say(s,o.task.name+'　·　'+(k==='spark'?(o.task.i?'送到蓝圈':'送到红十字'):'送到'+s.q.fair.place)+'　C 对准，'+(duo&&id===0?'O':'F')+' 抛投',2.36)
 }
 function release(s,o){
    o.looseAt=t;if(inBasket(s,o,o.task.kind)){finish(s,o);return}
    if(!wrong(s,o))o.v.clampLength(0,8.446)
 }
 function redirect(s,o,id){
    o.lastBy=id;o.looseAt=t;o.live=false;o.flight=null;
    if(inBasket(s,o,o.task.kind)){finish(s,o);return}
    const p=goal(s,o),d=p.clone().sub(o.p),range=Math.hypot(d.x,d.z),span=.315+range*.096;
    const near=eye().distanceTo(p)<6.42,accurate=p.clone().sub(eye()).normalize().dot(dir())>.901;
    if(near&&accurate){
       // 投篮瞄准当前筐心，蒸笼在球飞行时还会移动。碰到路人也可能被弹走。
       o.v.copy(d).multiplyScalar(1/span);o.v.y+=5.9*span;
       o.gentleUntil=t+.245;o.flingAt=t;
       W.say(s,names[id]+' 抛出'+o.task.name+'！',.712)
    }else{
       o.v.copy(dir()).multiplyScalar(6.2);o.v.y+=2.62;
       W.say(s,!near?'远了点！走到摊前 6 米内再投':'投偏了！按 C 对准'+s.q.fair.place+'，等视角转过去再投',2.46)
    }audio('release')
 }
 function after(s,o){
    if(o.hidden||o.lastBy==null||o.live)return;
    if(inBasket(s,o,o.task.kind)){finish(s,o);return}
    if(o.looseAt&&t-o.looseAt<2.5&&!(o.rebound>t)&&wrong(s,o)){o.rebound=t+.714;return}
    if(o.looseAt&&t-o.looseAt>(o.task.kind==='duck'?3.666:o.task.kind==='post'?4.745:13.1))resetOne(s,o,true)
 }
 function resetOne(s,o,quiet=false){
    if(o.hidden||W.taken(s,o))return;
    o.live=['duck','post','melon'].includes(o.task.kind);o.looseAt=0;o.lastBy=null;
    o.shelf=false;o.flight=null;o.v.set(0,0,0);o.p.copy(o.home);
    o.warm=0;o.turn=o.spin=0;o.obj.rotation.set(0,o.yaw,0);
    if(!quiet)W.say(s,o.task.name+'又回到街上了　·　F4 找它')
 }
 function find(s,a,turn){
    const f=s.q.fair;
    if(f.award)return W.say(s,f.name+' 已完成　·　签收时领 ¥'+f.award);
    const own=hands.find(h=>h?.o?.task);
    if(own){turn(goal(s,own.o));return}
    const list=s.items.filter(o=>o.task&&!o.hidden&&!o.flight&&!W.taken(s,o)).sort((x,y)=>x.p.distanceTo(eye())-y.p.distanceTo(eye()));
    if(!list.length)return W.say(s,'搭档正在处理　·　到收集摊接应他');
    if(a.lock===list[0]&&list.length>1&&a.lockUntil>t)list.push(list.shift());
    const o=list[0];a.lock=o;a.lockUntil=t+2.66;turn(o.p,o);freeView.clearEdge();
    a.trace=o;a.traceUntil=t+7.256;
    W.say(s,o.task.name+'　·　'+(o.p.distanceTo(eye())>7.44?'走过去，按 E 抓住':'对准按 E 抓住，再按 C 看'+f.place),2.093)
 }
 function busy(s,o){return !!o.hidden}
 function step(s,dt){
   if(!s.q.fair.award&&s.dwell>4.62&&!s.discovered&&!s.note){s.discovered=true;W.say(s,'站里有动静　·　F4 找'+s.q.fair.name,2.42)}
 }
 function clear(s){s.sceneEvent=null}
 function view(s){}
 return {mount,clear,step,animate,after,view,goal,find,busy,caught,release,redirect,resetOne,count,finished}
})();

