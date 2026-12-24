// Original roadside props. All positions are metres in road coordinates.
// These helpers write into the existing chunk buffers. They never consume the route RNG.
window.createNightScenery=function({loc,tri,quad,pose}){
 const {sin,cos,PI,abs,floor}=Math,TAU=PI*2;
 const wood=0x553640,beam=0x382d40,iron=0x233147,bronze=0xb66741,
  wheat=0xf9bf73,cream=0xffe4a6,cool=0x588288,teal=0x1a666a;
 const hash=x=>{const v=sin(x*23.5127+13.3)*45473;return v-floor(v)};
 function rod(p,a,b,r,col){
   const aa=p(...a),bb=p(...b);
   for(const j of abs(a[1]-b[1])>abs(a[0]-b[0])+abs(a[2]-b[2])?[0,2]:[1,abs(a[0]-b[0])>abs(a[2]-b[2])?2:0]){
     let m=aa.slice(),n=aa.slice(),u=bb.slice(),v=bb.slice();
     m[j]-=r;n[j]+=r;u[j]+=r;v[j]-=r;quad(m,n,u,v,col)
   }
 }
 function poly(p,x,y,z,w,h,cap,col,sides=7){
   const ring=(k,r,hy)=>p(x+r*cos(k*TAU/sides),y+hy,z+r*sin(k*TAU/sides));
   for(let k=0;k<sides;k++){
     const a=ring(k,w,0),b=ring(k+1,w,0),c=ring(k+1,cap,h),d=ring(k,cap,h);
     quad(a,b,c,d,col,.74+.19*cos(k*TAU/sides)+.08*sin(k*TAU/sides));
     if(cap>0)tri(d,c,p(x,y+h,z),col,1.04)
   }
 }
 function leaves(p,x,y,z,size,col,seed=0){
   for(let n=0;n<8;n++){
     const a=n*2.414+seed,r=size*(.6+.38*sin(seed+n*.85)),h=size*(.6+.48*cos(2*n+.27)),w=size*.24,
      tip=p(x+cos(a)*r,y+h,z+sin(a)*r),
      l=p(x+cos(a)*r*.32+sin(a)*w,y+h*.64,z+sin(a)*r*.32-cos(a)*w),
      q=p(x+cos(a)*r*.32-sin(a)*w,y+h*.64,z+sin(a)*r*.32+cos(a)*w),
      hi=p(x+cos(a)*r*.42,y+h*.92,z+sin(a)*r*.42);
     quad(p(x,y,z),l,hi,q,col,.72+.26*sin(n));tri(l,hi,tip,col,.9);tri(hi,q,tip,col,1.28)
   }
 }
 function pot(p,x,y,z,r=.23){
   poly(p,x,y,z,r*.71,r*1.29,r,0x99503c);poly(p,x,y+1.26*r,z,r*1.17,r*.26,r*1.15,0xb26548);
   leaves(p,x,y+1.49*r,z,2.8*r,hash(x*z)>.5?0x327258:0x28655b,z)
 }
 function lantern(o,x,y,z,size=1,c=0xff6435){
   const {p,glow}=o;
   poly(p,x,y+.23*size,z,.15*size,.1*size,.132*size,bronze);
   poly(p,x,y+.14*size,z,.211*size,.115*size,.136*size,c);
   poly(p,x,y-.154*size,z,.209*size,.307*size,.21*size,c);
   poly(p,x,y-.26*size,z,.128*size,.11*size,.211*size,c);
   for(const f of [-1,1])poly(p,x,y+f*.206*size,z,.177*size,.012*size,.174*size,wheat);
   poly(p,x,y-.295*size,z,.113*size,.049*size,.134*size,wheat);
   rod(p,[x,y-.3*size,z],[x,y-.5*size,z],.018*size,0xe78d3d);
   poly(p,x,y-.555*size,z,.054*size,.11*size,.026*size,0xd94828,5);
   for(const f of [-1,1]){
     glow(x,y,z+f*.192*size,2.24*size,2.36*size,0xf76928);
     o.wash(x+f*.2*size,y,z,1.86*size,2.22*size,0xff6726)
   }
 }
 function courierBox(o,x,z,side){
   const {p,box}=o,y=.121;
   box(x,y+.09,z,.74,.18,.83,0x343448);
   box(x,y+.79,z,.56,1.31,.69,0xc13c30);
   box(x,y+1.48,z,.65,.17,.81,0xf05a39);
   box(x,y+.25,z,.574,.09,.711,0xe49746);
   box(x-.296*side,y+1.15,z,.048,.15,.47,0x213142);
   box(x-.337*side,y+1.26,z,.135,.039,.54,0xffad4b);
   box(x-.288*side,y+.83,z,.034,.198,.34,cream);
   for(const d of [-1,1])rod(p,[x-.31*side,y+.916,z+.161*d],[x-.31*side,y+.81,z],.013,0x9e4636);
   box(x,y+.89,z-.354,.36,.27,.033,cream);
   for(const d of [-1,1])rod(p,[x+.16*d,y+1,z-.38],[x,y+.856,z-.38],.018,0xb03d30);
   box(x,y+.89,z+.354,.36,.27,.033,cream);
   for(const d of [-1,1])rod(p,[x+.16*d,y+1,z+.38],[x,y+.856,z+.38],.018,0xb03d30)
 }
 function crate(o,x,z,w,h,base,colour){
   const {box}=o;
   box(x,base+h*.5,z,w,h,.88*w,colour);
   box(x,base+h*.5,z, .105,h+.014,.88*w+.02,0x76524c);
   box(x,base+h*.5,z,w+.027,h+.019,.094,0x76524c);
   box(x+w*.17,base+h+.015,z+.14,w*.31,.014,.16,0xe4c195)
 }
 function house(s,i,h,shop,steep){
   const o=loc(s),{p,box,glow,wash}=o,a=i*10.7,front=(w=0)=>i*(7.63-w);
   const n=hash(s*.79+i*4.71),shade=n>.65?0x524052:0x353145,
     trim=n<.28?0xa35f44:n<.46?0x507781:0x8d6557,street=steep?.016:.128;
   const bar=(x,y,z,w,l,d,c)=>box(front(x),y,z,w,l,d,c);
   // Street-facing timber posts and joints, clerestories, overhanging roof and ridge.
   for(let j=-3;j<=3;j+=2){
     const z=j*1.18;
     bar(.04,h/2,z,.19,h,.15,beam);bar(.042,h-.46,z,.277,.28,.285,trim);
     bar(.09,.39,z,.21,.55,.25,0x525369);
     if(shop){bar(.12,1.3,z,.18,2.26,.16,0x964638);bar(.14,.56,z,.19,.062,.18,0xe29f48)}
   }
   for(let y=1.4;y<h-1;y+=2.5){
     for(let k=-1;k<=1;k++){
       const z=k*2.2;
       if(k||y>2){
         bar(.016,y-.68,z,.19,.087,1.56,shade);
         bar(.007,y+.68,z,.087,.107,1.47,trim);
         for(const d of [-1,1]){
           bar(.012,y,z+.673*d,.082,1.4,.071,shade);
           if(n>.49)bar(.016,y+.457,z+.295*d,.038,.371,.03,shade)
         }
         if((k+n+s/3)%2<.32){
           const b=front(.02);
           tri(p(b,y+.62,z+.57),p(b,y+.63,z-.53),p(b,y+.29,z+.58),0xf6cb91,.27)
         }
       }
       if(k&&y<2){
         // The visible sidewalk lies above the road surface. Place the pool on the paving.
         glow(i*6.77,street+.018,z,3.2,3.85,n<.33?0x854b34:0xb77041,true);
         wash(front(.18),y,z,2.4,2.7,0xba5e24)
       }
       for(const side of [-1,1]){
         const x=a+1.5*k;
         box(x,y-.64,side*4.09,1.3,.074,.125,0x362c41);
         box(x,y+.33,side*4.079,1.114,.046,.045,shade);
         if(y<2&&Math.abs(k)===1)glow(x,1.26,side*4.16,2.44,2.24,n>.49?0x995231:0x39475e)
       }
     }
     // Corner trim and planter rail.
     for(let side of [-1,1]){
       box(a-2.92*i,y,side*4.07,.138,2.49,.126,beam);
       box(a-2.92*i,y+.89,side*4.09,.229,.144,.143,bronze)
     }
     if(y>2.8&&!shop&&n>.28){
       bar(.23,y-.9,0,.86,.15,6.7,shade);
       bar(.63,y-.17,0,.089,.084,6.6,trim);
       bar(.56,y-.36,0,.051,.044,6.6,shade);
       for(let j=-8;j<=8;j++)bar(.605,y-.524,j*.4,.047,.72,.052,j%3?shade:trim);
       bar(.42,y-.594,1,.442,.424,1.6,0x714337);
       for(const z of [.42,.82,1.27,1.51])leaves(p,front(.441),y-.4,z,.468,0x2d6250,s+z)
     }
   }
   for(let y=2.46;y<h-.3;y+=2.5){
     bar(.165,y,0,.27,.12,8.46,beam);
     bar(.31,y-.088,0,.036,.044,8.39,trim)
   }
   box(a,h+1.64,0,.33,.22,9.4,shade);
   for(const d of [-1,1]){
     for(let j=0;j<4;j++){
       const u=j/4,v=(j+1)/4;
       const run=k=>[a-3.65*k*i,h+1.69-1.98*k+.44*k*k,d*(4.61+.24*k*k)];
       rod(p,run(u),run(v),.087,shade);
       const shadow=k=>[a-3.65*k*i,h+1.58-1.98*k+.44*k*k,d*(4.62+.24*k*k)];
       rod(p,shadow(u),shadow(v),.032,trim)
     }
     box(a,h+1.76,d*4.55,.41,.31,.33,shade);
     bar(.59,h+.05,d*4.32,.36,.21,.5,shade);
     bar(.5,h+.19,d*4.54,.273,.12,.32,trim);
     if(!shop&&n>.36) {
       bar(.31,h-.654,d*3.6,.68,.12,.13,shade);
       rod(p,[front(.53),h-.64,d*3.6],[front(.53),h-.98,d*3.6],.04,bronze)
     }
   }
   for(let j=-9;j<=9;j++){
     const z=j*.46;
     const hi=p(a,h+1.658,z),low=p(front(.47),h+.04,z);
     quad(hi,p(a,h+1.658,z+.072),p(front(.47),h+.04,z+.072),low,shade,.95);
     bar(.462,h-.047,z,.102,.075,.13,trim)
   }
   if(shop){
     for(let k=-3;k<=3;k+=2)lantern(o,i*6.52,1.91,k,1.07);
     for(let d of [-1,1]){
       bar(.413,3.22,d*3.58,.33,1.63,.18,0xb64830);
       bar(.432,3.47,d*3.58,.35,.09,.19,0xffc983)
     }
     // Parcel bay with wall lamps, a striped canopy, boxes and a cast letter box.
     const beamY=4.35;
     bar(.45,beamY,0,1.11,.146,8.39,iron);bar(1.01,beamY-.03,0,.08,.075,8.5,wheat);
     for(const k of [-1,1]){
       bar(.2,1.85,k*1.22,.29,.54,.239,0x703f39);
       bar(.344,1.85,k*1.22,.15,.32,.19,cream);
       wash(front(.469),1.8,k*1.22,2.2,2.6,0xff9b3d)
     }
     for(let k=-8;k<9;k++)bar(1.34,2.26,k*.47,.063,.217,.445,k%2?0xb44435:0xffc474);
     courierBox(o,6.42*i,-3.68,i);
     crate(o,i*6.85,3.17,.78,.61,street,0xc28759);crate(o,i*6.1,3.45,.67,.49,street,0x946246);
     crate(o,i*6.74,3.04,.54,.416,.61+street,0xe3a96b);
     pot(p,6.87*i,street,-1.56,.209);
     glow(i*5.57,.043,0,6.8,13,0xa35129,true)
   }else{
     // Compact old-town entrance with a projecting pitched canopy.
     const height=2.33;
     quad(p(front(.02),height+.2,-1.38),p(front(.02),height+.2,1.38),p(front(1.03),height,1.38),p(front(1.03),height,-1.38),shade);
     bar(1.017,height-.048,0,.095,.12,2.84,trim);
     for(let j=-3;j<4;j++)bar(1.02,height-.16,.39*j,.042,.178,.37,j%2?shade:trim);
     if(n<.65){
       lantern(o,front(.77),1.825,-1.076,.73,n<.34?0xffb552:0xff6032);
       rod(p,[front(.77),2.161,-1.076],[front(.77),2.407,-1.076],.025,bronze)
     }
     if(n>.28){
       pot(p,front(.69),street,3.03,.2+n*.11);
       pot(p,front(.81),street,2.19,.16)
     }
     if(n>.56){
       // Folding shutters on one window.
       for(const k of [-1,1]){
         const d=-2.2+k*.861;
         bar(.138,1.38,d,.108,1.35,.32,trim);
         for(let l=-3;l<=3;l++)bar(.198,1.37+l*.153,d,.04,.052,.287,shade)
       }
     }
   }
   // Stone paving, drain channels and steps. No obstacles in the roadway.
   if(!steep){
     for(let k=-5;k<=5;k++){
       quad(p(i*5.27,.131,k),p(i*7.55,.131,k),p(i*7.55,.131,k+.021),p(i*5.27,.131,k+.021),0x2b3549);
       bar(2.37,.187,k,.181,.061,.058,0x49425b)
     }
     for(let k=0;k<7;k++)box(i*4.925,.024,3.8+k*.125,.16,.03,.075,0x1c263c)
   }
 }
 function gate(s){
   const o=loc(s),{p,box,glow}=o;
   for(const i of [-1,1]){
     for(let k=0;k<2;k++){
       const x=i*(4.87-k*.76);lantern(o,x,5.09,0,1.394);
       rod(p,[x,5.42,0],[x,5.97,0],.05,bronze)
     }
     for(const y of [1.26,4.98,5.33,6.42]){
       box(i*5.65,y,0,.481,.114,.593,0x742f3e);box(i*5.65,y+.072,0,.456,.036,.599,wheat)
     }
     for(const d of [-1,1]){
       rod(p,[i*5.652,4.54,d*.2],[i*4.38,5.82,d*.2],.102,0xc96946);
       rod(p,[i*5.6,4.56,d*.23],[i*4.39,5.77,d*.23],.033,0xf3b26b)
     }
     box(i*6.72,7.11,0,.51,.244,1.21,iron);
     box(i*6.96,7.28,0,.43,.22,1.23,iron);
     glow(4.54*i,.033,0,6.4,11.6,0xd57037,true);
     for(let j=0;j<3;j++){
       const k=i*(5.12+.53*j);box(k,5.66,0,.26,.138,.291,0x8d3436)
     }
   }
   for(let j=-16;j<17;j++)box(j*.388,6.69,0,.135,.168,1.29,0x364259);
   box(0,6.985,0,12.99,.249,.55,0x323451);
   box(0,7.142,0,12.57,.118,.242,0x4e4e69)
 }
 function lamppost(s,i,town){
   const {p,box,glow}=loc(s);
   box(i*5.967,1.16,0,.237,.075,.261,0xd79554);
   box(i*5.966,3.4,0,.157,.579,.154,teal);
   for(let k=0;k<3;k++)box(i*5.964,.43+.196*k,0,.333,.087,.34,0xd4943b);
   rod(p,[i*5.96,5.7,0],[i*4.65,6.84,0],.061,0x687889);
   for(const d of [-1,1])box(i*3.62,6.712,d*.263,1.069,.065,.054,0xfdbd6b);
   glow(i*3.59,6.59,.4,5.3,5.4,0xffb465);
   glow(i*3.59,.046,-1.6,4.83,14.5,0x885534,true);
   if(!town)return;
   box(i*5.965,3.79,0,.306,.204,1.03,bronze);
   for(const d of [-1,1]){
     box(i*5.845,3.031,.331*d,.126,1.39,.54,0x176462);
     box(i*5.847,2.49,.348*d,.13,.093,.553,wheat);
     box(i*5.843,3.219,.335*d,.138,.264,.364,cream)
   }
 }
 function lines(center,steep){
   // A pair of insulated wires and shallow swags of depot lights.
   for(const i of [-1,1]){
     const reach=steep?17:52;
     const at=s=>[i*6.438,6.53,s],a=at(-reach);
     const span=steep?17:26;
     for(let m=-reach;m<=reach;m+=span){
       const {p,box}=loc(center+m);
       box(a[0],3.176,0,.131,6.52,.13,beam);
       box(a[0],6.356,0,1.062,.119,.173,wood);
       for(const n of [-1,1]){
         box(a[0]+n*.392,6.49,0,.106,.211,.11,0x55787f);
         if(m===reach)continue;
         const at=k=>[a[0]+n*.392,6.53-(1.861+.13*i)*k*(1-k)*2,span*k];
         for(let j=0;j<8;j++)rod(p,at(j/8),at((j+1)/8),.019,0x142038)
       }
     }
   }
   for(const m of [-15,15]){
     const o=loc(center+m),{p,glow}=o;
     const at=k=>[k*12.91-6.45,6.91-5.23*k*(1-k),0];
     for(let j=0;j<=18;j++){
       const a=at(j/18);
       if(j<18)rod(p,a,at((j+1)/18),.024,0x1d2738);
       if(!j||j===18)continue;
       const [x,y,z]=a;
       if(j%4===1)lantern(o,x,y-.253,z,.641,j===9?0xffc568:0xf15732);
       else {
         rod(p,a,[x,y-.177,z],.019,iron);
         poly(p,x,y-.265,z,.07,.133,.046,j%2?0xffb666:0xffeabd,5);
         for(let d of [-1,1])glow(x,y-.204,d*.08,1.24,1.24,j%2?0xff8343:0xffc166)
       }
     }
     for(const i of [-1,1])o.box(i*6.45,3.37,0,.12,7.07,.13,beam)
   }
 }
 const gorge=window.createGorgeArt?.({loc,tri,quad,leaves,rod});
 return {house,gate,lamppost,lines,gorge}
}
