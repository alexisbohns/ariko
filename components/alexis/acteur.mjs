// An Alexis that lives: one canvas, the approved drawing in layers, arms, hands, eyes and props inked live.
//
//   const a = new Acteur(role, { calques, image });      // a role: roles/*.mjs
//   a.monte(canvas, { taille: 300 })                     // CSS px for the 240 units of a standing figure
//   a.joue()                                             // the little scene; resolves when it is over
//   a.regarde([x, y]) / a.regarde(null)                  // look at a point of the page, whatever he is doing
//
// A POSE is a plain object of numbers and names, so that a role is data: see `REPOS`.
import { encre, peint } from './encre.mjs';
import { bras, plie } from './membres.mjs';
import { main, vers } from './mains.mjs';
import { TETE, visage } from './visage.mjs';

const { sin, cos, PI, min, max, abs, hypot, floor } = Math;
/** Where the arms leave the body, and where it turns. Units of the figure: x = 0 the middle, y = 0 the ground, up negative. */
export const CORPS = { epauleD: [-24, -132.5], epauleG: [24, -132.5], hanche: [0, -72], cou: [3, -152], os: [25, 25] };
export const REPOS = {
  x: 0, y: 0, pench: 0, // the whole figure, and the lean from the hips
  t: { r: 0, x: 0, y: 0 }, // the head: tilt, shift
  o: { x: 0, y: 0, d: 1, g: 1 }, // the eyes: gaze, right and left lids
  s: 0, // the brows
  b: 'coin', // the mouth
  // The hands, from the body: position; gesture `m`; bend of the wrist `f` from the forearm (or `a`, a fixed angle); side of the elbow `p`;
  // `ep` how high the shoulder; `l1`, `l2` the bones (shorter when they come towards us); `axe` the direction of a handle held in the fist;
  // `v` 1: the arm passes before the head; `dos` 1: it passes behind what he holds, only the fingers come over.
  D: { x: -34, y: -85, m: 'bas', a: null, f: 0, p: 1, k: 1, v: 0, dos: 0, ep: 0, sens: 0, l1: 25, l2: 25, axe: null }, G: { x: 34, y: -85, m: 'bas', a: null, f: 0, p: -1, k: 1, v: 0, dos: 0, ep: 0, sens: 0, l1: 25, l2: 25, axe: null },
  p: {}, // the props' own numbers
};
const clone = (v) => (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])) : v);
export const pose = (base, over) => { const o = clone(base); (function pose1(a, b) { for (const k in b) if (b[k] && typeof b[k] === 'object' && a[k]) pose1(a[k], b[k]); else a[k] = b[k]; })(o, over); return o; };

// ---- scenes: keys `{ t, ...part of a pose, e }`. A field holds its value until the key before the one that changes it; `null` gives it back to the idle.
const EASE = { doux: (u) => u * u * (3 - 2 * u), in: (u) => u * u * u, vif: (u) => u ** 1.7, out: (u) => 1 - (1 - u) ** 3, lin: (u) => u, back: (u) => { const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; }, sec: (u) => (u < 1 ? 0 : 1) };
const plat = (o, pre = '', out = {}) => { for (const k in o) { if (!pre && (k === 't0' || k === 'e' || k === 'fais')) continue; if (o[k] && typeof o[k] === 'object') plat(o[k], pre + k + '.', out); else out[pre + k] = o[k]; } return out; };
export function scene(cles) {
  const T = cles.map((k) => k.t0), pistes = {};
  cles.forEach((k, i) => { for (const [c, v] of Object.entries(plat(k))) (pistes[c] ||= []).push([i, v, EASE[k.e || 'doux']]); });
  const lire = (o, c) => c.split('.').reduce((a, k) => a?.[k], o), ecrire = (o, c, v) => { const l = c.split('.'), f = l.pop(); l.reduce((a, k) => a[k], o)[f] = v; };
  // a hand does not cross the body in a straight line: it turns round its shoulder, near or far as the elbow folds
  const arcs = ['D', 'G'].map((n) => { const cl = [...new Set([...(pistes[n + '.x'] || []), ...(pistes[n + '.y'] || [])].map((k) => k[0]))].sort((a, b) => a - b), de = (c, i) => pistes[n + c]?.find((k) => k[0] === i); if (!cl.length) return null; const o = { n, cles: cl.map((i) => [i, de('.x', i)?.[1], de('.y', i)?.[1], (de('.x', i) || de('.y', i))[2]]) }; delete pistes[n + '.x']; delete pistes[n + '.y']; return o; }).filter(Boolean);
  const part = (i, t) => { const a = i ? T[i - 1] : 0, b = T[i]; return t < a ? -1 : b > a ? min(1, (t - a) / (b - a)) : 1; };
  return {
    duree: T[T.length - 1], effets: cles.filter((k) => k.fais).map((k) => [k.t0, k.fais]),
    applique(p, t) {
      for (const c in pistes) {
        const libre = lire(p, c), val = (v) => (v == null ? libre : v); let v = libre;
        for (const [i, cible, e] of pistes[c]) { const u = part(i, t); if (u < 0) break; const w = val(cible); v = typeof w === 'number' && typeof v === 'number' ? v + (w - v) * e(u) : c.endsWith('.m') ? vers(v, w, max(0, min(1, e(u)))) : u >= 0.5 ? w : v; }
        ecrire(p, c, v);
      }
      for (const { n, cles: L } of arcs) {
        const q = p[n], E = n === 'D' ? CORPS.epauleD : CORPS.epauleG, l0 = [q.x, q.y]; let v = l0, but = l0;
        for (const [i, x, y, e] of L) { const u = part(i, t); if (u < 0) break; but = [x === null ? l0[0] : x ?? but[0], y === null ? l0[1] : y ?? but[1]]; const k = e(u), a = [v[0] - E[0], v[1] - E[1]], b = [but[0] - E[0], but[1] - E[1]], ra = hypot(...a), rb = hypot(...b), wa = Math.atan2(a[1], a[0]); let dw = Math.atan2(b[1], b[0]) - wa; while (dw > PI) dw -= 2 * PI; while (dw < -PI) dw += 2 * PI; const r = ra + (rb - ra) * k, w = wa + dw * k; v = [E[0] + r * cos(w), E[1] + r * sin(w)]; }
        q.x = v[0]; q.y = v[1];
      }
      return p;
    },
  };
}

const REDUIT = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
/** One clock for everyone: 24 drawings a second, only for those on screen. */
const VIVANTS = new Set(); let dernier = 0, tourne = 0;
const tic = (ms) => { tourne = requestAnimationFrame(tic); if (ms - dernier < 40) return; dernier = ms; for (const a of VIVANTS) if (a.visible) a.image(ms / 1000); };

export class Acteur {
  constructor(role, { calques, image }) {
    this.role = role; this.c = calques[role.tenue]; this.img = image; this.vu = {}; this.cache = new Map(); this.phase = (role.graine || 1) * 1.7;
    this.boite = role.boite || [-95, -262, 95, 12]; this.scene = null; this.cligne = 0; this.prochain = 1 + this.phase % 2; this.vise = null; this.regard = [0, 0, 0]; this.particules = []; this.visible = true;
  }
  monte(canvas, { taille = 300, dpr = min(2, globalThis.devicePixelRatio || 1) } = {}) {
    this.el = canvas; this.g = canvas.getContext('2d'); this.dpr = dpr; this.taille(taille);
    VIVANTS.add(this); if (!tourne) tourne = requestAnimationFrame(tic);
    this.oeil = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }); this.oeil.observe(canvas); return this;
  }
  taille(px) { const [a, b, c, d] = this.boite, s = px / 240; this.s = s; const w = (c - a) * s, h = (d - b) * s; Object.assign(this.el.style, { width: w + 'px', height: h + 'px' }); this.el.width = Math.round(w * this.dpr); this.el.height = Math.round(h * this.dpr); this.image(performance.now() / 1000, true); }
  demonte() { VIVANTS.delete(this); this.oeil?.disconnect(); if (!VIVANTS.size) { cancelAnimationFrame(tourne); tourne = 0; } }

  joue(nom = 'joue') {
    if (this.scene) return this.scene.fin;
    const s = scene(this.role[nom]); let dit; const fin = new Promise((r) => (dit = r));
    this.scene = { s, t0: null, faits: 0, fin, dit }; this.el?.dispatchEvent(new CustomEvent('alexis:debut', { bubbles: true, detail: { role: this.role.id } })); return fin;
  }
  regarde(p) { this.vise = p; }
  /** A small thing thrown in the air: `dessin(g, u)` in units around its place, u from 0 to 1. */
  lance(o) { this.particules.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, r: 0, vr: 0, vie: 1, k: 1, ...o, ne: this.t }); }
  evenement(nom, detail = {}) { this.el?.dispatchEvent(new CustomEvent('alexis:' + nom, { bubbles: true, detail: { role: this.role.id, acteur: this, ...detail } })); }
  /** A point of the figure, in CSS px of the canvas. */
  enPx([x, y]) { const w = this.role.couche; if (w) { const [X, Y] = [x, y], P = this.role.pose; x = X * cos(w) - Y * sin(w) + (P.x || 0); y = X * sin(w) + Y * cos(w) + (P.y || 0); } return [(x - this.boite[0]) * this.s, (y - this.boite[1]) * this.s]; }

  poseA(t) {
    const r = this.role, p = pose(REPOS, r.pose || {}), calme = REDUIT && REDUIT.matches;
    if (!calme) r.vit?.(p, t + this.phase, this);
    if (this.vise && !this.scene) { p.o.d = max(p.o.d, 1); p.o.g = max(p.o.g, 1); }
    // blinking: a short one, now and then a double
    if (t > this.prochain) { this.cligne = t; this.prochain = t + (sin(t * 91) > 0.6 ? 0.32 : 2.2 + 2.6 * abs(sin(t * 37))); }
    const dc = t - this.cligne; if (dc < 0.16 && !calme) { const k = dc < 0.04 ? 0.4 : dc < 0.11 ? 0 : 0.5; p.o.d = min(p.o.d, k); p.o.g = min(p.o.g, k); }
    if (this.scene) {
      const S = this.scene; if (S.t0 == null) S.t0 = t; const u = t - S.t0;
      if (calme) { S.s.applique(p, S.s.duree * 0.5); if (!S.faits) { S.faits = 1; S.s.effets.forEach(([, f]) => f(this)); } } else { S.s.applique(p, u); while (S.faits < S.s.effets.length && S.s.effets[S.faits][0] <= u) S.s.effets[S.faits++][1](this); }
      if (u >= S.s.duree) { this.scene = null; S.dit(); this.evenement('fin'); }
    }
    // looking somewhere: eased in and out, over whatever the pose says
    const R = this.regard; let vx = R[0], vy = R[1], v = 0;
    if (this.vise && !(this.scene && this.role.sourd)) { const b = this.el.getBoundingClientRect(), [hx, hy] = this.enPx([-6, -188 + (p.y || 0)]), dx = this.vise[0] - b.left - hx, dy = this.vise[1] - b.top - hy, l = hypot(dx, dy) || 1; vx = dx / l; vy = dy / l; v = 1; const w = this.role.couche; if (w) [vx, vy] = [vx * cos(w) + vy * sin(w), -vx * sin(w) + vy * cos(w)]; }
    R[0] += (vx - R[0]) * 0.3; R[1] += (vy - R[1]) * 0.3; R[2] += (v - R[2]) * 0.22;
    if (R[2] > 0.01) { const k = R[2]; p.o.x += (R[0] * 1.1 - p.o.x) * k; p.o.y += (R[1] * 1.2 - p.o.y) * k; p.t.r += ((R[0] < 0 ? -R[1] * 0.3 : R[1] * 0.16) - p.t.r) * k * 0.9; }
    r.lie?.(p); this.articule(p, -1, p.D); this.articule(p, 1, p.G); this.P = p; return p;
  }
  /** A point of a hand as the figure stands now, `[across, along the fingers]`; what flies off starts from there. */
  bout(n, [x, y] = [0, 15]) { const p = this.P, b = p[n], k = (b.k || 1) * 1.12, [X, Y] = [b.x + (cos(b.a) * x * b.fx + sin(b.a) * y) * k, b.y + (sin(b.a) * x * b.fx - cos(b.a) * y) * k], [hx, hy] = CORPS.hanche, c = cos(p.pench), s = sin(p.pench); return [hx + (X - hx) * c - (Y - hy) * s, hy + (X - hx) * s + (Y - hy) * c]; }
  /** Shoulder, elbow, wrist: no bone ever stretches, no wrist breaks. Leaves `E`, `C` (elbow) and the true angle of the hand on the arm. */
  articule(p, cote, b) {
    if (b.u > 0 && b.vers) { // half way between two poses: the hand and the elbow each go straight from one to the other
      const B = { ...b, u: 0, ...b.vers }, A = { ...b, u: 0 }, u = b.u, m = (x, y) => x + (y - x) * u, k = cote < 0 ? 'fxD' : 'fxG', f = this[k]; this.articule(p, cote, A); this[k] = f; this.articule(p, cote, B);
      Object.assign(b, u < 0.5 ? A : B, { x: m(A.x, B.x), y: m(A.y, B.y), a: m(A.a, B.a), av: m(A.av, B.av), E: [m(A.E[0], B.E[0]), m(A.E[1], B.E[1])], C: [m(A.C[0], B.C[0]), m(A.C[1], B.C[1])] }); return;
    }
    const E0 = cote < 0 ? CORPS.epauleD : CORPS.epauleG, haut = max(0, min(1, (-118 - b.y) / 50)), E = [E0[0] + (b.ex || 0) - cote * haut * 1.5, E0[1] + (b.ey || 0) - b.ep - haut * 3.5], dx = b.x - E[0], dy = b.y - E[1], D = hypot(dx, dy) || 0.01, L = (b.l1 + b.l2) * 0.985;
    if (D > L) { b.x = E[0] + (dx * L) / D; b.y = E[1] + (dy * L) / D; }
    b.E = E; b.C = plie(E, [b.x, b.y], b.l1, b.l2, b.p); b.av = Math.atan2(b.y - b.C[1], b.x - b.C[0]) + PI / 2; const libre = b.av + max(-0.95, min(0.95, b.f)); b.rel = b.a == null || b.lib > 0.5;
    if (b.a == null) b.a = libre; else if (b.lib) { let e = libre - b.a; while (e > PI) e -= 2 * PI; while (e < -PI) e += 2 * PI; b.a += e * b.lib; }
    // a hand that turns over shows its edge on the way: the thumb never jumps from one side to the other
    const but = b.fx ?? (b.sens ? Math.sign(b.sens) : cos(b.a) > 0 ? -cote : cote), k = cote < 0 ? 'fxD' : 'fxG'; this[k] = this[k] == null || b.fx != null ? but : this[k] + (but - this[k]) * (b.sens ? 0.62 : 0.34); b.fx = abs(this[k]) < 0.4 ? (this[k] < 0 ? -0.4 : 0.4) : this[k];
  }

  /** The ops of a live drawing, redrawn only when `cle` changes. */
  vif(nom, cle, fn, graine) { const v = this.cache.get(nom); if (v && v.cle === cle) return v.ops; const ops = encre(fn, graine); this.cache.set(nom, { cle, ops }); return ops; }
  calque(g, nom, bouge) {
    const c = this.c.parts[nom]; if (!c) return; const [x, y, w, h, ox, oy] = c, px = this.c.px;
    if (!bouge) { g.drawImage(this.img, x, y, w, h, ox, oy, w / px, h / px); return; }
    // hair: cut in strips, each one a little further than the one above
    const n = Math.ceil(h / px / 2.2), dh = h / n; for (let i = 0; i < n; i++) { const u = i / n; g.drawImage(this.img, x, y + i * dh, w, min(dh + 0.8, h - i * dh), ox + bouge(u), oy + (i * dh) / px, w / px, min(dh + 0.8, h - i * dh) / px); }
  }

  image(t, force) {
    if (!this.g || !this.img) return;
    this.t = t; const r = this.role, g = this.g, S = this.s * this.dpr, p = this.poseA(t), T = t + this.phase, calme = REDUIT && REDUIT.matches;
    if (calme && !force && !this.scene && this.pret && !this.particules.length && !this.vise && this.regard[2] < 0.01) return; this.pret = 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.el.width, this.el.height); g.setTransform(S, 0, 0, S, -this.boite[0] * S, -this.boite[1] * S);
    if (r.ombre !== 0) { g.fillStyle = 'rgba(43,74,48,.26)'; g.beginPath(); g.ellipse((r.ombre?.[0] ?? -2) + p.x, r.ombre?.[1] ?? 1, r.ombre?.[2] ?? 46, r.ombre?.[3] ?? 6.4, 0, 0, 7); g.fill(); }
    g.translate(p.x, p.y); if (r.couche) g.rotate(r.couche);
    const souffle = calme ? 0 : sin(T * 1.9), [hx, hy] = CORPS.hanche, objets = (r.objets || []);
    const obj = (z) => { for (const o of objets) if (o.z === z) this.objet(g, o, p, T); };
    // the wind: a slow breath of air, and a gust from time to time
    const rafale = calme ? 0 : max(0, sin(T * 0.43 + 1)) ** 6 * 1.6, vent = (u, ph, k) => (calme ? 0 : (sin(T * 1.7 - u * 2.6 + ph) * (0.7 + rafale) + rafale * 1.5) * k * u ** 1.5) + (this.elan || 0) * u ** 1.4 * 3 + (r.tombe || 0) * u ** 1.3;
    const corps = () => { g.translate(hx, hy); g.rotate(p.pench); g.scale(1 + souffle * 0.004, 1 + souffle * 0.0085); g.translate(-hx, -hy); };
    const tete = () => { const [cx, cy] = CORPS.cou; g.translate(cx + p.t.x, cy + p.t.y + souffle * 0.35); g.rotate(p.t.r); g.translate(-cx, -cy); };
    const vr = p.t.r + p.t.x * 0.02; this.elan = max(-3, min(3, ((this.elan || 0) + (-(vr - (this.vr ?? vr)) * 26)) * 0.82)); this.vr = vr; // the hair follows late

    obj('fond');
    g.save(); corps();
    g.save(); tete(); this.calque(g, 'nuque', r.tombe ? (u) => vent(u, 0.5, 1) : null); g.restore();
    this.calque(g, 'pan'); obj('dos'); g.restore();
    if (r.jambes) peint(g, this.vif('jambes', r.cleJambes ? r.cleJambes(p, T) : '', (d) => r.jambes(d, p, T), 31)); else this.calque(g, 'jambes');
    obj('jambes');
    g.save(); corps(); this.calque(g, 'torse'); if (r.jambesDevant) peint(g, this.vif('jambesDevant', r.cleJambes ? r.cleJambes(p, T) : '', (d) => r.jambesDevant(d, p, T), 33));
    const B = r.bras, un = (cote, b, nom, part = 0) => {
      const q = (n) => Math.round(n * 5) / 5, E = b.E.map(q), c = b.C.map(q), h = [q(b.x), q(b.y)], a = b.a, fx = Math.round(b.fx * 8) / 8, K = (b.k || 1) * 1.12;
      const cle = [h, c, b.m, a.toFixed(2), fx, K.toFixed(2), E, b.axe?.toFixed?.(2)].join();
      // a fist round a handle turns with the handle, about its own middle
      const [mx, my, ma] = b.axe == null ? [h[0], h[1], a] : [h[0] + sin(a) * 5 * K - sin(b.axe) * 6 * K, h[1] - cos(a) * 5 * K + cos(b.axe) * 6 * K, b.axe];
      const paume = (n) => { if (b.m !== 'rien') peint(g, this.vif(nom + 'm' + n, cle, (d) => main(d, b.m, mx, my, ma, fx, K, n), 40 + cote)); };
      if (part === 2) return paume(2);
      // the hand goes under the cuff, unless it turns away from the forearm: then it comes over it
      let e = a - b.av; while (e > PI) e -= 2 * PI; while (e < -PI) e += 2 * PI; const dessus = b.axe != null || (abs(e) > 0.6 && !b.rel), tenu = objets.some((o) => o.z === nom + ':prise');
      const mainS = () => { paume(part || (tenu ? 1 : 0)); if (tenu && !part) { obj(nom + ':prise'); paume(2); } obj(nom + ':main'); };
      if (!dessus) mainS(); peint(g, this.vif(nom, cle, (d) => bras(d, [E, c, h], cote, B), 50 + cote)); if (dessus) mainS();
    };
    const ordre = r.ordre || ['D', 'G'], C = (n) => (n === 'D' ? -1 : 1);
    for (const n of ordre) if (p[n].dos) un(C(n), p[n], n, 1); obj('torse'); for (const n of ordre) if (p[n].dos) un(C(n), p[n], n, 2);
    for (const n of ordre) { if (!p[n].v && !p[n].dos) un(C(n), p[n], n); obj(n); }
    this.calque(g, 'foulard'); obj('devant');
    g.save(); tete();
    this.calque(g, 'mecheG', (u) => vent(u, 0, 1.5)); this.calque(g, 'mecheD', (u) => vent(u, 0.9, 2.6));
    this.calque(g, 'branche'); this.calque(g, 'visage');
    const q = (n) => Math.round(n * 12) / 12, o = p.o, lun = r.lunettesNoires;
    peint(g, this.vif('yeux', [q(o.x), q(o.y), q(o.d), q(o.g), p.b].join(), visage({ x: q(o.x), y: q(o.y), d: q(o.d), g: q(o.g) }, p.b), 60));
    this.calque(g, 'moustache'); g.save(); g.translate(0, p.s); this.calque(g, 'sourcils'); g.restore();
    this.calque(g, 'lunettes'); if (lun) this.eclat(g, T, p);
    const chapeau = r.chapeau; this.calque(g, 'coupe', chapeau ? null : (u) => (calme ? 0 : (sin(T * 2.1 + u * 3) * (0.5 + rafale * 0.6) + rafale) * 0.7 * (1 - u) ** 1.6));
    // the dagger hangs from its stud
    g.save(); const px = 30.8 * TETE.k, py = TETE.y + 10.2 * TETE.k; g.translate(px, py); g.rotate((calme ? 0 : sin(T * 2.3) * 0.05 + rafale * 0.07) + (this.elan || 0) * 0.12 - p.t.r * 0.7 - (r.couche || 0)); g.translate(-px, -py); this.calque(g, 'dague'); g.restore();
    obj('tete'); g.restore();
    for (const n of ordre) if (p[n].v && !p[n].dos) { un(C(n), p[n], n); obj(n + ':avant'); }
    obj('avant'); g.restore(); obj('tout');
    this.vole(g, t);
  }
  /** A prop: `encre(d, p, t)` inked when `cle(p, t)` changes, or `peint(g, p, t, acteur)` by hand; `mat(g, p, t)` places it. */
  objet(g, o, p, t) { if (o.si && !o.si(p)) return; g.save(); o.mat?.(g, p, t); if (o.encre) peint(g, this.vif('o:' + o.nom, o.cle ? o.cle(p, t) : '', (d) => o.encre(d, p, t), o.graine || 70)); o.peint?.(g, p, t, this); g.restore(); }
  /** A glint that crosses dark glasses. */
  eclat(g, T, p) { const u = ((T * 0.22) % 1) * 5 + (p.p.eclat || 0) * 0; if (u > 1) return; const [x, y, w, h, ox, oy] = this.c.parts.lunettes, k = this.c.px, W = w / k, H = h / k; if (!this.masque) { this.masque = document.createElement('canvas'); this.masque.width = w; this.masque.height = h; } const m = this.masque.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); m.drawImage(this.img, x, y, w, h, 0, 0, w, h); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#fffdf6'; m.beginPath(); const X = -w * 0.3 + u * w * 1.5; m.moveTo(X, 0); m.lineTo(X + w * 0.1, 0); m.lineTo(X - w * 0.02, h); m.lineTo(X - w * 0.12, h); m.fill(); g.globalAlpha = 0.8; g.drawImage(this.masque, ox, oy, W, H); g.globalAlpha = 1; }
  vole(g, t) { this.particules = this.particules.filter((q) => t - q.ne < q.vie); for (const q of this.particules) { const d = t - q.ne; if (d < 0) continue; g.save(); g.translate(q.x + q.vx * d, q.y + q.vy * d + (q.g * d * d) / 2); g.rotate(q.r + q.vr * d); g.scale(q.k, q.k); q.dessin(g, d / q.vie); g.restore(); } }
}
