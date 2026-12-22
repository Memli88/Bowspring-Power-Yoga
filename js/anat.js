// مش‌های آناتومیک: عضله‌ی دوکی، بند انگشت، کف دست، گنبد باندا
function grid(rings, seg, f) {
  const pos = [], col = [], idx = [], nor = [];
  for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) { const [p, c] = f(i / rings, j / seg * Math.PI * 2); pos.push(...p); col.push(...c); nor.push(0, 0, 0); }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => idx[t + k] * 3), u = [0, 1, 2].map((k) => pos[b + k] - pos[a + k]), v = [0, 1, 2].map((k) => pos[c + k] - pos[a + k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const q of [a, b, c]) for (let k = 0; k < 3; k++) nor[q + k] -= n[k];
  }
  for (let q = 0; q < nor.length; q += 3) { let x = nor[q], y = nor[q + 1], z = nor[q + 2]; if (x * pos[q] + z * pos[q + 2] < 0) { x = -x; y = -y; z = -z; } const l = Math.hypot(x, y, z) || 1; nor[q] = x / l; nor[q + 1] = y / l; nor[q + 2] = z / l; }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) };
}
const toZ = (g) => { for (const a of [g.pos, g.nor]) for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; a[i + 1] = -a[i + 2]; a[i + 2] = y; } return g; };
export const muscle = () => grid(24, 40, (u, a) => {
  const r = Math.pow(Math.sin(Math.PI * u), .75) * (1 + .1 * (u - .5)) * (1 + .055 * Math.cos(a * 13 + u * 2)), s = .8 + .2 * Math.cos(a * 13 + u * 2), e = Math.pow(Math.abs(2 * u - 1), 5);
  return [[r * Math.cos(a), 2 * u - 1, r * Math.sin(a)], [s + (1.7 - s) * e, s + (2.5 - s) * e, s + (2.6 - s) * e]];
});
const cap = (y) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, Math.abs(y) - .76) / .24, 2)));
export const phalanx = () => toZ(grid(20, 20, (u, a) => { const y = 2 * u - 1, r = (1.04 - .16 * u - .09 * Math.sin(Math.PI * u)) * cap(y); return [[r * Math.cos(a), y, r * Math.sin(a)], [1, 1, 1]]; }));
export const palm = () => { const g = toZ(grid(20, 28, (u, a) => { const y = 2 * u - 1, r = (.66 + .34 * Math.sin(u * Math.PI / 2)) * cap(y); return [[r * Math.cos(a), y, r * Math.sin(a)], [1, 1, 1]]; })); for (let i = 0; i < g.pos.length; i += 3) g.pos[i + 1] -= .6 * g.pos[i] * g.pos[i]; return g; };
export const dome = () => grid(12, 36, (u, a) => { const s = Math.cos(a * 12) > .6 || u > .93 ? 1.5 : .75; return [[u * Math.cos(a), 1 - u * u, u * Math.sin(a)], [s, s, s]]; });
