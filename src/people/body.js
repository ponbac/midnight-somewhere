import * as T from 'three';
import { arcY, rng } from '../kit.js';
import { BONES, DIMS, makeRig } from './rig.js';
import { Clay, bodyClay, cream, mix } from './clay.js';
import { clothes } from './clothes.js';
import { sculptFace, faceStrips, animateFace } from './face.js';
import { hair } from './hair.js';
import { attach } from './props.js';
import * as palette from './palette.js';

const skinTones = ['#64382c', '#86492f', '#aa6746', '#cd8961', '#e8a982', '#ffca9f'];
const swatches = {
  eu: [5, 5, 4, 4, 3, 2],
  ea: [5, 4, 4, 3, 3, 2],
  sa: [1, 2, 2, 3, 3, 4],
  af: [0, 1, 1, 2, 2, 3],
  pac: [1, 2, 2, 3, 3, 4],
  me: [2, 3, 3, 4, 5],
  mix: [0, 1, 2, 3, 4, 5],
  la: [1, 2, 3, 4, 5],
};
const tops = ['#20838b', '#e84e45', '#ffc34b', '#745299', '#3364ac', '#f08047', '#36a585', '#c93867', '#fff0db', '#517d80'];
const trims = ['#ffd064', '#fff1d2', '#ff7865', '#81dbcb', '#fba8bd'];
const cuts = ['curly', 'short', 'short', 'buzz', 'sweep', 'locs', 'afro'];
const longCuts = ['long', 'bob', 'bun', 'curly', 'pony', 'braids', 'afro', 'locs'];

function cast(o, r, d, kid) {
  const pick = (a) => a[(r() * a.length) | 0];
  const skin = o.skin || skinTones[pick(swatches[o.reg] || swatches.mix)];
  const fem = o.f ?? r() < 0.5,
    warm = !o.wear || o.wear === 'winter',
    summer = o.wear === 'summer';
  const old =
    !kid &&
    (o.age === 'grandparent' ||
      o.age > 60 ||
      o.old ||
      /^#(?:e7e2dc|cfcbc6)/i.test(o.hair) ||
      (!o.age && !o.hair && r() < 0.13));
  const teen = !old && !kid && (o.age === 'teen' || (o.age >= 13 && o.age < 20) || (!o.age && r() < 0.14));
  const hair =
    o.hair ||
    pick(
      old
        ? ['#ded9d1', '#bdbbb9', '#908888']
        : o.reg === 'eu'
          ? ['#ce853f', '#894532', '#6d4632', '#b75430', '#372127']
          : ['#251c29', '#352021', '#261822', '#432723'],
    );
  const cut = o.style || pick(old ? (fem ? ['bun', 'bob', 'sweep'] : ['bald', 'sweep', 'buzz']) : fem ? longCuts : cuts);
  const hat =
    o.hat ??
    pick(
      warm
        ? ['beanie', false, false, 'cap', false]
        : summer
          ? ['sun', false, false, false, 'party']
          : [false, 'party', false, false],
    );
  const hatC = o.hatC || pick(tops);
  const outerwear = ['puffer', 'wool', 'duffel'];
  const requested = o.outfit || (typeof o.coat === 'string' ? o.coat : null);
  const coat = requested ? outerwear.includes(requested) : !!(warm || o.coat);
  const dress = requested ? ['dress', 'long', 'kurta'].includes(requested) : !coat && (o.dress ?? (fem && r() < 0.42));
  const style =
    requested || (coat ? pick(outerwear) : dress ? 'dress' : summer ? pick(['tee', 'shirt']) : pick(['cardigan', 'shirt']));
  const top = o.top || pick(tops),
    short = summer && !coat && !o.scarfHead && style !== 'cardigan' && style !== 'kurta';
  const shorts = short && !dress && (o.shorts ?? !o.legs);
  const legs =
    o.legs || (shorts ? pick(['#3a577f', '#b16c40', '#425d55']) : pick(['#26365e', '#392844', '#374762', '#574036']));
  const shoe = o.shoes || pick(['#322537', '#2b2944', '#663b32', '#bf5540']);
  const scarf =
    (o.scarf ?? (warm && r() < 0.71)) && !o.scarfHead ? (typeof o.scarf === 'string' ? o.scarf : pick(trims)) : null;
  const trim = o.trim || scarf || pick([cream, mix(top, cream, 0.28), pick(trims)]);
  const hand = warm && r() < 0.67 ? trim : skin;
  const glasses = o.glasses ?? r() < (old ? 0.54 : 0.11);
  const beard = o.beard ?? (!fem && !kid && !teen && r() < 0.25);
  const width = (kid ? 0.8 : teen ? 0.92 : old ? 1.06 : 1) * (0.93 + r() * 0.15);
  const headS = d.headH / 0.62,
    headW = headS * (0.944 + r() * 0.108),
    eye = 0.95 + r() * 0.14;
  const scale = (o.s || 1) * (teen ? 0.909 : old ? 0.965 : 1) * (0.954 + r() * 0.092);
  return {
    o,
    d,
    old,
    skin,
    hair,
    cut,
    hat,
    hatC,
    coat,
    dress,
    style,
    top,
    short,
    shorts,
    legs,
    shoe,
    scarf,
    trim,
    hand,
    glasses,
    beard,
    width,
    headS,
    headW,
    eye,
    scale,
  };
}

// The cast stands in front of the set. Drawn first, it saves the scenery behind it.
const foreground = -1;
const viewport = new T.Vector4(), view = new T.Vector3(), still = () => {};
// Vertices live in the frame of the leaning body, and so do the shared bone matrices.
class Body extends T.SkinnedMesh {
  constructor(g, solid) {
    super(g, bodyClay);
    // three asks for the bones of a body once it is known to be in view, before any draw.
    const mesh = this;
    this.skeleton = {
      get boneTexture() { return palette.texture; },
      update() {
        mesh.unseen = 0;
        mesh.wake?.();
        palette.upload();
      },
    };
    this.solid = solid;
    this.matrixAutoUpdate = false;
    this.unseen = 0;
    this.pixels = 1e3;
    this.wake = null;
  }
  updateMatrixWorld(force) {
    // Bones moved by hand, as in the costume test, have no actor to finish the pose.
    if (!this.acted) this.refresh();
    T.Mesh.prototype.updateMatrixWorld.call(this, force);
  }
  onBeforeRender(renderer, scene, camera) {
    // Pixels per unit of height, for the smallest change worth drawing on a face.
    // The rehearsal of a new scene into a single pixel says nothing about that.
    const height = renderer.getCurrentViewport(viewport).w;
    if (height < 16) return;
    const z = -view.setFromMatrixPosition(this.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
    this.pixels = (height * 0.5 * camera.projectionMatrix.elements[5]) / Math.max(z, 0.1);
  }
  onBeforeShadow() {
    this.geometry.drawRange.count = this.solid;
  }
  onAfterShadow() {
    this.geometry.drawRange.count = Infinity;
  }
}
// Draws what the hands hold. The sockets stay parented to their bones, which are
// not in the scene themselves.
class Held extends T.Object3D {
  constructor(holders) {
    super();
    this.children = holders;
  }
  updateMatrixWorld() {
    this.matrixWorld.copy(this.parent.matrixWorld);
    for (const holder of this.children) {
      const top = holder.parent.isBone ? holder : holder.parent, bone = top.parent;
      bone.matrixWorld.multiplyMatrices(this.matrixWorld, bone.matrix);
      top.updateMatrixWorld(true);
    }
  }
}

// Assembly is synchronous. Only tightly sized slices leave this scratch buffer.
const bodyBuilder = new Clay(true);
export function makeBody(o, seed) {
  const r = rng(seed * 7919 + 17),
    kid = !!o.kid || o.age === 'child' || (o.age > 0 && o.age < 13),
    d = DIMS[kid ? 'kid' : 'adult'];
  const v = cast(o, r, d, kid),
    bones = makeRig(d),
    root = new T.Group(),
    lean = new T.Group();
  // Keep the face independent of wardrobe choices and the acting RNG.
  const features = rng(seed * 6301 + 87);
  v.gap = 0.138 + (features() - 0.5) * (v.glasses ? 0 : 0.021);
  v.eyeY = (kid ? -0.05 : -0.041) + (features() - 0.5) * 0.014;
  v.jaw = (features() - 0.5) * 0.136 + (kid ? 0.046 : 0);
  v.earY = (v.old ? -0.083 : -0.067) + (features() - 0.5) * 0.032;
  v.nose = (kid ? 0.88 : 1) * (0.87 + features() * 0.27);
  v.eye *= kid ? 1.09 : 1;
  const b = bodyBuilder.reset();
  clothes(b, d, v);
  b.bind('head');
  b.at(0, d.head + d.headH * 0.5, 0, { sx: v.headW, sy: v.headS, sz: v.headS }, () => {
    sculptFace(b, v);
    hair(b, v);
  });
  b.outsideIn();
  const strips = faceStrips(b, v),
    slot = palette.claim(root),
    rest = palette.restOf(bones),
    list = BONES.map((name) => bones[name]);
  // Nothing reads the angles back after an inverse-kinematic solve.
  for (const bone of list) bone.quaternion._onChange(still);
  const mesh = new Body(b.geometry(palette.firstBone(slot)), strips.solid);
  root.add(lean);
  lean.add(mesh);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.renderOrder = foreground;
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, d.chest, 0), kid ? 1.1 : 1.42);
  mesh.geometry.addEventListener('dispose', () => palette.release(root, slot));
  const face = animateFace(mesh.geometry, v, strips),
    { grip, spark } = attach(bones, o, d);
  const holders = [grip.L, grip.R].filter((holder) => holder.children.length);
  for (const holder of holders) holder.traverse((o) => (o.renderOrder = foreground));
  if (holders.length) lean.add(new Held(holders));
  function pose() {
    palette.solve(slot, list, rest);
    for (const holder of holders) {
      const bone = holder.parent.isBone ? holder.parent : holder.parent.parent;
      palette.boneMatrix(list.indexOf(bone), bone.matrix);
    }
    face.pixels(mesh.pixels * v.scale);
  }
  mesh.refresh = pose;
  pose();
  root.scale.setScalar(v.scale);
  // Pass the generated age to the actor without changing a shared scene definition.
  if (v.old && !o.old) o = { ...o, old: true };
  return {
    root,
    lean,
    bones,
    dims: d,
    kid,
    o,
    r,
    scale: v.scale,
    face,
    grip,
    spark,
    pose() {
      mesh.acted = true;
      pose();
    },
    // Out of every view and shadow: keep the place on the ground, skip the acting.
    // Whoever turns out to be in the picture after all catches up before the draw.
    resting(s, quiet, cover, perform) {
      if (mesh.unseen++ < 3) {
        mesh.wake = null;
        return false;
      }
      root.position.set(this.x, arcY(this.x) + (this.fy || 0) + this.air, this.z);
      mesh.wake = () => {
        mesh.wake = null;
        perform(this, s, quiet, cover);
        root.updateMatrixWorld(true);
      };
      return true;
    },
    dispose() {
      mesh.geometry.dispose();
    },
  };
}
