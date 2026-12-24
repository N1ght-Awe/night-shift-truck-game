// 同车短讯。只有按键或现场事件会发言，切座和到站都不代替玩家应答。
const radioView=(()=>{
 const style=document.createElement('style');
 style.textContent=`
 #cabRadio{position:absolute;left:50%;top:27%;transform:translateX(-50%);max-width:63vw;display:flex;align-items:center;gap:.7em;padding:.47em .84em .47em .5em;border-radius:.85em .85em .85em .18em;border:1px solid #c1ddff47;background:#08182bf2;color:#fffbea;line-height:1.38;font-weight:700;box-shadow:0 .27em 1em #050a1940;pointer-events:none;transition:opacity .2s}
 #cabRadio strong{display:flex;align-items:center;gap:.35em;border-radius:.49em;background:var(--speaker);padding:.33em .58em;color:#0b1b2e;text-shadow:none;font-size:.86em;white-space:nowrap}
 #cabRadio i{display:flex;gap:2px;align-items:center;height:1.1em}
 #cabRadio u{width:2px;height:85%;border-radius:1em;background:currentColor;animation:cabWave .48s ease-in-out infinite alternate}
 #cabRadio u:first-child{animation-delay:-.32s}#cabRadio u:last-child{animation-delay:-.16s}
 #cabRadio em{font-style:normal;font-size:.78em;color:#c2d4eb;white-space:nowrap}
 #cabRadio em:empty{display:none}
 @keyframes cabWave{0%{transform:scaleY(.29)}100%{transform:scaleY(1)}}
 @media(max-width:910px){#cabRadio{max-width:74vw;top:29%;gap:.45em;font-size:12px}#cabRadio em{display:none}}
 `;
 document.head.append(style);
 const el=document.createElement('div');
 el.id='cabRadio';el.hidden=true;el.setAttribute('role','status');
 el.innerHTML='<strong><i><u></u><u></u><u></u></i><span></span></strong><span></span><em></em>';
 $('play').append(el);
 return {el,who:el.querySelector('strong span'),text:el.children[1],hint:el.children[2]};
})();
function radioHud(){
 const r=G.radio,v=radioView;
 if(!r||r.until<t||practice&&r.i===seat&&r.kind==='help'){if(!v.el.hidden)v.el.hidden=true;return}
 if(v.last!==r){
  v.last=r;v.el.hidden=false;
  v.el.style.setProperty('--speaker',css(r.i));
  v.who.textContent=roles[r.i]+' '+names[r.i];
  v.text.textContent=r.msg;
 }
 const hint=practice||r.done||r.kind==='relay'||r.i===seat&&crew[seat].loose?'':r.i===0?(seat!==0?'Q 对讲':'换座 Q 对讲'):(duo||seat===0?'Enter 司机回应':'切 1 后 Enter 回应');
 if(v.hint.textContent!==hint)v.hint.textContent=hint;
 v.el.style.opacity=r.until-t<.2?'0':'1';
}
function radioSay(i,msg,kind='call',to=-1,cue=null){
 if(mode!=='drive'||!msg)return;
 const prev=G.radio;
 if(prev?.i===i&&prev.msg===msg&&prev.until-t>1.75)return;
 G.speaker=i;G.spokeUntil=t+1.35;
 G.radio={i,msg,kind,to,until:t+3.2,done:kind==='ack'};
 G.log.push({msg:names[i]+'喊「'+msg+'」',who:i,t,radio:true});
 audio('click');if(cue&&typeof banter!=='undefined')banter.call(cue,i);radioHud();
}
function radioKey(code){
 if(!['KeyQ','Enter','NumpadEnter','KeyJ','KeyK','KeyL'].includes(code)||mode!=='drive'||pause)return false;
 const r=G.radio,reply=r&&r.until>t&&!r.done;
 if(code==='Enter'||code==='NumpadEnter'){
  if(!duo&&seat!==0)note('按 1 换司机，再按 Enter 回应',1.6);
  else if(crew[0].walking||crew[0].loose)note('驾驶位没人 · 先回座再回应',1.6);
  else if(reply&&r.i!==0){if(r.pace)r.pace.ack=true;radioSay(0,names[r.i]+'，收到！','ack',r.i)}
  else note('没有待回应的呼叫 · Q 对讲',1.4);
  return true;
 }
 if(code!=='KeyQ'){
  if((G.team?.kit?.role??seat)!==1){note('按 2 换领航，再用 J / K / L 报路',1.6);return true}
  if(crew[seat].walking||crew[seat].loose){note('先回副驾看路书 · Q 对讲',1.6);return true}
  const side=code==='KeyJ'?-1:code==='KeyL'?1:0;
  if(typeof paceCall==='function')paceCall(side);
  else if(!side||!forkCall(side))radioSay(1,side===0?'减速！':side<0?'靠左！':'靠右！','directions',0);
  return true;
 }
 const o=trace(),danger=crew.find(c=>c.loose&&c.air);
 if(crew[seat].loose)radioSay(seat,'我离座了，拉我一把！','help',-1,crew[seat].air?'save':null);
 else if(hands.some(h=>h?.o?.mooring))radioSay(seat,'山壁挂住了，踩刹车稳住！','help',0);
 else if(G.edge?.level>=2)radioSay(seat,seat===0?'我要稳车，快挂右侧地锚！':(G.edge.wheel||'车轮')+'没踩实，先停下！','help');
 else if(o?.kind==='crew'&&o.loose)radioSay(seat,names[o.i]+'，抓紧，我来拉你！','call',o.i);
 else if(danger)radioSay(seat,names[danger.i]+'出去了，快拉人！','help');
 else if(o?.kind==='goblin'||(thief&&!thief.dead&&!o))radioSay(seat,'车尾有贼，快拦住它！','help');
 else if(o&&types.includes(o.kind))radioSay(seat,'帮我接一下'+label(o)+'！','help');
 else if(o?.kind==='crew')radioSay(seat,names[o.i]+(o.i===0?'，前面小心，慢点开！':'，搭把手，来帮我！'),'call',o.i);
 else if((G.team?.kit?.role??seat)===1&&!practice&&!crew[seat].walking&&typeof paceBends==='function'){
  const msg=G.reverse?'正在倒车，留意车尾！':approachingFork()?(paceDriverHint()||'前面分道，先减速看牌！'):paceBends();
  radioSay(seat,msg,'directions',0);
 }
 else if(seat!==0&&reply&&r.i!==seat&&(r.i===0||r.to===seat||r.kind==='help'))radioSay(seat,names[r.i]+'，听到了！','ack',r.i);
 else if(seat===0)radioSay(0,'下一段走哪边？','route');
 else radioSay(seat,practice?'准备好了，来练抓取！':'有事喊我，随时搭手！','call');
 return true;
}
