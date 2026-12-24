'use strict';
module.exports=({sub,insert,patch})=>{
 sub('road','const yaw=(raw+drift*alpha)*(1-.86*f*f*(3-2*f))*gap*gap*(3-2*gap);','const yaw=(raw+drift*alpha)*(1-.86*f*f*(3-2*f))*gap*gap*(3-2*gap)*(end===99&&route===0?.083:1);');
 for(const f of ['welcome','promenade-hud']){
    patch('ramble/'+f+'.js',"btn('yard-resume','×','plClose')","btn('open-book','随身手册','openBook')+btn('yard-resume','×','plClose')");
    patch('ramble/'+f+'.js',"icon('arrow'),'plPay')", "'　E'+icon('arrow'),'plPay')");
 }
 sub('post',"<div class=\"guideText\">'+cards.map(a=>","<div class=\"guideText\">'+easy.quickHelp()+'<details class=\"advancedKeys\"><summary>更多操作与快捷键</summary><div>'+cards.map(a=>");
 sub('post',"</p></article>').join('')+'</div><div class=\"row\">","</p></article>').join('')+'</div></details></div><div class=\"row\">");
 sub('post','按 6 或轻点中键挥手','按 6 挥手，轻点中键开手册');
 sub('post','借工具期间车辆仍在行驶','关掉随身手册后车辆继续行驶');
 sub('post','空格刹停后按 Enter 签收','空格刹停后按 E 或 Enter 签收');
 sub('delivery','已停稳 · 按 Enter 签收','已停稳 · 按 E 签收');
 sub('runtime','t+=dt;promptT-=dt;freeView.step(dt);','t+=dt;promptT-=dt;freeView.step(dt);if(!carLink.live)softGrip.maintain();');
 insert('school-trip');insert('shortcuts');
 sub('game','function persist(){try{','function persist(){if(schoolTrip.open())return;try{');
 sub('game','const length=travel?.length||','const length=schoolTrip.road?99:travel?.length||');
 sub('game','if(travel){G.travel=travel;', 'if(schoolTrip.road){G.hazards=[];G.pitCount=0;G.thief=true;G.limit=0}if(travel){G.travel=travel;');
 sub('drive','gas=wheelFree&&(keys.ArrowUp||solo&&keys.KeyW);','gas=wheelFree&&(keys.ArrowUp||solo&&(!G.stick&&G.reverse?keys.KeyS:keys.KeyW));');
 sub('drive','keys.ArrowDown||solo&&keys.KeyS','keys.ArrowDown||solo&&(!G.stick&&G.reverse?keys.KeyW:keys.KeyS)');
 sub('post',' 跳跃版　／　',' 同车出发　／　');
 sub('post',`'<div class="cta">'+btn('yard',`,`'<div class="cta"><div class="quickLaunch">'+btn('school',icon('hand')+(schoolTrip.ready?' 重练第一单':' 新手第一单')+' '+icon('arrow'),'firstTicket')+btn('lan-room',icon('van')+' 同车联机','joinTicket')+'</div>'+btn('yard',`);
 sub('ui','function hud(){if(G.bazaar){bazaar.hud();return}', 'function hud(){easy.hud();if(G.bazaar){bazaar.hud();return}');
 sub('ui',"change('controls',actionCue.keysBar());","change('controls',easy.roadBar());");
 sub('runtime','function pauseGame(show){if(G.bazaar)','function pauseGame(show){if(schoolTrip.open()){schoolTrip.act(show?"pause":"resume");return}if(G.bazaar)');
 sub('runtime','if(G.bazaar?.q&&rideAlbum.key(e.code))','if(easy.handle(e)){e.preventDefault();return}if(G.bazaar?.q&&rideAlbum.key(e.code))');
 sub('runtime','t-md.at<.39&&playing())crewActions.raise()', 't-md.at<.39&&playing())easy.open()');
 sub('runtime','if(softGrip.wheel(e))return;', 'schoolTrip.wheel();if(softGrip.wheel(e))return;');
 sub('runtime','if(G.bazaar){bazaar.step(dt);rideFluid.step(dt);jumpMotion.status();return}','if(G.bazaar){bazaar.step(dt);rideFluid.step(dt);jumpMotion.status();schoolTrip.update();return}');
 sub('runtime','if(G.act||G.actionWheel)banter.stop();if(G.team)G.team.tray=false;', 'if(schoolTrip.road||schoolTrip.state?.loaded)return;if(G.act||G.actionWheel)banter.stop();if(G.team)G.team.tray=false;');
 patch('ramble/welcome.js','update(bar,guide)','update(bar,primary&&!incoming?easy.yardBar(s,h,o):guide)');
 patch('ramble/welcome.js',"对准实物按住左键或右键　'+key('R','找货')+'　'+key('T','道具')","轻点左 / 右键保持伸手　·　再点收回'");
 patch('ramble/welcome.js',"按住鼠标牵引实物　·　滚轮收放　·　F 传给装车搭档","点一下保持伸手　·　扫过货物抓取　·　滚轮收放");
 patch('ramble/promenade-hud.js','update(bar,guide)', 'update(bar,right&&!incoming&&!lamps&&!jumpPost.near(s,id)?easy.yardBar(s,h,o):guide)');
};
