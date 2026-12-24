// 橘站长的夜宵夹单。液面是一只受车体加速度和弹力手共同影响的二维阻尼摆。
// 持杯、拉扯、溅出和结算都在 90 Hz 的主世界内更新。客机只呈现房主的结果。
const nightDish=(()=>{
 const titles=['不搭单','护汤','摇橘'];
 const namesFull=['不接夜宵','猫爪汤面','手摇鲜橘'];
 const badges=[
   '<svg viewBox="0 0 56 52"><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="28" cy="26" r="19"/><path d="m14 40 28-28"/></g></svg>',
   '<svg viewBox="0 0 64 56"><g stroke="#302638" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 28Q12 54 31 51 51 53 56 28" fill="#fff4d5"/><path fill="#41918d" d="M10 37q20 10 44 0l-6 8q-16 6-32-1z"/><ellipse cx="32" cy="28" rx="26" ry="10" fill="#ff9242"/><path fill="none" d="M41 25 52 6M44 26 60 9"/><ellipse cx="24" cy="25" rx="10" ry="8" fill="#fff6d6" transform="rotate(-18 24 25)"/><circle cx="25" cy="25" r="4" fill="#ffbf2d" stroke="none"/><path stroke="#68a143" d="m35 26 3 3m-24 0 3 1m20-8 2-3m5 10 3-1"/><path d="M14 13q4-3 0-9m12 8q3-4 0-9" stroke="#a26436" fill="none"/></g></svg>',
   '<svg viewBox="0 0 64 56"><g stroke="#32293b" stroke-width="2.6" stroke-linejoin="round"><path d="m17 18 5 32h22l5-32" fill="#ff9940"/><path d="m34 16 4-12h13" stroke-width="4" fill="none"/><rect x="14" y="13" width="38" height="7" rx="3.5" fill="#fff4ce"/><path d="M25 14Q26 2 12 4q1 11 13 10Z" fill="#60bd7d"/><circle cx="33" cy="35" r="10" fill="#ffe997"/><path d="M33 26v18m-9-9h18m-16-7 14 14m0-14-14 14" stroke="#ff8a2c" stroke-width="2"/></g></svg>'
 ];
 let quickLine=1,chosen=0,votes=Array(5).fill(-1),g=null,display=null,models=[],cache='',quick=0;
 const net=()=>!!carLink.live, fwd=()=>!net()||!carLink.guest;
 const live=()=>!!(g&&mode==='drive'&&!G.bazaar&&!schoolTrip.open()&&!G.parcelCase&&!G.fall);
 const pct=()=>g?Math.round(g.value):0;
 const words=(i)=>[ '夜宵不占货位，至少送到一件货才有奖。','急刹或过坑会洒。剩七成 +¥42，四成 +¥18。','开车时晃动杯子。摇满 +¥42，六成 +¥18。'][i];
 function reset(){
   if(g){g.hook.dead=true;if(g.model)g.model.base.visible=false;g=null}
   if(display)display.hidden=true;cache=''
 }
 function clear(){reset();chosen=quick=0;votes.fill(-1)}
 function vote(i,v){if(!Number.isInteger(i)||i<0||i>4||!Number.isInteger(v)||v<0||v>2||!carLink.occupied(i))return;votes[i]=v;sync()}
 function counts(){return [0,1,2].map(v=>votes.reduce((n,x,i)=>n+ +(v===x&&carLink.occupied(i)),0))}
 function winner(){
   const c=counts(),top=Math.max(...c);if(!top)return 0;
   if(c[votes[0]]===top)return votes[0];return c.findIndex(x=>x===top)
 }
 function choices(lan=false,compact=false){
   const i=lan?winner():chosen,u=lan?votes[carLink.here()]:chosen,c=lan?counts():[];
   return '<div class="supperOptions'+(compact?' compact':'')+'" data-voting="'+(lan?1:0)+'"><div class="supperHead"><strong>'+postArt.star+' '+(lan?'夜宵投票':'夜宵搭单')+'</strong><small>'+(lan?'平票听司机的':'选做　最高 +¥42')+'</small></div><div class="supperPicks">'+titles.map((s,n)=>'<button type="button" data-side="'+n+'" aria-pressed="'+(u===n)+'" class="'+(u===n?'myPick':'')+'">'+badges[n]+'<b>'+s+'</b>'+(lan?'<em>'+c[n]+' 票</em>':'')+'</button>').join('')+'</div><p>'+(lan?'当前　'+titles[i]+'　':'')+words(i)+'</p></div>'
 }
 function sync(){
   const el=document.querySelector('.supperOptions[data-voting="1"]');if(!el||!carLink.live||!G.bazaar)return;
   const key=votes.join(',')+counts().join('');if(el.dataset.tally===key)return;
   const cs=counts(),i=winner();el.dataset.tally=key;
   el.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('myPick',votes[carLink.here()]===j);b.setAttribute('aria-pressed',''+(votes[carLink.here()]===j));b.querySelector('em').textContent=cs[j]+' 票'});
   el.querySelector('p').textContent='当前　'+titles[i]+'　'+words(i)
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('button[data-side]');if(!b)return;
   const box=b.closest('.supperOptions'),v=Number(b.dataset.side);if(!box||!Number.isInteger(v)||v<0||v>2)return;
   e.preventDefault();e.stopImmediatePropagation();audio('click');
   if(box.dataset.voting==='1'){if(net()&&G.bazaar)roomSim.canteen(v);return}
   chosen=v;
   box.querySelectorAll('button').forEach((k,j)=>{k.classList.toggle('myPick',j===chosen);k.setAttribute('aria-pressed',''+(j===chosen))});
   box.querySelector('p').textContent=words(v);
 },true);
 function front(){
   $('modal').hidden=false;
   $('modal').innerHTML='<main class="supperStart"><header>'+postArt.cat+'<div><small>橘站长的加餐　/　自选路线</small><h2>夜宵试送</h2></div>'+btn('back','×','plClose')+'</header><p>选份夜宵直接试车。货已装好，练习不花存款。</p><div class="mileagePicks supperMiles"><b>长度</b>'+['练手 254 m','夜班 1.2 km','远行 2.4 km'].map((x,i)=>'<button data-snack-line="'+i+'" aria-pressed="'+(i===quickLine)+'">'+x+'</button>').join('')+'</div><section>'+[1,2].map(i=>'<button data-dish-ride="'+i+'">'+badges[i]+'<small>0'+i+'　/　'+titles[i]+'</small><strong>'+namesFull[i]+'</strong><span>'+words(i).replace('。','。\n')+'</span><b>试送这一份 '+icon('arrow')+'</b></button>').join('')+'</section><footer>途中按中键选「帮忙扶碗」或「帮忙摇橘」。还能按 H 和朋友分屏。</footer></main>';
 }
 document.addEventListener('click',e=>{
    const choice=e.target.closest('[data-snack-line]');
    if(choice&&mode==='home'){
       e.preventDefault();e.stopImmediatePropagation();quickLine=+choice.dataset.snackLine;
       for(const x of document.querySelectorAll('[data-snack-line]'))x.setAttribute('aria-pressed',String(x===choice));
       return
    }
    const action=e.target.closest('[data-dish-ride]');if(!action||mode!=='home')return;
    e.preventDefault();e.stopImmediatePropagation();
    quick=chosen=Number(action.dataset.dishRide);trial=true;meta=fresh();
    setupRoute();meta.cash=180;cart=[0,1,0,0,0,0];startRun(false);
    note('W 给油　·　'+(quick===1?'过坑前先减速':'来回滚轮，晃匀鲜橘'),3);
 },true);
 function start(id){
   reset();if(![1,2].includes(id))return;
   const juice=id===2,x=-.383,z=-2.915;
   const hook={kind:'rail',supper:true,p:V(x,juice?1.008:.979,z),r:.128,dead:false};
   g={id,juice,x,z,hook,value:juice?0:100,xx:0,zz:0,vx:0,vz:0,handX:0,handZ:0,waves:0,drop:0,spilt:0,age:0,helpers:[0,0,0,0,0],mask:0,work:0,names:[],helping:0,blink:0,baseS:0,upside:0,hot:false,lastNotice:-9,high:0,tiltX:0,tiltZ:0,glint:0};
   g.model=models[id]??(models[id]=make(juice));g.model.base.visible=true;
   if(!display){display=document.createElement('div');display.id='supperHud';$('play').append(display)}
   cache='';draw()
 }
 function begin(){
   if(net()){reset();return}
   if(schoolTrip.open()||practice||G.parcelCase||nightAudit.loading()||trial&&!quick||!alive().length||G.relief){reset();return}
   start(chosen)
 }
 function aim(o){
   if(!live()||crew[seat].loose||crew.some(c=>c.loose&&c.air)||G.gate||G.edge.level||o?.kind==='crew'&&o.loose)return o;
   const a=eye(),v=g.hook.p.clone().sub(a),d=dir(),l=v.dot(d);
   if(l<.13||l>6.5)return o;
   const off=v.addScaledVector(d,-l).length();
   if(off>.153+Math.min(.055,l*.017))return o;
   if(off>.096&&o&&o.kind!=='rail'&&o.p.distanceTo(a)+.08<l)return o;
   return g.hook
 }
 function reach(){
   if(!live()||crew[seat].loose)return;
   const at=hands.findIndex(h=>h?.o?.supper);
   if(at>=0){release(at);return}
   const i=hands.findIndex(h=>!h||h.miss);
   if(i<0){note('先腾一只手，再来帮忙！');return}
   if(hands[i])release(i);
   aimAt(g.hook.p);freeView.clearEdge();grab(i);
   if(hands[i])hands[i].sticky=true
 }
 function pull(h,a,d,person,dt){
   if(!live()||h.o!==g.hook||person.loose||person.air)return;
   const gap=h.o.p.distanceTo(a);h.dist=gap;
   if(h.dishStart==null){h.dishStart=h.len;h.lastLen=h.len}
   const roll=clamp((h.len-h.dishStart)*1.12,-.54,.54);
   const aim=a.clone().addScaledVector(d,Math.max(.1,gap)).sub(g.hook.p);
   // 只须对准，不替车手回正视线。用力过猛也能把队友的汤晃出去。
   const beam=clamp(1.22-aim.length()*.95,0,1);
   const shove=clamp(h.len-h.lastLen,-.65,.65);h.lastLen=h.len;
   const movement=clamp((1-beam)*.8+.52,.45,1.4);
   g.handX+=clamp(aim.x*.57*movement,-.42,.42)+d.x*roll*.5;
   g.handZ+=clamp(aim.z*.65*movement,-.4,.4)+d.z*roll*.65;
   g.vx+=shove*d.x*4.2;g.vz+=shove*d.z*4.2;g.work+=beam;
   const i=person.i;g.helping|=1<<i;
   if(G.speed>1.1&&beam>.3){
     g.helpers[i]+=dt*G.speed;
     if(g.helpers[i]>=6&&!(g.mask&(1<<i))){
       g.mask|=1<<i;g.names[i]=names[i];event(names[i]+(g.juice?'接过摇橘杯':'扶了六米汤碗'),i)
     }
   }
 }
 function step(dt){
   if(!live()||!fwd())return;
   const n=Math.max(1,popCount(g.helping)),a=clamp(g.work,0,2.5),stiff=g.juice?1:1/(1+a*.76);
   const bump=Math.max(0,(G.bounce||0)-g.lastBounce||0);g.lastBounce=G.bounce||0;
   const shake=clamp(bump*4.2,0,1),spd=G.speed,dx=G.ax||0,dz=G.az||0;
   if(shake>.02){g.vx+=shake*Math.sign(G.roll||1)*4.2*stiff;g.vz+=shake*(G.pitchKick||1)*5.6*stiff}
   const hx=clamp(g.handX/n,-.65,.65),hz=clamp(g.handZ/n,-.65,.65);
   const wantX=clamp(dx*.036*stiff+hx*.88,-.92,.92),wantZ=clamp(dz*.029*stiff+hz*.88,-.92,.92);
   const damp=g.juice?5.2:6.3+a*2.8,elastic=g.juice?82:69;
   g.vx+=(elastic*(wantX-g.xx)-damp*g.vx)*dt;g.vz+=(elastic*(wantZ-g.zz)-damp*g.vz)*dt;
   g.xx=clamp(g.xx+g.vx*dt,-1.2,1.2);g.zz=clamp(g.zz+g.vz*dt,-1.2,1.2);
   g.tiltX=ease(g.tiltX,hx*.41,11,dt);g.tiltZ=ease(g.tiltZ,hz*.41,11,dt);
   place();
   const wave=Math.hypot(g.xx,g.zz),rate=Math.hypot(g.vx,g.vz);
   const was=g.value,shiver=wave+.056*rate+shake*.41;
   g.age+=dt;g.drop=Math.max(0,g.drop-dt);g.glint=Math.max(0,g.glint-dt);g.hot=false;
   // 计分仅在开动并有新的里程时生效。来回倒车无法刷单。
   const advance=Math.max(0,G.s-g.high);g.high=Math.max(g.high,G.s);
   if(g.juice){
     const gain=Math.min(advance,dt*24)*clamp(.072*rate+.58*wave+.013*(G.drift?9:0)-.025,0,.75);
     g.value=clamp(g.value+gain*(G.total<350?3.24:clamp(1240/G.total,.67,1.25)),0,100);
     if(was<100&&g.value>=100){audio('cash');g.glint=1.6;event('手摇鲜橘满杯，全车都能分一口！',seat)}
   }else if(G.started){
     const over=Math.max(0,shiver-(.348+.00142*(100-was)));
     g.value=clamp(was-(over*dt*43+shake*2.6*stiff)*clamp(680/G.total,.28,1),0,100);
     g.hot=shiver>.31;
     if(was-g.value>.014){g.spilt+=was-g.value;g.drop=.42}
     if(g.spilt>=3&&g.age-g.lastNotice>2.6){
       g.lastNotice=g.age;g.spilt=0;audio('bump');
       let culprit=g.helping&&Math.hypot(hx,hz)>.27?crew.findIndex(c=>g.helping>>c.i&1):0;
       if(culprit<0)culprit=0;
       const msg=names[culprit]+(culprit?'把汤碗晃歪了！':shake?'把汤颠出来了！':'这脚让汤飞了！');
       if(!net())event(msg+'　剩 '+pct()+'%',culprit)
     }
   }
   g.force=clamp(shiver,0,1);g.held=g.helping;g.handX=g.handZ=g.helping=g.work=0
 }
 const popCount=x=>{let n=0;for(;x;x>>>=1)n+=x&1;return n};
 function settlement(ok){
   if(!g)return [0,0,0,0];
   const score=pct(),pay=!ok?0:g.juice?(score>=100?42:score>=60?18:0):(score>=70?42:score>=40?18:0);
   return [g.id,score,pay,g.mask]
 }
 function summary(arr,full=false){
   if(!arr||!arr[0])return '';
   const [i,v,pay,who]=arr,helpers=names.filter((s,j)=>who>>j&1);
   return '<div class="supperSummary">'+badges[i]+'<span>'+namesFull[i]+'　'+(i===1?'剩':'摇到')+v+'%'+(!pay&&v>=(i===1?40:60)?'<small>还得送到一件货</small>':'')+(full&&helpers.length?'<small>帮忙　'+helpers.join('、')+'</small>':'')+'</span><b>+¥'+pay+'</b></div>'
 }


 function make(juice){
   const T=THREE,base=new T.Group(),pan=new T.Group(),liquid=new T.Group(),steam=[],drops=[],bits=[];
   root.add(base);base.add(pan);pan.add(liquid);
   base.name=juice?'橘子摇摇杯':'护汤小灶';base.position.set(-.383,.818,-2.915);
   const paint={},glow={};
   function shape(p,geo,c,x,y,z,bright=false){
     let k=bright?glow:paint;
     const mat=k[c]??(k[c]=bright?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c,flatShading:true}));
     const o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o
   }
   const round=(p,c,x,y,z,r,h,b=r,s=24,bright=false)=>shape(p,new T.CylinderGeometry(r,b,h,s),c,x,y,z,bright);
   const egg=(p,c,x,y,z,sx,sy,sz,lit=false)=>{const o=shape(p,new T.SphereGeometry(1,12,7),c,x,y,z,lit);o.scale.set(sx,sy,sz);return o};
   const rim=(p,c,r,q,y,n=32)=>{const o=shape(p,new T.TorusGeometry(r,q,6,n),c,0,y,0);o.rotation.x=PI*.5;return o};
   const ivory=0xffefc7,blue=0x195676,wood=0xaf5131,herb=0x44ad66,amber=0xffb128;
   round(base,0x2a2935,0,-.012,0,.119,.019,.128);round(base,wood,0,.001,0,.123,.013,.12);
   rim(base,amber,.117,.004,.009);
   round(base,0x182b38,0,.022,0,.077,.028,.081);
   pan.position.y=.032;
   if(juice){
     round(pan,ivory,0,.008,0,.069,.016,.063);
     round(pan,0xf08323,0,.108,0,.088,.19,.067);
     round(pan,amber,0,.119,0,.089,.121,.077);
     round(pan,0xfff0b3,0,.176,0,.093,.016,.09);
     round(pan,0x207f64,0,.197,0,.1,.023,.097);
     rim(pan,ivory,.094,.005,.208);round(pan,ivory,0,.214,0,.078,.013,.095);
     const pipe=round(pan,0xf35834,-.032,.27,0,.01,.122,.01,10);pipe.rotation.z=.26;
     for(let j=1;j<4;j++){
        const band=round(pipe,ivory,0,-.05+j*.027,0,.0104,.011,.0104,10)
     }
     egg(pan,herb,.037,.23,.018,.04,.011,.017).rotation.z=.52;
     egg(pan,0x82b833,.055,.24,0,.023,.008,.043).rotation.x=-.53;
     for(let j=0;j<4;j++){
       const a=j*PI*.5-.42,z=Math.cos(a),x=Math.sin(a);
       const group=new T.Group();pan.add(group);group.position.set(x*.085,.112,z*.085);group.rotation.y=a;
       const skin=round(group,ivory,0,0,0,.039,.007,.039,16);skin.rotation.x=PI/2;
       const pulp=round(group,0xff7d1d,0,0,.005,.034,.006,.034,16);pulp.rotation.x=PI/2;
       for(let s=0;s<4;s++)shape(group,new T.BoxGeometry(.060,.003,.003),ivory,0,0,.009).rotation.z=s*PI/4
     }
     for(let i=0;i<10;i++){
       const a=i*2.399;
       bits.push(egg(pan,ivory,Math.cos(a)*.086,.11,Math.sin(a)*.086,.005,.005,.005,true))
     }
   }else{
     round(pan,blue,0,.012,0,.091,.024,.077);
     round(pan,ivory,0,.058,0,.149,.095,.079);
     round(pan,blue,0,.072,0,.137,.022,.118);
     round(pan,0xcc5e35,0,.095,0,.146,.012,.138);
     rim(pan,blue,.146,.008,.11);
     rim(pan,ivory,.136,.009,.11);
     for(let j=0;j<16;j++){
       const a=j*PI/8,x=Math.sin(a)*.13,z=Math.cos(a)*.13;
       egg(pan,0xffd071,x,.074,z,.005,.005,.005)
     }
     liquid.position.y=.106;
     round(liquid,0xb7451d,0,-.005,0,.134,.013,.12);
     round(liquid,0xe77a2b,0,.001,0,.129,.007,.129,25);
     for(let n=0;n<6;n++){
       const o=rim(liquid,0xffcd64,.023+n*.012,.003,.005+n*.00068,19);o.scale.x=.92;o.position.x=-.013+n*.005;o.position.z=.004*Math.sin(3*n)
     }
     egg(liquid,0xfff6d9,-.049,.011,.03,.065,.016,.045).rotation.y=-.56;
     egg(liquid,0xffac18,-.055,.022,.028,.032,.017,.03,true);
     for(let j=0;j<14;j++){
       const a=j*2.398,r=.067+.036*Math.cos(17*j);
       let x=Math.cos(a)*r,z=Math.sin(a)*r;
       if(x<-.017&&z>.006)z=-z;
       shape(liquid,new T.BoxGeometry(.016,.01,.023),j%3?herb:0x9ade58,x,.014,z).rotation.y=a;
     }
     for(let j=0;j<3;j++)egg(liquid,0x9c4325,.042+j*.017,.012,.056-j*.025,.027,.018,.019);
     for(let j=0;j<2;j++){
       const c=round(pan,0x832b22,.08,.169,-.035+.028*j,.0055,.215,.0035,7);c.rotation.z=-.41-j*.14;
       round(c,amber,0,.079,0,.006,.009,.006,7)
     }
     for(let j=0;j<4;j++){
       const m=egg(pan,ivory,0,0,0,.01,.017,.011,true);m.material=m.material.clone();
       m.material.transparent=true;m.material.depthWrite=false;steam.push(m)
     }
   }
   for(let i=0;i<10;i++)drops.push(egg(base,i%3?0xffb02d:ivory,0,0,0,.009,.013,.009,true));
   return {base,pan,liquid,steam,drops,bits}
 }
 function place(){
   // 瞄点按固定物理步长或房主状态更新，渲染帧率不影响拉力。
   const k=g.juice?.49:.092;
   g.panX=g.tiltZ+k*g.zz;g.panZ=-g.tiltX-k*g.xx;
   g.hook.p.set(g.x-.14*Math.sin(g.panZ),g.juice?1.008:.979,g.z+.14*Math.sin(g.panX))
 }
 function draw(){
   if(!g)return;
   const {base,pan,liquid,steam,drops,bits}=g.model,ok=live();base.visible=ok;if(!ok)return;
   const f=g.age,s=Math.sin,co=Math.cos;
   pan.rotation.z=g.panZ||0;
   pan.rotation.x=g.panX||0;
   pan.position.y=.032+Math.min(.055,G.bounce*.18||0)+.003*Math.sin(f*5);

   if(!g.juice){
     // 液体方向独立于瓷碗。余量越少，液面越低。
     liquid.rotation.x=clamp(-g.zz*.38,-.21,.21);liquid.rotation.z=clamp(g.xx*.38,-.21,.21);
     liquid.position.y=.096+g.value*.00015;
     liquid.scale.setScalar(.92+g.value*.0008);
     steam.forEach((o,i)=>{const p=(i*.249+f*.74)%1;o.position.set(-.025+.026*s(i*32+p*4),.13+p*.15,.025*co(i*32+p*4));o.material.opacity=.37*s(PI*p);o.scale.y=.014+.014*p})
   }else bits.forEach((o,i)=>{o.position.y=.055+((f*.29+i*.108+g.value*.004)%1)*.119;o.visible=i<2+g.value*.08});
   drops.forEach((o,i)=>{
     o.visible=g.juice?g.glint>0:g.drop>0;if(!o.visible)return;
     const u=(i*.321+f*2.6)%1,angle=g.juice?i*.69:Math.atan2(g.xx,g.zz)+.8*s(i*51),r=.124+u*.218;
     o.position.set(r*s(angle),.117+(g.juice?.21:.051)+.12*s(PI*u)-.24*u*u,r*co(angle));
     o.scale.y=.012+.007*(1-u);o.rotation.z=u*5
   })
 }
 function hud(){
   if(!display)return;
   if(!live()||G.gate||G.edge.level||G.invite||crew.some(c=>c.loose&&c.air)){display.hidden=true;return}
   display.hidden=false;
   const me=!!(g.held&(1<<seat)),score=pct(),done=g.juice?score===100:score>=70,holding=hands.some(h=>h?.o===g.hook);
   const k=score+'_'+(g.held||0)+'_'+Number(g.hot)+'_'+Number(holding)+'_'+Number(g.age<7)+'_'+Number(g.glint>0)+'_'+seat;
   if(k===cache)return;cache=k;
   const partner=crew.find(c=>g.held&(1<<c.i)&&c.i!==seat);
   const line=g.glint>0?'满杯！可以正常开啦':g.hot?'要洒啦，稳住！':holding||me?(g.juice?'滚轮来回晃':'对准碗心，放稳'):partner?names[partner.i]+(g.juice?'正在摇':'正在扶'):g.age<7?(net()?'Tab':duo?'左键':'中键')+(duo?' 抓住前排夜宵':' 伸手帮忙'):g.juice?(done?'满杯':'过弯或晃杯'):(done?'过坑减速':score>=40?'保住四成！':'剩汤不够了');
   display.className=(g.hot?'hot ':'')+(done?'filled':'');
   display.innerHTML=badges[g.id]+'<span><b>'+titles[g.id]+'　'+score+'%</b><i><em style="width:'+score+'%"></em></i><small>'+line+'</small></span>'
 }
 function focus(held){
   return '<div class="dishFocus">'+badges[g.id]+'<span><b>'+namesFull[g.id]+'</b><small>'+(held?(g.juice?'来回滚动，晃匀！':'保持对准，别猛拽'):'点鼠标伸手帮忙')+'</small></span></div>'
 }
 function wire(){
  if(carLink.yard)return votes.slice();
  if(!g)return [];
  return [g.id,pct(),g.xx,g.zz,g.tiltX,g.tiltZ,g.age,g.drop,+!!g.hot,g.glint,g.held||0,g.mask].map(x=>Math.round(x*1000)/1000)
 }
 function valid(x,atYard){
   if(!Array.isArray(x))return false;
   if(atYard)return x.length===5&&x.every(v=>Number.isInteger(v)&&v>=-1&&v<3);
   return !x.length||x.length===12&&[1,2].includes(x[0])&&x.every(v=>Number.isFinite(v)&&Math.abs(v)<100000)&&x[1]>=0&&x[1]<=100
 }
 function read(x){
   if(carLink.yard){votes=x.slice();sync();return}
   if(!x.length){reset();return}
   if(!g||g.id!==x[0])start(x[0]);
   [,g.value,g.xx,g.zz,g.tiltX,g.tiltZ,g.age,g.drop,g.hot,g.glint,g.held,g.mask]=x;place()
 }
 function rotate(n,swap){
   for(const a of [votes,g?.helpers,g?.names])if(a)[a[0],a[n]]=[a[n],a[0]];
   if(g)g.mask=swap(g.mask);
 }
 return {rotate,begin,front,aim,pull,step,draw,hud,choices,vote,wire,read,valid,clear,reset,focus,start,summary,settlement,reach,winner,
    get hook(){return g?.hook},get live(){return live()},get kind(){return g?.id},get score(){return pct()},get bonus(){return settlement(true)[2]},get choice(){return chosen},
    get name(){return namesFull[g?.id||0]},get held(){return hands.some(h=>h?.o?.supper)},
    get rush(){return quick},get roadLength(){return [254,1200,2400][quickLine]}, trial(i){quick=chosen=i}
 }
})();

