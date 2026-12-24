  // 中途驿站。插入 createRoad 内，使用原线路的分段几何与光晕缓冲，不消耗路线随机数。
  // x 向右，d 沿行车方向。每次 loc 都会换批，所以每座完整建筑各取一次基准断面。
  function laybyBrush(stop,offset){
    const {p,box,glow,sign,wash}=loc(stop.s+offset);
    const {sin,cos,PI,hypot}=Math,tau=PI*2;
    const [paint,edge,bg]=({
      kiln:    [0xac3929,0xffad53,'#943322'],
      harbor:  [0x1b6181,0x78e3f2,'#18506d'],
      cliff:   [0xb43d27,0xffca4c,'#833a25'],
      bridge:  [0x9a3041,0xff9672,'#862e41'],
      springs: [0x42837f,0x82ffdb,'#136663'],
      cedar:   [0x24594b,0xc3e997,'#285d48'],
      kites:   [0xb33756,0xff90a1,'#8a2549'],
      stars:   [0x454e99,0xa6b6ff,'#393673']
    })[stop.theme];
    const ink=0x202a40,wood=0x704131,oak=0xab6c45,brass=0xc47c38,cream=0xffedaf,stone=0x566078;
    // 细杆用两个相交的截面；从侧面、正面都看得见，索线不另开 draw call。
    function rod(a,b,r,c){
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz);
      if(len<.00001)return;
      const d=hypot(dx,dz),u=d?[dz*r/d,0,-dx*r/d]:[r,0,0];
      const v=[dy*u[2]/len,(dz*u[0]-dx*u[2])/len,-dy*u[0]/len];
      for(const f of [u,v]){
        const q=(a,k)=>p(a[0]+k*f[0],a[1]+k*f[1],a[2]+k*f[2]);
        quad(q(a,-1),q(b,-1),q(b,1),q(a,1),c,f===u?1:.74)
      }
    }
    // 旋制的陶罐、窑顶、石池和观星台。每圈只写侧面，顶盖按需收口。
    function lathe(x,y,z,rings,n=9,aspect=1){
      const point=(r,k)=>p(x+cos(tau*k/n)*r[0],y+r[1],z+sin(tau*k/n)*r[0]*aspect);
      for(let i=1;i<rings.length;i++){
        const a=rings[i-1],b=rings[i];
        for(let k=0;k<n;k++){
          const f=.83+.24*cos(tau*(k+.5)/n+1.91);
          if(b[0]===0)tri(point(a,k),point(a,k+1),point(b,k),b[2],1.08);
          else quad(point(a,k),point(a,k+1),point(b,k+1),point(b,k),b[2],f)
        }
      }
    }
    function lamp(x,y,z,s=1,c=0xff692e){
      lathe(x,y,z,[[.17*s,-.32*s],[.263*s,-.2*s,c],[.263*s,.196*s,c],[.164*s,.307*s,c]],7);
      for(const f of [-1,1])box(x,y+f*.302*s,z,.31*s,.084*s,.294*s,brass);
      rod([x,y-.3*s,z],[x,y-.572*s,z],.034*s,edge);
      glow(x,y,z-.252*s,2.07*s,2.21*s,c);wash(x-.262*s,y,z,1.98*s,2.14*s,c)
    }
    function jar(x,y,z,s,c){
      const ring=[[.34,0],[.42,.08,oak],[.626,.67,c],[.599,.929,c],[.27,1.232,c],[.275,1.39,cream],[.336,1.453,c],[.331,1.53,c],[0,1.55,ink]];
      lathe(x,y,z,ring.map(([w,h,t])=>[w*s,h*s,t]),9);
      lathe(x,y,z,[[.629*s,.691*s],[.622*s,.752*s,cream]],9)
    }
    function pineTree(x,y,z,s){
      box(x,y+s*.93,z,.26*s,s*1.9,.26*s,wood);
      for(let j=0;j<3;j++){
        const k=1-.192*j;
        lathe(x,y+s*(1.16+j*1.377),z,[[1.649*s*k,0],[.029*s,3.14*s*k,[0x1a4547,0x24605e,0x367263][j]]],7)
      }
    }
    function water(x,z,w,l){
      box(x,.146,z,w,.074,l,0x19516a);
      for(let j=0;j<13;j++){
        const ax=x+sin(j*17.37)*w*.387,d=z+cos(j*.6)*l*.443;
        tri(p(ax,.19,d),p(ax+.067,.19,d-.329),p(ax+.106,.19,d+.449),j%3?0x387a86:0xfc9e57,.75)
      }
    }
    function kite(x,y,z,s,c,k){
      const top=p(x,y+1.842*s,z),mid=p(x,y,z-.342*s),bottom=p(x,y-2.07*s,z);
      for(const f of [-1,1]){
        const wing=p(x+f*1.723*s,y+.447*s,z+.13*s*f);
        tri(top,wing,mid,c,f<0?1.19:.89);tri(bottom,wing,mid,f>0?cream:edge);
        tri(wing,p(x+.663*f*s,y+.734*s,z-.2*s),p(x+.692*f*s,y+.204*s,z-.223*s),ink);
        let a=[x,y-2.07*s,z];
        for(let j=1;j<=7;j++){
          const b=[x+f*(.13*j+.284*sin(k+j))*s,y-(2.07+j*.33)*s,z+.197*s*j];
          rod(a,b,.037*s,j%2?c:cream);a=b
        }
      }
      rod([x,y-2.07*s,z],[x,y+1.842*s,z],.035*s,cream);
      glow(x,y,z-.36*s,s*3.49,s*3.49,c)
    }
    function star(x,y,z,s,c){
      const at=k=>{const r=s*(k%2?.45:1);return p(x+r*sin(k*PI/5),y+r*cos(k*PI/5),z)};
      for(let i=0;i<10;i++)tri(at(i),at(i+1),p(x,y,z-s*.33),c,i%2?.67:1.1);
      glow(x,y,z-s*.22,4.89*s,4.89*s,c)
    }
    function pod(x,y,z,c){
      box(x,y,z,1.94,1.736,1.573,c);
      box(x,y+.181,z,1.997,.787,1.626,0x152c48);
      for(const f of [-1,1]){
        box(x+f*.439,y+.213,z-.829,.731,.533,.03,f>0?0xffb964:cream);
        box(x-1.011,y+.213,z+.342*f,.041,.533,.563,0xffbb6c);
        box(x+f*.975,y+.164,z-.812,.092,.838,.067,c)
      }
      box(x,y+.896,z,2.107,.158,1.68,ink);box(x,y-.791,z,1.952,.097,1.589,edge);
      rod([x,y+.947,z],[x+.091,y+1.71,z],.083,stone);box(x,y+1.703,z,.69,.197,.33,brass);
      glow(x,y+.22,z-.869,2.96,2.38,0xaf652c)
    }
    function steam(x,y,z,s){
      // 弯曲薄雾和水面倒光。
      for(let i=0;i<3;i++){
        for(let j=0;j<7;j++){
          const at=(k,b)=>p(x+s*((i-1)*.62+.193*sin(k*.91+i)+b*.046),y+.312*s*k,z+i*.155);
          quad(at(j,-1),at(j,1),at(j+1,1),at(j+1,-1),0xb4eadd,.84-.089*j)
        }
      }
      glow(x,y+s,z,3.84*s,4.629*s,0x638897);wash(x-.17,y+1.23*s,z,3.1*s,4.14*s,0x638897)
    }
    return {p,box,glow,wash,sign,paint,edge,bg,ink,wood,oak,brass,cream,stone,rod,lathe,lamp,jar,pineTree,water,kite,star,pod,steam}
  }
  function laybyVillage(stop){
    const s=stop.s,shoulder=stop.cliff?3.76:5.035,left=stop.cliff?-3.12:-4.29,right=stop.cliff?3.318:4.284;
    const {edge,paint}=laybyBrush(stop,0);
    // 外沿跟随路的曲率，崖路保留左边的落差。对侧没有墙和挡车杆。
    for(let j=-23;j<23;j+=2){
      ribbon(s+j,s+j+2,shoulder,14.98,.094,0x404659);
      ribbon(s+j,s+j+2,shoulder,shoulder+.284,.103,j%4===-1||j%4===3?0x283248:edge);
      ribbon(s+j,s+j+2,shoulder+.42,shoulder+3.136,.106,j%4===-1||j%4===3?0x605a60:0x65606a);
      ribbon(s+j,s+j+2,14.54,14.81,.108,0x826252)
    }
    // 20 米停车带从路中也能进入，起止边界各画两道彩线和方块反光标。
    const span=right-left;
    for(const side of [-1,1]){
      const t=s+side*10;
      ribbon(t-.127,t+.127,left,right,.047,edge);
      ribbon(t-.091-.479*side,t+.091-.479*side,left,right,.046,0xffd17a);
      for(let j=0;j<10;j++){
        const x=left+j*span*.1;
        ribbon(t+.75*(-side)-.117,t+.75*(-side)+.117,x+.11,x+span*.077,.048,j%2?edge:0xf9e2a9)
      }
      for(let j=-9;j<9;j+=2){
        const x=side>0?right:left;
        ribbon(s+j,s+j+1.6,x-.072,x+.072,.051,edge)
      }
    }
    for(let d=-15;d<-10;d+=2){
      const {p}=loc(s+d);
      for(const f of [-1,1]){
        const x=.98+f*1.18;
        quad(p(.98,.046,.72),p(x,.046,-.104),p(x,.046,-.383),p(.98,.046,.441),edge,.89)
      }
    }
    for(const d of [-9.945,0,9.945]){
      const {box,glow}=loc(s+d),x=shoulder+.281;
      box(x,.503,0,.242,.985,.239,0x263247);
      box(x,.973,0,.289,.203,.296,edge);
      box(x,.604,0,.254,.103,.247,0xffefa8);
      glow(x,.91,-.161,1.843,1.9,edge);glow(x-.443,.127,0,4.9,5.9,0xc87938,true)
    }
    for(const advance of [true,false]){
      const d=advance?-25:8.92;
      const {box,sign,rod,glow,bg,ink,cream}=laybyBrush(stop,d);
      const x=shoulder+.638,b=advance?x-1.71:1.291,y=advance?4.02:4.84,w=advance?5.383:6.32,h=advance?1.151:1.246;
      box(x,y*.5,0,.195,y+.34,.21,ink);
      box(x,.644,0,.382,1.29,.366,0x4a5368);
      for(let j=0;j<3;j++)box(x,.667+j*.224,0,.392,.086,.382,edge);
      box((x+b)*.5,y+.144,0,Math.abs(x-b)+.356,.251,.187,ink);
      rod([x,y-1.419,0],[x-1.697,y-.179,0],.093,0x6a7386);
      box(b,y,-.127,w+.194,h+.157,.198,ink);
      box(b,y+h*.5+.097,-.138,w+.271,.056,.247,edge);
      sign(b,y,-.239,w,h,advance?'P  '+stop.name+'  25 m':'彩线内停车按 Enter',advance?bg:'#064f52','#ffefbd');
      for(const f of [-1,1]){
        const u=b+f*w*.417;
        box(u,y+h*.5+.19,-.284,.36,.117,.175,cream);
        glow(u,y+h*.5+.191,-.412,1.412,1.62,edge)
      }
      if(!advance)glow(1.23,.063,0,8.816,6.668,0x7b522d,true)
    }
    // 移动视角下先经过卸货筐，再看到临街的敞篷档口。招牌朝道路中线。
    {
      const {box,sign,glow,wash,rod,p,lamp,jar,bg,ink,oak,wood,brass,cream}=laybyBrush(stop,.65);
      const x=shoulder+1.201;
      const arcade=[1,4,6,7].includes(stop.id),roof=[0xa64233,0x244f65,0x455979,0x702535,0x216e73,0x344e44,0x913965,0x35467f][stop.id];
      box(x+1.61,.229,0,4.41,.314,8.151,0x514451);
      box(x+1.61,.411,0,4.432,.091,8.165,oak);
      box(x+3.413,1.828,0,.109,2.781,7.156,wood);
      for(let j=-3;j<=3;j++){
        box(x+3.32,2.212,j,.113,1.581,.874,j%3?0xffb767:0xee7d43);
        box(x+3.245,2.21,j,.073,.044,.878,wood)
      }
      for(const h of [1.394,2.842])box(x+3.201,h,0,.164,.104,7.24,ink);
      for(const f of [-1,1]){
        for(const a of [x,x+3.39]){
          box(a,1.96,3.615*f,.204,3.53,.204,paint);
          box(a,.627,3.615*f,.287,.439,.277,ink);
          box(a,3.262,3.615*f,.285,.184,.285,brass);
          rod([a,2.843,f*3.615],[a,3.66,f*2.812],.073,oak)
        }
        if(!arcade){
        const e=x+1.627+2.677*f;
        quad(p(x+1.627,4.975,-4.081),p(e,3.759,-4.348),p(e,3.759,4.348),p(x+1.627,4.975,4.081),roof);
        for(let j=-5;j<=5;j++)rod([x+1.627,4.996,.787*j],[e,3.815,.843*j],.042,0x46546e);
        box(e,3.719,0,.164,.192,8.819,paint);box(e-.012,3.594,0,.18,.052,8.819,edge);
        rod([x+1.627,4.946,f*4.081],[x-1.056,3.77,f*4.348],.099,brass);
        rod([x+1.627,4.946,f*4.081],[x+4.284,3.77,f*4.348],.099,brass);
        }else{
          box(x+1.615,3.355,3.616*f,4.242,.235,.211,paint);
          rod([x-.495,3.69,f*3.257],[x,3.365,f*3.615],.061,wood)
        }
        rod([x-.495,3.696,f*3.257],[x-.495,3.238,f*3.257],.034,brass);
        lamp(x-.495,2.89,f*3.257,1.145,f>0?edge:0xff6328);
        box(x+1.601,3.014,f*3.628,2.97,.429,.096,paint);
        box(x+1.6,2.791,f*3.628,2.987,.063,.103,cream);
        for(let j=0;j<5;j++)box(x+.346+j*.617,3.027,f*3.628,.025,.422,.113,brass)
      }
      if(!arcade){
       box(x+1.627,4.989,0,.229,.182,8.57,ink);
       box(x+1.627,5.102,0,.154,.047,8.65,brass);
      }else arcadeRoof(stop,x);
      box(x-.481,3.149,0,.139,1.235,5.377,wood);
      box(x-.558,3.149,0,.057,1.133,5.204,brass);
      sign(x-.598,3.149,0,5.066,1.037,stop.name+' · '+stop.offer,bg,'#ffedac',-PI/2);
      // 前排留给可抓取的商品，后排陈列陶罐与包裹。台面和售价条对齐。
      box(x+.532,.718,0,1.018,.641,6.676,paint);
      box(x+.485,1.024,0,1.211,.122,6.819,oak);
      box(x-.085,.959,0,.078,.058,6.803,brass);
      box(x-.048,.508,0,.111,.072,6.723,ink);
      for(let j=-5;j<=5;j++)box(x-.019,.756,j*.602,.071,.474,.028,brass);
      for(const y of [1.151,2.016]){
         box(x+2.833,y,0,1.08,.082,6.961,wood);
         box(x+2.313,y,0,.084,.091,6.934,brass);
         for(let j=-4;j<=4;j++){
           if((j+stop.id+(y>2?1:0))%3===0)jar(x+2.66,y+.043,j*.721,.467,j%2?0x368083:0xf5c772);
           else{
             box(x+2.691,y+.307,j*.716,.585,.515,.637,j%2?0xae6535:0xdba35b);
             box(x+2.697,y+.307,j*.716,.625,.57,.097,j%3?edge:cream);
             box(x+2.377,y+.352,j*.716+.172,.058,.148,.181,cream)
           }
         }
      }
      glow(x+.737,2.093,-3.875,4.94,3.53,0xbd692c);
      wash(x-.299,2.119,0,8.956,3.219,0xb65e24);
      glow(x-.513,.138,0,7.447,11.128,0xd2793a,true)
    }
    laybyScene(stop);arrivalCart(stop,shoulder);
  }
  function laybyScene(stop){
    const {p,box,glow,wash,rod,lathe,lamp,jar,pineTree,water,kite,star,pod,steam,ink,wood,oak,brass,cream,stone,paint,edge}=laybyBrush(stop,13.31);
    if(stop.theme==='kiln'){
      // 红窑坡。砖箍收腰的柴窑，炉门以斜角向来车敞开。
      const x=10.841;
      lathe(x,.12,0,[[3.34,0],[3.262,.48,0x693e38],[3.052,2.811,0x923e2c],[2.719,3.441,0xba5636],[2.034,4.278,0x91412c],
        [1.236,4.804,0x673931],[.714,4.871,0x8e4031],[.613,7.42,0x9b472e],[.782,7.441,0x50313a],[.808,7.735,0x673431],[0,7.74,ink]],12);
      for(const [r,y] of [[3.214,1.291],[3.138,2.238],[2.78,3.494],[.689,6.107],[.661,7.016]])
        lathe(x,y,0,[[r,0],[r,.122,0x462b33]],12);
      const at=(i,r,d)=>p(x-.613*d+.79*r*cos(i*PI/10),.327+2.35*r/1.7*sin(i*PI/10),-.79*d-.613*r*cos(i*PI/10));
      for(let j=0;j<10;j++){
        quad(at(j,2.018,3.322),at(j+1,2.018,3.322),at(j+1,1.564,3.377),at(j,1.564,3.377),j%2?0xa46443:0x7a4232);
        tri(at(j,1.564,3.377),at(j+1,1.564,3.377),p(x-2.131,.326,-2.762),0xff7f20,.78+.37*sin(j*1.91));
        tri(at(j,1.141,3.51),at(j+1,1.141,3.51),p(x-2.23,.32,-2.884),0xffdf50)
      }
      for(const y of [.659,1.135])box(8.451,y,-2.943,2.414,.128,.214,0x752e23);
      glow(8.341,1.193,-3.056,7.971,6.293,0xff6b13);wash(7.643,1.194,-2.631,4.971,5.238,0xff9617);
      glow(7.86,.146,-3.63,8.375,7.314,0xe66217,true);
      jar(7.453,.13,2.24,1.106,0x2973ab);jar(8.052,.131,3.513,.961,0xeed495);
      for(let j=0;j<8;j++)glow(x-.41*sin(j),7.735+j*.348,-.227,1.644+sin(j),1.636,j<3?0x97502b:0x35374c)
    }else if(stop.theme==='harbor'){
      // 烟波渡。青石驳岸和系在桩上的双层渡船，朝车道的一面有舷窗。
      water(10.632,0,8.195,13.049);
      for(const d of [-5.82,5.82]){
        box(7.785,.479,d,3.389,.638,.973,oak);
        for(const x of [6.54,9.097]){
          box(x,.746,d,.291,1.466,.296,wood);box(x,1.322,d,.392,.244,.391,cream)
        }
      }
      const hull=[[-5.144,.083],[-3.724,1.492],[-2.311,1.954],[2.911,1.959],[4.392,1.621]];
      for(const side of [-1,1]){
        const at=(j,k)=>{const [d,r]=hull[j];return p(10.703+r*side*k,.196+(k-.624)*3.403,d*k)};
        for(let j=0;j<4;j++){
          quad(at(j,.624),at(j+1,.624),at(j+1,.937),at(j,.937),0x1e4360);
          quad(at(j,.937),at(j+1,.937),at(j+1,1),at(j,1),0xf0c573);
          quad(at(j,1),at(j+1,1),p(10.703,1.476,hull[j+1][0]),p(10.703,1.476,hull[j][0]),oak)
        }
      }
      box(10.677,2.261,.675,3.279,1.629,4.771,paint);
      for(let j=-1;j<=1;j++)box(10.675+j*.958,2.473,-1.729,.752,.699,.052,cream);
      for(let j=-1;j<=2;j++)box(9.023,2.473,.164+j*1.087,.06,.699,.864,0xffbd6f);
      box(10.674,3.155,.664,3.922,.211,5.344,0x9e3526);
      box(10.674,3.303,.664,3.848,.091,5.211,cream);
      lathe(11.516,3.291,.637,[[.426,0],[.426,1.831,ink],[.43,2.093,0xdf4e33],[0,2.098,ink]],8);
      box(10.653,4.022,-1.981,.116,5.217,.118,wood);
      tri(p(10.658,6.571,-1.974),p(12.612,6.32,-1.899),p(10.656,5.763,-1.978),0xff552b);
      for(const x of [9.087,12.543])rod([10.644,6.112,-2],[x,3.376,-1.615],.028,cream);
      lamp(10.68,5.047,-2.031,.809,edge);
      rod([6.55,1.233,-5.82],[10.698,1.528,-5.131],.045,0xffcc83);
      wash(8.775,2.35,.582,7.673,3.332,0xba7228);glow(10.626,2.381,-1.862,6.262,3.885,0xca8130)
    }else if(stop.theme==='cliff'){
      // 云索关。一个低位检修架，一对高低错开的轿厢和上行缆索。
      for(const side of [-1,1]){
        const x=8.994+side*2.073;
        box(x,.695,2.874,.939,1.257,1.139,stone);
        rod([x,.784,2.874],[8.994+side*1.057,8.342,2.874],.208,0x618098);
        rod([x,1.342,2.874],[8.994-side*1.09,6.141,2.874],.078,0x4a6078);
        box(8.994+side*1.057,8.65,2.874,.509,.251,.652,edge)
      }
      box(8.994,8.289,2.874,5.818,.425,.609,paint);
      for(const f of [-1,1]){
        const x=8.994+f*1.366;
        rod([x-1.109,6.214,-7],[x,8.616,2.874],.042,ink);
        rod([x,8.616,2.874],[x+3.77,12.454,11.944],.046,ink);
        glow(x,8.653,2.492,2.326,2.326,edge);
        box(x,8.577,2.874,.642,.269,.591,ink)
      }
      pod(6.901,5.414,-3.312,0xd94b2c);pod(11.364,8.019,5.446,0x166986);
      pineTree(13.111,.129,.575,.944);pineTree(12.217,.129,-3.711,.688)
    }else if(stop.theme==='bridge'){
      // 绳桥头。两座朱漆门楼之间，木板路与绳索都向溪心下垂。
      water(10.46,0,7.989,11.758);
      for(const x of [6.566,13.588]){
        box(x,.625,0,1.79,.976,4.71,stone);
        for(const f of [-1,1]){
          box(x,3.583,1.498*f,.316,5.21,.324,paint);
          box(x,5.911,1.498*f,.429,.157,.388,edge);
          lamp(x,5.414,1.498*f-.246,.658,0xff6b34)
        }
        box(x,6.166,0,.766,.26,4.463,ink);
        box(x,6.343,0,.509,.131,4.167,brass);
        box(x,5.553,0,.373,.212,3.659,paint)
      }
      const sag=j=>sin(j*PI/16),x=j=>6.566+7.022*j/16;
      for(let j=0;j<16;j++){
        box(x(j+.5),1.725-.484*sag(j+.5),0,.416,.126,3.199,j%2?oak:wood);
        for(const f of [-1,1]){
          const at=(k,y,dip)=>[x(k),y-dip*sag(k),f*1.47];
          rod(at(j,5.839,1.879),at(j+1,5.839,1.879),.059,cream);
          rod(at(j,2.772,.484),at(j+1,2.772,.484),.043,wood);
          if(j%2===0)rod(at(j,1.631,.484),at(j,5.839,1.879),.031,brass)
        }
      }
      glow(10.362,.199,0,6.56,9.717,0xd26023,true)
    }else if(stop.theme==='springs'){
      // 白雾泉。错台石池和弯曲的热气，温泉的水从竹管口落下。
      for(const [x,d,r,h] of [[11.381,1.719,2.976,1.142],[9.167,-2.603,2.453,.49]]){
        lathe(x,.13,d,[[r*.924,0],[r,h,stone],[r*.867,h+.128,0x92a5a2],[0,h+.118,0x289faa]],11,.787);
        steam(x,h+.197,d,.959);glow(x,h+.292,d,r*2,r*1.39,0x78dacb,true);
        for(let j=0;j<7;j++)box(x+cos(j*.898)*r*.945,h+.194,d+sin(j*.898)*r*.741,.583,.293+.072*sin(j),.567,0x66717e)
      }
      for(let j=0;j<5;j++){
        const x=12.312+.42*j,h=3.594+sin(j*1.651)*1.343;
        box(x,h*.5,4.921,.144,h,.143,0x69936a);
        for(let m=0;m<h;m+=1.03)box(x,m+.162,4.921,.173,.092,.173,0x9da35c)
      }
      rod([13.445,2.875,4.829],[11.635,2.55,2.081],.149,0xbba353);
      rod([11.614,2.536,2.055],[11.293,1.337,1.817],.055,0x90e8dc);
      for(const f of [-1,1]){
        box(7.376,1.614,1.435+f*1.089,.103,3.074,.117,wood);
        box(7.376,2.647,1.435+f*.508,.056,.956,.973,paint);
        box(7.376,2.283,1.435+f*.508,.079,.067,.993,cream)
      }
      box(7.376,3.173,1.435,.144,.121,2.913,brass);lamp(7.133,2.638,.133,.688,edge)
    }else if(stop.theme==='cedar'){
      // 老杉坞。水轮正对进站的车窗，抬高的木渠伸到轮边。
      water(10.332,.029,7.74,6.437);pineTree(13.278,.108,3.728,1.617);pineTree(7.961,.097,4.631,1.137);
      const x=9.911,y=3.359;
      for(const f of [-1,1]){
        const at=(j,r)=>[x+r*cos(j*PI/8),y+r*sin(j*PI/8),f*.641];
        for(let j=0;j<16;j++){
          rod(at(j,2.948),at(j+1,2.948),.172,oak);
          rod(at(j,.772),at(j+1,.772),.082,brass);
          if(j%2===0)rod(at(j,.227),at(j,2.988),.104,wood);
          if(f>0){
            const a=at(j,2.997),b=at(j,3.34);
            quad(p(...a),p(...b),p(b[0],b[1],-.69),p(a[0],a[1],-.69),oak)
          }
        }
        for(const side of [-1,1])rod([x+side*1.276,.314,f*.947],[x,y,f*.947],.148,wood)
      }
      box(x,y,0,.576,.577,2.342,brass);
      box(13.474,5.17,0,2.964,.476,1.255,wood);box(13.435,5.414,0,2.919,.053,1.072,0x49b3b5);
      for(const f of [-1,1])rod([12.063,5.229,.356*f],[12.874,.243,.506*f],.084,0x89d2c5);
      lamp(13.769,4.547,-.499,.802)
    }else if(stop.theme==='kites'){
      // 风筝坪。沿线逐步抬高的风筝尾，场地中央留出起飞空地。
      for(let j=0;j<3;j++){
        const x=[7.989,11.803,9.78][j],y=[5.954,8.876,12.558][j],d=[-4.723,.147,5.925][j];
        const start=[7.632+1.606*j,.813,d+1.732],end=[x,y,d];
        box(start[0],.547,start[2],.211,1.01,.217,wood);
        rod(start,end,.017,0xb6997b);kite(x,y,d,[.891,1.323,1.124][j],[0xe23327,0x18adb4,0xffc746][j],j*1.371)
      }
      for(let j=0;j<6;j++){
        const x=6.477+j*1.377;
        box(x,1.82,4.349,.093,3.469,.092,wood);
        tri(p(x,3.532,4.348),p(x+1.061,3.217,4.271),p(x,2.865,4.32),j%2?paint:cream)
      }
    }else if(stop.theme==='stars'){
      // 星落台。搪瓷蓝白圆顶，拼接缝让出望远镜的观测口。
      const x=10.631;
      lathe(x,.122,0,[[3.277,0],[3.284,.483,stone],[3.079,3.573,0xb2bcd1],[3.345,3.723,paint],[3.345,4.041,ink],[0,4.05,0x475987]],16);
      for(let j=0;j<11;j++){
        const a=j*PI/11;
        box(x-3.138*cos(a),2.669,-3.138*sin(a),.342,.632,.333,cream)
      }
      for(let j=0;j<16;j++)if(j!==9&&j!==10&&j!==11){
        const dome=(a,b)=>p(x+3.187*cos(b*PI/10)*cos(a*PI/8),4.163+3.187*sin(b*PI/10),3.187*cos(b*PI/10)*sin(a*PI/8));
        for(let k=0;k<5;k++)quad(dome(j,k),dome(j+1,k),dome(j+1,k+1),dome(j,k+1),k===0?edge:0x9dadcc,.68+.14*sin(j*PI/4)+.084*k)
      }
      // 三个镜筒段沿斜轴共用圆截面。
      const rim=(t,r,j)=>{const a=j*PI/5,u=r*cos(a),v=r*sin(a);return p(x-.589*t+.751*u+.282*v,4.392+.512*t+.86*v,-.623*t-.657*u+.401*v)};
      for(const [a,b,r,c] of [[0,2.97,.736,paint],[2.96,4.977,.588,0xf6daac],[4.969,5.242,.657,brass],[5.23,5.661,.706,ink]]){
        for(let j=0;j<10;j++){
          quad(rim(a,r,j),rim(a,r,j+1),rim(b,r,j+1),rim(b,r,j),c,.81+.194*cos(j*PI/5));
          if(b>5.6)tri(rim(b,r,j),rim(b,r,j+1),rim(b+.017,0,j),0x73ccff)
        }
      }
      glow(7.235,7.291,-3.644,3.222,3.222,0x5fbdff);
      for(const [a,b,c] of [[6.418,4.563,.37],[11.772,8.71,.62],[13.568,7.649,.386]])star(a,b,-1.039,c,cream)
    }
  }
  function laybyLandmark(stop){
    // 只给下一站一个可远认的剪影。远离路肩，无引导浮窗，不设额外停车区。
    const {p,rod,box,lathe,jar,kite,star,pod,glow,steam,pineTree,ink,oak,paint,stone,cream,edge}=laybyBrush(stop,-86);
    const x=stop.cliff?-10.112:-8.947,foot=stop.cliff?-19.98:-4.83;
    if(stop.theme!=='kites'&&stop.theme!=='stars'){
      lathe(x,0,0,[[2.094,foot],[1.434,1.789,stone],[1.479,2.074,paint],[0,2.081,0x7e818a]],7)
    }
    switch(stop.theme){
      case 'kiln':
        jar(x,2.082,0,2.668,0x27759b);glow(x,4.405,-1.769,4.25,4.25,0x815534);
        break;
      case 'harbor':
        lathe(x,2.072,0,[[1.072,0],[.93,2.223,cream],[.889,3.973,0xc14731],[.749,5.585,cream],
          [1.147,5.861,ink],[.739,6.031,ink],[.733,7.131,0xffe276],[1.037,7.228,paint],[0,8.013,paint]],9);
        glow(x,8.629,-.778,8.271,8.271,0xffc359);
        break;
      case 'cliff':
        for(const f of [-1,1])rod([x+f*1.13,2.087,0],[x+f*.392,8.383,0],.176,stone);
        rod([x-5.066,9.682,5.043],[x+2.637,7.753,-4.238],.048,ink);
        box(x,8.39,0,3.626,.273,.347,paint);pod(x+1.456,6.357,-2.806,paint);
        break;
      case 'bridge':
        for(const f of [-1,1]){
          box(x+f*1.067,4.801,0,.33,5.52,.436,paint);
          box(x+f*1.067,6.848,0,.43,.123,.472,edge);
          rod([x+f*1.067,6.982,0],[x,4.169,-6.446],.041,cream);
          rod([x+f*1.067,6.982,0],[x,4.169,6.446],.041,cream)
        }
        box(x,7.288,0,3.281,.399,.663,ink);box(x,6.438,0,2.804,.153,.438,edge);
        box(x,3.679,0,2.391,.184,13.142,oak);glow(x,6.508,-.266,4.294,3.638,0xcd5040);
        break;
      case 'springs':
        lathe(x,2.1,0,[[1.492,0],[1.77,.873,0x627a81],[0,.887,0x35a5af]],9);
        steam(x,3.046,-.583,2.151);glow(x,3.105,-1.537,3.72,2.378,0x56e4da);
        break;
      case 'cedar':
        pineTree(x,2.07,0,1.662);pineTree(x-.863,1.843,-.936,.872);
        for(let j=0;j<7;j++){
          const a=j*1.77;glow(x+sin(a)*1.33,4.352+j*.637,-1.137-.381*cos(a),.929,1.167,0xffbc50)
        }
        break;
      case 'kites':
        kite(x,9.482,.313,1.531,paint,.623);
        rod([x-1.015,foot,2.11],[x,9.482,.313],.023,cream);
        break;
      case 'stars':{
        const cluster=[[x-2.991,8.983,2.753],[x-1.72,7.873,1.119],[x,8.278,.122],[x+.961,6.211,-1.926],[x+2.093,6.837,-2.903]];
        for(let j=0;j<cluster.length;j++){
          if(j)rod(cluster[j-1],cluster[j],.035,edge);
          star(...cluster[j],j===2?.96:.442,j===2?cream:edge)
        }
        break
      }
    }
  }

  // 敞篷档口用布棚、温泉竹帘或天文台的铜肋圆拱，来车方向先看到带灯的竖幌。
  function arcadeRoof(stop,x){
    const {p,rod,box,glow,lathe,star,lamp,cream,edge,paint,ink,wood,brass}=laybyBrush(stop,.65);
    const k=stop.id,curved=k===7||k===4,w=2.717,center=x+1.617;
    const at=(a,z)=>[center+w*Math.sin(a*1.571),3.65+(curved?1.55:1.866)*Math.cos(1.571*a)+(k===6?.83*Math.abs(z/4.2):0),z];
    const primary=[0,0x277fa0,0,0,0x226760,0,0xbf375e,0x4c5cad][k];
    const stripe=[0,0xf2dfaf,0,0,0x51967e,0,0xf4a045,0x34427c][k];
    for(let i=0;i<11;i++){
      const a=-4.35+i*.79,b=a+.793,shade=i%2?primary:stripe;
      for(let j=-5;j<5;j++){
        const u=at(j/5,a),v=at(j/5,b),h=at((j+1)/5,a),l=at((j+1)/5,b);
        quad(p(...u),p(...v),p(...l),p(...h),shade,.8+.18*Math.cos(j*.477));
        if(k===7||i%2===0||i===10)rod(u,h,k===7?.046:.034,k===7?brass:ink)
      }
      const e=at(-1,a),q=at(-1,b);
      quad(p(...e),p(...q),p(q[0],q[1]-.239,b),p(e[0],e[1]-.239,a),shade);
      tri(p(e[0],e[1]-.238,a),p(q[0],q[1]-.238,b),p(e[0]-.06,(e[1]+q[1])*.5-.398,a+.396),shade);
      if(k===7&&i%2===1)star(e[0]-.09,e[1]-.26,b,.184,cream);
      else if(i%2===0){
         box(e[0]-.04,e[1]-.121,a,.119,.087,.093,cream);
         glow(e[0],e[1]-.1,a-.063,.667,.71,edge)
      }
    }
    for(const f of [-1,1]){
      const d=4.29*f;
      box(x+1.617,3.621,d,5.64,.17,.185,paint);
      for(let j=-5;j<5;j++)rod(at(j/5,d),at((j+1)/5,d),.076,k===7?brass:wood);
      for(let j=-4;j<=4;j++){
        const v=at(j/5,d);
        if(k===4||k===7)rod([v[0],3.645,d],v,k===4?.14:.041,k===4?0xb18750:edge)
      }
      if(k===7)star(x+1.618,4.366,d-.122,.51,cream);
      if(k===1)lamp(center,4.578,d,.79,0xff9647)
    }
    if(k===7){
       lathe(center,5.156,0,[[1.33,0],[1.069,.459,paint],[.822,.85,0x87aeec],[.173,1.17,cream],[0,1.26,brass]],12);
       star(center,6.797,0,.6,cream);
    }
  }
  function arrivalCart(stop,shoulder){
    const {p,rod,box,lathe,glow,lamp,jar,kite,star,steam,pod,sign,oak,ink,brass,cream,wood,paint,edge,bg}=laybyBrush(stop,-7.943);
    const x=shoulder+2.793,k=stop.id;
    const face=x+.704;
    function hoop(u,y,d,r,thickness,col,col2){
      const rim=(a,h)=>p(u+Math.cos(a*Math.PI/8)*h,y+Math.sin(a*Math.PI/8)*h,d);
      for(let j=0;j<16;j++)quad(rim(j,r),rim(j+1,r),rim(j+1,r-thickness),rim(j,r-thickness),j%4<2?col:col2)
    }
    // 各站自己的路侧引导。招牌在货摊手臂范围外，给右侧留出投递位置。
    if(k!==2&&k!==3){
      const z=-1.896,v=x+2.36;
      box(v,2.854,z,.169,5.76,.159,ink);box(v,.736,z,.531,1.16,.529,paint);
      box(v-1.13,5.62,z,2.82,.144,.164,brass);
      for(const f of [-1,1])rod([v-1.14+f*.955,5.623,z],[v-1.14+f*.955,5.123,z],.03,ink);
      box(v-1.14,4.524,z,2.672,1.273,.138,ink);
      box(v-1.14,5.132,z-.12,2.78,.064,.155,edge);
      sign(v-1.14,4.52,z-.083,2.587,1.123,stop.name,bg,'#ffefb0');
      lamp(v-2.369,3.253,z-.121,1.353,edge)
    }
    if(k===0){
      // 大口窑与上釉工作架。
      for(let j=0;j<4;j++){
        const a=j*1.5;
        jar(x+Math.cos(a)*1.41,.14,Math.sin(a)*1.49,.61+.087*j,[0x367093,0xd35f38,0xf3d18c,0x3e937c][j])
      }
      lathe(x,0,0,[[1.36,.12],[1.275,.469,wood],[1.241,2.025,0x973727],[.899,2.674,0xb8583e],[.492,2.958,0x983023],[.46,4.02,0x5a3232],[0,4.05,ink]],10);
      for(let j=0;j<3;j++)box(x-.25,1.523-j*.32,-1.225,1.037+j*.14,.358,.094,j===1?0xffeb79:0xff912b);
      glow(x-.11,1.249,-1.346,3.858,3.96,0xff911f);
      for(let j=0;j<4;j++)glow(x-.163*j,4.11+j*.87,0,2+j*.5,1.94,0x744835)
    }
    if(k===1){
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.944,h=1.392+.461*i;
        lathe(u,.112,.085,[[.555,0],[.595,.16,ink],[.515,h,oak],[.542,h+.147,cream],[0,h+.157,wood]],9)
      }
      hoop(x-.264,1.386,-.525,1.016,.342,0xf15231,cream);
      for(let i=0;i<5;i++){
         let a=x+.356*i-.6,b=2.149+.168*i;
         tri(p(a,b,-.15),p(a+.611,b+.327,.24),p(a+.451,b-.117,-.57),i%2?0xfaa944:0x9aded8)
      }
      rod([face+1,.164,.71],[face+1,5.986,.71],.094,wood);
      tri(p(face+1,5.924,.71),p(x-1.435,3.027,.515),p(face+.911,3.084,.705),cream);
      tri(p(face+1,5.413,.723),p(face+2.911,3.148,.816),p(face+1.15,3.14,.781),0xf05d2c)
    }
    if(k===2){
      const u=x-.332;
      for(const f of [-1,1]){
         rod([u+f*1.543,.134,0],[u+f*.673,7.754,0],.187,0x54698a);
         rod([u+f*1.1,2.658,0],[u-f*.927,5.184,0],.071,edge);
      }
      box(u,7.751,0,4.567,.467,.613,paint);
      for(let f of [-1,1]){
        const a=u+f*1.526;
        rod([a,8.053,.146],[a-25,6.321,-6.682],.062,ink);
        rod([a,8.053,.146],[a+6,10.412,8.889],.053,ink);
        box(a,8.026,.02,.427,.311,.437,brass);
        glow(a,8,-.28,2.411,2.42,edge)
      }
      pod(u-4.247,6.082,-.616,0xed522c);pod(-7.49,5.312,-3.896,0x2695a5);
      sign(u,4.682,-.183,3.044,1.136,stop.name,bg,'#fff8c8')
    }
    if(k===3){
      const a=shoulder+.628;
      for(const f of [-1,1]){
        const u=f<0?-3.568:a;
        box(u,3.428,0,.426,7.166,.404,paint);box(u,.588,0,.805,1.386,.781,ink);
        box(u,5.411,0,.89,.28,.844,brass);
        lamp(u-f*.654,5.214,-.38,1.287,0xff6249);
        rod([u,3.452,0],[u-f*1.612,5.755,.07],.119,paint);
        for(let j=0;j<8;j++){
          const a=i=>[u,5.465-.67*Math.sin(i*.3927),i*1.6];
          rod(a(j),a(j+1),.057,cream);
          if(j%2===1){rod(a(j),[u,5.92,1.6*j],.026,wood);lamp(u,4.208,j*1.6,.743,edge)}
        }
      }
      box(.399,5.884,0,10.58,.217,.501,paint);
      box(.399,6.991,0,11.378,.31,.821,ink);
      box(.399,7.232,0,11.578,.17,.874,brass);
      for(let j=-4;j<=4;j++)box(.399+j,6.99,0,.147,.72,.742,paint);
      box(.399,6.447,-.368,3.902,1.451,.245,ink);
      sign(.399,6.45,-.501,3.754,1.306,stop.name,bg,'#fff8cb')
    }
    if(k===4){
      lathe(x,.116,.076,[[1.694,.04],[1.864,.27,0x50434c],[1.836,.986,0x76635b],[1.955,1.124,oak],[1.81,1.23,cream],[1.675,1.17,oak],[1.642,.944,0x357e89],[0,.944,0x51cfc2]],14);
      for(let i=0;i<11;i++){
        const a=i*.571;
        rod([x+1.793*Math.sin(a),.292,1.793*Math.cos(a)],[x+1.88*Math.sin(a),1.011,1.88*Math.cos(a)],.048,wood)
      }
      steam(x,1.057,.246,1.83);steam(x-1.091,1.086,.263,.839);
      box(x-.814,1.287,-1.611,.695,.081,.765,cream);
      box(x-.814,1.054,-1.966,.695,.531,.076,cream);
      for(const i of [-1,1])box(x-.813+i*.235,1.032,-2.009,.064,.396,.033,0xef7152);
      lamp(x+.638,2.79,.482,.745,0xc7fff2)
    }
    if(k===5){
      // 沿街木料场，截面和年轮朝着来车方向。
      for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
         const u=x+(j+i*.5-1.5)*.887,h=.668+i*.788;
         box(u,h,.184,.876,.862,3.628,0x654037);
         hoop(u,h,-1.639,.452,.454,0xd39355,0xd3945c);
         hoop(u,h,-1.658,.36,.037,0x915235,0x915235);
         hoop(u,h,-1.673,.21,.037,0x915235,0x915235)
      }
      for(const f of [-1,1])rod([x+1.771*f,.254,-1.748],[x+.037*f,3.621,-1.748],.077,0x373748)
    }
    if(k===6){
      for(let j=0;j<3;j++){
        const u=x+(j-1)*.884,h=1.024+.434*j;
        box(u,h*.5+.09,-.067,.937,h,.776,oak);
        box(u,h+.102,-.067,1.047,.093,.86,cream)
      }
      const head=[x,5.159,.385];
      rod([x-.875,.279,.147],head,.027,cream);kite(...head,1.246,paint,2.149);
      const a=i=>[x-.44-i*1.606,8.815-2.54*Math.sin(i*.26),-.064-i*.834];
      for(let i=0;i<12;i++){
        const v=a(i),q=a(i+1);rod(v,q,.035,wood);tri(p(...v),p(...q),p((v[0]+q[0])*.5,(q[1]+v[1])*.5-.925,q[2]+.06),[paint,cream,edge,0x189dba][i%4])
      }
      box(x-.44,4.441,-.064,.094,8.867,.135,wood);
      box(a(12)[0],4.391,a(12)[2],.119,9.325,.114,wood)
    }
    if(k===7){
       lathe(x,.091,0,[[1.246,.07],[1.046,.66,paint],[.895,.751,cream],[.774,1.193,paint],[0,1.193,ink]],12);
       hoop(x,2.699,-.058,1.801,.176,0xffbd59,0xfedc8c);
       hoop(x,2.698,-.058,1.482,.039,0x6ebddc,0xa7dbf4);
       star(x,2.698,-.16,1.153,0xffda66);
       for(let i=0;i<7;i++){
         const a=i*.899;
         star(x+Math.cos(a)*1.707,2.698+Math.sin(a)*1.709,-.104,.178,cream)
       }
       glow(x,2.668,-.779,5.425,5.425,0x995a26)
    }
    glow(x-.602,.154,-1.072,6.851,9.09,edge,true);
    for(let d=0;d<6;d++)box(shoulder+.491,.156,-2.426+d,.712,.031,.455,d%2?paint:cream)
  }
