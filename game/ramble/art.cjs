'use strict';
module.exports=({src,sub,insert,patch})=>{
 const cut=(n,a,b,s)=>{const i=src[n].indexOf(a),j=src[n].indexOf(b,i+1);if(i<0||j<=i)throw Error('缺少界面区间 '+a);src[n]=src[n].slice(0,i)+s+'\n'+src[n].slice(j)};
 cut('post','function homePage(){','function routeStamp(){','function homePage(){return postArt.home()}');
 sub('ui','menu=homePage();','menu=homePage();top="";');
 sub('ui','function hud(){','function hud(){roadScreen();postArt.paint()}\nfunction roadScreen(){');
 sub('runtime','if(!pause){props.update(dt);','if(!pause&&mode!=="home"){props.update(dt);');
 sub('runtime',"let home=mode==='home',r=home?10.6:8.8,angle=(home?-2.49:.68)+Math.sin(time*.22)*.075;","let home=mode!=='market',r=home?9.35:8.84,angle=(home?-2.51:.68)+Math.sin(time*.22)*.044;");
 sub('runtime','home?3.15:5.2','home?2.98:4.18');
 sub('runtime','V(0,home?.46:.44,home?-.35:.12)','V(0,home?.57:.55,home?-.2:.12)');
 const part=src.ui.slice(src.ui.indexOf(" change('route',practice?"),src.ui.indexOf(" change('crew',crewStrip());"));
 if(!part||part.length>3100)throw Error('驾驶舱模板缺失');
 sub('ui',part," if(duo||G.parcelCase){\n"+part+"\n }else{change('route',postArt.waypoint());change('account',postArt.inventory(live.length));change('dashboard',postArt.dial())}\n");
 sub('ui',"change('prompt',hint);","change('prompt',postArt.hint(hint));");
 patch('ramble/room-sim.js',"change('dashboard','<div><strong>'+Math.round(G.speed*3.6)+'</strong> km/h</div><span>'+gearName()+'</span>')","change('dashboard',postArt.dial())");
 sub('ui','change(\'feed\',compactEvents(feed.filter(f=>t-f.t<4.8))',"change('feed',compactEvents(feed.filter(f=>t-f.t<4.8&&(duo||!f.msg.startsWith('从'+G.from+'出发')&&!f.msg.startsWith('夜班途经'))))");
 patch('ramble/freeview.js','return {mouse,key,step,reset,clearEdge,toast}',`return {mouse,key,step,reset,clearEdge,toast,get speed(){return level},speedSet(n){
   if(!Number.isInteger(n)||n<0||n>=steps.length)return;level=n;clearEdge();try{localStorage.setItem(storeKey,String(level))}catch{}
 }}`);
 sub('runtime','Math.min(devicePixelRatio,1.45,Math.sqrt(2420000/(w*h)))','cabScreen.density(w,h)');
 sub('runtime','G.bounce*Math.sin(t*23)*.32','cabScreen.shake*G.bounce*Math.sin(t*23)*.32');
 sub('runtime','G.bounce*Math.cos(t*24)*.25','cabScreen.shake*G.bounce*Math.cos(t*24)*.25');
 sub('runtime','G.bounce*(G.pitchKick||1)*Math.sin(t*21)*.48','cabScreen.shake*G.bounce*(G.pitchKick||1)*Math.sin(t*21)*.48');
 insert('art');
};
