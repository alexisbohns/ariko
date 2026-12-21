import type { Lang } from "@/lib/locale";

/**
 * What every showcase section is handed, and all it is handed.
 *
 * A showcase is a plant's section on the home page, drawn in that project's
 * own art direction. The art is the section's; the FACTS are Ariko's — the
 * name, the description and the destinations arrive here already resolved, so
 * a section never reads the garden and never restates what the plant says
 * about itself.
 *
 * Strings rather than a `Plant`, deliberately: `lib/data.ts` opens with
 * `node:fs`, and a showcase is server-safe (lib/server-safe-source.test.ts).
 * The page resolves; the section draws.
 */
export interface ShowcaseProps {
  /** The plant's slug. The section's root element carries it as its `id`, so
   *  the home page's project rail can link to `#<slug>`. */
  slug: string;
  /** The plant's name, resolved to `lang`. */
  name: string;
  /** The plant's one-line description, resolved to `lang`. May be empty. */
  description: string;
  /** The language the page is being read in. Captions follow it. */
  lang: Lang;
  /** The plant's own page on Ariko: `/plant/<slug>`. */
  href: string;
  /** Where the project lives off-site — the plant's first link. Absent when
   *  the plant has none, and the section then draws no "open" button. */
  url?: string;
}

/** One caption in both languages; `pick` chooses. */
export function pick(lang: Lang, en: string, fr: string): string {
  return lang === "fr" ? fr : en;
}
