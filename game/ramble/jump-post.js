// 靠站的双响邮包。角色落到箱盖才记节拍，站着、路过、切人均不会代替落脚。
const jumpPost=(()=>{
 const {min,max,hypot,sin,exp}=Math;
 const W=warehouse;
 function mount(s,shape,sign){
   const parent=s.art.street,w=s.edge;
   s.stepPads=[-9.945,0,9.945].map(z=>({x:w+.281,z,rx:.144,rz:.148,top:.875}));
   const post=s.jumpPost={last:null,until:0,boxes:[],beat:0,record:s.q.jumpMark??={solo:false,pair:false}};
   for(let i=0;i<2;i++){
     const x=w+.63,z=-12.16-i*1.985,h=.673+i*.202,skin=i?0x117477:0xc54934,band=i?0x5df4d9:0xffbd5c;
     const b={post:true,id:i,x,z,rx:.682,rz:.703,top:h-.20,base:h,at:-28};
     post.boxes.push(b);s.stepPads.push(b);s.shelves.push({x,z,rx:b.rx,rz:b.rz,top:h-1.1});
     shape(s,parent,(k,p)=>{
       k.box(p,0x25283a,x,.156,z,1.31,.142,1.35);
       k.box(p,skin,x,h*.5+.035,z,1.27,h-.251,1.321);
       for(const a of [-1,1]){
         k.box(p,0x503540,x+a*.584,h*.5+.064,z,.065,h-.17,1.359);
         k.box(p,0xffe4a6,x,h*.5+.044,z+a*.478,1.302,h-.225,.073);
         k.box(p,band,x+a*.459,h*.5+.044,z,.082,h-.227,1.359);
       }
       k.box(p,0x332638,x,h-.142,z,1.346,.085,1.386);
       for(const d of [-1,1]){
         k.box(p,0xffefcf,x-.665,h*.47+.066,z+d*.144,.026,.129,.111);
         k.box(p,0x282940,x-.684,h*.47+.068,z+d*.135,.023,.076,.046);
         k.box(p,0xffedca,x+d*.138,h*.47+.06,z+.686,.104,.123,.021)
       }
       k.box(p,0x302639,x-.679,h*.47-.035,z,.028,.047,.115)
     });
     b.lid=shape(s,parent,(k,p)=>{
       k.box(p,band,0,-.061,0,1.376,.111,1.416);
       k.box(p,skin,0,-.002,0,1.279,.017,1.318);
       for(const d of [-1,1]){
         k.box(p,band,0,.01,d*.576,1.12,.013,.046);
         k.box(p,band,d*.536,.01,0,.047,.013,1.178)
       }
       // 脚印扣在箱盖上，落脚时能看见回弹。
       for(const d of [-1,1]){
          k.oval(p,0xffecc2,-.025,.029,d*.175,.307,.018,.148);
          k.oval(p,0xffecc2,-.239,.029,d*.184,.133,.018,.115);
          for(let j=-1;j<=1;j++)k.oval(p,band,.21-.025*j*j,.027,d*.19+.086*j,.064,.021,.045)
       }
     });
     b.lid.position.set(x,h,z)
   }
   const z=-16.33;
   const panel=post.sign=sign(s,parent,w+.11,2.719,z,2.54,.716,.085);
   panel.text('一 跳 双 响','跳上两箱　·　双人踩同一拍','#18364c','#ffe9b6','#71efd7');
   s.peopleBlock.push({x:w+1.456,z,rx:.068,rz:.078});
   shape(s,parent,(k,p)=>{
      k.box(p,0x34263c,w+1.456,1.671,z,.114,3.17,.133);
      k.box(p,0x392440,w+.138,3.196,z-.049,2.875,.105,.139);
      k.box(p,0x8c4933,w+.138,3.266,z-.049,2.929,.046,.164);
      k.box(p,0xe7934c,w+1.456,.379,z,.211,.58,.213);
      for(const j of [-1,1]){
         k.box(p,0xffd26d,w+.11+j*.886,3.121,z-.09*j,.048,.119,.057);
         k.oval(p,0xffcf57,w+.11+j*1.354,3.332,z-.078*j,.108,.108,.108);
         k.box(p,0x84eed5,w+.603,.136,-13.145+j*1.925,1.05,.024,.044)
      }
      for(let d=0;d<7;d++){
         k.box(p,d%2?0xffc374:0x80dfce,w-.441,.057,-11-d*.66,.094,.031,.296)
      }
   });
   update(s)
 }
 function guide(s){
   const a=bazaar.at(),c=crew[seat],u=s.street(c.p),j=s.jumpPost,k=jumpMotion.state(c);
   const away=u.z>-9.94;
   const next=k?.on?.post?j.boxes[1-k.on.id]:j.boxes[duo&&seat===0?1:0];
   const p=away?s.local(s.edge-1.041,1.12,-11.19):s.local(next.x,next.base+.052,next.z);
   a.lock=null;a.visit='双响邮包';a.trace={p,post:true};a.traceUntil=t+13;a.postGuide=t+16;
   freeView.clearEdge();bazaar.turnTo(p);
   W.say(s,away?'沿路往前，过路桩再按 '+(duo&&seat===0?'Home':'F6')+' 看彩箱':k?.on?.post?'对准另一只箱　·　按住前进，起跳！':duo?'左右各一只箱　·　喊「三二一」一起跳！':'跳上脚印箱　·　落地后跳到另一只',3.12)
 }
 function update(s){
    const j=s.jumpPost,solo=j.record.solo,pair=j.record.pair;
    if(pair)j.sign.text('双 人 合 拍 ！','好默契　·　再来一回','#134449','#fff1b7','#83ffe1');
    else if(solo)j.sign.text('双 响 达 成 ！','也可以两个人同时跳','#813428','#fff4bd','#ffbc69');
    else if(j.last&&t-j.last.at<4)j.sign.text(j.last.id?'叮 ！':'咚 ！','再跳上另一只邮包','#462640','#fff3c5','#f0b757');
    else j.sign.text('一 跳 双 响','跳上两箱　·　双人踩同一拍','#18364c','#ffe9b6','#71efd7')
 }
 function land(s,c,b){
   const j=s.jumpPost,prev=j.last;
   b.at=t;audio(b.id?'postMint':'postRed');
   if(!promenade.human(s,c.i))return;
   const swapped=prev&&prev.id!==b.id,delta=prev?t-prev.at:Infinity;
   const pair=swapped&&prev.who!==c.i&&delta<=.56;
   const solo=swapped&&prev.who===c.i&&delta<=4;
   const fresh=pair?!j.record.pair:solo&&!j.record.solo;
   const p=s.local(b.x,b.base+.173,b.z);
   if(pair||solo){
      const name=pair?names[prev.who]+'和'+names[c.i]:names[c.i];
      const hit=pair?'同拍落箱！只差 '+Math.round(delta*1000)+' 毫秒':'踩响了两只邮包！';
      if(fresh){
         j.record[pair?'pair':'solo']=true;
         G.log.push({who:c.i,t,station:true,msg:name+hit});
      }
      if(j.until<=t||fresh){
         W.say(s,name+hit,2.37);
         for(const friend of crew)friend.snicker=t+2.14;
         promenadeArt.celebrate(s,p,true);audio('postDuo');
         j.until=t+1.57
      }
      j.last=null;
   }else{
      j.last={id:b.id,who:c.i,at:t};
      if(j.until<t)W.say(s,(b.id?'叮！':'咚！')+'　再跳上'+(b.id?'橘色':'青色')+'邮包',1.37)
   }
   update(s)
 }
 function step(s,dt){
    const j=s.jumpPost;if(!j)return;
    if(j.last&&t-j.last.at>=4){j.last=null;update(s)}
    for(const b of j.boxes){
       const age=t-b.at;
       b.lid.position.y=b.base-(age<.41?.076*sin(age*23)*exp(-age*8.33):0)
    }
 }
 function near(s,id){
    const a=id===s.player?s:s.other;
    if(!s.jumpPost)return false;
    const u=s.street(crew[id].p);
    return hypot(u.x-s.edge-.63,u.z+13.14)<3.31||a.postGuide>t&&a.trace?.post&&a.traceUntil>t
 }
 return {mount,guide,land,step,near}
})();
