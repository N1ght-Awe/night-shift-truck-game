// 邀请点击时优先使用浏览器原生锁定，未授权时同样能直接移动鼠标看周围。
const freeView=(()=>{
 const steps=[.0018,.00265,.0036,.0049],titles=['慢速','标准','快速','很快'];
 const storeKey='nightCourier.freeview.1';
 let level=1,last=null,edge=0,linger=0,omega=0,ready=false,alt=false,dist=0;
 try{const s=localStorage.getItem(storeKey);if(s!=null&&/^[0-3]$/.test(s))level=Number(s)}catch{}
 const hint=document.createElement('aside');
 hint.id='cameraChoice';document.body.appendChild(hint);
 function toast(text){hint.innerText=text;hint.classList.add('active');clearTimeout(hint.timeout);hint.timeout=setTimeout(()=>hint.classList.remove('active'),2050)}
 function clearEdge(){edge=linger=omega=0}
 function reset(active){
   ready=active;last=null;clearEdge();alt=false;dist=0;
   document.body.classList.toggle('lookActive',active);document.body.classList.remove('lookAlt');
   if(!active)hint.classList.remove('active')
 }
 function key(e){
   if(!playing())return false;
   if(e.code==='F8'){
      e.preventDefault();if(e.repeat)return true;
      level=(level+1)%4;try{localStorage.setItem(storeKey,String(level))}catch{}
      toast('鼠标视角　'+titles[level]+'　·　F8 切换');return true
   }
   if((e.code==='AltLeft'||e.code==='AltRight')&&lookMode!=='locked'&&!e.metaKey&&!e.ctrlKey){
      e.preventDefault();alt=true;clearEdge();last=null;
      document.body.classList.add('lookAlt');return true
   }
   return false
 }
 function rebase(){
   alt=false;last=null;clearEdge();document.body.classList.remove('lookAlt')
 }
 document.addEventListener('keyup',e=>{if(e.code==='AltLeft'||e.code==='AltRight')rebase()});
 window.addEventListener('blur',rebase);
 document.addEventListener('mouseleave',()=>{last=null;clearEdge()});
 function mouse(e){
   if(!playing()||e.altKey||alt||document.hidden)return;
   const locked=document.pointerLockElement===canvas,prev=last;
   let dx=Number(e.movementX)||0,dy=Number(e.movementY)||0;
   if(!locked){
     const x=e.clientX,y=e.clientY;last={x,y};
     if(prev){
       if(!dx)dx=x-prev.x;if(!dy)dy=y-prev.y
     }
     if(!prev&&(Math.abs(dx)>140||Math.abs(dy)>140))dx=dy=0;
     const limit=Math.min(23,Math.max(12,innerWidth*.013));
     const to=x>=innerWidth-limit?1:x<=limit?-1:0;
     if(edge!==to){clearEdge();if(to&&dx*to>.1)edge=to}
     if(!to||Math.abs(dx)>.1&&dx*to<0)clearEdge()
   }else clearEdge();
   if(!dx&&!dy)return;
   dx=clamp(dx,-257,257);dy=clamp(dy,-218,218);
   if(middleDrag)middleDrag.travel+=Math.abs(dx)+Math.abs(dy);
   if(G.act?.frame&&Math.abs(dx)+Math.abs(dy)>1)G.act.frame=null;
   if(gateMouse(dx,dy)||banter.point(dx,dy)){clearEdge();return}
   if(G.bazaar)bazaar.mouse(e);
   if(!locked&&G.supply?.open)return;
   if(!ready){ready=true;document.body.classList.add('lookActive')}
   let speed=steps[level]*(locked?1:1.17);
   turn(dx*speed,dy*speed);mouseX=e.clientX;mouseY=e.clientY;dist+=Math.abs(dx)+Math.abs(dy);
 }
 function step(dt){
   if(!playing()||!edge||alt||G.gate||G.actionWheel||G.supply?.open||G.bazaar?.pan||document.pointerLockElement===canvas)return;
   linger+=dt;
   if(linger<.17||dist<12)return;
   omega=ease(omega,edge*steps[level]*593,10,dt);
   turn(omega*dt,0)
 }
 return {mouse,key,step,reset,clearEdge,toast}
})();
