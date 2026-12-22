// The ink, live: the character's own pen (rig/encre/, a verbatim copy) drawn on a canvas instead of written as SVG.
import { pen } from './encre/pen.mjs';

/** One unit of the figure is two units of the pen's output. */
export const K = 2;
const TRAIT = /<path d="([^"]*)" fill="([^"]*)"(?: opacity="([^"]*)")?\/>|<g clip-path="url\(#([^)]+)\)">|<\/g>/g;

/** Draw with the pen, keep the result: a list of paths to fill. Same seed, same calls, same drawing: a limb that moves keeps its wobble. */
export function encre(fn, seed = 1) {
  const d = pen({ seed, uid: 1 }); fn(d);
  const clips = {}; for (const m of d.ctx.defs.matchAll(/<clipPath id="([^"]+)"><path d="([^"]+)"/g)) clips[m[1]] = new Path2D(m[2]);
  const ops = [];
  for (const m of d.ctx.items.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((i) => i[2]).join('').matchAll(TRAIT))
    ops.push(m[1] ? { p: new Path2D(m[1]), f: m[2], o: m[3] ? +m[3] : 1 } : m[4] ? { c: clips[m[4]] } : { r: 1 });
  return ops;
}
/** Fill the paths; the context is in units of the figure. */
export function peint(c, ops) {
  c.save(); c.scale(1 / K, 1 / K);
  for (const o of ops) {
    if (o.p) { if (o.o !== 1) c.globalAlpha *= o.o; c.fillStyle = o.f; c.fill(o.p); if (o.o !== 1) c.globalAlpha /= o.o; }
    else if (o.c) { c.save(); c.clip(o.c); } else c.restore();
  }
  c.restore();
}
