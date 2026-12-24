const {spawnSync}=require('node:child_process'),path=require('node:path');
const suites=process.argv.length>2?process.argv.slice(2):['letter','pass','motion','mixed','post','stops'];
let errors=[];
for(const file of suites){
 if(!['letter','pass','motion','mixed','post','stops','action','vanilla','easy','hands','school','room','tour','school-live'].includes(file))throw Error(file);
 const t=Date.now(),r=spawnSync(process.execPath,[path.join(__dirname,file+'.cjs')],{windowsHide:true,timeout:163000,encoding:'utf8'});
 if(r.status!==0){console.error(r.error||r.stderr,r.stdout);errors.push(file)}
 else console.log('OK',file,Math.round((Date.now()-t)/100)/10+'s',r.stdout.trim().slice(-255));
}
if(errors.length){console.error('FAILED',errors);process.exitCode=1}
