// 货样台和车斗调用同一套模型。小图首次进站时缓存，展台仅在用户打开时转动。
const catalogue=(()=>{
 const stories=[
  ['玻璃 · 易碎','松灯汽水厂','瓶身蹭着车沿拖会碎。交给队友用 6，自己长按 F 能偷喝一瓶，空瓶交不了货。'],
  ['耐摔 · 重货','山城总邮局','最重的一件。急转前把它挪到车斗中间，别让重包挤到瓷器。进指定栏后找搭档压紧。'],
  ['急弯会滚','溪口瓜田','急转、重刹时容易滚到脚边。副驾看弯，后排提前伸手接着，别让它撞飞易碎品。'],
  ['怕磕碰','青石岭小窑','瓷瓶比玻璃更怕撞。下滚轮收手，把它放低了再松开。过坑前按 T 喊司机慢点。'],
  ['保住金桔','南坡果园','三颗果子都在才卖全价。每掉一颗少卖 ¥4。整盆丢失时只算丢货。'],
  ['播歌引贼','月牙港电器行','拿起按 F 播放 8 秒，把小偷引到身边。它只会跟着跳一次，趁那几秒喊队友把它甩出去。']
 ];
 let studio,cameraArt,screen,now=-1,drag=null,angle=0,tilt=.27,freeze=0,frame=-1,open=-1;
 const art=[],photos=[];
 function setup(){
   if(screen)return;
   screen=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
   screen.setPixelRatio(1);screen.setClearColor(0x091726,0);screen.setSize(192,192,false);
   studio=new THREE.Scene();cameraArt=new THREE.OrthographicCamera(-.44,.44,.44,-.44,.05,10);
   const lead=new THREE.DirectionalLight(0xfff2dd,2.08),rim=new THREE.DirectionalLight(0xaadfff,2.2);
   lead.position.set(-4,6,-3);rim.position.set(3,3,4);studio.add(new THREE.HemisphereLight(0xf7faff,0xffd9ae,1.89),lead,rim);
   for(let i=0;i<types.length;i++){
      const o=freightArt.make(types[i]);art.push(o);studio.add(o);o.visible=false;
      render(i,.44,.275);photos.push(screen.domElement.toDataURL('image/webp',.91))
   }
   screen.setSize(392,392,false);
   const c=screen.domElement;c.setAttribute('aria-label','拖动旋转货样');
   c.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,angle,tilt};c.setPointerCapture(e.pointerId);e.preventDefault()});
   c.addEventListener('pointermove',e=>{if(!drag)return;angle=drag.angle-(e.clientX-drag.x)*.015;tilt=clamp(drag.tilt+(e.clientY-drag.y)*.009,-.35,1.03);frame=-1});
   for(const a of ['lostpointercapture','pointerup','pointercancel'])c.addEventListener(a,()=>{drag=null;freeze=time+2.4})
 }
 function render(i,ang,inc){
   if(now!==i){if(art[now])art[now].visible=false;art[i].visible=true;now=i}
   const sc=[.79,.86,.70,.76,.83,.76,.52,.62,.59,.47][i]||.72;
   cameraArt.zoom=.88/sc;
   cameraArt.position.set(2*Math.sin(ang)*Math.cos(inc),2*Math.sin(inc),-2*Math.cos(ang)*Math.cos(inc));
   cameraArt.lookAt(0,0,0);cameraArt.updateProjectionMatrix();
   screen.render(studio,cameraArt)
 }
 const extraPhotos=[];
 function gear(j){
   // 用货样台灯光与车内实际模型生成商店缩略图。
   if(!extraPhotos[j]){
     setup();
     const a=outfit.list[j],m=kitArt.make(a.kind),idx=6+j;
     m.visible=false;art[idx]=m;studio.add(m);
     screen.setSize(192,192,false);
     render(idx,j===2?1.14:.49,.27);extraPhotos[j]=screen.domElement.toDataURL('image/webp',.9);
     screen.setSize(392,392,false);frame=-1
   }
   return '<img class="parcelThumb" draggable="false" alt="'+outfit.list[j].name+'" src="'+extraPhotos[j]+'">'
 }
 function thumb(i){setup();return `<img class="parcelThumb" draggable="false" src="${photos[i]}" alt="${labels[types[i]]}">`}
 const take=(i,big=false)=>`<div class="batch${big?' full':''}"><button class="less" aria-label="少买一件${labels[types[i]]}" data-go="dec${i}" ${cart[i]?'':'disabled'}>−</button><b>${cart[i]}</b><button class="more" aria-label="加一件${labels[types[i]]}" data-go="inc${i}" ${count()===8||cost()+price(i)>meta.cash?'data-short="1"':''}>+</button></div>`;
 function rows(){
   return '<div class="kiosk">'+types.map((k,i)=>{
     const d=payout(i)-price(i);
     return `<article class="ware ware-${i} ${cart[i]?'loaded':''}"><button data-go="model${i}" class="inspect" aria-label="查看${labels[k]}实物" title="转一转实物">${thumb(i)}<i>${icon('plus')}</i></button>
     <header><strong>${labels[k]}</strong><span class="${d>=0?'upside':'downside'}">${sig(d)}</span></header>
     <small>${massList[i]} kg　${stories[i][0]}</small>
     <footer><span>¥${price(i)} <em>→</em> ${payout(i)}</span>${take(i)}</footer></article>`
   }).join('')+'</div>'
 }
 function show(i,keep=false){
   if(!keep){angle=.37;tilt=.27;freeze=time+.6;drag=null}
   open=i;frame=-1;setup();
   const d=payout(i)-price(i),el=$('modal');
   el.hidden=false;el.innerHTML=`<section class="specimen">
    <header>${winged} 货站样品　${pad(i+1)} / 06 ${btn('shelf-exit','返回货架　×','closeSample')}</header>
    <div class="sampleRow"><div class="samplePocket"><div id="sampleObject"></div><span>按住拖动　·　转一转</span></div>
    <div class="sampleInfo"><small>${stories[i][1]}　/　${massList[i]} kg</small>
    <h2>${labels[types[i]]}</h2><p>${stories[i][2]}</p>
    <div class="sampleProfit">进价 ¥${price(i)}　到站 ¥${payout(i)}<b class="${d>=0?'':'warn'}">每件 ${sig(d)}</b></div>
    <div class="sampleCount"><div>已选 ${count()} / 8 件 <small>余款 ¥${meta.cash-cost()}</small></div>${take(i,true)}</div></div></div>
    <footer class="swatches">${types.map((k,j)=>btn('model'+j,thumb(j),j===i?'selected':'')).join('')}</footer>
   </section>`;
   $('sampleObject').appendChild(screen.domElement);view()
 }
 function view(){
   if(open<0)return;
   if($('modal').hidden||mode!=='market'||!$('sampleObject')){open=-1;drag=null;return}
   if(frame!==-1&&time-frame<.035)return;
   if(!drag&&time>freeze)angle+=(frame<0?0:Math.min(.08,time-frame))*.524;
   frame=time;render(open,angle,tilt)
 }
 function handle(a){
   if(a==='shelf-exit'){open=-1;drag=null;$('modal').hidden=true;return true}
   if(mode!=='market')return false;
   if(/^model[0-5]$/.test(a)){show(+a.at(-1));return true}
   return false
 }
 function refresh(){if(open>=0&&mode==='market'&&!$('modal').hidden&&$('sampleObject'))show(open,true)}
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open>=0)handle('shelf-exit')});
 function tip(){
   if(cart[5])return 'E 拿起收音机，F 引小偷跳舞，队友伸手抓';
   if(cart[4])return '金桔每掉一颗少卖 ¥4，放低再松手';
   if(cart[3]||cart[0]>=2)return '易碎品怕撞，过坑前把车速降到 18 km/h';
   if(cart[2])return '急弯小心滚瓜，副驾报弯，后排提前接住';
   return count()?'路边信封只照灯验标，货物留到终点签收':'点击货物图片，能转动实物查看玩法'
 }
 return {rows,handle,view,refresh,tip,thumb,gear}
})();
