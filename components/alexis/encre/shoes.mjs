// Shoes, seen from the side; both toes point where he looks.
import { C } from './pen.mjs';

/** Side-on; both toes point where he looks, the near foot a little lower. */
function chaussure(d, s, { c = '#efe5cf', c2 = c, semelle = '#fffaf0', lacet = '#fff', deco, haut = 0, gros = 1, talon = 1, z = 3.2, cale = 0 }) {
  const p = d.move(s < 0 ? -16 : 13.6, s < 0 ? -1.6 : 1.4, 1.14, 0, -1); if (s > 0) z += 0.1;
  const path = p.poly([[-8.5, -14 - haut], [5, -14.5 - haut], [7, -11.6], [13, -8.8], [19, -6.4], [20.6, -1.6], [-9.6, -1.6], [-10, -8]], c, z, 0, cale ? { noOff: 1 } : {});
  p.inside(path, z + 0.001, (q) => { q.poly([[11.5, -12], [22, -9], [23, 0], [12.5, 0], [10.6, -5]], c2, 0, 1.2, { noOff: 1 }); if (talon) q.poly([[-13, -20], [-5.6, -13], [-5, 0], [-13, 0]], c2, 0, 1.2, { noOff: 1 }); deco && deco(q); });
  p.poly([[-8.5, -14 - haut], [5, -14.5 - haut], [7, -11.6], [13, -8.8], [19, -6.4], [20.6, -1.6], [-9.6, -1.6], [-10, -8]], 'none', z + 0.01, 2.4);
  if (lacet) for (let i = 0; i < 3; i++) p.line([[5.2 + i * 2.7, -13 + i * 1.7], [8.6 + i * 2.7, -9.4 + i * 1.5]], 1.7, lacet, z + 0.02);
  p.poly([[-10.6 - gros * 0.8, -3.4 - gros], [0, -2.6 - gros * 0.6], [20.6, -3.4 - gros * 0.6], [22.4, -1], [20.6, 1.6], [-10.4, 1.6], [-12 - gros * 0.6, -0.6]], semelle, z + 0.03, 2.1, { noOff: 1 });
}
const N = (c) => (q) => { const l = [[6.6, -2.6], [4.8, -10.4], [0.4, -3.4], [-1.6, -10.8]]; q.line(l, 4.4, C.ink, 1); q.line(l, 2.9, c, 2); };
/** Two white hooks head to tail, after the owner's photo: one runs along the sole then rises, the other runs to the heel then drops. */
const CROCHETS = (q) => { const o = { noOff: 1, ja: 0.12 }, avant = [[11.6, -6.9], [5.4, -7], [6.8, -10.7], [4.2, -11.2], [2.3, -7], [2.1, -2.4], [10.8, -2.4]], arriere = [[1.6, -10.6], [-8.4, -11], [-5, -7.7], [-1.9, -7.5], [-2.1, -2.4], [0.7, -2.4], [0.3, -7.4]];
  for (const f of [avant, arriere]) q.sharp(f, '#fffdf6', 2, 0, o); };
const BANDES = (c) => (q) => [0, 3.7, 7.4].forEach((x) => q.line([[x - 2.6, -3], [x + 1.6, -12]], 2, c, 1, { ja: 0.3 }));
const chausses = (d, o) => { chaussure(d, -1, o); chaussure(d, 1, o); };
/** Black lace-up boots: a round toe, a shaft with eyelets, a yellow welt stitch, a thick grooved sole. */
function bottine(d, s, z = 3.2) {
  const p = d.move(s < 0 ? -16 : 13.6, s < 0 ? -1.6 : 1.4, 1.14, 0, -1), c = '#2b2931', o = { ja: 0.15 }; if (s > 0) z += 0.1;
  const F = [[-8.6, -26], [4.4, -26.4], [5, -18.6], [7, -14], [11.6, -12.2], [16.6, -11.8], [20.2, -9.6], [21.4, -6.4], [20.4, -4], [-9.2, -4], [-9.8, -10], [-8.4, -17]];
  p.piece(F, c, z, { sharp: false, cale: 1, w: 2.4, paint: (q) => {
    q.line([[12.6, -9.8], [16.4, -9], [18.6, -7]], 1.7, '#8b8996', 1, o); q.line([[-6.4, -20], [-7.2, -13], [-6.8, -8]], 1.3, '#5c5a66', 1, o);
    q.line([[10.4, -12.6], [8.4, -9], [9.6, -4]], 0.8, '#6d6a78', 1, o); q.line([[0.4, -26], [0.8, -16], [3.6, -10], [8.6, -8.6]], 0.8, '#6d6a78', 1, o); } });
  for (const [x, y] of [[1.9, -20.4], [2.2, -17.4], [3.4, -14.4], [5.6, -12]]) { p.line([[x, y], [x + 3, y - 1.1]], 1.25, '#a9a6b3', z + 0.02, o); p.dot(x, y, 0.75, 0.75, '#d9d6e0', z + 0.03); }
  // the sole: a heel block, a slight arch, grooves on the edge; the yellow stitch runs all along the welt
  p.sharp([[-10.6, -4.6], [21.6, -4.6], [22.4, -2.4], [21, 1.8], [2.4, 1.8], [0.6, 0.6], [-1.6, 0.6], [-2.6, 1.8], [-10.8, 1.8]], '#3b3842', z + 0.03, 2, { noOff: 1, ja: 0.2 });
  for (let x = -8.6; x < 21; x += 2.5) p.line([[x, -0.9], [x, 0.7]], 0.75, '#6d6a78', z + 0.04, { ja: 0.1 });
  for (let x = -9.6; x < 20.6; x += 2.3) p.line([[x, -3.3], [x + 1.4, -3.3]], 1.15, '#f0c63f', z + 0.05, { ja: 0.05 });
}
const NB = { c: '#efe3c8', c2: '#f8f1e0', deco: N('#fffdf6'), gros: 2.6, semelle: '#fffaf0' };

export { BANDES, CROCHETS, N, NB, bottine, chausses, chaussure };
