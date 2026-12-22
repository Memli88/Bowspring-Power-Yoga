// Tiny WebGL renderer + procedural geometry (no dependencies)
import { M, V } from './math.js';

// ------------------------------ geometry ------------------------------
function gridNormals(pos, rings, seg, flip) {
  const nor = new Float32Array(pos.length), P = (i, j) => { const k = (i * seg + ((j % seg) + seg) % seg) * 3; return [pos[k], pos[k + 1], pos[k + 2]]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
    const a = P(i, j + 1), b = P(i, j - 1), c = P(Math.min(i + 1, rings - 1), j), d = P(Math.max(i - 1, 0), j);
    let n = V.cross(V.sub(a, b), V.sub(c, d)); n = V.norm(n); if (flip) n = V.scale(n, -1);
    const k = (i * seg + j) * 3; nor[k] = n[0]; nor[k + 1] = n[1]; nor[k + 2] = n[2];
  }
  return nor;
}
// stations: {y, rx, rz, zc, c:[r,g,b]} along +Y. Returns indexed mesh, open ends capped by fans.
export function loft(stations, seg = 18, capEnds = true) {
  const R = stations.length, pos = new Float32Array((R * seg + 2) * 3), col = new Float32Array((R * seg + 2) * 3);
  stations.forEach((s, i) => {
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2, k = (i * seg + j) * 3;
      pos[k] = s.rx * Math.cos(a); pos[k + 1] = s.y; pos[k + 2] = (s.zc || 0) + s.rz * Math.sin(a);
      const c = s.c || [.8, .8, .8]; col[k] = c[0]; col[k + 1] = c[1]; col[k + 2] = c[2];
    }
  });
  const nor0 = gridNormals(pos.subarray(0, R * seg * 3), R, seg, false);
  const nor = new Float32Array(pos.length); nor.set(nor0);
  const idx = [];
  for (let i = 0; i < R - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + (j + 1) % seg, c = (i + 1) * seg + j, d = (i + 1) * seg + (j + 1) % seg;
    idx.push(a, c, b, b, c, d);
  }
  const c0 = R * seg, c1 = R * seg + 1;
  const s0 = stations[0], s1 = stations[R - 1];
  pos.set([0, s0.y, s0.zc || 0], c0 * 3); nor.set([0, -1, 0], c0 * 3); col.set(s0.c || [.8, .8, .8], c0 * 3);
  pos.set([0, s1.y, s1.zc || 0], c1 * 3); nor.set([0, 1, 0], c1 * 3); col.set(s1.c || [.8, .8, .8], c1 * 3);
  if (capEnds) for (let j = 0; j < seg; j++) {
    const n = (j + 1) % seg;
    idx.push(c0, j, n); idx.push(c1, (R - 1) * seg + n, (R - 1) * seg + j);
  }
  return { pos, nor, col, idx: new Uint16Array(idx), rings: R, seg };
}
export function sphere(lat = 14, lon = 22, color = [1, 1, 1]) {
  const pos = [], nor = [], col = [], idx = [];
  for (let i = 0; i <= lat; i++) {
    const th = (i / lat) * Math.PI, y = Math.cos(th), r = Math.sin(th);
    for (let j = 0; j <= lon; j++) {
      const ph = (j / lon) * Math.PI * 2, x = r * Math.cos(ph), z = r * Math.sin(ph);
      pos.push(x, y, z); nor.push(x, y, z); col.push(...color);
    }
  }
  for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
    const a = i * (lon + 1) + j, b = a + lon + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) };
}
export function torus(R = 1, r = .1, seg = 40, tseg = 12) {
  const pos = [], nor = [], col = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    for (let j = 0; j <= tseg; j++) {
      const b = (j / tseg) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
      pos.push((R + r * cb) * ca, r * sb, (R + r * cb) * sa); nor.push(cb * ca, sb, cb * sa); col.push(1, 1, 1);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < tseg; j++) {
    const a = i * (tseg + 1) + j, b = a + tseg + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) };
}
export function disc(radius = 1, seg = 48, y = 0) {
  const pos = [0, y, 0], nor = [0, 1, 0], col = [1, 1, 1], idx = [];
  for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; pos.push(Math.cos(a) * radius, y, Math.sin(a) * radius); nor.push(0, 1, 0); col.push(1, 1, 1); }
  for (let i = 0; i < seg; i++) idx.push(0, 1 + (i + 1) % seg, 1 + i);
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) };
}
export function roundedSlab(w, d, h, r, seg = 8) {
  const pts = [];
  const cs = [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, 90], [-w / 2 + r, -d / 2 + r, 180], [w / 2 - r, -d / 2 + r, 270]];
  for (const [cx, cz, a0] of cs) for (let i = 0; i <= seg; i++) { const a = (a0 + (i / seg) * 90) * Math.PI / 180; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  const n = pts.length, pos = [], nor = [], col = [], idx = [];
  pos.push(0, h / 2, 0); nor.push(0, 1, 0); col.push(1, 1, 1);
  for (const p of pts) { pos.push(p[0], h / 2, p[1]); nor.push(0, 1, 0); col.push(1, 1, 1); }
  for (let i = 0; i < n; i++) idx.push(0, 1 + (i + 1) % n, 1 + i);
  const b = pos.length / 3;
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], nx = p[0] - (cs[Math.floor(i / (seg + 1))][0]), nz = p[1] - cs[Math.floor(i / (seg + 1))][1], l = Math.hypot(nx, nz) || 1;
    pos.push(p[0], h / 2, p[1], p[0], -h / 2, p[1]); nor.push(nx / l, 0, nz / l, nx / l, 0, nz / l); col.push(1, 1, 1, 1, 1, 1);
  }
  for (let i = 0; i < n; i++) { const a = b + i * 2, c = b + ((i + 1) % n) * 2; idx.push(a, a + 1, c, c, a + 1, c + 1); }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) };
}
export { gridNormals };

// ------------------------------ shaders ------------------------------
const LIT_VS = `attribute vec3 aPos,aNor,aCol;uniform mat4 uVP,uModel;uniform mat3 uNM;varying vec3 vN,vW,vC,vL;
void main(){vec4 w=uModel*vec4(aPos,1.);vW=w.xyz;vL=aPos;vN=normalize(uNM*aNor);vC=aCol;gl_Position=uVP*w;}`;

const LIT_FS = `precision mediump float;varying vec3 vN,vW,vC,vL;
uniform vec3 uCam,uColor,uEmis,uRimCol;
uniform float uAlpha,uSpec,uShin,uRim,uWrap,uFres,uVcol,uUnlit,uSSS,uTime,uPulse;
void main(){
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(uCam-vW);
 vec3 base=uColor*mix(vec3(1.),vC,uVcol);
 float nv=clamp(dot(N,V),0.,1.);
 vec3 col;
 if(uUnlit>.5){
  float ringWave=.78+.22*sin(uTime*3.6+length(vL)*14.);
  col=(base+uEmis)*ringWave;
 }else{
  vec3 L1=normalize(vec3(.48,.84,.52));
  vec3 L2=normalize(vec3(-.72,.38,-.48));
  vec3 L3=normalize(vec3(.12,.45,-.88));
  float hemi=.5+.5*N.y;
  vec3 amb=mix(vec3(.24,.22,.26),vec3(.68,.71,.79),hemi);
  float ndl=dot(N,L1);
  float w=clamp((ndl+uWrap)/(1.+uWrap),0.,1.);
  // subtle muscle fiber striation + contraction pulse
  float stria=.5+.5*sin(vL.y*46.+vL.x*18.-uTime*4.2*uPulse);
  float pulseWave=.5+.5*sin(uTime*3.4-vL.y*5.5);
  float pAmt=clamp(uPulse,0.,1.5);
  vec3 diff=base*(amb*.58+vec3(1.,.96,.91)*w*.94+vec3(.52,.62,.82)*clamp(dot(N,L2)*.5+.5,0.,1.)*.24);
  diff+=base*vec3(1.,.34,.22)*pow(clamp(1.-abs(ndl),0.,1.),2.)*uSSS*.42;
  diff*=mix(1.,.86+.26*stria,clamp(pAmt*.55,0.,1.));
  vec3 H=normalize(L1+V);
  float sp=pow(max(dot(N,H),0.),uShin)*uSpec*(1.+.25*pAmt);
  float rim=pow(1.-nv,2.8)*uRim+pow(clamp(dot(N,L3),0.,1.),2.)*uRim*.55*(1.-nv);
  vec3 emis=uEmis*(.78+.28*pulseWave*clamp(pAmt,0.,1.2));
  col=diff+vec3(sp)+uRimCol*rim*(1.+.35*pAmt)+emis;
 }
 float a=uAlpha*mix(1.,.42+.58*pow(1.-nv,1.35),uFres);
 gl_FragColor=vec4(col,a);}`;

const BG_VS = `attribute vec2 aP;varying vec2 vP;void main(){vP=aP;gl_Position=vec4(aP,.9999,1.);}`;
const BG_FS = `precision mediump float;varying vec2 vP;uniform vec3 uTop,uBot,uGlow;uniform float uAsp;
void main(){float t=clamp(vP.y*.5+.5,0.,1.);vec3 c=mix(uBot,uTop,smoothstep(0.,1.,t));
 vec2 q=vec2(vP.x*uAsp,vP.y+.15);float g=exp(-dot(q,q)*1.4);c+=uGlow*g*.55;
 float v=smoothstep(1.7,.35,length(vP*vec2(uAsp*.7,1.)));c*=.72+.28*v;gl_FragColor=vec4(c,1.);}`;
const SH_VS = `attribute vec3 aPos;uniform mat4 uVP,uModel,uSh;void main(){gl_Position=uVP*uSh*uModel*vec4(aPos,1.);}`;
const SH_FS = `precision mediump float;uniform float uA;void main(){gl_FragColor=vec4(0.,0.,0.,uA);}`;
const SP_VS = `attribute vec2 aC;attribute vec3 aCen;attribute vec4 aCol;attribute vec2 aS;uniform mat4 uVP;uniform vec3 uR,uU;varying vec2 vC;varying vec4 vCol;varying float vT;
void main(){vC=aC;vCol=aCol;vT=aS.y;vec3 w=aCen+(uR*aC.x+uU*aC.y)*aS.x;gl_Position=uVP*vec4(w,1.);}`;
const SP_FS = `precision mediump float;varying vec2 vC;varying vec4 vCol;varying float vT;
void main(){float r=length(vC);if(r>1.)discard;float a;
 if(vT<.5){a=pow(1.-r,2.0);}else if(vT<1.5){a=smoothstep(.52,.74,r)*smoothstep(1.,.82,r);}else{a=pow(1.-r,3.2);}
 gl_FragColor=vec4(vCol.rgb*a*vCol.a,a*vCol.a);}`;

function prog(gl, vs, fs) {
  const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

export class Renderer {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl', { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL unavailable');
    this.canvas = canvas;
    this.lit = prog(gl, LIT_VS, LIT_FS); this.bg = prog(gl, BG_VS, BG_FS); this.sh = prog(gl, SH_VS, SH_FS); this.sp = prog(gl, SP_VS, SP_FS);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.spBuf = gl.createBuffer();
    this.theme = { top: [.10, .115, .15], bot: [.045, .05, .07], glow: [.16, .20, .26] };
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.time = 0;
  }
  mesh(g, dynamic) {
    const gl = this.gl, mk = (arr, type) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, arr, dynamic && type === gl.ARRAY_BUFFER ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
    return { vp: mk(g.pos, gl.ARRAY_BUFFER), vn: mk(g.nor, gl.ARRAY_BUFFER), vc: mk(g.col, gl.ARRAY_BUFFER), ib: mk(g.idx, gl.ELEMENT_ARRAY_BUFFER), n: g.idx.length };
  }
  update(m, pos, nor) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vn); gl.bufferSubData(gl.ARRAY_BUFFER, 0, nor);
  }
  resize() {
    const c = this.canvas, w = Math.round(c.clientWidth * this.dpr), h = Math.round(c.clientHeight * this.dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this.gl.viewport(0, 0, c.width, c.height);
    return c.width / Math.max(1, c.height);
  }
  _bindMesh(P, m) {
    const gl = this.gl, a = (loc, buf, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); };
    a(gl.getAttribLocation(P.p, 'aPos'), m.vp, 3);
    const ln = gl.getAttribLocation(P.p, 'aNor'); if (ln >= 0) a(ln, m.vn, 3);
    const lc = gl.getAttribLocation(P.p, 'aCol'); if (lc >= 0) a(lc, m.vc, 3);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
  }
  _drawItem(it, vp, cam) {
    const gl = this.gl, P = this.lit, u = P.u;
    this._bindMesh(P, it.mesh);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uModel, false, it.model); gl.uniformMatrix3fv(u.uNM, false, it.nm);
    gl.uniform3fv(u.uCam, cam); gl.uniform3fv(u.uColor, it.color || [1, 1, 1]); gl.uniform3fv(u.uEmis, it.emis || [0, 0, 0]);
    gl.uniform3fv(u.uRimCol, it.rimCol || [.7, .85, 1]);
    gl.uniform1f(u.uAlpha, it.alpha == null ? 1 : it.alpha); gl.uniform1f(u.uSpec, it.spec || 0); gl.uniform1f(u.uShin, it.shin || 24);
    gl.uniform1f(u.uRim, it.rim || 0); gl.uniform1f(u.uWrap, it.wrap == null ? .35 : it.wrap); gl.uniform1f(u.uFres, it.fres || 0);
    gl.uniform1f(u.uVcol, it.vcol ? 1 : 0); gl.uniform1f(u.uUnlit, it.unlit ? 1 : 0); gl.uniform1f(u.uSSS, it.sss || 0);
    gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uPulse, it.pulse || 0);
    gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
  }
  render(cam, items, sprites, opts) {
    const gl = this.gl, asp = this.resize();
    this.time = (opts && opts.time != null) ? opts.time : (performance.now() * 0.001);
    const proj = M.perspective(cam.fov, asp, .05, 30), view = M.lookAt(cam.eye, cam.target, [0, 1, 0]), vp = M.mul(proj, view);
    gl.clearColor(0, 0, 0, 1); gl.clearStencil(0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.STENCIL_TEST);
    { const B = this.bg; gl.useProgram(B.p); const l = gl.getAttribLocation(B.p, 'aP'); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.uniform3fv(B.u.uTop, this.theme.top); gl.uniform3fv(B.u.uBot, this.theme.bot); gl.uniform3fv(B.u.uGlow, this.theme.glow); gl.uniform1f(B.u.uAsp, asp); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.useProgram(this.lit.p);
    const eye = cam.eye;
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const it of items) if (it.layer === 'ground') { gl.depthMask(it.zwrite !== false); this._drawItem(it, vp, eye); }
    if (opts.shadows) {
      const L = V.norm(opts.lightDir), sh = new Float32Array(16);
      sh[0] = 1; sh[5] = 0; sh[10] = 1; sh[15] = 1; sh[4] = -L[0] / L[1]; sh[6] = -L[2] / L[1]; sh[13] = .004;
      const S = this.sh; gl.useProgram(S.p); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -2);
      gl.uniformMatrix4fv(S.u.uVP, false, vp); gl.uniformMatrix4fv(S.u.uSh, false, sh); gl.uniform1f(S.u.uA, opts.shadowAlpha || .3);
      for (const it of items) if (it.shadow) {
        const l = gl.getAttribLocation(S.p, 'aPos'); gl.bindBuffer(gl.ARRAY_BUFFER, it.mesh.vp); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.mesh.ib); gl.uniformMatrix4fv(S.u.uModel, false, it.model); gl.drawElements(gl.TRIANGLES, it.mesh.n, gl.UNSIGNED_SHORT, 0);
      }
      gl.disable(gl.STENCIL_TEST); gl.disable(gl.POLYGON_OFFSET_FILL); gl.useProgram(this.lit.p);
    }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    for (const it of items) if (it.layer !== 'ground' && !it.additive && (it.alpha == null || it.alpha >= .999)) this._drawItem(it, vp, eye);
    const tr = items.filter(it => it.layer !== 'ground' && !it.additive && it.alpha != null && it.alpha < .999 && it.alpha > .002);
    tr.forEach(it => { const c = it.center || [it.model[12], it.model[13], it.model[14]]; it._d = V.len(V.sub(c, eye)); });
    tr.sort((a, b) => b._d - a._d);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (const it of tr) { gl.cullFace(gl.FRONT); this._drawItem(it, vp, eye); gl.cullFace(gl.BACK); this._drawItem(it, vp, eye); }
    gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    for (const it of items) if (it.additive) this._drawItem(it, vp, eye);
    if (sprites && sprites.n) {
      const S = this.sp; gl.useProgram(S.p); gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.spBuf); gl.bufferData(gl.ARRAY_BUFFER, sprites.data.subarray(0, sprites.n * 66), gl.DYNAMIC_DRAW);
      const st = 11 * 4, at = (n, sz, off) => { const l = gl.getAttribLocation(S.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, st, off * 4); };
      at('aC', 2, 0); at('aCen', 3, 2); at('aCol', 4, 5); at('aS', 2, 9);
      gl.uniformMatrix4fv(S.u.uVP, false, vp);
      const f = V.norm(V.sub(cam.target, eye)), r = V.norm(V.cross(f, [0, 1, 0])), up = V.cross(r, f);
      gl.uniform3fv(S.u.uR, r); gl.uniform3fv(S.u.uU, up);
      gl.drawArrays(gl.TRIANGLES, 0, sprites.n * 6);
    }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    return { vp, asp };
  }
}
export class SpriteBatch {
  constructor(max = 256) { this.data = new Float32Array(max * 6 * 11); this.n = 0; this.max = max; }
  clear() { this.n = 0; }
  add(c, size, rgba, type = 0) {
    if (this.n >= this.max) return;
    const C = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; let o = this.n * 66;
    for (const k of C) { this.data.set([k[0], k[1], c[0], c[1], c[2], rgba[0], rgba[1], rgba[2], rgba[3], size, type], o); o += 11; }
    this.n++;
  }
}
