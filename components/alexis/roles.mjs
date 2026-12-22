// The cast: an outfit, a pose, what moves when nothing happens (`vit`), and the little scene (`joue`).
import { TISSU } from './membres.mjs';
import { clair, fonce } from './encre/cloth.mjs';
import * as O from './objets.mjs';

const { sin, cos, PI, abs, max, min, floor } = Math, H = PI; // H: a hand that hangs
const LIN = '#fbf8ef', V = '#2f6147', GRIS = '#5d6068', ROSE = '#ee5b98', COSTUME = '#d093ae', ECOSSAIS = '#e6d3ac';
const POCHE_G = { x: 25, y: -86, m: 'rien', p: -1 };
/** Small ink strokes that burst around a point: a snap, a twang, a blow. */
const eclats = (a, x, y, n = 5, a0 = -PI, a1 = 0, r = 9, c = '#1f1c24') => { for (let i = 0; i < n; i++) { const w = a0 + ((a1 - a0) * (i + 0.5)) / n; a.lance({ x: x + cos(w) * r, y: y + sin(w) * r, vie: 0.34, r: w, dessin: (g, u) => { g.fillStyle = c; g.beginPath(); g.ellipse(4 + u * 9, 0, 5.4 * (1 - u), 1.5 * (1 - u * 0.6), 0, 0, 7); g.fill(); } }); } };
const note = (a, x, y, c) => a.lance({ x, y, vx: -6 + 12 * abs(sin(a.t * 7)), vy: -22, vie: 1.9, k: 1.1, dessin: (g, u) => { g.globalAlpha = min(1, (1 - u) * 2.4); g.rotate(sin(u * 7) * 0.25); g.strokeStyle = '#1f1c24'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(3.2, 0); g.lineTo(3.2, -11.6); g.quadraticCurveTo(7, -10, 7.4, -5.6); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 3.8, 2.9, -0.35, 0, 7); g.fill(); g.lineWidth = 1.3; g.stroke(); } });

// ---- skipping a stone
const BRAS_LIN = { manche: 0.56, w0: 16, w1: 15, fill: LIN, tissu: TISSU.lin(LIN), revers: '#fffdf6' };
const paumeD = [1.6, 12.6]; // where a stone lies in the hollow of the hand
const ricochet = {
  id: 'ricochet', tenue: 'lin-sauge', graine: 1, boite: [-108, -262, 78, 12], bras: BRAS_LIN, lache: [-78, -84],
  pose: { D: { x: -61, y: -112, m: 'coupe', p: -1, fx: 1, f: 0.1 }, G: POCHE_G, o: { x: -0.6, y: 0.4 }, p: { h: 0, tient: 1, rs: 0 } },
  vit(p, t) { // he weighs the stone in his palm: the hand gives, sends it up, and goes down with it when it lands
    const c = t % 2.8, saut = 0.62, u = (c - 0.2) / saut; if (c < 0.2) p.D.y += sin((c / 0.2) * PI * 0.5) * 5; else if (u < 1) { const h = 4 * u * (1 - u); p.p.h = h * 18; p.p.rs = sin(u * 2 * PI) * 0.16; p.D.y += 5 * max(0, 1 - u * 5) - 4 * sin(min(1, u * 2.2) * PI) + 3 * max(0, u * 4 - 3); p.o.y = 0.4 - h * 1.2; p.t.r = h * 0.035; } else p.D.y += 6 * Math.exp(-(c - 0.82) * 7) * cos((c - 0.82) * 11);
  },
  objets: [{ nom: 'pierre', z: 'devant', si: (p) => p.p.tient, encre: (d) => O.caillou(d, 0, 0, 0.95), mat: (g, p) => { const b = p.D, k = b.k * 1.12, q = b.m.startsWith('coupe') ? paumeD : [5, 16.4]; g.translate(b.x + (cos(b.a) * q[0] * b.fx + sin(b.a) * q[1]) * k, b.y + (sin(b.a) * q[0] * b.fx - cos(b.a) * q[1]) * k - 1.5 - p.p.h); g.rotate(p.p.rs); } }],
  joue: [
    { t0: 0.24, D: { x: -52, y: -106, m: 'pince', f: 0 }, p: { h: 0, tient: 1, rs: 0 }, o: { x: -0.9, y: 0.5 }, b: 'serre' },
    { t0: 0.64, pench: 0.08, D: { x: -8, y: -104, p: 1, f: -0.1, k: 1.08 }, t: { r: 0.04 } }, // the arm winds up across his chest, flat
    { t0: 0.78, pench: 0.09, D: { x: -5, y: -104 } },
    { t0: 0.96, pench: -0.08, D: { x: -62, y: -92, f: -0.3, k: 1.05 }, e: 'vif' }, // and whips out sideways, low over the water
    { t0: 1, pench: -0.1, D: { x: -66, y: -92, m: 'ouvert' }, p: { tient: 0 }, e: 'lin', fais: (a) => a.evenement('lancer') },
    { t0: 1.16, pench: -0.12, D: { x: -68, y: -108, m: 'ouvert', f: 0.1 }, t: { r: -0.05 }, e: 'out' },
    { t0: 1.6, pench: -0.06, D: { x: -62, y: -104, m: 'bas', k: 1 }, o: { x: -1, y: 0.5 } }, { t0: 2.5, o: { x: -1, y: 0.55 }, D: { x: -58, y: -100 } }, // he follows it along the pond
    { t0: 2.75, pench: 0.02, D: { x: -53, y: -120, m: 'poing', f: 0.05, k: 1.05, l2: 21 }, b: 'rire', t: { r: 0.05 }, o: { x: 0.25, y: 0 } },
    { t0: 2.95, D: { y: -110 } }, { t0: 3.12, D: { y: -124 }, e: 'back' }, { t0: 3.7, D: { y: -122 } },
    { t0: 4.3, pench: null, D: { x: null, y: null, m: null, f: null, k: null, p: null, l2: null }, b: null, t: { r: null }, o: { x: null, y: null } }, { t0: 4.35, p: { tient: null, h: null, rs: null }, e: 'sec' },
  ],
};
/** The same throw, squatting at the water's edge, the other arm resting across his knee. */
export const accroupi = { ...ricochet, id: 'accroupi', boite: [-108, -216, 78, 12], ombre: [-8, 1, 56, 7], jambes: O.accroupi(O.CARGO), jambesDevant: O.accroupiDevant(O.CARGO), pose: { ...ricochet.pose, y: 45, pench: -0.06, G: { x: -8, y: -104, m: 'bas', p: -1, f: -0.35 } }, joue: ricochet.joue.map((c) => ('pench' in c && c.pench !== null ? { ...c, pench: c.pench * 0.7 - 0.06 } : c)) };
// ---- at his laptop
const BRAS_VERT = { w0: 20, w1: 18, fill: V, tissu: TISSU.denim(V), revers: fonce(V, 0.14) };
const macbook = {
  id: 'macbook', tenue: 'hoodie-vert', graine: 3, boite: [-112, -204, 78, 12], ombre: [-2, 2, 64, 8], bras: BRAS_VERT, jambes: O.tailleur(O.CARGO),
  pose: { y: 57, t: { r: -0.09 }, o: { x: -0.8, y: 0.85, d: 0.9, g: 0.9 }, b: 'coin', D: { x: -34, y: -96, m: 'bas', p: 1, dos: 1 }, G: { x: -4, y: -95, m: 'bas', p: -1, dos: 1 } },
  vit(p, t) { // he types: the forearms tick, the eyes run along the lines, then he stops and thinks
    const pause = t % 7 > 5.4, f = floor(t * 8); if (!pause) { p.D.y += (f * 7) % 3 ? 0 : -1.8; p.G.y += (f * 5 + 1) % 3 ? 0 : -1.8; p.D.x += ((f * 3) % 4) * 0.7; p.G.x += ((f * 5) % 4) * 0.7; } const l = (t * 0.55) % 1; p.o.x += pause ? 0.1 : -0.35 + l * 0.7; if (pause) { p.o.y = 0.35; p.b = 'serre'; } p.t.r += pause ? 0.05 : sin(t * 1.1) * 0.01; },
  objets: [{ nom: 'mac', z: 'torse', encre: O.macbook }],
  joue: [
    { t0: 0.2, t: { r: 0.02 }, o: { x: 0.35, y: 0, d: 1, g: 1 } },
    { t0: 0.52, D: { x: -53, y: -136, m: 'claque', k: 1.5, dos: 0, p: -1, f: 0.8, sens: -1 }, t: { r: 0.02 }, b: 'coin' },
    // the snap IS the pointing: the hand is cocked, held still, and goes straight to the finger pointed at you, with the wink
    { t0: 0.84, D: { x: -53 }, t: { r: 0.02 } },
    { t0: 0.98, D: { x: -60, y: -121, m: 'toi', f: -0.95, k: 1.55, sens: 1 }, o: { g: 0 }, t: { r: 0.1, x: 1 }, b: 'rire', e: 'out', fais: (a) => { a.elan = 1; eclats(a, ...a.bout('D', [9, 11]), 7, -PI * 1.2, -PI * 0.45, 14); a.evenement('claque'); } },
    { t0: 1.16, D: { x: -55, y: -122, k: 1.4 }, t: { r: 0.07 } }, { t0: 1.7, D: { x: -54 } }, { t0: 1.85, o: { g: 1 } }, { t0: 2.3, D: { x: -54 } },
    { t0: 2.85, t: { r: null, x: null }, o: { x: null, y: null, d: null, g: null }, D: { x: null, y: null, m: null, f: null, k: null, l1: null, l2: null, p: null, dos: null, sens: null }, b: null },
  ],
};

// ---- reading a map
const RAYE = '#27406f', ECRU = '#fffaf0';
const CX = -15, CY = -101;
/** The wrists on the two sides of the map, on the body: `u` -1 his right hand, 1 his left. */
const tient = (q, u) => { const [x, y] = O.surCarte(u < 0 ? 0 : 1, 0.5, q.chute), X = x + u * 5, c = cos(q.ca), s = sin(q.ca); return [q.cx + X * c - y * s, q.cy + X * s + y * c]; };
const LACHE = tient({ cx: CX, cy: CY + 1, ca: 0, chute: 0 }, -1), PEND = tient({ cx: CX + 5, cy: CY + 4, ca: 0.05, chute: 1 }, -1);
export const carte = {
  id: 'carte', tenue: 'mariniere', graine: 4, boite: [-100, -248, 76, 12], ombre: [-14, 1, 50, 7], chapeau: 1, lunettesNoires: 1, jambesDevant: O.croise(O.JEAN), jambes: () => {}, cleJambes: (p) => (p.p.balance * 6).toFixed(0),
  bras: { manche: 0.56, w0: 17.5, w1: 15, fill: ECRU, tissu: TISSU.rayures(RAYE), revers: ECRU },
  pose: { y: 12, t: { r: -0.1 }, D: { seul: 0, m: 'feuille', dos: 1, sens: -1, p: 1, f: -0.95, l2: 22, x: 0, y: 0 }, G: { seul: 0, m: 'feuille', dos: 1, sens: 1, p: -1, f: 0.95, l2: 22, x: 0, y: 0 }, p: { balance: 0, cx: CX, cy: CY, ca: 0, chute: 0 } },
  /** The hands are on the map, wherever it goes; `D.x` and `D.y` are how far they have left it. */
  lie(p) { for (const [n, u] of [['D', -1], ['G', 1]]) if (!p[n].seul) { const [x, y] = tient(p.p, u); p[n].x += x; p[n].y += y; } },
  vit(p, t) { // he reads: his head follows a road from one side to the other, now and then he brings the paper closer
    const m = sin(t * 0.55), pres = max(0, sin(t * 0.37 + 1)) ** 4; p.t.r += m * 0.05 - pres * 0.05; p.t.x = m * 0.7; p.p.ca = sin(t * 0.8) * 0.025; p.p.cy += sin(t * 1.1) * 0.6 - pres * 4; p.p.balance = max(0, sin(t * 1.6)); if (t % 9 > 7.6) p.b = 'coin'; },
  objets: [{ nom: 'carte', z: 'torse', cle: (p) => p.p.chute.toFixed(2), encre: (d, p) => O.carte(d, p.p.chute), mat: (g, p) => { g.translate(p.p.cx, p.p.cy); g.rotate(p.p.ca); } }],
  joue: [
    { t0: 0.35, p: { cx: CX, cy: CY + 1, ca: 0, chute: 0 }, t: { r: 0.03, x: 0 }, b: 'rire', e: 'back' }, // found it: he looks up
    { t0: 0.42, D: { seul: 1, x: LACHE[0], y: LACHE[1] }, e: 'sec' },
    { t0: 0.62, p: { chute: 1.12 } },
    { t0: 0.9, D: { x: -61, y: -150, m: 'v', sens: 1, dos: 0, p: -1, f: 0.12, k: 1.2, l2: 25 }, p: { cx: CX + 5, cy: CY + 4, ca: 0.05, chute: 0.94 }, t: { r: 0.08 }, fais: (a) => (a.elan = 1.2) },
    { t0: 1.1, p: { chute: 1 } }, { t0: 1.2, D: { f: 0.3 } }, { t0: 1.45, D: { f: -0.02 } }, { t0: 1.7, D: { f: 0.24 } }, { t0: 2.3, D: { f: 0.12 }, t: { r: 0.06 }, p: { chute: 1, cx: CX + 5, cy: CY + 4, ca: 0.05 } },
    { t0: 2.75, D: { x: PEND[0], y: PEND[1], m: null, sens: null, dos: null, p: null, f: null, k: null, l2: null }, t: { r: -0.08 }, b: null, p: { chute: 1, cx: CX + 5, cy: CY + 4, ca: 0.05 } }, { t0: 2.8, D: { seul: 0, x: null, y: null }, e: 'sec' }, // he catches the side that hangs, and pulls the paper tight
    { t0: 3.1, p: { chute: -0.06 }, e: 'out' }, { t0: 3.5, t: { r: null, x: null }, p: { ca: null, cx: null, cy: null, chute: null } },
  ],
};

// ---- playing the guitar
const carreaux = TISSU.carreaux('#2a2220', '#8a5230');
const GRATTE = O.surGuitare(-9, 0);
/** The left hand comes from under the neck: the elbow low, the forearm towards us and so shorter, the fingers on the strings. */
const accord = (u) => { const [x, y] = O.surGuitare(u, 15.5); return { x, y }; }; // the wrist, under the neck
const MG = { ...accord(47), m: 'manche', p: -1, dos: 1, l1: 27, l2: 23, axe: null, a: O.GUITARE.a, fx: 1 }; // the hand square to the neck, the thumb over its top edge
export const guitare = {
  id: 'guitare', tenue: 'surchemise-mimosa', graine: 5, boite: [-94, -262, 92, 12], chapeau: 1,
  bras: { manche: 0.58, w0: 20, w1: 18, fill: ECOSSAIS, tissu: carreaux, revers: ECOSSAIS },
  pose: { b: 'coin', D: { x: GRATTE[0] - 14, y: GRATTE[1] - 8, m: 'pince', p: 1, f: -0.5 }, G: MG, o: { x: 0.1, y: 0.4 }, p: { vib: 0, casse: 0 } },
  vit(p, t, a) { // four beats a bar, two down strokes, a chord change every bar
    const b = t * 1.75, u = b % 1, k = sin(u * 2 * PI); p.D.y += k * 5.5; p.D.x += k * 1.2; p.D.f += k * 0.16; p.p.vib = u < 0.7 ? 0.5 * (1 - u) : 0;
    const m = b / 4, i = floor(m), e = min(1, (m - i) * 7), pos = (n) => 47 - (((n % 3) + 3) % 3) * 5, g = accord(pos(i - 1) + (pos(i) - pos(i - 1)) * e * e * (3 - 2 * e)); p.G.x = g.x; p.G.y = g.y;
    p.t.r = sin(b * PI) * 0.035 - 0.02; p.t.y = abs(sin(b * PI)) * 1.1; p.pench = sin(b * PI * 0.5) * 0.012; p.b = floor(b / 8) % 2 ? 'rire' : 'sourire'; if (floor(b / 8) % 3 === 2) { p.o.d = p.o.g = 0; }
    if (!a.scene && floor(b / 2) !== a.temps) { if (a.temps != null) note(a, -48 + (floor(b) % 3) * 8, -150, ['#f0c63f', '#d63f3b', '#3f7fb5', '#5fa05a'][floor(b / 2) % 4]); a.temps = floor(b / 2); } },
  objets: [{ nom: 'bandouliere', z: 'torse', encre: O.bandouliere }, { nom: 'guitare', z: 'torse', encre: O.guitare }, { nom: 'cordes', z: 'torse', cle: (p, t) => [(p.p.vib > 0.05 ? floor(t * 24) : 0), p.p.casse.toFixed(2), p.p.casse > 0.02 ? floor(t * 12) : 0].join(), encre: (d, p, t) => O.cordes(d, p.p.vib, p.p.casse, t) }, { nom: 'corde', z: 'tout', si: (p) => p.p.casse > 0.02, cle: (p, t) => p.p.casse.toFixed(2) + floor(t * 14), encre: (d, p, t) => O.cordes(d, 0, p.p.casse, t, 1) }],
  joue: [
    { t0: 0.36, D: { x: -58, y: -138, m: 'poing', p: -1, f: 0 }, pench: 0.06, t: { r: 0.07 }, b: 'serre', G: { x: MG.x, y: MG.y }, p: { vib: 0 } },
    { t0: 0.6, D: { x: GRATTE[0] - 4, y: GRATTE[1] + 6, p: 1, f: -0.2 }, pench: -0.07, t: { r: -0.09 }, p: { vib: 1.6 }, e: 'vif', fais: (a) => { eclats(a, GRATTE[0], GRATTE[1], 8, -PI, PI, 12); a.evenement('accord'); } },
    { t0: 0.75, D: { x: GRATTE[0] - 8, y: GRATTE[1] + 10 }, e: 'out' },
    { t0: 1.15, D: { x: -62, y: -146, m: 'poing', p: -1, f: 0.05, k: 1.15 }, pench: 0.05, t: { r: 0.08 }, b: 'rire', o: { x: 0.3, y: 0, d: 1, g: 1 }, p: { vib: 1 } }, // the fist first,
    { t0: 1.32, D: { y: -151, m: 'rock', k: 1.22 }, e: 'out' }, // then the horns come out of it
    { t0: 1.5, D: { f: 0.2 } }, { t0: 1.72, D: { f: -0.06 }, p: { vib: 0.4 } }, { t0: 1.94, D: { f: 0.14 } },
    { t0: 2, p: { casse: 0.02, vib: 1 } },
    { t0: 2.12, p: { casse: 1, vib: 0.5 }, o: { x: 0.2, y: 1, d: 1.35, g: 1.35 }, b: 'oh', t: { r: -0.09, y: 1 }, D: { x: -58, y: -138, m: 'ouvert', k: 1.1 }, e: 'out', fais: (a) => { eclats(a, ...O.surGuitare(-20, -4), 6, -PI, 0, 8); a.evenement('corde'); } },
    { t0: 2.95, o: { x: 0.9 }, p: { vib: 0 } },
    { t0: 3.4, D: { x: O.surGuitare(-20, -4)[0] - 14, y: O.surGuitare(-20, -4)[1] - 10, m: 'pince', p: 1, f: -0.4, k: 1 }, o: { x: 0, y: 1, d: 0.85, g: 0.85 }, b: 'serre' },
    { t0: 3.8, p: { casse: 0.45 }, D: { y: O.surGuitare(-20, -4)[1] - 14 } }, { t0: 4.2, p: { casse: 0 }, D: { y: O.surGuitare(-20, -4)[1] - 9 }, e: 'in' },
    { t0: 4.5, D: { x: GRATTE[0] - 14, y: GRATTE[1] - 12 }, b: 'sourire', o: { x: 0.35, y: 0, d: 1, g: 1 }, t: { r: 0.05, y: 0 } }, { t0: 4.66, D: { y: GRATTE[1] - 1 }, p: { vib: 1 }, fais: (a) => note(a, -46, -150, '#f0c63f') }, { t0: 5, t: { r: 0.05 } },
    { t0: 5.4, D: { x: null, y: null, m: null, f: null, k: null, p: null }, G: { x: null, y: null }, pench: null, t: { r: null, y: null }, b: null, o: { x: null, y: null, d: null, g: null }, p: { vib: null, casse: null } },
  ],
};

// ---- lying in the grass
/** On his back in the grass, headphones on, one foot beating time. */
const COUCHE = 1.42, monde = (x, y) => (g) => { g.rotate(-COUCHE); g.translate(x, y); };
const herbe = (g, x, y, h, c) => { for (let i = 0; i < 5; i++) { const dx = (i - 2) * 3.1; g.fillStyle = c; g.strokeStyle = '#26211f'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + dx - 2.4, y); g.quadraticCurveTo(x + dx * 1.3 - 1, y - h * 0.6, x + dx * 2.1, y - h * (1 - abs(i - 2) * 0.16)); g.quadraticCurveTo(x + dx * 1.5 + 2, y - h * 0.5, x + dx + 2.4, y); g.closePath(); g.fill(); g.stroke(); } };
export const sieste = {
  id: 'sieste', tenue: 'femfolk-use', graine: 6, boite: [-132, -142, 136, 56], ombre: [106, 25, 116, 11], couche: COUCHE, tombe: 7,
  bras: { manche: 0.52, w0: 21, w1: 21, fill: ROSE, tissu: TISSU.delave(), use: 1 }, jambes: O.allonge(O.NOIR), cleJambes: (p) => (p.p.pied * 5).toFixed(0),
  // one arm under his head, its elbow in the air; the other laid across his belly
  pose: { x: -104, y: -2, t: { r: -0.1 }, D: { x: -13, y: -170, m: 'bas', p: -1, l1: 31, l2: 31 }, G: { x: -4, y: -97, m: 'bas', p: -1, f: -0.2 }, b: 'sourire', o: { x: -0.4, y: -0.5, d: 0, g: 0 }, p: { pied: 0 } },
  vit(p, t, a) { const b = t * 1.9, k = sin(b * PI); p.p.pied = max(0, k); p.t.r += k * 0.03; p.G.f += (floor(b * 2) % 2) * 0.16; if (t % 9 > 6.2) { p.o.d = p.o.g = 0.9; p.b = 'coin'; } if (!a.scene && floor(b / 3) !== a.temps) { if (a.temps != null) a.lance({ x: -10, y: -214, vx: -24, vy: -8 + 10 * abs(sin(t * 7)), vie: 1.9, k: 1.1, dessin: noteCouchee(floor(b / 3) % 2 ? '#ee5b98' : '#2f6fc0') }); a.temps = floor(b / 3); } },
  objets: [
    { nom: 'fil', z: 'fond', peint: (g) => { g.rotate(-COUCHE); const f = () => { g.beginPath(); g.moveTo(189, 10); g.bezierCurveTo(196, 62, 150, 34, 96, 41); }; f(); g.strokeStyle = '#26211f'; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); f(); g.strokeStyle = '#ffa9c9'; g.lineWidth = 1.7; g.stroke(); } },
    { nom: 'baladeur', z: 'jambes', encre: O.baladeur, mat: (g) => { monde(80, 40)(g); g.scale(0.74, 0.74); } },
    { nom: 'casque', z: 'tete', encre: O.casque },
    { nom: 'herbe', z: 'tout', peint: (g) => { g.rotate(-COUCHE); for (const [x, h, c] of [[10, 13, '#96bd68'], [132, 13, '#a9cf79'], [160, 10, '#96bd68'], [214, 13, '#a9cf79'], [38, 10, '#a9cf79']]) herbe(g, x, 38 + (x % 3) * 2, h, c); } }],
  joue: [ // one hand on the walkman, his eyes on you, and a salute: from the brow, thrown towards you
    { t0: 0.35, t: { r: 0 }, o: { x: 0.35, y: 0, d: 1, g: 1 }, b: 'coin' },
    { t0: 0.8, D: { x: -66, y: -152, m: 'salut', f: 0.2, sens: 1 }, G: { x: 48, y: -97, m: 'bas', f: 0, p: -1 }, t: { r: 0.03 } },
    { t0: 0.92, G: { x: 49, y: -94 } }, // he presses pause
    { t0: 1.2, D: { x: -39, y: -184, v: 1, f: 0.8 }, b: 'sourire', t: { r: 0.05 } }, { t0: 1.6, D: { x: -39, y: -184 } },
    { t0: 1.8, D: { x: -74, y: -176, f: 0.1, k: 1.15 }, t: { r: -0.02 }, e: 'out', fais: (a) => (a.elan = 1) }, { t0: 2.5, D: { x: -73, y: -175 } },
    { t0: 2.85, D: { x: -66, y: -150, v: 0, f: 0, k: 1 } },
    { t0: 3.4, D: { x: null, y: null, m: null, f: null, v: null, k: null, sens: null }, G: { x: null, y: null, m: null, f: null, p: null }, t: { r: null }, o: { x: null, y: null, d: null, g: null }, b: null },
  ],
};
const noteCouchee = (c) => (g, u) => { g.rotate(-COUCHE + sin(u * 7) * 0.25); g.globalAlpha = min(1, (1 - u) * 2.4); g.strokeStyle = '#1f1c24'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(3.2, 0); g.lineTo(3.2, -11.6); g.quadraticCurveTo(7, -10, 7.4, -5.6); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 3.8, 2.9, -0.35, 0, 7); g.fill(); g.lineWidth = 1.3; g.stroke(); };
import { peint } from './encre.mjs';

// ---- carving a letter
/** The chisel lies flat against the stone and the mallet swings flat too, from the elbow, at the height of the belt buckle: one line, tip to blow. */
const CIS = [-49, -112];
export const sculpteur = {
  id: 'sculpteur', tenue: 'hiver-parisien', graine: 7, boite: [-104, -262, 96, 12], chapeau: 1,
  bras: { w0: 20, w1: 17, fill: GRIS, tissu: TISSU.tweed('#26242c', '#d3d5da') },
  pose: { t: { r: -0.05 }, o: { x: -1, y: 0.6 }, b: 'serre', D: { x: CIS[0] + 5, y: CIS[1] - 5, m: 'prise', p: 1, l1: 20, l2: 19, axe: 0 }, G: { x: 8, y: -88, m: 'prise', p: -1, l1: 26, l2: 25 }, p: { ma: -0.3, ca: 0 } },
  lie(p) { p.G.axe = p.p.ma + PI / 2; p.D.axe = PI + p.p.ca; },
  vit(p, t, a) { // three small taps, then he looks at what he did
    const c = t % 4.2, u = c < 2.1 ? (c % 0.7) / 0.7 : 1, f = u < 0.55 ? sin((u / 0.55) * PI * 0.5) : u < 0.68 ? 1 - ((u - 0.55) / 0.13) ** 2 : 0; p.G.x += f * 17; p.G.y -= f * 3; p.p.ma += f * 0.5; if (u > 0.68 && u < 0.8 && c < 2.1) p.D.x -= 1.2; if (c > 2.4 && c < 3.8) { p.t.r = 0.02; p.t.x = 1; p.o.d = 0.7; p.o.g = 0.7; p.b = 'coin'; }
    const coup = floor(c / 0.7); if (c < 2.1 && u > 0.68 && coup !== a.coup && !a.scene) { a.coup = coup; poussiere(a, 3); a.evenement('tap'); } if (c > 2.4) a.coup = -1; },
  objets: [{ nom: 'ciseau', z: 'D:prise', encre: O.ciseau, mat: (g, p) => { const b = p.D; g.translate(b.x + sin(b.a) * 5.6, b.y - cos(b.a) * 5.6); g.rotate(p.p.ca); } }, { nom: 'maillet', z: 'G:prise', encre: O.maillet, mat: (g, p) => { const b = p.G; g.translate(b.x + sin(b.a) * 5.6, b.y - cos(b.a) * 5.6); g.rotate(p.p.ma); } }],
  joue: [
    { t0: 0.35, t: { r: -0.02, x: 0 }, o: { x: -1, y: 0.4, d: 0.8, g: 0.8 }, G: { x: 34, y: -92 }, p: { ma: 0.35 }, pench: 0.03 },
    { t0: 0.75, G: { x: 47, y: -98 }, p: { ma: 0.75 }, pench: 0.07 }, { t0: 0.85, G: { x: 48 } },
    { t0: 1.02, G: { x: 5, y: -88 }, p: { ma: -0.34 }, pench: -0.06, D: { x: CIS[0] + 1 }, e: 'vif', fais: (a) => { poussiere(a, 12); eclats(a, -86, -112, 6, PI * 0.5, PI * 1.5, 4); a.evenement('eclat', { px: a.enPx([-86, -112]) }); } },
    { t0: 1.2, o: { x: -0.8, y: 0.2, d: 1.3, g: 1.3 }, b: 'oh', G: { x: 16, y: -90 }, p: { ma: -0.1 }, pench: 0.03, e: 'out' },
    { t0: 1.7, o: { x: -0.7, y: 1 }, t: { r: -0.1 } }, { t0: 2.2, D: { x: CIS[0] + 5 } },
    { t0: 2.55, o: { x: 0.35, y: 0, d: 1, g: 1 }, b: 'coin', t: { r: 0.03 }, G: { x: 22, y: -88 }, p: { ma: 0.15 } }, { t0: 3.2, b: 'sourire' }, { t0: 3.6, b: 'sourire' },
    { t0: 4.1, G: { x: null, y: null }, D: { x: null }, p: { ma: null, ca: null }, pench: null, t: { r: null, x: null }, o: { x: null, y: null, d: null, g: null }, b: null },
  ],
};
const poussiere = (a, n) => { for (let i = 0; i < n; i++) { const w = sin(i * 12.9 + a.t * 7), v = sin(i * 7.7 + a.t * 3); a.lance({ x: -82, y: -111 + v * 3, vx: -6 + w * 26, vy: -26 - abs(v) * 34, g: 170, vr: w * 9, vie: 0.7 + abs(w) * 0.3, dessin: (g, u) => { g.globalAlpha = 1 - u * u; g.fillStyle = i % 3 ? '#d9d2c3' : '#8f8a80'; g.strokeStyle = '#1f1c24'; g.lineWidth = 0.7; const r = 1.4 + abs(v) * 2; g.beginPath(); g.moveTo(-r, 0); g.lineTo(0, -r); g.lineTo(r * 1.1, r * 0.3); g.lineTo(-r * 0.2, r); g.closePath(); g.fill(); g.stroke(); } }); } };

// ---- calling an eclipse
/** One long gesture: he points at the dot of the i, draws it across the sky at the end of his finger, opens his hand; and brings it back. */
const geste = (dure = 4.6) => [
  { t0: 0.4, t: { r: 0.05 }, o: { x: 0.3, y: 0, d: 1, g: 1 }, b: 'coin', D: { x: -52, y: -106, m: 'bas', lib: 1, f: 0, fx: 1, v: 0, p: 0.4 } }, // you, watch this
  { t0: 1.05, t: { r: 0.09 }, o: { x: -0.75, y: -0.85 }, D: { x: -49, y: -173, m: 'pointe', p: -1, v: 1, k: 1.12 }, pench: 0.03 }, // the arm goes up, the finger comes out
  { t0: 1.3, D: { x: -50, y: -172 }, fais: (a) => a.evenement('eclipse', { dure }) },
  { t0: 2.75, D: { x: -68, y: -152 }, pench: -0.045, t: { r: 0.06 }, o: { x: -0.95, y: -0.8 } }, // slowly: the dot is heavy
  { t0: 3.15, D: { x: -67, y: -152, m: 'ouvert', k: 1.14 }, b: 'oh', e: 'out' },
  { t0: 3.7, D: { x: -61, y: -132, f: -0.35, m: 'ouvert' }, pench: -0.01, t: { r: 0.08 }, o: { x: 0.35, y: 0 }, b: 'rire' }, // there you are
  { t0: 1.3 + dure - 0.7, D: { x: -61, y: -131 } },
  { t0: 1.3 + dure - 0.1, D: { x: -68, y: -152, m: 'pointe', f: 0, k: 1.12 }, o: { x: -0.95, y: -0.8 }, b: 'coin', t: { r: 0.06 }, pench: -0.045 },
  { t0: 1.3 + dure + 1.25, D: { x: -49, y: -173 }, t: { r: 0.09 }, o: { x: -0.75, y: -0.85 }, pench: 0.03 },
  { t0: 1.3 + dure + 1.8, D: { x: -52, y: -106, m: 'bas', p: 0.4, k: 1 }, t: { r: 0.05 }, o: { x: 0.3, y: 0 }, pench: 0 },
  { t0: 1.3 + dure + 2.3, pench: null, D: { x: null, y: null, m: null, p: null, k: null, v: null, lib: null, f: null, fx: null }, t: { r: null }, o: { x: null, y: null, d: null, g: null }, b: null },
];
const eclipse = {
  id: 'eclipse', tenue: 'costume-rose', graine: 8, boite: [-108, -262, 78, 12],
  bras: { w0: 18, w1: 15, fill: COSTUME, tissu: TISSU.pique(COSTUME) },
  pose: { D: { x: -15, y: -117, m: 'tient0', a: 1.3, p: 1, fx: -1, lib: 0 }, G: { x: 25, y: -86, m: 'rien', p: -1 }, t: { r: 0.12 }, o: { x: -0.9, y: -0.65 }, b: 'coin' },
  vit(p, t, a) { p.t.r += sin(t * 0.7) * 0.02; p.pench = sin(t * 0.8) * 0.012; const c = t % 8, q = max(0, min(1, (c - 6.1) / 0.45, (8 - c) / 0.45)), u = q * q * (3 - 2 * q); if (!a.scene && u > 0) { p.D.vers = { x: -27, y: -146, m: 'poing0', a: 0.55, fx: 1, v: 1 }; p.D.u = u; } if (u > 0.5) { p.b = 'serre'; } },
  sourd: 1,
  joue: geste(),
};
/** The same, on a ledge: legs over the edge, the machine on his knees. */
export const macbookBord = { ...macbook, id: 'macbookBord', boite: [-112, -206, 78, 62], ombre: 0, jambes: O.assisBord(O.CARGO), cleJambes: (p) => (p.p.balance * 6).toFixed(0), pose: { ...macbook.pose, y: 62, p: { balance: 0 } }, vit(p, t, a) { macbook.vit(p, t, a); p.p.balance = sin(t * 1.7); } };
/** As a conjurer, with more room above him. */
export const magie = { ...eclipse, id: 'magie', boite: [-112, -272, 84, 12] };

void clair; void max;
