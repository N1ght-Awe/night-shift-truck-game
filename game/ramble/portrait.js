// 签收时角色仍然在真实邮车上。换姿势只在结算时生效；相册由玩家按快门。
const crewPhoto=(()=>{
 let pose=0,ref=null;
 const captions=['到啦！','不许说茄子','这单包在我身上'];
 function reset(r){
   ref=r;pose=0;
   if(!r||r.charter)return;
   for(const i of [2,3]){
     const c=crew[i];c.facing=.61;c.walking=true;c.stride=c.stepPower=0;c.p.y=1.43;
   }
 }
 function face(c,o){
   if(!ref||mode!=='result'||receipt!==ref||receipt?.charter)return;
   const i=c.i,yawTo=clamp(Math.atan2(o.root.position.x-camera.position.x,o.root.position.z-camera.position.z),.24,.98);
   o.root.rotation.y=[.12,.15,.62,.6,.18][i];
   o.head.rotation.y=yawTo-o.root.rotation.y+.046*Math.sin(time*3+i);
   o.head.rotation.x=.128+.043*Math.sin(time*3.87+i);
   o.head.rotation.z=Math.sin(time*2.7+i)*.06+(i%2?.09:-.12)*(pose===1?1.86:1);
   o.brows.rotation.z=pose===2?.05*Math.sin(time*4+i):0;
   if(i===2||i===3)o.root.position.y=.53+.047*Math.max(0,Math.sin(time*4+i*2.8));
   o.express(pose===0?i!==0&&i!==1:pose===1?i===1||i===2:i===0||i===3,pose===1&&(i===3||i===4)||pose===2&&i===2,false,false)
 }
 function hand(c,j,person,side,ahead){
   const i=c.i,raised=(pose===0?(i===2||i===3||i===4&&j||i===1&&!j):pose===1?!(i===0&&j):i===0&&!j||i===2&&j||i===3&&!j||i===4&&j);
   const air=i===2||i===3,beat=time*5+i*1.32+j,sign=j?1:-1;
   let x=sign*.41,y=air?.92:1.03,z=.24;
   if(raised){
       const arm=pose===1?.82:pose===2?.51:1;
       x=sign*(.43+.14*Math.sin(beat));y=1.09+arm*(.8+.09*Math.cos(beat*1.5));z=.16+.084*Math.cos(beat);
       if(pose===1){x*=.67;z=.31;y=1.49+.11*Math.sin(beat)}
       if(pose===2){z=.58;y=1.14+.24*Math.sin(beat);x*=.52}
   }else if(!air)return null;
   const p=person.root.position.clone().addScaledVector(side,x).addScaledVector(ahead,z);p.y+=y;
   const tip=V(.16*Math.sin(beat),1,-.15);
   return {p,open:raised&&pose!==2?1:.09,curl:raised&&pose!==2?.05:.79,tip}
 }
 function tools(){
    return '<aside id="arrivalCam"><button data-photo="next">'+icon('group')+' 换个姿势</button><button data-photo="snap"><svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2.15" stroke-linejoin="round"><path d="M2 7h5l2-3h6l2 3h5v13H2Z"/><circle cx="12" cy="13" r="4"/></svg> 拍张合影</button></aside>'
 }
 function camTitle(r){
    const result= r.rescues?'好险，捞回来了！':r.nightPlate?.[2]===42?r.nightPlate[0]===2?'全车加冰！':'一口热乎的！':r.items.some(Boolean)&&!r.lost?.length&&!r.bruise?'全车到站！':'都到了就好！';
    return '<aside class="arrivalLine"><div>'+postArt.wing+' '+r.to+'　/　'+pad(Math.floor(r.elapsed/60))+'′'+pad(r.elapsed%60)+'″</div><b>'+result+'</b></aside>'
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-photo]');if(!b||mode!=='result')return;
   e.preventDefault();e.stopImmediatePropagation();audio('click');
   if(b.dataset.photo==='next'){
     pose=(pose+1)%3;const label=document.querySelector('.arrivalLine b');if(label)label.textContent=captions[pose];return
   }
   try{
     // 快门内当场渲染，避免读取已经被交换链清空的上一帧。
     if(!renderer||renderer.getContext().isContextLost())throw Error('画面已丢失');
     camera.updateProjectionMatrix();bodies();renderer.render(scene,camera);
     const src=renderer.domElement,ctx=document.createElement('canvas');
     const w=src.width,h=src.height,r=Math.min(w,h*1.48),cw=Math.min(r,w*.62),ch=Math.min(h,cw*.774),mid=w*(w/h<1.2?.787:.702);
     const fx=clamp(mid-cw/2,0,w-cw),fy=clamp(h*.475-ch/2,0,h-ch);
     ctx.width=Math.round(cw);ctx.height=Math.round(ch);
     ctx.getContext('2d',{alpha:false}).drawImage(src,fx,fy,cw,ch,0,0,ctx.width,ctx.height);
     const probe=ctx.getContext('2d').getImageData(Math.floor(ctx.width/2)-10,Math.floor(ctx.height/2)-10,20,20).data;
     if(!probe.some((v,i)=>(i%4!==3)&&v>6))throw Error('空白相纸');
     rideAlbum.groupPhoto(ctx,captions[pose]);const f=$('arrivalCam');
     if(f){f.classList.remove('shoot');void f.offsetHeight;f.classList.add('shoot')}
     const num=document.querySelector('#menu .albumOpen span');if(num)num.textContent=rideAlbum.count();
     snack('合影已放入车队相册，打开相册可保存图片')
   }catch(e){console.warn('合影',e.message);snack('没有拍到，再按一次快门')}
 },true);
 return {face,hand,reset,tools,camTitle}
})();
