// 中途站物货。货车是坐标原点，摊子跟着道路的停车线摆。进货记录与原车的货物分开。
const stand=(()=>{
 const W=warehouse,job=11;
 const local=[
  [3,'流釉小瓷瓶',0x56bfe7],[0,'海盐弹珠汽水',0x41e3d3],[1,'羊毛围巾箱',0xeaba5f],[2,'绳桥沙瓤瓜',0xf37e5f],
  [4,'温泉小柚树',0xebbb36],[5,'松木收音机',0xee8658],[1,'彩鸢工具箱',0xe271a6],[3,'流星许愿瓶',0x9885ff]
 ];
 const option=[[1,0],[2,4],[3,5],[4,0],[0,1],[1,3],[5,2],[2,4]];
 const countGoods=s=>s.basket.filter(o=>o.stall<6).length;
 const gear=s=>s.basket.filter(o=>o.stall>=6&&o.stall<=10);
 const specialty=(s,i)=>i===local[s.q.id][0];
 function init(s){
    const q=s.q,n=q.id,v=G.travel;
    s.pantry=q.pantry??=Object.create(null);s.special=local[n];
    s.offers=[s.special[0],...option[n]];s.gear=[6,10,n%3===0?9:n%3===1?7:8];
    s.stock=Object.create(null);
    const w=s.edge,alternate=s.offers[(v.seed+n)%2+1];
    for(let ix=0;ix<3;ix++){
      const i=s.offers[ix],premium=ix===0?9+((n+v.seed)%7):0;
      const buy=Math.max(6,Math.min(price(i)-(alternate===i?5:0),payout(i)+premium-(ix===0?12:3)));
      s.stock[i]={i,type:'cargo',name:ix===0?s.special[1]:labels[types[i]],cost:buy,premium,
        limit:ix===0?1:2,x:w+1.449,z:-2.275+ix*1.339,h:1.085,yaw:PI/2,discount:alternate===i}
    }
    for(let ix=0;ix<3;ix++){
      const i=s.gear[ix],o=W.equip(i);
      s.stock[i]={i,type:'kit',name:o.name,cost:o.cost,limit:i===6?3:1,x:w+1.146,z:3.048+ix*1.003,h:.983,yaw:PI/2}
    }
    s.stock[job]={i:job,type:'order',name:q.title,cost:0,limit:1,x:w+1.446,z:-3.603,h:1.085,yaw:PI/2};
    s.peopleBlock=[];s.shelves=[];
    const rect=(x,z,rx,rz,top,solid=true)=>{
       if(solid)s.peopleBlock.push({x,z,rx,rz});
       if(top!=null)s.shelves.push({x,z,rx,rz,top:top-1.1})
    };
    rect(w+2.907,-.65,2.244,4.119,null); // 摊棚主体
    rect(w+1.747,-.65,.675,3.427,1.085,false);
    rect(w+1.39,4.126,.745,1.75,.983);
    rect(w+.49,1.415,.395,.422,null);
    rect(w+2.89,8.17,1.973,2.204,null);
    rect(10.246,-13.49,3.41,4.418,null);
    rect(w+1.302,-5.625,.69,1.085,.803);
    // 用原物的位置找空位，包括偏移后的瓶子与地上未被搬走的箱子。
    const onTruck=goods.filter(o=>!o.dead&&Math.abs(o.p.x)<1.93&&o.p.z>-.1&&o.p.z<3.17);
    s.oldCount=Math.min(8,goods.filter(o=>!o.dead&&o.kind!=='empty').length);
    const vacancies=cargoBays.map(k=>k.slice());
    for(const o of onTruck){
       let k=0,best=Infinity;
       for(let i=0;i<vacancies.length;i++){
          const [x,z]=vacancies[i],dist=Math.hypot(x-o.p.x,z-o.p.z);if(dist<best){k=i;best=dist}
       }
       if(vacancies.length)vacancies.splice(k,1)
    }
    s.slots=vacancies.filter(([x,z])=>!onTruck.some(o=>Math.hypot(x-o.p.x,z-o.p.z)<o.r+.222));
    s.slots=s.slots.slice(0,Math.max(0,8-s.oldCount));
    s.placed=new Map();s.rackTag='';s.packCount=0
 }
 const title=(s,i)=>s.stock?.[i]?.name||s.sceneEvent?.pieces.find(q=>q.id===i)?.name||'站内物品';
 const costAt=(s,i)=>s.stock?.[i]?.cost||0;
 const remaining=(s,i)=>Math.max(0,(s.stock[i]?.limit||0)-(s.pantry[i]||0)-W.reserved(s,i));
 function reject(s,i){
    if(i===job&&(s.q.accepted||W.reserved(s,job)))return '已经有这一单了';
    if(i<6&&G.relief)return '这趟是代送单，能接免费委托，不能另购商品';
    if(i<6&&countGoods(s)>=s.slots.length)return '车斗没空位了　·　可以接免费委托';
    if(i>=6&&i<=10&&W.owned(s,i))return i===6?'泡棉已装满':'已经买过这件道具了';
    if(!remaining(s,i))return '本站的'+title(s,i)+'已经售完了';
    if(costAt(s,i)>W.room(s))return '还差 ¥'+(costAt(s,i)-W.room(s))+'　·　先取下一件';
    return ''
 }
 const refill=(s,i)=>i!==job&&remaining(s,i)>0&&!W.owned(s,i);
 function spawn(s,i,initial){
    const sku=s.stock[i],home=s.local(sku.x,sku.h,sku.z);let o;
    if(i===job){
       const obj=features.order(s);
       o={kind:'wayjob',obj,p:V(),v:V(),r:.316,h:.29,dead:false,freeJob:true};root.add(obj)
    }else if(i===10){
       o={kind:'pranks',obj:satchel.make(),p:V(),v:V(),r:.25,h:.27,dead:false};root.add(o.obj)
    }else{
       o=addProp(W.kind(i),V());
       if(specialty(s,i)){
         o.localProduct={town:s.q.name,name:sku.name,premium:sku.premium,id:s.q.id,baseKind:o.kind};
         features.decorate(o,s.q.id,s.special[2])
       }
    }
    o.stall=i;o.home=home.add(V(0,o.h+.008,0));o.p.copy(o.home);o.obj.position.copy(o.p);
    o.yaw=sku.yaw-s.angle;o.obj.rotation.y=o.yaw;
    o.shade=shadow(root,o.p.x,home.y-o.h,o.p.z,o.r*3.83,o.r*3.83,.83);
    o.shelf=true;o.born=t;o.warm=initial?1:0;o.turn=0;o.spin=0;s.items.push(o);return o
 }
 function mount(s){
    init(s);
    for(const i of [...s.offers,...s.gear,job]){
      if(i===job?s.q.accepted:!remaining(s,i)||W.owned(s,i))continue;
      spawn(s,i,true)
    }
    streetGames.mount(s);promenadeArt.mount(s);courtyard.mount(s);refresh(s)
 }
 function erase(s,o){
    if(o.task||o.freeJob)features.dispose(o.obj);
    if(o.detail)features.dispose(o.detail)
 }
 function clear(s){courtyard.clear(s);streetGames.clear(s);promenadeArt.clear(s)}
 function bay(s,o){
    if(o.freeJob)return V(1.398,.991,.48);
    if(o.stall>=6){
       const k=Math.max(0,gear(s).indexOf(o));
       return V(-1.13+.42*k,o.h+.061,.254)
    }
    const index=s.basket.filter(a=>a.stall<6).indexOf(o);
    const [x,z]=s.slots[Math.max(0,index)]||[0,1.8];
    return V(x,o.h+.008,z)
 }
 function refresh(s){
    s.serial++;s.packCount=countGoods(s);
    for(const o of s.basket)o.dock=bay(s,o);
    if(s.art)promenadeArt.prices(s)
 }
 function packed(s,o,by){
    if(o.freeJob){
       W.say(s,s.q.title+' 已放到车架　·　结账后随车出发',2.47);audio('receive');return
    }
    if(o.signed||o.relay){
       o.cooperative=o.signed?.team||(names[o.from]+'和'+names[by??s.player]);
       W.say(s,o.cooperative+' 接力上车　·　交付这件另奖 ¥4',2.1)
    }else W.say(s,title(s,o.stall)+' 放进车尾　·　待付 ¥'+W.total(s),1.72)
 }
 function dock(p){
   return (Math.abs(p.x)<1.585&&p.z>2.715&&p.z<5.297||Math.abs(p.x)<1.505&&p.z>.456&&p.z<=2.715&&p.y>-.125)&&p.y<2.96
 }
 function surface(s,p){
    if(Math.abs(p.x)<1.665&&p.z>.024&&p.z<2.81)return .01;
    const w=s.street(p);
    for(const a of s.shelves)if(Math.abs(w.x-a.x)<a.rx&&Math.abs(w.z-a.z)<a.rz)return a.top;
    if(dock(p))return -1.01;
    return w.x<s.edge?-1.084:-.982+lanterns.floor(s,w)
 }
 function reachable(s,p,target,o){
    if(o.task)return true;
    const a=s.street(p),b=s.street(target);
    const shelving=s.peopleBlock[0];
    // 摊位背后的实墙挡住手，正面与两侧均可取货。
    if(a.x>shelving.x+shelving.rx&&b.x<shelving.x&&Math.abs(a.z-shelving.z)<shelving.rz)return false;
    if(a.x>b.x+.91&&o.shelf&&Math.abs(a.z-b.z)<4.42)return false;
    return true
 }

 function motion(s,o,dt,held,fn){
   if(o.task&&streetGames.animate(s,o,dt,held))return;
   const p=o.p,v=o.v,was=p.clone(),oldFloor=surface(s,was);
   v.y-=dt*(held?3.62:11.8);v.clampLength(0,held?9.25:12.8);p.addScaledVector(v,dt);
   const floor=surface(s,p),min=floor+o.h;
   if(p.y<min){
     const speed=-v.y,higher=floor-oldFloor>.34;
     if(higher&&was.y-o.h<floor-.19&&held){
       p.x=was.x;p.z=was.z;v.x*=-.05;v.z*=-.05;
       p.y=Math.max(was.y,oldFloor+o.h)
     }else{
       p.y=min;v.y=speed>1.25?speed*(o.kind==='melon'?.38:.164):Math.max(0,v.y);
       if(speed>2.48&&!(o.tap>t)){audio(o.kind==='soda'||o.kind==='vase'?'click':'release');o.tap=t+.41}
       const k=Math.exp(-dt*(held?3.42:o.task?.rolling?1.51:6.7));v.x*=k;v.z*=k
     }
   }
   if(p.y>4.39){p.y=4.39;v.y=-Math.abs(v.y)*.14}
   // 驾驶室的侧面是实心的，车斗上方和尾部通过。
   if(p.z> -3.475&&p.z<.091&&Math.abs(p.x)<1.711&&p.y<2.047){
     if(was.z>=.09){p.z=.105;v.z=Math.abs(v.z)*.089}
     else if(was.z< -3.45){p.z=-3.503;v.z=-Math.abs(v.z)*.06}
     else{p.x=(Math.sign(was.x)||1)*1.718;v.x*=-.12}
   }
   for(const c of crew){
      if(c.i===o.lastBy&&(held||t-o.looseAt<.375)||c.p.y+1.055<p.y||c.p.y-.86>p.y+o.h)continue;
      const n=p.clone().sub(c.p);n.y=0;
      const d=n.length();if(d>.32+o.r||d<.001)continue;
      n.normalize();const speed=v.dot(n);
      if(speed<-2.25&&p.y>c.p.y-.15&&!(o.gentleUntil>t))fn.bop(s,o,c);
      p.addScaledVector(n,.32+o.r-d);
      if(speed<0)v.addScaledVector(n,-speed*1.34)
   }
   if(!held&&!o.task&&dock(p)&&p.y<1.91){fn.pack(s,o,o.lastBy);return}
   const q=s.street(p);
   if(q.x<s.minX-.5||q.x>14.81||Math.abs(q.z)>22.11||!held&&!o.task&&o.looseAt>0&&t-o.looseAt>32){
      if(!held){fn.back(s,o,true);return}
      q.x=clamp(q.x,s.minX-.49,14.78);q.z=clamp(q.z,-22,22);p.copy(s.local(q.x,q.y,q.z))
   }
   if(o.task&&!held)streetGames.after(s,o);
   if((o.kind==='melon'||o.task?.rolling)&&p.y<min+.03&&!held){o.spin+=v.z*dt*3.12;o.turn-=v.x*dt*3.12}
 }
 function view(s){
    promenadeArt.view(s);streetGames.view(s);
    for(const o of s.items)if(o.task||o.freeJob)features.pose(o.obj,time,o)
 }
 function commit(s){
   if(W.total(s)>meta.cash)return false;
   const q=s.q,v=G.travel,shipment=s.basket.slice();
   for(const o of shipment){
      const i=o.stall,cost=costAt(s,i);
      s.pantry[i]=(s.pantry[i]||0)+1;
      meta.cash-=cost;
      if(i<6){
         const index=s.items.indexOf(o);if(index>=0)s.items.splice(index,1);
         o.shade.removeFromParent();o.shade.material.dispose();
         o.p.copy(bay(s,o));o.v.set(0,0,0);o.obj.position.copy(o.p);o.obj.rotation.set(0,0,0);o.spin=0;
         if(o.cooperative)o.relayPayout=4;
         for(const key of ['flight','packed','shelf','dock','home','stall','shade','passing','lastBy','_recent','_omega','_hands','_lift','warm','born','turn','looseAt','signed','clack','boppedAt'])delete o[key];
         goods.push(o);runSheet.attach(o,cost);G.goods[i]++;G.spent+=cost;q.bought++;(v.shopping??=[]).push({o,id:q.id,cost});
      }else if(i===job){q.accepted=true;s.takeJob=true}
      else{
         const type=W.kind(i);if(type==='foam')meta.up.foam=(Number(meta.up.foam)||0)+1;
         else meta.up[type]=true;
         v.spent+=cost
      }
   }
   return true
 }
 function settle(v,rows){
    let bonus=0;
    for(const entry of v.shopping||[]){
      const o=entry.o;
      if(o.dead||!goods.includes(o)||!onLoadBed(o)||o.kind==='empty')continue;
      if(o.localProduct&&o.kind===o.localProduct.baseKind){
         bonus+=o.localProduct.premium;rows.push(o.localProduct.name+' 特产 +¥'+o.localProduct.premium)
      }
      if(o.relayPayout){bonus+=o.relayPayout;rows.push('接力装车 +¥'+o.relayPayout)}
    }
    for(const q of v.stops){
      if(q.lights?.award){bonus+=q.lights.award;rows.push(q.lights.team+' 合灯 +¥'+q.lights.award)}
      if(q.fair?.award){bonus+=q.fair.award;rows.push(q.fair.name+' +¥'+q.fair.award)}
    }
    return bonus
 }
 return {mount,view,remaining,reachable,refresh,packed,erase,clear,spawn,surface,bay,motion,price:costAt,title,gear,refill,dock,reject,commit,settle}
})();
