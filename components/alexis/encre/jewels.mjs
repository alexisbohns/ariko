// Jewellery, always small and fine: the dagger earring, the silver anatomical heart on its chain, rows of beads.
import { clair } from './cloth.mjs';
import { C } from './pen.mjs';

/** A stud and a slim dagger: about 15 tall, as on the photo. Dark gold holds its edge, not the ink. */
function dague(d, x, y, z, s = 1) {
  const p = d.move(x, y, s), O = '#7a5212', o = { ja: 0.12 };
  const trait = (pts, w, c, k) => { p.line(pts, w + 0.9, O, z + k, o); p.line(pts, w, c, z + k + 0.005, o); };
  // a gold stud on the lobe, and the dagger hanging free just under it: no ring to hide behind the ear
  p.dot(0, 0, 1.55, 1.55, O, z); p.dot(0, 0, 1.15, 1.15, C.gold, z + 0.005); p.dot(-0.35, -0.4, 0.4, 0.4, '#fff0b8', z + 0.01);
  trait([[0, 4.2], [0, 7.2]], 1.2, C.gold, 0.01); p.dot(0, 3.8, 1, 1, C.gold, z + 0.02, 0.5, { lc: O });
  p.sharp([[-1.25, 7.4], [1.25, 7.4], [0.85, 12.6], [0, 16.4], [-0.85, 12.6]], '#f6d67c', z + 0.02, 0.6, { noOff: 1, lc: O, ...o }); p.line([[0, 8], [0, 14.6]], 0.5, O, z + 0.03, o);
  trait([[-3, 6.6], [-1.4, 7.3], [1.4, 7.3], [3, 6.6]], 1, C.gold, 0.04);
}
/** The silver anatomical heart: an egg of muscle leaning to its point, the aorta's arch with its three branches, the vena cava,
 *  the pulmonary trunk in front, the coronaries. No cleft at the top: that is the symbol, not the organ. About 32 tall at s = 1. */
function coeur(d, x, y, z, s = 0.36) {
  const p = d.move(x - 2 * s, y + 6 * s, s), O = '#4b5159', M = '#c3cad1', L = '#f3f6f8', D = '#838d97', o = { ja: 0.25 };
  const tube = (pts, w, k, bout = 1) => { p.line(pts, w + 2.6, O, z + k, o); p.line(pts, w, M, z + k + 0.001, o); p.line(pts.map(([a, b]) => [a - w * 0.18, b]), w * 0.3, L, z + k + 0.002, o); };
  tube([[-5, 11], [-5.6, 5], [-5.2, -1.6]], 3.6, 0);
  tube([[-0.6, 1.4], [-2, -5]], 2.4, 0.004); tube([[3, 0], [3.2, -6.4]], 2.4, 0.004); tube([[6, 1.4], [8.4, -4]], 2.4, 0.004);
  tube([[0, 12], [-1.4, 4.6], [2.4, 0], [7.2, 1.4], [8.8, 7.4]], 5, 0.01);
  p.poly([[-6.4, 8.4], [-10.2, 11.4], [-10, 17], [-6, 19]], M, z + 0.02, 2, { noOff: 1, ...o });
  const corps = [[-5.4, 9.6], [-8, 14], [-6.6, 20], [-1.4, 26], [5, 31.6], [9.4, 33.4], [12, 29.6], [12.6, 22], [11, 14.6], [7, 10], [0.6, 8.4]];
  p.poly(corps, M, z + 0.03, 2.2, { noOff: 1, ...o });
  p.poly([[7, 32], [11, 31.4], [12, 23], [10.6, 16], [9, 22], [8.6, 28]], D, z + 0.031, 0, { noOff: 1, op: 0.6, ...o });
  tube([[2.4, 15.6], [3.6, 9.6], [9.6, 7.6], [13.6, 8.6]], 4.2, 0.04);
  p.line([[2, 15.4], [3.4, 20], [6.4, 25], [9, 31]], 1.7, O, z + 0.06, o); p.line([[3.2, 19.4], [-1, 21], [-3.4, 19.6]], 1.4, O, z + 0.06, o); p.line([[5.4, 23.4], [9.4, 22.4], [11, 20]], 1.4, O, z + 0.06, o); p.line([[6, 25], [3.4, 27]], 1.2, O, z + 0.06, o);
  p.line([[-5, 13.4], [-4.8, 17.6]], 2, L, z + 0.06, o);
  p.line([[2, -6], [1.4, -9], [3.4, -10.6], [5, -8.6], [4, -6]], 1.3, C.silverD, z + 0.07, o);
}
/** A fine chain from a to b, pulled down to `bas` by the pendant: a dark thread, then every link's glint. */
function chaine(d, a, b, bas, z, w = 1) {
  const m = [(a[0] + b[0]) / 2, bas], arc = (p, s) => Array.from({ length: 61 }, (_, i) => { const u = i / 60; const c = [p[0] + (m[0] - p[0]) * 0.18, p[1] + (m[1] - p[1]) * 0.72], v = 1 - u; return [v * v * p[0] + 2 * v * u * c[0] + u * u * m[0], v * v * p[1] + 2 * v * u * c[1] + u * u * m[1]]; });
  for (const p of [a, b]) { const P = arc(p); d.line(P.filter((_, i) => i % 6 === 0), 1.15 * w, '#76828e', z, { ja: 0.05 });
    let l = 0; for (let i = 1; i < P.length; i++) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l > 1.7 * w) { l = 0; d.dot(P[i][0], P[i][1], 0.4 * w, 0.4 * w, '#f3f6f8', z + 0.01, 0, { n: 6, ja: 0 }); } } }
}
const collier = (d, y = -88, z = 5.6) => { chaine(d, [-11, -117], [11, -117], y - 0.4, z, 0.8); coeur(d, 0, y, z + 0.1, 0.3); };
/** A necklace: beads on a curve from collarbone to collarbone. */
function perles(d, demi, y0, y1, cols, z, r = 1.7) {
  const P = (t) => [-demi + 2 * demi * t, y0 + (y1 - y0) * (1 - (2 * t - 1) ** 2)]; let last = null, k = 0;
  for (let i = 0; i <= 120; i++) { const p = P(i / 120); if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < r * 1.75) continue; last = p; const c = cols[k++ % cols.length]; d.dot(p[0], p[1], r + 0.5, r + 0.5, C.ink, z); d.dot(p[0], p[1], r, r, c, z + 0.001); d.dot(p[0] - 0.4, p[1] - 0.5, 0.45, 0.45, clair(c, 0.6), z + 0.002); }
}

export { chaine, coeur, collier, dague, perles };
