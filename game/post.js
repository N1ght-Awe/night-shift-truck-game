// 邮局的单据、路牌和车内控件。所有插画由 SVG 和实时车辆画面构成。
const winged='<svg viewBox="0 0 86 40" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 11H1m20 7H6m15 7H12M65 11h20m-20 7h15m-15 7h9"/><rect x="26" y="7" width="34" height="24" rx="3"/><path d="m27 10 16 11 16-11M27 30l11-12m20 12L47 18"/></svg>';
const massList=[12,34,18],loadKg=()=>manifestPreview().reduce((s,v,i)=>s+v*massList[i],0);
function cargoArt(i){
 const art=[
 '<path d="M25 10h14v12c0 6 9 9 9 15v17c0 6-32 6-32 0V37c0-6 9-9 9-15Z" fill="#38b9aa" stroke="#155b60" stroke-width="3"/><path d="M25 27q-5 5-5 9v15" stroke="#baffdd" stroke-width="4" fill="none"/><rect x="22" y="6" width="20" height="7" rx="2" fill="#ed5537"/><path d="M16 36q16-5 32 0v14H16Z" fill="#f97642"/><path d="m32 34 9 9-9 9-9-9Z" fill="#ffe49a"/><circle cx="32" cy="43" r="4" fill="#ee543b"/>',
 '<path d="M5 18 31 6l28 11v30L31 59 5 47Z" fill="#e39845" stroke="#643622" stroke-width="3"/><path d="m6 18 25 11 27-12-27-10Z" fill="#ffd28a"/><path d="M31 29v29L58 46V17Z" fill="#b85d2f"/><path d="m16 13 28 11v15l6-3V21L23 10" fill="#ffedae"/><path d="m11 34 14 6v10l-14-6Z" fill="#f9f1d1"/><path d="M14 38v6m4-4v5m3-4v5" stroke="#603829" stroke-width="1.7"/>',
 '<ellipse cx="32" cy="36" rx="27" ry="22" fill="#48934f" stroke="#204b3c" stroke-width="3"/><path d="M28 15q-31 19-4 41M32 16Q17 36 32 57M37 15q27 15 8 38M35 17q13 18 2 39" fill="none" stroke="#95ca59" stroke-width="5"/><path d="M31 16Q33 4 44 10" fill="none" stroke="#305438" stroke-width="4"/><ellipse cx="17" cy="27" rx="6" ry="3" transform="rotate(-40 17 27)" fill="#c4eea8"/>'
 ];
 return '<svg viewBox="0 0 64 64" class="parcelPic">'+art[i]+'</svg>'
}
function avatar(i){
 const id=names[i],c=css(i);
 const hair=id==='闪电'?'#443556':id==='大壮'?'#7b4c25':'#422d31';
 const extra=id==='豆包'?'<g fill="#193041" fill-opacity=".2" stroke="#1e3545" stroke-width="2.4"><circle cx="16" cy="26" r="5.2"/><circle cx="32" cy="26" r="5.2"/><path d="M21 25h6"/></g>':id==='闪电'?'<g fill="#382d56"><rect x="2" y="20" width="7" height="14" rx="3"/><rect x="39" y="20" width="7" height="14" rx="3"/></g>':id==='阿岚'?'<path d="m16 33 8-3 8 3-4 2-4-1-4 1" fill="#462936"/>':id==='小满'?'<rect x="19" y="6" width="10" height="8" rx="2" fill="#fff2ab"/>':'<path d="M24 6v9" stroke="#ffa223" stroke-width="4"/>';
 return '<svg viewBox="0 0 48 48" class="face"><path d="M4 48v-4q20-15 40 0v4" fill="'+c+'"/><rect x="6" y="8" width="36" height="31" rx="10" fill="'+hair+'"/><rect x="10" y="15" width="28" height="25" rx="8" fill="#f5b680"/><path d="M7 16Q5 3 24 3t17 13" fill="'+c+'"/><rect x="4" y="13" width="40" height="6" rx="3" fill="'+c+'"/><path d="M9 18h30" stroke="#251624" stroke-opacity=".35" stroke-width="2"/><path d="M16 25v3m16-3v3m-11 6h6" stroke="#37232b" stroke-linecap="round" stroke-width="2.5"/>'+extra+'</svg>'
}
function homePage(){
 let first=stations[meta.leg%4],next=stations[(meta.leg+1)%4];
 return '<main class="hero"><div class="brand">'+winged+'山 城 邮 运 <i></i> 第 05 车队</div>'+
 '<div class="mark"><h1>夜路<span>快递</span></h1><div class="jet">✦</div></div>'+
 '<div class="subtitle"><i></i>五人一车，货到天亮。<i></i></div>'+
 '<div class="cta">'+btn('start','<div><strong>'+(saved&&saved.cash<Math.min(...palettes[saved.leg%4])?'领免费代送单':saved?'继续跑商':'去货站装车')+'</strong><small>第 '+pad(meta.leg+1)+' 趟　'+first+'　→　'+next+'</small></div>'+icon('arrow'),'ticket')+
 '<div class="twins routes">'+btn('forkRun',icon('van')+'岔路试驾','nightBtn')+btn('trial',icon('map')+'山路试驾','nightBtn')+btn('practice',icon('hand')+'橡皮手练习','nightBtn')+'</div>'+
 '<div class="twins">'+btn('manual',icon('wheel')+(manualStart?'手动挡':'自动挡')+' <i>⇄</i>','choice')+btn('duo',icon('van')+(coop?'双人同屏':'单人换座')+' <i>⇄</i>','choice')+'</div>'+
 '<div class="startHint">'+(manualStart?'I 点火　按住 G 选一挡　Y 松手刹':coop?'左屏方向键开车　·　右屏 2 – 5 轮换协作':'橡皮手练习　·　长按 6 选动作，7 – 0 快捷互动')+'</div></div></main>'+
 '<div class="postFoot"><i></i> 山城夜班　／　'+(saved?'余额 ¥'+meta.cash+'　·　已救场 '+meta.saved+' 次':'本地同屏　·　五席换乘')+'</div>'
}
function routeStamp(){
 const a=road.pose(0),pts=[],dots=[];
 for(let d=0;d<=60;d++){
  const p=road.pose(G.total*d/60);
  const x=16+d*4.48,y=35+30*Math.tanh((p.x-a.x)/35);
  pts.push(x.toFixed(1)+','+y.toFixed(1));
  if(d===0||d===60)dots.push('<circle cx="'+x+'" cy="'+y+'" r="6" stroke="#fff0ca" stroke-width="2" fill="'+(d?'#ff7656':'#59cdb3')+'"/>')
 }
 return '<aside class="stampRoute"><div class="row"><b>'+G.from+'　→　'+G.to+'</b><span>'+G.total+' m</span></div><svg viewBox="0 0 302 72"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffc45c" stroke-width="3.5" stroke-dasharray="6 5"/>'+dots.join('')+'</svg><div class="row"><span>'+G.hazards.length+' 处坑洼　'+(G.cliff?'临崖窄道':G.fork?'分拣岔道':'山城弯路')+'</span><b>'+loadKg()+' kg</b></div></aside>'
}
function crewStrip(){
 return roles.map((role,i)=>{
 const c=crew[i],help=c.loose,radio=G.speaker===i&&t<G.spokeUntil;
 return '<div class="seat '+(i===seat?'on ':'')+(help?'sos ':'')+(radio?'speaking':'')+'" style="--seat:'+css(i)+'"><span>'+(i+1)+'</span>'+avatar(i)+'<strong>'+(help?'救我':role)+'</strong></div>'
 }).join('')
}
function approachingFork(){
 const f=G.fork;
 if(!f||f.finished||G.s<f.start-28||G.s>=f.split||f.chosen)return false;
 const p=nextPit();return !p||p.s>=f.split||p.marked||!!p.pace
}
function forkCall(side){
 const f=G.fork;
 if(!approachingFork())return false;
 if(side===0)side=f.side;
 f.reported=side;f.reporter=names[seat];radioSay(seat,f.target+'走'+(side<0?'左':'右')+'道！','directions',0);return true
}
function billView(){
 const f=G.fork,el=$('waybill');
 if(!f||practice||f.finished||G.s<f.start-29||G.s>f.merge||G.gate){el.hidden=true;return}
 el.hidden=false;
 let msg='认准'+f.target;
 if(f.wrong)msg='进了慢道 · 可以倒回，也可慢行';
 else if(f.chosen===0&&G.s>f.split)msg='避开黄黑带 · 选一侧通过';
 else if(f.correct)msg='直达车道 · 保持到合流';
 else if(!duo&&duty()===1&&approachingFork())msg=f.target+'在'+(f.side<0?'左边　J 报左':'右边　L 报右');
 const meters=Math.ceil(f.split-G.s);
 change('waybill','<i class="'+(f.target==='红灯笼'?'redLantern':'blueMoon')+'"></i><div><small>分拣岔口　'+(meters>0?meters+' m':'减速通过')+'</small><b>'+msg+'</b></div>')
}
function dashUI(){
 drawGate();billView();
 $('play').classList.toggle('atFork',!$('waybill').hidden);
 const rev=!practice&&G.reverse&&(!G.neutral||G.speed>.16)&&G.revView&&(duo||seat===0&&dir().z<-.3)&&!G.gate&&!G.fall&&!crew[0].walking&&!crew[0].loose;
 $('backGuide').hidden=!rev;
 if(rev)$('backGuide').style.setProperty('--video',Math.min(innerHeight*.205,innerWidth*(duo?.5:1)*.64/2.16)+'px');
 $('play').classList.toggle('clutch',!!G.gate);
 $('play').classList.toggle('backup',!!rev);
 const hint=practice?'':(G.gate?'离合断开':G.parking?'手刹':G.neutral?'空挡':!G.engineOn?'熄火':G.shifting?'换挡':G.drift?'甩尾':G.braking?'刹车':'');
 const bar=$('dashStrip');
 bar.hidden=practice||(!duo&&seat!==0);
 if(!bar.hidden)change('dashStrip','<div class="revs">'+Array.from({length:16},(_,i)=>'<i class="'+(G.rpm>(i+.5)*325?'lit':'')+'"></i>').join('')+'</div><span>'+Math.round(G.rpm/100)*100+' rpm</span><b>'+hint+'</b>');
}
function cabHelp(){
 const cards=[
 ['wheel','驾驶与换挡','↑ 油门　↓ 减速　← → 转向　空格刹车<br>Shift 转向漂移　Z 切前进和倒车　U 后视窗<br>I 点火或熄火　Y 手刹　M 切换自动和手动<br>按住 G 踩离合，移动鼠标选挡，松开接合。也可按 G 加 1–5、N 空挡、Z 倒挡。逗号和句号快速降升挡。'],
 ['van','同车配合','H 分屏　1–5 换人　Q 喊话　O 吓贼 3 秒<br>2 读路书，J / K / L 报左、慢、右，司机 Enter 回应。B 报单。5 转头照稳路边信封。<br>3 按 B 找货，按住鼠标下滚，抬起转向亮栏松手。4 按 R 找货，B 挂扣，滚轮调到绿区。也可瞄人系保险。'],
 ['box','借用工具','2–5 号乘员按 Tab，接着按 2 借路书、3 借货钩、4 借绳盘、5 借探灯。镜头留在原来的座位，手里的货也可以继续拿着。换人或离座时归还。<br>借工具期间车辆仍在行驶，司机用方向键和空格控制。'],
 ['pin','去哪儿交货','所有货都留在车上。路边蓝色信封用灯照一下就能验标，分拣可赚奖金。到终点黄色卸货区，空格刹停后按 Enter 签收。<br>没钱进货时，货站免费给一件代送邮包。送到拿运费，丢了还能再接。'],
 ['box','拿起与丢下','对准实物按 E 拾取，手会自动收近，Q 丢下。手上有货时用 T 喊话，空手用 Q。手里有可乐时长按 F 偷喝，会少交一瓶。<br>对准乘客按 6 递货，亮绿后按 E 交出。按住鼠标抓的货，松开鼠标即可交出。'],
 ['hand','同车动作','长按 6 移动鼠标选择，松开做动作。7 抽烟　8 以下犯上　9 胆子肥嘟嘟　0 包的兄弟　− 我嘞个豆　= 不是哥们。<br>看着同伴再做，双人停车时司机按 Enter 接梗。再按同一键或抓取可打断。V 静音。'],
 ['hand','走动与救人','E 上下座　WASD 步行　C 回头　R 找人<br>停车走到司机旁按 E 接手。左右手分别按住鼠标键，向下滚轮收手。按 6 或轻点中键挥手，瞄准队友可击掌，分屏停车时司机按 Enter 接掌。拿货看向乘客按 6，等对方接稳再松手。练习场 T 救人、X 自救、G 赶贼、F 试射。'],
 ['map','跑商与脱困','绑好每单加 8 秒。停车按 Enter 签收。<br>岔路试驾练分道和泊车，山路试驾起步前按 T 练悬空。空格稳车，按 4 切救援，B 挂锚，向下滚轮收绳。<br>P 暂停　V 音效　司机单人也可用 WASD 开车。']
 ];
 $('modal').hidden=false;
 $('modal').innerHTML='<section class="card help"><div class="eyebrow">'+winged+' 夜班随车手册</div><h2>'+(mode==='drive'?'行程暂停'+(practice?'':'　<small>路线 № '+String(seedCode).padStart(5,'0')+'</small>'):'上车指南')+'</h2><div class="guideText">'+cards.map(a=>'<article><b>'+icon(a[0])+' '+a[1]+'</b><p>'+a[2]+'</p></article>').join('')+'</div><div class="row">'+(mode==='drive'?btn('abandon',practice?'退出练习':'放弃本趟','minor'):'')+(mode==='drive'&&!practice?btn('retry','同路重试','minor'):'')+btn('back',mode==='drive'?'继续行程':'知道了','primary')+'</div></section>'
}
