// The hands. One frame for all: the wrist at (0, 0), the fingers towards -y, the thumb on +x. `fx` -1 mirrors.
// A hand is a palm and five fingers of two bones, always in the same order: little finger, ring, middle, index, thumb.
// So any gesture turns into any other bone by bone: `poing>rock:0.4` is a fist four tenths of the way to the horns.
// `sur` names the fingers that close over what is held: a prop is drawn between the palm and them.
import { C } from './encre/pen.mjs';

const TAU = Math.PI * 2;
/** A finger from a to b, `w` wide. */
const caps = ([x0, y0], [x1, y1], w, w1 = w) => { const a = Math.atan2(y1 - y0, x1 - x0), o = []; for (let i = 0; i <= 4; i++) { const t = a + Math.PI / 2 + (i / 4) * Math.PI; o.push([x0 + (Math.cos(t) * w) / 2, y0 + (Math.sin(t) * w) / 2]); } for (let i = 0; i <= 4; i++) { const t = a - Math.PI / 2 + (i / 4) * Math.PI; o.push([x1 + (Math.cos(t) * w1) / 2, y1 + (Math.sin(t) * w1) / 2]); } return o; };
const rond = (x, y, rx, ry, n = 9) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);
const PAUME = [[-4.6, 1], [-6.6, -4], [-6.4, -9.6], [-2, -11.4], [3, -11], [6, -8], [5.6, -3], [4.4, 1]];
const O = { noOff: 1, ja: 0.22 };

function pose(p, { paume = PAUME, doigts = [], dessus = [], traits = [], coeur = [0, -5.6, 5, 4.6] }) {
  const forme = (pts, z) => { p.poly(pts, C.ink, z, 3.1, O); p.poly(pts, C.skin, z + 0.002, 0, O); };
  forme(paume, 1); doigts.forEach((f, i) => forme(caps(...f), 1.01 + i * 0.005));
  if (coeur) p.poly(rond(...coeur), C.skin, 1.1, 0, O);
  dessus.forEach((f, i) => forme(caps(...f), 1.2 + i * 0.005)); traits.forEach((l) => p.line(l, 1.1, C.ink, 1.3, { ja: 0.2 }));
}
const REPLI = [[-4.6, -9.4], [-1.4, -10.4], [1.8, -10.4], [4.6, -9.2]]; // the knuckles of a closed hand, little finger to index
const plis = (l) => l.map(([x, y]) => [[x + 1.6, y - 0.6], [x + 1.5, y + 3.4]]);


// ---- two still drawings, for the idle of the pink suit
const FIXES = {
  tient0: { doigts: [], coeur: null, paume: rond(0, -5, 7, 6.4), traits: [[[-6.6, -7.4], [-1.4, -7.4]], [[-7, -4.4], [-1.4, -4.4]], [[-6.2, -1.6], [-1.6, -1.6]]], dessus: [[[4, -8.4], [-1.6, -10], 3.7]] },
  poing0: { doigts: REPLI.map(([x, y]) => [[x, y + 3], [x, y], 4]), traits: plis(REPLI.slice(0, 3)), dessus: [[[4.4, -3], [-2, -5.2], 3.8]] },
};

// ---- the gestures. A finger: [root, joint, tip, width, width of the tip]
const X = [-4.7, -1.6, 1.5, 4.5], R0 = [-7.6, -8.8, -8.8, -8], W = 4.1;
const plie = (i, h = 0) => [[X[i], R0[i]], [X[i] - 0.1, R0[i] - 2.8 + h], [X[i] + 0.3, R0[i] + 2.6], W]; // folded into the palm
const droit = (i, a, l = 10.5, c = 0) => { const s = Math.sin(a), k = Math.cos(a), b = a + c; return [[X[i], R0[i]], [X[i] + s * l * 0.52, R0[i] - k * l * 0.52], [X[i] + s * l * 0.52 + Math.sin(b) * l * 0.48, R0[i] - k * l * 0.52 - Math.cos(b) * l * 0.48], W, W - 0.3]; };
const barre = [[4.4, -2.8], [3.4, -6], [-1.8, -5.6], 4.1]; // the thumb across a fist
const PROFIL = [[-4.4, 1], [-5.6, -4], [-5.4, -9], [-3.4, -11], [-0.4, -10.6], [1.6, -7], [3.2, -3], [4, 1]]; // the palm from its side
export const GESTES = {
  poing: { f: [plie(0), plie(1), plie(2), plie(3), barre], pli: [0, 1, 2] },
  bas: { f: [droit(0, -0.1, 6, 0.3), droit(1, -0.04, 7.2, 0.2), droit(2, 0.03, 7.2, 0), droit(3, 0.1, 6.4, -0.3), [[4, -3], [6.6, -6.6], [6.8, -10.4], 3.9]] },
  ouvert: { f: [droit(0, -0.62, 9), droit(1, -0.24, 11.4), droit(2, 0.06, 12), droit(3, 0.36, 11), [[4, -3], [8.4, -5.6], [12, -9], 4.1]] },
  salut: { f: [droit(0, -0.16, 9), droit(1, -0.05, 11), droit(2, 0.03, 11.6), droit(3, 0.12, 10.6), [[4, -3], [7, -6.6], [7.4, -11], 4]] }, // flat, over the eyes
  v: { f: [plie(0), plie(1), droit(2, -0.3, 13), droit(3, 0.24, 13), [[4.4, -2.8], [2.6, -6.4], [-2.8, -7], 4.1]], pli: [0, 1] },
  rock: { f: [droit(0, -0.3, 11), plie(1), plie(2), droit(3, 0.2, 13), [[4.4, -2.8], [3.6, -6.4], [-0.8, -7.6], 4.1]], pli: [1] },
  pointe: { f: [plie(0), plie(1), plie(2), droit(3, 0.04, 14), [[4.4, -2.8], [3.2, -6], [-1.4, -6.6], 4.1]], pli: [0, 1] },
  // the snap in true profile, the thumb's side to us: the middle finger pressed on the thumb makes a beak; the same movement ends in `toi`
  claque: { p: PROFIL, f: [[[-3, -8.4], [0.8, -10.4], [3.2, -6.6], 3.8], [[-2.8, -9], [1.6, -11.4], [4.2, -7.8], 3.9], [[-2.2, -9], [3, -13.2], [9.4, -11.4], 4.2, 4], [[-3.3, -7.6], [-2.4, -14.4], [1.6, -18.6], 4.2, 3.9], [[0.8, -2.8], [6, -4], [9.8, -8], 4.4, 4.2]] },
  // you! the index at full length and a little thicker at its end, because it comes towards us; the thumb up, the three others simply folded
  toi: { f: [plie(0), plie(1), plie(2), [[4.5, -7.6], [4.7, -14.6], [4.8, -22], 4.4, 5], [[3.8, -3], [8.4, -5], [13, -6], 4.3, 4.1]], pli: [0, 1] },
  // thumb and index pinched: a pick, a stone, a string
  pince: { f: [plie(0, -0.6), plie(1, -1), [[1.5, -8.8], [1.4, -13], [3.4, -15.6], W], [[4.5, -8], [6.6, -12.6], [5, -17], W, 3.8], [[4.4, -3], [9.4, -8.6], [6.6, -15.6], 4.1, 3.8]], ordre: [0, 1, 2, 4, 3] },
  // a hollow palm, seen from its side: the thumb's side is up
  coupe: { p: PROFIL, f: [[[-3.2, -8.8], [-3, -13.6], [2, -18], 3.9], [[-3.1, -8.8], [-2.9, -13.6], [2.2, -17.8], 3.9], [[-3, -8.8], [-2.8, -13.6], [2.4, -17.6], 3.9], [[-2.4, -8.4], [-1.6, -12.4], [3.6, -14.8], 4], [[1, -2.6], [5.8, -4.2], [8, -7.6], 4]] },
  // on the edge of a thing held in front of him: we see the backs of the fingers, the thumb is on the other side
  tenue: { f: [droit(0, 0.02, 6.4, 0.2), droit(1, 0, 7.8, 0.14), droit(2, 0, 7.8, 0), droit(3, -0.02, 6.8, -0.14), [[2.6, -3], [3.2, -5], [3, -7], 3.6]], ordre: [4, 0, 1, 2, 3] },
  // a sheet of paper pinched at its side: the palm and the thumb behind it, the four fingers over it
  feuille: { f: [droit(0, 0.02, 6.4, 0.2), droit(1, 0, 7.8, 0.14), droit(2, 0, 7.8, 0), droit(3, -0.02, 6.8, -0.14), [[3, -3], [7, -7], [6.4, -12], 4]], ordre: [4, 0, 1, 2, 3], sur: [0, 1, 2, 3] },
  // round a handle that crosses the hand from side to side; the four fingers come over it
  prise: { p: rond(0, -6, 7, 6.2, 8), f: [0, 1, 2, 3].map((i) => [[X[i], -9.6], [X[i], -10], [X[i] + 0.2, -4.4], 3.9]).concat([[[4, -3], [5, -2.6], [2, -1.8], 3.9]]), sur: [0, 1, 2, 3], ordre: [4, 0, 1, 2, 3] },
  // on the neck of a guitar: the palm behind it, the fingers round it from below, their tips on the strings
  manche: { p: [[-4.4, 2], [-6.6, -2], [-6.6, -6], [-3, -8], [3, -8], [6.6, -6], [6, -2], [4.4, 2]], f: [[[-5.4, -4.6], [-6.8, -9.4], [-5.2, -13], 3.8], [[-1.8, -5], [-2.6, -11], [-1, -14.8], 3.9], [[1.8, -5], [1.6, -10], [2.8, -13.4], 3.9], [[5.2, -4.6], [6, -10.4], [6.2, -14.6], 3.9], [[2.6, -8], [4.6, -15], [2.8, -21], 4.4]], sur: [0, 1, 2, 3], ordre: [4, 0, 1, 2, 3] },
};
const num = (a, b, u) => a + (b - a) * u, pt = (a, b, u) => [num(a[0], b[0], u), num(a[1], b[1], u)];
/** `a>b:u`, or one name. What it shows once it has settled is `b`. */
export const vers = (a, b, u) => (a = ancre(a), b = ancre(b), a === b || u >= 0.98 ? b : u <= 0.02 ? a : `${a}>${b}:${(Math.round(u * 12) / 12).toFixed(2)}`);
const ancre = (n) => { const [a, r] = String(n).split('>'); if (!r) return a; const [b, u] = r.split(':'); return +u < 0.5 ? a : b; };
function geste(nom) {
  const [a, r] = nom.split('>'), A = GESTES[a] || GESTES.poing; if (!r) return A; const [b, q] = r.split(':'), u = +q, B = GESTES[b] || GESTES.poing, D = u < 0.5 ? A : B;
  return { p: (A.p || B.p) && (A.p || PAUME).map((v, i) => pt(v, (B.p || PAUME)[i], u)), f: A.f.map((f, i) => { const g = B.f[i]; return [pt(f[0], g[0], u), pt(f[1], g[1], u), pt(f[2], g[2], u), num(f[3], g[3], u), num(f[4] ?? f[3], g[4] ?? g[3], u)]; }), ordre: D.ordre, sur: D.sur };
}
/** Draw `nom` with its wrist at (x, y), its fingers along the angle `a` (0 = up), `k` times its size. `part` 1: what is behind a held thing, 2: the fingers over it. */
export function main(d, nom, x, y, a = 0, fx = 1, k = 1, part = 0) {
  const p = d.move(x, y, k, a, fx); if (FIXES[nom]) return part === 2 ? undefined : pose(p, FIXES[nom]);
  const m = geste(nom), ordre = m.ordre || [0, 1, 2, 3, 4], sur = m.sur || [], os = ([a0, b, c, w, w1 = w]) => [caps(a0, b, w, (w + w1) / 2), caps(b, c, (w + w1) / 2, w1)];
  const doigt = (i, z) => { const [A, B] = os(m.f[i]); p.poly(A, C.ink, z, 2.6, O); p.poly(B, C.ink, z, 2.6, O); p.poly(A, C.skin, z + 0.002, 0, O); p.poly(B, C.skin, z + 0.002, 0, O); };
  if (part !== 2) { const P = m.p || PAUME; p.poly(P, C.ink, 1, 3.1, O); p.poly(P, C.skin, 1.002, 0, O); }
  ordre.forEach((i, n) => { if (part === 1 ? sur.includes(i) : part === 2 ? !sur.includes(i) : 0) return; doigt(i, 1.01 + n * 0.006);
    // the root of a finger melts into the palm
    if (n === 3 && part !== 2 && !sur.length) p.poly(rond(-0.2, -4.8, 4.6, 4), C.skin, 1.031, 0, O); });
  for (const i of m.pli || []) { const [, b, c] = m.f[i]; p.line([[b[0] + 1.7, b[1] - 0.4], [c[0] + 1.5, c[1] - 1]], 0.9, C.ink, 1.05, { ja: 0.1 }); }
}
