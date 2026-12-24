'use strict';
// 为站内团照借用车载相机的表情、手势与相纸，仅在单独渲染的那一帧让大家站到柜台前。
module.exports=({patch,sub})=>{
 const p=(a,b)=>patch('dispatch/album.js',a,b);
 p('     let aim;\n     if(c.walking||c.loose){',`     let aim;
     if(o.street){
        const s=o.street;
        aim=s.local(s.edge-.805,1.597,-.76);
        lens.position.copy(s.local(s.edge-5.319,2.031,-.739));
        const family=new Set(),keepInView=k=>{if(!k)return;while(k.parent&&k.parent!==root)k=k.parent;family.add(k)};
        keepInView(s.art.street);
        for(const sign of [s.art.master.mesh,s.art.eventBanner.mesh])if(sign.visible){sign.visible=false;undo.push(()=>sign.visible=true)}
        stationfolk.portraitPose(undo);
        for(const a of crew){keepInView(truck.people[a.i].root);for(const h of limbs[a.i]){keepInView(h.glove.mesh);keepInView(h.band.mesh)}}
        for(const a of s.items)if(a.shelf&&!a.hidden)keepInView(a.obj);
        for(const child of root.children)if(!family.has(child)&&!child.isLight&&child.visible){child.visible=false;undo.push(()=>child.visible=true)}
     }else if(c.walking||c.loose){`);
 p('     for(const item of [mirror,liveView,gun,o.obj])', '     for(const item of [mirror,liveView,gun,o.obj].filter(Boolean))');
 p('       if(a.loose||!me&&',`       if(o.street){
          const s=o.street,u=(i+serial)%5-2;
          body.position.copy(s.local(s.edge-1.289+.087*Math.abs(u),.053+(i%2?.09:0),-.763+u*1.069));
          body.rotation.set(0,Math.PI/2-s.angle-.106*u,.053*Math.sin(i*3.61+serial),'YXZ');
          head.rotation.set(.101,-.087*u,.129*Math.cos(3.184*i+serial),'YXZ');
          for(const item of [p.eyes,p.smilingEyes,p.brows,p.mouth,p.talk,p.laugh])keep(item);
          p.express(true,false,0,i===o.id);
          for(let j=0;j<2;j++)handPose(i,j,false);
          continue
       }
       if(a.loose||!me&&`);
 p(' return {request,flip,view,key,close,button,open,hud,selfie,count:()=>film.length}',` function streetShot(s,id){
    const canvas=portrait({street:s,id}),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const stripe=ctx.createLinearGradient(0,h-104,0,h);
    stripe.addColorStop(0,'#0c182c00');stripe.addColorStop(1,'#0c182cda');ctx.fillStyle=stripe;ctx.fillRect(0,h-104,w,104);
    ctx.lineWidth=3;ctx.strokeStyle='#fff0bdab';ctx.strokeRect(14,14,w-28,h-28);
    ctx.font='900 30px "Microsoft YaHei",sans-serif';ctx.fillStyle='#ffe9ad';ctx.fillText('夜路快递   ·   '+s.q.name,39,h-39);
    ctx.font='700 20px "Microsoft YaHei",sans-serif';ctx.textAlign='right';ctx.fillStyle='#fff';ctx.fillText(names[id]+' 按下快门    /    五人同行    № '+number(serial+1),w-37,h-39);
    const f={n:++serial,src:canvas.toDataURL('image/jpeg',.92),kind:'站前合影',who:names[id],road:s.q.name,mark:Math.round(G.s)+' m',km:0,clock:number(Math.floor(s.previous.t/60))+':'+number(Math.floor(s.previous.t%60))};
    film.push(f);if(film.length>limit)film.shift();return f
 }
 return {request,flip,view,key,close,button,open,hud,selfie,streetShot,count:()=>film.length}`);
 sub('runtime','if(freeView.key(e))return;', 'if(G.bazaar?.q&&rideAlbum.key(e.code)){e.preventDefault();return}if(freeView.key(e))return;');
};

