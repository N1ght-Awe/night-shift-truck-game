// 沿途邮差。路边模型留在世界坐标，只有抓住以后的信件跟车厢一起运动。
// 一次只靠近一站。每个角色的静态面片按关节合批，返场时复用。
const stationfolk=(()=>{
 const entries=[
   ['花泥','陶猫烧到一半打了个喷嚏，麻烦一路轻点。','烟波渡的水手，欠我一只瓶子。帮我问问，花瓶怎么插了条鱼？',0xee853c,0x9d3d32],
   ['阿浪','每跳出来一条，你们车上就多一顶帽子。','花泥，瓶口刚好能躲猫。你要的是瓶，还是瓶里那三条鱼？',0xab6a43,0x2567a7],
   ['绵队','绳子往哪边拉？问问副驾，别问松鼠。','桥头的豆婶，索道还在修。小绿耳举的那张票，去年就过期了。',0xf2dcc0,0xd9522c],
   ['豆婶','抱包的是我侄子，偷包的才是小偷。','给绵队。知道票过期了，这不才给小绿耳叫了辆顺风车嘛。',0x93c767,0xb2344e],
   ['柚子','等我泡完脚，捞鱼的事就拜托你们了。','杉叔，我的洗澡盆怎么变成了水车？先把毛巾还我！',0xb97842,0x2f958e],
   ['杉叔','小木猫自带铃铛，急刹听一听。','柚子，这叫循环用水。你的毛巾正在转第三百圈。',0xca673e,0x205b51],
   ['绒绒','牵稳这只燕子，让看星星的人也看到它。','给熬夜的晚晚。燕子尾巴上画了七颗星，多出来那颗是你家灯。',0xffe7d7,0xc14073],
   ['晚晚','最后一辆车，给看星星的留个位置吧。','绒绒，我关了灯。你数错的那颗其实是快递车的尾灯。',0x716293,0x38468c]
 ];
 const info=id=>entries[id];
 const ink=0x271c31,milk=0xffedc9,cream=0xfff1d7,pink=0xf77d71,gold=0xffb637;
 const trio=()=>new THREE.Group(),node=(p,x=0,y=0,z=0)=>{const g=trio();g.position.set(x,y,z);p.add(g);return g};
 const cache=[],Y=V(0,1,0);
 // 夜摊的补光按面片颜色叠加。眼睛、眉毛和包带保持深色。
 function warm(s){
   s.paint.emissiveIntensity=.015;
   s.paint.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.58,.466,.379)*(.82+.25*normal.y+.18*normal.z);');
   };
 }
 let cur=null,fly=null,box=null,seen=null;
 function portrait(n){
    if(cache[n])return cache[n];
    const s={},a=guestArt.kit(s),{oval,box:b,dot,ring,rod,star,flower,fan,plate,stroke}=a;
    const [, , ,fur,coat]=info(n),golden=0xfdb340;
    const group=trio(),plinth=node(group),torso=node(plinth,0,.264),head=node(torso,0,1.158),blink=node(head,0,.048,.392);
    const sleeve=node(torso,.398,.64,0),paw=node(sleeve,0,.518,0),rest=node(torso,-.392,.641,0);
    for(const f of [-1,1]){
      oval(plinth,ink,f*.202,.114,.063,.159,.117,.221);
      oval(plinth,coat,f*.192,.25,0,.165,.222,.146);
    }
    oval(torso,coat,0,.36,0,.454,.521,.371);
    oval(torso,milk,0,.209,.148,.306,.287,.236);
    b(torso,ink,0,.251,.336,.72,.101,.093,0,0,-.12);
    b(torso,0xb86535,-.169,.237,.425,.339,.313,.154,0,.16,.07);
    b(torso,gold,-.197,.286,.509,.113,.096,.036);
    b(torso,cream,.167,.509,.37,.239,.137,.043);
    for(const side of [rest,sleeve]){
       oval(side,coat,0,.151,0,.158,.284,.154);
       plate(side,golden,0,.345,0,.151,.064,.153);
       oval(side,fur,0,.452,0,.153,.172,.154);
       dot(side,fur,.12,.421,.067,.064,.087,.075)
    }
    rest.rotation.set(2.69,0,.49);
    oval(torso,n%2?0x6fcae6:gold,0,.731,0,.479,.13,.443);
    oval(head,fur,0,0,0,.591,.514,.469);
    oval(head,n===3?0xe0eda6:cream,0,-.174,.16,.522,.321,.371);
    for(const f of [-1,1]){
       if([0,5].includes(n)){
         const ear=node(head,f*.354,.361,0);ear.rotation.z=-f*.29;
         const tri=(r,z,c)=>fan(ear,c,[0,.015,z+.059],[[0,.359*r,z],[.229*r,-.185*r,z],[-.229*r,-.185*r,z]]);
         tri(1,.097,fur);tri(.638,.15,pink)
       }else if(n===3){
         fan(head,fur,[f*.519,.082,.14],[[f*.413,.228,0],[f*.904,.307,.041],[f*.691,-.134,0],[f*.4,-.153,.092]]);
         oval(head,0xe29168,f*.638,.126,.102,.116,.065,.052,0,0,.41*f)
       }else if(n===6){
         oval(head,fur,f*.255,.594,0,.165,.493,.181,0,0,-f*.266);
         oval(head,0xffa899,f*.258,.635,.135,.082,.337,.062,0,0,-f*.266)
       }else if(n===2){
         ring(head,0xbe8544,f*.517,.268,.055,.23,.243,.411);
         oval(head,golden,f*.519,.269,.055,.169,.161,.157);
         oval(head,fur,f*.591,-.035,-.014,.187,.092,.126,0,0,.36*f)
       }else if(n!==7){
         oval(head,fur,f*.402,.351,0,.139,.148,.106);
         dot(head,0x72403a,f*.407,.357,.061,.089,.091,.073)
       }
       if(n===5)oval(head,ink,f*.237,.045,.342,.19,.142,.127,0,0,f*.391);
       if(n===7||n===2)oval(head,milk,f*.232,.077,.284,.243,.263,.2);
       const ez=[7,5,2].includes(n)?.092:.053;
       oval(blink,ink,f*.223,.011,ez,.063,n===7?.115:.091,.049);
       dot(blink,cream,f*.205,.056,ez+.041,.027,.032,.016);
       oval(head,pink,f*.379,-.098,.389,.077,.039,.037);
       if(n===0||n===1)for(let i=0;i<2;i++)rod(head,ink,.009,[f*.25,-.169-i*.046,.468],[f*.579,-.134-i*.114,.313])
    }
    if(n===7){
       for(let f of [-1,1]){
         ring(head,0xfee081,f*.223,.063,.489,.186,.195,.225);
         oval(head,0x493b71,.307*f,.359,.141,.259,.084,.157,0,0,.48*f)
       }
       star(head,gold,.443,.494,.301,.145);
       fan(head,golden,[0,-.138,.639],[[0,-.031,.525],[.101,-.109,.527],[0,-.239,.543],[-.104,-.11,.524]])
    }else{
       dot(head,n===6?pink:ink,0,-.104,.524,.09,.056,.046);
       for(const f of [-1,1])stroke(head,ink,.014,[0,-.141,.522],[f*.061,-.209,.536],[f*.133,-.183,.506])
    }
    if(n===1||n===3||n===5){
       oval(head,n===1?cream:coat,0,.446,0,.481,.15,.443);
       plate(head,ink,0,.412,0,.492,.068,.456);
       oval(head,n===3?0xfaa53f:coat,0,.39,.327,.413,.043,.247);
       b(head,gold,0,.477,.424,.115,.115,.04,0,0,Math.PI*.25)
    }else if(n===4){
       oval(head,gold,0,.575,0,.188,.153,.184);
       dot(head,0x43a748,.101,.733,0,.112,.043,.045,0,0,.51);
    }else if(n===2){
       for(let j=-2;j<=2;j++)oval(head,cream,j*.149,.45+.04*Math.cos(j),.102,.153,.147,.173)
    }else if(n===6||n===0){
       flower(head,-.394,.337,.305,.187,n===6?0xf74987:0xffb537,milk);
       if(n===0)for(const f of [-1,0,1])oval(head,0xbd6338,.126*f,.321,.331,.041,.117,.047)
    }
    // 肩包上的回信，接到之后会举出一面星星手旗。
    const flag=node(paw,0,.052,.087);
    rod(flag,ink,.025,[0,0,0],[0,.582,0]);b(flag,coat,.176,.415,0,.365,.275,.037);star(flag,0xffed8a,.171,.403,.043,.106);
    oval(plinth,0x262538,0,.005,.016,.492,.014,.265);
    b(torso,0x9e3a23,.162,.535,.396,.163,.031,.02);
    b(torso,0xc18040,.143,.478,.396,.132,.019,.019);
    b(torso,0xe39956,-.179,.324,.497,.289,.026,.038,0,.175,.14);
    a.finish();warm(s);
    group.visible=false;scene.add(group);return cache[n]={group,plinth,torso,head,blink,sleeve,paw,flag,rest}
 }
 function letter(){
   if(box)return box;
   const s={},a=guestArt.kit(s),{oval,box:b,rod,star,plate}=a;
   const paper=node(root),face=node(paper);
   b(face,0xf48926,0,0,0,.994,.654,.069);b(face,0xffedb4,0,0,.033,.909,.578,.034);
   for(const f of [-1,1]){
     rod(face,0xc4452f,.022,[.452*f,.265,.056],[0,-.06,.068]);
     rod(face,0xe69b57,.018,[.451*f,-.284,.055],[.137*f,-.026,.061]);
     for(let i=0;i<5;i++)b(face,i%2?0x2a6991:0xda4931,i*.16-.321,.294*f,.052,.101,.034,.014,0,0,.28*f);
     const wing=node(face,f*.431,.021,0);for(let j=0;j<3;j++)oval(wing,cream,f*(.167-.018*j),.071-j*.074,0,.233-.038*j,.063,.059,0,0,f*(.62-.282*j));
   }
   plate(face,0xda3e39,0,-.044,.064,.119,.053,.119,Math.PI/2);star(face,0xffcf47,0,-.042,.098,.081);
   a.finish();warm(s);
   paper.visible=false;box={paper,face};return box
 }
 function reach(){return hands.find(h=>h?.postal)}
 const safe=()=>seat>0&&!outfit.heldKit()&&!G.gate&&!G.act&&!G.invite&&!G.supply?.open&&!G.edge.level&&!G.fall&&!crew.some(c=>c.air||c.loose);
 const posted=n=>!!((meta.folk||0)&1<<n);
 function near(v){return v.stops.find(q=>Math.abs(q.s-G.s)<54)}
 function reset(){
    if(cur)cur.group.visible=false;
    if(box)box.paper.visible=false;
    if(fly)fly.dead=true;
    cur=fly=seen=null
 }
 function place(s){
    if(cur&&seen===s)return;
    reset();if(!s)return;
    seen=s;cur=portrait(s.id);
    const p=road.pose(s.s-1.418),u=(s.cliff?3.76:5.035)+.49;
    cur.group.position.set(p.x+u*Math.cos(p.yaw),.115,p.z-u*Math.sin(p.yaw));
    cur.group.rotation.y=p.yaw;cur.group.visible=true;
    fly={kind:'postcard',p:V(),v:V(),dead:false,h:.324,r:.47,stage:0,stop:s,far:0,
        last:t,focus:0,air:false,seen:false};letter();
 }
 function approach(s){
    const d=s.s-G.s,ext=Math.abs(d);
    if(!s.card&&G.horn>.08&&ext<33&&!(s.called>t)){
      s.called=t+7;s.driver=names[0];audio('click')
    }
    const quick=s.called>t,range=quick?23:14;
    const n=clamp((range-ext)/(quick?7:4.4),0,1);
    const x=(s.cliff?4.25:5.51)-G.x-.4;
    const yquick=quick?1.7:1.35;
    const side=x+(Math.max(1.41,x-(quick?2.47:1.43))-x)*n;
    const plan=V(side+.119*Math.sin(3.17*t),1.084+(yquick-1.084)*n+.155*Math.sin(t*3.68),1.396-d+clamp(d,-17.5,16.5)*n);
    plan.applyAxisAngle(Y,-G.ang);return plan
 }
 function available(){
    return fly&&!fly.dead&&!seen.card&&Math.abs(seen.s-G.s)<(seen.called>t?23:14)&&safe()&&fly.p.distanceTo(eye())<7.5
 }
 function key(code){
   if(code!=='F3'||!G.travel)return false;
   if(!fly||seen?.card||Math.abs(seen.s-G.s)>26){note('驶近站台右边，找站长的飞信',1.51);return true}
   if(!seat){note('先停稳，切到 4 号按 F3 看右边',1.89);return true}
   if(!available()){note('空出手，靠近站台或让司机鸣笛',1.44);return true}
   fly.focus=t+1.66;aimAt(fly.p);return true
 }
 function grip(i){
    if(!available()||hands[i]||reach()||autoGrab)return false;
    const r=fly.p.clone().sub(eye()),len=r.length(),ax=r.dot(dir());
    if(ax<.09||r.addScaledVector(dir(),-ax).length()>.5+len*.058)return false;
    hands[i]={o:fly,len,init:len,age:0,dist:len,reach:clamp(.068+len*.022,.091,.197),postal:true,seat,actor:names[seat]};
    G.held=true;fly.stage=1;fly.v.set(0,0,0);fly.focus=0;audio('grab');return true
 }
 function drop(i){
    if(!hands[i]?.postal)return false;
    hands[i]=null;
    if(fly&&!fly.dead){fly.stage=0;fly.focus=0;audio('release')}
    return true
 }
 function land(q,hand,i){
    const o=fly;
    const help=q.called>t?q.driver:'';
    q.card={who:hand.actor,assist:help,tip:help?9:6};
    o.stage=2;o.stored=t;o.dead=true;hands[i]=null;
    event((help?help+'鸣笛，':'')+hand.actor+'收下了'+info(q.id)[0]+'的手信 +¥'+q.card.tip,hand.seat);
    audio('receive');note('收到'+info(q.id)[0]+'的手信　·　F2 点'+q.name+'读信',2.4)
 }
 function step(v,dt){
   const q=near(v);place(q);if(!q)return;
   const o=fly;if(!o||q.card)return;
   const dest=approach(q),h=reach(),idx=hands.indexOf(h);
   if(!o.seen){o.p.copy(dest);o.seen=true}
   if(!h||h.o!==o){
      o.stage=0;o.v.set(0,0,0);
      o.p.lerp(dest,1-Math.exp(-dt*18));
      if(o.focus>t&&available())aimAt(o.p);
      return
   }
   if(!safe()||h.seat!==seat||Math.abs(q.s-G.s)>32){drop(idx);return}
   if(h.age<h.reach){o.p.lerp(dest,1-Math.exp(-dt*18));return}
   // 短暂助拉，必须自己向下收轮。贴身以后仍要将信从站长手里拉下来。
   o.stage=1;
   const eyePos=eye(),goal=eyePos.clone().addScaledVector(dir(),Math.max(.54,h.len-.14));
   o.v.addScaledVector(goal.clone().sub(o.p),dt*131);
   o.v.y-=.646*dt;o.v.x+=Math.max(-6,Math.min(6,G.ax||0))*dt*.46;
   o.v.multiplyScalar(Math.exp(-dt*13.62));o.p.addScaledVector(o.v,dt);
   h.dist=o.p.distanceTo(eyePos);
   if(h.dist<1.255&&h.len<=1.18&&h.reeled){
     land(q,h,idx)
   }
 }
 function view(v){
    const s=near(v);place(s);if(!s||!cur)return;
    const d=s.s-G.s,o=fly,{group,plinth,head,torso,sleeve,blink,paw,flag,rest}=cur;
    const x=(s.cliff?4.25:5.51)-G.x;
    const friendly=s.called>t||s.card;
    plinth.rotation.y=Math.atan2(-x,Math.min(12,Math.max(-10,d-1.411)));
    const k=clamp((38-Math.abs(d))/16,0,1),bob=Math.sin(t*(friendly?9:4.5)+s.id);
    torso.position.y=.286+.037*bob+.088*(friendly?1:0)*Math.max(0,bob);
    torso.rotation.z=.055*bob;head.rotation.z=-.089*bob-.116;head.rotation.x=-.12+.089*Math.cos(t*3.24);
    sleeve.rotation.z=-.382+(friendly?.94:.69)*Math.sin(t*(friendly?10:5.79))*k-1.37*(1-k);
    sleeve.rotation.x=.48+.44*Math.cos(t*2.418);rest.rotation.x=2.61-.18*bob;
    blink.scale.y=Math.cos(t*2.714+s.id)>.986?.09:1;flag.visible=!!s.card;
    if(G.bazaar?.q){const w=G.bazaar.street(crew[G.bazaar.player].p);plinth.rotation.y=Math.atan2(w.x-(s.cliff?4.25:5.525),w.z-1.418);box.paper.visible=false;return}
    const hide=!o.seen||!!s.card&&!(o.stored>t-.48)||Math.abs(d)>(s.called>t?25:16)&&!o.stage;
    const {paper,face}=box;paper.visible=!hide;
    if(hide)return;
    paper.position.copy(o.p);paper.lookAt(root.localToWorld(eye().clone()));
    face.rotation.z=.087*Math.sin(t*4)+clamp(o.v.x*.052,-.44,.44);
    face.rotation.y=.085*Math.sin(t*4.899);
    const z=o.stage===2?clamp(1-(t-o.stored)*2.092,0,1):o.stage?.674:.84;
    if(o.stage===2){paper.position.y+=1.39*(1-z);face.rotation.z+=4.81*(1-z)}
    paper.scale.setScalar(z)
 }
 function hint(){
    if(!seen||!fly||G.act||seen.card||Math.abs(seen.s-G.s)>26)return '';
    const h=reach(),ready=available();
    if(!seat&&!duo)return '<div><b>'+info(seen.id)[0]+'的手信</b> O 鸣笛　·　停稳切 4 收信</div>';
    if(h)return '<div><b>抓到手信</b> 按住鼠标，下滚收回　'+h.len.toFixed(1)+' m</div>';
    if(!safe())return '';
    return '<div><b>'+info(seen.id)[0]+'的手信</b> '+(ready?'F3 瞄信　按住鼠标下滚':'靠近右侧，司机 O 鸣笛招手')+'</div>'
 }
 function settle(v,rows){
    let gain=0;
    for(const q of v.stops)if(q.card){
      const c=q.card;
      if(!trial&&!practice)meta.folk=(meta.folk||0)|1<<q.id;
      gain+=c.tip;rows.push(c.who+'接到'+info(q.id)[0]+'的信 +¥'+c.tip)
    }
    return gain
 }
 function line(id,got){
    const [name,short,long]=info(id);
    return (got||posted(id))?'「'+name+'的手信」'+long:'「'+name+'」'+short
 }
 function count(){return entries.reduce((a,q,i)=>a+Number(posted(i)),0)}
 function portraitPose(undo){
    if(!cur)return;const p=cur.plinth,r=p.rotation.y;p.rotation.y=-PI/2;undo.push(()=>p.rotation.y=r)
 }
 return {info,portraitPose,reset,key,grip,drop,step,view,hint,line,settle,posted,count}
})();
