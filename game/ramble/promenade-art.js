// 站前街的灯、工具摊、收货筐、招呼锣与自助照相架。街景沿用公路的坐标，车尾黄线跟车。
const promenadeArt=(()=>{
 const T=THREE,cream=0xffefc2,copper=0xec8b3d,brass=0xffcb5a,wood=0x944735,tea=0x552e38,indigo=0x23304b,coral=0xe34a3a,mint=0x4be3c3;
 const html=c=>'#'+c.toString(16).padStart(6,'0');
 const palette=[0xc93f29,0x0e9ba4,0x415cb3,0xb95244,0x16897e,0x687432,0xc7436a,0x6341a0];
 const flat=new T.PlaneGeometry(1,1);
 const bellShape=(a,p,x,y,z,r,col)=>{
   a.oval(p,col,x,y,z,r,r*1.18,r);a.plate(p,0xffbe63,x,y,z,r*1.018,r*.16,r*1.018);
   for(const d of [-1,1])a.plate(p,tea,x,y+r*1.092*d,z,r*.511,r*.24,r*.511);
   a.rod(p,0xffb751,.017,[x,y-r*1.17,z],[x,y-r*1.929,z])
 };
 function shape(s,parent,fn,f=.521){
    const p=features.craft(fn,f);parent.add(p);s.art.bakes.push(p);return p
 }
 function sign(s,parent,x,y,z,w,h,yaw=-PI/2){
    const canvas=document.createElement('canvas');canvas.width=Math.round(clamp(w/h*144,210,1040));canvas.height=144;
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    const mesh=new T.Mesh(flat,new T.MeshBasicMaterial({map:texture,transparent:true,side:T.DoubleSide,alphaTest:.11,depthWrite:true,toneMapped:false}));
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;mesh.scale.set(w,h,1);parent.add(mesh);s.art.signs.push(mesh);
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    function text(main,minor='',bg='#162436',fg='#fff2c5',accent='#ffbb57'){
       const id=[main,minor,bg,fg,accent].join('|');if(mesh.userData.text===id)return;mesh.userData.text=id;
       const rect=(x,y,w,h,r,c)=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill()};
       ctx.clearRect(0,0,W,H);rect(1,1,W-2,H-2,17,'#392839');rect(4,4,W-8,H-8,13,accent);rect(8,8,W-16,H-16,10,bg);
       ctx.textAlign='center';ctx.textBaseline='middle';
       function emit(str,size,col,cy){
          ctx.font='900 '+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';ctx.fillStyle=col;
          ctx.fillText(str,W/2,cy,W-49)
       }
       const separated=main.split('｜');
       if(separated.length>1){
          const cost=separated[1],width=Math.min(W*.34,50+cost.length*28);
          rect(W-width-12,14,width,H-28,10,accent);ctx.font='900 48px "Microsoft YaHei",sans-serif';ctx.fillStyle=bg;ctx.fillText(cost,W-width/2-12,75,width-9);
          ctx.fillStyle=fg;ctx.font='900 49px "Microsoft YaHei",sans-serif';ctx.fillText(separated[0],(W-width)/2,minor?49:73,W-width-38);
          if(minor){ctx.font='700 32px "Microsoft YaHei",sans-serif';ctx.fillStyle=accent;ctx.fillText(minor,(W-width)/2,102,W-width-45)}
       }else{
          emit(main,minor?60:73,fg,minor?52:74);if(minor)emit(minor,32,accent,106)
       }
       for(const x of [15,W-15]){ctx.beginPath();ctx.arc(x,72,3.2,0,2*PI);ctx.fillStyle=accent;ctx.fill()}
       texture.needsUpdate=true
    }
    return {mesh,text}
 }
 function prices(s){
    const a=s.art;if(!a)return;
    for(const sku of Object.values(s.stock)){
       const i=sku.i,l=a.cards[i];if(!l)continue;
       const reserved=warehouse.reserved(s,i),ready=!stand.remaining(s,i)||i===11&&s.q.accepted||warehouse.owned(s,i);
       if(ready){l.text(sku.name,reserved?'车尾已装':i===11&&s.q.accepted?'已接单':warehouse.owned(s,i)?'已配备':'已售完','#304350','#e8e9c9','#83d7c5');continue}
       if(i===11){l.text(sku.name+'｜免费','顺路委托　·　F 找','#0b534e','#fffbdb','#9cffe3');continue}
       const detail=sku.premium?'特产 · 交货加 ¥'+sku.premium:i>=6?'随车道具':'交货 ¥'+payout(i)+(sku.discount?' · 特价':'');
       l.text(sku.name+'｜¥'+sku.cost,detail,sku.premium?'#8a3526':i>=6?'#183956':'#28273a','#fff9db',sku.premium?'#ffdc78':i>=6?'#8ae5ff':'#ffca61')
    }
    a.delivery.text('车 尾 装 货 区','把货放进黄线内　·　Q 松手','#262942','#ffda73','#fff3c3')
 }
 function stock(s){
    const a=s.art,p=a.street,w=s.edge,hue=palette[s.q.id];
    shape(s,p,(k,v)=>{
       const x=w+1.296,z=4.049;
       k.box(v,tea,x,.548,z,1.158,.676,3.171);
       k.box(v,hue,x-.067,.675,z,1.067,.501,3.073);
       k.box(v,wood,x,.923,z,1.289,.12,3.319);
       k.box(v,brass,x-.64,.958,z,.05,.046,3.29);
       for(const d of [-1,1]){
          const zz=z+d*1.465;
          k.box(v,tea,x+.32,1.657,zz,.087,2.56,.089);
          k.rod(v,brass,.039,[x+.292,1.967,zz],[x-.628,2.39,zz]);
          k.plate(v,indigo,x-.452,.335,zz,.241,.091,.241,0,0,PI/2);
          k.plate(v,brass,x-.523,.335,zz,.118,.086,.118,0,0,PI/2);
          bellShape(k,v,x-.68,1.893,zz,.122,d===1?coral:mint);
          k.rod(v,brass,.019,[x-.68,2.35,zz],[x-.68,2.023,zz])
       }
       for(let i=-4;i<=4;i++){
          k.box(v,i%2?cream:hue,x+.033,2.532,z+i*.383,1.78,.114,.384,0,0,.219);
          k.box(v,i%2?cream:hue,x-.84,2.239,z+i*.383,.076,.216,.382);
          k.oval(v,i%2?cream:hue,x-.847,2.143,z+i*.383,.041,.104,.188)
       }
       k.box(v,tea,x-.774,2.554,z,.096,.442,1.82);
       for(let j=-5;j<=5;j++){
          const xx=w+.846,zz=-.65+j*.606;
          k.dot(v,0xffdb83,xx,2.443,zz,.036,.049,.038);
          k.rod(v,0x743f29,.009,[xx,2.634,zz],[xx,2.449,zz])
       }
       // 摊前小瓷盘，空位保留底座。
       for(const sku of Object.values(s.stock)){
          const z=sku.z,r=sku.i>=6&&sku.i<11?.282:.334;
          k.plate(v,0x4f2731,sku.x,sku.h+.004,z,r,.014,r);
          k.plate(v,sku.i===11?mint:sku.premium?brass:0xc7905e,sku.x,sku.h+.011,z,r*.89,.009,r*.89)
       }
    });
    sign(s,p,w+.428,2.567,4.049,1.785,.411).text('随 车 小 铺','','#133654','#ffedbf','#6feacb');
    for(const item of Object.values(s.stock)){
       const kit=item.type==='kit';
       a.cards[item.i]=sign(s,p,w+(kit?.633:1.046),kit?.695:.756,item.z,kit?.946:1.231,kit?.352:.368)
    }
    a.delivery=sign(s,root,0,-.997,4.14,2.48,.68,0);
    a.delivery.mesh.rotation.x=-PI/2;
    shape(s,root,(k,v)=>{
       const gold=0xffc84c;
       k.box(v,indigo,0,-1.027,4.023,3.196,.018,2.58);
       for(const d of [-1,1]){
           k.box(v,gold,1.527*d,-1.012,4.034,.102,.019,2.456);
           k.box(v,gold,0,-1.012,4.021+d*1.202,3.089,.019,.087);
           for(let j=0;j<6;j++)k.box(v,gold,-1.311+j*.502,-1.009,4.033+d*.919,.153,.021,.271,0,.412,0);
           for(let j=0;j<3;j++)k.rod(v,cream,.022,[d*.273,-1.002,3.713-j*.177],[0,-1.002,3.599-j*.177])
       }
    },.916);
    a.tailTag=sign(s,root,0,.712,3.039,1.971,.482,0);a.tailTag.text('放 这 里','车尾黄线　·　Q 松手','#533929','#ffe779','#f3cc88')
 }


 function game(s){
   const f=s.q.fair,A=s.art,x=s.edge+1.073,z=-5.625;
   const base=features.part(A.street,x,0,z);
   shape(s,base,(k,p)=>{
      k.box(p,tea,.17,.436,0,1.061,.689,2.087);
      k.box(p,wood,.107,.756,0,1.357,.092,2.213);
      k.box(p,brass,-.546,.735,0,.042,.068,2.207);
      for(const d of [-1,1]){
        k.box(p,tea,.474,1.307,d, .097,2.519,.083);
        k.oval(p,brass,.474,2.617,d,.076,.099,.077);
        bellShape(k,p,.423,1.854,d,.119,d===1?mint:coral)
      }
      k.box(p,tea,.47,2.337,0,.166,.557,2.103);
      k.box(p,0xaf4138,.45,2.653,0,.46,.102,2.298);
      if(f.kind==='spark'){
         for(let i=0;i<2;i++){
           const zz=i===0?-.51:.51,c=f.colors[i];
           k.box(p,indigo,.18,1.167,zz,.633,.753,.92);
           k.box(p,c,-.153,1.167,zz,.056,.624,.82);
           if(i===0){
              k.box(p,cream,-.188,1.167,zz,.055,.393,.133);
              k.box(p,cream,-.189,1.167,zz,.054,.119,.368)
           }else k.ring(p,cream,-.208,1.167,zz,.196,.196,.187,0,PI/2);
           k.plate(p,tea,.18,1.563,zz,.174,.068,.174)
         }
      }else if(f.kind==='post'){
        k.box(p,0x18766a,.205,1.217,0,.66,.819,1.591);
        k.box(p,0x175a54,.135,1.625,0,.816,.086,1.682);
        k.box(p,cream,-.141,1.328,0,.045,.327,1.231);
        k.box(p,indigo,-.163,1.344,0,.044,.213,1.157);
        k.box(p,copper,-.219,1.198,0,.192,.041,1.192);
        k.box(p,cream,-.131,.952,0,.024,.081,.272)
      }else if(f.kind==='duck'){
        k.box(p,0x2987ab,0,.833,0,.997,.061,1.968);
        for(let j=-5;j<=5;j++)k.box(p,j%2?coral:0xed643e,-.504,.978,.186*j,.081,j%2?.38:.319,.144);
        k.box(p,0xffb64b,-.542,.992,0,.069,.079,2.047);
        for(const d of [-1,1])k.box(p,coral,0,.987,d*.981,1.037,.328,.085)
      }else if(f.kind==='melon'){
        for(let j=-6;j<=6;j++)k.box(p,j%2?0xc17a36:0xdd9952,-.436,.926,.159*j,.062,.251,.145);
        for(const d of [-1,1])k.box(p,brass,0,.934,d*.999,.93,.264,.071);
        k.box(p,0x348858,-.473,.933,0,.061,.069,2.041)
      }else k.box(p,indigo,-.117,.833,0,.134,.062,2.113)
   });
   A.eventBanner=sign(s,base,.359,2.332,0,2.083,.541);
   A.bin=sign(s,base,-.397,.489,0,1.788,.359);
   if(f.kind==='bun'){
     A.steamer=shape(s,base,(k,p)=>{
        k.plate(p,wood,0,.893,0,.411,.078,.411);
        k.plate(p,0xd69546,0,1.012,0,.389,.168,.389);
        k.plate(p,indigo,0,1.098,0,.346,.014,.346);
        k.ring(p,brass,0,1.107,0,.39,.201,.39,PI/2)
     })
   }
   A.fairModels=s.sceneEvent.pieces.map((piece,i)=>{
      const holder=features.make(f.kind,i,piece.col);A.bakes.push(holder);
      const parent=A.steamer||base;parent.add(holder);
      const scale=f.kind==='post'?.48:f.kind==='spark'?.61:f.kind==='bun'?.683:.78;
      holder.scale.setScalar(scale);holder.rotation.y=PI/2;
      const y=({spark:1.74,post:1.772,duck:1.102,melon:1.041,bun:1.19})[f.kind];
      const z=(i-(f.labels.length-1)*.5)*(f.kind==='bun'?.35:f.kind==='spark'?1.02:f.kind==='melon'?.55:.756);
      holder.position.set(.042,y,z);holder.visible=false;
      return holder
   });
   // 细灯绳。接好电池或双人接锣会点亮一整排彩灯。
   const lights=[];
   for(let i=0;i<=26;i++){
     const z=-8.85+i*.632,x=s.edge+.139+.158*Math.sin(i*.375),y=3.86-.746*Math.abs(Math.sin(i*PI/13));
     lights.push([x,y,z])
   }
   shape(s,A.street,(k,p)=>{k.stroke(p,tea,.012,...lights);for(const [x,y,z] of lights)k.rod(p,tea,.021,[x,y,z],[x,y-.097,z])});
   A.strand=shape(s,A.street,(k,p)=>{
     lights.forEach(([x,y,z],j)=>{const col=[0xffba58,0xff6c62,0x5be6d8,0xfff8c3,0xc69bff][j%5];k.oval(p,col,x,y-.14,z,.058,.085,.058)})
   },1.154)
 }
 function play(s){
    const a=s.art,w=s.edge,p=a.street;
    const gx=w+.945,gz=-7.538,cx=w+.638,cz=6.589;
    s.gong=s.local(gx,1.394,gz);s.photo=s.local(cx-.168,1.42,cz);
    s.peopleBlock.push({x:gx,z:gz,rx:.252,rz:.878},{x:cx,z:cz,rx:.32,rz:.416});
    shape(s,p,(k,v)=>{
       for(const d of [-1,1]){
         const zz=gz+d*.678;
         k.box(v,tea,gx,1.222,zz,.134,2.339,.132);
         k.box(v,wood,gx,.183,zz,.85,.147,.175);
         k.box(v,brass,gx,2.09,zz,.145,.113,.139);
         k.rod(v,coral,.018,[gx,2.08,gz+d*.356],[gx,1.762,gz+d*.255]);
         k.plate(v,brass,gx,2.441,zz,.08,.126,.08)
       }
       k.box(v,coral,gx,2.27,gz,.176,.262,1.754);
       k.rod(v,tea,.038,[gx-.204,.456,gz+.612],[gx-.204,1.212,gz+.714]);
       k.oval(v,coral,gx-.204,1.287,gz+.714,.081,.114,.084);
       // 定时照相机、三脚架与取景框。
       for(let j=0;j<3;j++){
         const u=j*2*PI/3;
         k.rod(v,0xe2ae62,.037,[cx,1.216,cz],[cx+.231*Math.cos(u),.139,cz+.359*Math.sin(u)])
       }
       k.box(v,indigo,cx,1.431,cz,.393,.489,.727);
       k.box(v,mint,cx-.02,1.428,cz,.39,.33,.733);
       k.box(v,indigo,cx-.037,1.695,cz,.29,.164,.324);
       k.box(v,cream,cx-.188,1.706,cz,.067,.118,.268);
       k.plate(v,indigo,cx-.23,1.42,cz,.163,.182,.163,0,0,PI/2);
       k.plate(v,0x71bdcc,cx-.339,1.42,cz,.117,.057,.117,0,0,PI/2);
       k.plate(v,0x123747,cx-.38,1.42,cz,.088,.042,.088,0,0,PI/2);
       k.dot(v,cream,cx-.41,1.459,cz-.028,.012,.025,.026);
       k.plate(v,coral,cx-.075,1.703,cz+.253,.057,.077,.057)
    });
    a.gong=shape(s,p,(k,v)=>{
       k.plate(v,tea,0,0,0,.533,.086,.533,0,0,PI/2);
       k.plate(v,0xe99735,-.046,0,0,.496,.048,.496,0,0,PI/2);
       k.ring(v,0xffdf87,-.081,0,0,.422,.422,.407,0,PI/2);
       k.oval(v,0xffbd45,-.089,0,0,.083,.172,.172);
       for(let i=0;i<12;i++)k.dot(v,0xfdf2c1,-.083,.31*Math.sin(i*PI/6),.31*Math.cos(i*PI/6),.019,.024,.024)
    },.746);
    a.gong.position.set(gx,1.394,gz);
    sign(s,p,gx-.104,2.281,gz,1.698,.397).text('开 市 锣　E','','#73172b','#fff1b6','#fdb66d');
    sign(s,p,cx-.249,.863,cz,1.128,.399).text('合影　E','五 人 纪 念 照','#175e68','#ffefbb','#96fff2');
    a.master=sign(s,p,w+.432,2.204,1.418,1.314,.366);
    a.master.text(stationfolk.info(s.q.id)[0]+'  ·  E',s.q.card?'手信已收':'来收手信','#13344b','#fff5da','#89f6d9')
 }


 function mount(s){
   const a=s.art={street:features.part(root),bakes:[],signs:[],cards:{},sparks:[],pops:[],state:-1};
   a.street.position.copy(s.local(0,0,0));a.street.rotation.y=-s.angle;
   stock(s);game(s);play(s);lanterns.mount(s,shape,sign,bellShape);prices(s);
   a.paper=new T.BoxGeometry(.057,.105,.021);
   a.colors=[0xffca53,0xff7051,0x91f8e6,0xfff5c9,0xff9dde].map(color=>new T.MeshBasicMaterial({color}));
   for(let j=0;j<63;j++){
      const bit=new T.Mesh(a.paper,a.colors[j%a.colors.length]);root.add(bit);bit.visible=false;a.sparks.push(bit)
   }
 }
 function celebrate(s,pos,big){
   const a=s.art;if(!a)return;
   if(big)a.party=t+6.281;
   const n=big?63:22;
   for(let j=0;j<n;j++){
      const bit=a.sparks[j],angle=2*PI*Math.random(),speed=(big?3.752:1.874)*Math.random();
      bit.position.copy(pos);bit.visible=true;
      bit.userData={v:V(speed*Math.sin(angle),2+Math.random()*(big?4.201:2.279),speed*Math.cos(angle)),end:t+1.34+Math.random()*.69};
      bit.rotation.set(angle,.74*angle,angle*3.721)
   }
 }
 function ring(s,collab){audio(collab?'streetEcho':'streetGong');celebrate(s,s.gong,false)}
 function shutter(s,id){
   if(s.shot||s.photoUntil>t+3.122)return;
   s.shot={id,at:t+1.435};
   for(const c of crew)c.snicker=t+1.9;
   warehouse.say(s,'靠近一点，跟着我喊……　茄子！',1.448);audio('click')
 }
 function step(s,dt){
   for(const b of s.art.sparks)if(b.visible){
      const v=b.userData.v;v.y-=dt*7.863;b.position.addScaledVector(v,dt);b.rotation.x+=dt*8.169;b.rotation.z+=dt*5.317;
      if(b.position.y<-.974||b.userData.end<t)b.visible=false
   }
 }
 function view(s){
   const a=s.art,f=s.q.fair;
   stationfolk.view(G.travel);
   if(a.state!==f.mask){
      a.state=f.mask;
      a.eventBanner.text(f.name,f.award?'已完成 · 签收 +¥'+f.award:'站前小事　·　F4 找目标','#27233d','#fff0b9','#f9ad50');
      a.bin.text(f.award?'多谢帮忙！':f.place+'  '+streetGames.count(f)+' / '+f.labels.length,'','#6b3031','#fff3c8','#fff088');
      a.fairModels.forEach((m,i)=>m.visible=streetGames.finished(f,i))
   }
   if(a.steamer)a.steamer.position.z=.589*Math.sin(t*1.55);
   a.master.text(stationfolk.info(s.q.id)[0]+'  ·  E',s.q.card?'聊两句':'来收手信','#13344b','#fff5da','#89f6d9');
   a.master.mesh.position.y=2.144+.041*Math.sin(2.21*t)+(s.exclaim>t?.098:0);
   a.gong.rotation.z=s.chime?.373*Math.sin(34.8*(t-s.chime))*Math.exp(-3.12*(t-s.chime)):0;
   a.strand.visible=f.kind!=='spark'||!!f.award||a.party>t;
   a.strand.position.y=a.party>t?.073*Math.sin(t*12):0;
   a.strand.rotation.x=a.party>t?.019*Math.cos(t*12):0;
   a.tailTag.mesh.visible=warehouse.all(s).some(h=>h?.o&&!h.o.task&&h.o.kind!=='crew');
   if(s.shot&&t>=s.shot.at){
      const {id}=s.shot;s.shot=null;
      try{
         const photo=rideAlbum.streetShot(s,id);s.photoSrc=photo.src;s.photoUntil=t+4.282;s.photographer=id;
         warehouse.say(s,'五人合影已冲洗　·　Tab 对账时可看相册',3.142);
         audio('shutter');celebrate(s,s.photo,true);
         G.log.push({who:id,t,station:true,msg:names[id]+'按下快门，全车合影一张'})
      }catch(e){console.warn('站前合影',e);warehouse.say(s,'镜头晃了一下，再按 E 拍照')}
   }
 }
 function clear(s){
    const a=s.art;if(!a)return;
    for(const p of a.bakes)features.dispose(p);
    for(const m of a.signs){m.material.map.dispose();m.material.dispose();m.removeFromParent()}
    for(const part of a.sparks)part.removeFromParent();
    a.paper.dispose();for(const m of a.colors)m.dispose();a.street.removeFromParent();s.art=null
 }
 return {mount,prices,view,step,clear,celebrate,ring,shutter}
})();

