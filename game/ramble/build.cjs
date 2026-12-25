'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {src,sub,parts,read,names}=require('./base.cjs');
const has=f=>fs.existsSync(path.join(__dirname,f));
const files={};
const readSource=f=>files[f]??read(f);
function patch(f,a,b){
 const text=readSource(f),i=text.indexOf(a);
 assert(i>=0&&i===text.lastIndexOf(a),'模块锚点不唯一 '+f+' '+a);
 files[f]=text.slice(0,i)+b+text.slice(i+a.length)
}
function insert(f){parts.push('ramble/'+f+'.js')}
const kit={src,sub,read:readSource,parts,has,patch,insert};
const css=['style','post','team','cues','playacts','inspection/scene','dispatch/dock','dispatch/theme','dispatch/outfit','dispatch/album','ramble/plaza'];
const optional=[];
for(const f of ['market-art','gags'])if(has(f+'.js')){insert(f);optional.push(f);if(has(f+'.css'))css.push('ramble/'+f)}
require('./mount.cjs')(kit);
if(has('fluid.cjs')&&has('fluid.js')){require('./fluid.cjs')(kit);optional.push('fluid')}
require('./gateway.cjs')(kit);
require('./stops.cjs')(kit);
require('./photo.cjs')(kit);
require('./jump.cjs')(kit);optional.push('jump');
require('./school.cjs')(kit);css.push('ramble/school');optional.push('school');
require('./link.cjs')(kit);css.push('ramble/link');optional.push('link');
for(const n of ['routes','fish','fairground','sideline','atlas','relay-shop','promenade'])if(has(n+'.css'))css.push('ramble/'+n);
require('./art.cjs')(kit);require('./supper.cjs')(kit);require('./portrait.cjs')(kit);css.push('ramble/art');optional.push('art');
const recast=require('./free-roster.cjs')(kit);css.push('ramble/free-roster');optional.push('free-roster');
require('./shift.cjs')(kit);css.push('ramble/shift');optional.push('shift');
const game=names.map(n=>n==='runtime'?parts.map(f=>recast(readSource(f),f)).concat(recast(src[n],n)).join('\n;\n'):recast(src[n],n)).join('\n;\n');
new Function(game);
if(process.argv.includes('--inspect-assembly'))fs.writeFileSync(path.resolve(__dirname,'../../qa/assembled.txt'),game);
const combined='/*\n'+read('vendor/THREE-LICENSE.txt')+'*/\n'+read('vendor/three.min.js')+'\n;(()=>{\n'+game+'\n})();';
let page=read('shell.html').replace('夜路快递 · 山城夜班','夜路快递 · 同车出发').replace('/*CSS*/',()=>css.map(f=>read(f+'.css')).join('\n').replace('NIGHT_KEY_ART',()=>fs.readFileSync(path.join(__dirname,'cover-2k.png')).toString('base64')))
 .replace('<div id="route"','<div id="evidence" hidden></div><div id="ledger" hidden></div><div id="route"')
 .replace('/*GAME*/',()=>combined.replace(/<\/script/gi,'<\\/script'));
assert(!/nightCourier\.solo\.1|D:\\GPTworkplace|C:\\Users|ws:\/\//.test(game));
const output=path.join(__dirname,'夜路快递-同车出发.html');
fs.writeFileSync(output,page);
console.log('OK',Buffer.byteLength(page),optional.join(' '),crypto.createHash('sha256').update(page).digest('hex'));

