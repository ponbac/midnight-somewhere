import * as THREE from 'three';import {B,arcY,R,rng,shade} from '../kit.js';
const SK={eu:['#F2C9A8','#EDBE9C','#F0C4A0','#D9A07A','#A9714B'],ea:['#F0C6A2','#E3B088','#EBBF98','#D6A47E'],sa:['#96633F','#A9714B','#B98256','#8A5636'],af:['#6E4128','#8A5636','#7A4A30','#A9714B'],pac:['#A9714B','#B07850','#8A5636','#D9A07A'],me:['#D9A57E','#C68E66','#E3B690','#A9714B'],mix:['#F2C9A8','#E3B088','#A9714B','#6E4128','#B07850','#EDBE9C'],la:['#C68E66','#8A5636','#E3B088','#A9714B']};
const HR={eu:['#C98A3C','#8A4B2A','#6B4A34','#B5562E','#3A241C','#E7E2DC'],def:['#1E1720','#2B1B16','#24161A','#3A241C','#CFCBC6']};
const TOP=['#2F7F86','#E0463F','#FFC857','#6B4B8E','#2F5D9C','#E9804F','#3FA796','#C2416B','#F4F0E4','#4F7A78'];const SCF=['#FFD27A','#FFF2D8','#FF796B','#7FD1C7','#F2A7C3'];
const pick=(r,a)=>a[r()*a.length|0];
export const PROPS={
  glass:b=>b.at(0,-.5,.06,{rx:0},b=>{b.cone(.075,.2,'#FFE9B0',0,.02,0,{rx:Math.PI,glow:.95,n:8});b.cyl(.012,.012,.14,'#FFF6DC',0,-.1,0,{n:5})}),
  cup:b=>b.cyl(.07,.055,.13,'#FFF2D8',0,-.52,.08,{n:10}),
  bowl:b=>{b.dome(.16,'#E0463F',0,-.42,.1,{rx:Math.PI,cut:.5});b.cyl(.15,.15,.02,'#F1D9A6',0,-.42,.1)},
  horn:b=>{b.cone(.13,.5,'#FFC145',0,-.72,.05,{rx:Math.PI,n:10});b.cyl(.05,.06,.08,'#E0463F',0,-.52,.05,{n:8})},
  lantern:b=>{b.rod([0,-.5,.05],[0,-.62,.05],.012,'#3A241C');b.sph(.17,'#FFB45E',0,-.82,.05,{glow:1.5,sy:1.15,n:10})},
  torch:b=>{b.cyl(.03,.03,.5,'#6E4128',0,-.95,.05,{n:6});b.sph(.1,'#FFB145',0,-1.04,.05,{glow:2.4,sy:1.7,n:8})},
  tray:b=>{b.box(.5,.03,.32,'#D8DEEC',.12,-.42,.14);for(let i=0;i<4;i++)b.box(.09,.07,.09,'#E9C37E',-.03+i*.11,-.39,.14)},
  balloon:b=>{b.rod([0,-.48,.03],[0,-1.4,.03],.007,'#FFF2D8');b.sph(.24,'#FF796B',0,-1.62,.03,{sy:1.15,n:12})},
  phone:b=>{b.box(.1,.18,.02,'#101A35',0,-.6,.07);b.box(.08,.15,.01,'#CFE0FF',0,-.585,.055,{glow:1.2})},
  fruit:b=>{b.dome(.17,'#8E4B32',0,-.44,.1,{rx:Math.PI});['#FF796B','#FFC145','#7BB662','#C2416B'].forEach((c,i)=>b.sph(.075,c,Math.cos(i*1.6)*.08,-.4,.1+Math.sin(i*1.6)*.08,{n:8,m:6}))},
  grapes:b=>{for(let i=0;i<9;i++)b.sph(.045,'#9CCB6A',(i%3-1)*.06,-.5-(i/3|0)*.06,.07,{n:7,m:5})},
  pomegranate:b=>b.sph(.12,'#C4283A',0,-.55,.05),
  bag:b=>b.box(.24,.28,.1,'#E9804F',0,-.8,0),
  drum:b=>{b.cyl(.17,.17,.24,'#C2416B',0,-.52,.2);b.cyl(.175,.175,.03,'#FFF2D8',0,-.29,.2)},
  fan:b=>b.cyl(.16,.16,.015,'#FF796B',0,-.62,.03,{rx:Math.PI/2,mid:1}),
  doughnut:b=>b.sph(.09,'#D9924A',0,-.53,.06,{sy:.7}),
  guitar:b=>{b.sph(.2,'#C9793F',.05,-.4,.2,{sz:.35});b.box(.05,.5,.04,'#6E3427',-.12,-.36,.2,{rz:.9})}};
export function person(o,seed){
  const r=rng(seed*7919+17),reg=o.reg||'mix',kid=!!o.kid,clothes=o.wear||'winter';
  const skin=o.skin||pick(r,SK[reg]),hair=o.hair||pick(r,HR[reg==='eu'?'eu':'def']),top=o.top||pick(r,TOP),fem=o.f??r()<.5;
  const warm=clothes==='winter',summer=clothes==='summer',dress=o.dress??(fem&&!warm&&r()<.5);
  const legC=o.legs||(summer&&!dress?skin:pick(r,['#26345E','#3A2540','#2F3F5E','#5A4A3A'])),shoe=o.shoes||pick(r,['#141B33','#3A2A2A','#FFF2D8']);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);
  let b=new B();
  if(warm||o.coat)b.lathe([[0,.36],[.3,.36],[.31,.42],[.27,.72],[.22,.98],[.12,1.06],[0,1.07]],top).box(.03,.6,.02,shade(top,-.3),0,.42,.285,{rx:-.13});
  else if(dress)b.lathe([[0,.34],[.33,.34],[.3,.46],[.19,.74],[.19,.95],[.12,1.05],[0,1.06]],top);
  else{b.lathe([[0,.46],[.22,.46],[.24,.55],[.23,.85],[.2,.98],[.12,1.05],[0,1.06]],top);b.cyl(.225,.23,.16,summer?pick(r,['#2F5D9C','#C58B4E','#3A2540','#4F7A78']):legC,0,.36,0)}
  if(o.stripe)for(const y of[.62,.8])b.cyl(.245,.25,.06,o.stripe,0,y,0);
  if(o.dots)for(let i=0;i<14;i++){const a=i*2.4,y=.5+(i/14)*.45;b.sph(.035,o.dots,Math.sin(a)*(.24-(y-.5)*.06),y,Math.cos(a)*(.24-(y-.5)*.06),{n:6,m:4})}
  if(o.scarf??(warm&&r()<.75)){const c=pick(r,SCF);b.tor(.15,.065,c,0,1.06,0,{rx:Math.PI/2,n:16});b.box(.11,.3,.06,shade(c,-.12),.1,.78,.23,{rx:-.1})}
  body.add(b.mesh());
  // head
  const head=new THREE.Group();head.position.y=1.12;body.add(head);b=new B();
  b.sph(.29,skin,0,.24,0,{n:20,m:16}).sph(.045,shade(skin,-.08),0,.21,.285,{n:8,m:6});b.sph(.06,skin,-.285,.22,0,{n:8}).sph(.06,skin,.285,.22,0,{n:8});
  for(const s of[-1,1])b.sph(.045,'#FF8E7F',s*.165,.155,.225,{sz:.4,n:8,m:6});
  b.geo(new THREE.CircleGeometry(.072,12,Math.PI,Math.PI),'#7A2230',0,.135,.272,{rx:.18});
  const hat=o.hat??(warm?pick(r,['beanie','beanie',null,null,'cap']):kid?pick(r,['party',null]):summer?pick(r,['sun',null,null,'party']):pick(r,['party',null,null]));
  if(o.scarfHead){b.sph(.315,o.scarfHead,0,.25,-.035,{n:18,m:14,sy:1.04});b.sph(.2,o.scarfHead,0,-.02,-.02,{sy:.7})}
  else{const st=o.style||pick(r,fem?['long','bob','bun','curly','pony']:['short','short','curly','bald','short']);
    if(st==='curly')for(let i=0;i<16;i++){const a=i*2.4,u=i/16;b.sph(.115,hair,Math.cos(a)*.25*Math.sqrt(1-u*u*.8),.34+u*.2,Math.sin(a)*.24-.04,{n:8,m:6})}
    else if(st!=='bald')b.dome(.312,hair,0,.255,-.012,{rx:-.42,cut:.5});
    if(st==='long')b.cap(.2,.3,hair,0,.06,-.17,{sz:.62,sx:1.25});if(st==='bob')b.sph(.3,hair,0,.17,-.075,{sx:1.08,sy:.85});if(st==='bun')b.sph(.12,hair,0,.6,-.08);if(st==='pony')b.cap(.075,.22,hair,0,.2,-.36,{rx:.4});
    if(o.beard??(!fem&&!kid&&r()<.26)){b.geo(new THREE.SphereGeometry(.302,18,8,0,Math.PI,Math.PI*.7,Math.PI*.2),hair,0,.245,.004);for(const q of[-1,1])b.sph(.075,hair,q*.215,.13,.14,{n:8,m:6,sy:1.5})}
    const hc=o.hatC||pick(r,['#FF796B','#2F5D9C','#FFC857','#3FA796','#6B4B8E']);
    if(hat==='beanie'){b.dome(.325,hc,0,.29,-.01,{rx:-.2,cut:.48});b.tor(.305,.05,shade(hc,.3),0,.33,-.01,{rx:Math.PI/2-.2,n:18});b.sph(.085,'#FFF2D8',0,.64,-.07)}
    if(hat==='cap'){b.dome(.32,hc,0,.29,-.01,{rx:-.15,cut:.46});b.cyl(.2,.2,.03,hc,0,.33,.22)}
    if(hat==='sun'){b.cyl(.5,.52,.04,'#F1D08A',0,.38,-.02,{rx:-.1,n:20});b.dome(.3,'#F1D08A',0,.38,-.02,{});b.cyl(.305,.305,.06,'#FF796B',0,.4,-.02)}
    if(hat==='party'){b.cone(.15,.36,hc,.03,.5,-.02,{rz:-.12});b.sph(.05,'#FFF2D8',.07,.87,-.02)}
    if(hat==='fur'){b.cyl(.33,.31,.2,hc,0,.36,-.01,{n:16})}
    if(hat==='boater'){b.cyl(.42,.42,.03,'#F4E2B4',0,.44,0);b.cyl(.25,.25,.14,'#F4E2B4',0,.44,0)}}
  if(o.glasses??r()<.14)for(const s of[-1,1])b.tor(.07,.012,'#1A1420',s*.1,.265,.275,{n:14,m:5});
  head.add(b.mesh());
  const eb=new B();for(const s of[-1,1])eb.sph(.034,'#1A1420',s*.1,0,.268,{n:8,m:6});const eyes=eb.mesh(false);eyes.position.y=.265;head.add(eyes);
  const limb=(x,y,fn)=>{const g=new THREE.Group();g.position.set(x,y,0);const q=new B();fn(q);g.add(q.mesh());body.add(g);return g};
  const sl=summer?skin:shade(top,-.12),hand=warm&&r()<.6?pick(r,SCF):skin;
  const arm=(s,p)=>limb(s*.235,.96,q=>{q.cap(.072,.27,sl,0,-.18,0);if(summer)q.cap(.085,.08,top,0,-.06,0);q.sph(.083,hand,0,-.42,0,{n:10,m:8});if(p)PROPS[p]?.(q)});
  const aL=arm(-1,o.pl),aR=arm(1,o.pr),leg=s=>limb(s*.11,.42,q=>{q.cap(.08,.22,legC,0,-.18,0);q.box(.15,.1,.25,shoe,0,-.42,.04)});const lL=leg(-1),lR=leg(1);
  const spark=o.pr==='spark'||o.pl==='spark'?sparkler():null;if(spark){(o.pr==='spark'?aR:aL).add(spark)}
  const sc=(kid?.68:1)*(.93+r()*.14)*(o.s||1);root.scale.setScalar(sc);
  return{root,body,head,eyes,aL,aR,lL,lR,spark,kid,sc,o,r,phase:r()*9,x:0,z:0,tx:0,tz:0,face:0,want:0,mode:'idle',until:0,walk:0,L:[0,.12],Rr:[0,.12],hop:0,lean:0,blink:r()*4,idle:'stand'};
}
export function sparkler(){const g=new THREE.Group(),b=new B();b.cyl(.01,.01,.4,'#B8B2A6',0,-.85,.02,{n:5});for(let i=0;i<14;i++){const a=i*.449*2,h=(i%3-1)*.6;b.rod([0,-.9,.02],[Math.cos(a)*.22*Math.cos(h),-.9+Math.sin(h)*.22,.02+Math.sin(a)*.22*Math.cos(h)],.006,i%2?'#FFD27A':'#FFF6DC',{glow:1.7})}b.sph(.04,'#FFFFFF',0,-.9,.02,{glow:1.8,n:6});g.add(b.mesh(false));g.userData.spark=1;return g}
// ---- poses: L/R = [forward, outward] ----
const S=Math.sin,A=Math.abs;
const POSE={
  stand:(p,t)=>({L:[S(t+p.phase)*.06,.13],R:[-S(t+p.phase)*.06,.13]}),
  carry:(p,t)=>({L:[-1.15,-.12],R:[-1.15,-.12]}),
  chat:(p,t)=>({L:[-.5-.4*A(S(t*2.1+p.phase)),.2],R:[-.7-.5*A(S(t*1.7+p.phase*2)),.25],nod:S(t*3+p.phase)*.09}),
  up:(p,t)=>({L:[0,.15],R:[-2.5,.25],look:-.42}),
  phone:(p,t)=>({L:[0,.12],R:[-1.75,.05],look:-.2}),
  wave:(p,t)=>({L:[0,.13],R:[0,2.55+S(t*8+p.phase)*.35]}),
  cheer:(p,t)=>({L:[0,2.55+S(t*7+p.phase)*.3],R:[0,2.55+S(t*7+p.phase+1)*.3],hop:A(S(t*5+p.phase))*.34,look:-.2}),
  jump:(p,t)=>({L:[0,2.7],R:[0,2.7],hop:A(S(t*4.2+p.phase))*.95,look:-.15}),
  toast:(p,t)=>({L:[0,.2],R:[-2.2-A(S(t*1.4+p.phase))*.45,.12],hop:A(S(t*3+p.phase))*.05,look:-.12}),
  dance:(p,t)=>({L:[-.9+S(t*5+p.phase)*.7,.6],R:[-.9-S(t*5+p.phase)*.7,.6],hop:A(S(t*5+p.phase))*.14,lean:S(t*2.5+p.phase)*.16}),
  sway:(p,t)=>({L:[-.75,-.5],R:[-.75,-.5],lean:S(t*2.2)*.15,hop:A(S(t*2.2))*.04}),
  hug:(p,t)=>({L:[-1.45,-.3],R:[-1.45,-.3],lean:S(t*2+p.phase)*.05}),
  eat:(p,t)=>{const u=A(S(t*1.5+p.phase));return{L:[-1.1,-.15],R:[-1.25-u*1.05,-.22],nod:u*.1}},
  horn:(p,t)=>({L:[0,.3],R:[-2.0,-.12],lean:S(t*3+p.phase)*.09,look:-.25,hop:A(S(t*6+p.phase))*.07}),
  sing:(p,t)=>({L:[-.4,.3],R:[-.5,.3],lean:S(t*1.6+p.phase*.2)*.1,look:-.14}),
  clap:(p,t)=>{const c=S(t*11+p.phase)*.22;return{L:[-1.35,-.2+c],R:[-1.35,-.2+c],hop:A(S(t*5.5+p.phase))*.06}},
  spark:(p,t)=>({L:[0,.3],R:[S(t*3)*.4,2.4+S(t*4+p.phase)*.45],look:-.1}),
  guitar:(p,t)=>({L:[-1.0,-.1],R:[-.85+S(t*9)*.2,-.25],lean:S(t*2.4)*.07}),
  drum:(p,t)=>({L:[-.9+S(t*10)*.35,-.1],R:[-.9-S(t*10)*.35,-.1],hop:A(S(t*5))*.05}),
  throw:(p,t)=>{const u=(t*.45+p.phase)%1;return{L:[0,.3],R:[u<.55?-2.7:-2.7+(Math.min(1,(u-.55)*7))*2.1,.15],lean:0}},
  strike:(p,t)=>({L:[-1.4,-.15],R:[-1.4,-.15]}),
  torch:(p,t)=>({L:[0,.15],R:[-1.4,.2]}),
  still:(p,t)=>({L:[0,.1],R:[0,.1],look:-.22})};
const IDLE=['stand','chat','chat','up','phone','wave'];
// s = seconds since this place's midnight (negative before)
export function live(ps,s,t,dt,cfg){
  const soon=s>-60&&s<0,peak=s>=0&&s<170,party=s>=170&&s<5400;const quiet=cfg.quiet;
  for(const p of ps){const o=p.o;let pose;const own=o.act;
    if(peak&&!quiet&&!p.was){p.was=1;p.mode='idle';p.until=0}if(s<0)p.was=0;
    if(p.fixed){p.x=p.fx;p.z=p.fz;p.want=p.ff;pose=(peak||party||o.always||quiet)?own||'stand':soon?(o.pre||own||'up'):o.pre||p.idle}
    else if((soon||peak)&&!quiet){const gx=p.gx,gz=p.gz;const d=Math.hypot(gx-p.x,gz-p.z);if(d>.12){p.tx=gx;p.tz=gz;p.mode='walk'}else{p.mode='idle';p.want=o.back&&soon?Math.PI:-p.gx*.09+S(t*.6+p.phase)*.18}
      pose=soon?(s>-11?'cheer':(p.phase*3|0)%3?'up':'chat'):(own&&((t+p.phase*3)%14<10)?own:'cheer');if(soon&&s>-11&&s<0)pose=(Math.floor(-s)%2)?'clap':'up'}
    else{ // wander about
      if(p.mode==='idle'&&t>p.until){if(p.r()<(p.kid?.8:.55)){p.mode='walk';p.tx=(p.r()-.5)*11.5;p.tz=.7+p.r()*3.4;if(p.mate&&p.r()<.5){p.tx=p.mate.x+(p.x>p.mate.x?.75:-.75);p.tz=p.mate.z}}
        else{p.until=t+2.5+p.r()*5;p.idle=o.pre&&s<0&&p.r()<.6?o.pre:party&&!quiet&&p.r()<.7?(own||(p.r()<.5?'dance':'toast')):IDLE[p.r()*IDLE.length|0];p.want=(p.r()-.5)*1.4;if(p.idle==='chat'&&p.mate)p.want=Math.atan2(p.mate.x-p.x,p.mate.z-p.z)}}
      pose=p.idle}
    let moving=false;
    if(p.mode==='walk'&&!p.fixed){const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz),v=(p.kid?1.9:1)*(soon||peak?1.8:1);if(d<.08){p.mode='idle';p.until=t+1.5+p.r()*3.5;p.want=(p.r()-.5)*1.2}else{const k=Math.min(1,v*dt/d);p.x+=dx*k;p.z+=dz*k;p.want=Math.atan2(dx,dz);p.walk+=dt*v*(p.kid?8:7.5);moving=true}
      if(moving&&pose!=='carry'&&!(soon||peak))pose=o.pre==='carry'&&s<0?'carry':'stand'}
    for(const q of ps)if(q!==p&&!p.fixed){const dx=p.x-q.x,dz=p.z-q.z,d=dx*dx+dz*dz;if(d<.3&&d>1e-5){const f=(.3-d)*dt*4/Math.sqrt(d);p.x+=dx*f;p.z+=dz*f}}
    p.x=Math.max(-6.6,Math.min(6.6,p.x));p.z=Math.max(.45,Math.min(4.5,p.z));
    const T=(POSE[pose]||POSE.stand)(p,t),k=1-Math.exp(-dt*11);let da=p.want-p.face;da=Math.atan2(S(da),Math.cos(da));p.face+=da*(1-Math.exp(-dt*7));
    const sw=moving?S(p.walk)*.62:0;
    p.L[0]+=(T.L[0]+(moving?-sw*.7:0)-p.L[0])*k;p.L[1]+=(T.L[1]-p.L[1])*k;p.Rr[0]+=(T.R[0]+(moving?sw*.7:0)-p.Rr[0])*k;p.Rr[1]+=(T.R[1]-p.Rr[1])*k;
    p.aL.rotation.set(p.L[0],0,-p.L[1]);p.aR.rotation.set(p.Rr[0],0,p.Rr[1]);p.lL.rotation.x=sw;p.lR.rotation.x=-sw;
    p.hop+=((T.hop||0)-p.hop)*Math.min(1,k*2.4);p.lean+=((T.lean||0)-p.lean)*k;
    p.root.position.set(p.x,arcY(p.x)+p.hop*(p.kid?1:.85)+(moving?A(S(p.walk))*.045:0)+(p.fy||0),p.z);p.root.rotation.set(0,p.face,0);p.body.rotation.z=p.lean-(p.x/R);
    const bre=1+S(t*2.2+p.phase)*.012;p.body.scale.set(1/bre,bre,1/bre);
    p.head.rotation.x+=((T.look||0)+(T.nod||0)-p.head.rotation.x)*k;p.head.rotation.y=S(t*.7+p.phase*3)*.22;
    p.blink-=dt;if(p.blink<0)p.blink=2+p.r()*4;p.eyes.scale.y=p.blink<.12?.1:1;
    if(p.spark){p.spark.visible=s>-30&&!quiet;p.spark.children[0].rotation.y=t*13;const f=.8+.4*A(S(t*31+p.phase));p.spark.children[0].scale.set(f,1,f)}
  }}
