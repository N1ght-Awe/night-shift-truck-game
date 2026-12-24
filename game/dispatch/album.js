// 胶卷只属于这个页面。取景时用低分辨率预览，仅在按快门时保留完整照片。
const rideAlbum=(()=>{
 const film=[],flipped=new WeakSet(),limit=8;
 const dialog=document.createElement('dialog'),toast=document.createElement('aside');
 const art='<svg viewBox="0 0 32 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 6h5l2-4h11l2 4h6q2 0 2 2v14q0 2-2 2H3q-2 0-2-2V8q0-2 2-2Z"/><circle cx="16" cy="15" r="5.7"/><path d="M24 10h4"/></svg>';
 const number=n=>String(n).padStart(2,'0');
 const hand=()=>hands.find(h=>h?.o?.kind==='camera'&&!h.o.dead)?.o;
 const selfie=()=>flipped.has(hand());
 const allowed=()=>mode==='home'||mode==='result'||mode==='drive'&&pause;
 let waiting=null,last=-1,serial=0,at=0,confirming=false,opened=null,liveAt=-1,preview=null;
 const finder=document.createElement('div');finder.id='rideLens';finder.hidden=true;
 finder.innerHTML='<div></div><span>自拍取景　·　F 快门</span>';$('play').append(finder);
 function unframe(){finder.hidden=true;finder.firstChild.replaceChildren();preview=null}
 function frame(){
   const o=hand();
   if(!playing()||G.gate||G.fall||G.supply?.open||!o||!selfie()||crew.some(c=>c.air&&c.loose)||G.courier?.state==='offer'||!toast.hidden&&toast.querySelector('img')){
     if(preview)unframe();return
   }
   if(liveAt>time)return;
   liveAt=time+.78;
   try{
     const sample=portrait(o,true);
     kitArt.expose(o,sample);
     const lensImage=finder.querySelector('img')||new Image();lensImage.alt='自拍构图';
     lensImage.src=sample.toDataURL('image/jpeg',.91);
     if(!lensImage.parentNode)finder.firstChild.append(lensImage);finder.hidden=false;preview=o
   }catch(err){unframe();liveAt=time+4;console.warn('自拍取景',err)}
 }
 dialog.id='rideBook';dialog.setAttribute('aria-label','车队相册');
 toast.id='ridePrint';toast.hidden=true;toast.setAttribute('aria-live','polite');
 document.body.append(dialog);$('play').append(toast);

 function flip(){
   const o=hand();if(!playing()||!o)return false;
   if(flipped.has(o)){flipped.delete(o);kitArt.screenOff(o);unframe()}else{flipped.add(o);liveAt=-1}
   audio('click');notice(selfie()?'自拍镜头 · F 和同伴合影':'取景镜头 · F 拍眼前这一幕');
   return true
 }
 function request(){
   const o=hand();if(!playing()||!o||waiting||time-last<.48)return false;
   waiting={o,seat,G,duo,turned:selfie()};last=time;
   audio('shutter');return true
 }
 function paper(w,h){
   const c=document.createElement('canvas');
   c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));
   return c.getContext('2d',{alpha:false})
 }
 // 直接读取游戏画布，天然没有网页上的提示。分屏左半幅始终属于司机。
 function throughLens(){
   const src=renderer.domElement,x=duo?Math.ceil(src.width/2):0,w=src.width-x,h=src.height;
   const scale=Math.min(1,1440/w,1080/h),ctx=paper(w*scale,h*scale);
   ctx.drawImage(src,x,0,w,h,0,0,ctx.canvas.width,ctx.canvas.height);
   return ctx.canvas
 }

 // 自拍只在单独的渲染目标中摆姿势。保留人物的真实位置、车上货物和背景。
 // 保存参与摆姿势的关节与袖筒顶点，完全不写手的接触点、布娃娃或驾驶状态。
 function portrait(o,small=false){
   const c=crew[seat],rear=seat===2||seat===3,owner=truck.people[seat];
   const w=small?396:1080,h=small?264:720,lens=new THREE.PerspectiveCamera(49,w/h,.08,240);
   const target=new THREE.WebGLRenderTarget(w,h,{colorSpace:THREE.SRGBColorSpace});
   const old=renderer.getRenderTarget(),undo=[];
   function keep(node){
     const p=node.position.clone(),q=node.quaternion.clone(),scale=node.scale.clone(),v=node.visible,order=node.rotation.order;
     undo.push(()=>{node.visible=v;node.position.copy(p);node.rotation.order=order;node.quaternion.copy(q);node.scale.copy(scale)})
   }
   function handPose(i,j,holding){
     const {band,glove}=limbs[i][j],bone=glove.mesh,body=truck.people[i].root,sign=j?1:-1;
     const attr=band.mesh.geometry.attributes.position,prev=attr.array.slice();
     undo.push(()=>{attr.array.set(prev);attr.needsUpdate=true});
     keep(bone);bone.skeleton.bones.forEach(keep);
     const shoulder=V(.256*sign,1.085,0).applyQuaternion(body.quaternion).add(body.position);
     const ahead=lens.position.clone().sub(shoulder).normalize();
     const side=V(sign,0,0).applyQuaternion(body.quaternion);
     // 按相纸上的左右方向留出脸宽。转身的救援员和正坐的押货员肩线不同。
     const margin=V(-sign,0,0).applyQuaternion(lens.quaternion);
     if(holding){
       bone.position.copy(V(-.19*sign,-.24,-.02).applyQuaternion(lens.quaternion)).add(lens.position);
       bone.quaternion.copy(armMotion.basis(up,ahead));glove.flex(.76,0)
     }else{
       const high=j===0||i===seat,peace=high&&(i+serial)%2===1;
       const gap=shoulder.clone().sub(body.position).dot(margin);
       bone.position.copy(shoulder).addScaledVector(margin,(high?i===3?.314:.436:.49)-gap).addScaledVector(ahead,.26);
       bone.position.y+=high?.192:-.125;
       bone.quaternion.copy(armMotion.basis(ahead.negate(),high?up.clone().addScaledVector(margin,.165):side.negate()));
       glove.flex(high?.032:.93,high?1:0,high?peace?'reverse':'wave':'thumb');
       if(peace){
         const [index,middle]=bone.skeleton.bones[0].children;
         index.rotation.y=sign*.30;middle.rotation.y=-sign*.28
       }
     }
     const end=V(0,0,.102).applyQuaternion(bone.quaternion).add(bone.position);
     const knee=shoulder.clone().lerp(end,.46).addScaledVector(up,holding?-.31:-.175).addScaledVector(margin,i===3&&holding?.39:.105);
     band.shape(shoulder,knee,end,V(),i===seat&&hands[j]?c.sleeves?.[j]?.stretch||0:0,0,0,false)
   }
   try{
     let aim;
     if(c.walking||c.loose){
       aim=c.p.clone().add(V(0,c.walking?.72:.49,0));
       lens.position.copy(aim).addScaledVector(fwd.clone().applyQuaternion(owner.root.quaternion),1.49).addScaledVector(up,.38);
     }else{
       aim=V(rear?-.045:c.p.x*.1,1.31,rear?.1:-1.9);
       lens.position.set(rear?-.32:c.p.x*.47,2.05,rear?2.84:-4.55);
     }
     const v=aim.sub(lens.position);
     lens.rotation.set(Math.atan2(v.y,Math.hypot(v.x,v.z)),Math.atan2(-v.x,-v.z),0,'YXZ');
     root.add(lens);
     for(const item of [mirror,liveView,gun,o.obj]){keep(item);item.visible=false}
     for(const a of crew){
       const i=a.i,p=truck.people[i],me=i===seat;
       const {root:body,head,seated,hips}=p;
       keep(body);keep(head);body.visible=head.visible=true;
       if(a.loose||!me&&(c.walking||c.loose||a.walking||(i===2||i===3)!==rear||G.team?.rig?.owner===i||G.courier?.to===i))continue;
       if(i===3&&!a.walking){
         // 救援员面朝车头，转腰回望。座下的双腿留在原位。
         keep(seated);keep(hips);
         const twist=new THREE.Quaternion().setFromAxisAngle(up,1.52);
         body.quaternion.multiply(twist);
         seated.quaternion.premultiply(twist.invert());hips.quaternion.premultiply(twist);
         const oldQ=body.quaternion.clone(),hip=V(0,.606,0);
         body.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(fwd,-.216));
         const counter=body.quaternion.clone().invert().multiply(oldQ);
         seated.quaternion.premultiply(counter);hips.quaternion.premultiply(counter);
         seated.position.sub(hip).applyQuaternion(counter).add(hip);
         body.position.add(hip.clone().applyQuaternion(oldQ)).sub(hip.applyQuaternion(body.quaternion))
       }
       const d=lens.position.clone().sub(body.position).applyQuaternion(body.quaternion.clone().invert()).sub(head.position);
       head.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z)),clamp(Math.atan2(-d.x,-d.z),-1.31,1.31),me?.108:-.045,'YXZ');
       if(me||i===3||i===1){
         for(const item of [p.eyes,p.smilingEyes,p.brows,p.mouth,p.talk,p.laugh])keep(item);
         p.express(true,false,0,false)
       }
       if(me||i===3)for(let j=0;j<2;j++){
         if(me&&hands[j]&&hands[j].o!==o)continue;
         handPose(i,j,me&&hands[j]?.o===o)
       }
     }
     renderer.setRenderTarget(target);renderer.render(scene,lens);
     const raw=new Uint8Array(w*h*4),ctx=paper(w,h),image=ctx.createImageData(w,h);
     renderer.readRenderTargetPixels(target,0,0,w,h,raw);
     for(let y=0;y<h;y++)image.data.set(raw.subarray(y*w*4,(y+1)*w*4),(h-y-1)*w*4);
     ctx.putImageData(image,0,0);return ctx.canvas
   }finally{
     renderer.setRenderTarget(old);target.dispose();root.remove(lens);
     for(let i=undo.length-1;i>=0;i--)undo[i]();
     root.updateMatrixWorld(true)
   }
 }
 function stamp(f){
   return '<strong>'+f.who+' · '+f.kind+'</strong><small>'+f.road+'　'+f.mark+'</small>'
 }
 function reveal(body){
   toast.hidden=false;toast.innerHTML=body;
   toast.lastElementChild.addEventListener('animationend',e=>{
     if(e.target===toast.lastElementChild)clearPrint()
   })
 }
 function print(f){
   reveal('<i></i><div><img alt="" src="'+f.src+'">'+stamp(f)+'<b>№ '+number(f.n)+'　P 查看车队相册</b></div>')
 }
 function notice(text){
   if(duo)reveal('<span>'+art+text+'</span>');else note(text,1.7)
 }
 function clearPrint(){
   if(!toast.hidden){toast.hidden=true;toast.replaceChildren()}
 }
 function hud(){
   if(!playing()||G.fall||G.gate||G.supply?.open){clearPrint();unframe()}
 }
 function view(){
   if(opened&&(!allowed()||opened.G!==G||opened.mode!==mode))close();
   if(!playing())clearPrint();
   if(!waiting){frame();return}
   const q=waiting;waiting=null;
   if(!playing()||G!==q.G||seat!==q.seat||duo!==q.duo||hand()!==q.o)return;
   try{
     const photo=q.turned?portrait(q.o):throughLens(),src=photo.toDataURL('image/jpeg',.91);
     unframe();kitArt.expose(q.o,photo);liveAt=time+1.85;
     if(!src.startsWith('data:image/jpeg;base64,'))throw new Error('相纸为空');
     const f={n:++serial,src,kind:q.turned?'自拍':'抓拍',who:names[seat],
       road:practice?'练习场 · '+G.from:G.from+' → '+G.to,
       mark:Math.round(G.s)+' m',km:Math.round(G.speed*3.6),clock:number(Math.floor(t/60))+':'+number(Math.floor(t%60))};
     film.push(f);if(film.length>limit)film.shift();
     print(f)
   }catch(e){
     notice('这张没洗出来，再按 F 拍一张');
     console.warn('拍立得',e)
   }
 }

 function button(){
   if(!allowed())return '';
   return '<button class="minor albumOpen" data-go="album-open">'+art+'车队相册 <span>'+film.length+'</span></button>'
 }
 function show(next=at,focus=''){
   const n=film.length;
   at=n?(next+n)%n:0;
   const f=film[at],caption=f?f.who+'的'+f.kind:'';
   const thumbs=Array.from({length:limit},(_,i)=>{
     const a=film[i];
     return a?'<button data-film="pick" data-frame="'+i+'" aria-current="'+(i===at)+'" aria-label="第 '+(i+1)+' 张，'+a.who+'的'+a.kind+'"><img alt="" src="'+a.src+'"><span>'+number(a.n)+'</span></button>':'<i>'+number(serial+i+1-n)+'</i>'
   }).join('');
   dialog.innerHTML=`<header>${art}<b>车队相册</b><span>本次打开 · 最近 8 张</span><button data-film="close">返回 <kbd>Esc</kbd></button></header>
     <section><div class="ridePaper">
       ${f?`<img src="${f.src}" alt="${caption}"><div aria-live="polite"><div>${stamp(f)}</div><span>№ ${number(f.n)}<small>${f.km} km/h　${f.clock}</small></span></div>`:
         `<div class="filmBlank">${art}<b>第一张，拍张合影吧</b><p>在练习场按 <kbd>Tab</kbd> 再按 <kbd>9</kbd> 拿起拍立得<br><kbd>R</kbd> 切换自拍　<kbd>F</kbd> 按下快门</p></div>`}
     </div>
     <aside><div class="rideFrames">${thumbs}</div>
       ${n?`<div class="filmTurn"><button data-film="prev" aria-label="上一张" ${n<2?'disabled':''}>←</button><b>${at+1} / ${n}</b><button data-film="next" aria-label="下一张" ${n<2?'disabled':''}>→</button></div>`:''}
     </aside></section>
     <footer><span>关闭或刷新游戏后，照片会清空</span>
       ${f?(confirming?`<button data-film="cancel">取消</button><button class="filmConfirm" data-film="yes">确认删除这张</button>`:
         `<button data-film="remove">删除</button><button class="filmSave" data-film="save">保存这一张</button>`):''}
     </footer>`;
   if(focus)dialog.querySelector(focus)?.focus({preventScroll:true})
 }
 function open(){
   if(!allowed()||dialog.open)return false;
   clearPrint();waiting=null;opened={G,mode};confirming=false;show(film.length-1);
   dialog.showModal();return true
 }
 function close(){
   waiting=null;opened=null;
   if(dialog.open){dialog.close();dialog.replaceChildren()}
   for(const b of document.querySelectorAll('.albumOpen span'))b.textContent=film.length
 }
 function turn(next){
   confirming=false;show(next,'[aria-current="true"]')
 }
 function key(code){
   if(!dialog.open)return false;
   if(!allowed()||opened?.G!==G||opened?.mode!==mode){close();return false}
   if(code==='Escape')close();
   else if(film.length){
     if(code==='ArrowLeft')turn(at-1);
     if(code==='ArrowRight')turn(at+1);
     if(code==='Home')turn(0);
     if(code==='End')turn(film.length-1)
   }
   return true
 }
 document.addEventListener('click',e=>{
   if(!e.target.closest('[data-go="album-open"]'))return;
   e.preventDefault();e.stopImmediatePropagation();if(open())audio('click')
 },true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 // 保留对话框自带的焦点循环和按钮激活，不让这些按键传给驾驶、换座。
 dialog.addEventListener('keydown',e=>{
   if(['Tab','Enter','NumpadEnter','Space'].includes(e.code))e.stopPropagation()
 });
 dialog.addEventListener('click',e=>{
   e.stopPropagation();
   const b=e.target.closest('button[data-film]');if(!b)return;
   audio('click');
   const f=film[at];
   switch(b.dataset.film){
     case 'close':close();break;
     case 'pick':turn(+b.dataset.frame);break;
     case 'prev':turn(at-1);break;
     case 'next':turn(at+1);break;
     case 'save':{
       const a=document.createElement('a');
       a.href=f.src;a.download='夜路快递-'+number(f.n)+'-'+f.who+'-'+f.road+'-'+f.mark+'.jpg';
       a.click();break
     }
     case 'remove':confirming=true;show(at,'[data-film="cancel"]');break;
     case 'cancel':confirming=false;show(at,'[data-film="remove"]');break;
     case 'yes':
       film.splice(at,1);confirming=false;
       show(Math.max(0,Math.min(film.length-1,at)),film.length?'[aria-current="true"]':'[data-film="close"]');break
   }
 });
 return {request,flip,view,key,close,button,open,hud,selfie,count:()=>film.length}
})();
