import * as T from 'three';
import { Clay, clay, cream, ink, tint, color } from './clay.js';

const gold = '#ffc14e',
  red = '#e34946',
  wood = '#96512f',
  bright = '#fff2bf';
const props = {
  glass(b) {
    b.loft(
      cream,
      [
        [-0.079, 0],
        [-0.077, 0.059],
        [-0.067, 0.06],
        [-0.06, 0.018],
        [-0.047, 0.012],
        [0.07, 0.012],
        [0.081, 0.03],
        [0.102, 0.045],
        [0.181, 0.065],
        [0.229, 0.069],
        [0.231, 0.059],
        [0.22, 0.058],
      ],
      10,
      1,
    );
    b.loft(
      gold,
      [
        [0.089, 0.039],
        [0.115, 0.054],
        [0.192, 0.069],
        [0.197, 0],
      ],
      10,
      1,
    );
    for (let i = 0; i < 3; i++) b.oval(cream, 0.02 * (i - 1), 0.124 + i * 0.018, 0.058, 0.007, 0.008, 0.006, 5, 3);
  },
  cup(b) {
    b.loft(
      cream,
      [
        [-0.031, 0],
        [-0.028, 0.052],
        [-0.012, 0.067],
        [0.119, 0.08],
        [0.127, 0.075],
        [0.124, 0.068],
        [0.114, 0.068, 0.068, 0, 0, wood],
        [0.113, 0, 0, 0, 0, wood],
      ],
      12,
      1,
    );
    b.loft(
      '#368e98',
      [
        [0.022, 0.074],
        [0.078, 0.079],
      ],
      12,
      1,
    );
    b.line(
      cream,
      [
        [0.064, 0.002, 0],
        [0.104, 0.006, 0],
        [0.124, 0.032, 0],
        [0.119, 0.071, 0],
        [0.096, 0.086, 0],
        [0.066, 0.084, 0],
      ],
      0.016,
      6,
    );
  },
  bowl(b) {
    b.loft(
      red,
      [
        [0.032, 0],
        [0.033, 0.069],
        [0.05, 0.072],
        [0.063, 0.104],
        [0.105, 0.142],
        [0.151, 0.156],
        [0.16, 0.155, 0.155, 0, 0, cream],
        [0.162, 0.142, 0.142, 0, 0, cream],
        [0.14, 0.136, 0.136, 0, 0, gold],
        [0.14, 0, 0, 0, 0, gold],
      ],
      12,
      1,
    );
    for (let i = 0; i < 3; i++) b.oval(cream, 0.05 * (i - 1), 0.147, 0.042 * Math.sin(i), 0.053, 0.023, 0.052, 6, 4);
    b.line(
      wood,
      [
        [0.043, 0.133, 0],
        [0.18, 0.265, 0.022],
      ],
      0.009,
    );
  },
  horn(b) {
    b.at(0, 0, 0, { rx: 2.61, rz: -0.53 }, () =>
      b.loft(
        gold,
        [
          [-0.172, 0],
          [-0.168, 0.021],
          [-0.06, 0.035],
          [0.051, 0.045],
          [0.118, 0.06, 0.06, 0, 0, red],
          [0.221, 0.082],
          [0.305, 0.123],
          [0.315, 0.138, 0.138, 0, 0, red],
          [0.334, 0.138, 0.138, 0, 0, red],
          [0.34, 0.116],
          [0.283, 0.09, 0.09, 0, 0, wood],
          [0.119, 0, 0, 0, 0, ink],
        ],
        12,
        1,
      ),
    );
  },
  lantern(b) {
    b.line(
      ink,
      [
        [-0.07, -0.129, 0],
        [-0.071, -0.049, 0],
        [-0.053, -0.007, 0],
        [0, 0.016, 0],
        [0.053, -0.007, 0],
        [0.071, -0.049, 0],
        [0.07, -0.129, 0],
      ],
      0.012,
    );
    const lit = tint('#ffa044', 2.2);
    b.loft(
      lit,
      [
        [-0.388, 0],
        [-0.385, 0.081, 0.081, 0, 0, red],
        [-0.361, 0.086],
        [-0.311, 0.132],
        [-0.254, 0.149],
        [-0.188, 0.141],
        [-0.125, 0.099],
        [-0.114, 0.078, 0.078, 0, 0, red],
        [-0.091, 0.082, 0.082, 0, 0, red],
        [-0.09, 0],
      ],
      12,
      1,
    );
    for (const y of [-0.31, -0.191])
      b.loft(
        gold,
        [
          [y, 0.142],
          [y + 0.011, 0.143],
        ],
        12,
        1,
      );
  },
  torch(b) {
    b.loft(
      wood,
      [
        [-0.156, 0],
        [-0.146, 0.025],
        [0.296, 0.036],
        [0.311, 0.066, 0.066, 0, 0, ink],
        [0.404, 0.086, 0.086, 0, 0, ink],
        [0.41, 0],
      ],
      9,
    );
    b.loft(
      tint('#ff9931', 1.8),
      [
        [0.372, 0.026],
        [0.42, 0.09],
        [0.485, 0.112],
        [0.567, 0.072, 0.07, 0, 0.022],
        [0.678, 0, 0, 0, -0.013],
      ],
      10,
    );
    b.oval(bright, 0, 0.464, 0.077, 0.057, 0.091, 0.044);
  },
  tray(b) {
    b.loft(
      '#86b4c7',
      [
        [0.032, 0],
        [0.047, 0.244, 0.134],
        [0.08, 0.263, 0.148],
        [0.087, 0.251, 0.139],
        [0.074, 0.235, 0.127],
        [0.072, 0],
      ],
      12,
      0.55,
    );
    for (const x of [-0.156, -0.053, 0.053, 0.156]) {
      b.oval('#df984a', x, 0.105, 0, 0.056, 0.053, 0.089);
      b.oval(cream, x, 0.134, 0.009, 0.05, 0.024, 0.071);
    }
  },
  balloon(b) {
    b.line(
      cream,
      [
        [0, -0.119, 0],
        [0, 0.22, 0],
        [0.074, 0.616, 0],
        [0.062, 0.853, 0],
      ],
      0.006,
    );
    b.oval(red, 0.062, 1.121, 0, 0.228, 0.292, 0.23, 12, 8);
    b.oval(red, 0.062, 0.826, 0, 0.031, 0.042, 0.032);
    b.oval('#ffc2a3', -0.045, 1.228, 0.178, 0.029, 0.054, 0.013, 8, 4, -0.44, -0.45, -0.5);
  },
  phone(b) {
    b.loft(
      ink,
      [
        [-0.058, 0],
        [-0.056, 0.051, 0.018],
        [-0.04, 0.061, 0.018],
        [0.157, 0.061, 0.018],
        [0.168, 0.052, 0.018],
        [0.169, 0],
      ],
      10,
      0.31,
    );
    b.loft(
      '#acd6fa',
      [
        [-0.026, 0.05, 0.005, -0.017],
        [0.148, 0.05, 0.005, -0.017],
      ],
      8,
      0.3,
    );
    b.oval('#8196b5', -0.029, 0.135, 0.017, 0.019, 0.019, 0.008);
    b.oval('#293552', -0.029, 0.135, 0.023, 0.012, 0.012, 0.006, 6, 4);
    b.oval(cream, 0.019, 0.135, 0.017, 0.007, 0.007, 0.005, 6, 4);
  },
  fruit(b) {
    b.loft(
      wood,
      [
        [0.021, 0],
        [0.029, 0.095],
        [0.089, 0.17],
        [0.105, 0.178],
        [0.111, 0.167],
        [0.06, 0],
      ],
      12,
    );
    for (const [i, c] of [red, gold, '#a2c357', '#be3d64'].entries())
      b.oval(c, Math.sin(i * 1.57) * 0.084, 0.13, Math.cos(i * 1.57) * 0.084, 0.078, 0.075, 0.076, 8, 5);
    b.oval('#78a446', 0.045, 0.202, 0.085, 0.051, 0.019, 0.027, 6, 4, 0.43);
  },
  grapes(b) {
    for (let i = 0; i < 12; i++)
      b.oval(
        i % 3 ? '#accc64' : '#8cb84f',
        Math.sin(i * 2.2) * 0.059,
        0.158 - i * 0.0158,
        0.054 * Math.cos(i * 2.2),
        0.048,
        0.053,
        0.05,
        7,
        5,
      );
    b.line(
      wood,
      [
        [0, 0.127, 0],
        [0.029, 0.218, 0],
      ],
      0.011,
    );
    b.oval('#589641', -0.02, 0.19, 0, 0.061, 0.028, 0.043, 7, 4, -0.28);
  },
  pomegranate(b) {
    b.oval('#cd314b', 0, 0.1, 0, 0.113, 0.108, 0.107, 12, 7);
    b.loft(
      '#aa2136',
      [
        [0.184, 0.034],
        [0.217, 0.025],
        [0.237, 0.043],
        [0.228, 0],
      ],
      7,
    );
  },
  bag(b) {
    b.loft(
      '#e9754d',
      [
        [-0.387, 0],
        [-0.386, 0.122, 0.061],
        [-0.36, 0.134, 0.068],
        [-0.13, 0.124, 0.065],
        [-0.116, 0.123, 0.064],
        [-0.123, 0],
      ],
      12,
      0.36,
    );
    for (const z of [-0.036, 0.036])
      b.line(
        wood,
        [
          [-0.076, -0.155, z],
          [-0.065, -0.028, z],
          [-0.036, 0, z],
          [0.036, 0, z],
          [0.065, -0.028, z],
          [0.076, -0.155, z],
        ],
        0.012,
      );
    b.oval(cream, 0, -0.24, 0.068, 0.05, 0.052, 0.005);
  },
  drum(b) {
    b.at(0, -0.107, 0.11, {}, () => {
      b.loft(
        red,
        [
          [-0.127, 0],
          [-0.125, 0.174],
          [-0.103, 0.174],
          [0.111, 0.174],
          [0.131, 0.174, 0.174, 0, 0, cream],
          [0.132, 0, 0, 0, 0, cream],
        ],
        12,
      );
      for (const y of [-0.125, 0.104])
        b.loft(
          gold,
          [
            [y, 0.181],
            [y + 0.028, 0.181],
          ],
          12,
        );
      for (let j = 0; j < 10; j++)
        b.at(0, 0, 0, { ry: j * 0.628 }, () =>
          b.line(
            cream,
            [
              [-0.056, -0.11, 0.172],
              [0, 0.11, 0.178],
              [0.056, -0.11, 0.172],
            ],
            0.009,
          ),
        );
    });
  },
  fan(b) {
    b.line(
      wood,
      [
        [0, -0.112, 0],
        [0, 0.128, 0],
      ],
      0.021,
    );
    for (let i = -5; i <= 5; i++)
      b.at(0, 0.022, 0, { rz: i * 0.206 }, () =>
        b.loft(
          i % 2 ? red : '#ff9578',
          [
            [0.031, 0.004, 0.006],
            [0.201, 0.024, 0.012],
            [0.252, 0.03, 0.013, 0, 0, cream],
            [0.291, 0.031, 0.011],
            [0.294, 0],
          ],
          6,
          0.62,
        ),
      );
  },
  berliner(b) {
    // A soft bun with a pale frying line, sugar on the crown and a spot
    // of red jam at the fill hole. The bottom sits in the mitten.
    b.loft('#df7d29', [
      [-.014, 0], [-.006, .064], [.023, .11], [.061, .128],
      [.07, .13, .13, 0, 0, '#ffcf77'], [.087, .13, .13, 0, 0, '#ffdf95'],
      [.098, .129], [.129, .116], [.143, .105, .105, 0, 0, '#fff0cd'],
      [.161, .085, .085, 0, 0, cream], [.175, .05, .05, 0, 0, cream], [.18, 0, 0, 0, 0, cream],
    ], 14, 1);
    b.oval('#b11b3c', .034, .093, .119, .034, .029, .023, 8, 5);
    b.oval('#ff8c86', .025, .103, .14, .011, .008, .004, 5, 3);
    b.oval('#d32240', -.008, .178, .004, .035, .013, .032);
  },
  oliebol(b) {
    // A rougher ball of fried dough, with a folded edge, dark raisins
    // and an uneven dusting of sugar following the lumps in the crust.
    const sugar = color(cream), crust = color('#ac4d20');
    b.loft('#b95b25', [
      [-.021, 0], [-.008, .063], [.025, .105], [.077, .121], [.119, .115],
      [.151, .099], [.175, .071], [.185, .038], [.19, 0],
    ], 13, 1, (x, y, z, c, ao, u, v, j, i) => {
      const bump = Math.sin(i * 8.3 + j * 2.5), r = 1 + .106 * bump;
      const col = j >= 6 || (j === 5 && bump > -.58) ? sugar : bump < -.6 ? crust : c;
      b.vertex(x * r, y + .009 * bump, z * r, col, ao);
    });
    b.oval('#ba5524', -.094, .046, .044, .049, .046, .048, 7, 4);
    b.oval('#ca692b', .08, .104, .068, .046, .045, .048, 7, 4);
    for (const [x, y, z] of [[-.047, .105, .103], [.037, .047, .101], [.103, .119, -.027]]) {
      b.oval('#532837', x, y, z, .019, .018, .019, 6, 4);
    }
  },
  doughnut(b) {
    const glaze = '#f7998c';
    b.at(0, 0.075, 0, { rx: Math.PI / 2 }, () => {
      b.loft(
        '#dc8e49',
        [
          [0, 0.032],
          [-0.028, 0.044],
          [-0.042, 0.073],
          [-0.027, 0.1],
          [0, 0.114],
          [0.012, 0.115, 0.115, 0, 0, glaze],
          [0.033, 0.099, 0.099, 0, 0, glaze],
          [0.045, 0.073, 0.073, 0, 0, glaze],
          [0.032, 0.043, 0.043, 0, 0, glaze],
          [0.016, 0.031, 0.031, 0, 0, glaze],
          [0, 0.032],
        ],
        12,
        1,
      );
    });
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      b.oval(i % 2 ? cream : gold, 0.073 * Math.sin(t), 0.075 + 0.073 * Math.cos(t), 0.045, 0.014, 0.006, 0.003, 5, 3, i);
    }
  },
  guitar(b) {
    const top = color('#e69a54');
    b.at(0, 0, 0.053, { rz: -0.39 }, () => {
      // Waist of the soundbox, spruce top and a bound rosewood rim.
      b.at(0.173, 0, 0, { rz: -Math.PI / 2 }, () => {
        b.loft(
          wood,
          [
            [-0.061, 0],
            [-0.042, 0.098, 0.052],
            [0.012, 0.143, 0.065],
            [0.081, 0.155, 0.067],
            [0.167, 0.137, 0.067],
            [0.231, 0.179, 0.067],
            [0.299, 0.204, 0.069],
            [0.369, 0.194, 0.065],
            [0.418, 0.143, 0.052],
            [0.461, 0],
          ],
          12,
          0.55,
          (x, y, z, c, ao, u, f) => {
            b.vertex(x, y, z, f > 0.4 ? top : c, ao);
          },
        );
      });
      b.oval(ink, 0.3, 0, 0.068, 0.071, 0.071, 0.01, 12, 5);
      b.loft(
        '#502d2b',
        [
          [-0.038, 0.246, 0.018, 0.062, 0.018],
          [0.038, 0.246, 0.018, 0.062, 0.018],
        ],
        8,
        0.36,
      );
      b.oval(wood, -0.234, 0, 0.057, 0.084, 0.057, 0.023);
      b.oval(wood, 0.48, 0, 0.071, 0.018, 0.084, 0.012);
      for (const x of [-0.259, -0.215])
        for (const y of [-0.056, 0.056]) b.oval(gold, x, y, 0.054, 0.014, 0.017, 0.013, 6, 4);
      for (const y of [-0.018, 0, 0.018])
        b.line(
          cream,
          [
            [-0.23, y, 0.081],
            [0.195, y, 0.082],
            [0.48, y, 0.084],
          ],
          0.003,
        );
    });
  },
  spark(b) {
    b.line(
      '#adaba4',
      [
        [0, -0.121, 0],
        [0, 0.438, 0],
      ],
      0.009,
    );
  },
};

const cache = new Map(),
  glow = new T.MeshBasicMaterial({ vertexColors: true });
function prop(name) {
  if (!cache.has(name)) {
    const b = new Clay();
    if (name === 'star') {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          r = i % 2 ? 0.077 : 0.114;
        b.line(
          i % 2 ? gold : bright,
          [
            [0, 0, 0, 0.014],
            [Math.sin(a) * r, Math.cos(a) * r, 0, 0.001],
          ],
          0.006,
        );
      }
      b.at(0, 0, 0, { ry: Math.PI / 2 }, () => {
        for (const y of [-0.06, 0.06])
          for (const x of [-0.08, 0.08])
            b.line(
              bright,
              [
                [0, 0, 0, 0.012],
                [x, y, 0, 0.001],
              ],
              0.006,
            );
      });
      b.oval(bright, 0, 0, 0, 0.029, 0.029, 0.029);
    } else props[name](b);
    cache.set(name, b.geometry());
  }
  return new T.Mesh(cache.get(name), name === 'star' ? glow : clay);
}

// Instruments follow the wrist but keep their orientation. The socket follows the palm
// through the whole pose. Its child is free for action-specific tilts.
class Socket extends T.Group {
  updateMatrix() {
    this.quaternion.identity();
    for (let bone = this.parent; bone?.isBone; bone = bone.parent) this.quaternion.premultiply(bone.quaternion);
    this.quaternion.invert();
    super.updateMatrix();
  }
}
export function attach(bones, o, d) {
  const grip = {},
    w = d.shoulderX / 0.225;
  let spark = null;
  for (const S of ['L', 'R']) {
    const name = S === 'L' ? o.pl : o.pr,
      socket = name === 'drum' || name === 'guitar' ? new Socket() : new T.Group(),
      holder = (grip[S] = new T.Group());
    socket.position.set(0, -d.hand, 0.049 * w);
    socket.scale.setScalar(w);
    bones['hand' + S].add(socket);
    socket.add(holder);
    if (!props[name]) continue;
    const pastry = name === 'doughnut' && (o.city === 'berlin' || o.city === 'amsterdam');
    const mesh = prop(pastry ? (o.city === 'berlin' ? 'berliner' : 'oliebol') : name);
    if (pastry) mesh.position.z = .024;
    if (name === 'tray' || name === 'fruit') {
      mesh.position.x = (S === 'R' ? -1 : 1) * 0.178;
      mesh.position.y = name === 'tray' ? 0.034 : 0.02;
    }
    if (name === 'phone') mesh.position.z = 0.036;
    holder.add(mesh);
    mesh.castShadow = true;
    if (name === 'spark') {
      spark = new T.Group();
      spark.position.y = 0.438;
      spark.add(prop('star'));
      holder.add(spark);
    }
  }
  return { grip, spark };
}
