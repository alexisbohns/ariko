import { Acteur, type Atlas, type Role } from "@/components/alexis/acteur.mjs";
import * as roles from "@/components/alexis/roles.mjs";
import calques from "@/components/alexis/calques.json";
import {
  ACTOR_ATTR, BLEED, CAST, CHIP, DOT_TO_SUN, PART_ATTR, POND, SKIPS, STAGE, STAGE_ATTR, SUN,
  TRACK_ATTR, placed, skyBox, type Box, type CastId, type Place,
} from "./data";

/**
 * What lives in the clearing: the actors over their stills, and what they do to
 * the place — a stone on the pond, a piece of the k, an eclipse, some notes.
 *
 * It adds to the server's HTML and never rewrites it, and `unmount` takes away
 * exactly what it added. `clearing.css` owns the layout; this file only reads
 * the width the stage came out at.
 */

const INK = "#26211f";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

type Paint = (c: CanvasRenderingContext2D, seconds: number) => void;
interface Effect { seconds: number; paint: Paint; from: number }
interface Player { place: Place; role: Role; actor: Acteur; host: HTMLElement; button: HTMLButtonElement; canvas: HTMLCanvasElement; image: HTMLImageElement; size?: number }

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, box?: Box, z?: number): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.className = className;
  if (box) Object.assign(element.style, placed(box), { zIndex: String(z ?? "") });
  return element;
}

export class ClearingScene {
  private readonly stage: HTMLElement;
  private readonly track: HTMLElement;
  private readonly players = new Map<CastId, Player>();
  private readonly added: Element[] = [];
  private readonly timers = new Set<number>();
  private readonly signal = new AbortController();
  private readonly fx = node("canvas", "sc-fx");
  private effects: Effect[] = [];
  private painting = false;
  /** CSS px for one unit of the stage. */
  private scale = 1;
  private width = 0;
  /** Where the visitor has walked to in a portrait window: the middle of the screen, as a share of the stage. */
  private middle = 0.5;
  private readonly dpr = Math.min(2, devicePixelRatio || 1);
  private awake = true;
  private chipped = false;
  private eclipseEnds = 0;
  private bead?: HTMLElement;
  private observers: { disconnect(): void }[] = [];

  constructor(private readonly host: HTMLElement) {
    this.stage = host.querySelector<HTMLElement>(`[${STAGE_ATTR}]`)!;
    this.track = host.querySelector<HTMLElement>(`[${TRACK_ATTR}]`)!;
  }

  async mount(): Promise<void> {
    const on = (name: string, listener: (event: CustomEvent) => void) =>
      this.stage.addEventListener(`alexis:${name}`, listener as EventListener, { signal: this.signal.signal });
    this.fx.style.zIndex = "70";
    this.add(this.fx);
    this.measure();
    this.remember();
    this.track.addEventListener("scroll", () => this.remember(), { signal: this.signal.signal, passive: true });

    const sight = new IntersectionObserver(([entry]) => {
      this.awake = entry.isIntersecting;
      this.host.toggleAttribute("data-asleep", !this.awake);
    });
    sight.observe(this.host);
    this.observers.push(sight);

    on("debut", (event) => { if (event.detail.role === "magie") this.nightfall(); });
    on("lancer", () => this.skip());
    on("eclat", () => this.chip());
    on("eclipse", (event) => this.eclipse(event.detail.dure));
    on("accord", () => this.notes());

    // Each one wakes as his own outfit arrives; none waits for the slowest.
    await Promise.all(CAST.map((place) => this.enter(place)));
    if (this.signal.signal.aborted) return;
    const resize = new ResizeObserver(() => this.resize());
    resize.observe(this.stage);
    resize.observe(this.track);
    this.observers.push(resize);
    this.butterflies();
  }

  unmount(): void {
    this.signal.abort();
    for (const observer of this.observers) observer.disconnect();
    for (const timer of this.timers) clearTimeout(timer);
    for (const player of this.players.values()) {
      player.actor.demonte();
      player.host.removeAttribute("data-alive");
    }
    for (const element of this.added) element.remove();
    this.effects = [];
    this.host.classList.remove("eclipsed");
    this.host.removeAttribute("data-asleep");
  }

  private add(element: Element, to: Element = this.stage) {
    to.append(element);
    this.added.push(element);
  }

  private later(ms: number, run: () => void): number {
    const timer = window.setTimeout(() => { this.timers.delete(timer); run(); }, ms);
    this.timers.add(timer);
    return timer;
  }

  // ---- the actors

  private async enter(place: Place): Promise<void> {
    const host = this.stage.querySelector<HTMLElement>(`[${ACTOR_ATTR}="${place.id}"]`);
    if (!host) return;
    const role = roles[place.id];
    const image = new Image();
    image.src = `/alexis/${role.tenue}.webp`;
    await image.decode();
    if (this.signal.signal.aborted) return;
    const button = node("button", "");
    const canvas = node("canvas", "");
    button.type = "button";
    button.setAttribute("aria-label", host.dataset.label ?? "");
    button.append(canvas);
    this.add(button, host);
    const actor = new Acteur(role, { calques: calques as Atlas, image });
    const player: Player = { place, role, actor, host, button, canvas, image };
    this.players.set(place.id, player);
    this.fit(player);
    host.setAttribute("data-alive", "");
    // Hovering plays once on the way in; a tap, a click or Enter always does.
    button.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") void actor.joue(); });
    button.addEventListener("click", () => void actor.joue());
  }

  private fit(player: Player) {
    const size = player.place.k * this.scale * 240;
    if (player.size === undefined) player.actor.monte(player.canvas, { taille: size, dpr: this.dpr });
    else if (Math.abs(player.size - size) > 0.5) player.actor.taille(size);
    else return;
    player.size = size;
  }

  private measure() {
    this.scale = this.stage.clientWidth / STAGE.w;
    this.width = this.track.clientWidth;
  }

  private walks() { return this.stage.clientWidth > this.track.clientWidth + 1; }

  /** Not while the window is changing: the browser clamps the scroll first, and that is nobody's choice. */
  private remember() {
    const { track, stage } = this;
    if (track.clientWidth !== this.width || stage.clientWidth !== Math.round(this.scale * STAGE.w) || !this.walks()) return;
    this.middle = (track.scrollLeft + track.clientWidth / 2) / stage.clientWidth;
  }

  private resize() {
    this.measure();
    // Turned and turned back, or resized: the same place of the scene in the middle.
    if (this.walks()) this.track.scrollLeft = this.middle * this.stage.clientWidth - this.width / 2;
    for (const player of this.players.values()) this.fit(player);
  }

  /** A point of an actor, in the stage's units. */
  private at(id: CastId, [x, y]: readonly [number, number]): [number, number] {
    const { place } = this.players.get(id)!;
    return [place.x + x * place.k, place.y + y * place.k];
  }

  // ---- one clock for what flies, falls and shines; the canvas is as big as the stage, so it only exists while something does

  private play(seconds: number, paint: Paint) {
    this.effects.push({ seconds, paint, from: performance.now() });
    if (this.painting) return;
    this.painting = true;
    const { fx } = this;
    fx.width = Math.round(STAGE.w * this.scale * this.dpr);
    fx.height = Math.round(STAGE.h * this.scale * this.dpr);
    const c = fx.getContext("2d")!;
    const frame = (now: number) => {
      const s = fx.width / STAGE.w;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, fx.width, fx.height);
      c.setTransform(s, 0, 0, s, 0, 0);
      c.lineCap = c.lineJoin = "round";
      this.effects = this.effects.filter((effect) => {
        const t = Math.max(0, (now - effect.from) / 1000);
        c.save();
        effect.paint(c, t);
        c.restore();
        return t < effect.seconds;
      });
      if (this.effects.length) requestAnimationFrame(frame);
      else { this.painting = false; fx.width = fx.height = 0; }
    };
    requestAnimationFrame(frame);
  }

  // ---- the stone

  /**
   * As a flat stone really does: thrown low, it stays flat (it spins about its
   * own upright axis, its front edge a little raised), it grazes the water, and
   * each touch costs it speed, so every hop is shorter, lower and quicker than
   * the last. Then it slides, stops, and sinks.
   */
  private skip() {
    const { place, role } = this.players.get("accroupi")!;
    const lache = role.lache ?? [0, 0];
    const [x0, y0] = this.at("accroupi", [lache[0], lache[1] + (role.pose.y ?? 0)]);
    const [ax, ay] = SKIPS.from, [bx, by] = SKIPS.to;
    const HOPS = 8, FIRST = 0.3, HEIGHT = 11, slower = 0.8, shorter = slower * 0.87;
    const far = Math.hypot(bx - ax, by - ay);
    const length = (far * (1 - shorter)) / (1 - shorter ** HOPS);
    const way = Math.sign(bx - ax), K = place.k;
    const flight = Math.max(0.2, Math.abs(ax - x0) / ((length / FIRST) * 1.12));
    // `a` to `b`: how far along the line; `h`: how high. All under one gravity.
    const hops: { t0: number; d: number; a: number; b: number; h: number; f: number }[] = [];
    let t0 = flight, done = 0;
    for (let n = 0; n < HOPS; n++) {
      const d = FIRST * slower ** n, l = length * shorter ** n;
      hops.push({ t0, d, a: done / far, b: (done + l) / far, h: HEIGHT * slower ** (2 * n), f: slower ** n });
      t0 += d;
      done += l;
    }
    const lands = t0, SLIDE = 0.55, SINK = 0.5, stops = lands + SLIDE, rest = 9 / far;
    const along = (m: number): [number, number] => [ax + (bx - ax) * m, ay + (by - ay) * m];
    const shore = place.y + 4;
    const touches = [
      ...hops.map((hop) => ({ t: hop.t0, p: along(hop.a), f: hop.f })),
      { t: lands, p: along(1), f: 0.3 },
      { t: stops + 0.12, p: along(1 + rest), f: 0.42 },
    ];

    this.play(stops + 1.7, (c, t) => {
      for (const { t: when, p: [x, y], f } of touches) {
        const since = t - when;
        if (since < 0) continue;
        for (let n = 0; n < (f > 0.5 ? 3 : 2); n++) {
          const u = (since - n * 0.17) / (0.7 + 0.6 * f);
          if (u < 0 || u > 1) continue;
          c.strokeStyle = `rgba(233,250,243,${(1 - u) * 0.9})`;
          c.lineWidth = (2.4 * (1 - u) + 0.5) * (0.55 + 0.45 * f) * K;
          c.beginPath();
          c.ellipse(x, y, (5 + 34 * u) * f * K, (1.4 + 8.4 * u) * f * K, 0, 0, 7);
          c.stroke();
        }
        if (since < 0.34 && f > 0.35 && when < lands)
          for (let n = 0; n < 5; n++) {
            const X = x + way * (4 + (26 + n * 13) * f * since * 3.2);
            const Y = y - ((34 + (n % 3) * 16) * f * since * 2.6 - 330 * since * since) * K;
            if (Y > y) continue;
            c.fillStyle = "#e4f6ef";
            c.strokeStyle = INK;
            c.lineWidth = 1.1;
            c.beginPath();
            c.ellipse(X, Y, 2.1 * f * K, 2.5 * f * K, 0, 0, 7);
            c.fill();
            c.stroke();
          }
      }
      if (t > stops + SINK) return;

      let x: number, y: number, up = 0, down = 0, tilt = 0.15;
      const hop = hops.find((one) => t >= one.t0 && t < one.t0 + one.d);
      if (t < flight) {
        const u = t / flight;
        x = x0 + (ax - x0) * u;
        y = shore + (ay - shore) * u;
        up = (shore - y0) * (1 - u * u);
      } else if (hop) {
        const u = (t - hop.t0) / hop.d;
        [x, y] = along(hop.a + (hop.b - hop.a) * u);
        up = hop.h * 4 * u * (1 - u);
        tilt += Math.sin(u * Math.PI * 2) * 0.035;
      } else {
        const u = Math.min(1, (t - lands) / SLIDE);
        [x, y] = along(1 + rest * (1 - (1 - u) ** 2));
        down = 1.2 * u + (t > stops ? ((t - stops) / SINK) ** 2 * 12 : 0);
        tilt *= 1 - 0.6 * u;
      }
      // its shadow, once it is over the water
      if (x < POND.x + POND.rx * 0.9 && t < stops) {
        c.fillStyle = "rgba(20,60,56,.38)";
        c.beginPath();
        c.ellipse(x, y + 1.6, 7.6 * K, 1.9 * K, 0, 0, 7);
        c.fill();
      }
      if (t >= lands) { c.beginPath(); c.rect(x - 30, y - 40, 60, 41.6); c.clip(); }
      c.translate(x, y - (up + 2.2) * K + down * K);
      c.rotate(-way * tilt);
      c.scale(K, K);
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.fillStyle = "#7f8a96";
      c.beginPath();
      c.ellipse(0, 0, 8.4, 3.1, 0, 0, 7);
      c.fill();
      c.stroke();
      // the light turning on it is all one sees of its spin
      const glint = Math.cos(t * 26);
      c.fillStyle = "#b9c3cc";
      c.beginPath();
      c.ellipse(glint * 2.6, -1, 3.4 - Math.abs(glint) * 1.1, 0.95, 0, 0, 7);
      c.fill();
    });
  }

  // ---- a piece of the k gives way, falls, and is put back

  private chip() {
    const chip = this.stage.querySelector<HTMLElement>(`[${PART_ATTR}="chip"]`);
    if (!chip) return;
    const [px, py] = this.at("sculpteur", [-86, -112]);
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * (0.1 + 0.8 * Math.random()), v = 50 + Math.random() * 90;
      const r = 2.5 + Math.random() * 5, g = Math.random() * 6;
      this.play(0.95, (c, t) => {
        c.globalAlpha = Math.max(0, Math.min(1, (0.95 - t) * 5));
        c.translate(px + Math.cos(a) * v * t, py + Math.sin(a) * v * t + 420 * t * t);
        c.rotate(g + t * 9);
        c.fillStyle = i % 3 ? "#eadfc6" : "#c9b48f";
        c.strokeStyle = INK;
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-r, -r * 0.4);
        c.lineTo(r * 0.3, -r);
        c.lineTo(r, r * 0.5);
        c.lineTo(-r * 0.4, r * 0.8);
        c.closePath();
        c.fill();
        c.stroke();
      });
    }
    if (this.chipped) return;
    this.chipped = true;
    const k = this.scale, h = (CHIP.ground - CHIP.box[1] - CHIP.box[3]) * k;
    const move = (x: number, y: number, turn: number) => `translate(${x * k}px,${y}px) rotate(${turn}deg)`;
    const fall = chip.animate(
      [
        { transform: "none", easing: "ease-in" },
        { transform: move(3, 2 * k, 4), offset: 0.08, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: move(26, h, 38), offset: 0.4, easing: "ease-out" },
        { transform: move(34, h - 16 * k, 62), offset: 0.55, easing: "ease-in" },
        { transform: move(42, h, 84), offset: 0.7, easing: "ease-out" },
        { transform: move(46, h, 80) },
      ],
      { duration: reduced() ? 1 : 900, fill: "forwards" },
    );
    this.later(6500, () => {
      const fade = chip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
      fade.onfinish = () => {
        fall.cancel();
        fade.cancel();
        chip.animate([{ opacity: 0, transform: `translateY(${-10 * k}px)` }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out" });
        this.chipped = false;
      };
    });
  }

  // ---- the dot of the i goes before the sun

  /** The night, its veil and the corona: fetched the first time he starts to conjure, a second before they are needed. */
  private nightfall() {
    if (this.bead) return;
    const bleed: Box = [BLEED.x, BLEED.y, BLEED.w, BLEED.h];
    const night = node("div", "sc-night", bleed, 1);
    let stars = "";
    for (let i = 0; i < 90; i++) {
      const q = (n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
      const x = q(1) * BLEED.w, y = q(2) * BLEED.h * 0.62, r = 1.6 + q(3) * 3.4, s = r * 0.4, l = r * 1.6;
      stars += `<path d="M${x} ${y - l}L${x + s} ${y - s}L${x + l} ${y}L${x + s} ${y + s}L${x} ${y + l}L${x - s} ${y + s}L${x - l} ${y}L${x - s} ${y - s}Z" fill="${i % 4 ? "#fff3cf" : "#bcd4ff"}"/>`;
    }
    night.innerHTML = `<svg viewBox="0 0 ${BLEED.w} ${BLEED.h}">${stars}</svg>`;
    const veil = node("div", "sc-veil", bleed, 65);
    veil.style.setProperty("--ax", `${((SUN.x - BLEED.x) / BLEED.w) * 100}%`);
    veil.style.setProperty("--ay", `${((SUN.y - BLEED.y) / BLEED.h) * 100}%`);
    const picture = (name: string, half: number, of: number) => {
      const image = node("img", `sc-${name}`);
      image.src = `/clearing/sky/${name}.webp`;
      image.alt = "";
      const inset = 50 - (50 * half) / of, side = (100 * half) / of;
      Object.assign(image.style, { inset: `${inset}%`, width: `${side}%`, height: `${side}%` });
      return image;
    };
    const corona = node("div", "sc-corona", skyBox(430), 3);
    corona.append(picture("veils", 430, 430), picture("filaments", 330, 430), picture("rim", 140, 430), picture("moon", 115, 430));
    // the last bead of sun shows on the side the moon goes to
    const w = Math.atan2(DOT_TO_SUN[1], DOT_TO_SUN[0]);
    this.bead = node("div", "sc-bead", skyBox(215, SUN.x + Math.cos(w) * SUN.r * 0.98, SUN.y + Math.sin(w) * SUN.r * 0.98), 68);
    this.bead.append(picture("diamond", 215, 215));
    for (const element of [night, veil, corona, this.bead]) this.add(element);
  }

  private eclipse(seconds = 4.4) {
    this.nightfall();
    if (!this.host.classList.contains("eclipsed")) this.flare(920);
    this.host.classList.add("eclipsed");
    for (const player of this.players.values())
      if (!player.role.sourd)
        this.later(500 + Math.random() * 700, () => {
          const r = this.stage.getBoundingClientRect();
          player.actor.regarde([r.left + SUN.x * this.scale, r.top + SUN.y * this.scale]);
        });
    clearTimeout(this.eclipseEnds);
    this.eclipseEnds = this.later(seconds * 1000, () => {
      this.host.classList.remove("eclipsed");
      this.flare(0);
      for (const player of this.players.values()) player.actor.regarde(null);
    });
  }

  /** The diamond of the ring, as the disc closes and again as it opens. */
  private flare(delay: number) {
    if (reduced()) return;
    this.bead?.animate(
      [
        { opacity: 0, transform: "scale(.12) rotate(-14deg)" },
        { opacity: 1, transform: "scale(1) rotate(0)", offset: 0.32, easing: "ease-in" },
        { opacity: 1, transform: "scale(.62) rotate(5deg)", offset: 0.6 },
        { opacity: 0, transform: "scale(.05) rotate(9deg)" },
      ],
      { duration: 1000, delay },
    );
  }

  // ---- a few notes leave the strings

  private notes() {
    const [X, Y] = this.at("guitare", [-46, -118]);
    const colours = ["#e8503a", "#f2a93b", "#f5d547", "#5fae57", "#3f86c9", "#7d5bb5"];
    for (let i = 0; i < 6; i++) {
      const vx = (Math.random() - 0.5) * 90, h = 90 + Math.random() * 70, phase = Math.random() * 6, wait = i * 0.09;
      this.play(1.9 + wait, (c, now) => {
        const t = now - wait, u = t / 1.8;
        if (t < 0 || u > 1) return;
        c.globalAlpha = Math.min(1, u * 8, (1 - u) * 4);
        c.translate(X + vx * u + Math.sin(t * 5 + phase) * 7, Y - h * (1 - (1 - u) * (1 - u)));
        c.rotate(Math.sin(t * 4 + phase) * 0.25);
        c.scale(1.15, 1.15);
        c.fillStyle = colours[i];
        c.strokeStyle = INK;
        c.lineWidth = 2;
        const pair = i % 2 === 1;
        c.beginPath();
        c.moveTo(4.6, -1);
        c.lineTo(4.6, -19);
        if (pair) { c.lineTo(17, -22); c.lineTo(17, -4); } else c.quadraticCurveTo(12, -16, 10, -9);
        c.stroke();
        for (const q of pair ? [0, 12.4] : [0]) {
          c.beginPath();
          c.ellipse(q, q ? -3 : 0, 5.2, 3.9, -0.4, 0, 7);
          c.fill();
          c.stroke();
        }
      });
    }
  }

  // ---- from time to time a butterfly flies a small loop, and comes back to its perch

  private butterflies() {
    const between = (a: number, b: number) => a + Math.random() * (b - a);
    this.stage.querySelectorAll<HTMLElement>(`[${PART_ATTR}="butterfly"]`).forEach((butterfly, i) => {
      const body = butterfly.firstElementChild as HTMLElement;
      const rest = body.style.transform, flip = /scaleX\((-?1)\)/.exec(rest)?.[1] ?? "1";
      const above = butterfly.classList.contains("above");
      const fly = () => {
        if (reduced() || !this.awake) return void this.later(4000, fly);
        const side = Math.random() < 0.5 ? -1 : 1, wide = between(50, 95) * side, high = between(46, 80);
        const duration = between(3200, 4400), k = this.scale;
        const path = Array.from({ length: 25 }, (_, j) => {
          const w = (j / 24) * Math.PI * 2, ease = Math.sin(w / 2);
          const x = wide * Math.sin(w) * (1 - 0.35 * Math.cos(w)) + Math.sin(w * 4) * 5 * ease;
          const y = -high * (1 - Math.cos(w)) * 0.5 + Math.sin(w * 5) * 7 * ease;
          return { translate: `${x * k}px ${y * k}px` };
        });
        const turned = (deg: number) => `rotate(${deg * side}deg) scaleX(${flip})`;
        butterfly.classList.add("flying");
        body.animate(
          [{ transform: rest }, { transform: turned(above ? 20 : -14), offset: 0.14 }, { transform: turned(above ? -16 : 10), offset: 0.84 }, { transform: rest }],
          { duration, easing: "ease-in-out" },
        );
        butterfly.animate(path, { duration }).onfinish = () => {
          butterfly.classList.remove("flying");
          this.later(between(14000, 30000), fly);
        };
      };
      this.later(5000 + i * 6500, fly);
    });
  }
}
