// The house line for a human: thin helpers over the game's own ink (packages/doodle/src/core.js).
import { newCtx, drawShape, finish, fitBox } from './engine.mjs';
let UID = 700000;
/** Drawn at twice the size: the curves get more points and the line stays the house's. */
export const K = 2;
export const C = {
  skin: '#f5cdb0', skinD: '#e0a585', blush: '#ec8f80', hair: '#74402a', hairL: '#a35e3e', hairD: '#482118', beard: '#50311f', beardL: '#7d5236', brow: '#351f15', eye: '#58a2d3', eyeD: '#2d6d9d',
  gold: '#e7b23a', goldD: '#a8741a', silver: '#d5dbe1', silverD: '#8d98a4', ink: '#1f1c24', white: '#fffdf6', lip: '#c9695f',
};
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1];
/** A pen: every shape in the frame T, at layer z. */
export function pen({ seed = 7, amp = 0.75, miss = 1.5, wMul = 1.12, uid = ++UID } = {}) {
  const ctx = newCtx(0, { seed, amp, miss, wMul, bb: 1, uid });
  const at = (T) => {
    // ctx.warp: a remap of the finished points (the body's height), undone back into this frame so widths stay
    const W = ([x, y]) => { const X = T[0] * x + T[2] * y + T[4], [U, V] = ctx.warp(X, T[1] * x + T[3] * y + T[5]), u = U - T[4], v = V - T[5], e = T[0] * T[3] - T[1] * T[2]; return [(T[3] * u - T[2] * v) / e, (T[0] * v - T[1] * u) / e]; };
    const D = (sh, z) => { if (ctx.warp) { if (sh.pts) sh = { ...sh, pts: sh.pts.map(W) }; else { const [x, y] = W([sh.x, sh.y]); sh = { ...sh, x, y }; } } return drawShape(ctx, sh, T, z); };
    const d = {
      T, ctx,
      poly: (pts, fill, z, w = 2.4, o = {}) => D({ k: 'poly', pts, fill, w, ...o }, z),
      sharp: (pts, fill, z, w = 2.4, o = {}) => D({ k: 'poly', sharp: true, pts, fill, w, ...o }, z),
      line: (pts, w, lc, z, o = {}) => D({ k: 'line', pts, w, lc, ja: 0.7, ...o }, z),
      dot: (x, y, rx, ry, fill, z, w = 0, o = {}) => D({ k: 'blob', x, y, rx, ry, fill, w, noOff: 1, lump: 0.02, n: 12, ja: 0.3, ...o }, z),
      /** Paint `fn` cut to a path drawn before. */
      inside(path, z, fn) {
        const saved = ctx.items; ctx.items = []; fn(d); const inner = ctx.items.sort(cmp).map((x) => x[2]).join(''); ctx.items = saved;
        const id = `p${ctx.uid}_${ctx.cid++}`; ctx.defs += `<clipPath id="${id}"><path d="${path}"/></clipPath>`;
        ctx.items.push([z + ctx.zo, ctx.seq++, `<g clip-path="url(#${id})">${inner}</g>`]);
      },
      /** A filled piece, what is painted on it, then its ink edge on top. */
      piece(pts, fill, z, { w = 2.6, sharp = true, paint, cale = 0 } = {}) {
        const path = D({ k: 'poly', sharp, pts, fill, w: 0, noOff: cale, ...(cale && { ja: 0.3 }) }, z); // cale: the colour sits exactly in its line
        if (paint) d.inside(path, z + 0.001, paint);
        if (w) D({ k: 'poly', sharp, pts, fill: 'none', w, ...(cale && { ja: 0.3 }) }, z + 0.002);
        return path;
      },
      move: (x, y, s = 1, r = 0, fx = 1) => { const c = Math.cos(r) * s, n = Math.sin(r) * s, M = [c * fx, n * fx, -n, c, x, y];
        return at([T[0] * M[0] + T[2] * M[1], T[1] * M[0] + T[3] * M[1], T[0] * M[2] + T[2] * M[3], T[1] * M[2] + T[3] * M[3], T[0] * M[4] + T[2] * M[5] + T[4], T[1] * M[4] + T[3] * M[5] + T[5]]); },
    };
    return d;
  };
  const p = at([K, 0, 0, K, 0, 0]);
  p.done = (pad = 6) => ({ svg: finish(ctx), vb: fitBox(ctx, pad) });
  return p;
}
/** Hair: a mass whose strands all run from `crown` to its own tips, so it reads as locks and not as a cap. */
export function cheveux(d, pts, crown, z, { w = 2.6, fill = C.hair, bend = 5, wisps = 0, seed = 3, from = 0.3 } = {}) {
  const r = rnd(seed), n = pts.length;
  const lock = (v, a, b, k) => { const P = (u, h) => { const x = crown[0] + (v[0] - crown[0]) * u, y = crown[1] + (v[1] - crown[1]) * u, l = Math.hypot(v[0] - crown[0], v[1] - crown[1]) || 1; return [x - ((v[1] - crown[1]) / l) * h, y + ((v[0] - crown[0]) / l) * h]; }; return [P(a, 0), P((a + b) / 2, k), P(b, 0)]; };
  const path = d.poly(pts, fill, z, 0, { noOff: 1, ja: 0.35 });
  d.inside(path, z + 0.001, (q) => pts.forEach((v, i) => {
    const m = [(v[0] + pts[(i + 1) % n][0]) / 2, (v[1] + pts[(i + 1) % n][1]) / 2], k = (r() - 0.35) * bend * 2;
    q.line(lock(v, from + r() * 0.15, 0.98, k), 1.9 + r() * 1.5, C.hairL, 1, { op: 0.75 }); q.line(lock(m, from + 0.1 + r() * 0.25, 0.97, k), 1.3 + r() * 0.8, C.hairD, 2);
  }));
  d.poly(pts, 'none', z + 0.002, w, { ja: 0.35 });
  for (let i = 0; i < wisps; i++) { const v = pts[Math.floor(r() * n)], l = Math.hypot(v[0] - crown[0], v[1] - crown[1]) || 1; if (v[1] < -34) d.line(lock(v, 1 - 6 / l, 1 + (4 + r() * 3) / l, 2), 1.2, C.hairD, z - 0.01); }
}
export function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** One wavy lock: a ribbon along `pts`, swinging `amp` from side to side, thin at the root and curled to a point. */
export function boucle(d, pts, w, z, { amp = 2, tours = 1.5, ph = 0, fill = C.hair, bord = 2, base = 0.55 } = {}) {
  const N = 26, at = (u) => { const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, p = (k) => pts[Math.max(0, Math.min(n, k))], [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t)); };
  const nor = (u) => { const a = at(Math.max(0, u - 0.03)), b = at(Math.min(1, u + 0.03)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const axe = (u, k = 0) => { const c = at(u), n = nor(u), o = amp * Math.min(1, u * 2.5) * Math.sin(ph + u * tours * 6.283) + k; return [c[0] + n[0] * o, c[1] + n[1] * o]; };
  const ep = (u) => (w / 2) * (u < 0.35 ? base + (1 - base) * (u / 0.35) : Math.pow(1 - (u - 0.35) / 0.65, 0.5));
  const L = [], R = []; for (let i = 0; i <= N; i++) { const u = i / N; L.push(axe(u, ep(u))); if (i < N) R.push(axe(u, -ep(u))); }
  const o = [...L, ...R.reverse()], path = d.poly(o, fill, z, 0, { noOff: 1, ja: 0.2 });
  const brin = (k, a, b) => Array.from({ length: 15 }, (_, i) => { const u = a + ((b - a) * i) / 14; return axe(u, k * ep(u)); });
  d.inside(path, z + 0.001, (q) => { q.line(brin(0.45, 0.04, 0.8), w * 0.2, C.hairL, 1, { ja: 0.2 }); q.line(brin(-0.5, 0.1, 0.9), w * 0.15, C.hairD, 2, { ja: 0.2 }); q.line(brin(0, 0.3, 0.95), w * 0.08, C.hairD, 2, { ja: 0.2 }); });
  if (bord) d.poly(o, 'none', z + 0.002, bord, { ja: 0.2 });
}
