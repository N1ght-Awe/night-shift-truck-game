// 中转路书。地图是线路示意，里程和停靠顺序由本趟种子决定。
const atlas=(()=>{
 const hub=[[17,20],[82,20],[82,81],[17,81]],pin=[[38,13],[60,20],[91,40],[81,60],[61,88],[39,79],[8.5,60],[18,40]];
 const path=[
   'M 153 120 C 215 120 233 36 342 78 S 442 165 540 120 S 671 56 738 120',
   'M 738 120 C 786 163 859 161 819 240 S 697 263 729 360 S 793 423 738 486',
   'M 738 486 C 667 487 661 558 549 528 S 450 439 351 474 S 212 529 153 486',
   'M 153 486 C 122 450 44 425 76.5 360 S 196 307 162 240 S 101 165 153 120'
 ];
 const meters=m=>m>=1e3?(m/1e3).toFixed(2)+' km':m+' m';
 const stamp=(xy,i,kind,content,cl)=>'<button class="geoPin '+kind+' '+cl+'" data-go="'+(kind==='town'?'map-line-':'map-pin-')+i+'" style="left:'+xy[0]+'%;top:'+xy[1]+'%">'+content+'</button>';
 const pict=(kind)=>{
   const icons={
    cat:'<path d="M5 9 4 3l6 3h4l6-3-1 6Q24 20 12 21 0 20 5 9ZM8 12v1m8-1v1m-6 3 2 1 2-1M3 15H1m22 0h-2"/>',
    fish:'<path d="M3 13 Q10 4 17 11L22 6v12l-5-5Q12 20 3 13Zm6-5 4-4 2 5M8 12v1m4 4 2 3"/>',
    kite:'<path d="m4 6 14-4 3 10-9 8zm14-4-6 18M4 6l17 6M12 20q-5 4-7 0t-4-2"/>',
    guest:'<path d="M7 8 2 5q-2 8 4 8h12q6 0 4-8l-5 3q-4-7-10 0ZM9 10v1m6-1v1M7 13v8h10v-8m-6 4h2"/>'
   };
   return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">'+icons[kind]+'</svg>'
 };
 function backdrop(){
   let hills='',fir='',sky='';
   for(let i=0;i<56;i++){
      let x=(i*247)%870+15,y=(i*129)%560+22;
      if(i%3===0)hills+='<path d="M'+x+' '+y+'l19 -30 8 14 8 -10 22 26z" fill="#475d71" opacity=".39"/><path d="M'+(x+12)+' '+(y-19)+'l7-11 8 14 -8 -3 -4 4Z" fill="#96a8b7" opacity=".24"/>';
      else if(y>90&&y<514)fir+='<path transform="translate('+x+' '+y+')" d="M0 14v7m-13-5L-6 6H-9L0-10 9 6H6l7 10Z" fill="#45958c" stroke="#578c87" opacity=".33"/>'
   }
   for(let j=0;j<84;j++)sky+='<circle cx="'+(j*557%899)+'" cy="'+(j*997%599)+'" r="'+(j%3*.64+.65)+'" fill="#82b4b4" opacity=".23"/>';
   return '<defs><pattern id="gridOfTowns" patternUnits="userSpaceOnUse" width="48" height="48"><path d="M0 48V0h48" stroke="#8ddad2" stroke-width="1.4" fill="none" opacity=".11"/></pattern></defs>'+
     '<rect width="900" height="600" fill="url(#gridOfTowns)"/>'+sky+
     '<path fill="#244b5b" d="M0 102 96 128 166 53 313 64 474 121 569 22 854 39 864 212 775 343 895 600H0Z"/>'+
     '<path fill="#1a354a" d="M0 115 76 128 165 80 286 97 559 146 681 52 799 103 848 239 736 316 821 581 597 567 429 478 231 567 75 490 13 308Z"/>'+
     '<path fill="none" stroke="#426e73" stroke-width="32" stroke-linecap="round" d="M-14 222 Q92 314 186 320 T352 375 Q465 440 549 328 T754 231 Q885 113 787 -19"/>'+
     '<path fill="none" stroke="#70a5aa" stroke-opacity=".7" stroke-width="2" d="M-14 222 Q92 314 186 320 T352 375 Q465 440 549 328 T754 231 Q885 113 787 -19"/>'+hills+fir+
     '<g fill="none" stroke="#b9e0c8" opacity=".59"><circle cx="443" cy="293" r="85" stroke-dasharray="2 7"/><path d="M441 188v37m0 135v42M334 293h36m145 0h36"/></g>'+
     '<g fill="#a6d5cc" text-anchor="middle" font-family="Microsoft YaHei" font-weight="bold"><text x="443" y="285" font-size="24" letter-spacing="6">山城夜邮</text><text x="443" y="319" font-size="17" letter-spacing="8">环线 05</text></g>'
 }
 function draw(i,j){
   const route=routes.lines[i],tour=routes.trip(),inYard=!!G.bazaar,enroute=tour||!!G.bazaar?.q,now=enroute?G.travel.id:meta.leg%4;
   const v=enroute&&i===now?G.travel:routes.plan(i,seedCode),mark=v.stops[j],preview=j>=0&&mark;
   const svg=path.map((d,k)=>'<path d="'+d+'" stroke="#0f2130" stroke-width="16"/><path id="postPath'+k+'" d="'+d+'" stroke="'+routes.lines[k].c+'" opacity="'+(i===k?1:.51)+'" stroke-width="'+(i===k?8:6)+'"/>'+(i===k?'<path d="'+d+'" stroke="#fff6dc" stroke-width="2.8" stroke-dasharray="9 12" class="postMarch"/>':'')).join('');
   const links=hub.map((p,k)=>stamp(p,k,'town','<i></i><b>'+stations[k]+'</b>',k===now?'homeStop':'' )).join('')+
     pin.map((p,k)=>{let a=routes.stopInfo(k),entered=passport.stamp(k)||enroute&&(k>>1)===now&&G.travel.stops[k%2].stamped;
       return stamp(p,k,'relay',pict(a.kind)+'<span>'+a.name+(entered?' ✓':'')+(stationfolk.posted(k)||enroute&&(k>>1)===now&&G.travel.stops[k%2].card?' ✉':'')+'</span>',(k>>1)===i?(k%2===j?'picked':'open'):'')}).join('');
   const cards=routes.lines.map((q,n)=>'<button class="'+(n===i?'glowing':'')+'" style="--lc:'+q.c+'" data-go="map-line-'+n+'"><i>'+q.code+'</i><span>'+stations[n]+' → '+stations[(n+1)%4]+'</span></button>').join('');
   const out=btn('map-back',icon('arrow')+(tour?' 返回车厢':inYard?' 回清单':' 收起地图'),'atlasBack');
   const place=tour?'本趟已行驶 '+Math.round(G.s)+' m　/　'+G.total+' m':inYard?'对账单已保留':'试车独立于正式进度';
   const stops=v.stops.map((a,n)=>'<button data-go="map-pin-'+a.id+'" class="itinerary'+(n===j?' selected':'')+'"><i>'+pict(a.kind)+'</i><div><b>'+a.name+(a.stamped?'　✓':'')+'</b>　'+a.title+'<small>'+a.story+'</small></div><strong>'+a.s+' m</strong></button>').join('');
   const act=tour?(routes.near()&&routes.canPark()?btn('map-here','停靠 '+routes.near().name,'atlasStart'):''):inYard?'':btn('map-demo',preview?'下车逛'+mark.name+'　→':'从'+v.from+'试开这段路','atlasStart');
   const select=!enroute?btn('map-distance','正式跑商　'+(routes.longHaul()?'长线 · 途经两站':'短线 · 直达')+' ⇄','lineSelect'):'';
   const subject=nightFilm.journal[i],scenic='<'+(tour||inYard?'div':'button data-go="map-photo"')+' class="sightPreview"><b>夜拍　'+nightFilm.badge(v)+'<span>'+(tour||inYard?'':'试拍 ↗')+'</span></b><small>'+subject[2]+'</small></'+(tour||inYard?'div':'button')+'>';
   const title=preview?mark.name:route.title;
   const read=preview&&(mark.card||stationfolk.posted(mark.id));
   const postcard=preview?'<article class="postPicture"><img src="'+stationFaces[mark.id]+'" alt="'+stationfolk.info(mark.id)[0]+'站长"><span>'+mark.name+'　/　'+mark.title+'　'+mark.s+' m</span></article>'+
     '<p class="letterContent">'+stationfolk.line(mark.id,read)+'</p><small>'+(read?mark.story:'进站后按 F3 找站长，走近按 E 收信。空手按 F 看免费委托，把它搬到车上。')+'</small>':'';
   const html=`<section class="mapCard" style="--route:${route.c}">
      <header><div>${icon('map')} <b>夜班地图</b><small>${passport.label()}　·　手信 ${stationfolk.count()}/8</small></div><span>${place}</span>${out}</header>
      <main><div class="mapHalf">
       <div class="atlasArt"><svg class="atlasLandscape" viewBox="0 0 900 600" preserveAspectRatio="none">${backdrop()}<g fill="none" stroke-linecap="round">${svg}</g><g id="truckPin" visibility="hidden"><circle r="16" fill="#fbf3cb" stroke="#192c44" stroke-width="5"/><circle r="7" fill="#fa5e45"/></g></svg>${links}</div>
       <div class="atlasTabs">${cards}</div>
      </div>
      <section class="itineraryBody"><div class="itineraryRoute">${v.from}　→　${v.to}<span>${meters(v.length)}</span></div>
       <h2>${title}</h2>${preview?postcard:'<p>'+route.desc+'</p><div class="itineraryStops">'+stops+'</div>'+scenic}
       <div class="atlasControls">${act}${select}
         <small>${tour?'停靠线内刹停按 Enter 下车，或直接开过。':inYard?'当前清单保留，按 F2 回到对账单。':'点小站可直接下车逛摊。试车不动正式存档。'}</small>
       </div></section></main></section>`;
   $('modal').innerHTML=html;
   if(tour){
      const a=$('postPath'+now),p=a.getPointAtLength(a.getTotalLength()*clamp(G.s/G.total,0,1));
      $('truckPin').setAttribute('transform','translate('+p.x+' '+p.y+')');$('truckPin').setAttribute('visibility','visible')
   }
 }
 return {draw,pict}
})();
