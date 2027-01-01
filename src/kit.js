import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {lean} from './light.js';
export const R=60;
export const arcY=x=>-(x*x)/(2*R);
export const rng=seed=>{let v=seed>>>0||1;return()=>{v=(v+0x6D2B79F5)|0;let t=Math.imul(v^v>>>15,1|v);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const solid=lean(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.73,metalness:0}));
export const shiny=lean(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.38}));
export const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const C=new THREE.Color(),E=new THREE.Euler(),Q=new THREE.Quaternion(),P=new THREE.Vector3(),SC=new THREE.Vector3();
const wet = lean(new THREE.MeshStandardMaterial({vertexColors:true, roughness:.21}));
const materials = {solid, shiny, glow, wet};
const blank=new THREE.BufferGeometry();
const still=new THREE.Matrix4(),white=new THREE.Color(1,1,1),plain={};

// The same shapes recur hundreds of times across adjacent towns. Keep one
// immutable copy. The moving-prop path still returns writable, unrolled data.
// Static scenery only notes what it needs: pack() makes it, a slice at a time.
const shapes = new Map();
function shape(builder,key,make) {
  return builder.site ? ()=>shared(key,make) : ()=>writable(shared(key,make));
}
function shared(key,make) {
  let src = shapes.get(key);
  if (!src) {
    src = make();
    if (shapes.size >= 640) shapes.delete(shapes.keys().next().value);
    shapes.set(key, src);
  }
  return src;
}
function writable(src) {
  if(src.index) return src;
  const g = new THREE.BufferGeometry();
  for (const attr of ['position','normal']) g.setAttribute(attr,src.attributes[attr].clone());
  return g;
}

// Static scenery is built in slices, so a town never costs a whole frame.
// Everything below a `yield` picks up where it left off (see diorama.js).
const SLICE=6000; // vertices between two yields, about 1 ms on a slow laptop
export function drain(steps) {
  for(;;) {
    const r=steps.next();
    if(r.done) return r.value;
  }
}

// Copy each unique vertex to its final buffer once. A building's footprint
// and its windows are known only after placement. Gather both in this pass
// and bake after *all* materials have been packed, including the glass.
// Moving props (no site) stay unrolled and writable: scenes animate them.
function* pack(parts,site) {
  let count=0,length=0,work=0;
  for(const part of parts) {
    // Extrusions, tubes and lathes are generated here, not in the scene pack.
    if(typeof part.g==='function') part.g=part.g();
    const g=part.g,n=g.attributes.position.count;
    length+=g.index?.count ?? n;
    count+=site ? n : g.index?.count ?? n;
    if(site && (work+=n+60)>SLICE) { work=0; yield; }
  }
  const p=new Float32Array(count*3),n=new Float32Array(count*3),c=new Float32Array(count*3);
  const indices=!site ? null : count>65535 ? new Uint32Array(length) : new Uint16Array(length);
  const bounds=new THREE.Box3(),normalMatrix=new THREE.Matrix3();
  let start=0,at=0;
  const order=[];
  for(const {g,m,o,col} of parts) {
    const {position,normal}=g.attributes;
    const elements=g.index?.array,src=o.tint,own=site ? null : g.attributes.color?.array;
    const vertices=site || !elements ? position.count : elements.length;
    const record=site && !o.surface && !o.wet && (o.glow ? !o.noPool : !o.noAO);
    if(site && o.glass && !g.boundingBox) g.computeBoundingBox();
    const P=position.array,N=normal.array,e=m.elements,q=normalMatrix.getNormalMatrix(m).elements;
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    for(let i=0;i<vertices;i++) {
      const vertex=site || !elements ? i : elements[i];
      const j=vertex*3,offset=(start+i)*3;
      const x=P[j],y=P[j+1],z=P[j+2],a=N[j],b=N[j+1],d=N[j+2];
      const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];
      p[offset]=X; p[offset+1]=Y; p[offset+2]=Z;
      if(X<x0) x0=X; if(X>x1) x1=X;
      if(Y<y0) y0=Y; if(Y>y1) y1=Y;
      if(Z<z0) z0=Z; if(Z>z1) z1=Z;
      const u=q[0]*a+q[3]*b+q[6]*d,v=q[1]*a+q[4]*b+q[7]*d,w=q[2]*a+q[5]*b+q[8]*d;
      const l=1/(Math.sqrt(u*u+v*v+w*w)||1);
      n[offset]=u*l; n[offset+1]=v*l; n[offset+2]=w*l;
      const f=src?.[i] ?? 1;
      c[offset]=col.r*f;
      c[offset+1]=col.g*f;
      c[offset+2]=col.b*f;
      if(own && !elements) {
        c[offset]=own[j]; c[offset+1]=own[j+1]; c[offset+2]=own[j+2];
      }
      if(site && o.glass) {
        const {min,max}=g.boundingBox;
        const t=(y-min.y)/Math.max(.001,max.y-min.y);
        // Amber at the socket, cream near the top, dimmer at grazing angles.
        const wax=.83+.21*Math.abs(d);
        c[offset]*=wax;
        c[offset+1]*=wax*(.64+.57*t);
        c[offset+2]*=wax*(.48+.92*t);
      }
    }
    if(record) {
      bounds.min.set(x0,y0,z0); bounds.max.set(x1,y1,z1);
      register(site,bounds,o,col);
    }
    // The audience is always in front. Draw the nearest things first and the
    // floors last (newest on top), so hidden pixels are never lit.
    if(site) order.push({elements,start,length:elements?.length ?? vertices,front:o.surface ? order.length-1e6 : z1});
    start+=vertices;
    if(site && (work+=vertices)>SLICE) { work=0; yield; }
  }
  order.sort((a,b)=>b.front-a.front);
  for(const {elements,start,length} of order) {
    if(elements) for(let j=0;j<length;j++) indices[at++]=start+elements[j];
    else for(let j=0;j<length;j++) indices[at++]=start+j;
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(p,3));
  geo.setAttribute('normal',new THREE.BufferAttribute(n,3));
  geo.setAttribute('color',new THREE.BufferAttribute(c,3));
  if(site) geo.setIndex(new THREE.BufferAttribute(indices,1));
  return geo;
}

// Scenes name their colours as text, thousands of times. Read each once.
const paints=new Map();
function paint(col) {
  if(col.isColor) return col;
  let c=paints.get(col);
  if(!c) {
    if(paints.size>2000) paints.clear();
    paints.set(col,c=new THREE.Color(col));
  }
  return c;
}

// One chamfer ring and shared normals along its edges. On taller façades
// extra interior samples let a lantern light just the adjacent masonry.
function block(w,h,d,radius) {
  const wall=w>.72 && h>.65 && d>.2;
  const nx=wall ? Math.min(12,2+Math.ceil(w/.36)) : 3;
  const ny=wall ? Math.min(12,2+Math.ceil(h/.36)) : 3;
  const g=new THREE.BoxGeometry(1,1,1,nx,ny,3);
  const {position,normal}=g.attributes;
  const v=new THREE.Vector3(),n=new THREE.Vector3();
  const bevel=Math.min(radius,w/2,h/2,d/2);
  const side=t=>Math.abs(t)>.499 ? Math.sign(t) : 0;
  const face=(t,count,size)=>THREE.MathUtils.clamp(t*count/(count-2),-.5,.5)*(size-2*bevel);
  for(let i=0;i<position.count;i++) {
    v.fromBufferAttribute(position,i);
    n.set(side(v.x),side(v.y),side(v.z)).normalize();
    normal.setXYZ(i,n.x,n.y,n.z);
    v.set(face(v.x,nx,w),face(v.y,ny,h),face(v.z,3,d)).addScaledVector(n,bevel);
    position.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
}

export class B {
  constructor() {
    this.a = {solid:[], shiny:[], glow:[], wet:[]};
    this.st = [new THREE.Matrix4()];
  }
  geo(g,col,x=0,y=0,z=0,o={}) {
    const s = o.s ?? 1;
    const m = new THREE.Matrix4().compose(P.set(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),
      SC.set((o.sx??1)*s,(o.sy??1)*s,(o.sz??1)*s));
    m.premultiply(this.st.at(-1));
    C.copy(paint(col)).multiplyScalar(o.glow||1);
    const list=this.a[o.glow?'glow':o.wet?'wet':o.shiny?'shiny':'solid'];
    if(!this.site && typeof g!=='function' && !g.index) {
      // A scene may go on painting its own unrolled geometry after this call.
      const n=g.attributes.position.count,c=new Float32Array(n*3);
      for(let i=0;i<n;i++) C.toArray(c,i*3);
      if(o.tint) for(let i=0;i<c.length;i++) c[i]*=o.tint[i/3|0] ?? 1;
      g.applyMatrix4(m).setAttribute('color',new THREE.BufferAttribute(c,3));
      list.push({g,m:still,o:plain,col:white});
      return this;
    }
    list.push({g,m,o,col:C.clone()});
    return this;
  }
  box(w,h,d,c,x,y,z,o={}) {
    const min=Math.min(w,h,d);
    const radius=o.glow||o.hard ? 0 : o.bevel ?? (min<.12 ? 0 : Math.min(.055,min*.2));
    const segments=o.seg || (this.site ? 1 : 2);
    if(!radius && this.site) {
      const g=shape(this,'unit-box',()=>new THREE.BoxGeometry());
      return this.geo(g,c,x,y+(o.mid?0:h/2),z,{...o,sx:w*(o.sx??1),sy:h*(o.sy??1),sz:d*(o.sz??1)});
    }
    const g=shape(this,'b'+[w,h,d,radius,segments],()=>{
      if(!radius) return new THREE.BoxGeometry(w,h,d);
      return segments===1 ? block(w,h,d,radius) : new RoundedBoxGeometry(w,h,d,segments,radius);
    });
    return this.geo(g,c,x,y+(o.mid?0:h/2),z,o);
  }
  cyl(a,b,h,c,x,y,z,o={}) {
    const n=o.n||14;
    if(this.site && a===b) {
      const g=shape(this,'unit-pole'+n,()=>new THREE.CylinderGeometry(1,1,1,n));
      return this.geo(g,c,x,y+(o.mid?0:h/2),z,{...o,sx:a*(o.sx??1),sy:h*(o.sy??1),sz:b*(o.sz??1)});
    }
    return this.geo(shape(this,'c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),c,x,y+(o.mid?0:h/2),z,o);
  }
  cone(r,h,c,x,y,z,o={}) {return this.cyl(0,r,h,c,x,y,z,{n:12,...o})}
  sph(r,c,x,y,z,o={}) {
    const n=o.n||14,m=o.m||10;
    if(this.site) {
      const g=shape(this,'unit-sphere'+[n,m],()=>new THREE.SphereGeometry(1,n,m));
      return this.geo(g,c,x,y,z,{...o,s:r*(o.s??1)});
    }
    return this.geo(shape(this,'s'+[r,n,m],()=>new THREE.SphereGeometry(r,n,m)),c,x,y,z,o);
  }
  dome(r,c,x,y,z,o={}){return this.geo(shape(this,'d'+[r,o.n||18,o.cut||.5],()=>new THREE.SphereGeometry(r,o.n||18,10,0,Math.PI*2,0,Math.PI*(o.cut||.5))),c,x,y,z,o)}
  tor(r,t,c,x,y,z,o={}){return this.geo(shape(this,'t'+[r,t,o.m||8,o.n||28,o.arc||0],()=>new THREE.TorusGeometry(r,t,o.m||8,o.n||28,o.arc||Math.PI*2)),c,x,y,z,o)}
  cap(r,l,c,x,y,z,o={}){return this.geo(shape(this,'p'+[r,l,o.n||10],()=>new THREE.CapsuleGeometry(r,l,4,o.n||10)),c,x,y,z,o)}
  lathe(pts,c,x=0,y=0,z=0,o={}){const v=pts.map(p=>new THREE.Vector2(p[0],p[1]));return this.geo(()=>new THREE.LatheGeometry(v,o.n||20),c,x,y,z,o)}
  ext(pts,d,c,x,y,z,o={}) {
    const v=pts.map(p=>new THREE.Vector2(...p));
    return this.geo(()=>new THREE.ExtrudeGeometry(new THREE.Shape(v),{depth:d,bevelEnabled:!!o.bevel,
      bevelSize:o.bevel,bevelThickness:o.bevel,bevelSegments:1}).translate(0,0,-d/2),c,x,y,z,o);
  }
  tube(pts,r,c,o={}) {
    const v=pts.map(p=>new THREE.Vector3(...p));
    return this.geo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),o.seg||24,r,6),c,0,0,0,o);
  }
  rod(a,b,r,c,o={}) {
    const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),l=d.length();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;
    if(this.site && !o.rx && !o.ry && !o.rz && o.sx==null && o.sy==null && o.sz==null) {
      const angles=new THREE.Euler().setFromQuaternion(q);
      return this.cyl(r,r,l,c,x,y,z,{...o,n:6,mid:true,rx:angles.x,ry:angles.y,rz:angles.z});
    }
    return this.geo(new THREE.CylinderGeometry(r,r,l,6).applyQuaternion(q),c,x,y,z,o);
  }
  at(x,y,z,o,fn) {
    const m=new THREE.Matrix4().compose(P.set(x,y,z),Q.setFromEuler(E.set(o.rx||0,o.ry||0,o.rz||0)),
      SC.setScalar(o.s||1));
    this.st.push(m.premultiply(this.st.at(-1)));
    try { fn(this); } finally { this.st.pop(); }
    return this;
  }
  // set something on the curved stage at x
  on(x,z,o,fn){return this.at(x,arcY(x),z,{...o,rz:(o.rz||0)-x/R},fn)}
  mesh(shadow=true) {return drain(this.meshSteps(shadow))}
  // A moving prop whose geometry is made on first use. `later` collects one
  // function per part, for whoever wants to spread that work.
  prop(later) {
    const group=new THREE.Group();
    for(const [k,m] of Object.entries(materials)) {
      const parts=this.a[k];
      if(!parts.length) continue;
      const mesh=new THREE.Mesh(blank,m);
      const settle=value=>Object.defineProperty(mesh,'geometry',{value,writable:true,enumerable:true,configurable:true});
      Object.defineProperty(mesh,'geometry',{configurable:true,enumerable:true,set:settle,
        get:()=>settle(drain(pack(parts))).geometry});
      if(k!=='glow') {
        mesh.castShadow=k!=='wet';
        mesh.receiveShadow=true;
      }
      later.push(()=>mesh.geometry);
      group.add(mesh);
    }
    return group;
  }
  *meshSteps(shadow=true) {
    const group=new THREE.Group();
    for(const [k,m] of Object.entries(materials)) {
      if(!this.a[k].length) continue;
      const mesh=new THREE.Mesh(yield* pack(this.a[k],this.site),m);
      if(k!=='glow' && shadow) {
        mesh.castShadow=k!=='wet';
        mesh.receiveShadow=true;
      }
      group.add(mesh);
      if(this.site) yield;
    }
    if(this.site) for(const {geometry,material} of group.children) {
      if(material!==wet) yield* bake(geometry,this.site,material===glow);
    }
    return group;
  }
}
export const shade=(h,k)=>'#'+new THREE.Color(h).lerp(new THREE.Color(k<0?'#000':'#fff'),Math.abs(k)).getHexString();

// A small local light and occlusion grid, built only for static scenery.
// Coordinates follow the builder's current transform, including the stage arc.
function insert(site, entry, rx, rz) {
  for(let i=Math.floor(entry.x-rx);i<=entry.x+rx;i++)
    for(let j=Math.floor(entry.z-rz);j<=entry.z+rz;j++)
      (site.cells[(i+32)*64+j+32]??=[]).push(entry);
}
function lightAt(site,x,y,z,r,col,power) {
  insert(site,{x,y,z,inv:1/(r*r),colour:new THREE.Color(col).multiplyScalar(power)},r,r);
}
export function pool(b,x,z,r=1.6,col='#FFAE55',power=.32,y=.25) {
  if(!b.site) return;
  const m=b.st.at(-1);
  P.set(x,y,z).applyMatrix4(m);
  lightAt(b.site,P.x,b.st.length===1 ? y : P.y-arcY(P.x),P.z,r*m.getMaxScaleOnAxis(),col,power);
}
function occluder(site,x,z,w,d,h) {
  const edge=w+d>1.3 ? .55 : .29;
  const obj={x,z,w:w*.5,d:d*.5,h,edge};
  insert(site,obj,obj.w+edge,obj.d+edge);
  site.feet.push(obj);
}
export function footprint(b,x,z,w,d) {
  if(!b.site) return;
  const m=b.st.at(-1),e=m.elements;
  P.set(x,0,z).applyMatrix4(m);
  occluder(b.site,P.x,P.z,Math.abs(e[0])*w+Math.abs(e[8])*d,Math.abs(e[2])*w+Math.abs(e[10])*d,1);
}
function register(site,{min:a,max:b},o,col) {
  const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,w=b.x-a.x,d=b.z-a.z,h=b.y-a.y,y=a.y-arcY(x);
  if(o.glow) {
    // Tall, warm glowing panes, including windows in custom architecture.
    if(!o.noPool && h>.13 && y<2.8 && w>.09 && w<1.6 && d<.65 && col.r>col.b*1.6)
      lightAt(site,x,y+h*.45,b.z+.13,Math.min(1.45,.68+w),'#FFA34B',.17);
  } else if(y<.115 && y+h>.15 && h>.14 && w>.035 && d>.035 && w<7 && d<5 && !o.noAO) {
    occluder(site,x,z,w,d,y+h);
  }
}
const haze = new THREE.Color('#536B98');
function* bake(g,site,emissive) {
  const {position,normal,color}=g.attributes;
  const p=position.array,n=normal.array,c=color.array;
  for(let i=0;i<p.length;i+=3) {
    if(i%(SLICE*3)===SLICE*3-3) yield;
    const x=p[i],z=p[i+2],fog=Math.min(.18,Math.max(0,(-z-2)*.036));
    if(emissive) {
      const v=1-1.42*fog;
      c[i]*=v; c[i+1]*=v; c[i+2]*=v;
      continue;
    }
    const y=p[i+1]-arcY(x),ny=n[i+1];
    let shadow=ny<-.4 ? .71 : 1;
    let r=0,green=0,blue=0;
    if(y<4.4) {
      const list=site.cells[(Math.floor(x)+32)*64+Math.floor(z)+32];
      if(ny<.7 && y<.27) shadow*=.72+.28*Math.max(0,y)/.27;
      if(list) for(const a of list) {
        const dx=x-a.x,dz=z-a.z;
        if(a.colour) {
          const dy=y-a.y, f=1-(dx*dx+dz*dz+dy*dy*.72)*a.inv;
          if(f<=0) continue;
          const k=f*f;
          r+=a.colour.r*k; green+=a.colour.g*k; blue+=a.colour.b*k;
        } else if(y<.23 && ny>.65 && y<a.h-.04) {
          const u=Math.max(0,Math.abs(dx)-a.w),v=Math.max(0,Math.abs(dz)-a.d);
          const f=Math.max(0,1-Math.sqrt(u*u+v*v)/a.edge);
          shadow=Math.min(shadow,1-.42*f*f);
        }
      }
    }
    const k=shadow*(1-fog);
    // Dark blue cloth absorbs amber. Broad, pale horizontal surfaces return it.
    const floor=y<.29 && ny>.58;
    const reflect=floor ? 1.42 : Math.min(.95,.06+c[i]*1.64);
    c[i]=(c[i]+Math.min(.86,r*reflect))*k+haze.r*fog;
    c[i+1]=(c[i+1]+Math.min(.35,green*reflect*.91))*k+haze.g*fog;
    c[i+2]=(c[i+2]*(1-Math.min(.53,r*reflect*.89))+Math.min(.13,blue))*k+haze.b*fog;
  }
}
// Shared architecture and dressing. Nested helpers use parent-local coordinates.
const ink='#1B2944', wood='#884831', honey='#CD8051', brass='#EAB568', ivory='#FFE5BD';
const snowWhite='#C4DAF5', fir='#296864', red='#D95642';
const tiny={n:7,m:4},hard={hard:1}, trim={hard:1,noAO:1};
const warm=['#FFCC74','#FFA950','#FFDE9A'];
const pair=[-1,1];
const {PI,sin,cos}=Math;
function place(b,x,z,o,fn) {
  const local=b.st.length>1 || o.local;
  const y=(o.y??0)+(local?0:arcY(x));
  return b.at(x,y,z,{...o,rz:(o.rz||0)-(local?0:x/R)},fn);
}
function pane(b,x,y,z,w,h,on,colour,frame) {
  b.box(w+.064,h+.065,.055,ink,x,y-.03,z+.016,trim);
  b.box(w,h,.025,on?colour:'#354868',x,y,z+.041,on?{glow:colour===warm[1]?.85:1.13,glass:true}:trim);
  b.box(w+.107,.044,.116,frame,x,y-.046,z+.041,trim);
  b.box(.023,h,.032,frame,x,y,z+.059,trim);
  if(h>.35) b.box(w,.022,.035,frame,x,y+h*.63,z+.059,trim);
}
export function house(b,x,z,w,h,d,col,roof='#5C2A24',type='tri',o={}) {
  const r=o.r||rng((x*97+z*13+h*31)*10|0);
  const ledge=shade(col,.17),dark=shade(col,-.46),front=d/2;
  return b.on(x,z,{ry:o.ry||0},b=>{
    b.box(w,h+.4,d,col,0,-.4,0);
    b.box(w+.03,.16,d+.05,dark,0,-.02,0,hard);
    b.box(w+.1,.085,d+.1,ledge,0,h-.09,0,hard);
    b.box(w+.13,.04,d+.12,shade(roof,-.36),0,h-.02,0,trim);
    if(type==='tri') {
      const g=w*.53;
      b.ext([[-w/2,0],[0,g],[w/2,0]],d,col,0,h,0,{bevel:.014});
      const a=Math.atan(2*g/w),l=Math.hypot(w/2,g)+.16;
      for(const s of pair) {
        b.at(s*w*.25,h+g*.5,0,{rz:-s*a},b=>{
          b.box(l,.095,d+.25,roof,0,0,0,{bevel:.023});
          if(o.snow) b.box(l+.025,.081,d+.29,snowWhite,0,.088,0,{bevel:.03});
          else for(let j=0;j<4;j++) b.box(.035,.024,d+.26,shade(roof,.055),l*(j-1.6)/4,.089,0,trim);
        });
      }
      b.box(.11,.11,d+.3,o.snow?snowWhite:shade(roof,.08),0,h+g+.045,0,{bevel:.025});
      if(w>1.12) pane(b,0,h+.075,front,.18,.2,r()<.5,warm[0],ledge);
      if(o.chimney??(r()<.52)) chimney(b,-w*.31,-.17,{y:h+g*.32,h:.54,c:dark,snow:o.snow});
    } else if(type==='step') {
      for(let i=0;i<3;i++) {
        const a=w*(.73-i*.234),y=h+i*w*.17;
        b.box(a,w*.17,d,col,0,y,0,hard);
        b.box(a+.06,.053,d+.07,o.snow?snowWhite:ledge,0,y+w*.17-.035,0,trim);
      }
    } else if(type==='hip') {
      b.cone((w+.25)*.71,w*.45,roof,0,h,0,{ry:PI/4,sz:(d+.25)/(w+.25),n:4});
    } else if(type==='flat') {
      b.box(w+.16,.1,d+.16,o.snow?snowWhite:roof,0,h,0,{bevel:.024});
      b.box(w*.49,.14,d*.46,dark,-w*.13,h+.082,-.075,hard);
      b.box(w*.49+.05,.04,d*.46+.06,ledge,-w*.13,h+.22,-.075,trim);
    }
    const nx=Math.max(1,Math.round(w/.59)),ny=Math.max(1,Math.floor((h-.12)/.65));
    const dx=w/nx,dy=(h-.16)/ny;
    for(let j=0;j<ny;j++) {
      let on=false;
      for(let i=0;i<nx;i++) {
        const X=(i+.5-nx/2)*dx;
        if(!j && o.door && Math.abs(X)<.4) continue;
        if(!(i%2) || r()>.35) on=r()<(o.lit??.48);
        pane(b,X,.19+j*dy,front,Math.min(.29,dx*.46),Math.min(.395,dy*.54),on,warm[r()*3|0],ledge);
      }
    }
    if(o.door) {
      b.box(.48,.69,.08,ink,0,0,front+.02,hard);
      b.box(.38,.625,.04,o.door,0,0,front+.065,hard);
      b.box(.28,.158,.024,warm[0],0,.425,front+.1,{glow:1.14});
      b.box(.58,.073,.25,ledge,0,0,front+.1,hard);
      b.sph(.025,brass,.123,.285,front+.1,tiny);
      pool(b,0,front+.28,1.14,'#FFA957',.29);
    }
  });
}
export function chimney(b,x,z,o={}) {
  const {h=.56,w=.22,c=wood}=o;
  return place(b,x,z,o,b=>{
    b.box(w,h,w,c,0,0,0);
    b.box(w+.07,.079,w+.07,o.snow?snowWhite:shade(c,.1),0,h-.055,0,{bevel:.018});
    b.box(w*.68,.01,w*.68,ink,0,h+.026,0,trim);
  });
}
export function dormer(b,x,z,o={}) {
  return place(b,x,z,o,b=>{
    const {w=.52,c=honey,roof=ink}=o;
    b.box(w,.46,.54,c,0,0,0,hard);
    b.ext([[-w/2,0],[0,.24],[w/2,0]],.54,c,0,.45,0);
    for(const s of pair) b.box(Math.hypot(w/2,.24)+.1,.07,.63,roof,s*w*.25,.54,0,{rz:-s*Math.atan(.48/w)});
    pane(b,0,.095,.27,w*.52,.31,o.lit??true,warm[0],ivory);
  });
}
export function archWindow(b,x,z,o={}) {
  const {w=.44,h=.78,c=ivory,lit=true,glass=warm[0]}=o;
  return place(b,x,z,o,b=>{
    const r=Math.min(w*.5,h*.6);
    function arch(radius,wall,z,c,opts) {
      const pts=[[-radius,0],[radius,0]];
      for(let i=0;i<=10;i++) pts.push([cos(i*PI/10)*radius,wall+sin(i*PI/10)*radius]);
      b.ext(pts,.026,c,0,0,z,opts);
    }
    arch(r+.067,h-r,0,c,trim);
    arch(r+.028,h-r,.018,ink,trim);
    arch(r,h-r,.038,lit?glass:'#304063',lit?{glow:1.08,glass:true}:trim);
    b.box(.032,h,.035,ink,0,0,.062,trim);
    b.box(w,.033,.036,ink,0,h-r,.062,trim);
    b.box(w+.16,.06,.17,c,0,-.043,.044,trim);
  });
}
export function balcony(b,x,z,o={}) {
  return place(b,x,z,o,b=>{
    const {w=1.38,d=.43,c=ink}=o;
    b.box(w,.09,d,o.base||'#BCA58D',0,-.07,d/2,{bevel:.021});
    railing(b,0,d-.04,{c,w:w-.09,h:.46});
    for(const s of pair) {
      b.box(.04,.04,d,c,s*(w/2-.045),.42,d/2,trim);
      b.rod([s*w*.34,-.31,0],[s*w*.34,-.05,d*.75],.047,c);
    }
  });
}

// Bend the lower skirt up between boughs. The snow follows the same rhythm.
function bough(b,profile,c,y,angle) {
  b.geo(()=>{
    const g=new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),16);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++) {
      const a=2*PI*Math.floor(i/profile.length)/16;
      const k=sin(5*a+angle)+.47*sin(3*a-angle);
      const lower=i%profile.length<3;
      const f=1+k*(lower?.046:.017);
      p.setXYZ(i,p.getX(i)*f,p.getY(i)+(lower?.026*k:0),p.getZ(i)*f);
    }
    g.computeVertexNormals();
    return g;
  },c,0,y,0,{ry:angle,noAO:true});
}
export const spruce=(b,x,z,s=1,snow=0,lights=0)=>b.on(x,z,{s},b=>{
  b.cyl(.084,.13,.55,wood,0,-.12,0,{n:8});
  const needles=['#195348','#226359','#30766A','#3B8074'];
  for(let i=0;i<4;i++) {
    const y=.28+i*.438,r=.74-i*.135;
    bough(b,[[0,0],[r*.89,.024],[r,.082],[r*.72,.24],[r*.28,.59],[0,.82]],needles[i],y,i);
    if(snow) bough(b,[[0,.181],[r*.779,.198],[r*.858,.231],[r*.427,.52],[r*.138,.77],[0,.855]],
      snowWhite,y,i);
    if(lights) {
      const colors=['#FFE197','#F87350','#73DBCE'];
      const n=6-i;
      for(let j=0;j<n;j++) {
        const a=(j+.45)*PI/n,rr=r*.956;
        b.sph(.045,colors[(i+j)%3],cos(a)*rr,y+.142+.026*sin(a*4),sin(a)*rr,{glow:1.55,n:7,m:4});
      }
    }
  }
  if(lights) {
    const star=Array.from({length:10},(_,i)=>[sin(i*PI/5)*(i%2?.077:.166),cos(i*PI/5)*(i%2?.077:.166)]);
    b.ext(star,.06,'#FFE29A',0,2.51,0,{glow:1.8});
    pool(b,0,.31,1.15,'#FFB568',.19);
  }
  if(snow) snowbank(b,.03,.08,{w:.83,d:.57,h:.11});
});

// A folded, tapered palm blade with a scalloped edge and a lighter midrib.
function palmBlade() {
  const pos=[],indices=[];
  for(let i=0;i<=10;i++) {
    const t=i*.1,arch=sin(PI*t),x=t*1.27,y=.41*arch-.23*t;
    const w=arch*(i%2?.192:.137)+.006;
    pos.push(x,y+.028,0, x+.078*arch,y-.068*arch,w, x,y-.046,0, x+.078*arch,y-.068*arch,-w);
    if(i===0) continue;
    for(let j=0;j<4;j++) {
      const a=i*4+j,b=i*4+(j+1)%4;
      indices.push(a-4,b-4,a, b-4,b,a);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export const palm=(b,x,z,s=1)=>b.on(x,z,{s},b=>{
  b.tube([[0,-.2,0],[.12,.9,0],[.3,1.8,0],[.36,2.5,0]],.106,'#936249',{seg:9});
  for(let j=0;j<8;j++) b.cyl(.105,.127,.065,'#B87E50',j*.047,.19+j*.292,0,{n:8,rz:-.14});
  for(let i=0;i<10;i++) {
    const c=['#379470','#247965','#409C70'][i%3];
    b.geo(shape(b,'frond',palmBlade),c,.36,2.47,0,{ry:i*2.4,rz:i%2?.24:-.257,s:.96+.098*cos(i)});
  }
  for(const a of [-1,0,1]) b.sph(.126,'#B47A45',.36+.145*a,2.29+.1*Math.abs(a),.08,tiny);
});
export const tree=(b,x,z,s=1,c='#2F7A5E',dots)=>b.on(x,z,{s},b=>{
  b.cyl(.074,.141,1,wood,0,-.12,0,{n:9});
  for(const a of pair) b.rod([0,.43,0],[a*.38,1.02,.04],.055,wood);
  for(const [x,y,z,r,f] of [[0,1.42,0,.544,.043],[-.34,1.14,-.12,.46,-.08],[.39,1.1,.05,.398,0],
    [-.18,.99,.25,.426,-.18],[.16,1.29,.34,.34,.027],[-.4,1.46,.11,.306,.06]]) {
    b.sph(r,shade(c,f),x,y,z,{n:10,m:6,sy:.94});
  }
  if(dots) for(let i=0;i<15;i++) {
    const a=i*2.4;
    b.sph(.06,dots,cos(a)*.59,1.18+sin(i*1.7)*.34,.19+Math.abs(sin(a))*.44,tiny);
  }
});

export function lantern(b,x,z,o={}) {
  const {c='#FFDC8C',style='cage',frame=ink}=o;
  return place(b,x,z,o,b=>{
    if(style==='paper') {
      b.sph(.148,c,0,.196,0,{sy:1.26,n:10,m:7,glow:1.46,noPool:true,glass:true});
      for(const a of pair) {
        b.cyl(.104,.104,.04,frame,0,.174+.158*a,0,{n:8});
        b.cyl(.14,.14,.012,shade(c,-.3),0,.19+.072*a,0,{glow:.93,n:10});
      }
      b.cyl(.02,.036,.079,brass,0,-.061,0,{n:6});
    } else {
      b.cyl(.147,.126,.055,frame,0,0,0,{n:8});
      b.cyl(.12,.092,.25,c,0,.043,0,{n:8,glow:1.94,noPool:true,glass:true});
      b.cyl(.097,.094,.069,'#FFAD48',0,.044,0,{n:8,glow:1.32});
      b.cyl(.122,.119,.039,'#FFF1BA',0,.242,0,{n:8,glow:1.86});
      for(const a of pair) for(const d of pair) b.rod([a*.077,.04,d*.077],[a*.098,.30,d*.098],.013,frame);
      b.cyl(.066,.196,.099,frame,0,.288,0,{n:8});
      b.sph(.047,brass,0,.397,0,tiny);
    }
    if(o.pool!==false) pool(b,0,.06,1.08,'#FFB04C',.39,.21);
  });
}
export function streetlamp(b,x,z,o={}) {
  const {h=2.16,style='cage',frame=ink,c='#FFDB91'}=o;
  return place(b,x,z,o,b=>{
    b.cyl(.105,.157,.109,frame,0,0,0,{n:10});
    b.cyl(.056,.097,.32,frame,0,.072,0,{n:9});
    b.cyl(.036,.054,h-.55,frame,0,.26,0,{n:9});
    for(const y of [.34,h-.44]) b.cyl(.065,.065,.039,brass,0,y,0,{n:8});
    const arm=style==='swan'?.43:0;
    if(arm) {
      b.tube([[0,h-.32,0],[.04,h+.076,0],[.25,h+.174,0],[arm,h+.037,0]],.04,frame,{seg:9});
      b.cyl(.06,.269,.153,frame,arm,h-.109,0,{n:12});
      b.sph(.14,c,arm,h-.16,0,{glow:1.89,sy:.74,n:10,m:6,noPool:true,glass:true});
    } else if(style==='globe') {
      b.cyl(.117,.052,.11,frame,0,h-.33,0,{n:10});
      b.sph(.159,c,0,h-.14,0,{glow:1.81,n:12,m:8,noPool:true,glass:true});
    } else lantern(b,0,0,{y:h-.356,style,frame,c,pool:false});
    pool(b,arm,.22,1.97,'#FFB357',.51,.27);
    pool(b,arm,0,1.42,'#FFC773',.27,h-.25);
  });
}
export const lamp=(b,x,z,c='#FFDB91',style='cage')=>
  streetlamp(b,x,z,typeof c==='object' && !c.isColor ? c : {c,style});

function line(b,x0,x1,y,z,sag,n,fn) {
  const pt=u=>{
    const x=x0+(x1-x0)*u;
    return [x,y+(b.st.length===1 ? arcY(x) : 0)-sag*4*u*(1-u),z];
  };
  b.tube([0,.25,.5,.75,1].map(pt),.017,ink,{seg:16});
  for(let i=1;i<n;i++) fn(i,...pt(i/n));
}
const festive=['#FFD27A','#FF796B','#7FD1C7','#F2A7C3'];
export function bulbs(b,x0,x1,y,z,n=16,sag=.7,c=festive) {
  line(b,x0,x1,y,z,sag,n,(i,x,y,z)=>{
    b.cyl(.03,.036,.058,ink,x,y-.06,z,{n:6});
    b.sph(.062,c[i%c.length],x,y-.101,z,{glow:1.4,n:8,m:5,sy:1.17,glass:true});
    if(i%4===2) pool(b,x,z,1.2,'#FFAD59',.082,y-.42);
  });
}
export function lanternString(b,x0,x1,y,z,o={}) {
  const {n=8,sag=.45,colors=['#FF704C','#FFDD89'],s=1}=o;
  line(b,x0,x1,y,z,sag,n+1,(i,x,y,z)=>{
    lantern(b,x,z,{y:y-.373*s,local:true,style:o.style||'paper',s,c:colors[(i-1)%colors.length]});
    if(i%3===2) pool(b,x,z,1.58,'#FF9F57',.19);
  });
}
export function bunting(b,x0,x1,y,z,o={}) {
  const {n=12,sag=.47,colors=festive}=o;
  const w=Math.min(.205,Math.abs(x1-x0)/(n+1)*.38);
  line(b,x0,x1,y,z,sag,n+1,(i,x,y,z)=>{
    b.ext([[-w,0],[w,0],[0,-w*1.67]],.025,colors[i%colors.length],x,y,z,
      {rz:Math.atan((i/(n+1)-.5)*8*sag/(x1-x0)),rx:.18*sin(i)});
  });
}
export const flag=(b,x,z,h,stripes,vert=false)=>b.on(x,z,{},b=>{
  b.cyl(.03,.03,h,'#D8DEEC',0,0,0,{n:6});
  const w=.9/stripes.length,d=.55/stripes.length;
  stripes.forEach((c,i)=>{
    if(vert) b.box(w,.55,.03,c,.03+w*(i+.5),h-.6,0,trim);
    else b.box(.9,d,.03,c,.48,h-.05-d*(i+1),0,trim);
  });
});
export const table=(b,x,z,c=wood)=>b.on(x,z,{},b=>{
  b.box(1.3,.07,.7,c,0,.62,0,{bevel:.025});
  b.box(1.16,.103,.58,shade(c,-.29),0,.525,0,hard);
  for(const a of pair) {
    for(const d of pair) b.cyl(.045,.033,.59,c,a*.55,0,d*.25,{n:6});
    b.box(.061,.077,.55,c,a*.55,.18,0,hard);
  }
  b.box(1.27,.018,.69,shade(c,.12),0,.666,0,hard);
});
export function snowbank(b,x,z,o={}) {
  const {w=1.36,d=.71,h=.17,c=snowWhite}=o;
  return place(b,x,z,o,b=>{
    for(const [a,f,k] of [[-.25,.29,.7],[.02,.37,1],[.31,.22,.59]])
      b.sph(1,c,a*w,-.016,a*.32*d,{sx:w*f,sy:h*k,sz:d*f*1.33,n:10,m:5,noAO:true});
  });
}

// Floors use a single tinted mesh. Fold the outer edge down into each
// joint so the paving catches a thin crescent of moonlight without decals.
function flooring(def,col) {
  if(def.floor) return def.floor;
  const {r,g,b}=new THREE.Color(col);
  if(def.snow>.18 || (def.wear==='winter' && b>.7 && r>.44)) return 'snow';
  if(g>r && g>b) return 'grass';
  if(def.wear==='summer' && r>g*1.6 && g>b*1.45) return 'sand';
  if(def.reg==='me' && r>b) return 'sandstone';
  if(def.wear==='winter' && def.reg==='eu') return 'setts';
  return 'paving';
}
const pitch={setts:[.44,.29],paving:[.72,.44],sandstone:[.87,.55],planks:[2.15,.24],basalt:[.62,.31]};
function floorMesh(b,x0,x1,z0,z1,col,h,style) {
  const pos=[],tint=[],indices=[],rand=b.site.random;
  function vertex(x,z,v,dy=0) {
    pos.push(x,arcY(x)+h+dy,z);
    return tint.push(v)-1;
  }
  function tri(a,b,c) { indices.push(a,b,c); }
  if(pitch[style]) {
    const [dx,dz]=pitch[style],rows=Math.ceil((z1-z0)/dz);
    for(let row=0; row<rows; row++) {
      const back=z0+row*(z1-z0)/rows, front=z0+(row+1)*(z1-z0)/rows;
      const width=style==='setts' && back<3.95 && back>.35 ? dx*1.75 : dx;
      const gap=style==='planks' ? .014 : .019;
      let left=x0;
      for(let j=0;left<x1;j++) {
        let right=Math.min(x1,left+width*(j===0 && row%2 ? .5 : 1));
        if(x1-right<.11) right=x1;
        const v=(.93+rand()*.14)*(style==='basalt' && row%5===1 ? 1.48 : 1);
        const ring=(d,t,y)=>[vertex(left+d,back+d,t,y),vertex(left+d,front-d,t,y),
          vertex(right-d,front-d,t,y),vertex(right-d,back+d,t,y)];
        const outer=ring(0,v*.66,-.002),inner=ring(gap,v,0);
        const mid=vertex((left+right)*.5,(front+back)*.5,v);
        for(let i=0;i<4;i++) {
          const j=(i+1)%4;
          tri(outer[i],outer[j],inner[j]);
          tri(outer[i],inner[j],inner[i]);
          tri(inner[i],inner[j],mid);
        }
        left=right;
      }
    }
  } else {
    const step=z1<-1 ? .42 : .22;
    const nx=Math.ceil((x1-x0)/step),nz=Math.ceil((z1-z0)/step);
    let prev;
    for(let i=0;i<=nz;i++) {
      const row=[],z=z0+i*(z1-z0)/nz;
      for(let j=0;j<=nx;j++) {
        const x=x0+j*(x1-x0)/nx;
        const f=style==='sand' ? Math.sin(z*12+Math.sin(x*3+z)*1.3+x) : Math.sin(x*2+Math.cos(z*4));
        const amp=style==='sand'?.009:style==='grass'?.012:.003;
        row.push(vertex(x,z,1+f*amp*5+(rand()-.5)*.045,amp*f));
        if(i && j) {
          tri(prev[j-1],row[j-1],row[j]);
          tri(prev[j-1],row[j],prev[j]);
        }
      }
      prev=row;
    }
  }
  b.geo(()=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  },col,0,0,0,{surface:true,tint});
}
function bend(g) {
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+arcY(p.getX(i)));
  g.computeVertexNormals();
  return g;
}
export function slab(b,x0,x1,z0,z1,col,h=.02,o={}) {
  const w=x1-x0,d=z1-z0;
  const tone=new THREE.Color(col);
  const water=o.water ?? (!o.floor && (o.shiny || (z1<0 && tone.b>tone.r*1.8)));
  const top=b.site && !o.glow && !water && d>.45 && w>.65 && (o.floor||z1>-.9) && h<.65;
  if(b.site && d>.12 && w>.18 && !o.glow) b.site.surfaces.push({x0,x1,z0,z1,h,water});
  if(top) {
    const style=o.floor ?? (d>3 && w>7 ? b.site.floor : 'plain');
    floorMesh(b,x0,x1,z0,z1,col,h,style);
  }
  const n=Math.max(2,Math.ceil(w/.65));
  const g=()=>bend(new THREE.BoxGeometry(w,.3,d,n,1,1).translate((x0+x1)/2,h-.15-(top?.013:0),(z0+z1)/2));
  return b.geo(g,col,0,0,0,{...o,wet:water,surface:true});
}
export function surfaceAt(site,x,z) {
  let top=null;
  for(const s of site.surfaces) {
    if(x>=s.x0 && x<=s.x1 && z>=s.z0 && z<=s.z1 && (!top||s.h>=top.h)) top=s;
  }
  return top;
}
export function ground(b,col,rim='#141E42',W=15,def={},seed=0) {
  const floor=flooring(def,col);
  b.site={floor,random:rng(seed+938),surfaces:[],feet:[],cells:new Array(4096).fill(null)};
  const base=new THREE.Color(col);
  if(floor==='snow') base.lerp(new THREE.Color('#A2BCE6'),.72);
  else if(base.r+base.g+base.b>1.45) base.multiplyScalar(.81);
  const edge=new THREE.Color(rim).lerp(new THREE.Color('#162442'),.48);
  b.geo(()=>bend(new THREE.BoxGeometry(W+.04,2.2,15,38,1,1).translate(0,-1.12,-2.4)),edge,0,0,0,{surface:true});
  floorMesh(b,-W/2,W/2,-9.9,-1.65,base,0,'plain');
  floorMesh(b,-W/2,W/2,-1.65,4.92,base,0,floor);
  const course=base.clone().lerp(edge,.26);
  slab(b,-W/2,W/2,4.86,5.155,edge,.008);
  for(let j=0;j<16;j++) {
    const x=(j-7.5)*W/16;
    b.on(x,5,{},b=>b.box(W/16-.013,.145,.32,course.clone().multiplyScalar(.9+.16*b.site.random()),
      0,-.093,0,{bevel:.025,surface:true}));
  }
  // A projecting cornice, recessed seam and thin inlay in the stage apron.
  for(const [h,y,z,col] of [
    [.069,-.133,5.166,course.clone().multiplyScalar(.69)],
    [.072,-.203,5.143,edge.clone().multiplyScalar(.4)],
    [.032,-.261,5.151,new THREE.Color(rim).lerp(base,.39)]
  ]) {
    b.geo(()=>bend(new THREE.BoxGeometry(W,h,.093,32).translate(0,y,z)),col,0,0,0,{surface:true});
  }
  for(const a of pair) {
    const x=a*(W/2-.063);
    b.on(x,-2.36,{},b=>b.box(.116,.127,14.61,course,0,-.096,0,{bevel:.025,surface:true}));
  }
}

// Market and café
export function awning(b,x,z,o={}) {
  const {w=2.2,d=.78,c=red,alt=ivory,n=9}=o;
  return place(b,x,z,o,b=>{
    for(const a of pair) b.rod([a*w*.47,-.51,0],[a*w*.47,-.17,d*.94],.028,ink);
    for(let i=0;i<n;i++) {
      const col=i%2 ? alt : c, u=(i+.5-n*.5)*w/n;
      b.box(w/n+.004,.055,d*1.04,col,u,-.096,d*.5,{rx:.245,mid:true});
      b.box(w/n,.146,.055,col,u,-.35,d,{bevel:.025});
      b.cyl(w/n*.5,w/n*.5,.05,col,u,-.34,d,{mid:true,rx:PI/2,n:10});
    }
  });
}
export function stall(b,x,z,o={}) {
  const {w=2.22,d=.83,h=2.13,c=red,alt=ivory,frame=wood}=o;
  return place(b,x,z,o,b=>{
    b.box(w,.8,d,shade(frame,-.28),0,0,0);
    const n=Math.ceil(w/.21);
    for(let i=0;i<n;i++) b.box(w/n-.014,.66,.05,i%3 ? frame : shade(frame,.055),
      (i+.5-n/2)*w/n,.09,d/2,trim);
    for(const a of pair) {
      b.box(.095,h,.095,frame,a*(w*.5-.057),0,-d*.35);
      b.box(.084,.81,.07,shade(frame,.09),a*(w*.5-.055),0,d*.5,trim);
    }
    b.box(w+.16,.109,d+.22,honey,0,.795,0,{bevel:.026});
    b.box(w+.02,.076,.1,frame,0,h-.054,-d*.35,trim);
    awning(b,0,-d*.47,{w:w+.28,d:d+.16,c,alt,y:h+.04,n:o.n||9});
    if(o.lit!==false) {
      b.box(w*.87,.048,.095,warm[2],0,h-.087,-d*.33,{glow:1.55});
      lantern(b,-w*.45,.09,{y:h-.53,s:.84});
      pool(b,0,d*.56,w*.84,'#FFB35A',.43,.88);
    }
  });
}
export function bench(b,x,z,o={}) {
  const {w=1.6,c=honey,frame=ink}=o;
  return place(b,x,z,o,b=>{
    for(const a of pair) {
      const x=a*w*.37;
      b.box(.078,.37,.45,frame,x,.012,0,{bevel:.024});
      b.rod([x,.32,-.16],[x,.9,-.26],.038,frame);
      b.box(.123,.057,.52,frame,x,0,0,hard);
    }
    for(let i=-1;i<2;i++) b.box(w,.066,.148,c,0,.37,i*.161,{bevel:.018});
    for(let i=0;i<2;i++) b.box(w,.143,.064,c,0,.545+i*.18,-.171-i*.028,{rx:-.13,bevel:.018});
    if(o.snow) b.box(w-.03,.048,.45,snowWhite,0,.433,0,{bevel:.02});
  });
}
export function crate(b,x,z,o={}) {
  const {w=.61,d=.51,h=.52,c=honey}=o;
  return place(b,x,z,o,b=>{
    b.box(w-.071,h-.06,d-.06,shade(c,-.54),0,0,0,hard);
    for(const a of pair) {
      for(const f of pair) b.box(.061,h,.061,c,a*(w-.061)/2,0,f*(d-.061)/2,hard);
      for(let j=0;j<3;j++) {
        const y=j*h/3;
        b.box(w-.1,h/3-.024,.04,c,0,y,a*(d-.032)/2,trim);
        b.box(.04,h/3-.024,d-.1,c,a*(w-.032)/2,y,0,trim);
      }
    }
    b.box(Math.hypot(w-.09,h-.09),.066,.037,shade(c,.08),0,h/2,d/2+.011,
      {rz:Math.atan((h-.09)/(w-.09)),mid:true});
  });
}
export function barrel(b,x,z,o={}) {
  const {c='#A85D39',frame=ink}=o;
  return place(b,x,z,o,b=>{
    b.lathe([[0,0],[.255,0],[.303,.35],[.253,.703],[.228,.703],[.228,.66],[0,.66]],c,0,0,0,{n:12});
    for(const y of [.05,.32,.61]) {
      const r=y===.32?.311:.278;
      b.cyl(r,r,.047,frame,0,y,0,{n:12,shiny:1});
    }
    for(const x of [-.09,.09]) b.box(.01,.013,.412,shade(c,-.52),x,.66,0,trim);
  });
}
export function cafeTable(b,x,z,o={}) {
  const {c=ivory,frame=ink}=o;
  return place(b,x,z,o,b=>{
    b.cyl(.068,.27,.078,frame,0,0,0,{n:10});
    b.cyl(.032,.06,.61,frame,0,.052,0,{n:8});
    b.cyl(.438,.396,.061,frame,0,.64,0,{n:18});
    b.cyl(.425,.44,.037,c,0,.69,0,{n:18});
    if(o.lit) lantern(b,0,0,{y:.726,s:.68});
  });
}
export function chair(b,x,z,o={}) {
  const {c=red,frame=ink}=o;
  return place(b,x,z,o,b=>{
    for(const a of pair) {
      for(const f of pair) b.rod([a*.213,0,f*.206],[a*.16,.427,f*.157],.026,frame);
      b.rod([a*.16,.413,-.158],[a*.19,.917,-.226],.025,frame);
    }
    b.box(.456,.073,.429,c,0,.392,0,{bevel:.03});
    b.box(.44,.16,.07,c,0,.753,-.214,{bevel:.026,rx:-.144});
  });
}
export function sign(b,x,z,o={}) {
  const {w=.68,h=.43,c='#296461',frame=honey}=o;
  return place(b,x,z,o,b=>{
    b.box(w+.12,h+.12,.104,frame,0,0,0,{bevel:.031});
    b.box(w,h,.03,c,0,.06,.054,{bevel:.012});
    for(const a of pair) b.box(.047,.051,.023,brass,a*(w/2-.055),h/2+.034,.074,trim);
    b.box(w+.26,.061,.082,ink,0,h+.276,0,trim);
    for(const a of pair) b.rod([a*w*.28,h+.1,0],[a*w*.28,h+.304,0],.014,ink);
  });
}

// Street furniture
export function fence(b,x,z,o={}) {
  const {w=2,h=.81,c=honey,n=Math.max(2,Math.round(w/.23))}=o;
  return place(b,x,z,o,b=>{
    for(const f of [.2,.67]) b.box(w,.084,.071,shade(c,-.21),0,h*f,-.035,hard);
    for(let i=0;i<n;i++) {
      const u=w/n,x=(i+.5-n/2)*u;
      b.ext([[-u*.37,0],[u*.37,0],[u*.37,h-.071],[0,h],[-u*.37,h-.071]],.071,c,x,0,.017);
    }
  });
}
export function railing(b,x,z,o={}) {
  const {w=2,h=.71,c=ink,n=Math.max(2,Math.round(w/.28))}=o;
  return place(b,x,z,o,b=>{
    for(const y of [h-.056,h*.21]) b.box(w+.057,.053,.064,c,0,y,0,hard);
    for(let i=0;i<=n;i++) {
      const post=i===0||i===n;
      b.cyl(post?.039:.02,post?.052:.02,h,c,i*w/n-w/2,0,0,{n:6});
      if(post) b.sph(.055,o.cap||brass,i*w/n-w/2,h+.012,0,tiny);
    }
  });
}
export function steps(b,x,z,o={}) {
  const {w=1.75,h=.42,d=.84,n=3,c='#9D94A1'}=o;
  return place(b,x,z,o,b=>{
    for(let j=0;j<n;j++) {
      const depth=d*(1-j/n),y=j*h/n;
      b.box(w,h/n,depth,c,0,y,depth*.5,{bevel:.022});
      b.box(w+.02,.032,.073,shade(c,.14),0,y+(h/n)-.037,depth-.021,trim);
    }
  });
}
export function bicycle(b,x,z,o={}) {
  const {c='#5CBDAB',frame=ink}=o;
  return place(b,x,z,o,b=>{
    for(const a of pair) {
      const u=.49*a;
      b.tor(.318,.034,frame,u,.357,0,{m:5,n:18});
      b.tor(.28,.011,'#B2CAD7',u,.357,0,{m:3,n:18});
      for(let j=0;j<4;j++) {
        const x=cos(j*PI/4)*.282,y=sin(j*PI/4)*.282;
        b.rod([u-x,.357-y,0],[u+x,.357+y,0],.007,'#95AEBC');
      }
    }
    const a=[-.49,.357,.034],p=[-.134,.364,.044],q=[-.218,.773,.04],r=[.34,.777,.04],f=[.49,.357,.039];
    for(const [u,v] of [[a,p],[a,q],[p,q],[p,r],[q,r],[r,f],[r,[.284,.94,.04]]]) b.rod(u,v,.027,c);
    b.cyl(.079,.079,.047,frame,-.134,.364,.065,{mid:true,rx:PI/2,n:10});
    b.box(.225,.068,.134,wood,-.222,.788,.037,{bevel:.026});
    b.rod([.284,.95,-.151],[.284,.95,.206],.022,frame);
    b.sph(.048,warm[2],.371,.805,.026,{...tiny,glow:1.23});
    b.rod([-.14,.363,.04],[-.273,0,.17],.016,frame);
  });
}

// Vegetation and small ground details
export function bush(b,x,z,o={}) {
  const {w=.91,c=fir}=o;
  return place(b,x,z,o,b=>{
    for(const [a,f,k] of [[-.27,.24,.02],[.01,.32,0],[.29,.21,-.13],[-.1,.19,.05]])
      b.sph(w*f,shade(c,k),a*w,f*w*.63,k>.04?w*.2:0,{n:8,m:5,sy:1.04});
  });
}
export function flowers(b,x,z,o={}) {
  const {c='#FF9476',n=6}=o;
  return place(b,x,z,o,b=>{
    for(let i=0;i<n;i++) {
      const x=.21*cos(i*2.4),z=.136*sin(i*2.4),h=.14+.083*(i%3);
      b.rod([x*.68,0,z*.69],[x,h,z],.013,'#508363');
      b.sph(.069,i%3?c:ivory,x,h,z,{n:6,m:3,sy:.72});
      b.sph(.028,brass,x,h+.037,z+.022,{n:5,m:3});
    }
  });
}
export function planter(b,x,z,o={}) {
  const {c='#BF6344',flower='#FF9476'}=o;
  return place(b,x,z,o,b=>{
    b.cyl(.323,.222,.367,c,0,0,0,{n:10});
    b.cyl(.351,.346,.082,shade(c,.083),0,.323,0,{n:10});
    b.cyl(.304,.304,.016,'#462E3E',0,.405,0,{n:10});
    bush(b,0,0,{w:.66,y:.41,c:o.leaf||fir});
    if(flower) flowers(b,0,0,{y:.53,c:flower});
  });
}
export function footprints(b,x,z,o={}) {
  const {n=8,stride=.32,c='#7992B9',ry=0}=o;
  for(let i=0;i<n;i++) {
    const f=i%2?.082:-.082,u=f+.104*sin(i*.61),v=i*stride;
    const X=x+cos(ry)*u+sin(ry)*v,Z=z+cos(ry)*v-sin(ry)*u;
    const y=o.y??(b.site?surfaceAt(b.site,X,Z)?.h:0)??0;
    place(b,X,Z,{y,ry:ry+f*1.57,s:o.s},b=>{
      b.sph(.055,c,0,.004,0,{n:7,m:4,sy:.13,sz:1.7,noAO:true});
      b.sph(.047,shade(c,.13),0,.004,-.112,{n:6,m:3,sy:.14,sz:.68,noAO:true});
    });
  }
}
export function puddle(b,x,z,o={}) {
  const {w=1.38,d=.74,c='#354E77',light='#F3A758'}=o;
  const y=o.y??(b.site?surfaceAt(b.site,x,z)?.h:0)??0;
  return place(b,x,z,{...o,y},b=>{
    const pos=[0,.011,0],indices=[];
    for(let i=0;i<24;i++) {
      const t=-i*PI/12,r=.46+.034*cos(t*5)+.047*sin(t*3);
      pos.push(w*r*cos(t),.007,d*r*sin(t));
      indices.push(0,1+i,1+(i+1)%24);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    b.geo(g,c,0,0,0,{wet:true});
    for(let j=0;j<5;j++) {
      const f=1-Math.abs(j-2)*.28;
      b.box(w*f*(.122+.097*(1+sin(j*2.21))),.005,.014+.023*f,light,
        cos(j*2.24)*.057*w,.012,(j-2)*d*.142,{glow:.32+f*.51});
    }
    for(const a of pair) b.box(w*.092,.004,.012,'#8ABFE8',w*.27*a,.011,-a*d*.113,{glow:.71});
  });
}
export function rug(b,x,z,o={}) {
  const {w=2.2,d=1.33,c='#AF3E4A',border=brass}=o;
  const y=o.y??(b.site?surfaceAt(b.site,x,z)?.h:0)??0;
  const h=y+.022;
  slab(b,x-w/2,x+w/2,z-d/2,z+d/2,c,h,{floor:'plain',water:false});
  for(const a of pair) {
    for(const f of [.069,.136]) {
      const X=x+a*(w*.5-f),Z=z+a*(d*.5-f);
      slab(b,x-w*.5,x+w*.5,Z-.017,Z+.017,border,h+.006);
      slab(b,X-.016,X+.016,z-d*.5,z+d*.5,border,h+.007);
    }
    for(let i=0;i<12;i++) {
      const X=x+w*((i+.5)/12-.5);
      b.on(X,z+a*(d*.5+.047),{},b=>b.box(.039,.015,.11,ivory,0,h-.013,0,trim));
    }
  }
}
export function boat(b,x,z,o={}) {
  const {c='#B9583E',rim=ivory}=o;
  return place(b,x,z,o,b=>{
    const hull=[[-.84,.274],[-.55,.026],[-.3,0],[.59,.01],[.89,.318],[.54,.257],[-.55,.243]];
    b.ext(hull,.56,c,0,0,0,{bevel:.034});
    for(const a of pair) {
      b.tube([[-.84,.284,a*.29],[-.39,.246,a*.29],[.52,.26,a*.29],[.89,.324,a*.29]],.036,rim,{seg:7});
      b.box(.158,.047,.57,honey,a*.34,.279,0,hard);
      b.rod([-.14,.284,a*.075],[.566,.098,a*.62],.024,wood);
      b.sph(.067,honey,.567,.098,a*.62,{sx:1.83,sy:.41,ry:-a*.63,...tiny});
    }
  });
}
