// Along the waterfronts from the Gulf to the Cape.
const PI=Math.PI, sin=Math.sin, cos=Math.cos;
const ivory='#FFF2D8',gold='#FFD27A',amber='#FFC145',coral='#FF796B',ink='#192744',
 teal='#7FD1C7',wood='#874537',red='#DB4147',glass='#355882',slate='#3C5079';
const hot={glow:1.35}, block={hard:1}, tiny={n:7,m:5};
const sides=[-1,1];
const place=(m,k,x,y,z,roll=0)=>{
 m.position.set(x,k.arcY(x)+y,z);
 m.rotation.z=roll-x/k.R;
};
function water(b,k,z0,z1,col='#265786'){
 k.slab(b,-7.5,7.5,z0,z1,col,.04,{water:true});
 const r=k.rng(781);
 for(let i=0;i<69;i++){
  const x=r()*14-7,z=z0+.08+r()*(z1-z0-.16);
  b.on(x,z,{},b=>b.box(.055+r()*.35,.011,.021+r()*.03,
   i%8===0?gold:i%4===0?'#84DBED':'#438FB6',0,.048,0,i%4?{}:{glow:.67}));
 }
}
// A broken column of light, brightest closest to the illuminated object.
function reflection(b,x,z,c,length=1){
 for(let i=0;i<8;i++)b.on(x+.066*sin(i*7.9),z+length*i/8,{},b=>{
  b.box(.095+.16*cos(i*1.89)**2,.007,.021+.014*(i%2),c,0,.057,0,{glow:.83-i*.061});
 });
}
function palm(b,x,z,s=1,lean=1){
 b.on(x,z,{s},b=>{
  const dx=.38*lean;
  b.tube([[0,-.18,0],[dx*.35,1,0],[dx,2.7,0]],.102,'#995F3C',{seg:7});
  for(let i=0;i<11;i++){
   const y=.18+.22*i;
   b.cyl(.095,.124,.09,i%2?wood:'#AD6C46',dx*y/2.7,y,0,{n:8,rz:-.12*lean});
  }
  // Shorter outer fronds stop at the seam shared with the next town.
  for(let i=0;i<13;i++)b.at(dx,2.65,0,{ry:i*2.4,s:x*cos(i*2.4)>3.96?.583:i%2?.91:1},b=>{
   const h=i%2?.53:.18,c=['#318963','#21806B','#66AC61'][i%3];
   b.ext([[0,0],[.4,h],[.89,h+.02],[1.22,h-.21],[1.41,h-.64],
    [1.01,h-.28],[.98,h-.14],[.94,h-.26],[.54,h-.2]],.115,c,0,0,0,{rx:.23});
  });
  for(let i=0;i<3;i++)b.sph(.13,'#B87334',dx+.13*(i-1),2.52+.08*(i%2),.12,tiny);
 });
}
function tea(b,x,y,z){
 b.cyl(.145,.116,.032,ivory,x,y,z,{n:12});
 b.lathe([[.055,0],[.076,.05],[.049,.135],[.069,.191],[0,.191]],'#AE402B',x,y+.03,z,{n:10});
 for(const h of[.039,.221])b.cyl(.073,.073,.014,gold,x,y+h,z,{n:10,glow:1});
}
function gull(b){
 for(const d of[-1,1])b.at(0,0,0,{ry:d<0?PI:0},b=>{
  b.ext([[0,.01],[.21,.17],[.4,.15],[.58,.04],[.28,.092],[0,-.055]],.06,ivory,0,0,0);
  b.rod([.45,.105,0],[.59,.04,0],.024,ink);
 });
 b.sph(.067,ivory,0,0,0,{...tiny,sz:2});
 b.sph(.032,amber,0,.01,.15,tiny);
}
function wheels(b,span){
 for(const x of[-span,span])for(const z of[-.39,.39]){
  b.cyl(.212,.212,.12,ink,x,.216,z,{rx:PI/2,mid:1});
  b.cyl(.109,.109,.138,ivory,x,.216,z,{rx:PI/2,mid:1,n:10});
  b.cyl(.056,.056,.145,slate,x,.216,z,{rx:PI/2,mid:1,n:8});
 }
}
const nairobiStage=-5.264;
const capeClock={x:3.178,z:-4.039,s:.742};
function bandstand(b,k,x){
 k.slab(b,x-1.42,x+1.42,-.899,.684,'#713C35',.19);
 k.slab(b,x-1.45,x+1.45,-.904,.704,'#BD6945',.24,{floor:'planks'});
 for(let j=0;j<9;j++)b.on(x+(j-4)*.31,.707,{},b=>b.sph(.043,j%2?gold:coral,0,.117,0,{...tiny,...hot}));
 for(const a of sides)b.on(x+1.306*a,.358,{},b=>{
  b.box(.332,.477,.364,ink,0,.24,0,{bevel:.034});
  for(const [y,r] of [[.395,.118],[.609,.062]]){
   b.cyl(r,r,.039,'#635969',0,y,.183,{n:12,rx:PI/2,mid:true});
   b.cyl(r*.675,r*.628,.041,'#18243C',0,y,.192,{n:12,rx:PI/2,mid:true});
  }
 });
 b.on(x-.557,.329,{},b=>{
  b.cyl(.104,.232,.321,'#903D33',0,.235,0);
  b.cyl(.278,.106,.385,'#BD583F',0,.537,0);
  for(let i=0;i<12;i++)b.at(0,0,0,{ry:i*PI/6},b=>{
   b.rod([0,.561,.124],[0,.895,.283],.016,gold);
  });
  b.cyl(.287,.296,.071,'#FFE9BB',0,.915,0);
  b.cyl(.289,.272,.052,teal,0,.863,0);
 });
 k.pool(b,x,.407,2.284,'#FFB259',.421,.743);
}
function band(x,summer=false){
 return [{fixed:[x-.6,-.046,.151],fy:.24,always:1,act:'drum',f:0,top:summer?'#45B0C7':amber,hat:summer?'boater':false,style:'short',age:'adult',reg:'af'},
  {fixed:[x+.58,-.159,-.107],fy:.24,always:1,pl:'guitar',act:'guitar',f:1,style:summer?'braids':'curly',top:summer?'#FFBF3F':coral,hat:false,age:'adult',reg:'af'}];
}

// The tower's three wings step down at different heights around the central spire.
const burjX=2.48,burjZ=-5.32,burjScale=.855;
function burj(b,lights=-1){
 for(let j=0;j<16;j++){
  const y=.2+j*.414, r=.53-.029*j;
  if(lights>=0&&Math.floor(j/2)!==lights)continue;
  const lobes=[[0,0,r]];
  for(let p=0;p<3;p++){
   const a=p*2*PI/3+.26,l=4-Math.floor((j+p)/3);
   if(l>0)lobes.push([sin(a)*.208*l,cos(a)*.208*l,r*.77]);
  }
  for(const [x,z,radius] of lobes){
   if(lights>=0){
    for(let i=0;i<3;i++)b.cyl(radius+.036,radius+.036,.066,i===1?ivory:'#FFC666',x,y+.05+i*.13,z,{n:10,glow:1.38});
    continue;
   }
   b.cyl(radius,radius,.415,'#719EC6',x,y,z,{n:10,shiny:1});
   for(let i=0;i<3;i++)b.cyl(radius+.009,radius+.009,.071,i===1?'#3796BF':'#215A8F',x,y+.05+.13*i,z,{n:10});
   b.cyl(radius+.016,radius+.016,.041,j%3===0?gold:'#C6EFFF',x,y+.384,z,{n:10,glow:1});
   for(let i=-2;i<=2;i++){
    const a=i*PI/5;
    b.cyl(.012,.012,.412,i%2?'#CFF7FF':'#9AC2DC',x+sin(a)*radius,y,z+cos(a)*radius,{n:5,glow:.83});
   }
  }
 }
}
function jet(b,c,tilt){
 b.tube([[0,0,0],[tilt*.23,.47,0],[tilt*.55,.84,0],[tilt,.98,0]],.03,c,{seg:6,glow:1.03});
 for(let i=0;i<5;i++)b.sph(.028-.002*i,c,tilt*(1+.17*i),1-.013*i*i,.04*sin(i),{n:5,m:3,sy:.58,glow:1.17});
 b.rod([0,.034,0],[tilt*.484+.065,.714,.07],.013,'#62C9FA',{glow:.94});
 b.sph(.132,'#B5F8FF',0,.012,0,{...tiny,sy:.2,glow:1});
}
function downtown(b,k){
 // Blue glass fins and offset crowns, stepped down to the low souk arcade.
 const r=k.rng(108);
 for(const [x,z,w,h,ang,crown] of [
  [-6.626,-5.7,.791,3.41,.074,0],[-5.69,-6.34,1.27,4.35,-.1,1],[-4.34,-5.13,.97,2.25,.17,0],
  [-3.35,-6.61,1.13,3.39,-.21,2],[-2.06,-5.83,.82,2.25,.14,0],[-1.16,-5.59,.77,1.39,0,0],
  [1.139,-6.32,.913,1.364,.1,1],[4.92,-6.32,.84,2.42,-.16,0],[6.26,-5.72,1.4,3.6,.19,2]
 ]){
  b.on(x,z,{ry:ang},b=>{
   const c=crown?'#344E77':'#43668B';
   b.box(w,h,1.12,c,0,0,0);
   for(let j=0;j<Math.floor(h/.29)-1;j++){
    const warm=r()<.5;
    for(let i=-1;i<=1;i++){
     const lit=r()<.43;
     b.box(w*.215,.114,.03,lit?(warm?gold:'#8FD7D4'):'#233B65',i*w*.263,.28+j*.29,.567,lit?{glow:.9}:block);
    }
   }
   for(const a of sides)b.box(.049,h,.073,'#7B9CBA',a*w*.44,0,.56);
   b.box(w+.052,.055,1.16,crown?teal:'#8296BF',0,h,0,{glow:.85});
   if(crown===1)for(let i=0;i<3;i++){
    b.box(w*(.81-i*.22),.29,.87-i*.21,c,i*w*.105,h+.044+.272*i,0);
    b.box(w*(.84-i*.22),.031,.9-i*.21,teal,i*w*.105,h+.306+.272*i,0,{glow:.95});
   }
   if(crown===2){
    b.ext([[-w/2,0],[w/2,0],[w/2,.83]],.96,c,0,h,0);
    b.rod([-w/2,h,.481],[w/2,h+.83,.481],.028,teal,{glow:1.08});
   }
  });
 }
 for(const [x,n,h] of[[-5.81,4,1.32],[-2.98,3,.99],[.06,4,.83],[5.98,3,1.15]]){
  const w=n*.762;
  b.on(x,-4.32,{},b=>{
   b.box(w,h,.91,'#CA956A',0,0,0);
   b.box(w+.092,.092,.996,'#F1C48B',0,h,0);
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*.762;
    k.archWindow(b,u,.459,{w:.445,y:.1,h:h-.274,c:'#EDB985',lit:i!==1,glass:'#FFBA62'});
   }
   if(h>1.1){
    const u=-.36*w;
    b.box(.609,.73,.664,'#D6A579',u,h,0);
    for(const a of sides)b.box(.174,.43,.042,'#754B49',u+a*.123,h+.203,.338);
    b.box(.726,.096,.771,'#FFCF94',u,h+.691,0);
    for(const a of sides)b.rod([u+a*.199,h+.672,.36],[u-a*.199,h+.238,.36],.021,wood);
   }
  });
 }
}
export default {
dubai:{ground:'#AC8076',floor:'sandstone',rim:'#553B58',wear:'mild',reg:'mix',
 people:[{fixed:[-5.029,1.315,1.394],act:'phone',pr:'phone',always:1,f:1,style:'pony',top:'#E66274',reg:'me',hat:false},
  {fixed:[-3.932,.644,1.36],act:'up',kid:1,always:1,top:'#58BED5',hat:'cap',hatC:ivory},
  {act:'wave',top:teal,reg:'sa',f:0,beard:1},{kid:1,act:'jump',top:amber,hat:'cap',hatC:red},
  {act:'clap',f:1,style:'bob',glasses:1,hair:'#E7E2DC',top:'#625097'},
  {act:'spark',pr:'spark',f:0,top:ivory,reg:'af',stripe:'#3FA796'},
  {act:'dance',f:1,top:'#37ABBE',dress:1},{act:'cheer',kid:1,top:coral},
  {act:'wave',top:'#2F5D9C',reg:'ea'},{act:'clap',f:1,reg:'me',scarfHead:ivory,top:'#B83C66'}],
 build(b,k){
  water(b,k,-3.85,-.35,'#155F88');
  k.slab(b,-7.5,7.5,-.4,-.17,'#D6A679',.095);
  k.slab(b,-7.5,7.5,-.16,.45,'#C79788',.023);
  // Pale stone inlays echo the curved line of water jets.
  for(let i=-6;i<=6;i++)b.on(i*1.135,4.125,{ry:PI/4},b=>{
   for(const [w,y,c] of[[.427,.006,'#D6A679'],[.353,.016,'#694658'],[.241,.026,'#44878B']]){
    b.box(w,.008,w,c,0,y,0);
    b.box(w,.008,w,c,0,y+.001,0,{ry:PI/4});
   }
   b.sph(.049,'#FFE5AA',0,.036,0,{...tiny,sy:.2});
  });
  for(const z of[3.692,4.547])k.slab(b,-7.5,7.5,z,z+.048,'#D6A679',.016);
  b.on(burjX,burjZ,{s:burjScale,rz:burjX/k.R},b=>{
   b.cyl(1.38,1.63,.32,'#6992AA',0,-.1,0);
   b.cyl(1.467,1.498,.061,'#C9EAFF',0,.116,0,{glow:1.04});
   burj(b);
   b.cyl(.072,.11,.44,'#D3DFE8',0,6.82,0,{n:8});
   b.cyl(.019,.059,1.02,'#D4F0FF',0,7.24,0,{n:8,glow:1});
   b.sph(.057,coral,0,8.26,0,{...tiny,glow:2});
  });
  downtown(b,k);
  for(const a of sides){
   const x=6.593*a;
   palm(b,x,.02,a>0?1.12:.94,-a);
   b.on(x,.02,{},b=>{
    b.cyl(.462,.38,.354,'#AC6954',0,0,0);
    b.cyl(.49,.488,.087,'#F2C78E',0,.296,0);
    for(let i=0;i<7;i++)b.cyl(.128,.139,.028,gold,-a*(.087+i*.021),.61+i*.149,0,{n:8,glow:1.17});
   });
   k.railing(b,a*5.062,-.279,{w:1.961,h:.67,y:.095,c:'#315263'});
   k.streetlamp(b,a*5.644,.08,{h:2.46,style:'globe',frame:'#356074'});
   k.bench(b,a*6.949,2.04,{ry:-a*1.57,w:1.81,c:'#CB8155',frame:'#354561'});
   k.planter(b,a*6.9,3.538,{c:'#268585',flower:coral,s:1.18});
   k.lantern(b,a*6.327,4.064,{s:1.19,frame:'#633D38'});
   k.puddle(b,a*5.774,1.135,{w:1.066,d:1.18,c:'#7E6C7D',light:'#FBC679'});
   reflection(b,a*5.82,-3.69,gold,2.81);
  }
  for(const [x,c] of [[-.8,teal],[3.04,gold],[3.31,ivory],[-3.63,gold]])reflection(b,x,-3.74,c,2.23);
  for(let i=-9;i<=9;i++)b.on(i*.62,-.25,{},b=>b.box(.225,.026,.072,gold,0,.097,0,hot));
  // A footlight picks out the pair at the water's edge.
  k.pool(b,-4.32,.434,2.108,'#FFB96B',.314,.14);
  for(const a of sides)k.bush(b,a*6.913,.873,{w:.66,c:'#2A755E'});
 },
 dyn(add,k){
  for(let i=0;i<8;i++)add(b=>b.on(burjX,burjZ,{s:burjScale,rz:burjX/k.R},b=>burj(b,i)),(m,{s})=>{
   const elapsed=s*2.85-i;
   m.visible=elapsed>=0&&elapsed%11<2.42;
  });
  // A fan of fine spray behind the central nozzles.
  add(b=>{
   for(let i=-6;i<=6;i++){
    const dx=i*.317,h=1-.014*i*i;
    b.tube([[i*.047,0,0],[dx*.314,h*.647,0],[dx*.705,h*.932,0],[dx,h,0]],.019,'#7EE6FC',{seg:8,glow:1.5});
    for(let j=0;j<3;j++)b.sph(.033,ivory,dx*(1+.052*j),h-j*.012,0,{n:5,m:3,sy:.37,...hot});
   }
  },(m,{s,t})=>{
   place(m,k,-1.49,.062,-2.62);
   m.scale.y=(s<0?1.49:2.439)+.633*sin(1.47*t+.107);
   m.scale.x=.823+.215*cos(1.715*t);
  });
  for(let j=-6;j<=6;j++){
   const x=j*.71-.523,h=1-Math.abs(j)*.078;
   add(b=>jet(b,j%2?'#72C4E4':'#90E2FA',j*.075),(m,{s,t})=>{
    place(m,k,x,.07,-1.85+cos(j*.37)*.62);
    m.scale.y=.399+h*(1.34+.85*sin(1.993*t-Math.abs(j)*.79+.96))*(s<0?.746:1.141);
    m.rotation.z+=sin(1.39*t+j*.71)*.12;
   });
  }
 }
},
tbilisi:{ground:'#736885',rim:'#34294C',floor:'setts',wear:'winter',reg:'eu',snow:.09,
 people:[{fixed:[-5.667,.942,1.378],pr:'tray',pre:'carry',act:'carry',f:0,top:'#368D84',hat:'cap',hatC:ink},
  {fixed:[-4.141,.387,-.917],act:'wave',pre:'chat',f:1,top:coral,outfit:'wool',style:'bob',hair:'#E7E2DC',hat:false,glasses:1},
  {fixed:[6.163,1.009,-1.301],kid:1,pre:'up',act:'clap',hat:'beanie',hatC:ivory,top:'#277F83'},
  {kid:1,act:'jump',top:amber,hat:'beanie',hatC:red},{act:'toast',pr:'glass',f:0,beard:1,top:'#486DA7'},
  {act:'dance',f:1,top:'#B0436C',reg:'mix'},{act:'clap',f:0,top:'#F28F40'},
  {kid:1,act:'cheer',hat:'beanie',hatC:teal},{act:'spark',pr:'spark',top:'#305887'}],
 build(b,k){
  water(b,k,-4.32,-1.05,'#305371');
  k.slab(b,-7.5,7.5,-1.15,-.76,'#C69177',.12);
  // Narikala. The walls climb the spur in short, staggered runs.
  b.on(3.247,-5.91,{s:.927,rz:3.247/k.R},b=>{
   b.ext([[-5.7,-.7],[-4.8,1.1],[-3.4,1.6],[-1.95,2.4],[-.69,3.55],[1.35,3.85],[2.5,3],[4.3,1.5],[4.3,-.6]],2.42,'#665264',0,0,0);
   for(let i=0;i<11;i++){
    const x=-4.53+i*.82,y=3.63-.48*Math.abs(x-.48);
    b.sph(.86,i%2?'#435458':'#505560',x,y-1.42,.84,{n:7,m:5,sy:1.55});
   }
   for(const [x,y,w,tower] of[[-4,1.65,1,1],[-3.12,1.86,.94,0],[-2.25,2.44,1,0],[-1.5,3.49,.85,1],[-.6,3.72,1.12,0],[.22,5.25,.99,1],[1.3,4.34,1.31,0],[2.19,4.63,.94,1],[3.1,3.34,1.05,0],[3.8,3.6,.68,1]]){
    const c=tower?'#D3915B':'#B96D49',z=tower?.8:.45;
    b.box(w,y+.08,1.23,c,x,-.08,z,block);
    if(tower){
     b.box(w+.09,.124,1.331,'#A65D46',x,y-.191,z);
     for(const a of sides)b.box(.096,y-.38,.208,'#C77D54',x+a*w*.436,0,z+.62);
    }
    b.box(w+.06,.105,1.28,'#EAA76F',x,y-.105,z);
    for(let i=-1;i<=1;i++)b.box(w*.194,.208,.441,c,x+i*w*.38,y,z+.402,block);
    b.box(w,.071,1.258,'#E1A16B',x,y-.024,z,block);
    for(let i=-1;i<=1;i++)b.box(.075,.32,.035,tower?amber:'#74392D',x+i*w*.29,y-.66,z+.621,tower?hot:{});
    for(let i=0;i<5;i++)b.box(.15,.077,.038,i%2?'#BE7751':'#E3A172',x+sin(i*4+x)*w*.36,y-.95-i*.147,z+.62);
   }
  });
  for(let i=0;i<11;i++)b.on(.311+i*.57,-4.081,{},b=>{
   const y=.83+.176*i+sin(.339*i)*.411+.207*sin(i*2.7);
   b.sph(.521,i%2?'#475C53':'#396153',0,y,0,{...tiny,sy:.873});
   if(i%3===0)b.sph(.049,amber,0,y+.199,.497,{...tiny,...hot});
  });
  // The bridge lands on stone quay walls.
  for(const a of sides){
   const x=a*5.117+.103;
   b.on(x,-2.62,{},b=>{
    b.box(4.39,.557,3.126,'#5A5162',0,-.091,0,block);
    b.box(4.415,.094,3.152,'#C5A088',0,.449,0);
    for(let i=0;i<8;i++)b.box(.46,.13,.048,'#8C6F6C',(i-3.5)*.546,.188,.786*2);
   });
   reflection(b,a*1.35,-2.13,teal,.872);
  }
  // Timber balconies, pierced railings and scalloped eaves.
  for(const [x,z,h,c,trim,w] of[[-5.998,-4.915,3.13,'#CA864A','#7FD1C7',1.852],[-3.9,-5.32,3.21,'#E8B37F','#AE463A',2.21],[-1.98,-4.93,1.927,'#B45E51',ivory,1.49],[5.925,-2.84,2.41,'#EEBC83','#479692',2.157],[4.04,-2.69,1.861,'#B9534C','#F0C186',1.45]]){
   b.on(x,z,{},b=>{
    b.box(w,h,1.34,c,0,0,0,block);
    b.box(w+.223,.114,2.323,'#4B3649',0,h+.032,.383);
    b.cone(w*.836,.593,x>4?'#654C61':'#9F4536',0,h+.136,.383,{n:4,ry:PI/4,sz:2.333/(w*1.182)});
    if(h>2.3)k.chimney(b,-w*.282,-.083,{y:h+.23,c:'#914538',h:.57});
    for(let j=0;j<2;j++){
     const y=h-.97-j*1.14;
     if(y<0)continue;
     b.box(w+.135,.074,.887,'#4E3642',0,y-.061,.99);
     b.box(w+.13,.116,.87,trim,0,y,.99);
     for(const a of sides)b.rod([a*w*.41,y-.315,.68],[a*w*.41,y-.05,1.296],.064,wood);
     for(const a of[-1,0,1]){
      const lit=(a+j+Math.round(x))%3;
      b.box(.28,.65,.045,lit?gold:'#293E55',a*w*.306,y+.14,.7,lit?{glow:.96}:block);
      b.box(.034,.65,.05,wood,a*w*.306,y+.14,.73);
     }
     for(const a of[-.48,-.17,.17,.48]){
      b.cyl(.044,.045,1.03,trim,a*w,y,1.31,{n:6});
      for(const d of[-1,1])b.rod([a*w,y+.78,1.31],[a*w+d*.19,y+1.01,1.31],.033,trim);
     }
     for(let i=-5;i<=5;i++){
      const a=i*w*.09;
      b.rod([a,y+.1,1.32],[a,y+.414,1.32],.022,trim);
      b.sph(.053,trim,a,y+.24,1.32,{n:5,m:4});
     }
     b.box(w+.07,.056,.12,trim,0,y+.42,1.32);
     b.box(w+.13,.087,.85,trim,0,y+1.02,1);
    }
   });
  }
  // The glass canopy of the Bridge of Peace undulates in both directions.
  b.on(.27,-2.33,{},b=>{
   const point=(u,v)=>[u*2.7,1.846+.454*cos(PI*u)-v*v*(.52+.203*cos(PI*u)),v*(.94-.25*u*u)];
   b.box(5.58,.15,1.13,'#568AA3',0,.49,0);
   for(let j=-11;j<=11;j++)b.cyl(.014,.014,.235,'#88C3D9',j*.236,.663,.493,{n:5});
   b.box(5.39,.039,.037,teal,0,.891,.49,{glow:1.04});
   for(const v of[-.49,.49])b.box(5.58,.056,.05,ivory,0,.65,v,hot);
   for(let i=-10;i<10;i++)for(let j=-2;j<2;j++){
    const a=point(i/10,j/2),c=point(i/10+.1,j/2),d=point(i/10,j/2+.5),e=point(i/10+.1,j/2+.5);
    const g=new k.THREE.BufferGeometry();
    g.setAttribute('position',new k.THREE.Float32BufferAttribute([...a,...d,...e,...a,...e,...c,...a,...e,...d,...a,...c,...e],3));
    g.computeVertexNormals();
    b.geo(g,(i+j)%2?'#339FB2':'#4187AD',0,0,0,{shiny:1});
    b.rod(a,e,.014,teal,{glow:.9});
    b.rod(a,c,.021,'#98EAFF',{glow:1.06});
    if(j===1)b.rod(d,e,.031,'#96F8FF',hot);
   }
   for(const d of[-1,1]){
    b.box(.36,.6,1.3,'#607B89',2.48*d,0,0);
    for(const v of[-1,1])b.rod([2.57*d,.56,v*.54],point(.76*d,v),.06,ivory);
   }
  });
  b.on(-4.79,-1.14,{},b=>{
   b.box(2.17,2.69,.128,'#C47554',0,0,-.489,block);
   b.box(1.433,2.225,.061,'#FFB865',0,0,-.401,{glow:1.04});
   b.box(2.17,.496,1.12,'#C47554',0,2.194,0,block);
   for(const d of[-1,1]){
    b.box(.469,2.244,1.12,'#C47554',d*.85,0,0,block);
    b.box(.123,2.218,.135,'#FFD79C',d*.66,0,.599,block);
   }
   b.box(1.451,.124,.135,'#FFD79C',0,2.157,.599,block);
   b.box(1.378,.095,1.024,'#B97655',0,0,.079);
   for(const a of[-.841,.841])b.box(.159,.627,.041,wood,a,.267,.588);
   b.box(2.37,.19,1.46,wood,0,2.64,0);
   b.box(1.68,.112,.739,'#E29F6D',0,0,.81);
   // Carved timber porch and a row of scallops below its projecting eave.
   b.box(2.449,.081,1.53,'#2E6865',0,2.813,0);
   for(let j=-6;j<=6;j++){
    const x=j*.17;
    b.ext([[-.082,0],[0,-.122],[.082,0]],.056,'#F1B878',x,2.652,.697);
    b.sph(.021,wood,x,2.613,.728,{n:5,m:3});
   }
   for(const a of sides){
    b.rod([a*1.003,2.136,.66],[a*.69,2.644,.66],.05,'#833C33');
    b.box(.173,2.256,.128,'#91463B',a*.984,0,.591);
   }
   k.lantern(b,0,.776,{y:2.186,s:1.096});
   k.pool(b,0,1.218,2.26,'#FFB15B',.51,.751);
  });
  k.rug(b,-4.852,.69,{w:1.96,d:.891,c:'#8F3847',border:'#EEAB61'});
  // Shavings curl back up from the base. Candied walnuts on the tray.
  k.table(b,5.37,-.033,wood);
  b.on(5.37,-.033,{},b=>{
   b.box(1.35,.052,.73,'#BE3547',0,.69,0);
   b.box(1.35,.183,.034,'#BA3442',0,.545,.357);
   for(let j=-4;j<=4;j++)b.box(.077,.077,.022,ivory,j*.143,.596,.377,{rz:PI/4});
   b.at(-.24,.74,0,{s:1.215},b=>{
    b.cyl(.2,.15,.18,'#D99747',0,0,0);b.cyl(.035,.06,1.41,'#FDD17D',0,.12,0);
    for(let i=0;i<44;i++)b.at(0,1.44-i*.021,0,{ry:i*2.4,s:.47+i*.016},b=>{
     b.tube([[0,.01,0],[.22,-.1,0],[.32,-.28,0],[.37,-.215,.053],[.324,-.19,.062]],.031,i%3?ivory:'#FFDF9C',{seg:7});
     if(i%5===0)b.sph(.047,i%2?red:amber,.31,-.23,-.033,tiny);
    });
    b.sph(.08,red,0,1.53,0,tiny);
   });
   b.cyl(.271,.215,.048,ivory,.361,.742,.06);
   b.sph(.078,'#C44732',.347,1.023,.046,tiny);
   for(let i=0;i<9;i++){
    const a=PI*i/3,r=i<6?.155:.084;
    b.box(.124,.093,.108,i%2?'#EDC37B':'#AF6234',.36+cos(a)*r,i<6?.789:.875,.06+sin(a)*r,{ry:a+.64});
   }
  });
  k.pool(b,5.37,.327,1.856,'#FFBD64',.458,1.24);
  k.lantern(b,4.466,.161,{s:1.161});
  b.rod([-3.37,3.128,-.954],[4.184,4.73,-.954],.016,'#475172');
  for(const [x,h] of[[-3.37,3.128],[4.184,4.73]])b.on(x,-.954,{rz:x/k.R},b=>{
   b.cyl(.048,.078,h-k.arcY(x),slate,0,0,0);
   b.box(.43,.11,.69,ink,0,h-k.arcY(x),0);
   b.sph(.066,coral,0,h-k.arcY(x)+.12,0,{...tiny,glow:1.37});
  });
  k.spruce(b,-6.643,-.517,1.076,true);
  k.streetlamp(b,6.589,-.28,{h:2.62});
  k.streetlamp(b,-3.18,-.399,{h:2.39});
  k.bench(b,6.917,2.36,{ry:-PI/2,snow:true});
  k.bicycle(b,-6.893,2.514,{ry:1.349,c:'#57B7AE'});
  k.puddle(b,-3.263,1.019,{w:1.123,d:.69,c:'#423E5C'});
  k.puddle(b,5.817,1.467,{w:1.031,d:.872,c:'#423E5C'});
  for(const a of sides){
   k.snowbank(b,6.629*a,.29,{w:1.44,d:.91});
   k.snowbank(b,6.619*a,4.158,{w:1.59,d:1.154,h:.215});
   k.snowbank(b,5.661*a,4.621,{w:1.49,d:.766,h:.118});
   k.lantern(b,a*6.811,3.794,{s:1.14});
   k.slab(b,a*6.193-.047,a*6.193+.047,.332,4.821,'#A69396',.016);
  }
  // The first guest needs room to turn toward the host with the tray.
  k.footprint(b,-5.607,1.433,.524,.413);
  k.footprints(b,-5.346,1.371,{n:11,ry:.682,c:'#514459',stride:.361});
 },
 dyn(add,k){
  // Open the door inwards as the first guest is welcomed at midnight.
  add(b=>{
   b.box(1.19,2.055,.124,'#347F7D',.595,0,0,block);
   for(const x of[.323,.867]){
    b.box(.439,.66,.05,'#26606B',x,.15,.076);
    b.box(.439,.91,.05,gold,x,.99,.076,hot);
    b.box(.047,.97,.033,wood,x,.97,.112);
    b.box(.45,.052,.033,wood,x,1.45,.112);
   }
   b.sph(.068,amber,1.029,.891,.128,tiny);
  },(m,{s})=>{
   const x=-4.79;
   m.position.set(x-.595,k.arcY(x)+.106+.595*x/k.R,-.485);
   const u=Math.min(1,Math.max(0,s/2.5));
   m.rotation.set(0,1.025*u*u*(3-2*u),-x/k.R,'ZYX');
  });
  add(b=>{
   b.box(.41,.084,.144,ink,0,-.04,0,{rz:.207});
   b.rod([0,0,0],[0,-.36,0],.047,ink);
   b.box(1.04,.79,.69,red,0,-1.12,0);
   b.box(1.12,.102,.74,ivory,0,-.4,0);
   for(const x of[-.233,.233])b.box(.393,.369,.708,gold,x,-.807,0,{glow:1.07});
   for(const a of sides){
    b.cyl(.044,.044,.677,'#FFB251',a*.47,-1.038,0,{n:6});
    b.sph(.046,gold,a*.398,-.991,.348,{...tiny,glow:1.04});
   }
   b.box(1.07,.359,.47,glass,0,-.805,0,block);b.box(1.07,.07,.724,ivory,0,-.959,0);
  },(m,{t})=>{
   const u=.5+.409*sin(t*.182-.64);
   m.position.set(-3.37+7.554*u,3.128+1.602*u,-.954);
   m.scale.setScalar(.866);
   m.rotation.z=.044*sin(t*2);
  });
 }
},
istanbul:{ground:'#526D83',rim:'#203551',floor:'basalt',wear:'winter',reg:'me',
 people:[{fixed:[-5.741,-.11,1.117],fy:.103,pr:'cup',pre:'eat',act:'eat',f:1,wear:'mild',hat:false,hair:'#DED7D1',style:'bun',glasses:1,top:'#BA3862'},
  {fixed:[-3.666,-.207,-.946],fy:.103,pre:'chat',act:'clap',f:0,wear:'mild',hat:false,beard:1,top:'#27A298'},
  {fixed:[-4.735,-.913,.08],kid:1,fy:.291,pre:'chat',act:'cheer',wear:'mild',top:amber,hat:'party',hatC:red},
  {act:'spark',pr:'spark',top:'#D9543C'},{act:'dance',f:1,top:teal,reg:'mix'},
  {act:'wave',f:0,top:'#335E99'},{kid:1,act:'jump',top:coral,hat:'beanie',hatC:ivory},
  {act:'toast',pr:'cup',top:'#E9A44F'},{act:'clap',f:1,reg:'eu',top:'#8D4CA1'}],
 build(b,k){
  water(b,k,-3.65,-1.16);
  k.slab(b,-7.5,7.5,-1.22,-.91,'#B4A09E',.097);
  for(const x of[-1.88,.345,3.737,5.984])reflection(b,x,-3.47,gold,1.86);
  for(const [x,z,w,h,c,ry] of [
   [-6.141,-5.51,1.799,3.26,'#A66D55',.074],[-4.5,-5.94,1.44,3.61,'#D19F64',-.126],
   [-2.793,-5.33,1.634,2.52,'#B76966',.156],[-1.157,-6.093,1.43,1.811,'#829DB0',-.077],
   [.384,-5.07,1.32,1.486,'#B9744B',.122],[1.846,-6.06,1.19,2.291,'#D4A271',-.18],
   [5.124,-5.95,1.09,2.61,'#AF594B',.124],[6.423,-5.209,1.013,3.159,'#C89778',-.074]
  ]){
   k.house(b,x,z,w,h,1.36,c,wood,'hip',{ry,lit:.384,door:'#285B66'});
   b.on(x,z,{ry},b=>{
    b.box(w+.061,.088,1.452,'#F9DBB3',0,h-.108,0);
    if(h>2.25)k.balcony(b,0,.683,{w:w*.814,y:h-.859,c:'#314159'});
    if(h>3)k.chimney(b,-w*.315,-.17,{y:h+.058,h:.628,c:'#995138'});
   });
  }
  // Galata Tower, with an arcaded upper gallery and copper-clad conical roof.
  b.on(2.954,-5.03,{s:.866,rz:2.954/k.R},b=>{
   const stone='#CC9A72';
   b.cyl(1.05,1.18,4.52,stone,0,0,0,{n:28});
   k.pool(b,0,1.145,2.54,'#FCA456',.18,1.892);
   for(const y of[.43,1.7,3.01,4.17])b.cyl(1.238-.029*y,1.248-.029*y,.107,'#9F654B',0,y,0,{n:28});
   for(let i=0;i<14;i++)b.at(0,0,0,{ry:i*PI/7},b=>{
    for(const y of[.78,2.06,3.39]){
     const z=1.177-y*.029;
     b.box(.197,.466,.084,wood,0,y,z,block);
     const lit=(i+Math.floor(y))%3;
     b.box(.125,.375,.047,lit?gold:ink,0,y+.045,z+.045,lit?{glow:.986}:block);
     b.cyl(.093,.093,.103,wood,0,y+.457,z,{mid:1,n:9,rx:PI/2});
     b.box(.26,.061,.118,'#ECC08A',0,y-.024,z);
     for(const j of[-1,1])b.box(.134,.075,.05,'#B87856',.18*j,y+.627+j*.067,z-.029);
    }
    b.rod([0,4.16,1.049],[0,4.48,1.273],.083,'#EBC494');
   });
   b.cyl(1.371,1.285,.168,'#F1C08D',0,4.44,0,{n:28});
   b.cyl(1.07,1.07,.864,'#754638',0,4.59,0,{n:24});
   for(let i=0;i<16;i++)b.at(0,0,0,{ry:i*PI/8},b=>{
    b.box(.266,.485,.053,amber,0,4.72,1.05,hot);
    b.cyl(.134,.134,.05,amber,0,5.208,1.05,{rx:PI/2,mid:1,...hot});
    b.cyl(.054,.064,.827,stone,.21,4.62,1.05,{n:8});
    for(const x of[-.123,.123])b.cyl(.02,.02,.32,ink,x,4.62,1.32,{n:5});
   });
   b.tor(1.338,.042,ink,0,4.913,0,{rx:PI/2,n:32,m:5});
   b.cyl(1.34,1.2,.18,'#ECB677',0,5.424,0,{n:24});
   b.cone(1.42,1.95,'#325572',0,5.59,0,{n:24});
   for(let i=0;i<12;i++){
    const a=PI*i/6;
    b.rod([1.414*sin(a),5.6,1.414*cos(a)],[0,7.535,0],.024,'#71919F');
   }
   b.cyl(.022,.048,.39,amber,0,7.45,0,{n:7});b.sph(.084,gold,0,7.835,0,{...tiny,...hot});
  });
  // An open room. Tea, a cloth draw bag and tombala boards with counters.
  k.slab(b,-6.79,-2.62,-1.93,1.371,'#AC6642',.081,{floor:'planks'});
  k.rug(b,-4.7,.002,{w:3.68,d:2.368,c:'#A13146',border:'#F5BB69'});
  for(let i=-5;i<=5;i++)b.on(-4.71+i*.285,.903,{ry:PI/4},b=>{
   b.box(.173,.008,.173,'#E78A5C',0,.104,0);
   b.box(.091,.009,.091,'#246B73',0,.112,0);
  });
  b.on(-4.7,-1.789,{},b=>{
   b.box(4.14,3.25,.25,'#C78352',0,0,0);
   b.box(4.17,.791,.331,'#8E4539',0,.082,0);
   for(const a of sides){
    b.box(.145,3.074,.159,'#864131',a*1.973,.086,1.419);
    b.rod([a*1.963,2.597,1.425],[a*1.499,3.127,1.425],.063,wood);
    b.box(.877,.103,.309,'#794437',a*1.171,1.239,.297);
    k.lantern(b,a*1.569,1.304,{y:.083,s:1.224,frame:'#6B3F35'});
    b.box(.893,.083,.241,'#702F2D',a*1.171,2.63,.285);
    for(let i=0;i<4;i++)b.sph(.044,'#FDD17D',a*1.171+(i-1.5)*.229,2.681,.402,tiny);
   }
   for(let j=0;j<3;j++){
    const w=4.62-j*.198;
    b.box(w,.102,2.11-.204*j,j===0?'#472D42':'#B15A41',0,3.345+j*.085,.523);
   }
   for(let i=-8;i<=8;i++)b.box(.088,.097,.226,'#C78B5C',i*.24,3.014,1.421);
   b.box(4.17,.086,.32,'#B46841',0,.826,.182);
   for(let j=-9;j<=9;j++)b.box(.044,3.04,.04,'#F1AC6F',j*.208,.1,.132);
   b.box(4.44,.233,1.96,'#833C34',0,3.16,.5);
   b.box(4.21,.087,.16,gold,0,3.071,1.379,{glow:1.04});
   for(const d of[-1,1]){
    b.box(.155,3.12,1.26,wood,d*1.98,.095,.64);
    b.box(.654,1.33,.06,wood,d*1.167,1.294,.158);
    b.box(.524,1.195,.044,'#365E8F',d*1.167,1.361,.193);
    b.box(.052,1.195,.045,ivory,d*1.167,1.361,.231);
    b.box(.524,.046,.045,ivory,d*1.167,2.067,.231);
    for(const side of[-1,1])b.cyl(.127,.179,1.47,'#AB3245',d*1.167+.364*side,1.195,.3,{n:8,sz:.65});
   }
   b.box(.88,.81,.072,wood,0,1.758,.186);
   b.box(.715,.637,.04,'#F2C483',0,1.845,.25);
   b.sph(.152,coral,.104,2.257,.287,{sz:.14,...tiny});
   b.ext([[-.36,0],[-.17,.339],[.057,.132],[.2,.253],[.36,0]],.04,'#2E7B76',0,1.852,.285);
   b.cyl(.022,.022,.28,wood,0,2.924,1);
   b.cyl(.23,.439,.34,'#FFA145',0,2.64,1,{glow:1.34});
   b.cyl(.244,.242,.051,'#8F472C',0,2.935,1,{n:12});
   b.cyl(.442,.438,.045,'#BF6C34',0,2.631,1,{n:14});
   k.pool(b,0,1.48,2.529,'#FFB457',.52,1.416);
   k.pool(b,0,1.31,1.874,'#FF9956',.4,2.481);
   b.sph(.118,ivory,0,2.637,1,hot);
  });
  // A low footstool lets the child see over the edge of the table.
  b.on(-4.735,-.913,{},b=>{
   b.box(.589,.146,.489,wood,0,.103,0,{bevel:.025});
   b.box(.614,.049,.517,'#DD985B',0,.242,0);
  });
  b.on(-4.69,.062,{},b=>{
   b.cyl(.821,.803,.088,'#E9A968',0,.694,0,{n:24});
   b.cyl(.805,.803,.024,'#B06642',0,.78,0,{n:24});
   b.cyl(.137,.202,.609,wood,0,.103,0);
   b.cyl(.32,.43,.09,wood,0,.103,0);
   // Three nine-column tickets. Five spaces per row can be covered.
   for(let i=0;i<3;i++)b.at(0,.804,0,{ry:(i-1)*1.823},b=>{
    const col=['#1F9296','#AD2247','#284F8C'][i];
    b.box(.59,.019,.286,col,0,0,-.496);
    for(let j=0;j<9;j++)for(let row=0;row<3;row++){
     if((j+row*4+i)%9>=5)continue;
     const x=(j-4)*.06,z=-.496+(row-1)*.08;
     b.box(.051,.008,.069,ivory,x,.018,z);
     if((j+row+i)%3===1)b.cyl(.027,.027,.016,red,x,.026,z,{n:7});
    }
    tea(b,.47,0,-.336);
   });
   b.sph(.161,'#B22448',.012,.929,.132,{...tiny,sy:.84});
   b.cyl(.126,.079,.095,'#EA4A5E',.012,1.04,.132,{n:9});
   b.cyl(.097,.098,.017,'#6C263C',.012,1.128,.132,{n:9});
   b.tor(.089,.019,gold,.013,1.056,.135,{n:10,m:4,rx:PI/2});
   for(let i=0;i<8;i++)b.cyl(.035,.035,.021,i%2?red:teal,.299*sin(i*2.39),.804,.283+.214*cos(i*2.39),{n:8});
  });
  // Track bed, recessed grooves and sections of rail catching the shop lights.
  k.slab(b,-2.327,7.44,-.911,.071,'#45495D',.021,{water:false,floor:'setts'});
  for(let j=0;j<=16;j++)b.on(-2.083+j*.578,-.421,{},b=>{
   b.box(.069,.014,.963,'#734C46',0,.025,0);
  });
  for(const z of[-.812,-.032]){
   k.slab(b,-2.314,7.461,z-.08,z+.08,ink,.042,{water:false});
   k.slab(b,-2.314,7.461,z-.043,z+.043,'#A6B4BC',.058,{water:false,shiny:true});
   for(const x of[-1.862,1.038,5.2,6.718])k.slab(b,x-.285,x+.285,z-.032,z+.01,'#FDC77F',.062,{glow:.876});
  }
  k.streetlamp(b,6.53,.265,{h:2.44,style:'swan',ry:PI});
  k.puddle(b,5.863,1.309,{w:1.798,d:1.219});
  k.bench(b,6.947,2.508,{ry:-PI/2,c:'#995A39'});
  k.planter(b,6.842,3.898,{s:1.126,c:'#246C76',flower:'#DB4856'});
  k.crate(b,-6.673,2.166,{ry:.301});
  k.barrel(b,-6.861,3.202);
  k.lantern(b,-6.861,3.202,{y:.666,s:1.06});
  k.puddle(b,-5.874,3.696,{w:1.089,d:1.116});
  k.footprint(b,-3.87,1.217,.786,.394);
  k.planter(b,-6.695,1.392,{s:.896,c:'#478079',flower:'#FA5C4E'});
  for(const a of sides){
   k.slab(b,6.236*a-.052,6.236*a+.052,1.433,4.816,'#ABA293',.015);
   for(let j=0;j<7;j++)k.slab(b,6.235*a-.235,6.235*a+.235,4.176+.061*j,4.199+.061*j,ink,.022);
  }
  const wire=x=>[x,2.14+k.arcY(x),-.422];
  b.tube([-2.391,0,2.5,4.88,6.97].map(wire),.012,ink,{seg:13});
  for(const x of[-2.391,6.97]){
   b.rod([x,k.arcY(x),-.996],[x,2.15+k.arcY(x),-.996],.049,ink);
   b.rod([x,2.14+k.arcY(x),-.996],wire(x),.036,ink);
   b.sph(.099,amber,x,k.arcY(x)+2.218,-.996,hot);
  }
 },
 dyn(add,k){
  add(b=>{
   b.ext([[-1.54,.428],[-1.285,0],[1.24,0],[1.61,.428]],.76,ivory,0,0,0);
   b.box(2.765,.11,.786,red,0,.146,0);
   b.box(2.28,.414,.67,ivory,0,.419,0);
   b.box(2.5,.075,.84,'#DA9D57',0,.83,0);
   for(let j=-4;j<=4;j++)b.box(.168,.237,.702,j%3?gold:glass,j*.236,.504,0,hot);
   b.box(1.02,.315,.531,ivory,.435,.89,0);
   for(const x of[.17,.467,.764])b.box(.184,.164,.561,glass,x,.962,0);
   b.cyl(.126,.161,.51,amber,-.331,.897,0);b.cyl(.144,.144,.123,ink,-.331,1.345,0);
   b.cyl(.017,.029,.729,ink,1.14,.42,0);b.sph(.052,coral,1.14,1.161,0,{...tiny,...hot});
   for(const x of[-.84,.84])b.tor(.124,.032,red,x,.444,.413,{n:12,m:5});
   for(const a of sides)b.sph(.53,'#79ABB9',.021,.034,a*.384,{sy:.018,sx:2.536,sz:.144,n:9,m:4,wet:true});
  },(m,{t})=>{
   place(m,k,2.363+2.641*sin(.166*t-1.543),.028+.01*sin(1.94*t),-2.55,.01*sin(2*t));
   m.scale.setScalar(1.145);
  });
  for(let i=0;i<3;i++)add(gull,(m,{t})=>{
   const x=-2.039+2.273*sin(.56*t+i*.116)+1.289*i;
   place(m,k,x,4.37+sin(t*.72+i)*.35+i*.486,-3.07+.55*i,sin(t*1.8+i)*.25);
   m.scale.set(.77,.76+.44*sin(5*t+i),.76);
  });
  add(b=>{
   wheels(b,.778);
   b.box(2.414,1.184,.834,'#CF2938',0,.293,0);
   b.box(2.54,.114,.937,wood,0,1.435,0);
   b.box(2.051,.109,.761,'#EEC487',0,1.529,0);
   b.box(2.447,.066,.89,ivory,0,.74,0);
   b.box(2.414,.032,.87,gold,0,.382,0);
   b.cyl(.111,.111,.022,gold,0,.565,.427,{rx:PI/2,mid:1,n:12});
   b.cyl(.073,.073,.028,red,0,.565,.427,{rx:PI/2,mid:1,n:12});
   for(let j=-2;j<=2;j++){
    b.box(.32,.566,.86,ivory,j*.429,.826,0,block);
    b.box(.264,.476,.881,j%2?gold:'#F1AF5D',j*.429,.87,0,{glow:1.11});
    b.box(.282,.037,.89,wood,j*.429,1.198,0);
   }
   for(const d of[-1,1]){
    b.box(.066,.547,.634,gold,d*1.206,.817,0,hot);
    b.sph(.081,ivory,d*1.23,.56,0,{...tiny,...hot});
    b.rod([0,1.63,0],[d*.382,1.849,0],.026,ink);
    b.rod([d*.382,1.849,0],[0,2.077,0],.026,ink);
   }
   b.box(.6,.039,.096,ink,0,2.068,0);
  },(m,{t})=>place(m,k,2.32+3.18*sin(.285*t-.306),.054,-.422));
 }
},
nairobi:{ground:'#A9715C',floor:'paving',rim:'#613749',wear:'mild',reg:'af',
 people:[{act:'sing',pre:'sing',f:1,top:'#37BBA7',dress:1,dots:gold,style:'curly'},
  {fixed:[2.748,.147,.08],act:'sway',always:1,top:'#305C95',f:0,stripe:ivory,glasses:1,hat:false},
  {kid:1,act:'jump',top:coral,hat:'party',hatC:amber},
  {fixed:[3.582,.008,-.15],act:'sway',always:1,f:1,style:'bun',hair:'#E7E2DC',hat:false,top:'#B73967',outfit:'cardigan'},
  {fixed:[4.422,.268,-.49],act:'sway',always:1,f:0,top:amber,beard:1,hat:false},{act:'sing',pre:'clap',f:1,top:'#CD4D40',reg:'mix'},
  {kid:1,act:'clap',top:'#4388C9',hat:'cap'},...band(nairobiStage)],
 build(b,k){
  k.slab(b,-7.5,7.5,-7.38,-2.848,'#697A49',.025);
  k.slab(b,-7.5,7.5,-2.86,-1.041,'#454565',.039,{water:false});
  for(const z of[-2.871,-1.046])k.slab(b,-7.5,7.5,z-.089,z+.088,'#D6AE7D',.114);
  for(let i=-6;i<=6;i++)k.slab(b,i*1.126-.3,i*1.126+.3,-2.566,-2.489,'#DAC391',.053);
  for(const [x,z,w,h,c,ry] of [
   [-6.296,-5.991,1.133,3.8,'#685588',.081],[-5.28,-5.106,1.14,2.83,'#67506A',-.161],
   [-.789,-6.513,1.263,3.246,'#476692',.134],[.47,-5.743,.986,2.012,'#705981',-.184],
   [1.63,-6.442,1.04,1.519,'#815D77',.12],[6.376,-6.517,1.204,2.97,'#435B82',-.093]
  ])k.house(b,x,z,w,h,1.26,c,ink,'flat',{ry,lit:.352});
  // KICC. Sun shades on the cylindrical office block and the broad revolving crown.
  b.on(-3.246,-5.278,{rz:-3.246/k.R},b=>{
   const rust='#BA6042',clay='#DA8751';
   b.cyl(.61,.624,5.98,rust,-.777,0,-.47,{n:14});
   for(let j=0;j<5;j++)b.cyl(.636,.636,.064,gold,-.777,4.563+j*.292,-.47,{n:14,glow:.92});
   b.cyl(.046,.073,.92,ivory,-.777,5.92,-.47,{n:7});
   b.sph(.076,coral,-.777,6.879,-.47,{...tiny,...hot});
   b.cyl(.998,1.02,4.989,'#633C41',0,0,0,{n:32});
   for(let i=0;i<17;i++){
    const y=.321+i*.273;
    b.cyl(1.054,1.063,.092,rust,0,y,0,{n:32});
    b.cyl(1.008,1.01,.102,i%3?glass:amber,0,y+.112,0,{n:32,glow:i%3?0:.88});
   }
   for(let i=0;i<32;i++)b.at(0,0,0,{ry:i*PI/16},b=>b.box(.071,4.87,.128,clay,0,.137,1.04,block));
   k.pool(b,0,1.33,2.23,'#FF9743',.316,1.33);
   b.cyl(1.342,1.08,.281,rust,0,4.92,0,{n:32});
   b.cyl(1.288,1.28,.302,'#F9B459',0,5.185,0,{n:32,glow:1.04});
   for(let i=0;i<32;i++)b.at(0,0,0,{ry:i*PI/16},b=>b.box(.057,.318,.074,ink,0,5.18,1.288));
   b.cyl(1.558,1.338,.263,clay,0,5.48,0,{n:32});
   b.cyl(1.563,1.563,.108,'#FFE4AA',0,5.74,0,{n:32,glow:1.08});
   b.cyl(1.05,1.36,.196,rust,0,5.839,0,{n:32});
   b.cyl(.842,.85,.247,'#B27358',0,6.014,0,{n:26});
   b.cyl(1.27,1.27,.137,'#DB9D76',0,6.246,0,{n:32});
   b.cyl(.968,1.01,1.006,rust,1.9,0,1.15,{n:20});
   for(let i=0;i<14;i++)b.at(1.9,0,1.15,{ry:i*PI/7},b=>b.box(.194,.609,.056,gold,0,.217,.974,hot));
   b.cyl(.125,1.52,1.23,'#CD7848',1.9,1,1.15,{n:20});
   for(let i=0;i<20;i++)b.at(1.9,0,1.15,{ry:i*PI/10},b=>b.rod([0,1,1.52],[0,2.22,.13],.04,'#F1A771'));
  });
  const acacia=(x,z,s)=>b.on(x,z,{s},b=>{
   b.tube([[0,-.13,0],[.14,.91,.06],[-.086,1.63,0],[.334,2.47,0]],.102,'#6B412C',{seg:8});
   for(const [dx,y,dz,r] of[[-.934,2.266,.211,.821],[.95,2.287,.073,1.06],[-.36,2.51,-.326,1.21],[.228,2.688,.381,1.062]]){
    b.rod([.03,1.31,0],[dx*.7,y-.294,dz],.063,'#684135');
    b.rod([dx*.7,y-.294,dz],[dx,y,dz],.06,'#664032');
    b.sph(r,'#435F43',dx,y-.067,dz,{sy:.262,sz:.803,n:10,m:6});
    b.sph(r,'#347557',dx,y,dz,{sy:.273,sz:.801,n:10,m:6});
    for(let i=0;i<5;i++){
     const a=i*2.39;
     b.sph(r*.381,i%2?'#50884B':'#348359',dx+cos(a)*r*.647,y+.046,dz+sin(a)*r*.519,{sy:.542,n:7,m:4});
    }
    k.pool(b,dx,dz+.192,1.06,'#FFA552',.324,y-.354);
    b.sph(r*.77,'#68A154',dx+.111,y+.11,dz+.13,{sy:.258,sz:.72,n:9,m:6});
   }
  });
  acacia(-5.583,-3.934,.946);acacia(5.157,-5.778,1.042);
  // A sliver of savannah on the far side of the road.
  const grass=k.rng(489);
  for(let i=0;i<52;i++){
   const x=1.86+grass()*5.28;
   b.on(x,-3.019-grass()*2.72,{},b=>{
    for(const d of[-1,0,1])b.cone(.057,.191+grass()*.27,i%2?'#D49F51':'#7B8F4A',d*.064,0,0,{n:5,rz:-d*.356});
   });
  }
  for(const [x,z,s,d] of[[2.731,-5.185,.92,1],[4.96,-4.446,.761,-1]])b.on(x,z,{s,ry:d*.11},b=>{
   const c='#F3A945',spot='#944123';
   b.sph(.417,c,0,1.327,0,{sx:1.763,sy:.922,sz:.753,n:12,m:7});
   for(const a of[-1,1])for(const q of[-1,1]){
    const x=a*.443+q*.087;
    b.rod([x,1.316,q*.159],[x+a*.109,.12,q*.193],.073,c);
    b.cyl(.074,.086,.165,wood,x+a*.109,0,q*.193,{n:7});
   }
   b.rod([.47*d,1.442,0],[.89*d,2.861,0],.158,c);
   b.rod([.335*d,1.559,-.037],[.743*d,2.836,-.04],.065,spot);
   b.sph(.238,c,.922*d,2.901,0,{...tiny,sx:1.209});b.sph(.173,'#F9CB84',1.184*d,2.81,.044,{...tiny,sx:1.208,sy:.752});
   for(const a of[-1,1]){
    b.rod([.881*d,3.033,.073*a],[.828*d,3.278,.125*a],.037,c);
    b.sph(.065,spot,.828*d,3.278,.125*a,tiny);b.sph(.041,ink,.991*d,2.951,.211*a,tiny);
    b.sph(.086,c,.7*d,3.016,.131*a,{...tiny,sx:1.721,rz:-.57*d});
   }
   for(let i=0;i<5;i++)b.sph(.079,spot,(.521+i*.077)*d,1.62+i*.268,.118,{...tiny,sy:1.165});
   for(let i=0;i<9;i++){
    const x=(i%3-1)*.381+sin(i)*.08,y=(Math.floor(i/3)-1)*.217;
    b.sph(.118,spot,x,1.323+y,.3-.47*x*x-.989*y*y,{...tiny,sz:.43});
   }
   b.rod([-.57*d,1.426,0],[-.874*d,.937,0],.036,c);b.sph(.083,spot,-.875*d,.898,0,{...tiny,sy:1.48});
  });
  for(let i=0;i<7;i++)k.bush(b,1.72+i*.841,-3.25,{w:.948+.112*sin(i*3),c:i%2?'#2B725A':'#4C773D'});
  k.fence(b,4.25,-2.958,{w:6.11,h:.51,n:15,c:'#996144'});
  bandstand(b,k,nairobiStage);
  // A small park stage under canvas, with triangular panels, a bright hem and two spots.
  b.on(nairobiStage,-.164,{},b=>{
   for(const a of sides){
    b.cyl(.052,.073,2.65,'#6B3433',a*1.387,.238,-.621,{n:8});
    b.cyl(.038,.054,2.577,wood,a*1.389,.238,.688,{n:8});
    b.rod([a*1.389,2.125,.688],[a*.916,2.811,.688],.042,wood);
    b.rod([a*1.394,2.169,-.612],[a*1.396,2.743,.496],.037,wood);
    b.box(1.812,.112,1.739,a<0?'#CC554C':'#DF7741',a*.819,2.929,0,{rz:-a*.278});
    b.box(1.824,.074,1.761,'#FFB454',a*.819,2.876,.005,{rz:-a*.278});
    b.box(1.824,.086,.07,'#FED583',a*.819,2.895,.882,{rz:-a*.278});
    b.cyl(.107,.137,.302,ink,a*.949,2.526,.569,{n:9});
    b.cyl(.13,.129,.065,'#FFDA8C',a*.949,2.469,.569,{n:9,glow:1.75});
    k.pool(b,a*.932,.492,1.614,'#FFB65B',.46,2.54);
   }
   k.bulbs(b,-1.39,1.39,2.53,-.621,9,.227,[gold,amber]);
   k.bunting(b,-1.389,1.389,2.734,.693,{n:9,sag:.278,colors:['#E96344','#44B095','#FFAF38']});
  });
  k.streetlamp(b,5.761,-.184,{h:2.616,style:'globe',frame:'#444264'});
  k.bush(b,6.667,.034,{w:1.32});
  k.bush(b,-7.128,.074,{w:.678});
  k.planter(b,-3.334,-.092,{s:1.085,c:'#8D4E39',flower:'#FFC354'});
  k.planter(b,6.919,1.246,{flower:coral,c:'#B44947'});
  k.bicycle(b,6.981,2.704,{ry:-1.355,c:'#EABA4B'});
  k.crate(b,-6.875,1.517,{ry:-.283});
  k.lantern(b,-6.875,1.517,{y:.499,s:1.232});
  k.bench(b,-6.938,2.931,{ry:1.59,w:1.592,c:'#B66139'});
  for(const a of sides){
   k.slab(b,a*6.817-.626,a*6.817+.626,3.948,4.849,'#624137',.093);
   k.slab(b,a*6.817-.643,a*6.817+.643,4.802,4.86,'#E29859',.147);
   k.lantern(b,a*6.033,4.236,{s:1.066});
   for(let i=0;i<4;i++){
    const x=a*(6.535+.49*(i%2)),z=4.217+.327*Math.floor(i/2);
    k.bush(b,x,z,{w:.624,y:.093,c:i%2?'#227965':'#748F42'});
    k.flowers(b,x,z,{n:4,y:.31,c:i%2?'#FF644E':'#F8B849'});
   }
  }
  k.rug(b,3.575,-.034,{w:3.481,d:1.476,c:'#8F323B',border:'#ECA449'});
  k.pool(b,3.437,.211,1.873,'#FFB254',.314,.31);
  k.lantern(b,2.124,.187,{y:.022});
  // Clay pavers end in a thin inlaid border along the park path.
  for(const z of[4.234,4.502])k.slab(b,-6.02,6.02,z,z+.034,'#D59B55',.01);
  for(let i=-13;i<=13;i++)b.on(i*.431,4.385,{},b=>{
   b.box(.131,.012,.131,i%2?'#944531':'#387773',0,.007,0,{ry:PI/4});
  });
 },
 dyn(add,k){
  // Matatu with a painted sunburst, pennants and a roof rack.
  add(b=>{
   wheels(b,.909);
   b.box(2.84,1.235,.912,'#118E94',0,.279,0);
   b.box(2.823,.481,.928,'#292955',0,.843,0);
   for(let j=-2;j<=2;j++){
    b.box(.431,.386,.957,j%2?'#6391AF':gold,j*.516,.896,0,{glow:j%2?0:.96});
    b.box(.423,.069,.962,'#BB4556',j*.516,1.224,0);
   }
   b.box(2.914,.135,.943,amber,0,1.439,0);
   b.box(2.855,.103,.974,amber,0,.723,0);
   b.box(2.871,.091,.949,'#813769',0,.298,0);
   b.box(.045,.449,.76,glass,1.421,.911,0);
   for(const z of[-.311,.311]){
    b.box(.061,.108,.151,ivory,1.441,.527,z,hot);
    b.box(2.25,.049,.043,ink,-.113,1.703,z);
    for(const x of[-1.182,.957])b.cyl(.028,.028,.169,ink,x,1.55,z,{n:6});
   }
   for(const side of[-1,1]){
    for(let j=-4;j<=4;j++)b.ext([[-.146,0],[0,.304],[.146,0]],.023,j%2?'#FE7857':'#F9C640',j*.295,.398,.467*side);
    b.cyl(.227,.227,.048,red,0,.58,.489*side,{rx:PI/2,mid:1});
    b.cyl(.127,.127,.056,ivory,0,.58,.489*side,{rx:PI/2,mid:1});
    for(let j=-4;j<=4;j++)b.sph(.045,j%2?coral:teal,j*.31,1.504,.477*side,{...tiny,...hot});
   }
  },(m,{t})=>{
   const x=(t*1.18+6.823)%16.8-8.4;
   place(m,k,x,.041,-1.849);
   m.visible=Math.abs(x)<7.69;
  });
 }
},
athens:{ground:'#A08D91',floor:'sandstone',rim:'#494D78',wear:'mild',reg:'eu',
 people:[{fixed:[-5.74,.748,1.047],pre:'carry',act:'carry',pr:'tray',top:'#39877D',f:1,style:'bun',hat:false},
  {act:'wave',f:0,top:'#355691',beard:1},{kid:1,top:coral,act:'jump',hat:'party',hatC:amber},
  {fixed:[4.831,-1.017,.063],act:'clap',pre:'chat',f:1,top:'#AB3562',outfit:'cardigan',dress:false,style:'bob',hair:'#E7E2DC',hat:false,glasses:1},
  {act:'toast',pr:'glass',f:0,reg:'mix',top:amber},{act:'spark',pr:'spark',top:'#79578F'},
  {kid:1,act:'cheer',top:teal,hat:'beanie',hatC:amber},
  {fixed:[3.748,.097,.952],kid:1,pre:'chat',act:'cheer',top:'#3167B2',hat:false},
  {fixed:[6.101,-.053,-1.164],hat:false,act:'eat',pre:'eat',pr:'cup',f:0,top:'#EF714A',reg:'me'}],
 build(b,k){
  // A blue meander set in the pale stone paving.
  k.slab(b,-7.5,7.5,4.01,4.733,'#F5CFAC',.014);
  for(let i=-9;i<=9;i++)b.on(i*.778,4.368,{},b=>{
   for(const [x,z,w,d] of[[0,-.238,.681,.079],[.303,.003,.079,.501],[-.303,-.071,.079,.346],[-.105,.063,.425,.079],[.018,.231,.651,.079]])b.box(w,.011,d,'#5D799E',x,.029,z);
  });
  // The Acropolis rock, retaining walls and the Doric order.
  b.on(-1.093,-6.633,{ry:-.412,rz:-1.093/k.R,s:.861},b=>{
   b.ext([[-5.296,-.63],[-5.051,1.153],[-4.184,2.214],[-3.562,2.42],[-3.201,3.257],[3.14,3.257],[3.82,2.443],[4.626,1.655],[5.01,-.63]],3.104,'#917768',0,0,0);
   for(let j=0;j<13;j++){
    const x=(j-6)*.674;
    b.sph(.751,['#AD856D','#876B64','#BD9072'][j%3],x,1.156+cos(j*1.173)*.271,1.278,{n:6,m:5,sy:2.021-.072*Math.abs(x)});
   }
   b.box(6.414,.628,3.376,'#CD9363',0,2.74,0,block);
   for(let j=-10;j<=10;j++)b.box(.208,.089,.056,j%3?'#E7A271':'#AD7052',j*.29,2.942+.112*sin(j*4),1.689);
   for(let j=0;j<3;j++)b.box(5.842-j*.201,.136,3.04-j*.136,'#F9D798',0,3.353+j*.13,0,block);
   // Deep shadow behind the front colonnade, with sunlight-coloured uplighting at the feet.
   b.box(3.292,1.927,1.248,'#6B4847',0,3.74,-.133,block);
   for(const a of sides){
    b.box(.226,1.929,1.351,'#B57C58',a*1.617,3.74,-.133,block);
    k.pool(b,a*1.159,1.374,1.976,'#FFB84C',.439,3.845);
   }
   const column=(x,z)=>{
    b.cyl(.156,.196,1.786,'#FFDD9F',x,3.728,z,{n:12});
    if(z>1)for(let i=-2;i<=2;i++){
     const a=i*.532;
     b.rod([x+.191*sin(a),3.765,z+.191*cos(a)],[x+.151*sin(a),5.449,z+.151*cos(a)],.016,'#FFE8BA');
    }
    b.cyl(.18,.179,.044,'#D6A561',x,5.398,z,{n:12});
    b.cyl(.225,.151,.148,'#F6C984',x,5.463,z,{n:12});
    b.box(.449,.106,.445,ivory,x,5.594,z,block);
   };
   for(let j=0;j<8;j++)for(const d of[-1,1])column((j-3.5)*.696,d*1.149);
   for(const d of[-1,1])for(const z of[-.57,0,.57])column(d*2.436,z);
   b.box(5.438,.177,2.741,'#F8D594',0,5.691,0);
   b.box(5.438,.209,2.741,'#D6A561',0,5.866,0);
   for(let j=-7;j<=7;j++)b.box(.142,.217,.045,ivory,j*.347,5.862,1.386);
   b.box(5.661,.122,2.878,'#FFE3A0',0,6.057,0);
   b.ext([[-2.839,0],[0,.703],[2.839,0]],2.887,'#F5CB83',0,6.17,0);
   b.ext([[-2.29,0],[0,.529],[2.29,0]],.056,'#BE824A',0,6.238,1.449);
   for(const d of sides)b.rod([0,6.904,1.46],[d*2.87,6.176,1.46],.073,ivory);
   b.rod([0,6.897,1.46],[0,6.934,-1.469],.081,'#F9D89F');
   for(let j=-4;j<=4;j++){
    const h=.347-.066*Math.abs(j);
    b.ext([[-.169,0],[-.103,h*.67],[.038,h],[.196,0]],.112,'#EFB874',j*.404,6.243,1.502);
   }
  });
  for(let i=0;i<7;i++)b.on(-.691+i*.781,-3.161,{},b=>{
   const y=1.475+.383*sin(i*2.4);
   b.cyl(.089,.136,y,wood,0,0,0,{n:6});
   b.sph(.52,i%2?'#667C5D':'#3E7163',0,y,0,{...tiny,sy:1.027});
  });
  const blue='#28699D';
  for(const [x,z,h,w,c] of[[-6.169,-5.155,3.127,1.754,'#EEA069'],[-4.362,-4.38,3.207,1.937,ivory],[-2.728,-3.66,2.702,1.224,'#E99983'],[-1.498,-2.889,1.868,1.131,ivory],[.089,-2.783,1.583,1.802,'#F7C077'],[3.664,-3.006,1.532,1.732,ivory],[5.224,-3.698,2.192,1.304,'#E9937C'],[6.479,-3.195,3.027,1.113,ivory]]){
   b.on(x,z,{ry:.185*sin(x)},b=>{
    b.box(w,h,1.239,c,0,0,0,block);b.box(w+.125,.118,1.339,ivory,0,h,0);
    if(c!==ivory){
     b.ext([[-w*.53,0],[0,.406],[w*.53,0]],1.342,'#B95B41',0,h+.103,0);
     for(const a of sides)b.rod([a*w*.55,h+.082,.686],[0,h+.503,.686],.039,'#DE8C66');
    }else{
     b.box(w+.156,.053,1.38,blue,0,h+.104,0);
     if(h>2)k.balcony(b,0,.634,{w:w*.915,y:h-.832,c:blue,base:ivory});
    }
    for(let i=0;i<Math.floor(h/.86);i++)for(const d of[-1,1]){
     const y=h-.75-i*.87;
     const lit=(Math.round(x*1.865)+i+d)%3;
     b.box(.234,.476,.055,lit?gold:'#374B6A',d*w*.23,y,.637,lit?{glow:1.016}:block);
     b.box(.038,.49,.034,ivory,d*w*.23,y,.683);
     for(const a of[-1,1])b.box(.095,.501,.068,blue,d*w*.23+.181*a,y,.652);
     b.box(.547,.071,.168,ivory,d*w*.23,y-.071,.704);
    }
   });
  }
  b.on(-4.626,-1.126,{},b=>{
   b.box(3.453,2.946,1.412,ivory,0,0,0);
   b.box(3.674,.179,1.615,'#F0B97E',0,2.888,0);
   b.box(1.301,2.196,.14,blue,0,0,.735);
   b.cyl(.65,.65,.14,blue,0,2.124,.735,{mid:1,rx:PI/2,n:22});
   b.cyl(.48,.48,.071,gold,0,2.122,.798,{mid:1,rx:PI/2,n:20,...hot});
   b.box(1.254,.619,.061,blue,0,1.472,.835);
   for(let i=-2;i<=2;i++)b.rod([0,2.091,.848],[.492*sin(i*.563),2.091+.492*cos(i*.563),.848],.025,blue);
   for(const d of[-1,1]){
    for(const y of[.233,1.144])b.box(.478,.727,.069,'#20518B',d*.298,y,.877);
    b.sph(.059,gold,d*.095,1.032,.941,tiny);
   }
   k.steps(b,0,.779,{w:1.891,n:2,h:.153,d:.765,c:'#ECCCAC'});
   for(const a of sides){
    b.box(.137,.246,.242,blue,a*.967,1.996,.824);
    k.lantern(b,a*.967,.921,{s:.966,y:2.235});
    k.pool(b,a*.951,.989,1.524,'#FFA859',.331,1.818);
   }
   k.pool(b,.083,1.713,2.225,'#FFBC6A',.339,.231);
  });
  // Bougainvillea reaches over the garden door.
  for(const [x,z,d,h] of[[-6.256,-.218,1,3.037],[-3.11,-.193,-1,2.551],[6.687,-1.938,-1,2.683]]){
   b.on(x,z,{},b=>{
    b.cyl(.347,.251,.574,'#B9593C',0,0,0);b.cyl(.376,.375,.104,'#DF835F',0,.492,0);
    b.tube([[0,.528,0],[d*.13,1.693,0],[-d*.1,h-.086,0],[.879*d,h+.122,0]],.054,wood,{seg:12});
    for(let i=0;i<23;i++){
     const x=d*(i>12?(i-13)*.119:.159*sin(i)),y=i>12?h+.151*cos(i):.799+i*(h-.687)/13;
     b.sph(.163,'#317658',x,y,.039,{n:6,m:4,sx:1.278});
     for(let j=0;j<3;j++)b.sph(.089,j%2?'#FF68A3':'#E13375',x+.123*cos(i*2+j*4),y+.128*sin(i*2+j*4),.169,{n:6,m:4});
    }
   });
  }
  // A scatter of flowers along the threshold and a pair of terrace chairs.
  const wind=k.rng(261);
  for(let i=0;i<36;i++){
   const x=(i%2?-6.134:-3.114)+(wind()-.5)*1.679,z=.219+wind()**2*1.943;
   b.on(x,z,{ry:wind()*PI},b=>b.sph(.054,i%3?'#E43A70':'#FF88B0',0,.014,0,{n:6,m:3,sy:.171,sz:.687}));
  }
  k.chair(b,-6.926,1.719,{ry:1.194,c:blue});
  k.cafeTable(b,-6.871,2.75,{lit:true,c:'#F1C890'});
  k.chair(b,-6.961,3.663,{ry:2.345,c:blue});
  k.streetlamp(b,-2.516,.044,{h:2.457,frame:'#2B496A'});
  k.puddle(b,-2.45,.998,{w:1.461,d:.866,c:'#62647A'});
  k.bench(b,6.927,2.543,{ry:-PI/2,c:blue});
  k.planter(b,6.923,1.151,{c:'#CF663D',flower:'#FB4582'});
  k.planter(b,6.916,3.823,{c:'#B95D4D',flower:'#FB5582'});
  k.lantern(b,6.441,3.851,{s:1.153});
  // Vasilopita with a wedge lifted onto its own plate and a lucky coin.
  b.on(4.91,.013,{s:.925},b=>{
   b.cyl(.993,.94,.096,'#F0BE7F',0,.727,0,{n:24});b.cyl(.12,.2,.756,wood,0,0,0);
   b.cyl(.361,.412,.092,wood,0,0,0);
   b.cyl(.589,.54,.046,ivory,-.315,.826,0,{n:28});
   b.cyl(.983,.959,.029,blue,0,.748,0,{n:24});
   const wedge=(a,length,x,z)=>{
    const pts=[[0,0]];
    for(let j=0;j<=32;j++)pts.push([.519*cos(a+j*length/32),.519*sin(a+j*length/32)]);
    b.ext(pts,.204,'#BA632F',x,.977,z,{rx:-PI/2});
    for(const angle of[a,a+length])b.at(x,.88,z,{ry:angle},b=>{
     b.box(.505,.181,.019,'#F9B254',.257,0,0);
     b.box(.514,.033,.021,'#D77A3E',.259,.067,0);
    });
    b.ext(pts,.059,'#FFEAC6',x,1.107,z,{rx:-PI/2});
    for(let j=0;j<10*length/6.28;j++)b.sph(.047,'#C77A3A',x+.41*cos(a+j*.628+.25),1.141,z-.41*sin(a+j*.628+.25),{...tiny,sy:.45});
   };
   wedge(-.873,PI*1.659,-.315,0);
   b.cyl(.344,.298,.046,ivory,.551,.826,.223,{n:20});
   wedge(-1.581,PI*.341,.386,-.042);
   // Turn the coin on edge so even a low lens catches its embossed rim.
   b.at(.533,1.186,.193,{rx:1.022,ry:-.197},b=>{
    b.cyl(.099,.099,.034,'#EF982C',0,0,0,{n:16,mid:true});
    b.cyl(.079,.079,.036,'#FFCE53',0,0,0,{n:16,mid:true,glow:1.13});
    b.tor(.088,.009,'#FFDB69',0,.017,0,{rx:PI/2,n:14,m:4,glow:1.3});
   });
   tea(b,.463,.822,-.493);
   k.pool(b,0,.229,2.169,'#FFB15B',.461,.783);
   k.footprint(b,0,0,1.978,1.725);
  });
  k.tree(b,2.486,-1.752,1.009,'#317E60','#FC944D');
  k.streetlamp(b,6.258,-1.092,{h:2.698,style:'swan',ry:PI,frame:'#283F59'});
 },
 dyn(add,k){
  // A split pomegranate on the doorstep after midnight.
  add(b=>{
   for(const d of[-1,1]){
    b.sph(.147,'#AA1E32',.155*d,.112,0,{sy:.714,n:9,m:6});
    b.sph(.12,'#FA735F',.134*d,.177,.045,{...tiny,sy:.414,rz:d*.47});
   }
  },(m,{s})=>{
   place(m,k,-4.853,.01,.675);
   m.visible=s>=0;
  });
  add(b=>{
   for(let i=0;i<25;i++){
    const a=2.4*i,r=.207+(i%9)*.071;
    b.sph(.035,i%2?'#C61C3F':'#FF5750',r*cos(a),.04,.291+.568*r*sin(a),{...tiny,shiny:1});
   }
  },(m,{s})=>{
   const u=Math.min(1,Math.max(0,s)*1.96);
   place(m,k,-4.853,.203*Math.abs(sin(2*PI*u))*(1-u),.675);
   m.scale.x=m.scale.z=.119+.881*(1-(1-u)*(1-u));
   m.visible=s>=0;
  });
  add(b=>{
   const c='#D77B34';
   b.sph(.254,c,0,.284,0,{sx:1.331,sz:.746,n:10,m:6});
   for(const x of[-.179,.179])for(const z of[-.083,.083])b.cyl(.064,.056,.235,ivory,x,0,z,{n:7});
   b.sph(.223,c,.245,.521,0,{n:10,m:7});
   for(const d of[-1,1]){
    b.cone(.103,.204,c,.229,.646,.117*d,{n:5});
    b.sph(.033,ink,.414,.567,.104*d,tiny);
   }
   b.sph(.081,ivory,.431,.466,0,tiny);
   b.tube([[-.22,.36,0],[-.424,.562,0],[-.49,.846,.022],[-.379,.949,.036]],.053,c,{seg:8});
  },(m,{t})=>{
   const u=t*.506;
   place(m,k,.088+1.713*sin(u),.012*Math.abs(sin(6*t)),-.24+.32*cos(u));
   m.rotation.y=Math.atan2(.187*sin(u),cos(u));
  });
 }
},
capetown:{ground:'#9E725C',floor:'planks',rim:'#463949',wear:'summer',reg:'mix',
 people:[{act:'dance',f:1,reg:'af',dress:1,style:'curly',top:'#FF8A61',dots:ivory},
  {act:'dance',f:0,top:teal,stripe:ivory,hat:'boater'},{act:'jump',kid:1,top:amber,hat:'party',hatC:coral},
  {act:'clap',f:1,style:'bob',glasses:1,hair:'#E6E0D9',top:'#7757AD',reg:'af'},
  {act:'dance',f:0,top:'#3689C6',reg:'af',beard:1},{act:'wave',kid:1,top:coral,hat:'cap'},
  {fixed:[-3.136,.064,.337],act:'sing',always:1,f:1,style:'locs',hat:false,top:'#CB3B74',reg:'af'},...band(-5.163,true)],
 build(b,k){
  water(b,k,-3.121,-.28,'#285E85');
  k.slab(b,-7.5,7.5,-.35,-.087,'#F9B370',.105);
  for(const x of[-5.21,2.638,4.573,5.183])reflection(b,x,-2.712,'#FFB461',2.198);
  for(const a of sides){
   for(const z of[1.13,3.669])b.on(a*6.418,z,{},b=>{
    b.box(.431,.032,.257,'#513D43',0,0,0);
    for(const d of sides)b.cyl(.039,.039,.037,'#ADA19A',d*.153,.029,0,{n:6});
    b.tor(.136,.028,'#37405A',0,.085,0,{rx:1.027,n:12,m:5});
   });
   k.slab(b,a*6.015-.035,a*6.015+.035,.762,4.844,'#BD8655',.008);
  }
  // Table Mountain. A continuous moonlit rim above the broken sandstone face.
  b.on(-.627,-6.524,{rz:-.627/k.R,s:.964},b=>{
   const profile=[[-7.043,-.66],[-7.043,2.638],[-6.374,3.575],[-5.914,3.968],[-5.479,4.087],[-4.473,3.333],[-3.716,3.864],[-3.438,4.779],[-3.226,5.271],[-1.668,5.304],[2.614,5.276],[2.878,4.869],[3.432,3.615],[4.307,3.143],[5.344,4.223],[5.643,4.267],[6.313,3.344],[7.81,2.003],[7.81,-.66]];
   const moon={glow:.78,noPool:true};
   b.ext(profile,1.825,'#52668A',0,0,0,moon);
   const ridge=k.rng(397);
   const cliff=[-3.226,-2.899,-2.664,-2.168,-1.993,-1.437,-.975,-.65,-.494,-.057,.328,.501,.861,1.283,1.49,1.74,2.115,2.457,2.614];
   for(let i=1;i<cliff.length;i++){
    const x=cliff[i-1],w=cliff[i]-x,h=5.163+.093*ridge(),slope=ridge()*.43-.233;
    const z=.928+ridge()*.16,knee=3.292+ridge()*.706,foot=x*.22+ridge()*.488-.214;
    const bevel=w*(.12+ridge()*.32);
    b.ext([[foot-.553,1.996],[slope,knee],[0,h],[w,h-.055],[w+.03,4.251],[w+.15+slope,knee-.298],[w+.496+foot,2.067]],.545,
     ['#839CC0','#99AECA','#758FB2','#647EA4'][i%4],x,0,z,moon);
    b.ext([[foot-.553,1.996],[slope,knee],[0,h],[bevel,h-.037],[bevel+slope,knee+.105]],.026,
     i%3?'#B6D7EB':'#91B2CF',x,0,z+.278,moon);
    for(let j=0;j<4;j++){
     const y=3.795+j*.359+.068*sin(i*.671);
     if(ridge()<.32)continue;
     b.ext([[0,0],[.062,.081],[w*.929,.058],[w,.025]],.045,j===3?'#C3D0E0':'#617EA4',x+.054*ridge(),y,z+.302,moon);
    }
   }
   b.ext([[-3.347,5.096],[-3.226,5.271],[-1.668,5.304],[2.614,5.276],[2.789,5.123],[1.235,5.178],[.194,5.135],[-1.28,5.187]],.552,'#C9E9F5',0,0,1.109,moon);
   for(const [x,h,w,c] of[[-4.71,2.679,2.29,'#536181'],[-2.243,2.938,2.28,'#46617B'],[.732,2.941,2.307,'#4C6682'],[3.684,2.543,2.491,'#47677B'],[5.959,3.578,1.64,'#3F6171']]){
    b.ext([[-w,-.529],[-w,1.111],[-w*.238,h-.407],[0,h],[w*.581,h-.932],[w,1.014],[w,-.529]],.738,c,x,0,1.315);
   }
  });
  // Bo-Kaap terraces in pink, lime, tangerine and mint.
  const fronts=['#DB5180','#79B952','#EE9C35','#48B9B3','#F47A68','#8661B4'];
  const row=[[-6.344,-4.426,1.424,2.553,.085],[-4.981,-4.128,1.289,1.986,-.053],
   [-3.61,-4.48,1.379,2.298,.146],[-2.228,-4.269,1.426,2.647,.079],[-.612,-4.871,1.643,2.167,-.154],
   [.976,-4.123,1.387,1.826,-.104],[5.071,-4.586,1.248,1.695,.122],[6.419,-4.179,1.376,2.143,-.106]];
  row.forEach(([x,z,w,h,ry],i)=>b.on(x,z,{ry},b=>{
   const c=fronts[i%fronts.length];
   b.box(w,h,1.579,c,0,0,0);
   b.box(w+.045,.106,1.61,ivory,0,h-.207,0);
   b.box(w+.081,.081,1.669,ivory,0,h,0);
   b.box(w+.05,.113,1.598,'#94585A',0,0,0);
   b.box(.398,.892,.071,ivory,0,.114,.808);
   b.box(.301,.79,.044,i%2?wood:'#214D68',0,.149,.852);
   b.box(.256,.18,.029,gold,0,.744,.891,{glow:1.023});
   b.sph(.025,gold,.079,.501,.882,tiny);
   k.steps(b,0,.824,{n:2,w:.529,d:.334,h:.164,c:'#D2A586'});
   for(const d of sides){
    const u=d*w*.318;
    for(const y of h>1.92?[.318,h-.906]:[.412]){
     const lit=(i+d+(y>.75?1:0))%3;
     b.box(.337,.556,.069,ivory,u,y,.804);
     b.box(.266,.484,.05,lit?gold:'#374B6A',u,y+.041,.858,lit?{glow:1.01}:block);
     b.box(.264,.036,.059,slate,u,y+.298,.874);
     b.box(.037,.479,.048,slate,u,y+.064,.881);
     b.box(.378,.044,.17,ivory,u,y-.033,.854);
    }
   }
   if(i%3===0)k.chimney(b,.273,-.312,{h:.307,y:h+.054,c});
  }));
  // Waterfront Clock Tower, octagonal gallery and weather vane.
  b.on(capeClock.x,capeClock.z,{s:capeClock.s,rz:capeClock.x/k.R},b=>{
   b.box(3.043,.278,2.238,'#D6B694',0,0,0);
   b.cyl(1.022,1.061,4.369,'#DA3934',0,.251,0,{n:8,ry:PI/8});
   for(const y of[.276,1.533,2.893,4.419])b.cyl(1.131,1.14,.136,ivory,0,y,0,{n:8,ry:PI/8});
   for(let j=0;j<8;j++)b.at(0,0,0,{ry:j*PI/4},b=>{
    for(const y of[.535,1.89]){
     b.box(.374,.738,.084,ivory,0,y,.951);
     b.box(.251,.61,.08,gold,0,y+.067,1.014,hot);
     b.box(.032,.616,.056,wood,0,y+.067,1.067);
    }
    b.box(.081,4.035,.059,ivory,.388,.385,.928);
    if(j%2===0){
     b.cyl(.393,.393,.104,ink,0,3.721,.977,{rx:PI/2,mid:1,n:22});
     b.cyl(.339,.339,.133,ivory,0,3.721,.981,{rx:PI/2,mid:1,n:22,glow:1});
     for(let i=0;i<12;i++)b.sph(.022,ink,.283*sin(i*PI/6),3.721+.283*cos(i*PI/6),1.058,{n:5,m:3});
     b.sph(.043,red,0,3.721,1.109,tiny);
    }
   });
   b.cone(1.329,1.313,'#344B68',0,4.532,0,{n:8,ry:PI/8});
   b.cyl(.024,.043,.767,gold,0,5.713,0,{n:6});
   b.ext([[0,0],[.585,-.128],[0,-.254]],.058,coral,0,6.446,0);
   for(const d of[-1,1])b.at(.669*d,4.486,.74,{},b=>{
    b.box(.378,.44,.376,red,0,0,0);b.cone(.344,.414,slate,0,.429,0,{n:4,ry:PI/4});
    b.box(.164,.236,.032,gold,0,.096,.204,hot);
   });
  });
  for(const x of[-3.423,-1.69,1.413,3.42,5.747,6.882])b.on(x,-.231,{},b=>{
   b.cyl(.114,.129,.406,ink,0,.072,0,{n:9});
   b.cyl(.154,.161,.091,amber,0,.425,0,{n:9});
   b.tor(.108,.025,'#98897A',0,.271,.126,{n:12,m:4});
  });
  bandstand(b,k,-5.163);
  // A microphone faces the singer, with a cable coiling back to the amp.
  b.on(-2.893,.393,{},b=>{
   b.cyl(.105,.177,.054,ink,0,0,0,{n:10});
   b.cyl(.018,.021,1.133,ink,0,.038,0,{n:7});
   b.rod([0,1.163,0],[-.119,1.224,-.073],.035,slate);
   b.sph(.072,'#8C9CAB',-.128,1.228,-.081,{...tiny});
   b.tube([[0,.04,0],[-.305,.026,.376],[-.652,.026,.347],[-.912,.299,0]],.013,ink,{seg:12});
  });
  for(const x of[-6.793,-2.418]){
   b.on(x,-.409,{},b=>{
    b.cyl(.039,.058,2.923,'#663C2E',0,0,0,{n:7});
    b.sph(.076,gold,0,2.927,0,{...tiny,glow:1.035});
   });
  }
  k.bulbs(b,-6.793,-2.418,2.845,-.409,12,.442,[gold,coral,ivory]);
  k.bunting(b,-6.793,-2.418,2.724,-.41,{n:9,sag:.481,colors:['#E45445','#41B0AF','#FFAE39']});
  k.streetlamp(b,-6.936,.589,{h:2.331,style:'swan'});
  k.streetlamp(b,5.376,.124,{h:2.661,style:'swan',ry:PI});
  k.railing(b,4.589,-.302,{w:2.024,y:.107,h:.593,c:'#365164'});
  k.puddle(b,5.058,.936,{w:1.401,d:.71,c:'#4B5864'});
  k.barrel(b,6.951,.544,{s:1.147});
  k.crate(b,6.875,1.843,{ry:-.232});
  k.lantern(b,6.875,1.843,{s:1.148,y:.497});
  k.crate(b,-6.825,2.083,{ry:.256});
  k.crate(b,-6.95,2.808,{ry:-.222,h:.435});
  k.barrel(b,-6.876,3.761);
  k.lantern(b,-6.875,3.761,{y:.665,s:1.113});
  // Loose coils beside the mooring cleats.
  for(const a of sides)b.on(a*6.792,a>0?2.708:4.477,{},b=>{
   for(let j=0;j<4;j++)b.tor(.163+j*.049,.027,'#E6AA65',0,.036,0,{rx:PI/2,n:16,m:4});
   b.tube([[-.272,.04,-.138],[-.168,.041,-.299],[.043,.036,-.372],[.287,.033,-.308]],.026,'#E6AA65',{seg:7});
  });
  k.footprint(b,4.87,2.207,1.161,.573);
  k.footprint(b,5.848,2.303,1.163,.517);
 },
 dyn(add,k){
  // Keep the side dials in step with the front during oblique shots.
  const {x,z,s:scale}=capeClock;
  for(const angle of [0,PI/2,PI,-PI/2]){
   for(const [period,length,r] of [[3600,.264,.021],[43200,.192,.035]])add(
    b=>b.rod([0,0,0],[0,length,0],r,ink),
    (m,{s})=>{
     m.position.set(x+1.079*scale*sin(angle),k.arcY(x)+3.721*scale,z+1.079*scale*cos(angle));
     m.scale.setScalar(scale);
     m.rotation.set(0,angle,-2*PI*(s%period)/period,'YXZ');
    });
  }
  // The cloud tablecloth drifts over the eastern edge.
  add(b=>{
   for(let i=0;i<13;i++){
    const u=i/12,x=u*2.037+.736,fall=Math.pow(u,6)*.631;
    b.sph(.368+.073*sin(i*2.7),i%3?'#E7F4FF':'#FFF9FF',x,5.291+.075*cos(i*1.572)-fall,.072*cos(i),{sx:1.518,sy:.406+.149*u,n:11,m:7});
    if(i%3)b.sph(.264,'#FFF9FF',x+.115,5.415+.085*sin(i*2.35)-fall,.042,{sx:1.258,sy:.71,n:9,m:6});
   }
   for(let j=0;j<4;j++)b.sph(.316,'#D6E4FF',2.621+j*.134,5.086-.211*j,.173,{sx:1.282,sy:.805,n:10,m:6});
  },(m,{t})=>{
   m.position.set(-.627+.157*sin(t*.248),.038*cos(t*.398),-5.01);
   m.scale.setScalar(.964);
  });
  add(b=>{
   b.ext([[-1.53,.511],[-1.241,0],[1.084,0],[1.488,.511]],.857,'#E84F3F',0,0,0);
   b.box(2.94,.087,.912,ivory,0,.431,0);b.box(1.181,.633,.642,ivory,-.198,.49,0);
   for(const x of[-.592,-.207,.18])b.box(.263,.339,.717,gold,x,.672,0,hot);
   b.box(1.402,.107,.812,glass,-.196,1.069,0);
   b.box(1.011,.092,.843,amber,-.214,1.175,0);
   b.cyl(.04,.049,1.03,wood,-.16,1.151,0,{n:6});
   b.ext([[0,0],[.573,-.187],[0,-.334]],.046,amber,-.154,2.144,0);
   for(const x of[-.998,.801])b.tor(.152,.054,ink,x,.371,.48,{n:14,m:6});
  },(m,{t})=>place(m,k,.027+1.913*sin(t*.291),.044+.011*sin(t*1.783),-1.746,.019*sin(1.479*t)));
  for(let j=0;j<2;j++)add(b=>{
   const black='#192D49';
   b.sph(.34,black,0,.478,0,{sy:1.433,n:12,m:9});
   b.sph(.283,ivory,0,.453,.125,{sy:1.341,sz:.917,n:12,m:8});
   b.sph(.265,black,0,.904,.052,{n:12,m:9});
   for(const d of[-1,1]){
    b.sph(.094,black,d*.331,.511,.022,{...tiny,sy:2.748,rz:d*.337});
    b.tube(Array.from({length:9},(_,i)=>{const v=1.15-i*.29,h=.9-.28*Math.cos(v)*.4;return [d*.262*Math.cos(v)*Math.sin(h),.9+.262*Math.sin(v),.052+.262*Math.cos(v)*Math.cos(h)]}),.034,ivory,{seg:12}); // thin white band around the dark mask
    b.sph(.034,'#F3A3AE',d*.092,1.005,.285,{...tiny,sy:.7});
    b.sph(.034,ivory,d*.104,.95,.31,tiny);
    b.sph(.022,ink,d*.106,.95,.335,tiny);
    b.sph(.113,'#22303F',d*.129,.075,.109,{...tiny,sy:.559,sz:1.54});
   }
   b.sph(.13,black,0,.87,.2,{n:10,m:7});
   b.cone(.075,.2,'#22303F',0,.86,.4,{rx:PI/2,mid:1,n:7});
   b.tube([[-.21,.586,.291],[0,.68,.311],[.21,.586,.291]],.028,black,{seg:7});
   for(const [x,y] of[[-.071,.417],[.112,.312]])b.sph(.028,black,x,y,.382,tiny);
  },(m,{t})=>{
   const a=.562*t+j*.263,p=4.873+.42*sin(a)+j*.959;
   place(m,k,p,.033*Math.abs(sin(t*7+j)),2.207+.136*cos(a)+j*.101,.133*sin(t*7+j));
   m.rotation.y=.982*cos(a)-.201;m.scale.setScalar(j?.733:.924);
  });
 }
},
cairo:{ground:'#AA745C',floor:'sandstone',rim:'#654153',wear:'mild',reg:'me',
 people:[{fixed:[-6.144,.422,1.255],pre:'eat',act:'toast',pr:'cup',f:0,top:ivory,beard:1,glasses:1,hair:'#E7E2DC',hat:false},
  {fixed:[-4.071,.248,-1.103],pre:'eat',act:'toast',pr:'cup',f:1,top:'#228984',style:'braids',hat:false},
  {act:'clap',f:1,top:'#BA3862',scarfHead:gold},
  {kid:1,act:'jump',hat:'cap',hatC:coral,top:teal},{act:'dance',f:1,top:amber,style:'curly',reg:'af'},
  {act:'spark',pr:'spark',f:0,top:'#348C92',hat:false}, {act:'wave',pr:'lantern',f:1,top:'#ED7048',style:'bun',hat:false,reg:'mix'},
  {act:'cheer',kid:1,top:'#3085B0',hat:false},{act:'dance',f:0,top:'#6F579C',hat:'party',hatC:amber}],
 build(b,k){
  k.slab(b,-7.5,7.5,-9.848,-3.73,'#BB8654',.055);
  water(b,k,-3.763,-.317,'#225D75');
  // Broad limestone faces. Keep the remnant of pale casing on Khafre alone.
  for(const [x,z,r,h,c,angle,cap] of [
   [-5.055,-6.74,2.681,3.994,'#D59452',-.295,true],
   [-2.208,-7.76,3.985,5.534,'#F3BC69',.537,false],
   [1.267,-6.672,2.14,2.659,'#D58F55',.37,false]
  ]){
   b.on(x,z,{ry:angle,rz:x/k.R},b=>{
    const foot=r*.7071,slope=-Math.atan(foot/h);
    // Pull the hidden back corner onto the rim, leaving the two visible faces square.
    const g=new k.THREE.ConeGeometry(r,h,4,1,true,PI/4);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
     const u=p.getX(i),v=p.getZ(i),dz=Math.max(0,-9.818-z+u*sin(angle)-v*cos(angle));
     p.setXYZ(i,u-dz*sin(angle),p.getY(i)+h/2,v+dz*cos(angle));
    }
    g.computeVertexNormals();
    b.geo(g,c);
    if(cap)b.cone(r*.189,h*.189,'#FFE4A5',0,h*.818,0,{n:4,ry:PI/4});
    for(const a of[0,-Math.sign(angle)*PI/2])b.at(0,0,0,{ry:a},b=>{
     for(let j=1;j<(cap?17:20);j++){
      const u=j/20,w=foot*(1-u),y=h*u;
      b.box(w*1.988,.026,.029,'#B78355',0,y,w,{rx:slope,mid:true});
      for(let i=0;i<3;i++){
       const q=sin(j*3.48+i*4.091)*w*.707;
       b.box(Math.min(.369,w*.37),.091,.028,i===1?'#EFC17B':'#D99F58',q,y+.063,w-.063*foot/h,{rx:slope,mid:true});
      }
     }
    });
    k.pool(b,-foot*.61,foot*.84,2.771,'#FFB544',.223,.689);
   });
  }
  // The concrete diamond lattice and flared crown of Cairo Tower.
  b.on(3.327,-6.766,{s:.796,rz:3.327/k.R},b=>{
   const ring=(i,j)=>{
    const a=PI*(i+j*.5)/5,r=.353+.005*(j-4)**2;
    return [r*cos(a),.648+j*.301,r*sin(a)];
   };
   b.cyl(.34,.354,3.376,'#774F56',0,.405,0,{n:16});
   for(let j=0;j<10;j++)for(let i=0;i<10;i++){
    for(const a of[-1,0])b.rod(ring(i,j),ring(i+a,j+1),.029,'#D6A36B');
   }
   b.cyl(.636,.543,.172,'#C79362',0,3.647,0,{n:16});
   b.cyl(.557,.558,.256,'#FFBA75',0,3.816,0,{n:16,glow:1.04});
   for(let i=0;i<12;i++)b.at(0,0,0,{ry:i*PI/6},b=>b.box(.035,.271,.05,wood,0,3.812,.547));
   b.cyl(.554,.631,.133,'#EEBC7E',0,4.063,0,{n:16});
   b.cyl(.276,.292,.302,'#8A6157',0,4.162,0,{n:12});
   b.cyl(.022,.056,.823,ivory,0,4.426,0,{n:8});
   b.sph(.055,coral,0,5.247,0,{...tiny,...hot});
  });
  for(const [x,z,w,h,c,ry] of [
   [2.786,-5.763,1.199,1.319,'#A56C61',-.08],[3.868,-5.108,.955,2.33,'#B68269',.184],
   [5.176,-4.967,1.392,1.476,'#7E5D71',-.078],[6.388,-5.846,1.273,2.767,'#B88163',.114]
  ]){
   k.house(b,x,z,w,h,1.138,c,'#6F4559','flat',{ry,lit:.52});
   if(h>2)k.balcony(b,x,z+.591,{y:h-.875,w:w-.032,c:'#47364E',ry});
   reflection(b,x,-3.685,gold,2.012);
  }
  for(const [x,z,s,d] of[[-6.658,-4.031,.921,1],[-5.661,-3.94,.622,-1],[6.477,-4.071,1.126,-1],[5.49,-3.955,.765,1]]){
   b.on(x,z,{},b=>b.sph(.637,'#D6A061',0,.024,0,{sy:.25,n:11,m:6}));
   palm(b,x,z,s,d);
  }
  for(let i=-6;i<=6;i++){
   const x=i*1.131;
   if(i%4)k.bush(b,x,-3.883+.147*sin(i*1.164),{w:.857+.374*cos(i*1.74),c:i%2?'#2B7160':'#3B6860',y:.052});
   if(i%3===0)reflection(b,x,-3.266,'#F9AB60',1.669);
   if(i%3!==1)b.on(x+.294,-3.821,{},b=>{
    for(let j=0;j<7;j++){
     const a=j*2.39,y=.201+.156*cos(j*2.383);
     b.rod([0,.034,0],[.213*cos(a),y,.149*sin(a)],.027,'#8C9350');
     b.sph(.067,'#678858',.213*cos(a),y,.149*sin(a),{n:6,m:3,sy:1.793,rz:-cos(a)*.678});
    }
   });
  }
  // Terracotta parapet, with glazed blue tiles set into its coping.
  k.slab(b,-7.5,7.5,-.443,-.139,'#CA7D53',.179);
  k.slab(b,-7.5,7.5,-.478,-.102,'#EBA16B',.24);
  for(const d of[-1,1]){
   k.slab(b,7.257*d-.22,7.257*d+.22,-.459,4.892,'#AC744F',.26);
   k.slab(b,7.257*d-.22,7.257*d+.22,-.459,4.892,'#CD8157',.453);
   k.slab(b,7.257*d-.25,7.257*d+.25,-.459,4.892,'#F1AC73',.541);
  }
  for(let i=-10;i<=10;i++)b.on(i*.667,-.283,{},b=>{
   b.box(.469,.012,.232,i%2?'#3A7F80':'#984B4E',0,.242,0);
   b.box(.119,.017,.119,'#EAB267',0,.248,0,{ry:PI/4});
  });
  // Flat-woven rug, striped end bands and tied fringe.
  k.rug(b,0,2.501,{w:7.562,d:4.16,c:'#AC344B',border:'#EEB068'});
  for(const z of[.694,4.312])k.slab(b,-3.614,3.614,z-.069,z+.069,'#287678',.028,{water:false});
  for(const d of sides){
   for(let i=0;i<28;i++)b.on(d*3.844,.561+i*.144,{},b=>b.box(.146,.016,.055,i%3?ivory:gold,0,.006,0));
   for(let j=0;j<7;j++)b.on(d*3.306,.981+j*.507,{ry:PI/4},b=>{
    b.box(.303,.011,.303,'#E6985C',0,.023,0);
    b.box(.179,.01,.179,'#29716F',0,.035,0);
   });
  }
  for(let j=-4;j<=4;j++)for(const z of[1.024,3.987])b.on(j*.643,z,{ry:PI/4},b=>{
   b.box(.222,.012,.222,'#ECAB57',0,.024,0);
   b.box(.126,.012,.126,'#286564',0,.038,0);
  });
  const lamp=(b,y,s)=>b.at(0,y,0,{s},b=>{
   b.cyl(.245,.321,.129,wood,0,0,0,{n:6});
   b.cyl(.322,.211,.551,'#FFBE54',0,.118,0,{n:6,glow:1.5,noPool:true});
   b.cyl(.298,.284,.062,'#FFEDAD',0,.448,0,{n:6,glow:1.62,noPool:true});
   b.cyl(.248,.231,.044,'#D6683A',0,.221,0,{n:6,glow:1.04});
   for(let i=0;i<6;i++)b.at(0,0,0,{ry:i*PI/3},b=>b.rod([0,.111,.227],[0,.682,.334],.025,wood));
   b.cyl(.343,.359,.081,'#A56B35',0,.653,0,{n:6});
   b.cone(.37,.294,'#B86F35',0,.717,0,{n:6});
   b.sph(.07,gold,0,1.04,0,{...tiny,...hot});
   b.tor(.096,.021,wood,0,1.153,0,{n:10,m:5});
  });
  for(const d of[-1,1]){
   const x=d*6.734;
   b.on(x,-.183,{rz:x/k.R},b=>{
    b.cyl(.064,.091,3.942,wood,0,.192,0);
    b.sph(.117,gold,0,4.182,0,hot);
    b.box(.93,.083,.086,wood,-.394*d,3.859,0);
    b.rod([0,3.389,0],[-.404*d,3.86,0],.035,wood);
    b.at(-.761*d,0,0,{},b=>lamp(b,2.688,.991));
   });
   b.on(d*7.124,1.649,{},b=>lamp(b,.541,.731));
   k.planter(b,d*6.689,3.792,{c:'#266A72',flower:'#FF9965',s:1.154});
   k.planter(b,d*6.788,2.964,{c:'#BA603C',flower:'#FFE28C',s:.853});
   // Upholstered poufs flank the rug, with lamps just beyond the fringe.
   b.on(d*5.976,3.706,{},b=>{
    b.cyl(.411,.422,.307,'#237172',0,0,0,{n:12});
    b.cyl(.431,.415,.04,'#F9B25E',0,.296,0,{n:12});
    b.sph(.434,'#BD4552',0,.351,0,{n:12,m:6,sy:.269});
    b.sph(.049,gold,0,.464,0,{...tiny,sy:.33});
   });
   b.on(d*4.199,4.372,{},b=>lamp(b,0,.61));
   k.pool(b,d*4.199,4.372,2.071,'#FFB047',.524,.288);
   k.pool(b,d*5.138,.283,2.594,'#FFAC48',.395,.615);
  }
  k.bulbs(b,-6.734,6.734,4.081,-.192,25,1.518,[gold,amber,coral]);
  k.table(b,-5.094,.329);
  b.on(-5.094,.329,{},b=>{
   b.box(1.364,.05,.751,'#347E81',0,.696,0);
   for(const x of[-.476,-.108,.264])tea(b,x,.751,.173);
   b.at(.27,.75,-.149,{},b=>{
    b.sph(.218,'#D39647',0,.204,0,{shiny:1});
    b.cyl(.078,.181,.076,amber,0,.344,0);
    b.sph(.044,wood,0,.459,0,tiny);
    b.tor(.136,.028,wood,.201,.226,0,{m:5,n:14});
    b.tube([[-.132,.141,0],[-.316,.206,0],[-.387,.364,0],[-.454,.387,0]],.04,'#D39647',{seg:9});
   });
   b.cyl(.221,.193,.037,ivory,-.397,.748,-.146);
   for(let j=0;j<6;j++)b.sph(.061,'#85462D',-.38+.127*sin(j*2.39),.824,.092*cos(j*2.39)-.154,{...tiny,sy:.77});
  });
  b.on(5.237,.338,{},b=>{
   b.cyl(.438,.516,.393,'#AC344B',0,0,0,{n:12});
   b.cyl(.566,.512,.083,'#D79447',0,.376,0,{n:14});
   lamp(b,.456,.873);tea(b,.364,.459,.208);
  });
 },
 dyn(add,k){
  add(b=>{
   b.ext([[-2.033,.583],[-1.657,.123],[-1.218,0],[1.281,0],[1.654,.159],[1.958,.64],[1.105,.413],[-1.27,.418]],.797,'#FFF0CE',0,0,0);
   b.box(3.238,.131,.824,'#187F9B',0,.127,0);
   b.rod([-.968,.411,.283],[-.993,.794,.283],.021,wood);
   b.rod([-.338,.417,.283],[-.341,.791,.283],.021,wood);
   b.box(.916,.082,.64,'#BD5142',-.658,.776,0);
   b.rod([-.324,.398,0],[-.173,2.232,0],.059,wood);
   b.rod([.567,.579,0],[-1.547,3.428,0],.045,wood);
   b.rod([.567,.579,0],[1.68,.939,0],.029,wood);
   b.rod([1.68,.939,0],[1.824,.578,0],.014,ivory);
   b.ext([[-1.472,3.318],[.501,.646],[1.713,.944]],.06,'#FFECC1',0,0,.042);
   b.ext([[-1.032,2.735],[1.309,.929],[1.677,.954]],.028,'#F1BB6A',0,0,.083);
   b.ext([[-1.535,3.446],[-.935,3.316],[-1.54,3.146]],.04,red,0,0,0);
   b.rod([-1.519,3.334,0],[-1.762,.506,0],.013,ivory);
   b.sph(.09,gold,-1.741,.675,0,{...tiny,...hot});
   for(let j=-3;j<=3;j++)b.sph(.062,amber,j*.413,.328,.408,{...tiny,...hot});
   for(const a of sides)b.sph(.56,'#67A4B5',0,.046,a*.419,{n:10,m:4,sx:2.542,sy:.014,sz:.106,wet:true});
  },(m,{t})=>{
   place(m,k,4.636*sin(.147*t+.612),.019+.009*sin(1.694*t),-1.92,.013*sin(1.47*t));
   m.scale.setScalar(.878);
  });
 }
}
};
