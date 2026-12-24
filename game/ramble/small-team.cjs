'use strict';
module.exports=({src,sub,part,patch,read})=>{
 sub('walk','if(!crew[1].loose&&seat!==1','if(lineup.has(1)&&lineup.has(side>0?4:0)&&!crew[1].loose&&seat!==1');
 part('jump-feet','if(!active||!c?.walking||c.loose','if(!active||!lineup.has(i)||!c?.walking||c.loose');
 const edits=(file,pairs)=>{
   let s=read(file),a=s;
   for(const [x,y] of pairs){
      if(!s.includes(x))throw Error('缺少 '+file+' '+x);
      s=s.replaceAll(x,y)
   }
   patch(file,a,s)
 };
 part('art',"id.startsWith('borrow')?'group':null",`id.startsWith('borrow')?['group','map','box','hand','lamp'][+id.at(-1)]:id.startsWith('checkkit')?['speech','map','box','lamp'][+id.at(-1)]:id.startsWith('handoff')?'wheel':id==='service'?'bolt':null`);
 part('art',"if(id.startsWith('Digit'))return avatar(+id.at(-1)-1)","if(id.startsWith('Digit'))return avatar(Math.max(0,lineup.pick(+id.at(-1))))");
 edits('ramble/lanterns.js',[
   ["f.here=here;f.ready=who;",`if(lineup.solo&&!f.played){
      f.saved??=[null,null];
      const pad=crew[s.player].stay;
      if(pad&&pad.id===record.codes[pad.n]){
        if(f.lastPad!==pad){f.lastPad=pad;f.since=t}
        if(!f.saved[pad.n]&&t-f.since>.39){
           f.saved[pad.n]=pad;audio('engage');W.say(s,T[pad.n]+'台亮了！'+(f.saved[1-pad.n]?'站稳完成合灯':'现在去'+T[1-pad.n]+'台'),1.4)
        }
      }else f.lastPad=null;
      for(let n=0;n<2;n++)if(f.saved[n])who[n]=s.player;else who[n]=null
   }
   f.here=here;f.ready=who;`],
   ['const on=who[pad.n]!=null&&crew[who[pad.n]].stay===pad;', 'const on=lineup.solo?f.saved?.[pad.n]===pad||crew[s.player].stay===pad:who[pad.n]!=null&&crew[who[pad.n]].stay===pad;'],
   ['if(!duo&&here[s.player])','if(!lineup.solo&&!duo&&here[s.player])'],
   ['const pads=who.map(i=>crew[i].stay),','const pads=lineup.solo?f.saved:who.map(i=>crew[i].stay),'],
   ['celebrate(s,who)','celebrate(s,[...new Set(who)])'],
   ["r.team+'在合灯巷一起放飞了十盏灯'","r.team+'在合灯巷放飞了十盏灯'"],
   ["const detail=duo?", "if(lineup.solo){const side=f.saved?.[0]?1:0;return [sign,'独自合灯　·　'+T[side]+'台踩「'+icons[r.codes[side]]+'」','站稳点亮，离开后也会保持']}\n    const detail=duo?"],
   ["+(who+1)+' 换到'","+lineup.pos(who)+' 换到'"]
 ]);
 edits('ramble/fish.js',[
  ['.filter(i=>i!==seat&&!crew[i].loose','.filter(i=>lineup.has(i)&&i!==seat&&!crew[i].loose'],
  ["if(!seat){note('按 3 到车斗，长按分号捞鱼',1.8);return true}",''],
  ["text=seat===0?'按 3，到后排捞鱼':s.seek?","text=s.seek?"],
  ["if(q.owner!==seat||!seat||","if(q.owner!==seat||"]
 ]);
 part('sideline','&&seat>0&&(!duo||seat!==0);','&&(!duo||seat!==0);');
 edits('dispatch/order.js',[
   ['seat<2||crew[seat].loose||crew[seat].walking','crew[seat].loose'],
   ["seat<2||crew[seat].walking||crew[seat].loose","crew[seat].loose"],
   ["switchTo(s.quick||duo?2:0,true);","switchTo(duo?lineup.pick(2):0,true);"],
   ['if(seat===2)aimAt(s.boxes[s.cursor].p);','if(s.quick||seat)aimAt(s.boxes[s.cursor].p);'],
   ["if(code==='KeyR'&&seat>0&&!crew[seat].walking)","if(code==='KeyR')"],
   ["if(code==='KeyF'&&seat===1&&!underHand()&&!crew[seat].walking)","if(code==='KeyF'&&sharedKit.current()===1)"],
   ["s.bill=who(1);","s.bill=who(seat);"],["teamSay(1,msg);","teamSay(seat,msg);"],
   ["seat===0?'按 3 去车斗验货。':'没瞄准纸箱，按 R 找箱子。'","'按 R 找黄签，Tab 选择验货工具。'"],
   ["if(!seat&&!crew[seat].walking){say('副驾或后排可以贴特运签。');return true}",""],
   ["if((seat===3||seat===4)&&!crew[seat].walking)","if(sharedKit.current()>=2)"],
   ["s.scan={o,at:t,by:seat}","s.scan={o,at:t,by:seat,tool:sharedKit.current()}"],
   ["code==='KeyR'&&seat>0&&bird","code==='KeyR'&&bird"],["bird&&seat>0&&box","bird&&box"],
   ["p.by===3","p.tool===2"],["p.by===4","p.tool===3"],["s.scan?.by===3","s.scan?.tool===2"],["s.scan?.by===4","s.scan?.tool===3"],
   ["让 2 号按 F 读货签","Tab 读货签"],["5 号可照影子","可以照影子"],["3 号可试响","可以试响"]
 ]);
 edits('dispatch/view.js',[
   ['const face=seat===0&&!duo,driver=face||duo;', 'const driver=seat===0||duo,face=seat===0&&!duo&&!s.quick&&!a&&!sharedKit.current();'],
   ['const isReading=seat===1&&!crew[seat].walking;', 'const isReading=sharedKit.current()===1;'],
   ['seat===3?', 'sharedKit.current()===2?'],['seat===4?', 'sharedKit.current()===3?'],['h.by===3?', 'h.tool===2?'],
   ['2 号读单，3 号试响，4 号称重，5 号照箱。','Tab 自选读单、听响、称重或照箱。'],
   ['按 3 找押货员，按 R 找蓝签箱','按 R 找蓝签箱'],['叫 3 号捏响蓝签箱','捏响蓝签箱'],
   ['换 3 号试响或拆封','Tab 选听响或拆封'],['3 试响　4 称重　5 照箱','Tab 可选听响、称重或照箱'],['3 查货　2 看货签','R 找货　Tab 选工具'],
   ['2 读货签','Tab 读货签'],['3 号 X 改派','X 改派'],
   ['2 副驾','读签'],['3 押货','听响'],['5 瞭望','照箱'],['对照副驾货签','对照原单'],['副驾原单','原单'],
   ['单人 1–5 换人。双人左屏开车，右屏用鼠标和 2–5 验货。按 Tab 拿道具。','Tab 切换验货工具，谁都可以验货。有人驾驶时也能分头查。'],
   ['押货员空手','空手']
 ]);
};

