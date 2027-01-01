// People: body (look), move (acting). Until both are ready the page runs version 1; ?people=2 shows the new ones.
import * as v1 from './people/v1.js';
import {makeBody} from './people/body.js';
import {live as move} from './people/move.js';
import {query} from './app.js';
export const V2 = query.get('people') !== '1';
function person2(o, seed) { const p = makeBody(o, seed); return Object.assign(p, {phase: p.r() * 9, x: 0, z: 0, fx: 0, fz: 0, ff: 0, face0: 0, fy: 0, air: 0}); }
export const person = V2 ? person2 : v1.person, live = V2 ? move : v1.live, PROPS = v1.PROPS;
