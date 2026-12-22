// Cloth: what is painted ON a piece and cut to it (T.*), the colour helpers, the two hand-drawn letterings.
import { C, rnd } from './pen.mjs';

const mixc = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const fonce = (c, k = 0.22) => mixc(c, '#1f1c24', k), clair = (c, k = 0.4) => mixc(c, '#ffffff', k);
const grille = (fn, dx, dy, seed = 5) => { const r = rnd(seed); for (let y = -215; y < 4; y += dy) for (let x = -72; x < 72; x += dx) fn(x + (r() - 0.5) * dx, y + (r() - 0.5) * dy, r); };
const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const T = {
  uni: (c) => (q) => {},
  lin: (c) => (q) => grille((x, y, r) => q.line([[x, y], [x + 5 + r() * 6, y + r() - 0.5]], 0.9, r() > 0.5 ? '#ffffff' : fonce(c, 0.13), 0, { op: 0.8 }), 11, 6),
  tweed: (a, b) => (q) => grille((x, y, r) => q.line([[x, y], [x + 1.6, y + 1.8]], 1.5, r() > 0.45 ? a : b, 0), 4.4, 4),
  pique: (c) => (q) => grille((x, y, r) => q.line(r() > 0.5 ? [[x, y], [x + 4, y]] : [[x, y], [x, y + 4]], 0.9, r() > 0.55 ? clair(c, 0.35) : fonce(c, 0.2), 0, { op: 0.75 }), 4.6, 4.2),
  denim: (c) => (q) => grille((x, y) => q.line([[x, y], [x + 2, y + 3]], 0.8, clair(c, 0.22), 0, { op: 0.7 }), 6, 6),
  carreaux: (a, b) => (q) => { for (let v = -220; v < 0; v += 5.6) { const k = Math.round(v / 5.6) % 2; q.sharp([[-80, v], [80, v], [80, v + 2.5], [-80, v + 2.5]], k ? a : b, 0, 0, { op: 0.62, noOff: 1, ja: 0.3 }); }
    for (let v = -80; v < 80; v += 5.6) { const k = Math.round(v / 5.6) % 2; q.sharp([[v, -220], [v + 2.5, -220], [v + 2.5, 0], [v, 0]], k ? a : b, 0.1, 0, { op: 0.62, noOff: 1, ja: 0.3 }); } },
  cotele: (c) => (q) => { for (let x = -60; x < 60; x += 3.4) q.line([[x, -80], [x + 0.4, -40], [x, 0]], 1.1, fonce(c, 0.42), 0); for (let x = -58.6; x < 60; x += 3.4) q.line([[x, -80], [x + 0.4, -40], [x, 0]], 0.7, clair(c, 0.2), 0.1); },
  rayures: (c) => (q) => { for (let y = -122; y < -50; y += 7.4) q.sharp([[-50, y], [0, y + 1.6], [50, y], [50, y + 3.1], [0, y + 4.7], [-50, y + 3.1]], c, 0, 0, { noOff: 1, ja: 0.5 }); },
  maille: (c) => (q) => { for (let x = -40; x < 42; x += 4) q.line([[x, -140], [x, -50]], 0.9, fonce(c, 0.2), 0, { op: 0.7 }); },
};
const pli = (d, z, ...ls) => ls.forEach((l) => d.line(l, 1.4, C.ink, z, { op: 0.65 }));
const pois = (q) => grille((x, y) => q.dot(x, y, 0.9, 0.9, '#fffaf0', 1), 5.4, 5.4, 9);
// "#Femfolk", drawn by hand with a broad pen: thick stems, thin joins.
const G = { '#': [[[2, 1], [0, 10]], [[6, 0], [4, 9]], [[-1, 3.4], [8, 2.6]], [[-2, 7], [7, 6.2]]], F: [[[3, 0], [2.6, 7], [0, 12]], [[-1, 1.8], [4, 0], [9, 0.6]], [[3, 5], [7.4, 4.4]]], e: [[[1, 3.6], [0.6, 8], [3, 10]], [[1, 3.8], [4, 3], [4.4, 5.4], [1, 7]], [[3, 10], [5, 8.6]]], m: [[[0.6, 3], [0.8, 10]], [[0.8, 4.4], [3, 3], [3.8, 4.4], [3.8, 10]], [[3.8, 4.4], [6, 3], [7, 4.4], [7, 9.4], [8, 10]]], f: [[[5.4, -1], [2.6, -1.4], [2, 2], [2, 9], [0, 13]], [[-0.4, 3.4], [5, 3]]], o: [[[2.6, 3], [0.6, 5], [0.8, 8.4], [2.8, 10], [4.8, 8], [4.8, 5], [2.6, 3]]], l: [[[1.6, -2], [1, 1], [1.2, 9], [2.8, 10]]], k: [[[1.4, -2], [1, 1], [1.2, 10]], [[5, 3], [1.6, 6.4], [4, 7], [6.4, 11.4]]] };
const AV = { '#': 9.4, F: 8.6, e: 5.8, m: 9.2, f: 5, o: 6.4, l: 3.8, k: 6 };
function femfolk(q, x, y, s, r) { const total = [...'#Femfolk'].reduce((a, c) => a + AV[c], 0), p = q.move(x, y, s, r); let u = -total / 2; for (const c of '#Femfolk') { for (const l of G[c]) p.line(l.map(([a, b]) => [u + a, b - 5]), 2.7, '#fffdf6', 5, { ja: 0.15 }); u += AV[c]; } p.line([[-13, 9.4], [-4, 10.6], [6, 8.6]], 1.6, '#fffdf6', 5); }
/** A few lines of small handwriting: joined strokes, some tall letters, spaces between the words. */
function paragraphe(q, x0, x1, y, n, dy, c, s = 3) { const r = rnd(s); for (let i = 0; i < n; i++) { let x = x0; const fin = i === n - 1 ? x0 + (x1 - x0) * 0.6 : x1; while (x < fin - 2) { const l = Math.min(fin - x, 3 + r() * 5), yy = y + i * dy, pts = []; for (let k = 0; k <= l; k += 0.9) pts.push([x + k, yy + (Math.round(k / 0.9) % 2 ? -0.55 : 0.55)]); q.line(pts, 1.35, c, 5, { ja: 0.1 }); const t = x + r() * l * 0.8; q.line([[t + 0.3, yy - 2.2], [t, yy + 0.4]], 1.05, c, 5, { ja: 0.1 }); if (r() > 0.6) q.line([[t + 1.4, yy], [t + 1.1, yy + 2]], 1, c, 5, { ja: 0.1 }); x += l + 1.6; } } }

export { AV, G, T, clair, femfolk, fonce, grille, lerp, mixc, paragraphe, pli, pois };
