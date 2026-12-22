// Procedural female figure: skin / muscles / skeleton / bandha overlays, driven by solver output.
import * as AN from './anat.js';
import { V, Q, M, clamp } from './math.js';
import { loft, sphere, torus, disc, roundedSlab, gridNormals, SpriteBatch } from './gl.js';
import { DIM } from './skeleton.js';

const SKIN = [.80, .60, .50], WEAR = [.075, .08, .095], HAIR = [.12, .075, .06], BONE = [.93, .91, .84];
const R_ = (x) => x;
export const actColor = (a) => {
  a = clamp(a, 0, 1);
  const k = [[0, [.34, .13, .14]], [.5, [.88, .13, .10]], [.78, [1, .48, .05]], [1, [1, .92, .32]]];
  const i = Math.max(1, k.findIndex((x) => x[0] >= a)), [p, c0] = k[i - 1], [q, c1] = k[i], t = (a - p) / (q - p);
  return c0.map((v, j) => v + (c1[j] - v) * t);
};
const BAND_COL = { mula: [.35, 1, .55], udd: [.2, .95, 1], jal: [.55, .45, 1], maha: [.95, .9, 1] };
export { BAND_COL };

const prof = (L, rows, col) => rows.map(([t, rx, rz, zc, c]) => ({ y: t * L, rx, rz, zc: zc || 0, c: c || col }));

export class Figure {
  constructor(R) {
    this.R = R;
    const mk = (g, dyn) => R.mesh(g, dyn);
    this.mSphere = mk(sphere(14, 22)); this.mMus = mk(AN.muscle()); this.mPhal = mk(AN.phalanx()); this.mPalm = mk(AN.palm()); this.mDome = mk(AN.dome()); this.mTorus = mk(torus(1, .09, 48, 10)); this.mTorusThin = mk(torus(1, .035, 56, 8));
    const wearC = WEAR, skinC = SKIN;
    this.mThigh = mk(loft(prof(DIM.thigh, [[-.02, 0.0801, 0.0837, -.004, wearC], [.12, 0.0837, 0.0855, 0, wearC], [.45, 0.0746, 0.0783, .004, wearC], [.8, 0.0564, 0.0601, 0, wearC], [1.02, 0.0482, 0.0519, 0, wearC]], wearC), 20));
    this.mShin = mk(loft(prof(DIM.shin, [[-.02, 0.0482, 0.0519, 0, wearC], [.2, 0.0491, 0.0564, -.01, wearC], [.3, 0.0510, 0.0601, -.016, wearC], [.55, 0.0410, 0.0455, -.008, wearC], [.82, 0.0309, 0.0328, -.002, wearC], [.9, 0.0282, 0.0300, 0, wearC], [.905, 0.0282, 0.0300, 0, skinC], [1.0, 0.0273, 0.0291, 0, skinC]], skinC), 20));
    this.mUA = mk(loft(prof(DIM.ua, [[-.03, 0.0419, 0.0446, 0], [.3, 0.0400, 0.0437, .003], [.7, 0.0337, 0.0364, 0], [1.02, 0.0300, 0.0328, 0]], skinC), 18));
    this.mFA = mk(loft(prof(DIM.fa, [[-.02, 0.0300, 0.0328, 0], [.25, 0.0328, 0.0364, 0], [.7, 0.0246, 0.0246, 0], [1.02, 0.0218, 0.0191, 0]], skinC), 16));
    this.mNeck = mk(loft(prof(DIM.seg[4], [[-.1, 0.0455, 0.0473, 0], [.5, 0.0391, 0.0410, .0], [1.1, 0.0364, 0.0382, .004]], skinC), 16));
    // dynamic torso
    this.torsoSeg = 22;
    this.TS = [
      { P: -.075, rx: .150, rz: .105, zc: -.012, c: WEAR }, { P: -.030, rx: .168, rz: .120, zc: -.022, c: WEAR }, { P: .025, rx: .160, rz: .108, zc: -.012, c: WEAR },
      { u: .55, rx: .138, rz: .094, zc: 0, c: WEAR }, { u: 1.0, rx: .122, rz: .084, zc: 0, c: SKIN }, { u: 2.0, rx: .128, rz: .088, zc: 0, c: SKIN },
      { u: 2.55, rx: .146, rz: .098, zc: 0, c: WEAR }, { u: 3.0, rx: .158, rz: .114, zc: .014, c: WEAR }, { u: 3.6, rx: .165, rz: .102, zc: .004, c: WEAR },
      { u: 4.0, rx: .150, rz: .080, zc: -.004, c: SKIN }, { u: 4.28, rx: .060, rz: .060, zc: 0, c: SKIN }];
    const tg = loft(this.TS.map((s, i) => ({ y: i, rx: .1, rz: .1, zc: 0, c: s.c })), this.torsoSeg, true);
    this.torsoG = tg; this.mTorso = mk(tg, true);
    // item factory
    this.items = [];
    const mi = (mesh, o) => ({ mesh, model: new Float32Array(16), nm: new Float32Array(9), ...o });
    this._mi = mi;
    const skinProps = (extra) => ({ color: [1, 1, 1], vcol: true, spec: .07, shin: 20, rim: .22, rimCol: [1, .72, .58], wrap: .55, fres: .5, sss: .6, shadow: true, layer: 'skin', ...extra });
    this._skinProps = skinProps;
    const S = {};
    S.torso = mi(this.mTorso, skinProps());
    for (const k of ['R', 'L']) {
      S['thigh' + k] = mi(this.mThigh, skinProps()); S['shin' + k] = mi(this.mShin, skinProps());
      S['ua' + k] = mi(this.mUA, skinProps()); S['fa' + k] = mi(this.mFA, skinProps());
      for (const j of ['hip', 'knee', 'ankle', 'sho', 'elb', 'wri']) S[j + k] = mi(this.mSphere, skinProps());
      S['glute' + k] = mi(this.mSphere, skinProps());
      for (let i = 0; i < 5; i++) { S['fing' + k + i] = [0, 1, 2].map(() => mi(this.mSphere, skinProps())); }
      S['palm' + k] = mi(this.mSphere, skinProps());
      S['thumb' + k] = [0, 1].map(() => mi(this.mSphere, skinProps()));
      S['heel' + k] = mi(this.mSphere, skinProps()); S['rear' + k] = mi(this.mSphere, skinProps()); S['fore' + k] = mi(this.mSphere, skinProps());
      S['toes' + k] = mi(this.mSphere, skinProps()); S['big' + k] = mi(this.mSphere, skinProps()); for (let n = 2; n <= 5; n++) S['t' + n + k] = mi(this.mSphere, skinProps());
    }
    S.neck = mi(this.mNeck, skinProps()); S.head = mi(this.mSphere, skinProps()); S.nose = mi(this.mSphere, skinProps());
    S.hair = mi(this.mSphere, skinProps({ color: HAIR, vcol: false, spec: .35, shin: 18, sss: 0 }));
    S.pony = [0, 1, 2].map(() => mi(this.mSphere, skinProps({ color: HAIR, vcol: false, spec: .35, shin: 18, sss: 0 })));
    this.S = S;
    // vertex colour tint for lofted skin of limbs uses loft colours (vcol) ; spheres use uniform colour
    const sphereSkin = (it, c) => { it.color = c; it.vcol = false; };
    for (const k in S) { const v = S[k]; (Array.isArray(v) ? v : [v]).forEach((it) => { if (it.mesh === this.mSphere && it.layer === 'skin' && !it.color.__set) { it.color = SKIN; it.vcol = false; } }); }
    for (const k of ['R', 'L']) { for (const j of ['hip', 'knee', 'glute']) { S[j + k].color = WEAR; } }
    // muscles
    this.muscles = []; this._buildMuscles(mi);
    // bones
    this.bones = []; this._buildBones(mi);
    // bandha + ground + props
    this.rings = { mula: mi(this.mTorusThin, { unlit: true, additive: true, layer: 'band' }), jal: mi(this.mTorusThin, { unlit: true, additive: true, layer: 'band' }) };
    this.uddRings = [0, 1, 2].map(() => mi(this.mTorusThin, { unlit: true, additive: true, layer: 'band' }));
    this.mat = mi(R.mesh(roundedSlab(.61, 1.86, .012, .05)), { color: [.14, .30, .33], spec: .12, shin: 14, wrap: .2, layer: 'ground' });
    this.matEdge = mi(R.mesh(roundedSlab(.635, 1.885, .008, .055)), { color: [.07, .15, .17], wrap: .2, layer: 'ground' });
    const gd = disc(2.6, 64, 0); for (let i = 0; i < gd.col.length; i += 3) { const c = i === 0 ? 1 : 0; gd.col[i] = gd.col[i + 1] = gd.col[i + 2] = c; }
    this.glow = mi(R.mesh(gd), { unlit: true, vcol: true, color: [.07, .11, .15], layer: 'ground', gadd: true, zwrite: false });
    this.mDisc = R.mesh(disc(1, 24, 0));
    this.blobs = Array.from({ length: 24 }, () => mi(this.mDisc, { unlit: true, color: [0, 0, 0], alpha: .12, layer: 'ground', zwrite: false }));
    this.bolster = mi(R.mesh(loft([-.5, -.46, -.3, 0, .3, .46, .5].map((y, i) => ({ y: y * .5, rx: [.0, .06, .085, .09, .085, .06, 0][i] * 1.0, rz: [.0, .06, .085, .09, .085, .06, 0][i], c: [.5, .35, .3] })), 20)), { color: [.62, .42, .34], wrap: .4, spec: .05, layer: 'prop' });
    this.sprites = new SpriteBatch(220);
    this.state = {};
  }
  _buildMuscles(mi) {
    const L = DIM;
    // frame: 'pel' | 'th' | 'sh' | 'ft' | 'ua' | 'fa' | 'sp0..3'; lat>0 outward ; pos: t along bone (limbs) or y offset (torso frames, in segment length fraction)
    const D = [
      // id, frame, lat, along, ant, rx, ry, rz  ; along for limbs = fraction of bone length, for pel = metres, for spN = fraction of segment
      ['gmax', 'pel', .085, -.050, -.088, .088, .082, .072], ['gmed', 'pel', .118, .010, -.040, .050, .070, .046],
      ['quad', 'th', 0, .5, .056, .046, .19, .040], ['quad', 'th', .050, .5, .022, .035, .18, .034],
      ['ham', 'th', .030, .5, -.052, .036, .18, .032], ['ham', 'th', -.030, .5, -.052, .032, .18, .030],
      ['add', 'th', -.050, .45, -.004, .030, .17, .040],
      ['calf', 'sh', -.026, .24, -.052, .032, .11, .030], ['calf', 'sh', .030, .24, -.048, .028, .10, .030], ['calf', 'sh', 0, .46, -.036, .030, .14, .026], ['calf', 'sh', 0, .93, -.030, .011, .06, .011],
      ['tib', 'sh', .020, .40, .030, .018, .15, .018],
      ['foot', 'ft', 0, -.05, .045, .032, .012, .090],
      ['erec', 'sp0', .036, .5, -.062, .028, .62, .030], ['erec', 'sp1', .036, .5, -.064, .028, .62, .030], ['erec', 'sp2', .040, .5, -.066, .028, .62, .030], ['erec', 'sp3', .042, .5, -.066, .028, .62, .030],
      ['mult', 'sp0', .014, .5, -.046, .012, .58, .014], ['mult', 'sp1', .014, .5, -.048, .012, .58, .014], ['mult', 'sp2', .014, .5, -.050, .012, .58, .014],
      ['obl', 'sp0', .105, .5, .012, .030, .62, .062], ['obl', 'sp1', .110, .5, .010, .030, .62, .062],
      ['serr', 'sp2', .135, .4, .012, .022, .55, .056], ['serr', 'sp3', .150, .25, .010, .022, .55, .052],
      ['lat', 'sp2', .090, .1, -.068, .052, .70, .022],
      ['trap', 'sp3', .060, .55, -.078, .070, .62, .020], ['trap', 'sp3', .045, 1.05, -.040, .040, .45, .030],
      ['pec', 'sp3', .078, .18, .086, .068, .38, .022],
      ['cuff', 'sp3', .135, .30, -.068, .036, .38, .022],
      ['delt', 'ua', .020, .10, 0, .052, .075, .052],
      ['tri', 'ua', 0, .46, -.034, .030, .12, .026], ['bic', 'ua', 0, .42, .034, .026, .10, .022],
      ['fore', 'fa', -.010, .28, .016, .030, .09, .026], ['fore', 'fa', .018, .30, -.016, .026, .09, .022],
    ];
    for (const [id, fr, lat, al, ant, rx, ry, rz] of D) {
      const paired = !['rect', 'tva', 'pelv', 'diaph'].includes(id);
      for (const side of paired ? ['R', 'L'] : ['R', 'L']) {
        this.muscles.push({ id, fr, lat, al, ant, r: [rx, ry, rz], side, it: mi(this.mSphere, { layer: 'musc', spec: .35, shin: 20, wrap: .4, rim: .35, rimCol: [1, .6, .4], color: [1, 1, 1] }) });
      }
    }
    // unpaired: rectus abdominis columns (two), pelvic floor, diaphragm, TvA belt
    for (const side of ['R', 'L']) this.muscles.push({ id: 'rect', fr: 'sp0', lat: .030, al: .5, ant: .075, r: [.030, .66, .022], side, it: mi(this.mSphere, { layer: 'musc', spec: .35, shin: 20, wrap: .4, rim: .35, color: [1, 1, 1] }), single: true },
      { id: 'rect', fr: 'sp1', lat: .030, al: .5, ant: .075, r: [.030, .66, .022], side, it: mi(this.mSphere, { layer: 'musc', spec: .35, shin: 20, wrap: .4, rim: .35, color: [1, 1, 1] }), single: true });
    this.muscles.push({ id: 'pelv', fr: 'pel', lat: 0, al: -.050, ant: -.022, r: [.062, .018, .056], side: 'C', it: mi(this.mSphere, { layer: 'musc', spec: .3, color: [1, 1, 1] }) });
    this.muscles.push({ id: 'diaph', fr: 'sp2', lat: 0, al: -.1, ant: .0, r: [.105, .036, .072], side: 'C', it: mi(this.mSphere, { layer: 'musc', spec: .3, color: [1, 1, 1] }) });
    this.muscles.push({ id: 'tva', fr: 'sp0', lat: 0, al: .55, ant: .0, r: [.124, .018, .088], side: 'C', it: mi(this.mTorus, { layer: 'musc', spec: .3, color: [1, 1, 1] }), torus: true });
  }
  _buildBones(mi) {
    const mk = (m, o) => ({ ...o, it: mi(m, { layer: 'bone', color: BONE, spec: .25, shin: 30, wrap: .5 }) });
    const femur = this.R.mesh(loft([0, .08, .5, .92, 1].map((t, i) => ({ y: t * DIM.thigh, rx: [.02, .015, .012, .016, .024][i], rz: [.02, .015, .012, .016, .024][i], c: BONE })), 10));
    const tibia = this.R.mesh(loft([0, .08, .5, .92, 1].map((t, i) => ({ y: t * DIM.shin, rx: [.024, .017, .011, .014, .02][i], rz: [.024, .017, .011, .014, .02][i], c: BONE })), 10));
    const hum = this.R.mesh(loft([0, .1, .5, .9, 1].map((t, i) => ({ y: t * DIM.ua, rx: [.022, .013, .010, .014, .018][i], rz: [.022, .013, .010, .014, .018][i], c: BONE })), 10));
    const rad = this.R.mesh(loft([0, .1, .5, .9, 1].map((t, i) => ({ y: t * DIM.fa, rx: [.016, .010, .008, .010, .015][i], rz: [.016, .010, .008, .010, .015][i], c: BONE })), 10));
    this.bg = { femur, tibia, hum, rad };
    this.boneItems = { femurR: mk(femur), femurL: mk(femur), tibiaR: mk(tibia), tibiaL: mk(tibia), humR: mk(hum), humL: mk(hum), radR: mk(rad), radL: mk(rad), skull: mk(this.mSphere), sacrum: mk(this.mSphere), iliacR: mk(this.mSphere), iliacL: mk(this.mSphere), scapR: mk(this.mSphere), scapL: mk(this.mSphere), jaw: mk(this.mSphere) };
    this.vert = Array.from({ length: 6 }, () => mk(this.mSphere));
    this.ribs = Array.from({ length: 8 }, () => mk(this.mTorusThin));
    this.footBones = ['R', 'L'].map(() => mk(this.mSphere));
  }
  // --------- placement helpers ----------
  static place(it, pos, q, s) { M.fromQTS(q, pos, s, it.model); M.normalMat(q, s, it.nm); it.center = pos; }
  ex(key, src) { this.pool ||= {}; return this.pool[key] ||= { ...src, model: new Float32Array(src.model), nm: new Float32Array(src.nm) }; }
  update(S, ctx) {
    const { layers, breath = 0, t = 0, mus, band, props = [], hold = 0 } = ctx;
    const items = [], sp = this.sprites; sp.clear();
    const skinA = layers.skin ? layers.skinAlpha : 0, skinVisible = skinA > .002;
    const solidSkin = skinA > .96, sk = this.S;
    const place = Figure.place;
    const push = (it, alpha) => { it.alpha = alpha; items.push(it); };
    const O = S.O, qp = S.qp, sq = S.sq, sj = S.sj;
    // ---------------- torso ring update ----------------
    const frameAt = (u) => {
      let k = Math.min(3, Math.floor(u + 1e-6)), t_ = u - k; if (u >= 4) { k = 3; t_ = 1 + (u - 4); }
      t_ = clamp(t_, 0, 1.0001);
      const pos = V.add(sj[k], Q.rot(sq[k], [0, t_ * DIM.seg[k], 0]));
      const prev = k === 0 ? qp : sq[k - 1], next = k >= 3 ? sq[4] : sq[k + 1];
      const q = t_ < .5 ? Q.slerp(prev, sq[k], .5 + t_) : Q.slerp(sq[k], next, t_ - .5);
      return { pos, q };
    };
    const g = this.torsoG, seg = this.torsoSeg, TS = this.TS, b = breath;
    const udd = band ? band[1] : 0;
    TS.forEach((s, i) => {
      let fr; if (s.P !== undefined) fr = { pos: V.add(O, Q.rot(qp, [0, s.P, 0])), q: qp }; else fr = frameAt(s.u);
      let rx = s.rx, rz = s.rz;
      if (i >= 5 && i <= 8) { const k = 1 + .036 * b * (i === 5 ? .5 : 1); rx *= k; rz *= k * 1.02; }
      if (i === 4 || i === 5) { const k = 1 - .06 * udd * (hold ? 1 : 0.5); rx *= k; rz *= k; }
      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI * 2, p = V.add(fr.pos, Q.rot(fr.q, [rx * Math.cos(a), 0, s.zc + rz * Math.sin(a)]));
        const o = (i * seg + j) * 3; g.pos[o] = p[0]; g.pos[o + 1] = p[1]; g.pos[o + 2] = p[2];
      }
      if (i === 0) this._c0 = fr.pos; if (i === TS.length - 1) this._c1 = fr.pos;
    });
    const rings = TS.length;
    const nor = gridNormals(g.pos.subarray(0, rings * seg * 3), rings, seg, false);
    const nAll = new Float32Array(g.pos.length); nAll.set(nor);
    // cap centres
    const c0 = rings * seg, c1 = c0 + 1; g.pos.set(this._c0, c0 * 3); g.pos.set(this._c1, c1 * 3);
    const dn0 = V.norm(V.sub(this._c0, V.add(this._c0, Q.rot(qp, [0, 1, 0])))), up = Q.rot(sq[3], [0, 1, 0]);
    nAll.set(V.scale(Q.rot(qp, [0, 1, 0]), -1), c0 * 3); nAll.set(up, c1 * 3);
    this.R.update(this.mTorso, g.pos, nAll);
    const ID = [0, 0, 0, 1];
    this.torsoItem = sk.torso; place(sk.torso, [0, 0, 0], ID, [1, 1, 1]); sk.torso.center = O;
    // ---------------- skin parts ----------------
    const skinItems = [sk.torso];
    const wearSph = (it, pos, r, s3) => { place(it, pos, ID, s3 ? s3 : [r, r, r]); skinItems.push(it); };
    for (const k of ['R', 'L']) {
      const sg = k === 'R' ? -1 : 1, Hh = S.H[k], Ff = S.F[k];
      place(sk['thigh' + k], Ff.hip, Ff.qTh, [1, 1, 1]); place(sk['shin' + k], Ff.knee, Ff.qSh, [1, 1, 1]);
      place(sk['ua' + k], Hh.sh, Hh.qUA, [1, 1, 1]); place(sk['fa' + k], Hh.elbow, Hh.qFA, [1, 1, 1]);
      skinItems.push(sk['thigh' + k], sk['shin' + k], sk['ua' + k], sk['fa' + k]);
      wearSph(sk['hip' + k], Ff.hip, .090); wearSph(sk['knee' + k], Ff.knee, .056);
      wearSph(sk['ankle' + k], Ff.ankle, .033); wearSph(sk['sho' + k], Hh.sh, .050); wearSph(sk['elb' + k], Hh.elbow, .036); wearSph(sk['wri' + k], Hh.wrist, .027);
      wearSph(sk['glute' + k], V.add(O, Q.rot(qp, [sg * .078, -.055 + .006 * udd, -.082])), 0, [.094, .098, .086]);
      sk['glute' + k].center = V.add(O, Q.rot(qp, [sg * .078, -.055, -.082])); 
      // hand
      const qh = Hh.qHand, wr = Hh.wrist, ts = k === 'R' ? 1 : -1, hp = ctx.P.H[k], dome = hp.dome, spr = hp.spr;
      const hl = (v) => V.add(wr, Q.rot(qh, v));
      sk['palm' + k].mesh = this.mPalm; sk['palm' + k].hand = true; place(sk['palm' + k], hl([0, -.004, .052]), qh, [.038, .012, .048]); skinItems.push(sk['palm' + k]);
      const fx = [[.026, .075, 9], [.009, .082, 3], [-.008, .074, -3], [-.024, .060, -9]];
      for (let f = 0; f < 4; f++) {
        const [x, len, yaw] = fx[f]; let pos = [x * ts, -.004, .092], ang = 0, yawA = yaw * ts * (.4 + spr) * Math.PI / 180;
        const seed = !S.contact['H' + k]; const cl = seed ? [.22 + f * .05, .42 + f * .04, .34] : [dome * .18 + .02, dome * .30 + .02, dome * .22 + .02]; if (seed) yawA *= .4;
        for (let sgm = 0; sgm < 3; sgm++) {
          const L = len * [.44, .32, .24][sgm]; ang += cl[sgm];
          const dir = [Math.sin(yawA) * Math.cos(ang), -Math.sin(ang), Math.cos(yawA) * Math.cos(ang)];
          const mid = V.madd(pos, dir, L / 2), yq = Q.fromBasis(V.cross([0, 1, 0], dir).map((x_) => x_), [0, 1, 0], dir);
          // orient ellipsoid along dir: build basis
          const zz = V.norm(dir), xx = V.norm(V.cross([0, 1, 0], zz)), yy = V.cross(zz, xx);
          const q2 = Q.mul(qh, Q.fromBasis(xx, yy, zz)); const it = sk['fing' + k + f][sgm];
          place(it, hl(mid), q2, [.0078 - .0012 * sgm, .0076 - .0012 * sgm, L / 2 + .004]); skinItems.push(it);
          it.mesh = this.mPhal; it.hand = true;
          if (sgm === 2) { const nl = this.ex('nail' + k + f, sk['palm' + k]); nl.mesh = this.mSphere; nl.color = [1, .84, .82]; nl.hand = true; place(nl, hl(V.add(V.madd(pos, dir, L * .66), [0, .0048, 0])), q2, [.0038, .0014, .0068]); skinItems.push(nl); }
          pos = V.madd(pos, dir, L);
        }
      }
      for (const [n, p, r] of [['then', [.022 * ts, -.010, .040], [.0135, .0085, .027]], ['hypo', [-.022 * ts, -.009, .045], [.012, .009, .032]], ['wr', [0, -.001, .012], [.028, .016, .024]]]) { const e = this.ex(n + k, sk['palm' + k]); e.hand = true; e.mesh = this.mSphere; place(e, hl(p), qh, r); skinItems.push(e); }
      { // thumb
        let pos = [.030 * ts, -.004, .030], yawA = (S.contact['H' + k] ? 28 - 10 * spr : 12) * ts * Math.PI / 180, ang = S.contact['H' + k] ? .15 + dome * .12 : .42;
        for (let sgm = 0; sgm < 2; sgm++) {
          const L = [.040, .034][sgm]; const dir = [Math.sin(yawA) * Math.cos(ang), -Math.sin(ang), Math.cos(yawA) * Math.cos(ang)];
          const zz = V.norm(dir), xx = V.norm(V.cross([0, 1, 0], zz)), yy = V.cross(zz, xx), q2 = Q.mul(qh, Q.fromBasis(xx, yy, zz)), it = sk['thumb' + k][sgm];
          it.mesh = this.mPhal; it.hand = true; place(it, hl(V.madd(pos, dir, L / 2)), q2, [.0108 - .0018 * sgm, .0096 - .0016 * sgm, L / 2 + .005]); skinItems.push(it); pos = V.madd(pos, dir, L); ang += .15;
        }
      }
      // foot
      const qf = Ff.qFoot, an = Ff.ankle, fl = (v) => V.add(an, Q.rot(qf, v)), fts = k === 'R' ? 1 : -1;
      place(sk['rear' + k], fl([0, -.040, .030]), qf, [.035, .031, .090]); place(sk['heel' + k], fl([0, -.045, -.034]), qf, [.036, .034, .036]);
      place(sk['fore' + k], fl([0, -.050, .108]), qf, [.041, .020, .044]);
      const te = Ff.te * Math.PI / 180, hq = Q.mul(qf, Q.axis([1, 0, 0], -te)), hinge = fl([0, -.056, .135]);
      for (let n = 2; n <= 5; n++) place(sk['t' + n + k], V.add(hinge, Q.rot(hq, [(.020 - .0135 * (n - 1)) * fts, -.004, .034 - .0055 * (n - 2)])), hq, [.0078 - .0005 * (n - 2), .0095, .023 - .0025 * (n - 2)]);
      place(sk['big' + k], V.add(hinge, Q.rot(hq, [.022 * fts, -.002, .033])), hq, [.0125, .0125, .032]);
      for (const n of ['rear', 'heel', 'fore', 't2', 't3', 't4', 't5', 'big']) skinItems.push(sk[n + k]);
    }
    // neck, head
    place(sk.neck, sj[4], sq[4], [1, 1, 1]); skinItems.push(sk.neck);
    const hq = sq[5], hc = S.head;
    place(sk.head, hc, hq, [.077, .100, .092]); skinItems.push(sk.head);
    place(sk.nose, V.add(hc, Q.rot(hq, [0, -.012, .088])), hq, [.012, .016, .014]); skinItems.push(sk.nose);
    place(sk.hair, V.add(hc, Q.rot(hq, [0, .018, -.016])), hq, [.082, .098, .090]); skinItems.push(sk.hair);
    [[0, .034, -.100, .038], [0, .0, -.140, .034], [0, -.05, -.165, .030]].forEach((v, i) => { place(sk.pony[i], V.add(hc, Q.rot(hq, [v[0], v[1], v[2]])), hq, [v[3], v[3] * 1.15, v[3]]); skinItems.push(sk.pony[i]); });
    // push skin items
    if (skinVisible) for (const it of skinItems) { it.alpha = it.hand && this.focus === 1 ? .97 : skinA; if (it.color && it === sk.hair || sk.pony.includes(it)) { } items.push(it); }
    this._skinItems = skinItems;
    for (const k of ['R', 'L']) for (const n of ['thigh', 'shin']) { const d = this.dd; sk[n + k].emis = d ? [(d.dig + d.drag) * .16, d.drag * .05 + d.dig * .08, 0] : [0, 0, 0]; }
    // ---------------- muscles ----------------
    const frames = { pel: { p: O, q: qp, len: 1 } };
    for (let i = 0; i < 4; i++) frames['sp' + i] = { p: sj[i], q: sq[i], len: DIM.seg[i] };
    const showM = layers.muscle && !solidSkin;
    if (showM) {
      for (const m of this.muscles) {
        const k = m.side;
        let fp, fq, len = 1, xl;
        const limb = m.fr === 'th' || m.fr === 'sh' || m.fr === 'ft' || m.fr === 'ua' || m.fr === 'fa';
        if (m.fr === 'th') { fp = S.F[k].hip; fq = S.F[k].qTh; len = DIM.thigh; }
        else if (m.fr === 'sh') { fp = S.F[k].knee; fq = S.F[k].qSh; len = DIM.shin; }
        else if (m.fr === 'ft') { fp = S.F[k].ankle; fq = S.F[k].qFoot; len = 1; }
        else if (m.fr === 'ua') { fp = S.H[k].sh; fq = S.H[k].qUA; len = DIM.ua; }
        else if (m.fr === 'fa') { fp = S.H[k].elbow; fq = S.H[k].qFA; len = DIM.fa; }
        else { const f = frames[m.fr]; fp = f.p; fq = f.q; len = f.len; }
        const sx = k === 'R' ? -1 : 1;
        xl = limb ? -sx * m.lat : sx * m.lat;
        if (k === 'C') xl = 0;
        let local;
        if (m.fr === 'pel') local = [xl, m.al, m.ant];
        else if (m.fr === 'ft') local = [(k === 'R' ? 1 : -1) * 0, m.al, m.ant];
        else local = [xl, m.al * len, m.ant];
        const pos = V.add(fp, Q.rot(fq, local));
        let sc = m.r.slice(); if (!m.torus) { sc[0] *= .76; sc[2] *= .74; } if (!(m.fr === 'pel' || m.fr === 'ft')) sc[1] = m.r[1] * (limb ? len : len) * (limb ? 1 : 1);
        if (m.fr === 'pel') { } 
        const idx = ['gmax', 'gmed', 'quad', 'ham', 'add', 'calf', 'tib', 'foot', 'erec', 'mult', 'obl', 'serr', 'lat', 'trap', 'pec', 'delt', 'tri', 'bic', 'fore', 'cuff', 'rect', 'tva', 'pelv', 'diaph'].indexOf(m.id);
        const arr = mus[m.id]; const a = arr ? (k === 'R' ? arr[0] : k === 'L' ? arr[1] : arr[0]) : .1;
        const dd = this.dd, up = dd ? dd.w(m.id) : 0;
        const act = Math.min(1, a * (dd ? .7 : 1) + up * .55), bulge = m.torus ? 1 : .82 + .3 * act + .28 * up;
        if (!m.torus) { sc[0] *= bulge; sc[2] *= bulge; }
        const raw = actColor(act), c = raw, pulse = up * .35 + (act > .45 ? .1 * Math.sin(t * 3.2 + idx) * (act - .4) : 0);
        const it = m.it;
        if (m.torus) { place(it, pos, fq, [m.r[0], 1, m.r[2] / m.r[0] * 1.0 * 1]); it.model; M.fromQTS(fq, pos, [m.r[0], m.r[0] * 1.0, m.r[2]], it.model); M.normalMat(fq, [m.r[0], m.r[0], m.r[2]], it.nm); }
        else place(it, pos, fq, sc);
        if (!m.torus) { it.mesh = this.mMus; it.vcol = true; }
        it.color = c; it.emis = c.map((v) => v * (act * .24 + pulse)); it.alpha = 1; items.push(it);
        
      }
    }
    // ---------------- bones ----------------
    if (layers.bone) {
      const B = this.boneItems;
      for (const k of ['R', 'L']) {
        place(B['femur' + k].it, S.F[k].hip, S.F[k].qTh, [1, 1, 1]); place(B['tibia' + k].it, S.F[k].knee, S.F[k].qSh, [1, 1, 1]);
        place(B['hum' + k].it, S.H[k].sh, S.H[k].qUA, [1, 1, 1]); place(B['rad' + k].it, S.H[k].elbow, S.H[k].qFA, [1, 1, 1]);
        const sg = k === 'R' ? -1 : 1;
        place(B['iliac' + k].it, V.add(O, Q.rot(qp, [sg * .10, .035, -.02])), qp, [.06, .075, .028]);
        place(B['scap' + k].it, V.add(sj[3], Q.rot(sq[3], [sg * .10, .06, -.07])), sq[3], [.055, .07, .012]);
        for (const n of ['femur', 'tibia', 'hum', 'rad']) items.push(B[n + k].it);
        items.push(B['iliac' + k].it, B['scap' + k].it);
      }
      place(B.skull.it, V.add(hc, Q.rot(hq, [0, .008, -.004])), hq, [.066, .085, .082]); items.push(B.skull.it);
      place(B.jaw.it, V.add(hc, Q.rot(hq, [0, -.06, .035])), hq, [.040, .022, .045]); items.push(B.jaw.it);
      place(B.sacrum.it, V.add(O, Q.rot(qp, [0, .03, -.052])), qp, [.04, .06, .022]); items.push(B.sacrum.it);
      [sj[0], sj[1], sj[2], sj[3], sj[4], sj[5]].forEach((p, i) => { const v = this.vert[i]; place(v.it, V.add(p, Q.rot(sq[Math.min(i, 5)], [0, 0, -.035])), sq[Math.min(i, 5)], [.020, .028, .020]); items.push(v.it); });
      for (let i = 0; i < 8; i++) {
        const u = 1.9 + i * .32, fr = frameAt(Math.min(u, 4.1)); const sc = [.124 - Math.abs(i - 3.2) * .006 + .01, .124 - Math.abs(i - 3.2) * .006 + .01, .084] ;
        const bb = 1 + .03 * b; const rb = this.ribs[i].it;
        M.fromQTS(fr.q, V.add(fr.pos, Q.rot(fr.q, [0, 0, .004])), [sc[0] * bb * (i > 5 ? .78 : 1), 1, sc[2] * bb * (i > 5 ? .8 : 1)], rb.model);
        M.normalMat(fr.q, [1, 1, 1], rb.nm); rb.center = fr.pos; rb.color = BONE; items.push(rb);
      }
    }
    // ---------------- props ----------------
    for (const p of props) { const it = this.bolster; place(it, p.pos, Q.mul(Q.axis([0, 0, 1], Math.PI / 2), Q.id()), [1, 1, 1]); M.fromQTS(Q.axis([0, 0, 1], Math.PI / 2), p.pos, [1, 1, 1], it.model); M.normalMat(Q.axis([0, 0, 1], Math.PI / 2), [1, 1, 1], it.nm); items.push(it); }
    // ---------------- bandha ----------------
    const bandItems = [];
    if (layers.bandha && band) {
      const [, , , ma] = band, [mu, ud, ja] = (this.bandNow || band).map((v) => v > .5 ? v : 0), pulse = .65 + .35 * Math.sin(t * 2.4);
      const cm = BAND_COL.mula, cu = BAND_COL.udd, cj = BAND_COL.jal;
      const mp = V.add(O, Q.rot(qp, [0, -.050, -.022]));
      if (mu > .02) {
        Figure.place(this.rings.mula, mp, qp, [.058 * (1 - .1 * b * 0 + .08 * mu), .058, .058 * (1 + .08 * mu)]); M.fromQTS(qp, mp, [.052, .052, .052], this.rings.mula.model); M.normalMat(qp, [1, 1, 1], this.rings.mula.nm);
        this.rings.mula.color = cm; this.rings.mula.alpha = clamp(.35 + .6 * mu * pulse, 0, 1); items.push(this.rings.mula);
      }
      const up = Q.rot(sq[2], [0, 1, 0]);
      if (ud > .02) {
        
      }
      if (ja > .02) {
        const jp = V.add(sj[4], Q.rot(sq[3], [0, .008, .052])); const r = this.rings.jal;
        M.fromQTS(sq[4], jp, [.034, .034, .034], r.model); M.normalMat(sq[4], [1, 1, 1], r.nm); r.color = cj; r.alpha = clamp(.3 + .6 * ja * pulse, 0, 1); items.push(r);
        sp.add(jp, .085 * (1 + .2 * ja), [cj[0], cj[1], cj[2], .5 * ja * pulse], 0);
      }
      if (mu > .02) sp.add(mp, .14 * (1 + .25 * mu), [cm[0], cm[1], cm[2], .55 * mu * pulse], 0);
      if (ud > .02) sp.add(V.add(sj[2], Q.rot(sq[2], [0, .015, .012])), .16 * (1 + .2 * ud + .1 * b), [cu[0], cu[1], cu[2], .45 * ud * pulse], 0);
      if (ma > .02) {
        const path = [mp, V.add(sj[0], Q.rot(sq[0], [0, 0, -.012])), sj[1], sj[2], sj[3], sj[4], sj[5], V.add(hc, Q.rot(hq, [0, .09, 0]))];
        const N = 36;
        for (let i = 0; i < N; i++) {
          const u = (i / (N - 1)) * (path.length - 1), k = Math.min(path.length - 2, Math.floor(u)), f = u - k;
          const p = V.lerp(path[k], path[k + 1], f);
          const col = u < 2.5 ? V.lerp(cm, cu, u / 2.5) : u < 5 ? V.lerp(cu, cj, (u - 2.5) / 2.5) : V.lerp(cj, [.95, .9, 1], (u - 5) / 2.5);
          const wave = .5 + .5 * Math.sin(u * 2.2 - t * 4.5 - b * 3);
          sp.add(p, .020 + .012 * wave, [col[0], col[1], col[2], ma * (.35 + .55 * wave)], 2);
        }
      }
    }
    if (this.dd) for (const k of ['R', 'L']) if (S.contact['F' + k]) {
      const dig = this.dd.dig > .02, w = dig ? this.dd.dig : this.dd.drag; if (w < .02) continue;
      for (let i = 0; i < 6; i++) { const u = (t * .9 + i / 6) % 1, z = dig ? .09 + u * .12 : .15 - u * .16, y = dig ? -.035 - u * .035 : -.06 + u * .05;
        sp.add(V.add(S.F[k].ankle, Q.rot(S.F[k].qFoot, [0, y, z])), .018 + .014 * w, dig ? [1, .72, .2, w * (1 - u * .5)] : [.25, .85, 1, w * (1 - u * .5)], 2); }
    }
    this.bandPos = null;
    if (layers.bandha && this.bandNow) {
      const pm = V.add(O, Q.rot(qp, [0, -.05, -.015])), pu = V.add(sj[2], Q.rot(sq[2], [0, .01, .005])), pj = V.add(sj[4], Q.rot(sq[3], [0, .008, .045]));
      this.bandPos = [pm, pu, pj];
      const show = (key, i, pos, q, sc) => { const v = this.bandNow[i]; if (v <= .5) return; const d = this.ex(key, this.rings.mula); d.mesh = this.mDome; d.vcol = true; place(d, pos, q, sc); d.color = [BAND_COL.mula, BAND_COL.udd, BAND_COL.jal][i]; d.emis = d.color.map((c) => c * (.45 + .25 * Math.sin(t * 4))); d.alpha = .25 + .4 * v; items.push(d); };
      show('dm', 0, V.add(pm, Q.rot(qp, [0, .01, 0])), qp, [.075, -(.055 - .025 * this.bandNow[0]), .06]);
      show('du', 1, V.add(pu, Q.rot(sq[2], [0, -.02 + .035 * this.bandNow[1], 0])), sq[2], [.098, .03 + .055 * this.bandNow[1], .072]);
    }
    for (const k of ['R', 'L']) {
      if (this.dd && this.dd.drag > .02 && S.contact['F' + k]) { const path = [S.F[k].ankle, S.F[k].knee, O, sj[2]]; for (let i = 0; i < 9; i++) { const u = ((t * .8 + i / 9) % 1) * 3, n = Math.min(2, Math.floor(u)); sp.add(V.add(V.lerp(path[n], path[n + 1], u - n), [0, 0, -.06]), .028, [1, .55, .15, this.dd.drag * .8], 2); } }
      if (!S.contact['H' + k]) for (let i = 0; i < 5; i++) { const u = (t * .6 + i / 5) % 1, h = S.H[k], tip = V.add(h.wrist, Q.rot(h.qHand, [0, -.015, .13])); sp.add(u < .45 ? V.lerp(tip, h.wrist, u / .45) : V.lerp(h.wrist, h.elbow, (u - .45) / .55), .009, [.5, 1, .85, .75], 2); }
    }
    // ---------------- ground ----------------
    items.unshift(this.glow); items.unshift(this.matEdge); items.unshift(this.mat);
    place(this.glow, [0, 0, 0], ID, [1, 1, 1]); place(this.mat, [0, .006, 0], ID, [1, 1, 1]); place(this.matEdge, [0, .003, 0], ID, [1, 1, 1]);
    // contact blobs
    let bi = 0; const blob = (p, r) => { if (bi >= this.blobs.length) return; const it = this.blobs[bi++]; place(it, [p[0], .014, p[2]], ID, [r, 1, r]); it.alpha = .16; items.splice(3, 0, it); };
    for (const k of ['R', 'L']) {
      if (S.contact['H' + k]) { const q = S.H[k].qHand; for (const z of [.02, .17]) blob(V.add(S.H[k].wrist, Q.rot(q, [0, 0, z])), .05); }
      if (S.contact['F' + k]) { const q = S.F[k].qFoot; for (const z of [-.05, .13]) blob(V.add(S.F[k].ankle, Q.rot(q, [0, 0, z])), .055); }
      const kn = S.F[k].knee; if (kn[1] < .10) blob(kn, .07);
      const el = S.H[k].elbow; if (el[1] < .08) blob(el, .05);
    }
    if (O[1] < .16) blob(O, .12); if (S.head[1] < .16) blob(S.head, .09);
    this.items = items;
    return { items, sprites: sp };
  }
}
