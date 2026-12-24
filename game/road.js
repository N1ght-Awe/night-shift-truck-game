// 山线按弧长采样，朝向与车身共用。静态景物分段合批，车灯在路面与景物上实时投射。
(() => {
'use strict';
window.createRoad = function(scene) {
  const T=THREE, PI=Math.PI, {sin,cos,abs,max,min,floor}=Math;
  const group=new T.Group();
  scene.add(group);
  scene.fog=new T.FogExp2(0x30416b,.0155);
  scene.background=new T.Color(0x30416b);
  let seed=754377, end, route, path, chunks, batch, bridgeStart, labels=[],passes=[],pits=[],fork=null;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const choose=a=>a[floor(rnd()*a.length)];
  const clip=a=>min(1,max(0,a));
  function canvas(w,h,paint) {
    const cv=document.createElement('canvas'); cv.width=w; cv.height=h; paint(cv.getContext('2d'),w,h);
    const texture=new T.CanvasTexture(cv); texture.colorSpace=T.SRGBColorSpace; return texture;
  }
  function sky(c,w,h) {
    const g=c.createLinearGradient(0,0,0,h);
    [[0,'#070c24'],[.26,'#101b45'],[.38,'#253b79'],[.437,'#49599b'],[.475,'#9a78aa'],[.51,'#fba47e'],[.6,'#30416b']].forEach(a=>g.addColorStop(...a));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<2800;i++){
      const x=rnd()*w,y=rnd()*.45*h,r=.3+Math.pow(rnd(),5)*1.8;
      c.fillStyle='rgba(216,248,255,'+(.2+rnd()*.7)+')';
      c.fillRect(x,y,r,r);
      if(r>1.9){c.fillRect(x-3,y+.7,8,.6); c.fillRect(x+.7,y-3,.6,8);}
    }
    const x=.791*w,y=.412*h;
    const halo=c.createRadialGradient(x,y,36,x,y,236);
    halo.addColorStop(0,'#c0eaffbb');halo.addColorStop(.25,'#badaff56');halo.addColorStop(1,'#8dc3ff00');
    c.fillStyle=halo;c.fillRect(x-236,y-236,472,472);
    c.beginPath();c.arc(x,y,42,0,2*PI);c.fillStyle='#fff7d4';c.fill();
    for(let i=0;i<20;i++){
      const t=rnd()*PI*2,d=rnd()*33;
      c.beginPath();c.arc(x+d*cos(t),y+d*sin(t),2+6*rnd(),0,2*PI);c.fillStyle='#dbbc8635';c.fill();
    }
    for(let i=0;i<108;i++){
      const u=rnd()*w,v=(.37+rnd()*.1)*h,b=30+rnd()*290;
      c.fillStyle='rgba(221,179,227,'+(.035+rnd()*.105)+')';
      c.beginPath(); c.moveTo(u,v); c.lineTo(u+b*.65,v-5-rnd()*8); c.lineTo(u+b,v); c.lineTo(u+b*.4,v+3); c.fill();
    }
    for(let j=0;j<3;j++){
      c.fillStyle=['#64598b','#494f7a','#30416b'][j];
      c.beginPath(); c.moveTo(0,h);
      for(let i=0;i<=w;i+=32) {
        const y=h*(.444+j*.017)+31*sin(12*i*PI/w+j)+12*sin(78*i*PI/w)+rnd()*34;
        c.lineTo(i,y);
      }
      c.lineTo(w,h);c.fill();
    }
  }
  const dome=new T.Mesh(new T.SphereGeometry(1,48,32), new T.ShaderMaterial({
    uniforms:{skyMap:{value:canvas(4096,2048,sky)}},
    vertexShader:'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position.z=gl_Position.w;}',
    fragmentShader:'uniform sampler2D skyMap; varying vec2 st; void main(){gl_FragColor=texture2D(skyMap,st);\n#include <colorspace_fragment>\n}',
    side:T.BackSide,depthWrite:false
  }));
  dome.frustumCulled=false;dome.renderOrder=-20;scene.add(dome);

  const light={beamOrigin:{value:new T.Vector3()},beamAxis:{value:new T.Vector3()},beamHigh:{value:0},
    spotOrigin:{value:new T.Vector3()},spotDir:{value:new T.Vector3()},spotPower:{value:0},
    holes:{value:Array.from({length:6},()=>new T.Vector3(0,0,-1))}};
  // 沥青颗粒用带 mipmap 的重复纹理，避免高速掠过时的远处闪点。
  const grain=canvas(256,256,c=>{
    const data=c.createImageData(256,256),a=data.data;
    for(let j=0;j<a.length;j+=4){a[j]=a[j+1]=a[j+2]=128+127*rnd();a[j+3]=255}
    c.putImageData(data,0,0);
  });
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  light.asphalt={value:grain};
  const streetLights=[];let cabinGlow=0;
  light.lamps={value:Array.from({length:4},()=>new T.Vector3(0,-50,0))};
  light.wet={value:1};
  const facades=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  facades.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,light);
    shader.vertexShader='varying vec3 vWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWorld=position;');
    shader.fragmentShader='varying vec3 vWorld; uniform vec3 beamOrigin,beamAxis,holes[6],spotOrigin,spotDir; uniform vec3 lamps[4]; uniform float beamHigh,spotPower,wet; uniform sampler2D asphalt;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(abs(vWorld.y)<.0001 || abs(vWorld.y-.011)<.0001 || abs(vWorld.y-.002)<.0001 || abs(vWorld.y-.022)<.0001 || abs(vWorld.y-.007)<.0001){
        for(int i=0;i<6;i++) {
          vec2 dv=vWorld.xz-holes[i].xy;
          if(dot(dv,dv)<holes[i].z)discard;
        }
      }
      vec3 v = vWorld - beamOrigin;
      float d = dot(v,beamAxis);
      float r = length(v - d*beamAxis);
      float lit = (1.-smoothstep(.55,1.,r/(2.5+max(0.,d)*.24)))*smoothstep(1.5,4.,d)*(1.-smoothstep(7.+beamHigh*9.,17.+beamHigh*19.,d));
      if(vWorld.y<-.10) lit*=.14;
      diffuseColor.rgb+=lit*(vec3(.019,.019,.016)+diffuseColor.rgb*vec3(2.28,2.12,1.26))*(1.+.24*beamHigh);
      // 探照灯随瞭望员转头，和车头灯分别投射。蓝白光斑在暖色大灯内仍然可见。
      if(spotPower>0.){
        vec3 sv=vWorld-spotOrigin;
        float sd=dot(sv,spotDir);
        float radius=.24+.106*max(0.,sd);
        float falloff=length(sv-spotDir*sd)/radius;
        float searchLit=spotPower*smoothstep(.4,2.0,sd)*(1.-smoothstep(46.,68.,sd))*
          (.65*(1.-smoothstep(.54,1.,falloff))+.35*(1.-smoothstep(.14,.53,falloff)));
        diffuseColor.rgb+=searchLit*(vec3(.038,.102,.145)+min(diffuseColor.rgb,vec3(.15))*vec3(.32,.82,1.18));
      }
      if(abs(vWorld.y)<.0001) {
        float chips=texture2D(asphalt,vWorld.xz*.088).r;
        float sheen=texture2D(asphalt,vWorld.xz*vec2(.034,.26)).r;
        float drops=texture2D(asphalt,vWorld.xz*.019).r;
        diffuseColor.rgb*=.72+.365*chips+.058*drops;
        if(wet>.5) {
          vec3 viewRay=normalize(cameraPosition-vWorld);
          vec3 refl=reflect(-viewRay,vec3(0.,1.,0.));
          float ripples=.115+.48*smoothstep(.39,.91,sheen)+.145*chips;
          float rim=pow(1.-max(viewRay.y,0.),4.);
          diffuseColor.rgb*=vec3(.71,.82,.94)*(.81+.21*drops);
          diffuseColor.rgb+=vec3(.011,.020,.042)*ripples*(rim+.31);
          for(int j=0;j<4;j++){
            vec3 ray=lamps[j]-vWorld;
            float lensq=dot(ray,ray);
            if(lensq<620.&&ray.y>0.){
              float dist=length(ray.xz);
              float spec=max(0.,dot(refl,normalize(ray)));
              float pool=1.-smoothstep(0.,10.,dist);
              float ghost=pow(spec,37.)*.19+pow(spec,164.)*.39;
              diffuseColor.rgb+=vec3(.98,.535,.263)*(.029*pool+ghost*ripples*.61)*(1.-smoothstep(10.,24.,dist));
            }
          }
        }else{
          diffuseColor.rgb*=.704+.236*drops+.115*chips+.054*sheen;
        }
      }else if(vWorld.y< -19.7 || (wet>.5&&vWorld.y< -1.53&&vWorld.y> -1.63)){
        float glint=texture2D(asphalt,vWorld.xz*vec2(.035,.304)).r;
        diffuseColor.rgb+=vec3(.035,.107,.164)*smoothstep(.68,.99,glint);
      }else if(vWorld.y>0.4&&vWorld.y<10.) {
        vec2 wall=vec2(vWorld.x+.86*vWorld.z,vWorld.y);
        diffuseColor.rgb*=.949+.084*texture2D(asphalt,wall*.07).r;
      }
    `);
  };
  const haze=canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    ['#ffffffff','#ffffff7a','#ffffff2e','#ffffff11','#ffffff00'].forEach((k,i)=>g.addColorStop([0,.12,.35,.64,1][i],k));
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const bloom=new T.MeshBasicMaterial({map:haze,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true,fog:false});
  bloom.onBeforeCompile=shader=>{
    shader.vertexShader='varying float depthFade;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n depthFade=1.-smoothstep(36.,102.,-mvPosition.z);');
    shader.fragmentShader='varying float depthFade;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a*=depthFade;');
  };
  const colors={};
  function tri(a,b,c,col,f=1){
    const k=colors[col]||(colors[col]=new T.Color(col)),r=k.r*f,g=k.g*f,l=k.b*f;
    batch.p.push(...a,...b,...c);batch.c.push(r,g,l,r,g,l,r,g,l);
  }
  function quad(a,b,c,d,col,f){tri(a,b,c,col,f);tri(a,c,d,col,f)}
  function flush(b,material) {
    if(!b.p.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    if(b.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const surface=new T.Mesh(geo,material);geo.computeBoundingSphere();surface.userData.batch=true;group.add(surface);
  }
  function pose(s) {
    const k=max(0,min(path.length-1.001,(s+180)*2)),i=floor(k),f=k-i,a=path[i],b=path[i+1];
    return {x:a.x+(b.x-a.x)*f,y:0,z:a.z+(b.z-a.z)*f,yaw:a.yaw+(b.yaw-a.yaw)*f};
  }
  function loc(s) {
    const {x,z,yaw}=pose(s),u=cos(yaw),v=sin(yaw);
    batch=chunks[floor((s+180)/60)];
    function p(a,y,d=0){return [x+a*u-d*v,y,z-a*v-d*u]}
    function box(a,y,d,w,h,l,col){
      const A=a-w/2,B=a+w/2,F=d+l/2,N=d-l/2,U=y+h/2,L=y-h/2;
      const tl=p(A,U,N),tr=p(B,U,N),bl=p(A,L,N),br=p(B,L,N),TL=p(A,U,F),TR=p(B,U,F),BL=p(A,L,F),BR=p(B,L,F);
      quad(bl,br,tr,tl,col,.86);quad(TL,TR,BR,BL,col,.73);
      quad(bl,tl,TL,BL,col,.66);quad(br,tr,TR,BR,col,.77);
      quad(tl,tr,TR,TL,col,1.16);quad(bl,br,BR,BL,col,.51);
    }
    function glow(a,y,d,w,h,col,ground=false){
      const keep=batch;batch=batch.fx;
      const point=(i,j)=>ground?p(a+i*w,y,d+j*h):p(a+i*w,y+j*h,d);
      quad(point(-.5,-.5),point(.5,-.5),point(.5,.5),point(-.5,.5),col);
      batch.uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
      batch=keep;
    }
    function sign(a,y,d,w,h,txt,bg='#087a79',fg='#fff6cd',turn=0){
      const map=canvas(768,160,(c,W,H)=>{
        c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
        c.fillStyle=fg;c.font='bold 98px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W*.5,H*.51,W-60);
      });
      const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
      obj.position.set(...p(a,y,d));obj.rotation.y=yaw+turn;labels.push(obj);group.add(obj);
    }
    function wash(a,y,d,w,h,col){
      const keep=batch;batch=batch.fx;
      quad(p(a,y-h/2,d-w/2),p(a,y-h/2,d+w/2),p(a,y+h/2,d+w/2),p(a,y+h/2,d-w/2),col);
      batch.uv.push(0,0,1,0,1,1,0,0,1,1,0,1);
      batch=keep
    }
    return {p,box,glow,sign,wash};
  }
  const dressing=window.createNightScenery?.({loc,tri,quad,pose});
  function ribbon(s,t,a,b,y,col){
    const q=loc(t).p,p=loc(s).p;
    quad(p(a,y),p(b,y),q(b,y),q(a,y),col);
  }
  function beam(s,a,w,y,h,col){
    const q=loc(s+6).p,p=loc(s).p;
    for(const d of [-1,1]) {
      const edge=a+d*w/2;
      quad(p(edge,y),q(edge,y),q(edge,y+h),p(edge,y+h),col,.8);
    }
    for(const level of [y,y+h])
      quad(p(a-w/2,level),p(a+w/2,level),q(a+w/2,level),q(a-w/2,level),col,level===y?.52:1.1);
  }
  function middleVillage(){return route%4!==1&&end>=580}
  function townDistance(s){return min(abs(s),middleVillage()?abs(s-end*.51):Infinity,abs(s-end))}
  function township(s){return route%4===1?!isCliff(s):townDistance(s)<60}
  function isCliff(s){return route%4===1 && s>=30 && s<=end-30}
  // 岩壁和谷底只在每隔 3 m 的断面上建模，轮胎与步行也按相邻断面插值。
  function cliffSection(s){return clip((min(s,end-s)-23)/7)}
  function cliffFactor(s){
    if(route%4!==1)return 0;
    const m=3*floor(s/3),a=cliffSection(m);
    return a+(cliffSection(m+3)-a)*((s-m)/3);
  }
  function hasRail(s,side){
    if(fork&&s>=fork.start-6&&s<fork.end+6)return true;
    const m=floor(s/6)*6;
    return route%4!==1&&!township(m)&&(harbor(m)||!passes.some(g=>g.side===Math.sign(side)&&m>=g.start&&m<g.start+g.width));
  }
  function harbor(s){return s>=bridgeStart&&s<bridgeStart+126}
  function terrain(s,i) {
    const edge=(m,k)=>{
      const p=loc(m).p,a=pose(m),extension=fork?max(0,forkWidth(fork,m)-5.18):0,d=[5+extension,6.5+extension,14,24,47,102][k];
      const f=clip((townDistance(m)-55)/34);
      const t=sin(m*.041+i)*.45+.47+.19*sin(m*.22+k);
      const h=harbor(m)||m===bridgeStart+126?[-.02,-1.58,-1.58,-1.58,-1.58,-1.58][k]:
        [-.02,-.12,-.35,1+f*t*6,4+f*t*10+3*cos(m*.033),2][k];
      return k<=2?p(i*d,h):[a.x+d*i,h,a.z];
    };
    for(let k=0;k<5;k++){
      const a=edge(s,k),b=edge(s,k+1),c=edge(s+6,k+1),d=edge(s+6,k);
      batch=chunks[floor((s+180)/60)];
      const col=harbor(s)?k===0?0x525f73:0x174069:[0x4d5264,0x203649,0x243950,0x23314d,0x263554][k];
      tri(a,b,c,col,.85+rnd()*.36);tri(a,c,d,col,.86+rnd()*.27);
    }
  }
  function pine(s,i,offset,base=0,scale=1) {
    const {p,box,glow}=loc(s),a=i*offset,h=2.2+rnd()*(offset>12?10:5);
    const shade=choose([[0x12354a,0x173a4c,0x1c3c4b,0x173051,0x1a2b44,0x25425d],
      [0x243656,0x1b3658,0x244668,0x304366],[0x113f4a,0x184753,0x234658,0x213a5b],
      [0x613952,0x673244,0x4c2b52,0x7f4a53,0x233854]][route%4]);
    box(a,base+(h*.18-.3)*scale,0,.24*scale,(h*.4+.8)*scale,.23*scale,0x2b2340);
    for(let j=0;j<2;j++){
      const r=scale*h*(j?.148:.21),top=p(a,base+scale*h*(j?1:.71)),ring=[];
      for(let k=0;k<5;k++)ring.push(p(a+r*cos(k*PI*.4),base+scale*h*(j?.43:.2),r*sin(k*PI*.4)));
      for(let k=0;k<5;k++)tri(top,ring[k],ring[(k+1)%5],j&&route%4===1?0x92aecb:shade,(.66+.13*k)*(j?1.22:1));
    }
    if(route%4===2)for(let j=0;j<3;j++) {
      const x=a+sin(s+j)*2,y=1.6+sin(s*2+j),d=cos(j+s)*2;
      quad(p(x,y,d),p(x+.062,y,d),p(x+.062,y+.062,d),p(x,y+.062,d),0xcffc75);
      glow(x,y,d,.85,.85,0x9cfb57);
    }
  }
  function rock(p,x,z,r,h,col,y=0) {
    const top=p(x+r*.13,y+h,z-r*.14),ring=[];
    for(let k=0;k<5;k++){
      const a=k*PI*.4,b=r*(.74+rnd()*.4);
      ring.push(p(x+b*cos(a),y-.012,z+b*sin(a)));
    }
    for(let k=0;k<5;k++)tri(top,ring[k],ring[(k+1)%5],col,.5+rnd()*.65);
  }
  // 崖壁和沟谷由同一条断面沿弧长扫出。断面噪声是 s 的函数，接缝共用坐标。
  function cliffProfile(s) {
    const {p}=loc(s),f=cliffSection(s),a=sin(s*.19),b=sin(s*.107+2),c=sin(s*.53);
    const wall=14+4*a+3*b+2*c,river=23+3*b+2*sin(s*.064);
    return [
      p(-68,2+18*b+7*a),p(-49,-10+6*c+10*b),p(-41,-19.2),p(-36,-19.2),
      p(-river-7,-20),p(-river+4,-20),p(-11,-17*f),p(-6.5,-11*f),p(-4.5,-5*f),p(-3.6,0),
      p(3.6,0),p(3.8+.11*c,-.04+.48*f),p(4.4+.48*a,2.25*f),p(5.8+.65*c,5.4*f),
      p(6.6+.73*b,8.3*f),p(9+a,wall*f),p(14,wall*f-.2),p(24,6+(14+4*c)*f),p(64,9+12*f)
    ];
  }
  function mountain(s) {
    const row=cliffProfile(s),next=cliffProfile(s+3);
    const {p,box,glow}=loc(s);
    const colors=[0x27355b,0x1a334a,0x143246,0x20516b,0x216293,0x132e42,0x26354c,0x343749,0x594a46,0x725b48,
      0x695546,0x50434b,0x554c59,0x383849,0x444458,0x6d7384,0x303449,0x303b53];
    for(let k=0;k<colors.length;k++){
      const variation=k===9?.09:k===4?.18:.66;
      tri(row[k],row[k+1],next[k],colors[k],.98-variation*rnd());
      tri(next[k],row[k+1],next[k+1],colors[k],1.03-variation*rnd());
    }
    if(!isCliff(s))return;
    // 土路没有标线，碎石和松散的边缘勾勒出可走的路基。
    for(let j=0;j<22;j++){
      const x=(rnd()-.5)*6.9,z=rnd()*3,w=.03+rnd()*.19,d=.07+rnd()*.21;
      tri(p(x-w,.007,z),p(x,.007,z+d),p(x+w,.007,z-.09),choose([0x534942,0x584637,0x826b50,0x927458]));
    }
    for(let j=0;j<10;j++){
      const r=.035+rnd()*.127;
      rock(p,(j%2?1:-1)*(2.87+rnd()*.62),rnd()*3,r,r*.56,choose([0xb19472,0x857c78,0x474252,0x675e59]));
    }
    rock(p,3.76,rnd()*3,.42+rnd()*.32,.2+rnd()*.86,0x655965);
    if(s%15===0){
      box(-3.51,.39,0,.135,.8,.13,0x918782);
      box(-3.51,.65,0,.16,.22,.155,0x282535);
      box(-3.51,.72,0,.17,.095,.161,0xff993d);
      glow(-3.51,.72,-.09,.64,.64,0xe98132);
    }
    if(s%9===0){
      pine(s,1,11,row[15][1]-.2,.78);
      pine(s,-1,6.45,-11.25,.97);
    }
    const river=23+3*sin(s*.107+2)+2*sin(s*.064);
    for(let j=0;j<6;j++){
      const x=-river-5+rnd()*7,z=rnd()*3;
      tri(p(x,-19.95,z),p(x-.08,-19.95,z+1.17),p(x+.13,-19.95,z+1.38),0x61c6e7);
    }
    if(s%6===0&&sin(s*.092)>-.4){rnd();rnd()} // Keep the original route decoration seed.
    dressing?.gorge?.(s,row,next,river);
  }
  function house(s,i,shop) {
    const {p,box,glow,sign}=loc(s),a=i*10.7,h=shop?5.8:choose([4.4,6.2,8.8]),l=8;
    box(a,h*.5-.3,0,6,h+.6,l,choose([0x5c4e6f,0x35496a,0x7a475b,0x2e4a5f,0x655467]));
    const roof=choose([0x8a3948,0x274460,0x335477,0x673553]);
    box(a,h,0,6.8,.26,l+1,roof);
    for(const side of [-1,1]){
      quad(p(a,1.6+h,-4.5),p(a,h+1.6,4.5),p(a+3.4*side,h,4.5),p(a+3.4*side,h,-4.5),roof,side<0?.7:1);
      tri(p(a,h+1.6,4.5*side),p(a-3.4,h,4.5*side),p(a+3.4,h,4.5*side),roof,.55);
    }
    for(let y=1.4;y<h-1;y+=2.5)for(let k=-1;k<=1;k++){
      const light=rnd()<.82||shop;
      const col=light?choose([0xffd681,0xf79962,0xffe5ab,0x72bfd4]):0x192342;
      const z=k*2.2,x=a+1.5*k;
      if(!k&&y<2) {
        box(7.65*i,1,0,.2,2.4,1.51,0x302639);
        box(7.5*i,1.48,0,.14,1.06,1.15,col);
        box(7.5*i,.18,0,.88,.26,1.92,0x4a4d65);
      } else quad(p(7.65*i,y-.65,z-.65),p(7.65*i,y-.65,z+.65),p(7.65*i,y+.65,z+.65),p(7.65*i,y+.65,z-.65),col,.78);
      const frame=(!k&&y<2?7.405:7.635)*i;
      quad(p(frame,y-.68,z-.045),p(frame,y-.68,z+.045),p(frame,y+.68,z+.045),p(frame,y+.68,z-.045),0x413344);
      quad(p(frame,y+.19,z-.65),p(frame,y+.19,z+.65),p(frame,y+.27,z+.65),p(frame,y+.27,z-.65),0x413344);
      for(const side of [-1,1]) {
        const face=(u,v)=>p(x+u,y+v,side*4.04);
        quad(face(-.55,-.6),face(-.55,.6),face(.55,.6),face(.55,-.6),col,.72);
        quad(p(x-.04,y-.61,side*4.08),p(x-.04,y+.61,side*4.08),p(x+.04,y+.61,side*4.08),p(x+.04,y-.61,side*4.08),0x392b45);
      }
    }
    box(i*7.45,h-.24,0,.7,.24,8.72,0x332b40);
    box(a,.26,0,6.18,.58,8.2,0x34344c);
    for(let y=2.6;y<h-.6;y+=2.5)box(a,y,0,6.28,.16,8.3,0x3e3349);
    if(!shop&&cos(s*3)>.08)glow(i*6,.029,0,4,10,0x98543b,true);
    if(shop) {
      box(i*7.12,2.5,0,1.7,.24,8.25,0xb4464e);
      box(i*6.24,2.42,0,.12,.12,8.28,0xffc267);
      sign(i*7.42,3.37,0,6.5,1.36,shop,'#963948','#ffe8ac',-i*PI*.5);
      glow(i*6.52,.023,0,7,12,0xdf6643,true);
    }
    dressing?.house(s,i,h,shop,route%4===1);
  }
  function harborScene(){
    // 两端桥塔之间的悬索与桥面共用道路弧长坐标，后视时也能看见。
    for(const m of [bridgeStart+24,bridgeStart+102]){
      const {box,glow}=loc(m);
      for(const i of [-1,1]){
        box(i*5.85,5.2,0,.92,14.6,1.16,0x4b7591);
        box(i*5.85,5.85,-.62,.18,11.4,.14,0x59dbe5);
        box(i*5.85,12.7,0,.38,.46,.42,0xfe5737);
        glow(i*5.85,12.84,0,4.4,4.4,0xff4e34);
      }
      box(0,10.5,0,11.4,.92,1.04,0x6190a6);box(0,10.35,-.55,11.24,.22,.06,0x9ce8ff);
    }
    for(let m=bridgeStart;m<bridgeStart+126;m+=3){
      const height=s=>s<24?1+s*.44:s>102?1+(126-s)*.44:2.3+9.26*Math.pow((s-63)/39,2);
      const a=height(m-bridgeStart),b=height(m+3-bridgeStart);
      const q=loc(m+3).p,{p,box,glow}=loc(m);
      for(const i of [-1,1]){
        const d=5.85*i;
        quad(p(d,a),p(d,a+.13),q(d,b+.13),q(d,b),0x669bc2);
        box(d,a*.5,0,.07,a,.07,0x507e99);
        box(d,a,0,.16,.16,.16,0xbdfbff);
        glow(d,a,0,1.64,1.64,0x44c6ea);
        for(let j=0;j<8;j++){
          const x=i*(7+rnd()*16),z=rnd()*3;
          quad(p(x,-1.56,z),p(x+.92,-1.56,z),p(x+1.1,-1.56,z+.09),p(x+.2,-1.56,z+.09),choose([0x387aa7,0x4792aa,0x215c89]));
        }
      }
    }
    const {box,glow}=loc(bridgeStart+76),x=pose(bridgeStart+104).yaw>pose(bridgeStart+32).yaw?17:-17;
    box(x,-.91,0,7.25,2.1,7.25,0x405167);
    for(let k=0;k<5;k++) box(x,1.37+k*2.56,0,3.65-k*.28,2.57,3.65-k*.28,k%2?0xac4545:0xb5b2af);
    box(x,12.94,0,3.9,.45,3.9,0x344055);box(x,13.92,0,2.28,1.57,2.28,0xffdf86);
    box(x,14.93,0,3.15,.62,3.15,0x963f4a);box(x,15.44,0,1.88,.55,1.88,0xa1363a);
    glow(x,14,-1.48,12,12,0xffbb49);glow(x,14,1.48,12,12,0xffbb49);
  }
  function lamp(s,i){
    const {box,glow,p}=loc(s);
    streetLights.push({s,point:new T.Vector3(...p(i*3.6,6.64))});
    box(5.96*i,3.4,0,.145,7,.145,0x52647b);box(5.96*i,.45,0,.31,1.2,.31,0x343650);
    box(4.78*i,6.85,0,2.4,.13,.16,0x626a76);box(3.6*i,6.8,0,1.17,.22,.56,0x414559);
    box(3.6*i,6.66,0,1.02,.12,.5,0xffe3af);glow(3.6*i,6.61,-.18,5,5,0xffad63);
    glow(3.6*i,.013,0,13,19,0xab7249,true);
    dressing?.lamppost(s,i,township(s));
  }
  function gate(s,txt,reverse) {
    const {box,sign,glow}=loc(s);
    for(let i of [-1,1]){
      box(i*5.65,3.35,0,.35,7,.48,0xaf4946);
      box(i*5.65,.55,0,.61,1.26,.7,0x465270);
      box(i*5.65,3.21,-.26,.1,3.74,.06,0xffb145);
      box(i*6.48,6.89,0,.91,.26,1.15,0x262943);
    }
    box(0,5.96,0,13.5,.55,.53,0xb74349);box(0,6.71,0,13.9,.34,1.15,0x262943);
    box(0,6.49,-.34,13.6,.12,.18,0xffbc5a);
    dressing?.gate(s);
    sign(0,5.98,-.59,6.83,1.62,txt);
    sign(0,5.98,.59,6.83,1.62,reverse,'#087a79','#fff6cd',PI);
  }
  // 红灯笼和蓝月亮分别有图案、文字和色块，分屏远看也能按轮廓认出。
  function sortGate(f){
    const s=f.split,{box,glow}=loc(s);
    const board=(side)=>{
      const red=side===f.red,color=red?'#ff7045':'#62e5ff';
      const tex=canvas(768,212,(c,w,h)=>{
        c.fillStyle='#122134';c.fillRect(0,0,w,h);
        c.fillStyle=red?'#932d29':'#09567c';c.fillRect(7,7,w-14,h-14);
        c.strokeStyle=red?'#ffca88':'#99f6ff';c.lineWidth=5;c.strokeRect(16,16,w-32,h-32);
        const offset=side<0?642:126;
        c.save();c.translate(offset,106);
        if(red){
          c.fillStyle='#ffbe54';c.fillRect(-34,-76,68,151);
          c.fillStyle='#551a1d';c.fillRect(-45,-66,90,132);
          c.fillStyle='#ff5931';c.beginPath();c.ellipse(0,0,69,58,0,0,2*PI);c.fill();
          c.fillStyle='#ffae48';c.beginPath();c.ellipse(0,0,39,58,0,0,2*PI);c.fill();
          c.fillStyle='#ffe99c';c.fillRect(-7,-45,14,90);
        }else{
          c.fillStyle='#fff5b9';c.beginPath();c.arc(0,0,68,0,2*PI);c.fill();
          c.fillStyle='#09567c';c.beginPath();c.arc(29,-24,60,0,2*PI);c.fill();
          c.fillStyle='#b2f3ff';c.rotate(.785);c.fillRect(6,-54,26,26);
        }
        c.restore();
        c.font='900 106px "Microsoft YaHei",sans-serif';c.fillStyle='#fff7e4';
        c.textAlign='center';c.textBaseline='middle';c.fillText(side<0?f.left:f.right,w*.5-18*side,h*.515,370);
        c.save();c.translate(side<0?113:655,h*.52);c.scale(side,1);c.rotate(.79);
        c.fillStyle=color;c.beginPath();c.moveTo(78,0);c.lineTo(7,-61);c.lineTo(7,-22);c.lineTo(-58,-22);c.lineTo(-58,22);c.lineTo(7,22);c.lineTo(7,61);c.closePath();c.fill();c.restore();
      });
      box(side*4.17,5.90,-.32,7.09,2.07,.16,0x152539);
      const mesh=new T.Mesh(new T.PlaneGeometry(6.93,1.91),new T.MeshBasicMaterial({map:tex,fog:false,transparent:true,depthWrite:false}));
      mesh.userData.roadSign=s;
      const {p}=loc(s);
      mesh.position.set(...p(side*4.17,5.9,-.44));mesh.rotation.y=pose(s).yaw;
      labels.push(mesh);group.add(mesh);
    };
    box(0,6.93,0,18.36,.31,.65,0x29415d);
    box(0,6.72,0,18.24,.085,.73,0xc69656);
    box(0,7.24,0,18.78,.38,.94,0x1e3249);
    for(const side of [-1,1]){
      const col=side===f.red?0xff5b32:0x50ddff;
      const a=side*8.98;
      box(a,3.59,0,.42,7.3,.58,0x485677);box(a,.77,0,.83,1.54,.93,0x293d53);
      box(a,3.64,-.31,.13,4.09,.07,col);
      box(a,7.64,0,.33,.43,.32,col);glow(a,7.66,-.24,1.47,1.47,col);
      for(const j of [-1,1]){
        const x=side*4.17+j*2.6;
        box(x,5.99,0,.18,2.4,.28,0x172635);
        box(x,4.95,-.15,.73,.17,.41,col);
        glow(x,4.9,-.5,1.28,1.28,col);
      }
      board(side);
    }
  }
  // 分拣区路面、外护栏、地面导向和物理边界在相同弧长断面上渐宽、收拢。
  function sortRoad(s,f){
    const a=forkWidth(f,s),b=forkWidth(f,s+6);
    const q=loc(s+6).p,p=loc(s).p;
    const blocked=s>=f.split&&s<f.merge;
    for(const i of [-1,1]){
      terrain(s,i);
      const {box,glow}=loc(s+3),d=(a+b)*.5,col=i===f.red?0xff6137:0x3dd4fc;
      const fast=i===f.side;
      const strip=(a1,b1,a2,b2,y,c)=>quad(p(i*a1,y),p(i*b1,y),q(i*b2,y),q(i*a2,y),c);
      strip(0,a-.18,0,b-.18,0,blocked?(fast?0x30415a:0x5b4b49):0x303851);
      strip(a-.59,a-.43,b-.59,b-.43,.011,0xe8dfc6);
      for(const y of [.39,.75]){
        const pa=p(i*(a+.08),y),pb=q(i*(b+.08),y);
        quad(pa,pb,q(i*(b+.08),y+.2),p(i*(a+.08),y+.2),0x77889d);
        quad(p(i*(a+.08),y+.2),q(i*(b+.08),y+.2),q(i*(b+.25),y+.2),p(i*(a+.25),y+.2),0xb5c4db);
      }
      box(i*(d+.17),.55,0,.23,1.1,.23,0x525f72);
      box(i*(d+.17),1.08,0,.28,.18,.26,col);
      glow(i*(d+.13),1.08,-.17,.86,.86,col);
      const outward=s<f.split,guide=outward?clip((s+3-f.start)/24):clip((f.end-s-3)/24);
      const center=(2.2+2.15*guide)*i;
      if(!blocked&&(s===84||s===96||s===144||s===156)){
        const k=loc(s+3).p;
        const bias=outward?i*.51:-i*.51;
        const pt=(x,z)=>k(center+x+bias*z,.022,z);
        quad(pt(-.22,-2.11),pt(.22,-2.11),pt(.22,.42),pt(-.22,.42),col);
        tri(pt(-.91,.31),pt(.91,.31),pt(0,2.21),col);
      }
      if(blocked){
        // 中央软隔离带没有硬路障，越线可救场，车身跨带会减速、颠一下。
        strip(0,.74,0,.74,.076,0x202b38);strip(.74,.88,.74,.88,.076,0xffcb46);
        quad(p(i*.88,.076),q(i*.88,.076),q(i*.94,.006),p(i*.94,.006),0x625b49);
        strip(.94,1.6,.94,1.6,.011,0x444857);
        for(let k=0;k<3;k++){
          const mark=loc(s+2*k+.3).p;
          quad(mark(0,.079,0),mark(i*.74,.079,.68),mark(i*.74,.079,1.31),mark(0,.079,.63),0xffba3e);
          quad(mark(i*.94,.025,0),mark(i*1.6,.025,0),mark(i*1.6,.025,.21),mark(i*.94,.025,.21),0xb6975a);
          box(i*.89,.103,2*k-2,.12,.064,.17,0xffec96);
        }
        if(!fast){
          const at=loc(s).p;
          for(let k=0;k<34;k++){
            const x=i*(1.13+((k*3.37+s*.119)%6.4)),z=(k*1.483+s*.14)%5.7;
            if(pitsAlong.some(h=>Math.hypot(h.s-s-z,h.x-x)<h.r*1.32))continue;
            const scale=.1+.17*(k%4)/3;
            tri(at(x,.007,z),at(x+.04,.007,z+scale),at(x+scale,.007,z+.07),k%2?0x3e3733:0x8a7964);
          }
        }
      }else{
        strip(.07,.17,.07,.17,.011,0xebad50);
        strip(a*.487,a*.512,b*.487,b*.512,.002,0x32343c);
      }
      if(s%18===0)pine(s,i,d+4);
    }
  }
  let pitsAlong=[];
  function hazard({s,x,r=.92}){
    const {p}=loc(s),ring=[],n=22,d=.22+r*.21,mountain=route%4===1;
    const center=p(x,0);
    pits.push({s,hole:new T.Vector3(center[0],center[2],r*r)});
    for(let k=0;k<n;k++){
      const t=k*2*PI/n,c=cos(t),b=sin(t),pt=(f,y)=>p(x+c*f*r,y,b*f*r);
      ring.push([pt(.58+.15*rnd(),-d),pt(.88,-.14),pt(.975,.043+rnd()*.105*r),
        pt(1.07+rnd()*.16,.015)]);
      const rr=.055+rnd()*.13,offset=(1.08+rnd()*.28)*r;
      if(abs(x+c*offset)<(mountain?3.5:4.86)&&rnd()>.24)
        rock(p,x+c*offset,b*offset,rr,rr*.97,choose([0x7c6e60,0x434453,0x8a7c6a,0x65584f]));
    }
    for(let k=0;k<n;k++){
      const [a,b,c,e]=ring[k],[A,B,C,E]=ring[(k+1)%n];
      tri(a,A,p(x,-d),0x0b0e17);
      quad(a,b,B,A,0x14141f,.4+rnd());
      quad(b,c,C,B,mountain?0x432d24:0x24202d,.28+.54*rnd());
      quad(c,e,E,C,mountain?0x9b7453:0x918277,.45+.84*rnd());
    }
  }
  // 邮标和探照灯独立于静态批次。场景里两台分屏相机会看到同一盏灯。
  const survey=new T.Group(),posts=new T.Group(),along=new T.Vector3(0,1,0);
  survey.name='夜邮探照灯';survey.visible=false;scene.add(survey);survey.add(posts);
  const cone=new T.Mesh(new T.CylinderGeometry(6.26,.08,58,24,1,true),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
      vertexShader:'varying float reach; void main(){reach=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float reach; void main(){gl_FragColor=vec4(.48,.87,1.,.072*(1.-smoothstep(.10,1.,reach)));}'
    }));
  survey.add(cone);
  const plate=new T.PlaneGeometry(2.30,1.82),iron=new T.BoxGeometry(1,1,1),
    poleMetal=new T.MeshBasicMaterial({color:0x446270}),poleTape=new T.MeshBasicMaterial({color:0x9bf9ef,fog:false});
  let runPins=null;
  function spotMount(s,side){
    // 横跨桥索或桥塔时把牌面向里伸。和旧里程牌相邻时，同一根立柱高度错开。
    const bridge=harbor(s);
    let height=3.96;
    if(side>0&&route%4!==1)for(let m=200;m<end-90;m+=250){
      if(abs(end-m-s)<4)height=5.08;
    }
    return {inset:bridge?1.06:route%4===1&&side>0?1.23:.50,height};
  }
  function spotBlocked(s,eye,pin){
    // 在已瞄准时才检查连线是否穿过弯道内侧的崖壁或临街建筑。
    for(let k=s+5;k<pin.j.s-2;k+=4){
      const cliff=isCliff(k);
      if(!cliff&&!township(k))continue;
      const fc=(k-s-1.8)/(pin.j.s-s-1.8),a=pose(k);
      const x=eye.x+(pin.p.x-eye.x)*fc-a.x,z=eye.z+(pin.p.z-eye.z)*fc-a.z;
      const lateral=x*cos(a.yaw)-z*sin(a.yaw);
      if(cliff?lateral>4.86:abs(lateral)>7.12)return true;
    }
    return false;
  }
  function clearSpot(){
    survey.visible=false;light.spotPower.value=0;
    for(const post of posts.children){
      const {badge,halo,blank,done}=post.userData;
      blank.dispose();done.dispose();badge.material.dispose();halo.material.dispose();
    }
    posts.clear();runPins=null;
  }
  function postalFace(pin,read){
    return canvas(320,256,c=>{
      c.fillStyle='#06172b';c.fillRect(0,0,320,256);
      c.strokeStyle=read?'#7bffb7':'#87faff';c.lineWidth=10;c.strokeRect(9,9,302,238);
      c.fillStyle=read?'#136753':'#10506b';c.fillRect(22,22,276,212);
      c.fillStyle=read?'#abffcb':'#c9ffff';c.textAlign='center';c.textBaseline='middle';
      c.font='bold 40px "Microsoft YaHei",sans-serif';
      c.fillText((read?'已 验   ':'照 标   ')+String(pin.j.id).padStart(2,'0'),160,57);
      if(read){
        c.font='bold 55px "Microsoft YaHei",sans-serif';
        c.fillText(pin.text,160,151,255);
        c.fillRect(82,199,156,7);
      }else{
        c.fillStyle='#fff6d1';c.fillRect(85,104,150,90);
        c.lineWidth=10;c.strokeStyle='#15556e';c.beginPath();
        c.moveTo(84,110);c.lineTo(160,157);c.lineTo(236,110);c.stroke();
        c.fillStyle='#ff824f';c.beginPath();c.arc(160,152,15,0,PI*2);c.fill();
        c.lineWidth=10;c.strokeStyle='#6ffff3';c.beginPath();
        for(const sx of [-1,1])for(const sy of [-1,1]){
          c.moveTo(160+sx*63,150+sy*65);c.lineTo(160+sx*102,150+sy*65);
          c.lineTo(160+sx*102,150+sy*26)
        }
        c.stroke();
      }
    });
  }
  function addPost(pin){
    const post=new T.Group(),side=pin.side;
    post.name='夜邮 '+pin.j.id;
    post.position.copy(pin.p);post.rotation.y=pin.yaw;
    function bar(x,y,z,w,h,d,mat){
      const m=new T.Mesh(iron,mat);m.scale.set(w,h,d);m.position.set(x,y,z);post.add(m);
    }
    const x=(pin.inset+.13)*side,h=pin.p.y;
    bar(x,-h*.5,-.32,.13,h+.23,.13,poleMetal);
    bar(x,-1.54,-.32,.15,.33,.15,poleTape);
    bar(x,-2.13,-.32,.15,.16,.15,poleTape);
    bar(x*.5,0,-.35,abs(x)+.15,.11,.17,poleMetal);
    const blank=postalFace(pin,false),done=postalFace(pin,true);
    const badge=new T.Mesh(plate,new T.MeshBasicMaterial({map:blank,fog:false}));
    badge.rotation.y=-side*.20;post.add(badge);
    const halo=new T.Sprite(new T.SpriteMaterial({map:haze,color:0x70faff,fog:false,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    halo.position.z=.34;post.add(halo);
    post.userData={badge,halo,blank,done,pin};posts.add(post);
  }
  function setSpot(s){
    if(runPins!==s.pins){clearSpot();runPins=s.pins;runPins.forEach(addPost)}
    survey.visible=true;cone.visible=s.on;
    if(s.on){
      // 出光点放在副窗上方，避免在正对准星的位置画一个实心光柱。
      light.spotOrigin.value.set(.24,.31,-.54).applyQuaternion(s.q).add(s.eye);
      light.spotDir.value.copy(s.axis);light.spotPower.value=1;
      cone.quaternion.setFromUnitVectors(along,s.axis);
      cone.position.copy(light.spotOrigin.value).addScaledVector(s.axis,29);
    }else light.spotPower.value=0;
    for(const post of posts.children){
      const {badge,blank,done,halo,pin}=post.userData;
      post.visible=!pin.hidden&&pin.d>-8&&pin.d<82;if(!post.visible)continue;
      const doneReading=pin.j.read,intercept=pin.lit&&!doneReading;
      badge.material.map=doneReading?done:blank;
      const near=clip((82-pin.d)/21);
      badge.material.color.setScalar((.30+.70*near)*(doneReading ? .74 : intercept ? 1.4+pin.charge : .86));
      halo.material.color.setHex(doneReading?0x5fff99:intercept?0xffd984:0x6de8ff);
      halo.material.opacity=near*(intercept ? .44 : doneReading ? .13 : .19);
      const extent=intercept?4+pin.charge*3:4;
      halo.scale.set(extent,extent,1);
    }
  }
  function setRoute(leg,from,to,length,hazards=[],seedCode=0,forkInfo=null) {
    clearSpot();streetLights.length=0;light.wet.value=leg%4===1?0:1;
    for(const o of group.children)o.geometry.dispose();
    for(const o of labels){o.material.map.dispose();o.material.dispose()}
    labels=[];group.clear();end=length;route=Number(leg)||0;
    pits=[];passes=[];fork=leg%4===0?forkInfo:null;
    pitsAlong=fork?hazards.filter(h=>h.fork):[];
    bridgeStart=route%4===0&&end>300?Math.round((end-204)/6)*6:Infinity;
    seed=seedCode?Math.imul(seedCode,2246822519)>>>0:2417332+route*7654;
    const phase=seedCode?rnd()*2*PI:(Math.abs(route)%8)*1.9,steep=route%4===1;
    const phase2=seedCode?rnd()*PI*2:phase*.2,wave=seedCode?.019+rnd()*.006:.024;
    for(const side of [-1,1])for(let m=66;m<end-60;m+=78){
      passes.push({side,start:m+6*floor(rnd()*5),width:rnd()<.52?24:18});
    }
    path=[];let x=0,z=180;
    for(let s=-180;s<end+190;s+=.5){
      const alpha=clip(min(s-12,end-12-s)/65);
      const raw=alpha*alpha*(3-2*alpha)*(steep?
        .354*sin(s*wave+phase)+.055*sin(s*.042+phase2):
        (seedCode?.395:.485)*sin(s*wave+phase)+(seedCode?.096:.129)*sin(s*wave*2+phase2));
      // 保留随机弯向，在分流门附近给新手一段较缓的车道。
      const f=fork?clip(min(s-45,194-s)/54):0;
      const yaw=raw*(1-.86*f*f*(3-2*f));
      path.push({x,z,yaw});x-=sin(yaw)*.5;z-=cos(yaw)*.5;
    }
    chunks=Array.from({length:Math.ceil((end+380)/60)},()=>({p:[],c:[],fx:{p:[],c:[],uv:[]}}));
    if(steep){
      for(let s=-156;s<end+156;s+=3) {
        mountain(s);
        if(!isCliff(s)&&s%24===0&&min(abs(s),abs(end-s))<26)lamp(s,s%48===0?1:-1);
      }
    }else {
    for(let s=-156;s<end+156;s+=6){
      if(fork&&s>=fork.start&&s<fork.end){sortRoad(s,fork);continue}
      ribbon(s,s+6,-5,5,0,0x303851);
      for(const i of [-1,1]){
        terrain(s,i);
        ribbon(s,s+6,4.55*i,4.69*i,.011,0xd2d4db);
        ribbon(s,s+6,.07*i,.17*i,.011,0xebad50);
        ribbon(s,s+6,2.14*i,2.18*i,.002,0x2b334b);
        ribbon(s,s+.21,i*4.29,i*4.43,.022,0x8cd0ee);
        if(township(s)){
          beam(s,i*6.37,2.68,-.38,.5,0x4c536b);
          beam(s,i*5.13,.21,.035,.13,0x77758c);
        }
        if(hasRail(s,i)){
          beam(s,i*5.28,.16,.5,.24,0x72819b);
          const {box}=loc(s+3);
          box(i*5.33,.44,0,.16,1.07,.19,0x6a788c);box(i*5.23,.88,0,.2,.16,.22,0xffcd6d);
          if(s%18===0)for(let j=0;j<4;j++)box(i*5.245,.64,-.92+j*.6,.25,.29,.3,j%2?0x192235:0xfdbc37);
          if(!harbor(s))pine(s+rnd()*4,i,7.7+rnd()*3);
        }
        if(!harbor(s)){
          if(abs(s)>30)pine(s+rnd()*5,i,15+rnd()*5);
          if(s%12===0)pine(s+2,i,20+rnd()*7);
        }
      }
      if(s%24===0)lamp(s,(s%48===0)?1:-1);
    }
    }
    for(const [center,text] of (middleVillage()?[[0,from],[end*.51,''],[end,to]]:[[0,from],[end,to]])){
      const span=steep?1:4;dressing?.lines(center,steep);
      for(let j=-span;j<=span;j++)for(const i of [-1,1]){
        if(j===-1&&i===-1)continue;
        house(center+j*12,i,j===0?text:'');
      }
    }
    gate(24,to+'  ↑',from);gate(end-19,to,from+'  ↑');
    if(fork)sortGate(fork);
    // 黄框和站台跟随道路采样；倒车时也能看到两端的边界。
    {
      const {box,sign,glow}=loc(end);
      for(const d of [-5,7]){
        box(0,.041,d,9.85,.022,.25,0xffc042);
        for(const side of [-1,1]){
          box(side*4.85,.58,d,.22,1.12,.23,0x27334a);
          box(side*4.85,1.19,d,.26,.21,.25,0xffb630);
          glow(side*4.85,1.32,d,1.6,1.6,0xffad32)
        }
      }
      for(const side of [-1,1]){
        box(side*4.72,.041,1,.18,.022,12,0xffc042);
        for(let k=0;k<9;k++)box(side*4.28,.04,-4.4+k*1.3,.64,.024,.5,0xffcc5e);
        box(side*5.24,1.87,8,.22,3.72,.25,0x284656);
        sign(side*5.24,3.65,7.82,3.9,1.05,'P　卸货区','#8e361c')
      }
      for(let k=-7;k<=7;k++)box(k*.79,.68,45.6,.79,1.32,.54,k%2===0?0xe3a834:0x233244);
      sign(0,1.65,45.34,4.5,1,'折返　请倒车','#a4422a')
    }
    if(isFinite(bridgeStart))harborScene();
    if(!steep)for(const s of [9,end-9])for(let j=-6;j<=6;j++)
      ribbon(s,s+1.88,j*.65-.185,j*.65+.185,.018,0x9397ac);
    if(!steep)for(let m=200;m<end-90;m+=250){
      const {box,sign}=loc(end-m);
      box(5.84,1.55,0,.14,3.2,.13,0x616b77);
      box(5.61,3.37,-.06,4.36,1.09,.11,0x495569);
      sign(5.61,3.37,-.16,4.36,1.09,to+'  '+m+' m','#136171');
    }
    for(const h of hazards)hazard(h);
    for(const c of chunks){flush(c,facades);flush(c.fx,bloom)}
    chunks=null;batch=null;
  }
  function update(s,high,leg,lateral=0,steerYaw=0,lampPower=high?1:0) {
    survey.visible=false;light.spotPower.value=0;
    const p=pose(s),a=p.yaw+steerYaw;
    light.beamOrigin.value.set(p.x+cos(p.yaw)*lateral,1.1,p.z-sin(p.yaw)*lateral);
    light.beamAxis.value.set(-sin(a),0,-cos(a));light.beamHigh.value=lampPower;
    pits.sort((a,b)=>abs(a.s-s)-abs(b.s-s));
    streetLights.sort((a,b)=>abs(a.s-s)-abs(b.s-s));
    cabinGlow=streetLights.length?Math.exp(-Math.pow((s-streetLights[0].s)/5.4,2)):0;
    light.lamps.value.forEach((p,k)=>streetLights[k]?p.copy(streetLights[k].point):p.set(0,-50,0));
    light.holes.value.forEach((v,k)=>pits[k]?v.copy(pits[k].hole):v.set(0,0,-1));
    for(const sign of labels)if(sign.userData.roadSign!=null){
      sign.material.opacity=clip((84-abs(sign.userData.roadSign-s))/38);
      sign.visible=sign.material.opacity>.01;
    }
    // 远处的灯晕随雾淡出，避免叠在远山上。
    for(let j=0;j<group.children.length;j++){
      const o=group.children[j];if(!o.userData.batch)continue;
      const bounds=o.geometry.boundingSphere;
      o.visible=abs(bounds.center.z-p.z)<(o.material===bloom?110:127)+bounds.radius*.53;
    }
  }
  return {pose,setRoute,update,cabLamp:()=>cabinGlow,hasRail,isCliff,cliffFactor,setSpot,spotMount,spotBlocked};
};
})();
