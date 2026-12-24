// 车尾交接镜只在有人从摊前传件时开启，与主视图共用同一组人物和物品。
const counterCam=(()=>{
  const lens=new THREE.PerspectiveCamera(51,1.67,.09,135);
  root.add(lens);
  let pane;
  function create(){
    if(pane)return;
    pane=document.createElement('aside');pane.id='loadingMirror';pane.hidden=true;
    pane.innerHTML='<b>豆包 · 装车口</b><span></span>';$('plazaHud').appendChild(pane)
  }
  function view(s){
    create();
    const live=s.monitor;
    if(!live||t>live.until||innerWidth<705||innerHeight<435||live.o.dead){
       pane.hidden=true;return
    }
    const W=innerWidth,H=innerHeight;
    const w=Math.floor(Math.min(duo?W*.192:W*.238,H*.441,470)),h=Math.floor(w/1.67);
    const x=Math.round(W*.022),y=Math.round(Math.min(H*.258,Math.max(81,H*.158)));
    pane.hidden=false;
    Object.assign(pane.style,{top:y+'px',left:x+'px',width:w+'px',height:h+'px'});
    let status=live.o.packed?'已装好':live.o.flight?.type==='back'?'退回摊位':live.o.flight?.type==='toTruck'?'接货中':'被截走了';
    if(pane.last!==status){pane.last=status;pane.lastChild.innerText=status}
    const p=live.o.p,who=crew[s.loader??1].p;
    if(s.q)pane.firstChild.textContent=names[s.loader]+' · 装车口';else pane.firstChild.textContent='豆包 · 装车口';
    const center=V(.66,1.12,2.78).lerp(who,.19);
    center.x+=clamp(p.x-center.x,-1.4,1.4)*.175;
    center.y+=clamp(p.y-center.y,-.45,1.72)*.17;
    lens.position.set(-.46,s.q?2:2.63,6.64);
    const d=center.sub(lens.position);
    lens.rotation.set(Math.atan2(d.y,Math.hypot(d.x,d.z)),Math.atan2(-d.x,-d.z),0,'YXZ');
    renderer.setScissorTest(true);renderer.setViewport(x,H-y-h,w,h);renderer.setScissor(x,H-y-h,w,h);
    const hide=camera.visible;camera.visible=false;
    renderer.render(scene,lens);
    camera.visible=hide;renderer.setScissorTest(false);renderer.setViewport(0,0,W,H)
  }
  return {view}
})();
