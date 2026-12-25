// 局域网试跑大厅。网页不请求网站，不开端口；原生桥在 EXE 中按需启用。
const carLink=(()=>{
 const bridge=window.nightCarLink===2&&window.chrome?.webview;
 let glass,addresses=[],ticket='',me=-1,table=[0,-1,-1,-1,-1],ready=0,old=null,modeName='',message='',seed=0,seenAt=0,phaseId=0;
 let looks=[0,1,2,3,4],lastTicket='',callout='',joinWatch=0;
 const look=()=>looks.slice();
 const lookOK=a=>validTable(a)&&a.every(i=>i>=0);
 const hosting=()=>me===0,here=()=>table[me]??-1;
 const send=(cmd,s='')=>{if(longLink.transmit(cmd,s))return;if(bridge)bridge.postMessage('nc2|'+cmd+'|'+s)};
 const packet=(arr,sample=false)=>send(sample?'sample':'packet',JSON.stringify(arr));
 const emit=(kind,...args)=>packet([kind,phaseId,...args]);
 
 const connected=()=>table.filter(i=>i>=0).length;
 const inPlay=()=>!!old&&(modeName==='yard'||modeName==='ride');
 const occupied=i=>i>=0&&table.includes(i);
 const validTable=a=>Array.isArray(a)&&a.length===5&&a.every(v=>Number.isInteger(v)&&v>=-1&&v<5)&&a[0]>=0&&a.filter(v=>v>=0).every((v,i,b)=>b.indexOf(v)===i);
 const node=(id,text,cls='')=>'<button data-lan="'+id+'" class="'+cls+'">'+text+'</button>';
 const make=()=>{
   if(!glass){
     glass=document.createElement('div');glass.id='roomGlass';glass.hidden=true;document.body.append(glass)
   }
 };
 function popup(tag,title,body,foot='',cls=''){
   make();glass.hidden=false;glass.innerHTML='<section class="roomPanel '+cls+'"><div class="postmark">'+postArt.wing+tag+'<i>联机试跑</i></div><h2>'+title+'</h2>'+body+
     '<div class="roomMessage" role="status"></div><footer>'+foot+'</footer></section>';status(message)
 }
 function status(msg){message=msg||'';const el=glass?.querySelector('.roomMessage');if(el){el.textContent=message;el.hidden=!message}}
 function front(msg=''){clearTimeout(joinWatch);longLink.quiet();
   modeName='front';message=msg;
   const opt=longLink.button;
   const lanes='<div class="wireRoute"><header>'+icon('radio')+' <b>在不同地方</b> <i>异地直连</i></header>'+
      '<p>房主发一张邀请，朋友回一句回执，房主确认后进房。每位朋友各用一张。</p><div>'+opt('host','异地邀请　→','go')+opt('guest','填写邀请','join')+'</div></div>';
   const direct=bridge?'<div class="wireLocal"><h3>'+icon('group')+' 同一局域网 <small>同网或已组网的朋友用这里</small></h3>'+
     '<div class="lanSplit"><div><label for="lanAddr">本机地址</label><select id="lanAddr" aria-label="本机地址"></select>'+node('host','创建局域网房间')+'</div>'+
     '<div><label for="lanCode">完整局域网口令</label><input id="lanCode" autocomplete="off" spellcheck="false" maxlength="120" placeholder="内网地址:端口#口令">'+node('join','加入局域网房间','join')+'</div></div></div>':
     '<div class="roomHelp">异地邀请可在此浏览器中使用。内网短口令需要 Windows EXE。<br>一台电脑也能直接按 H 双人同屏。</div>';
   popup('同车出发　/　2 – 5 人','和朋友一起上车',lanes+direct+
     '<div class="wireFine">同一版游戏 · 有几人上几人 · 只开短线，独立试跑钱包。局域网直连未加密，只在可信网络内使用。</div>',
      node('close','返回首页')+node('duo','本机双人同屏'),'wide');
   if(bridge){
     $('lanCode').value=lastTicket;
     updateAddresses();send('list')
   }
 }
 function updateAddresses(){
   const el=$('lanAddr');if(!el)return;
   const prev=el.value;el.textContent='';
   for(const a of addresses){const opt=document.createElement('option');opt.value=a;opt.textContent=a==='127.0.0.1'?'本机自测（仅本机）':a;el.append(opt)}
   if(addresses.includes(prev))el.value=prev;
   el.onchange=()=>{if(el.value==='127.0.0.1')status('该地址仅供本机测试。邀请同网朋友请选择其他地址。');else status('')};
   if(addresses.length&&/^(没有找到局域网地址|暂未发现可用的局域网地址)/.test(message))status('');
   if(message)return;
   if(!addresses.length){status('没有找到局域网地址，请连接 Wi-Fi 或网线后刷新。');return}
   if(addresses.length===1&&addresses[0]==='127.0.0.1')status('暂未发现可用的局域网地址，当前只有本机测试。')
 }
 function lobby(note=''){
   clearTimeout(joinWatch);
   modeName='lobby';message=note;
   if(longLink.popup)return;
   const host=hosting(),remote=longLink.active;
   const rows=Array.from({length:5},(_,i)=>{
     const id=table.indexOf(i),own=me===id,free=id<0;
     const action=host&&i!==0&&!free?'drive-'+i:!own&&free?'seat-'+i:'';
     const subtitle=free?'未上车':(id===0?'房主':'乘员')+((ready>>id)&1||id===0?' · 就绪':' · 等待');
     const c=free?'empty':own?'mine':'';
     const face=names.indexOf(lineup.name(looks[i]));
     return '<button class="roomSeat '+c+'" style="--paint:'+css(face)+'" '+(action?'data-lan="'+action+'"':'disabled')+'><i>'+(free?icon('group'):avatar(face))+'</i><b>'+lineup.name(looks[i])+(own?' · 我':'')+'</b><span>'+(free?'空位':i?'自由行动':'先开车')+'</span><small>'+subtitle+'</small></button>'
   }).join('');
   const all=table.every((v,i)=>v<0||!i||(ready>>i&1));
   const main=host?node('start','一起去装货　→','go'):node('ready',(ready>>me&1)?'取消准备':'我准备好了','go');
   const info=remote?'<div class="wireLobby">'+icon('radio')+' <b>异地直连</b> '+(host&&connected()<5?longLink.lobby():'')+'</div>':
     host?'<div class="joinCode"><input id="shareLan" aria-label="房间口令" readonly spellcheck="false">'+node('copy','复制内网口令')+'</div><small class="wireAddrTip">仅限同一网络。朋友在外地？请关闭本房间，返回选「异地邀请」。</small>':'';
   popup('候车室　·　'+connected()+' 人已到','松灯镇　→　月牙港',
     info+'<div class="roomSeats">'+rows+'</div><div class="roomHelp">'+(host?'点同伴的头像可以交方向盘。':'点空位可以换人物，也可以主动接方向盘。')+
     ' 空位不会补人。<br>谁都能搬货、查路、拿邮包、盖戳、救人。到站前停车也能换人开。</div>',
     node('close',host?'关闭房间':'退出房间')+(here()>0?node('volunteer','我先开车'):'')+main,'wide');
   if(host){
     if(!remote)$('shareLan').value=ticket;
     const b=glass.querySelector('[data-lan=start]');b.disabled=!all||connected()<2;
     if(b.disabled&&!note)status(connected()<2?'来一位朋友就能发车。':'等上车的朋友准备好。')
   }
 }
 function sync(){
   if(!hosting())return;
   emit('lobby',table,ready,modeName==='lobby'?1:0,looks)
 }
 function reset(){
   if(old){
     roomSim.clear();if(G.bazaar)bazaar.leave();
     document.body.classList.remove('roomRun');
     meta=old.meta;coop=old.coop;manualStart=old.manualStart;old=null;
     trial=false;pause=false;enterMenu('home')
   }
 }
 function disconnect(note=''){
   send('leave');modeName='';ticket='';me=-1;table=[0,-1,-1,-1,-1];ready=0;phaseId=0;
   reset();if(glass)glass.hidden=true;
   clearTimeout(joinWatch);looks=[0,1,2,3,4];if(note)front(note)
 }
 function share(){
   if(!ticket||!hosting())return;
   const input=$('shareLan');input.focus();input.select();
   try{if(document.execCommand('copy')){status('已复制完整口令，可以私下发给队友。');return}}catch{}
   status('已选中完整口令，按 Ctrl + C 复制。')
 }
 function rideStart(stage,code,cargo=null,stats=null){
   if(!old)old={meta,coop,manualStart};
   modeName=stage;seed=code;message='';glass.hidden=true;seenAt=performance.now();
   roomSim.begin(stage,code,cargo,stats)
 }
 function begin(){
   if(!hosting()||modeName!=='lobby'||connected()<2||table.some((v,i)=>v>=0&&i&&!(ready>>i&1)))return;
   send('lock','1');const code=1+Math.floor(Math.random()*99988);
   phaseId++;emit('load',code,table,looks);rideStart('yard',code)
 }
 function go(cargo,stats){
    if(!hosting()||modeName!=='yard')return;
    phaseId++;emit('drive',seed,cargo,stats);rideStart('ride',seed,cargo,stats)
 }
 function back(){
   if(!hosting())return;
   modeName='lobby';reset();ready=0;send('lock','0');phaseId++;sync();lobby()
 }
 function result(summary){
   modeName='done';roomSim.freeze();message='';
   const [sec,cost,sell,stamps,relay,saves,counts,broken]=summary;
   const earn=sell+stamps*12+relay*6-cost;
   const rows=counts.map((r,i)=>!occupied(i)&&!r.some(Boolean)?'':'<div class="roomStat" style="--paint:'+css(i)+'"><strong>'+names[i]+'</strong><small>'+(!i?'驾驶　':'')+'装 '+r[0]+' 件 · 接 '+r[1]+' 次 · 戳 '+r[2]+' 枚 · 救 '+r[3]+' 次</small></div>').join('');
   popup('月牙港　·　签收　'+sec+' 秒','全车合计　'+(earn>0?'+':'')+'¥'+earn,
     '<p>进货 −¥'+cost+'　售出 +¥'+sell+'<br>盖戳 '+stamps+' 枚 +¥'+stamps*12+'　接力 '+relay+' 次 +¥'+relay*6+'<br>损失 '+broken+' 件，已从售出货款里剔除。仅计本次试跑。</p><div class="roomStats">'+rows+'</div>',
     node('close',hosting()?'关闭房间':'离开房间')+(hosting()?node('back','回候车室再来一单','go'):'<small>等房主返回候车室</small>'))
 }
 function end(summary){if(hosting()){emit('end',summary);result(summary)}}
 function handWheel(id){
   if(!hosting()||!Number.isInteger(id)||table[id]<=0||table[id]==null)return;
   const n=table[id],j=table.indexOf(0);
   if(j<0)return;
   if(modeName==='lobby'){
      [table[id],table[j]]=[table[j],table[id]];[looks[n],looks[0]]=[looks[0],looks[n]];
      ready=0;sync();lobby(lineup.name(looks[0])+'先开车，大家准备好就出发。');return
   }
   if(inPlay())roomSim.requestDriver(n)
 }
 function transfer(n){
    if(!hosting()||!inPlay()||n<=0||!occupied(n))return;
    const id=table.indexOf(n),j=table.indexOf(0);
    table[id]=0;if(j>=0)table[j]=n;
    [looks[0],looks[n]]=[looks[n],looks[0]];
    phaseId++;
    emit('swap',n,table,looks);
    roomSim.rotate(n)
 }
 function seatChange(id,to){
   if(!hosting()||modeName!=='lobby'||!Number.isInteger(to)||to<1||to>4||table[id]<0||table.includes(to))return;
   const from=table[id];[looks[from],looks[to]]=[looks[to],looks[from]];ready&=~(1<<id);sync();lobby()
 }
 function act(a){
   if(a==='close'){disconnect();return}
   if(a==='duo'){disconnect();coop=true;bazaar.open();return}
   if(a==='refresh'){send('list');return}
   if(a==='host'||a==='join'){
     if(modeName!=='front'||!bridge)return;
     let val=(a==='host'?$('lanAddr'):$('lanCode')).value.trim();
     if(a==='join'){
       val=val.normalize('NFKC').replace(/[\s\u200b-\u200f\ufeff]/g,'').replace(/。/g,'.');
       if(/^NC[0-9]+-/.test(val)){longLink.choose(false);$('wireInput').value=val;return}
       const t=val.match(/(?:^|[^0-9])((?:\d{1,3}\.){3}\d{1,3}:\d{1,5}#\d{8})(?:$|[^0-9])/);
       if(!t){status('局域网口令格式应为 地址:端口#八位数字。异地请点上方「填写邀请」。');return}
       lastTicket=val=t[1];
     }
     if(!val){status(a==='host'?'请选择本机地址。':'请先粘贴朋友的完整口令。');return}
     message='';modeName='wait';clearTimeout(joinWatch);
     joinWatch=setTimeout(()=>{if(modeName==='wait')disconnect('没有收到房主的回应。异地请用「异地邀请」，同一网络请核对房间和防火墙。')},14500);send(a,val);
     popup('同车联机',a==='host'?'正在准备车位…':'正在连接房主…','<p>直接连接所选地址。</p>',node('close','取消'));return
   }
   if(a==='volunteer'&&modeName==='lobby'){if(hosting())handWheel(me);else emit('pilot');return}
   if(a==='start'){begin();return}
   if(a==='ready'&&me>0){emit('ready',1-(ready>>me&1));return}
   if(a==='copy'){share();return}
   if(a==='back'){back();return}
   if(a.startsWith('drive-')&&hosting()){
      const i=table.indexOf(+a.slice(-1)),j=table.indexOf(0);
      if(i<0||j<0)return;handWheel(i);return
   }
   if(a.startsWith('seat-')){const n=+a.slice(-1);if(hosting())seatChange(0,n);else emit('seat',n);return}
   if(inPlay())roomSim.menu(a)
 }
 function data(id,arr){
   if(!Array.isArray(arr)||arr.length<2||arr.length>18)return;
   const [cmd,num,a,b,c,d]=arr;
   if(!Number.isSafeInteger(num)||num<0)return;
   if(hosting()){
      if(id<=0||id>4||table[id]<0||num!==phaseId)return;
      if(modeName==='lobby'&&cmd==='ready'&&(a===0||a===1)){ready=ready&~(1<<id)|a<<id;sync();lobby();return}
      if(modeName==='lobby'&&cmd==='pilot'){handWheel(id);return}
      if(modeName==='lobby'&&cmd==='seat'){seatChange(id,a);return}
      if(inPlay()&&cmd==='k')roomSim.receive(table[id],a);
      return
   }
   if(id!==0||me<1||num<phaseId)return;
   seenAt=performance.now();
   if(cmd==='lobby'&&validTable(a)&&a[me]>=0&&Number.isInteger(b)){
     if(!lookOK(d))return;looks=d.slice();table=a.slice();ready=b;phaseId=num;
     if(inPlay()&&!c)lineup.network();
     if(c||modeName==='wait'){modeName='lobby';reset();lobby()}return
   }
   if(cmd==='swap'&&inPlay()&&num===phaseId+1&&Number.isInteger(a)&&a>=1&&a<5&&validTable(b)&&b[me]>=0&&lookOK(c)){
     table=b.slice();looks=c.slice();phaseId=num;roomSim.rotate(a);return
   }
   if(cmd==='load'&&lookOK(c)&&validTable(b)&&b[me]>=0&&Number.isInteger(a)&&a>0&&a<100000){
     table=b.slice();looks=c.slice();phaseId=num;rideStart('yard',a);return
   }
   if(cmd==='drive'&&modeName==='yard'&&Number.isInteger(a)&&a===seed&&roomSim.manifest(b,c)){
     phaseId=num;rideStart('ride',a,b,c);return
   }
   if(inPlay()&&num===phaseId){
     if(cmd==='s')roomSim.apply(a);
     if(cmd==='end'&&roomSim.summaryOK(a))result(a)
   }
 }
 function receive(msg){
   if(typeof msg!=='string'||!msg.startsWith('nc2|'))return;
   const payload=msg.slice(4),p=payload.indexOf('|'),a=payload.slice(0,p),v=payload.slice(p+1),id=+v;
   if(a==='list'){addresses=v.split(',').filter(x=>/^\d+(\.\d+){3}$/.test(x));updateAddresses();return}
   if(!modeName)return;
   if(a==='error'){disconnect(v.slice(0,192));return}
   if(a==='host'&&modeName==='wait'){clearTimeout(joinWatch);looks=[0,1,2,3,4];
      me=0;ticket=v;table=[0,-1,-1,-1,-1];ready=0;lobby();return
   }
   if(a==='joined'&&id>=1&&id<=4&&Number.isInteger(id)){me=id;return}
   if(a==='data'){
      const j=v.indexOf('|');if(j<1)return;
      let packet;try{packet=JSON.parse(v.slice(j+1))}catch{return}
      data(+v.slice(0,j),packet);return
   }
   if(!hosting()||!Number.isInteger(id)||id<1||id>4)return;
   if(a==='add'&&modeName==='lobby'){
      table[id]=[1,2,3,4].find(s=>!table.includes(s))??-1;ready&=~(1<<id);sync();lobby()
   }else if(a==='drop'){
      const who=table[id];table[id]=-1;ready&=~(1<<id);
      if(who===0&&!inPlay()){const i=table[0];table[0]=0;[looks[i],looks[0]]=[looks[0],looks[i]]}
      if(inPlay()&&who>=0){
         if(connected()<2){if(who===0){const i=table[0];table[0]=0;[looks[i],looks[0]]=[looks[0],looks[i]]}back();lobby('朋友都下车了。房间保留，可以重新邀请。');return}
         roomSim.drop(who);if(who===0){roomSim.emergency();transfer(table[0])}else lineup.network()
      }
      sync();if(modeName==='lobby')lobby('一名乘员已下车。')
   }
 }
 if(bridge)bridge.addEventListener('message',e=>receive(e.data));
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.go==='lan-room'){e.stopImmediatePropagation();front();return}
   if(b.dataset.lan!=null){e.preventDefault();e.stopImmediatePropagation();act(b.dataset.lan)}
 },true);
 function key(e){
   if(!modeName||e.code==='F11'||e.code==='F12')return false;
   if(longLink.popup)return longLink.key(e);
   if(inPlay())return roomSim.key(e);
   if(e.code==='Escape'){disconnect();return true}
   if(e.target?.tagName==='INPUT'||e.target?.tagName==='SELECT'){
     if(e.code==='Enter'&&e.target.id==='lanCode'){act('join');return true}
     return false
   }
   if(!e.repeat&&e.code==='Enter'&&modeName==='lobby'){act(hosting()?'start':'ready');return true}
   return false
 }
 function wireInit(asHost){
   modeName=asHost?'lobby':'wait';ticket='';me=asHost?0:-1;ready=phaseId=0;table=[0,-1,-1,-1,-1];looks=[0,1,2,3,4]
 }
 function abortRemote(){modeName='front';me=-1;ticket='';ready=phaseId=0}
 return {front,transfer,ingress:s=>receive('nc2|'+s),wireInit,abortRemote,showLobby:()=>lobby(),look,hosting,here,occupied,connected,packet,emit,disconnect,go,end,key,begin,back,act,popup,node,send,
   get seq(){return phaseId},get live(){return inPlay()},get active(){return !!old},get panel(){return glass},
   get yard(){return modeName==='yard'},get road(){return modeName==='ride'},get guest(){return inPlay()&&me>0},
   get age(){return performance.now()-seenAt},get stage(){return modeName},get driver(){return table[0]===0}}
})();
