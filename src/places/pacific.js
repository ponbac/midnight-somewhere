const {sin,cos,PI}=Math, tau=2*PI;
const cream='#FFF2D8',gold='#FFD27A',red='#FF796B',mint='#7FD1C7',ink='#101A35';
const timber='#905338',darkWood='#60362E',steel='#3A5479',glass='#284769';
const lit={glow:1.35},dot={n:7,m:5},elder='#E7E2DC';

// A folded sheet between two polylines, with both sides visible.
function appendSheet(pos,left,right){
 const distinct=(a,b)=>a.some((n,i)=>n!==b[i]);
 for(let i=1;i<left.length;i++){
  const a=left[i-1],c=left[i],d=right[i-1],e=right[i];
  if(distinct(a,d)&&distinct(a,c))pos.push(...a,...c,...d,...d,...c,...a);
  if(distinct(c,e)&&distinct(d,e))pos.push(...d,...c,...e,...e,...c,...d);
 }
 return pos;
}
function facets(b,k,pos,col){
 const g=new k.THREE.BufferGeometry();
 g.setAttribute('position',new k.THREE.Float32BufferAttribute(pos,3));
 g.computeVertexNormals();
 b.geo(g,col);
}
function sheet(b,k,left,right,col){
 facets(b,k,appendSheet([],left,right),col);
}
function water(b,k,back,front,color,reflections=[]){
 k.slab(b,-7.5,7.5,back,front,color,.055,{water:true});
 const r=k.rng(271);
 for(let i=0;i<60;i++){
  const x=r()*14-7,z=back+r()*(front-back);
  b.on(x,z,{},b=>b.sph(.042,i%3?'#458CA6':'#80B7C0',0,.065,0,{sx:2+r()*6,sy:.28,n:6,m:3}));
 }
 for(const [x,c] of reflections)for(let i=0;i<9;i++){
  const u=i/9;
  b.on(x+.34*(r()-.5),back+(.08+.85*u)*(front-back),{},b=>
   b.sph(.04,c,0,.065,0,{glow:.85,sx:(4+6*r())*(1-.65*u),sy:.18,n:6,m:3}));
 }
}
function palm(b,k,x,z,h,bend){
 b.on(x,z,{s:h/4,rz:x/k.R},b=>{
  const trunk=u=>[bend*u*u,u*4-.1,.1*sin(PI*u)];
  for(let i=0;i<11;i++)b.rod(trunk(i/11),trunk((i+1)/11),.155-.005*i,i%2?timber:'#A7683A');
  for(let i=0;i<11;i++){
   const L=(i%2?1.38:1.86)*(1-.34*Math.max(0,cos(i*2.4)*Math.sign(x))),fall=i%2?.28:1.14;
   b.at(bend,3.87,0,{ry:i*2.4},b=>{
    const rib=u=>[L*u,2.4*u*(1-u)-fall*u*u,0];
    const c=['#269463','#508F46','#167A61','#61A557'][i%4];
    const blades=[];
    for(const s of [-1,1])for(let j=0;j<7;j++){
     const edge=u=>[L*(u+.079),rib(u)[1]-.12,s*(.055+.255*sin(PI*u))];
     const a=j/7,d=(j+1)/7;
     appendSheet(blades,[rib(a),rib(d)],[edge(a),edge(d-.027)]);
    }
    facets(b,k,blades,c);
    b.tube([0,.33,.67,1].map(rib),.025,'#78B463',{seg:7});
   });
  }
  for(let i=0;i<4;i++)b.sph(.145,'#B37834',bend+cos(i*PI/2)*.16,3.76-.09*(i%2),sin(i*PI/2)*.16,dot);
 });
}
function shrub(b,x,z,s=1,c='#3D9274'){
 b.on(x,z,{s},b=>{
  for(let i=-2;i<=2;i++)b.sph(.08,i%2?c:'#76AB65',i*.09,.17,.03*(i%2),{...dot,sy:3.1,rz:-i*.54});
 });
}
function rug(b,k,x,z,w,d,c,trim){
 k.slab(b,x-w/2,x+w/2,z-d/2,z+d/2,c,.025);
 for(const side of [-1,1])for(const offset of [.08,.19]){
  const X=x+side*(w/2-offset),Z=z+side*(d/2-offset);
  k.slab(b,X-.028,X+.028,z-d/2,z+d/2,trim,.031);
  k.slab(b,x-w/2,x+w/2,Z-.028,Z+.028,trim,.034);
 }
 for(let i=0;i<12;i++){
  const Z=z-d/2+(i+.5)*d/12;
  for(const side of [-1,1]){
   const X=x+side*(w/2+.03);
   k.slab(b,X-.04,X+.04,Z-.02,Z+.02,trim,.022);
  }
 }
}
function fruit(b,x,y,z){
 b.cyl(.35,.25,.085,cream,x,y,z);
 for(let i=0;i<8;i++)b.sph(.105,[red,'#F9B241','#91B954'][i%3],x+.19*cos(i*2.4),y+.13+.13*(i/8)**2,z+.19*sin(i*2.4),dot);
}
function picnic(b,k,x,z,c,cooler=false){
 rug(b,k,x,z,2.65,1.82,c,cream);
 for(const side of [-1,1])for(let i=-5;i<=5;i++)
  b.on(x+i*.226,z+side*.946,{},b=>b.box(.059,.017,.127,cream,0,.011,0,{ry:sin(i)*.12}));
 const side=Math.sign(x);
 k.footprint(b,x+side*.68,z-.31,1,.65);
 k.footprint(b,x-side*.14,z+.12,.76,.62);
 b.on(x+Math.sign(x)*.68,z-.31,{ry:x*.048},b=>{
  if(cooler){
   b.box(.92,.56,.58,'#229AB4',0,.03,0).box(.98,.15,.65,cream,0,.56,0);
   b.box(.5,.08,.08,cream,0,.39,.33);
   for(const a of [-.25,.25])b.box(.055,.18,.1,cream,a,.43,.33);
  }else{
   b.box(.82,.43,.56,'#B87539',0,.03,0);
   for(let i=0;i<4;i++)b.box(.84,.034,.58,'#F3B967',0,.105+i*.11,0);
   for(const z of [-.22,.22])b.tor(.29,.028,timber,0,.43,z,{arc:PI,n:14,m:5});
   b.rod([0,.72,-.23],[0,.72,.23],.047,darkWood);
   for(let j=-3;j<=3;j++)b.box(.026,.4,.586,'#DF9B4F',j*.104,.038,0);
   b.box(.87,.07,.61,cream,0,.44,0);
   for(let j=-3;j<=3;j++)b.box(.049,.016,.609,c,j*.116,.51,0);
   for(const a of [-.3,.3])b.box(.12,.22,.02,c,a,.29,.315);
  }
  fruit(b,-Math.sign(x)*.82,.03,.43);
  for(const a of [-.16,.16])b.cyl(.08,.063,.17,cream,a,.035,.59,{n:8});
 });
}
// A broken line of towers. Lights are grouped by floor, with occasional
// mechanical penthouses and bronze fins catching the edge of a façade.
function blocks(b,k,rows){
 const r=k.rng(602);
 rows.forEach(([x,h,w=1,z=-6.66],i)=>{
  const d=.77+r()*.47,wall=['#506392','#695D89','#456085','#466E90'][i%4];
  b.on(x,z,{ry:(i%3-1)*.19,rz:x/k.R},b=>{
   b.box(w,h+.12,d,wall,0,-.12,0,{bevel:.025});
   const n=Math.max(2,Math.round(w/.32)),dy=.44+r()*.14;
   for(let j=0;j*dy<h-.49;j++){
    const y=.18+j*dy,litRow=r()<.5;
    b.box(w-.058,.29,.034,glass,0,y,d/2,{hard:1});
    for(let a=0;a<n;a++){
     const x=((a+.5)/n-.5)*(w-.07);
     const on=r()<(litRow?.72:.16);
     b.box((w-.12)/n*.74,.21,.028,on?(r()<.25?'#EF995C':gold):'#3B5475',x,y+.04,d/2+.028,on?{glow:.88,noPool:1}:{hard:1});
    }
   }
   b.box(w+.061,.078,d+.071,i%2?'#8FA4BD':steel,0,h-.039,0);
   if(i%3===0)b.box(w*.72,.23,d*.68,wall,.034,h,0,{hard:1});
   if(i%3===1)for(const a of [-1,1])b.box(.059,h+.14,.12,'#8CA2BA',a*(w/2-.038),0,d/2,{hard:1});
   if(h>3.32){
    b.cyl(.013,.029,.42,'#B9B7C7',0,h,0,{n:5});
    b.sph(.035,red,0,h+.421,0,{...dot,glow:1.04});
   }
  });
 });
}
function floatAt(m,k,x,z,t,y=.036){
 // Apply the slope after the boat turns, so the waterline stays tangent.
 m.rotation.order='ZXY';
 m.position.set(x,k.arcY(x)+y+.012*sin(t*1.72),z);
 m.rotation.z=-x/k.R+.008*sin(t*1.47);
 m.rotation.x=.012*cos(t*1.2);
}
// Follow a narrow oval, with the bow tangent to the course in each turn.
function cruise(m,k,t,angle,cx,z,rx,rz){
 floatAt(m,k,cx+rx*cos(angle),z+rz*sin(angle),t);
 m.rotation.y=Math.atan2(-rz*cos(angle),-rx*sin(angle));
}
function wake(b,w){
 for(const s of [-1,1])for(let i=0;i<3;i++)
  b.sph(.038,'#B6E9EB',(.7-i*.65)*w,.031,s*(.38+i*.08),{...dot,sx:7+3*i,sy:.46,ry:s*.06});
}
function maneaba(b,k){
 b.on(-3.76,-3.72,{ry:.018,s:.89,rz:-3.76/k.R},b=>{
  b.box(6.32,.35,3.45,timber,0,-.17,0).box(6.45,.09,3.56,'#E6B96F',0,.18,0);
  for(const z of [-1.4,1.4]){
   for(const x of [-2.84,-1.16,1.16,2.84]){
    b.cyl(.105,.13,2.25,timber,x,.22,z,{n:8});
    for(const y of [.36,1.99,2.23])b.cyl(.14,.14,.12,'#E4B86C',x,y,z,{n:8});
    for(const s of [-1,1])b.rod([x,1.79,z],[x+s*.46,2.44,z],.05,darkWood);
   }
   b.box(6.64,.18,.17,darkWood,0,2.32,z);
  }
  for(const x of [-1.88,0,1.88]){
   b.box(.15,.16,3.77,timber,x,2.33,0);
   b.rod([x,2.4,0],[x,4.95,0],.07,darkWood);
   k.lantern(b,x,1.29,{y:1.56,style:'paper',c:'#FFBF59',s:1.19});
   b.cyl(.018,.018,.4,ink,x,1.975,1.29);
   k.pool(b,x,1.53,1.86,'#FFAC49',.48,.61);
  }
  k.steps(b,0,1.76,{w:2.16,d:.47,n:2,h:.26,c:'#C17A46'});
  for(let i=0;i<11;i++)b.box(.46,.018,2.57,i%2?'#B66B41':'#8F5334',(i-5)*.47,.27,0);
  for(const a of [-1,1]){
   k.crate(b,a*2.39,.42,{y:.336,w:.89,d:.71,h:.29});
   fruit(b,a*2.39,.626,.42);
   b.box(1.38,.054,2.79,'#A65739',a*2.11,.282,0);
  }
  // Layered courses of pandanus, hipped ends and a bound ridge.
  // Batch the individual straw highlights into just three folded meshes.
  const stalks=[[],[],[]];
  const r=k.rng(58);
  const corners=u=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([x,z])=>[x*(3.74-2.08*u),2.29+3.16*u,z*(2.14-2.1*u)]);
  for(let j=0;j<8;j++){
   const a=corners(j/8),d=corners((j+1)/8);
   for(const p of a){p[0]*=1.023;p[2]*=1.075;p[1]-=.085}
   sheet(b,k,a,d,j%2?'#CA8433':'#E3A649');
   for(let side=0;side<4;side++){
    const n=side===0?0:side%2?10:34;
    for(let i=0;i<n;i++){
     const t=(i+.5)/n;
     const at=pts=>pts[side].map((p,l)=>p*(1-t)+pts[side+1][l]*t);
     const low=at(a);low[1]-=r()*.12;
     const high=at(d);
     const edge=(p,sign)=>[p[0]+(side%2?0:sign*.035),p[1],p[2]+(side%2?sign*.035:0)];
     const mid=p=>[p[0]+(side===1?.037:side===3?-.037:0),p[1]+.016,p[2]+(side===2?.037:0)];
     const a0=edge(low,-1),b0=edge(high,-1),a1=mid(low),b1=mid(high),a2=edge(low,1),b2=edge(high,1);
     const points=[a0,b0,a1,b0,b1,a1,a1,b1,a2,b1,b2,a2];
     if(side!==1)points.reverse();
     for(const pt of points)stalks[i%3].push(...pt);
    }
   }
  }
  stalks.forEach((vertices,i)=>facets(b,k,vertices,['#F1BC5D','#BD7835','#E7A748'][i]));
  b.rod([-1.9,5.47,0],[1.9,5.47,0],.12,timber);
  for(let i=-8;i<=8;i++)b.rod([i*.216,5.47,0],[i*.216+.05,5.47,0],.135,gold);
 });
}
export default {
kiritimati:{ground:'#CE966C',floor:'sand',rim:'#824339',wear:'summer',reg:'pac',
 people:[
  {fixed:[-5.01,1.81,.68],fy:.025,hair:'#281D22',pre:'sing',act:'sing',always:1,top:'#D85858',dots:cream,f:1,style:'bun',hat:false},
  {fixed:[-3.85,1.06,.08],fy:.025,pre:'sway',act:'sing',top:'#2E867E',hair:elder,glasses:1,f:0,hat:false},
  {fixed:[-2.67,1.56,-.43],fy:.025,always:1,hair:'#251C18',pre:'clap',act:'sing',top:'#FFA945',kid:1,hat:false},
  {fixed:[4.66,1.36,-.96],pl:'fruit',pre:'carry',act:'carry',top:'#3F81B5',f:0,style:'curly',hat:false,age:'adult'},
  {fixed:[3.49,1.89,.91],pl:'bowl',pre:'eat',act:'eat',top:'#C34265',dress:1,f:1,hat:false,hair:'#301A15'},
  {pre:'clap',act:'dance',kid:1,top:mint,hair:'#2F231C',style:'curly',hat:false},
  {act:'clap',top:'#A25BA8',hair:'#251D19',hat:false,f:0},
  {fixed:[1.71,1.63,-.69],pre:'sing',act:'sway',top:cream,stripe:'#33777A',style:'curly',f:1,hat:false,age:'teen'},
  {fixed:[-.93,.86,.51],act:'sing',pre:'chat',top:'#ED805D',age:'adult',f:0,hat:'cap',hatC:'#497FB1'}],
 build(b,k){
  water(b,k,-7.45,-.43,'#187F93',[[1.42,mint],[3.89,gold],[5.3,cream]]);
  k.slab(b,-7.5,.41,-6.8,-.17,'#D6A36B',.09,{floor:'sand'});
  const rng=k.rng(43);
  // A stippled edge to the lagoon, and the low lights on the far shore.
  for(let i=0;i<21;i++){
   const x=.56+i*.33;
   b.on(x,-.44-.087*sin(x*3.1),{},b=>{
    b.sph(.42,'#D7A373',0,.005,.14,{sx:.91,sy:.2,sz:.71,n:9,m:5});
    b.sph(.27,'#A2D8C8',0,.057,-.12,{sx:1.17,sy:.041,sz:.49,n:8,m:4});
    b.sph(.043,'#D9ECE0',.09,.076,-.26-rng()*.16,{sx:2+rng()*3,sy:.27,n:6,m:3});
   });
  }
  k.slab(b,-7.5,7.5,-9.78,-6.6,'#7A6458',.134);
  for(const [x,w] of [[-6.64,1.58],[-4.71,2.67],[-2.8,1.84],[-.81,2.41],[.57,1.13],[2.51,1.69],[3.64,1.32],[5.49,1.68],[6.82,1.33]])
   k.bush(b,x,-7.55,{y:.13,w,c:'#1C6260'});
  for(const [x,h] of [[-.36,2.93],[.27,2.26]])b.on(x,-7.82,{},b=>{
   b.rod([0,.04,0],[.37,h,0],.066,darkWood);
   for(let j=0;j<8;j++)b.at(.37,h,0,{ry:j*2.4,s:h*.31},b=>{
    const rib=[[0,0,0],[.42,.165,0],[.85,-.051,0],[1,-.38,0]];
    for(const a of [-1,1])sheet(b,k,rib,[[0,0,0],[.44,.05,.18*a],[.82,-.1,.11*a],[1,-.38,0]],j%2?'#277366':'#337F63');
   });
  });
  for(let i=0;i<16;i++){
   const x=.401+.112*sin(i*.91),z=-.47-i*.38;
   b.on(x,z,{},b=>b.sph(.24,'#D9AF79',0,.02,0,{sx:1.28,sz:1.5,sy:.38,n:8,m:4}));
  }
  for(const [x,w,h] of [[1.45,1.34,.82],[4.63,1.61,.71],[6.36,1.27,1.02]])
   k.house(b,x,-7.32,w,h,1,'#C87B50','#593C43','hip',{lit:.65,ry:.17});
  maneaba(b,k);
  palm(b,k,-6.77,-.34,4.49,.21);
  palm(b,k,6.42,-.12,4.39,-.72);
  palm(b,k,5.63,-6.82,2.88,-.37);
  for(const a of [-1,1]){
   k.bush(b,a*6.79,.19,{w:1.14,c:'#267565'});
   k.flowers(b,a*6.32,.37,{c:'#FF805C'});
   k.bush(b,a*6.94,3.98,{w:1.12,c:'#207469'});
   shrub(b,a*6.38,4.39,1.43);
   k.flowers(b,a*6.68,4.36,{c:cream});
  }
  for(const x of [-6.87,-6.33,-5.8,.22,6.1,6.55,6.92])shrub(b,x,-.36,1.3);
  // Alternating twill diamonds, sand-coloured warp threads and palm fringe.
  rug(b,k,-3.82,2.04,4.67,3.07,'#964032','#F3CF80');
  for(const side of [-1,1])for(let i=-9;i<=9;i++){
   b.on(-3.82+i*.224,2.04+side*1.196,{ry:PI/4},b=>{
    b.box(.154,.01,.154,i%2?'#DD9D5E':'#F3CC81',0,.027,0);
    b.box(.076,.01,.076,'#82432D',0,.038,0);
   });
   b.on(-3.82+i*.224,2.04+side*1.577,{},b=>{
    for(const x of [-.046,.046])b.box(.036,.012,.141,'#F1BD7A',x,.014,0);
   });
  }
  for(const a of [-1,1]){
   b.on(a*6.66,2.43,{ry:-.3*a},b=>{
    b.cyl(.334,.226,.41,'#A65F31',0,.006,0,{n:12});
    for(let i=0;i<4;i++)b.cyl(.274+.021*i,.268+.021*i,.046,'#E7B678',0,.11+.088*i,0,{n:12});
    for(let j=0;j<4;j++)b.sph(.144,j%2?'#9B5B33':'#A98844',.13*cos(j*2.43),.444+j*.05,.132*sin(j*2.43),dot);
   });
   for(let j=0;j<14;j++){
    const x=a*(5.07+1.86*rng()),z=3.78+rng()*.91;
    b.on(x,z,{},b=>b.sph(.057,j%2?cream:'#E69068',0,.018,0,{sy:.41,sx:1.32,ry:j,n:6,m:3}));
   }
  }
  k.lantern(b,-5.76,2.91,{y:.025});
  k.pool(b,-5.49,2.79,1.87,'#FFB455',.39);
  b.on(-4.77,2.75,{},b=>fruit(b,0,.026,0));
  k.footprint(b,-4.77,2.75,.71,.71);
  k.table(b,4.13,-.04);
  b.on(4.13,-.04,{},b=>{
   fruit(b,-.25,.69,0);
   b.cyl(.24,.21,.045,cream,.32,.69,0);
   for(let i=0;i<3;i++)b.sph(.1,'#BC7633',.31,.82+i*.024,.16-i*.14,{...dot,sx:1.48});
  });
  k.crate(b,5.3,.04,{ry:-.29});
  k.lantern(b,5.3,.04,{y:.52,s:1.16});
  k.pool(b,4.54,.21,1.91,'#FFC157',.41,.57);
  k.pool(b,-3.9,-1.62,1.94,'#FFB656',.39,.33);
  for(let i=0;i<5;i++){
   const x=-2.79+i*.41;
   b.on(x,-1.66,{},b=>b.sph(.14,'#B6774B',0,.073,0,{sx:1.75,sy:.58,n:7,m:4}));
  }
  k.bush(b,-.44,-.64,{w:.97,c:'#297968',y:.073});
  k.flowers(b,-.43,-.44,{y:.221,c:'#FD9665'});
  k.footprints(b,2.73,.46,{ry:.57,c:'#AC754C',n:15,stride:.321,y:.01});
  k.footprints(b,2.18,.51,{ry:.47,c:'#B07E58',n:15,stride:.247,y:.01,s:.72});
 },
 dyn(add,k){
  add(b=>{
   b.ext([[-1.78,.53],[-1.18,.065],[1.1,.035],[1.76,.54],[1.13,.34],[-1.21,.34]],.4,'#B65C32',0,0,0);
   b.tube([[-1.73,.54,0],[-1.02,.37,0],[1.02,.37,0],[1.72,.54,0]],.045,gold);
   for(const x of [-.83,.83])b.rod([x,.34,-.16],[x,.13,.8],.05,timber);
   b.sph(.113,cream,0,.094,.8,{sx:12,sy:.85,n:16,m:6});
   b.rod([-.35,.25,0],[-.35,2.93,0],.035,timber);
   b.ext([[-.31,.79],[-.31,2.86],[1.4,.51]],.04,cream,0,0,0);
   b.ext([[-.31,1.2],[-.31,1.46],[.76,1.38],[.94,1.12]],.052,red,0,0,0);
   b.rod([-.35,2.88,0],[1.45,.47,0],.03,timber);
   b.rod([-.35,2.84,0],[-1.55,.47,0],.012,cream);
   b.rod([-.35,.772,0],[1.41,.515,0],.029,timber);
  },(m,{t})=>{floatAt(m,k,2.84+.55*sin(t*.35),-3.53,t,.016);m.rotation.y=.14+.075*sin(t*.51)});
 }},

auckland:{ground:'#517E57',floor:'grass',rim:'#274954',wear:'summer',reg:'mix',
 people:[
  {fixed:[-4.18,1.39,.81],f:1,top:'#BE5367',dress:1,pl:'fruit',pre:'carry',act:'carry',reg:'pac',hair:'#2F231C',style:'curly',hat:false},
  {kid:1,pr:'spark',act:'spark',top:'#FFAA3E',hat:'cap'},
  {fixed:[3.92,1.32,-2.11],pr:'phone',pre:'phone',act:'phone',top:'#507CB4',reg:'ea',style:'sweep',age:'adult',hat:false},
  {fixed:[4.87,1.96,-2.25],pre:'up',act:'up',style:'pony',top:'#FF8A65',hat:false,kid:1},
  {act:'jump',kid:1,top:mint},{act:'cheer',top:cream,stripe:'#313D76',hat:'boater'},
  {pr:'glass',act:'toast',hair:elder,f:0,beard:1,top:'#23675D',glasses:1,hat:false},
  {pr:'spark',act:'spark',top:'#F49C75',hair:'#623625',style:'pony',hat:false},{act:'clap',f:1,top:'#7053A4',dots:cream,style:'bun',hat:false}],
 build(b,k){
  water(b,k,-5.61,-.48,'#256392',[[-4,gold],[-2.8,red],[1.35,gold],[5,cream]]);
  k.slab(b,-7.5,7.5,-7.6,-5.52,'#395672',.143,{water:false});
  blocks(b,k,[[-6.74,2.14,1.14],[-5.27,2.56,1.32,-6.27],[-4.19,1.71,.69],[-1.37,3.19,1.27],[-.22,2.16,.83,-6.24],
   [.88,2.54,1.06],[2.12,1.66,1.23,-6.32],[5.15,2.25,.84],[6.21,3.07,1.09,-6.38]]);
  for(let i=0;i<8;i++)b.on(-6.19+i*1.77,-5.54,{},b=>{
   b.box(.109,.32,.11,steel,0,.08,0);
   b.sph(.07,gold,0,.436,0,{...dot,glow:1.45});
  });
  // Sky Tower: the flared shaft, layered observation decks and aerial.
  b.on(-3.01,-5.87,{rz:-3.01/k.R,s:.905},b=>{
   const shell='#D5D5E4',pink='#FF8CBC';
   b.cyl(.17,.43,4.52,shell,0,0,0,{n:12});
   b.cyl(.76,.94,.46,'#A9B6C7',0,-.076,0,{n:16});
   b.cyl(.78,.78,.054,mint,0,.35,0,{glow:1.05,n:16});
   for(let i=0;i<8;i++){
    const a=PI*i/4;
    b.rod([cos(a)*.67,0,sin(a)*.67],[cos(a)*.22,4.48,sin(a)*.22],.063,shell);
    if(i%2)b.rod([cos(a)*.699,.45,sin(a)*.699],[cos(a)*.308,4.34,sin(a)*.308],.023,'#EE77B7',{glow:.85});
   }
   b.lathe([[.17,4.15],[.4,4.42],[.78,4.5],[.81,4.59],[.64,4.65],[.74,4.92],[.73,5.04],[.32,5.23],[.25,5.52]],shell);
   b.cyl(.745,.66,.23,glass,0,4.66,0,{shiny:1,n:24});
   for(let i=0;i<22;i++){
    const a=tau*i/22;
    b.at(0,0,0,{ry:a},b=>b.box(.116,.136,.04,i%4?gold:pink,0,4.717,.712,{...lit,rx:.24}));
   }
   for(const [y,r,c] of [[4.5,.825,pink],[4.92,.767,mint],[5.36,.41,pink],[5.59,.398,gold]])
    b.cyl(r,r,.069,c,0,y,0,{...lit,n:24});
   b.cyl(.36,.39,.2,glass,0,5.4,0).cone(.39,.34,shell,0,5.63,0);
   b.cyl(.068,.135,1.18,shell,0,5.78,0).cyl(.024,.043,.54,cream,0,6.95,0);
   for(let i=0;i<4;i++)b.cyl(.114-i*.012,.118-i*.012,.075,red,0,6.24+i*.21,0,lit);
   b.sph(.066,red,0,7.49,0,{...dot,glow:2});
  });
  // Wide, twisting branches and brushes of red pōhutukawa blossom.
  for(const [x,z,s] of [[5.71,-.32,1.03],[-5.99,-.36,.85]]){
   b.on(x,z,{s,rz:x/k.R},b=>{
    const r=k.rng(386);
    b.tube([[0,-.18,0],[.1,1.04,0],[-.23,1.76,0],[.17,2.85,0]],.19,darkWood);
    for(const [i,[a,h,d]] of [[-.94,2.24,0],[.9,2.4,-.23],[-.58,2.84,-.19],[.14,2.49,.22],[.51,3.08,.04]].entries()){
     b.tube([[.08,1.07,0],[a*.7,1.74,d],[a,h,d]],.115,darkWood);
     b.sph(.75,['#206B57','#247C60','#36895D'][i%3],a,h,d,{sx:1.04,sy:.72,n:10,m:8});
     for(let j=0;j<10;j++){
      const u=r()*tau,v=.36+r()*.36;
      const X=a+cos(u)*v,Y=h+sin(u)*v*.78,Z=d+Math.sqrt(.59-v*v);
      for(let f=-1;f<=1;f++){
       b.sph(.075,f?'#E12D38':'#FF5941',X+f*.08,Y,Z,{n:5,m:4,sy:1.65,rz:-f*.65});
       b.sph(.031,'#F68B59',X+f*.146,Y+.094,Z+.037,{n:5,m:3});
      }
     }
    }
   });
  }
  // Summer petals collect along the edge of the wharf.
  k.slab(b,-7.5,7.5,-.51,.398,'#95603F',.055,{floor:'planks'});
  k.slab(b,-7.5,7.5,.4,.488,'#BC9261',.049);
  const scatter=k.rng(367);
  for(const a of [-1,1]){
   k.streetlamp(b,a*5.32,.19,{y:.055,h:a<0?1.67:1.89,style:'globe',frame:'#284560'});
   k.bush(b,a*6.66,.35,{w:1.04,y:.049,c:'#2A6859'});
   k.bush(b,a*6.91,3.21,{w:.85,c:'#296C60'});
   k.flowers(b,a*6.71,3.35,{n:5,c:'#ED463B'});
   for(let j=0;j<68;j++){
    const x=a*(4.97+scatter()*2.13),z=.53+scatter()**2*3.92;
    if(a<0&&z>1.69&&z<3.69&&x>-6.51)continue;
    b.on(x,z,{},b=>b.sph(.039,j%3?'#CE3544':'#F06354',0,.018,0,{sy:.25,sx:1.6,ry:scatter()*PI,n:5,m:3}));
   }
  }
  k.railing(b,3.93,-.35,{w:2.33,h:.61,y:.055,c:'#476A75'});
  k.railing(b,-4.06,-.35,{w:2.14,h:.61,y:.055,c:'#476A75'});
  k.bench(b,6.91,1.93,{ry:-1.38,w:1.67,c:'#CB845A'});
  k.bicycle(b,6.08,1.46,{ry:-1.03,c:'#FAA743'});
  picnic(b,k,-5.14,2.68,'#CA474D');
  k.lantern(b,-6.21,3.21,{y:.026});
  k.pool(b,-5.66,2.85,1.49,'#FFC85F',.31,.27);
  for(const x of [-7,-5.9,5.44,6.43,6.93])shrub(b,x,.02);
 },
 dyn(add,k){
  // Sequenced pin lights sweep the observation decks.
  for(let j=0;j<3;j++)add(b=>{
   for(let i=0;i<7;i++){
    const a=tau*(i+j/3)/7;
    b.sph(.053,cream,.836*cos(a),4.56,.836*sin(a),{...dot,glow:2});
    b.sph(.04,'#FFE5A8',.746*cos(a),5.03,.746*sin(a),{...dot,glow:1.85});
   }
  },(m,{t})=>{
   m.position.set(-3.01,k.arcY(-3.01),-5.87);
   m.scale.setScalar(.905);
   const colors=m.children[0].geometry.attributes.color;
   const glow=.44+1.41*(.5+.5*sin(3.8*t-j*tau/3))**2;
   for(let i=0;i<colors.count;i++)colors.setXYZ(i,glow,.87*glow,.59*glow);
   colors.needsUpdate=true;
  });
  add(b=>{
   wake(b,1.27);
   b.ext([[-1.46,.34],[-1.08,0],[.86,0],[1.5,.4]],.53,cream,0,0,0);
   b.box(2.56,.075,.555,'#D9494F',0,.23,0);
   b.rod([0,.33,0],[0,3.51,0],.028,cream);
   for(const a of [-1,1]){
    b.rod([0,3.42,0],[a*1.41,.34,0],.011,'#A9C6CC');
    b.rod([0,.66,0],[a*1.36,a<0?.69:.547,0],.021,timber);
    for(let i=-3;i<=3;i++)b.sph(.048,glass,i*.26,.152,.26*a,dot);
   }
   b.box(.74,.136,.42,glass,-.09,.36,0);
   b.box(.83,.059,.48,cream,-.09,.491,0);
   b.sph(.053,gold,0,3.535,0,{...dot,...lit});
   b.ext([[-1.31,.69],[-.47,2.36],[-.08,3.36],[-.08,.66]],.04,cream,0,0,0);
   b.ext([[.08,3.19],[1.38,.54],[.08,.66]],.035,'#FFE298',0,0,0);
   b.ext([[-.91,1.51],[-.78,1.77],[-.07,1.77],[-.07,1.51]],.048,'#1A8B9C',0,0,0);
   b.ext([[.01,3.51],[-.56,3.42],[.01,3.31]],.035,red,0,0,0);
  },(m,{t})=>{cruise(m,k,t,.118*t+.33,.58,-2.95,3.56,.74);m.scale.setScalar(.88)});
 }},

suva:{ground:'#A77665',floor:'sandstone',rim:'#633D5D',wear:'summer',reg:'pac',
 people:[
  {fixed:[2.81,.38,-.17],fy:.15,pl:'guitar',pre:'guitar',act:'guitar',top:'#178882',dots:cream,f:0,style:'curly',hat:false},
  {fixed:[4.18,.37,-.31],fy:.15,pre:'drum',act:'drum',top:'#F7AC3B',f:1,style:'bun',hat:false,reg:'sa'},
  {fixed:[-4.53,2.36,.74],pre:'dance',act:'dance',top:'#CD4060',dots:cream,dress:1,f:1,style:'curly',hat:false},
  {fixed:[-3.26,1.69,-.55],pre:'clap',act:'dance',top:'#4569BA',f:0,reg:'sa'},{pre:'dance',act:'jump',kid:1,top:mint},
  {pre:'sing',act:'dance',hair:elder,f:1,style:'bob',glasses:1,hat:false,top:'#8E56A0'},
  {act:'sing',top:cream,dots:red,f:0},{act:'clap',top:red,kid:1},{fixed:[5.31,2.41,-.94],act:'dance',pre:'clap',top:'#399A68',reg:'mix',age:'teen',hat:false}],
 build(b,k){
  water(b,k,-7,-1.27,'#287994',[[2.6,gold],[4.55,mint],[6.3,red]]);
  k.slab(b,-7.5,1.47,-6.8,-1.14,'#B58672',.08);
  k.slab(b,-7.5,7.5,-1.26,-.04,'#DDA981',.095,{floor:'paving'});
  k.slab(b,1.9,5.16,-.45,1.14,'#B86D40',.15,{floor:'planks'});
  k.slab(b,1.87,5.2,1.14,1.21,'#713C36',.126);
  for(let j=0;j<7;j++)b.on(2.07+j*.488,1.215,{},b=>b.box(.116,.055,.024,gold,0,.064,0,{glow:1.13}));
  k.pool(b,3.54,.48,2.38,'#FFB456',.42,.51);
  k.lantern(b,2.11,.63,{y:.15,s:.86});
  k.lantern(b,4.93,.63,{y:.15,s:.86});
  // Inlaid ring on the esplanade outside the verandah.
  for(const [r,w,c] of [[1.94,.062,'#E6A068'],[2.07,.024,'#E9B680'],[1.82,.017,'#E1A276']]){
   const edge=dr=>Array.from({length:65},(_,j)=>{
    const x=-3.48+(r+dr)*cos(tau*j/64),z=2.24+(r+dr)*sin(tau*j/64);
    return [x,k.arcY(x)+.006,z];
   });
   sheet(b,k,edge(-w),edge(w),c);
  }
  k.slab(b,1.49,7.44,-7.41,-6.37,'#43647A',.14,{water:false});
  blocks(b,k,[[2.32,1.16,1.42,-6.99],[3.61,1.71,.86,-6.87],[4.78,1.22,1.16,-6.95],[6.68,2.12,1.13,-6.88]]);
  const chalk='#FFE7BD',jade='#28756B',roof='#BD4A3F';
  b.on(-3.27,-4.56,{ry:.063,s:.941,rz:-3.27/k.R},b=>{
   b.box(7.21,.298,3.59,'#BA7960',0,-.106,.544);
   k.steps(b,0,2.31,{w:3.88,h:.214,n:2,d:.55,c:'#E7A569'});
   k.pool(b,0,2.58,2.2,'#FFAD51',.49,.47);
   for(const a of [-1,1]){
    k.planter(b,2.71*a,2.19,{y:.191,s:.81,c:'#BA5146',flower:'#FFA454'});
    k.lantern(b,1.79*a,2.19,{y:.191,s:.94});
   }
   b.box(6.84,3.86,2.14,'#EAA75F',0,0,0);
   for(let i=0;i<5;i++){
    const x=(i-2)*1.32;
    for(const y of [.12,2.02]){
     b.box(.65,1.38,.08,jade,x,y,1.09);
     const on=y<1||i%3!==1;
     b.box(.45,1.19,.04,on?(i%2?gold:'#FFB367'):glass,x,y+.095,1.15,on?{glow:1.14}:{});
     for(let j=0;j<6;j++)for(const a of [-1,1])
      b.box(.2,.042,.057,'#428B7B',x+a*.461,y+.13+j*.213,1.154,{rx:.34});
     b.box(.048,1.23,.04,jade,x,y+.075,1.185);
     b.box(.52,.05,.04,jade,x,y+.88,1.19);
     for(const s of [-1,1])b.box(.21,1.38,.09,jade,x+.461*s,y,1.1);
     const arch=[[-.66,0],[-.66,.72],[.66,.72],[.66,0]];
     for(let j=0;j<=12;j++)arch.push([.54*cos(j*PI/12),.55*sin(j*PI/12)]);
     b.ext(arch,.22,chalk,x,y+1.02,1.91);
     b.tor(.543,.045,cream,x,y+1.02,2.03,{arc:PI,n:15,m:5});
    }
   }
   for(let i=0;i<=5;i++){
    const x=(i-2.5)*1.32;
    b.cyl(.13,.15,3.89,chalk,x,0,1.91,{n:8});
    for(const y of [.09,1,2.02,2.91])b.box(.34,.14,.35,cream,x,y,1.91,{hard:1});
   }
   for(const y of [1.84,3.77])b.box(7.14,.16,3.65,cream,0,y,.42);
   for(let i=0;i<33;i++)b.box(.048,.57,.07,jade,(i-16)*.202,1.99,2.04);
   b.box(6.91,.067,.12,jade,0,2.52,2.06);
   b.box(7.29,.17,3.98,jade,0,3.89,.44);
   const eaves=[[-3.72,4,-1.6],[3.72,4,-1.6],[3.72,4,2.45],[-3.72,4,2.45],[-3.72,4,-1.6]];
   const ridge=eaves.map(([x])=>[Math.sign(x)*2.12,5.16,.45]);
   sheet(b,k,eaves,ridge,roof);
   for(let i=0;i<4;i++)b.rod(eaves[i],ridge[i],.065,'#DE6546');
   b.rod(ridge[0],ridge[1],.072,'#DE6546');
   b.ext([[-1.43,0],[0,1.13],[1.43,0]],.92,cream,0,3.98,2.06);
   b.ext([[-1.03,0],[0,.8],[1.03,0]],.065,jade,0,4.07,2.53);
   b.cyl(.223,.223,.045,cream,0,4.36,2.57,{rx:PI/2,mid:1,n:18});
   b.cyl(.174,.174,.046,gold,0,4.36,2.578,{glow:1,rx:PI/2,mid:1,n:18});
   for(let i=0;i<4;i++)b.box(.024,.37,.025,jade,0,4.36,2.612,{rz:i*PI/4,mid:1});
   for(const a of [-1,1])b.rod([a*1.485,3.98,2.526],[0,5.174,2.526],.052,'#D46B53');
   for(const x of [-2.64,-1.32,0,1.32,2.64]){
    b.box(.956,.076,.24,cream,x,2.03,1.19);
    b.box(.956,.068,.25,cream,x,.12,1.19);
   }
   k.pool(b,0,1.74,2.21,'#FF9455',.31,2.56);
  });
  palm(b,k,-6.78,-.89,3.96,.28);palm(b,k,6.54,-1,4.63,-.44);palm(b,k,5.68,-6.88,2.74,-.13);
  for(const x of [1.8,6.02])b.on(x,-1,{rz:x/k.R},b=>b.cyl(.043,.056,3.33,darkWood,0,0,0));
  k.bulbs(b,1.8,6.02,3.3,-1,12,.54);
  for(const x of [-6.25,6.25])b.on(x,-.25,{rz:x/k.R},b=>b.cyl(.06,.069,3.39,timber,0,0,0));
  k.bulbs(b,-6.25,6.25,3.38,-.25,15,.4,[gold,cream]);
  for(const x of [-6.86,-6.49,-6.1,5.93,6.59,6.91])shrub(b,x,-.21,1.32);
  for(const a of [-1,1]){
   k.planter(b,a*6.79,1.34,{flower:'#FFC675',leaf:'#226D54'});
   k.bush(b,a*6.98,3.72,{c:'#28745E',w:.92});
   k.flowers(b,a*6.64,3.87,{c:'#FD7D78',n:7});
   k.slab(b,a<0?-7.5:5.74,a<0?-5.74:7.5,4.41,4.49,'#EAA96A',.013);
  }
  k.cafeTable(b,-6.47,2.68,{c:'#EAA761',lit:true});
  k.pool(b,-6.37,2.7,1.61,'#FFAC58',.39);
  k.railing(b,3.74,-1.16,{w:3.85,h:.64,y:.095,n:10,c:'#39645F'});
  k.bush(b,.59,-1.57,{y:.08,w:1.34,c:'#286D64'});
  k.bush(b,1.07,-1.76,{y:.08,w:1.02,c:'#267569'});
  k.flowers(b,.85,-1.43,{y:.43,c:'#FF776B'});
  k.streetlamp(b,-5.46,-.72,{style:'globe',h:2.24,y:.095,frame:'#285756'});
  k.chair(b,-6.92,2.1,{ry:.8,c:'#2A8878'});
  k.chair(b,-6.27,3.52,{ry:2.81,c:'#CF5D4C'});
  k.puddle(b,-5.1,4.27,{w:1.5,d:.55,c:'#745066',light:'#FFAC64'});
  k.puddle(b,1.91,2.24,{w:.83,d:.49,c:'#74546B',light:'#FFA860'});
  // Rounded travel cases, handle and brass latches at the side of the stage.
  for(const [x,z,w,d,h,ry] of [[5.83,.24,1.06,.47,.29,-.19],[6.64,2.79,1.27,.53,.35,1.08]]){
   b.on(x,z,{ry},b=>{
    b.box(w,h,d,'#293249',0,0,0,{bevel:.092});
    b.box(w+.024,.036,d+.016,'#B57345',0,h*.66,0,{bevel:.014});
    for(const a of [-1,1]){
     b.box(.062,.098,.039,gold,a*w*.26,h*.48,d*.513);
     b.box(.034,.083,.045,timber,a*.12,h,0);
    }
    b.box(.27,.044,.061,darkWood,0,h+.053,0);
   });
  }
  b.on(4.18,.37,{ry:-.31},b=>{
   for(const a of [-1,1]){
    const x=a*.191,y=(a>0?.73:.692)+.15;
    b.cyl(.187,.135,.48,'#B13B43',x,y-.48,.41,{n:10});
    b.cyl(.192,.193,.043,cream,x,y,.41,{n:10});
    for(let i=0;i<8;i++){
     const v=i*PI/4;
     b.rod([x+.14*cos(v),y-.47,.41+.14*sin(v)],[x+.198*cos(v+.37),y,.41+.198*sin(v+.37)],.015,gold);
    }
    b.cyl(.051,.092,.259,darkWood,x,.15,.41,{n:7});
   }
  });
 },
 dyn(add,k){
  // The waterfront breeze lifts each pennant in turn.
  for(let i=0;i<15;i++){
   const u=(i+.5)/15,x=(u-.5)*12.5;
   add(b=>b.ext([[-.27,0],[.27,0],[0,-.43]],.024,[red,mint,'#FFB43A','#E56490'][i%4],0,0,0),
    (m,{t})=>{
     m.position.set(x,k.arcY(x)+3.38-.4*4*u*(1-u),-.234);
     m.rotation.set(-.42+.37*sin(2.55*t-.64*i),.12*sin(2*t-i),.09+.18*cos(t*2.55-.64*i));
    });
  }
 }},

sydney:{ground:'#407566',floor:'grass',rim:'#204457',wear:'summer',reg:'mix',
 people:[
  {fixed:[-4.25,1.83,2.14],top:'#ED7356',hat:'sun',pre:'phone',act:'phone',pr:'phone',f:1,style:'bob',fy:.025},
  {fixed:[-3.55,.61,-2.17],kid:1,top:'#F9BA4C',hat:'cap',hatC:'#B84D3B',pre:'up',act:'up'},
  {pr:'spark',act:'spark',top:'#3F6FB1',reg:'ea',f:0,hat:'cap',age:'teen'},
  {act:'cheer',top:mint,style:'bun',f:1,hat:false},
  {pre:'chat',act:'toast',pr:'glass',top:'#75519A',hair:elder,glasses:1,hat:false,f:0},
  {act:'jump',kid:1,top:'#D65653',style:'braids',hat:false},
  {pre:'chat',act:'clap',top:cream,stripe:'#3B5D99',hat:'boater',f:1},
  {act:'wave',reg:'pac',top:'#349376',f:0,beard:1,hat:false},
  {fixed:[4.18,1.28,-2.23],pr:'phone',pre:'phone',act:'phone',top:'#DB7799',style:'pony',hat:false,reg:'sa'},
  {pr:'glass',act:'toast',top:'#E46547',age:'adult',f:1,hat:false,style:'sweep'}],
 build(b,k){
  water(b,k,-7.4,-.28,'#235884',[[-6.3,gold],[-4.3,mint],[-.65,red],[1.84,gold],[4.8,cream]]);
  k.slab(b,-7.48,2,-7.69,-6.03,'#576889',.139,{water:false});
  blocks(b,k,[[-6.85,2.38,.83],[-5.48,1.28,.96],[-4.32,.93,1.15],[-3.29,1.29,.73],[-1.85,.88,1.16],[-.66,1.46,.86],[.4,1.09,.88]]);
  // The two through-arch trusses stand clear of the sandstone pylons.
  b.on(-2.91,-4.76,{rz:-2.91/k.R,s:.895},b=>{
   const iron='#43617A',edge='#85A3B4',stone='#CBAC8C';
   b.box(9.92,.23,1.3,iron,-.16,1.73,0);
   b.box(9.92,.075,.069,gold,-.16,1.86,.68,lit);
   for(let j=0;j<=31;j++){
    const x=-5.06+.316*j;
    b.rod([x,1.94,.61],[x,2.086,.61],.012,edge);
    b.sph(.04,cream,x,2.086,.61,{...dot,...lit});
   }
   const arch=(i,upper,z)=>{
    const u=i/9-1;
    return [u*3.86,(upper?2.16:.38)+(upper?3.12:4.15)*(1-u*u),z];
   };
   for(const z of [-.49,.49])for(let i=0;i<18;i++){
    const a=arch(i,0,z),d=arch(i+1,0,z),c=arch(i,1,z),e=arch(i+1,1,z);
    b.rod(a,d,.099,iron).rod(c,e,.107,iron).rod(a,c,.052,edge);
    b.rod(i%2?a:c,i%2?e:d,.06,iron);
    if(a[1]>2)b.rod([a[0],1.92,z],a,.035,edge);
    if(z>0){
     b.rod(c,arch(i,1,-z),.056,iron);
     b.rod([a[0],a[1],z+.096],[d[0],d[1],z+.096],.019,'#95E3EF',{glow:1.04});
     b.rod(c,arch(i+1,1,-z),.03,edge);
     b.sph(.055,i%3?gold:cream,c[0],c[1]+.095,z+.115,{...dot,...lit});
    }
   }
   for(const s of [-1,1]){
    const x=s*4.24;
    b.box(1.18,1.37,1.92,stone,x,-.43,0);
    for(const y of [.22,.88,2.71])b.box(.89,.08,1.87,'#E8C6A0',x,y,0);
    b.box(1.37,.19,2.12,'#946351',x,-.01,0);
    k.pool(b,x,.92,1.85,'#FFB459',.34,1.79);
    for(const z of [-.54,.54]){
     b.cyl(.46,.645,3.55,stone,x,0,z,{n:4,ry:PI/4});
     b.box(.74,.13,.73,cream,x,3.49,z,{hard:1});
     b.box(.68,.16,.66,'#AE8F72',x,3.61,z,{hard:1});
     for(let i=-1;i<=1;i++)b.box(.077,.34,.025,glass,x+i*.163,2.88,z+.349);
     b.box(.63,.043,.039,gold,x,3.43,z+.36,lit);
    }
    b.rod([s*.245,5.27,0],[s*.245,5.91,0],.017,cream);
    b.ext([[0,0],[.32,-.05],[.3,-.25],[0,-.2]],.025,'#4368A0',s*.245,5.88,0);
   }
  });
  // Each sail fans up from a low heel into a pointed, ribbed vault.
  b.at(3.92,k.arcY(3.92)-.201,-4.64,{ry:-.38,s:.923},b=>{
   b.box(4.85,.81,3.16,'#AE7F63',0,-.32,0);
   for(let i=0;i<3;i++)b.box(4.96-.19*i,.11,3.21-.15*i,'#E6B892',0,.49+.11*i,0);
   b.box(4.38,.55,2.33,glass,0,.81,-.07);
   for(let i=0;i<19;i++)b.box(.089,.29,.07,i%5===1?'#DA9356':gold,-2+i*.222,.86,1.11,{glow:1.09});
   b.box(4.54,.065,2.46,cream,0,1.155,-.07);
   for(let i=0;i<6;i++)b.box(2.86,.492+.087*i,.147,'#E7B795',-.58,-.12,2.02-i*.087,{bevel:.018});
   function shell(x,z,L,h,w){
    b.at(x,1.213,z,{},b=>{
     const pt=(u,v)=>{
      const arch=1-Math.abs(2*u-1)**1.39;
      return [L*v*(.75+.25*arch),h*arch*(1-(1-v)**1.83),w*(u*2-1)*v];
     };
     const row=u=>Array.from({length:8},(_,i)=>pt(u,i/7));
     for(let i=0;i<12;i++){
      const a=i/12,d=(i+1)/12;
      sheet(b,k,row(a),row(d),i<6?'#FFFAEB':'#D8E9FC');
      const p=pt(a,1),q=pt(d,1);
      const base=v=>[L*.75,0,w*(v*2-1)];
      sheet(b,k,[base(a),p],[base(d),q],glass);
      b.rod(p,q,.055,cream);
      if(i>0)b.rod(base(a),p,.015,'#C49262');
      if(i%4===0)b.tube(row(a),.019,cream,{seg:7});
     }
    });
   }
   shell(-.44,-.68,-1.84,2.12,.74);
   shell(-1.38,-.55,2.14,2.38,.91);
   shell(-.25,-.61,2.22,1.92,.82);
   shell(.22,.62,-2.16,1.84,.77);
   shell(-1.46,.75,2.02,2.06,.81);
   shell(-.26,.78,1.84,1.51,.66);
   shell(.96,.72,1.23,.99,.63);
  });
  // A low sandstone seawall and two families watching from the grass.
  k.slab(b,-7.5,7.5,-.35,-.061,'#AB8964',.084);
  for(let i=0;i<20;i++)b.on((i-9.5)*.75,-.19,{},b=>
   b.box(.741,.109,.36,i%2?'#E7BF99':'#CFB497',0,.055,0,{bevel:.018}));
  for(const a of [-1,1]){
   k.railing(b,a*5.96,-.17,{w:2.34,h:.61,y:.164,c:'#254559',n:7});
   k.streetlamp(b,a*5.95,.11,{style:'globe',h:2.22,frame:'#214356'});
   k.bush(b,a*6.86,.24,{w:1.08,c:'#326656'});
   k.flowers(b,a*6.69,.55,{c:'#EEA842',n:6});
   k.bush(b,a*6.83,3.92,{w:.69,c:'#285949'});
   k.flowers(b,a*6.58,4.19,{c:cream,n:4});
  }
  picnic(b,k,-5.12,2.58,'#B13B54',true);
  picnic(b,k,5.08,2.47,'#3583B0');
  k.lantern(b,6.1,2.94,{y:.025,s:.89});
  k.lantern(b,-6.19,3.02,{y:.025,s:.89});
  for(const x of [-5.12,5.08]){
   k.pool(b,x+Math.sign(x)*.82,2.98,1.36,'#FFB975',.28,.25);
   for(let j=-2;j<=2;j++)k.slab(b,x-1.11,x+1.11,2.465+j*.27,2.496+j*.27,'#D6AAA0',.033);
   for(let j=-3;j<=3;j++)k.slab(b,x+j*.279,x+j*.279+.032,1.99,3.14,'#DFCFAE',.035);
  }
 },
 dyn(add,k){
  add(b=>{
   const green='#13704F',ochre='#FFB733';
   wake(b,1.35);
   b.ext([[-1.64,.42],[-1.28,0],[1.25,0],[1.65,.42]],.74,green,0,0,0);
   b.box(2.84,.07,.77,cream,0,.36,0);
   for(let j=0;j<2;j++){
    const y=.43+.42*j;
    b.box(2.32-j*.49,.35,.64,ochre,0,y,0);
    for(let i=0;i<9-2*j;i++)b.box(.155,.185,.655,i%3?glass:gold,(i-4+j)*.245,y+.112,0,i%3?{}:lit);
    b.box(2.65-j*.52,.085,.83,green,0,y+.34,0);
   }
   b.cyl(.132,.145,.32,ochre,-.45,1.24,0,{n:9});
   b.cyl(.15,.15,.09,green,-.45,1.53,0,{n:9});
   b.rod([.52,1.24,0],[.52,1.76,0],.026,cream);
   b.sph(.051,gold,.52,1.75,0,{...dot,...lit});
  },(m,{t})=>{floatAt(m,k,5.34*cos(t*.151+1.27),-1.24,t,.032);m.rotation.y=.054*sin(.151*t);m.scale.setScalar(.91)});
 }},

adelaide:{ground:'#657E4B',floor:'grass',rim:'#3A5647',wear:'summer',reg:'mix',
 people:[
  {fixed:[4.23,1.26,.86],pre:'chat',act:'toast',pr:'glass',f:0,hair:elder,beard:1,glasses:1,top:'#347467',hat:false},
  {fixed:[-4.32,2.42,.66],fy:.025,pre:'eat',pl:'bowl',act:'eat',top:'#E25A57',f:1,dots:cream,reg:'ea',style:'bob',hat:false},
  {fixed:[5.29,1.81,-.74],pre:'chat',act:'wave',kid:1,top:'#EBB743',hat:'boater'},
  {act:'spark',pr:'spark',top:'#7485D1',hair:'#3E2923',f:1,style:'bob',hat:false},
  {act:'cheer',top:'#E28A45',kid:1,hat:'party'},
  {act:'clap',f:0,top:cream,stripe:'#A3455F',hat:'cap'},{act:'cheer',top:'#D35784',f:1,hat:'sun'},
  {pr:'phone',act:'phone',top:'#347498',reg:'sa',f:0,age:'teen',hat:false},
  {pr:'cup',act:'toast',pre:'chat',top:'#E8A98A',f:1,style:'sweep',age:'adult',hat:false}],
 build(b,k){
  water(b,k,-4.1,-.28,'#337F8D',[[-4.68,cream],[-2.06,gold],[.38,mint],[2.5,gold],[4.55,gold]]);
  k.slab(b,-7.5,7.5,-5.17,-4.03,'#855C4E',.19,{water:false});
  for(let i=0;i<20;i++)b.on((i-9.5)*.75,-4.1,{},b=>b.box(.742,.096,.23,'#D59B72',0,.17,0));
  k.slab(b,-7.5,-5.72,-4.11,-.18,'#5D815E',.121,{floor:'grass'});
  k.slab(b,5.64,7.5,-1.69,-.21,'#5D815E',.123,{floor:'grass'});
  blocks(b,k,[[-6.45,2.1,1.25],[-4.92,3.58,1.53,-6.18],[-3.48,2.55,1],[-2.25,1.63,.88,-6.29],[6.38,3.11,1.47]]);
  for(const [x,w] of [[-5.01,1.29],[-3.71,1.47],[-2.53,1.09],[-1.61,1.34]])k.bush(b,x,-4.76,{y:.19,w,c:'#275B50'});
  b.on(2.59,-5.52,{ry:-.069,s:.956,rz:2.59/k.R},b=>{
   b.box(6.7,.74,2.65,'#D6A879',0,-.08,0);
   b.box(6.38,1.65,2.42,glass,0,.66,0);
   for(let i=0;i<24;i++){
    const x=(i-11.5)*.255,lit=i%6!==0&&i%7!==2;
    b.box(.17,1.052,.043,lit?(i%4?'#FFBF71':'#F89468'):'#547099',x,.942,1.23,lit?{glow:.85,noPool:1}:{});
    b.box(.038,1.58,.086,'#D6C1AE',x+.123,.685,1.253);
   }
   for(const y of [.71,1.66,2.1])b.box(6.41,.054,.107,'#9EB4BF',0,y,1.257);
   b.box(6.66,.111,2.87,'#E5AE7D',0,.61,0);
   for(const x of [-2.56,-1.28,0,1.28,2.56]){
    b.box(.819,.34,.066,glass,x,.24,1.33);
    b.box(.637,.193,.054,'#FFB956',x,.316,1.374,{glow:.81});
    b.box(.049,.286,.043,timber,x,.252,1.412);
   }
   for(const x of [-2.4,0,2.4])k.pool(b,x,1.416,1.39,'#FF9449',.33,.75);
   for(const a of [-1,1])b.box(.116,1.81,2.67,'#BEA78F',a*3.23,.56,0);
   b.box(6.87,.17,2.8,cream,0,2.23,0);
   // Festival Centre's pleated white roofs.
   for(const [x,z,w,h] of [[-2.16,-.02,1.138,1.1],[.118,-.09,1.254,2.46],[2.277,-.02,1.01,.94]]){
    const high=[x-.19,2.34+h,z-.21];
    const corners=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]]
     .map(([u,v],i)=>[x+w*u,2.32+(i%2?.34:0),z+v*1.41]);
    for(let i=0;i<8;i++){
     const p=corners[i],q=corners[i+1];
     sheet(b,k,[p,high],[q,high],i%2?'#FFF9E6':'#D7E2EE');
     sheet(b,k,[p,[p[0],2.327,p[2]]],[q,[q[0],2.327,q[2]]],'#6E8FAD');
     b.rod(corners[i],high,.038,cream);
     b.rod(corners[i],corners[i+1],.05,cream);
    }
   }
  });
  // A footbridge curves off the park, then turns back towards the theatre.
  const path=(u,h=0,z=0)=>{
   const x=-6.48+7.51*u;
   return [x,k.arcY(x)+.26+1.47*sin(PI*u)+h,-1.78-2.37*u-.29*sin(tau*u)+z];
  };
  for(let j=0;j<32;j++){
   const u=j/32,v=(j+1)/32;
   sheet(b,k,[path(u,0,-.418),path(v,0,-.418)],[path(u,0,.418),path(v,0,.418)],'#AD998F');
   for(const a of [-1,1]){
    const z=.417*a;
    b.rod(path(u,0,z),path(v,0,z),.086,'#A7CAD1');
    b.rod(path(u,.078,z),path(v,.078,z),.026,'#FFB855',{glow:1.24});
    b.rod(path(u,.398,z),path(v,.398,z),.029,cream);
    b.rod(path(u,.386,z),path(u,.018,z),.017,cream);
    if(j===31)b.rod(path(1,.398,z),path(1,.012,z),.017,cream);
   }
  }
  for(const u of [.002,.28,.69,.998]){
   const [x,,z]=path(u);
   b.on(x,z,{rz:x/k.R},b=>{
    const foot=u<.01||u>.99;
    b.box(foot?.7:.34,foot?.34:.27,foot?1.06:.68,'#A9998B',0,-.103,0);
    if(!foot)for(const a of [-1,1]){
     const [X,Y,Z]=path(u+.071*a);
     b.rod([0,.09,0],[X-x,Y-k.arcY(x),Z-z],.078,'#B3CBCE');
    }
   });
  }
  // Clumps of reeds and dark, rounded pebbles at the water's edge.
  const r=k.rng(163);
  for(const [x,z,s] of [[-6.06,-2.61,.71],[-5.65,-1.68,.78],[-5.4,-.54,1.14],
   [-4.94,-.35,.86],[-3.83,-.31,.58],[.72,-3.93,.7],[5.41,-1.21,.97],[5.12,-.48,.93],[4.51,-.39,.68]]){
   b.on(x,z,{s},b=>{
    for(let i=0;i<6;i++)b.sph(.16,'#846B60',r()-.47,.067,.37*r(),{n:7,m:4,sx:1.36,sy:.67});
    for(let i=0;i<17;i++){
     const x=.64*r()-.32,z=.31*r(),h=.31+r()*.61;
     b.rod([x,.07,z],[x*1.41,h,z],.021,i%3?'#98A944':'#6A873A');
     if(i%4===0)b.sph(.04,'#AC633C',x*1.41,h,z,{sy:2.62,n:6,m:4});
    }
   });
  }
  for(const [x,z,s] of [[-6.48,-.64,1.17],[6.25,-.68,1.22],[-1.48,-4.69,.75]])b.on(x,z,{s},b=>{
   const bark='#B29875';
   b.tube([[0,.04,0],[-.13,.91,0],[.12,1.64,.1],[-.24,2.38,.05]],.13,bark,{seg:9});
   for(const [i,[a,h,d]] of [[-.73,1.91,.09],[.75,2.19,-.11],[.24,2.57,.14],[-.37,2.46,-.1],[.14,1.92,.17]].entries()){
    b.tube([[-.1,.86,0],[a*.62,1.32,d],[a,h,d]],.066,bark,{seg:5});
    for(let j=0;j<5;j++)b.sph(.38,['#285249','#2A6858','#3B7A58','#376450','#45845C'][i],a+.36*cos(j*2.4),h+.22*sin(j*2.4),d+.132*(j%3),{sx:1.11,sy:.81,n:9,m:6});
   }
  });
  picnic(b,k,-5.09,2.93,'#534E96');
  k.lantern(b,-6.09,3.51,{y:.025});
  k.streetlamp(b,-5.86,.13,{style:'swan',h:2.31,frame:'#243D53'});
  k.streetlamp(b,5.92,.17,{style:'swan',h:2.28,ry:PI,frame:'#243D53'});
  k.pool(b,5.63,.43,1.6,'#FFD377',.31);
  k.bush(b,6.65,-1.32,{y:.12,c:'#225A58',w:1.12});
  k.bush(b,-6.66,-3.14,{y:.12,c:'#336551',w:1.19});
  const scatter=k.rng(164);
  for(const a of [-1,1])for(let i=0;i<36;i++){
   const x=a*(4.48+2.67*scatter()),z=.65+3.89*scatter();
   if(a<0&&z>1.92&&z<3.92&&x>-6.51)continue;
   b.on(x,z,{},b=>b.sph(.041,i%2?'#AEA14D':'#A98648',0,.013,0,{sx:2,sy:.23,n:5,m:3,ry:i}));
  }
  k.bench(b,6.69,2.44,{ry:-1.42,w:2.07,c:'#C58E51'});
  k.bicycle(b,6.11,3.59,{ry:-.52,c:'#E3774B'});
  k.bush(b,6.76,4.43,{w:.96,c:'#2A654F'});
  for(const x of [-6.87,-6.42,6.58,6.93]){
   k.bush(b,x,.36,{w:.77,c:'#287055'});
   k.flowers(b,x,.57,{n:5,c:'#DD926F'});
  }
 },
 dyn(add,k){
  for(const i of [0,1])add(b=>{
   const plumage='#17203A';
   b.sph(.38,plumage,0,.19,0,{sx:1.58,sy:.67,n:14,m:8});
   for(const s of [-1,1])b.sph(.21,'#303654',-.12,.31,s*.21,{...dot,sx:2,sy:.71,sz:.55,rz:-.16});
   b.cone(.17,.48,plumage,-.51,.31,0,{rz:1.19,mid:1,n:7});
   b.tube([[.34,.16,0],[.55,.5,0],[.4,.9,0],[.49,1.08,0],[.68,1.06,0]],.085,plumage);
   b.sph(.138,plumage,.658,1.068,0,{sx:1.23,n:9,m:6});
   b.sph(.078,'#FF5449',.854,1.027,0,{...dot,sx:1.6,sy:.8,rz:-.28});
   for(const s of [-1,1])b.sph(.026,cream,.691,1.087,.125*s,dot);
   b.tor(.49,.019,'#87CBC7',0,0,0,{rx:PI/2,sx:1.5,n:18,m:4});
  },(m,{t})=>{
   const a=t*.15+i*.08+2.03;
   floatAt(m,k,2.86*cos(a)+(i?-.62:1.17),-1.56+.51*i-.21*sin(a),t+i,.066);
   m.rotation.y=Math.atan2(.24*cos(a),-sin(a));
   m.scale.setScalar(i?.76:1);
  });
 }},

brisbane:{ground:'#907986',floor:'paving',rim:'#403357',wear:'summer',reg:'mix',
 people:[
  {fixed:[-4.32,.82,2.39],pre:'phone',act:'phone',pr:'phone',top:'#ED775C',hat:'cap',reg:'ea'},
  {pr:'glass',act:'toast',top:'#2B8D7D',f:1,style:'bob',hat:false,age:'adult'},
  {fixed:[4.78,1.22,-2.41],pr:'phone',act:'phone',pre:'phone',top:'#EC6758',f:0,style:'short',hat:false,age:'teen'},
  {fixed:[3.82,.81,2.78],act:'up',pre:'up',kid:1,top:cream,stripe:'#3678AF',f:1,style:'pony',hat:false},
  {kid:1,act:'jump',top:'#FFA945',hat:'party'},{act:'cheer',top:cream,stripe:'#4472A2',reg:'pac'},
  {act:'clap',hair:elder,glasses:1,f:1,top:'#854E8E',style:'bun',hat:false},
  {act:'dance',top:'#3F87C7',hat:'boater',f:0},{act:'spark',pr:'spark',top:'#E8A7B3',f:1,hair:'#472621',hat:false},
  {act:'wave',kid:1,top:'#319094',pr:'balloon'}],
 build(b,k){
  water(b,k,-5.7,-.39,'#235580',[[.48,red],[1.59,mint],[4.4,gold],[5.35,mint],[6.56,mint]]);
  k.slab(b,-7.5,-.83,-5.88,-1.96,'#467763',.115,{water:false});
  k.slab(b,-7.5,7.5,-.5,.36,'#C69B80',.076,{floor:'sandstone'});
  k.slab(b,-7.5,7.5,-7.42,-5.57,'#405674',.135,{water:false});
  blocks(b,k,[[-6.58,2.63,1.2],[-1.42,1.67,.88],[-.47,2.53,.81,-6.32],[.56,1.86,.94],[2.63,2.38,1.16,-6.51],[3.74,2.02,.81],[6.56,1.73,1.23]]);
  // The rotating wheel and stationary A-frame share one axle.
  b.on(-3.64,-3.39,{rz:-3.64/k.R},b=>{
   b.box(4.53,.59,2.35,'#406484',0,-.2,0);
   b.box(4.66,.08,2.43,cream,0,.39,0);
   for(const z of [-.61,.61])for(const a of [-1,1]){
    b.rod([1.51*a,.451,z],[0,3.33,z],.112,cream);
    b.rod([1.48*a,.451,z+.105],[0,3.33,z+.105],.028,mint,lit);
   }
   b.cyl(.259,.26,1.53,cream,0,3.33,0,{rx:PI/2,mid:1});
   b.cyl(.199,.199,.09,'#FF9857',0,3.33,.79,{rx:PI/2,mid:1,...lit});
   b.tor(.26,.021,gold,0,3.33,.795,{n:22,m:4,...lit});
  });
  const rnd=k.rng(489);
  for(let i=0;i<9;i++){
   const x=-5.74+i*.502;
   b.on(x,-2.13,{},b=>b.box(.118,.107,.116,i%2?mint:gold,0,.28,0,{glow:1.55}));
   for(let j=0;j<7;j++){
    const u=j/7;
    b.on(x+.18*(rnd()-.5),-1.92+1.53*u,{},b=>b.sph(.04,[mint,'#FF915F',gold,'#F68ABB'][i%4],0,.067,0,
      {glow:.46+rnd()*.46,sx:(1.72+3*rnd())*(1-.57*u),sy:.25,n:6,m:3}));
   }
  }
  // Story Bridge's twin cantilevers.
  b.on(3.44,-4.62,{rz:3.44/k.R,s:.957},b=>{
   const spans=[[-3.97,1.54],[-3.01,2.13],[-2,3.32],[-1.15,2.26],[-.68,2.04],[.68,2.04],[1.15,2.26],[2,2.98],[3.01,2.13],[3.97,1.54]];
   const frame='#509099',neon='#64E0D3';
   b.box(8.06,.21,1.02,steel,0,1.25,0);
   b.box(8.08,.054,.04,gold,0,1.36,.54,lit);
   for(const a of [-1,1]){
    b.box(.44,1.64,1.23,'#717D9C',a*3.79,-.172,0);
    b.box(.58,.14,1.37,'#ABBACC',a*3.79,1.13,0);
    b.box(.83,.23,1.36,'#5E687D',a*3.79,-.07,0);
    for(let i=0;i<7;i++)b.sph(.041,cream,a*(.3+i*.503),1.532,.481,{...dot,...lit});
   }
   for(const x of [-2,2]){
    b.box(.6,.65,1.3,'#B6A594',x,-.15,0);
    b.box(.72,.126,1.4,'#EFD0B5',x,.413,0);
    const top=x<0?3.48:3.14;
    for(const z of [-.43,.43])for(const s of [-1,1])b.rod([x+.22*s,.41,z],[x+.07*s,top,z],.067,frame);
    b.rod([x,top-.12,.5],[x,top-.12,-.5],.08,frame);
    b.sph(.067,red,x,top,.46,{...dot,...lit});
   }
   for(const z of [-.43,.43])for(let i=1;i<spans.length;i++){
    const [a,h]=spans[i-1],[x,y]=spans[i];
    b.rod([a,h,z],[x,y,z],.059,frame);
    b.rod([a,h+.05,z],[x,y+.05,z],.024,neon,lit);
    const n=Math.ceil((x-a)*2.1);
    for(let j=0;j<n;j++){
     const u=j/n,v=(j+1)/n;
     const p=[a+u*(x-a),h+u*(y-h),z],q=[a+v*(x-a),y*v+h*(1-v),z];
     b.rod(p,[p[0],1.46,z],.023,frame);
     b.rod(i%2?p:q,[i%2?q[0]:p[0],1.46,z],.026,frame);
    }
   }
  });
  k.slab(b,-7.5,-6.61,-2.36,-.39,'#A48069',.126,{water:false});
  k.slab(b,6.61,7.5,-2.34,-.39,'#A48069',.126,{water:false});
  for(const x of [-6.98,6.98])k.bush(b,x,-1.34,{w:.88,c:'#2A6958',y:.13});
  // Twisting steel ribs and bougainvillea frame South Bank's promenade.
  for(const a of [-1,1]){
   k.streetlamp(b,a*5.82,-.038,{y:.076,h:2.08,style:'globe',frame:'#283353'});
   k.railing(b,a*4.83,-.342,{w:3.36,h:.68,y:.076,n:9,c:'#38516C'});
   k.bush(b,a*6.79,.65,{w:1.12,c:'#245B64'});
   k.bush(b,a*6.88,3.89,{w:1.03,c:'#356453'});
   k.flowers(b,a*6.62,4.16,{c:'#D95989'});
   for(let j=0;j<3;j++){
    const z=.24-j*1.14;
    b.on(a*6.99,z,{},b=>{
     b.tube([[0,-.14,0],[-a*.23,1.05,0],[a*.12,2.11,0],[-a*.47,2.88,0],[-a*1.14,3.14,0]],.069,'#9BAAC5',{seg:9});
     b.rod([-.95*a,3.057,0],[-.95*a,3.057,j<2?-1.14:.26],.039,'#B4BED0');
     for(let i=0;i<8;i++){
      const u=i/8,x=-a*(1.27*u-.05),y=2.64+.491*u,z=rnd()*.81-.48;
      b.sph(.334,i%2?'#356965':'#235655',x,y,z,{sy:.84,n:8,m:5});
      for(let f=0;f<3;f++)b.sph(.122,f%2?'#F1759E':'#B43885',x+.19*sin(i+f),y+.24*cos(i*3+f),z+.23,{sy:.89,n:6,m:4});
     }
    });
   }
   for(let j=0;j<28;j++)b.on(a*(5.79+rnd()*1.41),.45+3.72*rnd(),{},b=>b.sph(.044,j%3?'#BD4680':'#EA7597',0,.009,0,{n:5,m:3,sy:.2,sx:1.43,ry:j}));
  }
  k.bench(b,-6.79,1.87,{w:1.84,ry:1.32,c:'#C17A53'});
  k.bicycle(b,-6.19,3.62,{ry:.48,c:'#5EDBCA'});
  k.cafeTable(b,6.43,2.27,{c:'#B47450',lit:true});
  k.chair(b,6.9,1.6,{ry:-.91,c:'#DA5472'});
  k.chair(b,6.51,3.15,{ry:-2.96,c:'#2A887F'});
  k.puddle(b,-3.92,3.99,{w:1.41,d:.7,c:'#484466',light:'#F6B873'});
  k.puddle(b,4.91,2.77,{w:1.42,d:.56,c:'#4D4C67',light:'#85D9D4'});
  for(const z of [.457,.566,4.55,4.672])k.slab(b,-7.5,7.5,z,z+.034,'#EDBF99',.013);
 },
 dyn(add,k){
  const count=16,R=2.31,X=-3.64,Y=k.arcY(X)+3.33,Z=-3.39;
  const color=i=>[mint,'#FF935F',gold,'#F68ABB'][i%4];
  add(b=>{
   for(const z of [-.23,.23]){
    b.tor(R,.067,cream,0,0,z,{n:64,m:6});
    b.tor(R-.26,.036,mint,0,0,z,{n:64,m:5,...lit});
    for(let i=0;i<count;i++){
     const a=tau*i/count,c=a+PI/count;
     const p=[R*cos(a),R*sin(a),z],q=[(R-.26)*cos(c),(R-.26)*sin(c),z];
     b.rod([0,0,0],p,.031,cream);
     b.rod(p,q,.042,cream).rod(q,[R*cos(2*c-a),R*sin(2*c-a),z],.042,cream);
     if(z>0){
      b.rod(p,[p[0],p[1],-z],.076,cream);
      b.sph(.071,color(i),...q,{...lit,...dot});
     }
    }
   }
  },(m,{t})=>{m.position.set(X,Y,Z);m.rotation.z=t*.064});
  for(let i=0;i<count;i++)add(b=>{
   b.box(.54,.44,.49,'#354974',0,-.47,0,{bevel:.034,seg:1});
   b.box(.59,.084,.53,cream,0,-.094,0);
   for(const s of [-1,1])b.box(.166,.191,.514,'#FFE9A7',s*.112,-.324,0,lit);
   b.box(.57,.118,.518,color(i),0,-.476,0,lit);
   b.rod([0,-.071,0],[0,.081,0],.036,steel);
  },(m,{t})=>{
   const a=t*.064+tau*i/count;
   m.position.set(X+R*cos(a),Y+R*sin(a),Z+.106);
   m.rotation.z=.026*sin(a);
  });
  add(b=>{
   wake(b,1.34);
   for(const z of [-.33,.33])b.ext([[-1.57,.28],[-1.31,0],[1.15,0],[1.74,.33]],.19,'#2B68B3',0,0,z);
   b.box(3.01,.14,.94,'#FFAD38',0,.26,0);
   b.ext([[-1.31,0],[-1.12,.52],[.82,.52],[1.33,0]],.78,cream,0,.39,0);
   b.ext([[-1.21,.12],[-1.1,.43],[.81,.43],[1.12,.12]],.796,glass,0,.39,0);
   for(let j=0;j<8;j++)b.box(.046,.33,.81,cream,-1.07+j*.262,.5,0);
   b.box(2.37,.085,.91,'#3186CA',-.14,.91,0);
   b.box(.76,.19,.56,glass,.3,1,0).box(.88,.08,.67,cream,.3,1.19,0);
   b.rod([-.46,1,0],[-.46,1.45,0],.023,cream);
   b.sph(.051,gold,-.46,1.45,0,{...dot,...lit});
  },(m,{t})=>{cruise(m,k,t,.256*t-.34,3.37,-2.21,2.18,.52);m.scale.setScalar(.756)});
 }},

darwin:{ground:'#956455',floor:'planks',rim:'#342D45',wear:'summer',reg:'mix',
 people:[
  {fixed:[-4.37,.93,2.38],top:'#359E8B',pre:'phone',act:'phone',pr:'phone',hat:'cap',age:'adult'},
  {pre:'chat',act:'cheer',top:'#E76653',f:1,style:'curly',reg:'pac',hat:false},
  {kid:1,act:'jump',top:'#F9B946',hat:'party',hatC:'#EE6F56'},
  {act:'clap',top:'#7262AE',hair:elder,glasses:1,f:1,style:'short',hat:false},
  {act:'toast',pr:'glass',top:'#376BB3',f:0,beard:1,hair:'#231A19',hat:false},
  {fixed:[-3.28,1.26,-2.34],act:'up',pre:'up',kid:1,top:mint,hat:'cap',hatC:'#FFAE45'},
  {act:'dance',top:cream,dots:red,f:1,hair:'#552925',style:'bob',hat:false},
  {act:'spark',pr:'spark',top:'#D95479',reg:'sa',age:'teen',hat:false},
  {act:'toast',pre:'chat',pr:'cup',top:'#DF855A',f:1,style:'sweep',age:'adult',hat:false}],
 build(b,k){
  water(b,k,-7.41,-.29,'#1B607C',[[-5.66,gold],[-3.74,gold],[-1.11,gold],[2.54,'#DE8C83'],[5.87,mint]]);
  k.slab(b,-7.5,7.5,-8.32,-6.69,'#304867',.183,{water:false});
  blocks(b,k,[[.68,1.06,1.21,-7.25],[1.84,1.81,.92,-7.33],[2.81,1.27,.75,-7.45],[4.02,2.59,1.19,-7.54],[5.29,1.93,.89,-7.51],[6.58,2.36,1.26,-7.34]]);
  // Twin gabled wharf sheds with open trusses and a sheltered dining deck.
  b.on(-3.54,-4.76,{ry:-.126,rz:-3.54/k.R},b=>{
   const iron='#305367',wood='#895842',roof='#438084';
   for(let i=0;i<26;i++)b.box(.245,.159,3.55,i%2?'#B37655':'#BD8760',(i-12.5)*.251,.575,0,{hard:1});
   for(const a of [-1,1])b.box(6.52,.23,.118,wood,0,.438,1.621*a);
   for(let i=0;i<7;i++)for(const a of [-1,1]){
    const x=(i-3)*1.043,z=a*1.63;
    b.cyl(.104,.129,1.54,darkWood,x,-.226,z,{n:8});
    b.cyl(.111,.119,.122,'#F9B970',x,1.217,z,{n:8});
    if(i<6)b.rod([x,.061,z],[x+1.043,.556,z],.05,wood);
    if(a>0&&i%2===0)k.lantern(b,x,z,{y:1.324,s:.81});
   }
   for(const [x,w,h] of [[-1.6,2.83,1.94],[1.33,2.78,1.62]]){
    b.at(x,.731,-.574,{},b=>{
     b.box(w-.164,h,1.79,'#AD5A42',0,0,0);
     for(const a of [-1,1]){
      b.box(.114,h,.12,cream,a*(w*.5-.091),0,1.6);
      b.rod([a*(w*.5-.091),h-.54,1.6],[a*(w*.5-.617),h,1.6],.049,cream);
      b.rod([a*w*.529,h,1.78],[0,h+1.01,1.78],.073,cream);
      for(let j=0;j<14;j++){
       const z=-1.52+.25*j;
       b.rod([a*w*.549,h,z],[0,h+1.035,z],.041,'#609897');
      }
     }
     b.ext([[-w*.554,0],[0,1.021],[w*.554,0]],3.341,roof,0,h,.104,{bevel:.018});
     b.box(w*1.1,.123,.123,cream,0,h-.035,1.78);
     for(let i=-2;i<=2;i++){
      const W=(w-.45)/5,X=i*W;
      b.box(W-.039,h-.338,.092,iron,X,.072,.91,{hard:1});
      b.box(W-.086,h-.68,.025,i===1?'#597B95':i===-1?'#F5864F':'#FFC373',X,.281,.969,
       i===1?{}:{glow:i%3===0?.73:1.11,noPool:1});
      for(const y of [.37,h*.684])b.box(W-.069,.037,.043,iron,X,y,.99);
      b.box(W-.103,.179,.023,'#FFA353',X,h-.35,.969,{glow:.79,noPool:1});
      b.box(.027,h-.56,.031,iron,X,.23,.995);
      b.box(.038,.64-.156*Math.abs(i),.047,cream,i*.262,h+.092,1.807);
     }
     for(const a of [-1,1])b.rod([a*w*.363,h+.032,1.786],[0,h+.826,1.786],.031,'#FDD3A6');
     b.rod([0,h+.016,1.797],[0,h+1.009,1.797],.041,cream);
     k.pool(b,0,1.44,1.79,'#FC9B52',.51,.526);
     k.bulbs(b,-1.34,1.34,h-.048,1.745,8,.183,[gold,'#FF805C',cream]);
    });
   }
   for(const [a,d] of [[-3.12,-2.085],[-1.035,3.126]]){
    b.rod([a,1.13,1.63],[d,1.13,1.63],.044,wood);
    b.rod([a,.88,1.63],[d,.88,1.63],.026,wood);
   }
   for(const x of [-2.49,-.43,1.57])k.cafeTable(b,x,1.06,{s:.66,y:.734,lit:true,c:'#D99C62'});
  });
  // Gangway linking the wharf to the boardwalk.
  b.on(-5.41,-1.94,{ry:-.111},b=>{
   for(let i=0;i<14;i++){
    const z=-1.55+i*.24;
    b.box(.94,.11,.249,'#A36E51',0,.614-i*.049,z,{rx:.201,hard:1});
    if(i%3===0)for(const a of [-1,1])b.cyl(.038,.054,1.36-i*.049,timber,a*.456,-.09,z,{n:7});
   }
   for(const a of [-1,1])b.rod([.456*a,1.25,-1.55],[.456*a,.613,1.568],.036,cream);
  });
  k.slab(b,-7.5,7.5,-.35,.27,'#C08261',.065,{floor:'planks'});
  for(const a of [-1,1]){
   k.slab(b,a<0?-7.5:5.24,a<0?-5.91:7.5,-1.53,.22,'#674D50',.093,{water:false,floor:'sandstone'});
   for(let i=0;i<3;i++){
    const x=a*(.42+.983*i);
    k.railing(b,x,-.172,{w:.97,h:.698,y:.065,n:3,c:'#264256'});
   }
   k.streetlamp(b,a*5.95,.109,{style:'globe',h:2.16,y:.09,frame:'#235262'});
   k.bush(b,a*6.73,.19,{w:1.27,y:.085,c:'#236752'});
   k.bush(b,a*6.87,3.986,{w:1.113,c:'#1D695F'});
   k.flowers(b,a*6.67,4.14,{n:6,c:'#F98962'});
  }
  k.railing(b,-3.89,-.172,{w:1.92,h:.698,y:.065,n:6,c:'#264256'});
  k.railing(b,4.089,-.172,{w:2.346,h:.698,y:.065,n:7,c:'#264256'});
  // A life ring, coiled rope and cleat at the end of the landing.
  b.on(4.76,-.04,{},b=>{
   b.tor(.309,.081,'#ED633C',0,.55,0,{n:28,m:6});
   for(let j=0;j<4;j++)b.tor(.309,.087,cream,0,.55,0,{n:5,m:6,arc:.34,rz:j*PI/2-.17});
  });
  k.crate(b,-6.51,2.75,{ry:.41,c:'#B97854'});
  k.lantern(b,-6.51,2.75,{y:.52});
  k.barrel(b,-6.67,1.85,{s:.88});
  b.on(-6.31,3.52,{},b=>{
   for(let i=0;i<5;i++)b.tor(.273,.038,'#D69F6B',i*.018,.047+i*.064,0,{rx:PI/2,n:14,m:5});
   b.box(.28,.11,.14,steel,0,0,.432);
   b.box(.48,.068,.093,steel,0,.108,.432);
  });
  k.bench(b,6.74,2.44,{ry:-1.45,w:2.09,c:'#CA8055'});
  k.puddle(b,-4.46,3.77,{w:2.42,d:.79,c:'#573F64',light:'#F9A964'});
  k.puddle(b,-5.27,1.32,{w:1.69,d:.63,c:'#55425C',light:'#FFC482'});
  k.puddle(b,4.69,2.16,{w:2.31,d:.9,c:'#54446C',light:'#FFBF76'});
  k.puddle(b,2.11,4.37,{w:1.44,d:.41,c:'#60486A',light:'#CB9DBD'});
  palm(b,k,-6.68,-.72,4.54,.22);
  palm(b,k,6.56,-.74,5.04,-.68);
  palm(b,k,5.45,-1.1,3.24,-.58);
  for(const x of [-6.89,-6.5,-6.06,5.1,5.67,6.29,6.87])shrub(b,x,.228,1.39);
  for(const [x,y,z,r] of [[3.1,4.42,-6,.5],[3.9,4.72,-6.2,.68],[4.95,4.8,-6,.84],[5.95,4.6,-6.1,.72],[6.8,4.36,-6,.55]]){
   b.on(x,z,{},b=>b.sph(r,'#564F82',0,y,0,{sx:1.48,sy:.85,n:12,m:8}));
  }
 },
 dyn(add,k){
  // Rings spread from the palms' drips and fade into the wet timber.
  for(const [x,z,r,delay] of [[-4.75,3.73,.27,0],[-5.19,1.26,.19,1.1],[4.34,2.19,.28,.69],[5.01,2.24,.2,1.61]]){
   add(b=>b.tor(1,.018,'#D6C8EE',0,0,0,{n:19,m:3,rx:PI/2}),(m,{t})=>{
    const f=((t+delay)%2.3)/1.19;
    m.visible=f<1;
    if(!m.visible)return;
    const size=r*Math.sqrt(f);
    m.position.set(x,k.arcY(x)+.013,z);
    m.rotation.z=-x/k.R;
    m.scale.set(size,.55*(1-f),size);
   });
  }
  // Diffuse lightning glows inside the bank of cloud, with no change to scene lighting.
  add(b=>{
   for(const [x,y,r] of [[-2.2,5.19,.76],[-1,5.59,1.13],[.37,5.78,1.32],[1.86,5.39,1.02],[3.17,5.11,.81]]){
    b.sph(r,'#525984',x,y,0,{n:14,m:9,sx:1.47,sy:.78,sz:.87});
   }
  },(m,{t})=>{
   m.scale.setScalar(.62);m.position.set(4.6+.15*sin(t*.19),k.arcY(4.6)+1.18,-5.31); // low on the right: the globe has the middle of the sky
   const g=m.children[0].geometry,p=g.attributes.position,c=g.attributes.color;
   const a=(t+10)%13;
   const glow=.59*Math.exp(-((a-1)**2)/.095)+.24*Math.exp(-((a-1.72)**2)/.068);
   if(Math.abs(glow-(m.userData.last??-1))<.0002)return;
   m.userData.last=glow;
   for(let i=0;i<p.count;i++){
    const d=(p.getX(i)-.6)**2*.38+(p.getY(i)-5.35)**2*.91;
    const v=glow*Math.exp(-d);
    const edge=Math.max(0,Math.min(1,(p.getY(i)-4.5)/2.3));
    c.setXYZ(i,.081+.054*edge+.62*v,.074+.066*edge+.54*v,.182+.139*edge+.92*v);
   }
   c.needsUpdate=true;
  });
  add(b=>{
   const green='#477D4B';
   b.sph(.37,green,-.45,.002,0,{sx:2.79,sy:.64,n:14,m:7});
   b.sph(.33,'#6B9651',.58,.095,0,{sx:2.37,sy:.52,n:14,m:7});
   for(const s of [-1,1]){
    b.tube([[.27,.086,s*.298],[.61,.12,s*.333],[1.04,.094,s*.266],[1.28,.092,s*.135]],.016,'#2F593B',{seg:9});
    for(let j=0;j<4;j++)b.cone(.046,.089,cream,.49+.16*j,.045,s*(.337-.015*j),{n:5});
   }
   for(let i=0;i<6;i++)b.cone(.119,.23,green,-1.28+i*.188,.132,0,{n:4});
   for(const s of [-1,1]){
    b.sph(.166,'#659356',.12,.277,.206*s,{n:9,m:7});
    b.sph(.085,'#FFC95B',.17,.302,.327*s,dot);
    b.sph(.045,ink,.19,.304,.394*s,{...dot,sx:.67,sy:1.42});
    b.sph(.065,green,1.157,.195,.122*s,dot);
    b.sph(.033,ink,1.163,.251,.121*s,dot);
   }
   b.tor(.57,.019,'#8ED6C5',-.04,.029,0,{rx:PI/2,sx:2.92,n:29,m:4});
  },(m,{t})=>{
   cruise(m,k,t,.161*t+2.01,2.84,-3.41,1.82,.81);
   m.scale.setScalar(.91);
  });
 }},

eucla:{ground:'#B57A5D',floor:'sand',rim:'#8C4636',wear:'summer',reg:'mix',
 people:[
  {fixed:[-6.23,.85,1.05],pre:'chat',act:'toast',pr:'cup',hat:'cap',hatC:'#28645C',hair:elder,beard:1,f:0,top:'#368993',legs:'#484464'},
  {fixed:[-4.5,.57,-.83],pre:'carry',act:'carry',pl:'tray',f:1,top:'#ED6F52',dress:1,dots:cream,style:'bob',hat:false},
  {kid:1,act:'jump',hat:'party',hatC:'#D84344',top:'#FFCB47'},
  {pr:'glass',act:'toast',f:0,top:'#296B56',reg:'pac',style:'curly',hat:false,age:'adult'},
  {act:'spark',pr:'spark',f:1,top:'#7971BC',hat:'boater',age:'teen'},
  {act:'clap',f:0,top:cream,stripe:'#426477',hat:'cap',hatC:'#C65843',age:'adult'},
  {act:'toast',f:1,pr:'cup',top:'#C4475F',style:'bun',hat:false,reg:'ea',age:'adult'},
  {fixed:[4.8,1.28,-.85],act:'wave',pre:'chat',kid:1,f:0,top:'#65C2AE',hat:'cap',hatC:'#317584'},
  {fixed:[3.54,.56,.81],act:'cheer',pre:'chat',age:'teen',top:'#EA8A3E',f:1,style:'braids',hat:false}],
 build(b,k){
  // The roofless telegraph station disappearing into the shifting sand.
  const dune=(x,z,r,h,d,c)=>b.on(x,z,{},b=>b.sph(1,c,0,-.08,0,{sx:r,sy:h,sz:d,n:20,m:10,noAO:1}));
  dune(-5,-6.43,2.4,1.72,1.44,'#D59469');
  dune(.61,-6.31,3.98,1.47,1.76,'#EFB982');
  dune(5.1,-6.72,2.36,1.36,1.32,'#D69977');
  b.on(4.53,-5.22,{ry:-.26},b=>{
   const blocks=['#DEC09A','#D2AE8E','#EACAA0','#CEA487'];
   const rnd=k.rng(479);
   function stone(x,y,w,d=.33,z=.64){
    b.box(w-.009,.252,d,blocks[rnd()*4|0],x,y,z,{bevel:.018});
   }
   for(let j=0;j<12;j++){
    const y=.252*j;
    for(const x of [-2.26,-.87,.79,2.14]){
     if(j===11&&x>0)continue;
     stone(x,y,.76+rnd()*.086);
    }
    for(const [x,w] of [[-1.56,.66],[-.04,.91],[1.47,.65]]){
     if(j>=9&&j<11||j<5&&x!==-.04)stone(x,y,w);
    }
    for(let i=0;i<3;i++)if(j<12-i)stone(-2.51,y,.34,.68,.15-i*.67);
   }
   for(const x of [-1.56,1.47])stone(x,1.21,.91,.49);
   for(const x of [-2.46,-.72])stone(x,3.023,.49);
   b.box(.58,3.8,.58,'#B88970',-.98,-.1,-.77,{bevel:.025});
   b.box(.71,.15,.73,'#EDCBA5',-.98,3.67,-.77);
   b.box(.41,.013,.45,'#513C50',-.98,3.82,-.77);
  });
  dune(3.21,-3.85,2.47,1.54,1.31,'#F2C893');
  dune(5.96,-3.78,1.62,1.14,1.29,'#E6AF77');
  dune(1.54,-3.71,2.44,.68,1.05,'#D9986C');
  k.slab(b,-7.5,7.5,-2.36,-.48,'#564E5D',.052,{water:false});
  for(const z of [-2.23,-.63])k.slab(b,-7.5,7.5,z,z+.034,'#DAB895',.062);
  for(let i=0;i<10;i++)k.slab(b,-7.41+1.5*i,-6.49+1.5*i,-1.47,-1.397,'#FFE9C4',.066);
  // A pair of tyre prints curves off the highway into the gathering.
  for(const side of [-1,1])for(let i=0;i<41;i++){
   const u=i/40,x=-1.78+3.89*u+1.11*u*u+side*.495,z=-.14+4.49*u-side*.4;
   b.on(x,z,{ry:.71+.22*u},b=>{
    for(const j of [-1,1])b.box(.1,.005,.056,'#97624F',j*.045,.006,0,{ry:j*.47});
   });
  }
  // Corrugated roadhouse with a deep canopy.
  b.on(-3.85,-4.77,{ry:-.078},b=>{
   const rust='#AB4038',blue='#257E80';
   k.pool(b,0,1.91,2.23,'#FFB15B',.51,.7);
   b.box(5.41,.2,3.66,'#AC8E80',0,-.04,.44);
   b.box(4.62,2.38,1.84,'#F1C68A',0,.1,0);
   b.box(4.74,.35,1.89,blue,0,.14,0);
   b.ext([[-2.63,0],[0,.85],[2.63,0]],2.11,rust,0,2.48,0);
   for(let j=0;j<13;j++){
    const z=-1.05+j*.175;
    for(const s of [-1,1])b.rod([0,3.33,z],[2.67*s,2.47,z],.043,'#E26A4E');
   }
   b.rod([-2.63,2.47,1.066],[0,3.34,1.066],.069,'#F6A45F');
   b.rod([0,3.34,1.066],[2.63,2.47,1.066],.069,'#F6A45F');
   for(let i=-2;i<=2;i++)b.box(.31,.039,.037,blue,0,2.8+i*.072,1.066);
   for(const x of [-1.4,1.4]){
    b.box(1.33,1.12,.06,blue,x,.83,.97);
    b.box(1.17,.943,.062,gold,x,.91,1.01,lit);
    b.box(.061,.95,.07,blue,x,.91,1.05);
    b.box(1.22,.05,.07,blue,x,1.59,1.05);
   }
   for(const side of [-1,1]){
    b.box(.072,1.13,.91,blue,side*2.319,.83,0);
    b.box(.04,.96,.78,'#FFB765',side*2.368,.91,0,{glow:.79});
    b.box(.046,.98,.061,blue,side*2.385,.91,0);
    b.box(.059,.057,.83,blue,side*2.385,1.54,0);
   }
   k.bench(b,-1.58,1.46,{y:.16,w:1.28,s:.87,c:'#C2794A'});
   k.bulbs(b,-2.4,2.4,2.048,2.2,12,.19,[gold,'#FF805C',cream]);
   b.box(.91,1.92,.1,blue,0,.14,.95);
   b.box(.63,.91,.05,gold,0,.99,1.03,lit);
   b.sph(.043,cream,.32,.88,1.04,dot);
   b.box(5.28,.19,1.54,blue,0,2.22,1.53,{rx:.12});
   b.box(5.38,.254,.14,cream,0,2.05,2.28);
   b.box(5.4,.071,.04,'#F77451',0,2.12,2.37,{glow:1.55});
   for(const x of [-2.4,2.4])b.cyl(.063,.075,2.16,blue,x,.08,2.19,{n:8});
   for(const x of [-1.75,0,1.75])b.cyl(.13,.135,.12,gold,x,2.03,1.87,lit);
  });
  // A roadside clock whose hands read the local time, including on replay.
  b.on(-2.51,-3.69,{rz:-2.51/k.R},b=>{
   b.cyl(.093,.13,2.13,'#276C77',0,2.74,0,{n:8,shiny:1});
   b.cyl(.83,.83,.26,'#AF403D',0,4.81,0,{rx:PI/2,mid:1,n:32});
   b.cyl(.683,.683,.04,'#FFE2A0',0,4.81,.14,{rx:PI/2,mid:1,n:32,glow:1.12});
   b.tor(.755,.034,'#FF8D46',0,4.81,.14,{glow:1.65,n:32,m:5});
   for(let j=0;j<12;j++)b.at(0,4.81,.174,{rz:j*PI/6},b=>
    b.box(j%3?.04:.074,j%3?.079:.132,.03,ink,0,j%3?.512:.47,0));
   b.sph(.072,'#BE423C',0,4.81,.243,dot);
   const arrow=[[-1.42,0],[-.37,.68],[-.37,.34],[1.08,.34],[1.08,-.34],[-.37,-.34],[-.37,-.68]];
   b.ext(arrow,.17,'#296F75',0,3.47,.04,{bevel:.04});
   b.ext(arrow,.04,'#51C2BA',0,3.47,.18,{s:.85,...lit});
   for(let i=0;i<3;i++)b.sph(.078,'#FD7949',.09+i*.28,3.47,.223,{...lit,...dot});
  });
  b.on(-2.53,-2.68,{ry:-.13},b=>{
   b.box(.87,.15,.65,darkWood,0,0,0);
   b.box(.67,1.38,.53,'#CB3D36',0,.15,0);
   b.box(.71,.61,.56,cream,0,.91,0);
   b.box(.49,.28,.05,glass,0,1.12,.28);
   b.box(.38,.09,.04,gold,0,1.21,.32,lit);
   b.cyl(.055,.055,.14,steel,0,1.5,0);
   b.sph(.21,'#FFBE52',0,1.77,0,{...lit,n:12,m:8});
   b.tube([[.3,1.38,0],[.57,1.21,0],[.61,.39,0],[.39,.38,0],[.37,.92,.19]],.035,ink);
   b.box(.085,.29,.12,steel,.376,.8,.197,{rz:.18});
   for(const x of [-.17,.17])b.sph(.053,gold,x,1.032,.298,dot);
  });
  // Telegraph line running away towards the dunes.
  const posts=[[2.15,-2.86,4.46],[4.71,-2.79,3.85],[6.87,-3.01,3.24]];
  for(const [x,z,h] of posts)b.on(x,z,{rz:x/k.R},b=>{
   b.cyl(.061,.096,h,timber,0,0,0,{n:8});
   for(const y of [h-.33,h-.76]){
    b.box(1.16,.09,.12,darkWood,0,y,0);
    for(const s of [-1,1])b.cyl(.067,.07,.155,mint,s*.48,y+.09,0,{n:7});
   }
  });
  for(let i=1;i<posts.length;i++)for(const s of [-1,1])for(const offset of [.17,.6]){
   const [x,z,h]=posts[i-1],[X,Z,H]=posts[i];
   b.tube([0,.5,1].map(u=>[x+(X-x)*u+s*.48,(1-u)*(k.arcY(x)+h)+u*(k.arcY(X)+H)-offset-1.11*u*(1-u),z+(Z-z)*u]),.016,ink,{seg:10});
  }
  k.pool(b,-2.53,-2.49,1.65,'#FF9142',.4,.61);
  k.pool(b,-5.31,.04,1.75,'#FF8638',.52,.46);
  k.footprint(b,-5.31,.04,1.11,.88);
  const scrub=k.rng(184);
  for(const [x,z,s] of [[-6.85,-2.84,1.34],[-3.29,-2.65,.67],[-1.62,-2.58,.74],[-.54,-2.95,1.54],[.31,-2.72,.9],
    [1.71,-2.68,1.14],[3.14,-2.91,.8],[5.65,-2.57,.79],[6.41,-2.58,1.26],[6.91,.24,1.64],[6.71,1.04,.92],
    [6.02,3.68,1.15],[-6.74,3.3,1.07],[-6.93,.44,.84],[-5.86,4.44,.75],[6.93,4.22,1.22]]){
   b.on(x,z,{s},b=>{
    for(let j=0;j<19;j++){
     const a=j*2.4,r=.14+scrub()*.29;
     b.cone(.046,.27+scrub()*.42,['#927849','#B59B4C','#9C984B','#797C43'][j%4],r*cos(a)*.59,.138,r*sin(a)*.49,
       {n:4,rx:sin(a)*r*3,rz:-cos(a)*r*3,mid:1});
    }
    for(let j=0;j<6;j++)b.sph(.09,'#AD5E42',.58*scrub()-.29,.031,.17+.18*scrub(),{sx:1.51,sy:.67,n:6,m:4});
   });
  }
  for(const x of [-6.91,6.83])b.on(x,-.25,{},b=>{
   b.box(.117,.91,.085,cream,0,0,0);
   b.box(.098,.16,.099,red,0,.61,0,lit);
  });
  k.table(b,5.79,-.03,'#B97243');
  k.lantern(b,6.17,-.05,{y:.69,s:1.15});
  b.on(5.51,0,{},b=>fruit(b,0,.69,0));
  k.crate(b,6.67,2.68,{ry:-.34,c:'#CC8049'});
  k.lantern(b,6.67,2.68,{y:.52,s:.82});
  k.chair(b,4.57,-.03,{ry:-.78,c:'#367D81'});
  k.crate(b,-6.13,3.75,{ry:.42,h:.41,w:.77});
  k.lantern(b,-6.13,3.75,{y:.41});
  k.pool(b,-6.13,3.76,1.62,'#FF9346',.47);
  k.chair(b,-6.64,2.24,{ry:1.24,c:'#DF693F'});
  k.footprints(b,-3.6,.65,{ry:-.38,c:'#8F6047',stride:.36,n:11,y:.008});
  k.pool(b,5.9,.26,1.85,'#FFAD51',.44,.42);
  // Charcoal grill, sausages and tongs.
  b.on(-5.31,.04,{},b=>{
   for(const s of [-1,1])for(const z of [-.21,.21])b.rod([s*.42,0,z],[s*.21,.65,z],.038,steel);
   b.dome(.56,'#A72F2C',0,.74,0,{rx:PI,sy:.65});
   b.cyl(.562,.56,.056,ink,0,.712,0);
   for(let i=-3;i<=3;i++)b.rod([i*.121,.8,-.4],[i*.121,.8,.4],.014,'#BCC6D3');
   for(let i=-1;i<=1;i++){
    b.cap(.062,.35,'#E37F42',.23*i,.86,0,{rx:PI/2,n:6});
    for(const z of [-.12,0,.12])b.rod([.23*i-.043,.905,z-.024],[.23*i+.043,.905,z+.024],.012,'#8E3E34');
   }
   for(const s of [-1,1])b.rod([.52,.75,.19],[.77,.52,.19+s*.1],.022,'#C6C8CE');
  });
 },
 dyn(add,k){
  for(const [period,length,width,depth] of [[43200,.385,.074,.204],[3600,.48,.045,.22]])
   add(b=>b.box(width,length,.028,ink,0,-.06,0),(m,{s})=>{
    m.position.set(-2.51,k.arcY(-2.51)+4.81,-3.69+depth);
    m.rotation.z=-tau*s/period;
   });
  add(b=>{
   for(let i=0;i<6;i++)b.sph(.084,i%2?red:gold,.28*cos(i*PI/3),0,.28*sin(i*PI/3),{...lit,...dot});
  },(m,{t})=>{
   m.position.set(-5.31,k.arcY(-5.31)+.757,.04);
   m.rotation.z=5.31/k.R;
   m.scale.y=.68+.28*sin(6*t);
  });
  const fur='#B96534',ear='#DF9763',dark='#743C29';
  // The shins swing from the knees as the feet tuck up, then extend for landing.
  function bound(m,t,feet){
   const phase=(t+1.97)%14;
   m.visible=phase<8;
   if(!m.visible)return;
   const x=-6.78+phase*1.695,u=(phase*1.625)%1,jump=4*u*(1-u);
   const scale=Math.min(.82,phase*1.32,(8-phase)*1.51);
   const angle=-x/k.R+.112*sin(tau*u);
   m.position.set(x,k.arcY(x)+.047+.58*jump,-1.13);
   m.rotation.z=angle;
   m.scale.setScalar(scale);
   if(feet){
    m.position.x+=scale*(.038*cos(angle)-.534*sin(angle));
    m.position.y+=scale*(.038*sin(angle)+.534*cos(angle));
    m.rotation.z-=.46*jump+.26*sin(tau*u);
   }
  }
  add(b=>b.sph(1,'#40394A',0,0,0,{sx:.74,sy:.008,sz:.26,n:10,m:4}),(m,{t})=>{
   bound(m,t,false);
   const x=m.position.x,h=m.position.y-k.arcY(x);
   m.position.y=k.arcY(x)+.066;
   m.rotation.z=-x/k.R;
   m.scale.multiplyScalar(1-.46*h);
  });
  add(b=>{
   const tail=[[-.21,.72,0],[-.68,.37,0],[-1.24,.17,0],[-1.61,.19,0]];
   for(let j=0;j<3;j++){
    const [x,y]=tail[j],[X,Y]=tail[j+1];
    b.cyl(.116-.043*j,.159-.043*j,Math.hypot(X-x,Y-y),fur,(x+X)/2,(y+Y)/2,0,{rz:Math.atan2(x-X,Y-y),mid:1,n:8});
   }
   b.sph(.365,fur,.02,.88,0,{sy:1.63,sz:.78,rz:-.59,n:12,m:8});
   b.sph(.24,ear,.197,.85,.064,{sy:1.75,sz:.86,rz:-.59,n:10,m:8});
   b.rod([.267,1.16,0],[.54,1.65,0],.171,fur);
   b.sph(.228,fur,.63,1.65,0,{sx:1.28,n:10,m:8});
   b.sph(.147,ear,.83,1.581,0,{sx:1.45,n:10,m:6});
   b.sph(.078,dark,1.005,1.614,0,dot);
   for(const s of [-1,1]){
    b.sph(.091,fur,.47+s*.061,1.935,s*.106,{sy:2.65,rz:.4-s*.29,rx:s*.32,n:8,m:6});
    b.sph(.043,ink,.717,1.702,s*.205,dot);
    b.sph(.244,fur,-.09,.671,s*.205,{sy:1.42,rz:.45,n:10,m:7});
    b.tube([[.34,1.19,s*.145],[.617,.973,s*.165],[.723,.829,s*.167]],.063,fur,{seg:6});
    b.sph(.071,dark,.72,.825,s*.167,dot);
   }
  },(m,{t})=>bound(m,t,false));
  add(b=>{
   for(const s of [-1,1]){
    b.rod([0,0,s*.212],[-.356,-.398,s*.23],.078,fur);
    b.sph(.089,dark,-.061,-.439,s*.23,{...dot,sx:4.22});
   }
  },(m,{t})=>bound(m,t,true));
 }}
};
