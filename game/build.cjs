const fs = require('node:fs'),path = require('node:path');
process.chdir(__dirname);
const inputs=['gorge','nightset','road','truck','cargo','game','physics','contact','balance','edge','winch','gearbox','fork','drive','walk','radio','ragdoll','book','panel','seats','delivery','ui','post','team','pacenote','spot','sort','rig','teamui','coach','voicebank','glove','elastic','gestures','workday','playacts','pocket','toolbox','cues','runtime'];
const vendor='vendor/three.min.js';
const bundle = fs.existsSync(vendor)?fs.readFileSync(vendor,'utf8'):require('esbuild').buildSync({stdin:{contents:"import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';window.THREE=THREE;window.mergeGeometries=mergeGeometries;",resolveDir:__dirname},write:false,bundle:true,minify:true}).outputFiles[0].text;
const read=f=>fs.readFileSync(f,'utf8');
if(!fs.existsSync(vendor)){
 fs.mkdirSync("vendor",{recursive:true});
 fs.writeFileSync(vendor,bundle);
 fs.copyFileSync('node_modules/three/LICENSE','vendor/THREE-LICENSE.txt')
}
let content=read('shell.html').replace('/*CSS*/',()=>read('style.css')+'\n'+read('post.css')+'\n'+read('team.css')+'\n'+read('cues.css')+'\n'+read('playacts.css')).replace('/*GAME*/',()=>('/*\n'+read('vendor/THREE-LICENSE.txt')+'*/\n'+bundle+'\n;(()=>{\n'+inputs.map(f=>read(f+'.js')).join('\n;\n')+'\n})();').replace(/<\/script/gi,'<\\/script'));
const dest=path.resolve(__dirname,process.argv.includes('--preview')?'candidate':'../outputs');
fs.mkdirSync(dest,{recursive:true});
fs.writeFileSync(path.join(dest,'夜路快递.html'),content);
console.log('Built',content.length,'chars');
