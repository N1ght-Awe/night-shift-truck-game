  // 长线从郊外走到海港、山腹、老杉林与灯市。只调用道路本身的分段面片构造器。
  function nightItinerary(stops){
    const which=route%4,first=stops[0].s,last=stops[1].s;
    const far=s=>s>92&&s<end-71&&s!==bridgeStart&&layDistance(s)>46&&Math.abs(s-first+86)>17&&Math.abs(s-last+86)>17&&(!fork||s>fork.end+15);
    const lightFire=[0xffb551,0x73f4ef,0xf1d260,0xf1abff][which],stone=0x34425b,lip=0x5d6174,ink=0x252f44;
    // 独立的局部随机流，不改变道路的坑、街道、房屋。
    let state=(end*437+which*957)>>>0;
    const sample=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    function thread(p,a,b,width,c){
      const d=[0,width,0];
      const P=(v,n)=>p(v[0]+n*width*.36,v[1]+d[1]*n,v[2]);
      quad(P(a,-1),P(a,1),P(b,1),P(b,-1),c,1.08)
    }
    function lightArc(s,high,c,count){
      const {p,box,glow}=loc(s),w=which===1?3.99:5.96;
      for(const d of [-1,1]){
         box(d*w,(high+.22)*.5,0,.22,high+.44,.24,ink);box(d*w,high+.31,0,.35,.19,.35,lightFire)
      }
      let a=[-w,high,0];
      for(let j=0;j<count;j++){
        const k=(j+1)/count,v=[-w+w*2*k,high-.97*Math.sin(k*Math.PI),0];
        thread(p,a,v,.033,0x2c282d);
        if(j<count-1){
          box(v[0],v[1]-.23,0,.052,.431,.071,ink);
          box(v[0],v[1]-.51,0,.29,.405,.29,j%3?c:lightFire);
          box(v[0],v[1]-.796,0,.074,.17,.072,0xfa6831);
          glow(v[0],v[1]-.51,-.222,.98,1.04,j%2?0xffb744:c)
        }
        a=v
      }
    }
    if(which===0){
      // 风车坡与河港集箱堆场。
      for(let s=first+74;s<last-96;s+=74){
        if(!far(s))continue;
        let {p,box,glow}=loc(s);
        const x=(sample()>.45?1:-1)*(17+sample()*7),h=14+sample()*8;
        box(x,h/2+1,0,.69,h,.691,0xadb8ce);box(x,h,0,1.54,1.6,2.8,0xe6edef);
        for(let j=0;j<3;j++){
          const a=j*Math.PI*2/3+s*.015;
          const blade=(r,d)=>p(x+r*Math.cos(a)+d*Math.sin(a),h+r*Math.sin(a)-d*Math.cos(a),-1.48);
          quad(blade(.6,.31),blade(2.5,-.77),blade(8.1,-.12),blade(7.87,.17),0xdee5ff,1.08);
          quad(blade(6.26,.19),blade(6.26,-.32),blade(6.86,-.28),blade(6.86,.19),0xef6545,1.01)
        }
        box(x,h,-1.58,.81,.81,.49,0xe45e44);glow(x,h,-1.94,1.5,1.5,0xfc4430)
      }
      for(const d of [-1,1])for(let s=end-263;s<end-61;s+=19){
        if(!far(s))continue;
        const {box,glow}=loc(s),x=d*(13+sample()*6);
        for(let k=0;k<(s%4?2:3);k++){
          const c=[0xb14b39,0x1e737d,0xb88235,0x3f6786][Math.floor(sample()*4)];
          const y=.71+2.5*k;box(x,y,0,3.7,2.48,10.56,c);
          for(let m=0;m<9;m++)box(x-d*1.891,y,-4.27+m*1.03,.113,2.4,.19,ink);
          box(x,y+1.25,0,3.92,.1,10.64,lip)
        }
        glow(x-d*1.96,2.37,-5.41,2.3,1.3,0xffb961)
      }
    }
    if(which===1){
      // 老栈道从崖外经过，峡谷对面是蜂窝一样的山城窗灯。
      for(let s=98;s<end-86;s+=24){
        if(!far(s)||s%168>109)continue;
        const {box,glow}=loc(s),x=-36-sample()*6,y=-12+sample()*7;
        box(x,y-3,0,5.51,19,12.81,stone);
        for(let j=0;j<4;j++){
          box(x,y+3+j*2.6,0,5.88,.32,13.4,ink);
          for(let k=-2;k<=2;k++)if(sample()>.31){
             box(x+2.83,y+2+j*2.6,k*2.3,.144,1.13,1.44,j%2?0xffbe68:0x64babe);
             if(k===-2)glow(x+2.98,y+2+j*2.6,k*2.3-1.6,1.9,1.5,0xffb14d)
          }
        }
      }
      for(let s=first+66;s<first+174;s+=9){
        const {box}=loc(s);box(-10,-4,0,3.43,.48,9.79,0x6e4d44);
        box(-10,-9.48,0,.65,11,.69,ink);
        for(let d of [-1,1]){
           box(-10+d*1.62,-3.62,0,.141,1.61,.13,0x9c553e);
           box(-10+d*1.62,-2.9,0,.112,.115,9.85,0xd89a60)
        }
      }
    }
    if(which===2){
      // 林海中的横木桥与层层悬挂的晒木架。
      for(let s=114;s<end-68;s+=38)if(far(s)){
        const {box}=loc(s),d=sample()>.5?-1:1;
        for(let j=0;j<3;j++){
          const x=(11.2-j*.7)*d;for(let n=0;n<=j;n++){
            box(x-d*n*.67,.27+(2-j)*.58,0,.65,.593,6.1,0x855039);
            box(x-d*n*.67,.27+(2-j)*.58,-3.09,.56,.52,.117,0xd19d6c)
          }
        }
        for(let k=-1;k<=1;k+=2)box(d*10,.8,k*2.41,3.84,.11,.13,ink)
      }
      for(let s=first+88;s<last-115;s+=172)if(far(s)){
         const {box,glow}=loc(s);
         for(let i=-1;i<=1;i+=2){
           box(i*6.48,2.85,0,.62,5.79,.62,0x594739);
           for(let j=0;j<4;j++)box(i*6.48,5.98+j*.22,0,1.56+j*.45,.28,1.74+j*.46,0x7a513e);
           box(i*5.61,5.12,0,.33,.77,.33,0xffcd5f);glow(i*5.61,5.12,-.25,1.72,1.89,0xffac34)
         }
         box(0,6.8,0,18,.56,3.68,0x765243);box(0,7.3,0,18,.46,3.81,0x553529);
         for(let i=-8;i<=8;i++)box(i,7.89,-1.66,.14,.88,.14,0xbe7442);
         box(0,8.38,-1.66,18,.16,.17,0xc18245)
      }
    }
    if(which===3){
      // 漫天孔明灯和纸鸢。每一段的灯串随视距一同裁掉。
      for(let s=96;s<end-68;s+=19){
        if(!far(s))continue;
        const {p,box,glow}=loc(s);
        for(let i=0;i<3;i++){
           const x=(sample()-.5)*41,y=8+sample()*20,z=(sample()-.5)*16;
           const c=[0xffa335,0xfb7248,0xf5c57c,0xd587ac][Math.floor(sample()*4)];
           box(x,y,z,1.04,1.63,.98,c);box(x,y-.91,z,.72,.19,.63,0xffbe49);
           glow(x,y,z-.59,4.1,4.8,c)
        }
      }
      for(let s=123;s<end-83;s+=134)if(far(s))lightArc(s,7.12,0xdf5c41,13)
    }
    for(const stop of stops)if(!stop.cliff)lightArc(stop.s+34,7.6,lightFire,8)
  }

