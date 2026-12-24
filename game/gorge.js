// 岩层、松林与沿河吊脚楼。路肩使用和车轮碰撞相同的山路横断面。
// All coordinates are world metres; the ledge is a continuation of the cliff mesh.
window.createGorgeArt=function({loc,tri,quad,leaves,rod}){
 const {PI,cos,sin,abs,floor}=Math,seed=x=>{const a=sin(x*59.318)*7341;return a-floor(a)};
 const mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];
 function crag(p,x,y,z,rx,h,rz,col){
   let a=[],b=[];
   const turn=x*4.5142+z*.331,top=p(x-rx*.07,y+h,z-rz*.19);
   for(let i=0;i<6;i++){
     const r=turn+i*PI/3,l=.75+.38*seed(i+x+z);
     a.push(p(x+cos(r)*rx*l,y-.26*h,z+sin(r)*rz*l));
     b.push(p(x+(.13+cos(r)*l*.83)*rx,y+h*(.47+.3*seed(i+z)),z+(-.11+sin(r)*l*.9)*rz))
   }
   for(let i=0;i<a.length;i++){
     const side=(i+1)%6,brightness=.45+.32*seed(i+turn);
     quad(a[i],b[i],b[side],a[side],col,brightness);
     tri(top,b[i],b[side],col,brightness*1.31)
   }
 }
 function fir(p,x,y,z,h,col,ice=false){
   const tr=p(x,y-.86,z),lo=p(x-.084*h,y+h*.37,z),hi=p(x+.084*h,y+h*.37,z);
   tri(tr,lo,hi,0x282339);
   const n=6;
   for(let k=0;k<3;k++){
     const r=h*(.206-.038*k),cap=p(x+.145*sin(x),y+h*(.61+.21*k),z),b=[];
     for(let j=0;j<n;j++){
       const a=j*PI/3+k*.58+.54*x;
       b.push(p(x+r*cos(a),y+h*(.165+.215*k+.074*(j%2)),z+r*sin(a)))
     }
     for(let j=0;j<n;j++){
       const a=b[j],q=b[(j+1)%n];
       tri(cap,a,q,ice&&k===2?0x6c8ead:col,(.49+.114*j)*(1+.18*k));
       const tip=mix(cap,a,.77);tip[1]-=h*.09;
       tri(tip,mix(cap,a,.43),mix(a,q,.78),col,.98+.19*k)
     }
   }
 }
 function cabin(s,ts,wide,h){
   const {p,box,wash,glow}=loc(s),x=-38.34+ts*1.13,b=-19.23+1.02*ts,L=wide,side=-1;
   const color=[0x694259,0x334c63,0x5a4d63,0x436674][floor(seed(x+s)*4)];
   const roof=ts>.42?0x41415b:0x713e4d;
   box(x,b-1.86,0,5.21,3.8,L+.81,0x2a3747);
   box(x,b+.1,0,5.24,.194,L+.71,0x636271);
   box(x,b+h*.5+.1,0,3.46,h,L,color);
   for(const e of [-1,1]){
     quad(p(x,b+h+1.12,-L*.58),p(x,b+h+1.12,L*.58),p(x+2.32*e,b+h,L*.58),p(x+2.32*e,b+h,-L*.58),roof,e<0?.56:1.13);
     tri(p(x,b+h+1.12,e*L*.58),p(x-1.83,b+h,e*L*.58),p(x+1.83,b+h,e*L*.58),color);
     box(x+2.3*e,b+h-.02,.04,.172,.146,1.21*L,0x282d46)
   }
   box(x,b+h+1.15,0,.14,.13,1.229*L,0x2a304c);
   box(x-.77,b+h+.85,-L*.26,.52,1.64,.54,0x42405c);
   for(let y=1.28;y<h-.22;y+=2.21){
     const yy=y+b;
     for(let m=-1;m<=1;m++){
       const l=seed(s*2.1+y+m),z=m*L*.292,col=l>.81?0x29304b:l>.6?0x89eafa:l>.32?0xffac55:0xffdf85;
       box(x+1.79,yy,z,.091,.82,.789,col);
       box(x+1.87,yy,z,.094,.85,.043,0x744b51);
       if(l<.82)wash(x+1.94,yy,z,l<.6?4.14:2,2.19,l<.6?0xff933e:0x68cae6)
     }
     box(x+1.86,yy-.535,0,.45,.109,L+.09,0x2c3043)
   }
   for(const z of [-L*.4,L*.4])box(x+2.36,b+.04,z,.16,2.32,.16,0x523647);
   box(x+2.45,b+.82,0,.102,.149,L,0x865340);
   if(s%18===0){
     // Narrow plank landing and low lights that pick up the water's reflection.
     box(x+5.1,-18.99,0,6.3,.39,1.59,0x5a3d43);
     for(const v of [-1,1]){
       box(x+7.78,-19.51,v*.74,.16,3.31,.164,0x493040);
       box(x+7.78,-17.85,v*.74,.21,.29,.23,0xff9d3f);
       glow(x+7.8,-17.76,v*.74,3,2.8,0xff7c33)
     }
   }
   for(let j=0;j<3;j++)glow(x+12,-19.902,(j-1)*1.1,8.48,1.035,0x935331,true)
 }
 function bridge(s){
   const {p,box,glow}=loc(s);
   const y=-12.82;
   box(-25.17,y,0,35.13,.58,2.71,0x4c4151);
   for(const side of [-1,1]){
     box(-25.17,y+.72,1.229*side,35.15,.106,.132,0x965244);
     for(let i=0;i<20;i++)box(-42+i*1.76,y+.51,1.23*side,.076,.82,.091,0x835049);
     for(let k=0;k<3;k++){
       const x=-36+k*11;
       const profile=a=>[x-5.5*cos(a*PI),y-5.15+4.53*sin(a*PI),1.217*side];
       for(let j=0;j<10;j++){
         const v=profile(j/10),w=profile((j+1)/10);
         quad(p(...v),p(...w),p(w[0],y,w[2]),p(v[0],y,v[2]),0x3b4256,j%2?.95:.79);
         rod(p,v,w,.136,0x63718b)
       }
     }
   }
   for(let j=0;j<4;j++){
     const x=-41.5+11*j;box(x,y-3.6,0,1.06,8.56,2.58,0x3d4456);
     box(x,y+1.34,-1.25,.143,2.42,.142,0x342939);
     box(x,y+2.56,-1.25,.358,.61,.393,0xffc055);
     for(const e of [-1,1])glow(x,y+2.5,-1.25+.2*e,5.86,5.5,0xff8c40);
     glow(x,y+.31,-.1,7.44,4.45,0xba6425,true);
     glow(x,-19.9,-1.25,4.13,5.26,0xb06129,true)
   }
 }
 return function gorge(s,row,next,river){
   const {p,box,glow}=loc(s),l=seed(s*.417);
   // The retaining face carries discontinuous slate strata. Build ledges between
   // the exact corresponding vertices of adjacent road samples to avoid cracks.
   for(let j=11;j<=14;j++){
     const variant=seed(s*.32+j),a=.29+.257*sin(s*.186+j),b=.29+.257*sin((s+3)*.186+j);
     const r=mix(row[j],row[j+1],a),q=mix(next[j],next[j+1],b);
     const y=r[1];
     if(variant>.16){
       const A=p(3.83+(y-.67)*.226-.15*variant,y-.068,0),B=p(3.87+(q[1]-.67)*.226-.19*variant,q[1]-.058,3);
       if(j>=13){A[0]=r[0]-.271;A[2]=r[2];B[0]=q[0]-.25;B[2]=q[2]}
       const fall=mix(r,row[j],.74),tail=mix(q,next[j],.66);
       quad(A,B,q,r,j>12?0x4b6763:0x796873,.96);
       tri(A,B,fall,0x403843,.89);
       tri(B,tail,fall,j===11?0x594955:0x343347,.86)
     }
     if(j>11&&variant>.536){
       const a=j===12?4.27:j===13?5.54:6.18;
       crag(p,a,y-.39,1.35,.56+variant,.46+variant*.59,1.97,j>12?0x455263:0x72616b);
       leaves(p,a-.65,y+.21,1.12,.82*variant,j>=13?0x2f5359:0x304959,s+j);
       if(variant>.874&&j>12)fir(p,a-.11,y+.29,1.42,2.74+2.61*l,0x225051,true)
     }
   }
   crag(p,3.96,.32,.77,.64,.53+l*.77,1.57,0x796672);
   if(l>.32)leaves(p,3.52,.21,2.21,.25+.41*l,0x55614a,s);
   if(l<.48)leaves(p,-3.548,-.082,.67,.21+.31*l,0x3d6050,s);
   // Dust at the lip and loose gravel: irregular patches, no painted lane.
   for(const side of [-1,1]){
     const a=side*3.58,x=side*(3.16+.22*sin(s*.84));
     quad(p(a,.002,0),p(x,.002,0),p((x+.074*side),.002,2.38),p(a,.002,3),0x674f41,.64+.19*l);
     for(let j=0;j<9;j++){
       const z=seed(j+s*.338)*3,m=side*(2.89+seed(j*.98+s)*.61);
       tri(p(m,.013,z),p(m+.09,.013,z+.19),p(m+.183,.013,z-.18),j%3?0x463b3e:0xbb9475,j%2?.81:.64)
     }
     for(let j=0;j<5;j++){
       const x=side*1.38+sin(s*.13)*.37+sin(j+s*2)*.27,d=seed(j+s*.43)*2.41;
       tri(p(x-.151,.002,d),p(x+.121,.002,d-.058),p(x+.031,.002,d+.27+seed(j-s)*.41),0x654f40,.91)
     }
   }
   if(s%15===0){
     box(-3.526,.201,0,.143,.101,.14,0x423441);
     box(-3.526,.317,0,.143,.061,.14,0xffd279);
     glow(-3.54,.052,0,1.27,2.41,0xed9342,true)
   }
   if(s%6===0){
     // Across the river: distinct treelines, three planes of depth.
     fir(p,-13,-17.9,.46,3.3+l*9.8,0x1b4553,l>.87);
     fir(p,-14.61,-18.4,2,5.3+seed(s-4)*6.3,0x1d3c56);
     for(let j=0;j<3;j++){
       const f=seed(s*.711+j*2.33)*.92,h=3.57+8.44*seed(s*.871+j*.894);
       fir(p,-48.68+7.62*f,row[1][1]*(1-f)-19.2*f-1,j*1.83-1.62,h,0x234454,h>8)
     }
     if(sin(s*.088+1)>.43)fir(p,-5.61,-9.5,1,5+l*4.19,0x1a4653,true)
   }
   if(s%6===0&&sin(s*.1+.54)<-.48)fir(p,-35.7,-19.91,0,5.11+l*5.46,0x1a4558,true);
   if(s%6===0&&sin(s*.1+.31)>-.11&&l>.19)cabin(s,l,3.8+l*1.41,2.39+floor(seed(s+5)*3)*2.24);
   for(let i=0;i<5;i++){
     const x=-river-5.72+seed(s*.331+i)*7.93,z=seed(i+s)*3;
     quad(p(x,-19.90,z),p(x+.29,-19.90,z+.042),p(x+.74,-19.90,z+.088),p(x+.48,-19.90,z+.068),0x97e9eb)
   }
   if(s%147===96)bridge(s)
 }
};
