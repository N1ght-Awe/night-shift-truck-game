'use strict';
// 接入点由构建器校验，避免换挡、救援、拖拽与跳跃争夺同一个键。
module.exports=function({sub,patch,insert,read}){
 const after=(f,a,s)=>sub(f,a,a+s);
 const edit=(n,a,b)=>patch('ramble/'+n+'.js',a,b);
 insert('jump');insert('jump-post');insert('jump-feet');
 after('runtime',"function bodies(){", "jumpFeet.draw(mode==='drive');");
 // 传给步行搭档时落在腰腹，甩进车尾仍保留原来的高抛。
 edit('warehouse','const to=receiver(id),span=.6+', 'const to=jumpFeet.receiver(id),span=.6+');
 edit('warehouse','a.to.lerp(receiver(a.target),.14)', 'a.to.lerp(jumpFeet.receiver(a.target),.14)');
 edit('warehouse','}else if(c.p.distanceTo(o.p)<1.08){','}else if(jumpFeet.duck(s,c,o,a)){return}else if(c.p.distanceTo(o.p)<1.08){');
 edit('warehouse','if(crew[a.target].p.distanceTo(o.p)<1.07)bop(s,o,crew[a.target]);','if(jumpFeet.duck(s,crew[a.target],o,a))return;if(crew[a.target].p.distanceTo(o.p)<1.07)bop(s,o,crew[a.target]);');
 edit('warehouse',"' 再传一手',2)","' 再传一手',2);jumpFeet.caught(s,crew[id],o,sender)");
 edit('warehouse','||c.p.y+1<p.y)continue;', '||c.p.y+1<p.y||jumpFeet.under(c,o))continue;');
 edit('stand','c.p.y-.86>p.y+o.h','jumpFeet.under(c,o)');
 edit('stall','shadows[c.i].position.set(c.p.x,.012,c.p.z)','const h=jumpMotion.state(c)?.height||0;shadows[c.i].position.set(c.p.x,.012,c.p.z);shadows[c.i].material.opacity=.79/(1+h*2.25);shadows[c.i].scale.set(1.23+h*.19,1.09+h*.22,1)');
 sub('game','p.y+(lean?.31:0)','p.y+jumpMotion.eyeDip(c)+(lean?.31:0)');
 after('runtime','if(pause||G.fall)return;','if(jumpMotion.roadKey(e.code)){e.preventDefault();return}');
 after('runtime','bazaar.step(dt);rideFluid.step(dt);','jumpMotion.status();');
 after('runtime','for(let person of crew)ragTick(person,dt);','jumpMotion.status();');
 // Walking on a moving deck and walking off a parked truck share the same vertical state.
 sub('drive','if(c.loose){c.hop=c.lift=c.sway=c.shift=0;continue}', 'if(c.loose){jumpMotion.clear(c);c.sway=c.shift=0;continue}');
 sub('drive','if(c.p.y<.4||G.fall)continue;','if(G.fall)continue;if(c.p.y<.4){if(c.walking)jumpMotion.road(c,dt);continue}');
 sub('drive','c.lift=(c.lift||0)-dt*13;c.hop=Math.max(0,(c.hop||0)+c.lift*dt);','if(c.walking)jumpMotion.road(c,dt);else{c.lift=(c.lift||0)-dt*13;c.hop=Math.max(0,(c.hop||0)+c.lift*dt);');
 sub('drive','c.p.y=(c.walking?c.p.y:.9)+c.hop;','c.p.y=.9+c.hop}');
 sub('drive','if(c.loose||c.p.y<.4)continue;','if(c.loose||c.offTruck||jumpMotion.airborne(c)||c.p.y<.4)continue;');
 after('physics','c.walking=c.offTruck=false;c.loose=true;', 'jumpMotion.clear(c);c.fallingOff=false;');
 after('walk','function back(c){','jumpMotion.clear(c);if(c)c.fallingOff=false;');
 sub('walk','drop=.01;releaseAll();','drop=.01;c.fallingOff=true;releaseAll();');
 sub('walk',`   if(moving){
     const pace=(dist<.22?2.72:4.26)*dt/moving;
     p.x+=(a*cos(yaw)-b*sin(yaw))*pace;
     p.z+=(-a*sin(yaw)-b*cos(yaw))*pace;
     c.stride+=dt*(dist<.22?10:13)
   }`,`   const pace=(dist<.22?2.72:4.26)/(moving||1);
   jumpMotion.moveRoad(c,(a*cos(yaw)-b*sin(yaw))*pace,(-a*sin(yaw)-b*cos(yaw))*pace,dt);
   if(moving)c.stride+=dt*(dist<.22?10:13);`);
 sub('seats','const j=reachableSeat(c);', "if(jumpMotion.airborne(c)){note('落稳后按 E 入座',.91);return}const j=reachableSeat(c);");
 sub('seats',"note('WASD 走到座位旁 · E 入座',2)", "note('WASD 走动　·　'+(duo?(G.parcelCase?'F6':'X'):'空格')+' 跳跃　·　E 入座',2.6)");
 sub('cues',"me.walking?[['WASD','走动'],", "me.walking?[['WASD','走动'],[duo?(G.parcelCase?'F6':'X'):'空格','跳跃'],");
 edit('bazaar','keys[code]=true;', 'if(jumpMotion.yardKey(cur(),code))return;keys[code]=true;');
 edit('bazaar','-dt*(x||z?13:17)', '-dt*(jumpMotion.airborne(c)?(x||z?5.9:2.96):x||z?13:17)');
 edit('bazaar','other(()=>move(dt));drift(s,dt);','other(()=>move(dt));drift(s,dt);jumpMotion.yard(s,dt);');
 edit('promenade','for(const z of [-9.945,0,9.945])eject(w,s.edge+.28,z,.426,.431);','jumpMotion.solid(s,c,w,eject);');
 edit('promenade-art','lanterns.mount(s,shape,sign,bellShape);','lanterns.mount(s,shape,sign,bellShape);jumpPost.mount(s,shape,sign);');
 edit('lanterns','if(w?.pad&&!W.taken(s,c)){','if(w?.pad&&!jumpMotion.airborne(c)&&!W.taken(s,c)){');
 after('cargo','switch(name){','\n'+read('ramble/jump-sounds.part'));
 require('./jump-ui.cjs')({sub,edit});
};
