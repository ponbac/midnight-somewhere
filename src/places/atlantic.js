// From Hogmanay to the seven waves of Noronha.
const PI=Math.PI, TAU=2*PI, {sin,cos}=Math;
const ivory='#FFF2D8', gold='#FFD27A', ink='#101A35', slate='#344067', snow='#EFF6FF',
  coral='#FF796B', mint='#7FD1C7', wood='#754334', red='#E83D40';
const hard={hard:1}, lit={glow:1.25}, small={n:8,m:5};

function windowPane(b,x,y,z,w,h,on=true,trim=ivory){
  b.box(w+.09,h+.09,.07,trim,x,y-.045,z);
  b.box(w,h,.04,on?gold:slate,x,y,z+.04,on?lit:{});
  b.box(.028,h,.025,trim,x,y,z+.07);
  b.box(w,.028,.025,trim,x,y+h*.54,z+.07);
}

// A semicircular opening with a flat lintel above it.
function arch(b,x,y,z,r,h,d,col){
  const pts=[[-r,h],[r,h]];
  for(let i=0;i<=20;i++)pts.push([r*cos(i*PI/20),r*sin(i*PI/20)]);
  b.ext(pts,d,col,x,y,z);
}
function arcadeTrim(b,x,y,z,r,t,col){
  b.tor(r,t,col,x,y,z,{arc:PI,n:20,m:6});
  for(const s of [-1,1])b.box(t*2,y,.12,col,x+s*r,0,z,hard);
}

function sea(b,k,c,front,reflection){
  k.slab(b,-7.5,7.5,-9.9,front,c,.035,{water:true});
  const rand=k.rng(721);
  for(let i=0;i<55;i++){
    const x=rand()*14-7,z=front-.16-rand()*5,w=.14+rand()*.63;
    k.slab(b,x-w/2,x+w/2,z,z+.034+rand()*.05,reflection[i%reflection.length],.05,{water:true});
  }
}

// Gabled cottages with coloured boards and a snowy cap.
function cottage(b,k,x,z,y,w,h,col,metal=false){
  b.on(x,z,{},b=>b.at(0,y,0,{},b=>{
    const f=.64,r=w*.5,peak=h+w*.48;
    b.ext([[-r,-.15],[r,-.15],[r,h],[0,peak],[-r,h]],2*f,col,0,0,0);
    for(let i=1;i<14;i++){
      const dx=w*(i/14-.5);
      b.box(metal?.022:.032,peak-.96*Math.abs(dx),.026,k.shade(col,-.18),dx,0,f);
    }
    const roof=[[-r-.12,h-.12],[0,peak],[r+.12,h-.12],[r+.12,h+.04],[0,peak+.17],[-r-.12,h+.04]];
    b.ext(roof,1.56,slate,0,0,0);
    b.ext(roof,1.58,snow,0,.12,0);
    b.box(.21,.72,.26,wood,r*.56,h+.11,-.22,hard);
    b.box(.25,.07,.29,snow,r*.56,h+.8,-.22);
    b.box(w,.09,.07,ivory,0,h-.065,f);
    windowPane(b,0,h+.14,f,.25,.28);
    b.box(.43,.91,.08,ivory,-r*.51,0,f);
    b.box(.34,.86,.06,slate,-r*.51,0,f+.035);
    b.box(.22,.25,.02,gold,-r*.51,.51,f+.07,lit);
    windowPane(b,r*.39,.41,f,w*.33,.48);
    if(h>1.82)for(const s of [-1,1])windowPane(b,s*w*.22,h-.68,f,w*.23,.43,s<0);
  }));
}

// The last pair of clocks marks the same instant, three hours apart.
// The small enamel flags make the time difference readable without lettering.
const quayClockX=-.891,quayClockZ=-.24;
function quayClocks(b,k){
  const iron='#263B58',brass='#D39752',white='#FFF1D6',red='#D03748';
  b.on(quayClockX,quayClockZ,{},b=>{
    b.cyl(.16,.274,.25,iron,0,0,0,{n:10});
    b.cyl(.066,.115,3.073,iron,0,.19,0,{n:10});
    for(const y of [.22,.42,2.117,3.182])b.cyl(.136,.129,.072,brass,0,y,0,{n:10});
    b.sph(.086,gold,0,3.297,0,small);
    b.box(1.82,.076,.112,iron,0,2.723,0);
    for(const a of [-1,1]){
      const x=a*.51;
      b.rod([0,2.151,0],[x,2.671,0],.042,iron);
      b.cyl(.447,.447,.177,iron,x,2.768,0,{mid:true,rx:PI/2,n:28});
      b.cyl(.374,.374,.071,white,x,2.768,.079,{mid:true,rx:PI/2,n:28,glow:1.04});
      b.tor(.398,.034,brass,x,2.768,.102,{n:24,m:5});
      for(let j=0;j<12;j++)b.at(x,2.768,.121,{rz:TAU*j/12},b=>{
        b.box(.03,j%3?.041:.078,.028,iron,0,j%3?.291:.254,0);
      });
      b.box(.664,.441,.098,iron,x,1.922,0);
      b.box(.59,.362,.039,red,x,1.96,.053,hard);
      if(a<0){
        b.box(.59,.058,.031,white,x,2.113,.079);
        b.box(.058,.362,.03,white,x-.075,1.96,.081);
      }else{
        b.box(.59,.181,.036,white,x,2.141,.078,hard);
        for(const q of [-1,1]){
          const half=Array.from({length:13},(_,j)=>[.121*cos(PI*j/12),q*.121*sin(PI*j/12)]);
          b.ext(half,.019,q>0?red:white,x-.066,2.141,.104);
        }
      }
      k.pool(b,x,.228,1.267,'#FFB46A',.398,2.43);
    }
    k.lantern(b,.279,.098,{s:1.19});
    k.pool(b,0,.489,1.711,'#FFB55B',.43,.31);
  });
}
function quayHands(add,k){
  const tilt=-quayClockX/k.R;
  for(const a of [-1,1])for(const hour of [true,false]){
    const x=quayClockX+a*.51*cos(tilt)-2.768*sin(tilt);
    const y=k.arcY(quayClockX)+2.768*cos(tilt)+a*.51*sin(tilt);
    add(b=>{
      b.box(hour?.045:.032,hour?.232:.317,.021,ink,0,-.041,0);
      if(hour)b.sph(.044,ink,0,0,.013,small);
    },(m,{s})=>{
      m.position.set(x,y,quayClockZ+(hour?.168:.147));
      m.rotation.z=tilt-TAU*(s+(a<0?10800:0))/(hour?43200:3600);
    });
  }
}

// Rua de Lisboa. Shallow boards, warm footlights and two wedge monitors.
function stage(b,k,x){
  b.on(x,-.34,{},b=>{
    const oak='#BC683C',edge='#EBA454',navy='#253B5B';
    b.box(3.43,.413,1.43,navy,0,-.021,0);
    b.box(3.48,.055,1.47,'#413B50',0,.045,0);
    for(let i=0;i<7;i++){
      const z=(i-3)*.214;
      b.box(3.58,.073,.208,i%2?oak:'#CF8051',0,.387,z,{bevel:.018});
      for(const a of [-1,1]) b.cyl(.014,.014,.006,navy,a*1.694,.459,z,{n:6});
    }
    b.box(3.51,.059,.074,edge,0,.316,.704);
    for(let i=-6;i<=6;i++){
      b.cyl(.079,.079,.049,'#42334B',i*.254,.212,.717,{rx:PI/2,n:9,mid:true});
      b.sph(.048,i%3?gold:coral,i*.254,.215,.748,{...small,glow:1.55});
    }
    b.cyl(.153,.18,.04,ink,.097,.46,.61);
    b.rod([.097,.46,.61],[.097,1.61,.61],.018,ink);
    b.rod([.097,1.61,.61],[.036,1.654,.481],.026,'#475067');
    b.sph(.059,'#293048',.036,1.654,.481,small);
    b.tube([[.097,.482,.61],[.237,.476,.515],[.507,.476,.56],[.776,.476,.164],[1.68,.476,.147]],
      .012,ink,{seg:16});
    for(const a of [-1,1]){
      b.at(a*1.98,0,.17,{ry:-.21*a},b=>{
        b.box(.469,.678,.491,ink,0,0,0,{bevel:.056});
        for(const y of [.205,.498]){
          b.cyl(.132,.126,.041,'#514E66',0,y,.251,{rx:PI/2,mid:true,n:12});
          b.cyl(.071,.061,.071,ink,0,y,.259,{rx:PI/2,mid:true,n:10});
        }
      });
      k.pool(b,a*1.17,.633,1.7,'#FFA44D',.54,.431);
    }
    k.pool(b,0,1.18,2.14,'#FFA555',.58,.258);
    for(const a of [-1,1])k.lantern(b,a*1.553,.407,{y:.461,s:.91});
    k.footprint(b,0,0,3.54,1.46);
  });
}

function edinburghCastle(b,k){
  b.on(-2.75,-4.55,{},b=>{
    const stone='#BB8169',sand='#E8B386',roof='#493951';
    // Split Castle Rock into sloping basalt faces. The stair hugs the edge
    // of the escarpment, from the closes below to the battery gate.
    const ridge=[[-4.34,.08],[-3.63,1.52],[-2.95,2.38],[-2.21,2.55],
      [-1.52,2.43],[-.65,2.61],[.22,2.38],[1.26,2.53],[2.12,2.33],
      [2.77,1.99],[3.46,1.12],[4.42,.09]];
    b.ext([[-4.34,-.6],...ridge,[4.42,-.6]],2.72,'#594963',0,0,0);
    b.at(0,0,1.31,{},b=>mountain(b,k,ridge,['#76607A','#4B4963','#836574','#534C6A','#5B5373'],1.52));
    for(let i=0;i<13;i++){
      const x=3.82-.304*i,y=.155*(i+1),z=2.58+.18*sin(i*.27);
      b.box(.323,y+.11,.72,'#726078',x,-.11,z,hard);
      b.box(.334,.06,.75,'#BE9992',x,y-.05,z,hard);
      b.box(.3,.152,.147,'#96777B',x,y,z+.305,hard);
      if(i%4===0){
        k.lantern(b,x,z+.298,{s:.62,y:y+.147});
        k.pool(b,x,z+.32,.94,'#FF9449',.48,y+.17);
      }
    }
    b.box(.96,2.08,.72,'#875E64',-.24,-.07,2.54,hard);
    for(let i=0;i<5;i++){
      const y=.09+.369*i;
      b.box(.968,.042,.742,'#6F505D',-.24,y,2.54,hard);
      for(let j=0;j<3;j++)b.box(.239,.127,.067,(j+i)%2?'#A16B67':'#96615E',
        -.61+.31*j+.102*(i%2),y+.067,.365+2.54,hard);
    }
    for(const x of [-.49,-.13])b.box(.089,.399,.045,'#392D4B',x,1.14,2.95,hard);
    b.box(1.09,.088,.84,sand,-.24,2.002,2.54,hard);
    b.box(1.07,1.13,.77,stone,-.27,2.054,1.917);
    k.archWindow(b,-.27,2.311,{y:2.08,w:.514,h:.841,c:sand,glass:'#FFAA4F'});
    b.box(1.19,.115,.931,sand,-.27,3.124,1.917);
    k.pool(b,-.27,2.488,1.32,'#FFB765',.55,2.37);
    function block(x,y,z,w,h,d,c,peaked){
      b.box(w,h,d,c,x,y,z,hard);
      const top=y+h;
      if(peaked){
        b.ext([[-w/2-.06,0],[0,.66],[w/2+.06,0]],d+.1,roof,x,top,z);
        for(const s of [-1,1])for(let i=0;i<4;i++)b.box(w*(4-i)/4,.17,.1,sand,x,top+i*.16,z+s*(d/2+.065),hard);
        b.box(.24,.73,.23,stone,x+w*.31,top+.23,z-.19,hard);
      }else{
        b.box(w+.14,.12,d+.12,sand,x,top-.12,z,hard);
        for(let i=0;i<w/.34;i++)b.box(.21,.22,.21,c,x-w/2+.1+i*.34,top,z+d/2,hard);
      }
      for(let i=0;i<Math.floor(w/.4);i++)for(let j=0;j<Math.floor(h/.58);j++){
        const win=(i+2*j)%4<2;
        b.box(.13,.25,.045,win?gold:'#593A40',x+(i+.5-Math.floor(w/.4)/2)*.4,top-.48-j*.58,z+d/2,win?{glow:1.04}:hard);
        b.box(.188,.041,.087,sand,x+(i+.5-Math.floor(w/.4)/2)*.4,top-.525-j*.58,z+d/2,hard);
      }
    }
    block(-2.48,1.67,-.1,1.37,2.1,1.42,stone,false);
    block(-1.28,2.4,-.24,1.74,2.02,1.41,sand,true);
    block(.38,2.46,.04,1.42,2.44,1.43,stone,true);
    block(1.45,2,-.25,1.15,2.15,1.31,sand,false);
    block(-.95,2.34,1.13,3.98,.97,.66,'#AC7960',false);
    for(const [x,y,z] of [[-.36,5.24,.78],[1.1,5.24,.78],[-2.94,4.24,.58]]){
      b.cyl(.26,.26,1.3,sand,x,y-1.3,z,{n:10});
      b.cone(.36,.79,roof,x,y,z,{n:10});
      b.box(.1,.25,.035,gold,x,y-.5,z+.25,lit);
      b.sph(.047,gold,x,y+.8,z,small);
    }
    // Half Moon Battery.
    b.cyl(1.14,1.26,1.49,'#B98065',1.45,2.02,1.06,{n:20});
    b.cyl(1.21,1.17,.16,sand,1.45,3.42,1.06,{n:20});
    b.cyl(1.256,1.286,.157,'#A26E62',1.45,2.097,1.06,{n:20});
    for(let j=0;j<3;j++) b.cyl(1.261-j*.022,1.267-j*.022,.035,'#996264',1.45,2.32+.259*j,1.06,{n:20});
    for(let i=-4;i<=4;i++){
      const a=i*.34;
      b.at(1.45+1.15*sin(a),3.12,1.06+1.15*cos(a),{ry:a},b=>{
        b.box(.16,.17,.07,ink,0,0,0);
        if(i%2===0)b.cyl(.047,.06,.24,'#514353',0,.085,.118,{rx:PI/2,mid:1,n:7});
        b.box(.24,.17,.2,stone,0,.46,0,hard);
      });
    }
    for(const [x,z,r] of [[-2.7,.74,1.6],[-.68,.74,1.44],[1.47,2.29,1.69]]){
      k.pool(b,x,z,r,'#FFA460',.36,3.39);
    }
    // A pitched slate cap on the gatehouse casts a shadow over the arch.
    b.cyl(.22,.824,.364,roof,-.27,3.239,1.917,{n:4,ry:PI/4,sz:.785});
    b.cyl(.025,.034,2.13,ivory,-1.23,4.55,.14,{n:6});
  });
}

const towerX=3.31, towerZ=-4.85, towerTurn=-.285, towerScale=.867, clockY=4.65;
function bigBen(b,k){
  b.on(towerX,towerZ,{ry:towerTurn,s:towerScale},b=>{
    const ochre='#DA954A',light='#F4C278',dark='#8F5038',roof='#294359';
    b.box(1.49,4.1,1.49,ochre,0,-.2,0);
    for(let i=0;i<4;i++)b.at(0,0,0,{ry:i*PI/2},b=>{
      for(let j=-2;j<=2;j++){
        const x=j*.25;
        b.box(.14,3.45,.05,dark,x,.35,.75);
        for(let n=0;n<3;n++)b.box(.065,.65,.035,'#FFB442',x,.68+n*1.08,.785,{glow:.88});
      }
      for(let j=0;j<=5;j++)b.box(.074,3.52,.11,light,(j-2.5)*.25,.25,.78);
      for(let n=0;n<4;n++)b.box(1.63,.085,.15,ochre,0,.37+n*1.08,.79);
    });
    b.box(1.93,1.86,1.93,ochre,0,3.72,0);
    for(const y of [3.58,3.76,5.49,5.67])b.box(2.07,.108,2.07,light,0,y,0);
    for(let i=0;i<4;i++)b.at(0,clockY,0,{ry:i*PI/2},b=>{
      b.box(1.66,1.6,.06,roof,0,-.8,.968);
      b.cyl(.725,.725,.052,'#FFD17B',0,0,1.014,{rx:PI/2,mid:1,n:48,glow:1.46});
      b.tor(.747,.048,light,0,0,1.036,{n:40,m:6});
      b.tor(.691,.021,ink,0,0,1.051,{n:40,m:4});
      b.tor(.51,.012,dark,0,0,1.049,{n:40,m:4});
      for(let j=0;j<60;j++)b.at(0,0,1.052,{rz:j*TAU/60},b=>{
        const hour=j%5===0;
        b.box(hour?.068:.022,hour?.155:.047,.02,ink,0,hour?.529:.644,0);
        if(hour) b.box(.084,.084,.023,ink,0,.465,0,{rz:PI/4});
      });
      for(const s of [-1,1])for(const q of [-1,1])b.box(.112,.112,.045,gold,s*.697,q*.69-.056,1.017,{rz:PI/4,glow:1});
    });
    for(const x of [-.9,.9])for(const z of [-.9,.9]){
      b.box(.16,2.54,.16,light,x,3.58,z,hard);
      b.cone(.14,.56,ochre,x,6.1,z,{n:4,ry:PI/4});
      b.sph(.05,gold,x,6.68,z,small);
    }
    for(const [y,r1,r2,h] of [[5.77,.62,1.38,.63],[6.38,.59,.63,.36],[6.74,.07,.69,1.01]]){
      b.cyl(r1,r2,h,y===6.38?ochre:roof,0,y,0,{n:4,ry:PI/4});
      for(let i=0;i<4;i++)b.at(0,y,0,{ry:i*PI/2},b=>{
        for(const j of [-.7,0,.7])b.rod([r2*.708*j,0,r2*.708],[r1*.708*j,h,r1*.708],.024,light);
      });
    }
    for(const y of [6.36,6.73])b.box(1.02,.067,1.02,light,0,y,0);
    k.pool(b,0,.99,2.52,'#FF952C',.55,3.54);
    b.cyl(.02,.047,.36,gold,0,7.71,0);
    b.sph(.075,gold,0,8.05,0,{...small,glow:1.3});
  });
}
function clockHands(add,k){
  // Match the static housing's tangent and yaw before turning each hand locally.
  for(const face of [0,1,2,3]){
    const orientation=new k.THREE.Quaternion().setFromEuler(new k.THREE.Euler(0,towerTurn,-towerX/k.R));
    orientation.multiply(new k.THREE.Quaternion().setFromAxisAngle(new k.THREE.Vector3(0,1,0),face*PI/2));
    const centre=new k.THREE.Vector3(0,clockY,1.084).multiplyScalar(towerScale).applyQuaternion(orientation);
    centre.add(new k.THREE.Vector3(towerX,k.arcY(towerX),towerZ));
    for(const hour of [false,true])add(b=>{
      const w=hour?.077:.052,h=hour?.417:.598;
      b.box(w,h+.125,.035,ink,0,-.125,0);
      b.box(w*1.37,w*1.37,.034,ink,0,h-w,0,{rz:PI/4});
      if(hour)b.cyl(.077,.077,.08,ink,0,0,0,{rx:PI/2,mid:1,n:12});
    },(m,{s})=>{
      m.position.copy(centre);
      m.scale.setScalar(towerScale);
      m.quaternion.copy(orientation);
      m.rotateZ(-TAU*s/(hour?43200:3600));
    });
  }
}

// The engine scales vehicles at the moving seam once it has observed a full
// crossing. Hide them beyond the stage without changing its reference scale.
function transport(b,tram){
  const body=tram?'#FFB722':'#E63039',w=tram?2.54:3.26,d=.94,levels=tram?1:2;
  b.box(w-.18,.23,d-.12,ink,0,.115,0);
  b.box(w,.46,d,body,0,.22,0);
  for(let i=0;i<levels;i++){
    const y=.65+i*.62;
    b.box(w,.49,d,tram?ivory:body,0,y,0);
    const n=tram?6:7;
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(w-.08)/n;
      b.box((w-.08)/n-.056,.354,d+.02,slate,x,y+.04,0,hard);
      b.box((w-.08)/n-.07,.254,d+.031,(j+i)%4?gold:mint,x,y+.125,0,{glow:.94});
      if(j>0 && j<n-1 && (i+j)%3!==2){
        b.sph(.084,'#534456',x-.053,y+.207,d*.5+.019,{...small,sz:.34});
        b.box(.21,.084,.043,slate,x-.05,y+.088,d*.5+.019,hard);
      }
      b.box(.024,.331,.033,tram?wood:body,x+.102,y+.049,d*.5+.021,hard);
    }
    b.box(w+.032,.351,.76,slate,0,y+.04,0,hard);
    b.box(w+.045,.19,.68,gold,0,y+.183,0,lit);
    b.box(w+.04,.139,d+.026,body,0,y+.46,0,hard);
  }
  b.box(w+.025,.053,d+.03,tram?wood:ivory,0,.588,0);
  b.box(w+.07,.11,d+.07,tram?ivory:body,0,.621+levels*.62,0);
  for(const x of [-w*.31,w*.31]){
    b.cyl(.224,.224,d+.045,ink,x,.224,0,{rx:PI/2,mid:1,n:14});
    b.cyl(.12,.12,d+.062,'#9EB4C8',x,.224,0,{rx:PI/2,mid:1,n:10});
    b.cyl(.06,.06,d+.073,body,x,.224,0,{rx:PI/2,mid:1,n:8});
  }
  for(const s of [-1,1])b.sph(.084,ivory,(tram?-1:1)*w/2,.447,s*.31,{...small,glow:1.6});
  if(tram){
    for(const s of [-1,1])b.rod([0,1.36,0],[s*.42,1.68,0],.024,ink).rod([s*.42,1.68,0],[0,2,0],.024,ink);
    b.box(.43,.04,.15,ink,0,1.97,0);
    b.box(.72,.098,.5,'#5E6162',0,1.35,0);
    b.box(1.82,.066,.029,'#E7B347',0,.324,.473);
    b.box(.22,.094,.046,'#FFF1C9',-.635,.423,.47);
    b.box(2.62,.043,1.03,'#773E32',0,1.235,0);
    for(const a of [-1,1])b.box(.263,.036,.039,'#AE7641',a*1.014,.586,.535);
    for(const s of [-1,1]){
      b.box(.331,.912,.041,wood,s*1.014,.269,.491);
      b.box(.25,.438,.03,'#94C6C1',s*1.014,.67,.523);
      b.box(.235,.221,.028,'#E99D2F',s*1.014,.349,.517);
      b.box(.35,.05,.101,slate,s*1.014,.246,.524);
    }
  }else{
    b.box(w+.06,.061,d+.064,'#AB2938',0,.23,0);
    for(const a of [-1,1]) b.box(.138,.071,.061,ivory,a*1.45,.427,.476,{glow:1.18});
    b.box(.45,.88,.044,ink,1.21,.235,.485);
    for(const x of [1.11,1.31])b.box(.156,.71,.023,'#76B0BA',x,.36,.509);
    b.box(2.43,.083,.04,ivory,-.298,1.145,.48);
  }
}

export default {
edinburgh:{
  ground:'#79627F',rim:'#3A2D55',floor:'setts',wear:'winter',reg:'eu',snow:.09,
  people:[
    {fixed:[-2.06,2.32,.42],top:'#BD3559',act:'sway',pre:'chat',f:1,hat:'beanie',hatC:ivory,scarf:'#FDB064'},
    {fixed:[-1.32,2.61,.19],top:'#28588D',act:'sway',pre:'sing',beard:1,hair:'#E7E2DC',f:0,hat:false},
    {fixed:[-.52,2.72,0],top:'#F49C41',act:'sway',pre:'clap',style:'curly',reg:'af',f:1,hat:false,age:'adult'},
    {fixed:[.27,2.58,-.2],top:'#218578',act:'sway',pre:'chat',glasses:1,f:0,outfit:'duffel',age:'adult'},
    {fixed:[1,2.25,-.46],top:'#99428D',act:'sway',pre:'sing',hair:'#E7E2DC',hat:false,f:1,style:'bob'},
    {fixed:[4.93,.48,-.77],pr:'tray',act:'still',always:1,top:'#256F78',hat:'cap',hair:'#361F1D',f:0},
    {fixed:[-4.92,.17,.22],act:'carry',always:1,top:'#245451',hat:'beanie',hatC:ink,f:0,beard:1,scarf:0},
    {pre:'chat',kid:1,top:'#FFCB48',act:'jump',hat:'beanie',hatC:coral,pr:'spark'},
    {fixed:[3.84,.93,.91],pr:'bag',act:'wave',pre:'chat',reg:'mix',f:1,style:'bun',hat:false,top:'#AD4359'},
    {fixed:[-3.59,1.19,.85],pre:'chat',reg:'sa',top:'#C65940',act:'clap',hat:'beanie',hatC:mint}
  ],
  build(b,k){
    edinburghCastle(b,k);
    for(const [x,z,w,h,c,ry] of [
      [1.73,-5.46,1.23,1.97,'#AB7171',-.07],[2.99,-5.18,1.31,3.34,'#955360',.08],
      [4.23,-4.31,1.12,2.71,'#C69D82',-.08],[5.47,-4.81,1.29,4.07,'#AA6B54',.135],
      [6.79,-4.24,1.16,3.29,'#976663',-.12]
    ]){
      k.house(b,x,z,w,h,1.56,c,slate,'step',{ry,lit:.43,door:wood});
      k.chimney(b,x-.42,z-.21,{y:h+.09,h:.77,c:'#674555'});
    }
    b.on(3.88,-6.61,{},b=>{
      b.box(.81,3.8,1,'#BF886F',0,0,0);
      b.box(.98,.11,1.16,'#E6BE94',0,3.73,0);
      b.cone(.65,1.57,'#41626E',0,3.81,0,{n:8});
      b.cyl(.016,.03,.43,gold,0,5.33,0);
      for(const x of [-.17,.17])b.box(.12,.49,.04,gold,x,3.05,.51,lit);
    });
    b.on(5.43,-1.53,{ry:-.19},b=>{
      b.box(2.86,2.69,1.8,'#9E5046',0,-.18,0);
      b.box(3,.19,2,slate,0,2.47,0);
      b.box(3.01,.099,2.01,'#8E7691',0,2.64,0);
      k.chimney(b,.94,-.44,{y:2.71,w:.34,h:.75});
      k.pool(b,0,1.45,2.17,'#FF9239',.55,.37);
      k.pool(b,0,1.24,1.8,'#FFAF56',.44,1.32);
      for(const side of [-1,1])k.lantern(b,.7*side,1.105,{y:1.48,s:.89});
      for(const x of [-.69,.69])b.box(.18,2.13,.19,'#D59B75',x,0,.96,hard);
      b.box(1.22,2.12,.07,'#FFB65A',0,0,.918,{glow:.96});
      b.box(1.72,.17,.33,ivory,0,2.1,1);
      b.at(.59,0,1,{ry:1.03},b=>{
        b.box(1.14,2,.09,'#316A68',-.57,0,0);
        for(const y of [.2,1.06])b.box(.86,.64,.07,'#215056',-.57,y,.06);
        b.sph(.065,gold,-.97,.94,.13,small);
      });
      for(const x of [-1.12,1.12])windowPane(b,x,1,.93,.42,.71);
    });
    // The piper's bag, chanter, blowpipe and three drones.
    b.on(-4.92,.17,{ry:.22},b=>{
      b.sph(.248,'#AE3546',-.206,.764,.314,{sx:1.21,sy:.84,sz:.71});
      for(const x of [-.36,-.23])b.rod([x,.617,.455],[x,.905,.455],.014,gold);
      for(const y of [.73,.816])b.rod([-.421,y,.487],[-.056,y,.487],.013,'#2B715F');
      for(let i=0;i<3;i++){
        const x=-.51-i*.145,y=2.22-i*.17;
        b.rod([-.27,.91,.27],[x,y,-.04],.046,ink);
        for(const u of [.63,.86,.97])b.sph(.057,ivory,-.27+(x+.27)*u,.91+u*(y-.91),.27-.31*u,small);
        b.cyl(.079,.052,.11,ink,x,y,0,{n:8});
      }
      b.rod([-.22,.78,.39],[.05,1.16,.241],.036,ink);
      b.rod([-.19,.876,.321],[.363,.601,.363],.043,ink);
    });
    k.spruce(b,-6.41,-1.84,1.26,0,1);
    k.pool(b,-4.95,.35,1.4,'#FFA158',.42,.77);
    k.spruce(b,-5.09,-1.48,.76);
    k.fence(b,-5.71,-.51,{w:3.26,c:'#784154'});
    k.bush(b,-6.68,-.08,{w:1.16,c:'#32675F'});
    k.bush(b,1.26,-.984,{w:1.07,c:'#2A5158'});
    k.bush(b,1.83,-.758,{w:.88,c:'#426568'});
    k.streetlamp(b,-3.86,-.11,{h:2.39});
    k.streetlamp(b,2.48,-.32,{h:2.11});
    k.puddle(b,-4.13,.77,{w:1.24,d:1.38});
    k.puddle(b,2.38,.69,{w:1.33,d:1.04});
    k.bench(b,-6.89,2.18,{w:1.81,ry:1.48,c:'#A3594A'});
    k.planter(b,-6.85,3.54,{flower:'#DC7694',c:'#54436D'});
    k.lantern(b,-6.28,3.97,{s:1.1});
    k.barrel(b,6.91,1.16,{s:.88});
    k.crate(b,6.81,1.89,{ry:-.21,h:.48});
    k.lantern(b,6.81,1.89,{y:.48});
    k.bush(b,6.95,3.76,{w:1.13});
    // A broad doorstep, woven mat and a sprig over the door.
    k.rug(b,5.32,.104,{w:1.82,d:.85,c:'#823449',border:'#D8A657'});
    b.on(5.43,-1.53,{ry:-.19},b=>{
      for(let j=0;j<14;j++){
        const a=j*TAU/14;
        b.sph(.099,j%2?'#236553':'#45856B',.203*cos(a),2.31+.203*sin(a),1.197,small);
        if(j%3===0)b.sph(.044,red,.2*cos(a),2.31+.2*sin(a),1.28,small);
      }
    });
    for(const a of [-1,1]){
      const x=5.91*a;
      k.slab(b,x-.054,x+.054,.08,4.84,'#AD8792',.015);
      for(let i=0;i<8;i++)k.slab(b,x-.193,x+.193,4.09+i*.049,4.115+i*.049,'#362B4C',.021);
    }
  },
  dyn(add,k){
    add(b=>{
      b.box(.99,.59,.03,'#2464B4',.49,-.585,0);
      for(const s of [-1,1])b.box(1.1,.083,.045,ivory,.49,-.332,0,{rz:s*.51});
    },(m,{t})=>{
      const a=2.75/k.R;
      m.position.set(-2.75-1.23*cos(a)-6.64*sin(a),k.arcY(-2.75)+6.64*cos(a)-1.23*sin(a),-4.41);
      m.rotation.set(.16*sin(t*3),.25*sin(t*3.4),a+.061*sin(t*3.4));
      m.scale.x=.94+.06*sin(t*4);
    });
  }
},

london:{
  ground:'#536D96',rim:'#22365B',floor:'paving',wear:'winter',reg:'mix',
  people:[
    {act:'toast',pr:'glass',f:1,style:'braids',top:'#277F76',hat:'beanie',hatC:gold,reg:'sa',age:'adult'},
    {fixed:[-4.58,2.1,.36],kid:1,act:'jump',pre:'up',hat:'beanie',hatC:red,pr:'spark',top:'#E34153'},
    {act:'up',top:'#C63869',f:1,hair:'#E7E2DC',hat:false,glasses:1,style:'bob'},
    {act:'phone',pr:'phone',top:'#325FAD',reg:'af',outfit:'puffer',scarf:ivory},
    {act:'toast',pr:'glass',beard:1,top:'#BA623A',f:0,age:'adult',hat:false},
    {fixed:[3.58,2.57,-.28],act:'clap',pre:'chat',hat:'cap',top:ivory,scarf:'#C84251'},
    {kid:1,act:'up',top:'#F4B750',hat:'beanie',hatC:'#285194'},
    {fixed:[4.98,1.26,-.58],act:'spark',pre:'up',pr:'spark',top:'#359696',hat:false,style:'locs',f:1,age:'adult'}
  ],
  build(b,k){
    sea(b,k,'#18416D',-1.42,['#366D97','#417BA6','#674F74']);
    bigBen(b,k);
    // Westminster's pale stone ribs, paired lancets and steep pavilion roofs.
    for(const [x,w,h,z] of [[.28,3.86,1.87,-6.27],[5.87,2.84,2.21,-5.75]]){
      b.on(x,z,{},b=>{
        const bays=x>1?5:7;
        b.box(w,h,1.14,'#B46A4E',0,0,0);
        b.box(w+.12,.149,1.27,'#F1B168',0,h-.091,0,hard);
        b.box(w+.11,.12,1.22,'#73444C',0,.43,0,hard);
        b.ext([[-w/2,0],[w/2,0],[w*.42,.414],[-w*.42,.414]],1.18,'#3D4968',0,h+.033,0);
        for(let i=0;i<=bays;i++){
          const dx=w*(i/bays-.5);
          b.box(.105,h+.317,.17,'#E8B36D',dx,0,.59,hard);
          b.cone(.125,.375,'#D4914F',dx,h+.317,.59,{n:4,ry:PI/4});
          if(!i)continue;
          for(const a of [-1,1]){
            const u=dx-w/(bays*2)+a*.092;
            b.box(.163,h-1,.084,ink,u,.677,.573);
            b.box(.097,h-1.14,.043,i%3?gold:'#547091',u,.733,.616,i%3?{glow:.94}:hard);
            b.box(.161,.035,.057,'#CD925F',u,1.05,.648);
          }
        }
        for(const a of [-1,1]){
          const u=a*(w*.5-.16),peak=h+(a<0?.46:.81);
          b.box(.54,peak,.78,'#CA8152',u,0,.26,hard);
          k.archWindow(b,u,.674,{w:.229,h:.656,y:peak-.817,c:'#F0BF73',lit:a>0});
          b.box(.67,.11,.84,'#E8AD74',u,peak-.03,.26,hard);
          b.cone(.48,.79,'#385768',u,peak+.07,.26,{n:4,ry:PI/4});
        }
      });
    }
    k.slab(b,-1.89,7.5,-7,-5.03,'#455779',.197,{water:false});
    k.slab(b,-1.89,7.5,-5.08,-5,'#8E8393',.221,{water:false});
    for(let i=0;i<5;i++){
      const x=-1.52+i*.742;
      b.on(x,-5.13,{},b=>b.cyl(.079,.116,.13,'#505A7C',0,.197,0,{n:8}));
    }
    k.slab(b,2.18,4.52,-5.05,-3.84,'#745D66',.156,{water:false});
    // Break the two reflections into tapering streaks along the current.
    for(const [x,z,c] of [[-5.22,-3.98,'#56B5FF'],[-3.72,-3.96,'#8CD7FF'],[-2.34,-3.91,'#609AFF'],[3.21,-3.74,'#FFAD4D'],[4.08,-3.67,'#FFD682']]){
      for(let j=0;j<12;j++){
        const w=.08+.27*(1-j/12),u=x+.17*sin(j*4.29+x),v=z+j*.191;
        k.slab(b,u-w,u+w,v,v+.032+.032*(j%2),c,.069,{glow:.67+.23*cos(j*2.7)});
      }
    }
    // The London Eye, supported from one bank.
    b.on(-3.85,-5.09,{},b=>{
      b.box(3.7,.32,1.23,'#738BAB',0,0,0);
      b.box(3.59,.055,.073,'#80D6FF',0,.185,.619,{glow:1.27});
      for(const q of [-1,1])b.rod([q*1.32,.19,.346],[0,3.31,.602],.045,'#6FCDFF',{glow:1.14});
      for(const q of [-1,1])b.rod([q*1.32,.19,.21],[0,3.31,.48],.132,'#CFD5ED');
      b.cyl(.3,.3,.85,'#E7EAED',0,3.31,.14,{mid:1,rx:PI/2});
    });
    k.slab(b,-7.5,7.5,-1.61,-.458,'#3F4762',.061,{water:false});
    for(const z of [-1.61,-.519])k.slab(b,-7.5,7.5,z,z+.09,'#C0B4A8',.084);
    b.on(6.57,-.006,{ry:-.36},b=>{
      b.box(1.03,2.23,.99,red,0,0,0);
      b.box(1.11,.115,1.053,'#943045',0,0,0);
      k.pool(b,-.23,.68,1.53,'#FF8055',.44,.26);
      b.dome(.66,red,0,2.22,0,{sy:.35,sx:.85,sz:.85,n:12});
      b.box(1.13,.119,1.11,'#BB2633',0,2.18,0);
      for(const x of [-.472,.472])b.box(.059,2.14,.074,'#F04943',x,.067,.51);
      b.box(.954,.045,.089,'#A11F38',0,1.831,.524);
      for(let i=0;i<4;i++)b.at(0,0,0,{ry:i*PI/2},b=>{
        b.box(.83,.19,.05,ivory,0,1.92,.516,lit);
        for(let j=-1;j<=1;j++)for(let n=0;n<6;n++)b.box(.217,.219,.044,n===5?'#FFBF69':'#FFA25A',j*.274,.19+n*.276,.505,{glow:n===5?.96:.61,noPool:true});
      });
      b.box(.055,.23,.06,gold,.441,.78,.544);
    });
    for(const a of [-1,1]){
      const x=a*4.48;
      k.railing(b,x,-.275,{w:2.86,h:.67,cap:gold});
      k.streetlamp(b,a*3.06,-.193,{style:'globe',h:2.54});
      k.puddle(b,a*3.06,.87,{w:1.83,d:.94,light:'#FFAC5C'});
      const u=a*6.18;
      k.slab(b,u-.078,u+.078,.32,4.86,'#8B98AE',.012);
      for(let i=0;i<8;i++)k.slab(b,u-.213,u+.213,4.16+i*.043,4.182+i*.043,ink,.02);
    }
    k.tree(b,-6.48,-.01,1.26,'#38667A');
    k.lantern(b,-6.32,.81,{s:1.06});
    k.pool(b,3.1,-3.39,1.63,'#FFB14C',.56,.36);
    k.bush(b,-6.8,.24,{w:1.11});
    k.bench(b,-6.93,2.23,{ry:1.47,c:'#894350'});
    k.bicycle(b,6.91,2.35,{ry:-1.38,c:'#E4544E'});
    k.planter(b,6.89,3.76,{c:slate,flower:'#FF786E'});
    k.planter(b,-6.94,3.82,{c:'#2E465F',flower:gold});
    k.puddle(b,-5.22,3.61,{w:1.61,d:1.14,light:'#68BDFA'});
    k.puddle(b,5.63,1.19,{w:1.19,d:.81,light:'#FF935D'});
  },
  dyn(add,k){
    clockHands(add,k);
    for(const [x,c] of [[-3.87,'#61C1FF'],[3.58,'#FFBF64']])add(b=>{
      for(let i=0;i<7;i++){
        const w=.179+.076*cos(i*2.99);
        b.box(w*2,.011,.042,c,.32*sin(i*1.6),0,i*.218,{glow:1.04});
      }
    },(m,{t,s})=>{
      m.position.set(x+.118*sin(t*1.9+x),k.arcY(x)+.082,-3.32+.071*cos(t*1.1));
      m.rotation.z=-x/k.R;
      m.scale.x=.71+.159*sin(t*2.3)+(s>=0&&s<60?.45*(1+cos(s*PI/2)):0);
    });
    add(b=>{
      for(const r of [2.67,2.53])b.tor(r,.043,r>2.6?'#57C8FF':'#417BFF',0,0,0,{n:80,m:5,glow:1.48});
      for(let i=0;i<32;i++)b.at(0,0,0,{rz:i*TAU/32},b=>{
        b.rod([0,0,.08],[.26,2.54,0],.016,'#7AABEB');
        b.rod([0,2.67,0],[.49,2.48,0],.017,ivory);
        b.sph(.148,'#3575D1',0,2.766,0,{...small,sx:1.43,glow:1.2});
        b.sph(.098,i%4?'#BFEAFF':ivory,0,2.773,.082,{...small,sx:1.48,glow:1.3});
      });
      b.tor(.288,.041,'#8DE7FF',0,0,.568,{n:26,m:5,glow:1.68});
      b.sph(.21,'#72A2FF',0,0,.576,{glow:1.24});
    },(m,{t})=>{
      const a=3.85/k.R;
      m.position.set(-3.85-3.31*sin(a),k.arcY(-3.85)+3.31*cos(a),-5.09);
      m.rotation.z=-t*.019;
    });
    add(b=>transport(b,false),(m,{t})=>{
      const x=(t*1.64+6.84)%19-9.5;
      m.position.set(x,k.arcY(x)+.063,-1.052);
      m.rotation.z=-x/k.R;
      m.visible=Math.abs(x)<7.46;
    });
  },
  bell:{every:4,from:0,to:44}
},
reykjavik:{
  ground:'#98B5CB',rim:'#254869',wear:'winter',floor:'snow',reg:'eu',snow:.33,
  people:[
    {fixed:[-2.03,.33,.79],top:'#BE4339',scarf:ivory,hat:'beanie',hatC:'#2D5A76',act:'clap',pre:'chat',f:1,style:'braids'},
    {fixed:[2.02,.37,-.81],top:'#246982',outfit:'duffel',scarf:gold,hat:'beanie',hatC:'#B84437',act:'sing',pre:'clap',hair:'#E7E2DC',beard:1,f:0},
    {fixed:[-5.21,2.85,.56],kid:1,act:'jump',pr:'spark',top:'#E8A339',hat:'beanie',hatC:mint},
    {fixed:[4.33,2.59,-.57],act:'spark',pr:'spark',top:'#855491',hat:'beanie',hatC:gold,reg:'mix',age:'teen'},
    {fixed:[-4.55,.62,.65],act:'cheer',pre:'chat',top:ivory,outfit:'wool',hat:'beanie',hatC:coral,scarf:'#33867C'},
    {fixed:[3.02,1.74,-.55],act:'dance',top:'#C24D49',style:'pony',hat:false,f:1,age:'adult'},
    {fixed:[-1.42,3.54,.46],act:'wave',kid:1,top:'#368F86',hat:'fur'},
    {fixed:[1.65,3.06,-.55],act:'up',top:'#38649D',reg:'mix',hat:'beanie',hatC:ivory},
    {fixed:[-3.04,2.24,.57],act:'toast',pr:'cup',top:'#944269',hat:false,style:'bun',f:1,glasses:1}
  ],
  build(b,k){
    // Hallgrímskirkja's stepped wings and tapering belfry.
    b.on(-2.97,-5.31,{s:.938},b=>{
      const stone='#8EAEC7',edge='#D1E6EB';
      for(const s of [-1,1])for(let i=0;i<11;i++){
        const u=i/10,h=1.44+3.46*(1-u)**2+.26*(1-u),x=s*(.64+.201*i);
        b.box(.197,h,1.1,stone,x,0,-u*.43,hard);
        b.cyl(.084,.093,h+.12,edge,x,0,.61-u*.43,{n:7});
        b.cyl(.087,.087,.063,snow,x,h+.078,.61-u*.43,{n:7});
        if(i%2===0)b.box(.049,h*.355,.041,'#FFB16A',x,.26,.735-u*.43,{glow:.79});
        b.box(.045,h*.53,.045,'#66749F',x,.26,.7-u*.43);
      }
      b.box(1.09,5.64,1.42,stone,0,0,0);
      b.ext([[-.56,0],[0,1.43],[.56,0]],1.45,edge,0,5.61,0);
      for(const s of [-1,1]){
        b.box(.118,5.73,.14,edge,s*.5,0,.72,hard);
        b.box(.051,2.56,.04,'#7687A7',s*.34,1.68,.73);
      }
      for(let j=-1;j<=1;j++){
        b.box(.122,.62,.06,'#4A5577',j*.226,5.16,.745);
        b.box(.062,.47,.02,gold,j*.226,5.23,.783,lit);
      }
      b.cyl(.33,.33,.06,slate,0,4.63,.744,{rx:PI/2,mid:1,n:22});
      b.cyl(.265,.265,.039,ivory,0,4.63,.79,{rx:PI/2,mid:1,glow:1,n:22});
      for(let i=0;i<12;i++)b.at(0,4.63,.818,{rz:i*TAU/12},b=>b.box(.024,.052,.018,slate,0,.198,0));
      b.rod([0,4.63,.82],[-.011,4.86,.82],.022,ink);
      b.rod([0,4.63,.82],[.02,4.78,.82],.022,ink);
      b.cone(.82,1.47,'#728798',0,5.75,0,{n:4,ry:PI/4,sz:1.26});
      b.cyl(.022,.038,.41,edge,0,7.13,0,{n:6});
      b.box(.28,.044,.048,edge,0,7.39,0);
      b.box(.226,1.966,.047,'#697FA1',0,1.569,.728);
      for(const a of [-1,0,1])b.box(.037,1.84,.041,'#FFBA68',a*.081,1.64,.758,{glow:.94});
      b.box(.76,1.17,.05,'#A66B42',0,0,.73);
      b.box(.48,.99,.043,gold,0,0,.78,lit);
      b.box(.046,.99,.036,wood,0,0,.819);
      b.box(.88,.16,.3,edge,0,1.127,.842);
      k.pool(b,0,1.18,1.98,'#FFAD55',.53,.61);
      for(const a of [-1,1])k.pool(b,1.06*a,.81,1.12,'#8AF9FC',.29,1.86);
      k.steps(b,0,.83,{w:1.55,d:.88,n:3,h:.31});
    });
    for(const [x,z,w,h,col] of [
      [-6.31,-3.93,1.86,1.62,'#BF4744'],[1.33,-5.13,1.64,1.22,'#CE893C'],
      [3.47,-4.41,2.14,2.02,'#217C87'],[5.99,-3.72,1.93,1.37,'#CA4354']
    ]){
      cottage(b,k,x,z,0,w,h,col,true);
      k.snowbank(b,x+.05,z+.73,{w:w*.83,h:.18});
    }
    k.spruce(b,-5.57,-1.85,1.07,1);
    k.spruce(b,4.93,-1.78,.91,1,1);
    k.spruce(b,6.42,-1.55,1.17,1);
    for(const a of [-1,1]){
      k.fence(b,a*5.61,-.87,{w:2.86,c:'#36677B'});
      k.snowbank(b,a*5.74,-.71,{w:2.69,h:.28,d:1.17});
      k.streetlamp(b,a*4.33,-.77,{h:2.27,style:'swan',ry:a>0?PI:0});
      k.snowbank(b,a*4.36,-.63,{w:.97,h:.17});
      k.snowbank(b,a*6.79,4.03,{w:1.62,h:.29,d:1.54});
      k.snowbank(b,a*5.71,4.63,{w:1.93,h:.16});
      k.snowbank(b,a*4.32,4.81,{w:1.38,d:.52,h:.089});
      k.lantern(b,a*6.25,3.67,{s:1.13});
    }
    k.bench(b,6.95,1.82,{ry:-PI/2,snow:1,c:'#935144'});
    k.footprints(b,1.13,.97,{ry:.84,n:13,stride:.359});
    k.footprints(b,-4.9,.13,{ry:-.196,n:12,stride:.367});
    k.footprints(b,-.78,1.16,{ry:-.67,n:12,stride:.354});
    k.footprints(b,.74,2.03,{ry:-.187,n:9,stride:.306,s:.76});
    // A stack of split birch. Bark, sawn ends and a blanket of snow.
    b.on(-6.92,1.65,{ry:1.28},b=>{
      for(let row=0;row<3;row++)for(let j=0;j<5-row;j++){
        const x=(j-2+row*.5)*.298,y=.163+row*.259,d=.674+.14*cos(j*3.4+row);
        b.cyl(.15,.15,d,'#774336',x,y,0,{n:9,rx:PI/2,mid:true});
        b.cyl(.124,.12,.019,'#DEA375',x,y,d*.5,{n:9,rx:PI/2,mid:true});
        b.tor(.071,.008,'#B37556',x,y,d*.5+.011,{n:9,m:3});
      }
      k.snowbank(b,.01,0,{w:1.01,h:.12,d:.71,y:.804});
    });
    k.pool(b,0,-.58,3.29,'#FF741D',1.07,.28);
    k.pool(b,0,-1.05,2.31,'#FF9D37',.64,.98);
    k.pool(b,0,.87,2.14,'#FFA548',.47,.22);
    b.on(0,-1.04,{},b=>{
      // Thawed snow at the edge, ash and a bed of coals at the centre.
      const rand=k.rng(282);
      for(let i=0;i<32;i++){
        const a=i*TAU/32,r=1.38+rand()*.176;
        b.sph(.321,i%3?'#8E8892':'#B3BAC7',r*cos(a),.002,r*sin(a),
          {n:7,m:4,sx:.98,sz:.943,sy:.11,noAO:true});
      }
      b.cyl(1.37,1.38,.059,'#754F4B',0,-.025,0,{n:24});
      b.cyl(1.074,1.121,.054,'#462E46',0,.031,0,{n:24});
      for(let i=0;i<36;i++){
        const a=i*2.4,r=Math.sqrt(i/36)*.879;
        b.sph(.126,i%3?'#D64B27':'#FFB541',r*cos(a),.121,r*sin(a),{...small,sy:.58,glow:1.18});
      }
      for(let i=0;i<17;i++)b.at(0,0,0,{ry:i*TAU/17},b=>{
        b.sph(.249,i%2?'#766474':'#655468',0,.151,1.1,{...small,sy:.81});
      });
      for(let i=0;i<9;i++)b.at(0,0,0,{ry:i*TAU/9},b=>{
        b.rod([0,.22,.91],[.06,1.153,.203],.128,'#713A2B');
        b.rod([0,.204,.925],[.006,.25,.895],.127,'#EC974F');
        b.rod([0,.19,.81],[0,.24,-.81],.112,'#A55232');
      });
    });
  },
  dyn(add,k){
    // Stagger the peaks of the tongues of flame so the heart stays bright.
    for(let i=0;i<10;i++)add(b=>{
      const r=i===0?.62:i<6?.356:.247;
      const g=new k.THREE.LatheGeometry([[.64,0],[1,.2],[.86,.41],[.53,.59],[.28,.79],[0,1]]
        .map(([w,y])=>new k.THREE.Vector2(r*w,y)),9).toNonIndexed();
      const p=g.attributes.position;
      for(let j=0;j<p.count;j++){
        const y=p.getY(j);
        p.setX(j,p.getX(j)+r*(.66*sin(8.9*y+i)*y+.37*y*y));
      }
      g.computeVertexNormals();
      b.geo(g,ivory,0,0,0,{glow:1});
      const {color,position}=g.attributes;
      const base=new k.THREE.Color(i<6?'#FFD34C':'#FFF8AA');
      const tip=new k.THREE.Color(i===0?'#FF5832':i<6?'#FF8322':'#FFBD32');
      for(let j=0;j<position.count;j++){
        const c=base.clone().lerp(tip,position.getY(j));
        color.setXYZ(j,c.r,c.g,c.b);
      }
    },(m,{t})=>{
      const a=i*2.4,r=i===0?0:i<6?.397:.559;
      m.position.set(r*cos(a),.153,-1.04+r*sin(a)+(i>=6?.157:0));
      m.rotation.z=sin(t*3.1+i)*.121-.14*cos(a);
      m.rotation.y=sin(t*2.7+i)*.21;
      m.scale.y=(i===0?2.79:i<6?1.98:1.21)*(.95+.134*sin(t*5+i)+.1*sin(t*7.9-i));
    });
    for(let i=0;i<6;i++)add(b=>{
      for(let j=0;j<6;j++)b.sph(.019+(j%3)*.008,j%2?'#FF913F':gold,.73*sin(j*7.3+i),.83*cos(j*2.8),.54*sin(j*3),{n:5,m:3,sy:1.7,glow:1.9});
    },(m,{t})=>{
      const u=(t*.69+i/6)%1;
      m.position.set(u*.66+.187*sin(t*2+i),1.32+u*2.68,-1.04);
      m.scale.set(1+.26*u,1,1).multiplyScalar(Math.min(1,(1-u)*3.2));
    });
  }
},

lisbon:{
  ground:'#BC907B',rim:'#743E54',floor:'sandstone',wear:'mild',reg:'eu',
  people:[
    {fixed:[-1.42,.27,.59],always:1,act:'eat',top:'#BB3455',hat:false,style:'sweep',coat:1,scarf:'#FED68B',f:0},
    {fixed:[.43,.34,-.73],always:1,act:'eat',top:'#197F80',style:'pony',hat:false,f:1,reg:'af',outfit:'cardigan'},
    {fixed:[-.5,-.136,.01],act:'clap',pre:'chat',top:ivory,stripe:'#337AA6',hair:'#E7E2DC',hat:false,f:0,glasses:1},
    {fixed:[-3.54,2.25,.42],kid:1,act:'jump',top:'#F0AA35',hat:'party',pr:'spark'},
    {act:'clap',top:'#EB735A',reg:'mix',age:'adult'},
    {kid:1,act:'wave',top:'#3787C2',hat:'cap'},
    {act:'sing',top:'#477F83',style:'bob',hat:false,f:1},
    {act:'toast',pr:'glass',top:'#85629C',dress:1,f:1,scarf:'#FFD27A',hat:false},
    {fixed:[4.35,1.08,-.43],act:'wave',reg:'mix',f:1,hat:false,style:'bun',coat:1,top:'#BF4651'}
  ],
  build(b,k){
    const terra='#C1563B',cream='#FFEDC4',blue='#266899';
    // Climbing roofs, glazed tiles and white sashes.
    for(const [i,[x,z,h,c,ry]] of [
      [-6.61,-4.24,3.54,'#D77A65',.077],[-5.19,-5.43,4.07,'#E7A449',.148],
      [-3.71,-4.23,3.32,'#55A2AE',-.08],[-2.23,-4.81,2.73,'#EC987C',.074],
      [-.78,-3.93,2.16,'#E6A93C',-.128],[-.18,-6.07,1.74,'#CA6957',.18]
    ].entries()){
      b.on(x,z,{ry},b=>{
        b.box(1.49,h+.31,1.59,c,0,-.31,0);
        b.ext([[-.86,0],[-.47,.39],[.47,.39],[.86,0]],1.86,terra,0,h,0);
        b.box(1.68,.079,1.84,cream,0,h-.05,0);
        b.box(1.023,.074,1.92,'#E98359',0,h+.357,0);
        for(let j=0;j<7;j++)b.cyl(.05,.05,1.91,'#D46B4B',(j-3)*.131,h+.38,0,{n:6,mid:true,rx:PI/2});
        b.box(.19,.62,.22,cream,.36,h,-.35,hard);
        b.box(.29,.084,.3,terra,.36,h+.6,-.35);
        for(let j=0;j<Math.floor((h-.15)/.82);j++){
          const y=h-.69-j*.82;
          for(const s of [-1,1]){
            windowPane(b,s*.35,y,.81,.365,.43,(i+j+s+1)%3!==1,cream);
            b.box(.58,.067,.21,cream,s*.35,y-.112,.86);
            for(const a of [-1,1]) b.box(.08,.51,.047,'#336079',s*.35+a*.273,y-.04,.833);
          }
          if(j%2)k.balcony(b,0,.849,{w:1.28,d:.283,y:y-.093,c:'#32465C'});
          if(j%2===0){
            b.box(1.43,.148,.029,cream,0,y-.27,.8);
            for(let q=-4;q<=4;q++)b.box(.091,.091,.022,blue,q*.158,y-.239,.825,{rz:PI/4});
          }
        }
      });
    }
    // Arco da Rua Augusta.
    b.on(3.24,-4.57,{ry:-.1,s:.926},b=>{
      const stone='#F8DCAE',shadow='#BF9773',w=1.06,depth=1.12;
      arch(b,0,2.34,0,w,1.52,depth,stone);
      arcadeTrim(b,0,2.34,.59,w,.11,shadow);
      for(let j=-5;j<=5;j++){
        const a=j*PI/11;
        b.box(.238,.227,.15,j%2?stone:cream,1.119*sin(a),2.34+1.119*cos(a),.642,{rz:-a,mid:true});
      }
      for(const s of [-1,1]){
        b.box(1.17,3.86,depth,stone,s*1.635,0,0,hard);
        for(const x of [1.32,1.94]){
          b.cyl(.145,.186,2.82,ivory,s*x,.44,.662,{n:10});
          for(const y of [.35,3.19])b.box(.433,.19,.45,cream,s*x,y,.66,hard);
          b.box(.458,.36,.48,shadow,s*x,0,.66,hard);
        }
        b.box(.29,.79,.05,'#824F43',s*1.632,1.31,.576);
        b.box(.16,.55,.037,gold,s*1.632,1.47,.612,lit);
        b.box(.568,.45,.73,stone,s*1.69,4.11,0,hard);
        b.sph(.176,ivory,s*1.69,4.67,0,small);
        k.pool(b,s*1.46,1.09,2.25,'#FFB158',.54,1.89);
        const wing=s>0?1.913:.866;
        b.box(wing,2.77,.97,'#E1A243',s*(2.18+wing/2),0,-.077,hard);
        b.box(wing+.11,.15,1.27,cream,s*(2.18+wing/2),2.76,-.07);
        for(const x of s>0?[2.62,3.49]:[2.62]){
          k.archWindow(b,x*s,.444,{w:.586,h:1.39,y:.075,c:cream,lit:x<3});
          windowPane(b,x*s,1.917,.437,.445,.636,x>3,cream);
        }
      }
      for(const y of [3.41,3.83,4.08])b.box(4.78,.133,1.84,cream,0,y,.09,hard);
      b.box(4.44,.234,1.4,stone,0,3.86,.074,hard);
      for(let j=-10;j<=10;j++)b.box(.092,.124,.12,cream,j*.202,3.964,.793);
      b.box(2.42,.85,1.28,stone,0,4.11,0);
      b.box(2.63,.12,1.43,ivory,0,4.9,0,hard);
      // Arms and laurels face the square. Three figures crown the attic.
      b.ext([[-.345,.291],[-.317,-.087],[0,-.359],[.317,-.087],[.345,.291]],.121,shadow,0,4.587,.701);
      b.ext([[-.26,.224],[-.23,-.047],[0,-.273],[.23,-.047],[.26,.224]],.051,cream,0,4.587,.776);
      for(const [x,y] of [[0,0],[0,.121],[0,-.121],[-.129,0],[.129,0]]){
        b.sph(.051,blue,x,4.603+y,.822,{...small,sy:1.19,sz:.26});
      }
      for(const a of [-1,1])for(let j=0;j<6;j++){
        b.sph(.109,ivory,a*(.34+.129*j),4.371+.117*sin(j*.7),.684,
          {...small,sx:1.29,sy:.67,rz:a*(.64-.113*j)});
      }
      b.box(.88,.183,.81,stone,0,4.986,0);
      for(const a of [-1,0,1]){
        const y=a?5.01:5.145,h=a?.596:.791;
        b.lathe([[.26,0],[.211,h*.32],[.128,h*.64],[.181,h*.83],[.108,h],[.06,h]],ivory,a*.706,y,0,{n:9});
        b.sph(.142,ivory,a*.706,y+h+.105,0,{...small,sy:1.21});
        if(a)b.rod([a*.77,5.46,0],[a*.39,5.66,0],.064,ivory);
        else for(const d of [-1,1]){
          b.rod([d*.11,5.796,0],[d*.63,5.95,0],.063,ivory);
          b.tor(.118,.031,cream,d*.678,5.889,0,{n:12,m:4,rx:.96});
        }
      }
    });
    // The rails and the trolley wire use the same gradient as the tram.
    const grade=x=>.68-.077*x;
    for(let i=-15;i<15;i++){
      const x=i*.5+.25,y=grade(x),slope=-x/k.R-.077;
      b.at(x,k.arcY(x)+y,-1.26,{rz:slope},b=>{
        b.box(.517,y+.27,1.53,'#984D49',0,-y-.27,0,hard);
        b.box(.516,.067,1.61,'#E7BF9E',0,0,0);
        b.box(.53,.04,.05,'#E8B899',0,-.096,.761);
        for(const a of [-1,1]){
          b.box(.517,.039,.079,slate,0,.063,a*.335);
          b.box(.517,.014,.036,'#A9B6C7',0,.096,a*.335,{shiny:true});
        }
        // Glazed azulejo running bond on the retaining wall.
        if(y>.309)for(const a of [-1,1]){
          b.box(.236,.232,.053,'#F1D6A4',a*.124,-.348,.773);
          b.box(.134,.134,.027,blue,a*.124,-.298,.804,{rz:PI/4});
          b.box(.055,.055,.028,ivory,a*.124,-.258,.822,{rz:PI/4});
        }
        if(i%3===0 && y>.68)b.box(.28,y-.402,.18,'#BE7361',0,-y,.758,hard);
      });
    }
    const wire=x=>[x,k.arcY(x)+grade(x)+2.119,-1.26];
    b.tube([-7.5,-5,-2.5,0,2.5,5,7.5].map(wire),.018,ink,{seg:36});
    for(const x of [-6.91,1.08,6.72])b.on(x,-2.17,{},b=>{
      const y=grade(x)+2.087;
      b.cyl(.04,.066,y+.17,'#31535E',0,0,0,{n:8});
      b.box(.063,.063,1.02,'#31535E',0,y,.44);
      b.rod([0,y-.53,0],[0,y,.75],.025,'#31535E');
    });
    for(const z of [.05,.35,4.08,4.39])k.slab(b,-7.5,7.5,z,z+.104,'#514760',.018);
    for(let i=-21;i<=21;i++)b.on(i*.344,4.289,{ry:PI/4},b=>{
      b.box(.152,.022,.152,'#48405C',0,.007,0);
      if(i%2===0)b.box(.084,.014,.084,'#E1B999',0,.025,0);
    });
    for(const a of [-1,1]){
      k.streetlamp(b,a*4.86,-.04,{h:2.24});
      k.planter(b,a*5.59,-.079,{c:terra,flower:'#FF5171',s:1.15});
      k.planter(b,a*6.92,3.88,{c:blue,flower:gold});
    }
    k.cafeTable(b,-6.84,2.09,{lit:true});
    k.chair(b,-6.88,1.34,{ry:.27,c:'#258C97'});
    k.chair(b,-6.91,2.88,{ry:2.61,c:'#258C97'});
    k.bench(b,6.94,2.02,{ry:-1.55,c:'#216B82'});
    k.bicycle(b,6.57,.108,{ry:.15,c:terra});
    k.tree(b,6.92,-3.1,1.38,'#25796D','#FA9277');
    k.bush(b,6.54,-2.61,{w:1.55});
    k.pool(b,3.17,-2.7,2.24,'#FFAF55',.66,.714);
    k.slab(b,1.69,4.57,-7,-2.26,'#B58673',.075,{floor:'paving',water:false});
    k.streetlamp(b,2.45,-5.7,{h:1.53,s:.82});
    k.streetlamp(b,3.93,-6.29,{h:1.46,s:.72});
    k.puddle(b,-4.81,.94,{w:1.26,d:.84});
    k.puddle(b,4.78,.93,{w:1.72,d:.71});
    // Two plates of twelve raisins on a blue and white cloth.
    k.table(b,-.5,.524,wood);
    b.on(-.5,.524,{},b=>{
      b.box(1.39,.032,.743,ivory,0,.679,0);
      b.box(1.385,.27,.035,'#2768A0',0,.435,.352);
      for(let j=-4;j<=4;j++)b.box(.098,.098,.021,cream,.147*j,.522,.38,{rz:PI/4});
      for(const a of [-1,1]){
        b.cyl(.228,.165,.049,blue,.394*a,.711,.074,{n:18});
        b.cyl(.199,.196,.016,ivory,.394*a,.753,.074,{n:18});
      }
      k.lantern(b,0,.033,{s:.75,y:.712});
      k.pool(b,0,.27,1.84,'#FFA447',.63,.37);
    });
  },
  dyn(add,k){
    // Each chime takes a raisin from both dishes. They reappear for the
    // neighbours sharing the next plate after the midnight sequence.
    for(let i=0;i<12;i++)add(b=>{
      const r=i<8?.143:.072,t=i*PI/(i<8?4:2);
      for(const a of [-1,1])b.sph(.042,i%2?'#582239':'#823C34',a*.394+r*cos(t),0,.074+r*sin(t),
        {...small,sy:.78,sz:1.19,ry:-t});
    },(m,{s})=>{
      m.position.set(-.5,k.arcY(-.5)+.796,.524);
      m.rotation.z=.5/k.R;
      const bite=Math.max(0,Math.min(1,(s-i*4-.22)*4));
      const refill=Math.max(0,Math.min(1,(s-62)*.6));
      m.scale.y=1-bite+refill;
      m.visible=m.scale.y>.001;
    });
    add(b=>transport(b,true),(m,{t})=>{
      const x=9.11-(t*1.21+6.46)%18.22;
      m.position.set(x,k.arcY(x)+.786-x*.077,-1.26);
      m.rotation.z=-x/k.R-.077;
      m.visible=Math.abs(x)<7.46;
    });
  },
  bell:{every:4,from:0,to:44}
},
mindelo:{
  ground:'#B5735F',rim:'#753F55',floor:'setts',wear:'summer',reg:'af',
  people:[
    {fixed:[-4.501,-.41,.25],fy:.454,act:'guitar',always:1,pl:'guitar',f:0,top:'#E75C49',hat:'boater',hair:'#48332D',age:'adult'},
    {fixed:[-3.32,-.198,.055],fy:.46,act:'sing',always:1,top:'#FFC857',f:1,style:'curly',dress:1,dots:'#FFF0AD',hat:false,age:'adult',s:1.04},
    {fixed:[-2.297,-.423,-.279],fy:.454,act:'drum',always:1,pr:'drum',top:'#28A298',hat:false,f:0,beard:1,age:'adult'},
    {fixed:[-.918,3.051,.419],act:'dance',pre:'dance',f:1,top:'#37B6AA',dress:1,dots:ivory,style:'braids',hat:false},
    {fixed:[-5.39,2.08,.51],act:'dance',pre:'dance',top:'#E99034',f:0,hat:false,hair:'#E7E2DC',glasses:1},
    {fixed:[1.66,1.57,-.41],act:'clap',f:1,top:'#E05D77',reg:'mix',hat:false,style:'bun'},
    {fixed:[.35,3.58,-.54],act:'jump',kid:1,hat:'cap',top:ivory,stripe:'#4470AA'},
    {fixed:[4.891,2.539,-.66],pre:'dance',act:'dance',top:'#5463B6',f:0,hat:false,style:'short'},
    {fixed:[3.38,1.845,.27],act:'dance',top:coral,kid:1,style:'bun',f:1,hat:false}
  ],
  build(b,k){
    sea(b,k,'#16566C',-.38,['#418A9E','#509DA8','#C6885C']);
    // Monte Cara's reclining profile across the bay.
    b.on(3.51,-6.44,{},b=>{
      const profile=[[-4.34,.14],[-3.29,1.04],[-2.8,1.15],[-1.88,2.1],[-1.25,2.55],[-.61,2.66],[-.33,2.99],[.06,3.04],[.34,2.81],[.63,2.92],[1.08,3.62],[1.32,3.52],[1.58,2.94],[1.95,2.75],[2.28,2.81],[2.93,2.43],[3.32,1.23],[3.91,.11]];
      mountain(b,k,profile.map(([x,y])=>[x,y*.931]),['#73556B','#805968','#664C68','#936167','#534760'],1.39);
      // A broken string of lights on the far side of the harbour.
      for(let j=0;j<25;j++){
        const w=.207+.087*cos(j*4.86),h=.14+.17*(1+sin(j*3.1))+.08*cos(j*2.7);
        b.box(w,h,.312,j%3?'#5F4F70':'#735D6F',.262*(j-12),.018,1.33,hard);
        if(j%3)b.box(w*.36,.071,.034,gold,.262*(j-12),h*.51,1.49,{glow:.93});
      }
    });
    k.slab(b,-7.5,.63,-6.2,-.25,'#A4685B',.063,{floor:'paving',water:false});
    for(const [x,z,w,h,col,trim,ry] of [
      [-6.19,-3.96,2.19,3.22,'#DF9137','#2B858B',.134],
      [-3.28,-4.77,3.46,4.66,'#EC7469','#295376',.032],
      [-.54,-4.09,1.86,3.14,'#3EA59D','#284E76',-.135]
    ]){
      b.on(x,z,{ry},b=>{
        const r=w/2;
        b.box(w,h,1.69,col,0,0,0);
        b.box(w+.182,.14,1.88,ivory,0,h,0,hard);
        b.box(w+.12,.102,1.83,'#BA593E',0,h+.14,0);
        for(const s of [-1,1])b.box(.134,h,.157,ivory,s*(r-.076),0,.87,hard);
        const cols=w>3?3:2;
        for(let i=0;i<cols;i++){
          const dx=(i-(cols-1)/2)*(w-.39)/cols;
          b.box(.705,1.24,.104,ivory,dx,.08,.879);
          b.box(.568,1.19,.056,trim,dx,.08,.933);
          b.cyl(.35,.35,.079,ivory,dx,1.32,.877,{rx:PI/2,mid:1,n:18});
          b.cyl(.27,.27,.078,gold,dx,1.32,.93,{rx:PI/2,mid:1,n:18,glow:.94});
          b.box(.471,.972,.068,i?'#183D56':'#D38550',dx,.12,.981,hard);
          b.box(.391,.44,.036,gold,dx,.574,1.019,{glow:i?.87:1.08});
          b.box(.029,.483,.04,trim,dx,.554,1.043);
          b.box(.034,.457,.03,trim,dx,1.092,.98);
          b.box(.55,.029,.03,trim,dx,1.302,.98);
          windowPane(b,dx,2.02,.853,.457,.793,i!==1);
          for(const s of [-1,1]){
            b.box(.164,.89,.059,trim,dx+s*.353,1.966,.884);
            for(let j=0;j<5;j++)b.box(.17,.032,.035,'#76B6A2',dx+s*.353,2.061+j*.16,.928);
          }
          if(h>4){
            windowPane(b,dx,3.533,.874,.486,.72,i!==1);
            b.box(.729,.081,.198,ivory,dx,3.44,.933);
            for(const a of [-1,1])b.box(.125,.786,.077,trim,dx+a*.368,3.489,.894);
          }
        }
        if(x>-.8)b.at(r,0,0,{ry:PI/2},b=>{
          for(const a of [-1,1]){
            windowPane(b,a*.364,1.974,.025,.413,.691,a>0,ivory);
            b.box(.568,.077,.131,ivory,a*.364,1.846,.071);
          }
          k.archWindow(b,0,.033,{w:.577,h:1.04,y:.34,c:ivory,lit:false});
        });
        // Long, striped balcony and wrought-iron balusters.
        b.box(w-.18,.106,.65,ivory,0,1.821,1.079);
        b.box(w-.18,.052,.054,trim,0,2.33,1.389);
        for(let j=0;j<=16;j++)b.box(.034,.449,.035,trim,(w-.224)*(j/16-.5),1.898,1.39);
        k.awning(b,0,.844,{w:w-.13,d:.619,y:3.083,c:trim,alt:ivory,n:9});
        k.steps(b,0,.971,{w:w-.12,h:.179,d:.323,n:2,y:.061,c:'#D89474'});
        for(const a of [-1,1])k.flowers(b,a*w*.309,1.238,{y:1.899,s:.68,c:'#FF6A66'});
        if(h>4){
          b.ext([[-r,0],[0,.91],[r,0]],1.8,ivory,0,h+.208,0);
          b.ext([[-1.27,0],[0,.68],[1.27,0]],.081,col,0,h+.26,.91);
          for(const s of [-1,1])b.rod([0,h+1.16,.94],[s*1.77,h+.215,.94],.071,ivory);
          b.cyl(.208,.208,.128,trim,0,h+.55,.953,{rx:PI/2,mid:1,n:16});
          b.tor(.2,.039,ivory,0,h+.55,1.016,{n:16,m:4});
          for(const a of [-1,1])b.rod([a*.138,h+.412,1.02],[-a*.138,h+.688,1.02],.023,ivory);
        }
      });
    }
    k.slab(b,-7.5,7.5,-.403,.026,'#C77A5F',.077,{water:false});
    k.slab(b,-7.5,.633,-1.15,-.411,'#9D5A49',.082,{floor:'planks',water:false});
    for(let i=0;i<6;i++){
      const x=5.56+.109*sin(i*3),z=-.726-.226*i;
      k.slab(b,x-.187,x+.187,z,z+.034,'#FFC277',.068,{glow:.74});
    }
    for(const z of [4.23,4.693])k.slab(b,-7.5,7.5,z,z+.071,'#703D4D',.018);
    for(let j=-16;j<=16;j++){
      b.on(j*.446,4.485,{ry:PI/4},b=>{
        b.box(.193,.015,.193,'#DFA467',0,.008,0);
        b.box(.094,.014,.094,'#416979',0,.023,0);
      });
    }
    stage(b,k,-3.32);
    palm(b,6.69,.051,1.39,-1);
    for(const x of [-6.21,-.51])b.on(x,-1.23,{},b=>{
      b.cyl(.036,.054,3.387,wood,0,0,0,{n:8});
      b.sph(.077,gold,0,3.393,0,small);
    });
    k.bulbs(b,-6.21,-.51,3.31,-1.23,15,.577,[gold,ivory,coral,mint]);
    k.bunting(b,-6.21,-.51,3.18,-1.23,{n:12,sag:.736,colors:[mint,gold,coral,ivory]});
    for(const a of [-1,1])k.planter(b,-3.32+a*2.46,.012,{c:'#286679',flower:coral,s:1.13});
    k.streetlamp(b,.16,-.084,{h:2.22,style:'globe',frame:'#284B5D'});
    k.bicycle(b,-6.87,1.71,{ry:1.39,c:mint});
    k.crate(b,-6.89,3.05,{ry:.27,h:.42});
    k.lantern(b,-6.89,3.05,{y:.422,s:1.21});
    k.planter(b,-6.52,3.93,{flower:'#FFC857',c:'#226B71'});
    k.barrel(b,6.96,1.26,{s:1.07,frame:'#372D45'});
    k.crate(b,6.96,1.93,{c:'#BB7546',ry:-.126});
    k.bush(b,6.92,3.72,{c:'#246962',w:1.02});
    k.lantern(b,6.57,3.142,{s:1.11});
    k.puddle(b,.67,.67,{w:1.62,d:.897,c:'#69506A'});
    k.puddle(b,5.244,1.19,{w:1.315,d:.84,c:'#775066',light:'#F9A462'});
    k.bush(b,6.76,.483,{w:1.434,c:'#22776B'});
    k.streetlamp(b,5.532,-.153,{h:2.156,style:'globe',frame:'#284B5D'});
    k.pool(b,5.523,-.59,1.27,'#FD9D5B',.397,.23);
    // Rope hawsers and brass rings on the quay.
    for(let i=0;i<4;i++){
      const x=1.09+1.566*i;
      b.on(x,-.163,{},b=>{
        b.cyl(.085,.116,.451,'#7A4436',0,.071,0,{n:9});
        b.cyl(.117,.109,.055,'#E5B772',0,.48,0,{n:9});
        b.tor(.074,.022,ivory,0,.364,.101,{n:10,m:4});
      });
      if(i<3){
        const cord=[0,.25,.5,.75,1].map(u=>{
          const X=x+1.566*u;
          return [X,k.arcY(X)+.393-.153*4*u*(1-u),-.039];
        });
        b.tube(cord,.022,'#EFBD8C',{seg:9});
      }
    }
  },
  dyn(add,k){
    for(const [x,z,s,col,phase] of [[2.53,-1.97,.991,coral,0],[5.01,-3.39,.81,'#32ACBE',2.2],[1.65,-4.28,.53,'#FBCD62',3.3]]){
      add(b=>{
        b.ext([[-1.26,.55],[-.92,.024],[.71,.024],[1.34,.643],[.3,.476],[-.6,.449]],.64,col,0,0,0);
        b.ext([[-1.24,.55],[-1.15,.42],[-.6,.33],[.4,.37],[1.23,.54],[1.34,.66],[.3,.5],[-.6,.46]],.676,ivory,0,0,0);
        b.box(.91,.42,.55,ivory,-.27,.49,0);
        b.box(.46,.22,.59,'#29527A',-.12,.606,0,hard);
        b.box(.21,.22,.6,gold,-.531,.608,0,lit);
        b.box(1.09,.092,.73,col,-.27,.899,0);
        b.cyl(.021,.034,1.18,wood,.356,.475,0,{n:7});
        b.ext([[0,0],[.44,-.13],[0,-.268]],.036,gold,.351,1.603,0);
        b.sph(.049,'#FFE297',.356,1.682,0,{...small,glow:1.39});
        b.rod([.356,1.249,0],[1.178,.601,0],.014,ivory);
        b.tor(.119,.034,'#FF8958',-.302,.694,.312,{n:12,m:4});
        for(const q of [-1,1])b.tor(.113,.041,ink,.68*q,.361,.34,{n:12,m:5});
      },(m,{t})=>{
        const X=x+.21*sin(t*.71+phase);
        m.scale.setScalar(s);
        m.position.set(X,k.arcY(X)+-.019+.031*sin(t*1.53+phase),z+.11*cos(t*.57+phase));
        m.rotation.set(.075*sin(t*1.41+phase),phase===0?-.22:.35,-X/k.R+.065*cos(t*1.21+phase));
      });
    }
  }
},

pontadelgada:{
  ground:'#8B93A6',rim:'#394969',floor:'basalt',wear:'mild',reg:'eu',
  people:[
    {fixed:[3.02,-.41,.2],fy:.161,act:'guitar',always:1,pl:'guitar',f:1,top:'#BF4658',hat:false,style:'bun',scarf:ivory,age:'adult'},
    {fixed:[4.12,-.193,-.16],fy:.161,act:'sing',always:1,top:'#218479',f:0,beard:1,age:'adult',hat:false,style:'sweep',outfit:'cardigan'},
    {fixed:[-5.06,2.24,.378],pre:'wave',act:'spark',top:'#4E7CB0',pr:'spark',reg:'mix',hat:'cap'},
    {act:'cheer',kid:1,top:'#E78B48',hat:'party'},
    {fixed:[-3.61,1.86,.52],act:'clap',top:'#B95575',hair:'#E7E2DC',f:1,glasses:1,hat:false,style:'bob',outfit:'cardigan'},
    {act:'dance',pre:'dance',top:'#8164AD',f:1,outfit:'cardigan',scarf:'#F9D494',hat:false},
    {fixed:[1.36,1.66,-.39],act:'toast',pr:'glass',top:'#895C97',beard:1,f:0,hair:'#E7E2DC'},
    {fixed:[-2.37,1.391,.34],act:'wave',kid:1,top:'#DFC04C',reg:'mix',hat:'beanie',hatC:'#B94B5C'},
    {fixed:[5.51,1.74,-.87],act:'clap',pre:'sing',hat:false,coat:1,top:'#2C6892',reg:'mix'}
  ],
  build(b,k){
    sea(b,k,'#245274',-.44,['#458AA7','#5B9EA7','#8BADBD']);
    // Whitewashed town climbing the green bank beyond the harbour.
    for(const [x,z,w,h] of [[-5.71,-6.49,2.06,.68],[-3.61,-6.44,2.38,.41],[-1.71,-6.27,1.83,.36],[6.05,-6.29,1.68,.46]]){
      b.on(x,z,{},b=>{
        b.dome(1,'#226760',0,-.07,0,{sx:w,sy:h,sz:1.13,n:12});
        b.dome(1,'#358067',-.2,-.09,.49,{sx:w*.91,sy:h*.773,sz:1.17,n:11});
      });
    }
    for(const [x,z,w,h,ry] of [
      [-6.74,-6.19,1.07,1.53,.17],[-5.65,-6.39,1.19,2.14,-.066],[-4.34,-5.86,1.42,1.817,.19],
      [-3.03,-6.28,1.17,1.53,-.154],[-1.84,-6.01,1.13,1.21,.135],[6.42,-5.84,1.72,2.14,-.19]
    ]) k.house(b,x,z,w,h,1.03,'#D6C8B2','#AD4D43','hip',{ry,lit:.52,door:'#285570'});
    k.slab(b,-7.5,-1.23,-6.88,-4.871,'#4D5874',.225,{water:false});
    for(let i=0;i<6;i++)k.bush(b,-6.91+i*1.042,-5.074,{y:.19,w:.864+.171*sin(i),c:'#376C68'});
    b.on(-5.71,-6.53,{ry:.13},b=>{
      b.box(.672,3.126,.746,'#E1D2BF',0,0,0);
      b.box(.86,.114,.91,slate,0,3.08,0);
      b.cone(.567,.72,'#394A60',0,3.19,0,{n:4,ry:PI/4});
      b.sph(.077,gold,0,3.909,0,small);
      k.archWindow(b,0,.388,{y:2.409,w:.258,h:.524,c:'#56506B',glass:'#FFB75E'});
    });
    const basalt='#303851',ash='#535E72',wall='#E9DABA';
    k.slab(b,-1.45,7.5,-5.27,-.35,'#8E8393',.071,{floor:'paving',water:false});
    // Portas da Cidade. One tall central opening flanked by two smaller gates.
    b.on(2.01,-3.74,{ry:-.086},b=>{
      for(const s of [-1,0,1]){
        const middle=!s,r=middle?1.044:.746,x=s*2.39,y=middle?2.16:1.68,h=middle?4.13:3.18,w=r*2+.63;
        arch(b,x,y,0,r,h-y,.81,wall);
        for(const q of [-1,1]){
          const X=x+q*(r+.166);
          b.box(.344,h,.81,wall,X,0,0,hard);
          b.box(.338,.194,.938,ash,X,0,0,hard);
          b.box(.083,h,.058,basalt,x+q*(r+.295),0,.425);
          b.box(.28,.164,.957,ash,x+q*r,y-.104,0,hard);
        }
        arcadeTrim(b,x,y,.438,r+.055,.119,basalt);
        // Dark volcanic stone voussoirs interrupt the pale stucco.
        for(let i=0;i<13;i++){
          const a=(i-6)*PI/13,rr=r+.112;
          b.box(rr*.221,.21,.181,i%2?basalt:ash,x+rr*sin(a),y+rr*cos(a),.465,{mid:true,rz:-a});
        }
        for(const a of [-1,1]){
          const u=x+a*(r+.166);
          for(let j=0;j<4;j++)b.box(.281,.05,.093,ash,u,.36+j*.336,.453,hard);
          b.box(.34,.119,.207,basalt,u,y-.071,.444);
        }
        k.pool(b,x,.33,1.84,'#FFB364',.64,1.13);
        for(const a of [-1,1])k.pool(b,x+a*r,.594,1.44,'#FFAC59',.388,1.54);
        k.pool(b,x,.57,1.38,'#FFB459',.48,y+.407);
        if(middle)for(const a of [-1,1])k.lantern(b,x+a*(r+.177),.606,{y:y+.078,s:.87});
        const corniceY=h-.35;
        b.box(w,.102,.908,ash,x,corniceY,0);
        b.box(w+.13,.158,.954,basalt,x,h-.09,0,hard);
        b.box(w+.18,.083,1.039,ash,x,h+.065,0);
        b.box(.254,.34,.977,ash,x,y+r-.065,0,hard);
        for(const q of [-1,1]){
          const X=x+q*(r+.174);
          b.box(.275,.35,.37,basalt,X,h+.141,0,hard);
          b.box(.396,.079,.454,ash,X,h+.47,0);
          b.cyl(.083,.173,.383,basalt,X,h+.518,0,{n:4,ry:PI/4});
          b.sph(.11,ash,X,h+.955,0,small);
        }
        if(!middle){
          b.box(.81,.184,.061,basalt,x,h-.62,.423);
          b.box(.58,.062,.032,ivory,x,h-.557,.461);
        }
      }
      // Curved crest and shield above the middle gate.
      b.ext([[-1.09,0],[-.68,.37],[-.51,.92],[0,1.24],[.51,.92],[.68,.37],[1.09,0]],.69,wall,0,4.27,0);
      for(const s of [-1,1])b.tube([[s*1.17,4.29,.349],[s*.728,4.58,.349],[s*.52,5.17,.349],[0,5.54,.349]],.092,basalt,{seg:10});
      b.ext([[-.344,.298],[.344,.298],[.31,-.191],[0,-.439],[-.31,-.191]],.13,basalt,0,4.79,.353);
      b.ext([[-.23,.21],[.23,.21],[.21,-.101],[0,-.288],[-.21,-.101]],.05,ivory,0,4.79,.432);
      for(const [x,y] of [[0,0],[.128,0],[-.128,0],[0,.126],[0,-.126]])
        b.sph(.052,'#27537A',x,4.78+y,.469,{...small,sy:1.177});
      b.tor(.264,.028,'#A28B6D',0,4.799,.46,{n:16,m:4});
      b.box(.432,.091,.156,gold,0,5.112,.44);
      b.sph(.108,basalt,0,5.67,0,small);
      b.cyl(.045,.123,.493,'#667792',0,5.69,0,{n:5});
      b.sph(.07,'#EFB66C',0,6.177,0,small);
      for(const a of [-1,1])b.rod([a*.229,5.21,.381],[0,5.364,.38],.032,ash);
    });
    for(const a of [-1,1])k.steps(b,2.17+a*1.757,-2.809,{w:3.52,y:.069,d:1.073,h:.11,n:2,c:'#82788A'});
    // Keep the calçada legible in the wide view without overwhelming shoes.
    for(let j=0;j<4;j++){
      const path=x=>j*1.249+.237+.167*sin(2.21*x+.39);
      ribbon(b,k,-7.5,7.5,path,()=>.198,.011,'#626D85');
      ribbon(b,k,-7.5,7.5,x=>path(x)+.211,()=>.039,.012,'#B3B4B5');
    }
    k.slab(b,-7.5,7.5,4.58,4.701,'#59647D',.014);
    k.puddle(b,4.971,1.089,{w:1.393,d:.71,c:'#4C6484'});
    k.bush(b,6.418,-2.31,{y:.065,w:1.49,c:'#2A685F'});
    // A small acoustic set on the square, with coins in an open guitar case.
    k.slab(b,2.166,4.991,-.884,.373,'#514C66',.134,{water:false});
    k.rug(b,3.579,-.219,{w:2.767,d:1.138,y:.136,c:'#A94253',border:'#FFC278'});
    b.on(3.683,.623,{ry:.134},b=>{
      for(const [x,r] of [[-.538,.276],[-.212,.188]]){
        b.cyl(r,r,.124,'#4F3640',x,.006,0,{n:12});
        b.cyl(r-.041,r-.041,.019,'#95485B',x,.121,0,{n:12});
      }
      b.box(.86,.127,.241,'#4F3640',.289,0,0);
      b.box(.861,.021,.164,'#95485B',.276,.116,0);
      for(let j=0;j<7;j++)b.cyl(.039,.042,.016,gold,-.518+.154*cos(j*2.4),.142,.133*sin(j*4.3),{n:9,shiny:true});
      k.footprint(b,-.019,0,1.54,.56);
    });
    k.lantern(b,2.341,.091,{y:.158});
    k.lantern(b,4.796,.096,{y:.158});
    k.pool(b,3.64,.13,2.13,'#FFB55D',.56,.459);
    k.railing(b,-3.64,-.361,{w:3.537,h:.569,c:'#274361'});
    for(const x of [-5.47,-1.617])for(let i=0;i<7;i++){
      const u=x-.091*cos(i*2.9),z=-.71-i*.235,w=.079+.107*(1+sin(i*1.75));
      k.slab(b,u-w,u+w,z,z+.034,'#FFCB77',.074,{glow:.74});
    }
    const rand=k.rng(81);
    for(const [x,z] of [[-6.56,-.39],[-5.62,-.28],[-1.37,-.42],[-.46,-.57],[5.98,-.38],[6.83,-.47]]){
      b.on(x,z,{},b=>{
        b.sph(.697,'#24604A',0,.306,0,{...small,sy:.794}); // winter camellias
        for(let j=0;j<11;j++){
          const a=j*2.4,r=Math.sqrt(j/11)*.649,X=r*cos(a),Z=r*sin(a),Y=.89-.52*r+rand()*.122;
          const c=['#E2607C','#F9DDE0','#CF3B52','#FFF3EC'][j%4];
          b.sph(.115,c,X,Y,Z,small);
          for(let n=0;n<4;n++)b.sph(.062,k.shade(c,.12),X+.075*cos(n*PI/2),Y+.078*sin(n*PI/2),Z+.066,{n:5,m:3});
        }
      });
    }
    k.streetlamp(b,-5.47,-.299,{h:2.41});
    k.pool(b,-3.56,-.379,1.38,'#FDBF87',.234,.252);
    k.streetlamp(b,-1.617,-.33,{h:2.29});
    k.streetlamp(b,5.86,-.04,{h:2.16});
    k.puddle(b,-1.704,.72,{c:'#495F7D',light:'#F8B672',w:1.433,d:.971});
    k.bench(b,-6.92,1.838,{ry:1.44,c:'#3A6B72'});
    k.bicycle(b,6.86,1.91,{ry:-1.38,c:'#EDA74D'});
    for(const a of [-1,1]){
      k.planter(b,6.883*a,3.144,{c:'#435474',flower:'#A8AFFF',s:1.19});
      k.flowers(b,6.717*a,3.174,{y:.608,c:'#7C86DA',s:.91});
      k.lantern(b,a*6.616,3.832,{s:1.06});
    }
  },
  dyn(add,k){
    add(b=>{
      const c='#30466D';
      b.cyl(.251,.448,1.08,c,0,0,0,{n:12});
      for(const s of [-1,1]){
        const fluke=[[0,1.437],[.373,1.704],[.831,1.823],[1.213,1.845],[1.54,1.677],[1.074,1.49],[.791,1.093],[.28,.845],[0,.56]];
        b.ext(fluke.map(([x,y])=>[x*s,y]),.273,c,0,0,0);
        b.tube([[s*.16,.85,.155],[s*.683,1.153,.155],[s*1.087,1.515,.155],[s*1.39,1.664,.155]],.047,'#8CACC6',{seg:9});
      }
    },(m,{t})=>{
      const u=(t%19)/9,a=Math.min(1,u)*PI;
      m.visible=u<1;
      m.position.set(-3.81+.34*cos(a),k.arcY(-3.81)-2.047+1.931*sin(a),-2.85+.46*cos(a));
      m.rotation.set(-.37*cos(a),.28*sin(a*2),.21*cos(a));
    });
    for(let i=0;i<3;i++)add(b=>{
      b.tor(.991,.029,'#BDE5E5',0,0,0,{rx:PI/2,n:26,m:4});
    },(m,{t})=>{
      const f=(t*.466+i/3)%1;
      m.visible=t%19<9.5&&f>.012;
      m.position.set(-3.81,k.arcY(-3.81)+.059+.036*sin(f*PI),-2.85);
      m.scale.set(.269+1.23*f,.64*sin(f*PI),.185+.689*f);
      m.rotation.z=3.81/k.R;
    });
  }
},
nuuk:{
  ground:'#8CA9CF',rim:'#445780',floor:'snow',wear:'winter',reg:'mix',snow:.31,
  people:[
    {fixed:[-1.761,.788,.43],act:'spark',pre:'up',pr:'spark',top:'#C34251',hat:'beanie',hatC:'#273751',hair:'#252330',f:1,scarf:'#FED270'},
    {fixed:[1.819,3.389,-.51],act:'wave',kid:1,top:'#167F89',hat:'beanie',hatC:gold,scarf:1},
    {act:'toast',pr:'cup',top:'#2E5892',hat:'fur',hatC:'#674548',hair:'#E7E2DC',beard:1,f:0},
    {act:'up',top:'#E8A042',hat:'beanie',hatC:coral,scarf:1,age:'adult'},
    {fixed:[-2.991,2.574,.408],act:'clap',top:'#834689',hair:'#E7E2DC',glasses:1,f:1,hat:'beanie',hatC:mint},
    {act:'toast',pr:'cup',top:'#2C837F',hat:'beanie',hatC:'#FEA06A',f:0},
    {fixed:[-3.933,3.436,.66],act:'jump',kid:1,top:'#BA325B',hat:'beanie',hatC:ivory},
    {fixed:[4.04,1.337,-.54],act:'hug',top:'#F0EEE8',hat:'beanie',hatC:'#3F5C98',scarf:1}
  ],
  build(b,k){
    sea(b,k,'#23577A',-.42,['#548DB5','#72BECF','#88AFD2']);
    quayClocks(b,k);
    // Sermitsiaq's steep horns at the head of the fjord.
    b.on(2.72,-6.497,{s:.936},b=>{
      const profile=[[-4.34,.039],[-3.63,1.08],[-2.8,1.63],[-2.43,2.4],[-1.88,2.91],[-1.3,4.14],[-1.03,4.39],[-.65,4.02],[-.43,4.51],[-.06,5.67],[.163,5.93],[.44,5.01],[.81,4.56],[1.14,3.56],[1.58,3.08],[1.94,2.83],[2.28,2.056],[2.64,2.35],[3.27,1.77],[4.02,.089]];
      mountain(b,k,profile,['#7495BC','#4F6F94','#385686','#AAB9D7','#6387AE'],1.38,true);
    });
    for(const [x,z,y,w,h,c] of [
      [-6.19,-3.15,.85,1.92,1.49,'#258577'],[-4.54,-4.73,1.559,2.05,1.49,'#E9A642'],
      [-2.71,-3.53,.71,1.79,1.27,'#3471B5'],[-4.68,-1.48,.331,2.19,1.32,'#D94743'],
      [5.96,-2.87,.628,2.03,1.36,'#DD6343']
    ]){
      b.on(x,z,{},b=>{
        b.cyl(w*.715,w*.942,y+.23,'#6B7590',0,-.275,0,{n:8,sz:.879});
        b.cyl(w*.726,w*.755,.161,snow,0,y-.113,0,{n:8,sz:.89});
      });
      cottage(b,k,x,z,y+.046,w,h,c);
      const stepX=x-w*.255;
      b.on(stepX,z+.97,{},b=>{
        b.box(.705,y-.179,.407,'#5C617B',0,-.074,0,hard);
        for(const a of [-1,1])b.box(.111,y+.018,.136,'#795853',a*.319,-.043,.238,hard);
      });
      k.steps(b,stepX,z+.754,{y:y-.248,h:.302,n:3,w:.72,d:.477,c:'#796472'});
      k.snowbank(b,x+w*.24,z+.713,{y:y+.024,w:w*.679,d:.64,h:.197});
      k.snowbank(b,x-w*.453,z+.627,{y:y+.013,w:.58,d:.59,h:.13});
      k.pool(b,stepX,z+.894,1.13,'#FFB461',.531,y+.264);
      k.pool(b,x+w*.19,z+.756,1.11,'#FFB568',.34,y+.655);
      if(z>-2.1)k.lantern(b,x+.086,z+.839,{y:y+.061,s:.81});
    }
    for(const [x,z,r] of [[-6.39,-.54,.87],[-3.06,-.679,1.09],[-1.78,-.91,.73],[4.68,-.58,.81],[6.24,-.36,1.14]]){
      b.on(x,z,{},b=>{
        b.sph(r,'#667698',0,-.023,0,{...small,sy:.48});
        b.sph(r*.969,snow,0,.15,0,{...small,sy:.406});
      });
    }
    // The tracks splay out from the runners to a pair of well-worn paths.
    for(const a of [-1,1]){
      k.snowbank(b,a*6.838,3.75,{w:1.591,d:1.434,h:.266});
      k.snowbank(b,a*5.79,4.52,{w:1.567,h:.183,d:.914});
      k.snowbank(b,a*4.66,4.767,{w:1.136,h:.111,d:.633});
      k.lantern(b,a*6.288,3.521,{s:1.274,y:.056});
    }
    for(const a of [-1,1]){
      const x=-5.732+a*.287;
      for(let j=0;j<7;j++)b.on(x-.061*j,1.086+j*.408,{ry:-.15},b=>{
        b.box(.053,.01,.415,'#7191B7',0,-.001,0);
        b.box(.031,.01,.414,'#BDCEE6',.042,.002,0);
      });
    }
    k.footprints(b,-3.22,.328,{ry:.301,n:13,stride:.345});
    k.footprints(b,3.774,.427,{ry:-.27,n:12,stride:.357});
    k.footprints(b,-.476,.838,{ry:-.47,n:14,stride:.31,s:.79});
    k.snowbank(b,-.997,-.159,{w:.772,h:.144});
    k.snowbank(b,.954,-.536,{w:2.33,h:.112,d:.449});
    k.snowbank(b,2.76,-.493,{w:1.482,h:.152,d:.601});
    k.footprints(b,1.31,1.021,{ry:.225,n:12,stride:.304,s:.77});
    k.snowbank(b,6.873,.438,{w:1.33,h:.256});
    k.bench(b,6.927,1.87,{w:1.678,c:'#A34446',snow:true,ry:-1.55});
    k.streetlamp(b,4.374,-.131,{h:2.178,style:'globe',frame:'#395273'});
    k.snowbank(b,4.283,-.059,{w:1.054,h:.198});
    // Reserve room on the snow for the two dogs.
    k.footprint(b,-5.447,2.411,1.17,1.111);
    k.footprint(b,5.51,1.778,1.07,1.085);
    // A small wooden sled.
    b.on(-5.603,.547,{ry:-.25},b=>{
      for(const s of [-1,1]){
        b.tube([[-.95,.067,s*.295],[.39,.067,s*.295],[.85,.092,s*.295],[1.074,.34,s*.295]],.051,wood,{seg:9});
        for(const x of [-.577,.42])b.box(.095,.26,.081,wood,x,.06,s*.295);
      }
      for(let j=0;j<7;j++)b.box(.198,.09,.781,'#C77B46',-.765+j*.23,.281,0);
      b.box(.74,.32,.68,'#A73A3D',-.26,.375,0);
      b.box(.776,.067,.71,'#C34249',-.26,.646,0);
      k.lantern(b,.342,.01,{y:.369,s:1.012});
      b.tube([[.743,.158,-.259],[.956,.231,0],[.743,.158,.259]],.021,ivory,{seg:7});
      k.pool(b,.341,.23,1.45,'#FFAC5B',.39,.426);
      for(const x of [-.464,-.041])b.box(.071,.33,.693,ivory,x,.38,0);
    });
  },
  dyn(add,k){
    quayHands(add,k);
    for(const [x,z,s,phase] of [[.342,-3.837,.736,0],[2.991,-2.83,.941,1.961],[1.112,-1.491,.407,3.127]]){
      add(b=>{
        b.cyl(1.088,1.247,.23,'#A3E2F3',0,-.09,0,{n:7,sz:.657});
        for(const [X,Y,Z,R] of [[-.579,.681,.138,.563],[.056,1.39,-.087,.681],[.657,.772,.21,.391]]){
          b.cyl(R*.317,R,Y,'#A3D7E9',X,.041,Z,{n:5,rz:-X*.39});
          b.cyl(R*.285,R*.466,Y*.212,snow,X+X*.327*Y,.041+Y*.779,Z,{n:5,rz:-X*.39});
          b.ext([[-R,0],[0,Y*.48],[R*.224,.112],[R,0]],.04,'#BCDFF4',X,.095,Z+R*.68);
        }
      },(m,{t})=>{
        const X=x+.297*sin(t*.133+phase);
        m.scale.setScalar(s);
        m.position.set(X,k.arcY(X)+.027+.024*sin(t*.98+phase),z+.124*sin(t*.257+phase));
        m.rotation.set(.05*sin(t*.782),.34*cos(t*.27+phase),-X/k.R+.04*sin(t+phase));
      });
    }
    for(const [x,z,turn,size,fur] of [[-5.447,2.411,.691,.922,'#4B5270'],[5.51,1.778,-.704,.848,'#956353']]){
      add(b=>{
        const white='#FFF5E7';
        b.sph(.283,fur,0,.448,0,{sz:1.817,n:12,m:7});
        b.sph(.242,white,0,.359,.116,{sz:1.64,n:10,m:6});
        for(const s of [-1,1])for(const q of [-1,1]){
          b.cyl(.084,.073,.345,white,s*.16,.061,q*.277,{n:7});
          b.sph(.108,white,s*.16,.082,q*.277+.036,{...small,sz:1.247,sy:.723});
        }
        b.sph(.301,fur,0,.736,.409,{n:12,m:8});
        for(const s of [-1,1]){
          b.cone(.125,.316,fur,s*.185,.871,.346,{n:6,rz:-s*.154});
          b.cone(.069,.191,'#F7C1AF',s*.185,.92,.407,{n:5,rz:-s*.154});
          b.sph(.151,white,s*.12,.698,.611,{...small,sy:1.19,sz:.612});
          b.sph(.04,ink,s*.124,.759,.694,small);
        }
        b.sph(.153,white,0,.621,.697,{...small,sz:1.184,sy:.782});
        b.sph(.067,ink,0,.679,.845,small);
        b.sph(.057,'#F26B7C',0,.539,.789,{...small,sy:1.4});
        b.tor(.233,.041,red,0,.531,.39,{rx:PI*.5,n:14,m:5});
        b.tube([[0,.492,-.417],[.01,.76,-.665],[.11,.968,-.468],[.109,.856,-.32]],.082,white,{seg:11});
      },(m,{t})=>{
        m.position.set(x,k.arcY(x),z);
        m.rotation.set(0,turn+.067*sin(t*.896+x),-x/k.R);
        m.scale.set(size,size*(1+.016*sin(t*2.7+x)),size);
      });
    }
  }
},

noronha:{
  ground:'#CA956E',rim:'#865965',floor:'sand',wear:'summer',reg:'la',
  people:[
    // Follow the shallow scallops where the water reaches the wet sand.
    ...[-4.18,-3.149,-2.14,-1.194,-.204,.941,2.053,3.072,4.104].map((x,i)=>({
      fixed:[x,shore(x)+.073*sin(2.31*i),-.109*x+.261*sin(2.6*i)],fy:.019,
      act:'jump',pre:i%3===0?'wave':'chat',top:i%2?'#FFF9EC':'#F3F4EC',
      f:i%2,dress:i%2,hat:i===6?'boater':false,kid:i===2||i===7,age:i===8?'grandparent':'adult',
      style:['short','curly','short','bob','curly','long','short','bob','bald'][i],
      hair:i===8?'#E7E2DC':undefined,glasses:i===8,reg:i===1?'af':'la',shoes:ivory,legs:ivory
    }))
  ],
  build(b,k){
    sea(b,k,'#226D81',-.28,['#479DA8','#6CB7B1','#2E7488']);
    k.slab(b,-7.5,7.5,-9.9,-4.71,'#294E79',.051,{water:true});
    // Morro do Pico, with a sheer basalt spine above the lower green ridge.
    b.on(2.269,-6.21,{s:.917},b=>{
      mountain(b,k,[[-3.44,.1],[-2.56,1.21],[-2.04,1.64],[-1.24,2.12],[-.832,2.86],[-.41,5.16],[-.16,5.9],[.121,6.127],[.421,5.73],[.647,4.611],[.728,3.05],[1.09,2.06],[1.54,1.737],[2.36,1.304],[3.23,.154]],['#A58992','#AB8A8D','#826B83','#D29F88','#756888'],1.32);
      for(const [x,h,w] of [[-1.6,1.71,2.08],[-.427,2.53,1.276],[1.08,1.684,1.702],[2.04,.96,1.385]]){
        b.dome(1,'#226456',x,.04,.922,{sy:h*.833,sx:w,sz:1.174,n:11});
        b.dome(1,'#36836C',x-.116,.04,1.139,{sy:h*.657,sx:w*.859,sz:1.143,n:10});
        for(let i=0;i<5;i++){
          const a=i/4-.5;
          b.sph(w*.321,i%2?'#337668':'#2D655A',x+a*w,h*(.45-.83*a*a),1.49,
            {n:9,m:5,sy:.65,sz:.87});
        }
      }
    });
    // The Dois Irmãos sea stacks.
    for(const [x,z,h,w] of [[-4.34,-4.69,2.934,1.141],[-2.047,-4.746,2.674,1.083]]){
      b.on(x,z,{},b=>{
        const profile=[[-1.08,.044],[-.913,.164],[-.638,.591],[-.41,.844],[-.201,.953],[.029,1],[.22,.938],[.37,.751],[.641,.515],[.814,.178],[1.08,.044]];
        mountain(b,k,profile.map(([u,v])=>[u*w,h*v]),['#946F6D','#AC8E7C','#675E75','#907773','#685267'],1.279);
        b.tor(1.056,.042,'#8ECABE',0,.089,.37,{rx:PI/2,sx:w,sy:.687,n:21,m:5});
        for(const a of [-1,1]) b.sph(.384,'#5E5D6A',a*w*.781,.071,.832,{...small,sy:.651,sx:1.229});
      });
    }
    // Wet sand is darker up to the high-water mark. The prints vanish
    // under the next run of foam and return when the water draws back.
    ribbon(b,k,-7.5,7.5,x=>shore(x)-2.36,x=>2.824+.143*sin(x*3.1),.019,'#A77963');
    for(const [x,z,ry,n] of [[-2.389,1.367,-.133,10],[.641,1.42,.435,10],[3.731,1.14,.313,10],[-.649,.889,-.321,12]])
      k.footprints(b,x,z,{n,ry,stride:.32,y:.016,c:'#936450',s:x>2?.76:1});
    for(const a of [-1,1])b.on(a*6.543,.026,{},b=>{
      b.sph(1.13,'#966557',0,-.043,0,{n:12,m:6,sy:.317,sz:.94});
    });
    for(const [x,z,s,lean] of [[-6.64,.21,1.277,1],[-6.089,-.235,.89,-1],[6.79,.019,1.378,-1]]){
      palm(b,x,z,s,lean);
    }
    for(const a of [-1,1]){
      const x=a*5.837;
      b.on(x,.441,{},b=>{
        b.sph(.421,'#825651',0,.106,0,{...small,sy:.356,sz:.864});
        b.cyl(.044,.075,2.471,wood,0,0,0,{n:8});
        b.box(.761,.064,.071,wood,-a*.174,2.427,0);
        b.rod([0,2.074,0],[-a*.368,2.439,0],.024,wood);
        b.rod([-a*.446,2.458,0],[-a*.446,2.201,0],.017,ink);
        k.lantern(b,-a*.446,0,{y:1.713,style:'paper',s:1.301,c:'#FFC376'});
        k.pool(b,-a*.407,.816,2.278,'#FFB267',.6,.178);
      });
      // Beach almonds, rocks, sea oats and a small cluster of flowers.
      for(const [u,z,w] of [[6.694,-.361,1.689],[6.134,.236,1.16],[7.014,.91,1.049],[6.89,3.95,.873]]){
        k.bush(b,a*u,z,{w,c:z>.5?'#327964':'#28665F'});
        for(let i=0;i<5;i++){
          const x=a*(u+.092*(i-2));
          b.on(x,z+.381,{},b=>{
            b.sph(.168,i%2?'#9D7661':'#675869',0,.043,0,{...small,sx:1.19,sy:.69});
            const h=.29+.233*sin(i+1.23);
            b.rod([0,.034,0],[.094*(i-2),h,0],.012,'#8DA76B');
            b.sph(.059,'#E0B376',.094*(i-2),h,0,{n:6,m:3,sy:1.599,rz:-.19*(i-2)});
          });
        }
      }
      k.flowers(b,a*6.168,.361,{c:'#FFD084',s:.96,y:.23});
    }
    // A striped towel, sandals, and a basket kept above the waterline.
    k.rug(b,6.758,2.828,{w:1.229,d:1.746,c:'#3B8788',border:'#F5CE8B'});
    b.on(6.807,2.117,{ry:-.196},b=>{
      b.cyl(.324,.237,.397,'#B87B46',0,.027,0,{n:12});
      for(let j=0;j<4;j++)b.cyl(.271+j*.023,.265+j*.023,.033,'#E0AE6A',0,.09+j*.106,0,{n:12});
      b.tor(.218,.028,'#8C5D3B',0,.416,0,{n:14,m:5,arc:PI});
      b.sph(.248,ivory,0,.427,.036,{...small,sy:.339});
    });
    for(const a of [-1,1])b.on(6.58+.128*a,3.117,{ry:-.3+.107*a},b=>{
      b.sph(.102,'#EA7856',0,.061,0,{...small,sy:.206,sz:1.786});
      for(const q of [-1,1])b.rod([0,.113,-.143],[q*.087,.077,.045],.016,ivory);
    });
    k.lantern(b,6.168,2.197,{s:1.083,y:.026});
    k.lantern(b,-6.826,2.435,{s:1.081});
    // A broken crescent of shell fragments at the previous tide line.
    for(let i=0;i<34;i++){
      const x=-5.219+i*.313,z=shore(x)+.543+.071*cos(i*3.34);
      b.on(x,z,{ry:i*.84},b=>b.sph(.043,i%3?'#E7B893':'#D59776',0,.016,0,
        {n:6,m:3,sx:1.15,sy:.538,sz:.755}));
    }
    for(let i=0;i<29;i++){
      const x=5.987*sin(i*14.576),z=2.364+2.235*Math.abs(cos(i*7.453));
      b.on(x,z,{},b=>b.sph(.042+i%3*.022,i%2?'#FBE0B6':'#A57258',0,.017,0,{...small,sy:.426}));
    }
  },
  dyn(add,k){
    // One advancing edge and two lower crests. The seven jumps use the same
    // clock as the waves, so scrubbing to a leap still puts foam at the feet.
    for(let i=0;i<3;i++)add(b=>{
      const path=x=>shore(x)+.038*sin(x*5.832+i*.688);
      const h=.059+.014*i;
      ribbon(b,k,-7.5,7.5,x=>path(x)-1.595,()=>1.653,h,
        ['#51A9A2','#338D98','#2C7F93'][i]);
      ribbon(b,k,-7.5,7.5,x=>path(x)-.042,x=>.117+.042*cos(x*3.84),h+.011,i?'#9FD7CE':'#D5E9CE');
      for(let j=0;j<49;j++){
        const x=(j-24)*.304;
        b.on(x,path(x)+.038+.062*sin(j*2.91),{},b=>{
          b.sph(.083,i?'#BDE5D5':'#E3F7E5',0,h+.016,0,{n:6,m:3,sy:.307,sx:1.48});
          if(!i && j%2)b.sph(.052,'#D6EBD4',.113,h+.014,.102,{n:6,m:3,sy:.317});
        });
      }
    },(m,{s})=>{
      const elapsed=s<-.35?-.35+(s+.35)*.434:s>9.983?9.983+(s-9.983)*.434:s;
      const phase=TAU*(elapsed-.311)/1.5;
      const wave=cos(phase+i*.577);
      m.position.z=i?-.222-1.071*i+.216*wave:-.309+.427*wave;
      m.scale.z=1+.026*sin(phase+i);
    });
    // A green turtle resting at the water's edge.
    add(b=>{
      const green='#529460',shell='#457557';
      for(const s of [-1,1]){
        b.sph(.175,green,s*.431,.109,.164,{...small,sx:1.993,sy:.416,sz:.791,ry:s*.588});
        b.sph(.132,green,s*.271,.087,-.383,{...small,sx:1.476,sy:.401,ry:s*.87});
      }
      b.sph(.425,'#DBC673',0,.153,0,{sy:.31,sz:1.218,n:13,m:6});
      b.dome(.425,shell,0,.161,0,{sy:.628,sz:1.2,n:12});
      b.cyl(.174,.202,.036,'#74A458',0,.394,0,{n:6});
      for(let i=0;i<6;i++)b.at(0,.307,0,{ry:i*PI/3},b=>{
        b.cyl(.114,.129,.054,i%2?'#7B9C4B':'#6A9047',0,0,.279,{n:6,rx:.469});
      });
      b.sph(.173,green,0,.207,.548,{n:10,m:7,sz:1.31});
      for(const s of [-1,1])b.sph(.042,ink,s*.13,.254,.659,small);
    },(m,{t})=>{
      const x=-4.738+.083*sin(t*.681);
      m.position.set(x,k.arcY(x)-.023,3.635+.069*cos(t*.576));
      m.rotation.set(.018*sin(t*1.83),2.294+.173*sin(t*.584),-x/k.R);
      m.scale.setScalar(.862);
    });
  }
}
};

function shore(x){
  return 1.41+.492*cos(2.169*x)+.214*sin(x*.979)+.162*cos(3.127*x);
}

// Triangulate the ridge against a broken, nearer shoreline.
function mountain(b,k,profile,palette,depth,ice=false){
  const max=Math.max(...profile.map(p=>p[1]));
  const ridge=profile.map(([x,h],i)=>[x,h,.09+.186*cos(i*5.72)]);
  const lower=profile.map(([x,h],i)=>[x-.31*h/max,h*(.42+.111*cos(i*3.27)),depth*(.51+.153*cos(i*4.74))]);
  const foot=profile.map(([x,h],i)=>[x-.61*h/max,-.19,depth*(.817+.173*sin(i*3.74))]);
  const face=(a,p,c,col)=>b.geo(surface(k,[...a,...p,...c]),col);
  for(let i=0;i<ridge.length-1;i++){
    const a=ridge[i],d=ridge[i+1],p=lower[i],q=lower[i+1];
    face(a,p,d,palette[i%palette.length]);
    face(d,p,q,palette[(i+2)%palette.length]);
    face(p,foot[i],foot[i+1],palette[(i+1)%palette.length]);
    face(p,foot[i+1],q,palette[(i+3)%palette.length]);
    if(ice){
      const blend=(v,w,u)=>v.map((n,j)=>n+(w[j]-n)*u+(j===2?.025:0));
      const l=blend(a,p,.19+.27*Math.abs(sin(i*3.49))),r=blend(d,p,.124+.49*Math.abs(cos(i*5.825)));
      const c=i%2?snow:'#D4E5F4';
      face(blend(a,p,0),l,blend(d,p,0),c);
      face(blend(d,p,0),l,r,c);
    }
  }
}

function surface(k,pos){
  const g=new k.THREE.BufferGeometry();
  g.setAttribute('position',new k.THREE.Float32BufferAttribute(pos,3));
  g.computeVertexNormals();
  return g;
}

function ribbon(b,k,x0,x1,path,width,y,col){
  const pts=[],n=112;
  for(let i=0;i<=n;i++){
    const x=x0+(x1-x0)*i/n,z=path(x),h=k.arcY(x)+y;
    pts.push([x,h,z],[x,h,z+width(x)]);
  }
  const pos=[];
  for(let i=0;i<2*n;i+=2)for(const j of [0,1,2,2,1,3])pos.push(...pts[i+j]);
  b.geo(surface(k,pos),col);
}

function palm(b,x,z,s,lean){
  b.on(x,z,{s},b=>{
    b.tube([[0,-.13,0],[.063*lean,.926,0],[.241*lean,1.753,0],[.571*lean,2.663,0]],.102,'#8E583B',{seg:9});
    for(let i=0;i<9;i++)b.at(.571*lean,2.65,0,{ry:i*TAU/9,rz:.14*sin(i*7)},b=>{
      const shape=[[0,0],[.36,.259],[.724,.329],[1.061,.2],[1.38,-.217],[1.063,.03],[1,.013],[.74,.116],[.676,.073],[.54,.151],[.444,.103]];
      b.ext(shape,.129,i%2?'#3D945D':'#216E55',0,0,0);
    });
    for(let i=0;i<3;i++)b.sph(.105,'#A17236',.571*lean+.116*cos(i*2.094),2.564,.138*sin(i*2.094),small);
  });
}
