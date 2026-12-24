// 夜路快递 · 道具、碎片和合成音效。模型以米为单位，前方为 -Z。
(() => {
'use strict';
window.createProps = function createProps(root) {
  const T=THREE, pi=Math.PI, turn=pi*2;
  const paint=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,specular:0x343744,shininess:28,emissive:0x0c0910});
  const bright=new T.MeshBasicMaterial({vertexColors:true});
  const glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.25,depthWrite:false,flatShading:true,specular:0xffffff,shininess:45});
  // 同材质部件合并成一批，多个货物共享原型中的几何体。
  function model(){
    const sets=new Map();
    function part(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,material=paint){
      if(g.index) g=g.toNonIndexed();
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z);
      if(!sets.has(material))sets.set(material,{p:[],c:[]});
      const b=sets.get(material),v=g.attributes.position.array, color=new T.Color(c);
      for(let i=0;i<v.length;i+=3){
        b.p.push(v[i],v[i+1],v[i+2]); b.c.push(color.r,color.g,color.b);
      }
    }
    const cube=(c,x,y,z,w,h,d,...args)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,...args);
    const oval=(c,x,y,z,w,h,d,...args)=>part(new T.IcosahedronGeometry(1,1).scale(w/2,h/2,d/2),c,x,y,z,...args);
    const cyl=(c,x,y,z,r,rb,h,n,...args)=>part(new T.CylinderGeometry(r,rb,h,n),c,x,y,z,...args);
    function finish(){
      const out=new T.Group();
      for(const [material,b] of sets){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
        g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
        g.computeVertexNormals(); g.computeBoundingSphere();
        out.add(new T.Mesh(g,material));
      }
      return out;
    }
    return {part,cube,oval,cyl,finish};
  }
  const cream=0xfff3d3, yellow=0xffc237, fire=0xff5627, ink=0x28243c;
  function soda(){
    const {part,oval,cyl,finish}=model();
    function bottle(c,points,m){
      part(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),16),c,0,0,0,0,0,0,m);
    }
    bottle(0x8affeb,[[0,-.33],[.119,-.33],[.145,-.308],[.145,-.265],[.137,-.233],[.137,.052],[.14,.075],[.137,.107],[.117,.147],[.068,.19],[.056,.218],[.05,.29],[0,.29]],glass);
    const fill=model(),lid=model();
    const liquid=[[.001,-.313],[.12,-.313],[.13,-.29],[.127,-.235],[.127,.104],[.108,.14],[.06,.173],[.001,.173]];
    fill.part(new T.LatheGeometry(liquid.map(p=>new T.Vector2(p[0],p[1]+.313)),16),0x49202a);
    for(let j=0;j<7;j++)fill.oval(0xffbc59,.094*Math.sin(2.4*j),.42+.016*(j%3),.094*Math.cos(2.4*j),.01,.019,.01,0,0,0,bright);
    cyl(0x087e74,0,-.294,0,.142,.137,.022,16);
    cyl(0x32ffd0,0,.091,0,.141,.141,.012,16,0,0,0,bright);
    cyl(cream,0,-.088,0,.139,.139,.225,16);
    cyl(0xff732f,0,-.088,0,.141,.141,.197,16);
    // 两面橘子商标，透明瓶肩和螺纹瓶盖。
    for(const sign of [-1,1]){
      oval(cream,0,-.089,.133*sign,.172,.174,.037);
      oval(yellow,0,-.089,.143*sign,.143,.143,.033);
      oval(0x008f7f,.042,-.019,.136*sign,.08,.035,.034,0,0,.41);
      oval(cream,-.032,-.072,.158*sign,.018,.044,.007,0,0,-.61,bright);
      oval(0xbdfff8,.065*sign,.112,-.122*sign,.015,.067,.008,0,-.55,.31*sign,bright);
      oval(0x7ffff5,-.071*sign,-.25,.117*sign,.02,.03,.014,0,-.51,.25,bright);
    }
    cyl(0x008374,0,.269,0,.06,.059,.022,16);
    part(new T.TorusGeometry(.049,.008,6,16),0xbcf7ef,0,.288,0,pi*.5);
    cyl(0x1d4c52,0,.293,0,.041,.042,.005,16);
    lid.cyl(0xdb301f,0,0,0,.065,.069,.043,16);
    lid.cyl(fire,0,.02,0,.058,.067,.02,16);
    for(let n=0;n<12;n++){
      const a=n*turn/12;
      lid.cyl(yellow,Math.cos(a)*.066,-.004,Math.sin(a)*.066,.004,.005,.031,4);
    }
    const out=finish(),cap=lid.finish(),juice=fill.finish();
    cap.name='cap';cap.position.y=.3;juice.name='cola';juice.position.y=-.313;
    // Printed once on each side, with enough contrast to recognise the cola in hand.
    const paper=document.createElement('canvas');paper.width=256;paper.height=128;
    const ctx=paper.getContext('2d');ctx.font='1000 94px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=13;ctx.strokeStyle='#74280b';ctx.strokeText('可乐',128,73);ctx.fillStyle='#fff3bd';ctx.fillText('可乐',128,73);
    const decal=new T.CanvasTexture(paper);decal.colorSpace=T.SRGBColorSpace;
    const sticker=new T.Mesh(new T.PlaneGeometry(.169,.084),new T.MeshBasicMaterial({map:decal,transparent:true,depthWrite:false}));
    for(const sign of [-1,1]){
      const face=sticker.clone();face.position.set(0,-.093,.165*sign);face.rotation.y=sign===1?0:pi;face.renderOrder=2;out.add(face)
    }
    out.add(juice,cap);return out;
  }
  function box(){
    const {cube,oval,finish}=model();
    const blue=0x186ba3;
    cube(0xd69753,0,0,0,.476,.476,.476);
    cube(0xeab76d,0,.192,0,.48,.09,.48);
    cube(0x945329,0,.146,0,.48,.006,.48);
    cube(0xb4753e,0,-.21,0,.48,.052,.48);
    cube(0xf8cb81,0,0,0,.093,.483,.483);
    cube(0x94603a,0,.243,0,.005,.002,.475);
    for(const i of [-1,1]){
      cube(blue,.18*i,0,0,.034,.488,.488);
      cube(blue,0,0,.18*i,.487,.487,.034);
      cube(0x72dcf0,.18*i,0,0,.006,.49,.49);
      cube(cream,0,-.034,i*.243,.245,.163,.003);
      // 托运单、条码、向上箭头。
      for(let j=0;j<13;j++)cube(ink,.01+j*.008,-.067,i*.245,j%3===1?.006:.003,.054,.002);
      for(let j=0;j<3;j++)cube(ink,-.052,-.007+.017*j,i*.245,.1-.013*j,.006,.002);
      cube(fire,.072,.015,i*.245,.06,.037,.002);
      for(const j of [-1,1]){
        cube(ink,i*.241,.009,j*.057,.004,.132,.022);
        for(const k of [-1,1])cube(ink,i*.241,.047,j*.057+k*.018,.004,.024,.072,k*.82,0,0);
      }
      cube(ink,i*.241,-.075,0,.004,.018,.203);
    }
    cube(cream,.01,.245,.012,.177,.004,.183,0,-.11);
    oval(fire,.017,.248,.021,.109,.006,.109);
    cube(cream,.01,.251,.02,.089,.002,.022,0,.62);
    return finish();
  }
  function melon(){
    const {part,oval,cyl,finish}=model();
    const cols=32, rows=14;
    // 沿经线扭转深色瓜纹，极点略扁。
    function point(i,j) {
      const a=pi*j/rows;
      const b=turn*i/cols+.086*Math.sin(a*6+i*.2)+.023*Math.sin(j*19+i*13);
      return [.245*Math.sin(a)*Math.cos(b),.226*Math.cos(a)-.009,.245*Math.sin(a)*Math.sin(b)];
    }
    for(let i=0;i<cols;i++){
      const p=[];
      for(let j=0;j<rows;j++){
        const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
        if(j>0)p.push(...a,...b,...c);
        if(j<rows-1)p.push(...a,...c,...d);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      part(g,[0x13593e,0x43ab4b,0x91df58,0x5cc54e][i%4]);
    }
    cyl(0x795630,.004,.22,0,.012,.02,.048,6,0,0,-.36);
    oval(0xc5ea47,.049,.224,.015,.1,.021,.051,0,-.28,-.19);
    oval(0xfefbe2,-.068,.056,-.224,.065,.061,.021,0,.27,.4);
    oval(fire,-.07,.06,-.231,.045,.044,.017,0,.27,.4);
    return finish();
  }
  function goblin(){
    const {cube,oval,cyl,part,finish}=model();
    const green=0x8ad643, dark=0x4ba335, pink=0xed926b;
    oval(0x48284f,0,-.135,0,.405,.432,.347);
    cyl(ink,0,-.212,0,.217,.201,.091,10);
    cube(yellow,0,-.214,-.204,.092,.061,.022);
    oval(0xa5512c,.03,-.085,.195,.414,.4,.261);
    oval(green,0,.132,-.045,.495,.437,.405);
    for(const s of [-1,1]){
      // 耳内外两层三角锥。
      part(new T.ConeGeometry(.112,.303,5).scale(1,1,.58),dark,.294*s,.172,-.011,0,0,-s*1.09);
      part(new T.ConeGeometry(.068,.207,5).scale(1,1,.37),pink,.306*s,.172,-.056,0,0,-s*1.09);
      oval(ink,.105*s,.148,-.207,.227,.146,.106,0,-s*.32,-s*.13);
      oval(0xffec73,.098*s,.144,-.25,.117,.084,.047,0,-s*.29,s*.22,bright);
      oval(ink,.086*s,.141,-.273,.026,.06,.016);
      oval(cream,.092*s,.159,-.282,.014,.014,.011,0,0,0,bright);
      cube(ink,.112*s,.206,-.229,.17,.049,.038,0,-s*.32,s*.32);
      oval(0x452039,.10*s,-.348,0,.141,.205,.124,0,0,s*.25);
      oval(ink,.124*s,-.415,-.04,.173,.129,.231);
      oval(0x593458,.227*s,-.118,-.034,.142,.28,.148,.46,0,s*.6);
      oval(green,.306*s,-.189,-.133,.146,.148,.133);
      oval(green,.26*s,-.159,-.184,.069,.079,.06);
    }
    oval(ink,0,.035,-.224,.205,.08,.042,0,0,.083);
    for(const s of [-1,1])cyl(cream,.071*s,.042,-.243,.002,.021,.061,5,-.13,0,-.23*s);
    oval(0xb1ee52,0,.091,-.261,.101,.067,.097);
    cyl(fire,0,-.047,-.028,.192,.225,.072,11);
    cube(fire,.189,-.124,-.167,.08,.225,.023,0,0,.57);
    oval(0x822947,0,.295,.012,.467,.25,.409);
    cyl(0xc9353e,0,.274,-.014,.253,.261,.079,12);
    oval(yellow,.103,.412,.025,.143,.136,.146);
    cube(yellow,0,.276,-.266,.091,.047,.011);
    return finish();
  }
  function gun(){
    const {cube,cyl,oval,finish}=model();
    cube(ink,0,-.075,.126,.075,.209,.101,-.35);
    cube(fire,0,-.157,.159,.091,.032,.111,-.35);
    cube(yellow,0,.016,.062,.148,.155,.307);
    cube(0x16a1be,0,.031,.198,.139,.16,.145);
    cube(ink,0,.117,.148,.041,.033,.091);
    cyl(0x155979,0,.023,-.136,.075,.075,.179,12,pi/2);
    cyl(fire,0,.023,-.221,.099,.099,.099,12,pi/2);
    cyl(ink,0,.023,-.272,.066,.066,.006,12,pi/2);
    cyl(0xc1ff46,0,.023,-.275,.049,.049,.001,12,pi/2);
    for(const i of [-1,1]){
      oval(cream,.074*i,.019,.02,.015,.08,.08);
      oval(fire,.08*i,.02,.019,.013,.058,.058);
    }
    return finish();
  }
  function ball(){
    const {oval,finish}=model();
    oval(0xe6ff41,0,0,0,.13,.13,.13,0,0,0,bright);
    return finish();
  }
  const factories={soda,box,melon,goblin,gun,ball},cache={};
  function make(type){
    if(!cache[type])cache[type]=factories[type]();
    return cache[type].clone();
  }

  const limit=128, particles=[], dummy=new T.Object3D();
  const chips=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshPhongMaterial({flatShading:true,emissive:0x201a1b}),limit);
  chips.count=0; chips.frustumCulled=false; chips.raycast=()=>{}; chips.visible=false;
  root.add(chips);
  const colors={
    soda:[0x1ce9c7,0x75fff6,0xfffadc,0x6ce7c4,0xa6fff2,0xff5522],
    melon:[0xf24144,0x9cd43c,0xe33133,0xff9c8e,0x1a7d4c],
    box:[0xe7b57a,0xfcd6a9,0x1462ac,0xffefc8],
    goblin:[0xe0ff4b,0x7ee241,0xffb240,0xffeeae],
    ball:[0xf3ff33,0xfaffbe,0xfe9e30]
  };
  function burst(pos,type){
    const palette=colors[type]||colors.ball,n=type==='soda'?30:type==='ball'?9:20;
    const rand=Math.random;
    for(let i=0;i<n;i++){
      const a=rand()*turn,spd=.45+rand()*3.45;
      particles.push({p:pos.clone(),v:new T.Vector3(Math.sin(a)*spd,rand()*4+.36,Math.cos(a)*spd),r:rand()*7,spin:rand()*30-15,
        color:new T.Color(palette[i%palette.length]),size:.016+rand()*.041,life:.4+rand()*.59});
    }
    if(particles.length>limit)particles.splice(0,particles.length-limit);
  }
  function update(dt){
    if(!particles.length)return;
    let n=0;
    for(const b of particles){
      b.life-=dt;
      if(b.life<=0)continue;
      b.v.y-=10*dt;
      const y0=b.p.y;
      b.p.addScaledVector(b.v,dt);
      if(y0>=0 && b.p.y<.018 && b.v.y<0 && Math.abs(b.p.x)<1.7 && Math.abs(b.p.z)<2.9){
        b.p.y=.019; b.v.y*=-.32; b.v.x*=.64; b.v.z*=.64; b.spin*=.7;
      }
      b.r+=b.spin*dt;
      dummy.position.copy(b.p);
      dummy.rotation.set(b.r,b.r*.42,b.r*.73);
      const s=b.size*Math.min(1,b.life*4.4);
      dummy.scale.set(s*.74,s,s*.31); dummy.updateMatrix();
      chips.setMatrixAt(n,dummy.matrix); chips.setColorAt(n,b.color);
      particles[n++]=b;
    }
    particles.length=chips.count=n;
    chips.visible=n>0;
    chips.instanceMatrix.needsUpdate=true;
    if(chips.instanceColor)chips.instanceColor.needsUpdate=true;
  }

  // 用户首次操作后创建音频图，行驶声用连续调频，离散事件使用短包络。
  let ac,master,rumble,wheels,motor,roadNoise,noiseBuffer,muted=false;
  let lastEngine=-1,lastSpeed=-1,lastBoost=false,lastRpm=0;
  const lastSound=Object.create(null);
  function initAudio(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    if(!ac){
      try{ac=new AC()}catch(_){return false}
      master=ac.createGain(); master.gain.value=muted?0:.63;
      const limiter=ac.createDynamicsCompressor();
      master.connect(limiter).connect(ac.destination);
      noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
      const channel=noiseBuffer.getChannelData(0);
      for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
      motor=ac.createOscillator(); rumble=ac.createGain();
      const odd=new Float32Array([0,.57,.72,.26,.38,.11,.21,.09,.03,.08,.04,.04]);
      motor.setPeriodicWave(ac.createPeriodicWave(new Float32Array(odd.length),odd));
      motor.frequency.value=44; rumble.gain.value=0;
      motor.connect(rumble).connect(master); motor.start();
      const noise=ac.createBufferSource();
      noise.buffer=noiseBuffer; noise.loop=true;
      roadNoise=ac.createBiquadFilter(); roadNoise.type='lowpass'; roadNoise.frequency.value=300;
      wheels=ac.createGain(); wheels.gain.value=0;
      noise.connect(roadNoise).connect(wheels).connect(master); noise.start();
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
    return true;
  }
  // Short offline voice cues. Use the same limiter as the engine so V also cuts speech.
  const buffers={},curve=new Float32Array(256);
  for(let n=0;n<256;n++)curve[n]=Math.sign(n-128)*(Math.pow(256,Math.abs(n-128)/127)-1)/255;
  let playingVoice=null,duckUntil=0;
  function silence(){
    if(playingVoice){
      const {node,gain}=playingVoice,t=ac.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(.00001,t,.009);
      try{node.stop(t+.035)}catch{}
      playingVoice=null
    }
    duckUntil=0
  }
  function speak(id,pitch=1,pan=0){
    if(muted||!initAudio()||!cabVoiceBank[id])return;
    silence();
    if(!buffers[id]){
      const bytes=atob(cabVoiceBank[id]),b=ac.createBuffer(1,bytes.length,16000),x=b.getChannelData(0);
      for(let i=0;i<x.length;i++)x[i]=curve[bytes.charCodeAt(i)];
      buffers[id]=b
    }
    const node=ac.createBufferSource(),gain=ac.createGain(),t=ac.currentTime;
    node.buffer=buffers[id];node.playbackRate.value=pitch;
    const eq=ac.createBiquadFilter();eq.type='highpass';eq.frequency.value=106;
    gain.gain.setValueAtTime(.57,t);
    node.connect(eq).connect(gain);
    if(ac.createStereoPanner){const stereo=ac.createStereoPanner();stereo.pan.value=pan;gain.connect(stereo).connect(master)}
    else gain.connect(master);
    playingVoice={node,gain,id};
    node.onended=()=>{if(playingVoice?.node===node)playingVoice=null};
    node.start(t);duckUntil=t+node.buffer.duration/pitch
  }
  function mute(value){
    if(value)silence();
    muted=!!value;
    if(ac)master.gain.setTargetAtTime(muted?0:.63,ac.currentTime,.015);
  }
  function engine(speed,boost,rpm=0,gas=0){
    if(!ac)return;
    const now=ac.currentTime,v=Math.min(44,Math.abs(speed)||0);
    rpm=Math.round(rpm/20)*20;
    if((now-lastEngine<.035 && v>0)||(lastSpeed===v&&lastBoost===boost&&rpm===lastRpm))return;
    lastEngine=now;lastSpeed=v;lastBoost=boost;lastRpm=rpm;
    motor.frequency.setTargetAtTime(19+rpm*.0176+(boost?6:0),now,.068);
    rumble.gain.setTargetAtTime(rpm<80?0:(now<duckUntil?.58:1)*(.025+.025*gas+Math.min(.016,rpm*.000004)+(boost?.02:0)),now,.062);
    wheels.gain.setTargetAtTime((now<duckUntil?.51:1)*Math.min(.142,v*.004),now,.11);
    roadNoise.frequency.setTargetAtTime(168+v*23,now,.16);
  }
  function sound(name){
    if(muted||!initAudio())return;
    const now=ac.currentTime;
    if(lastSound[name]!==undefined && now-lastSound[name]<(name==='horn'?.24:.042))return;
    lastSound[name]=now;
    function envelope(node,t,d,vol,hold=0){
      const g=ac.createGain();
      g.gain.setValueAtTime(.00001,t);
      g.gain.linearRampToValueAtTime(vol,t+.005);
      if(hold)g.gain.setValueAtTime(vol,t+hold);
      g.gain.exponentialRampToValueAtTime(.00001,t+d);
      node.connect(g).connect(master);
    }
    function tone(hz,end,d,vol,wait=0,wave='sine',hold=0){
      const t=now+wait,o=ac.createOscillator();
      o.type=wave;
      o.frequency.setValueAtTime(hz,t);
      o.frequency.exponentialRampToValueAtTime(end,t+d*.8);
      envelope(o,t,d,vol,hold);
      o.start(t); o.stop(t+d+.005);
    }
    function noise(hz,d,vol,wait=0,q=.8){
      const t=now+wait,src=ac.createBufferSource(),filter=ac.createBiquadFilter();
      src.buffer=noiseBuffer;
      filter.type='bandpass'; filter.frequency.value=hz;filter.Q.value=q;
      src.connect(filter);
      envelope(filter,t,d,vol);
      src.start(t,Math.random()); src.stop(t+d+.005);
    }
    const jingle=(notes,gap,d,vol)=>notes.forEach((f,i)=>{
      tone(f,f,d,vol,i*gap,'triangle',.038);tone(f*2,f*2,d*.69,vol*.28,i*gap);
    });
    switch(name){
      case 'engage':
        noise(313,.055,.16);tone(134,72,.075,.12,.045,'triangle');noise(822,.03,.1,.073);break;
      case 'ignition':
        for(let i=0;i<3;i++){noise(568,.073,.18,i*.09);tone(82,41,.1,.14,i*.09,'triangle')}
        tone(62,122,.44,.1,.24,'triangle');break;
      case 'start':
        noise(290,.29,.26); tone(39,124,.55,.128,.07,'triangle',.16);
        jingle([392,587,784],.086,.34,.093); break;
      case 'buy':
        tone(970,990,.18,.084);tone(1468,1484,.28,.1,.055);noise(3950,.061,.061);break;
      case 'cash':
        noise(1750,.116,.13); jingle([523,659,784,1046,1318],.076,.51,.105);break;
      case 'flick':
        noise(5400,.035,.17);tone(2090,640,.068,.075,.025,'square');noise(1100,.14,.095,.045);break;
      case 'openCan':
        noise(5600,.037,.27);noise(2990,.46,.16,.012);tone(780,215,.08,.086,0,'triangle');tone(2180,1790,.17,.053,.052);break;
      case 'gulp':
        for(const j of [0,.246,.45]){tone(124,346,.121,.104,j);tone(390,142,.11,.081,j+.073);noise(668,.132,.099,j+.06)}break;
      case 'burp':
        tone(129,75,.294,.065,0,'sawtooth',.032);noise(263,.25,.118);tone(233,119,.295,.071);break;
      case 'puff':
        noise(1960,.53,.108);noise(2870,.59,.084,.084);break;
      case 'pop':
        tone(242,660,.082,.103,0,'sine');tone(444,919,.079,.075,.087,'sine');break;
      case 'wind':
        noise(1470,.047,.059);tone(204,363,.071,.06,0,'triangle');tone(679,878,.034,.016,.018);break;
      case 'unwind':
        noise(1240,.051,.049);tone(301,147,.075,.061,0,'triangle');break;
      case 'slap':
        noise(1580,.077,.44);noise(3940,.054,.26,.009);tone(286,107,.11,.14,0,'triangle');jingle([774,1180],.061,.156,.058);break;
      case 'receive':
        noise(762,.066,.21);tone(534,731,.094,.069,.026,'triangle');break;
      case 'grab':
        tone(624,166,.093,.11,0,'triangle');tone(159,407,.19,.134,.043);noise(870,.097,.14);break;
      case 'release':
        tone(363,148,.18,.14,0,'triangle');tone(491,82,.134,.06,.034);break;
      case 'glass':
        noise(3670,.24,.22);noise(740,.145,.17);
        for(let i=0;i<16;i++){
          const f=1470+Math.random()*4090,wait=Math.pow(i/16,1.62)*.43;
          tone(f,f*(.976+Math.random()*.05),.07+Math.random()*.31,.044*(1-i*.035),wait);
          if(i%3===0)noise(f,.06,.074,wait);
        }
        break;
      case 'gravel':
        noise(370,.31,.18);noise(1430,.19,.09,.11);noise(2550,.12,.065,.26);break;
      case 'strain':
        noise(201,.39,.23);tone(90,46,.35,.14);tone(541,315,.32,.061,.16,'triangle');break;
      case 'bump':
        noise(214,.26,.45);tone(116,32,.34,.24);noise(1559,.11,.1,.079);break;
      case 'rescue':
        jingle([523,784,1046],.079,.36,.121);tone(1570,1570,.38,.043,.185);break;
      case 'thief':
        tone(526,277,.27,.084,0,'sawtooth');tone(398,167,.39,.121,.17,'triangle');
        noise(1310,.31,.105,.095);break;
      case 'gun':
        tone(784,120,.164,.122,0,'triangle');noise(1950,.145,.27);tone(155,41,.13,.173);break;
      case 'horn':
        for(const f of [173,219])tone(f,f*.97,.47,.081,0,'sawtooth',.293);
        noise(450,.33,.06);break;
      case 'light':
        noise(2320,.059,.154);tone(835,409,.072,.064);noise(1380,.045,.12,.066);break;
      case 'click':
        tone(710,392,.084,.068);noise(1905,.048,.078);break;
    }
  }
  return {make,burst,update,sound,mute,engine,speak,silence};
};
})();
