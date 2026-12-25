// 只在玩家明确生成或接受邀请后创建 WebRTC 数据通道。没有通讯录、服务器注册、音视频或外部脚本。
// 每个客人各用一份邀请和回执，房主依旧掌管既有游戏逻辑。
const longLink=(()=>{
 const version='NC4',codec='night-courier-v4',speaker='stun:stun.cloudflare.com:3478';
 const L=()=>carLink,html=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let account=null,host=false,locked=false,focusPeer=null,input='',ui='',error='',tmp=null;
 let peers=new Map(),closing=false,waiter=0;
 const active=()=>account!==null,button=(go,caption,css='')=>'<button data-wire="'+go+'" class="'+css+'">'+caption+'</button>';
 const localErr=msg=>{error=msg;const out=document.getElementById('wireState');if(out){out.textContent=msg;out.hidden=!msg}};
 function view(title,content,foot){
   L().popup('异地好友　·　2 – 5 人',title,'<div class="wirePanel">'+content+'<p id="wireState" role="alert"'+(!error?' hidden':'')+'>'+html(error)+'</p></div>',foot,'wide');
   const hint=L().panel.querySelector('.roomMessage');if(hint)hint.hidden=true;
 }
 const privacy='<div class="wirePrivacy">'+icon('pin')+' 生成时向 Cloudflare STUN 查询网络地址。两端会互相获知连接地址，邀请与回执只发给信任的朋友。游戏不用麦克风和摄像头。</div>';
 const optional=()=>'<details class="relayOptions"><summary>校园网、运营商限制或直连失败？设置可选中继</summary><p>没有可用的 TURN 服务就留空。也可以先用自己已有的虚拟局域网，再用「同一局域网」入口。请勿在这里填 QQ 密码。</p><label>TURN 地址<input id="wireServer" maxlength="226" placeholder="turns:域名:443?transport=tcp" autocomplete="off"></label><div><label>临时用户名<input id="wireUser" maxlength="232" autocomplete="off"></label><label>临时凭证<input type="password" id="wirePass" maxlength="400" autocomplete="off"></label></div><small>只在本次连接中使用，请向自己的中继服务获取。</small></details>';
 const linkValid=()=>typeof RTCPeerConnection==='function'&&typeof crypto?.getRandomValues==='function';
 function choose(create,msg=''){
   error=msg;ui=create?'create':'join';
   if(!linkValid()){error='此环境不支持 WebRTC，请更新 WebView2 运行时，或用新版 Edge 打开随包 HTML。';view('无法使用异地直连','',button('back','返回'));return}
   view(create?'给一位朋友发邀请':'收到朋友的邀请了？',
      '<div class="wireSteps">'+['房主发邀请','朋友回传回执','房主粘贴，进房'].map((x,i)=>'<b class="'+(i===(create?0:1)?'hot':'')+'">'+(i+1)+'　'+x+'</b>').join('')+'</div>'+
      (create?'<p>每位朋友用不同的邀请。双方保持此页打开，通过聊天软件互传两段文字。直连不通时可以用自己的中继。</p>':
         '<label>粘贴朋友发来的邀请<textarea id="wireInput" spellcheck="false" maxlength="24576" placeholder="NC4-I-…">'+html(input)+'</textarea></label>')+
      optional()+privacy,button('back',active()?'回到候车室':'返回')+button(create?'offer':'answer',create?'生成邀请　→':'生成回执　→','go'));
   if(!create)$('wireInput')?.focus();
 }
 function config(){
   const u=$('wireServer')?.value.trim(),a=$('wireUser')?.value.trim(),p=$('wirePass')?.value;
   const iceServers=[{urls:speaker}];
   if(u||a||p){
     if(!u||!a||!p||!/^turns?:[a-zA-Z0-9.-]+(:[0-9]{1,5})?(\?transport=(tcp|udp))?$/.test(u))throw Error('中继须完整填写地址、临时用户名和凭证，或全部留空。');
     iceServers.push({urls:u,username:a,credential:p})
   }
   return {iceServers,iceCandidatePoolSize:0,bundlePolicy:'max-bundle'}
 }
 function random(){
   const u=new Uint8Array(12);crypto.getRandomValues(u);return Array.from(u,n=>n.toString(16).padStart(2,'0')).join('')
 }
 async function pack(type,id,sdp){
   const plain=new TextEncoder().encode(JSON.stringify([id,sdp]));
   let d=plain,kind='N';
   try{d=new Uint8Array(await new Response(new Blob([plain]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());kind='Z'}catch{}
   return version+'-'+type+'-'+kind+btoa(String.fromCharCode(...d)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'')+'.'
 }
 async function unpack(raw,type,expected){
   const v=raw.normalize('NFKC').replace(/[\s\u200b-\u200f\ufeff]/g,'');
   if(/(?:\d{1,3}\.){3}\d+:\d+#\d{8}/.test(v))throw Error('这是局域网口令。两个人在不同地方，请让房主选「异地邀请」重新生成 NC4-I 开头的邀请。');
   if(!v)throw Error(type==='I'?'请先粘贴房主发的邀请。':'请先粘贴朋友回传的回执。');
   const m=v.match(/NC4-([IR])-([NZ])([A-Za-z0-9_-]+)(?:\.|。|$)/);
   if(!m&&/NC\d+-[IR]-/.test(v)&&!v.includes(version+'-'))throw Error('邀请版本不同。双方请打开同一版游戏，由房主重新生成 NC4-I 邀请。');
   if(!m||m[3].length>19456)throw Error('请重新复制从 NC4 开头到最后一个句点的完整内容。');
   if(m[1]!==type)throw Error(type==='I'?'这里要粘贴邀请，回执是发给房主的。':'这是房主的邀请。请粘贴朋友发回的 NC4-R 回执。');
   let result;
   try{
     let data=Uint8Array.from(atob(m[3].replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0));
     if(m[2]==='Z'){
       const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),chunks=[];let len=0;
       for(;;){const {value,done}=await reader.read();if(done)break;
         if((len+=value.length)>18000){reader.cancel();throw Error()}
         chunks.push(value)
       }
       data=await new Blob(chunks).arrayBuffer()
     }
     result=JSON.parse(new TextDecoder().decode(data))
   }catch{throw Error('复制内容不完整，检查有没有丢掉中间一段，或请朋友重新生成。')}
   if(!Array.isArray(result)||result.length!==2||typeof result[0]!=='string'||!/^[0-9a-f]{24}$/.test(result[0])||typeof result[1]!=='string')throw Error('邀请格式有误，请重新生成。');
   const [id,sdp]=result;
   if(expected&&id!==expected)throw Error('这张回执和当前邀请不匹配。每张邀请只对应一位朋友，请让对方使用页面上的新邀请。');
   if(!sdp.startsWith('v=0\r\n')||sdp.length>17500||sdp.split('\nm=').length!==2||!/\nm=application 9 UDP\/DTLS\/SCTP webrtc-datachannel\r?\n/.test(sdp.replace(/m=application \d+ /,'m=application 9 '))||
     !/\na=fingerprint:sha-256 /i.test(sdp)||!/\na=ice-ufrag:/.test(sdp)||!/\na=ice-pwd:/.test(sdp)||!/\na=candidate:/.test(sdp))throw Error('没有有效的游戏连接信息，请确认使用同版游戏生成的完整邀请。');
   return {id,sdp}
 }
 function teardown(p){
    if(!p||p.closed)return;
    p.closed=true;if(p.abortGather)p.abortGather();p.abortGather=null;clearTimeout(p.timeout);clearTimeout(p.waitDrop);clearInterval(p.ping);clearTimeout(p.gather);
    if(peers.get(p.slot)===p)peers.delete(p.slot);
    if(p===focusPeer)focusPeer=null;
    if(p.dc){p.dc.onmessage=p.dc.onclose=p.dc.onopen=p.dc.onerror=null;try{p.dc.close()}catch{}}
    const conn=p.pc;
    if(conn){conn.onconnectionstatechange=conn.ondatachannel=conn.onicecandidate=conn.onicegatheringstatechange=null;try{conn.close()}catch{}}
    p.code=null;p.pc=p.dc=null
 }
 function close(){
    closing=true;waiter++;for(const p of [...peers.values()])teardown(p);
    account=null;host=false;locked=false;focusPeer=null;input='';ui=error='';tmp=null;closing=false
 }
 function fail(p,why){
    if(p?.closed||closing)return;
    const had=p?.joined,slot=p?.slot;teardown(p);
    if(had){
      if(host)L().ingress('drop|'+slot);
      else L().disconnect('与房主的异地连接中断，单机进度已保留。请让房主重新邀请。');
      return
    }
    const creating=host||ui==='create';
    if(!host){L().abortRemote();close()}
    else if(L().stage!=='lobby')return;
    choose(creating,why)
 }
 function transmit(cmd,x){
   if(!active())return false;
   if(cmd==='leave'){close();return true}
   if(cmd==='lock'){locked=x==='1';if(locked&&focusPeer&&!focusPeer.joined)teardown(focusPeer);return true}
   if(cmd==='packet'||cmd==='sample'){
     for(const p of peers.values()){
       if(!p.joined||p.dc?.readyState!=='open')continue;
       if(cmd==='sample'&&p.dc.bufferedAmount>36000)continue;
       if(p.dc.bufferedAmount>780000){fail(p,'连接过慢，发送失败。');continue}
       try{p.dc.send(x)}catch{fail(p,'网络断开，重新邀请试试。')}
     }
   }
   return true
 }


 const badRoute='双方已交换信息，但没有打通连接。请换网络再生成邀请，或设置可用的 TURN 中继、改用已有的虚拟局域网。';
 function watch(p,ms,msg){clearTimeout(p.timeout);p.timeout=setTimeout(()=>fail(p,msg),ms)}
 function wrap(p,dc){
   if(p.closed||dc.label!==codec||p.dc){dc.close();return}
   p.dc=dc;
   const end=()=>fail(p,'连接已断开，请重新交换邀请与回执。');
   dc.onclose=dc.onerror=end;
   dc.onopen=()=>{
     if(!host){dc.send('HERE:'+p.id);watch(p,18000,'房主没有确认。请检查版本、房间状态并重新邀请。')}
     else watch(p,19000,'朋友没有确认连接，请重新邀请。');
   };
   let start=performance.now(),count=0;
   dc.onmessage=e=>{
     const x=e.data,now=performance.now();
     if(p.closed)return;
     if(now-start>1000){count=0;start=now}
     if(typeof x!=='string'||x.length>(host?1536:49152)||++count>180){end();return}
     if(!p.joined){
       if(host){
          if(x!=='HERE:'+p.id||locked||L().stage!=='lobby'){end();return}
          dc.send('OK:'+p.slot)
       }else if(!/^OK:[1-4]$/.test(x)){end();return}
       clearTimeout(p.timeout);p.joined=true;p.code=null;focusPeer=null;ui='';input='';error='';
       if(host)L().ingress('add|'+p.slot);else L().ingress('joined|'+x.slice(-1));
       p.last=now;
       p.ping=setInterval(()=>{
         if(p.closed||dc.readyState!=='open')return;
         if(performance.now()-p.last>29000){end();return}
         try{dc.send('.')}catch{end()}
       },4300);
       return
     }
     p.last=now;
     if(x!=='.'&&x[0]==='['&&x.endsWith(']'))L().ingress('data|'+p.slot+'|'+x)
   }
 }
 function create(cfg,id,slot){
   if(peers.has(slot))throw Error('这个位置已经有朋友了。');
   const pc=new RTCPeerConnection(cfg),p={pc,id,slot,closed:false,joined:false};
   peers.set(slot,p);focusPeer=p;
   pc.onconnectionstatechange=()=>{
     if(p.closed)return;
     const x=pc.connectionState;
     if(x==='connected'){clearTimeout(p.waitDrop);p.waitDrop=0}
     if(x==='disconnected'&&!p.waitDrop)p.waitDrop=setTimeout(()=>fail(p,badRoute),10500);
     if(x==='failed'||x==='closed')fail(p,badRoute)
   };
   if(host)wrap(p,pc.createDataChannel(codec,{ordered:true}));
   else pc.ondatachannel=e=>wrap(p,e.channel);
   return p
 }
 async function gather(p,desc){
   const pc=p.pc;
   await pc.setLocalDescription(desc);
   await new Promise(resolve=>{
      let done=false;
      const finish=()=>{if(done)return;done=true;clearTimeout(p.gather);pc.onicegatheringstatechange=null;resolve()};
      pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')finish()};
      if(pc.iceGatheringState==='complete')finish();else p.gather=setTimeout(finish,6200);
      p.abortGather=finish
   });
   if(p.closed)return;
   p.abortGather=null;
   const sdp=pc.localDescription.sdp;
   if(!sdp.includes('a=candidate:'))throw Error('本机没找到网络候选地址，请检查网络连接或换个网络。');
   p.outer=/ typ (?:srflx|relay|prflx) /.test(sdp)||/a=candidate:.*udp \d+ [23][0-9a-f]{3}:/i.test(sdp);
   p.relay=/ typ relay /.test(sdp);
   p.code=await pack(host?'I':'R',p.id,sdp);
   if(p.closed||p.joined)return;
   watch(p,6*60*1000,'上一份连接信息已超时，请重新生成邀请。');
   ready(p)
 }
 function ready(p){
   ui=host?'offer':'answer';error='';
   const type=host?'邀请':'回执';
   view(host?'把邀请发给朋友':'把回执发回给房主',
    '<div class="wireSteps"><b class="hot">① 发邀请</b><b class="'+(host?'':'hot')+'">② 回传回执</b><b>③ 房主确认</b></div>'+
    '<label>我的'+type+'　·　仅供一人使用<div class="wireCopy"><textarea id="wireCopy" readonly spellcheck="false">'+html(p.code)+'</textarea>'+button('copy','复制'+type,'go')+'</div></label>'+
    (host?'<label>粘贴朋友回传的回执<textarea id="wireReturn" maxlength="24576" spellcheck="false" placeholder="NC4-R-…"></textarea></label>':'<p>发回后在这里等房主粘贴。连上后会自动进入候车室，别关窗口。</p>')+
    '<p class="wireHint">'+(p.relay?'已取得中继地址，也会尝试直连。':p.outer?'已取得对外连接地址。请在六分钟内完成配对。':'只发现内网候选地址，异地直连可能失败。可以先交换回执，不通再换网络或配置中继。')+'</p>',
    button('cancel',host?'取消本次邀请':'取消加入')+(host?button('connect','确认回执，连接　→','go'):'<small>等房主确认…</small>'));
 }
 async function generate(creating){
   if(focusPeer||!creating&&active())return;
   const task=++waiter;
   let p;
   try{
     const cfg=config();
     if(!creating)input=$('wireInput')?.value.trim().slice(0,24576)||'';
     const invite=creating?null:await unpack(input,'I');
     if(task!==waiter)return;
     if(!active()){
       account=random();host=creating;locked=false;
       L().wireInit(creating)
     }
     const slot=creating?[1,2,3,4].find(i=>!peers.has(i)):0;
     if(slot==null)throw Error('大家都到齐了，车上已经坐满。');
     p=create(cfg,creating?random():invite.id,slot);error='';
     view('正在准备'+(host?'邀请':'回执')+'…','<p>正在收集可以使用的连接地址，通常只需要几秒钟。</p>',button('cancel','取消'));
     watch(p,16000,'没能取得连接信息，请检查网络或换一个中继。');
     if(!creating)await p.pc.setRemoteDescription({type:'offer',sdp:invite.sdp});
     if(p.closed)return;
     await gather(p,creating?await p.pc.createOffer():await p.pc.createAnswer())
   }catch(err){
     if(task!==waiter||p?.closed)return;
     const msg=err instanceof DOMException?'连接信息或中继配置无法识别。请确认双方是同一版本，再复制完整内容。':err.message;
     if(p||active())fail(p,msg);else localErr(msg)
   }
 }
 async function connect(){
   const p=focusPeer;if(!host||!p||p.closed||p.joined||p.applying)return;
   p.applying=true;
   try{
     const reply=await unpack($('wireReturn').value,'R',p.id);
     if(p.closed)return;
     error='';view('正在和朋友连接…','<p>回执已经收到，正在建立游戏通道。最多等 26 秒，失败会说明原因。</p>',button('cancel','取消'));
     watch(p,26000,badRoute);
     await p.pc.setRemoteDescription({type:'answer',sdp:reply.sdp})
   }catch(e){
     if(p.closed)return;
     p.applying=false;
     if(!$('wireReturn'))ready(p);
     localErr(e instanceof DOMException?'无法读取回执，请让朋友确认使用同一版本。':e.message)
   }
 }
 function back(){
   waiter++;if(focusPeer)teardown(focusPeer);
   const wasHost=active()&&host;
   ui='';input='';error='';
   if(wasHost)L().showLobby();
   else{if(active()){L().abortRemote();close()}L().front()}
 }
 function copy(){
    const a=$('wireCopy');if(!a)return;a.select();a.focus();
    let success=false;try{success=document.execCommand('copy')}catch{}
    localErr(success?(host?'邀请已复制，请单独发给一位朋友。':'回执已复制，发回房主后请在这里等待。'):'文字已选中，按 Ctrl + C 复制。');
 }
 document.addEventListener('click',e=>{
   const x=e.target.closest('button[data-wire]');if(!x||L().live)return;
   e.preventDefault();e.stopImmediatePropagation();
   switch(x.dataset.wire){
     case 'host':choose(true);break;
     case 'guest':choose(false);break;
     case 'offer':generate(true);break;
     case 'answer':generate(false);break;
     case 'connect':connect();break;
     case 'copy':copy();break;
     case 'cancel':case 'back':back();break
   }
 },true);
 function key(e){
    if(!ui)return false;
    if(e.code==='Escape'){if(!e.repeat)back();return true}
    if(e.code==='Enter'&&!e.repeat&&e.target?.id==='wireReturn'){connect();return true}
    if(e.code==='Enter'&&!e.repeat&&e.target?.id==='wireInput'){generate(false);return true}
    return !['INPUT','TEXTAREA','SELECT','BUTTON'].includes(e.target?.tagName)
 }
 return {get active(){return active()},get popup(){return !!ui},choose,transmit,key,button,
   lobby:()=>button('host','再邀一位　＋','go'),quiet:()=>{ui=error='';input=''},
   get isHost(){return host},get count(){return Array.from(peers.values()).filter(p=>p.joined).length}}
})();

