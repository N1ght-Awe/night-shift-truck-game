'use strict';
// 放在最后一个人物动作模块之后。先保留原来的接触记录和判定，再单独绘制关节。
module.exports=function({src,sub,parts}){
 parts.push('ramble/fluid.js');
 const after=(file,key,code)=>sub(file,key,key+code);
 after('runtime','rideActing.step(dt);','rideFluid.step(dt);');
 if(src.runtime.includes('bazaar.step(dt);'))after('runtime','bazaar.step(dt);','rideFluid.step(dt);');
 const tail='\n }\n banter.smoke(partnerIndex<0);';
 sub('runtime',tail,';rideFluid.finish(c,person,self)'+tail);
 after('elastic','const before=active&&actor&&!h&&s.life>0;','let activePose=null;');
 after('elastic','if(gesture){','activePose=gesture;');
 after('elastic','L.tip.copy(end);','if(active)rideFluid.hand(c,j,self,person,L,h,rag,before,activePose,start,mid,socket,end,q,ripple,taut,wave,s.age,curl,open,kind,pulse);else{');
 after('elastic','band.shape(start,mid,socket,ripple,taut,wave,s.age*31,!!rag);','}');
};
