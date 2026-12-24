'use strict';
module.exports=({sub,edit})=>{
 sub('post','移动鼠标转头　·　按住牵引　·　滚轮收放','鼠标转头　·　步行时空格跳跃　·　F11 全屏');
 sub('post',' 下车逛站　／　',' 跳跃版　／　');
 sub('post','WASD 走，移动鼠标看。','WASD 走，空格跳，移动鼠标看。');
 sub('post','空手 G 找合灯巷。Tab 对账上车。','空手 G 找合灯巷，F6 找双响邮包。Tab 对账上车。');
 sub('post','WASD 步行　C 回头　R 找人','WASD 步行　空格跳　C 回头　R 找人<br>同屏上路，左屏空格刹车，右屏 X 或 F6 跳。验货时用 F6，X 保留改派。逛摊时左屏 End 或小键盘 0 跳，右屏空格跳。');
 edit('welcome',"key('WASD','走动')+key('E','拿起')", "key('WASD','走动')+key('空格','跳')+key('E','拿起')");
 edit('welcome',"key('↑↓←→','走动')", "key('↑↓←→','走动')+key('End','跳')");
 edit('welcome',"guide=h&&!actor?key('F','交给豆包')", "guide=h&&!actor?key('空格','跳')+key('F','交给豆包')");
 edit('welcome',"guide=h?key('O','装车')", "guide=h?key('End','跳')+key('O','装车')");
 edit('promenade-hud','WASD 走路，Shift 快走，移动鼠标转头。','WASD 走路，Shift 快走，空格跳跃。移动鼠标转头。');
 edit('promenade-hud','左边用方向键走，N M 转头，PageUp / Down 抬头低头。','左边用方向键走，End 或小键盘 0 跳，N M 转头，PageUp / Down 抬头低头。');
 edit('promenade-hud',"['走动与转头',","['踩响邮包','F6 看向彩箱，沿路走过站牌再按一次 F6。单人 4 秒内跳上两只箱盖，或一人一箱同时落地。左屏用 Home 找箱。'],['走动与转头',");
 edit('promenade-hud',"if(incoming){",`if(!h&&!incoming&&!mark&&!selected&&jumpPost.near(s,id)){
      const active=jumpMotion.state(crew[id])?.on?.post;
      title='一跳双响';action=key(right?'空格':'End','跳跃');
      detail=active?'转身跳到另一箱':duo?'一人跳一箱　·　落地要齐':'朝脚印箱跳　·　四秒内踩两箱'
    }else if(incoming){`);
 edit('promenade-hud','    update(bar,guide)',`    if(!h&&!lamps&&!incoming&&jumpPost.near(s,id))guide=right?key('WASD','移动')+key('空格','跳跃')+key('F6','瞄箱')+key('C','看车尾')+key('H','分屏'):key('方向键','移动')+key('End','跳跃')+key('Home','瞄箱')+key('N M','转头');
    else if(incoming)guide=key(right?'A D':'← →','闪开')+key(right?'空格':'End','跳过')+key(use,'接住');
    else {
       const after=guide.indexOf('</span>')+7;
       guide=guide.slice(0,after)+key(right?'空格':'End','跳')+guide.slice(after);
       if(!duo&&!h&&!lamps)guide+=key('F6','跳箱')
    }
    update(bar,guide)`);
 edit('welcome',"key(primary?'A D':'← →','走位躲开')","key(primary?'A D':'← →','闪开')+key(primary?'空格':'End','跳过')");
 edit('promenade-hud',"detail='往旁边走也能躲开'", "detail='快到时起跳，或侧身躲开'");
 edit('warehouse',"const by=o.lastBy;c.boppedAt=t;", "const by=o.lastBy;o.joke={by:c.i,at:t,dodge:false};c.boppedAt=t;");
 edit('warehouse',"o.relay=false;\n   return true", "if(o.joke&&t-o.joke.at<.88)say(s,names[o.joke.by]+(o.joke.dodge?'跳过了':'被砸了一下，')+title(i)+(o.joke.dodge?'，它自己落进了车斗！':'弹进了车斗！')+'　待付 ＋¥'+tagPrice(i),2.37);o.joke=null;o.relay=false;\n   return true");
 edit('warehouse',"o.lastBy=id;o.shelf=false;o.flight=null;", "o.joke=null;o.lastBy=id;o.shelf=false;o.flight=null;");
 edit('promenade-hud',"t<5.78?'移动鼠标环顾　·　E 拿起，搬到车尾黄线内按 Q':''", "t<5.78?'移动鼠标环顾　·　E 拿起，搬到车尾黄线内按 Q':t<10&&!h&&!s.trace?'F6 找双响邮包　·　跳到两只箱盖上试试':''");
 // 动画在求膝、手套和软管之前混入。手上有东西时腕部继续跟随真实握点。
 edit('fluid','const q=body.quaternion.clone(),w=a.power;','const flying=jumpMotion.state(c),q=body.quaternion.clone(),w=a.power*(1-(flying?.tuck||0));');
 edit('fluid','const final=turn(v.body,q,',`if(c.walking&&flying&&!locked){
     q.multiply(rot.setFromEuler(angles.set(-.123*flying.tuck-.145*flying.bend,0,.058*flying.lead*flying.reach,'YXZ')))
   }
   const final=turn(v.body,q,`);
 edit('fluid','v.base.copy(follow(v.location,','if(c.walking&&flying)v.base.y-=flying.bend*.126;\n   v.base.copy(follow(v.location,');
 edit('fluid','const body=p.root,u=sin(a.swing),w=a.power,dir=gait(a,body.quaternion);',`const jump=jumpMotion.state(c),air=jump?.tuck||0,impact=jump?.bend||0;
   const body=p.root,u=sin(a.swing),w=a.power*(1-air)*(1-impact*.79),dir=gait(a,body.quaternion);`);
 edit('fluid','const toe=V(sign*(.145+.092*w*u*dir.x),-.802+.139*rise,-.026+sign*w*u*dir.z*.268)',`const active=(jump?.lead||1)*sign;
     const toe=V(sign*(.145+.092*w*u*dir.x+.038*air+.039*impact),-.802+.139*rise+air*(.242+active*.072),-.026+sign*w*u*dir.z*.268+air*(.117-active*.207))`);
 edit('fluid','leg.shoe.rotateX(-.24*rise*sign*u)','leg.shoe.rotateX(-.24*rise*sign*u+air*(.399-active*.274))');
 edit('fluid','q.multiply(r.setFromAxisAngle(V(1,0,0),-.22*phase))',`const lift=jumpMotion.state(c);
     if(lift){
       const x=lift.reach,b=lift.bend,k=lift.kick;
       if(self)end.add(tmp.set(sign*x*.037,.066*x-.039*k-.068*b,-.044*x+.028*b).applyQuaternion(camera.quaternion));
       else end.add(tmp.set(sign*(.226*x+.096*b),.347*x+.092*b,-.157*x-.153*k*sign*lift.lead-.109*b).applyQuaternion(v.body.x));
       q.multiply(r.setFromAxisAngle(V(0,0,1),-sign*(.27*x+.14*b)))
     }
     q.multiply(r.setFromAxisAngle(V(1,0,0),-.22*phase))`);
};
