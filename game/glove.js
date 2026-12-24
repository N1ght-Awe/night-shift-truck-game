// 夜班防滑手套。手背、指腹和反光套口同批绘制，拇指可单独对掌。
// 局部 -Z 是指尖方向，+Y 为手背，左右手的版型镜像。
function makePostalGlove(sign,colour,owner){
 const T=THREE, pos=[],ind=[],rgb=[],bi=[],bw=[],bones=[],pads=[];
 const leather=0xffe6b6,tip=0xfff0d0,shade=0xc27e45,tan=0xe7a657,ink=0x1a2e42,
  seam=0x364c5d,wax=owner===2?0xffa222:colour;
 const add=(par,x,y,z)=>{
  const b=new T.Bone();b.position.set(x,y,z);if(par)par.add(b);bones.push(b);b.idInGlove=bones.length-1;return b
 };
 const main=add(null,0,0,0);
 // Rounded corners with a broad flat centre and chunky bevels.
 function patch(b,col,x,y,z,w,h,d,r=.005,roll=0,rx=0){
  const q=new T.BoxGeometry(w,h,d,3,3,3),p=q.attributes.position,
    c=new T.Color(col),offset=pos.length/3,
    extent=V(w,h,d).multiplyScalar(.5),radius=Math.min(r,Math.min(w,h,d)*.49),
    inset=extent.clone().addScalar(-radius),low=inset.clone().negate(),rot=new T.Euler(rx,0,roll);
  for(let i=0;i<p.count;i++){
    const v=V().fromBufferAttribute(p,i);
    for(const k of ['x','y','z'])if(Math.abs(v[k])<extent[k]*.9)v[k]=Math.sign(v[k])*inset[k];
    const base=v.clone().clamp(low,inset);
    v.sub(base).normalize().multiplyScalar(radius).add(base).applyEuler(rot);
    pos.push(v.x+x,v.y+y,v.z+z);rgb.push(c.r,c.g,c.b);
    bi.push(b.idInGlove,0,0,0);bw.push(1,0,0,0)
  }
  for(const index of q.index.array)ind.push(offset+index);q.dispose()
 }
 // Leather underside, coloured gauntlet, reflective cream stripe and the waxed mail seal.
 patch(main,ink,0,0,.084,.151,.12,.109,.032);
 patch(main,wax,0,0,.096,.168,.137,.061,.024);
 patch(main,tip,0,0,.107,.17,.139,.012,.006);
 patch(main,seam,0,0,.063,.157,.127,.014);
 patch(main,shade,0,-.011,.006,.154,.072,.139,.031);
 patch(main,leather,0,.006,.001,.161,.085,.144,.033);
 patch(main,tan,0,-.036,.021,.138,.026,.082,.012);
 patch(main,wax,0,.04,.002,.135,.026,.096,.012);
 patch(main,ink,0,.054,.009,.076,.008,.053,.004);
 patch(main,tip,0,.059,.009,.055,.004,.034,.002);
 for(const s of [-1,1]){
  // Chevron on the back of the glove.
  const g=new T.BoxGeometry(.034,.003,.005);g.rotateY(s*.56);g.translate(s*.014,.062,.002);const o=pos.length/3;
  for(let k=0;k<g.attributes.position.count;k++){
    const v=V().fromBufferAttribute(g.attributes.position,k);
    pos.push(v.x,v.y,v.z);rgb.push(.89,.105,.023);bi.push(0,0,0,0);bw.push(1,0,0,0)
  }
  for(const k of g.index.array)ind.push(k+o);g.dispose();
  patch(main,tip,s*.052,.052,.009,.008,.004,.041,.002)
 }
 for(let k=0;k<4;k++){
   const x=sign*(k-1.5)*.038,wide=k===3?.034:.039,z=-.045+Math.abs(k-1.35)*.003;
   const len=[.053,.057,.052,.043][k],end=[.049,.051,.048,.043][k];
   const kn=add(main,x,0,z),mid=add(kn,0,0,-len);
   patch(kn,leather,x,0,z-len*.42,wide,.053,len+.025,.016);
   patch(kn,k===0?wax:tip,x,.024,z-len*.32,wide-.007,.012,.029,.006,0,.078);
   patch(kn,tan,x,-.022,z-len*.54,wide-.006,.013,len*.73,.005);
   patch(mid,tip,x,-.001,z-len-end*.44,wide-.001,.048,end+.017,.016);
   patch(mid,shade,x,-.019,z-len-end*.53,wide-.005,.016,end*.8,.008);
   pads.push({kn,mid})
 }
 const thumb=add(main,-sign*.058,-.008,.033),digit=add(thumb,0,0,-.061);
 patch(thumb,leather,-sign*.058,-.008,.006,.062,.063,.099,.025);
 patch(thumb,wax,-sign*.058,.017,.008,.048,.017,.044,.008);
 patch(digit,tip,-sign*.058,-.008,-.05,.053,.058,.071,.021);
 patch(digit,tan,-sign*.058,-.029,-.05,.044,.023,.049,.011);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(ind);geo.computeVertexNormals();
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(bi,4));
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(bw,4));
 const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,flatShading:true}));
 mesh.add(main);mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;root.add(mesh);
 function flex(curl,open=0,kind='',pulse=0){
  const lift=kind==='thumb',point=kind==='point',palm=kind==='wave'||kind==='slap'||kind==='wow',flip=kind==='reverse',cig=kind==='smoke',pinch=kind==='pinch';
  for(let k=0;k<4;k++){
   let {kn,mid}=pads[k],u=clamp((point&&k===0?.016:palm?.027:curl)+.035*(k-1)+pulse*.07*(k+1),0,1.06);
   kn.rotation.set(-u*(1.12+.069*k)+.095*(open+pulse),-sign*(k-1.5)*(.043+.115*open)*(1-u),0,'YXZ');
   mid.rotation.x=-1.58*u-.02;
   if(flip||cig){
     // The first two fingers form one distinct prong, with a narrow channel for the cigarette.
     const pair=k<2,strength=clamp(open,0,1);
     const angle=pair?(cig?-.235:-.012):(-1.31-.04*(k-2));
     kn.rotation.x+=(angle-kn.rotation.x)*strength;
     kn.rotation.y+=((pair?(cig?(k===0?.109:-.104):.002):-sign*(k-1.5)*.028)-kn.rotation.y)*strength;
     mid.rotation.x+=((pair?(cig?-.14:-.017):-1.56)-mid.rotation.x)*strength
   }else if(pinch&&k===0){kn.rotation.x=-.58;mid.rotation.x=-.74}
  }
  thumb.rotation.set(lift?.28:-.19-curl*.78,sign*(lift?1.24:.51+open*.37-.29*curl),.26*sign,'ZXY');
  digit.rotation.set(lift?0:-.18-.41*curl,sign*(lift?-.11:-.27-.71*curl),0,'YXZ');
  if(flip||cig||pinch){
    thumb.rotation.set(pinch?-.92:-.84,sign*.14,sign*.88,'ZXY');
    digit.rotation.set(-.62,-sign*1.14,0,'YXZ')
  }
 }
 return {mesh,flex}
}
// One continuous variable-radius sleeve per arm. The shoulder and cuff keep
// their size even when the middle stretches. Rings use parallel transport.
function makeFlexSleeve(colour,sign){
 const T=THREE,k=12,N=33,pos=new Float32Array(k*N*3),rgb=new Float32Array(k*N*3),idx=[];
 const jacket=new T.Color(colour),shadow=jacket.clone().multiplyScalar(.53),fabric=new T.Color(0x223649),tube=new T.Color(0x304960),
   trim=new T.Color(0xffdfa3),light=new T.Color(0xfff1ca),hem=new T.Color(0x18293c);
 const c=V(),a=V(),b=V(),tangent=V(),offset=V(),qa=V(),qb=V(),nc=new T.Color();
 const center=Array.from({length:N},()=>V()),sin=[],cos=[];
 for(let j=0;j<k;j++){sin.push(Math.sin(j*2*PI/k));cos.push(Math.cos(j*2*PI/k))}
 for(let i=0;i<N;i++)for(let j=0;j<k;j++){
   const h=i*k+j,next=i*k+(j+1)%k;
   if(i)idx.push(h-k,next-k,h,h,next-k,next)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();
 // Flat shading derives normals from the newly warped triangles.
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74,side:T.DoubleSide}));
 mesh.frustumCulled=false;root.add(mesh);
 const arc=(x,y,p,q,r,v)=>x.copy(p).multiplyScalar((1-v)*(1-v)).addScaledVector(q,2*(1-v)*v).addScaledVector(r,v*v);
 let cache=-1;
 function shape(start,knee,end,kick,power,ripple,wave,loose){
   const l1=Math.max(.03,start.distanceTo(knee)),l2=Math.max(.03,knee.distanceTo(end)),len=l1+l2;
   const pivot=clamp(l1/len,.2,.8),span=clamp(.236/len,.09,.47),rim=clamp(.078/len,.023,.21);
   const elbow=qa.copy(knee).multiplyScalar(2).addScaledVector(start,-.5).addScaledVector(end,-.5);
   // A soft elbow under strain, two linked curves when a ragdoll joint is leading.
   const bend=qb.subVectors(end,start).multiplyScalar(loose?.094:.18);
   const rings=[0,.12*span,.29*span,.63*span,.68*span,.77*span,.86*span,.92*span,span,span+.027*(1-span)];
   for(let j=1;j<=19;j++)rings.push(rings[9]+j/19*(1-rim-rings[9]));
   rings.push(1-.79*rim,1-.57*rim,1-.34*rim,1);
   for(let i=0;i<N;i++){
     const v=rings[i],p=center[i];
     if(loose){
       if(v<pivot)arc(p,null,start,c.copy(knee).sub(bend),knee,v/pivot);
       else arc(p,null,knee,c.copy(knee).add(bend),end,(v-pivot)/(1-pivot))
     }else arc(p,null,start,elbow,end,v);
     p.addScaledVector(kick,Math.sin(v*PI)*Math.sin(v*PI*1.9-wave))
   }
   const stretch=clamp(Math.pow(.46/Math.max(.46,len-.21),.43),.39,1),col=power>.77?1:0;
   for(let i=0;i<N;i++){
     const v=rings[i],p=center[i];
     tangent.subVectors(center[Math.min(N-1,i+1)],center[Math.max(0,i-1)]).normalize();
     if(!i){
       a.set(0,1,0);
       if(Math.abs(tangent.y)>.94)a.set(sign,0,0)
     }
     b.crossVectors(tangent,a).normalize();a.crossVectors(b,tangent).normalize();
     const waveR=1+Math.sin(v*PI)*ripple*.113*Math.cos(15*v-wave);
     let r=i<=9?[.08,.103,.108,.097,.099,.099,.098,.09,.086,.072][i]:
       i>=29?[.064,.073,.075,.066][i-29]:.07*(stretch+(1-stretch)*Math.pow(Math.abs(2*(i-9)/20-1),3))*(i%2?.97:1)*waveR;
     for(let j=0;j<k;j++){
       const off=(i*k+j)*3;
       offset.copy(p).addScaledVector(a,cos[j]*r).addScaledVector(b,sin[j]*r);offset.toArray(pos,off);
       if(col===cache)continue;
       let base=i<=8?(i===4||i===5?light:i===7||i===8||i===0?shadow:jacket):
        i>=29?(i===30||i===31?trim:hem):j===2||j===3||j===9||j===10?(col?trim:jacket):
        i===13||i===22?tube:i%2?fabric:tube;
       if((i===14||i===23)&&j<4)base=trim;
       nc.copy(base).multiplyScalar(.78+.22*Math.abs(cos[j]));nc.toArray(rgb,off)
     }
   }
   geo.attributes.position.needsUpdate=true;
   if(col!==cache){cache=col;geo.attributes.color.needsUpdate=true}
 }
 return {mesh,shape}
}
