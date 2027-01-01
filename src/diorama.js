// Building a scene
//   diorama(meta,def)       builds it at once and returns it (as before).
//   dioramaSteps(meta,def)  a generator that does the same work in slices of a
//     few ms. Drive it from the loop, for example at most 3 ms per frame:
//       const job=dioramaSteps(META[k],defOf(id));
//       let r; do r=job.next(); while(!r.done && performance.now()<deadline);
//       if(r.done) scene=r.value;      // the same object diorama() returns
//     Needed right now? Drain the same job, nothing is done twice:
//       while(!(r=job.next()).done);
//     To give up on a half-built scene, just drop the job. Errors from a scene
//     pack are thrown by next(), as they are by diorama().
import * as THREE from 'three';
import * as K from './kit.js';
import {person,live,V2} from './people.js';
import {dressCrowd} from './people/wardrobe.js';
const kit={...K,THREE};

// One draw for stationary objects, moving scenery and actors, even without PCF.
export const contactMaterial=new THREE.ShaderMaterial({
  transparent:true, depthWrite:false,
  vertexShader:`
    varying vec2 local;
    varying float density;
    void main() {
      local = uv * 2.0 - 1.0;
      density = instanceColor.r;
      vec4 p = instanceMatrix * vec4(position,1.0);
      float dx = p.x - instanceMatrix[3].x;
      p.y -= dx * dx / ${2*K.R}.0;
      gl_Position = projectionMatrix * modelViewMatrix * p;
    }`,
  fragmentShader:`
    varying vec2 local;
    varying float density;
    void main() {
      float a = max(0.0, 1.0 - dot(local,local));
      gl_FragColor = vec4(.006,.009,.025,density*a*a);
    }`
});

function contacts(root,ps,stage,dyn) {
  const {feet}=stage;
  const moving=dyn.filter(d=>d.bounds);
  const count=ps.length+moving.length+feet.length;
  if(!count) return ()=>{};
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1,4,1),contactMaterial,count);
  mesh.frustumCulled=false;
  root.add(mesh);
  const m=new THREE.Matrix4(), tint=new THREE.Color(), scale=new THREE.Vector3();
  const flat=new THREE.Matrix4().makeRotationX(-Math.PI/2),box=new THREE.Box3();
  function stamp(i,x,z,w,d,a,fy=0) {
    const s=K.surfaceAt(stage,x,z);
    m.makeRotationZ(-x/K.R).multiply(flat).scale(scale.set(w,d,1));
    m.setPosition(x,K.arcY(x)+Math.max(fy,s?.h??0)+.012,z);
    mesh.setMatrixAt(i,m);
    mesh.setColorAt(i,tint.setRGB(s?.water ? 0 : a,0,0));
  }
  const fixedStart=ps.length+moving.length;
  feet.forEach(({x,z,w,d},i)=>stamp(fixedStart+i,x,z,w*2.35+.44,d*2.35+.41,.43));
  return ()=>{
    for(let i=0;i<ps.length;i++) {
      const p=ps[i],{x,z}=p.root.position;
      const jump=THREE.MathUtils.clamp((p.air??p.hop??0)*2.5,0,1);
      const size=(p.kid?.75:1)*(p.scale??1)*(1+jump*.25);
      stamp(i,x,z,size*.95,size*.6,.52-.36*jump,p.fy);
    }
    for(let i=0;i<moving.length;i++) {
      const {mesh:prop,bounds}=moving[i];
      prop.updateMatrix();
      box.copy(bounds).applyMatrix4(prop.matrix);
      const {min,max}=box,x=(min.x+max.x)/2,z=(min.z+max.z)/2;
      const gap=min.y-K.arcY(x)-(K.surfaceAt(stage,x,z)?.h??0);
      const density=prop.visible && gap>-.23 ? .44*(1-THREE.MathUtils.smoothstep(gap,.06,.36)) : 0;
      stamp(ps.length+i,x,z,max.x-min.x+.35,max.z-min.z+.33,density);
    }
    if(fixedStart) {
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    }
  };
}

function* cast(meta,def,root,stage) {
  const people=V2 ? dressCrowd(meta.id, def.people || []) : def.people || [];
  const free=people.map((o,i)=>[o,i]).filter(([o])=>!o.fixed)
    .sort(([a],[b])=>Number(!!b.kid)-Number(!!a.kid));
  const spots=[],front=Math.ceil(free.length/2);
  free.forEach(([,i],j)=>{
    const near=j<front,k=near?j:j-front,count=near?front:free.length-front;
    const order=(k%2?1:-1)*Math.ceil(k/2);
    spots[i]=[(order-(count%2?0:.5))*1.75+(near?0:.35),near?3.4:1.9];
  });
  const ps=[];
  for(const [i,o] of people.entries()) {
    yield;
    const p=person({city:meta.id,wear:def.wear,reg:def.reg,...o},meta.i*41+i+3);
    if(o.fixed) {
      p.fixed=1;
      [p.fx,p.fz,p.ff]=o.fixed;
      if(typeof p.face==='number') p.face=p.ff;
      p.x=p.fx; p.z=p.fz; p.fy=o.fy||0;
    } else {
      const q=K.rng(meta.i*131+i*17);
      [p.gx,p.gz]=spots[i];
      p.x=(q()-.5)*11; p.z=.8+q()*3.3; p.gx+=q()*.3-.15;
    }
    p.stage=stage;
    root.add(p.root);
    ps.push(p);
  }
  const walking=ps.filter(p=>!p.fixed);
  walking.forEach((p,i)=>p.mate=walking[i^1]);
  return ps;
}

// The flakes fall in the vertex shader: nothing to compute or upload per frame.
const snowClock={value:0};
export function snowfall(root,amount) {
  const count=320*amount|0,g=new THREE.BufferGeometry(),a=new Float32Array(count*3),q=K.rng(9);
  for(let i=0;i<count;i++) {
    a[i*3]=(q()-.5)*15;
    a[i*3+1]=q()*9;
    a[i*3+2]=-7+q()*12;
  }
  g.setAttribute('position',new THREE.BufferAttribute(a,3));
  const material=new THREE.PointsMaterial({color:'#E6F3FF',size:.076,transparent:true,opacity:.81,depthWrite:false});
  // Soft, round flakes, also when one drifts past the lens.
  material.onBeforeCompile=shader=>{
    shader.uniforms.clock=snowClock;
    shader.vertexShader='uniform float clock;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      float id=float(gl_VertexID);
      transformed.y=mod(position.y+.6-clock*(.55+mod(id,7.)*.07),9.2)-.6;
      transformed.x+=.12*(cos(mod(id,6.2831853))-cos(mod(clock+id,6.2831853)));`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_particle_fragment>',
      'diffuseColor.a*=1.-smoothstep(.2,.5,length(gl_PointCoord-.5));');
  };
  const snow=new THREE.Points(g,material);
  snow.frustumCulled=false;
  root.add(snow);
  return snow;
}

function animate(d,frame) {
  const m=d.mesh;
  d.update(m,frame);
  // Vehicles crossing the whole stage disappear into the moving side seam.
  const x=m.position.x;
  d.lo=Math.min(d.lo??x,x);
  d.hi=Math.max(d.hi??x,x);
  if(d.hi-d.lo<=5) return;
  const edge=THREE.MathUtils.clamp((7.7-Math.abs(x))/.9,.001,1);
  if(edge<1 || d.shrunk) {
    d.scale??=m.scale.x||1;
    m.scale.setScalar(d.scale*edge);
    d.shrunk=edge<1;
  }
}

export function diorama(meta,def) {
  return K.drain(dioramaSteps(meta,def));
}

export function* dioramaSteps(meta,def) {
  const root=new THREE.Group(),b=new K.B();
  K.ground(b,def.ground||'#4A5A8A',def.rim,15,def,meta.i);
  yield;
  def.build?.(b,kit);
  yield;
  const set=yield* b.meshSteps();
  set.matrixAutoUpdate=false; // nothing in it moves by itself
  for(const part of set.children) part.matrixAutoUpdate=false;
  root.add(set);
  const pale=b.site.floor==='snow' || new THREE.Color(def.ground||'#445').getHSL({}).l>.64;
  yield;
  const dyn=[],later=[];
  def.dyn?.((fn,update)=>{
    const q=new K.B();
    fn(q);
    const mesh=q.prop(later);
    // Only physical props cast contacts. Exclude sparks, water and wide sky layers.
    const solid=mesh.children.find(m=>m.material===K.solid);
    const prop={mesh,update,bounds:null};
    if(solid) later.push(()=>{
      solid.geometry.computeBoundingBox();
      const box=solid.geometry.boundingBox,size=box.getSize(new THREE.Vector3());
      if(size.x>.18 && size.z>.1 && size.y>.12 && size.x<5 && size.z<4) prop.bounds=box;
    });
    dyn.push(prop);
    root.add(mesh);
    return mesh;
  },kit);
  for(const make of later) { yield; make(); }
  const stage={feet:b.site.feet,surfaces:b.site.surfaces,bell:def.bell};
  const ps=yield* cast(meta,def,root,stage);
  yield;
  const snow=def.snow ? snowfall(root,def.snow) : null;
  const moveContacts=contacts(root,ps,stage,dyn);
  const receivers=[];
  root.traverse(o=>{if(o.receiveShadow) receivers.push(o)});
  let lit=true;
  return {
    meta,def,root,people:ps,pale,
    shadows(enabled) {
      if(lit===enabled) return;
      lit=enabled;
      for(const o of receivers) o.receiveShadow=enabled;
    },
    update(ms,t,dt) {
      const s=(ms-meta.T)/1000;
      live(ps,s,t,dt,meta);
      for(const d of dyn) animate(d,{s,t,dt});
      moveContacts();
      snowClock.value=t;
    },
    dispose() {
      root.traverse(o=>{
        o.geometry?.dispose();
        if(o.isInstancedMesh) o.dispose();
      });
      snow?.material.dispose();
    }
  };
}
