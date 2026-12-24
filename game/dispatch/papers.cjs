'use strict';
module.exports=function({sub,src,read,parts}){
 parts.push('dispatch/catalogue.js');
 sub('ui','const icons={',`const icons={
 plus:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6.8 10h6.4M10 6.8v6.4"/>',
 vase:'<path d="M8 3h8m-7 0c4 7-7 7-3 15l2 3h8l2-3c4-8-7-8-3-15M7 12q5 3 10 0"/>',
 plant:'<path d="M5 13h14l-2 8H7zM12 13V9Q4 10 4 3q8 0 8 6 1-6 8-6-1 7-8 6"/>',
 radio:'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="m5 7 13-5m-4 10h5m-5 4h3"/><circle cx="8" cy="14" r="3"/>',`);
 const ui=src.ui.split('\n');
 sub('ui',ui.find(l=>l.includes('let rows=types.map')),' let rows=buy&&!relief?catalogue.rows():"";');
 sub('ui',ui.find(l=>l.includes('const routeTip=cart')),' const routeTip=buy?catalogue.tip():"改装会保留到后续路段";');
 sub('ui',"if(nightAudit.click(a))return;","if(catalogue.handle(a)||nightAudit.click(a))return;");
 sub('ui',"$('menu').innerHTML=menu+top","$('menu').innerHTML=menu+top;catalogue.refresh()");
 sub('ui','<section class="card manifest${relief?\' loan\':\'\'}">','<section class="card manifest ${relief?\'loan\':buy?\'picks\':\'pitstop\'}">');
 sub('ui',"r.prices[i]*r.items[i]","r.prices[i]*r.items[i]-(k==='plant'?r.bruise:0)");
 sub('ui','${crewReceipt(r)}',"${r.bruise?'<div class=\"row fruitSlip\">缺果折价已计入金桔货款 <b>−¥'+r.bruise+'</b></div>':''}${crewReceipt(r)}");
 sub('ui',"let priority=e=>/偷喝","let priority=e=>/用收音机|碰掉一颗|偷喝");
 sub('ui',"cart=[2,1,1]","meta.cash=280;cart=[1,1,1,1,1,1]");
 sub('ui',"cart=[1,2,1]","meta.cash=280;cart=[1,1,1,1,1,1]");
 sub('ui','确认进货，出发',"确认装车，出发");
 sub('runtime','nightAudit.view();','if(mode==="market")catalogue.view();nightAudit.view();');
};
