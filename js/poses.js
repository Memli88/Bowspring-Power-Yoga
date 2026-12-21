// Pose data (numeric). Right-lead authoring; left variants are mirrored automatically.
// Conventions: Y up, mat along Z, figure faces +Z when standing, figure's RIGHT = -X.
// Euler: Ry(yaw)Rx(pitch)Rz(roll). pitch>0 = torso tips forward (flexion). Spine angles: pitch(+flex/-ext), roll(+ right), yaw(+ left).
import { Q, D2R } from './math.js';
import { solve, fitPelvis, mirrorPose, clone } from './skeleton.js';

export const MUSCLE_IDS = ['gmax', 'gmed', 'quad', 'ham', 'add', 'calf', 'tib', 'foot', 'erec', 'mult', 'obl', 'serr', 'lat', 'trap', 'pec', 'delt', 'tri', 'bic', 'fore', 'cuff', 'rect', 'tva', 'pelv', 'diaph'];
export const UNPAIRED = ['rect', 'tva', 'pelv', 'diaph'];

const eu = (yaw, pitch, roll) => Q.eul(yaw, pitch, roll);
const comp = (...ops) => { let q = [0, 0, 0, 1]; for (const [a, d] of ops) q = Q.mul(q, Q.axis(a === 'x' ? [1, 0, 0] : a === 'y' ? [0, 1, 0] : [0, 0, 1], d * D2R)); return q; };
export const SP = (o = {}) => {
  const { lum = 0, thor = 0, neck = 0, head = 0, lr = 0, tr = 0, nr = 0, hr = 0, ly = 0, ty = 0, ny = 0, hy = 0 } = o;
  return [lum / 2, lr / 2, ly / 2, lum / 2, lr / 2, ly / 2, thor / 2, tr / 2, ty / 2, thor / 2, tr / 2, ty / 2, neck, nr, ny, head, hr, hy];
};
const hand = (k, o) => ({ g: 1, p: [0, 0, 0], o: [0, 0, 0], dir: [0, -1, 0], cf: 0, ext: .9, pole: [k === 'R' ? -.6 : .6, 0, -.8], palm: [0, 0, 1], wr: 0, dome: .6, spr: .7, lift: 0, ...o });
const foot = (k, o) => ({ g: 1, p: [0, 0, 0], o: [0, 0, 0], dir: [0, -1, 0], cf: 0, ext: .9, pole: [k === 'R' ? -.2 : .2, 0, 1], pf: 0, te: 0, lift: 0, ...o });
const HERO = { lum: -14, thor: -8, neck: -6, head: -6 };
const mir = (v) => [-v[0], v[1], v[2]];

// RAW poses: only the RIGHT-lead (or symmetric) version is authored.
const RAW = {
  seedKata: {
    sym: true, pel: [0, .52, -.15], q: eu(0, 92, 0), sp: SP({ ...HERO, neck: -8 }),
    RH: { p: [-.16, 0, .33], dome: .85, spr: .9, pole: [-.7, 0, -.5] },
    RF: { p: [-.10, 0, -.60], o: [0, 80, 0], pole: [-.15, -.3, 1] },
  },
  crouchingCat: {
    sym: true, pel: [0, .74, -.30], q: eu(0, 120, 0), sp: SP(HERO),
    RH: { p: [-.17, 0, .42], dome: .85, spr: .9, pole: [-.6, .2, -.7] },
    RF: { p: [-.12, 0, -.47], o: [0, 50, 0], pole: [-.25, .1, 1] },
  },
  catWave: {
    sym: true, pel: [0, .56, -.14], q: eu(0, 98, 0), sp: SP({ ...HERO, lum: -16 }),
    RH: { p: [-.16, 0, .40], dome: .85, spr: .9, pole: [-.7, 0, -.5] },
    RF: { p: [-.12, 0, -.47], o: [0, 50, 0], pole: [-.25, .1, 1] },
  },
  serviceArms: {
    sym: true, pel: [0, .50, 0], q: eu(0, 0, 0), sp: SP({ lum: -14, thor: -6, neck: 0, head: 0 }),
    RH: { g: 0, cf: 1, dir: [0, -.752, .66], ext: .708, pole: [-.2, -.1, -1], palm: [0, 1, 0], wr: 8, dome: .6, spr: .8 },
    RF: { p: [-.10, 0, -.40], o: [0, 80, 0], pole: [-.05, -.3, 1] },
  },
  ecstasyArms: {
    sym: true, pel: [0, .50, 0], q: eu(0, 0, 0), sp: SP({ lum: -14, thor: -12, neck: -6, head: -8 }), wing: [.004, 0],
    RH: { g: 0, cf: 1, dir: [-.42, 1, .05], ext: .985, pole: [-.3, 0, -1], palm: [.5, 0, .8], wr: 0, dome: .5, spr: 1 },
    RF: { p: [-.10, 0, -.40], o: [0, 80, 0], pole: [-.05, -.3, 1] },
  },
  springStep: {
    pel: [-.02, .40, -.06], q: eu(0, 78, 0), sp: SP({ ...HERO, neck: -8 }),
    RH: { p: [-.17, 0, .34], dome: .8, spr: .9, pole: [-.7, 0, -.5] },
    LH: { p: [.17, 0, .34], dome: .8, spr: .9, pole: [.7, 0, -.5] },
    RF: { p: [-.34, 0, .30], o: [-18, 0, 0], pole: [-.6, .2, .8] },
    LF: { p: [.10, 0, -.62], o: [0, 62, 0], pole: [0, -.3, 1] },
  },
  lowBowLunge: {
    pel: [0, .50, -.05], q: eu(0, 22, 0), sp: SP({ lum: -16, thor: -8, neck: -2, head: -2 }),
    RH: { g: 0, dir: [-.12, .15, .98], ext: .72, pole: [-.1, -1, -.1], palm: [0, 1, 0], wr: 6, dome: .6, spr: .8 },
    LH: { g: 0, dir: [.12, .15, .98], ext: .72, pole: [.1, -1, -.1], palm: [0, 1, 0], wr: 6, dome: .6, spr: .8 },
    RF: { p: [-.12, 0, .42], pole: [-.2, 0, 1] },
    LF: { p: [.10, 0, -.52], o: [0, 64, 0], pole: [.1, -.3, 1] },
  },
  twistedCatLunge: {
    pel: [-.03, .42, -.04], q: eu(0, 80, 0), sp: SP({ lum: -12, thor: -8, neck: -4, head: -4, ly: -14, ty: -46, ny: -10 }),
    RH: { g: 0, dir: [-.15, 1, -.1], ext: .985, pole: [-.3, 0, -1], palm: [0, 0, 1], wr: 0, dome: .5, spr: 1 },
    LH: { p: [0, 0, .34], dome: .85, spr: .9, pole: [.7, 0, -.5] },
    RF: { p: [-.40, 0, .32], o: [-15, 0, 0], pole: [-.6, .2, .8] },
    LF: { p: [.12, 0, -.60], o: [0, 62, 0], pole: [.1, -.3, 1] },
  },
  risingBow: {
    pel: [0, .62, -.02], q: eu(0, 8, 0), sp: SP({ lum: -16, thor: -10, neck: -4, head: -6 }),
    RH: { g: 0, dir: [-.25, .75, .6], ext: .985, pole: [-.3, 0, -1], palm: [1, 0, 0], wr: 0, dome: .5, spr: 1 },
    LH: { g: 0, dir: [.25, .75, .6], ext: .985, pole: [.3, 0, -1], palm: [-1, 0, 0], wr: 0, dome: .5, spr: 1 },
    RF: { p: [-.12, 0, .46], pole: [-.15, 0, 1] },
    LF: { p: [.10, 0, -.50], o: [0, 70, 0], pole: [.1, -.2, 1] },
  },
  wideStance: {
    pel: [0, .58, 0], q: eu(0, 0, 0), sp: SP({ lum: -14, thor: -8, neck: 0, head: 0 }),
    RH: { g: 0, cf: 1, dir: [-.75, .66, 0], ext: .708, pole: [-.66, -.75, 0], palm: [0, 0, 1], wr: 0, dome: .6, spr: 1 },
    LH: { g: 0, cf: 1, dir: [.75, .66, 0], ext: .708, pole: [.66, -.75, 0], palm: [0, 0, 1], wr: 0, dome: .6, spr: 1 },
    RF: { p: [-.14, 0, .55], pole: [-.1, 0, 1] },
    LF: { p: [.20, 0, -.55], o: [45, 0, 0], pole: [.6, 0, .8] },
  },
  sideBow: {
    pel: [0, .58, 0], q: eu(0, 0, 0), sp: SP({ lum: -8, thor: -4, neck: 0, head: 0, lr: 14, tr: 16 }),
    RH: { g: 0, dir: [-.2, -.95, .15], ext: .85, pole: [-.4, 0, -1], palm: [1, 0, 0], wr: 0, dome: .5, spr: .8 },
    LH: { g: 0, dir: [-.45, .85, .05], ext: .985, pole: [.3, 0, -1], palm: [-1, 0, 0], wr: 0, dome: .5, spr: 1 },
    RF: { p: [-.14, 0, .55], pole: [-.1, 0, 1] },
    LF: { p: [.20, 0, -.55], o: [45, 0, 0], pole: [.6, 0, .8] },
  },
  infinityBalance: {
    pel: [-.03, .84, .10], q: eu(0, 133, 0), sp: SP({ lum: -12, thor: -6, neck: -8, head: -8, ly: 8, ty: 36, ny: 10 }),
    RH: { p: [-.22, 0, .60], dome: .9, spr: .9, pole: [-.7, 0, -.5] },
    LH: { g: 0, dir: [.2, 1, 0], ext: .985, pole: [.3, 0, -1], palm: [0, 0, 1], wr: 0, dome: .5, spr: 1 },
    RF: { p: [-.10, 0, .08], pole: [-.15, 0, 1] },
    LF: { g: 0, dir: [.12, .05, -.99], ext: .82, pole: [0, -1, -.2], pf: 35 },
  },
  hopWide: {
    sym: true, pel: [0, .62, -.22], q: eu(0, 118, 0), sp: SP(HERO),
    RH: { p: [-.17, 0, .40], dome: .85, spr: .9, pole: [-.6, .2, -.7] },
    RF: { p: [-.34, 0, -.40], o: [-20, 50, 0], pole: [-1, 0, .4] },
  },
  hopNarrow: {
    sym: true, pel: [0, .78, -.30], q: eu(0, 120, 0), sp: SP(HERO),
    RH: { p: [-.17, 0, .40], dome: .85, spr: .9, pole: [-.6, .2, -.7] },
    RF: { p: [-.07, 0, -.50], o: [0, 50, 0], pole: [.2, 0, 1] },
  },
  sidePlankBow: {
    pel: [0, .60, -.12], q: comp(['y', -90], ['z', -90]), sp: SP({ lum: -4, thor: -2, lr: -12, tr: -14 }),
    LH: { p: [0, 0, .40], o: [-90, 0, 0], dome: .8, spr: .9, pole: [0, 0, -1] },
    RH: { g: 0, dir: [-.12, .85, .5], ext: .985, pole: [0, 0, -1], palm: [-1, 0, 0], wr: 0, dome: .5, spr: 1 },
    LF: { p: [0, 0, -.88], o: [-90, 0, -90], pole: [-1, 0, 0] },
    RF: { p: [-.12, 0, -.70], o: [-90, 0, 0], pole: [-1, 0, 0] },
  },
  blueMoonPrep: {
    sym: true, pel: [0, .92, .28], q: eu(0, 172, 0), sp: SP({ lum: -12, thor: -6, neck: -6, head: -6 }),
    RH: { p: [-.17, 0, .42], dome: .85, spr: .9, pole: [-.6, .2, -.7] },
    RF: { p: [-.12, 0, .16], o: [0, 75, 0], pole: [-.1, 0, 1] },
  },
  humbleCat: {
    sym: true, pel: [0, .48, -.30], q: eu(0, 128, 0), sp: SP({ lum: -14, thor: -6, neck: 4, head: 6 }),
    RH: { p: [-.18, 0, .58], dome: .9, spr: .9, pole: [-.7, 0, -.5] },
    RF: { p: [-.38, 0, -.60], o: [0, 78, 0], pole: [-1, -.3, .3] },
  },
  gluteBridge: {
    sym: true, pel: [0, .36, 0], q: comp(['y', 180], ['x', -120]), sp: SP({ lum: -8, thor: 6, neck: 10, head: 0 }),
    RH: { p: [.25, 0, -.05], o: [180, 0, 0], dome: .3, spr: .6, pole: [.5, .2, 0] },
    RF: { p: [.10, 0, -.52], o: [180, 0, 0], pole: [0, 1, .3] },
  },
  twistRest: {
    pel: [0, .17, 0], q: comp(['z', -78], ['y', 180], ['x', -90]), sp: SP({ lum: -2, ly: 39, ty: 39 }),
    RH: { g: 0, cf: 1, dir: [-1, -.05, 0], ext: .96, pole: [0, 0, -1], palm: [0, 1, 0], wr: 0, dome: .3, spr: .7 },
    LH: { g: 0, cf: 1, dir: [1, -.05, 0], ext: .96, pole: [0, 0, -1], palm: [0, 1, 0], wr: 0, dome: .3, spr: .7 },
    RF: { g: 0, cf: 1, dir: [0, -.69, .73], ext: .57, pole: [0, 0, 1], pf: 10 },
    LF: { g: 0, cf: 1, dir: [0, -.69, .73], ext: .57, pole: [0, 0, 1], pf: 10 },
  },
  savasana: {
    sym: true, pel: [0, .10, 0], q: eu(180, -90, 0), sp: SP({ lum: -4, thor: 2 }),
    RH: { p: [.26, 0, 0], o: [180, 0, 180], dome: .3, spr: .6, pole: [.5, .2, 0] },
    RF: { p: [.13, 0, -.78], o: [180, -62, 0], pole: [0, 1, 0] },
  },
};

export function bakeRaw(name, raw, opts = {}) {
  const P = {
    pel: raw.pel.slice(), pq: raw.q.slice(), sp: raw.sp.slice(), wing: raw.wing || [0, 0],
    H: { R: hand('R', raw.RH || {}), L: hand('L', raw.LH || mirrorOf(hand('L', {}), hand('R', raw.RH || {}), 'H')) },
    F: { R: foot('R', raw.RF || {}), L: foot('L', raw.LF || {}) },
    mus: {}, band: [0, 0, 0, 0],
  };
  if (raw.sym) {  // derive the opposite limb by mirroring the right
    const M = mirrorPose({ ...P, mus: {} });
    if (!raw.LH) P.H.L = M.H.L; if (!raw.LF) P.F.L = M.F.L;
  } else {
    if (!raw.LH) P.H.L = mirrorPose({ ...P, mus: {} }).H.L;
    if (!raw.LF) P.F.L = mirrorPose({ ...P, mus: {} }).F.L;
  }
  for (const id of MUSCLE_IDS) P.mus[id] = [.1, .1];
  return P;
}
function mirrorOf(a) { return a; }

export function buildAll() {
  const out = {};
  for (const [name, raw] of Object.entries(RAW)) {
    const P = bakeRaw(name, raw);
    P.name = name;
    if (!raw.noFit) fitPelvis(P);
    out[name + '@R'] = P;
    out[name + '@L'] = raw.sym ? P : mirrorPose(P);
  }
  return out;
}
export { RAW };
