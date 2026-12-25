// 第一座中途站尽头有一户人家。狗追进院的人。鞋盒沿用橡皮手的卷线、阻尼和多人争抢。
// 送到后仍须出门，院门外牵住背带的同伴可以提前拉人，时机不对就连货一起拉出来。
const courtyard=(()=>{
 const W=warehouse,A=shiftArt;
 const X=5.85,Z=-21.37,door=11.68,center=10.42;
 let node=null,panel=null;
 function makeDog(parent){
   const g=A.group(parent),torso=A.group(g),head=A.group(torso,0,.51,-.27),
      tan=0xe59552,dark=0x342534,cream=0xffdfaf,legs=[];
   A.ball(torso,.205,.202,.349,tan,0,.335,0);
   A.ball(torso,.18,.172,.166,cream,0,.313,-.213);
   A.box(torso,.407,.073,.163,0xce4133,0,.45,-.224);
   A.ball(torso,.037,.049,.034,0xffdb71,0,.38,-.298,true);
   A.ball(head,.271,.253,.248,tan);
   A.ball(head,.153,.112,.108,cream,0,-.075,-.218);
   A.ball(head,.058,.046,.046,dark,0,-.036,-.306);
   const tongue=A.ball(head,.047,.07,.018,0xf9637a,0,-.171,-.297);
   for(const d of [-1,1]){
     A.cone(head,.145,.345,.09,tan,.205*d,.218,.012).rotation.z=-d*.31;
     A.cone(head,.084,.223,.062,0xef9a8a,.205*d,.213,-.032).rotation.z=-d*.31;
     A.ball(head,.074,.082,.042,dark,d*.122,.023,-.215);
     A.ball(head,.024,.022,.011,0xffffef,d*.122+.011,.043,-.251,true);
     A.box(head,.128,.027,.037,0x513135,d*.12,.114,-.21).rotation.z=d*.36;
     for(const end of [-1,1]){
        const paw=A.group(torso,d*.124,.283,end*.175);
        A.rod(paw,V(),V(0,-.188,.012),.057,tan);
        A.ball(paw,.07,.057,.094,cream,0,-.213,-.026);legs.push(paw)
     }
   }
   const tail=A.group(torso,0,.37,.24);
   A.rod(tail,V(),V(0,.136,.214),.039,tan);A.ball(tail,.048,.085,.061,cream,0,.185,.233);
   const mark=A.tag(g,'汪！',.75,.245,'#ae4227');mark.position.set(0,1.28,0);
   return {g,head,legs,tail,torso,mark,tongue}
 }
 function sceneArt(s){
    const base=A.group(root);base.position.copy(s.local(0,0,0));base.rotation.y=-s.angle;
    const cream=0xffda9f,brick=0xb14932,deep=0x403549,teal=0x23656a,wood=0x894939;
    A.box(base,12.3,.121,7.4,0x50584b,8.51,.079,Z);
    A.box(base,7.2,.045,2.56,0x9a7753,8.1,.161,Z);
    for(let i=0;i<9;i++){
      const x=5.29+i*.614;
      A.box(base,.553,.049,1.74,0xb09273,x,.188,Z+Math.sin(i)*.15).rotation.y=Math.sin(3*i)*.054
    }
    const mat=A.box(base,1.92,.068,2.09,teal,center,.237,Z);
    for(const d of [-1,1]){
       A.box(base,1.86,.015,.068,cream,center,.28,Z+d*.92);
       A.box(base,.067,.015,1.86,cream,center+d*.85,.28,Z);
       A.box(base,.51,.023,.055,0xffed9e,center+.045,.28,Z+d*.203).rotation.y=d*.61
    }
    A.box(base,2.88,3.72,6.69,0x996244,door+1.48,1.87,Z);
    A.box(base,.27,2.74,1.71,deep,door,1.39,Z);
    A.box(base,.32,2.4,1.45,teal,door,1.26,Z);
    A.ball(base,.062,.06,.06,0xf6b74b,door-.17,1.26,Z+.51);
    for(const d of [-1,1]){
       A.box(base,.226,1.5,1.59,wood,door,1.59,Z+d*2.24);
       for(const k of [-.34,.34])for(const y of [1.28,1.91])A.box(base,.06,.57,.625,0xf3a64c,door-.122,y,Z+d*2.24+k,true);
       A.box(base,3.72,.26,3.92,brick,door+1.23,3.9,Z+d*1.85).rotation.x=d*.18;
       A.box(base,5.92,.095,.09,wood,8.83,.77,Z+d*3.044);
       for(let j=0;j<13;j++){
         const x=X+j*.471;
         A.box(base,.197,.94,.111,0xb38557,x,.594,Z+d*3.044);
         A.cone(base,.138,.189,.092,cream,x,1.11,Z+d*3.044)
       }
       A.box(base,.138,.1,1.68,wood,X,.73,Z+d*2.25);
       A.box(base,.193,2.51,.196,wood,X,1.316,Z+d*1.47);
       for(let j=0;j<4;j++)A.box(base,.186,.971,.19,0xde9a62,X,.578,Z+d*(1.56+j*.452));
       A.ball(base,.189,.263,.185,0xffac54,X-.03,2.16,Z+d*1.303,true);
       A.box(base,.61,.44,.63,0xa5543e,10.61,.32,Z+d*2.13);
       for(let j=0;j<4;j++)A.ball(base,.19,.26,.21,j%2?0x678852:0x82a04d,10.61+Math.sin(j*2)*.22,.68,Z+d*2.13+Math.cos(j*2)*.22)
    }
    const board=A.tag(base,'内有猛犬',2.76,.67,'#a33625');board.rotation.y=-PI/2;board.position.set(X-.132,2.63,Z);
    const banner=A.tag(base,'请放门垫',2.47,.61,'#176163');banner.rotation.y=-PI/2;banner.position.set(door-.18,2.76,Z);
    const lane=A.tag(base,'前方送件 ↑',2.62,.69,'#135858');lane.position.set(s.edge-.184,2.42,-9.1);
    const label=A.tag(base,'帮我送进去',2.21,.54,'#ac4426');label.position.set(4.33,1.73,-17.71);
    for(let i=0;i<8;i++){
       const pos=-3.4-i*2.17;
       for(const d of [-1,1])A.box(base,.062,.018,.38,0xffc86c,3.74+d*.1,.139,pos,true).rotation.y=-d*.611
    }
    A.box(base,.85,.741,.79,0x307577,4.33,.451,-17.17);
    A.box(base,.996,.072,.88,0xffbd53,4.33,.856,-17.17);
    const duck=A.group(base,6.7,.35,Z-2.22);
    A.ball(duck,.188,.142,.216,0xffcc31);A.ball(duck,.136,.142,.155,0xffce35,0,.146,.119);
    A.box(duck,.144,.055,.117,0xf1702b,0,.133,.263);
    for(const d of [-1,1])A.ball(duck,.017,.032,.025,deep,d*.117,.19,.165);
    duck.visible=false;
    return {base,mat,duck,dog:makeDog(base),label}
 }
 function mount(s){
    if(!G.shift||G.travel.stops[0]!==s.q)return;
    const q=s.q.puppy??={delivered:false,paid:0,used:false,bitten:0,early:0,helpers:[],by:'',out:false};
    const a=s.yardJob=sceneArt(s);
    node=a.base;a.q=q;a.bite=-1;a.walk=0;a.rest=0;a.nip=0;a.focus=0;a.lure=0;a.busy=0;
    a.pet=V(9.43,.173,Z+2.11);a.dog.g.position.copy(a.pet);
    a.landing=s.local(center,.46,Z);a.gate=s.local(X,1.08,Z);
    const from=s.local(4.33,1.093,-17.17);
    const o=a.o={kind:'box',stall:18,courierBox:true,dead:q.delivered,shelf:true,
       p:from.clone(),home:from.clone(),v:V(),h:.203,r:.32,obj:A.crate(root,0xed6b40,.54),lastBy:-1};
    o.obj.position.copy(q.delivered?a.landing:o.p);
    a.label.visible=!q.delivered;
    s.stock[18]={name:'小院的鞋盒',cost:0};a.link=A.rod(root,V(),V(),.04,0xffb34e,true);a.link.visible=false;
    s.peopleBlock.push({x:door+1.56,z:Z,rx:1.641,rz:3.33});
    for(const d of [-1,1]){
       s.peopleBlock.push({x:8.78,z:Z+d*3.045,rx:3,rz:.068},{x:X,z:Z+d*2.255,rx:.069,rz:.843})
    }
    if(!q.delivered)W.say(s,'前方小院有件要送　·　按 F5 看鞋盒，走近 E 取。',5)
 }
 function practiceAtGate(s){
    const a=s.yardJob;
    for(const c of lineup.members()){
       const rank=lineup.pos(c.i);
       const p=s.local(c.i===s.player?3.95:2.79+rank*.52,.922,c.i===s.player?-15.41:-13.84);
       c.p.copy(p);c.base.copy(p);c.v.set(0,0,0);
       if(duo&&c.i===0)s.other.yaw=0
    }
    aimAt(a.o.p);freeView.clearEdge();a.focus=t+12;
    W.say(s,'E 拿鞋盒　·　走过红灯笼门，放到蓝门垫。队友按 F 拉人。',6.2)
 }
 function clear(s=G.bazaar){
    node?.removeFromParent();node=null;hideHud();
    const a=s?.yardJob;if(!a)return;
    a.o.obj.removeFromParent();a.link.removeFromParent();s.yardJob=null
 }
 function aim(s,p,d){
    const o=s.yardJob?.o;if(!o||o.dead)return;
    const v=o.p.clone().sub(p),z=v.dot(d);
    if(z>.1&&z<7.72&&v.addScaledVector(d,-z).length()<o.r+.077+z*.024)return o
 }
 function contact(s,o,id){
    o.shelf=false;o.lastBy=id;o.lastName=names[id];s.yardJob.focus=t+15;
    W.say(s,'往前走到红灯笼下，右拐进院。门垫前 E 放件，B 捏鸭。',3.5)
 }
 function goal(s,id){
    const a=s.yardJob,w=s.street(crew[id].p);
    return w.x<X-.63?a.gate:a.landing
 }
 function resetBox(s){
    const a=s.yardJob,o=a.o;
    if(a.q.delivered)return;
    for(const hand of [s.main,s.other.hands])for(let j=0;j<2;j++)if(hand[j]?.o===o)hand[j]=null;
    o.shelf=true;o.p.copy(o.home);o.v.set(0,0,0);o.obj.position.copy(o.home)
 }
 const inside=p=>p.x>X+.026&&Math.abs(p.z-Z)<2.93;
 function notice(s,msg,id){
    W.say(s,msg,3);G.log.push({station:true,who:id,t,msg})
 }
 function escape(s,id){
    const a=s.yardJob;if(a.bite!==id)return;
    a.rest=t+2.19;a.bite=-1;audio('release');crew[id].jolt={at:t,until:t+.39,side:1};
    notice(s,names[id]+'从狗嘴里抽回了裤腿！',id)
 }
 function distract(s,id){
    const a=s.yardJob,q=a.q;
    if(q.used||q.delivered&&q.out){W.say(s,'鸭子已经被叼走了。');return}
    q.used=true;a.lure=t+7.25;a.duck.visible=true;a.bite=-1;
    audio('click');notice(s,names[id]+'拆了下一家的玩具鸭，狗追鸭去了。下单少赚 ¥8。',id)
 }
 function use(s,id){
    if(!s.yardJob)return;
    if(id==='puppy'){find(s,seat);return}
    if(id==='duck')distract(s,seat)
 }
 function find(s,id){
    const a=s.yardJob,o=a.o;
    const state=id===s.player?s:s.other,h=state===s?s.main:s.other.hands;
    const w=s.street(crew[id].p);
    const p=h.some(v=>v?.o===o)?(Math.abs(w.z-Z)>1.4?s.local(X-1.5,1.38,Z):goal(s,id)):o.dead?s.tail:o.p;
    state.pan=null;state.trace={p};state.traceUntil=t+11;state.visit='小院送件';a.focus=t+15;
    bazaar.turnTo(p);
    W.say(s,o.dead?'送到啦，去车尾或 Tab 对账离站。':'走过摊子到黄箭头尽头，E 拿鞋盒。小心进院咬裤腿！',3.7)
 }
 function actions(s,b){
    const a=s.yardJob;
    return (a.q.delivered?'':b('shift-puppy','小院送件','对准鞋盒或门垫','quickGold'))+
       (a.q.used||a.q.out?'':b('shift-duck','拆玩具鸭','引开狗，下一单少 ¥8'))
 }
 function key(s,code){
    const a=s.yardJob;if(!a)return false;
    const id=duo&&['KeyL','KeyO','ArrowLeft','ArrowRight'].includes(code)?0:s.player;
    if(id===0&&duo&&seat!==0)return bazaar.other(()=>key(s,code));
    const c=crew[id],w=s.street(c.p),q=a.q,o=a.o;
    if(code==='F5'){find(s,id);return true}
    if(code==='KeyB'&&(w.z< -14||a.bite>=0||W.taken(s,o))){distract(s,id);return true}
    if(a.bite===id&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(code)){
       const step=code==='KeyA'||code==='ArrowLeft'?-1:1;
       if(a.last!==step){a.nip++;a.last=step;audio('click');if(a.nip>=4)escape(s,id)}
       return true
    }
    if(code==='KeyX'&&hands.some(h=>h?.o===o)){resetBox(s);return true}
    const index=hands.findIndex(h=>h?.o===o);
    if(code==='KeyE'||code==='KeyL'){
       if(index>=0){
          bazaar.drop(index);
          if(Math.hypot(w.x-center,w.z-Z)<1.52&&!W.taken(s,o)){
            o.v.copy(a.landing).sub(o.p).clampLength(0,1.52);
            if(o.p.distanceTo(a.landing)<2.28){o.p.lerp(a.landing,.78);o.v.multiplyScalar(.27)}
          }
          return true
       }
       if(!o.dead&&eye().distanceTo(o.p)<2.6&&hands.some(h=>!h)){
          bazaar.grip(hands[0]?1:0,true,o);return true
       }
    }
    if(['KeyO','KeyF'].includes(code)){
       if(index>=0){find(s,id);return true}
       const person=lineup.members().find(y=>y.i!==id&&inside(s.street(y.p))&&y.p.distanceTo(c.p)<7.8);
       if(person&&!hands.some(h=>h?.o)&&w.z< -16){
          a.rope={from:id,to:person.i,end:t+1.48};audio('wind');
          if(!q.delivered&&W.taken(s,o)){q.early++;notice(s,names[id]+'拉得太早了，鞋盒也要回来了！',id)}
          return true
       }
    }
    return false
 }
 function tie(s,who,id,dt,power){
    const a=s.yardJob,person=crew[id],anchor=crew[who];if(!person||!anchor||person===anchor)return;
    const d=anchor.p.clone().sub(person.p).setY(0),length=d.length();
    if(length<1||length>9)return;
    d.multiplyScalar(1/length);
    person.p.addScaledVector(d,dt*power);person.v.addScaledVector(d,dt*power*2);
    if(a.bite===id&&power>2.2){
       a.bite=-1;a.rest=t+2.6;
       if(!a.q.helpers.includes(names[who]))a.q.helpers.push(names[who]);
       notice(s,names[who]+'把'+names[id]+'从狗嘴里拉出来了。',who)
    }
 }
 function step(s,dt){
    const a=s.yardJob;if(!a)return;
    const q=a.q,o=a.o;
    const held=W.taken(s,o),dog=a.dog;
    if(!q.delivered&&!o.shelf){
       o.v.y-=dt*(held?3.4:11);o.v.clampLength(0,10);o.p.addScaledVector(o.v,dt);
       const w=s.street(o.p),pad=Math.abs(w.x-center)<.96&&Math.abs(w.z-Z)<1.045;
       const ground=pad?.276:.153;
       if(w.y<ground+o.h){
          w.y=ground+o.h;o.v.y=Math.max(0,-o.v.y*.18);o.v.multiplyScalar(Math.exp(-dt*10))
       }
       w.x=clamp(w.x,-3.2,door-.32);w.z=clamp(w.z,Z-3.02,18);w.y=Math.min(4,w.y);
       o.p.copy(s.local(w.x,w.y,w.z));
       if(!held&&pad&&w.y<.68&&o.v.length()<1.13){
          const courier=crew[o.lastBy],cw=courier&&s.street(courier.p);
          if(cw&&inside(cw)&&cw.x>7.52){
             a.justSigned=q.delivered=o.dead=true;q.by=o.lastName;q.paid=36;a.label.visible=false;
             o.p.copy(a.landing);a.mat.material=A.mat(0x30c892,true);audio('cash');
             notice(s,q.by+'把鞋盒放到门垫上了！现在可以拉人。',o.lastBy)
          }else if(a.busy<t){W.say(s,'收件人要当面签收。送件人得先走进院里。');a.busy=t+3}
       }
       o.obj.position.copy(o.p);o.obj.rotation.y+=dt*(o._omega||0)*.22
    }
    a.link.visible=false;
    if(a.rope){
       const r=a.rope,b=crew[r.from],c=crew[r.to];
       if(t>r.end||b.p.distanceTo(c.p)>8.7||b.p.distanceTo(c.p)<1.24)a.rope=null;
       else{a.link.visible=true;A.line(a.link,b.p.clone().add(V(0,.37,0)),c.p,.042);tie(s,r.from,r.to,dt,5.65)}
    }
    for(const h of W.all(s))if(h?.o?.kind==='crew'&&h.age>=h.reach&&h.len<h.init-.43&&s.street(h.o.p).z< -16){
       tie(s,h.owner,h.o.i,dt,clamp((h.init-h.len)*4,1,6.1))
    }
    let person=null,dist=Infinity;
    const all=lineup.members();
    for(const c of all){
       const w=s.street(c.p);if(!inside(w))continue;
       const d=Math.hypot(w.x-a.pet.x,w.z-a.pet.z);
       if(d<dist){person=c;dist=d}
    }
    const target=person?s.street(person.p):null;
    if(q.delivered&&!q.out&&a.justSigned&&all.every(c=>!inside(s.street(c.p)))){q.out=true;q.paid+=5;notice(s,'全员出了院门，裤腿还在！另奖 ¥5',s.player)}
    if(a.bite>=0){
       const bitten=crew[a.bite],p=s.street(bitten.p);
       if(!inside(p))escape(s,bitten.i);
       else{
          bitten.v.multiplyScalar(.16);bitten.p.lerp(a.grip,.67);
          a.pet.set(p.x+.22,.21,p.z+.28);
          if(t>a.free){escape(s,bitten.i);q.stalled=true}
       }
    }
    const chase=!q.out&&target&&t>=a.rest&&t>=a.lure;
    if(a.bite<0){
       const point=t<a.lure?a.duck.position:chase?target:V(9.3+.7*Math.sin(t*1.23),.19,Z+1.98);
       const v=point.clone().sub(a.pet).setY(0);
       const len=v.length();a.walk+=dt*(chase?18:7);
       if(len>.03){
         dog.g.rotation.y=Math.atan2(-v.x,-v.z);
         const speed=chase?(q.bitten?2.84:3.54):t<a.lure?5:1.69;
         a.pet.addScaledVector(v,Math.min(1,speed*dt/len))
       }
       if(chase&&dist<.64){
          a.bite=person.i;a.nip=0;a.last=0;a.free=t+6.65;a.grip=person.p.clone();q.bitten++;
          audio('bump');notice(s,'吉娃娃咬住了'+names[person.i]+'！左右挣脱，或让队友往回拉。',person.i)
       }
    }
    dog.g.position.copy(a.pet);dog.g.position.y=.163+.035*Math.abs(Math.sin(a.walk));
    dog.head.rotation.x=a.bite>=0?.49+.17*Math.sin(t*24):.075*Math.sin(a.walk);
    dog.head.rotation.z=a.bite>=0?.274*Math.sin(t*29):.08*Math.cos(t*4);
    dog.tail.rotation.y=.84*Math.sin(t*16);
    dog.tongue.scale.y=.065+Math.sin(t*12)*.023;
    dog.mark.visible=!!chase||a.bite>=0;
    dog.mark.rotation.y=Math.atan2(s.street(crew[seat].p).x-a.pet.x,s.street(crew[seat].p).z-a.pet.z);
    dog.legs.forEach((leg,i)=>leg.rotation.x=.67*Math.sin(a.walk+(i===1||i===2?PI:0)));
    a.duck.visible=t<a.lure;a.duck.rotation.y=time*5
 }
 function hud(s){
   const a=s.yardJob,q=a.q;if(pause||q.out)return hideHud();
   const c=crew[s.player],p=s.street(c.p),o=a.o;
   if(!panel){panel=document.createElement('aside');panel.id='puppyMsg';document.body.append(panel)}
   let msg='';
    if(a.bite>=0)msg=names[a.bite]+'被咬住　'+(a.bite===0&&duo?'← →':'A D')+' 交替 '+a.nip+'/4　·　'+(duo?'同伴按 '+(a.bite===0?'F':'O')+' 拉人':q.used?'挪到门外脱身':'B 拆鸭引开');
   else if(q.delivered)msg='已放门垫　·　快沿灯笼往外跑！';
   else if(W.taken(s,o))msg=inside(p)?'走近蓝门垫　E 放件　'+(q.used?'':'B 捏鸭引狗'):'先进灯笼门　·　F 看方向';
   else if(a.focus>t||p.z< -10||t<7)msg='小院 '+Math.ceil(o.p.distanceTo(c.p))+' m　F5 找鞋盒　·　走近按 E';
   else if(a.focus===0)msg='F5　小院送件　+¥36';
   panel.hidden=!msg;if(msg&&panel.textContent!==msg)panel.textContent=msg
 }
 function hideHud(){if(panel)panel.hidden=true}
 function receipt(s){
    if(!s?.yardJob)return '';
    const q=s.yardJob.q;
    return '<span>小院　'+(q.delivered?'✓ +¥'+q.paid:'沿灯笼走 · F5')+(q.delivered&&q.helpers.length?'　救场 +¥6':'')+(q.used?'　玩具鸭 −¥8':'')+'</span>'
 }
 return {mount,practiceAtGate,step,key,aim,contact,resetBox,goal,actions,use,hud,clear,hideHud,receipt}
})();
