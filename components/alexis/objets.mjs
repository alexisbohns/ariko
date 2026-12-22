// What he holds. Each one is drawn with his pen, in units of the figure, around its own origin.
import { C, rnd } from './encre/pen.mjs';
import { clair, fonce } from './encre/cloth.mjs';
import { coeur } from './encre/jewels.mjs';
import { NB, chaussure } from './encre/shoes.mjs';
import { TISSU, jambe } from './membres.mjs';

const { abs, max } = Math, O = { noOff: 1, ja: 0.25 }, F = { noOff: 1, ja: 0.12 };
const ell = (x, y, rx, ry, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });

// ---- sitting. The hips are at y = -74 and the seat at y = -62, so that a seated pose is the standing one with `y: 62`.
const soulier = (d, [x, y], a, o, z) => { const p = d.move(x, y, 1, a), q = p.move(16, 15.5); chaussure(q, -1, { ...o, z }); };
/** On an edge, the legs hanging. `b` swings the feet. */
export const assisBord = (st) => (d, p, t) => {
  const b = p.p.balance || 0; d.poly([[-20, -90], [22, -90], [24, -70], [10, -62], [-16, -66]], st.fill, 0.9, 2.4, O); const L = [[[-8, -77], [-37, -73], [-36 + b * 5, -38]], [[10, -74], [-15, -65], [-13 - b * 5, -29]]];
  L.forEach((J, i) => { const z = 1 + i; jambe(d, J, { ...st, z }); soulier(d, J[2], (i ? 1 : -1) * -b * 0.14, st.soulier, z + (st.nu ? 0.01 : -0.2)); });
};
/** On a bench, as a grown man sits: one foot flat on the ground, the other leg crossed over the knee. With `y: 12`. In front of the body. */
export const croise = (st) => (d, p) => {
  const b = p.p.balance || 0; d.poly([[-22, -86], [22, -86], [25, -70], [12, -61], [-14, -62]], st.fill, 0.6, 2.4, O);
  jambe(d, [[10, -75], [-16, -74], [-10, -28]], { ...st, z: 1 }); soulier(d, [-10, -28], 0, st.soulier, 1.01);
  const pied = [-53 - b * 1.6, -50 - b * 1.4]; jambe(d, [[-1, -78], [-36, -86], pied], { ...st, z: 2 }); soulier(d, pied, -0.42 + b * 0.16, st.soulier, 2.01);
};
/** Squatting, right down on his heels, the knees as high as the elbows. With `y: 45`. The seat goes behind the body, the legs before it. */
export const accroupi = (st) => (d) => d.poly([[-22, -88], [22, -90], [32, -76], [31, -62], [18, -54], [-8, -56], [-22, -70]], st.fill, 1, 2.4, O);
export const accroupiDevant = (st) => (d) => {
  jambe(d, [[-9, -72], [-43, -101], [-31, -61]], { ...st, z: 1 }); soulier(d, [-31, -61], 0, st.soulier, 0.9);
  jambe(d, [[19, -66], [-6, -104], [6, -60]], { ...st, z: 2 }); soulier(d, [6, -60], 0, st.soulier, 1.9);
};
/** Cross-legged on the ground. */
export const tailleur = (st) => (d) => {
  const G = [[-20, -88], [-38, -85], [-52, -76], [-54, -67], [-44, -61], [-20, -57], [8, -55], [15, -60], [8, -67], [0, -72], [0, -88]], bord = (s) => G.map(([x, y]) => [x * s, y]);
  const toile = (q) => { const r = rnd(5); for (let i = 0; i < 70; i++) { const x = -56 + r() * 112, y = -90 + r() * 36; q.line([[x, y], [x + 2, y + 3]], 0.8, clair(st.fill, 0.22), 0, { op: 0.7 }); } };
  soulier(d, [22, -68], -0.1, st.soulier, 1);
  d.piece(bord(-1), st.fill, 2, { sharp: false, cale: 1, paint: (q) => { toile(q); q.poly([[4, -70], [50, -74], [60, -60], [0, -50]], '#1f1c24', 1, 0, { op: 0.12, noOff: 1 }); } }); d.line([[44, -71], [26, -68], [10, -68]], 1.8, C.ink, 2.1);
  soulier(d, [-16, -68], 0.06, st.soulier, 2.2);
  d.piece(bord(1), st.fill, 3, { sharp: false, cale: 1, paint: (q) => { toile(q); q.poly([[-54, -66], [-20, -64], [16, -62], [16, -50], [-54, -50]], '#1f1c24', 1, 0, { op: 0.12, noOff: 1 }); } }); d.line([[-45, -72], [-26, -69], [-6, -69]], 1.8, C.ink, 3.1);
  const m = [[3, -66.4], [12, -64.6], [14, -57], [5, -54.6]]; d.piece(m, st.ourlet, 3.2, { w: 2.1, cale: 1 });
};
const SAUGE = '#b9c9a8';
export const CARGO = { fill: SAUGE, tissu: TISSU.denim(SAUGE), ourlet: fonce(SAUGE, 0.12), poche: 0.24, w0: 24, w1: 14, soulier: NB };
export const JEAN = { fill: '#2f2d36', tissu: TISSU.denim('#2f2d36'), ourlet: '#4b4954', w0: 22, w1: 15, nu: 1, soulier: { c: '#d63f3b', c2: '#d63f3b', semelle: '#d9b878', lacet: null, haut: -3.5, gros: 0.4, deco: () => {}, cale: 1 } };

// ---- the stone
export function caillou(d, x, y, s = 1) { const p = d.move(x, y, s); p.poly([[-6, 0.6], [-4, -2.8], [1, -3.6], [5.6, -1.4], [6, 1.6], [1, 3.4], [-4, 2.8]], '#8d98a4', 1, 2, O); p.line([[-3, -1.2], [0.4, -2]], 1.4, '#e4e9ee', 1.1, { ja: 0.1 }); }

// ---- the laptop
/** On his knees, its lid towards us, as one sees anybody at work: the hands are behind it. */
export function macbook(d) {
  d.sharp([[-52, -80], [3, -77.4], [6, -73.4], [-54, -76]], '#9aa3ad', 1, 2.2, O);
  d.poly([[-52, -110], [-50, -112.4], [-1, -109.6], [1, -107], [3.4, -80], [1.4, -77.8], [-50.6, -80.2], [-52.6, -82.6]], '#c9ced4', 1.1, 2.6, O);
  d.poly([[-49, -109.6], [-20, -108], [-38, -82.6], [-49.6, -83]], '#dde1e6', 1.2, 0, F);
  d.dot(-24.4, -94.6, 5.4, 5.6, '#1f8f8a', 1.3, 1.6); d.poly([[-27.4, -94], [-25, -98], [-21.4, -97.4], [-21.8, -93.4], [-25.4, -91.4]], '#bfe9e2', 1.4, 0, F);
}

// ---- the map
/** The village map, unfolded: 64 by 44, four panels in a concertina. A point of the paper, `u` across and `v` down from 0 to 1; `c` is how far its left side, let go of, hangs down. */
export const surCarte = (u, v, c = 0) => { const z = abs(((u * 4 + 1) % 2) - 1), h = max(0, 0.62 - u) / 0.62, q = c * h ** 1.5; return [(u - 0.5) * 64 + q * 14 + (v - 0.5) * q * -9, (v - 0.5) * 44 + (0.5 - z) * 4.4 + q * 27]; };
/** It is printed on both sides: he reads one, we see the other. */
export function carte(d, c = 0) {
  const P = (L) => L.map(([u, v]) => surCarte(u, v, c)), pas = Array.from({ length: 9 }, (_, i) => i / 8), cadre = (m, n) => [...pas.map((u) => [m + u * (1 - 2 * m), n]), ...pas.map((u) => [1 - m - u * (1 - 2 * m), 1 - n])], rond = (u, v, a, b) => P(ell(u, v, a, b, 12));
  d.sharp(P(cadre(0, 0)), '#fff4da', 1, 2.5, O); d.sharp(P(cadre(0.045, 0.07)), '#a9cb78', 1.1, 0, F);
  d.poly(P([[0.05, 0.1], [0.3, 0.09], [0.24, 0.24], [0.1, 0.36], [0.05, 0.36]]), '#7fae5f', 1.12, 0, F); d.poly(P([[0.7, 0.92], [0.76, 0.76], [0.95, 0.68], [0.95, 0.92]]), '#7fae5f', 1.12, 0, F);
  for (const L of [[[0.05, 0.6], [0.2, 0.7], [0.4, 0.8], [0.6, 0.76], [0.8, 0.6], [0.95, 0.56]], [[0.6, 0.76], [0.56, 0.92]], [[0.8, 0.6], [0.74, 0.34], [0.78, 0.08]]]) d.line(P(L), 3.4, '#ecd3a0', 1.2, F);
  d.poly(rond(0.45, 0.43, 0.15, 0.19), '#4e9fb0', 1.3, 1.5, O); d.line(P([[0.39, 0.38], [0.46, 0.37]]), 1.1, '#bfe6e6', 1.31, F); d.line(P([[0.44, 0.5], [0.52, 0.49]]), 1.1, '#bfe6e6', 1.31, F);
  const maison = (u, v, toit) => { const q = (L) => P(L.map(([x, y]) => [u + x / 64, v + y / 44])); d.sharp(q([[-3.4, 0], [3.4, 0], [3.4, 4.6], [-3.4, 4.6]]), '#fff8e8', 1.4, 1.3, F); d.sharp(q([[-5, 0.6], [0, -4.6], [5, 0.6]]), toit, 1.41, 1.3, F); };
  maison(0.16, 0.45, '#d63f3b'); maison(0.87, 0.3, '#3f7fb5'); maison(0.33, 0.17, '#e7a53a');
  for (const [u, v, k] of [[0.1, 0.2, '#3f7a4c'], [0.19, 0.17, '#4f8f55'], [0.84, 0.82, '#3f7a4c'], [0.92, 0.78, '#4f8f55']]) d.poly(rond(u, v, 0.038, 0.062), k, 1.35, 1.2, F);
  // the way to the spring, and the cross
  for (const [a, b] of [[[0.19, 0.61], [0.23, 0.655]], [[0.28, 0.69], [0.33, 0.715]], [[0.39, 0.735], [0.44, 0.735]], [[0.5, 0.72], [0.55, 0.69]], [[0.59, 0.63], [0.62, 0.57]]]) d.line(P([a, b]), 1.7, '#c8322f', 1.45, F);
  d.line(P([[0.62, 0.38], [0.69, 0.51]]), 2.3, '#c8322f', 1.46, F); d.line(P([[0.69, 0.38], [0.62, 0.51]]), 2.3, '#c8322f', 1.46, F);
  // the folds: every other panel turns away from the light
  for (const a of [0, 0.5]) d.sharp(P([[a, 0], [a + 0.125, 0], [a + 0.25, 0], [a + 0.25, 1], [a + 0.125, 1], [a, 1]]), '#3b2a4a', 1.6, 0, { ...F, op: 0.13 });
  for (const u of [0.25, 0.5, 0.75]) d.line(P([[u, 0.02], [u, 0.5], [u, 0.98]]), 0.9, '#6b5a4a', 1.61, { ...F, op: 0.55 });
}

// ---- the guitar. x runs along the neck, from the body to the head.
export const GUITARE = { x: -12, y: -91, a: -0.56, cordes: [-2.1, -0.7, 0.7, 2.1], chevalet: -24, sillet: 60 };
export const surGuitare = (x, y) => { const { x: X, y: Y, a } = GUITARE; return [X + x * Math.cos(a) - y * Math.sin(a), Y + x * Math.sin(a) + y * Math.cos(a)]; };
const ARC = ['#d63f3b', '#ee8a3a', '#f0c63f', '#5fa05a', '#3f7fb5', '#7d5aa6'];
/** The strap: from the left shoulder to the heel of the neck, six colours side by side. */
export function bandouliere(d) {
  const a = [22, -143], b = surGuitare(15, -5), n = [-(b[1] - a[1]), b[0] - a[0]], l = Math.hypot(...n), u = [n[0] / l, n[1] / l], k = 10.4, P = (q, v) => [q[0] + u[0] * v, q[1] + u[1] * v];
  d.sharp([P(a, -k / 2), P(b, -k / 2), P(b, k / 2), P(a, k / 2)], '#fffdf6', 1, 2.8, O);
  ARC.forEach((c, i) => { const v = -k / 2 + (i / 6) * k, w = v + k / 6 + 0.2; d.sharp([P(a, v), P(b, v), P(b, w), P(a, w)], c, 1.1 + i * 0.01, 0, F); });
}
export function guitare(d0) {
  const { x, y, a } = GUITARE, d = d0.move(x, y, 1, a), M = '#e0a050';
  // neck and head behind the body's edge
  d.sharp([[10, -3.4], [60, -2.9], [60, 2.9], [10, 3.4]], '#5a3522', 1, 2.2, O); for (let i = 0; i < 9; i++) { const f = 58 - i * 5.1; d.line([[f, -2.8], [f, 2.8]], 0.8, '#d8ccb0', 1.1, F); } for (const f of [47, 37, 27]) d.dot(f, 0, 0.8, 0.8, '#fffdf6', 1.12);
  d.sharp([[59, -3.2], [62, -4.8], [76, -4.4], [78, -1], [76, 4.4], [62, 4.8], [59, 3.2]], '#74402a', 1.05, 2.3, O); for (const v of [64.5, 69, 73.5]) for (const s of [-1, 1]) { d.line([[v, s * 4], [v, s * 7]], 1.4, C.ink, 1.04, F); d.dot(v, s * 7.4, 1.4, 1.2, '#d5dbe1', 1.06, 0.9); d.dot(v, s * 2.4, 0.8, 0.8, '#d5dbe1', 1.12); }
  // the body: a folk one, wide at the bottom, a waist, a rounder top
  const CAISSE = [[-41, 0], [-39, -12], [-30, -20], [-18, -20], [-8, -13.6], [0, -12.6], [9, -16], [18, -13], [21.4, -5], [21.4, 5], [18, 13], [9, 16], [0, 12.6], [-8, 13.6], [-18, 20], [-30, 20], [-39, 12]];
  d.poly(CAISSE.map(([u, v]) => [u + 0.4, v + 3.4]), '#8a4f28', 1.2, 2.6, O);
  d.piece(CAISSE, M, 1.3, { sharp: false, cale: 1, w: 2.8, paint: (q) => { const r = rnd(4); for (let i = 0; i < 15; i++) q.line([[-44, -20 + i * 2.9], [-10, -20 + i * 2.9 + r() * 1.6], [24, -20 + i * 2.9]], 0.8, i % 3 ? '#c88638' : clair(M, 0.3), 0, { op: 0.55, ja: 0.2 }); q.poly([[-44, 8], [-20, 14], [0, 8], [26, 10], [26, 26], [-44, 26]], '#1f1c24', 1, 0, { op: 0.12, noOff: 1 }); } });
  d.poly(CAISSE.map(([u, v]) => [(u + 10) * 0.92 - 10, v * 0.9]), 'none', 1.4, 0.8, { ...F, lc: '#fbeccb' });
  d.dot(1.4, 0, 7, 7, '#7d2237', 1.5); d.dot(1.4, 0, 6.2, 6.2, '#f3dfb8', 1.51); d.dot(1.4, 0, 5.3, 5.3, '#2a1c18', 1.52, 0.9);
  d.poly([[-6, 5], [4, 7], [6, 12], [-4, 13], [-9, 9]], '#74302a', 1.45, 1.2, O);
  d.sharp([[-26.4, -7], [-22.6, -7], [-22.6, 7], [-26.4, 7]], '#4a2a1c', 1.55, 1.6, O);
}
/** The strings. `vib` makes them shake; `casse` (0 to 1) is how far the thin one has curled back from the bridge. */
export function cordes(d0, vib, casse, t, seule = 0) {
  const { x, y, a, cordes: L, chevalet, sillet } = GUITARE, d = d0.move(x, y, 1, a);
  if (!seule) L.forEach((v, i) => { if (i === 0 && casse > 0.02) return; const k = vib * (i % 2 ? 1 : -1) * Math.sin(t * 60 + i) * 1.5; d.line([[chevalet, v * 1.3], [18, v + k], [sillet, v * 0.9]], 0.55, '#fffaf0', 1, { ja: 0 }); });
  if (seule && casse > 0.02) { // it has let go of the bridge: a spring that shakes in the air above the neck
    const n = 44, q = []; for (let i = 0; i <= n; i++) { const u = i / n, X0 = sillet - (sillet - chevalet) * u, R = 1.5 + u * 8, w = u * 15 + t * 2, X1 = sillet - 2 - u * 12 + Math.cos(w) * R * 1.15, Y1 = L[0] - 4 - u * 46 - Math.sin(w) * R; q.push([X0 + (X1 - X0) * casse, L[0] * 1.2 + (Y1 - L[0] * 1.2) * casse]); }
    d.line(q, 3.6, C.ink, 1.1, { ja: 0 }); d.line(q, 1.5, '#ffe9a0', 1.2, { ja: 0 }); }
}

// ---- chisel and mallet
export const ciseau = (d) => { d.sharp([[-37, -2], [-39, 0], [-37, 2.2], [-9, 2.2], [-9, -2.2]], '#d5dbe1', 1, 2, O); d.line([[-33, -0.6], [-13, -0.6]], 0.9, '#ffffff', 1.1, F); d.sharp([[-10, -3], [26, -3.6], [28, -2.6], [28, 2.6], [26, 3.6], [-10, 3]], '#c98a45', 1.05, 2, O); d.line([[27, -3.4], [27, 3.4]], 3, '#8d98a4', 1.12, F); };
/** Its handle runs up from the hand; the head is square to it, so that it falls flat on the end of the chisel. */
export const maillet = (d) => { d.line([[0, 9], [0, -18]], 5.4, C.ink, 1, F); d.line([[0, 8], [0, -18]], 3.4, '#c98a45', 1.1, F); d.poly([[-13, -34], [-13.6, -26], [-12, -17], [12, -17], [13.6, -26], [13, -34], [0, -35.4]], '#a9713a', 1.2, 2.6, O); d.line([[-9, -31], [6, -32]], 1.4, '#d8a66a', 1.3, F); d.line([[-10, -21], [8, -20.6]], 0.9, '#7a4d22', 1.3, F); };

// ---- lying down: legs, headphones, walkman
const { cos, sin, PI } = Math;
const ROSES = { c: '#f27aa9', c2: '#ffffff', semelle: '#ffffff' };
/** On his back, one knee up: his own frame, feet down; the actor turns the whole of it. */
export const allonge = (st) => (d, p) => {
  const b = p.p.pied || 0; d.poly([[-20, -92], [22, -92], [24, -74], [8, -64], [-18, -68]], st.fill, 0.9, 2.4, O);
  jambe(d, [[11, -80], [15, -44], [15, -13]], { ...st, z: 1 }); soulier(d, [15, -13], 0.12 + b * 0.16, st.soulier, 1.05);
  jambe(d, [[-9, -80], [-43, -57], [-6, -34]], { ...st, z: 2 }); soulier(d, [-6, -34], -1.5 + b * 0.05, st.soulier, 2.05);
};
export const NOIR = { fill: '#2b2a31', tissu: TISSU.denim('#2b2a31'), ourlet: '#45434e', w0: 22, w1: 14, soulier: { ...NB, ...ROSES } };
/** Big pink headphones: the band over the hair, the cup on the ear we see. In the head's frame. */
export function casque(d) {
  const arc = (r0, r1) => { const q = []; for (let i = 0; i <= 14; i++) { const w = PI * (1.04 + (0.93 * i) / 14); q.push([3 + cos(w) * r0, -190 + sin(w) * r1]); } return q; }, A = arc(33.4, 43), B = arc(27, 35.6).reverse();
  d.poly([...A, ...B], '#f27aa9', 1, 2.6, O); d.line(arc(31, 40.6).slice(4, 11), 2, '#ffc4da', 1.1, { ja: 0.1 });
  const cx = 30, cy = -186, e = (a, b, dx = 0) => Array.from({ length: 16 }, (_, i) => [cx + dx + cos((i / 16) * 2 * PI) * a, cy + sin((i / 16) * 2 * PI) * b]);
  d.poly(e(10.5, 14.5, -2.4), '#3a3440', 1.2, 2.4, O); d.poly(e(9.4, 13.4, 1.6), '#ee5b98', 1.3, 2.4, O); d.poly(e(5.2, 8, 1.8), '#ffa9c9', 1.4, 1.8, O); d.line([[27, -195], [29.6, -197.4], [33, -197]], 1.6, '#fff0f6', 1.5, { ja: 0.1 });
}
/** A walkman in the grass, blue as his record, the silver heart on its lid. Around its own centre, lying down. */
export function baladeur(d) {
  d.poly([[-25, -13], [24, -17], [28, 13], [-22, 17]], '#1d4b8f', 1, 2.6, O); d.poly([[-23, -11.6], [22.6, -15.2], [25.4, 8], [-20.6, 11.8]], '#3478c9', 1.1, 2, O); d.poly([[-18, -7.6], [11, -10], [13, 4.6], [-16, 7]], '#bfe0f2', 1.2, 2, O); d.poly([[-13.6, -4.6], [7.6, -6.4], [8.8, 1.8], [-12.4, 3.6]], '#fff7e8', 1.3, 1.6, O);
  for (const x of [-8, 3.4]) d.poly(Array.from({ length: 9 }, (_, i) => [x + cos((i / 9) * 2 * PI) * 2.3, -1.6 - x * 0.08 + sin((i / 9) * 2 * PI) * 2.3]), '#3a3440', 1.4, 0, O);
  for (const [i, c] of ['#ee5b98', '#ffd75e', '#fff7e8'].entries()) d.poly([[15.6 + i * 0.4, -12.6 + i * 6.4], [20.6 + i * 0.4, -13 + i * 6.4], [21 + i * 0.4, -8.8 + i * 6.4], [16 + i * 0.4, -8.4 + i * 6.4]], c, 1.4, 1.5, O);
}
