// 只在准星下解释眼前物品。两个人有独立的落点、手长和提示。
const welcome=(()=>{
 const W=warehouse;
 let panel,items,left,right,cartText,info,tip;
 const key=(k,title)=>'<span><kbd>'+k+'</kbd> '+title+'</span>';
 const money=n=>'¥'+n;
 const update=(el,html)=>{if(el._content!==html){el.innerHTML=html;el._content=html}};
 function mount(){
    if(!panel){
      panel=document.createElement('section');panel.id='plazaHud';$('play').appendChild(panel);
      panel.innerHTML='<div class="plStation"></div><div class="plReceipt"></div><div class="plMessage"></div><div class="plBays"></div>';
      [info,cartText,tip,items]=panel.children;
      const pane=cls=>{let el=document.createElement('div');el.className='plSide '+cls;panel.appendChild(el);
        el.innerHTML='<i class="plAim"></i><div class="plHelp"></div><footer></footer>';
        return el
      };
      left=pane('plLeft');right=pane('plRight')
    }
    panel.hidden=false;
    if(G.bazaar?.q){promenadeHud.mount(panel,{info,items,left,right,cartText,tip,update,key});return}
    update(info,icon('shop')+' <div><b>'+G.from+'货栈</b><small>下一站　'+G.to+'　→</small></div>')
 }
 function hide(){if(panel)panel.hidden=true;promenadeHud.unmount()}
 function hint(s,pane,o,primary){
    const [dot,card,bar]=pane.children,a=primary?s:s.other,hh=primary?s.main:a.hands,
     h=hh.find(h=>h?.o),self=primary?2:0,target=h?.o||o,actor=target?.kind==='crew';
    const cursor=primary?a.cursor:null;
    dot.style.left=(cursor?(cursor.x+1)*50:50)+'%';dot.style.top=(cursor?(1-cursor.y)*50:50)+'%';
    dot.className='plAim'+(target?' aimed':'')+(h?' pulling':'')+(actor?' person':'');
    dot.style.setProperty('--pressure',Math.round((h?.force||0)*100)+'%');
    let content='',guide='';
    const incoming=s.volley?.to===self&&s.volley.until>t&&s.volley.o.flight?.target===self;
    if(incoming){
      content=hh.every(Boolean)?'<b>双手满了！</b> '+key(primary?'Q':'L','先松手'):'<b>'+names[s.volley.by]+'扔来'+W.title(s.volley.o.stall)+'！</b> '+key(primary?'E':'L',h?'另手空接':'空接')
    }else if(actor){
      content='<b>'+names[target.i]+'</b>　'+(primary?h?'滚轮拉背带　松手放开':key('[','换帽')+' '+key(']','贴签')+'　按住鼠标拽人':key('/','捣蛋')+' '+key('Enter','反击'))
    }else if(target){
      const i=target.stall,gain=i<6?payout(i)-price(i):0,both=W.all(s).some(k=>k?.o===target&&k.owner!==self);
      const priceText=target.packed?'已装车':W.owned(s,i)?'已购入':money(W.tagPrice(i));
      let detail=i>=6?W.equip(i).info:'完好送达 '+money(payout(i))+'　<em class="'+(gain<0?'loss':'')+'">'+(gain<0?'亏 ¥'+(-gain):'赚 ¥'+gain)+'</em>';
      if(h)detail=traction.mass(target)+' kg　·　'+h.len.toFixed(1)+' m　'+(both?'两人在抢！':hh[0]?.o===target&&hh[1]?.o===target?'双手托稳':primary?'滚轮收放':'U / I 收放');
      content='<strong>'+W.title(i)+'</strong> <b>'+priceText+'</b> <small>'+detail+'</small>';
    }else content=primary?'对准实物按住左键或右键　'+key('R','找货')+'　'+key('T','道具'):'用方向键走到货摊旁，J / K 选货';
    if(target?.signed&&target.stall<6&&!s.stamped)content+='<em class="plPaw">装车盖爪印</em>';
    update(card,content);
    if(primary){
      guide=h&&!actor?key('F','交给豆包')+key('G','砸给队友')+key('Q','松手')+key('X','退回')+key('C','看车')+key('Z','转动'):
       key('WASD','走动')+key('E','拿起')+key('R','找货')+key('T','道具')+key('B','整蛊袋')+key('Y','找人')+key('C','转身');
      if(!duo)guide+=key('H','同屏')
    }else{
      guide=h?key('O','装车')+key('句号','回传')+key('L','松手')+key('U I','收放'):
       key('↑↓←→','走动')+key('J K','瞄货')+key('L','拿起')+key('逗号','找人')+key('/','捣蛋')
    }
    if(incoming)guide=key(primary?'A D':'← →','走位躲开')+key(primary?'E':'L',hh.every(Boolean)?'腾出手':'接住后反击');
    update(bar,guide)
 }
 function hud(s,o,other){
   if(!panel||pause)return;
   if(s.q)return promenadeHud.hud(s,o,other);
   const n=count(),m=W.pending(s).length;
   const desk=!carLink.active&&!schoolTrip.open();
   update(cartText,'<div><b>'+icon('coin')+' '+meta.cash+'</b><small>待付　'+money(W.total(s))+'</small></div><i></i>'+key('Tab',desk?'选单与出发':'对账出发'));
   const bays=Array.from({length:8},(_,i)=>'<i class="'+(i<n?'full':'')+'"></i>').join('');
   update(items,icon('box')+' <strong>货物 '+n+'/8</strong><div>'+bays+'</div>'+(m?'<strong>道具 '+m+'</strong>':'')+(n+m?key('⌫','撤一件'):''));
   const h=s.main.find(h=>h?.o&&h.o.stall!=null),ready=h&&W.dock(h.o.p)&&h.o.p.y<3.2&&h.age>=h.reach;
   const message=s.until>t?s.note:ready?'已到装车口　·　松开鼠标或按 Q 装车':h&&h.o.stall<6&&!h.o.signed&&!s.stamped&&h.age>1.88?'按 G 抛给同伴，空接后装车　·　爪印件送到再奖 ¥8':h&&!n&&!m?'C 看车，拖进黄线松手　·　也可按 F 传给豆包':t<6.4&&!n&&!m?'按住鼠标牵引实物　·　滚轮收放　·　F 传给装车搭档':'';
   tip.hidden=!message;tip.classList.toggle('canLoad',!!ready);if(message)update(tip,message);
   if(duo)hint(s,left,other,false);
   hint(s,right,o,true)
 }
 function bill(s){
   if(s.q)return promenadeHud.bill(s);
   const a=$('modal'),n=W.tools(s),due=W.total(s),remaining=meta.cash-due;
   const relief=!count()&&remaining<Math.min(...palettes[meta.leg%4]),free=!count()&&!relief;
   const sell=cart.reduce((n,m,i)=>n+m*payout(i),0),margin=sell-cost();
   const list=s.basket.map((o,j)=>{
     const i=o.stall,d=i>=6,per=i<6?payout(i)-price(i):0;
     return '<div class="billItem">'+(d?'<i>'+icon('shop')+'</i>':catalogue.thumb(i))+
       '<div><strong>'+W.title(i)+(s.stamped===o?' <sup>爪印 +8</sup>':'')+'</strong><small>'+(d?i===6?'一次性耗材':'全队共用 · 永久':money(price(i))+' → '+money(payout(i))+'　差价 '+sig(per))+'</small></div>'+
       '<b>'+money(W.tagPrice(i))+'</b>'+btn('takeoff-'+j,'取下','plRemove')+'</div>'
   }).join('');
   let action=count()?'确认付款，装车出发':relief?'领免费邮包，出发':s.emptyOK?'确认空车出发':'空车出发，无基础运费';
   const alt=n?'先付道具 ¥'+n+'，去快捷货架':'快捷货架 · 改装 · 验货委托';
   a.innerHTML='<main class="plBill"><header><div><small>山城邮运　/　第 '+pad(meta.leg+1)+' 趟</small><h2>'+G.from+' <span>→</span> '+G.to+'</h2></div>'+btn('yard-resume','×','plClose')+'</header>'+
     '<div class="billBody"><section><div class="billTop"><b>装车清单</b><small>货物 '+count()+'/8　·　道具 '+W.pending(s).length+'</small></div>'+
     '<div class="billList">'+(list||'<div class="plEmpty">'+icon('box')+'<b>车里还没有货</b><p>瞄准摊上的货物按 E，再按 F 传给豆包。<br>也可以自己把货拖到车尾黄线内松手。</p></div>')+'</div>'+
     '<div class="plEstimate">'+(relief?'资金紧张，车站免费提供一个代送邮包':free?'空车没有基础运费，路上仍可捎件赚外快':('完好卖出 ¥'+sell+'　·　货物差价 '+sig(margin)+(s.stamped?'　另有爪印奖 ¥8':'　成色小费最高 ¥25')))+'</div></section>'+
     '<aside><h3>本站对账</h3><div>钱包 <b>'+money(meta.cash)+'</b></div><div>进货款 <b>−'+money(cost())+'</b></div><div>随车道具 <b>−'+money(n)+'</b></div><div class="plDue">付完剩余 <b>'+money(remaining)+'</b></div>'+
     '<p>'+(s.emptyOK?'再按回车将空车出发。':(due?'仅收清单内的费用，手里的货不计入。':'可先回摊位挑货。'))+'</p>'+
     btn('settle-go',action+icon('arrow'),'plPay')+
     btn('yard-resume','继续逛摊  ·  Tab','plBack')+
     (n?btn('settle-gear','只付道具 ¥'+n+'，继续逛','plLink'):'')+btn('settle-list',alt,'plLink')+'</aside></div>'+
     '<footer>'+btn('yard-shift',icon('wheel')+(manualStart?' 手动挡 ⇄':' 自动挡 ⇄'),'plLink')+btn('atlas',icon('map')+' '+routes.meters()+' m　·　'+(routes.longHaul()?'途经两站':'直达'),'plLink')+btn('home','放弃清单回首页','plLink')+'</footer></main>';
   a.hidden=false
 }
 return {mount,hide,hud,bill}
})();
