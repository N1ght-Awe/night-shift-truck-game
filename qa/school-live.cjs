// No test hooks: look only at visible DOM prompts, send normal browser controls.
const lab=require('./lab.cjs'),assert=require('node:assert/strict');
lab(async({p,key,wait,click,snap,errors})=>{
  await p.setViewportSize({width:1280,height:736});
  const expect=async title=>{await p.waitForFunction(a=>document.querySelector('#schoolCard:not([hidden])')?.innerText.includes(a),title,{timeout:38000});console.log('提示',title)};
  await click('school');await expect('走近摊位');
  await p.keyboard.down('d');await expect('从摊上拿件货');await p.keyboard.up('d');await wait(950);await snap('live-pick');
  await key('e',550);await expect('交给豆包');await p.mouse.wheel(0,200);await wait(280);await key('f');await expect('核对练习单');await key('e');
  await p.locator('[data-school="road"]:visible').waitFor();await key('e');await expect('W 油门');await wait(820);
  assert((await p.locator('#dashboard strong').first().innerText()).includes('0'));await p.keyboard.down('w');
  await expect('靠近黄线');await p.keyboard.up('w');
  await expect('长按空格');await p.keyboard.down('Space');await wait(2600);await p.keyboard.up('Space');
  let text=await p.locator('#schoolCard').innerText();console.log(text);
  if(!text.includes('签收')){
     await p.keyboard.down(text.includes('开过')?'s':'w');await expect('到站了');await p.keyboard.up('s');await p.keyboard.up('w');await p.keyboard.down('Space');await wait(1800);await p.keyboard.up('Space')
  }
  await expect('签收');await key('e');await p.locator('[data-school="play"]:visible').waitFor({timeout:3000});await snap('live-signed');
  await p.locator('[data-school="play"]:visible').click();await p.locator('body.yard:not(.school) .plRight footer:visible').waitFor();
  await key('Tab');await click('open-book');await p.locator('[data-quick="page2"]:visible').click();await snap('live-menu');await p.locator('[data-quick="back"]:visible').click();assert.deepEqual(errors,[]);
  console.log('PASS 发行页面，走动拿货、滚轮、装车、驾驶、签收、进正式货站与打开手册')
},{vanilla:true,station:0}).catch(e=>{console.error(e);process.exitCode=1})
