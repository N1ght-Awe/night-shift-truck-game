// 人物、车内位置、当前动作分开管理。模型和颜色跟着人物走，物理数组仍按车上位置索引。
// 未乘车的编号仅保留数据槽，不能碰撞、帮忙、分摊重量、计奖或进入镜头。
const lineup=(()=>{
 const ids=[0,1,2,3,4],nick=names.slice(),paint=colors.slice(),model=truck.people.slice();
 const cacheKey='nightCourier.party.v1';
 let pairs,order=ids.slice(),chosen=[0],slots=[0],mask=1,inYard=false,edit=null;
 let lastCrew=null,lastMask=-1,persons=[],reserved=null;
 const valid=a=>Array.isArray(a)&&a.length>0&&a.length<6&&a.every((n,i)=>ids.includes(n)&&a.indexOf(n)===i);
 try{
   const a=JSON.parse(localStorage.getItem(cacheKey));
   if(valid(a?.crew)){chosen=a.crew.slice();coop=!!a.split&&chosen.length>1}
 }catch{}
 const more=a=>a.concat(ids.filter(i=>!a.includes(i)));
 const has=i=>Number.isInteger(i)&&i>=0&&i<5&&!!(mask&(1<<i));
 const members=()=>{
   if(lastCrew!==crew||lastMask!==mask){lastCrew=crew;lastMask=mask;persons=crew.filter(c=>has(c.i))}
   return persons
 };
 const first=()=>slots[0]??0;
 function visibility(i){
   const ok=has(i);if(!ok)truck.people[i].root.visible=false;
   for(const arm of limbs[i]){
     arm.band.mesh.visible=ok;arm.glove.mesh.visible=ok;if(!ok)arm.cord.visible=false
   }
   return ok
 }
 function install(locations,look){
   if(!valid(locations)||!valid(look)||look.length!==5)throw Error('车队名单与车位不一致');
   if(!pairs)pairs=limbs.slice();
   slots=locations.slice();mask=slots.reduce((m,i)=>m|(1<<i),0);order=look.slice();
   for(const i of ids){
     const id=order[i];names[i]=nick[id];colors[i]=paint[id];truck.people[i]=model[id];limbs[i]=pairs[id]
   }
   for(const i of ids)visibility(i)
 }
 function party(){
   if(practice)return ids.slice(); // 独立救援练习场保留四个明确标注的陪练。
   if(schoolTrip.open())return [0,1];
   return more(chosen).slice(0,Math.max(chosen.length,duo||coop?2:1))
 }
 function assign(yard=false){
   inYard=yard;
   if(carLink.live){network();return}
   if(mode==='result'&&reserved){install(reserved[0],reserved[1]);return}
   const folks=party(),atDock=duo?[0,2,3,4,1]:[2,0,3,4,1];
   const list=yard?(schoolTrip.open()?[2,1]:atDock.slice(0,folks.length)):ids.slice(0,folks.length);
   const look=ids.map(i=>more(folks)[more(list).indexOf(i)]);
   install(list,look)
 }
 function network(){
   const people=ids.filter(i=>carLink.occupied(i));
   if(people.length)install(people,carLink.look())
 }
 function photo(){reserved=[slots.slice(),order.slice()]}
 function swap(a,b){
   if(a===b)return;
   const next=order.slice();[next[a],next[b]]=[next[b],next[a]];
   const seatsNow=slots.map(i=>i===a?b:i===b?a:i).sort((i,j)=>i-j);
   install(seatsNow,next)
 }
 function pair(yard=false){
   if(!duo||carLink.live)return;
   const other=yard?2:1;
   if(has(0)&&has(other))return;
   if(!has(0)&&slots.length>1){const i=slots.find(j=>j!==other);swap(i,0)}
   if(!has(other)&&slots.length>1){const i=slots.find(j=>j!==0);swap(i,other)}
   if(has(0)&&has(other))return;
   const n=has(other)?0:other;
   const list=Array.from(new Set([0,other,...slots]));
   install(list,order);
   const c=crew[n];if(!c)return;
   if(!G.bazaar){c.p.copy(seats[n]);c.p.y=.9;c.v.set(0,0,0);c.walking=c.loose=c.air=false}
   else if(G.bazaar.q){c.p.copy(crew[seat].p).add(V(.92,0,0));c.base=c.p.clone();c.walking=true}
   note(names[n]+'加入了这趟车！',1.8)
 }
 function screenLine(){
   return '<span>'+icon('group')+' 同行 '+chosen.length+' 人</span><small>'+(coop?'双人同屏':chosen.length===1?'一人出车':'单人换人')+'　'+icon('arrow')+'</small>'
 }
 function strip(){
   return slots.map((i,k)=>{
      const c=crew[i],help=c.loose,radio=G.speaker===i&&t<G.spokeUntil;
      return '<div class="seat '+(i===seat?'on ':'')+(help?'sos ':'')+(radio?'speaking':'')+'" style="--seat:'+css(i)+'"><span>'+(k+1)+'</span>'+avatar(i)+'<strong>'+(help?'救我':names[i])+'</strong>'+(!i&&!c.walking?'<i class="pilotBadge">'+icon('wheel')+'</i>':'')+nightContract.flag(i)+'</div>'
   }).join('')
 }
 function open(){
   edit={miles:nightMiles.local,crew:chosen.slice(),split:coop&&chosen.length>=2};draw();$('modal').hidden=false
 }
 function draw(){
   const a=edit.crew,n=a.length;
   const chips=ids.map(i=>{
     const pos=a.indexOf(i),idx=order.indexOf(i),selected=pos>=0;
     return '<article class="'+(selected?'riding ':'')+(pos===0?'first':'')+'" style="--actor:#'+paint[i].toString(16)+'">'+
       '<button data-party="pick" data-id="'+i+'" aria-pressed="'+selected+'"><i>'+(selected?pos+1:'＋')+'</i>'+avatar(idx)+'<strong>'+nick[i]+'</strong><small>'+(selected?(pos===0?'首发驾驶':'已上车'):'点我上车')+'</small></button>'+
       '<button class="wheelTag" data-party="lead" data-id="'+i+'" '+(pos===0?'disabled':'')+'>'+icon('wheel')+(pos===0?' 先开车':' 我来开')+'</button></article>'
   }).join('');
   $('modal').innerHTML='<main class="supperStart crewPlan"><header>'+postArt.wing+'<div><small>山城邮运　/　本机同行</small><h2>这趟谁上车？</h2></div><button data-party="close" aria-label="关闭">×</button></header>'+
     '<div class="partyTop"><div><b>上车人数</b><div class="countKeys">'+ids.map(j=>'<button data-party="size" data-id="'+(j+1)+'" aria-pressed="'+(n===j+1)+'">'+(j+1)+'</button>').join('')+'</div></div>'+
     '<div class="countKeys"><button data-party="solo" aria-pressed="'+!edit.split+'">一人操作</button><button data-party="split" aria-pressed="'+edit.split+'">双人同屏</button></div></div>'+
     '<div class="mates">'+chips+'</div>'+
     nightMiles.chooseLine(edit.miles)+'<div class="partyTips"><b>'+icon('van')+' '+(n===1?nick[a[0]]+' 一人出车':n+' 人同行　·　'+(edit.split?'左屏开车，右屏自由行动':'数字键换人'))+'</b><p>点头像上下车，点方向盘选谁先开。'+(n===1?'车上只有你，所有工具都能用。':('本机'+(edit.split?'两人':'一人')+'操作，其余角色可切换。'))+'</p>'+
     '<p>停车能换驾驶。途中谁都能看路、照标、分货、绑绳。想开哪件工具，按 Tab 选。</p></div>'+
     '<footer><span>各用一台电脑？去首页「同车联机」</span><button data-party="save">就这么走　'+icon('arrow')+'</button></footer></main>'
 }
 function accept(){
   if(!edit)return;
   nightMiles.choose(edit.miles);chosen=edit.crew.slice();coop=edit.split&&chosen.length>=2;
   try{localStorage.setItem(cacheKey,JSON.stringify({crew:chosen,split:coop}))}catch{}
   close();assign();showMenu();audio('receive')
 }
 function close(){
   edit=null;$('modal').hidden=true;$('modal').innerHTML=''
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-go="crew-plan"],[data-party]');if(!b||mode!=='home')return;
   e.preventDefault();e.stopImmediatePropagation();
   if(b.dataset.go==='crew-plan')return open();
   if(!edit)return;
   const a=edit.crew,i=Number(b.dataset.id),k=a.indexOf(i);
   switch(b.dataset.party){
    case 'close':return close();
    case 'save':return accept();
    case 'miles':edit.miles=i;break;
    case 'size':edit.crew=more(a).slice(0,i);break;
    case 'pick':if(k<0)a.push(i);else if(a.length>1)a.splice(k,1);else return;break;
    case 'lead':if(k>=0)a.splice(k,1);a.unshift(i);break;
    case 'split':edit.split=true;if(a.length===1)edit.crew=more(a).slice(0,2);break;
    case 'solo':edit.split=false;break;
   }
   if(edit.crew.length===1)edit.split=false;
   audio('click');draw()
 },true);
 document.addEventListener('keydown',e=>{
   if(!edit||$('modal').hidden||mode!=='home')return;
   if(!['Escape','Enter','NumpadEnter','Digit1','Digit2','Digit3','Digit4','Digit5'].includes(e.code))return;
   e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
   if(e.code==='Escape')close();
   else if(e.code.includes('Enter'))accept();
   else document.querySelector('[data-party="size"][data-id="'+e.code.slice(-1)+'"]')?.click()
 },true);
 return {members,has,first,assign,network,install,photo,pair,swap,visibility,strip,screenLine,open,
    name:id=>nick[id],color:id=>paint[id],id:i=>order[i],pos:i=>slots.indexOf(i)+1,
    pick:n=>slots[n-1]??-1,get size(){return slots.length},get solo(){return slots.length===1},
    get here(){return slots.slice()},get plan(){return chosen.slice()},get dock(){return inYard}}
})();

