import type { ComponentType } from "react";

import { ArkaikShowcase } from "./arkaik";
import { LaSourceShowcase } from "./lasource";
import { PebblesShowcase } from "./pebbles";
import type { ShowcaseProps } from "./types";

/**
 * Which plants present themselves, keyed by slug.
 *
 * The home page asks this for every plant it is about to draw: a plant named
 * here gets its own section, in its own art direction, and every other plant
 * keeps the generic one. Adding a project is one component, one stylesheet,
 * its assets under `public/showcase/<slug>/`, and one line here.
 *
 * The page still decides WHETHER a plant is drawn at all — it reads the public
 * dataset, so a private plant named here stays off the page until it is
 * published. This table only decides how.
 */
const SHOWCASES: Record<string, ComponentType<ShowcaseProps>> = {
  pbbls: PebblesShowcase,
  lasource: LaSourceShowcase,
  arkaik: ArkaikShowcase,
};

/** The section a plant draws itself with, or `undefined` for the generic one. */
export function showcaseFor(slug: string): ComponentType<ShowcaseProps> | undefined {
  // `Object.hasOwn`, not a bare index: a plant whose slug is "constructor"
  // must not be handed Object's.
  return Object.hasOwn(SHOWCASES, slug) ? SHOWCASES[slug] : undefined;
}

/** Every slug with a showcase, for tests. */
export const SHOWCASE_SLUGS: readonly string[] = Object.keys(SHOWCASES);
