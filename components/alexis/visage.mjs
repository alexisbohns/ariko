// What lives in the face: the eyes and the mouth. The eye is the approved one (head.mjs `oeil`), with a gaze and a lid added;
// everything else of the head stays the approved drawing (calques.json).
import { C } from './encre/pen.mjs';

/** The head's own frame, in units of the figure. */
export const TETE = { x: 0, y: -185.08, k: 0.8 };
/** gx, gy: the gaze (-1 to 1). `ouv` 1 open, 0 shut; above 1, wide open. */
function oeil(d, x, y, s, gx, gy, ouv) {
  const p = d.move(x, y, 1), w = s < 0 ? 5.2 : 5.8, o = s < 0 ? -1 : 1, G = { ja: 0.2 }, P = { noOff: 1, ja: 0.2 };
  if (ouv < 0.3) { // shut: the hood comes down on one soft line
    p.poly([[-o * w * 0.9, -4], [0, -4.8], [o * w, -4.2], [o * (w + 1.6), 0.6], [o * w * 0.4, 2.2], [-o * w * 0.7, 1.6]], C.skinD, 1, 0, { ...P, op: 0.5 });
    p.line([[-o * (w + 0.2), 0.8], [-o * w * 0.4, 2.3], [o * w * 0.5, 2.2], [o * (w + 0.9), 0.4]], 2.4, C.ink, 1.02, G); p.line([[o * (w - 0.6), 1.6], [o * (w + 1.8), 2.4]], 1.1, C.ink, 1.03, G); return;
  }
  const h = ouv > 1 ? 1 + (ouv - 1) * 1.4 : 1, bas = 3.4 * h, haut = -1.9 * h;
  const path = p.poly([[-w, 0.6], [-w * 0.6, haut], [w * 0.6, haut], [w, 0.7], [w * 0.55, bas], [-w * 0.5, bas]], '#ffffff', 1, 0, P), ix = -0.8 + gx * 2, iy = 0.4 + gy * 1.5, k = ouv > 1 ? 0.86 : 1;
  p.inside(path, 1.001, (q) => { q.dot(ix, iy - 0.2, 3.3 * k, 3.5 * k, C.eyeD, 0); q.dot(ix, iy + 0.1, 2.7 * k, 2.8 * k, C.eye, 1); q.dot(ix, iy, 1.4 * k, 1.5 * k, C.ink, 2); q.dot(ix + 1.3, iy - 0.9, 0.85, 0.85, '#fff', 3); });
  const f = ouv < 1 ? (1 - ouv) * 3.6 : (1 - h) * 2; // how far the lid is down
  p.poly([[-o * w * 0.9, -4.4], [0, -5.4], [o * w, -4.8], [o * (w + 2.2), -0.6], [o * (w + 0.8), 0.8], [o * w * 0.5, -1.9 + f], [-o * w * 0.5, -2.2 + f], [-o * (w + 0.2), 0.2]], ouv < 0.95 ? '#e9b896' : C.skinD, 1.01, 0, ouv < 0.95 ? P : { ...P, op: 0.6 });
  p.line([[-o * (w + 0.4), 0.2 + f * 0.3], [-o * w * 0.5, -1.9 + f], [o * w * 0.5, -1.6 + f], [o * (w + 0.7), 1]], 2.3, C.ink, 1.02, G);
  p.line([[-o * w * 0.4, -3.9], [o * w * 0.5, -3.9], [o * (w + 1.6), -0.6]], 1.1, C.ink, 1.03, G); p.line([[-w * 0.6, bas + 0.1], [0, bas + 0.6], [w * 0.6, bas + 0.1]], 1, C.skinD, 1.01, G);
}
const X = -6, Y = 21.5, F = { noOff: 1, ja: 0.3 }, l = (d, pts, w = 1.7) => d.line(pts.map(([a, b]) => [X + a, Y + b]), w, C.ink, 1.2, { ja: 0.3 }), aplat = (d, pts, c, z, w = 0) => d.poly(pts.map(([a, b]) => [X + a, Y + b]), c, z, w, F);
const levre = (d, y = 0) => aplat(d, [[-6.6, 0.4 + y], [0, 1 + y], [7, -0.4 + y], [3.4, 3.2 + y], [-0.4, 3.8 + y], [-3.8, 3 + y]], '#dd8e85', 1.1);
export const BOUCHES = {
  coin: (d) => { levre(d); l(d, [[-8, 0.8], [0, 0.6], [6, -0.6], [10, -3]]); },
  sourire: (d) => { levre(d, 0.6); l(d, [[-9.4, -1], [-3.6, 1.2], [3, 1.2], [10, -2]], 1.8); },
  rire: (d) => { aplat(d, [[-9, -2], [0, -1.4], [9.6, -3], [6, 3.8], [0, 5.6], [-5.6, 4]], '#8a2f3c', 1.2, 1.7); aplat(d, [[-7.4, -1.6], [0, -1], [7.8, -2.4], [5.8, 1], [0, 1.9], [-5.4, 1.2]], '#fff', 1.25); },
  oh: (d) => { aplat(d, [[-3.6, 0.6], [0, -1], [3.8, 0.4], [4, 4], [0.4, 6.4], [-3.4, 4.4]], '#8a2f3c', 1.2, 1.8); aplat(d, [[-2, 4], [0.4, 3], [2.6, 4], [0.4, 5.6]], '#c9695f', 1.25); },
  serre: (d) => { levre(d, 0.2); l(d, [[-6, 1.4], [-1, 0.6], [3, 1], [7, 0.4]]); },
  siffle: (d) => { aplat(d, [[-2.4, 1], [0, 0], [2.4, 1], [2, 3.4], [-1.8, 3.4]], '#8a2f3c', 1.2, 1.7); },
};
export const visage = (o, bouche) => (d0) => { const d = d0.move(TETE.x, TETE.y, TETE.k); oeil(d, -17.4, -1.2, -1, o.x, o.y, o.d); oeil(d, 4.7, -1.2, 1, o.x, o.y, o.g); BOUCHES[bouche](d); };
