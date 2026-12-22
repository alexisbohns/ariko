/**
 * The clearing: Ariko's mark, standing in a glade, as data.
 *
 * Coordinates are the drawing's own units: a stage of 1600 × 900, with pictures
 * that run past it on every side (the `BLEED`) so a wider or a taller window
 * finds forest and grass rather than an edge. The server component places the
 * pictures from this file and the island places the actors on them, so neither
 * restates a number the other owns.
 *
 * Server-safe, and imported by a client file too: plain constants, nothing else.
 */
export const STAGE = { w: 1600, h: 900 } as const;
export const BLEED = { x: -420, y: -260, w: 2440, h: 1420 } as const;

/** `[x, y, width, height]` */
export type Box = readonly [number, number, number, number];

export interface Layer {
  src: string;
  box: Box;
  z: number;
}

export const LAYERS: readonly Layer[] = [
  { src: "/clearing/sky.webp", box: [-420, -260, 2440, 1420], z: 0 },
  { src: "/clearing/woods.webp", box: [-420, -260, 2440, 910], z: 4 },
  { src: "/clearing/ground.webp", box: [-420, 580, 2440, 580], z: 5 },
  { src: "/clearing/letters.webp", box: [168, 196, 1282.1, 486.03], z: 10 },
  { src: "/clearing/bench.webp", box: [16, 552, 254, 200], z: 19 },
  { src: "/clearing/foreground.webp", box: [-420, 270, 2440, 890], z: 60 },
];

/** Drifting, one way and back, in `seconds`. */
export const CLOUDS: readonly (Layer & { seconds: number })[] = [
  { src: "/clearing/cloud1.webp", box: [70, 60, 312, 155], z: 3, seconds: 110 },
  { src: "/clearing/cloud2.webp", box: [1010, 40, 222, 112.5], z: 3, seconds: 140 },
  { src: "/clearing/cloud3.webp", box: [1300, 150, 262, 130], z: 3, seconds: 125 },
];

/** The dot of the i. It is the moon of the eclipse. */
export const DOT: Layer = { src: "/clearing/dot.webp", box: [772.21, 206, 125.46, 127.84], z: 9 };
const DOT_CENTRE = [819.94, 277.92] as const;

/** The piece of the k that the sculptor knocks off; at rest the two make the exact letter. */
export const CHIP: Layer & { ground: number } = {
  src: "/clearing/chip.webp",
  box: [1046.95, 449.56, 95.95, 112.48],
  z: 11,
  ground: 633.14,
};

/** The sun, up and left of the dot, and the size of what hides it. */
export const SUN = { x: DOT_CENTRE[0] - 150, y: DOT_CENTRE[1] - 116, r: 44.44 } as const;
/** From the dot to the sun. */
export const DOT_TO_SUN = [-150, -116] as const;

/** A square picture of the sky, `half` its side when the sun is 100 wide. */
export function skyBox(half: number, x: number = SUN.x, y: number = SUN.y): Box {
  const side = (2 * half * SUN.r) / 100;
  return [x - side / 2, y - side / 2, side, side];
}

export interface Perch {
  name: "citron" | "azur" | "feu" | "aurore";
  x: number;
  y: number;
  /** Turned by, in degrees; and `-1` to face the other way. */
  turn: number;
  flip: 1 | -1;
  /** Seen from above, wings spread, rather than in profile. */
  above?: true;
}

/** One on a reed at each end of the pond, one on top of the k, one on the bean's branch. */
export const PERCHES: readonly Perch[] = [
  { name: "citron", x: 123, y: 768, turn: 76, flip: -1 },
  { name: "azur", x: 696, y: 716, turn: -76, flip: 1 },
  { name: "feu", x: 1007, y: 224, turn: -6, flip: -1 },
  { name: "aurore", x: 454, y: 446, turn: 38, flip: 1, above: true },
];

export const POND = { x: 372, rx: 320 } as const;
/** Where the stone first touches the water, and where it stops. */
export const SKIPS = { from: [474, 763], to: [214, 781] } as const;

/** The seven, from left to right, which is also the order they are tabbed through. */
export const CAST_IDS = [
  "carte",
  "accroupi",
  "magie",
  "sculpteur",
  "sieste",
  "macbookBord",
  "guitare",
] as const;
export type CastId = (typeof CAST_IDS)[number];

export interface Place {
  id: CastId;
  /** His feet, or his seat. */
  x: number;
  y: number;
  /** His size: 1 is 240 units for a standing figure. */
  k: number;
  z: number;
  /** The box he is drawn in, around `x, y`, as the role declares it: `[left, top, right, bottom]`. */
  box: Box;
  /** What he does. It is the name of his button, so it says the act and never whose project it is. */
  label: { en: string; fr: string };
}

export const CAST: readonly Place[] = [
  {
    id: "carte", x: 136, y: 710, k: 0.98, z: 21, box: [-100, -248, 76, 12],
    label: { en: "Alexis reads a map on the bench", fr: "Alexis lit une carte sur le banc" },
  },
  {
    id: "accroupi", x: 636, y: 722, k: 0.98, z: 22, box: [-108, -216, 78, 12],
    label: { en: "Alexis skips a stone on the pond", fr: "Alexis fait des ricochets sur la mare" },
  },
  {
    id: "magie", x: 994, y: 800, k: 1, z: 25, box: [-112, -272, 84, 12],
    label: { en: "Alexis calls an eclipse", fr: "Alexis fait venir une éclipse" },
  },
  {
    id: "sculpteur", x: 1196, y: 660, k: 0.92, z: 20, box: [-104, -262, 96, 12],
    label: { en: "Alexis carves the k", fr: "Alexis sculpte le k" },
  },
  {
    id: "sieste", x: 1232, y: 836, k: 1, z: 27, box: [-132, -142, 136, 56],
    label: { en: "Alexis listens to music in the grass", fr: "Alexis écoute de la musique dans l’herbe" },
  },
  {
    id: "macbookBord", x: 1286, y: 348, k: 0.84, z: 12, box: [-112, -206, 78, 62],
    label: { en: "Alexis works on his laptop, up on the o", fr: "Alexis travaille sur son ordinateur, assis sur le o" },
  },
  {
    id: "guitare", x: 1452, y: 782, k: 1, z: 26, box: [-94, -262, 92, 12],
    label: { en: "Alexis plays the guitar", fr: "Alexis joue de la guitare" },
  },
];

/** The box an actor's canvas covers, in the stage's units. */
export function castBox({ x, y, k, box: [l, t, r, b] }: Place): Box {
  return [x + l * k, y + t * k, (r - l) * k, (b - t) * k];
}

/** A box as percentages of the stage, for `style`. */
export function placed([x, y, w, h]: Box) {
  const pc = (value: number, of: number) => `${+((value / of) * 100).toFixed(4)}%`;
  return { left: pc(x, STAGE.w), top: pc(y, STAGE.h), width: pc(w, STAGE.w), height: pc(h, STAGE.h) };
}

/** What the island looks for in the server's HTML. Both sides import these, so neither can drift alone. */
export const HOST_ATTR = "data-clearing";
export const TRACK_ATTR = "data-clearing-track";
export const STAGE_ATTR = "data-clearing-stage";
export const PART_ATTR = "data-clearing-part";
export const ACTOR_ATTR = "data-clearing-actor";

/**
 * Opens a portrait screen on the middle of the scene.
 *
 * A bare blocking script, like the two in the root layout, because it must run
 * before the first paint: CSS cannot name a first scroll position in every
 * browser, and an effect would show the left end first and then jump. Script-off
 * the visitor starts at the left end and scrolls, and loses nothing.
 *
 * A quoted string, never a template: SWC's compressor has dropped text out of a
 * `${}` one here before (lib/theme.ts).
 */
export const CENTRE_SCRIPT =
  "(function(t){t.scrollLeft=(t.scrollWidth-t.clientWidth)/2})(document.currentScript.previousElementSibling)";
