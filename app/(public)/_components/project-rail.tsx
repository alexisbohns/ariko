import { Chrome, ChromeLink } from "@/components/chrome";

/** One row of the rail: where it goes, what it is called, and its mark. */
export interface ProjectRailItem {
  slug: string;
  name: string;
  /** A ready thumbnail URL, or absent when the plant has no logo. */
  logo?: string;
}

/**
 * The home page's contents, as a rail on the left edge.
 *
 * It is the admin rail's object, pinned to the same magnet — `Chrome` and
 * `ChromeLink` from components/chrome.tsx — holding plant marks where the admin
 * holds section glyphs. The name appears on hover or focus; the accessible
 * name is the link's own `aria-label`, so nothing here depends on hovering.
 *
 * Every row is a plain `<a href="#slug">` to a section that is already on the
 * page, in the same order, so the rail adds a shortcut and no destination:
 * script-off it still works, and below `xl` — where it would sit on top of the
 * content band — it is not drawn at all and nothing is lost.
 *
 * It belongs to the projects and not to the scene above them, whose characters
 * stand where it would float: render it inside the positioned box that holds
 * the sections. The sticky frame travels with that box and, by `contain`, is
 * what the fixed cluster is pinned to, so the rail arrives with the first
 * project and needs no script to know when.
 *
 * No logo ⇒ a monogram on a muted square, the same statement the admin's
 * entity mark makes: an absent mark drawn as absent, never a broken image.
 */
export function ProjectRail({ items, label }: { items: ProjectRailItem[]; label: string }) {
  if (items.length < 2) return null;
  return (
    <div className="pointer-events-none absolute inset-y-0 left-0 z-40 hidden xl:block">
      <div className="sticky top-0 h-svh [contain:layout]">
        <Chrome magnet="left" orientation="vertical" label={label} className="pointer-events-auto">
          {items.map((item) => (
            <ChromeLink key={item.slug} href={`#${item.slug}`} label={item.name}>
              {item.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.logo}
                  alt=""
                  width={24}
                  height={24}
                  loading="lazy"
                  decoding="async"
                  className="size-6 rounded-md object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex size-6 items-center justify-center rounded-md bg-muted font-heading text-xs uppercase text-muted-foreground"
                >
                  {Array.from(item.name.trim())[0] ?? "·"}
                </span>
              )}
            </ChromeLink>
          ))}
        </Chrome>
      </div>
    </div>
  );
}
