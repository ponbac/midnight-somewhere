const ivory='#FFF2D8', gold='#FFD27A', ink='#1B2946', teal='#237C6C', wood='#824431', coral='#E54E42';
const pi=Math.PI, glow={glow:1.28}, hard={hard:1}, bead={n:8,m:5};
const elder={hair:'#E7E2DC',glasses:1,style:'bob',f:1,hat:false};
const winter={wear:'winter',reg:'eu'};
const smooth=u=>{const x=Math.min(1,Math.max(0,u));return x*x*(3-2*x)};

// Round-headed openings, cut out of a rectangular piece of masonry.
function arc(r,h,n=16){
  return Array.from({length:n+1},(_,i)=>[-r*Math.cos(pi*i/n),h+r*Math.sin(pi*i/n)]);
}
function arch(b,r,h,w,d,c,x,y,z){
  b.ext([[-w/2,0],...arc(r,0),[w/2,0],[w/2,h],[-w/2,h]],d,c,x,y,z);
}
function windowPane(b,x,y,z,w,h,lit=true,trim=ivory){
  b.box(w+.09,h+.09,.07,trim,x,y-.045,z);
  b.box(w,h,.04,lit?gold:'#374467',x,y,z+.04,lit?glow:{});
  b.box(.034,h,.025,trim,x,y,z+.07);
  b.box(w,.035,.025,trim,x,y+h*.63,z+.07);
  b.box(w+.16,.065,.15,trim,x,y-.09,z+.02);
}
function dial(b,x,y,z,r){
  b.cyl(r*1.12,r*1.12,.1,ink,x,y,z,{rx:pi/2,mid:1,n:32});
  b.cyl(r,r,.06,ivory,x,y,z+.05,{rx:pi/2,mid:1,glow:1.2,n:32});
  for(let i=0;i<12;i++){
    const a=pi*i/6;
    b.box(.035,.076,.025,ink,x+r*.83*Math.sin(a),y+r*.83*Math.cos(a),z+.09,{mid:1,rz:-a});
  }
  b.sph(.052,coral,x,y,z+.12,bead);
}
// Position a moving part at a local point on a tilted building.
function anchor(m,k,x,y,z){
  m.position.set(x+y*Math.sin(x/k.R),k.arcY(x)+y*Math.cos(x/k.R),z);
}
function street(b,k,z,w,c){
  k.slab(b,-7.5,7.5,z-w/2,z+w/2,c,.025);
  for(const a of [-1,1])k.slab(b,-7.5,7.5,z+a*w/2-.055,z+a*w/2+.055,'#B3A7AD',.065);
}
function crossing(add,k,z,speed,offset,fn,half=2,y=.023){
  add(fn,(m,{t})=>{
    const x=(t*speed+offset)%20-10;
    // Finish the exit before the shared edge fade can rescale long vehicles.
    const room=6.8-Math.abs(x);
    m.visible=room>0;
    if(!m.visible)return;
    m.position.set(x,k.arcY(x)+y,z);
    m.rotation.z=-x/k.R;
    m.scale.setScalar(smooth(room/half));
  });
}
function steam(add,k,x,y,z,cycle){
  for(let i=0;i<3;i++)add(b=>{
    b.tube([[.004,0,0],[-.046,.102,-.017],[.038,.232,0],[.016,.303,.01]],.022,'#C9D7E4',{seg:7});
  },(m,{t})=>{
    const u=cycle?((t+cycle.period-cycle.start-i*.187)%cycle.period)/1.53:(t*.594+i/3)%1;
    m.visible=u>=0&&u<1;
    if(!m.visible)return;
    const size=Math.sin(pi*u);
    m.scale.set(size,.804*size,size);
    m.rotation.y=1.28*u+i;
    m.position.set(x+.116*Math.sin(u*5+i)+.143*u*u,k.arcY(x)+y+u*.739,z);
  });
}
// A strip of pale edging and cast iron grilles at the low ends of the street.
function gutters(b,k,col){
  for(const a of [-1,1]){
    const x=a*6.16;
    k.slab(b,x-.068,x+.068,-.32,4.87,col,.014);
    k.slab(b,x-.29,x+.29,3.54,3.98,ink,.02);
    for(let i=0;i<7;i++)k.slab(b,x-.266,x+.266,3.56+i*.062,3.584+i*.062,'#627185',.027);
  }
}
function helsinkiDome(b,x,y,z,s){
  b.at(x,y,z,{s},b=>{
    b.cyl(.92,1.03,.22,ivory,0,0,0,{n:20});
    b.cyl(.85,.85,1.0,'#E5E5D9',0,.2,0,{n:20});
    for(let i=0;i<12;i++)b.at(0,0,0,{ry:i*pi/6},b=>{
      b.box(.18,.49,.05,'#495068',0,.39,.84);
      b.box(.115,.4,.03,gold,0,.43,.87,glow);
      b.cyl(.043,.056,.9,ivory,.215,.23,.82,{n:6});
    });
    b.cyl(.97,.91,.16,ivory,0,1.13,0,{n:24});
    b.cyl(.96,.96,.1,teal,0,1.28,0,{n:24});
    b.dome(.96,'#3F9782',0,1.38,0,{sy:1.08,n:24});
    for(let i=0;i<12;i++)b.at(0,1.38,0,{ry:i*pi/6},b=>{
      b.tube([[0,0,.966],[0,.49,.86],[0,.88,.53],[0,1.04,.1]],.021,'#236655',{seg:7});
    });
    b.cyl(.19,.217,.071,'#D6A263',0,2.355,0,{n:12});
    b.cyl(.16,.19,.3,teal,0,2.38,0);
    b.dome(.2,'#56AD91',0,2.68,0);
    b.cyl(.024,.03,.35,gold,0,2.85,0);
    b.rod([-.086,3.088,0],[.086,3.088,0],.021,gold);
    b.sph(.072,gold,0,3.2,0,glow);
  });
}
function tram(b){
  const green='#238265', lemon='#F8C349';
  for(const x of [-1.23,-.88,.88,1.23])b.cyl(.16,.16,.75,ink,x,.16,0,{rx:pi/2,mid:1});
  b.box(3.88,.91,.91,green,0,.19,0,{bevel:.092,seg:1});
  b.box(3.792,.074,.936,ink,0,.203,0,hard);
  b.box(3.89,.12,.93,lemon,0,.56,0);
  b.box(3.84,.7,.87,lemon,0,.82,0);
  for(let i=-4;i<=4;i++){
    b.box(.33,.51,.89,i===4?'#46638A':'#FFCC74',i*.413,.91,0,{glow:1.02});
    if(i===-2||i===3){
      b.box(.36,.65,.025,lemon,i*.413,.28,.46);
      b.box(.021,1.176,.016,ink,i*.413,.264,.478,hard);
    }else if(i%3!==0){
      const h=i===4?1.18:1.074+.042*(i%2);
      b.sph(.092,'#6B4752',i*.413,h,.431,bead);
      b.sph(.116,i===1?'#925051':'#364D66',i*.413,h-.105,.446,{...bead,sy:.53});
    }
  }
  b.box(3.88,.46,.66,'#50658A',0,.95,0);
  b.box(4,.13,.98,'#F7F1DE',0,1.51,0);
  b.box(.86,.12,.55,'#566379',-.6,1.64,0);
  b.rod([.27,1.63,0],[.9,1.97,0],.04,ink).rod([.9,1.97,0],[.4,2.28,0],.04,ink);
  b.box(.47,.074,.52,ink,.4,2.27,0);
  b.sph(.09,ivory,1.91,.54,.27,glow);
}
const castingX=-1.273,castingZ=.073;
const helsinki={
  ...winter,ground:'#98B3DB',rim:'#465D87',floor:'snow',snow:.49,
  people:[
    {fixed:[castingX+.512,-.72,-1.216],pre:'carry',act:'carry',always:1,f:0,age:'adult',beard:1,top:'#BF4438',hat:'beanie',hatC:ink,scarf:ivory},
    {fixed:[castingX-1.037,.389,1.117],kid:1,pre:'clap',act:'clap',top:'#FFB838',hat:'beanie',hatC:coral},
    {...elder,top:teal,pr:'cup',act:'toast'},{top:'#435CAC',reg:'mix',pr:'spark',act:'spark'},
    {top:'#CF5472',act:'clap',reg:'me',scarfHead:'#6F579B'},{kid:1,top:'#31877C',act:'jump',hat:'beanie',hatC:gold},
    {top:'#F49C42',act:'cheer',f:1,style:'pony'},{top:'#693F8F',act:'wave',reg:'af'}
  ],
  build(b,k){
    street(b,k,-1.73,1.39,'#7986A5');
    for(const z of [-2.05,-1.41]){
      k.slab(b,-7.5,7.5,z-.138,z+.138,'#545F79',.033,{water:false});
      k.slab(b,-7.5,7.5,z-.036,z+.036,'#2D3855',.046,{water:false});
      k.slab(b,-7.5,7.5,z-.018,z+.018,'#B6D7EB',.049,{shiny:true,water:false});
      for(let j=0;j<20;j++){
        const x=-7.312+.756*j;
        k.slab(b,x,x+.073,z-.181,z+.181,'#616C86',.037,{water:false});
      }
    }
    const wire=[];
    for(let i=-6;i<=6;i++)wire.push([i*1.217,k.arcY(i*1.217)+2.376,-1.73]);
    b.tube(wire,.016,'#354162',{seg:24});
    for(const a of [-1,1])b.on(a*7.022,-.836,{rz:a*7.022/k.R},b=>{
      b.cyl(.036,.064,2.608,ink,0,0,0,{n:8});
      b.rod([0,2.412,0],[0,2.412,-1.077],.031,ink);
      b.rod([0,1.977,0],[0,2.399,-.783],.021,ink);
    });
    for(const [x,z,w,h,c,ry] of [
      [-6.667,-5.356,1.426,2.717,'#BD664E',.207],[-5.102,-5.033,1.621,3.141,'#DB9C5C',.055],
      [-3.35,-5.743,1.717,2.207,'#996376',-.108],[-1.95,-6.577,1.056,1.847,'#778BB0',.066],
      [6.453,-5.513,1.723,2.775,'#DD9A69',-.146]
    ]){
      k.house(b,x,z,w,h,1.52,c,'#41506A','tri',{snow:1,ry,lit:.495,door:wood});
      k.snowbank(b,x,z+.857,{w:w*.737});
    }
    b.on(1.982,-5.073,{s:.914},b=>{
      for(let i=0;i<8;i++){
        b.box(7.46-i*.15,.15,3.95-i*.18,'#9EB4D4',0,i*.135-.09,.4-i*.09,hard);
        b.box(7.46-i*.15,.044,.127,'#E6F3FF',0,i*.135+.026,2.328-i*.18,hard);
      }
      b.box(6.32,2.08,2.08,'#F5F0E7',0,.99,-.11);
      b.box(6.58,.22,2.28,ivory,0,3.03,-.11);
      b.box(6.4,.15,2.21,'#EDF8FF',0,3.25,-.11);
      for(const side of [-1,1]){
        for(const x of [1.93,2.66])windowPane(b,x*side,1.52,.95,.32,.94,true,'#D6C9B2');
        helsinkiDome(b,2.47*side,3.38,-.3,.51);
      }
      b.box(3,2.38,2.4,ivory,0,1,-.03);
      b.box(.85,1.39,.12,'#573C39',0,1,1.2);
      for(const a of [-1,1]){
        b.box(.315,1.234,.053,'#834C34',a*.193,1.054,1.259,hard);
        b.box(.218,.572,.043,'#FFA44D',a*.193,1.603,1.296,{glow:1.168});
        b.cyl(.165,.211,.49,teal,2.934*a,1.033,1.505,{n:10});
        k.lantern(b,2.934*a,1.505,{y:1.524,s:1.163});
      }
      k.pool(b,0,1.823,1.856,'#FFB75C',.46,1.619);
      b.box(.62,.42,.09,gold,0,2.53,1.19,glow);
      for(const x of [-1.44,-.91,-.39,.39,.91,1.44]){
        b.box(.34,.17,.34,ivory,x,.98,1.55);
        b.cyl(.11,.14,1.94,'#FFFAF1',x,1.13,1.55);
        b.box(.35,.15,.37,ivory,x,3,1.55);
      }
      b.box(3.45,.29,1,ivory,0,3.12,1.4);
      b.ext([[-1.85,0],[0,.8],[1.85,0]],1.72,'#FFFAF4',0,3.39,.98);
      b.ext([[-1.36,0],[0,.55],[1.36,0]],.04,'#CAC4B4',0,3.49,1.85);
      b.sph(.16,gold,0,3.71,1.89,{sz:.28});
      helsinkiDome(b,0,3.39,-.35,1.28);
    });
    k.spruce(b,-6.419,-.078,1.299,1,1);
    k.spruce(b,6.472,-.047,1.363,1,1);
    k.spruce(b,5.189,-.318,.907,1);
    k.streetlamp(b,-3.309,-.39,{style:'globe',h:2.536});
    k.streetlamp(b,4.117,-.193,{style:'globe',h:2.421});
    for(const [x,z,w,h] of [[-6.517,.358,1.581,.263],[-3.307,-.188,1.072,.141],[4.307,-.116,1.343,.189],
      [6.089,.224,1.818,.305],[6.873,3.757,.987,.274],[6.029,4.617,1.635,.179],[-6.572,4.331,1.591,.237],
      [-3.806,-2.636,1.733,.177],[5.824,-2.776,1.573,.224]])k.snowbank(b,x,z,{w,h});
    k.bench(b,6.946,2.165,{ry:-pi/2,snow:true,w:1.79});
    k.spruce(b,-6.876,2.213,.723,1);
    k.lantern(b,-6.151,3.917,{s:1.297});
    k.lantern(b,6.365,4.092,{s:1.297});
    k.footprints(b,-2.337,.982,{n:12,ry:-.637,stride:.377});
    k.footprints(b,4.78,.728,{n:11,ry:-.622,stride:.387});
    k.footprints(b,.181,.613,{n:8,ry:.197,stride:.32});
    k.snowbank(b,-5.479,.192,{w:.835,h:.117});
    k.bench(b,2.778,-.239,{w:1.681,c:'#9A6349',snow:true});
    k.lantern(b,3.299,-.176,{s:.723,y:.486});
    k.fence(b,-4.517,-.476,{w:1.817,h:.52,c:'#845656'});
    k.snowbank(b,-4.748,-.32,{w:1.352,h:.194});
    k.lantern(b,-4.047,-.045,{s:1.241});
    k.table(b,castingX,castingZ);
    b.on(castingX,castingZ,{},b=>{
      k.pool(b,0,.283,2.148,'#FF8429',.61,.812);
      k.footprint(b,0,0,1.21,.69);
      b.box(1.152,.107,.04,'#BC4C41',0,.517,.308,hard);
      // A tiny horseshoe casting beside the bucket.
      b.tor(.089,.021,'#D6E4F7',.023,.716,.21,{n:12,m:4,arc:1.42*pi,rx:pi/2,shiny:1});
      b.cyl(.19,.22,.21,'#CA4434',.32,.69,0);
      b.cyl(.18,.2,.08,ink,.32,.9,0);
      b.sph(.101,'#FFA427',.32,1.022,0,{...glow,sy:1.16});
      b.sph(.062,'#FFF1A8',.337,1.006,.076,{...glow,sy:1.273});
      b.cyl(.235,.175,.42,'#809AB0',-.29,.69,0,{shiny:1});
      b.cyl(.21,.21,.03,'#8BD8F2',-.29,1.09,0);
      b.tor(.225,.025,ivory,-.29,1.11,0,{rx:pi/2,n:16,m:5});
      b.tor(.23,.018,ink,-.29,1.04,0,{arc:pi,n:14,m:5,rx:1.18});
    });
  },
  dyn(add,k){
    crossing(add,k,-1.73,.816,7.011,tram,2,.041);
    const hand=new k.THREE.Vector3(),axis=new k.THREE.Vector3(0,1,0),dir=new k.THREE.Vector3();
    let wrist;
    const handleLength=.928;
    const ladle=add(b=>{
      b.dome(.154,'#A9B6C5',0,0,0,{rx:pi,shiny:1});
      b.cyl(.144,.14,.026,'#E6E9FF',0,-.02,0,{glow:1.15});
      b.tor(.151,.017,'#9BB3CE',0,0,0,{rx:pi/2,n:14,m:4});
    },(m,{t})=>{
      // Pivot the rigid handle at the caster's mitten, lifting the ladle
      // slightly as it crosses the table. The first hand belongs to the caster.
      wrist??=m.parent.getObjectByName('handR')||false;
      if(wrist)m.parent.worldToLocal(wrist.localToWorld(hand.set(0,-.074,.031)));
      else hand.set(castingX+.209,.735,-.37);
      const u=t%6,v=smooth(u-2)*smooth(5-u);
      const x=castingX+.319-.609*v,z=castingZ-.092*Math.sin(v*pi);
      const dy=Math.sqrt(Math.max(0,handleLength**2-(x-hand.x)**2-(z-hand.z)**2));
      m.position.set(x,hand.y+dy,z);
      m.rotation.z=1.561*smooth((u-2.932)*4)*smooth((4.04-u)*4);
    });
    add(b=>b.cyl(.027,.042,handleLength,wood,0,0,0,{n:7}),m=>{
      dir.subVectors(ladle.position,hand);
      m.position.copy(hand);
      m.quaternion.setFromUnitVectors(axis,dir.normalize());
    });
    add(b=>b.cyl(.025,.013,1,'#D6EBFF',0,0,0,{glow:1.089,n:6}),(m,{t})=>{
      const u=t%6;
      m.visible=u>3.126&&u<3.803;
      const h=ladle.position.y-.118;
      m.scale.y=(h-k.arcY(castingX)-1.11)*smooth((u-3.126)*9)*smooth((3.803-u)*9);
      m.position.set(castingX-.298,h-m.scale.y,castingZ);
    });
    steam(add,k,castingX-.29,1.143,castingZ,{period:6,start:3.26});
  }
};

function bearAndTree(b){
  const bronze='#695546', leaf='#386954';
  b.box(2.42,.22,1.32,'#B5A599',0,0,0);
  b.box(2.16,.73,1.12,'#D6C8AE',0,.21,0);
  b.box(2.28,.14,1.18,'#BAAA9A',0,.93,0);
  b.tube([[.46,1.03,0],[.5,1.65,0],[.32,2.38,0],[.5,3.22,0]],.155,bronze);
  for(const x of [-.38,.86,1.27])b.rod([.38,2.34,0],[x,3.1,0],.082,bronze);
  for(const [x,y,z,r] of [[.42,3.42,-.19,.8],[-.19,3.22,0,.59],[1,3.26,0,.61],[.41,3.27,.38,.53]])
    b.sph(r,leaf,x,y,z,{n:12,m:8});
  for(let i=0;i<15;i++){
    const a=i*2.4;
    b.sph(.07,'#E35A3E',.42+.92*Math.sin(a),3.38+Math.cos(a*3)*.33,.68-.15*Math.abs(Math.sin(a)),bead);
  }
  for(const z of [-.2,.2]){
    b.cap(.154,.43,bronze,-.68,1.37,z,{rz:-.19});
    b.sph(.16,bronze,-.59,1.14,z,{sx:1.55,sy:.65});
    b.cap(.122,.52,bronze,.01,2.04,z,{rz:-1.12});
  }
  b.sph(.46,bronze,-.51,1.78,0,{sy:1.37,rz:-.48});
  b.sph(.113,bronze,-.97,1.6,0);
  b.sph(.34,bronze,-.21,2.43,0);
  for(const z of [-.2,.2])b.sph(.105,bronze,-.35,2.68,z,bead);
  b.sph(.18,'#6F6152',.055,2.54,0,{sx:1.4,rz:.47});
  b.sph(.075,ink,.244,2.65,0,bead);
  b.sph(.036,gold,-.125,2.54,.317,bead);
  b.box(.814,.351,.062,'#9D7647',0,.384,.572,hard);
  for(const a of [-1,1])b.sph(.026,gold,a*.346,.555,.603,bead);
}
// Arcs of granite laid out from the clock, with a compass at the centre.
function solPaving(b,k){
  const pos=[],tint=[],rand=k.rng(482);
  const point=(a,r)=>[-1.48+r*Math.sin(a),-1.583+r*Math.cos(a)];
  for(const [r,w] of [[1.63,.163],[1.84,.086],[3.893,.148],[5.977,.106]]){
    const n=Math.ceil(pi*r/.399);
    for(let i=0;i<n;i++){
      const lo=pi*((i+.021)/n-.5),hi=pi*((i+.979)/n-.5);
      const a=point(lo,r),d=point(hi,r),c=point(hi,r+w),e=point(lo,r+w);
      const v=i%3?.83+rand()*.138:.33;
      for(const [x,z] of [a,e,c,c,d,a]){pos.push(x,k.arcY(x)+.016,z);tint.push(v)}
    }
  }
  const g=new k.THREE.BufferGeometry();
  g.setAttribute('position',new k.THREE.Float32BufferAttribute(pos,3));
  g.computeVertexNormals();
  b.geo(g,'#E7B18C',0,0,0,{tint,surface:true});
  b.on(-1.48,-1.583,{},b=>{
    b.cyl(.781,.781,.036,'#D6A274',0,-.013,0,{n:24});
    b.cyl(.681,.681,.019,'#744550',0,.014,0,{n:24});
    for(let i=0;i<8;i++)b.at(0,.034,0,{ry:pi*i/4},b=>{
      b.ext([[-.096,0],[.096,0],[0,i%2?.326:.56]],.011,gold,0,0,.041,{rx:pi/2});
    });
  });
}
function grapeCart(b,k){
  b.box(1.989,.533,.861,'#6F3935',0,.233,0);
  for(let i=-5;i<=5;i++)b.box(.162,.44,.049,i%2?'#B14437':'#CA5434',i*.171,.293,.432,hard);
  for(const a of [-1,1]){
    b.tor(.266,.042,ink,.768*a,.31,.484,{n:16,m:5});
    for(let i=0;i<5;i++){
      const x=.768*a,u=.245*Math.sin(i*pi/5),v=.245*Math.cos(i*pi/5);
      b.rod([x-u,.31-v,.484],[x+u,.31+v,.484],.018,'#D39054');
    }
    b.sph(.07,gold,.768*a,.31,.503,bead);
    b.box(.061,.34,.062,wood,.842*a,0,-.349,hard);
    b.box(.068,1.739,.065,wood,.926*a,.76,-.354,hard);
  }
  b.box(2.098,.089,1.013,'#E49956',0,.728,0,{bevel:.018});
  k.awning(b,0,-.44,{y:2.469,w:2.278,d:1.04,c:'#9D2842',alt:'#E89739',n:9});
  for(const a of [-1,1]){
    k.lantern(b,a*.922,-.349,{y:1.685,s:.923});
    b.rod([a*.922,1.989,-.349],[a*.922,2.411,-.349],.013,ink);
  }
  for(const x of [-.61,0,.61]){
    b.cyl(.297,.239,.088,ivory,x,.823,.126,{n:12});
    for(let i=0;i<12;i++){
      const a=i*2.4,r=Math.sqrt(i)*.068;
      b.sph(.087,i%3?'#B9D64D':'#83B846',x+r*Math.cos(a),1.025-.157*r,.126+r*Math.sin(a),bead);
    }
    b.sph(.086,'#377140',x+.047,1.133,.182,{...bead,sx:1.433,sy:.48,rz:.422});
  }
  k.pool(b,0,.331,2.113,'#FFB14F',.577,.768);
}
const postOfficeScale=.874;
const madrid={
  ...winter,ground:'#8E596F',rim:'#773B47',floor:'setts',
  people:[
    {top:'#DC342D',f:1,style:'long',scarf:'#FFC554',hat:false,age:'adult'},
    {top:'#E8A337',f:0,beard:1,reg:'la',scarf:'#9D2746',hat:'beanie',hatC:coral},
    {...elder,top:teal,fixed:[-3.883,.659,.72]},
    {kid:1,top:'#F9BA42',hat:'beanie',hatC:teal},
    {top:'#953462',reg:'af',f:1,style:'curly',hat:false},
    {top:'#E77938',reg:'mix',hat:'party',hatC:teal,age:'teen'},
    {top:'#366485',kid:1,fixed:[4.316,1.128,-.657]},
    {top:ivory,hat:'beanie',hatC:coral,scarf:'#B9223D'},
    {top:'#216968',style:'bun',hat:false,f:1,fixed:[-5.927,1.293,.537]}
  ].map(p=>({...p,pr:'grapes',pre:'eat',act:'eat'})),
  build(b,k){
    solPaving(b,k);
    for(const [x,z,w,h,c,ry] of [
      [-6.56,-5.27,1.724,3.57,'#A65F49',.203],[3.319,-5.911,1.657,2.228,'#C77B62',-.162],
      [5.027,-5.132,1.628,3.161,'#E2AA68',-.097],[6.687,-4.787,1.52,2.728,'#AD5B46',-.182]
    ])k.house(b,x,z,w,h,1.43,c,'#4B4354','hip',{ry,lit:.33,door:wood});
    // Real Casa de Correos
    b.on(-1.48,-4.26,{s:postOfficeScale},b=>{
      const brick='#CE5B45',stone='#FBE3BE',slate='#414365';
      b.box(8.43,3.18,1.94,brick,0,-.12,0);
      b.box(8.58,.22,2.08,stone,0,0,0);
      for(const y of [1.01,2.05,2.98])b.box(8.59,.105,2.08,stone,0,y,0);
      b.ext([[-4.34,0],[-3.83,.68],[3.83,.68],[4.34,0]],2.04,slate,0,3.08,0);
      for(const side of [-1,1]){
        for(let i=0;i<5;i++){
          const x=(1.34+i*.61)*side;
          for(let j=0;j<3;j++)windowPane(b,x,.31+j*.96,.99,.31,j===1?.64:.52,(i+2*j+side+6)%5<2,stone);
          if(i%2===0)k.dormer(b,x,.842,{w:.375,y:3.093,c:stone,roof:slate,lit:i===2});
          if(i%2)k.balcony(b,x,1.052,{w:.644,y:1.21,d:.241});
        }
        for(const x of [.91,4.1])b.box(.21,3.04,.24,stone,x*side,0,1.01);
        for(let i=0;i<10;i++)b.box(.32,.14,.29,stone,4.05*side,i*.304,1.03);
      }
      b.box(1.71,3.16,.3,stone,0,0,1.1);
      b.box(.74,1.24,.075,wood,0,0,1.28);
      for(const a of [-1,1]){
        b.box(.236,.502,.029,'#A76339',a*.181,.105,1.322,hard);
        b.box(.236,.421,.029,'#FFB055',a*.181,.69,1.322,{glow:.924});
        b.box(.027,.43,.031,wood,a*.181,.69,1.34,hard);
      }
      b.box(.046,1.26,.025,gold,0,0,1.33);
      for(const x of [-.57,.57])b.cyl(.104,.12,1.45,ivory,x,0,1.36);
      for(const x of [-.47,0,.47])windowPane(b,x,1.66,1.27,.3,.76,true,ivory);
      b.box(1.87,.14,.68,ivory,0,1.41,1.33);
      b.box(1.87,.058,.07,ink,0,1.84,1.64);
      for(let i=-6;i<=6;i++)b.box(.026,.38,.035,ink,i*.145,1.48,1.64);
      b.ext([[-1.28,0],[0,.78],[1.28,0]],.44,stone,0,3.08,1.16);
      b.ext([[-.9,0],[0,.54],[.9,0]],.04,brick,0,3.16,1.395);
      b.sph(.19,ivory,0,3.37,1.43,{sz:.38});
      b.box(1.75,.22,1.62,stone,0,3.68,.22);
      b.box(1.47,1.42,1.4,brick,0,3.85,.22);
      for(const x of [-.68,.68])b.box(.14,1.37,.17,stone,x,3.87,.94);
      dial(b,0,4.58,.99,.54);
      b.box(1.75,.18,1.6,stone,0,5.25,.22);
      b.cyl(.541,.541,.76,'#291E3B',0,5.41,.22,{n:8,ry:pi/8});
      b.cyl(.672,.68,.092,stone,0,6.11,.22,{n:8,ry:pi/8});
      for(let j=0;j<8;j++){
        const a=pi*(j+.5)/4;
        b.cyl(.063,.078,.711,stone,.585*Math.cos(a),5.41,.22+.585*Math.sin(a),{n:8});
      }
      b.cyl(.4,.68,.43,slate,0,6.17,.22,{n:8,ry:pi/8});
      for(const x of [-.43,0,.43])b.box(.14,.43,.09,gold,x,5.59,x===0?.81:.682,glow);
      b.cyl(.45,.46,.12,stone,0,6.58,.22);
      b.cyl(.042,.057,1.46,ink,0,6.68,.22);
      b.sph(.085,gold,0,8.14,.22,glow);
      b.tor(.633,.043,'#DB9D49',0,4.58,1.006,{n:30,m:5});
      for(const a of [-1,1])k.lantern(b,a*.798,1.633,{y:1.899,s:.724});
      k.pool(b,0,1.502,2.085,'#FFA852',.607,1.064);
      for(const a of [-1,1])k.pool(b,3.077*a,1.144,1.749,'#FE8043',.441,.507);
    });
    b.on(4.515,-1.42,{ry:-.266},b=>{
      bearAndTree(b);
      k.pool(b,0,.589,1.918,'#FF9D59',.511,1.611);
      for(const a of [-1,1])b.box(.136,.068,.258,gold,.895*a,1.072,.452,{glow:1.368});
    });
    k.streetlamp(b,2.591,-.18,{h:2.473});
    k.streetlamp(b,-3.036,-.32,{h:2.421});
    b.on(-4.992,-.258,{ry:.082},b=>grapeCart(b,k));
    for(const [x,a] of [[-6.917,-3.466],[3.477,6.949]]){
      for(const v of [x,a])b.on(v,-2.433,{rz:v/k.R},b=>{
        b.cyl(.042,.058,3.881,ink,0,0,0);
        b.sph(.079,'#D4A657',0,3.887,0,bead);
      });
      k.bulbs(b,x,a,3.863,-2.433,10,.46,[gold,ivory,coral]);
    }
    k.spruce(b,-6.621,-1.475,1.027,0,1);
    k.bench(b,6.983,1.546,{ry:-pi/2,w:1.842,c:'#466B64'});
    k.bush(b,6.59,-.661,{w:1.347});
    k.planter(b,5.584,.015,{flower:'#FA7D4F'});
    k.crate(b,-6.755,.224,{ry:.342});
    k.barrel(b,-6.945,1.399);
    k.crate(b,-6.893,2.191,{ry:.086});
    k.puddle(b,-3.119,.587,{w:1.254,d:.912,c:'#654459'});
    for(const a of [-1,1]){
      k.planter(b,6.952*a,3.584,{flower:'#EB594E',c:'#6B3B40'});
      k.lantern(b,6.774*a,4.266,{s:1.323});
    }
  },
  dyn(add,k){
    add(b=>{
      b.sph(.265,'#FFB148',0,0,0,{shiny:1,n:18});
      b.tor(.26,.024,ivory,0,0,0,{rx:pi/2,glow:1.6});
    },(m,{s})=>{
      const y=6.96+smooth(-s/30)*.88;
      anchor(m,k,-1.48,y*postOfficeScale,-4.26+.22*postOfficeScale);
    });
    for(const [period,length,r] of [[3600,.365,.021],[43200,.259,.034]])add(b=>{
      b.rod([0,0,0],[0,length,0],r,ink);
    },(m,{s})=>{
      anchor(m,k,-1.48,4.58*postOfficeScale,-4.26+1.1*postOfficeScale);
      m.rotation.z=1.48/k.R-2*pi*s/period;
    });
  },
  bell:{every:3,from:0,to:35}
};

// Quayside houses are narrow enough to follow the curve one façade at a time.
function waterfront(b,k,dutch){
  // Leave the middle of the harbour low for the sky, with the tall gables
  // grouped to one side. Set back the houses on the bend in the quay.
  const fronts=dutch ? [
    [-6.65,-5.64,1.43,2.77,'#8C4849',.18],[-5.15,-5.38,1.42,3.215,'#41435B',.09],
    [-3.61,-5.52,1.55,3.26,'#B4553A',-.04],[-1.95,-5.81,1.68,3.682,'#315269',-.14],
    [-.4,-5.43,1.31,2.792,'#AB5045',.05],[1.14,-5.74,1.65,1.943,'#4C4665',.14],
    [5.806,-5.655,1.539,4.37,'#A66D55',-.109]
  ] : [
    [-6.49,-5.82,1.78,2.63,'#AE4945',.18],[-4.71,-5.46,1.65,3.69,'#EAA83C',.1],
    [-2.84,-5.53,1.98,2.88,'#478B95',-.14],[-1.02,-6.14,1.43,1.72,'#C35645',-.04],
    [1.71,-5.92,1.62,2.69,'#FFB938',.15],[3.62,-5.51,2.03,3.94,'#D64437',.056],
    [5.45,-5.49,1.54,3.73,'#62B7AE',-.07],[6.9,-5.89,1.27,2.84,'#E79747',-.19]
  ];
  fronts.forEach(([x,z,w,h,c,ry],i)=>{
    const trim=dutch?'#D8D6C6':'#FFF0D7';
    b.on(x,z,{ry},b=>{
      b.box(w-.02,h+.18,1.9,c,0,-.18,0,hard);
      b.box(w+.037,.098,2,trim,0,h-.108,0,hard);
      b.box(w+.05,.044,2.04,ink,0,h-.012,0,hard);
      b.box(w,.24,1.99,dutch?'#746672':'#A59B91',0,.02,0,hard);
      const roof=i%3===2?'#773E3E':'#3B405D';
      if(dutch){
        if(i%2){
          for(let j=0;j<4;j++){
            const l=w-.3*(j+1);
            b.box(l,.28,1.88,c,0,h+j*.28,0,hard);
            b.box(l+.1,.071,1.97,trim,0,h+.24+j*.28,0);
          }
        }else{
          const edge=[[w/2,0],[.6,.08],[.5,.18],[.43,.44],[.36,.71],[.26,.87],[0,.98]];
          const pts=[...edge,...edge.slice(0,-1).reverse().map(([x,y])=>[-x,y])];
          b.ext(pts,1.88,c,0,h,0);
          b.tube(pts.map(([x,y])=>[x,h+y,.96]),.064,trim,{seg:18});
          b.box(.66,.09,1.97,trim,0,h+.86,0);
          b.sph(.084,gold,0,h+1,.83,bead);
        }
        windowPane(b,0,h+.17,.96,.29,.4,i%3!==0,trim);
        // The narrow beam above the attic window is a furniture hoist.
        b.box(.072,.081,.52,ink,0,h+.74,1.14,hard);
        b.tor(.046,.015,'#BC8B58',0,h+.692,1.37,{n:8,m:4});
      }else{
        b.ext([[-1.03,0],[0,.96],[1.03,0]],w+.12,roof,0,h,0,{ry:pi/2});
        b.box(w+.11,.068,.096,'#AC6953',0,h+.917,0,hard);
        if(i!==3)k.chimney(b,w*.31,-.34,{y:h+.46,c});
        const dormers=w>1.55?[-.385,.385]:[0];
        for(const x of dormers)k.dormer(b,x,.611,{w:.426,y:h+.084,c,lit:i%3===1});
      }
      const floors=h>4?4:3;
      for(let j=0;j<floors;j++){
        const y=.43+j*(h-.33)/floors;
        for(let l=-1;l<=1;l++){
          if(!j&&!l){
            b.box(.42,.94,.06,trim,0,0,.96);
            b.box(.35,.87,.04,ink,0,0,1.01);
            b.box(.23,.27,.03,gold,0,.51,1.04,glow);
          }else windowPane(b,l*w*.31,y,.96,w*.169,.54,(i+2*j+(l>0?1:0))%5<2,trim);
        }
      }
      if(!dutch && i%3!==0)k.awning(b,0,.98,{w:w*.97,d:.62,y:1.26,c:i%2?coral:teal,n:7});
      if(!dutch && i===5)k.balcony(b,0,.965,{y:2.30,w:1.69});
    });
  });
  const rand=k.rng(dutch?115:91);
  k.slab(b,-7.5,7.5,-3.84,-.84,dutch?'#214A74':'#216E81',.029,{water:true});
  for(let i=0;i<62;i++){
    const x=rand()*14.41-7.2,z=-3.68+rand()*2.68,w=.052+rand()*.228;
    k.slab(b,x-w,x+w,z,z+.016+rand()*.042,i%4?'#5DA2B7':'#FDC475',.044,{water:true});
  }
  for(const z of [-3.87,-.77]){
    k.slab(b,-7.5,7.5,z-.11,z+.11,dutch?'#516188':'#A68365',.115,{water:false});
    k.slab(b,-7.5,7.5,z-.114,z+.114,dutch?'#9FACBF':'#DABF98',.142,{water:false});
  }
}
function dannebrog(b,x,y,z,s=1){
  b.at(x,y,z,{s},b=>{
    b.box(.48,.318,.018,'#D72440',.24,0,0,hard);
    b.box(.48,.047,.021,ivory,.24,.135,0,hard);
    b.box(.047,.318,.023,ivory,.176,0,0,hard);
  });
}
function sailboat(b){
  b.ext([[-1.63,.65],[-1.3,.09],[-.99,0],[1.02,0],[1.4,.21],[1.72,.69],[.63,.55],[-.54,.51]],.74,wood,0,0,0);
  b.tube([[-1.6,.64,.38],[-.54,.51,.38],[.62,.55,.38],[1.69,.67,.38]],.054,'#F8BB6A');
  b.box(1.07,.42,.67,'#F3CC97',-.59,.52,0);
  b.box(1.28,.084,.79,ink,-.59,.92,0);
  for(let j=0;j<3;j++)b.box(.22,.19,.04,gold,-.93+j*.33,.64,.34,glow);
  b.cyl(.038,.062,3.39,wood,.22,.52,0);
  b.rod([.22,3.67,0],[-1.48,.65,0],.016,ivory);
  b.rod([.22,3.51,0],[1.51,.64,0],.016,ivory);
  b.box(1.93,.11,.14,ivory,-.34,1.55,0);
  dannebrog(b,.24,3.468,0,1.39);
  b.rod([.22,3.14,0],[-1.29,1.56,0],.014,wood);
  b.tube([[-1.23,1.57,0],[-.65,1.62,.02],[-.25,1.55,.04],[.52,1.55,0]],.102,'#E3C895',{seg:9});
  for(const x of [-1.04,-.73,-.241,.125])b.tor(.105,.014,wood,x,1.585,0,{ry:pi/2,n:9,m:4});
  for(const x of [-1.12,-.36,.62])b.tor(.162,.052,ink,x,.3,.42,{n:16,m:6});
}
function seat(b,x,width,c,ry){
  b.on(x,-.116,{ry},b=>{
    for(const i of [-1,1])for(const j of [-1,1]){
      const foot=(width/2-.17)*i;
      b.cyl(.083,.054,.21,'#663A35',foot,.017,j*.315,{n:8});
      b.cyl(.064,.062,.047,'#EEB661',foot,.022,j*.315,{n:8});
    }
    b.box(width-.06,.063,.87,'#5E2F43',0,.146,0,hard);
    b.box(width,.028,.905,'#FFAB72',0,.269,0,hard);
    b.box(width,.31,.89,c,0,.17,0);
    b.box(width,1.02,.29,c,0,.26,-.37,{rx:-.12});
    for(const i of [-1,1])b.box(.22,.47,.97,c,(width/2-.11)*i,.36,0);
    const n=width>2?3:1;
    for(let i=0;i<n;i++){
      const w=(width-.44)/n,x=(i-(n-1)/2)*w;
      b.box(w-.015,.17,.74,c,x,.39,.11);
      b.box(w-.02,.62,.23,c,x,.56,-.224,{rx:-.14});
      for(const u of [-.21,.21])b.sph(.029,gold,x+u,.91,-.094,bead);
      b.box(w-.025,.02,.025,'#F9B47A',x,.481,.481,hard);
    }
  });
}
function kransekage(b){
  b.cyl(.075,.3,.13,wood,0,0,0);
  b.cyl(.075,.075,.65,wood,0,.12,0);
  b.cyl(.67,.6,.095,'#AE6744',0,.76,0);
  b.cyl(.54,.51,.07,ivory,0,.855,0);
  for(let j=0;j<10;j++){
    const r=.39-j*.035,y=.986+j*.126;
    b.tor(r,.078,'#D88A43',0,y,0,{rx:pi/2,n:20,m:6});
    b.tor(r+.049,.023,ivory,0,y+.045,0,{rx:pi/2,n:20,m:4});
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      b.sph(.026,ivory,(r+.075)*Math.cos(a),y+.018,(r+.075)*Math.sin(a),{n:6,m:4,sy:1.75});
    }
  }
  b.cyl(.012,.012,.48,ivory,0,2.16,0,{n:6});
  dannebrog(b,0,2.32,0);
}
const copenhagen={
  ...winter,ground:'#946C50',rim:'#693946',floor:'planks',
  people:[
    {kid:1,top:'#FBC349',hat:'beanie',hatC:teal,outfit:'duffel',fixed:[-.944,3.319,.572]},
    {top:'#087F88',f:0,beard:1,reg:'me',scarf:ivory,hat:'party',hatC:coral,fixed:[.873,3.687,-.443]},
    {top:'#EB564A',f:1,style:'bob',hat:'party',hatC:gold,scarf:ivory},
    {top:'#4E3684',reg:'mix',hat:'beanie',hatC:ivory},
    {top:'#2B5294',reg:'af',hat:'beanie',hatC:gold},{...elder,top:teal},
    {fixed:[-1.29,.033,.29],fy:.56,top:'#F3A12D',pre:'wave',hat:'party',hatC:teal,style:'long',f:1,age:'adult'},
    {fixed:[0,.086,-.11],fy:.56,kid:1,top:'#30B3A2',pre:'clap',hat:'beanie',hatC:'#C03F43'},
    {fixed:[1.28,.031,-.28],fy:.56,top:ivory,scarf:coral,style:'curly',reg:'mix',age:'adult',hat:false}
  ].map(p=>({...p,act:'jump'})),
  build(b,k){
    waterfront(b,k,false);
    k.rug(b,0,1.729,{w:6.14,d:4.39,c:'#21646E',border:'#FFC164'});
    // Jacquard diamonds picked out in contrasting thread.
    for(const z of [.736,3.483])for(let i=-6;i<=6;i++){
      const x=i*.413;
      b.on(x,z,{},b=>{
        b.box(.244,.006,.244,i%2?'#B98954':'#48918E',0,.024,0,{ry:pi/4,hard:1});
        b.box(.129,.006,.129,'#1E5660',0,.031,0,{ry:pi/4,hard:1});
      });
    }
    for(const [w,c,y] of [[1.276,'#468F88',.023],[1.173,'#1E5662',.029],[.944,'#CA9E60',.036],
      [.856,'#227075',.043],[.555,'#508F8B',.049]])b.box(w,.005,w,c,0,y,2.115,{ry:pi/4,hard:1});
    seat(b,0,4.36,'#C43048',0);
    seat(b,-3.5,1.36,'#E89336',.113);
    b.on(-3.498,-.084,{ry:.11,rz:.173},b=>{
      b.box(.605,.487,.224,'#B62242',0,.549,.081,{bevel:.105,seg:2});
      b.box(.58,.079,.023,ivory,0,.756,.191,hard);
      b.box(.077,.469,.023,ivory,-.101,.558,.192,hard);
    });
    b.on(3.43,-.111,{},kransekage);
    k.footprint(b,0,-.12,4.23,.89);
    k.footprint(b,-3.5,-.116,1.34,.88);
    // Wool throw folded over the left arm with a row of knotted tassels.
    b.on(-2.056,-.116,{},b=>{
      b.box(.298,.065,.69,'#E9B249',0,.817,0,{bevel:.025});
      b.box(.056,.514,.69,'#E9B249',-.138,.341,0,hard);
      for(let j=-4;j<=4;j++)b.cyl(.018,.021,.113,ivory,-.136,.239,.071*j,{n:5});
    });
    k.bicycle(b,-5.914,-.071,{ry:-.26,c:coral});
    for(const a of [-1,1])b.on(a*6.876,-.628,{},b=>{
      b.cyl(.116,.155,.453,ink,0,.068,0,{n:9});
      b.cyl(.173,.156,.074,'#C49658',0,.49,0,{n:10});
      for(let j=0;j<3;j++)b.tor(.149,.034,'#DFBC8A',0,.244+j*.059,0,{rx:pi/2,n:11,m:4});
    });
    k.bicycle(b,5.97,-.15,{ry:.19,c:'#62CABA'});
    for(const a of [-1,1]){
      k.streetlamp(b,a*4.744,.035,{h:2.49,style:'swan',ry:a>0?pi:0});
      k.lantern(b,a*2.519,.21,{s:1.26,y:.022});
      k.railing(b,a*5.73,-.701,{w:3.027,h:.53,y:.12});
      k.barrel(b,a*6.966,3.81,{s:.87});
      k.lantern(b,a*6.966,3.81,{y:.606,s:.939});
    }
    k.bench(b,6.99,2.06,{ry:-pi/2,w:1.8});
    k.crate(b,-6.97,1.65,{ry:.154});
    k.crate(b,-6.93,2.25,{h:.335,ry:-.144});
    k.pool(b,3.43,.31,1.68,'#FFA947',.396,1.187);
    for(const x of [-6.9,-2.3,2.3,6.9])b.on(x,-3.77,{rz:x/k.R},b=>b.cyl(.041,.063,2.791,ink,0,.1,0));
    for(const x of [-6.9,-2.3,2.3])k.bulbs(b,x,x+4.6,2.87,-3.77,11,.59,[ivory,gold]);
  },
  dyn(add,k){
    add(sailboat,(m,{t})=>{
      const x=-4.143+.125*Math.sin(t*.691);
      m.position.set(x,k.arcY(x)+.018+.016*Math.sin(t*1.54),-2.13+.083*Math.sin(t*.821));
      m.rotation.z=-x/k.R+.027*Math.sin(t*1.12);
      m.rotation.y=-.12+.043*Math.sin(t*.517);
    });
  }
};

const arcX=-.18,arcZ=-4.685,arcScale=.861;
const towerX=-4.553,towerZ=-5.872,towerScale=1.026;
function triumph(b){
  const stone='#DFC7B7',rim='#FFEAC8',shadow='#947794';
  for(const a of [-1,1]){
    const x=2.26*a;
    b.box(1.84,3.04,2.38,stone,x,-.16,0,hard);
    b.box(1.98,.37,2.52,shadow,x,-.13,0,hard);
    b.box(1.97,.16,2.52,rim,x,.24,0,hard);
    b.box(1.94,.18,2.48,rim,x,2.68,0,hard);
    for(const i of [-1,1]){
      b.box(.124,2.18,.13,rim,x+i*.81,.44,1.22,hard);
      b.box(.1,2.3,.16,shadow,x+i*.7,.4,1.19,hard);
    }
    b.box(1.18,1.97,.1,shadow,x,.52,1.207);
    // Small groups of figures in relief on the two piers
    for(const i of [-1,0,1]){
      const u=x+i*.34,y=i===0?1.13:.64;
      b.cyl(.108,.24,.64,stone,u,y,1.33,{n:8});
      b.sph(.151,rim,u,y+.75,1.34,bead);
      b.rod([u-.24,y+.86,1.34],[u,y+.53,1.34],.069,rim);
      b.rod([u+.24,y+.86,1.34],[u,y+.53,1.34],.069,rim);
    }
    for(const i of [-1,1]){
      b.ext([[0,0],[.19,.47],[.601,.669],[.474,.355],[.31,.205]],.069,rim,x,1.497,1.286,{ry:i<0?pi:0});
      b.tor(.162,.041,rim,x+.374*i,.789,1.523,{n:10,m:5});
      b.sph(.148,shadow,x+.374*i,.789,1.511,{...bead,sz:.35});
    }
    b.box(1.37,.17,.35,rim,x,.41,1.27);
    // Recesses in the underside of the side passages.
    for(const z of [-.769,-.177,.414,.988])b.box(.082,1.905,.319,shadow,x-a*.917,.456,z,hard);
  }
  arch(b,1.34,1.91,6.36,2.38,stone,0,2.86,0);
  for(const [r,t,c] of [[1.38,.069,rim],[1.51,.036,shadow],[1.61,.062,rim]])
    b.tor(r,t,c,0,2.86,1.21,{arc:pi,n:32,m:6});
  for(let i=1;i<16;i++){
    const a=pi*i/16;
    b.rod([1.42*Math.cos(a),2.86+1.42*Math.sin(a),1.24],[1.62*Math.cos(a),2.86+1.62*Math.sin(a),1.24],.021,rim);
  }
  b.ext([[-.12,0],[-.21,.48],[.21,.48],[.12,0]],.24,rim,0,4.14,1.23);
  for(const a of [-1,1]){
    const x=2.25*a;
    b.box(1.41,.84,.075,shadow,x,3.43,1.21);
    b.tor(.29,.067,rim,x,3.85,1.29,{n:16,m:6});
    for(const i of [-1,1])b.box(.34,.14,.12,rim,x+.444*i,3.78,1.29,{rz:i*.47});
  }
  b.box(6.54,.18,2.56,rim,0,4.73,0,hard);
  b.box(6.41,.44,2.45,shadow,0,4.91,0,hard);
  for(let i=-16;i<=16;i++)b.box(.107,.3,.085,stone,i*.19,4.98,1.25);
  b.box(6.76,.18,2.72,rim,0,5.34,0,hard);
  b.box(6.42,.73,2.43,stone,0,5.52,0,hard);
  for(let i=-5;i<=5;i++){
    b.box(.46,.48,.06,shadow,i*.562,5.64,1.217);
    b.tor(.143,.039,rim,i*.562,5.88,1.26,{n:12,m:5});
  }
  b.box(6.64,.18,2.57,rim,0,6.25,0,hard);
  b.box(6.46,.11,2.46,shadow,0,6.42,0);
}
function projections(add,k){
  const paints=['#5886FE','#B1E9FF','#FF69AC','#FF4690','#AE76FF','#7275F8'].map(c=>new k.THREE.Color(c));
  const hue=new k.THREE.Color();
  // Each ribbon follows the front of the arch, with a colour wave travelling up the stone.
  add(b=>b.on(arcX,arcZ,{s:arcScale},b=>{
    for(const side of [-1,1]){
      for(const x of [1.441,1.573,2.943,3.073])
        b.box(.073,2.25,.04,ivory,x*side,.41,1.316,glow);
      b.tor(.289,.042,ivory,side*2.25,3.85,1.338,{n:16,m:4,glow:1.35});
      for(const y of [.34,2.76,3.09,3.24,4.45,4.58])b.box(y>4?2.77:1.88,.059,.034,ivory,side*(y>4?1.8:2.26),y,1.31,glow);
    }
    for(const r of [1.385,1.581])b.tor(r,.045,ivory,0,2.86,1.307,{arc:pi,n:32,m:5,glow:1.4});
    for(const y of [4.788,5.39,5.52,6.28,6.41])b.box(6.555,.065,.044,ivory,0,y,1.349,glow);
    for(let i=-5;i<=5;i++)b.tor(.139,.021,ivory,i*.562,5.88,1.292,{n:12,m:4,glow:1.18});
  }),(m,{t})=>{
    const {position,color}=m.children[0].geometry.attributes;
    for(let i=0;i<position.count;i++){
      const u=(t*.691+position.getY(i)*.861+position.getX(i)*.267+6)%6,j=Math.floor(u);
      hue.copy(paints[j]).lerp(paints[(j+1)%6],u-j);
      color.setXYZ(i,hue.r,hue.g,hue.b);
    }
    color.needsUpdate=true;
  });
}
function eiffel(b){
  const iron='#E79452';
  for(const side of [-1,1])for(const z of [-1,1]){
    const points=[[1.24,0],[.69,1.46],[.36,2.69],[.105,4.53],[.065,5.11]];
    const p=(r,h)=>[r*side,h,r*z*.65];
    for(const [dr,c,t] of [[0,iron,.074],[.06,gold,.029],[-.095,iron,.042]])
      b.tube(points.map(([r,h])=>p(r+dr,h)),t,c,dr>0?glow:{});
    for(let j=0;j<4;j++){
      const [r,h]=points[j],[r1,h1]=points[j+1];
      for(let n=0;n<4;n++){
        const at=i=>p(r+(r1-r)*i/4,h+(h1-h)*i/4);
        const a=at(n),q=at(n+1);
        if(!j)q[0]-=side*.19;
        else q[0]*=-1;
        b.rod(a,q,.023,iron,{glow:.689});
        b.sph(.038,gold,...a,{...bead,glow:1.62});
      }
    }
  }
  for(const a of [-1,1]){
    for(const z of [-.741,.741])b.box(.482,.216,.433,'#9D6B54',1.171*a,-.017,z,{bevel:.025});
    b.rod([a*.929,.189,.59],[a*1.164,.194,.723],.083,iron);
    b.rod([a*.717,.751,.594],[a*.978,.682,.641],.049,iron);
  }
  b.tor(.932,.079,iron,0,.19,.59,{arc:pi});
  b.tor(.93,.031,gold,0,.192,.671,{arc:pi,n:24,m:4,glow:1.38});
  for(const [w,y] of [[1.86,1.36],[1.07,2.61],[.44,4.91]]){
    b.box(w,.146,w*.61,iron,0,y,0);
    b.box(w+.06,.061,w*.61+.05,gold,0,y+.142,0,glow);
  }
  b.cyl(.026,.061,.55,gold,0,5,0,glow);
  b.sph(.09,gold,0,5.45,0,glow);
}
function winterTree(b,x,z,s){
  b.on(x,z,{s},b=>{
    const trunk='#56343B';
    b.cyl(.538,.57,.046,ink,0,-.013,0,{n:16});
    for(let i=0;i<8;i++)b.box(.946,.011,.029,'#726676',0,.031,0,{ry:i*pi/8,hard:1});
    b.tor(.508,.025,'#AA8868',0,.039,0,{rx:pi/2,n:16,m:5});
    b.cyl(.065,.13,1.64,trunk,0,0,0);
    for(let i=0;i<6;i++){
      const a=i*2.4,h=1.91+i*.132;
      const p=[Math.cos(a)*.59,h,Math.sin(a)*.6];
      b.rod([0,.88+i*.1,0],p,.044,trunk);
      for(const j of [-1,1]){
        const end=[p[0]+j*.19,h+.37,p[2]+j*.17];
        b.rod(p,end,.023,trunk);
        b.sph(.057,gold,...end,{...bead,glow:1.5});
      }
      b.sph(.052,ivory,...p,{...bead,glow:1.4});
      b.sph(.044,gold,.082*Math.cos(a),.38+i*.19,.074*Math.sin(a),{...glow,...bead});
    }
  });
}
function cafe(b,k){
  const front='#213149',trim='#935247';
  b.box(2.93,2.82,1.62,front,0,-.08,0);
  b.box(2.979,.107,1.72,trim,0,.047,0,hard);
  for(const x of [-.9,0,.9]){
    b.box(.808,1.699,.091,trim,x,.157,.83,hard);
    b.box(.704,1.601,.031,front,x,.197,.881,hard);
    b.box(.613,1.089,.042,x===0?'#FFD892':'#E88649',x,.569,.909,{glow:x===0?1.09:.792});
    b.box(.047,1.168,.06,front,x,.521,.936);
    b.box(.67,.05,.06,front,x,1.251,.936);
    b.box(.752,.061,.17,'#C48660',x,.504,.943,hard);
  }
  b.box(3.12,.19,1.77,'#54516D',0,2.64,0);
  k.awning(b,0,.764,{w:3.119,y:2.334,d:1.076,c:'#B93A50',alt:'#E7BFA6',n:13});
  k.railing(b,0,.92,{w:2.937,h:.412,y:2.767});
  for(const x of [-.86,.86]){
    k.cafeTable(b,x,1.991,{lit:true});
    b.cyl(.075,.067,.112,coral,x+.196,.73,2.094,{n:10});
    b.tor(.05,.016,coral,x+.283,.78,2.094,{n:10,m:5});
    k.chair(b,x+.532,2.038,{ry:-1.25,c:'#D36C47'});
  }
  k.pool(b,0,1.125,2.109,'#FF9852',.375,.341);
}
const paris={
  ...winter,ground:'#765C89',rim:'#40325E',floor:'paving',
  people:[
    {top:'#D74591',f:1,style:'bob',pr:'glass',act:'toast',hat:false,scarf:ivory,age:'adult'},
    {f:0,beard:1,top:'#4997AA',act:'hug',scarf:'#F4B1AD',age:'adult'},
    {kid:1,top:'#F4B942',hat:'beanie',hatC:'#DA5057',act:'jump'}, {...elder,top:'#67468E',act:'clap'},
    {top:ivory,pr:'phone',act:'phone',reg:'af',fixed:[3.815,.864,-.727],always:1},
    {top:'#287A9D',act:'dance',reg:'mix',style:'curly',hat:false},
    {top:'#374AA4',pr:'glass',act:'toast',reg:'me',scarf:gold,hat:'beanie',hatC:ivory},
    {top:'#BB4C74',kid:1,act:'up',fixed:[2.681,.851,-.441]}
  ],
  build(b,k){
    k.slab(b,-3.69,4.7,-2.91,4.864,'#544F7B',.015,{water:false,floor:'paving'});
    for(const x of [-3.7,4.7]){
      k.slab(b,x-.092,x+.092,-2.8,4.864,'#AF8F92',.032);
      k.slab(b,x-.024,x+.024,-2.8,4.864,'#EABD76',.035);
    }
    b.on(arcX,arcZ,{s:arcScale},b=>{
      triumph(b);
      for(const side of [-1,1]){
        k.steps(b,2.26*side,1.149,{w:2.121,h:.423,d:.53,c:'#928098'});
        k.pool(b,2.26*side,1.322,2.064,side<0?'#6493FF':'#FF609B',.673,.929);
      }
    });
    b.on(towerX,towerZ,{s:towerScale},eiffel);
    b.on(-5.879,-1.917,{ry:.215,s:.863},b=>cafe(b,k));
    // The avenue recedes through the arch in a run of smaller lamp globes.
    for(const a of [-1,1]){
      for(let j=0;j<4;j++)b.on(arcX+a*(1.042-j*.167),-5.864-j*.628,{},b=>{
        const h=1.429-j*.237;
        b.cyl(.027,.047,h,ink,0,0,0,{n:6});
        b.sph(.114-j*.016,'#FFD595',0,h,0,{...bead,glow:1.267});
      });
      k.bush(b,arcX+a*2.186,-6.388,{w:1.996,c:'#30465C'});
    }
    for(const [x,z,s] of [[3.481,-3.561,.821],[-6.984,.232,.925],
      [5.569,-2.673,.802],[6.849,-.262,1.077]])winterTree(b,x,z,s);
    for(const a of [-1,1]){
      const x=.29+a*4.09;
      k.streetlamp(b,x,.031,{h:2.494});
      k.puddle(b,x,1.216,{w:1.348,d:1.32,c:'#493865',light:a<0?'#FFC277':'#EC90CB'});
      k.planter(b,6.934*a,4.116,{c:'#414364',flower:'#EF7998'});
      k.lantern(b,a*6.613,4.515,{s:1.107});
    }
    k.puddle(b,1.641,-.331,{w:2.144,d:.893,c:'#343366',light:'#EB8ED6'});
    k.puddle(b,-2.242,2.766,{w:1.326,d:.908,c:'#323362',light:'#A485EC'});
    k.puddle(b,3.713,3.526,{w:1.691,d:1.076,c:'#3A3866',light:'#DF7CBD'});
    k.bench(b,6.984,2.192,{ry:-pi/2,c:'#336059'});
    k.bicycle(b,-6.973,2.114,{ry:1.687,c:'#E55F72'});
    k.bush(b,5.833,.132,{w:1.393,c:'#225258'});
    k.house(b,6.508,-5.052,1.653,3.167,1.427,'#C69683','#535374','hip',{ry:-.215,door:ink});
    k.house(b,4.926,-5.764,1.412,2.134,1.219,'#796982','#443653','hip',{ry:.152,lit:.34});
    k.house(b,-6.859,-5.779,1.127,3.416,1.364,'#AE8F93','#423B60','hip',{ry:.189,lit:.34});
  },
  dyn(add,k){
    projections(add,k);
    const beam=add(b=>{
      b.cyl(.087,.012,2.456,ivory,1.165,.39,0,{rz:-1.248,mid:1,n:9,glow:1});
    },(m,{t})=>{
      anchor(m,k,towerX,5.45*towerScale,towerZ);
      m.rotation.y=t*.21;
    });
    const {position,color}=beam.children[0].geometry.attributes;
    const start=new k.THREE.Color('#FFE9AB'),end=new k.THREE.Color('#485887');
    for(let i=0;i<position.count;i++){
      const c=position.getX(i)<1?start:end;
      color.setXYZ(i,c.r,c.g,c.b);
    }
  }
};

function colosseum(b,k){
  const stone='#CA8557',rim='#F3BE82',shadow='#713D45';
  // The missing upper tiers expose the stepped end of the outer ring.
  const tiers=[2,2,2,2,3,3,4,4,4,4,4,4,4],n=tiers.length;
  for(let i=0;i<n;i++){
    const a=(i-(n-1)/2)*.223;
    b.at(4.87*Math.sin(a),0,3.26*Math.cos(a),{ry:Math.atan2(3.26*Math.sin(a),4.87*Math.cos(a))},b=>{
      const w=.223*Math.hypot(4.87*Math.cos(a),3.26*Math.sin(a))+.032;
      for(let j=0;j<tiers[i];j++){
        const h=1.59,y=j*h,r=w*.331;
        b.box(w+.048,.19,.94,rim,0,y-.06,0,hard);
        if(j===3){
          b.box(w,1.3,.68,stone,0,y+.12,0,hard);
          if(i%2===0){
            b.box(.337,.587,.124,shadow,0,y+.528,.341,hard);
            b.box(.267,.506,.052,'#252745',0,y+.569,.393,hard);
            b.box(.417,.072,.187,rim,0,y+.495,.359,hard);
          }else{
            b.box(.584,.817,.086,'#B67751',0,y+.312,.341,hard);
            b.tor(.17,.032,rim,0,y+.78,.391,{n:12,m:4});
          }
          b.box(.13,1.21,.18,rim,-w/2,y+.14,.37,hard);
          b.box(w+.05,.19,.88,rim,0,y+1.4,0,hard);
          for(const a of [-1,1])b.box(.146,.289,.246,rim,.227*a,y+1.196,.434,hard);
          b.box(.125,.169+.046*(i%3),.233,stone,0,y+1.543,.164,hard);
        }else{
          // The light comes from the floor of a second, smaller arcade.
          // Keep the high vaults dark, with a warm strip low on one jamb.
          const lit=(i+j*2)%5<2;
          const shell=[[-r,0],...arc(r,.896,10),[r,0]];
          b.ext(shell,.054,lit?'#95503E':'#30304F',0,y+.117,-.305);
          const recess=[[-r*.79,0],...arc(r*.79,.776,9),[r*.79,0]];
          const shape=new k.THREE.Shape(recess.map(p=>new k.THREE.Vector2(...p)));
          const g=new k.THREE.ShapeGeometry(shape);
          const pos=g.attributes.position;
          const tint=Array.from({length:pos.count},(_,v)=>1.096-.808*pos.getY(v));
          b.geo(g,lit?'#F89954':'#404A6F',0,y+.129,-.243,{tint,glow:lit?.94:.629});
          if(lit){
            b.box(r*1.41,.054,.181,'#FFB74E',0,y+.139,-.132,{glow:1.248});
            b.box(.048,.583,.047,'#FFAC51',-r*.76,y+.138,-.191,{glow:1.08});
          }
          for(const s of [-1,1])b.box(w/2-r,.91,.61,stone,s*(w/2+r)/2,y+.12,0,hard);
          arch(b,r,.54,w,.61,stone,0,y+1.01,0);
          b.tor(r+.047,.054,lit?'#FFCF82':rim,0,y+1.01,.31,{arc:pi,n:14,m:5});
          if(!j && i%3===0)k.pool(b,0,.54,1.635,'#FF9237',.49,.195);
          b.box(.105,.18,.12,rim,0,y+.95+r,.35);
          b.cyl(.064,.091,1.24,rim,-w/2,y+.15,.315,{n:8});
          for(const v of [.13,1.31])b.box(.225,.135,.22,rim,-w/2,y+v,.32,hard);
          b.box(w+.017,.13,.8,shadow,0,y+1.413,0,hard);
        }
      }
      const high=tiers[i]*1.59;
      b.box(w+.05,.13,.9,rim,0,high-.03,0,hard);
      if(tiers[i+1]>tiers[i]){
        for(let j=0;j<4;j++){
          b.box(w*(1-j*.21),.226,.62,stone,j*w*.105,high+.075+j*.226,0,hard);
          b.box(w*(1-j*.21),.045,.675,rim,j*w*.105,high+.29+j*.226,0,hard);
        }
      }
    });
  }
}
function umbrellaPine(b,x,z,s){
  b.on(x,z,{s},b=>{
    b.cyl(.089,.145,2.74,wood,0,0,0);
    for(let i=0;i<7;i++){
      const a=i*2.4,dx=.81*Math.sin(a),dz=.63*Math.cos(a),h=2.98+.11*Math.sin(i*17);
      b.rod([0,1.97,0],[dx,h,dz],.052,wood);
      b.sph(.68,i%3?'#367452':'#4B8C61',dx,h,dz,{sy:.53,n:10,m:6});
    }
    b.sph(.97,'#427F58',0,3.29,0,{sy:.49,n:12,m:8});
  });
}
function supper(b){
  for(const x of [-1.728,1.728]){
    for(const z of [-.411,.411])b.box(.149,.768,.149,wood,x,0,z,{bevel:.022});
    b.box(.15,.128,.967,wood,x,.119,0,hard);
  }
  b.box(3.616,.113,.135,'#774030',0,.213,0,hard);
  b.box(4.13,.11,1.13,wood,0,.7,0);
  b.box(4.19,.25,1.17,ivory,0,.58,0,hard);
  for(const y of [.611,.658])b.box(4.208,.026,1.194,'#B1322D',0,y,0,hard);
  for(let j=-5;j<=5;j++)b.box(.145,.26,1.184,coral,j*.37,.59,0,hard);
  for(const x of [-1.41,1.42]){
    b.dome(.424,'#3F8278',x,1.086,0,{rx:pi,sy:.58});
    b.cyl(.4,.4,.037,'#994C2D',x,1.056,0);
    for(let i=0;i<34;i++){
      const r=.059*Math.sqrt(i);
      b.sph(.054,i%3?'#CF853C':'#8F6235',x+r*Math.cos(i*2.4),1.09+.06*(1-r/.36),r*Math.sin(i*2.4),{n:6,m:4,sy:.71});
    }
    b.tor(.414,.034,ivory,x,1.085,0,{rx:pi/2,n:18,m:5});
  }
  b.cyl(.47,.38,.085,ivory,0,.853,0,{sx:1.91});
  b.cap(.179,.39,'#B34D36',-.25,1.108,0,{rz:pi/2});
  for(let i=0;i<5;i++)b.tor(.18,.013,'#CD7746',-.429+i*.088,1.108,0,{ry:pi/2,n:11,m:4});
  for(let i=0;i<4;i++){
    b.at(.144+i*.132,1.096,.051*i,{ry:-.353-i*.103,rz:1.364},b=>{
      b.cyl(.181,.181,.113,'#9F3F25',0,0,0,{mid:1});
      b.cyl(.157,.157,.119,'#F9785B',0,0,0,{mid:1});
      for(let j=0;j<7;j++)b.sph(.017,ivory,.097*Math.sin(j),-.061,.097*Math.cos(j),{n:5,m:3,sy:.45});
    });
  }
  for(const x of [-.857,.857]){
    b.cyl(.071,.077,.37,ivory,x,.85,.25);
    b.sph(.058,gold,x,1.29,.25,{sy:1.65,glow:1.5});
  }
}
function vespa(b){
  const mint='#5DD3BA';
  for(const x of [-.62,.65]){
    b.tor(.21,.068,ink,x,.273,0,{n:18,m:7});
    b.cyl(.151,.151,.16,ivory,x,.273,0,{mid:1,rx:pi/2});
    b.sph(.069,'#9EBABE',x,.273,.075,bead);
  }
  b.sph(.415,mint,-.56,.551,0,{sy:.61,sz:.65});
  b.box(1.13,.12,.43,mint,-.04,.36,0);
  b.box(.72,.136,.48,wood,-.45,.781,0);
  b.tube([[.12,.42,0],[.42,.51,0],[.495,1.19,0]],.104,mint);
  b.box(.13,.74,.5,mint,.476,.442,0,{rz:-.18});
  b.dome(.316,mint,.66,.29,0,{sy:.78,sz:.61});
  b.sph(.144,mint,.552,1.294,0);
  b.sph(.113,ivory,.642,1.294,0,glow);
  b.rod([.5,1.28,-.35],[.5,1.28,.35],.031,ink);
  // A bundled-up rider with a cream helmet
  b.cap(.216,.32,coral,-.24,1.201,0,{rz:-.23});
  for(const z of [-.16,.16]){
    b.tube([[-.34,.916,z],[.092,.843,z],[.031,.54,z]],.092,ink,{seg:8});
    b.rod([-.16,1.385,z],[.468,1.276,z*1.65],.073,coral);
    b.sph(.088,ink,.47,1.277,z*1.65,bead);
  }
  b.sph(.232,'#DB9D76',-.086,1.725,0);
  b.sph(.219,'#48333A',-.171,1.742,0);
  b.dome(.27,ivory,-.137,1.771,0,{sy:1.03,n:12});
  b.sph(.089,ivory,-.205,1.745,.179,{...bead,sz:.59});
  b.sph(.042,ink,.039,1.733,.196,bead);
  b.box(.26,.053,.4,ivory,.068,1.834,0);
  b.sph(.045,'#EF9D73',.133,1.666,.013,bead);
  b.tor(.156,.063,gold,-.15,1.52,0,{rx:pi/2,n:12});
  b.box(.57,.118,.053,gold,-.47,1.535,0,{rz:.16});
}
const rome={
  ...winter,ground:'#A97D58',rim:'#773942',floor:'sandstone',
  people:[
    {top:'#C5382F',pr:'bowl',pre:'eat',act:'eat',f:0,beard:1,scarf:'#FFC35A',hat:false},
    {top:'#288275',pr:'bowl',pre:'eat',act:'eat',reg:'mix',style:'bob',scarf:ivory,hat:false},
    {kid:1,top:'#F2AC36',act:'eat',hat:'beanie',hatC:'#375697',pr:'bowl'},
    {...elder,top:'#367262',pr:'glass',act:'toast',fixed:[-4.81,1.47,.782]},
    {top:'#913356',pr:'glass',act:'toast',reg:'af',fixed:[4.72,2.1,-.563]},
    {top:ivory,pr:'bowl',act:'eat',style:'long',f:1,age:'teen',hat:'beanie',hatC:coral},
    {kid:1,top:'#37639C',act:'cheer',fixed:[3.67,1.198,-.487]},
    {top:'#DB6B40',reg:'me',act:'clap',fixed:[-3.48,.873,-.672]}
  ],
  build(b,k){
    street(b,k,-1.69,1.28,'#665466');
    b.on(.564,-6.32,{s:.847,ry:-.04},b=>colosseum(b,k));
    for(const [x,z,w,h,c,ry] of [
      [-6.65,-5.7,1.551,2.867,'#AE6857',.14],[-4.963,-6.014,1.54,3.126,'#CB8255',.11],
      [-3.595,-6.33,1.038,1.866,'#CA886F',-.12],[6.701,-5.87,1.38,2.63,'#B06B61',-.046]
    ])k.house(b,x,z,w,h,1.34,c,'#753E3D','flat',{ry,door:wood,lit:.34});
    umbrellaPine(b,-5.871,-3.62,1.247);
    umbrellaPine(b,-3.926,-3.563,.81);
    umbrellaPine(b,6.192,-3.76,1.13);
    for(const [x,z,w] of [[-6.46,-2.678,1.58],[-4.95,-2.896,1.462],[-3.73,-2.643,1.064],
      [5.733,-2.787,1.529],[6.945,-2.641,1.047]])k.bush(b,x,z,{w,c:'#406952'});
    b.on(-1.806,-.268,{ry:.064},b=>{
      supper(b);
      for(const a of [-1,1]){
        k.pool(b,.857*a,.377,1.844,'#FF9B42',.56,.711);
        b.box(.094,.046,1.204,'#A34439',1.936*a,.632,0,hard);
      }
      k.footprint(b,0,0,4.118,1.111);
    });
    k.chair(b,.784,-.178,{ry:-.622,c:'#327569'});
    k.bush(b,3.316,-.627,{w:1.607,c:'#485E4C'});
    k.railing(b,3.59,-.378,{w:3.202,h:.521,c:'#4C423E'});
    k.chair(b,-4.41,-.176,{ry:.667,c:'#327569'});
    for(const x of [-5.059,1.42])k.streetlamp(b,x,-.337,{h:2.624,rz:x/k.R});
    k.bulbs(b,-5.059,1.42,2.49,-.337,16,.545,[gold,'#FF9761',ivory]);
    for(const a of [-1,1]){
      const x=a*6.112;
      k.slab(b,x-.143,x+.143,-.93,4.881,'#713C43',.012);
      k.slab(b,x-.063,x+.063,-.93,4.881,'#E7B280',.018);
      k.planter(b,6.893*a,3.834,{flower:'#F68061',leaf:'#385645'});
      k.lantern(b,6.683*a,4.367,{s:1.12});
    }
    k.bench(b,6.991,2.114,{ry:-pi/2,c:'#466F54'});
    k.barrel(b,-6.979,1.727);
    k.crate(b,-6.91,2.508,{ry:.193});
    k.tree(b,6.572,-.105,1.136,'#395F49','#F7903F');
    k.planter(b,5.25,.134,{flower:'#F66C4F'});
    k.bicycle(b,-6.165,.03,{ry:.179,c:'#81C79B'});
    k.puddle(b,1.636,.617,{w:1.136,d:.768,c:'#5F4655'});
  },
  dyn(add,k){
    crossing(add,k,-1.69,1.37,7.035,b=>b.at(0,0,0,{s:.863},vespa),.961,.026);
    steam(add,k,-.376,1.119,-.358);
  }
};

// The same pastries are on the trays, hanging above the awning and in hands.
// Berliner have a pale frying line and a bead of jam. Oliebollen are rounder,
// irregular and dusted on top, with a few raisins peeking through.
function fritter(b,dutch){
  const c=dutch?'#B35827':'#E88633';
  b.sph(.172,c,0,0,0,{n:12,m:7,sy:dutch?1:.86});
  if(dutch){
    for(const [x,y,z] of [[-.084,.019,.132],[.061,-.053,.146],[.138,.061,.061]])
      b.sph(.024,'#613440',x,y,z,{n:6,m:4});
    b.sph(.075,c,-.073,-.044,.071,bead);
    b.sph(.139,ivory,.011,.106,.009,{...bead,sy:.58});
  }else{
    b.cyl(.17,.17,.039,'#FFCF74',0,-.02,0,{n:12});
    b.sph(.056,'#B11039',.041,.014,.154,bead);
    b.sph(.019,'#FF8091',.02,.038,.193,{n:6,m:3});
    b.sph(.146,ivory,0,.094,0,{n:10,m:5,sy:.44});
    b.sph(.049,'#D51E40',0,.156,0,{...bead,sy:.45});
  }
}
function pastryStand(b,k,dutch){
  const c=dutch?'#067989':'#BE263E',frame=dutch?'#285069':'#6C343A';
  k.stall(b,0,0,{w:2.68,d:1.021,h:2.38,c,frame,n:11,lit:false});
  b.box(2.49,.97,.083,frame,0,.9,-.395,hard);
  b.box(2.32,.391,.038,'#FFB354',0,1.377,-.34,{glow:.94});
  for(let i=-4;i<=4;i++)b.box(.035,.436,.059,frame,i*.257,1.354,-.306,hard);
  for(const a of [-1,1]){
    const x=a*.588;
    b.box(1.126,.074,.802,ivory,x,.906,.139,{bevel:.025});
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)
      b.at(x+i*.354,dutch?1.145:1.124,.311-j*.345,{ry:.19*i},b=>fritter(b,dutch));
    k.lantern(b,a*1.229,.438,{s:.814,y:1.496,pool:false});
    b.rod([a*1.23,1.803,.438],[a*1.23,2.139,.438],.013,ink);
  }
  b.box(2.748,.054,.084,gold,0,.709,.527,{glow:1.04});
  b.box(2.767,.117,.086,c,0,.088,.529,hard);
  b.cyl(.212,.341,.14,frame,0,2.302,-.039,{n:10});
  b.at(0,2.717,-.039,{s:2.34},b=>fritter(b,dutch));
  k.pool(b,0,.491,2.43,'#FF9038',.54,.376);
  k.pool(b,-.12,.474,1.715,'#FFB144',.397,1.49);
  k.footprint(b,0,0,2.66,1.06);
}
function quadriga(b){
  const verdigris='#459C8F',light='#A2D8BA';
  b.box(2.38,.2,1.04,verdigris,0,0,0);
  for(const x of [-.93,-.33,.33,.93]){
    b.at(x,.13,.24,{ry:x*.51},b=>{
      b.sph(.264,verdigris,0,.473,0,{sz:1.91,n:10,m:7});
      b.cap(.143,.24,verdigris,0,.763,.303,{rx:.47});
      b.sph(.157,light,0,.989,.523,{sz:1.49,rx:.24});
      b.sph(.103,verdigris,0,.9,.704,bead);
      for(const a of [-1,1]){
        b.cone(.046,.154,light,a*.089,1.068,.469,{n:6});
        b.rod([a*.136,.464,-.215],[a*.18,.05,-.3],.056,verdigris);
        b.rod([a*.117,.481,.265],[a*.13,.09,a>0?.46:.25],.056,verdigris);
      }
      b.rod([0,.585,-.08],[0,1.042,.369],.067,light);
    });
  }
  for(const a of [-1,1]){
    b.tor(.245,.044,light,a*.31,.363,-.41,{ry:pi/2,n:11,m:4});
    b.rod([a*.379,1.199,-.142],[a*1.17,.837,.69],.023,light);
  }
  b.cyl(.144,.312,.8,light,0,.44,-.36);
  b.sph(.171,verdigris,0,1.386,-.36);
  for(const side of [-1,1]){
    b.ext([[0,0],[.03,.59],[.83,.953],[.62,.524],[.26,.105]],.103,light,0,.755,-.42,{ry:side<0?pi:0});
    b.rod([0,1.155,-.34],[side*.381,1.21,-.14],.063,verdigris);
  }
  b.cyl(.031,.035,1.4,verdigris,.34,.68,-.139,{n:6});
  b.tor(.179,.042,gold,.34,1.91,-.138,{n:16,m:6});
  b.ext([[-.345,.13],[0,0],[.345,.13],[.18,-.07],[0,-.139],[-.18,-.07]],.08,verdigris,.34,2.155,-.139);
}
function brandenburg(b,k){
  const stone='#E5BE8A',cream='#FFE3AE';
  for(const side of [-1,1]){
    const x=side*4.418;
    b.box(1.91,2.46,1.62,stone,x,-.13,-.32);
    b.box(2.05,.184,1.98,cream,x,2.27,-.32);
    b.ext([[-1.11,0],[0,.48],[1.11,0]],1.98,'#649789',x,2.447,-.32);
    for(let i=-1;i<=1;i++)k.archWindow(b,x+i*.558,.508,{y:.57,w:.306,h:1.223,c:cream,lit:i===0});
    b.box(1.96,.21,1.79,'#AD7755',x,0,-.32,hard);
  }
  b.box(7.54,.21,2.48,stone,0,-.097,0);
  for(const x of [-3.21,-2.015,-.81,.81,2.015,3.21]){
    for(const z of [-.77,.77]){
      b.box(.67,.219,.71,cream,x,.095,z,hard);
      b.cyl(.26,.32,.163,stone,x,.298,z);
      b.cyl(.213,.264,3.196,cream,x,.427,z,{n:16});
      for(let j=0;j<10;j++){
        const a=j*pi/5;
        b.rod([x+.251*Math.sin(a),.455,z+.251*Math.cos(a)],[x+.207*Math.sin(a),3.566,z+.207*Math.cos(a)],.023,stone);
      }
      b.cyl(.326,.218,.173,stone,x,3.615,z);
      b.box(.72,.18,.72,cream,x,3.771,z,hard);
    }
    b.box(.26,3.67,1.41,'#AB6847',x,.115,0,hard);
    b.box(.51,.054,.211,'#FFDF79',x,.128,1.198,{glow:1.33});
    k.pool(b,x,1.11,1.72,'#FFA02F',.64,.719);
  }
  b.box(7.46,.234,2.46,stone,0,3.934,0,hard);
  b.box(7.65,.129,2.59,cream,0,4.163,0);
  b.box(7.46,.398,2.41,'#BB8964',0,4.29,0);
  for(let i=-9;i<=9;i++)b.box(.195,.396,.095,cream,i*.39,4.29,1.22);
  b.box(7.83,.151,2.74,cream,0,4.67,0);
  b.box(7.51,.213,2.46,'#B18B68',0,4.81,0);
  b.box(7.65,.098,2.51,cream,0,5.02,0);
  b.box(3.21,.35,1.84,stone,0,5.102,0);
  for(const a of [-1,1])for(let i=0;i<4;i++){
    const x=(1.845+i*.462)*a;
    b.box(.288,.174,.041,'#C19469',x,4.841,1.232,hard);
    b.box(.216,.084,.026,'#EBC18F',x,4.883,1.255,hard);
  }
  b.box(3.38,.085,1.91,cream,0,5.445,0);
  b.box(7.526,.067,.086,'#FFE087',0,4.157,1.289,{glow:1.03});
  for(let j=-4;j<=4;j++)b.box(.243,.204,.043,'#C49369',j*.342,5.165,.929,hard);
  b.at(0,5.52,0,{},quadriga);
}
function tvTower(b){
  b.cyl(.13,.305,4.98,'#B6BBC7',0,0,0,{n:16});
  b.sph(.68,'#BCCAD8',0,5.11,0,{shiny:1,n:20,m:14});
  for(let i=-2;i<=2;i++){
    const r=Math.sqrt(.696**2-(i*.135)**2);
    b.cyl(r,r,.073,i%2?'#3B4D6A':gold,0,5.08+i*.135,0,{n:24,glow:i%2?0:1.25});
  }
  b.cyl(.154,.294,.73,'#ACAFC3',0,5.61,0);
  for(let i=0;i<8;i++)b.cyl(.093-i*.008,.1-i*.008,.224,i%2?ivory:coral,0,6.31+i*.22,0,{n:8});
  b.sph(.072,'#FD5946',0,8.107,0,{...bead,glow:1.8});
}
function doubleDecker(b){
  const yellow='#FFB624';
  b.box(3.93,1.984,1.04,yellow,0,.19,0,{seg:1,bevel:.123});
  b.box(3.734,.084,1.082,ink,0,.192,0,hard);
  for(const x of [-1.247,-.767,1.253]){
    b.cyl(.23,.23,1.12,ink,x,.234,0,{mid:1,rx:pi/2});
    b.cyl(.112,.112,1.14,'#B7BED0',x,.234,0,{mid:1,rx:pi/2});
  }
  for(const y of [.65,1.461]){
    b.box(3.935,.573,1.067,ink,0,y,0);
    for(let j=-4;j<=4;j++)b.box(.352,.46,1.082,j%3?'#FFE3A0':'#B9D2EA',j*.424,y+.058,0,{glow:1.02});
    b.box(.076,.48,.89,'#668BA3',1.936,y+.047,0);
    for(const i of [-4,-2,0,1,3]){
      const h=i===1?.176:i===-2?.224:.269;
      b.sph(.105,i%2?'#71463D':'#3A3757',i*.424,y+h,.539,bead);
      b.sph(.129,i%3?'#48405C':'#AD5454',i*.424,y+h-.108,.541,{...bead,sy:.58});
      if(i===-4||i===1)b.sph(.111,'#373250',i*.424,y+h+.056,.532,{...bead,sy:.717});
    }
  }
  for(const x of [.211,1.697]){
    b.box(.42,.996,.053,ink,x,.217,.554);
    for(const s of [-1,1])b.box(.15,.795,.039,'#7494AC',x+s*.093,.37,.584);
  }
  b.sph(.097,gold,1.953,.489,.38,glow);
  b.sph(.071,coral,-1.96,.6,.456,glow);
  b.box(1.07,.121,.81,'#D0CBBE',-.92,2.173,0);
}
const berlin={
  ...winter,ground:'#526783',rim:'#293558',floor:'paving',
  people:[
    {top:'#FBAB2D',hat:'beanie',hatC:ink,scarf:'#CD3342',outfit:'puffer',pr:'doughnut',pre:'eat',act:'eat'},
    {top:'#AB1D49',f:0,beard:1,style:'curly',age:'adult',hat:false,glasses:0,scarf:ivory,pr:'doughnut',pre:'eat',act:'eat'},
    {kid:1,top:'#F26A37',hat:'party',hatC:gold,act:'jump',fixed:[-4.68,1.222,.77]},
    {...elder,top:teal,act:'wave',fixed:[5.07,1.64,-.577]},
    {reg:'me',top:ivory,act:'dance',style:'long',f:1,hat:false,fixed:[4.11,1.03,-.33]},
    {top:'#E65449',reg:'af',act:'dance',style:'curly',hat:false,fixed:[-3.407,.82,-.489]},
    {top:'#357AAA',pr:'doughnut',reg:'mix',act:'eat',hat:'beanie',hatC:gold},
    {kid:1,top:'#70BDAE',hat:'beanie',hatC:coral,pr:'doughnut',act:'eat',pre:'eat'},
    {top:'#824877',pr:'tray',act:'carry',pre:'carry',fixed:[-5.944,.933,.56]}
  ],
  build(b,k){
    b.on(1.371,-4.74,{s:.847,ry:-.074},b=>brandenburg(b,k));
    b.on(-4.279,-6.398,{s:.73},tvTower);
    for(const [x,z,w,h,col,ry] of [
      [-6.61,-4.89,1.438,3.53,'#64688A',.15],[-5.37,-5.7,1.009,2.61,'#926E70',-.07],
      [-3.61,-6.45,.78,1.92,'#415272',.13],[6.88,-6.54,1.064,3.15,'#566E93',-.17]
    ])k.house(b,x,z,w,h,1.297,col,'#363B59','flat',{ry,lit:.34,door:ink});
    // Linden trees behind the openings keep the base of the columns readable.
    for(const [x,w] of [[-1.602,1.067],[-.374,1.409],[2.671,1.266],[3.874,1.141]])
      k.bush(b,x,-6.722,{w,c:'#31575A'});
    street(b,k,-1.936,1.48,'#384960');
    for(let i=-7;i<=7;i++)k.slab(b,i-.284,i+.284,-1.842,-1.782,'#C4BCA7',.047);
    for(const a of [-1,1]){
      k.slab(b,-7.5,7.5,-1.961+a*.411,-1.93+a*.411,'#222F46',.03,{water:false});
      k.streetlamp(b,a*2.757,-.193,{style:'globe',h:2.56});
      k.puddle(b,a*2.694,.394,{w:1.483,d:.95,c:'#2A3F60'});
    }
    b.on(-4.921,-.36,{ry:.103},b=>pastryStand(b,k,false));
    k.crate(b,-6.693,-.18,{w:.539,ry:-.177});
    k.spruce(b,6.192,-.12,1.35,0,1);
    k.spruce(b,5.028,-.198,.843);
    k.bush(b,6.949,.512,{w:.867});
    k.bush(b,5.663,.323,{w:.76,c:'#326357'});
    k.railing(b,4.107,-.64,{w:2.285,h:.638});
    k.bench(b,6.972,2.441,{ry:-pi/2,c:'#CE6746'});
    k.bicycle(b,-6.916,2.09,{ry:1.332,c:'#F5BB3F'});
    gutters(b,k,'#8796A7');
    for(const a of [-1,1]){
      const x=1.369+a*1.311;
      k.slab(b,x-.023,x+.023,-.914,4.846,'#B5905C',.011);
      for(let i=0;i<5;i++)k.slab(b,x-.135,x+.135,i+.262,i+.384,'#BEA677',.015);
    }
    k.puddle(b,-4.76,3.167,{w:1.618,d:1.169});
    for(const a of [-1,1]){
      k.bush(b,a*6.958,4.191,{w:.94});
      k.lantern(b,a*6.414,4.359,{s:1.047});
    }
  },
  dyn(add,k){
    crossing(add,k,-1.936,.853,6.21,b=>b.at(0,0,0,{s:.74},doubleDecker),1.497,.016);
  }
};

const millX=3.487,millZ=-5.463,millScale=.834;
function windmill(b){
  b.cyl(.9,1.44,4.27,'#995039',0,0,0,{n:10});
  b.cyl(1.405,1.48,.46,'#714045',0,-.064,0,{n:10});
  b.cyl(1.47,1.47,.089,'#EBC3A0',0,.365,0,{n:10});
  for(const y of [.37,1.33,2.31,3.74]){
    const r=1.44-y*.125;
    b.cyl(r+.03,r+.039,.094,'#824B37',0,y,0,{n:10});
  }
  b.cyl(1.02,.92,.72,'#246462',0,4.23,0,{n:10});
  for(let i=0;i<10;i++)b.at(0,0,0,{ry:i*pi/5+pi/10},b=>{
    b.rod([0,2.205,1.126],[0,4.207,.887],.047,'#C58059');
    b.sph(.058,gold,0,2.143,1.514,{...bead,glow:1.492});
  });
  b.cyl(1.51,1.48,.13,wood,0,2.09,0,{n:16});
  b.tor(1.455,.046,ivory,0,2.777,0,{rx:pi/2,n:16,m:5});
  for(let i=0;i<16;i++){
    const a=pi*i/8,dx=Math.sin(a),dz=Math.cos(a);
    b.rod([1.45*dx,2.14,1.45*dz],[1.45*dx,2.79,1.45*dz],.031,ivory);
    b.rod([1.23*dx,1.496,1.23*dz],[1.46*dx,2.1,1.46*dz],.052,wood);
  }
  b.dome(1.138,'#2C4A4E',0,4.88,0,{sy:.754});
  b.sph(.123,gold,0,5.81,0,{...bead,glow:1.12});
  for(let i=-1;i<=1;i++)b.at(0,0,0,{ry:i*pi*.4},b=>{
    windowPane(b,0,2.973,1.023,.374,.563,true);
    windowPane(b,0,.546,1.315,.396,.556,true);
  });
  b.cyl(.164,.221,.866,wood,0,4.607,1.287,{rx:pi/2,mid:1});
}
function sails(b){
  for(let i=0;i<4;i++)b.at(0,0,0,{rz:pi*i/2},b=>{
    b.box(.104,2.191,.12,wood,0,0,0);
    b.box(.322,1.555,.055,'#FFE8C5',.203,.614,0);
    b.box(.323,.201,.058,'#CC563D',.203,1.965,0,hard);
    b.box(.054,1.607,.081,wood,.424,.601,0);
    for(let j=0;j<7;j++)b.box(.43,.043,.1,wood,.235,.619+j*.256,0);
  });
  b.cyl(.195,.233,.25,'#B8443F',0,0,.028,{rx:pi/2,mid:1});
  b.sph(.079,gold,0,0,.154,glow);
}
function canalBridge(b){
  const brick='#994745';
  // Wide elliptical arch, with a second curve for the gently humped deck.
  const at=x=>2.06-.064*x*x;
  const edge=Array.from({length:27},(_,i)=>{const x=3.25-i*.25;return [x,at(x)]});
  const opening=arc(2.13,.053,28).map(([x,y])=>[x,y*.735]);
  b.ext([[-3.25,-.13],[-2.13,-.13],...opening,[2.13,-.13],[3.25,-.13],...edge],.89,brick,0,0,0);
  b.tube(opening.map(([x,y])=>[x,y+.094,.47]),.121,'#E3B384',{seg:30});
  for(const [x,y] of opening)b.sph(.059,gold,x,y+.08,.596,{...bead,glow:1.699});
  for(let i=0;i<26;i++){
    const [x,y]=edge[i];
    b.box(.232,.111,.044,i%3?'#B8664C':'#CB8165',x-.115,y-.212,.449,{rz:Math.atan(-.128*x),hard:1});
  }
  for(const z of [-.398,.398]){
    b.tube(edge.map(([x,y])=>[x,y,z]),.098,'#909BB0',{wet:true,seg:26});
    b.tube(edge.map(([x,y])=>[x,y+.067,z+.056]),.017,'#9AD6D5',{glow:.812,seg:26});
    b.tube(edge.map(([x,y])=>[x,y+.546,z]),.04,ink);
    for(const [x,y] of edge)b.cyl(.021,.021,.542,ink,x,y,z,{n:5});
  }
  for(const x of [-2.94,2.94]){
    b.box(.361,.54,.974,'#B56951',x,at(x),0);
    b.box(.456,.089,1.026,'#AAA2A1',x,at(x)+.477,0,{wet:true,bevel:.018});
    b.cyl(.051,.069,.881,ink,x,at(x)+.51,0);
    b.sph(.158,gold,x,at(x)+1.4,0,{...glow,sy:1.25});
    b.cone(.218,.173,ink,x,at(x)+1.56,0);
  }
}
function canalBoat(b){
  b.ext([[-1.719,.432],[-1.373,.017],[1.093,.017],[1.54,.184],[1.794,.492]],.71,'#16455D',0,0,0);
  b.box(3.36,.096,.76,coral,0,.414,0);
  b.box(2.58,.385,.672,ivory,-.056,.51,0);
  for(let i=-3;i<=3;i++)b.box(.295,.26,.701,i%2?gold:'#FCAF56',i*.35-.065,.567,0,glow);
  b.box(2.778,.075,.763,'#68A6AB',-.05,.89,0);
  for(const a of [-1,1])b.sph(.637,'#92D4E3',-1.11,.018,a*.398,{sx:1.139,sy:.013,sz:.096,n:9,m:4,wet:true});
  for(const x of [-1.29,1.29])b.tor(.137,.042,ivory,x,.347,.421,{n:14,m:5});
}
const amsterdam={
  ...winter,ground:'#40727A',rim:'#163F51',floor:'setts',
  people:[
    {top:'#EB6723',style:'sweep',age:'adult',hat:false,scarf:'#006673',pr:'doughnut',pre:'eat',act:'eat',dots:ivory},
    {top:'#1A9991',reg:'mix',pr:'doughnut',act:'eat',f:1,style:'braids',dots:ivory,hat:false,scarf:gold},
    {kid:1,top:'#E44642',hat:'beanie',hatC:'#4263A7',act:'eat',pr:'doughnut',dots:ivory},
    {...elder,top:'#B54D77',pr:'cup',act:'toast',fixed:[-4.68,1.16,.65]},
    {top:'#473D76',pr:'spark',act:'spark',reg:'af',fixed:[4.666,1.96,-.667]},
    {f:0,beard:1,top:'#2C497A',act:'eat',dots:ivory,pr:'doughnut'},
    {top:'#3988AC',pr:'bag',act:'wave',reg:'me',fixed:[-3.55,1.714,-.463]},
    {kid:1,top:'#EEAD48',act:'wave',fixed:[3.686,.986,-.366]}
  ],
  build(b,k){
    waterfront(b,k,true);
    k.house(b,7.043,-4.809,.737,2.235,1.127,'#344768','#6F4244','step',{ry:-.155,lit:.333});
    b.on(millX,millZ,{s:millScale},b=>{
      windmill(b);
      k.pool(b,0,1.398,1.878,'#FFB451',.572,1.776);
    });
    b.on(-1.04,-2.83,{},b=>{
      canalBridge(b);
      k.bicycle(b,.896,0,{y:2.008,ry:-.06,rz:-.113,c:'#F1AB49',s:.764});
      for(const a of [-1,1])k.pool(b,a*2.94,.398,1.25,'#FFB844',.42,2.35);
    });
    for(const side of [-1,1])b.on(-1.04+side*3.23,-3.62,{},b=>{
      for(let i=0;i<6;i++)b.box(.91,1.3-.198*i,.317,'#AB654D',side*.17*i,0,.448-.176*i,hard);
    });
    b.on(-5.141,-.292,{ry:.094},b=>pastryStand(b,k,true));
    k.crate(b,-6.848,-.047,{w:.58,ry:.22});
    k.railing(b,4.801,-.691,{w:4.491,h:.644,y:.13});
    k.bicycle(b,5.947,.035,{ry:-.2,c:coral});
    k.bicycle(b,4.104,-.185,{ry:.189,c:'#EABE50'});
    k.streetlamp(b,2.77,-.064,{style:'swan',h:2.533});
    k.streetlamp(b,6.913,.12,{h:2.145});
    k.puddle(b,2.865,1.231,{w:1.96,d:1.39,c:'#264361'});
    k.puddle(b,-4.58,2.885,{w:1.738,d:1.06,c:'#264361'});
    k.puddle(b,-1.892,.317,{w:1.133,d:.713});
    k.puddle(b,4.754,3.687,{w:1.51,d:.949,c:'#264361',light:'#9AD1D4'});
    gutters(b,k,'#A2927C');
    k.bench(b,-6.955,2.62,{ry:pi/2,w:1.862,c:'#1D5660'});
    k.bicycle(b,6.994,2.384,{ry:1.404,c:'#97DED1'});
    for(const a of [-1,1]){
      k.planter(b,6.913*a,4.195,{flower:'#FFC089',c:'#2E465A'});
      k.lantern(b,6.465*a,4.368,{s:1.22});
    }
  },
  dyn(add,k){
    add(sails,(m,{t})=>{
      anchor(m,k,millX,4.607*millScale,millZ+1.689*millScale);
      m.scale.setScalar(millScale);
      m.rotation.z=t*.383-.31;
    });
    crossing(add,k,-1.548,.553,8.61,b=>b.at(0,0,0,{s:.84},canalBoat),1.545,.016);
    steam(add,k,-5.668,1.313,-.014);
  }
};

export default {helsinki,madrid,copenhagen,paris,rome,berlin,amsterdam};
