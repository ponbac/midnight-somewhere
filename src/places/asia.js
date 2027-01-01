const ink='#152445', cream='#FFF2D8', gold='#FFD27A', coral='#FF796B', mint='#7FD1C7', pink='#F2A7C3';
const pi=Math.PI, sides=[-1,1], lit={glow:1.25}, small={n:8,m:5}, bulb={...small,...lit};
const festive=[gold,coral,mint,pink,'#84BDFF'];

// Match b.on for moving parts attached to a static beam, cart or stage.
function anchor(k,x,z,dx,dy,dz=0){
  const a=-x/k.R;
  return new k.THREE.Vector3(x+dx*Math.cos(a)-dy*Math.sin(a),k.arcY(x)+dx*Math.sin(a)+dy*Math.cos(a),z+dz);
}

// The vertical poles meet the ends of the string even on the curved ground.
function lights(b,k,l,r,y,z,n,sag,colors){
  for(const x of [l,r])b.on(x,z,{rz:x/k.R},b=>{
    b.cyl(.043,.061,y,ink,0,0,0,{n:8});
    b.sph(.085,gold,0,y,0,bulb);
  });
  k.bulbs(b,l,r,y,z,n,sag,colors);
}

// Blocks are spaced by their actual widths. Break the roof line with lift
// overruns, parapets and plant, and let a few offices burn the midnight oil.
function city(b,k,blocks){
  const r=k.rng(914);
  blocks.forEach(([x,h,w=1.35,z=-5.85],i)=>b.on(x,z,{ry:(i%3-1)*.14},b=>{
    const c=['#4E5884','#426580','#715883','#46527B'][i%4];
    const d=.87+.31*(i%3), front=d/2;
    b.box(w,h,d,c,0,0,0).box(w+.08,.08,d+.08,'#283C5D',0,h-.06,0);
    b.box(w*.49,.13+i%3*.081,d*.59,c,-w*.16,h,.03);
    if(i%3===0)b.cyl(.017,.027,.48,ink,-w*.28,h,0,{n:5}).sph(.045,coral,-w*.28,h+.48,0,bulb);
    const n=Math.max(2,Math.floor(w/.32));
    for(let y=.32;y<h-.25;y+=.42){
      b.box(w-.13,.202,.03,'#293E64',0,y,front);
      let on=false;
      for(let j=0;j<n;j++){
        if(j%2===0||r()>.6)on=r()<.44;
        if(on)b.box(w/n*.57,.135,.026,r()<.61?'#FFBF78':'#93CAFF',(j+.5-n/2)*w/n,y+.035,front+.022,{glow:.78,noPool:true});
      }
    }
    if(i%2)b.box(w+.02,.035,d+.024,i%3?mint:pink,0,h-.11,0,{glow:.72});
  }));
}

function street(b,k,z){
  k.slab(b,-7.5,7.5,z-.94,z+.94,'#364769',.035,{water:false});
  k.slab(b,-7.5,7.5,z+.94,z+1.079,'#A29189',.062,{water:false});
  for(const d of sides)k.slab(b,-7.5,7.5,z+d*.89-.04,z+d*.89+.04,'#E6C894',.047);
  for(let i=-5;i<=5;i++)k.slab(b,i*1.35-.34,i*1.35+.34,z-.51,z-.46,'#9FAACA',.045);
}

// Keep each vehicle within the cut edges of its diorama.
function crossing(k,z,speed,start,halfWidth,water=false){
  return (m,{t})=>{
    const x=(t*speed+start)%18-9;
    const scale=Math.min(1,Math.max(0,(7.5-Math.abs(x))/halfWidth));
    m.visible=scale>0;
    // The runner tracks the group for contact shadows and applies the
    // final edge fade. Only the extra width of long vehicles tapers here.
    m.position.set(x,k.arcY(x)+(water? .075+.017*Math.sin(t*2.7):.035),z);
    m.rotation.z=-x/k.R+(water? .013*Math.sin(t*2):0);
    for(const layer of m.children)layer.scale.setScalar(scale);
  };
}
function wheel(b,x,r,z){
  b.cyl(r,r,.16,ink,x,r,z,{rx:pi/2,mid:1,n:18});
  b.cyl(r*.62,r*.62,.18,'#D6E4E7',x,r,z,{rx:pi/2,mid:1,shiny:1});
  b.cyl(r*.3,r*.3,.19,'#314776',x,r,z,{rx:pi/2,mid:1,n:8});
}
function river(b,k,c='#235382'){
  k.slab(b,-7.5,7.5,-4.55,-.9,c,.06,{water:true});
  k.slab(b,-7.47,7.47,-1,-.72,'#C7B79E',.115);
  k.slab(b,-7.47,7.47,-4.68,-4.45,'#8C8BAD',.105);
  for(let i=0;i<20;i++)b.on((i-9.5)*.747,-.848,{},b=>b.box(.728,.065,.33,i%2?'#B1BEC9':'#A0ADBD',0,.1,0,{bevel:.018}));
}
// Short broken reflections, brightest directly under the building.
function ripples(add,k,columns){
  const r=k.rng(428);
  for(let row=0;row<3;row++){
    add(b=>{
      for(const [x,c,w] of columns)for(let i=0;i<3;i++){
        const z=-4.21+row*1.03+i*.305+r()*.12;
        b.on(x+(r()-.5)*w,z,{},b=>b.box(.06+r()*.49*w,.007,.029+r()*.057,c,0,0,0,{glow:.74-row*.15}));
      }
    },(m,{t})=>{
      m.position.set(.058*Math.sin(t*1.4+row*2),.083,.062*Math.sin(t*1.8+row));
      m.scale.x=1+.006*Math.sin(t*2.4+row);
      m.scale.z=.995+.019*Math.sin(t*1.6+row*2);
    });
  }
}
// Align the four sides before flattening the depth of a hipped roof.
function hip(b,k,w,d,top,h,y,c){
  const g=new k.THREE.CylinderGeometry(top/Math.SQRT2,w/Math.SQRT2,h,4);
  b.geo(g.rotateY(pi/4),c,0,y+h/2,0,{sz:d/w});
}
function star(b,r,c,x,y,z,o){
  b.ext(Array.from({length:10},(_,i)=>{
    const a=pi*i/5, d=i%2?r*.46:r;
    return [d*Math.sin(a),d*Math.cos(a)];
  }),.045,c,x,y,z,o);
}

function parol(b,c){
  b.tor(.71,.038,gold,0,0,-.055,{glow:1,n:30,m:5});
  star(b,1,cream,0,0,0,lit);
  star(b,.88,c,0,0,.048,{glow:1});
  for(let j=0;j<5;j++){
    const a=j*2*pi/5;
    b.rod([0,0,.082],[.85*Math.sin(a),.85*Math.cos(a),.082],.018,gold,lit);
  }
  star(b,.46,gold,0,0,.096,lit);
  star(b,.29,'#EF4657',0,0,.15,{glow:1});
  b.sph(.114,cream,0,0,.186,bulb);
  for(const d of sides){
    b.rod([d*.49,-.65,0],[d*.63,-1.22,0],.035,c,lit);
    b.ext([[-.11,0],[0,.32],[.11,0],[0,.075]],.03,c,d*.63,-1.34,.01,lit);
    b.sph(.07,gold,d*.57,-.98,0,bulb);
  }
}

// Bosingak's curved tiled roofs. The ridges taper towards the hip at each end.
function roof(b,k,y,w,d,h){
  const profile=(u,v)=>[
    u*(w-1.42*v), y+h*v*v+.31*u**6*(1-v), d*(1-v)
  ];
  for(const side of sides)b.at(0,0,0,{ry:side===1?0:pi},b=>{
    const vertices=[];
    const quad=(a,b,c,d)=>vertices.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<24;i++){
      const u=i/12-1, next=(i+1)/12-1;
      for(let j=0;j<5;j++){
        const v=j/5,t=(j+1)/5;
        quad(profile(u,v),profile(next,v),profile(next,t),profile(u,t));
      }
      b.tube([0,.33,.67,1].map(v=>profile(u,v)),.028,'#52668A',{seg:5});
    }
    for(let j=0;j<5;j++){
      const v=j/5,t=(j+1)/5;
      const back=v=>[...profile(1,v).slice(0,2),-d*(1-v)];
      quad(profile(1,v),back(v),back(t),profile(1,t));
    }
    const g=new k.THREE.BufferGeometry();
    g.setAttribute('position',new k.THREE.Float32BufferAttribute(vertices,3));
    g.computeVertexNormals();
    b.geo(g,'#263653');
    const edge=Array.from({length:13},(_,i)=>profile(i/6-1,0));
    b.tube(edge,.092,'#455F81',{seg:22});
    // A trace of snow catches along the upturned lip and the two hips.
    b.tube(edge.map(([x,y,z])=>[x,y+.065,z]),.045,'#B3CAE5',{seg:22});
    for(let i=0;i<24;i++){
      const [x,h,z]=profile((i+.5)/12-1,0);
      b.sph(.041,'#94A8BC',x,h-.006,z+.08,{n:6,m:3,sz:.45});
    }
    b.tube(edge.map(([x,y,z])=>[x,y-.08,z-.045]),.047,mint,{seg:22});
    b.tube([0,.3,.6,1].map(v=>profile(1,v)),.075,'#607498',{seg:7});
    b.sph(.085,gold,w,y+.34,d,small);
  });
  const a=w-1.42;
  b.tube([[-a-.22,y+h+.16,0],[-a+.1,y+h,0],[0,y+h,0],[a-.1,y+h,0],[a+.22,y+h+.16,0]],.095,'#52668A');
}
const pavilionX=-2.65,pavilionZ=-2.42;
const ringers=[[1.07,.63,-2.36],[.12,1.32,-2.78]];
const hallX=-2.87,hallZ=-5.73,hallTurn=-.13;
const cartX=4.26,stageX=4.44,stageZ=-.84;
const jet=u=>[3.72-u*2.52,1.8+1.5*u-3.19*u*u,-.51-u*1.15];
function pavilion(b,k){
  const red='#B94235',green='#237664';
  b.box(6.6,.37,3.55,'#747E9A',0,-.08,0).box(6.8,.12,3.7,'#ACBCD5',0,.28,0);
  k.steps(b,.25,1.81,{w:3.18,h:.4,d:.85,n:3,c:'#899ABD'});
  for(const s of sides){
    const x=.25+s*1.83;
    b.box(.34,.26,.95,'#7985A1',x,0,2.18,{bevel:.025});
    b.box(.4,.12,1,'#C1CFE5',x,.26,2.18,{bevel:.024});
    k.lantern(b,x,2.46,{y:.38,s:1.15,frame:'#6B3B30'});
    k.railing(b,s*2.7+.13,1.57,{w:1.17,h:.59,c:'#A94530',y:.4,n:5});
    for(let i=0;i<5;i++)b.box(.245,.062,.36,green,s*2.69,2.63+i*.075,1.2,{rz:s*.18});
  }
  k.railing(b,0,-1.34,{w:5.72,h:.73,c:red,y:.4,n:18});
  k.pool(b,-1,1.38,1.84,'#FFB350',.51,.7);
  for(const z of [-1.12,1.12])for(const x of [-2.75,2.75]){
    b.cyl(.24,.29,.26,'#AEBAC6',x,.4,z,{n:8});
    b.cyl(.145,.185,2.4,red,x,.62,z);
    b.cyl(.2,.2,.11,gold,x,2.75,z).cyl(.24,.2,.22,green,x,2.86,z,{n:8});
  }
  for(const [y,w,d] of [[3.05,3.62,1.96],[4.99,2.96,1.62]]){
    const len=2*w-.84;
    b.box(len,.27,d*1.52,green,0,y,0);
    b.box(len+.14,.077,d*1.62,'#E86447',0,y+.24,0);
    b.box(len+.22,.093,d*1.7,green,0,y+.31,0);
    for(let i=-6;i<=6;i++){
      const x=i*(w-.63)/6;
      b.box(.19,.17,.46,i%2?mint:'#4A9F85',x,y+.12,d*.76,{hard:1});
      b.box(.28,.067,.5,'#FFD681',x,y+.25,d*.76);
      b.sph(.055,i%2?coral:cream,x,y+.18,d*.76+.23,small);
    }
    roof(b,k,y+.44,w,d,y===3.05? .77:1.09);
  }
  b.box(4.44,.94,2.12,'#702F39',0,4.07,0);
  b.box(4.75,.14,2.5,green,0,4.04,0);
  b.box(4.68,.083,2.42,'#DB6241',0,4.16,0);
  for(let i=-3;i<=3;i++){
    const x=i*.6;
    b.box(.47,.62,.045,i%3?'#FFB966':'#EA763B',x,4.23,1.07,{glow:.97});
    for(const s of sides)b.box(.024,.62,.035,'#77343A',x+s*.15,4.23,1.1);
    b.box(.032,.64,.04,red,x,4.21,1.11);
  }
  for(let i=-4;i<=4;i++)b.cyl(.07,.08,.96,red,i*.56,4.04,1.18,{n:8});
  b.box(4.82,.082,.2,green,0,4.65,1.21);
  b.box(4.68,.039,.19,'#E99562',0,4.727,1.21);
  b.box(5.78,.14,.27,'#D95B3D',0,2.94,1.12);
  for(const x of [-2.7,2.7])for(const d of sides){
    b.rod([x,2.45,1.12],[x+d*.57,3.04,1.12],.073,green);
    b.box(.75,.11,.44,green,x,2.9,1.12);
  }
  for(const x of [-2.3,2.3]){
    b.rod([x,3.1,1],[x,2.69,1],.017,ink);
    b.sph(.2,'#FF6A44',x,2.51,1,{glow:1.65,sy:1.22,n:10,m:6});
    b.cyl(.204,.204,.039,'#FFD074',x,2.49,1,{n:10,glow:1.37});
    k.pool(b,x,1.16,1.57,'#FF9745',.55,2.56);
    b.cyl(.1,.1,.07,gold,x,2.24,1,{n:8});
  }
}
function seoulTower(b){
  b.dome(2.85,'#324F62',0,-.1,0,{sy:.61,sz:.59});
  b.dome(2.05,'#8FA6C8',0,1.04,0,{sy:.315,sz:.61});
  b.cyl(.56,.71,.24,'#647CA2',0,1.55,0);
  b.cyl(.59,.59,.056,gold,0,1.77,0,{glow:1.1});
  b.cyl(.17,.35,3.11,'#C5CDDD',0,1.45,0);
  b.cyl(.55,.18,.42,'#8BACC9',0,4.44,0);
  b.cyl(.58,.58,.54,cream,0,4.85,0);
  for(const y of [4.93,5.16])b.cyl(.6,.6,.135,'#63D6FF',0,y,0,lit);
  for(let i=0;i<14;i++)b.at(0,0,0,{ry:i*pi/7},b=>b.box(.032,.5,.039,'#536B98',0,4.86,.596));
  b.cyl(.644,.603,.054,mint,0,5.35,0,lit);
  b.cyl(.26,.64,.26,'#7E96B9',0,5.38,0).cyl(.12,.2,.47,cream,0,5.63,0);
  for(let i=0;i<6;i++)b.cyl(.095-i*.012,.107-i*.012,.25,i%2?cream:'#E54E40',0,6.1+i*.25,0,{n:8});
  b.sph(.073,'#FF5146',0,7.62,0,bulb);
}

export default {
seoul:{
  ground:'#90A6C8',floor:'snow',rim:'#516788',wear:'winter',reg:'ea',snow:.25,
  people:[
    {fixed:ringers[0],f:0,age:'adult',always:1,act:'strike',outfit:'puffer',top:'#305781',scarf:coral,hat:'beanie',hatC:cream},
    {fixed:ringers[1],f:1,age:'adult',always:1,act:'strike',top:'#C44739',outfit:'wool',hat:'beanie',hatC:'#FFBB42',scarf:cream},
    {kid:1,top:'#FFC857',hat:'beanie',hatC:coral,act:'jump',scarf:mint},
    {f:1,age:'adult',top:'#AB3656',outfit:'duffel',scarf:mint,act:'clap',style:'bob',hat:false},
    {f:0,top:'#23675D',age:'grandparent',hair:'#ECE7DF',glasses:1,hat:false,act:'up'},
    {reg:'mix',pr:'phone',act:'phone',age:'teen',top:'#854E89',style:'braids',hat:false},
    {f:1,top:cream,scarf:'#C64B35',hat:'beanie',hatC:'#70529B',act:'wave'},
    {kid:1,act:'cheer',top:'#3F7EA6',hat:'fur'},
    {fixed:[4.1,.94,-.87],f:0,age:'adult',pr:'cup',top:'#DE764B',outfit:'puffer',act:'toast',hat:false}
  ],
  build(b,k){
    k.slab(b,-7.5,7.5,-.4,4.85,'#91A7C9',.018,{floor:'snow'});
    city(b,k,[[-6.72,3.36,1.22,-5.7],[-5.34,2.26,1.22,-6.61],[.64,2.57,1.14,-6.2],[1.84,1.7,.94,-6.28],[6.68,3.63,1.3,-6.61]]);
    b.on(3.1,-4.99,{s:.853},seoulTower);
    b.on(pavilionX,pavilionZ,{},b=>pavilion(b,k));
    k.spruce(b,4.14,-2.57,.79,1);
    for(const [x,z,s] of [[-6.59,-1.69,1.15],[1.67,-3.15,.84],[2.65,-2.82,1.1],[6.43,-2.29,1.39],[5.46,-2.27,.91]])k.spruce(b,x,z,s,1);
    lights(b,k,2.36,6.91,2.89,-1.66,11,.44,[gold,cream,coral]);
    // Cleared granite flags turn into packed snow at the edge of the square.
    k.slab(b,-4.09,-.74,.22,4.84,'#8194B0',.032,{floor:'paving',water:false});
    for(const [x,z,w] of [[-3.98,.72,.69],[-3.97,1.08,.44],[-.81,3.98,.65],[-.91,4.32,.93],[-.92,4.64,.52],[-3.96,2.69,.55]])
      k.snowbank(b,x,z,{w,h:.048,d:.54,y:.03});
    for(const x of [-4.09,-.74])for(let i=0;i<7;i++)
      b.on(x,.54+i*.66,{},b=>b.box(.116,.055,.641,'#B1BFCC',0,-.013,0,{bevel:.013}));
    k.bench(b,-6.78,1.81,{ry:1.36,w:1.74,snow:1});
    k.streetlamp(b,-6.96,.29,{style:'paper',h:2.34,c:'#FF8C58'});
    k.streetlamp(b,6.91,.56,{style:'paper',h:2.35,c:'#FF8C58'});
    k.footprints(b,-4.31,.67,{n:13,stride:.34,ry:-.49,c:'#617EA9'});
    k.footprints(b,4.8,.55,{n:12,stride:.32,ry:-.36,s:.82,c:'#637C9E'});
    for(const [x,z,w,h] of [[-5.31,-.42,1.74,.22],[-6.68,3.16,1.45,.28],[-6.02,3.63,.8,.165],[-6.99,4.54,.9,.13],[.61,-.49,1.22,.19],[2.5,-.84,1.92,.17],[6.61,.6,1.19,.24],[6.97,3.39,.9,.27],[6.12,3.84,1.4,.15]])k.snowbank(b,x,z,{w,h,y:.016});
    // A barrel roaster with a drawer of sweet potatoes and a striped chimney.
    b.on(4.68,-.46,{},b=>{
      for(const x of [-.61,.61])wheel(b,x,.237,.29);
      b.box(1.69,.13,.86,'#BC693E',0,.32,0);
      b.box(1.45,.39,.71,'#873D30',0,.45,0);
      b.box(.99,.23,.068,ink,0,.512,.357);
      b.box(.86,.127,.05,'#FF9038',0,.567,.393,{glow:1.85});
      for(let i=-3;i<=3;i++)b.box(.027,.16,.03,ink,i*.115,.54,.42);
      b.cyl(.477,.477,1.5,'#41506A',0,1,0,{mid:1,rz:pi/2,n:16});
      for(const x of [-.67,.67])b.cyl(.495,.495,.075,'#B89362',x,1,0,{mid:1,rz:pi/2,n:16});
      b.cyl(.094,.13,.67,ink,.49,1.44,.035,{n:10});
      b.cyl(.128,.128,.045,'#D07A52',.49,2.07,.035,{n:10});
      b.box(1.07,.285,.13,ink,0,.991,.42,{bevel:.032});
      b.box(1.11,.07,.45,'#B97243',0,.96,.58);
      for(let i=-2;i<=2;i++)b.sph(.103,i%2?'#BA5742':'#FFAF55',i*.187,1.12,.627,{...small,sz:1.55,rx:-.31});
      k.footprint(b,0,0,1.48,.78);
      k.pool(b,0,.65,1.8,'#FF9B37',.64,.42);
    });
    k.crate(b,5.98,-.38,{ry:-.17,h:.53});
    k.lantern(b,5.98,-.38,{y:.53});
    k.bush(b,6.85,3.3,{w:.97});
    k.snowbank(b,6.77,3.31,{y:.35,h:.155,w:.77,d:.54});
    k.snowbank(b,5.94,1.04,{w:1.04,h:.17,y:.014});
    k.lantern(b,-6.43,3.64,{s:1.2,y:.021});
  },
  dyn(add,k){
    for(let i=0;i<3;i++)add(b=>{
      b.sph(.11,'#B7C7DA',0,0,0,{...small,sy:.65});
    },(m,{t})=>{
      const u=(t*.57+i/3)%1;
      m.position.set(5.31+u*.36,2.08+k.arcY(5.17)+u*.82,-.425);
      m.scale.setScalar(Math.sin(pi*u)*(.58+u));
    });
    // One pull every six seconds. The ropes and log swing around the same beam.
    const a=-pavilionX/k.R;
    const beam=x=>anchor(k,pavilionX,pavilionZ,x,3.09,1.04);
    const bell=beam(-.93),pivot=beam(1.02);
    const swing=s=>{
      const stroke=Math.round(s/6),u=s-6*stroke;
      if(stroke<0||stroke>32||u<-2.35)return 0;
      if(u<-.3)return .39*Math.sin(pi*(u+2.35)/2.05)**2;
      if(u<0)return -.21*(1+u/.3)**2;
      return -.21*Math.cos(5.6*u)*Math.exp(-2.2*u);
    };
    const log=new k.THREE.Vector3();
    const logCenter=s=>{
      const angle=a+swing(s);
      return log.set(pivot.x+1.52*Math.sin(angle),pivot.y-1.52*Math.cos(angle),pivot.z);
    };
    add(b=>{
      b.tor(.16,.06,'#B27936',0,-.14,0,{n:14,m:6});
      b.lathe([[.84,-2.12],[.85,-2.05],[.79,-1.95],[.69,-.61],[.64,-.43],[.38,-.29],[0,-.28]],'#C18841',0,0,0,{n:28});
      for(const [y,r] of [[-2.12,.86],[-1.88,.8],[-.65,.71],[-.45,.66]])b.cyl(r,r,.075,'#EDB759',0,y,0,{shiny:1,n:24});
      for(let i=0;i<10;i++)b.at(0,0,0,{ry:i*pi/5},b=>{
        b.sph(.096,'#F1C067',0,-.94,.72,{...small,sz:.52});
        b.box(.055,.27,.055,'#E7B768',0,-.84,.706);
      });
      for(const y of [-1.76,-.55])b.cyl(y< -1?.8:.69,y< -1?.8:.69,.035,'#FFBB4E',0,y,0,{n:24,glow:.71});
      b.tor(.24,.038,'#F5C974',0,-1.43,.764,{n:16,m:5});
      b.sph(.135,'#F5C974',0,-1.43,.78,{sz:.38});
    },(m,{s})=>{
      m.position.copy(bell);
      m.rotation.z=a;
      if(s>=0&&s<198){const t=s%6;m.rotation.z-=.036*Math.sin(10*t)*Math.exp(-2*t)}
    });
    for(const x of [-.54,.54]){
      const hook=beam(1.02+x);
      add(b=>b.rod([0,0,0],[0,-1.52,0],.024,'#D3AD75'),(m,{s})=>{
        m.position.copy(hook);
        m.rotation.z=a+swing(s);
      });
    }
    add(b=>{
      for(const x of [-.54,.54])b.cyl(.175,.175,.1,'#E5C488',x,0,0,{rz:pi/2,mid:1});
      b.cyl(.167,.167,1.7,'#995129',0,0,0,{rz:pi/2,mid:1});
      b.cyl(.13,.13,.025,'#F0AA66',.85,0,0,{rz:pi/2,mid:1});
    },(m,{s})=>{
      m.position.copy(logCenter(s));
      m.rotation.z=a;
    });
    // The two ringers hold separate ends of the pull line.
    const up=new k.THREE.Vector3(0,1,0);
    const end=new k.THREE.Vector3(.84*Math.cos(a),.84*Math.sin(a),0);
    for(const [x,z,face] of ringers){
      const hand=new k.THREE.Vector3(x+.25*Math.sin(face),.81,z+.25*Math.cos(face));
      const l=new k.THREE.Vector3(),r=new k.THREE.Vector3();
      let actor,left,right;
      // Use the posed mitten centres when available. Convert through the
      // local chain only, so the drum's global roll never enters the rig.
      function palm(p,bone){
        p.set(0,-.07,0);
        for(let q=bone;q&&q!==actor.parent;q=q.parent)p.multiply(q.scale).applyQuaternion(q.quaternion).add(q.position);
      }
      add(b=>b.cyl(.039,.039,1,'#C7803C',0,0,0,{n:8,mid:1}),(m)=>{
        if(!actor){
          actor=m.parent?.children.find(q=>q.position.x===x&&q.position.z===z);
          left=actor?.getObjectByName('handL');
          right=actor?.getObjectByName('handR');
        }
        m.visible=!!left&&!!right;
        if(!m.visible)return;
        palm(l,left);
        palm(r,right);
        hand.lerpVectors(l,r,.5);
        m.position.copy(hand);
        m.scale.y=r.distanceTo(l)+.095;
        m.quaternion.setFromUnitVectors(up,r.sub(l).normalize());
      });
      add(b=>b.rod([0,0,0],[0,1,0],.024,'#EEC98C'),(m,{s})=>{
        const rope=logCenter(s).add(end).sub(hand);
        m.position.copy(hand);
        m.scale.y=rope.length();
        m.quaternion.setFromUnitVectors(up,rope.normalize());
      });
    }
  },
  bell:{every:6,from:0,to:192}
},
manila:{
  ground:'#A36D63',floor:'sandstone',rim:'#753F58',wear:'summer',reg:'pac',
  people:[
    {kid:1,f:1,top:'#E34B58',dots:cream,act:'jump',hat:'party',hatC:mint,style:'pony'},
    {f:0,top:'#26588B',dots:cream,pr:'horn',act:'horn',pre:'horn',hat:false},
    {f:1,age:'adult',top:'#FFBF3F',dots:'#B63355',style:'pony',act:'dance',hat:false,dress:1},
    {fixed:[1.59,2.77,-.7],kid:1,top:'#3FA796',dots:cream,act:'jump',hat:false,style:'buzz'},
    {f:0,top:'#913F78',pr:'horn',pre:'chat',act:'horn',reg:'mix',hat:false},
    {fixed:[-3.98,1.21,.89],f:1,top:'#F4F0E4',age:'grandparent',glasses:1,pl:'fruit',act:'carry',pre:'carry',hat:false,style:'bun'},
    {f:0,top:'#E86B3D',act:'clap',reg:'ea',hat:false},
    {kid:1,f:0,hat:'cap',hatC:'#FC784F',top:'#305781',dots:cream,act:'jump'},
    {f:1,age:'teen',pl:'fruit',top:'#E1577D',act:'carry',pre:'carry',style:'bob',hat:false}
  ],
  build(b,k){
    city(b,k,[[-6.57,2.53,1.31,-6.56],[-5.23,3.54,1.1,-6.4],[-.33,1.58,1.62,-6.17],[1.5,2.13,1.76,-6.79],[3.58,2.82,1.31,-5.51],[4.92,3.5,1.11,-6.48],[6.31,2.13,1.47,-5.97]]);
    street(b,k,-1.62);
    k.slab(b,-7.5,7.5,-.56,-.39,'#F0AB6F',.055);
    // Manila City Hall, its clock faces set into a chamfered campanile.
    b.on(hallX,hallZ,{ry:hallTurn},b=>{
      const stucco='#E9BF88',stone='#FBE4BA',clay='#B94132';
      b.box(4.79,1.54,1.46,stucco,0,0,0);
      b.box(4.97,.107,1.61,stone,0,1.46,0);
      hip(b,k,5.04,1.84,4.03,.54,1.56,clay);
      for(let j=-4;j<=4;j++)k.archWindow(b,j*.513,.758,{w:.272,h:.84,y:.27,c:stone,lit:j%3!==0});
      b.cyl(.91,1.04,4.36,stucco,0,0,0,{n:8,ry:pi/8});
      for(const [h,r,c] of [[2.08,1.06,stone],[3.87,1.05,stone],[4,1.12,clay],[5.41,1.06,stone],[5.54,1.15,clay]])
        b.cyl(r,r,.124,c,0,h,0,{n:8,ry:pi/8});
      b.cyl(.992,.996,1.36,stucco,0,4.09,0,{n:8,ry:pi/8});
      for(let j=0;j<4;j++)b.at(0,0,0,{ry:j*pi/2},b=>{
        for(let i=-1;i<=1;i++)k.archWindow(b,i*.234,.888,{w:.149,h:1.04,y:2.52,c:stone,lit:i===0});
        for(const x of [-.39,.39])b.box(.075,1.69,.16,stone,x,2.21,.88);
        b.cyl(.654,.654,.119,clay,0,4.77,.939,{n:24,rx:pi/2,mid:1});
        b.cyl(.529,.529,.099,'#FFDC94',0,4.77,.992,{n:24,rx:pi/2,mid:1,glow:1.14});
        for(let n=0;n<12;n++)b.at(0,4.77,1.049,{rz:n*pi/6},b=>b.box(.034,n%3?.068:.104,.018,ink,0,.382,0));
        b.cyl(.066,.066,.059,ink,0,4.77,1.077,{rx:pi/2,n:8,mid:1});
        k.archWindow(b,0,.947,{w:.48,h:.96,y:.19,c:stone,lit:true});
      });
      b.cyl(.44,1.21,.53,clay,0,5.63,0,{n:8,ry:pi/8});
      b.cyl(.383,.434,.36,stone,0,6.14,0,{n:8});
      b.cyl(.405,.41,.19,ink,0,6.254,0,{n:8});
      for(let j=0;j<8;j++)b.at(0,0,0,{ry:j*pi/4},b=>b.cyl(.043,.047,.246,stone,0,6.242,.388,{n:5}));
      b.dome(.44,clay,0,6.47,0,{n:10,sy:.84});
      b.cyl(.022,.048,.29,gold,0,6.81,0,{n:6});
      b.sph(.066,gold,0,7.13,0,bulb);
    });
    k.palm(b,-6.64,-4.25,1.12);
    k.tree(b,-.18,-4.09,.92,'#237466');
    k.tree(b,1.13,-4.43,.73,'#356F55');
    k.palm(b,5.78,-4.08,1.03);
    // Twin-tailed parol lanterns hang clear of the clock.
    for(const [left,right,h,sag,n] of [[-7.02,-4.65,3.76,.31,1],[-.72,6.46,4.68,.64,3]]){
      lights(b,k,left,right,h,-3.02,8*n,sag,[gold,cream,coral]);
      for(let i=0;i<n;i++){
        const u=(i+.5)/n,x=left+(right-left)*u,y=h-4*sag*u*(1-u);
        const c=n===1?'#F25643':['#36CED3','#FA4A63','#FFAE31'][i];
        b.on(x,-3.02,{rz:x/k.R},b=>{
          const r=n===1?.59:i===1?.86:.64;
          b.rod([0,y,0],[0,y-.25,0],.017,ink);
          b.at(0,y-.17-r,0,{s:r},b=>parol(b,c));
        });
      }
    }
    b.on(-4.94,-.106,{ry:.018},b=>{
      b.box(2.83,.11,.99,'#84472B',0,.67,0);
      for(const x of [-1.13,1.13]){
        wheel(b,x,.295,.391);
        b.box(.099,.475,.078,'#763D29',x,.232,.287);
        b.box(.114,.699,.095,'#6E3427',x,0,-.394);
      }
      k.footprint(b,0,0,2.68,.98);
      for(const d of sides){
        b.box(.078,.08,.966,'#AE623C',d*1.418,.8,0);
        b.cyl(.046,.054,1.85,'#996033',d*1.39,.36,-.377,{n:8});
      }
      b.rod([-1.39,2.2,-.377],[1.39,2.2,-.377],.04,'#AC733E');
      for(const x of [-1.38,1.38])b.rod([x,2.21,-.377],[x,2.135,-.22],.025,'#AC733E');
      k.bunting(b,-1.37,1.37,2.19,-.377,{n:9,sag:.21});
      k.lantern(b,-1.38,-.22,{y:1.77,s:1.02,style:'paper'});
      k.lantern(b,1.38,-.22,{y:1.77,s:1.02,style:'paper'});
      k.pool(b,0,.53,1.8,'#FFA852',.59,1.03);
      b.box(2.94,.33,1.04,'#C94059',0,.48,0);
      b.box(2.96,.045,1.06,gold,0,.51,0);
      b.box(2.8,.164,.43,'#F2C08C',0,.81,-.21);
      for(let i=-6;i<=6;i++)b.sph(.044,cream,i*.211,.681,.521,small);
      for(let i=0;i<12;i++){
        const base=i<6? .974:.81;
        const x=(i%6-2.5)*.454,z=i<6?-.2:.22;
        const r=i<6? .215:.172;
        const c=['#B6D553','#FF7A3F','#C53942','#FFD34B','#6BB45D','#E86563','#FFB537','#EF3F39','#86C54E','#94528F','#FF933B','#C83958'][i];
        b.cyl(r*1.026,r*.82,.053,'#F2C08C',x,base,z,{n:10});
        b.sph(r,c,x,base+r+.018,z,{n:12,m:8});
        b.sph(.033,cream,x-r*.28,base+1.53*r,z+r*.802,{...small,sy:.61});
        b.sph(.065,'#287751',x+.046,base-.01+r*2,z,{...small,sy:.48,rz:.57});
      }
    });
    k.palm(b,6.11,-.51,.79);
    k.bush(b,6.22,.023,{w:1.28,c:'#236D5F'});
    k.bush(b,5.47,.023,{w:.71,c:'#4F8D56'});
    k.streetlamp(b,4.79,.084,{style:'globe',h:2.23});
    k.cafeTable(b,3.73,-.112,{lit:true,c:'#F8AC59'});
    for(const x of [3.08,4.38])k.chair(b,x,-.036,{ry:x<4?1.26:-1.26,c:'#D35544'});
    k.crate(b,-6.91,.73,{h:.44,ry:.26});
    k.planter(b,-6.91,.73,{s:.89,y:.44,flower:gold});
    k.planter(b,-6.98,2.41,{flower:coral});
    k.planter(b,6.91,2.76,{s:1.26,flower:pink});
    k.bench(b,6.97,1.31,{ry:-1.37,w:1.57,c:'#E79852'});
    for(const [x,z,r,c] of [[-5.06,1.28,.39,'#FF8D4C'],[3.26,1.04,.32,pink],[5.39,3.14,.31,'#FFB058']]){
      k.puddle(b,x,z,{w:1.44,d:.86,c:'#704B66',light:c});
      b.on(x,z,{},b=>star(b,r,c,0,.016,0,{rx:-pi/2,sz:.09,sy:.81,glow:.52}));
    }
  },
  dyn(add,k){
    // The four faces all show local time, including before the countdown.
    const origin=new k.THREE.Vector3(hallX,k.arcY(hallX),hallZ);
    const hall=new k.THREE.Quaternion().setFromEuler(new k.THREE.Euler(0,hallTurn,-hallX/k.R));
    for(let i=0;i<4;i++){
      const face=hall.clone().multiply(new k.THREE.Quaternion().setFromEuler(new k.THREE.Euler(0,i*pi/2,0)));
      for(const [w,h,period,depth] of [[.039,.41,3600,1.057],[.069,.269,43200,1.078]]){
        const center=new k.THREE.Vector3(0,4.77,depth).applyQuaternion(face).add(origin);
        add(b=>b.box(w,h,.018,ink,0,0,0),(m,{s})=>{
          m.position.copy(center);
          m.quaternion.copy(face);
          m.rotateZ(-2*pi*s/period);
        });
      }
    }
    add(b=>{
      // Long chrome bonnet, open windows and a roof rack.
      const body='#00A6AE',alum='#CDDCE4',red='#D83E49',sun='#FFBF29';
      b.box(3.88,.45,1.08,body,0,.36,0);
      b.box(2.92,.34,1.09,sun,-.46,.76,0);
      b.box(1.09,.24,1.02,red,1.39,.76,0);
      b.box(2.93,.62,.94,ink,-.46,1.03,0);
      b.box(3.08,.16,1.28,red,-.46,1.61,0);
      b.box(3.17,.064,1.31,sun,-.46,1.59,0);
      for(const z of [-.54,.54]){
        for(const x of [-1.84,-1.31,-.78,-.25,.28,.96])b.box(.075,.6,.07,alum,x,1.04,z);
        for(let i=0;i<4;i++)b.box(.43,.34,.038,'#659DCA',-1.575+i*.53,1.18,z*.9);
        b.box(.58,.42,.04,'#93C8DF',.615,1.12,z*.9);
        b.box(3.8,.07,.07,alum,0,.72,z);
        b.box(2.4,.046,.04,alum,-.66,1.91,z);
        for(const x of [-1.82,-.66,.48])b.cyl(.023,.023,.18,alum,x,1.75,z,{n:6});
        for(const x of [-1.31,1.32]){
          b.box(.99,.1,.23,red,x,.62,z);
          wheel(b,x,.34,z);
        }
        for(let i=0;i<5;i++)star(b,.117,cream,-1.6+i*.43,.93,z*1.04,lit);
        b.ext([[-.67,0],[.4,0],[.63,.19],[-.54,.19]],.04,sun,0,.45,z*1.04);
      }
      for(const [x,skin] of [[-1.57,'#C7865D'],[-.52,'#E7B58E'],[.63,'#AE6C40']]){
        b.sph(.133,skin,x,1.278,.479,{...small,sz:.63});
        b.dome(.144,ink,x,1.297,.472,{n:8,sz:.68});
        b.sph(.023,ink,x+.067,1.279,.551,small);
      }
      b.box(.13,.5,1.04,alum,1.91,.46,0);
      for(let i=-2;i<=2;i++)b.box(.035,.31,.066,ink,1.99,.53,i*.12);
      for(const z of [-.39,.39])b.sph(.105,cream,2,.81,z,bulb);
      b.box(.22,.12,1.28,alum,1.99,.32,0);
      b.box(.12,.43,.98,'#8DBED2',1,1.11,0,{rz:.16});
    },crossing(k,-1.62,1.46,7.36,2.32));
  }
},

taipei:{
  ground:'#625777',floor:'basalt',rim:'#403562',wear:'mild',reg:'ea',
  people:[
    {fixed:[-4.36,1.76,1.69],top:'#FF8061',act:'up',always:1,style:'bob',outfit:'cardigan',hat:false,f:1},
    {fixed:[-3.18,1.31,2.36],kid:1,f:0,top:'#FFC04C',stripe:cream,act:'up',always:1,hat:'cap',hatC:'#12697B'},
    {fixed:[4.43,1.47,-2.62],f:1,age:'teen',top:'#D05483',pr:'phone',act:'phone',always:1,style:'pony',hat:false},
    {fixed:[-1.65,3.21,1.81],reg:'mix',f:0,age:'adult',top:'#269387',outfit:'cardigan',act:'up',always:1,hat:false},
    {kid:1,f:1,pr:'lantern',top:'#CF4157',act:'up',hat:'beanie',hatC:cream},
    {f:0,age:'grandparent',glasses:1,pl:'bowl',pre:'eat',act:'eat',top:'#455EA0',hat:false},
    {f:1,age:'adult',style:'bun',hat:false,act:'up',pre:'up',top:'#E8BE8C'},
    {f:0,age:'teen',act:'up',top:'#6373C1',stripe:mint,style:'sweep',hat:false},
    {kid:1,act:'cheer',top:'#E77B3C',hat:'cap',hatC:'#BC3447'}
  ],
  build(b,k){
    street(b,k,-.88);
    city(b,k,[[-6.58,2.85,1.36,-5.15],[-5.21,3.8,1.09,-6.58],[-3.8,2.11,1.35,-5.17],[-2.4,3.06,1.09,-6.07],[-.65,1.69,1.61,-5.49],[4.3,1.89,1.13,-6.38],[5.49,3.55,.97,-5.65],[6.76,2.84,1.08,-6.22]]);
    b.on(2.51,-4.88,{ry:-.26,s:.929},b=>{
      // Eight flared sections with recessed bands and small cloud brackets.
      const square=(top,bottom,h,c,y,o)=>b.cyl(top*Math.SQRT2,bottom*Math.SQRT2,h,c,0,y,0,{n:4,ry:pi/4,...o});
      square(.59,1.05,1.71,'#337A86',0);
      for(let i=0;i<5;i++)square(1.02-i*.084,1.03-i*.084,.048,'#80D8CE',.22+i*.31,{glow:.74});
      for(let i=0;i<4;i++)b.at(0,0,0,{ry:i*pi/2},b=>{
        for(let j=-3;j<=3;j++)b.rod([j*.322,.08,1.045],[j*.184,1.67,.62],.024,'#84BDAC');
        b.cyl(.17,.17,.113,'#CDA056',0,1.43,.681,{mid:1,rx:pi/2,n:14});
        b.tor(.16,.027,gold,0,1.43,.746,{n:14,m:5,glow:1.04});
        b.box(.095,.095,.023,'#226275',0,1.38,.752);
      });
      square(1.18,1.18,.214,ink,0);
      square(1.19,1.19,.058,gold,.214,{glow:.96});
      for(let i=0;i<8;i++){
        const y=1.69+i*.596;
        square(.805,.565,.53,i%2?'#307D8A':'#368F99',y);
        square(.813,.79,.07,'#67E5DB',y+.475,{glow:.98});
        square(.585,.585,.06,ink,y+.54);
        for(let j=0;j<4;j++)b.at(0,y,0,{ry:j*pi/2},b=>{
          for(let n=-2;n<=2;n++)b.rod([n*.213,.02,.58],[n*.302,.49,.8],.02,'#8CD4C2');
          for(const h of [.16,.34])b.box(1.1+h*.84,.03,.025,i===3?gold:'#B1E4D9',0,h,.582+h*.45,{glow:.84});
          b.sph(.076,gold,.757,.481,.77,bulb);
        });
      }
      square(.46,.51,.28,'#337A86',6.42);
      square(.51,.43,.07,gold,6.7,lit);
      square(.22,.28,.28,'#6ECBB9',6.77);
      b.cyl(.035,.075,.79,'#C7EBE7',0,7,0,{n:8}).sph(.068,coral,0,7.79,0,bulb);
    });
    for(const [x,awning,kind] of [[-5.22,'#CE3447',0],[-2.14,'#287F83',1],[5.53,'#CB633E',2]]){
      b.on(x,-2.84,{ry:x>0?-.16:.08},b=>{
        b.box(2.51,1.02,1.22,'#894535',0,0,0);
        b.box(2.7,.095,1.4,'#E7A463',0,.96,0);
        b.box(2.48,.08,.04,'#BF7547',0,.134,.61);
        for(let j=-4;j<=4;j++)b.box(.045,.76,.045,'#AB5834',j*.28,.2,.61);
        for(const d of sides)b.cyl(.064,.064,2.21,'#6E3427',d*1.16,0,.41,{n:8});
        b.box(2.68,.22,1.57,awning,0,2.17,0,{rx:.14});
        for(let j=-3;j<=3;j++){
          b.box(.38,.34,.075,j%2?awning:'#FFE0A5',j*.38,1.9,.76);
          b.sph(.19,j%2?awning:'#FFE0A5',j*.38,1.91,.76,{...small,sz:.22,sy:.55});
        }
        b.box(2.39,.07,.08,gold,0,1.78,.57,{glow:1.49});
        b.box(2.65,.046,1.37,'#FFCA81',0,.932,0,{glow:1.07});
        // Each split valance casts scalloped shade on the service window.
        b.box(2.34,1.09,.063,'#3A293E',0,1.05,-.38);
        for(let i=-3;i<=3;i++){
          b.box(.315,.75,.03,i%3?'#693038':'#793442',i*.326,1.065,-.331);
          b.sph(.181,'#401F32',i*.326,1.815,-.311,{...small,sy:.87,sz:.15});
        }
        k.pool(b,0,.67,1.25,'#FFB236',.64,1.31);
        for(const s of sides)b.box(.08,.8,.087,'#EDA564',s*1.194,.118,.63);
        if(kind===1){
          for(let i=0;i<3;i++)b.cyl(.206,.195,.122,'#D69750',-.88,1.05+i*.123,-.026,{n:12});
          b.cyl(.213,.215,.052,'#FFD181',-.88,1.42,-.026,{n:12});
          b.tor(.073,.021,'#D98B4B',-.88,1.468,-.022,{m:4,n:10});
        }
        k.pool(b,0,.98,1.44,'#FF8D40',.35,.17);
        for(let j=-2;j<=2;j++){
          const x=j*.39;
          if(kind===0){
            b.rod([x,1.04,.41],[x+.07,1.67,.41],.016,cream);
            for(let i=0;i<3;i++)b.sph(.093,i===1?'#FF7741':'#EA3642',x+i*.021,1.17+i*.177,.41,{...small,glow:.81});
          }else if(kind===1){
            b.dome(.175,cream,x,1.21,.38,{rx:pi,n:9});
            b.cyl(.178,.175,.038,'#D54539',x,1.167,.38,{n:10});
            b.sph(.147,'#FFB24A',x,1.21,.38,{...small,sy:.58});
            b.rod([x,1.21,.38],[x+.16,1.53,.38],.013,'#743D28');
          }else{
            b.cyl(.128,.093,.37,j%2?'#FFBF63':'#F0DFB2',x,1.05,.38,{n:9});
            b.cyl(.14,.14,.037,cream,x,1.42,.38,{n:9});
            b.cyl(.021,.021,.19,'#D83242',x,1.45,.38,{n:5});
            for(let i=-1;i<=1;i++)b.sph(.023,ink,x+i*.048,1.113+(i%2?.025:0),.472,{n:5,m:3});
          }
        }
      });
    }
    k.streetlamp(b,-5.75,.14,{style:'paper',c:'#FF7352',h:2.24});
    k.streetlamp(b,5.61,.18,{style:'swan',h:2.34,ry:pi});
    k.puddle(b,-5.22,1.42,{w:1.46,d:.83,light:'#FF7F55'});
    k.puddle(b,4.76,2.48,{w:1.09,d:.72,light:'#FFD386'});
    k.crate(b,-6.94,.76,{ry:.13,h:.42});
    k.crate(b,-6.67,1.41,{ry:-.18,h:.4});
    k.planter(b,-6.94,.76,{s:.75,y:.42,flower:'#FF7860'});
    k.bicycle(b,-6.97,2.81,{ry:1.31,c:mint});
    k.planter(b,-6.81,4.22,{flower:gold});
    k.puddle(b,.53,.78,{w:1.55,d:.53,light:mint,c:'#36385D'});
    k.planter(b,6.81,.94,{flower:pink});
    k.cafeTable(b,6.94,2.29,{s:.92,c:'#CA5635',lit:true});
    for(const z of [1.71,2.95])k.chair(b,7.03,z,{s:.77,ry:z<2?.13:pi-.22,c:'#D64939'});
    for(const x of [-6.01,6.09])k.slab(b,x-.045,x+.045,.21,4.79,'#AD7E77',.007);
    for(let i=0;i<8;i++)b.on(-6.07+i*.047,4.53,{},b=>b.box(.028,.016,.32,ink,0,0,0));
    lights(b,k,-6.83,.04,3.68,-1.94,16,.47,[gold]);
    for(let i=0;i<7;i++){
      const u=(i+.5)/7,x=-6.83+6.87*u;
      b.on(x,-1.94,{rz:x/k.R},b=>{
        const y=3.34-1.88*u*(1-u);
        b.cyl(.1,.1,.69,'#7A3037',0,y-.35,0,{n:8});
        b.sph(.252,'#FF4536',0,y,0,{glow:1.04,sy:1.22,n:12,m:8});
        for(const d of sides)b.cyl(.22,.22,.034,gold,0,y+d*.17,0,lit);
        b.cyl(.033,.055,.16,'#E09437',0,y-.49,0,{n:6});
      });
    }
  },
  dyn(add,k){
    add(b=>{
      const c='#70DAD0';
      for(const x of [-.68,.68])wheel(b,x,.235,0);
      b.box(1.14,.11,.45,c,-.095,.24,0);
      b.sph(.39,c,-.49,.48,0,{sy:.64,sz:.7});
      b.box(.83,.13,.43,'#5B3034',-.37,.68,0);
      b.rod([.68,.26,0],[.42,.99,0],.1,c);
      b.sph(.28,c,.51,.65,0,{sx:.51,sy:1.16,sz:.8,rz:.21});
      b.sph(.158,c,.49,1.02,0).sph(.098,cream,.61,1.04,0,bulb);
      b.sph(.08,coral,-.858,.53,0,bulb);
      // The rider leans into the handlebars.
      b.sph(.278,'#F3A83F',-.16,1.03,0,{sy:1.36,rz:-.19});
      for(const z of [-.19,.19]){
        b.tube([[-.24,.75,z],[.16,.65,z],[.12,.41,z]],.092,ink,{seg:7});
        b.tube([[-.18,1.18,z],[.04,1.01,z],[.38,1.04,z]],.075,'#F3A83F',{seg:7});
        b.sph(.077,'#EAC395',.38,1.04,z,small);
      }
      b.sph(.26,'#E3B088',-.08,1.48,0);
      b.dome(.302,'#E54B4A',-.08,1.49,0,{rz:.16,cut:.58});
      b.box(.25,.048,.42,'#F5F1EB',.14,1.53,0);
      b.sph(.036,ink,.096,1.448,.199,small);
    },crossing(k,-.88,2.4,12.36,1.05));
  }
},
singapore:{
  ground:'#586F86',floor:'paving',rim:'#34516D',wear:'summer',reg:'mix',
  people:[
    {reg:'ea',f:1,top:'#F16361',act:'wave',style:'bun',hat:false},
    {fixed:[-4.1,.59,2.4],reg:'sa',f:0,age:'adult',top:'#34867A',pr:'phone',hat:false,always:1,act:'phone'},
    {fixed:[-3.23,.93,2.06],kid:1,pr:'spark',top:'#FFCB47',act:'spark',hat:'cap',hatC:'#B93769'},
    {reg:'ea',age:'teen',top:'#3454A5',act:'up',pre:'up',stripe:mint,style:'sweep',hat:false},
    {top:'#F2DFB2',reg:'pac',pr:'spark',act:'spark',hat:false},
    {reg:'ea',top:'#CA4C81',age:'grandparent',glasses:1,act:'clap',hat:false,style:'bob'},
    {kid:1,top:'#9858BA',act:'cheer',hat:'party',hatC:mint},
    {reg:'sa',top:'#E27839',act:'dance',style:'braids',hat:false},
    {reg:'mix',top:'#258689',act:'spark',pr:'spark',hat:false}
  ],
  build(b,k){
    river(b,k,'#205577');
    city(b,k,[[-6.74,2.32,1.06,-6.14],[-5.38,3.31,1.11,-7.05],[-1.04,1.86,.94,-7.36],[1.14,2.13,1.16,-6.67],[6.76,3.33,1.07,-6.35]]);
    b.on(-1.97,-5.67,{s:.86},b=>{
      const white='#E3E9EE',blue='#315E90';
      // Paired hotel wings arc out at the base, with thin white fins at the edges.
      for(const x of [-2.27,0,2.27]){
        b.ext([[-.87,0],[-.65,2.65],[-.63,5.06],[.69,5.06],[.74,2.8],[.98,0]],1.18,blue,x,0,0);
        for(let i=0;i<17;i++){
          const y=.18+.287*i;
          const w=1.27+.44*Math.max(0,1-y/2.95)**2;
          b.box(w,.054,.03,'#8FC0D0',x,y,.6);
          for(let j=0;j<5;j++){
            if((i*3+j*13+Math.floor(x*6))%7===0)continue;
            const c=(i+j*7+Math.round(x))%4?'#6AB0CE':'#FFD185';
            b.box(.14,.109,.04,c,x+(j-2)*w*.18,y+.102,.61,{glow:.93});
          }
        }
        for(const d of sides){
          b.tube([[x+d*.94,0,.62],[x+d*.74,1.79,.62],[x+d*.67,3.19,.62],[x+d*.67,5.03,.62]],.085,white);
          b.box(.086,5.04,.74,white,x+d*.657,0,.11);
        }
        b.box(.046,5,.03,'#CEE9F7',x,0,.65);
      }
      b.ext([[-3.97,.41],[-3.44,-.06],[2.99,-.06],[3.58,.073],[4.05,.42],[4.08,.54],[-3.98,.54]],1.62,white,0,5,0);
      b.ext([[-3.98,.32],[3.9,.32],[4.08,.49],[-3.98,.49]],1.65,'#497C9D',0,5,0);
      b.box(8.12,.063,1.69,'#66E6E7',.055,5.51,0,lit);
      for(let j=0;j<31;j++)b.box(.024,.146,.039,white,-3.87+j*.258,5.344,.825);
      b.box(7.21,.054,1.58,'#86A7C7',-.12,4.96,0);
      b.box(6.7,.07,1.59,'#E6B595',-.11,4.912,0,{glow:.86});
      b.box(7.56,.078,1.22,'#338477',.02,5.575,0);
      for(const x of [-3.26,-2.82,-1.48,-1.06,-.76,1.68,2.08,2.44,2.83]){
        b.cyl(.027,.039,.19,'#775443',x,5.63,0,{n:5});
        b.sph(.16,'#3D9175',x,5.87,0,{...small,sy:.84});
      }
      b.box(1.34,.24,.68,white,.39,5.61,0);
      b.cyl(.027,.042,.665,white,-1.96,5.65,0,{n:7});
      b.sph(.055,coral,-1.96,6.312,0,bulb);
      b.box(1.14,.095,.69,gold,.39,5.68,0,lit);
      b.box(6.76,.56,1.43,'#467DA1',0,-.08,0);
      b.box(6.72,.092,1.45,gold,0,.42,0,lit);
    });
    for(const [x,z,s,c] of [[2.21,-5.41,.7,mint],[4.66,-6.02,.83,pink],[6.26,-4.95,.65,'#91B7FF']]){
      b.on(x,z,{s},b=>{
        b.lathe([[.43,0],[.27,1.31],[.33,2.28],[.62,2.74],[1.13,3.26],[1.22,3.39]],'#5B3968');
        b.dome(1.18,'#8C4687',0,3.37,0,{sy:.25,n:14});
        for(let i=0;i<12;i++){
          const a=i*pi/6;
          b.at(0,0,0,{ry:a},b=>{
            b.tube([[.46,0,0],[.29,1.58,0],[.48,2.54,0],[1.22,3.41,0],[1.47,3.65,0]],.037,'#D4669E',{seg:9});
            b.tube([[.46,2.48,0],[.95,2.9,.25],[1.21,3.34,.32]],.02,c,{glow:1,seg:5});
            b.sph(.064,c,1.47,3.65,0,bulb);
          });
        }
        for(const [r,y] of [[1.45,3.65],[1.22,3.4],[.57,2.65],[.28,1.6]])b.tor(r,.035,c,0,y,0,{rx:pi/2,n:26,m:5,glow:1.15});
      });
    }
    // The promenade follows the bay in two shallow arcs of brass.
    for(const d of sides)for(let j=0;j<2;j++){
      const path=Array.from({length:16},(_,i)=>{
        const x=d*(.42+.45*i);
        return [x,k.arcY(x)+.009,4.87-.061*x*x-.115*j];
      });
      b.tube(path,.015,j?'#8497A4':'#DABF84',{seg:22});
    }
    for(const x of [-6.46,-4.77,5.96]){
      k.railing(b,x,-.62,{w:x>0?2.36:1.72,h:.54,c:'#305165',cap:'#DEF6F7',n:5});
    }
    for(const x of [-5.59,5.72]){
      k.streetlamp(b,x,.21,{style:'globe',h:2.06,frame:'#2C5365'});
      k.planter(b,x+.73*Math.sign(x),.16,{c:'#D2BB98',flower:'#F59BC7'});
    }
    k.bench(b,-6.97,2.28,{ry:1.42,w:1.86,c:'#BF6B46'});
    for(const [x,z,s] of [[-6.93,3.86,1.16],[-6.05,4.49,.77],[6.96,1.57,.96],[6.97,2.34,1.18],[6.91,3.19,.88]]){
      k.planter(b,x,z,{s,flower:x<0?pink:'#E597F3',c:'#347F86'});
    }
    // Low glints lead from the two onlookers to the wishing spheres.
    k.pool(b,-3.63,-.43,1.88,'#FFAC55',.42,.24);
    for(const x of [-3.6,-2.13])b.on(x,-.57,{},b=>{
      b.cyl(.081,.123,.57,ink,0,0,0,{n:10});
      b.cyl(.079,.081,.14,'#FFEAB3',0,.57,0,{n:10,glow:1.55});
      b.cyl(.086,.098,.053,ink,0,.7,0,{n:10});
    });
    k.puddle(b,4.63,.98,{w:1.26,d:.76,c:'#326384',light:'#A7EFFF'});
    k.puddle(b,-5.3,1.47,{w:1.23,d:.63,light:'#FFCF8A'});
    k.pool(b,3.77,.25,1.63,'#7AE8FF',.51,.21);
    // The Merlion at the edge of the promenade.
    b.on(4.21,-.57,{},b=>{
      b.cyl(.84,.99,.22,'#406398',0,0,0);
      b.cyl(.75,.82,.16,'#99DFEA',0,.21,0);
      b.cyl(.61,.72,.24,cream,0,.36,0);
      b.tube([[.69,.55,0],[.21,.77,0],[-.04,1.18,0],[.015,1.67,0]],.36,'#E1F1FA',{seg:14});
      b.ext([[.17,.54],[.79,.86],[1.03,1.18],[1.02,.76],[1.25,.58],[.82,.48]],.27,'#D4E5F8',0,0,0);
      for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)
        b.sph(.124,'#B2D6EA',i*.187+(3-j)**2*.031,.75+j*.21,.325,{...small,sz:.59});
      b.sph(.52,cream,-.09,2.02,0);
      for(let i=0;i<8;i++){
        const a=-1.05+i*.46;
        b.sph(.19,'#E8F0FF',.045+.425*Math.cos(a),2.02+.506*Math.sin(a),.035,{n:10,m:6,sz:1.85});
      }
      b.sph(.17,cream,.03,2.43,.34,{...small,sz:.66});
      b.sph(.107,'#ADCBE6',.024,2.445,.435,small);
      b.sph(.065,ink,-.397,2.19,.364,small);
      b.sph(.246,cream,-.504,2.043,.038,{sy:.77,sz:1.3});
      b.sph(.092,'#739DB6',-.681,2.139,.093,small);
      b.sph(.136,ink,-.538,1.877,.05,{sy:.7,sz:1.7});
      b.sph(.21,cream,-.458,1.757,0,{sy:.56,sz:1.29});
    });
    b.tube(Array.from({length:11},(_,i)=>jet(i/10)),.063,'#A7EFFF',{glow:1,seg:18});
    for(let i=0;i<7;i++)b.sph(.104,'#B5F8FF',1.2+.22*Math.cos(i*.9),.121,-1.66+.16*Math.sin(i*.9),{...bulb,sy:.63});
  },
  dyn(add,k){
    ripples(add,k,[[-6.1,'#76B3DC',1],[-3.95,gold,1.05],[-1.95,'#81DEFF',1.44],[.06,gold,1.01],[2.25,mint,1.09],[4.41,'#FE8BCE',1.66],[6.16,'#7C94E1',1.15]]);
    // New Year wishes, projected as drawings of light that climb the three towers.
    const heart=Array.from({length:25},(_,i)=>{const a=i*pi/12;return [.03*16*Math.sin(a)**3,.03*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),0]});
    const star=Array.from({length:11},(_,i)=>{const a=i*pi/5,r=i%2?.21:.5;return [r*Math.sin(a),r*Math.cos(a),0]});
    for(let i=0;i<6;i++){
      const x=-3.92+1.95*(i%3),c=[pink,gold,mint,cream,pink,gold][i];
      add(b=>b.tube(i%2?star:heart,.05,c,{glow:1.5,seg:i%2?40:30}),(m,{t})=>{
        const u=(t*.085+i*.5+(i%3)*.17)%1;
        m.position.set(x,k.arcY(x)+.75+3.35*u,-4.98);
        m.scale.setScalar(.86*Math.min(1,5*Math.sin(u*pi)));
      });
    }
    for(let i=0;i<3;i++)add(b=>{
      b.sph(.069,'#EFFCFF',0,0,0,bulb);
      b.sph(.042,'#9ADFFF',.06,-.082,.096,bulb);
    },(m,{t})=>m.position.set(...jet((t*1.22+i/3)%1)));
    add(b=>b.tor(.4,.028,'#90DAFF',0,0,0,{rx:pi/2,n:22,m:5,glow:1}),(m,{t})=>{
      const u=t*1.5%1;
      m.position.set(1.2,.091,-1.66);
      m.scale.set(.4+u,1-u,.4+u);
    });
  }
},

bangkok:{
  ground:'#9D6952',floor:'planks',rim:'#603950',wear:'summer',reg:'ea',
  people:[
    {reg:'mix',f:1,pl:'bowl',pre:'eat',act:'eat',top:'#E05C44',hat:false},
    {kid:1,top:'#F9BE45',pr:'spark',act:'spark',hat:'cap',hatC:'#DF5637'},
    {fixed:[2.98,.83,-2.16],f:0,age:'adult',pr:'phone',top:'#3F5DA8',always:1,act:'phone',hat:false,style:'short'},
    {fixed:[2.03,1.42,-2.35],f:1,age:'teen',top:'#46BA9B',stripe:cream,act:'up',always:1,hat:false,style:'braids'},
    {f:1,top:'#CF5367',pr:'glass',act:'toast',hat:false,style:'bob'},
    {f:0,top:'#785396',age:'grandparent',glasses:1,act:'clap',hat:false},
    {kid:1,f:0,act:'jump',hat:'cap',hatC:'#368AAC',top:'#F47958'},
    {reg:'sa',pr:'spark',top:'#F0DEBE',act:'spark',hat:false},
    {f:0,age:'adult',top:'#30728D',stripe:gold,act:'up',pre:'up',hat:false}
  ],
  build(b,k){
    river(b,k,'#21597A');
    city(b,k,[[-6.72,2.38,1.29,-6.49],[-5.48,2.88,.94,-7.3],[2.65,1.39,.86,-7.21],[4.01,2.14,1.45,-6.98],[5.41,3.7,1.18,-6.76],[6.76,2.71,1.08,-5.65]]);
    // Porcelain prangs on the far bank, with crenellated terraces below.
    b.on(-1.43,-5.99,{},b=>{
      const ivory='#FFEAB8',trim='#B76841';
      const spire=(x,z,s)=>b.at(x,.36,z,{s},b=>{
        const n=s<.5?8:12;
        b.lathe([[1.25,0],[1.21,.63],[.98,.84],[.92,1.63],[.73,2.16],[.725,2.55],[.62,3.16],[.53,3.86],[.32,4.76],[.17,5.37],[0,5.75]],ivory,0,0,0,{n});
        for(const [r,y] of [[1.22,.42],[1.1,.78],[.97,1.22],[.88,1.76],[.76,2.22],[.739,2.66],[.67,3.13],[.58,3.72],[.48,4.24],[.34,4.76],[.24,5.17]]){
          if(s>=.5)b.cyl(r*.95,r,.105,trim,0,y,0,{n});
          b.cyl(r,r+.026,.052,gold,0,y+.105,0,{n,glow:1.15});
        }
        if(s>=.5)for(let j=0;j<12;j++)b.at(0,0,0,{ry:j*pi/6},b=>{
          b.cone(.129,.63,ivory,1.02,.83,0,{n:5});
          b.cone(.094,.48,ivory,.82,1.88,0,{n:5});
          b.rod([.714,2.66,0],[.485,4.24,0],.044,'#FFF1C9');
          b.rod([.485,4.24,0],[.17,5.4,0],.039,'#FFF1C9');
          b.sph(.078,'#38837A',.69,2.87,0,small);
          b.sph(.093,'#C05738',.575,3.49,0,{...small,sy:1.55});
          b.sph(.048,'#FFD681',.65,3.49,0,bulb);
          if(j%3===0){
            b.box(.094,.64,.31,'#894430',.894,1.338,0,{bevel:.025});
            b.box(.124,.48,.18,'#FFB453',.912,1.38,0,lit);
            b.cone(.229,.58,ivory,.942,1.94,0,{n:5});
            b.cone(.168,.46,'#F9B843',.942,2.08,0,{n:5});
          }
          if(s===1){
            for(const d of sides)b.box(.085,.124,.114,'#32918A',1.148,.63,d*.115,{rz:pi/4});
            b.cone(.093,.31,ivory,.59,3.85,0,{n:5});
            b.rod([.55,3.85,0],[.28,4.87,0],.024,'#FFCC6C',{glow:1.18});
          }
        });
        b.cone(.136,.89,'#EFAD35',0,5.49,0,{n:8});
        for(const d of sides)b.tube([[0,5.71,0],[d*.167,5.9,0],[d*.162,6.12,0]],.027,'#FFB737',{seg:5,glow:1.04});
        for(let i=0;i<4;i++)b.cyl(.16-i*.026,.174-i*.026,.057,gold,0,5.47+i*.158,0,{n:10});
        b.sph(.077,gold,0,6.36,0,bulb);
      });
      b.box(6.73,.54,1.93,ivory,0,-.08,0);
      b.box(6.92,.1,2.06,trim,0,.42,0);
      spire(0,0,1);
      for(const d of sides){spire(d*2.19,-.12,.62);spire(d*1.35,.72,.34)}
      for(let j=0;j<6;j++){
        const w=.95-.077*j,z=1.26-.081*j;
        b.box(w,.14,.12,'#995332',0,.52+j*.136,z);
        b.box(w+.05,.049,.16,ivory,0,.61+j*.136,z);
      }
      for(const d of sides)b.rod([d*.57,.56,1.32],[d*.316,1.47,.85],.081,ivory);
      for(const x of [-2.32,0,2.32])k.pool(b,x,.73,1.59,'#FF962A',.68,1.36);
      for(let i=-10;i<=10;i++)b.cone(.11,.29,ivory,i*.318,.51,1,{n:5});
    });
    // Warm tiled riverside pavilion, with a white colonnade under the eaves.
    b.on(3.92,-5.5,{ry:-.135},b=>{
      b.box(3.25,.25,1.13,'#B58667',0,0,0);
      b.box(2.94,1.18,.73,'#963F34',0,.25,0);
      for(let i=-3;i<=3;i++){
        b.box(.34,.81,.04,'#FFB64E',i*.43,.37,.391,{glow:.93});
        b.box(.077,.99,.084,cream,i*.43,.25,.588);
      }
      for(let j=0;j<2;j++){
        const y=1.25+j*.36,w=3.56-.55*j;
        hip(b,k,w,w*.45,w-.93,.51,y,j?'#AB412D':'#287A65');
        b.box(w-.85,.063,.149,'#FEC557',0,y+.475,0);
        b.box(w,.059,w*.45,gold,0,y,0,{glow:.88});
        for(const d of sides)b.tube([[d*(w/2-.48),y+.51,0],[d*(w/2-.29),y+.63,0],[d*(w/2-.22),y+.85,0]],.034,gold,{seg:6});
      }
    });
    k.palm(b,-5.59,-5.08,.94);
    k.palm(b,5.53,-5.16,1.02);
    for(const [x,s] of [[-6.52,.79],[-5.11,.66],[2.09,.73],[5.69,.67],[6.47,.84]])k.tree(b,x,-5.02,s,'#2E776B');
    // Parked three-wheeler, open on the passenger side.
    b.on(-5.31,-.5,{ry:-.41,s:.91},b=>{
      k.footprint(b,-.09,0,2.35,1.17);
      k.pool(b,1.36,.41,1.76,'#FFC455',.57,.38);
      const blue='#1F66AB',red='#D5384D',yellow='#FFBF37';
      for(const z of [-.47,.47])wheel(b,-.81,.303,z);
      wheel(b,1.12,.308,0);
      b.box(2.04,.2,1.02,blue,-.25,.34,0);
      b.box(.45,.32,1.11,blue,-1.11,.5,0);
      b.box(.69,.17,.98,red,-.8,.65,0);
      b.box(.16,.59,1.01,red,-1.14,.8,0,{rz:.14});
      b.box(.38,.28,.59,ink,.18,.5,0);
      b.rod([.786,.73,0],[.48,1.04,0],.04,ink);
      b.rod([.48,1.04,-.29],[.48,1.04,.29],.042,ink);
      b.sph(.113,cream,1.037,.839,0,bulb);
      for(const z of [-.54,.54])b.rod([-.42,.62,z],[-.42,1.64,z],.033,'#FFB941');
      b.box(.6,.11,.73,red,.14,.77,0);
      b.box(.24,.47,.97,blue,.875,.54,0,{rz:.2});
      b.box(.18,.09,1.04,yellow,.97,.74,0);
      b.box(.072,.55,.88,'#71AFCD',.784,1.02,0,{rz:.27});
      for(const z of [-.51,.51]){
        b.rod([-1.27,.52,z],[-1.21,1.7,z],.05,yellow);
        b.rod([1.13,.37,0],[.65,1.67,z],.038,'#C6DAEA');
        b.rod([-1.27,.61,z],[-.45,.61,z],.06,yellow);
        b.sph(.081,cream,1.031,.904,z*.77,bulb);
      }
      b.box(2.37,.19,1.38,blue,-.31,1.61,0);
      b.box(2.39,.057,1.42,yellow,-.31,1.59,0);
      b.box(2.25,.082,1.28,red,-.31,1.79,0);
      b.box(.21,.068,.134,blue,.789,1.124,.512);
      b.rod([.82,1.17,.54],[.67,1.37,.68],.026,ink);
      b.sph(.116,'#BDD4E2',.669,1.38,.68,{...small,sx:.33,ry:-.65});
      for(let i=0;i<8;i++)b.sph(.047,i%3?gold:coral,1.036,.93-.28*Math.sin(pi*i/7),.26-.08*i,small);
      for(const x of [-1.21,-.5,.34])b.sph(.047,cream,x,1.67,.703,bulb);
    });
    b.on(5.5,-.48,{ry:-.14},b=>{
      k.footprint(b,0,0,2.28,.88);
      k.pool(b,0,.61,1.83,'#FF973D',.62,1.13);
      k.pool(b,-.36,1.05,1.63,'#FFB54C',.47,.27);
      for(const x of [-.8,.8])wheel(b,x,.28,.35);
      b.box(2.27,.61,.98,'#3B948B',0,.36,0);
      b.box(2.46,.1,1.04,'#B9D2D1',0,.96,0);
      b.box(2.26,.089,1,gold,0,.79,0);
      for(const x of [-1.03,1.03])b.rod([x,.94,0],[x,2.28,0],.045,ink);
      for(let i=-3;i<=3;i++){
        const c=i%2?'#FFB742':'#E25944';
        b.box(.4,.12,1.44,c,i*.4,2.19,0,{rx:.14,hard:1});
        b.box(.4,.21,.05,c,i*.4,1.98,.69);
      }
      b.box(2.11,.06,.12,cream,0,2.12,.34,lit);
      b.box(1.12,.14,.69,ink,-.43,1.06,0);
      for(let i=0;i<6;i++){
        const x=-.86+i*.17;
        b.rod([x,1.21,-.22],[x,1.21,.56],.021,cream);
        for(let j=0;j<3;j++)b.sph(.088,j===1?'#F0AB32':'#C85D2F',x,1.26,j*.18-.12,small);
      }
      b.dome(.364,'#455567',.59,1.36,0,{rx:pi,sy:.83});
      b.cyl(.334,.3,.04,'#FFA23F',.59,1.34,0);
      b.rod([.76,1.28,0],[1.02,1.71,0],.035,'#824731');
    });
    b.on(5.5,-.48,{ry:-.14},b=>k.bulbs(b,-1.28,1.28,2.05,.691,9,.248,[gold,coral]));
    k.streetlamp(b,-6.96,.25,{style:'swan',h:2.41});
    k.streetlamp(b,3.73,-.35,{style:'cage',h:2.35});
    k.puddle(b,-4.74,1.43,{w:1.48,d:.7,c:'#5B4549',light:'#FBA853'});
    k.puddle(b,4.85,1.27,{w:1.22,d:.66,c:'#69444B',light:'#FFCC6A'});
    k.planter(b,6.98,.71,{flower:gold,c:'#2A8878'});
    k.crate(b,6.99,1.62,{ry:-.27});
    k.barrel(b,-6.95,1.59,{s:.86});
    k.planter(b,-6.85,2.46,{flower:'#F15F4A',c:'#BD6944'});
    for(const d of sides){
      const x=d*6.92;
      for(const z of [3.39,4.46])b.on(x,z,{},b=>{
        b.cyl(.103,.134,.49,'#714632',0,0,0,{n:9});
        b.cyl(.121,.122,.094,'#DB9C5C',0,.312,0,{n:9});
        b.tor(.113,.023,'#D6A679',-d*.104,.24,0,{n:10,m:4,ry:pi/2});
      });
      b.on(x,3.39,{},b=>b.tube([[0,.35,0],[.026,.206,.51],[0,.35,1.07]],.027,'#E7BF8E',{seg:7}));
      k.slab(b,d*6.47-.019,d*6.47+.019,.23,4.85,'#673929',.005);
    }
    k.lantern(b,-6.92,4.46,{y:.49,s:.88});
    // Sunken fasteners down the edges of the jetty.
    for(const d of sides)for(let i=0;i<19;i++)b.on(d*6.28,.34+i*.235,{},b=>b.cyl(.029,.029,.01,'#53413F',0,.002,0,{n:6}));
  },
  dyn(add,k){
    ripples(add,k,[[-5.34,'#77BCE6',1.31],[-3.72,'#E78E63',1.3],[-1.42,gold,1.8],[-.21,'#FFB247',.75],[.79,gold,1.14],[3.1,'#77BCE6',1.64],[5.49,'#F68B78',1.45]]);
    add(b=>{
      b.ext([[-1.87,.31],[-1.52,-.04],[1.27,-.04],[1.91,.54],[2.02,.86],[1.51,.52],[1.12,.37]],.76,'#BA5632',0,0,0);
      for(const z of [-.389,.389]){
        for(const [h,c] of [[.1,'#2CA291'],[.205,'#FFC13A'],[.31,'#EF493C']])
          b.tube([[-1.61,h,z],[.12,h-.02,z],[1.18,h+.014,z],[1.83,h+.36,z]],.039,c,{seg:12});
        for(const x of [-.73,.82])b.rod([x,.32,z],[x,1.14,z],.031,'#754736');
      }
      b.box(1.91,.101,1.06,'#E35338',.05,1.13,0);
      b.box(1.98,.084,1.08,'#FFB941',.05,1.07,0);
      b.box(.6,.29,.52,'#30445F',-1.6,.37,0);
      b.rod([-1.5,.57,0],[-2.65,.025,0],.05,'#818592');
      b.sph(.22,'#238879',-1.13,.58,0,{...small,sy:1.5});
      b.sph(.175,'#C7895A',-1.11,.972,0,small);
      b.dome(.202,'#F1BD54',-1.11,.986,0,{n:8});
      b.rod([-1.19,.72,0],[-1.45,.65,0],.063,'#D89664');
      for(let i=0;i<5;i++)b.sph(.077,i%2?pink:gold,1.88-i*.043,.74-i*.088,.396,bulb);
      for(let i=0;i<5;i++)b.sph(.12,'#9FDFEF',-1.87-i*.19,.053,.17*Math.cos(i*3),{...small,sy:.47});
      for(const d of sides)b.tube([[-2.65,.016,.64*d],[-1.28,.039,.488*d],[.21,.015,.43*d],[1.33,.038,.34*d]],.022,'#FDBF69',{seg:8,glow:.94});
    },crossing(k,-2.58,1.1,5.85,2.82,true));
  }
},
jakarta:{
  ground:'#827589',floor:'basalt',rim:'#494071',wear:'summer',reg:'pac',
  people:[
    {fixed:[.56,4.14,-.38],f:1,top:'#F36E55',pr:'horn',always:1,act:'horn',style:'pony',hat:false},
    {fixed:[-.53,4.02,.58],kid:1,pr:'horn',top:'#39A389',always:1,act:'horn',hat:'cap',hatC:'#FFC348'},
    {f:0,age:'teen',top:'#2C579D',stripe:cream,act:'dance',hat:false,style:'buzz'},
    {reg:'ea',f:1,age:'adult',top:'#EEB842',pr:'horn',pre:'horn',act:'horn',hat:false},
    {f:1,scarfHead:'#6B5295',dress:1,top:'#966FBE',act:'clap',hat:false},
    {f:0,top:'#397F83',age:'grandparent',glasses:1,act:'wave',hat:false},
    {kid:1,reg:'mix',pr:'horn',top:'#D95453',pre:'horn',act:'jump',hat:'party',hatC:'#4587AE'},
    {fixed:[-3.98,1.51,.7],f:0,age:'adult',top:'#E78649',pr:'horn',act:'horn',always:1,hat:false},
    {f:1,age:'teen',top:'#F7E5CB',act:'cheer',style:'bob',hat:false}
  ],
  build(b,k){
    k.slab(b,-7.5,7.5,-6.5,-1,'#447B6A',.02);
    k.slab(b,-7.5,7.5,-1.21,-.97,'#C6B28A',.04);
    city(b,k,[[-6.58,3.6,1.34,-5.24],[-5.22,2.25,1.17,-6.69],[-4.04,3.36,.98,-7.27],[-.61,1.81,1.11,-7.23],[1.84,2.37,1.63,-6.35],[3.33,3.78,1.05,-5.53],[4.69,2.45,1.24,-6.59],[6.36,3.39,1.65,-5.42]]);
    b.on(-2.31,-3.85,{ry:-.24,s:.958},b=>{
      const stone='#F8EBD7',shade='#BECFDE';
      const square=(a,d,h,c,y,o)=>b.cyl(a*Math.SQRT2,d*Math.SQRT2,h,c,0,y,0,{n:4,ry:pi/4,...o});
      square(1.97,2.22,.42,shade,0);
      square(1.48,1.83,.34,stone,.42);
      k.steps(b,0,1.41,{w:1.04,h:.76,n:6,d:1.14,c:'#C5BBAA'});
      for(const d of sides){
        b.rod([d*.57,.04,2.51],[d*.57,.83,1.48],.062,cream);
        k.pool(b,d*.97,1.99,1.16,'#FFB242',.47,.36);
      }
      square(1.27,1.27,.5,'#486996',.76);
      for(let j=0;j<4;j++)b.at(0,0,0,{ry:j*pi/2},b=>{
        for(let i=-4;i<=4;i++)b.box(.095,.49,.11,stone,i*.293,.76,1.264);
      });
      square(1.85,1.29,.26,stone,1.24);
      square(1.91,1.91,.068,gold,1.5,lit);
      square(1.91,1.91,.115,shade,1.568);
      square(.3,.51,4.12,stone,1.68);
      for(let j=0;j<4;j++)b.at(0,0,0,{ry:j*pi/2},b=>{
        for(const d of sides)b.rod([d*.421,1.71,.51],[d*.231,5.75,.301],.023,'#D6C596');
      });
      square(.627,.307,.223,stone,5.77);
      square(.65,.65,.065,gold,5.99,lit);
      square(.5,.5,.22,'#446287',6.055);
      for(let j=0;j<4;j++)b.at(0,0,0,{ry:j*pi/2},b=>{
        for(let i=-2;i<=2;i++)b.box(.024,.218,.048,stone,i*.218,6.057,.503);
      });
      square(.565,.565,.081,stone,6.27);
      square(.238,.35,.14,'#B98041',6.35);
      // A curling gilded flame above the observation deck.
      b.ext([[-.07,0],[-.326,.15],[-.385,.37],[-.314,.63],[-.261,.42],[-.121,.65],[-.14,.91],[.026,1.18],[.086,.86],[.27,.63],[.28,.39],[.385,.57],[.357,.24],[.201,.051]],.33,'#FFB022',0,6.46,0,{glow:1.04});
      b.ext([[-.1,0],[-.22,.21],[-.02,.52],[.006,.76],[.19,.47],[.17,.169],[.085,.024]],.36,'#FFE477',0,6.49,0,lit);
    });
    k.palm(b,-6.28,-2.68,1.19);k.palm(b,5.29,-2.98,1.21);
    for(const [x,s] of [[-5.06,.77],[.74,.81],[1.94,.97],[5.28,.81],[6.82,.66]])k.tree(b,x,-3.04,s,'#397B61');
    // The fold-up table is still set for making horns. One roll of
    // lacquered paper lies open beside the bundles tied with string.
    k.table(b,-5.29,-.13,'#B36B3C');
    k.pool(b,-5.24,.099,1.59,'#FFB452',.48,.76);
    k.crate(b,-4.31,-.27,{h:.424,ry:.17,w:.5});
    k.lantern(b,-4.31,-.27,{y:.424});
    for(const d of sides){
      const x=-2.21+d*.86;
      k.bush(b,x,-.92,{w:.78,c:'#318761'});
      k.flowers(b,x,-.86,{n:7,y:.25,c:gold});
    }
    b.on(-5.29,-.13,{},b=>{
      b.box(.74,.026,.55,'#F7D5A5',-.16,.694,0,{ry:.11});
      b.box(.62,.024,.52,'#E54459',-.147,.72,0,{ry:-.09});
      b.cyl(.063,.063,.53,cream,-.432,.797,.003,{rx:pi/2,n:9,mid:1});
      b.cyl(.14,.125,.203,'#1D786D',.38,.69,-.02,{n:10});
      for(let i=0;i<5;i++){
        const a=i*2*pi/5;
        b.rod([.38,.84,-.02],[.38+.19*Math.cos(a),1.22+.1*Math.sin(i),.19*Math.sin(a)-.02],.046,festive[i]);
      }
    });
    for(let i=0;i<4;i++){
      const x=-6.08+i*.346;
      b.on(x,-.681,{rz:x/k.R},b=>{
        const u=(x+6.99)/3.25,y=2.34-.84*u*(1-u);
        b.rod([0,y,0],[0,y-.261,0],.014,'#E89E66');
        b.cyl(.05,.178,.41,festive[i],0,y-.656,0,{n:10});
        b.cyl(.18,.18,.043,gold,0,y-.652,0,{n:10,glow:1.04});
      });
    }
    k.bicycle(b,-6.96,1.22,{ry:1.41,c:'#F48A50'});
    k.bench(b,-6.98,3.31,{ry:1.48,c:'#C88E59',w:1.58});
    k.streetlamp(b,-6.33,-.18,{h:2.52,style:'swan'});
    k.streetlamp(b,6.43,.04,{h:2.29,style:'globe'});
    k.puddle(b,-5.24,1.01,{w:1.37,d:.69,light:'#FFBF6A'});
    k.puddle(b,5.63,2.18,{w:1.61,d:.84,light:'#FFC34C'});
    k.planter(b,6.99,1.08,{flower:'#FFC341',c:'#8F4143'});
    k.bush(b,6.99,3.24,{w:.97});
    k.flowers(b,6.92,3.44,{y:.23,n:7,c:coral});
    k.planter(b,-6.36,4.52,{s:.89,flower:gold});
    for(const [x,z,w] of [[-4.01,-1.14,1.14],[-5.21,-1.25,1.44],[-6.49,-1.14,1.13],[1.46,-1.25,1.25],[2.7,-1.34,1.15]])
      k.bush(b,x,z,{w,c:'#28785E'});
    for(const z of [.26,4.63]){
      k.slab(b,-7.46,7.46,z,z+.056,'#C8A379',.007);
      k.slab(b,-7.46,7.46,z+.083,z+.106,'#B1886B',.007);
    }
    const r=k.rng(904);
    for(const [cx,cz] of [[4.39,.53],[-5.66,.47],[3.73,.8]]){
      for(let i=0;i<9;i++){
        const x=cx+1.63*(r()-.5),z=cz+.62*(r()-.5);
        b.on(x,z,{ry:r()*pi},b=>b.ext([[-.063,0],[.093,0],[.082,.041],[-.027,.073]],.009,festive[i%5],0,.011,0,{rx:-pi/2}));
      }
    }
    k.crate(b,5.96,-.39,{h:.409,ry:-.16});
    k.lantern(b,5.96,-.39,{y:.409});
    b.on(cartX,-.55,{},b=>{
      k.footprint(b,0,0,2.41,.84);
      k.pool(b,-.28,.84,1.93,'#FFAA42',.58,.33);
      b.box(2.23,.062,.56,'#FFCE6B',0,.424,.04,{glow:1.58});
      for(const x of [-.94,.94])wheel(b,x,.36,.33);
      b.box(2.42,.65,.91,'#D9414D',0,.46,0);
      b.box(2.56,.105,.99,'#F9B843',0,1.09,0);
      b.box(2.47,.07,.94,cream,0,.62,0);
      for(let i=-3;i<=3;i++)star(b,.157,i%2?mint:gold,i*.323,.88,.467,lit);
      for(const d of sides){
        b.cyl(.029,.039,2.76,'#EFB55C',d*1.175,0,0,{n:7});
        k.lantern(b,d*1.175,.056,{y:1.28,s:.85,style:'paper'});
      }
      b.box(1.81,.131,.587,'#964536',0,1.17,0,{bevel:.025});
      b.box(1.84,.045,.593,gold,0,1.264,0);
      for(let i=-3;i<=3;i++){
        b.at(i*.232,1.19,i%2? .18:-.14,{rz:-i*.164},b=>{
          const c=['#E94351','#51DCC9','#FF9947','#E4509E','#41A4D9','#FFC643','#5AC657'][i+3];
          const h=i%2? .87:1.21;
          b.cyl(.205,.039,h,c,0,0,0,{n:12});
          b.cyl(.22,.22,.059,gold,0,h-.038,0,lit);
          b.cyl(.18,.18,.015,'#823C4D',0,h+.016,0);
          for(let j=1;j<=3;j++)b.cyl(.055+j*.04,.05+j*.04,.041,cream,0,h*j*.24,0,{n:10});
        });
      }
    });
    lights(b,k,-6.99,-3.74,2.65,-.69,9,.31,[coral,cream]);
    k.bunting(b,-6.99,-3.74,2.33,-.681,{colors:['#E53935',cream],n:11,sag:.21});
    k.railing(b,.64,-.83,{w:1.21,h:.61,c:'#385366'});
  },
  dyn(add,k){
    for(const d of sides){
      const pin=anchor(k,cartX,-.55,d*1.175,2.76,.06);
      add(b=>{
        for(let i=0;i<5;i++)b.at(0,0,0,{rz:i*pi*.4},b=>{
          b.ext([[0,0],[.12,.15],[.086,.376],[-.104,.32]],.036,festive[i],0,0,0,{glow:.96});
        });
        b.sph(.085,gold,0,0,.051,bulb);
      },(m,{t,s})=>{
        m.position.copy(pin);
        m.rotation.z=d*(1.9*t+.42*Math.sin(t*1.73)+(s>0?Math.min(s,120)*2:0));
      });
    }
  }
},

yangon:{
  ground:'#3F7366',floor:'grass',rim:'#314E5D',wear:'summer',reg:'ea',
  people:[
    {f:1,age:'adult',hat:false,top:'#E44D6E',act:'sing',pre:'sing',style:'pony',fixed:[stageX-.82,stageZ+.8,-.17],fy:.37},
    {f:0,age:'adult',hat:false,style:'sweep',top:'#498BA9',pl:'guitar',pre:'guitar',act:'guitar',fixed:[stageX+.82,stageZ+.8,-.31],fy:.37},
    {f:1,age:'adult',reg:'sa',top:'#FFBF38',act:'dance',style:'bob',hat:false},
    {kid:1,top:'#3F968B',act:'jump',hat:'party',hatC:'#FF906A'},
    {reg:'pac',top:'#DE5944',act:'clap',hat:false},
    {f:0,top:'#395195',pr:'cup',pre:'chat',act:'toast',age:'grandparent',glasses:1,hat:false},
    {f:1,age:'teen',top:'#B65685',act:'sway',hat:false,style:'braids'},
    {kid:1,top:'#FF8855',pr:'spark',act:'spark',hat:'cap',hatC:mint},
    {fixed:[1.63,1.28,1.91],f:0,top:'#E4E6CB',act:'cheer',pre:'clap',hat:false},
    {fixed:[2.64,1.81,2.44],kid:1,top:'#D45278',stripe:cream,act:'jump',pre:'up',hat:false}
  ],
  build(b,k){
    k.slab(b,-7.5,7.5,.75,4.89,'#916968',.026,{floor:'sandstone'});
    k.slab(b,-7.5,7.5,.72,.84,'#E4C784',.045);
    k.slab(b,-7.5,7.5,4.55,4.63,'#D6A579',.034);
    k.slab(b,-7.5,7.5,4.68,4.72,'#C69772',.034);
    k.house(b,-6.47,-5.88,1.52,2.11,1.5,'#B77866','#673B49','hip',{ry:.19,lit:.34});
    k.house(b,2.93,-6.33,1.8,1.82,1.34,'#A9705B','#60333A','hip',{ry:-.16});
    k.house(b,5.25,-5.65,2.29,2.58,1.67,'#9F855C','#724545','hip',{ry:-.25});
    // The stupa sits well behind the dark treeline on the horizon.
    b.on(-2.41,-6.43,{},b=>{
      const brass='#CD792A',amber='#FFB431',light='#FFE197';
      b.cyl(2.92,3.22,.82,'#425F53',0,0,0,{n:12});
      b.lathe([[2.76,.75],[2.58,1.03],[2.28,1.28],[2.13,1.54],[1.87,1.87],[1.71,2.31],[1.59,2.56],[1.27,2.78],[1.11,3.02],[1.04,3.43],[.91,3.78],[.74,4.06],[.41,4.29],[0,4.32]],amber,0,0,0,{n:32,shiny:1});
      for(const [r,y] of [[2.77,.82],[2.29,1.31],[2.11,1.62],[1.91,1.97],[1.81,2.24],[1.66,2.52],[.75,4.05],[.6,4.28]]){
        b.cyl(r-.035,r,.107,brass,0,y-.06,0,{n:24});
        b.cyl(r,r+.038,.064,'#FFC752',0,y,0,{n:24,glow:1.14});
      }
      // Rows of embossed lotus petals at the base of the spire.
      for(let j=0;j<20;j++)b.at(0,0,0,{ry:j*pi/10},b=>{
        b.sph(.105,'#F9B336',0,4.161,.647,{n:6,m:4,sy:1.49,sz:.58,rx:-.66});
        b.sph(.081,'#F6A335',0,4.422,.559,{n:6,m:4,sy:1.49,sz:.5,rx:-.28});
      });
      b.cone(.589,2.13,amber,0,4.29,0,{n:18});
      for(let i=0;i<8;i++){
        const r=.576-i*.061;
        b.cyl(r,r+.036,.055,light,0,4.38+i*.219,0,{n:16,glow:1.05});
      }
      b.cyl(.016,.09,1.15,gold,0,6.18,0,{n:8,glow:1});
      for(let i=0;i<5;i++){
        b.cone(.215-i*.031,.213,amber,0,6.22+.142*i,0,{n:10});
        b.cyl(.217-i*.031,.224-i*.031,.019,'#FFF1B7',0,6.217+.142*i,0,{n:10,glow:.96});
      }
      b.sph(.079,cream,0,7.36,0,bulb);
      for(let i=-5;i<=5;i++){
        const x=i*.57,z=Math.cos(i*.45)*1.69;
        const h=i%2?1.34:1.76;
        b.cyl(.18,.29,h,brass,x,.48,z,{n:8});
        b.dome(.305,amber,x,.46+h,z,{sy:1.33,n:10});
        b.cone(.154,.68,amber,x,.78+h,z,{n:8});
        b.sph(.049,gold,x,1.46+h,z,bulb);
      }
    });
    for(const [x,z,s] of [[-6.57,-3.75,1.08],[-5.16,-3.61,1.56],[-3.62,-3.15,.84],[-2.56,-3.18,.69],[-1.38,-3.33,.79],[.06,-3.46,1.09],[1.19,-3.83,1.28],[4.66,-3.75,1.47],[6.35,-3.23,1.29]]){
      k.tree(b,x,z,s,x<0?'#235D57':'#2C7263');
    }
    for(const [x,z,w] of [[-6.56,-2.53,1.48],[-4.53,-2.67,1.16],[-3.21,-2.37,1.56],[-1.93,-2.42,1.49],[-.44,-2.51,1.6],[.81,-2.61,1.32],[2.12,-2.59,1.61],[6.56,-1.76,1.36]]){
      k.bush(b,x,z,{w,c:'#28765F'});
      k.flowers(b,x,z+.29,{y:w*.35,n:6,c:x<0?gold:coral});
    }
    k.railing(b,-1.04,-1.14,{w:2.47,h:.56,c:'#826750'});
    k.streetlamp(b,.57,-.94,{style:'globe',h:2.09});
    k.bench(b,-6.97,1.88,{ry:1.52,w:1.67,c:'#BA6B3D'});
    k.planter(b,-6.92,3.37,{s:1.19,flower:'#FF8550'});
    k.planter(b,-6.23,3.74,{s:.83,flower:gold,c:'#50837B'});
    k.bush(b,6.95,1.89,{w:1.01});
    k.flowers(b,6.95,2.02,{y:.31,c:'#D45688'});
    k.puddle(b,-3.81,1.56,{w:1.44,d:.68,c:'#674759',light:'#FBC67C'});
    k.puddle(b,4.38,1.24,{w:1.81,d:.63,c:'#583D63',light:pink});
    // A tea stall's low red stools and enamel teapot.
    b.on(-4.75,-.53,{},b=>{
      b.cyl(.13,.31,.54,'#763C2C',0,0,0);
      b.cyl(.83,.83,.09,'#DB9151',0,.53,0,{n:24});
      for(const [x,z] of [[-1.11,.12],[1.11,.12],[0,-1.07],[-.65,.69],[.64,.69]]){
        b.box(.44,.082,.42,'#F9564F',x,.32,z);
        for(const d of sides)b.box(.085,.325,.31,'#BC3B45',x+d*.16,0,z,{rz:d*.13});
      }
      k.lantern(b,-.5,-.213,{y:.62,s:.81});
      b.sph(.21,mint,.04,.814,-.1,{sy:.92});
      b.tor(.145,.034,'#2C7671',-.159,.851,-.1,{m:5,n:14});
      b.tube([[.12,.78,-.1],[.31,.8,-.1],[.41,.99,-.1]],.052,mint,{seg:6});
      b.cyl(.087,.15,.058,'#1D766F',.04,.986,-.1);
      b.sph(.046,gold,.04,1.069,-.1,small);
      for(const x of [-.479,.026,.478]){
        b.cyl(.143,.118,.021,cream,x,.626,.341);
        b.cyl(.101,.071,.149,cream,x,.64,.341,{n:10});
        b.cyl(.086,.08,.019,'#954529',x,.774,.341,{n:10});
      }
    });
    k.lamp(b,-6.59,-.76);k.lamp(b,-2.82,-.79);
    k.pool(b,-4.79,.15,1.41,'#FEA04D',.38,.18);
    b.on(stageX,stageZ,{},b=>{
      k.pool(b,0,1.52,2.14,'#FFA35E',.51,.22);
      for(const d of sides)k.pool(b,d*1.6,1.19,1.34,'#FF7FBA',.45,.31);
      b.box(4.36,.41,2.36,'#483869',0,-.04,0);
      b.box(4.4,.043,2.4,'#D8A5E8',0,.32,0);
      b.box(4.359,.041,.046,'#FFC886',0,.264,1.19,{glow:1.48});
      for(let j=-7;j<=7;j++){
        b.box(.193,.193,.055,j%2?'#7F4180':'#754590',j*.28,.056,1.176,{bevel:.025});
        b.sph(.039,j%2?pink:gold,j*.28,.16,1.219,bulb);
      }
      for(let j=0;j<8;j++)b.box(4.22,.01,.024,'#86618A',0,.361,1.07-j*.24);
      b.box(3.88,2.81,.16,'#302855',0,.36,-.84);
      b.box(4.38,.22,1.34,'#864780',0,3.14,-.38);
      b.box(4.47,.062,1.39,'#C67699',0,3.33,-.38);
      b.box(4.39,.054,.072,'#F9AB77',0,3.261,.29,{glow:1.08});
      for(const d of sides){
        b.cyl(.086,.091,2.87,'#C4B7D9',d*1.98,.37,.11,{n:8});
        b.box(.53,1.09,.57,ink,d*1.79,.37,.55);
        for(const y of [.7,1.195]){
          b.cyl(.19,.19,.075,'#51617D',d*1.79,y,.84,{rx:pi/2,mid:1});
          b.tor(.151,.02,'#27284C',d*1.79,y,.88,{n:12,m:4});
          b.sph(.079,ink,d*1.79,y,.894,{...small,sz:.55});
        }
        for(let i=0;i<5;i++)b.sph(.063,festive[i],d*1.976,1.63+i*.307,.191,bulb);
      }
      for(let i=-5;i<=5;i++)b.sph(.093,festive[(i+5)%5],i*.38,3.141,.288,bulb);
      star(b,.414,gold,0,2.38,-.69,lit);
      b.tor(.622,.035,'#C988E8',0,2.38,-.67,{n:26,m:5,glow:1});
      b.cyl(.027,.043,1.12,ink,-.61,.37,1.13,{n:7});
      b.rod([-.61,1.48,1.13],[-.804,1.584,1.121],.036,ink);
      b.sph(.064,'#9DA4B0',-.804,1.584,1.121,small);
      for(const d of sides){
        b.box(.34,.094,.36,ink,d*1.48,.37,.93,{bevel:.02});
        b.cyl(.12,.148,.23,'#535885',d*1.48,.504,.948,{n:8,rx:.4});
        b.cyl(.111,.111,.023,d<0?'#F2A7C3':'#7FD1C7',d*1.48,.73,.996,{n:8,rx:.4,glow:1.58});
      }
    });
    k.crate(b,6.93,.48,{w:.59,d:.52,h:.381,ry:.26,c:'#865E4C'});
    k.lantern(b,6.93,.48,{y:.381});
    lights(b,k,-6.56,-.49,2.77,-1.88,15,.53,[coral,gold,cream]);
  },
  dyn(add,k){
    // Stage lights pulse behind the band and mark the final ten seconds.
    const base=anchor(k,stageX,stageZ,0,.69,-.68);
    for(let i=0;i<5;i++)add(b=>{
      for(const d of sides)b.box(.112,1,.072,festive[i],d*(.89+i*.188),0,0,lit);
    },(m,{t,s})=>{
      const u=Math.sin(t*4.8+i*1.1);
      m.position.copy(base);
      m.rotation.z=-stageX/k.R;
      m.scale.y=.5+(1+u)*(s<0? .46:.81);
    });
    const center=anchor(k,stageX,stageZ,0,2.38,-.61);
    add(b=>{
      for(let i=0;i<10;i++)b.sph(i===0? .116:.069,i===0?cream:festive[i%5],.622*Math.sin(i*pi/5),.622*Math.cos(i*pi/5),0,bulb);
    },(m,{s,t})=>{
      m.position.copy(center);
      // One full clockwise turn over the last ten seconds.
      const beat=Math.floor(s),u=s-beat;
      const phase=s< -10 ? (s+10)*.65 : s>=0 ? s*.65 : -(beat+u*u*(3-2*u))*pi/5;
      m.rotation.z=-stageX/k.R+phase;
    });
  }
}
};
