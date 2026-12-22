// Arms and legs drawn along their joints, whatever the pose. The shapes and widths are those of body.mjs; what is new is that
// the cloth is laid ALONG the limb, so that it turns with the sleeve.
import { C, rnd } from './encre/pen.mjs';
import { clair, fonce, lerp } from './encre/cloth.mjs';

const N = 8;
/** A limb through its three joints: `P(u)` a point of it, `A` and `B` its two edges between u0 and u1. */
export function membre([s, e, h], w = 0.3) {
  const mou = (u) => lerp(lerp(s, e, u), lerp(e, h, u), u), dur = (u) => (u < 0.5 ? lerp(s, e, u * 2) : lerp(e, h, u * 2 - 1)), P = (u) => lerp(mou(u), dur(u), 1 - w);
  const nor = (u) => { const a = P(Math.max(0, u - 0.07)), b = P(Math.min(1, u + 0.07)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const bords = (u0, u1, w0, w1) => { const A = [], B = []; for (let i = 0; i <= N; i++) { const u = u0 + ((u1 - u0) * i) / N, c = P(u), n = nor(u), k = (w0 + ((w1 - w0) * i) / N) / 2; A.push([c[0] + n[0] * k, c[1] + n[1] * k]); B.push([c[0] - n[0] * k, c[1] - n[1] * k]); } return { A, B }; };
  const lieu = (u, v, W) => { const c = P(u), n = nor(u); return [c[0] + n[0] * v * W, c[1] + n[1] * v * W]; };
  return { P, nor, bords, lieu };
}
/** The elbow (or knee) between a and b for two bones; it stretches rather than stop short. `cote` picks the side it bends to. */
export function plie(a, b, l1, l2, cote = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 0.01, k = Math.max(1, D / (l1 + l2) + 0.001), p = l1 * k, q = l2 * k, x = (p * p - q * q + D * D) / (2 * D), h = Math.sqrt(Math.max(0, p * p - x * x)) * cote;
  return [a[0] + (dx * x) / D - (dy * h) / D, a[1] + (dy * x) / D + (dx * h) / D];
}

// ---- cloth laid along a limb: q the pen cut to the limb, m the limb, W its half-width
const semis = (m, W, n, seed, fn) => { const r = rnd(seed); for (let i = 0; i < n; i++) fn((i + r()) / n, (r() * 2 - 1) * 0.95, r); };
export const TISSU = {
  lin: (c) => (q, m, W) => semis(m, W, 20, 5, (u, v, r) => q.line([m.lieu(u, v, W), m.lieu(Math.min(1, u + 0.02), v + 0.6, W)], 0.9, r() > 0.5 ? '#ffffff' : fonce(c, 0.13), 0, { op: 0.8 })),
  denim: (c) => (q, m, W) => semis(m, W, 26, 6, (u, v) => q.line([m.lieu(u, v, W), m.lieu(Math.min(1, u + 0.06), v + 0.2, W)], 0.8, clair(c, 0.22), 0, { op: 0.7 })),
  tweed: (a, b) => (q, m, W) => semis(m, W, 74, 7, (u, v, r) => q.line([m.lieu(u, v, W), m.lieu(Math.min(1, u + 0.035), v + 0.18, W)], 1.5, r() > 0.45 ? a : b, 0)),
  pique: (c) => (q, m, W) => semis(m, W, 56, 8, (u, v, r) => q.line(r() > 0.5 ? [m.lieu(u, v, W), m.lieu(u, v + 0.45, W)] : [m.lieu(u, v, W), m.lieu(Math.min(1, u + 0.08), v, W)], 0.9, r() > 0.55 ? clair(c, 0.35) : fonce(c, 0.2), 0, { op: 0.75 })),
  carreaux: (a, b) => (q, m, W) => {
    const bande = (u0, u1, v0, v1, c, z) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push(m.lieu(u0 + ((u1 - u0) * i) / 6, v0, W)); for (let i = 6; i >= 0; i--) pts.push(m.lieu(u0 + ((u1 - u0) * i) / 6, v1, W)); q.sharp(pts, c, z, 0, { op: 0.62, noOff: 1, ja: 0.2 }); };
    for (let k = 0; k < 9; k++) bande(k / 8.6, k / 8.6 + 0.05, -1.3, 1.3, k % 2 ? a : b, 0); for (const [i, v] of [-0.86, -0.3, 0.26, 0.82].entries()) bande(0, 1, v - 0.12, v + 0.12, i % 2 ? a : b, 0.1); },
  rayures: (c) => (q, m, W) => { for (let k = 0; k < 8; k++) { const u = k * 0.135 + 0.02; q.sharp([m.lieu(u, -1.4, W), m.lieu(u, 1.4, W), m.lieu(u + 0.062, 1.4, W), m.lieu(u + 0.062, -1.4, W)], c, 0, 0, { noOff: 1, ja: 0.4 }); } },
  delave: () => (q, m, W) => { q.poly([m.lieu(0, -1.2, W), m.lieu(0.24, -1.2, W), m.lieu(0.2, 1.2, W), m.lieu(0, 1.2, W)], '#f58db6', 0, 0, { op: 0.6, noOff: 1 }); semis(m, W, 14, 9, (u, v, r) => q.line([m.lieu(u, v, W), m.lieu(Math.min(1, u + 0.05), v + 0.1, W)], 0.9, r() > 0.4 ? '#f9b4ce' : '#cf3f79', 0.2, { op: 0.6 })); },
  uni: () => () => {},
};

/** An arm: skin, then the sleeve and its cuff. `J` = [shoulder, elbow, hand]; `cote` -1 his right arm (our left), 1 his left. */
export function bras(d, J, cote, { manche = 0.92, w0 = 16, w1 = 14.5, fill, tissu, revers = null, bordRevers = null, use = 0 }) {
  const m = membre(J, 0.35), z = 1;
  if (manche < 0.95) {
    const k = m.bords(Math.max(0, manche - 0.2), 0.985, 9.6, 8); d.poly([...k.A, ...k.B.slice().reverse()], C.skin, z, 2.4, { noOff: 1, ja: 0.4 });
    if (manche < 0.7) for (const [u, v] of [[0.72, -0.2], [0.78, 0.3], [0.84, -0.3]]) d.line([m.lieu(u, v, 4), m.lieu(u + 0.035, v + 0.25, 4)], 0.8, C.hairL, z + 0.01);
  }
  const { A, B } = m.bords(0, manche, w0, w1), hautA = A[0][1] < B[0][1] ? A : B;
  const cap = [(A[0][0] + B[0][0]) / 2 - cote * 3, Math.min(A[0][1], B[0][1]) + 2.5];
  const path = d.poly([...A, ...B.slice().reverse(), cap], fill, z + 0.04, 0, { noOff: 1, ja: 0.5 });
  // the cloth sees the sleeve as going from 0 to 1
  const manchon = { lieu: (u, v, W) => m.lieu(u * manche, v, W) }; if (tissu) d.inside(path, z + 0.041, (q) => tissu(q, manchon, Math.max(w0, w1) / 2));
  const [o, n] = A[0][0] * cote > B[0][0] * cote ? [A, B] : [B, A];
  d.line([[J[0][0] - cote * 2, J[0][1] - 9], ...o], 2.6, C.ink, z + 0.05, { ja: 0.5 }); d.line(n.slice(1), 2.4, C.ink, z + 0.05, { ja: 0.5 }); d.line([A[N], B[N]], 2.4, C.ink, z + 0.05);
  // the fold inside the elbow, when the arm is really bent
  const a = Math.atan2(J[1][1] - J[0][1], J[1][0] - J[0][0]), b = Math.atan2(J[2][1] - J[1][1], J[2][0] - J[1][0]); let t = b - a; while (t > Math.PI) t -= 2 * Math.PI; while (t < -Math.PI) t += 2 * Math.PI;
  if (manche > 0.75 && Math.abs(t) > 0.7) { const s = t > 0 ? 1 : -1; d.line([m.lieu(0.47, s * 0.95, w0 / 2), m.lieu(0.5, s * 0.1, w0 / 2)], 1.6, C.ink, z + 0.055, { op: 0.75 }); }
  if (use) for (let i = 0; i < 6; i++) { const p = m.lieu(manche, -0.85 + i * 0.34, w1 / 2), f = m.P(manche + 0.1 + (i % 3) * 0.03), g = m.P(manche), v = [f[0] - g[0], f[1] - g[1]]; d.line([p, [p[0] + v[0], p[1] + v[1]]], 1.7, C.ink, z + 0.06, { ja: 0.2 }); d.line([p, [p[0] + v[0] * 0.9, p[1] + v[1] * 0.9]], 0.95, clair(fill, 0.45), z + 0.07, { ja: 0.2 }); }
  if (revers) { const k = m.bords(manche - 0.13, manche + 0.03, w1 + 2.4, w1 + 2.6); d.piece([...k.A, ...k.B.slice().reverse()], revers, z + 0.06, { sharp: false, cale: 1, paint: bordRevers ? (q) => bordRevers(q, manchon, w1) : undefined }); }
}

/** A leg in trousers, with its turn-up; the shoe is drawn apart. `J` = [hip, knee, ankle]. */
export function jambe(d, J, { fill, tissu, w0 = 21, w1 = 14, ourlet = null, nu = 0, poche = null, z = 1 }) {
  const m = membre(J, 0.3), fin = nu ? 0.84 : 0.97;
  if (nu) { const k = m.bords(0.78, 1, 8.6, 7.8); d.poly([...k.A, ...k.B.slice().reverse()], C.skin, z, 2.4, { noOff: 1, ja: 0.4 }); }
  const { A, B } = m.bords(0, fin, w0, w1);
  d.piece([...A, ...B.slice().reverse()], fill, z + 0.02, { sharp: false, cale: 1, paint: (q) => { tissu && tissu(q, { lieu: (u, v, W) => m.lieu(u * fin, v, W) }, w0 / 2); q.sharp([m.lieu(0, 0.35, w0 / 2), m.lieu(0.5, 0.4, w0 / 2), m.lieu(1, 0.3, w1 / 2), m.lieu(1, 1.6, w1 / 2), m.lieu(0.5, 1.6, w0 / 2), m.lieu(0, 1.6, w0 / 2)], '#1f1c24', 3, 0, { op: 0.13, noOff: 1 }); } });
  if (poche) { const f = (u, v) => m.lieu(u, v, w0 / 2); d.sharp([f(poche + 0.02, -0.6), f(poche + 0.24, -0.6), f(poche + 0.24, 0.5), f(poche + 0.02, 0.5)], '#aebf9c', z + 0.05, 2.1); d.sharp([f(poche - 0.02, -0.75), f(poche + 0.08, -0.75), f(poche + 0.08, 0.65), f(poche - 0.02, 0.65)], '#c3d2b3', z + 0.06, 2); }
  if (ourlet) { const k = m.bords(fin - 0.13, fin + 0.02, w1 + 1.6, w1 + 1.8); d.piece([...k.A, ...k.B.slice().reverse()], ourlet, z + 0.07, { sharp: false, cale: 1, w: 2.1 }); }
}
