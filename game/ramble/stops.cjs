'use strict';
// 货车离站、停靠、下车与视角的接入点。上一版的模块仅在本次构建的内存中修改。
module.exports=({src,sub,insert,patch,read,has,parts})=>{
 const before=(n,a,b)=>sub(n,a,b+a),after=(n,a,b)=>sub(n,a,a+b);
 for(const f of ['freeview','promenade-art','features','lanterns','street-games','stand','promenade','promenade-hud'])if(has(f+'.js'))insert(f);
 sub('post',"btn('charter-open','<span>新委托</span> 谁在箱里嘎？ <small>可选验货</small>'+icon('arrow'),'charterHome')","'<div class=\"stPair\">'+btn('street-play',icon('shop')+' 随机逛中途站'+icon('arrow'),'streetPlay')+btn('charter-open','<span>验货</span> 谁在箱里嘎？','charterHome')+'</div>'");
 sub('post','按住鼠标牵引　·　滚轮收放　·　长按 6 选动作','移动鼠标转头　·　按住牵引　·　滚轮收放');
 sub('post',' 露天货站　／　',' 下车逛站　／　');
 patch('dispatch/view.js','未锁定鼠标时按住中键拖动转头。','移动鼠标转头，F8 调整灵敏度。');
 before('post',"['hand','橡皮手牵引'", "['shop','中途站下车','彩线内刹停，按 Enter 全员下车。WASD 走，移动鼠标看。R 选货、T 找道具，空手按 F 找委托。E 拿起，C 看车尾，拖进黄线按 Q，或 F 交给同伴。<br>F3 找站长、F4 找小事、Z 看照相架和锣、空手 G 找合灯巷。Tab 对账上车。'],");
 before('physics','if(o.check)nightAudit.lost(o);','if(o.detail)features.dispose(o.detail);');
 after('cargo','switch(name){','\n'+read('ramble/market-sounds.part'));
 // pointer lock 在嵌入式浏览器里可能不可用。备用模式用每次移动量，不用光标相对准星的位置。
 after('runtime','function lock(){','freeView.reset(true);');
 after('runtime','function unlock(){','freeView.reset(false);');
 after('runtime',"let before=lookMode;lookMode=document.pointerLockElement===canvas?'locked':'free';",'freeView.reset(playing());');
 const ia=src.runtime.indexOf("document.addEventListener('mousemove',e=>{"),ib=src.runtime.indexOf("canvas.addEventListener('mousedown',e=>{",ia);
 if(ia<0||ib<=ia)throw Error('鼠标输入入口变化');
 sub('runtime',src.runtime.slice(ia,ib),"document.addEventListener('mousemove',freeView.mouse);\n");
 before('runtime','if(routes.routeKey(e))return;','if(freeView.key(e))return;');
 after('runtime','t+=dt;promptT-=dt;', 'freeView.step(dt);');
 before('runtime',"if(G.bazaar){bazaar.step(dt);", "if(G.bazaar?.q)promenade.before(G.bazaar,dt);");
 after('physics','function label(o){',"if(o.localProduct&&o.kind===o.localProduct.baseKind)return o.localProduct.name;");
 sub('post','E 上下座　WASD 步行　C 回头　R 找人','移动鼠标转头　F8 灵敏度　E 上下座　WASD 步行　C 回头　R 找人');
};
