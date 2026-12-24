// 夜市道具。朝 -Z 为正面，静态色块合批，翅膀、脚、提手、鱼尾可单独动。
const features=(()=>{
 const store=new WeakMap(),ink=0x292036,cream=0xfff4ce,yolk=0xffc139,ruby=0xe9413c,teal=0x28c6bd,navy=0x285477;
 function part(parent,x=0,y=0,z=0){const p=new THREE.Group();parent.add(p);p.position.set(x,y,z);return p}
 function craft(fn,strength=.57){
    const p=new THREE.Group(),data={},a=guestArt.kit(data);data.mobile=part(p);
    fn(a,data.mobile,data);a.finish();
    data.paint.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3('+strength.toFixed(3)+','+(strength*.87).toFixed(3)+','+(strength*.775).toFixed(3)+')*(.87+.23*normal.y+.13*normal.z);')
    };
    data.paint.customProgramCacheKey=()=> 'nightMarket'+strength;
    store.set(p,data);return p
 }
 function dispose(p){const a=store.get(p);if(!a)return;for(const g of a.geometries)g.dispose();a.paint.dispose();store.delete(p);p.removeFromParent()}
 function eyes(a,p,h,z,dist=.082,r=.022){
    for(const d of [-1,1]){
      a.oval(p,ink,d*dist,h,z,r,r*1.35,r*.73);
      a.dot(p,0xffffff,d*dist-.004,h+r*.54,z-r*.61,r*.37,r*.38,r*.35);
      a.oval(p,0xff8371,d*dist*1.36,h-.042,z+.014,r*1.4,.012,.009)
    }
 }
 function medallion(a,p,x,y,z,r,col){
    a.plate(p,0xa3512b,x,y,z,r,.025,r,PI/2);
    a.plate(p,col,x,y,z-.012,r*.884,.025,r*.884,PI/2);
    a.star(p,cream,x,y,z-.027,r*.678)
 }
 function fish(a,p,D){
    a.plate(p,navy,0,-.138,0,.233,.268,.233);
    for(const y of [-.245,-.076,-.01])a.plate(p,cream,0,y,0,.244,.025,.244);
    a.plate(p,0x41d4df,0,.006,0,.212,.021,.212);
    D.tail=part(p,.056,.029,.027);
    a.big(D.tail,0xff6e34,0,.018,0,.133,.189,.119,.14,0,-.468);
    for(const d of [-1,1]){
       a.oval(D.tail,0xff9645,.156,.177,d*.056,.094,.097,.049,.355*d,0,.19);
       a.oval(D.tail,cream,d*.087,.018,-.071,.038,.04,.034)
    }
    a.oval(D.tail,cream,-.021,.079,-.09,.055,.057,.024);
    eyes(a,D.tail,.021,-.1,.086,.018);
    a.ring(D.tail,0xef533b,0,-.011,-.123,.035,.028,.035);
    a.rod(p,0xe5ae68,.012,[-.24,0,0],[-.18,.219,0]);a.rod(p,0xe5ae68,.012,[.24,0,0],[.18,.219,0]);
    a.rod(p,0xce7135,.028,[-.18,.219,0],[.18,.219,0]);medallion(a,p,0,-.146,-.236,.066,yolk)
 }
 function cat(a,p,D,wood){
    const base=wood?0xf4ae61:cream;
    a.plate(p,ruby,0,-.261,0,.231,.052,.23);
    a.big(p,base,0,-.106,0,.183,.169,.162);
    a.big(p,base,0,.109,0,.207,.167,.172);
    for(const d of [-1,1]){
       const x=.144*d;
       a.oval(p,base,x,.221,0,.069,.111,.081,0,0,-d*.41);
       a.oval(p,0xf07564,x,.231,-.055,.041,.059,.025,0,0,-d*.41);
       a.oval(p,base,x*.724,-.211,-.105,.075,.047,.071);
       a.oval(p,d>0?ink:0xe87f36,x*.73,.218,-.079,.074,.04,.051,0,0,-d*.41);
       a.oval(p,cream,d*.036,.049,-.159,.044,.028,.015);
       for(let j=0;j<2;j++)a.rod(p,ink,.004,[d*.106,.055-j*.016,-.142],[d*.18,.065-j*.028,-.084])
    }
    a.oval(p,0xf35a5b,0,.067,-.177,.021,.016,.011);
    eyes(a,p,.119,-.159,.079,.017);
    a.plate(p,ruby,0,-.008,0,.158,.039,.155);
    medallion(a,p,0,-.122,-.166,.091,0xe79927);
    D.paw=part(p,-.17,-.072,-.058);
    a.oval(D.paw,base,-.025,.076,-.026,.068,.113,.07);
    a.oval(D.paw,base,-.035,.158,-.049,.067,.059,.069);
    a.oval(D.paw,0xff8c7f,-.035,.158,-.116,.031,.029,.01);
    a.oval(p,base,.148,-.115,-.089,.076,.082,.081)
 }
 function kite(a,p,D){
   a.rod(p,0x9f5033,.054,[-.273,-.166,0],[.273,-.166,0]);
   a.plate(p,cream,0,-.166,0,.116,.272,.116,0,0,PI/2);
   for(const d of [-1,1]){
      a.plate(p,ruby,d*.157,-.166,0,.135,.045,.135,0,0,PI/2);
      a.plate(p,0xf68e27,d*.189,-.166,0,.076,.023,.076,0,0,PI/2)
   }
   const w=D.wings=part(p,0,-.08,-.039);
   a.rod(w,0x78493f,.012,[0,0,0],[0,.39,0]);
   for(const d of [-1,1]){
      a.fan(w,d===1?ruby:navy,[0,.21,-.039],[[0,0,0],[.133*d,.112,0],[d*.292,.28,0],[0,.39,0]]);
      a.fan(w,d===1?yolk:teal,[d*.102,.184,-.035],[[d*.179,.24,-.018],[d*.068,.311,-.037],[d*.068,.054,-.03]]);
      a.stroke(w,0xff9171,.013,[.119*d,.124,0],[d*.247,.037,0],[d*.255,-.025,-.02])
   }
   medallion(a,w,0,.207,-.049,.054,yolk)
 }
 function guest(a,p,D){
    a.box(p,0xae633e,0,-.114,0,.486,.319,.346);
    a.box(p,0xe3984d,0,-.015,0,.505,.138,.361);
    for(const d of [-1,1]){
       a.box(p,0x653437,d*.163,-.114,0,.043,.315,.386);
       a.box(p,yolk,d*.163,-.056,-.202,.051,.063,.018)
    }
    D.guest=part(p,0,.121,0);
    a.big(D.guest,0x88d15b,0,.008,0,.165,.121,.128);
    a.oval(D.guest,navy,0,.113,-.009,.167,.065,.142);
    a.oval(D.guest,teal,0,.092,-.073,.177,.031,.137);
    for(const d of [-1,1]){
      a.oval(D.guest,0x98d56c,d*.183,.039,0,.112,.049,.052,0,0,d*.423);
      a.oval(D.guest,0xffda84,d*.199,.04,-.035,.073,.024,.018,0,0,d*.424)
    }
    eyes(a,D.guest,.017,-.113,.071,.019);
    a.box(p,cream,0,-.134,-.183,.129,.099,.018,0,0,-.18);a.star(p,ruby,0,-.134,-.197,.041)
 }
 function order(s){return craft((a,p,D)=>{
    const f={cat,fish,guest,kite}[s.q.kind];f(a,p,D,s.q.id===5)
 })}
 function decorate(o,id,col){
   const h=o.h,r=o.r;
   o.detail=craft((a,p)=>{
     const z=-r*.98,y=-h*.163;
     a.rod(p,0xd9a75b,.007,[0,h*.655,0],[.043,y,z]);
     a.box(p,col,0,y,z,.151,.176,.016,0,0,-.13);
     a.box(p,cream,0,y,z-.009,.126,.15,.009,0,0,-.13);
     medallion(a,p,0,y,z-.016,.055,col);
     for(const d of [-1,1])a.oval(p,col,d*.052,h*.842,0,.071,.031,.053,0,0,.396*d);
     a.dot(p,yolk,0,h*.858,0,.031,.029,.036)
   });o.obj.add(o.detail)
 }


 function make(k,i,col){
   return craft((a,p,D)=>{
     if(k==='duck'){
       a.big(p,yolk,0,-.035,.039,.206,.181,.26);
       a.oval(p,0xffdf63,0,.019,.232,.108,.055,.144,-.48);
       D.head=part(p,0,.157,-.083);a.big(D.head,0xffdf4d,0,0,0,.162,.147,.151);
       eyes(a,D.head,.011,-.13,.077,.02);
       a.oval(D.head,0xee622c,0,-.051,-.164,.082,.027,.062);
       a.oval(D.head,0xff9139,0,-.034,-.167,.093,.024,.065);
       a.oval(D.head,col,0,.124,.009,.144,.053,.132);
       a.dot(D.head,cream,0,.178,.011,.033,.027,.033);a.plate(p,col,0,.057,-.072,.162,.046,.159);
       D.w=[];D.feet=[];
       for(const d of [-1,1]){
         const wing=part(p,d*.151,.036,.003),foot=part(p,d*.082,-.176,.037);
         D.w.push(wing);D.feet.push(foot);
         a.oval(wing,0xffdd56,d*.065,-.063,.056,.06,.126,.132,-.295);
         a.oval(foot,0xf2792b,0,-.068,-.035,.067,.024,.103);
         a.rod(foot,0xf2792b,.026,[0,.015,0],[0,-.064,.016])
       }
     }else if(k==='spark'){
       a.plate(p,navy,0,0,0,.166,.446,.166);
       for(const h of [-.181,.182])a.plate(p,0xefd292,0,h,0,.181,.064,.181);
       a.plate(p,col,0,0,0,.173,.274,.173);a.plate(p,ink,0,.244,0,.082,.063,.082);
       for(const d of [-1,1])a.box(p,col,.192*d,.013,0,.045,.165,.113,0,0,d*.155);
       if(i===0){a.box(p,cream,0,0,-.178,.135,.046,.012);a.box(p,cream,0,0,-.178,.046,.157,.012)}
       else a.ring(p,cream,0,0,-.178,.069,.069,.124);
     }else if(k==='melon'){
        a.big(p,col,0,0,0,.244,.243,.244);
        for(let j=0;j<6;j++)a.ring(p,i===2?0xd57320:0x145e43,0,0,0,.229,.234,.21,0,PI*j/6,0);
        a.stroke(p,0x6b552f,.013,[0,.222,0],[.019,.288,0],[.064,.284,0]);
        a.oval(p,0x78bf48,-.033,.26,0,.065,.018,.031,0,0,-.35);
        a.oval(p,cream,0,.012,-.232,.126,.091,.029);
        eyes(a,p,.023,-.255,.066,.018);a.oval(p,ink,0,-.007,-.261,.021,.016,.009)
     }else if(k==='post'){
        a.box(p,cream,0,0,0,.438,.303,.066);
        a.box(p,col,0,0,-.036,.41,.264,.008);
        a.fan(p,0xffedc1,[0,.064,-.053],[[-.203,.128,-.044],[.203,.128,-.044],[0,-.033,-.047]]);
        medallion(a,p,0,-.015,-.054,.044,ruby);
        D.w=[];
        for(const d of [-1,1]){
           const w=part(p,d*.215,.017,0);D.w.push(w);
           for(let j=0;j<3;j++)a.oval(w,j===0?cream:0xfffffc,d*(.133-.022*j),.097-.066*j,0,.177-.025*j,.046,.023,0,0,d*(.51-.15*j))
        }
        a.ring(p,yolk,0,.163,0,.044,.044,.053)
     }else if(k==='bun'){
        a.big(p,0xffdfae,0,-.033,0,.21,.183,.21);
        for(let j=0;j<7;j++){const u=j*2*PI/7;a.oval(p,0xffeac3,.094*Math.sin(u),.074,.094*Math.cos(u),.055,.117,.085,-.51,u)}
        a.oval(p,col,0,.166,0,.079,.05,.079);eyes(a,p,-.026,-.19,.084,.019);
        a.ring(p,ink,0,-.073,-.201,.017,.026,.021);
        for(const d of [-1,1])a.oval(p,col,d*.187,-.078,-.017,.054,.063,.08)
     }else guest(a,p,D)
   },.69)
 }
 function pose(g,at,o){
   const d=store.get(g);if(!d)return;
   const pace=o.packed?0:o.flight?25:o.task&&o.live?19:5.67;
   const v=Math.sin(at*pace+o.stall),u=Math.cos(at*pace+o.stall);
   if(d.guest){d.guest.rotation.y=v*.287;d.guest.position.y=.121+.019*u}
   if(d.feet){d.feet[0].rotation.x=v*.684;d.feet[1].rotation.x=-v*.684}
   if(d.head){d.head.rotation.z=v*.152;d.head.rotation.y=.297*Math.sin(3.68*at+o.stall)}
   if(d.paw)d.paw.rotation.x=-.57-.52*u;
   if(d.wings)d.wings.rotation.z=.136*v;
   if(d.w)for(const [i,w] of d.w.entries())w.rotation.z=(i?1:-1)*(.26+v*.48);
   if(d.tail){d.tail.rotation.z=u*.192;d.tail.rotation.x=v*.235}
 }
 return {part,craft,dispose,order,make,pose,decorate,medallion}
})();

