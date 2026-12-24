// 合灯巷。踩板只认角色双脚的位置，换人后留在板上；把搭档拖走也会断开。
const lanterns=(()=>{
 const W=warehouse,X=[4.957,1.58],Z=[13.61,15.97,18.33],C=[0x20889c,0xc74838],T=['山','海'],icons=['星星','小鱼','桃子'];
 const paint=[0xffc133,0x5ce3f1,0xff867d],cardinal=['#ffd659','#85f1ff','#ffb3a5'];
 const wood=0x793e32,cream=0xffe9ad,ink=0x192f50,gold=0xffb64c;
 const facing=V(0,1,0);
 function prepare(s){
    let k=(s.q.fair.seed+7621*s.q.id)>>>0;
    const draw=n=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return (k>>>10)%n};
    const pack=()=>{let a=[0,1,2];for(let j=2;j>0;j--){const i=draw(j+1);[a[i],a[j]]=[a[j],a[i]]}return a};
    const codes=[draw(3),draw(3)],letters=[pack(),pack()];
    if(codes[0]===codes[1])codes[1]=(codes[0]+1+draw(2))%3;
    const record=s.q.lights??={codes,letters,award:0,team:''};
    return s.festival={record,pads:[],signs:[],flying:[],ready:[null,null],here:{},read:[false,false],standStill:0,launched:-80,miss:'',tags:[],arches:[]}
 }
 function symbol(a,p,num,y){
    const c=paint[num];
    if(num===0)a.star(p,c,0,y,-.033,.42);
    else if(num===1){
       a.oval(p,c,.054,y,-.04,.284,.184,.052);
       a.fan(p,c,[-.245,y,-.04],[[-.421,y-.193,-.035],[-.101,y,-.041],[-.421,y+.193,-.035]]);
       a.oval(p,cream,.148,y+.038,-.091,.064,.068,.013);
       a.oval(p,ink,.157,y+.038,-.104,.039,.041,.01)
    }else{
       for(const d of [-1,1])a.oval(p,c,d*.113,y-.005,-.036,.202,.254,.068,0,0,-d*.34);
       a.oval(p,0x80cc68,.121,y+.254,-.046,.162,.077,.039,0,0,.417);
       a.rod(p,wood,.019,[0,y+.114,-.032],[-.054,y+.293,-.04])
    }
 }
 function mount(s,shape,sign,lantern){
   const a=prepare(s),street=s.art.street,w=s.edge,x=w+3.273,z=19.97;
   const sibling=!!a.record.award;
   s.peopleBlock.push({x,z,rx:3.61,rz:.191});
   // 木制边框、双坡檐、祈愿牌、临街路引。
   shape(s,street,(k,p)=>{
      k.box(p,0x272d4a,x,.129,15.942,6.557,.044,8.212);
      for(let i=0;i<16;i++)k.box(p,i%2?0x564044:0x4a383e,x,.154,12.094+i*.512,6.406,.014,.486);
      for(const d of [-1,1]){
         const xx=x+d*3.215;
         k.box(p,0x943a29,xx,2.028,z,.282,3.785,.291);
         k.box(p,ink,xx,.464,z,.427,.6,.436);
         for(const h of [.761,2.962,3.39])k.box(p,gold,xx,h,z,.322,.094,.329);
         k.box(p,0xdb8058,xx,.19,15.93,.091,.105,8.212);
         for(let j=0;j<=5;j++){
            const sz=12.135+j*1.463;
            k.box(p,j%2?0xf6bf55:0x4ecdcf,xx,.214,sz,.111,.066,.386)
         }
         k.rod(p,gold,.045,[xx,2.39,z],[xx-d*1.078,3.42,z]);
         const tip=x+d*3.856;
         k.rod(p,0x253352,.129,[x,3.941,z],[tip,3.633,z]);
         k.rod(p,0x7ba9a8,.063,[x,4.047,z],[tip,3.709,z]);
         k.rod(p,0x983327,.046,[tip,3.68,z],[tip,2.95,z]);
         lantern(k,p,tip,2.845,z,.294,d===-1?0xff5729:0xffb236)
      }
      for(let n=0;n<2;n++){
         const xx=w+X[n];
         k.box(p,C[n],xx,.18,16.004,2.92,.042,7.845);
         k.box(p,n===0?0x153c52:0x753335,xx,.209,16.01,2.791,.025,7.642);
         k.box(p,wood,xx,1.908,z,2.78,1.26,.184);
         k.box(p,ink,xx,.948,z,2.696,.181,.15);
         for(let j=0;j<5;j++){
            const lx=xx+(j-2)*.449;
            k.rod(p,gold,.011,[lx,1.318,z],[lx,.962,z]);k.box(p,j%2?0xea7466:cream,lx,.757,z,.223,.42,.067);
            k.rod(p,wood,.014,[lx,.856,z-.05],[lx,.696,z-.05])
         }
      }
      for(const h of [3.15,3.422])k.box(p,0xba4932,x,h,z,7.291,.178,.329);
      k.box(p,ink,x,3.209,z-.115,3.182,.72,.228);
      for(const j of [-1,1]){
        const d=w+3.276+2.148*j;
        k.rod(p,cream,.018,[d,3.21,z],[d,2.74,z]);
        lantern(k,p,d,2.693,z,.179,0xe95536)
      }
      // 路引在相机旁，箭头朝向灯巷。
      k.box(p,wood,w+.436,.866,8.018,.074,1.442,.075);
      k.box(p,ink,w+.436,1.443,8.018,.088,.481,1.452);
      k.plate(p,gold,w+.436,1.732,8.018,.071,.081,.071)
   },.69);
   const direction=sign(s,street,w+.361,1.443,8.018,1.427,.482);
   direction.text('合灯巷  →','空手 G　·　两人踩灯','#352d4c','#ffefbe','#ffcb71');
   a.name=sign(s,street,x,3.214,z-.249,3.102,.682,PI);
   a.name.text('合  灯  巷','一人一边　·　互报暗号','#542138','#ffe4ad','#ffeeae');
   for(let n=0;n<2;n++){
      const xx=w+X[n],other=1-n;
      const msg=sign(s,street,xx,1.918,z-.106,2.692,1.136,PI);
      msg.text(T[n]+'台','告诉'+T[other]+'台踩「'+icons[a.record.codes[other]]+'」',n?'#773737':'#15485e','#fff6d4',cardinal[a.record.codes[other]]);
      a.signs.push(msg);
      for(let j=0;j<3;j++){
        const id=a.record.letters[n][j],zz=Z[j],k=a.pads.length;
        const plate=shape(s,street,(g,v)=>{
            g.plate(v,ink,0,0,0,1.039,.088,1.039);
            g.plate(v,0x203048,0,.067,0,.976,.067,.976);
            g.plate(v,paint[id],0,.1,0,.915,.033,.915);
            g.plate(v,ink,0,.113,0,.842,.025,.842);
            const picture=features.part(v,0,.153,0);
            picture.rotation.set(PI/2,PI,0,'YXZ');picture.scale.setScalar(1.52);symbol(g,picture,id,0);
            for(let l=0;l<8;l++){
               const d=PI*l/4;g.dot(v,cream,.959*Math.cos(d),.104,.959*Math.sin(d),.028,.021,.028)
            }
        },.755);
        plate.position.set(xx,.257,zz);
        const ring=shape(s,street,(g,v)=>{
           g.ring(v,paint[id],0,0,0,1.046,1.046,.217,PI/2);
           for(let j=0;j<5;j++){
             const phi=2*PI*j/5;g.oval(v,cream,.96*Math.sin(phi),.205,.96*Math.cos(phi),.037,.134,.037)
           }
        },1.27);
        ring.position.set(xx,.497,zz);ring.visible=sibling;
        a.pads.push({k,id,n,xx,z:zz,plate,ring,pt:s.local(xx,.368,zz),pressed:0})
      }
   }
   for(let i=0;i<10;i++){
      const l=shape(s,street,(g,p)=>{
         const color=[0xfc5222,0xff9439,0xffce61,0xf7685e][i%4];
         g.plate(p,color,0,0,0,.262,.573,.262);
         g.plate(p,0xffeb9f,0,-.221,0,.269,.042,.269);
         for(const d of [-1,1])g.plate(p,0xac532a,0,.284*d,0,.269,.028,.269);
         g.oval(p,0xffcc47,0,-.292,0,.095,.14,.099);g.star(p,0xfff89c,0,0,-.264,.131)
      },1.303);
      l.visible=false;a.flying.push(l)
   }
 }


 function position(s,c){
    const p=s.street(c.p);
    if(p.z<10.788||p.z>21.26||p.x<s.edge-1.401)return null;
    const n=p.x-s.edge>3.257?0:1;
    const pad=s.festival.pads.find(x=>x.n===n&&Math.hypot(x.xx-p.x,x.z-p.z)<1.024);
    return {n,p,pad}
 }
 function floor(s,w){
    if(!s.festival||w.z<11.898||w.z>20.037||w.x<s.edge-.03||w.x>s.edge+6.629)return 0;
    const pad=s.festival.pads.find(x=>Math.hypot(w.x-x.xx,w.z-x.z)<1.043);
    return pad?.23-pad.pressed*.069:.105
 }
 function aim(s,a,turn,manual=false){
    const pos=crew[seat].p,w=s.street(pos),f=s.festival;
    const active=position(s,crew[seat]),held=crew.find(c=>c.stay&&c.i!==seat);
    const dest=duo?Number(seat!==0):held?1-held.stay.n:1;
    const point=w.z<9.32&&w.x<s.edge+1.1?s.local(s.edge-.388,1.186,11.388):active?s.local(s.edge+X[active.n],.91,19.601):s.local(s.edge+X[dest],.628,14.073);
    a.lock=null;a.trace={p:point};a.traceUntil=t+11.71;a.visit='合灯巷';freeView.clearEdge();
    turn(point);a.parade=t+11.71;
    W.say(s,active?'看对面提示　·　山海各一人，踩对站稳一秒':'沿着摊位往前走　·　过照相架后看左边的灯巷',3.43)
 }
 function celebrate(s,ids){
   const f=s.festival,r=f.record;
   r.team=ids.map(i=>names[i]).join('和');f.launched=t;
   if(!r.award){
      r.award=16;G.log.push({who:ids[0],t,msg:r.team+'在合灯巷一起放飞了十盏灯',station:true})
   }
   for(const i of ids){crew[i].snicker=t+3;crew[i].hopAt=t}
   f.name.text('山 海 同 辉',r.team+'　·　合灯成功','#7d2932','#fff7d9','#fbca66');
   W.say(s,r.team+' 放飞十盏花灯！　终点一起领 ¥16',3.68);
   audio('lanternLift');promenadeArt.celebrate(s,s.local(s.edge+3.328,1.84,18.82),true)
 }
 function step(s,dt){
   const f=s.festival,who=[],here={};if(!f)return;
   const record=f.record;
   for(const c of crew){
      const active=promenade.human(s,c.i);
      if(!active&&!c.stay)continue;
      const w=position(s,c);if(active)here[c.i]=w;
      if(w&&w.p.x>s.edge+.11)f.read[w.n]=true;
      if(w?.pad&&!W.taken(s,c)){
         if(!c.stay||c.stay.k!==w.pad.k){c.stay=w.pad;audio(['tileStar','tileFish','tilePeach'][w.pad.id])}
         who[w.n]=c.i;
      }else c.stay=null
   }
   f.here=here;f.ready=who;
   for(const pad of f.pads){
      const on=who[pad.n]!=null&&crew[who[pad.n]].stay===pad;
      pad.pressed=ease(pad.pressed,on?1:0,17,dt);
      pad.plate.position.y=.257-.069*pad.pressed;
      pad.ring.visible=on||t-f.launched<7.03;
      pad.ring.position.y=.42+.08*Math.sin(4.7*t+pad.k);
      pad.ring.rotation.y=t*.875
   }
   for(let i=0;i<f.flying.length;i++){
      const g=f.flying[i],u=t-f.launched-i*.218;
      g.visible=u>0&&u<11.9;if(!g.visible)continue;
      g.scale.setScalar(Math.min(1,u*4.15,(11.9-u)*2.39));
      g.position.set(s.edge+3.23+2.806*Math.sin(i*2.72)+.328*Math.sin(2*u+i),1.896+u*(1.291+.326*Math.sin(i*4.17)),19.154+u*.621+.166*Math.cos(i*3.11));
      g.rotation.set(.125*Math.sin(1.8*u+i),.47*Math.sin(u+i),.18*Math.cos(2.37*u+i))
   }
   if(!duo&&here[s.player]){
     const other=crew.find(c=>c.stay&&!promenade.human(s,c.i));
     const ally=other||(f.ally!=null&&f.ally!==s.player&&f.ally!==s.loader?crew[f.ally]:crew.filter(c=>c.i!==s.player&&c.i!==s.loader).sort((x,y)=>x.p.distanceTo(crew[s.player].p)-y.p.distanceTo(crew[s.player].p))[0]);
     if(ally){
        f.ally=ally.i;
        if(!ally.stay&&!W.taken(s,ally)){
           const w=s.street(ally.p);
           ally.visitAt=t+2.416;ally.base.copy(w.z<10.84?s.local(s.edge-.782,.929,11.866):s.local(s.edge+X[1-here[s.player].n],.925,11.85))
        }
     }
   }
   if(who[0]==null||who[1]==null){f.standStill=0;f.miss='';return}
   const pads=who.map(i=>crew[i].stay),right=pads.map((p,j)=>p.id===record.codes[j]);
   if(right[0]&&right[1]){
      f.standStill+=dt;
      if(f.standStill>=1.036&&!f.played){
         f.played=true;celebrate(s,who)
      }
   }else{
      f.standStill=0;
      const k=pads.map(p=>p.k).join('/');
      if(f.miss!==k&&!f.played){
         f.miss=k;
         const bad=right[0]?1:0,id=who[bad];crew[id].hopAt=t;
         if(!f.next||f.next<t){
           W.say(s,names[id]+' 踩错啦！　让'+T[1-bad]+'台的人再报一下图案',2.17);
           f.next=t+1.32;audio('tileOops')
         }
      }
   }
 }
 function guide(s,id){
    const f=s.festival,ctx=f.here[id],r=f.record;
    if(!ctx)return null;
    const n=ctx.n,sign=ctx.pad?T[n]+'台 · '+icons[ctx.pad.id]:T[n]+'台',at=crew.find(c=>c.i!==id&&c.stay);
    if(f.played)return [r.team,'合灯成功','签收另奖 ¥16　·　C 看车尾'];
    if(f.standStill>0)return [sign,'都踩对了！','站稳 '+Math.min(100,Math.round(f.standStill*96.53))+' %'];
    const detail=duo?'问搭档你要踩什么':!f.read[1-n]?'去'+T[1-n]+'台看自己的图案':'记住了　'+T[n]+'台踩'+icons[r.codes[n]];
    const who=f.ally;
    if(!duo&&ctx.pad&&!at&&who!=null&&who!==id)return [sign,'按 '+(who+1)+' 换到'+names[who]+'，这里会站住',T[1-n]+'台踩「'+icons[r.codes[1-n]]+'」'];
    return [sign,(duo?'告诉搭档　':'')+T[1-n]+'台踩「'+icons[r.codes[1-n]]+'」',detail]
 }
 return {mount,position,floor,step,aim,guide}
})();

