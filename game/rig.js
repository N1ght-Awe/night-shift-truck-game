// 救援员的同一盘绳可收紧货栏，也可提前保护一名同伴。松开未锁紧的搭扣不消费材料。
function rigJob(){return G.team?.jobs.find(j=>teamOpen(j)&&j.staged&&!j.staged.dead)}
function rigRisk(){
 const h=G.hazards.find(p=>p.pace&&p.s>G.s-2&&p.s<G.s+72);
 if(!h)return null;
 const i=pitRight(h)?4:2;
 return crew[i].walking||crew[i].loose?null:crew[i]
}
function rigMount(j){return V(j.side*sortBayX,sortBayY+j.staged.h,sortBayZ)}
function rigPick(){
 const a=eye(),d=dir();let best=.945,chosen=null;
 for(const j of G.team.jobs){
   if(!teamOpen(j)||!j.staged||j.staged.dead)continue;
   const dot=Math.max(j.staged.p.clone().sub(a).normalize().dot(d),rigMount(j).sub(a).normalize().dot(d));
   if(dot>best){best=dot;chosen={o:j.staged,j}}
 }
 if(chosen)return chosen;
 const o=trace();return o?.kind==='crew'&&o.i>0&&!o.loose&&!o.walking?{o,j:null}:null
}
function rigAttach(){
 const w=G.team;
 if(w.rig){w.rig=null;note('已松开搭扣');return true}
 if(hands.some(Boolean)){note('先松手，再挂扣');return true}
 const p=rigPick();
 if(!p){if(rigJob()){teamLook();note('对准待绑货 · B 挂扣')}else note('对准乘员按 B 系保险绳');return true}
 if(w.line?.o===p.o){w.line=null;note('解开保险绳');return true}
 const goal={soda:.34,melon:.54,box:.74,crew:.46}[p.o.kind];
 w.rig={...p,owner:seat,goal,base:.04,load:.04,stable:0,margin:p.j?.113:.12};
 audio('grab');return true
}
function rigWheel(e){
 const a=G.team?.rig;
 if(!a||duty()!==3||seat!==(a.owner??3)||crew[seat].loose||crew[seat].walking||hands.some(Boolean)||crew.some(c=>c.air)||G.edge.level)return false;
 const dx=clamp(e.deltaY*(e.deltaMode===1?30:1)/100,-1.45,1.45);
 a.base=clamp(a.base+dx*.10,0,1);a.stable=0;return true
}
function rigStep(dt){
 const w=G.team,a=w.rig;
 if(w.line&&(w.line.o.walking||w.line.o.loose||w.line.name!==names[w.line.o.i]))w.line=null;
 if(!a)return;
 const owner=a.owner??3;
 if(crew[owner].loose||crew[owner].walking||G.edge.level||crew.some(c=>c.air&&c.loose)||a.o.loose||a.o.walking||a.j&&(!teamOpen(a.j)||a.j.staged!==a.o)){
  w.rig=null;return
 }
 const wobble=clamp((Math.abs(G.ax||0)+Math.abs(G.az||0))*.009+Math.abs(G.bounce)*.19,0,.26);
 a.load=ease(a.load,clamp(a.base+wobble,0,1),12,dt);
 if(seat!==owner||duty()!==3||hands.some(Boolean)){a.stable=0;return}
 if(Math.abs(a.load-a.goal)>a.margin||a.base<.16){a.stable=0;return}
 a.stable+=dt;
 if(a.stable<.48)return;
 w.rig=null;
 if(a.j)teamPack(a.j);
 else{
   w.line={o:a.o,name:names[a.o.i],by:names[owner],bySeat:owner,when:t};
   audio('engage');teamSay(owner,names[a.o.i]+'，给你挂好保险绳了！')
 }
}
function rigStop(c){
 const w=G.team,l=w?.line;
 if(!l||l.o!==c||l.name!==names[c.i]||c.walking)return false;
 w.line=null;c.safeUntil=t+3;c.sway*=.12;c.shift*=.26;c.lift=Math.min(c.lift||0,1.6);
 G.rescues++;const msg=l.by+'系的保险绳拦住了'+l.name;
 if(!teamCredit('line'+Math.floor(G.s/100),3,msg,l.bySeat??3))event(msg,l.bySeat??3);
 w.catchNotice={until:t+2.55,msg:'保险绳生效 · '+l.by+'拦住了'+l.name};audio('rescue');return true
}
function rigStatus(){
 const w=G.team,a=w.rig,j=rigJob(),p=rigPick();
 if(a&&hands.some(Boolean))return {title:'挂扣已留在原处',text:'松开鼠标，再滚轮调松紧',action:'解扣'};
 if(a)return {title:(a.j?labels[a.o.kind]:names[a.o.i])+' · 张力 '+Math.round(a.load*100)+'%',text:a.stable?'保持住，正在锁紧…':a.load>a.goal?'太紧 · 上滚放松':'下滚收紧至绿色区间',action:'解扣',gauge:a};
 if(hands.some(Boolean))return {title:'双手正在用力',text:'先松手，再挂扣'};
 if(p&&!p.j)return {title:names[p.o.i]+' · 保险绳',text:w.line?.o===p.o?'已系好 · B 解开换人':'B 挂扣 · 滚轮调松紧',action:w.line?.o===p.o?'解开保险':'系人'};
 if(j)return {title:'待绑 · '+sortBayWord(p?.j?.side||j.side),text:p?.j?'B 挂扣 · 滚轮调松紧':'按 R 找货 · 对准后 B 挂扣',action:p?.j?'绑货':null};
 const risk=rigRisk();
 if(risk&&w.line?.o!==risk)return {title:'压坑风险 · '+names[risk.i],text:'R 找人 · B 挂扣 · 滚轮收紧',action:null};
 return {title:w.line?'已护住 '+w.line.name:'提前系保险绳',text:teamJob()?'Q 通知押货入栏 · 看住队友':'瞄准队友按 B · 可改系他人',action:null}
}
let rigArt;
function rigView(){
 const w=mode==='drive'&&!practice&&G.team;
 if(!w&&!rigArt)return;
 if(!rigArt)rigArt=[0x49e6b1,0xffbc44].map(c=>({line:piece(cylinder,c),hook:piece(orb,c)}));
 for(let i=0;i<2;i++){
   const {line,hook}=rigArt[i],a=w&&(i?w.rig:w.line);
   line.visible=hook.visible=!!a;if(!a)continue;
   const b=a.o.p.clone();b.y+=a.j?a.o.h:.16;
   const start=a.j?V(a.j.side*1.5,.66,2.32):V(1.49,.72,-.25);
   between(line,start,b,.023);hook.scale.setScalar(.074);hook.position.copy(b)
 }
}
