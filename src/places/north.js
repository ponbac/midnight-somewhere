// Tokyo and Stockholm. Buildings are deliberately smaller than the cast.
const iron='#1A2C4A', slate='#294662', vermilion='#E46248', timber='#924536';
const gold='#FFCF80', cream='#FFE5BD', copper='#4F918D', snow='#C9DCF5';
const brassColour='#D5A35B', redBowl='#C9473F', firGreen='#488362';
const pair=[-1,1], trim={hard:true}, tiny={n:8,m:5};
const {PI,sin,cos}=Math;

function tower(b,k) {
  const orange='#FC693E', warm='#FFAB50';
  // Braces meet the corners of each tapered bay, leaving the arch open.
  const rings=[[0,1.39],[1.37,.79],[2.12,.59],[2.85,.45],[3.57,.352],[4.32,.259],[5.01,.188],[5.65,.116]];
  b.on(3.64,-5.35,{ry:-.19},b=>{
    for(let i=1;i<rings.length;i++) {
      const [y0,r0]=rings[i-1],[y,r]=rings[i];
      for(let j=0;j<4;j++) b.at(0,0,0,{ry:j*PI/2},b=>{
        const c=i===5||i===7 ? cream : orange;
        b.rod([-r0,y0,r0],[-r,y,r],i<4?.079:.057,c);
        b.rod([-r,y,r],[r,y,r],.037,c);
        if(i>1) for(const a of pair) {
          b.rod([a*r0,y0,r0],[-a*r,y,r],.026,c,{glow:i%3===0?.75:.62});
        } else {
          b.rod([-r0,.11,r0],[-.3,1.37,r],.05,orange);
          b.rod([r0,.11,r0],[.3,1.37,r],.05,orange);
          b.box(.44,.27,.44,slate,-r0,0,r0);
        }
      });
    }
    for(const [w,y,h] of [[1.48,2.67,.42],[.79,4.83,.303]]) {
      b.box(w,h,w,cream,0,y,0);
      b.box(w+.03,h*.4,w+.03,gold,0,y+h*.32,0,{glow:1.55});
      b.box(w+.082,.055,w+.082,orange,0,y+h-.035,0,trim);
      for(let i=-3;i<=3;i++) b.box(.032,h*.43,w+.042,iron,i*w*.135,y+h*.31,0,trim);
    }
    for(let j=0;j<6;j++) b.cyl(.092-j*.012,.102-j*.012,.243,j%2?cream:orange,0,5.62+j*.232,0,{n:8});
    b.sph(.084,'#FF6142',0,7.057,0,{...tiny,glow:2.6});
    k.pool(b,0,1,2.6,warm,.45,1.2);
  });
}

// Bent eaves. Three rings form the upturned corners, hip and ridge.
function roof(b,k,w,d,h,y) {
  const positions=[],corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
  const ring=(scale,lift,rise)=>corners.flatMap(([x,z],i)=>{
    const [u,v]=corners[(i+1)%4];
    return [[x*w*scale,y+lift+rise,z*d*scale],[(x+u)*w*scale*.5,y+lift,(z+v)*d*scale*.5]];
  });
  const a=ring(.5,0,.099),mid=ring(.345,h*.175,.044),cap=ring(.083,h,0);
  for(const [outer,inner] of [[a,mid],[mid,cap]]) for(let i=0;i<8;i++) {
    const j=(i+1)%8;
    positions.push(...outer[i],...outer[j],...inner[i],...inner[i],...outer[j],...inner[j]);
  }
  const g=new k.THREE.BufferGeometry();
  g.setAttribute('position',new k.THREE.Float32BufferAttribute(positions,3));
  g.computeVertexNormals();
  b.geo(g,slate);
  for(let i=0;i<8;i+=2) {
    b.tube([a[i],a[i+1],a[(i+2)%8]],.048,'#526E86',{seg:6});
    b.tube([a[i],mid[i],cap[i]],.037,'#45647E',{seg:5});
    b.sph(.054,gold,...a[i],tiny);
  }
  b.box(w*.87,.083,d*.88,timber,0,y-.084,0,trim);
  b.box(w*.72,.066,d*.74,vermilion,0,y-.15,0,trim);
  b.box(w*.19,.074,d*.18,slate,0,y+h-.041,0,trim);
}
function pagoda(b,k) {
  b.on(-5.44,-4.43,{ry:.19},b=>{
    for(let i=0;i<4;i++) {
      const w=1.69-i*.216,y=i*1.044;
      b.box(w,.8,w,timber,0,y,0);
      b.box(w+.12,.091,w+.12,vermilion,0,y+.045,0,trim);
      for(const a of pair) {
        b.box(w*.35,.43,.042,iron,w*.22*a,y+.172,w/2,trim);
        b.box(w*.291,.358,.048,i===2&&a<0?'#874544':gold,w*.22*a,y+.2,w/2+.011,{glow:.93});
        b.box(.032,.38,.042,timber,w*.22*a,y+.188,w/2+.041,trim);
        b.box(.069,.634,.075,vermilion,w*.46*a,y+.078,w/2+.015,trim);
      }
      roof(b,k,w*1.56,w*1.56,.451,y+.807);
    }
    b.cyl(.028,.071,.86,gold,0,4.33,0,{n:8});
    for(let j=0;j<5;j++) b.cyl(.128-j*.016,.16-j*.016,.054,brassColour,0,4.47+j*.109,0,{n:9});
  });
}

function bellHouse(b,k) {
  b.on(-3.2,-.33,{},b=>{
    b.box(2.19,.177,1.54,'#737DA0',0,-.071,0);
    for(const x of [-.89,.89]) for(const z of [-.5,.5]) {
      b.box(.32,.23,.32,slate,x,.073,z);
      b.cyl(.085,.104,2.04,timber,x,.265,z,{n:10});
      for(const h of [.285,1.89,2.145]) b.cyl(.118,.118,.068,vermilion,x,h,z,{n:10});
      b.box(.32,.105,.27,brassColour,x,2.13,z,trim);
    }
    b.box(2.29,.127,1.4,timber,0,2.226,0);
    roof(b,k,2.79,1.99,.735,2.51);
    b.box(.55,.14,.31,slate,0,3.237,0,{bevel:.034});
    b.tor(.112,.039,copper,0,2.12,0,{n:12,m:5});
    k.lantern(b,-.887,.517,{style:'paper',y:1.57,c:'#FF7844'});
    k.pool(b,-.05,.26,1.88,'#FFAC4D',.54,.84);
    k.pool(b,-.93,.38,1.41,'#FF8D4F',.38,1.67);
  });
  k.steps(b,-3.2,.425,{w:1.66,d:.33,n:1,h:.083,c:'#8895AC'});
  k.lantern(b,-4.29,.523,{s:1.17});
}

function noodleStand(b,k) {
  b.on(4.34,-.71,{ry:-.111},b=>{
    k.stall(b,0,0,{w:2.56,h:2.18,c:'#283E6C',alt:'#304C73',n:7,lit:false});
    b.box(2.33,.81,.065,'#67352C',0,.91,-.365,trim);
    b.box(2.31,.44,.03,'#FFB259',0,1.23,-.319,{glow:.96});
    for(let j=-5;j<=5;j++) b.box(.034,.49,.038,timber,j*.196,1.2,-.285,trim);
    // Three separate cloth panels and a small stitched running hem.
    for(let i=-1;i<=1;i++) b.at(.792*i,1.536,.657,{rz:.034*i,rx:-.06*i},b=>{
      b.box(.781,.39,.04,i===0?'#3E6799':'#2D5186',0,0,0,trim);
      b.box(.757,.026,.014,'#84BABE',0,.049,.024,trim);
      b.tor(.088,.013,cream,0,.226,.025,{n:13,m:4});
    });
    for(const a of pair) k.lantern(b,a*1.224,.571,{style:'paper',y:1.303,s:1.14,c:'#FF714C'});
    // Pots, nested bowls, soba noodles and chopsticks.
    b.cyl(.252,.217,.285,slate,-.774,.91,.08,{shiny:true});
    b.cyl(.272,.265,.042,copper,-.774,1.19,.08);
    b.sph(.054,iron,-.774,1.25,.08,tiny);
    for(let i=0;i<3;i++) b.cyl(.157,.081,.106,i%2?cream:redBowl,.73,.92+i*.064,.14,{n:10});
    for(const x of [-.26,.196]) {
      b.cyl(.174,.081,.141,redBowl,x,.913,.304,{n:12});
      b.cyl(.158,.161,.018,cream,x,1.047,.304,{n:12});
      b.sph(.046,firGreen,x+.066,1.071,.317,tiny);
      for(const a of pair) b.rod([x-.05,1.024,.34],[x+.117+a*.055,1.317,.315],.012,brassColour);
    }
    b.cyl(.075,.067,.16,cream,.474,.91,.403,{n:10});
    b.cyl(.066,.065,.01,timber,.474,1.065,.403,{n:10});
    k.pool(b,0,.43,2.23,'#FFAF55',.53,.61);
    k.pool(b,.16,.34,1.53,'#FFBC6C',.29,1.54);
  });
  for(const x of [1.32,6.52]) b.on(x,-.61,{rz:x/k.R},b=>{
    b.cyl(.042,.071,3.01,timber,0,0,0,{n:8});
    b.cyl(.077,.071,.103,brassColour,0,2.929,0,{n:8});
  });
  k.lanternString(b,1.32,6.52,2.95,-.61,{n:9,sag:.303,s:.94,colors:['#FF774C','#FFE3A0','#FF6F50']});
  k.crate(b,5.994,-.119,{ry:-.28});
  k.barrel(b,6.52,-.059,{s:.86});
  k.puddle(b,4.64,.78,{w:1.75,d:1.008});
}
function tokyoMotion(add,k) {
  const beat=s=>s<0 ? (s%6+6)%6 : s; // seconds since the last stroke
  // Swing around the top loop and let the recoil die before the next stroke.
  add(b=>{
    b.lathe([[.035,0],[.252,-.086],[.364,-.234],[.404,-.74],[.474,-1],[.416,-1],[.355,-.75]],
      '#5A9B88',0,0,0,{n:24});
    for(const [y,r] of [[-.264,.39],[-.716,.433],[-.91,.467]]) b.cyl(r,r,.046,'#85B795',0,y,0,{n:20});
    for(let i=0;i<12;i++) b.sph(.039,brassColour,.371*cos(i*PI/6),-.376,.371*sin(i*PI/6),tiny);
    b.sph(.088,brassColour,.414,-.738,0,tiny);
  },(m,{s})=>{
    const f=beat(s);
    m.position.set(-3.2,2.051+k.arcY(-3.2),-.33);
    m.rotation.z=s>=-642 ? -sin(f*6.4)*.068*Math.exp(-f*1.27) : 0;
  });
  add(b=>{
    b.cyl(.082,.081,1.17,'#C27A47',0,-.951,0,{rz:PI/2,mid:true});
    for(const a of pair) {
      b.rod([a*.36,0,0],[a*.36,-.961,0],.017,cream);
      b.cyl(.089,.09,.076,iron,a*.385,-.951,0,{rz:PI/2,mid:true});
    }
  },(m,{s})=>{
    const f=beat(s);
    const pull=f>4.65&&s<0 ? sin((f-4.65)/1.35*PI) : .286*Math.abs(sin(f*4))*Math.exp(-f*2);
    m.position.set(-2.127,2.128,-.33);
    m.rotation.z=s>=-643.35 ? pull*.425 : .04;
  });
  for(let i=0;i<3;i++) add(b=>b.tube([[0,0,0],[-.031,.057,0],[.014,.119,0]],.013,'#B3CAE5',{seg:5}), (m,{t})=>{
    const u=(t*.63+i/3)%1;
    m.scale.setScalar(sin(u*PI)*.91);
    m.position.set(4.72+.065*sin(u*5),.943+.41*u,-.212);
  });
}
function tokyoSet(b,k) {
  tower(b,k);
  pagoda(b,k);
  for(const [x,z,w,h,col,ry] of [
    [-6.91,-6.29,1.12,3.55,'#586993',.025],[-3.67,-6.6,1.55,2.52,'#54698C',.21],
    [-2.46,-5.24,1.13,3.113,'#616895',-.05],[-1.28,-6.59,1.29,1.61,'#455A7A',.02],
    [5.47,-5.67,1.06,3.92,'#657EA4',-.116],[6.71,-4.26,1.24,3.19,'#524C7A',-.12],
    [5.44,-3.22,1.54,2.25,'#83718D',.16]
  ]) k.house(b,x,z,w,h,1.24,col,slate,'flat',{ry,lit:.42,door:h<3?timber:null});
  // The alley steps down in value towards the open sky under the globe.
  k.slab(b,-.78,1.51,-7.35,-1.2,'#445979',.018,{floor:'paving',water:false});
  for(const a of pair) {
    const x=a<0?-.981:1.689;
    k.bush(b,x,-4.285,{w:.964,c:'#2A6A64'});
    k.bush(b,x,-3.527,{w:.817,c:'#29706E'});
    b.on(x,-2.69,{},b=>{
      b.box(.431,.083,.438,slate,0,0,0);
      b.cyl(.104,.156,.464,'#627394',0,.052,0,{n:8});
      b.box(.387,.075,.384,slate,0,.485,0,trim);
      b.box(.251,.246,.246,gold,0,.55,0,{glow:1.38});
      b.cone(.367,.215,slate,0,.789,0,{n:4,ry:PI/4});
      b.sph(.071,'#839AAB',0,1.029,0,tiny);
      k.pool(b,0,.138,1.362,'#FFB263',.29);
    });
  }
  k.fence(b,.326,-7.262,{w:2.477,h:.467,c:'#475876'});
  k.tree(b,-6.63,-1.34,1.3,'#B56E8D','#FFC794');
  k.tree(b,6.65,-1.82,1.17,'#915172','#E48E92');
  k.fence(b,-5.96,-.41,{w:2.33,c:timber});
  k.bush(b,-6.59,-.116,{w:1.13});
  k.streetlamp(b,-5.44,.076,{style:'paper',h:2.21,c:'#FFC67C'});
  k.puddle(b,-5.39,1.1,{w:1.28,d:1.19});
  bellHouse(b,k);
  noodleStand(b,k);
  k.bicycle(b,-6.86,2.29,{ry:1.29,c:'#E55F47'});
  k.planter(b,-6.87,3.53,{s:1.04,c:slate,flower:'#FFAA7D'});
  k.bench(b,6.98,2.391,{ry:-PI/2,c:'#AD6150'});
  k.planter(b,6.91,3.71,{s:.85,flower:'#FFBC61'});
  k.lantern(b,6.66,4.24,{s:1.26});
  // Bronze drain and inlaid margins.
  for(const a of pair) {
    const x=a*6.28;
    k.slab(b,x-.052,x+.052,.49,4.861,'#838FA7',.014);
    for(let i=0;i<8;i++) k.slab(b,x-.227,x+.227,4.34+i*.049,4.367+i*.049,iron,.019);
  }
}

// Stockholm
function cityHall(b,k) {
  const brick='#BE6246',roof='#35616A',stone='#DBAD84';
  b.on(3.91,-5.247,{ry:-.078},b=>{
    b.box(3.819,1.886,1.58,brick,-2.23,-.19,0);
    b.box(3.94,.163,1.67,stone,-2.23,0,0,trim);
    b.box(3.94,.099,1.69,stone,-2.23,1.578,0,trim);
    b.box(4.01,.22,1.88,roof,-2.23,1.68,0);
    b.box(4.03,.061,1.87,snow,-2.23,1.886,0,{bevel:.025});
    for(let j=0;j<7;j++) {
      const x=-3.844+j*.528;
      k.archWindow(b,x,.821,{w:.303,h:.643,y:.181,c:stone,lit:j!==2,glass:j%2?gold:'#F99E48'});
      b.box(.205,.325,.06,'#793C38',x,1.065,.801,trim);
      for(const a of pair) b.box(.068,.27,.036,j%3?gold:slate,x+.044*a,1.094,.836,j%3?{glow:.93}:trim);
    }
    b.box(1.09,4.689,1.206,brick,0,-.17,0);
    b.box(1.216,.223,1.322,stone,0,-.02,0);
    for(let i=0;i<5;i++) {
      b.box(.126,.264,.063,roof,(i-2)*.163,3.892,.618,trim);
      b.box(.073,.22,.036,i%2?gold:'#382D44',(i-2)*.163,3.911,.662,i%2?{glow:1.02}:trim);
    }

    for(const a of pair) b.box(.094,4.44,.118,'#CD7559',a*.486,.03,.591,trim);
    for(let i=0;i<4;i++) k.archWindow(b,0,.616,{y:.57+i*.89,w:.198,h:.376,c:'#AE553E',lit:i!==2});
    for(const [y,w,h,c] of [[4.29,1.16,.101,stone],[4.4,1.27,.116,roof],[4.509,1.36,.068,snow],
      [4.57,1.14,.244,copper],[4.804,1.24,.088,roof],[5.562,1.158,.136,roof],[5.694,1.18,.052,snow]])
      b.box(w,h,w,c,0,y,0,trim);
    b.box(.733,.689,.73,gold,0,4.877,0,{glow:1.39});
    for(const a of pair) for(const u of [-.47,-.172,.172,.47]) {
      b.box(.114,.711,.113,copper,u,4.869,a*.465,trim);
      b.box(.114,.711,.113,copper,a*.465,4.869,u,trim);
    }
    b.cone(.775,.56,copper,0,5.75,0,{n:4,ry:PI/4});
    b.cyl(.029,.053,.759,brassColour,0,6.23,0,{n:8});
    b.rod([-.216,6.563,0],[.216,6.563,0],.024,brassColour);
    const crown=[[-.112,.088],[-.046,.029],[0,.126],[.046,.029],[.112,.088],[.081,-.062],[-.081,-.062]];
    for(const [x,y] of [[0,6.989],[-.21,6.626],[.21,6.626]]) b.ext(crown,.062,gold,x,y,0,{glow:1.67});
  });
}
function oldTown(b,k) {
  const facades=[[-6.74,-4.9,1.29,2.05,'#D48857'],[-5.66,-5.78,1.01,2.94,'#CF6852'],
    [-4.49,-4.74,1.31,2.451,'#EAA651'],[-3.19,-4.98,1.19,3.014,'#C1654A'],
    [-1.829,-4.49,1.38,2.246,'#DDBB82'],[5.47,-4.81,1.32,2.167,'#D78458'],
    [6.736,-5.22,1.14,2.856,'#DFA968']];
  facades.forEach(([x,z,w,h,c],i)=>{
    k.house(b,x,z,w,h,1.196,c,i%2?slate:'#683F49',i%3===0?'step':'tri',
      {ry:i%2?-.12:.112,snow:true,door:i%2?iron:timber,lit:.56});
    k.snowbank(b,x,z+.576,{w:w*.69});
  });
  b.on(-3.334,-6.81,{},b=>{
    b.box(.841,3.438,.841,'#965041',0,0,0);
    b.box(.981,.127,.981,copper,0,3.4,0,trim);
    b.cyl(.308,.6,.614,slate,0,3.483,0,{n:8});
    b.cyl(.261,.261,.409,gold,0,4.083,0,{n:8,glow:1.2});
    for(const a of pair) b.box(.062,.44,.432,copper,.133*a,4.068,0,trim);
    b.cone(.398,1.381,slate,0,4.465,0,{n:8});
    b.sph(.085,brassColour,0,5.844,0,tiny);
  });
}
function waterfront(b,k) {
  k.slab(b,-7.5,7.5,-3.593,-.899,'#254B72',.049,{water:true});
  for(const z of [-3.631,-.857]) {
    k.slab(b,-7.5,7.5,z-.102,z+.102,'#586382',.153,{water:false});
    k.slab(b,-7.5,7.5,z-.104,z+.104,snow,.192,{water:false});
  }
  const r=k.rng(195);
  for(let i=0;i<72;i++) {
    const x=r()*14.356-7.178,z=-3.42+r()*2.2;
    const c=(x>.3&&x<4.2&&i%3===0)?'#FFC07B':i%4?'#4D829A':'#89BBD1';
    const w=.051+r()*.238;
    k.slab(b,x-w,x+w,z,z+.016+r()*.034,c,.066,{water:true});
  }
  for(const a of pair) {
    k.railing(b,a*4.829,-.756,{w:4.151,h:.654,y:.105,c:iron});
    k.spruce(b,a*6.656,-.214,a>0?1.26:1.06,true);
    k.spruce(b,a*5.535,-.237,.847,true,a>0);
    k.streetlamp(b,a*4.39,.104,{h:2.411});
    k.snowbank(b,a*4.36,.201,{w:1.246,h:.202});
    k.snowbank(b,a*6.71,.387,{w:1.13,h:.247});
    k.snowbank(b,a*6.921,3.988,{w:1.04,h:.211});
    k.snowbank(b,a*5.889,4.636,{w:1.59,h:.165});
    k.lantern(b,a*6.241,4.273,{s:1.287,y:.041});
  }
  k.bench(b,6.938,2.242,{ry:-1.55,snow:true,w:1.85});
  k.spruce(b,-6.858,2.451,.638,true);
  k.footprints(b,-.982,1.548,{ry:-.761,n:11,stride:.366});
  k.footprints(b,1.609,1.159,{ry:.882,n:12,stride:.373});
  k.footprints(b,-5.318,.805,{ry:.279,n:9,stride:.338});
}
function skansen(b,k) {
  const oak='#A95B38',pine='#734131';
  b.on(0,.614,{},b=>{
    b.box(2.437,.25,1.393,pine,0,.002,0);
    b.box(2.46,.092,1.42,iron,0,.018,0,trim);
    for(let j=0;j<6;j++) b.box(2.509,.081,.235,j%2?oak:'#BC7545',0,.239,(j-2.5)*.242,{bevel:.014});
    b.box(2.298,.036,.035,brassColour,0,.173,.698,trim);
    // Warm glow from the lamp reads across the open book and the front panel.
    b.box(.488,.65,.25,pine,0,.313,.528);
    b.box(.416,.538,.04,oak,0,.362,.67,trim);
    b.box(.619,.078,.426,oak,0,.949,.51,{rx:-.172,bevel:.022});
    for(const a of pair) b.box(.21,.046,.305,cream,.103*a,1.027,.503,{rz:a*.151,rx:-.17});
    b.rod([.259,.969,.633],[.25,1.206,.601],.016,brassColour);
    b.rod([.25,1.206,.601],[.046,1.206,.601],.016,brassColour);
    b.cyl(.044,.075,.325,brassColour,0,1.206,.601,{mid:true,n:8,rz:PI/2});
    b.box(.307,.031,.087,gold,0,1.137,.601,{glow:1.845});
    for(const a of pair) {
      k.lantern(b,.977*a,.421,{y:.32,s:1.04});
      b.box(.021,.496,.019,brassColour,a*.17,.382,.699,trim);
    }
    // A brass star on the lectern catches the light from the reading lamp.
    b.ext(Array.from({length:10},(_,i)=>[sin(i*PI/5)*(i%2?.052:.108),cos(i*PI/5)*(i%2?.052:.108)]),
      .019,brassColour,0,.646,.705);
    k.pool(b,0,.624,1.45,'#FFB456',.433,.817);
    k.pool(b,0,1.197,2.046,'#FFA647',.362,.22);
  });
  for(const a of pair) {
    k.snowbank(b,1.279*a,.771,{w:.561,h:.141});
    b.on(3.07*a,-.285,{rz:3.07*a/k.R},b=>{
      b.cyl(.042,.073,3.04,pine,0,0,0,{n:8});
      b.sph(.084,brassColour,0,3.067,0,tiny);
    });
  }
  k.bulbs(b,-3.07,3.07,3.02,-.285,18,.452,[gold,'#FF936C','#8FD7D4',cream]);
  b.on(-2.87,-.576,{},b=>{
    b.cyl(.026,.039,2.56,'#A3BAD5',0,0,0,{n:7});
    b.box(.883,.539,.041,'#255B98',.445,1.82,0,trim);
    b.box(.884,.102,.049,'#FFC857',.445,2.037,0,trim);
    b.box(.102,.54,.049,'#FFC857',.328,1.82,0,trim);
  });
}
function ferry(add,k) {
  add(b=>{
    b.ext([[-.843,.241],[-.663,0],[.569,0],[.929,.274]],.55,cream,0,0,0,{bevel:.032});
    b.box(1.368,.095,.588,iron,0,.027,0,trim);
    b.box(1.092,.361,.512,'#E8AC52',-.034,.236,0);
    b.box(1.214,.072,.605,cream,-.034,.578,0,{bevel:.024});
    for(let i=-2;i<=2;i++) b.box(.147,.184,.539,gold,-.034+i*.201,.342,0,{glow:1.3});
    b.cyl(.072,.083,.231,vermilion,-.221,.639,0,{n:10});
    b.cyl(.081,.081,.067,iron,-.221,.849,0,{n:10});
    b.rod([.322,.63,0],[.322,1.018,0],.018,iron);
    b.sph(.04,cream,.322,1.018,0,{...tiny,glow:1.6});
    for(const a of pair) {
      b.tor(.095,.026,vermilion,a*.622,.26,.298,{n:12,m:4});
      b.sph(.536,'#77ABB9',-.756,.017,a*.32,{sx:1.1,sy:.016,sz:.12,n:9,m:4,wet:true});
    }
  },(m,{t})=>{
    const x=t*.287%17-8.5;
    m.position.set(x,k.arcY(x)+.063+sin(t*1.6)*.011,-2.167);
    m.rotation.z=-x/k.R+.019*sin(t*1.23);
    m.visible=Math.abs(x)<7.46;
  });
}

export default {
  tokyo:{
    ground:'#647498',rim:'#22365B',floor:'paving',wear:'winter',reg:'ea',
    people:[
      {pre:'eat',act:'strike',pr:0,fixed:[-2.05,.9,-1.25],f:0,top:'#2F5D9C',hat:null},
      {pl:'bowl',pre:'eat',act:'eat',top:'#FF796B',f:1,style:'bob'},
      {pl:'bowl',pre:'eat',act:'eat',glasses:1,top:'#3FA796',f:0},
      {kid:1,act:'jump',hat:'beanie',hatC:'#E0463F',top:'#FFC857'},
      {act:'clap',top:'#6B4B8E'},
      {pr:'phone',act:'phone'},
      {act:'wave',top:'#F4F0E4'},
      {kid:1,act:'cheer'}
    ],
    build:tokyoSet,
    dyn:tokyoMotion,
    bell:{every:6,from:-642,to:0} // 107 strokes in the old year, the 108th at midnight
  },
  stockholm:{
    ground:'#ABBFE2',rim:'#314E74',floor:'snow',wear:'winter',reg:'eu',snow:.55,
    people:[
      {fixed:[0,.75,0],fy:.32,pr:0,act:'sing',pre:'sing',top:'#26345E',hat:'fur',hatC:'#3A2A2A',beard:1,f:0,scarf:1},
      {pr:'spark',act:'spark',top:'#2F7F86',hat:'beanie',hatC:'#FF796B'},
      {pr:'glass',act:'toast',top:'#E0463F',reg:'af',beard:1,f:0},
      {kid:1,pr:'spark',act:'jump',top:'#FFC857',hat:'beanie',hatC:'#2F5D9C'},
      {pr:'glass',act:'toast',top:'#6B4B8E',hair:'#E7E2DC',glasses:1,f:1,style:'bob',hat:null},
      {act:'cheer'},
      {act:'hug'},
      {kid:1,act:'cheer'},
      {act:'clap',reg:'me'}
    ],
    build(b,k) {
      cityHall(b,k);
      oldTown(b,k);
      waterfront(b,k);
      skansen(b,k);
    },
    dyn:ferry,
    bell:{every:4,from:0,to:60}
  }
};
