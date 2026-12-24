'use strict';
// 分开帽子与脸部，使眼镜和头发不会被帽子的动作牵走。
module.exports=function({src,sub,parts}){
 const start=src.truck.indexOf("if(i===0) { // Driver's postal cap.");
 const end=src.truck.indexOf('return {root:p,head,eyes,seated',start);
 if(start<0||end<0)throw Error('找不到帽子节点');
 const lines=src.truck.slice(start,end).split('\n');let on=0;
 const own=lines.map(l=>{
    if(l.includes('Round glasses'))on=1;
    if(l.includes('Pointed cat'))on=2;
    if(l.includes('Racing headset'))on=3;
    if(l.includes('Night scout'))on=4;
    if(l.includes('(head,hair')||on===1&&l.includes('iron')||on===1&&l.includes('part(head,'))return l;
    return l.replaceAll('(head,','(headwear,')
 }).join('\n');
 sub('truck',src.truck.slice(start,end),"const headwear=group(head);\n      "+own);
 sub('truck',"return {root:p,head,eyes,seated","return {root:p,head,headwear,eyes,seated");
 sub('runtime','rideActing.pose(c,person,self)','rideActing.pose(c,person,self);headwearPose(c,person)');
 sub('ui','${crewReceipt(r)}','${crewReceipt(r)}${equipmentBill(r)}');
 sub('ui','累计净额 ¥','累计跑商 ¥');
 parts.push('dispatch/wardrobe.js');
};
