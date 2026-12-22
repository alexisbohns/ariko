/** Where an outfit's layers are in its atlas; `calques.json`, opaque to callers. */
export type Atlas = Record<string, unknown>;

/** A role of `roles.mjs`. Only what a caller needs is named; the rest is the rig's own. */
export interface Role {
  id: string;
  /** The outfit: `public/alexis/<tenue>.webp`. */
  tenue: string;
  /** The box he is drawn in, around his feet or his seat: `[left, top, right, bottom]`. */
  boite: [number, number, number, number];
  pose: { y?: number };
  /** Where the stone leaves the hand, for the role that throws one. */
  lache?: [number, number];
  /** He does not look round when the sky darkens. */
  sourd?: 1;
}

export class Acteur {
  constructor(role: Role, options: { calques: Atlas; image: HTMLImageElement });
  /** The size in CSS px of a standing figure's 240 units. */
  taille(px: number): void;
  monte(canvas: HTMLCanvasElement, options?: { taille?: number; dpr?: number }): this;
  demonte(): void;
  dpr: number;
  /** Plays his scene; a call while it plays returns the same promise. */
  joue(name?: string): Promise<void>;
  /** Looks at a point of the viewport, or stops. */
  regarde(point: [number, number] | null): void;
  /** A point of the figure, in CSS px of his canvas. */
  enPx(point: [number, number]): [number, number];
}
