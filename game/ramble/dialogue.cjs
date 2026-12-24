'use strict';
const lines=[
 ['按 2 换领航，再用 J / K / L 报路','Tab 取路书，再用 J / K / L 报路'],
 ['先回副驾看路书','先抓车沿上车'],['副驾路书','随车路书'],
 ['快按 4 → B 挂锚','Tab 取绳盘 → B 挂锚'],['4 切救援','Tab 取绳盘'],['按 3 押货，','R 找贼，'],
 ['5 照路旁信封','用探灯照路旁信封'],['3 入栏','货钩入栏'],['4 绑货','绳盘绑货'],['3 押货，R','R'],['5 验标','探灯验标'],
 ['5 照标','探灯照标'],['5 照信封','探灯照信封'],['3 接货','抓货入栏'],['4 待锁紧','待锁紧'],['3 待入栏','待入栏'],
 ['按 4 接手','Tab 取绳盘'],['按 4 绑上一件','取绳盘绑上一件'],['按 4 换救援员','Tab 取绳盘'],['按 3 抓货','用货钩抓货'],
 ['按 2 再按 B 报单','拿路书按 B 报单'],['4 有待绑货','有待绑货'],['2 报单','路书报单'],
 [' · 或 4 再按 B',' · 或绳盘 B'],['4 号落车 · R 找人拉回，或切 4 抓车沿自救','同伴落车 · R 找人，伸手下滚救回'],
 ['按 3 看货','R 看货'],['等瞭望定栏','探灯定栏'],['副驾报坑','路书报坑'],['Q 请瞭望照标','Q 喊人照标'],['瞭望帮忙验标','谁来帮忙验标'],
 ['Q 通知押货入栏','Q 通知同伴入栏'],['等押货交接','等货物入栏'],['押货清单','分拣单'],['4 号救援','绳盘救援'],
 ['4 救援','绳盘'],['切 4 收信','按 F3 找信'],['切 5 号　Tab','停车　Tab'],['后排看看哪箱重','称一称哪箱重'],['有搭档','有同伴'],
 ['手信</b> O 鸣笛　·　停稳切 4 收信','手信</b> O 鸣笛　·　停稳按 F3 找信'],
 ['1–5 换人站灯','数字键换人'],['1–5 换人','数字键换人'],['单人踩住后按 数字键换人，原角色会留下。','一个人时可先后点亮两台，踩对后亮灯会保留。'],
 ['路上别让整车货跳起来。','过碎石前记得提前收油。'],
 ['副驾要盯紧下一条窄弯','注意下一条窄弯'],['过坑前让一名同伴伸手护住','过坑前伸手护住或让同伴帮忙'],
 ['<small>单人换座</small>','<small>本机同行</small>'],['岗位操作','工具动作'],['使用岗位能力','使用工具'],['借工具','拿工具'],
 ['按住左键或右键抓取','轻点鼠标抓取　·　下滚拉近'],['练习车已驻停 · Tab 去货站开车','练习车已驻停　·　P 返回货站']
];
module.exports=(s,name)=>{
 if(name==='ramble/school-trip.js'||name==='ramble/night-miles.js'||name.includes('vendor')||name==='voicebank')return s;
 if(s.includes("['van','同车配合',")){
   s=s.replace(/\['van','同车配合',[^\n]+/,"['van','同车配合','点首页「同行」选 1–5 人和里程，决定谁先开。H 双人同屏。<br>数字键换人，E 离座，走近驾驶位按 E 接手。Tab 可换工具或停车交接。<br>异地联机到候车室按实际到场人数上车。开车中可在 Tab 里申请换手。'],")
     .replace(/\['box','借用工具',[^\n]+/,"['box','公共工具','按 Tab 选路书、货钩、绳盘或探灯。B 操作，再选同一件收起。<br>路书看弯和报单，探灯照信封，货钩把货送入对应栏，绳盘向下滚轮绑紧。可以停稳自己完成，也能分头忙。<br>绿色路边台接邮袋，橙色台减至 26 km/h 投递。滚桶前收油，蓝线内停车按 E 免费保养。'],")
 }
 if(name==='ramble/promenade-hud.js')s=s.replaceAll("'传给'+names[s.loader]","'抛到车尾'").replaceAll("duo?'两人同行':'1–5 换人'","duo?'两人同行':lineup.solo?'一人逛摊':'数字键换人'").replace("key('1–5','换人站灯')","(lineup.solo?'':key('数字键','换人站灯'))");
 if(name==='ramble/delivery-cam.js')s=s.replace('who=crew[s.loader??1].p','who=s.tail||V(0,1.1,2.74)').replace("if(s.q)pane.firstChild.textContent=names[s.loader]+' · 装车口';else pane.firstChild.textContent='豆包 · 装车口';","pane.firstChild.textContent='车尾 · 装车口';");
 if(name==='ramble/stationfolk.js')s=s.replace('const safe=()=>seat>0&&','const safe=()=>').replace("if(!seat){note('先停稳，切到 4 号按 F3 看右边',1.89);return true}","");
 if(name==='ramble/nightfilm.js')s=s.replace('>71||!seat||G.fall','>71||G.fall');
 if(name==='ramble/promenade.js')s=s.replace(/const porter=s=>[^\n]+/,"const porter=s=>-1;").replace('seat=1;resetLook()','seat=lineup.pick(2);resetLook()');
 if(name==='ramble/lanterns.js')s=s.replace('if(!duo&&ctx.pad&&!at&&who!=null','if(!duo&&ctx.pad&&!at&&lineup.has(who)&&who!=null');
 if(name==='coach')s=s.replace('if(four.loose&&four.air)', 'if(lineup.has(3)&&four.loose&&four.air)');
 if(name==='ramble/shortcuts.js')s=s.replace("practice?'橡皮手练习'","practice?'橡皮手练习 · 4 名陪练'").replace("key('中键','手册')+key('Tab','对账')","key('中键','手册')+key('Tab','对账')");
 for(const [x,y] of lines)if(s.includes(x))s=s.replaceAll(x,y);
 return s
};

