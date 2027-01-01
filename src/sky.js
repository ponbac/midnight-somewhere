import * as THREE from 'three';

// A repeating painted strip. Red is cloud coverage, green the moonlit
// shoulders, blue the thin silver edge. Both layers share this one texture.
function clouds() {
  const tile = document.createElement('canvas');
  tile.width = 1536;
  tile.height = 256;
  const g = tile.getContext('2d');
  g.fillStyle = 'black';
  g.fillRect(0, 0, tile.width, tile.height);
  const crest = new Path2D(`
    M0 171 Q29 160 55 171 C72 149 108 146 123 150
    C143 123 168 123 181 126 C184 105 205 89 228 91
    C238 63 279 51 295 57 C339 54 367 82 373 109
    Q395 105 404 117 Q431 109 452 132 Q490 130 504 152
    C550 149 571 194 643 184 Q651 174 668 176
    C687 152 733 145 756 158 C761 140 785 132 798 135
    C821 107 870 109 888 134 Q921 135 931 148 Q953 147 976 163
    C1014 158 1014 173 1048 168 C1063 149 1080 147 1095 148
    Q1105 133 1127 132 C1126 97 1163 69 1195 80
    C1216 17 1309 17 1331 70 C1367 64 1396 95 1398 120
    Q1420 112 1434 126 Q1467 120 1485 147 Q1519 149 1536 171`);
  const bank = new Path2D(crest);
  bank.lineTo(1536, 260);
  bank.lineTo(0, 260);
  bank.closePath();
  const gradient = g.createLinearGradient(0, 24, 0, 223);
  gradient.addColorStop(0, '#ffd500');
  gradient.addColorStop(1, '#ff1200');
  g.fillStyle = gradient;
  g.fill(bank);
  g.save();
  g.clip(bank);
  g.fillStyle = '#ff3700';
  g.fill(new Path2D(`
    M50 270 Q160 147 232 155 Q255 120 297 129 C301 100 377 79 396 145
    Q436 137 487 167 Q550 213 600 270Z M670 270 Q741 152 796 165
    C817 132 875 128 884 154 Q926 148 1020 270Z
    M1020 270 Q1131 134 1226 153 C1229 121 1267 97 1297 109
    C1312 77 1388 85 1385 135 Q1432 126 1455 173 Q1480 208 1495 270Z`));
  // The last row is repeated below the strip, so it has to be one flat colour.
  const foot = g.createLinearGradient(0, 196, 0, 252);
  foot.addColorStop(0, 'rgba(255,18,0,0)');
  foot.addColorStop(1, 'rgb(255,18,0)');
  g.fillStyle = foot;
  g.fillRect(0, 196, tile.width, 60);
  g.restore();
  g.lineJoin = 'round';
  for (let i = 16; i > 0; i--) {
    g.lineWidth = i * 2;
    g.strokeStyle = 'rgba(255,230,88,' + .105 * (1 - i / 17) + ')';
    g.stroke(crest);
  }
  g.lineWidth = 1.32;
  g.strokeStyle = '#fffaff';
  g.stroke(crest);
  const tex = new THREE.CanvasTexture(tile);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Everything that changes slowly across the sky. The stage view evaluates it on
// a fine grid of vertices, the rim per pixel; the two agree within a third of a level.
const gradient = `
  uniform vec2 line;
  uniform float tropic, winter, desert, drift, still;
  void gradient(float x, float y, out vec3 c, out vec3 at) {
    float distanceX = x - line.x - line.y * y;
    float k = still >= 0. ? still : smoothstep(-.072, .072, distanceX);
    float halo = exp(-abs(distanceX) * 11.);
    float cloudsY = y + .021 * sin(3.9 * x + drift) + .0021 * sin(29. * x + drift) + .0013 * sin(71. * x - drift);
    vec3 top = mix(vec3(.021,.026,.057), vec3(.027,.025,.057), k);
    vec3 mid = mix(vec3(.039,.071,.168), vec3(.098,.069,.151), k);
    vec3 low = mix(vec3(.108,.204,.387), vec3(.451,.173,.129), k);
    low += tropic * vec3(.0,.044,.04) + desert * vec3(.119,.034,.0);
    mid += winter * vec3(.0,.017,.024) + tropic * vec3(.0,.008,.02);
    c = mix(top, mid, smoothstep(.0,.49,1. - y));
    c = mix(c, low, 1. - smoothstep(.14,.61,cloudsY));
    c += vec3(.066,.029,.012) * halo * (1. - y * .72);
    at = vec3(k, halo, cloudsY);
  }`;

const fragment = `
  #ifdef RIM
  ${gradient}
  #else
    uniform float desert;
    varying vec3 base, at;
  #endif
  uniform sampler2D clouds;
  uniform vec2 size, moonAt, pixel;
  uniform float t, stars, aurora, moon, show;
  vec3 hash(vec2 cell) {
    vec3 a = fract(cell.xyx * vec3(.1031,.103,.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.xxy + a.yzz) * a.zyx);
  }
  void main() {
    vec2 v = gl_FragCoord.xy * pixel;
    float x = v.x, y = v.y;
    float aspect = size.x / size.y;
    #ifdef RIM
      vec3 c, at;
      gradient(x, y, c, at);
    #else
      vec3 c = base;
    #endif
    float k = at.x, halo = at.y, cloudsY = at.z;

    // One sparse field of pinpricks, stationary except for a few brighter stars.
    if (y > .45) {
      vec2 grid = v * size / 38.;
      vec3 seed = hash(floor(grid));
      vec2 delta = (fract(grid) - .1 - .8 * seed.xy) * 38.;
      float d = dot(delta, delta);
      if (seed.z > .43 && d < 70.) {
      float bright = seed.z * seed.z;
      float twinkle = 1. + step(.85,seed.z) * .15 * sin(t * (1.4 + seed.x * 1.6) + 35. * seed.y);
      float point = (1. - smoothstep(.03, .44 + bright * 1.76, d)) * (.033 + .59 * bright);
      point += .034 * bright * exp(-.096 * d);
      c += mix(vec3(.66,.8,1.),vec3(1.,.83,.56),seed.x) * point * twinkle
         * smoothstep(.45,.71,y) * stars;
      }
    }

    // Folded auroral curtain. Short corrugations soften towards the violet tip.
    if (aurora > .001) {
      float a = x * aspect + .11 * sin(t * .22);
      float fold = sin(6. * a + .63 * sin(9. * a + t * .31));
      float base = .679 + .086 * fold + .037 * sin(a * 12. - t * .16);
      float h = y - base;
      float pleat = .83 + .1 * sin(98. * a + fold * 8.) + .06 * sin(237. * a + t * .8);
      float ribbon = smoothstep(-.044,.012,h) * exp(-max(h, 0.) * 10.);
      vec3 silk = mix(vec3(.077,.73,.56), vec3(.24,.23,.68), smoothstep(.02,.16,h));
      c += silk * aurora * ribbon * (.35 + .65 * pleat) * (.79 + .18 * fold);
    }

    // The moon is reserved for wide, quiet views, between the globe and ticket.
    if (moon > .001) {
      vec2 m = (v - moonAt) * vec2(aspect,1.) / .019;
      float r = length(m);
      float disk = 1. - smoothstep(.94,1.02,r);
      float limb = sqrt(max(0.,1. - r*r));
      float relief = smoothstep(.34,.41, length(m + vec2(.21,-.19)));
      relief += smoothstep(.24,.29, length(m + vec2(-.34,.33)));
      vec3 haze = mix(vec3(.2,.37,.67), vec3(.6,.32,.16), k);
      c += moon * (.28 * haze * exp(-.54 * r) + vec3(1.12,.99,.73) * disk * (.63 + .31 * limb + .058 * relief - .1 * m.x));
    }

    if (y < .725) {
      float u = (x - .5) * aspect;
      vec2 farUV = vec2(.21 + u * .59 - t * .0014, (cloudsY - .39) / .317);
      vec2 nearUV = vec2(.78 + u * .46 - t * .0024, (cloudsY - .328) / .31);
      float opacity = (1. - show * .45) * (1. - desert * .48);
      vec3 shade = mix(vec3(.042,.062,.131), vec3(.084,.063,.133), k);
      vec3 shine = mix(vec3(.105,.18,.34), vec3(.32,.147,.105), k) * .82;
      vec3 silver = mix(vec3(.33,.51,.89), vec3(.92,.47,.23), k) * opacity;
      // Always magnified, and no seam where the branch around it ends.
      vec3 cloud = textureLod(clouds, farUV, 0.).rgb;
      c = mix(c, shade + cloud.g * shine, cloud.r * .46 * opacity) + silver * (cloud.b * .46 * (.36 + .29 * halo));
      cloud = textureLod(clouds, nearUV, 0.).rgb;
      c = mix(c, shade + cloud.g * shine, cloud.r * .65 * opacity) + silver * (cloud.b * .65 * (.36 + .47 * halo));
    }
    c *= 1. - .18 * show;
    gl_FragColor = vec4(c,1.);
  }`;

// The sky belongs behind each stage, after its solid parts: hidden pixels never
// run the shader. The rim covers what the split panels leave open: the header
// and the hairlines between them.
export function sky(cell) {
  const u = {
    cell,
    pixel: {value: new THREE.Vector2()},
    clouds: {value: clouds()}, size: {value: new THREE.Vector2()}, line: {value: new THREE.Vector2()},
    moonAt: {value: new THREE.Vector2(.691, .713)},
    t: {value: 0}, still: {value: -1}, drift: {value: 0}, show: {value: 0}, stars: {value: 1}, moon: {value: 0},
    winter: {value: 0}, tropic: {value: 0}, desert: {value: 0}, aurora: {value: 0},
  };
  const material = new THREE.ShaderMaterial({
    depthWrite: false, uniforms: u, fragmentShader: fragment,
    vertexShader: gradient + `
      uniform vec4 cell;
      varying vec3 base, at;
      void main() {
        vec2 v = cell.xy + uv * cell.zw;
        gradient(v.x, v.y, base, at);
        gl_Position = vec4(position.xy,1.,1.);
      }`
  });
  const flat = new THREE.ShaderMaterial({
    depthWrite: false, uniforms: u, fragmentShader: fragment, defines: {RIM: 1},
    vertexShader: 'void main() { gl_Position = vec4(position.xy,1.,1.); }'
  });
  // The same spacing on screen for every panel: finer would only make slivers.
  const grids = [1, 2, 3].map(i => [1, 2, 3].map(j => new THREE.PlaneGeometry(2, 2, 48 * i, j < 3 ? 22 * j : 64)));
  const mesh = new THREE.Mesh(grids[2][2], material);
  const fit = (w, h) => { mesh.geometry = grids[w > .67 ? 2 : w > .34 ? 1 : 0][h > .69 ? 2 : h > .35 ? 1 : 0]; };
  mesh.frustumCulled = false;
  mesh.renderOrder = 100;

  const corners = new THREE.BufferAttribute(new Float32Array(41 * 12), 3), index = [];
  for (let i = 0; i < 41; i++) index.push(...[0,1,2, 2,1,3].map(j => i*4 + j));
  const rim = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', corners).setIndex(index), flat);
  rim.frustumCulled = false;
  rim.renderOrder = -10;
  const seen = new Float64Array(43);
  function around(panels, vw, vh) {
    rim.visible = !panels[0].solo;
    if (!rim.visible) return;
    // Only a new layout needs new corners.
    let n = 0, moved = false;
    const note = x => { if (seen[n] !== x) { seen[n] = x; moved = true; } n++; };
    note(vw); note(vh); note(panels.length);
    for (let i = 0; i < panels.length && i < 10; i++) for (let j = 0; j < 4; j++) note((panels[i].at ?? panels[i].px)[j]);
    if (!moved) return;
    n = 0;
    const rect = (x0, y0, x1, y1) => {
      for (const [x, y] of [[x0,y0], [x1,y0], [x0,y1], [x1,y1]]) corners.setXYZ(n++, x*2 - 1, y*2 - 1, 0);
    };
    const dx = 4 / vw, dy = 4 / vh;
    rect(0, Math.max(...panels.map(({at, px}) => (at ?? px)[1] + (at ?? px)[3])) - dy, 1, 1);
    for (const p of panels.slice(0, 10)) {
      const [x, y, w, h] = p.at ?? p.px;
      rect(x - dx, y - dy, x + w + dx, y);
      rect(x - dx, y + h, x + w + dx, y + h + dy);
      rect(x - dx, y, x, y + h);
      rect(x + w, y, x + w + dx, y + h);
    }
    corners.needsUpdate = true;
    rim.geometry.setDrawRange(0, n * 1.5);
  }
  return {mesh, rim, around, fit, u};
}
