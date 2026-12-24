'use strict';
// 长线地图、中转站、站外支线与玩具统一从这里挂入。短单与训练场另用原长度。
module.exports=function({src,sub,patch,insert,read,has,parts}){
 const before=(k,a,b)=>sub(k,a,b+a),after=(k,a,b)=>sub(k,a,a+b);
 parts.push('ramble/portraits.part');
 for(const file of ['passport','airmail','fish','fairground','guest-art','stationfolk','nightfilm','sideline','routes','atlas','satchel'])if(has(file+'.js'))insert(file);
 patch('dispatch/album.js','     film.push(f);','     if(!q.turned)nightFilm.capture(f);\n     film.push(f);');
 // 距离在确认发车时切到长途。仓库和车库预览仍只构造附近街道。
 sub('game','function setupRoute(repeatSeed){','function setupRoute(repeatSeed,touring=false){');
 sub('game','const length=[370,460,560,650][leg%4]+Math.floor(rnd()*5)*10;', 'const travel=touring?routes.plan(leg,seedCode):null;const length=travel?.length||[370,460,560,650][leg%4]+Math.floor(rnd()*5)*10;');
 before('game',' driveInit();setupFork();',` if(travel){G.travel=travel;G.limit=travel.limit;G.hazards=routes.pits(travel,rnd);G.pitCount=G.hazards.length}\n`);
 sub('game','G.hazards,seedCode,G.fork);','G.hazards,seedCode,G.fork,travel?.stops||[]);');
 before('game',' G.relief=!training',` if(!training&&!trial&&!nightAudit.loading()&&!G.travel&&routes.longHaul())setupRoute(seedCode,true);\n`);
 before('game',' t=0;feed=[];promptT=0;receipt=null;',` if(G.travel)G.travel.original={...meta.up};\n`);
 after('game','outfit.begin();if(G.parcelCase)nightAudit.launch();','routes.begin();');
 before('game',' setupRoute(first);coop=keepDuo;', ' const traveled=G.travel;if(traveled?.original){meta.up={...traveled.original};cart=G.relief?types.map(()=>0):traveled.initialGoods.slice()}');
 sub('game','setupRoute(first);coop=keepDuo;','setupRoute(first,!!traveled);coop=keepDuo;');
 after('game','function startRun(training=false){','routes.reset();');
 after('game','function enterMenu(which){','routes.reset();');
 sub('game','pawReward=catStamp.settle(),net=gross+fare+bonus+rush+relay+pawReward-G.spent;', 'pawReward=catStamp.settle(),enroute=routes.settle(),net=gross+fare+bonus+rush+relay+pawReward+enroute.gain-G.spent-enroute.spent;');
 sub('game','receipt={...G,log,packOk:', 'receipt={...G,enroute,log,packOk:');
 sub('game','meta.cash+=gross+fare+bonus+rush+relay+pawReward;', 'meta.cash+=gross+fare+bonus+rush+relay+pawReward+enroute.gain;');
 after('ui','${catStamp.slip(r)}','${routes.slip(r)}');
 // 站点前后留出平直的停车区，山区仅向右削出小块平台，左侧保留真实落差。
 sub('road','function middleVillage(){return route%4!==1&&end>=580}',`let depots=[];
  const layDistance=s=>depots.length?Math.min(...depots.map(q=>Math.abs(q.s-s))):Infinity;
  function middleVillage(){return !depots.length&&route%4!==1&&end>=580}`);
 sub('road','function townDistance(s){return min(abs(s),','function townDistance(s){return min(layDistance(s),abs(s),');
 sub('road','seedCode=0,forkInfo=null) {','seedCode=0,forkInfo=null,places=[]) {depots=places;');
 sub('road','const yaw=raw*(1-.86*f*f*(3-2*f));',`const gap=clip((layDistance(s)-27)/58);
      const drift=depots.length?.047*sin(s*.0091+phase)*sin(s*.0262+phase2):0;
      const yaw=(raw+drift*alpha)*(1-.86*f*f*(3-2*f))*gap*gap*(3-2*gap);`);
 sub('road','const wall=14+4*a+3*b+2*c,river=', 'const notch=clip((layDistance(s)-29)/13),wall=14+4*a+3*b+2*c,river=');
 sub('road','p(3.8+.11*c,-.04+.48*f),p(4.4+.48*a,2.25*f),p(5.8+.65*c,5.4*f),','p(3.8+.11*c,(-.04+.48*f)*notch),p(4.4+.48*a,2.25*f*notch),p(5.8+.65*c,5.4*f*notch),');
 sub('road','p(6.6+.73*b,8.3*f),p(9+a,wall*f),p(14,wall*f-.2),','p(6.6+.73*b,8.3*f*notch),p(9+a,wall*f*notch),p(14,(wall*f-.2)*notch),');
 sub('road','dressing?.gorge?.(s,row,next,river);','if(layDistance(s)>27)dressing?.gorge?.(s,row,next,river);');
 sub('road','rock(p,3.76,rnd()*3,','if(layDistance(s)>28)rock(p,3.76,rnd()*3,');
 sub('road','pine(s,1,11,row[15][1]','if(layDistance(s)>29)pine(s,1,11,row[15][1]');
 sub('road','if(s%24===0)lamp(s,(s%48===0)?1:-1);','if(s%24===0&&layDistance(s)>24)lamp(s,(s%48===0)?1:-1);');
 sub('road','if(abs(s)>30)pine(s+rnd()*5,i,15','if(abs(s)>30&&layDistance(s)>28)pine(s+rnd()*5,i,15');
 before('road','      const {box,sign}=loc(end-m);','      if(layDistance(end-m)<33)continue;\n');
 if(has('layby-art.js')){
   before('road','  function setRoute(leg,from,to,length,',read('ramble/layby-art.js')+'\n');
   before('road','    for(const h of hazards)hazard(h);','    for(const stop of depots){laybyVillage(stop);laybyLandmark(stop)}\n')
 }
 if(has('landmarks.js')){
   before('road','  function setRoute(leg,from,to,length,',read('ramble/landmarks.js')+'\n');
   before('road','    for(const h of hazards)hazard(h);','    if(depots.length)nightItinerary(depots);\n')
 }
 sub('team','     if(!pick.length)pick=stock.slice();','     if(G.travel?.stops.some(q=>Math.abs(q.s-s)<34))continue;\n     if(!pick.length)pick=stock.slice();');
 sub('walk','G.total>=580?abs(s-G.total*.51):Infinity','G.travel?Math.min(...G.travel.stops.map(v=>abs(v.s-s))):G.total>=580?abs(s-G.total*.51):Infinity');
 // 新入口、地图与行驶中的站牌。
 before('post',"btn('start',icon('box')+' 快捷进货'",`btn('atlas',icon('map')+' 夜班地图 <small>12 站</small>','atlasLaunch')+`);
 after('runtime',"enterMenu('home');requestAnimationFrame(frame);",`\n{const target=/^#(post|nightline)-([1-8])$/.exec(location.hash);if(target){const id=Number(target[2])-1;if(target[1]==='post'||id<4){routes.click('atlas');routes.click((target[1]==='post'?'map-pin-':'map-line-')+id)}}}`);
 before('ui',"if(bazaar.click(a))return;",'if(routes.click(a))return;');
 before('runtime','if(G.bazaar){bazaar.key(e);return}', 'if(routes.routeKey(e))return;');
 after('runtime','platform(dt);physics(dt);teamStep(dt);','routes.step(dt);');
 before('runtime','if(mode==="drive")kitPlay.view();','routes.view();');
 after('runtime','if(G.bazaar)bazaar.pose(c,person,self);roadGags.pose(c,person,self)',';if(!G.bazaar)routes.pose(c,person,self)');
 after('ui','traction.hud();roadGags.hud();','routes.hud();');
 before('ui',"${mode==='market'?btn('yard'", "${mode==='market'?btn('atlas','夜班地图','minor') :''}");
 sub('ui','+" · "+G.total+" m","minor")','+" · "+routes.meters()+" m","minor")');
 sub('post',"+G.total+' m</span></div><svg", "+routes.meters()+' m</span></div><svg");
 sub('ui',"${btn('yard',icon('shop')+' 去下一站逛摊','toNextStall')}${btn('start',",`<div class="nextStops">\${btn('yard',icon('shop')+' 逛'+(trial?'新':r.to)+'货栈','toNextStall')}\${btn('start',`);
 sub('ui',"'下一趟 · 去货站')+icon('arrow'),'primary')}","'快捷进货')+icon('arrow'),'primary')}</div>");
 after('physics','let o=h.o;if(o.dead){hands[i]=null;continue}', 'if(h.berth)continue;');
 after('physics','if(G.bazaar){bazaar.grip(i,false);return}', 'if(G.travel&&sideline.grip(i))return;');
 after('physics','if(G.bazaar){bazaar.drop(i);return}', 'if(G.travel&&sideline.drop(i))return;');
 after('physics','let o=h.o;if(o.dead){hands[i]=null;continue}', 'if(h.postal)continue;');
 after('physics','if(G.bazaar){bazaar.grip(i,false);return}', 'if(G.travel&&stationfolk.grip(i))return;');
 after('physics','if(G.bazaar){bazaar.drop(i);return}', 'if(G.travel&&stationfolk.drop(i))return;');
 after('physics','function label(o){',"if(o.kind==='postcard')return '站长手信';");
 after('physics','function windHand(h,step){','if(h.postal){h.len=clamp(h.len-step*1.57,.52,7.5);if(step>.02)h.reeled=true;return}');
 if(has('fish.js')){
   after('physics','let o=h.o;if(o.dead){hands[i]=null;continue}', 'if(h.fishLine)continue;');
   after('physics','if(G.bazaar){bazaar.grip(i,false);return}', 'if(G.travel&&fishRun.grip(i))return;');
   after('physics','if(G.bazaar){bazaar.drop(i);return}', 'if(G.travel&&fishRun.drop(i))return;');
   before('runtime',"if(roadGags.key(e.code))return;", 'if(G.travel&&fishRun.key(e.code))return;');
   after('runtime','rideFluid.finish(c,person,self)',';if(G.travel)fishRun.paint(c,person,self)');
 }
 if(has('fairground.js')){
   before('cargo',"case 'openCan':", "case 'ffShake':case 'ffSpray':case 'ffFish':case 'ffBoing':fairground.sound(name,tone,noise);break;");
   before('runtime',"if(roadGags.key(e.code))return;", 'if(fairground.key(e.code))return;');
   after('runtime','if(playing())roadGags.release(e.code);','if(playing())fairground.release(e.code);');
   after('runtime','||roadGags.driverLook()','||fairground.driverLook()');
   after('runtime','roadGags.cancel();','fairground.cancel();');
   after('runtime','rideActing.step(dt);','fairground.step(dt);');
   after('runtime','if(mode===\'drive\')roadGags.view();',"if(mode==='drive')fairground.view();");
   after('runtime','roadGags.pose(c,person,self)',';if(!G.bazaar)fairground.pose(c,person,self)');
   before('elastic','roadGags.hand(c,j,self)||','(!G.bazaar&&fairground.hand(c,j,self))||');
   after('ui','traction.hud();roadGags.hud();','fairground.hud();');
 }
};
