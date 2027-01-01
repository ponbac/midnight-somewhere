// Shader programs and buffers are made ready before they are first seen, so nothing stalls mid-show.
import * as THREE from 'three';
import * as gfx from './render.js';
import {solid, shiny, glow} from './kit.js';
import {clay, bodyClay} from './people/clay.js';
import {contactMaterial, snowfall} from './diorama.js';

const pixel = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType}); // same format as the real stage
const eye = new THREE.OrthographicCamera();

// Shadows of clay people get a depth material of their own. With one shared by people and
// houses, three looks up the program again at every switch between the two, all frame long.
const back = {side: THREE.BackSide}; // as three sets it for the shadow of a front
const depth = {body: new THREE.MeshDepthMaterial(back), still: new THREE.MeshDepthMaterial(back)};

// Draw a part once into a single pixel, under the stage's own lights. Its buffers, bone
// textures and vertex layouts are then in place before the curtain rises on the scene.
export function warm(part) {
  const {renderer: r, stage, wheel, bg} = gfx;
  if (!r) return;
  const children = wheel.children, target = r.getRenderTarget(), shadows = r.shadowMap.needsUpdate, changed = [];
  part.traverse(o => {
    if (o.geometry && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    if (o.castShadow) o.customDepthMaterial = o.isSkinnedMesh ? depth.body : depth.still;
    if (!o.visible || o.frustumCulled) changed.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
  });
  r.shadowMap.needsUpdate = false;
  if (part !== bg) wheel.children = [part];
  r.setRenderTarget(pixel);
  r.render(part === bg ? bg : stage, eye);
  r.setRenderTarget(target);
  wheel.children = children;
  r.shadowMap.needsUpdate = shadows;
  for (const [o, visible, culled] of changed) { o.visible = visible; o.frustumCulled = culled; }
}

// One of each shared material. Kept alive: three throws a program away with its last user,
// and snow makes a new material for every scene.
const samples = new THREE.Group();
{
  const g = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) g.setAttribute(name, new THREE.Float32BufferAttribute(9, 3));
  const spots = new THREE.InstancedMesh(g, contactMaterial, 1);
  spots.setColorAt(0, new THREE.Color());
  samples.add(...[solid, shiny, glow, clay].map(m => new THREE.Mesh(g, m)), spots, new THREE.SkinnedMesh(g, bodyClay),
    new THREE.Mesh(g, depth.still), new THREE.SkinnedMesh(g, depth.body));
  snowfall(samples, .01);
}
// The browser compiles these beside the page while the first scene is being built.
export let compiled = false;
export async function compile(...parts) {
  const {renderer: r, stage, bg, cam} = gfx;
  if (!r) return;
  r.setRenderTarget(pixel);
  const done = [r.compileAsync(samples, cam, stage), r.compileAsync(stage, cam), r.compileAsync(bg, cam), ...parts.map(p => r.compileAsync(p, cam, stage))];
  const quads = materials => new THREE.Group().add(...materials.map(m => new THREE.Mesh(quad, m)));
  const quad = new THREE.PlaneGeometry(2, 2), [buffers, screen] = gfx.passes();
  done.push(r.compileAsync(quads(buffers), cam));
  r.setRenderTarget(null);
  done.push(r.compileAsync(quads(screen), cam));
  try { await Promise.all(done); } finally { compiled = true; }
}
