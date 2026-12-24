'use strict';
module.exports=({sub,insert,patch})=>{
 insert('portrait');
 sub('ui',"'进度已保存在当前浏览器'","(window.nightDesktop?'进度已保存在本机':'进度已保存在当前浏览器')");
 sub('ui',"'当前浏览器限制存档，本次进度只在页面内保留'","'本次进度仅在游戏关闭前保留'");
 sub('game','resetBodies(receipt.items)}','resetBodies(receipt.items);crewPhoto.reset(receipt)}');
 sub('runtime','rideActing.lean(c,person,self);for(let j=0;j<2;j++)','rideActing.lean(c,person,self);crewPhoto.face(c,person);for(let j=0;j<2;j++)');
 sub('elastic',"else if(!active&&mode==='home'&&(i===4&&j)){",`else if(!active&&mode==='result'&&!receipt?.charter){
     const a=crewPhoto.hand(c,j,person,side,ahead);
     if(a){end.copy(a.p);q=basis(V(-.52,0,-.85),a.tip);kind='wave';open=a.open;curl=a.curl}
   }else if(!active&&mode==='home'&&(i===4&&j)){`);
 patch('dispatch/album.js','return {request,flip,view,key,close,button,open,hud,selfie,streetShot,count:',`function groupPhoto(c,label){
   const f={n:++serial,src:c.toDataURL('image/jpeg',.94),kind:'合影',who:'车队',road:receipt.from+' → '+receipt.to,mark:label,km:0,clock:number(Math.floor(receipt.elapsed/60))+':'+number(receipt.elapsed%60)};
   film.push(f);if(film.length>limit)film.shift()
 }
 return {groupPhoto,request,flip,view,key,close,button,open,hud,selfie,streetShot,count:`);
 sub('ui','<section class="card result">','<section class="card result">${postArt.stamp(trial?"试送":"已签收",pad(meta.leg))}');
 sub('ui',"menu+top;catalogue.refresh()","menu+(mode==='result'?crewPhoto.camTitle(receipt)+crewPhoto.tools():'')+top;catalogue.refresh()");

 sub('ui','<div class="row">${labels[k]}　${r.items[i]} / ${r.goods[i]} 件','<div class="row postGoods"><span>${catalogue.thumb(i)}${labels[k]}　${r.items[i]} / ${r.goods[i]} 件</span>');
 sub('ui','<div class="row">货款 +${r.gross}　运费 +${r.fare}<b>进货 −${r.spent}</b>','<div class="row postMath"><span>售货 +${r.gross}　运费 +${r.fare}</span><b>进货 −${r.spent}</b>');
 sub('ui','<h2>${G.from} ${icon(\'arrow\')} ${G.to}</h2>','<h2>${G.from} ${icon(\'arrow\')} ${G.to}</h2>${postArt.stamp("待发车",pad(meta.leg+1))}');
 patch('ramble/welcome.js','<main class="plBill"><header>','<main class="plBill"><header><span class="billWing">\'+postArt.wing+\'</span>');
 patch('ramble/welcome.js','<aside><h3>本站对账</h3>',`<aside><h3>本站对账</h3>'+postArt.stamp('待发车',pad(meta.leg+1))+'`);
 patch('ramble/welcome.js','<p>\'+(s.emptyOK?',`<div class="sumDue">本次付款 <b>'+money(due)+'</b></div><p>'+(s.emptyOK?`);
 patch('ramble/school-trip.js','<div class="schoolTicket"><div class="postmark">',`<div class="schoolTicket">'+postArt.stamp(session.dialog==='done'?'已签收':session.dialog==='bill'?'待发车':'稍候','01')+'<div class="postmark">`);
};
