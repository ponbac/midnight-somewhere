const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const gold='#FFD27A', ivory='#FFF2D8', ink='#192542', wood='#75402D', mint='#7FD1C7';
const tiny={n:7,m:5}, hard={hard:1}, lit={glow:1.35};
const clamp=x=>Math.min(1,Math.max(0,x));

function star(b,x,y,z,r,c,points=5){
  const outline=Array.from({length:points*2},(_,i)=>{
    const a=PI*i/points, d=i%2?r*.46:r;
    return [sin(a)*d,cos(a)*d];
  });
  b.ext(outline,.05,c,x,y,z,{glow:1.8});
}

// Each ridge has a broken snow line and a shaded face.
function peaks(b,range,snow=true){
  range.forEach(([x,w,h],i)=>b.on(x,-6.45+i%2*.48,{},b=>{
    const a=i%2?-.13:.16, l=-w*.5, r=w*.5, y=h*.42;
    const summit=[a,h], shoulder=[l*.53,h*.76], spur=[r*.42,h*.79];
    b.ext([[l,-.3],[l,y],shoulder,summit,spur,[r,y],[r,-.3]],.38,i%2?'#6278A1':'#7488B4',0,0,0);
    b.ext([summit,spur,[r,y],[r,0],[l*.2,0],[r*.24,h*.51]],.04,'#475D8E',0,0,.2);
    if(snow){
      b.ext([shoulder,summit,spur,[r*.57,h*.694],[r*.31,h*.75],[r*.19,h*.66],[0,h*.78],[l*.31,h*.68],[l*.26,h*.77],[l*.68,h*.65]],.04,'#E6EEFF',0,0,.23);
      b.ext([summit,spur,[r*.57,h*.694],[r*.31,h*.75],[r*.19,h*.66],[0,h*.78]],.02,'#A9BBE1',0,0,.26);
    }
  }));
}

function planter(b,x,y,z,s=1){
  b.at(x,y,z,{s},b=>{
    b.cyl(.22,.15,.37,'#CA6346',0,0,0,{n:9});
    b.cyl(.25,.25,.07,'#FFB066',0,.31,0,{n:9});
    for(let i=0;i<7;i++)b.at(0,.35,0,{ry:i*2.4},b=>{
      b.sph(.11,i%2?'#419466':'#68B971',.14,.2+i*.024,0,{sy:2.55,sz:.55,rz:.6,...tiny});
      if(i%2)b.sph(.073,'#FF8477',.3,.44+i*.022,0,tiny);
    });
  });
}

function tea(b,x,y,z,s=1){
  b.at(x,y,z,{s},b=>{
    b.cyl(.43,.39,.04,ivory,0,0,0,{n:20,sz:.72});
    for(let i=0;i<7;i++)b.sph(.083,i%2?'#F69237':'#FFE3A9',cos(i*.9)*.245,.107,sin(i*.9)*.155,tiny);
    for(const x of [-.56,.56]){
      b.cyl(.1,.072,.16,ivory,x,0,0,{n:10});
      b.cyl(.088,.088,.01,'#9D502D',x,.159,0,{n:10});
      b.tor(.05,.014,ivory,x+.09,.098,0,{n:10,m:4});
    }
  });
}

// The engine fades the root at the seam. Tuck each vehicle's overhang in
// sooner, leaving the full journey, including wheel angles, in local space.
function vehicle(add,k,build,z,edge,position,update){
  const body=new k.THREE.Group();
  const root=add(build,(m,{t})=>{
    const x=position(t),u=clamp((7.47-Math.abs(x))/edge);
    m.position.set(x,k.arcY(x)+.033,z);
    m.rotation.z=-x/k.R;
    m.visible=u>0;
    body.scale.setScalar(u*u*(3-2*u));
    if(u>0)update?.(x);
  });
  body.add(...root.children);
  root.add(body);
  return body;
}

// Painted passenger hood, floral side panels and a cycle with a pedalling rider.
function rickshaw(b){
  const red='#EB4240', green='#008D83', yellow='#FFC145';
  b.box(1.05,.14,1.04,green,-.56,.57,0);
  b.box(.68,.16,.98,red,-.62,.8,0);
  b.box(.13,.62,.94,red,-.99,.85,0,{rz:.13});
  b.box(.08,.84,1,green,-1.05,1,0);
  b.dome(.66,red,-.65,1.54,0,{sx:.85,sy:.84,sz:1.04});
  for(const d of [-1,1]){
    const z=d*.54;
    b.rod([-.16,.63,z],[-.16,1.63,z],.032,yellow);
    b.box(.99,.31,.06,'#2058A0',-.59,1.04,z);
    b.box(1.04,.055,.09,yellow,-.59,1.32,z);
    for(let i=0;i<4;i++){
      const x=-.95+i*.24;
      b.sph(.085,i%2?red:mint,x,1.19,z*1.07,{...tiny,sz:.38});
      b.sph(.04,yellow,x,1.19,z*1.13,tiny);
    }
    for(let i=0;i<9;i++){
      const a=i*PI/8, x=-.65+.54*cos(a), y=1.54+.52*sin(a);
      b.tube([[-.66,1.54,d*.7],[-.65+.39*cos(a),1.54+.396*sin(a),d*.51],[x,y,d*.26]],.021,i%2?yellow:mint,{seg:4});
      b.sph(.055,i%2?yellow:ivory,x,1.54,d*.62,tiny);
    }
    b.tor(.14,.038,yellow,-.66,1.65,d*.675,{n:12,m:5});
  }
  for(const [a,c] of [[[-.56,.38],[.32,.458]],[[.32,.458],[.18,.97]],[[.32,.458],[.91,.86]],[[.21,.85],[.91,.86]],[[1.04,.38],[.82,1.27]]])
    b.rod([...a,0],[...c,0],.035,green);
  b.rod([-.56,.38,-.536],[-.56,.38,.536],.048,green);
  for(const z of [-.52,.52]){
    b.rod([-.56,.38,z],[-.92,.59,z],.033,green);
    b.rod([-.56,.38,z],[-.21,.59,z],.033,green);
    b.sph(.07,ink,-.56,.013,z,{...tiny,sy:.171,sz:.554});
  }
  b.sph(.07,ink,1.04,.013,0,{...tiny,sy:.171,sz:.554});
  b.box(.28,.07,.18,ink,.19,.94,0);
  b.rod([.82,1.27,-.23],[.82,1.27,.23],.03,ink);
  b.sph(.08,gold,.99,.94,0,lit);
  b.sph(.235,'#FCB444',.33,1.26,0,{sy:1.55,rz:-.39});
  for(const d of [-1,1]){
    b.rod([.41,1.46,d*.14],[.82,1.27,d*.22],.066,'#BF8056');
    b.sph(.085,'#BA7249',.82,1.27,d*.22,tiny);
  }
  b.sph(.237,'#B9764E',.5,1.78,0);
  b.dome(.25,ink,.48,1.8,0,{rx:-.2});
  b.cyl(.26,.26,.067,green,.48,1.835,0);
  b.sph(.034,ink,.642,1.772,.194,tiny);
  b.sph(.011,ivory,.658,1.783,.219,tiny);
  b.tube([[.661,1.683,.148],[.693,1.677,.111],[.708,1.691,.083]],.009,'#582A32',{seg:5});
  b.sph(.052,'#B9764E',.728,1.745,.05,tiny);
  b.sph(.054,'#A1633F',.454,1.732,.227,tiny);
  b.tor(.116,.018,yellow,.32,.458,0,{n:12,m:5});
}

// The pink façade, octagonal drum and riverside stair of Ahsan Manzil.
function pinkPalace(b,k){
  const rose='#EB8091',tile='#AE4968',pale='#FFC3AE',shadow='#77395C';
  b.on(2.187,-4.99,{ry:-.12,rz:2.187/k.R,s:.953},b=>{
    b.box(7.05,.44,1.98,'#8E495B',0,-.415,0,hard);
    for(const d of [-1,1]){
      b.box(2.48,2.4,1.35,rose,d*2.15,-.15,0);
      b.box(.91,2.64,1.65,rose,d*3.01,-.14,.08);
      for(const y of [.08,1.03,2.2]){
        b.box(2.58,.1,1.46,pale,d*2.14,y,0,hard);
        b.box(.99,.1,1.76,pale,d*3.01,y,.08,hard);
      }
      b.box(.99,.093,1.75,pale,d*3.01,2.47,.08,hard);
      for(let j=0;j<4;j++){
        const x=d*(1.23+j*.369);
        for(const y of [.31,1.31])k.archWindow(b,x,.69,{y,w:.234,h:.65,c:tile,lit:(j+d+(y>1?1:0))%3!==0,glass:'#FFA660'});
        b.box(.068,2.09,.088,pale,x+d*.18,.12,.765);
      }
      for(const y of [.25,1.25])k.archWindow(b,d*3.01,.916,{y,w:.49,h:.764,c:tile,lit:y>1});
      for(const j of [-1,1]){
        b.box(.077,2.3,.102,pale,d*3.01+j*.384,.156,.931);
        b.cyl(.052,.064,.24,tile,d*3.01+j*.36,2.54,.8,{n:8});
        b.sph(.078,pale,d*3.01+j*.36,2.8,.8,tiny);
      }
    }
    b.box(2.06,2.76,1.91,rose,0,-.12,0);
    for(const x of [-.61,0,.61])k.archWindow(b,x,.97,{w:.39,h:1.04,y:1.23,c:shadow,glass:'#FFCA73',lit:x===0});
    for(const x of [-.92,-.31,.31,.92]){
      b.cyl(.074,.096,1.39,pale,x,1.13,1.18,{n:8});
      for(const y of [1.18,2.42])b.box(.218,.091,.216,rose,x,y,1.18,hard);
    }
    k.steps(b,0,1.04,{w:1.66,h:1.19,d:1.49,n:9,c:'#D88C83'});
    for(const d of [-1,1]){
      b.rod([d*.87,.13,2.52],[d*.87,1.36,1.06],.092,pale);
      b.box(.23,.36,.25,rose,d*.87,0,2.49);
      b.sph(.105,pale,d*.87,.4,2.49,tiny);
    }
    b.box(2.36,.174,2.33,pale,0,2.51,.1);
    b.ext([[-1.16,0],[0,.58],[1.16,0]],.18,tile,0,2.66,1.14);
    for(const d of [-1,1])b.rod([0,3.24,1.245],[d*1.17,2.66,1.245],.056,pale);
    b.cyl(.133,.133,.05,rose,0,2.855,1.237,{n:12,rx:PI/2,mid:1});
    b.cyl(1,1.04,1.14,rose,0,2.66,0,{n:8,ry:PI/8});
    for(let i=0;i<8;i++)b.at(0,0,0,{ry:i*PI/4},b=>{
      k.archWindow(b,0,.952,{w:.302,h:.627,y:3.02,c:tile,glass:'#FFB879',lit:i%2===0});
      for(const d of [-1,1])b.box(.068,.92,.069,pale,d*.3,2.83,.953);
    });
    for(const y of [2.78,3.72,3.89])b.cyl(1.09,1.07,.092,pale,0,y,0,{n:8,ry:PI/8});
    const profile=[[0,3.96],[.98,3.96],[.95,4.27],[.84,4.57],[.65,4.84],[.39,5.04],[.15,5.13],[0,5.14]];
    b.lathe(profile,'#D65E82',0,0,0,{n:24});
    for(let i=0;i<12;i++)b.at(0,0,0,{ry:i*PI/6},b=>b.tube(profile.slice(1,-1).map(([r,y])=>[r,y,0]),.024,'#FFAC9B',{seg:9}));
    b.cyl(.117,.18,.207,pale,0,5.1,0,{n:10});
    b.cone(.049,.53,gold,0,5.26,0,{n:8});b.sph(.089,gold,0,5.42,0,{...tiny,glow:1.2});
  });
}

// Woven diamonds between the two stitched borders, with an unpatterned centre.
function carpet(b,k,x,z,w,d,c,border){
  k.rug(b,x,z,{w,d,c,border});
  for(const a of [-1,1])for(let i=-5;i<=5;i++){
    const u=x+i*(w-.61)/10;
    b.on(u,z+a*(d*.5-.235),{},b=>{
      b.box(.102,.01,.102,i%2?border:mint,0,.024,0,{ry:PI/4});
      b.box(.049,.01,.049,c,0,.031,0,{ry:PI/4});
    });
  }
}
function drain(b,x,z,ry=0){
  b.on(x,z,{ry},b=>{
    b.box(.509,.019,.286,'#505A70',0,0,0,hard);
    for(let i=-3;i<=3;i++)b.box(.038,.009,.223,ink,i*.066,.017,0,hard);
  });
}

const dhaka={ground:'#917779',floor:'paving',wear:'mild',reg:'sa',
 people:[
  {fixed:[-4.86,.86,.75],fy:.022,f:1,top:'#BD3960',outfit:'cardigan',scarf:'#FFC782',old:1,hair:'#CDC3B9',style:'bun',hat:false,pr:'cup',pre:'eat',act:'eat',always:1},
  {fixed:[-2.85,.64,-.77],fy:.022,f:0,top:'#3F9C92',hat:false,glasses:1,pl:'tray',pre:'carry',act:'carry',always:1},
  {kid:1,f:1,top:'#F2924B',style:'pony',hat:false,act:'jump'},
  {top:'#395D9B',f:0,pr:'cup',hat:false,pre:'eat',act:'chat',always:1},
  {top:'#FF8A86',f:1,style:'bob',scarf:'#75D4CB',hat:false,act:'hug'},
  {top:'#774498',reg:'mix',f:1,age:'teen',act:'clap',hat:false},
  {top:'#FFCB50',f:0,beard:1,hat:false,act:'wave'},
  {kid:1,f:0,top:'#39B6BE',stripe:ivory,hat:false,act:'clap'}],
 build(b,k){
  pinkPalace(b,k);
  k.slab(b,-7.5,7.5,-1.98,-.25,'#4A5570',.03,{floor:'plain',water:false});
  for(const z of [-2.04,-.29])k.slab(b,-7.5,7.5,z,z+.104,'#D5A78C',.063);
  for(const [x,w,h,c] of [[-6.46,1.78,3.82,'#685B85'],[-4.74,1.52,4.12,'#567692'],[-3.13,1.55,3.6,'#AA605A'],[-1.52,1.55,2.08,'#596C8D'],[-.27,.85,1.65,'#996878']])
    k.house(b,x,-5.98,w,h,1.21,c,ink,'flat',{ry:x*.016,lit:.34});
  // Home verandah looking out over a little roof garden.
  b.on(-4.42,-3.66,{ry:.064},b=>{
    b.box(4.62,2.84,.22,'#B56047',0,-.07,-1.04);
    b.box(4.89,.24,2.62,'#C57D52',0,-.08,.04);
    b.box(4.74,.17,2.55,'#CB825D',0,2.47,.03);
    b.box(4.86,.081,2.68,'#F2C694',0,2.62,.03);
    b.box(4.61,.426,.133,'#AB5046',0,2.69,-1.04);
    for(const d of [-1,1]){
      b.box(.142,.42,2.25,'#BE6151',d*2.24,2.69,.035);
      b.box(.198,.069,2.39,'#FFD4AC',d*2.24,3.1,.035);
      b.box(.193,2.33,.193,'#D28D5D',d*2.11,.16,1.083);
      b.box(.3,.49,.3,'#89404A',d*2.11,.14,1.083);
      b.rod([d*2.11,1.97,1.09],[d*1.69,2.48,1.09],.063,wood);
      b.box(1.03,1.51,.172,'#602D38',d*1.41,.63,-.88);
      for(const i of [-1,1])b.box(.399,1.24,.043,d<0?'#FFBD6F':'#486083',d*1.41+i*.224,.74,-.769,d<0?{glow:1.05}:{});
      b.box(1.14,.087,.33,'#EFB171',d*1.41,.61,-.77);
      for(const y of [1.08,1.67])b.box(.97,.057,.062,wood,d*1.41,y,-.73);
      k.planter(b,d*1.68,.78,{y:.16,s:.89,flower:'#FFAA3E'});
      k.planter(b,d*1.87,.67,{y:2.7,s:.94,flower:'#F55762'});
      planter(b,d*1.21,2.7,.76,.58);
    }
    b.box(1.26,2.06,.144,wood,0,.16,-.87);
    b.box(1.11,1.95,.069,'#1A6F74',0,.16,-.768);
    for(const d of [-1,1])b.box(.417,1.23,.093,'#338984',d*.26,.615,-.733);
    b.sph(.051,gold,.438,1.07,-.656,tiny);
    k.bench(b,-.39,.12,{y:.16,w:1.92,c:'#F0AA51'});
    k.pool(b,0,.62,2.08,'#FF9940',.52,.46);
    b.cyl(.022,.022,.43,ink,0,2.08,.53);
    b.cyl(.121,.34,.22,'#E06B30',0,1.94,.53);
    b.sph(.142,ivory,0,1.9,.53,{glow:1.8});
    b.box(4.54,.22,.134,'#D37657',0,2.695,1.12);
    b.box(4.65,.066,.188,'#F9CA9F',0,2.909,1.12);
    b.cyl(.455,.483,.84,'#33536A',-1.42,2.71,-.46,{n:14});
    for(const y of [2.88,3.32,3.52])b.cyl(.477,.487,.052,'#4A7586',-1.42,y,-.46,{n:14});
    k.bulbs(b,-2.1,2.1,2.47,1.14,11,.235,[gold,'#FF916C',ivory]);
  });
  k.tree(b,-1.569,-3.22,1.24,'#277467','#F18751');
  k.tree(b,6.623,-3.49,1.28,'#276858');
  k.tree(b,5.867,-3.391,.87,'#33765E','#F78A47');
  k.bush(b,5.81,-2.65,{w:1.3});
  k.bush(b,4.982,-2.61,{w:.763,c:'#38876E'});
  k.flowers(b,5.202,-2.146,{c:'#ED7F49'});
  k.pool(b,2.526,-2.342,2.493,'#FFB25C',.419,.48);
  k.streetlamp(b,-5.87,.02,{style:'swan',h:2.54});k.streetlamp(b,4.65,.02,{style:'swan',h:2.38});
  carpet(b,k,-3.86,.91,3.54,1.746,'#AF3054','#F3B951');
  k.table(b,-3.86,.76);b.on(-3.86,.76,{},b=>tea(b,0,.69,0));
  k.pool(b,-3.92,.93,1.81,'#FFAB56',.46,.55);
  k.puddle(b,4.96,.97,{w:1.93,d:.96});
  k.puddle(b,-5.35,2.56,{w:1.46,d:.52});
  k.bicycle(b,6.22,.19,{ry:.05,c:mint});
  for(const [x,z,s] of [[-6.69,.3,1.06],[-6.94,1.75,.95],[-6.91,3.67,1.17],[-6.26,4.03,.82],[6.91,3.61,.79]])
    k.planter(b,x,z,{s,flower:x<0?'#FFAA41':'#FF627A'});
  k.bench(b,6.97,2.04,{ry:-1.64,c:'#C4754C'});
  drain(b,-4.78,4.54);
 },
 dyn(add,k){
  const xAt=t=>(t*1.06+3.4)%17-8.5;
  // Keep the wheels, pedals and rider in one local frame as the street curves.
  const articulate=[];
  const cycle=vehicle(add,k,rickshaw,-1.11,1.85,xAt,x=>{
    for(const move of articulate)move(x);
  });
  function part(build,update){
    const b=new k.B();
    build(b);
    const mesh=b.mesh();
    cycle.add(mesh);
    if(update)articulate.push(update.bind(null,mesh));
    return mesh;
  }
  for(const [x,z] of [[-.56,-.52],[-.56,.52],[1.04,0]]){
    part(b=>{
      b.tor(.344,.038,ink,0,0,0,{n:24,m:6});
      b.tor(.302,.018,ivory,0,0,0,{n:24,m:4});
      for(let i=0;i<10;i++)b.rod([0,0,0],[.31*cos(i*PI/5),.31*sin(i*PI/5),0],.009,ivory);
      b.sph(.061,'#FF873F',0,0,0,tiny);
    },(m,u)=>{
      m.position.set(x,.38,z);
      m.rotation.z=-u/.38;
    });
  }
  // Both feet turn about a shared crank. Solve each knee as a two-link joint.
  for(const d of [-1,1]){
    const thigh=part(b=>b.rod([0,0,0],[0,-.37,0],.086,ink));
    const shin=part(b=>b.rod([0,0,0],[0,-.37,0],.077,ink));
    part(b=>b.box(.205,.08,.12,wood,.03,-.035,0),(foot,x)=>{
      const phase=-x/.46;
      const fx=.32+d*.115*cos(phase),fy=.458+d*.115*sin(phase);
      const dx=fx-.19,dy=fy-1,offset=Math.sqrt(.37**2/(dx*dx+dy*dy)-.25);
      const kx=.19+dx/2-dy*offset,ky=1+dy/2+dx*offset;
      function joint(m,u,v,angle){
        m.position.set(u,v,d*.135);
        m.rotation.z=angle;
      }
      joint(thigh,.19,1,Math.atan2(kx-.19,1-ky));
      joint(shin,kx,ky,Math.atan2(fx-kx,ky-fy));
      joint(foot,fx,fy,0);
    });
  }
 }
};

// Timber bays, carved struts and projecting tiled eaves along the lane.
function newarHouse(b,x,z,ry,w,h,c,shop=false){
  const dark='#592D2C', trim='#B66536';
  b.on(x,z,{ry},b=>{
    b.box(w,h+.4,1.9,c,0,-.4,0);
    for(let i=0;i<32;i++){
      const y=(i*.417)%(h-.2), u=((i*.735)%1-.5)*(w-.31);
      b.box(.24,.083,.05,i%2?'#9D4436':'#D97750',u,y,.945);
    }
    for(const y of [0,1.78,h-.26])b.box(w+.12,.14,2.01,dark,0,y,0,hard);
    const levels=h>4.5?[2.09,3.83]:[2.12];
    for(const y of levels){
      const bay=w*.8;
      b.box(bay,1.21,.33,dark,0,y,1);
      b.box(bay+.25,.13,.54,trim,0,y-.04,1.07,hard);
      for(const q of [-1,0,1]){
        const u=q*bay*.308;
        const on=shop?q!==1:q===0&&x<0;
        b.box(bay*.244,.81,.05,on?'#FFAE63':'#425271',u,y+.19,1.18,on?{glow:1.04}:{});
        b.box(bay*.28,.075,.09,dark,u,y+.77,1.21);
        for(const d of [-1,1]){
          b.box(.045,.87,.08,dark,u+d*bay*.045,y+.16,1.22);
          b.rod([u+d*.2,y+.97,1.23],[u,y+.7,1.23],.027,trim);
          b.rod([u+d*.17,y-.38,.98],[u+d*.17,y,1.31],.041,dark);
        }
        b.box(.1,.1,.07,gold,u,y+.045,1.27,{rz:PI/4});
      }
      b.box(bay+.19,.12,.58,trim,0,y+1.1,1.05);
    }
    b.box(w*.77,1.5,.09,dark,0,.15,.98);
    for(const d of [-1,1]){
      const lit=shop||d===1;
      b.box(w*.315,1.16,.06,lit?'#EB894E':'#34415A',d*w*.18,.24,1.04,lit?{glow:.94}:{});
      if(!shop)for(let i=-1;i<=1;i++)b.box(.048,1.2,.073,dark,d*w*.18+i*w*.089,.24,1.08);
      for(const y of [.5,1.22])b.box(w*.34,.066,.085,dark,d*w*.18,y,1.08);
      b.cyl(.07,.1,1.66,dark,d*w*.44,.12,1.21,{n:8});
      b.rod([d*w*.44,h-.58,.98],[d*w*.44,h,1.47],.065,dark);
    }
    if(shop){
      const textiles=['#CB3855','#D88633','#256F80','#6C376F','#FFC25F','#31758A'];
      b.box(w*.847,.527,.42,trim,0,.026,1.28);
      for(let i=0;i<6;i++){
        const u=(i-2.5)*w*.12,len=.46+.12*cos(i*2.7);
        b.box(w*.109,len,.074,textiles[i],u,1.56-len,1.19);
        for(const y of [.04,.105])b.box(w*.11,.026,.076,ivory,u,1.56-len+y,1.192);
        for(let j=0;j<2+i%3;j++)b.box(w*.109,.072,.326,textiles[(i+j+3)%6],u,.551+j*.07,1.31,{bevel:.018});
      }
      b.rod([-w*.42,1.56,1.18],[w*.42,1.56,1.18],.035,wood);
    }
    for(const y of [1.73,h]){
      b.box(w+.49,.155,1.03,'#293659',0,y,1.15,{rx:.24,hard:1});
      b.box(w+.5,.072,.15,'#C77A44',0,y-.076,1.62);
    }
    b.box(w+.45,.15,2.21,'#303E5B',0,h+.16,0,hard);
    b.box(w+.15,.18,1.66,'#465672',0,h+.28,-.06,hard);
  });
}

// The far end of the lane. Three hipped, flared roofs rise above the shops.
function pagoda(b){
  const slate='#304561',carved='#873836';
  for(let i=0;i<3;i++){
    const y=3.03+i*.892,w=1.92-i*.45;
    b.box(w*.79,.677,w*.79,carved,0,y,0);
    for(const j of [-1,0,1]){
      b.box(w*.167,.344,.062,ink,j*w*.235,y+.098,w*.401);
      b.box(w*.11,.203,.053,'#FFB35A',j*w*.235,y+.145,w*.424,{glow:1.16});
    }
    for(const d of [-1,1])b.rod([d*w*.372,y+.061,w*.385],[d*w*.59,y+.504,w*.528],.058,'#D4914B');
    b.box(w*1.35,.067,w*1.35,'#C78041',0,y+.453,0,hard);
    b.cyl(w*.51,w*.99,.464,slate,0,y+.507,0,{n:4,ry:PI/4});
    for(const d of [-1,1])for(const q of [-1,1]){
      b.tube([[d*w*.676,y+.59,q*w*.676],[d*w*.519,y+.656,q*w*.519],[d*w*.36,y+.98,q*w*.36]],.039,'#7486A2',{seg:4});
      b.sph(.046,gold,d*w*.669,y+.625,q*w*.669,tiny);
    }
  }
  b.cone(.264,.739,'#D18440',0,5.78,0,{n:8});
  for(let j=0;j<4;j++)b.sph(.117-j*.014,gold,0,6.12+j*.132,0,{...tiny,sy:.67,glow:1.13});
}

const kathmandu={ground:'#80657A',floor:'setts',wear:'winter',reg:'sa',
 people:[
  {fixed:[-4.91,.54,.24],fy:.284,f:1,top:'#368D95',style:'short',hat:'beanie',hatC:'#FF795F',pl:'guitar',pre:'guitar',act:'guitar'},
  {fixed:[-3.74,.61,-.18],fy:.284,top:'#DA414F',f:0,beard:1,style:'short',hat:'beanie',hatC:'#FBC349',pl:'drum',pre:'drum',act:'drum'},
  {f:1,reg:'ea',top:'#824895',style:'short',hat:'beanie',act:'sing'},
  {kid:1,beard:0,hair:'#362330',top:'#FFCB48',style:'short',hat:'beanie',act:'clap'},
  {f:0,top:'#3062A1',hat:false,old:1,hair:'#DFD6DB',glasses:1,act:'clap'},
  {reg:'mix',f:0,top:'#4CAE90',hat:'cap',act:'sing'},
  {f:1,top:'#E75C76',hat:false,style:'bob',act:'sway'},
  {kid:1,beard:0,hair:'#362330',reg:'ea',f:1,top:'#508CD2',style:'short',hat:'beanie',act:'dance'}],
 build(b,k){
  peaks(b,[[-5.19,3.98,5.17],[-2.92,3.62,4.76],[5.49,3.66,4.76]]);
  k.slab(b,-1.23,1.23,-5.75,4.81,'#816C80',.022,{floor:'paving'});
  for(const d of [-1,1]){
    const x=d*1.36;
    k.slab(b,x-.118,x+.118,-4.78,4.81,'#453B56',.016);
    for(const a of [-1,1])k.slab(b,x+a*.103-.025,x+a*.103+.025,-4.78,4.81,'#B89988',.032);
    for(let i=0;i<16;i++)b.on(x,-4.12+i*.57,{},b=>b.box(.187,.017,.041,'#6A5463',0,.015,0));
    newarHouse(b,d*2.24,-5.03,-d*.27,2.1,d<0?3.47:3.58,'#924435');
    newarHouse(b,d*3.94,-3.69,-d*.55,2.05,d<0?4.06:3.66,'#BE6345',d<0);
    newarHouse(b,d*5.91,-2.14,-d*.36,2.09,d<0?3.68:4.08,'#AE4F41',d>0);
    k.streetlamp(b,d*6.28,-.17,{style:'paper',h:2.55,c:'#FF994F',frame:wood});
    k.planter(b,d*6.93,.36,{s:.94,flower:'#FFAA3B'});
    k.planter(b,d*6.89,3.67,{s:1.04,flower:'#EB6843'});
  }
  b.on(2.132,-5.96,{rz:2.132/k.R,s:.966},pagoda);
  k.house(b,.04,-5.92,2.48,1.64,.965,'#9F5945','#34405C','hip',{lit:.33,door:wood});
  k.bush(b,.792,-4.93,{w:.79,c:'#31766A'});
  k.steps(b,.25,-4.69,{w:2.04,h:.38,d:1.53,n:4,c:'#927471'});
  for(const d of [-1,1]){
    b.on(d*5.36,-.57,{},b=>b.rod([0,2.612,0],[d*.366,2.613,-.36],.038,wood));
    b.on(d*1.048,-4.476,{},b=>{
      b.box(.24,.432,.232,'#8E503A',0,0,0);
      k.lantern(b,0,0,{y:.432,s:.721});
    });
  }
  k.pool(b,.035,-3.511,1.77,'#FF954C',.478,.482);
  k.bulbs(b,-5.36,5.36,2.612,-.57,21,.431,[gold,ivory,'#FF9F61']);
  k.lanternString(b,-3.24,3.24,2.738,-2.57,{n:7,s:.96,sag:.544,colors:['#FFAC5B','#FF7245']});
  k.bicycle(b,4.96,-.042,{ry:-.144,c:'#DD6B3D'});
  k.crate(b,6.86,2.93,{w:.55,h:.42,ry:.2});
  k.crate(b,-6.86,1.71,{w:.65,h:.63,ry:-.23});
  k.lantern(b,-6.86,1.71,{y:.63});
  k.puddle(b,3.96,1.03,{w:1.84,d:.79,light:'#FF9B55'});
  k.puddle(b,-2.14,3.89,{w:1.16,d:.46,light:'#FBA870'});
  drain(b,1.35,4.5,PI/2);
  k.pool(b,-4.24,.61,2.43,'#FFAD55',.53,.61);
  k.pool(b,4.9,-.31,1.95,'#FFA562',.47,.47);
  // A spare acoustic guitar leans against the stage amplifier.
  b.on(-2.81,.225,{rz:.196,ry:.138},b=>{
    for(const [y,r] of [[.28,.268],[.571,.215]]){
      b.sph(r,wood,0,y,0,{sz:.43,n:12,m:8});
      b.cyl(r*.95,r*.95,.059,'#EDA043',0,y,.102,{rx:PI/2,mid:1,n:18});
    }
    b.box(.105,.69,.08,wood,0,.61,.077);
    b.box(.138,.233,.093,'#A1562C',0,1.24,.069);
    b.cyl(.089,.089,.056,ink,0,.48,.125,{rx:PI/2,mid:1,n:12});
    b.box(.205,.053,.05,wood,0,.251,.13);
    for(const d of [-1,1]){
      b.rod([d*.028,.26,.159],[d*.028,1.35,.129],.007,ivory);
      for(let j=0;j<3;j++)b.sph(.024,gold,d*.092,1.27+j*.078,.06,tiny);
    }
  });
  b.on(-4.32,.56,{},b=>{
    b.box(2.45,.274,1.19,'#552C32',0,-.02,0);
    for(let i=0;i<6;i++)b.box(2.46,.06,.192,i%2?'#B55C39':'#CC7047',0,.224,(i-2.5)*.198,hard);
    b.box(2.51,.048,.057,'#E89548',0,.16,.617,hard);
    for(let i=0;i<9;i++)b.sph(.044,gold,(i-4)*.269,.107,.622,{...tiny,glow:1.45});
    for(const d of [-1,1]){
      b.box(.462,.823,.48,ink,d*1.45,0,-.526);
      for(const y of [.25,.61]){
        b.cyl(.151,.151,.04,'#58637E',d*1.45,y,-.274,{mid:1,rx:PI/2});
        b.cyl(.083,.083,.05,ink,d*1.45,y,-.263,{mid:1,rx:PI/2});
      }
    }
  });
  k.pool(b,-4.025,.563,1.52,'#FFBC6C',.432,1.41);
  k.lantern(b,-5.86,.52,{s:.96});
  // Coil of audio cable tucked behind the drum, power lead to the amplifier.
  b.on(-2.821,-.037,{},b=>{
    for(let i=0;i<3;i++)b.tor(.132,.017,ink,.418,.027+i*.03,.263,{rx:PI/2,n:14,m:4});
    b.tube([[.12,.132,.093],[.299,.043,.144],[.339,.031,.358],[.496,.04,.371]],.017,ink,{seg:8});
  });
  k.crate(b,3.51,-.89,{h:.49,ry:-.12});
  k.lantern(b,3.51,-.89,{y:.49});
 },
 dyn(add,k){
  // The fabric pivots around each short piece of cord.
  const colors=['#2869B7','#FFF2D8','#E73C46','#329563','#FFBD32'];
  for(const [x0,x1,y0,y1,z,sag,n] of [[-5.62,5.66,3.71,4.24,-.78,1.087,26],[-3.85,3.82,4.14,3.56,-2.36,.288,19]]){
    const pt=u=>[x0+(x1-x0)*u,y0+(y1-y0)*u-sag*4*u*(1-u),z];
    add(b=>b.tube([0,.25,.5,.75,1].map(pt),.017,ink,{seg:23}),()=>{});
    for(let j=0;j<3;j++){
      const pivot=pt((j+.5)/3);
      add(b=>{
        for(let i=Math.round(j*n/3);i<Math.round((j+1)*n/3);i++){
          const u=(i+.5)/n,[x,y]=pt(u),w=(x1-x0)/n*.804;
          b.at(x-pivot[0],y-pivot[1],0,{rz:Math.atan((y1-y0-4*sag*(1-2*u))/(x1-x0)),rx:.185*sin(i*2.4)},b=>{
            b.box(w,w*1.28,.023,colors[i%5],0,-w*1.28,0);
            b.box(w,.026,.027,ivory,0,-.032,0);
          });
        }
      },(m,{t})=>{m.position.set(...pivot);m.rotation.x=.118*sin(t*1.88+j+z)+.036*sin(t*3.1+z)});
    }
  }
 }
};

const pappanjiX=-2.57;
function pappanji(b){
  const cloth='#255378', pants='#293657', straw='#ECB459', face='#ECAA72', white='#FFF2D8';
  for(const d of [-1,1]){
    b.box(.62,.27,.87,'#59352C',d*.42,.09,.13);
    b.cyl(.36,.27,1.58,pants,d*.42,.31,0,{n:10});
    b.cyl(.31,.31,.095,cloth,d*.42,.33,0,{n:10});
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      b.rod([d*.42+.25*cos(a),.34,.25*sin(a)],[d*.42+.33*cos(a),.18,.33*sin(a)],.027,straw);
    }
    b.rod([d*.64,3.04,0],[d*1.35,2.1,.09],.253,cloth);
    b.rod([d*1.25,2.22,.08],[d*1.36,2.07,.1],.264,white);
    for(let i=-3;i<=3;i++)b.rod([d*1.36,2.08,.1+i*.047],[d*(1.61-.012*i*i),1.7+.019*i*i,.1+i*.086],.044,straw);
    b.tor(.165,.042,'#CE7F34',d*1.445,1.93,.11,{rx:PI/2,ry:-d*.52,n:10,m:5});
  }
  b.lathe([[0,1.55],[.93,1.55],[.91,1.77],[.81,2.5],[.82,3.05],[.54,3.32],[0,3.33]],cloth,0,0,0,{sz:.71});
  b.ext([[-.6,3.23],[.6,3.23],[0,2.17]],.09,white,0,0,.545);
  for(const d of [-1,1]){
    b.ext([[d*.53,3.24],[d*.79,2.92],[d*.55,2.86],[d*.66,2.68],[0,2.08]],.08,'#4785A5',0,0,.61);
    b.sph(.21,'#DF4B38',d*.16,3.03,.674,{sz:.46,sy:.67,rz:d*.21});
    b.box(.37,.1,.095,'#699CBD',d*.49,1.89,.52,{rz:d*.1});
  }
  for(const y of [1.73,2,2.27])b.sph(.079,gold,0,y,.675,{...tiny,shiny:1});
  b.sph(.876,face,0,4,.02,{n:20,m:15});
  b.sph(.71,white,0,3.63,.32,{sy:.78,sz:.87});
  b.sph(.25,'#833C33',0,3.59,.938,{sy:.53,sz:.16});
  for(const d of [-1,1]){
    b.sph(.178,face,d*.843,3.99,.1);
    for(let i=0;i<4;i++)b.sph(.213,white,d*(.77-i*.03),4.33-i*.236,.28);
    b.sph(.115,ink,d*.305,4.105,.826,{sy:1.13,sz:.43});
    b.sph(.034,white,d*.305-.026,4.14,.875,tiny);
    b.sph(.19,white,d*.329,4.336,.767,{sy:.34,sz:.43,rz:-d*.21});
    b.sph(.126,'#E87956',d*.551,3.91,.713,{sz:.45});
    b.sph(.304,white,d*.244,3.773,.941,{sy:.45,sz:.41,rz:-d*.21});
  }
  b.sph(.145,'#DF8B56',0,3.946,.912);
  b.at(0,4.589,.008,{rz:-.115},b=>{
    b.cyl(1.05,1.06,.105,pants,0,0,0,{n:24,sz:.89});
    b.cyl(.642,.75,.66,cloth,0,.09,0,{n:18});
    b.cyl(.733,.761,.167,'#DE493A',0,.1,0,{n:18});
    b.cyl(.64,.66,.067,pants,0,.744,0,{n:18});
    b.sph(.091,gold,.34,.19,.68,tiny);
  });
}

const nets=[[1.198,-4.076,.959],[-4.47,-4.271,-.583]];
function fishingNet(b){
  const pole='#E9A75B', line='#E6C699';
  b.rod([-1.8,0,0],[3.91,0,0],.065,pole);
  b.rod([0,0,0],[0,2.14,0],.073,wood);
  b.rod([-1.76,0,0],[0,2.12,0],.021,line);
  b.rod([0,2.12,0],[3.9,0,0],.021,line);
  for(const d of [-1,1]){
    b.rod([0,2.12,0],[2.5,-.58,d*1.59],.019,line);
    b.tube([[.44,0,0],[1.68,.22,d*1.04],[2.5,-.58,d*1.59]],.047,pole,{seg:9});
    b.rod([2.5,-.58,d*1.59],[3.89,0,0],.019,line);
    b.rod([2.5,-.58,d*1.59],[.79,0,0],.019,line);
    b.rod([-1.27,0,d*.09],[-1.27,-.55,d*.15],.027,line);
    b.sph(.173,'#675965',-1.27,-.59,d*.15,{...tiny,sy:1.4});
  }
  // The ropes form a bowl between four bamboo tips.
  const point=(u,v)=>[.79+1.71*(u+v)-.32*u*v,-.58*(u+v-2*u*v)-2.36*(u*(1-u)+v*(1-v)),1.59*(u-v)];
  for(let i=0;i<=10;i++)for(const across of [0,1]){
    const pts=Array.from({length:6},(_,j)=>across?point(j/5,i/10):point(i/10,j/5));
    b.tube(pts,.012,'#8EADA9',{seg:9});
  }
}

// The straw at the feet catches quickly. The coat takes a minute to catch,
// then the fire settles with the collapsing frame and dwindles to coals.
function burn(s){
  return (.43*clamp(s/5.5)**.72+.57*clamp(s/73))*(1-clamp((s-133)/467));
}

function tongue(add,k,i){
  const inner=i>=11,phase=2.4*i;
  const a=inner ? PI*(i-11)/7 : 2*PI*i/11;
  const x=cos(a)*(inner?1.16:1.126),z=sin(a)*.819+(inner?.289:0);
  const r=(inner?.275:.442)*(1+.12*cos(phase));
  const h=(inner?2.16:3.91)-Math.max(0,sin(a))*(inner?.43:1.46)+.37*sin(phase);
  const speed=4.46+1.23*sin(i*1.76);
  // The shorter, hotter front row leaves the face clear for the first minute.
  // Cache two bends a quarter cycle apart so the curl travels up the tip.
  let rest,dx,dz;
  add(b=>{
    const rings=[0,.091,.18,.27,.39,.5,.61,.72,.81,.883,.952,1];
    const widths=[.62,.92,1,.96,.78,.594,.503,.375,.264,.159,.079,0];
    const g=new k.THREE.LatheGeometry(rings.map((y,j)=>new k.THREE.Vector2(widths[j]*r,y)),12).toNonIndexed();
    b.geo(g,ivory,0,0,0,{glow:1});
    const {position:p,color}=g.attributes;
    rest=p.array.slice();dx=new Float32Array(p.count);dz=new Float32Array(p.count);
    for(let j=0;j<p.count;j++){
      const y=p.getY(j),u=j*3;
      const front=clamp(.17+.86*p.getZ(j)/r),hot=(1-y)**1.5;
      const core=inner?(1-y)**1.11*(.84+.73*front):hot*.184;
      color.setXYZ(j,1.08+core*1.41,
        .041+(.092+.465*front)*(1-y)**.77+core*1.51,
        .005+core*core*.25);
      const bend=r*y*(.42+.37*y);
      dx[j]=bend*sin(9.8*y+phase);dz[j]=bend*cos(9.8*y+phase);
      rest[u]+=r*y*(.31*sin(y*8+phase)-.42*cos(a)*y);
      rest[u+2]=rest[u+2]*.74+.079*y*y;
    }
  },(m,{s,t})=>{
    const heat=burn(s-.48*(1+sin(phase)));
    m.visible=heat>0;
    if(!m.visible)return;
    const wave=t*speed+phase,curl=.29+.71*heat,cs=cos(wave)*curl,sn=sin(wave)*curl;
    const lift=h*heat*(1+.132*sin(wave*1.17)+.093*sin(t*9.43+phase));
    const spread=.856+.144*heat;
    m.position.set(pappanjiX+x*spread,k.arcY(pappanjiX+x*spread)+.159,-1.39+z*spread+.162*clamp((s-84)/110));
    m.scale.set(spread,lift,spread);
    const p=m.children[0].geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const u=j*3;
      p.array[u]=rest[u]+cs*dx[j]-sn*dz[j];
      p.array[u+2]=rest[u+2]+.35*(sn*dx[j]+cs*dz[j]);
    }
    p.needsUpdate=true;
  });
}

// Rim light is baked into this scene's own vertex colours at 12 Hz.
// Keep the original shades so walking away or rewinding cools them again.
function firelight(root,k){
  const people=[],q=new k.THREE.Quaternion(),ray=new k.THREE.Vector3();
  root.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    const {color,normal}=m.geometry.attributes;
    people.push({lean:m.parent,color,normal,base:color.array.slice(),active:false});
  });
  const beach=root.children[0].children.find(m=>m.material===k.solid);
  const {color,position}=beach.geometry.attributes,sand=[];
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i),y=position.getY(i)-k.arcY(x);
    const f=1-((x-pappanjiX)**2+(z+.79)**2+y*y)/18;
    if(y>-.09&&y<.85&&z>-2.25&&f>0)sand.push([i,f*f,color.getX(i),color.getY(i),color.getZ(i)]);
  }
  return heat=>{
    for(const [i,f,r,g,b] of sand){
      const v=f*heat;
      color.setXYZ(i,r+v*1.75,g+v*.444,b+v*.039);
    }
    color.needsUpdate=true;
    for(const p of people){
      const {lean,color,normal,base}=p;
      const {x,z}=lean.parent.position;
      ray.set(pappanjiX-x,.41,-1.06-z);
      const power=heat*clamp(1-ray.lengthSq()/29)**2;
      if(!power&&!p.active)continue;
      p.active=power>0;
      ray.normalize().applyQuaternion(q.copy(lean.quaternion).invert());
      for(let i=0;i<color.count;i++){
        const j=i*color.itemSize;
        const v=power*(.051+1.74*Math.max(0,ray.x*normal.getX(i)+ray.y*normal.getY(i)+ray.z*normal.getZ(i)));
        color.setXYZ(i,base[j]+v*(.69+base[j]),base[j+1]+v*.266,base[j+2]+v*.026);
      }
      color.needsUpdate=true;
    }
  };
}

function burnPappanji(add,k){
  let light,lastLight=-1,lastBurn=-1;
  const parts=[];
  const doll=add(pappanji,(m,{s,t})=>{
    const heat=burn(s);
    if(m.parent&&(heat||lastLight>=0)&&(Math.abs(t-lastLight)>.083||!heat)){
      light??=firelight(m.parent,k);
      light(heat*(1+.084*sin(4.93*t)+.06*sin(9.7*t)));
      lastLight=heat?t:-1;
    }
    const age=clamp((s-66)/480),fall=age+.149*sin(PI*age);
    m.visible=fall<1;
    if(!m.visible)return;
    const size=.954*(1-.34*fall)*(1-clamp((age-.82)/.18));
    m.scale.setScalar(size);
    m.position.set(pappanjiX,k.arcY(pappanjiX)+.168-.089*size,-1.39);
    m.rotation.z=-pappanjiX/k.R+.273*fall**2;
    // Scorching changes slowly. Repaint only twice a second.
    const step=Math.floor(Math.max(0,s)*2);
    if(step===lastBurn)return;
    lastBurn=step;
    const line=clamp(s/355)*6.37-.24;
    for(const {position,color,rest,base,edge} of parts){
      for(let i=0;i<position.count;i++){
        const y=rest[i],d=edge[i]-line,j=3*i;
        const soot=clamp(.57-d*1.4),ember=heat*clamp(1-Math.abs(d)*1.21);
        const intact=1-.925*soot;
        position.setY(i,Math.max(.079,y-3.59*fall));
        color.setXYZ(i,base[j]*intact+soot*.049+ember*.91,
          base[j+1]*intact+soot*.016+ember*.138,
          base[j+2]*intact+soot*.018+ember*.012);
      }
      position.needsUpdate=color.needsUpdate=true;
    }
  });
  for(const {geometry} of doll.children){
    const {position,color}=geometry.attributes;
    const rest=new Float32Array(position.count),edge=rest.slice();
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      rest[i]=y;edge[i]=y+.146*sin(9*x+2*z)+.115*cos(7*z+4*y);
    }
    parts.push({position,color,rest,edge,base:color.array.slice()});
  }
}

const kochi={ground:'#C18C62',floor:'sand',wear:'summer',reg:'sa',
 people:[
  {top:'#28858A',f:1,style:'long',hat:false,act:'dance'},
  {fixed:[2.681,.346,-.68],top:'#E64247',f:0,beard:1,hat:false,pr:'phone',pre:'phone',act:'phone'},
  {kid:1,beard:0,hair:'#362330',f:0,top:'#FFC752',act:'jump'},
  {f:1,top:'#764AA1',old:1,hair:'#DBCDC5',style:'bun',hat:false,act:'clap'},
  {fixed:[1.453,.54,.27],f:0,top:'#3984B2',hat:false,pl:'drum',pre:'drum',act:'drum'},
  {reg:'mix',f:1,top:'#EF7258',hat:false,act:'sway'},
  {kid:1,beard:0,hair:'#362330',top:'#209C76',hat:false,act:'dance'},
  {f:0,top:ivory,stripe:'#559DA4',hat:false,act:'clap'}],
 build(b,k){
  k.slab(b,-7.5,7.5,-9.88,-2.36,'#22638A',.02);
  k.slab(b,-7.5,7.5,-9.88,-6.47,'#244D7B',.025);
  k.slab(b,-7.5,7.5,-3,-2.22,'#419CAB',.034);
  const r=k.rng(9);
  for(let i=0;i<60;i++){
    const x=r()*14-7,z=-2.5-r()*6.85;
    k.slab(b,x-.22,x+.18+r()*.29,z,z+.047,i%3?'#5BADBD':'#AFD5DC',.043);
  }
  // A low strip of tiled waterfront and the first scattered reflections.
  k.slab(b,-7.5,7.5,-8.6,-5.816,'#58434A',.104,{water:false});
  for(let i=0;i<20;i++)b.on((i-9.5)*.75,-5.819,{},b=>{
    b.box(.748,.127,.211,i%3?'#B78262':'#946657',0,.024,0,{bevel:.018});
    if(i%3===0)b.cyl(.044,.067,.312,wood,0,.03,.075,{n:8});
  });
  for(const [x,w,h,c] of [[-6.53,1.58,1.68,'#A66D55'],[-4.95,1.32,1.2,'#DE985D'],[-3.703,1.14,1.42,'#507679'],[-1.88,1.78,.811,'#B57E66'],[.057,1.51,1.074,'#FFCF8F'],[4.59,1.559,1.21,'#CE7764'],[6.456,1.981,1.683,'#DEAA73']]){
    k.house(b,x,-6.41,w,h,.77,c,'#8F443D','hip',{ry:x*.047,lit:.56});
    for(let i=0;i<5;i++){
      const u=x+.154*sin(i+x),z=-5.54+i*.179;
      k.slab(b,u-.216,u+.205*sin(i*1.632)+.18,z,z+.034,'#F7BE62',.062,{glow:.69});
    }
  }
  k.boat(b,-1.02,-4.698,{ry:-.23,y:.053,c:'#B84437',rim:'#FFE8BC'});
  k.boat(b,4.219,-2.731,{ry:.116,y:.051,s:.834,c:'#176771',rim:'#FFC453'});
  for(const [x,z,s] of nets)b.on(x,z,{s:Math.abs(s)},b=>{
    b.box(1.74,.19,1.34,'#965C3D',0,.35,0);
    for(const d of [-1,1]){
      b.rod([-.69,0,d*.49],[0,2.27,d*.32],.092,wood);
      b.rod([.69,0,d*.49],[0,2.27,d*.32],.092,wood);
      b.rod([-.55,.66,d*.46],[.55,.66,d*.46],.062,'#C77B46');
    }
    b.rod([0,2.27,-.62],[0,2.27,.62],.11,'#C77B46');
    for(const a of [-1,1])for(const d of [-1,1]){
      b.cyl(.081,.109,.598,'#945436',a*.777,0,d*.581,{n:7});
      b.cyl(.101,.101,.084,'#D6A457',a*.777,.296,d*.581,{n:7});
    }
    for(let i=-1;i<=1;i++)b.box(1.86,.053,.401,i?'#AE6C3D':'#BC7540',0,.538,i*.419,hard);
    k.lantern(b,.726,.472,{y:.592,s:.96});
    k.pool(b,.522,.661,2.475,'#FF853D',.596,1.27);
  });
  for(const [x,z,s,lean] of [[-6.58,-1.74,1.55,1],[-5.47,-2.15,1.09,1],[6.752,-1.573,1.353,-1]]){
    b.on(x,z,{s,rz:x/k.R},b=>{
      b.tube([[0,-.15,0],[.095*lean,1.1,0],[.29*lean,1.9,0],[.31*lean,2.52,0]],.096,'#936340',{seg:9});
      for(let j=0;j<10;j++)b.at(.31*lean,2.47,0,{ry:j*2.4,rz:j%2?.18:-.14},b=>{
        const leaf=j%2?'#218560':'#38A269';
        b.tube([[0,0,0],[.44,.24,0],[.89,.165,0],[1.26,-.27,0]],.035,leaf,{seg:7});
        for(let i=0;i<7;i++){
          const u=(i+1)/8;
          b.sph(.085,leaf,1.28*u,.96*u-1.23*u*u,0,{sx:1.55,sy:.65,sz:2.55*sin(u*PI),rz:.78-1.78*u,n:5,m:4});
        }
      });
      for(let i=0;i<3;i++)b.sph(.117,'#C08242',.31*lean+.146*cos(i*2.1),2.34,.12*sin(i*2.1),tiny);
    });
  }
  b.on(pappanjiX,-1.39,{},b=>{
    b.cyl(1.32,1.41,.2,'#9F5D34',0,-.045,0,{n:14,sz:.77});
    for(let i=0;i<26;i++){
      const a=PI*i/13;
      b.rod([.54*cos(a),.19,.47*sin(a)],[1.34*cos(a),.09,1.04*sin(a)],.085,i%3?'#B3763E':'#DEA74B');
    }
  });
  for(let i=0;i<11;i++){
    const a=PI*i/10;
    b.on(pappanjiX,-1.39,{},b=>b.sph(.168,i%2?'#724344':'#884E3D',1.415*cos(a),.101,1.128*sin(a),{...tiny,sx:1.291,sy:.776}));
  }
  // Lanterns at the rim also explain the warm sand before ignition.
  for(const d of [-1,1])k.lantern(b,pappanjiX+d*1.789,-.974,{s:.728});
  k.pool(b,pappanjiX,-.68,3.636,'#FF711D',.585,.31);
  k.pool(b,pappanjiX,-.133,2.43,'#FFB332',.362,.397);
  k.footprint(b,pappanjiX,-1.39,2.54,1.9);
  // Planks and line coiled beside the catch. The head of the beach stays clear.
  k.slab(b,4.35,7.36,-2.541,.328,'#996144',.072,{floor:'planks'});
  k.crate(b,5.51,-.294,{y:.072,h:.59,ry:-.137});
  k.lantern(b,5.51,-.294,{y:.662,s:1.04});
  k.barrel(b,6.182,-.628,{y:.072,s:1.19,c:'#A86536'});
  k.crate(b,-5.629,-.124,{h:.562,ry:.144});
  k.lantern(b,-5.629,-.124,{y:.562});
  for(const [x,z] of [[4.631,-.248],[-6.912,2.246]]){
    b.on(x,z,{},b=>{
      const y=x>0?.072:0;
      for(let i=0;i<4;i++)b.tor(.266,.037,'#D4934B',0,y+.031+i*.061,0,{n:14,m:5,rx:PI/2});
    });
  }
  for(const [x,z] of [[-6.95,3.81],[6.91,3.74],[-6.119,.409],[6.924,1.539]]){
    b.on(x,z,{},b=>{
      for(let i=0;i<9;i++)b.at(0,0,0,{ry:i*2.39},b=>{
        b.sph(.084,i%2?'#307B5C':'#579257',.169,.126+i*.014,0,{...tiny,sy:3.58,sz:.524,rz:-.87+i*.052});
      });
      for(let j=0;j<3;j++)b.sph(.137,'#AD733B',.28*cos(j*2.094),.119,.224*sin(j*2.094),{...tiny,sy:.956});
    });
  }
  k.footprints(b,-5.46,.747,{ry:.72,n:13,stride:.359,c:'#9D654D',y:.009});
  k.footprints(b,4.982,.336,{ry:-.414,n:12,stride:.383,c:'#A67551',y:.009});
  for(let i=0;i<49;i++){
    const x=(i%2?-1:1)*(3.22+r()*4.014);
    b.on(x,1.077+r()*3.797,{ry:i},b=>b.sph(.024+r()*.04,i%4?'#E0B97E':'#D7805B',0,.016,0,{...tiny,sy:.51,sz:1.48}));
  }
 },
 dyn(add,k){
  add(b=>{
    for(let i=0;i<12;i++){
      const left=-7.42+i*1.25;
      const pts=Array.from({length:6},(_,j)=>{
        const x=left+j*.219;
        return [x,k.arcY(x)+.053,.091*sin(x*3.4)+.036*cos(x*8.6)];
      });
      b.tube(pts,.028,'#A7DEE3',{seg:10});
    }
  },(m,{t})=>m.position.z=-2.367+.098*sin(t*1.3));
  for(const [x,z,s] of nets)add(fishingNet,(m,{t})=>{
    const a=-x/k.R;
    m.position.set(x-2.27*Math.abs(s)*sin(a),k.arcY(x)+2.27*Math.abs(s)*cos(a),z);
    m.scale.setScalar(Math.abs(s));
    m.rotation.set(0,s<0?PI:0,.279*sin(t*.312+x)+.037+a*Math.sign(s));
  });
  burnPappanji(add,k);
  for(let i=0;i<19;i++)tongue(add,k,i);
  for(let i=0;i<7;i++)add(b=>{
    for(let j=0;j<6;j++){
      const a=i*3.47+j*2.4;
      b.sph(.017+.011*(j%3),j%2?'#FF7F24':'#FFCC54',.55*sin(a),.42*cos(a*3),.29*cos(a),
        {n:5,m:3,glow:2.14,sy:1.87,rz:.31*sin(a)});
    }
  },(m,{s,t})=>{
    const u=(t*(.493+.092*sin(i))+i/7)%1,heat=burn(s);
    m.visible=heat>0;
    const x=1.193*sin(i*4.19+1.03)+.377*u+.217*sin(t*3+i);
    m.position.set(pappanjiX+x,k.arcY(pappanjiX)+.441+(.872+u*5.22)*heat,-.352+.16*sin(i+t));
    m.scale.setScalar(clamp(heat*4)*Math.min(1,u*7,(1-u)*3.76));
  });
  add(b=>{
    for(let i=0;i<64;i++){
      const a=i*2.4,r=Math.sqrt(i/64);
      b.sph(.142,i%3?'#501F28':'#FF6726',1.18*r*cos(a),.17*(1-r),.9*r*sin(a),{...tiny,sy:.67,glow:i%3?0:1.53});
      if(i%3===0)b.sph(.054,gold,1.18*r*cos(a),.17*(1-r)+.089,.9*r*sin(a),{...tiny,sy:.58,glow:1.38});
    }
  },(m,{s,t})=>{m.visible=s>=0;m.position.set(pappanjiX,k.arcY(pappanjiX)+.18,-1.39);m.scale.y=.94+.085*sin(t*2.7)});
 }
};

const treeX=-3.527;
function newYearTree(b){
  b.cyl(1.43,1.52,.47,'#BA3946',0,0,0,{n:20});
  for(const y of [.08,.36])b.cyl(1.535-y*.16,1.535-y*.16,.056,gold,0,y,0,{n:20});
  b.cyl(.17,.24,1,wood,0,.4,0);
  for(let i=0;i<5;i++){
    const r=2.06-.324*i,h=2.34-.066*i,y=.73+i*.948;
    b.cone(r,h,i%2?'#156353':'#207765',0,y,0,{n:16});
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      b.sph(.24,'#D9E7FF',cos(a)*r*.874,y+.247+.052*sin(j*2.35),sin(a)*r*.874,{sx:r*.774,sy:.477+.11*sin(j*2.11),sz:.719,ry:PI/2-a,...tiny});
      const d=(j+.5)*PI/8,rad=r*(1-.41/h)+.04;
      b.sph(.115,['#FF4E53','#FFC145','#55D6C9','#E878A8'][(j+i)%4],cos(d)*rad,y+.41,sin(d)*rad,{...tiny,shiny:1});
    }
    const point=u=>{
      const a=2*PI*u,dy=.63+.235*(1+cos(a*5+i)),q=r*(1-dy/h)+.043;
      return [cos(a)*q,y+dy,sin(a)*q];
    };
    b.tube(Array.from({length:51},(_,j)=>point(j/50)),.029,'#FFB638',{seg:72,glow:1.04});
    for(let j=0;j<30;j++)b.sph(.068,j%3?'#FFE494':'#FF9368',...point(j/30),{n:6,m:4,glow:2.08});
  }
  b.cyl(.045,.045,.58,'#D6A352',0,6.37,0);
  star(b,0,6.96,0,.48,'#FFC145');
  star(b,0,6.96,.045,.298,ivory);
  for(const [x,z,c,s] of [[-1.42,.8,'#218998',.52],[1.41,.63,'#E0435D',.69],[.85,1.31,'#28659A',.44],[-1.08,1.37,'#DA4B43',.42]]){
    b.box(s,s,s,c,x,0,z);b.box(s+.04,.1,s+.04,c,x,s,z);
    b.box(.095,s+.11,s+.06,gold,x,0,z);
    b.box(s+.06,.1,s+.06,gold,x,s*.53,z);
    for(const d of [-1,1])b.tor(.076,.023,gold,x+d*.072,s+.16,z,{n:10,m:5,rz:d*.4});
  }
}

function cablePoint(u,k){
  const x=-1.136+7.884*u;
  return [x,k.arcY(x)+3.35+1.348*u-.401*4*u*(1-u),-2.59];
}

function sled(b){
  for(const d of [-1,1]){
    b.tube([[-.686,.057,d*.245],[.598,.057,d*.245],[.799,.193,d*.245],[.711,.321,d*.245]],.038,'#AB3441',{seg:9});
    for(const i of [-1,1])b.rod([i*.41,.05,d*.245],[i*.41,.273,d*.245],.039,'#B13B41');
  }
  for(let i=0;i<4;i++)b.box(1.326,.061,.137,i%2?'#C26443':'#DB8A4D',0,.246,(i-1.5)*.157,{bevel:.018});
  b.tube([[.661,.289,-.232],[1.08,.031,-.162],[1.178,.026,.188],[.654,.312,.234]],.017,'#9D5E37',{seg:10});
}

const almaty={ground:'#9EBAE0',floor:'snow',wear:'winter',reg:'ea',snow:.43,
 people:[
  {fixed:[-5.356,.663,.461],f:1,top:'#C42E42',style:'short',hat:'fur',hatC:'#6C4B49',pr:'spark',act:'spark'},
  {f:0,old:1,top:'#2B8D7E',style:'short',hat:'fur',hatC:'#293758',glasses:1,hair:'#DDDBD9',act:'clap'},
  {fixed:[-4.448,1.046,-.421],kid:1,beard:0,hair:'#362330',f:1,top:'#E56099',pre:'up',style:'short',hat:'beanie',hatC:ivory,act:'jump'},
  {f:0,reg:'eu',top:'#305490',style:'short',hat:'beanie',hatC:'#FFB256',act:'hug'},
  {f:1,reg:'mix',age:'teen',top:'#8D4B94',style:'short',hat:'fur',hatC:ivory,act:'sway'},
  {f:1,top:'#2F93AC',style:'short',hat:'beanie',hatC:'#ED5966',pr:'phone',act:'phone'},
  {kid:1,beard:0,hair:'#362330',f:0,top:'#FFC035',style:'short',hat:'fur',hatC:'#664339',act:'cheer'},
  {f:0,top:'#E9733B',pr:'spark',style:'short',hat:'fur',hatC:'#30314D',act:'spark'}],
 build(b,k){
  peaks(b,[[-5.163,4.27,4.89],[-2.58,4.152,4.143],[4.01,4.318,3.985],[5.734,3.18,4.929]]);
  for(const [x,w,h,c] of [[-6.327,1.58,1.865,'#A76354'],[-1.402,1.355,1.722,'#B06750'],[3.259,1.486,1.483,'#89465A'],[4.621,1.133,1.284,'#AD814B'],[6.318,1.444,1.542,'#8A4B40']])
    k.house(b,x,-5.093,w,h,1.161,c,'#386373','tri',{snow:1,door:wood,chimney:x<0,ry:x*.056,lit:.6});
  b.on(treeX,-1.89,{s:.878,rz:treeX/k.R},newYearTree);
  b.on(.882,-4.75,{s:.808,rz:.882/k.R},b=>{
    b.sph(2.5,'#62729A',0,-.51,0,{sy:.98,sz:.55,n:14,m:9});
    b.dome(2.425,'#D6E4FF',0,-.24,0,{sy:1,sz:.56,cut:.37,n:14});
    for(const d of [-1,1])for(let i=0;i<3;i++)b.sph(.41,'#B7CCE9',d*(.936+i*.442),1.368-.218*i,.756,{n:8,m:5,sx:1.316,sy:.762});
    b.cyl(.137,.39,3.95,'#C2D3E5',0,1.45,0,{n:10});
    for(const d of [-1,1])b.rod([d*.77,1.63,0],[d*.167,3.94,0],.109,'#9EB4D8');
    for(const [y,r] of [[4.51,.35],[4.86,.42],[5.13,.37]]){
      b.cyl(r,r,.24,'#345283',0,y,0,{n:12});
      b.cyl(r+.037,r+.037,.05,ivory,0,y+.19,0,{n:12});
      b.cyl(r+.012,r+.012,.071,gold,0,y+.056,0,{n:12,glow:1.2});
    }
    for(let i=0;i<9;i++)b.cyl(.132-i*.012,.15-i*.012,.217,i%2?ivory:'#D34247',0,5.36+i*.216,0,{n:8});
    b.sph(.075,'#FF5946',0,7.36,0,{...tiny,glow:1.95});
  });
  for(const [x,z,s] of [[-6.42,-3.18,1.31],[-6.58,-1.38,.8],[-1.26,-4.19,.783],[.21,-3.4,.531],[1.742,-3.48,.562],[4.612,-3.8,.808],[5.212,-3.59,.583],[6.536,-1.958,.897]])k.spruce(b,x,z,s,1);
  b.tube([0,.25,.5,.75,1].map(u=>cablePoint(u,k)),.022,ink,{seg:20});
  for(const u of [0,1]){
    const [x,y,z]=cablePoint(u,k);
    b.on(x,z,{rz:x/k.R},b=>{
      const h=y-k.arcY(x);
      b.cyl(.067,.119,h,'#4A5570',0,0,0);
      b.box(.596,.157,.368,'#45546B',0,h-.09,0,hard);
      for(const d of [-1,1]){
        b.rod([0,h-.576,0],[d*.218,h-.105,0],.033,ink);
        b.cyl(.084,.084,.173,ink,d*.157,h+.023,.131,{rx:PI/2,mid:1,n:9});
      }
    });
  }
  // A trodden ring around the tree, two sets of boot prints and the sled tracks.
  for(let i=0;i<22;i++){
    const a=PI*i/11,x=treeX+1.769*cos(a),z=-1.89+1.746*sin(a);
    k.snowbank(b,x,z,{w:.831,d:.602,h:.161+.074*sin(a*7),ry:-a+PI/2,c:'#E0EDFF'});
  }
  k.pool(b,treeX,-.21,2.489,'#FFA648',.564,.479);
  k.pool(b,treeX+1.69,-1.02,1.892,'#FFB452',.426,.38);
  k.footprints(b,-4.31,.731,{n:15,ry:.518,stride:.305});
  k.footprints(b,4.92,.133,{n:16,ry:-.637,stride:.334,s:.814});
  k.footprints(b,2.345,1.123,{n:11,ry:-.412,stride:.33});
  for(const d of [-1,1]){
    k.snowbank(b,d*6.79,3.672,{w:1.327,h:.263,d:1.657});
    k.snowbank(b,d*5.91,4.148,{w:1.433,h:.16,d:.907});
    k.snowbank(b,d*6.891,1.32,{w:.882,h:.167,d:1.325});
    k.snowbank(b,d*3.59,4.718,{w:1.526,h:.106,d:.324});
    k.streetlamp(b,d*5.914,-.175,{style:'globe',h:2.312});
    k.snowbank(b,d*5.897,-.165,{w:.942,h:.142,d:.724});
    k.fence(b,d*6.923,2.135,{ry:PI/2,n:11,w:2.983,h:.619,c:'#9A4944'});
    const track=Array.from({length:9},(_,i)=>{
      const x=-6.637+.038*i*i+.23*d;
      return [x,k.arcY(x)+.004,2.41+i*.227-.029*i*d];
    });
    b.tube(track,.016,'#86A0C6',{seg:12});
  }
  b.on(-6.343,1.645,{ry:-PI/2+.116},sled);
  k.snowbank(b,-4.048,4.56,{w:1.52,d:.546,h:.129});
  k.bench(b,4.704,-.204,{w:1.892,snow:true,c:'#B96440'});
  k.snowbank(b,4.387,-.344,{w:2.231,h:.241});
  k.lantern(b,3.49,-.057,{s:.976});
  k.snowbank(b,3.361,-.19,{w:.55,h:.084});
  k.spruce(b,6.57,3.512,.47,1);
  k.snowbank(b,6.48,3.704,{w:.831,d:.667,h:.129});
 },
 dyn(add,k){
  add(b=>{
    b.rod([0,0,0],[0,-.54,0],.046,ink);
    b.box(.44,.11,.18,ink,0,-.06,0);
    for(const d of [-1,1])b.cyl(.074,.074,.15,ink,d*.172,.023,0,{rx:PI/2,mid:1,n:10});
    b.box(1.39,1,.97,'#D93441',0,-1.46,0);
    b.box(1.46,.11,1.05,ivory,0,-.51,0);
    b.box(1.41,.48,.99,'#284867',0,-1.08,0);
    for(const d of [-1,1])b.box(.48,.37,.025,'#FFD276',d*.313,-1.03,.498,lit);
    b.box(1.405,.076,.985,ivory,0,-1.27,0);
    for(const d of [-1,1])b.box(.025,.355,.05,'#FED6A4',d*.31,-1.024,.52);
    b.box(1.14,.11,.795,ink,0,-1.521,0);
    for(const d of [-1,1]){
      b.box(.061,.108,.028,ivory,d*.093,-1.218,.5);
      b.box(.016,.407,.031,'#30476B',d*.014,-1.47,.495);
      b.sph(.087,ink,d*.214,-.82,.511,{...tiny,sy:1.07,sz:.218});
      b.sph(.13,ink,d*.214,-.987,.511,{...tiny,sy:.78,sz:.102});
      b.box(.266,.045,.028,'#26516A',d*.214,-1.081,.536);
    }
  },(m,{t})=>{
    const u=.5+.382*sin(t*.178-2.04);
    const [x,y,z]=cablePoint(u,k);
    m.position.set(x,y,z);
    m.rotation.z=.034*sin(t*2.35);
  });
 }
};

// Clusters of courtyard homes climb the slope on either side of the stairway.
function hillside(b,k){
  const r=k.rng(472),earth=['#95545C','#BB7565','#94707B','#9C6264','#CA9169','#DE9F72','#A47873'];
  const roofs=[
    [-6.4,-5.62,1.8,4.14],[-4.74,-5.8,1.53,4.95],[-3.29,-5.61,1.12,5.51],[-2.08,-5.58,1.14,4.88],
    [-1.04,-5.61,.82,3.98],[.27,-5.8,1.43,2.38],[1.68,-5.9,1.23,1.85],[3.32,-5.7,1.8,2.67],
    [5.08,-5.53,1.34,3.4],[6.44,-5.65,1.12,2.81],
    [-6.17,-4.43,1.74,3.36],[-4.51,-4.48,1.39,4.11],[-3.12,-4.51,1.21,4.42],[-1.85,-4.31,1.21,3.7],
    [-.59,-4.47,1.11,3.06],[.77,-4.51,1.48,1.82],[2.43,-4.32,1.64,2.38],[4.12,-4.36,1.49,2.98],[5.97,-4.32,1.85,2.4],
    [-2.51,-3.29,1.19,3.41],[-1.25,-3.11,1.17,2.64],[.08,-3.26,1.32,1.71],[2.59,-3.03,1.47,1.48],
    [-2.03,-1.92,1.59,1.6],[-.48,-1.99,1.3,1.25]
  ];
  for(const [x,z,w,h] of roofs){
    const c=earth[r()*earth.length|0],n=w>1.3?3:2;
    b.on(x,z,{ry:r()*.24-.12,rz:x/k.R},b=>{
      b.box(w,h+.27,.974,c,0,-.27,0,{bevel:.025});
      b.box(w+.076,.075,1.038,k.shade(c,.19),0,h-.035,0,hard);
      b.box(w+.038,.044,.08,k.shade(c,-.38),0,h-.098,.518,hard);
      for(let j=0;j<n;j++){
        const a=(j+.5-n/2)*w/(n+.39),y=h-.694,light=r()>.48;
        b.box(.227,.41,.057,'#563045',a,y,.509);
        b.box(.167,.301,.031,light?(r()<.4?gold:'#FFA153'):'#414464',a,y+.061,.548,light?{glow:1.04}:{});
        b.box(.268,.048,.12,'#97534C',a,y-.013,.529);
        if(h<3)b.box(.03,.318,.04,wood,a,y+.064,.571);
      }
      if(r()>.6)k.chimney(b,-w*.22,.032,{y:h,h:.25+r()*.24,c});
      else {
        b.box(w*.65,.124,.091,c,0,h,.45,hard);
        b.box(w*.69,.046,.128,k.shade(c,.2),0,h+.116,.45,hard);
      }
      if(h<2)b.box(.38,.655,.105,x>0?'#377A7B':'#6D413C',-.17,0,.512);
    });
  }
  b.on(1,-2.61,{ry:-.137},b=>{
    b.box(1.425,1.43,1.619,'#996357',0,-.021,-.802);
    b.box(1.469,.064,1.624,'#D4936D',0,1.362,-.801);
    b.box(1.386,.205,.117,'#C77A53',0,1.426,-1.54);
    k.planter(b,.397,-.949,{s:.74,y:1.425,c:'#9D4E36',flower:false});
    k.steps(b,0,0,{w:1.34,h:1.42,d:2.61,n:11,c:'#9A7874'});
    for(const d of [-1,1]){
      b.box(.147,.288,3.04,'#AC6957',d*.672,.91,1.3,{mid:1,rx:.497});
      b.box(.185,.068,3.07,'#E6AC7B',d*.672,1.066,1.36,{mid:1,rx:.497});
      b.box(.228,.453,.245,'#A66B57',d*.672,0,2.565);
      b.box(.26,.061,.28,'#FAB877',d*.672,.41,2.565);
    }
    k.lantern(b,.672,2.565,{y:.471,s:.84});
  });
}

function cat(b){
  const ginger='#E58539';
  b.sph(.275,ginger,0,.317,0,{sy:1.25,sz:1.1});
  b.sph(.185,ivory,0,.32,.153,{sy:1.36});
  for(const d of [-1,1])b.sph(.099,ivory,d*.125,.089,.237,{...tiny,sz:1.25});
  b.sph(.286,ginger,0,.708,.07,{sy:.91});
  for(const d of [-1,1]){
    b.cone(.129,.24,ginger,d*.179,.843,.089,{n:4,rz:-d*.24});
    b.sph(.048,ink,d*.113,.731,.316,{...tiny,sy:1.18});
    b.sph(.083,ivory,d*.055,.635,.321,tiny);
    for(const y of [.608,.672])b.rod([d*.096,.637,.387],[d*.281,y,.392],.008,ivory);
  }
  b.sph(.035,'#8E3B40',0,.674,.397,tiny);
}

// Paired timber doors, a glazed fanlight and a shelf of fresh scored naan.
function stoop(b,k,x,z,ry,bakery){
  const plaster=bakery?'#BC654F':'#D78B5B',clay='#9A5546',trim='#FFBE83',frame='#275962';
  b.on(x,z,{ry},b=>{
    b.box(3.92,2.57,1.92,plaster,0,-.15,0);
    b.box(4.09,.157,2.16,clay,0,2.36,0);
    b.box(4.15,.079,2.26,trim,0,2.494,0);
    b.box(3.92,.307,.19,plaster,0,2.56,.915);
    b.box(4.03,.067,.297,'#E8AE79',0,2.84,.93);
    for(let i=0;i<13;i++)b.box(.11,.124,.283,wood,(i-6)*.301,2.261,1.021,hard);
    const door=bakery?1.147:-.38;
    k.steps(b,door,1.012,{w:1.48,h:.277,n:2,d:.614,c:'#C18464'});
    k.archWindow(b,door,1.008,{w:1.013,h:1.87,y:.311,c:clay,glass:'#FFCC7C'});
    b.box(1.094,1.46,.092,frame,door,.269,1.101);
    for(const d of [-1,1]){
      b.box(.453,1.326,.054,'#31797A',door+d*.245,.336,1.166);
      for(const y of [.412,1.119])b.box(.343,.47,.057,frame,door+d*.244,y,1.194);
      b.sph(.046,gold,door+d*.105,.994,1.23,tiny);
      b.rod([door,1.747,1.091],[door+d*.318,2.094,1.091],.025,wood);
    }
    const bracket=door+(bakery?.72:.686);
    k.lantern(b,bracket,1.17,{y:1.629,s:.87});
    b.box(.26,.077,.359,wood,bracket,1.555,1.096);
    k.pool(b,door,1.61,1.928,'#FF9346',.53,.39);
    if(bakery){
      b.box(2.233,1.634,.136,wood,-.723,.531,1);
      b.box(2.085,1.433,.047,'#FFB863',-.723,.643,1.095,{glow:1.15});
      b.box(2.255,.73,.547,'#6F3935',-.723,.022,1.193);
      for(let j=0;j<10;j++)b.box(.184,.594,.043,'#AD5E38',-1.661+j*.208,.081,1.47);
      for(let j=0;j<2;j++){
        const y=.727+.585*j;
        b.box(2.331,.089,.568,'#DE8F53',-.723,y,1.265);
        for(let i=0;i<5;i++){
          b.at(-1.525+i*.401,y+.331,1.291,{rx:-.215,rz:.125*sin(i+3*j)},b=>{
            b.sph(.17,i%3?'#E88F36':'#DB712E',0,0,0,{n:9,m:6,sy:1.65,sz:.52});
            for(const a of [-1,0,1])b.sph(.019,'#994424',a*.057,0,.077,{...tiny,sy:9.5,sz:.54});
          });
        }
      }
      k.awning(b,-.736,1.01,{y:2.279,w:2.453,d:.644,c:'#226569',alt:'#40918C'});
      k.pool(b,-.711,1.75,2.07,'#FFAC45',.45,.84);
      k.chimney(b,.94,-.46,{y:2.567,c:clay,h:.635,w:.326});
    }else{
      b.box(1.35,.094,.515,wood,.832,2.819,1.031,{bevel:.018});
      for(const u of [-1.41,.84,1.481]){
        k.archWindow(b,u,1.007,{w:.492,h:1.051,y:.824,c:wood,lit:u>0,glass:'#FFBA68'});
        for(const y of [.852,1.76])b.box(.64,.066,.132,wood,u,y,1.088);
      }
      k.planter(b,1.371,1.36,{s:.86,flower:false});
      for(let i=0;i<3;i++)b.box(.36,.09,.436,'#AF6F37',.731,.09*i,1.37,{bevel:.029});
      k.chimney(b,-1.31,-.37,{y:2.566,c:clay,h:.572,w:.27});
    }
  });
}

// Wrap the root transform once so moving pieces sit on the same roof as the wall.
function catPerch(b,fn){
  b.on(-4.8,-1.953,{ry:.126},b=>b.at(.816,2.913,.914,{s:.824},fn));
}

const kabul={ground:'#9E7868',floor:'sandstone',wear:'winter',reg:'me',
 people:[
  {fixed:[-4.736,.955,.644],fy:.022,f:0,top:'#34777D',old:1,beard:1,glasses:1,hair:'#DDD8D5',hat:false,pr:'cup',pre:'eat'},
  {fixed:[-2.933,.851,-.582],fy:.022,f:0,top:'#924737',style:'short',hat:'beanie',hatC:'#C0986B',pr:'cup',pre:'chat'},
  {fixed:[2.622,.525,-.356],f:1,top:'#3F5D87',scarfHead:'#9BAEC3',hat:false,pr:'bag',pre:'stand'},
  {fixed:[3.806,1.077,-.434],kid:1,f:1,top:'#D3834A',style:'short',hat:'beanie',hatC:'#E9C07A',pre:'chat'},
  {f:0,reg:'sa',top:'#675479',hat:false,pre:'chat'},
  {fixed:[.328,.882,.418],f:1,top:'#517597',hat:false,scarfHead:'#973F5B',age:'teen',pl:'tray',pre:'carry'},
  {f:0,top:'#B78355',beard:1,hat:false,pr:'bag',pre:'stand'},
  {f:1,top:'#348983',hat:false,scarfHead:'#CF9785',pre:'chat'},
  {kid:1,f:0,top:'#AC4053',hat:'beanie',hatC:'#449EA2',scarf:ivory,pre:'chat'}],
 build(b,k){
  peaks(b,[[-5.58,3.56,5.11],[-3.98,3.82,5.96],[3.48,4.003,6.107],[5.463,3.75,5.047]]);
  hillside(b,k);
  stoop(b,k,-4.8,-1.953,.126,false);
  stoop(b,k,4.36,-2.104,-.172,true);
  k.streetlamp(b,-5.981,.056,{style:'swan',h:2.482});
  k.streetlamp(b,6.35,.034,{style:'globe',h:2.2});
  carpet(b,k,-3.84,.941,3.61,1.79,'#872937','#ECA959');
  k.table(b,-3.84,.77);b.on(-3.84,.77,{},b=>tea(b,0,.69,0));
  k.pool(b,-3.82,.74,1.698,'#FFAD55',.391,.321);
  catPerch(b,cat);
  k.pool(b,-3.83,-1.03,1.311,'#FFB46B',.55,3.18);
  // A low light on the parapet picks out the cat's white paws.
  b.on(-4.8,-1.953,{ry:.126},b=>k.lantern(b,.039,.91,{y:2.907,s:.779}));
  k.bicycle(b,-1.638,-.772,{ry:.164,c:'#6FB0AC'});
  k.bench(b,6.927,1.685,{ry:-1.64,c:'#B96638'});
  for(const [x,z,h] of [[6.94,3.34,.546],[-6.94,1.63,.65],[-6.91,2.22,.496]]){
    k.crate(b,x,z,{h,ry:x*.025,c:'#95553D'});
    b.on(x,z,{ry:x*.025},b=>{
      for(let i=-1;i<=1;i++)for(let j of [-1,1])b.sph(.098,i?'#C9383F':'#F18C33',i*.171,h-.015,j*.104,tiny);
    });
  }
  k.slab(b,-7.5,7.5,4.38,4.78,'#895A50',.018);
  for(let i=-9;i<=9;i++)b.on(i*.78,4.57,{},b=>b.box(.74,.036,.34,i%3?'#AD806D':'#BC886D',0,-.009,0,hard));
  k.lantern(b,-6.14,1.89,{s:.742});
  k.bush(b,6.16,4.05,{w:1.15,c:'#497776'});
  k.bush(b,-6.69,3.88,{w:1.43,c:'#366969'});
  k.puddle(b,5.358,1.442,{w:1.441,d:.56,light:'#EE9945'});
  k.puddle(b,-5.78,2.363,{w:1.166,d:.36,light:'#F5A15A'});
 },
 dyn(add,k){
  // Site the tail at the haunch, applying the verandah and roof transforms once.
  const base=new k.B();
  let anchor;
  catPerch(base,b=>{
    anchor=new k.THREE.Vector3(.11,.173,0).applyMatrix4(b.st.at(-1));
  });
  add(b=>{
    b.tube([[0,0,0],[.27,-.036,0],[.52,.11,.08],[.48,.46,.13],[.59,.66,.11]],.067,'#E48940',{seg:13});
    b.sph(.073,ivory,.59,.66,.11,{...tiny,sy:1.26});
  },(m,{t})=>{m.position.copy(anchor);m.scale.setScalar(.824);m.rotation.z=.077+.221*sin(t*1.72);m.rotation.y=.32*sin(t*1.2)});
  for(const d of [-1,1])add(b=>b.tube([[0,0,0],[.041,.124,0],[-.016,.246,0],[.064,.372,0]],.01,'#EFD0B4',{seg:9}),
    (m,{t})=>{
      const x=-3.84+d*.56;
      m.position.set(x-.052,k.arcY(x)+.844,.77);
      m.scale.y=.74+.188*sin(t*2.15+d);m.rotation.z=.247*sin(t*1.74+d);
    });
 }
};

function azadi(b){
  const stone='#F8E8CE',inlay='#33878E',shade='#9BB5C7';
  // Receding pointed vault, with a turquoise lattice at the reveal.
  const inside=[[0,3.54],[.47,3.24],[.91,2.85],[1.27,2.39],[1.59,1.81],[1.95,.96],[2.25,0]];
  const outside=[[3.54,0],[3.065,.704],[2.65,1.45],[2.3,2.23],[2.039,3.04],[1.856,3.91],[1.756,4.84],[1.724,5.63],[0,5.86]];
  for(const d of [-1,1]){
    const reflect=pts=>pts.map(([x,y])=>[d*x,y]);
    const arch=inside.map(([x,y])=>[x*.86,y*.863]);
    b.ext(reflect([...arch,...outside]),1.03,'#256C86',0,0,-.415);
    b.ext(reflect([...inside,...outside]),.707,stone,0,0,.443,{bevel:.018});
    b.ext(reflect([...inside,[2.53,0],[2.044,1.62],[1.67,2.461],[1.21,3.17],[.635,3.73],[0,4.14]]),.035,shade,0,0,.82);
    for(let i=0;i<inside.length-1;i++){
      const point=(path,j,z)=>[d*path[j][0],path[j][1],z];
      for(const q of [0,1])b.rod(point(arch,i+q,.121),point(inside,i+1-q,.826),.028,'#60C2C5');
    }
    b.tube(inside.map(([x,y])=>[d*x,y,.842]),.033,'#EFD3A3',{seg:18});
    for(let i=0;i<5;i++){
      const q=i*.23;
      b.tube([[d*(2.54+.176*i),.04,.84],[d*(1.9+.176*i),1.69,.84],[d*(1.16+.174*i),3.12,.84],[d*(.66+.23*i),4,.84],[d*(.45+q),5.24,.84]],.021,i?'#A2AFBB':inlay,{seg:16});
    }
    for(let j=0;j<7;j++){
      const x=d*(.133+j*.236);
      b.box(.124,.43,.09,inlay,x,5.26-Math.abs(x)*.097,.827);
      b.box(.065,.35,.08,'#7FD1C7',x,5.3-Math.abs(x)*.097,.851,{glow:.74});
    }
    b.rod([0,5.86,.836],[d*1.73,5.63,.836],.055,ivory);
    b.rod([0,5.14,.838],[d*1.75,4.96,.838],.046,inlay);
  }
  for(const y of [4.23,4.57,4.91])b.box(.34,.08,.09,inlay,0,y,.843);
}

// The observation deck of Milad Tower recedes into the Alborz.
function milad(b){
  b.cyl(.134,.328,3.994,'#8DA4C2',0,0,0,{n:8});
  b.lathe([[.126,3.61],[.289,3.948],[.411,4.011],[.426,4.141],[.431,4.319],[.388,4.443],[.281,4.637],[.065,4.772]],'#8CA6BD',0,0,0,{n:12});
  for(const y of [4.027,4.203,4.369]){
    b.cyl(.435,.431,.091,'#345979',0,y,0,{n:12});
    b.cyl(.44,.44,.037,'#F9BD80',0,y+.031,0,{n:12,glow:.969});
  }
  b.cyl(.041,.114,.722,'#E7DCC6',0,4.733,0,{n:8});
  b.cyl(.017,.041,.622,'#9EB4C8',0,5.439,0,{n:6});
  b.sph(.051,'#F86156',0,6.067,0,{...tiny,glow:1.454});
}

function planeTree(b,k,x,z,s){
  b.on(x,z,{s,rz:x/k.R},b=>{
    const bark='#A18466';
    b.cyl(.104,.218,2.14,bark,0,-.09,0,{n:8});
    for(let i=0;i<7;i++)b.sph(.072,i%2?'#E2C79F':'#796145',.095*sin(i*1.6),.2+i*.241,.14-i*.012,{...tiny,sy:1.75,sz:.35,rz:sin(i)});
    for(let i=0;i<6;i++)b.at(0,1.43+i*.115,0,{ry:i*2.4},b=>{
      const h=1.42+.37*(i%3);
      b.rod([0,0,0],[.57,.79,0],.084,bark);
      for(const d of [-1,1]){
        const end=.64+d*.37;
        b.rod([.57,.79,0],[end,h,0],.049,bark);
        b.rod([end,h,0],[end+.23,h+.352,.15],.027,bark);
        b.rod([end,h,0],[end-.17,h+.31,0],.025,bark);
        if(i%3){
          b.rod([end+.105,h+.168,.077],[end+.105,h+.035,.077],.012,wood);
          b.sph(.061,'#BA7442',end+.105,h+.021,.077,tiny);
        }
      }
    });
  });
}

function bookshop(b,k){
  b.on(-4.37,-5.17,{ry:.116},b=>{
    b.box(4.04,3.41,1.97,'#AB5741',0,0,0);
    b.box(4.19,.18,2.13,'#DB9558',0,3.35,0,hard);
    b.box(3.71,2.31,.1,'#306261',0,0,1.02);
    b.box(2.4,1.82,.095,'#FFB355',-.5,.34,1.095,{glow:1.12});
    b.box(.82,1.86,.12,wood,1.28,.075,1.079);
    b.box(.63,1.18,.065,'#FFCB74',1.28,.58,1.17,lit);
    b.sph(.064,gold,1.57,.72,1.21,tiny);
    const r=k.rng(318),colors=['#237E79','#963552','#BC6331','#274C75','#E3AA4F','#F4D59A'];
    for(let j=0;j<4;j++){
      const y=.38+j*.435;
      b.box(2.42,.07,.29,wood,-.5,y,1.22);
      for(let i=0;i<17;i++){
        const h=.186+r()*.164,x=-1.582+i*.133;
        b.box(.112,h,.128,colors[r()*6|0],x,y+.068,1.25,hard);
        if(i%3)b.box(.096,.028,.025,ivory,x,y+h*.8,1.325);
      }
    }
    k.awning(b,0,1.025,{w:4.15,n:13,y:2.49,d:.823,c:'#218889',alt:'#FFE0A7'});
    k.steps(b,1.28,1.127,{w:.988,d:.387,h:.161,n:2,c:'#E49B76'});
    k.pool(b,1.28,1.537,1.764,'#FFB87A',.486,.36);
    for(const d of [-1,1]){
      k.archWindow(b,d*1.394,1.03,{y:2.573,w:.44,h:.613,lit:d===1,c:wood});
      b.box(.14,2.37,.153,'#6B3439',d*1.894,0,1.04);
    }
    b.box(1.69,.708,.155,'#206363',0,2.56,1.025);
    for(const d of [-1,1]){
      b.box(.39,.383,.052,ivory,d*.207,2.72,1.132,{rz:d*.15,glow:1.12});
      b.box(.334,.044,.053,'#F4A03A',d*.207,2.691,1.15,{rz:d*.15});
    }
    planter(b,-1.98,.02,1.17,.92);
  });
}

function teaStall(b){
  b.box(2.17,.88,.84,'#703835',0,0,0);
  for(let i=-5;i<=5;i++){
    b.box(.173,.732,.069,i%3?'#1F6A72':'#307E80',i*.188,.077,.431);
    b.box(.085,.085,.023,'#FFC174',i*.188,.53,.481,{rz:PI/4});
  }
  b.box(2.19,.079,.951,'#CA7F3E',0,.213,0);
  b.box(2.32,.11,.986,'#E8AF6B',0,.87,0);
  b.box(2.04,1.23,.09,'#DB8047',0,.98,-.38);
  b.box(1.86,.89,.06,'#FFAD57',0,1.08,-.32,{glow:.912});
  for(const x of [-.54,-.27,0,.27,.54])b.box(.033,.963,.036,wood,x,1.079,-.264);
  b.box(1.872,.068,.084,wood,0,1.663,-.256);
  b.box(1.871,.058,.176,wood,0,1.206,-.189);
  for(let i=-3;i<=0;i++){
    b.cyl(.084,.084,.173,i%2?'#B55C33':'#934032',i*.228,1.266,-.171,{n:8});
    b.cyl(.092,.092,.038,gold,i*.228,1.429,-.171,{n:8});
  }
  for(const d of [-1,1]){
    b.cyl(.065,.065,2.31,wood,d*1.028,0,.367);
    b.cyl(.029,.029,.31,ink,d*.761,1.9,.314);
    b.sph(.118,gold,d*.761,1.827,.314,{...tiny,glow:1.66});
  }
  b.box(2.49,.195,1.26,'#278585',0,2.155,0);
  b.box(2.26,.121,1.12,'#489F96',0,2.35,0,hard);
  for(let i=0;i<5;i++){
    b.cyl(.079,.063,.151,ivory,-.776+i*.193,.98,.277,{n:9});
    b.cyl(.067,.067,.006,'#9F4621',-.776+i*.193,1.129,.277,{n:9});
  }
  // A brass samovar with a little pot on top.
  b.at(.482,.98,.147,{},b=>{
    b.lathe([[0,0],[.23,0],[.16,.116],[.14,.193],[.235,.295],[.258,.54],[.208,.657],[.27,.698],[.111,.73],[.111,.803]],'#DE9A45',0,0,0,{shiny:1,n:12});
    for(const d of [-1,1])b.tor(.095,.024,wood,d*.248,.496,0,{n:10,m:5});
    b.sph(.146,'#E39D59',0,.871,0,{sy:.78});
    b.rod([-.086,.865,0],[-.206,.944,0],.041,'#E39D59');
    b.sph(.046,wood,0,1.007,0,tiny);
    b.rod([0,.31,.16],[0,.31,.39],.035,wood);
  });
}

function taxi(b){
  const paint='#FFC230';
  b.box(2.77,.57,1.13,paint,0,.26,0,{bevel:.11});
  b.box(2.84,.113,1.14,'#55587A',0,.315,0,{bevel:.037});
  b.box(2.713,.077,1.127,'#FDD957',0,.758,0);
  b.box(.065,.414,.071,'#DE8F27',-.024,.371,.539);
  for(const u of [-.664,.167])b.box(.139,.041,.039,'#67594D',u,.722,.578);
  b.sph(.081,paint,.763,.885,.585,{...tiny,sx:1.26});
  b.ext([[-.97,0],[-.57,.56],[.526,.56],[1.042,0]],1.016,paint,0,.78,0);
  for(const d of [-1,1]){
    b.ext([[-.845,0],[-.51,.415],[-.075,.415],[-.075,0]],.04,'#305175',0,.849,d*.511);
    b.ext([[.021,0],[.021,.415],[.484,.415],[.9,0]],.04,'#305175',0,.849,d*.511);
    b.box(2.66,.064,.03,'#386D51',0,.626,d*.566);
    b.box(.27,.149,.143,d>0?ivory:'#FF4B38',d*1.247,.576,.506,{glow:1.36});
    b.rod([d*.499,1.21,.534],[d*.382,1.06,.534],.021,'#6C95AC');
    b.box(.036,.559,.934,'#305175',d>0?.814:-.795,1.043,0,{mid:1,rz:d>0?.744:-.624});
    b.sph(.149,'#9BA9BA',d*.891,.287,.644,{n:12,m:6,sz:.176});
    b.sph(.067,ink,d*.891,.287,.664,{n:10,m:5,sz:.191});
    for(const z of [-.51,.51]){
      b.cyl(.288,.288,.217,ink,d*.891,.287,z,{n:16,rx:PI/2,mid:1});
      b.cyl(.157,.157,.239,'#D6DEEB',d*.891,.287,z,{n:12,rx:PI/2,mid:1});
    }
  }
  b.box(.41,.148,.273,ivory,0,1.343,0,{glow:1.26});
  b.sph(.45,'#A87B53',1.646,.007,.279,{n:12,m:4,sx:1.093,sy:.015,sz:.634,glow:.69});
  b.sph(.29,'#E2BD7C',1.52,.011,.258,{n:12,m:4,sx:1.078,sy:.015,sz:.622,glow:.78});
}

const tehran={ground:'#627590',floor:'basalt',wear:'winter',reg:'me',
 people:[
  {fixed:[-4.696,.738,.591],f:1,top:'#484B7D',scarfHead:'#E59452',hat:false,pr:'cup',pre:'eat'},
  {fixed:[-3.432,.886,-.72],f:0,top:'#8D4A45',hat:false,old:1,hair:'#E2DAD0',glasses:1,pr:'cup',pre:'chat'},
  {f:1,top:'#96475F',hat:false,scarfHead:'#D8A4B3',pr:'bag',pre:'chat'},
  {f:0,top:'#36517C',beard:1,hat:false,pre:'chat'},
  {f:1,top:'#3F8B84',style:'short',hat:'beanie',hatC:'#EEA55D',reg:'mix',pr:'phone',pre:'phone'},
  {kid:1,f:0,top:'#C24D3B',style:'short',hat:'beanie',hatC:'#FFCA78',pre:'chat'},
  {f:0,top:'#627C67',hat:'cap',hatC:'#253D63',pr:'bag',pre:'stand'},
  {f:1,age:'teen',top:'#824F8F',style:'bob',hat:'beanie',hatC:'#88D7D1',pre:'chat'}],
 build(b,k){
  peaks(b,[[-5.47,3.85,4.91],[-3.854,3.86,5.03],[-2.473,3.04,3.468],[5.53,3.637,4.17]]);
  b.on(5.129,-5.487,{rz:5.129/k.R},milad);
  b.on(2.624,-4.942,{ry:-.106,rz:2.624/k.R,s:.918},b=>{
    b.box(7.21,.362,2.22,'#8599B5',0,-.344,0,hard);
    b.box(7.374,.087,2.38,'#D4C5AC',0,-.061,0,hard);
    azadi(b);
  });
  for(const [x,w,h,c] of [[-1.5,1.3,2.74,'#65557C'],[-.168,1.11,1.65,'#586589'],[1.31,1.53,1.42,'#665677'],[2.62,.925,1.63,'#565879'],[3.89,1.4,1.285,'#65557C'],[5.236,1.122,1.894,'#586589']])
    k.house(b,x,-6.27,w,h,.624,c,ink,'flat',{lit:.33});
  for(const x of [-.068,5.224])k.pool(b,x,-3.979,2.811,'#FFCD88',.397,1.65);
  k.slab(b,1.016,4.307,-4.39,-3.11,'#296987',.028,{water:true});
  for(let i=0;i<8;i++){
    const x=1.333+i*.385;
    k.slab(b,x-.078,x+.124,-3.949+i%3*.226,-3.924+i%3*.226,'#85C4D0',.037,{glow:.654});
  }
  k.slab(b,.951,4.429,-3.193,-3.08,'#D6C199',.066);
  bookshop(b,k);
  for(const [x,z,s] of [[-6.781,-3.742,.94],[-1.896,-3.496,.653],[6.58,-3.618,1.016]])planeTree(b,k,x,z,s);
  k.slab(b,-7.5,7.5,-3.059,-1.408,'#344360',.028,{water:false});
  for(const z of [-3.114,-1.433])k.slab(b,-7.5,7.5,z,z+.09,'#DBBA90',.064);
  for(let i=-6;i<=6;i++)k.slab(b,i*1.133-.261,i*1.133+.261,-2.899,-2.857,'#8E94A2',.039);
  b.on(-2.358,-.633,{ry:.042},teaStall);
  k.pool(b,-2.277,.044,2.216,'#FF9940',.522,.484);
  k.pool(b,-2.709,-.362,1.488,'#FFB356',.36,1.331);
  k.pool(b,2.31,-2.32,1.863,'#FFAE53',.342,.097);
  k.pool(b,-5.632,-2.23,1.737,'#FFA951',.347,.262);
  k.streetlamp(b,-5.76,.141,{style:'globe',h:2.434});
  k.streetlamp(b,5.266,-.141,{style:'swan',h:2.38});
  k.bench(b,4.139,-.143,{w:1.829,c:'#BB6741'});
  // Books and a folded newspaper left on the slats.
  b.on(4.139,-.143,{},b=>{
    for(const [x,y,a,c] of [[.478,.439,-.051,'#316172'],[.496,.529,.116,'#DA8143']]){
      b.at(x,y,.036,{ry:a},b=>{
        b.box(.369,.086,.243,c,0,0,0,{bevel:.013});
        b.box(.342,.054,.246,'#FFDEAC',.01,.016,0);
      });
    }
    b.box(.453,.028,.309,'#DED5BC',-.488,.439,0,{ry:-.13});
    for(let i=0;i<4;i++)b.box(.245,.007,.013,'#615464',-.49,.468,(i-1.6)*.039,{ry:-.13});
  });
  k.bicycle(b,6.388,.031,{ry:-.117,c:'#E79C62'});
  k.bush(b,6.617,3.682,{w:1.344,c:'#296061'});
  k.bush(b,-6.714,3.954,{w:1.439,c:'#336E68'});
  k.bench(b,-6.988,2.019,{ry:1.48,c:'#C86B42'});
  for(const x of [-6.88,6.957])k.planter(b,x,1.107,{s:1.119,flower:false,c:'#A85C44'});
  k.puddle(b,-4.561,1.846,{w:1.927,d:.613,light:'#FFAF61'});
  k.puddle(b,5.186,1.13,{w:2.221,d:1.17,light:'#FFBB66'});
  k.puddle(b,-1.428,-1.864,{w:1.391,d:.561,light:'#F58A4F'});
  drain(b,3.868,4.645);
  const r=k.rng(142);
  for(let i=0;i<42;i++){
    const x=(i%2?-1:1)*(4.432+2.688*r());
    b.on(x,.636+r()*3.903,{ry:r()*PI},b=>b.sph(.067,i%3?'#C47536':'#D99F4D',0,.013,0,{...tiny,sy:.182,sz:.621}));
  }
 },
 dyn(add,k){
  vehicle(add,k,taxi,-2.231,2.52,t=>(t*1.66+4.78)%20-10);
  for(let i=0;i<2;i++)add(b=>{
    b.tube([[0,0,0],[.041,.124,0],[-.016,.246,0],[.064,.372,0]],.011,'#FFE8CA',{seg:8});
  },(m,{t})=>{
    const f=t*2.503+i*PI;
    const x=-2.358-.776+(1+i*3)*.193;
    m.position.set(x-.034,k.arcY(x)+1.132,-.357);
    m.scale.y=.74+.179*sin(f);m.rotation.z=.173*sin(f*.94);
  });
 }
};

export default {dhaka,kathmandu,kochi,almaty,kabul,tehran};
