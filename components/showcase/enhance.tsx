"use client";

import { useEffect } from "react";

/**
 * The showcases' one island, and it draws nothing.
 *
 * Every showcase gallery works with script off: Pebbles and La Source are
 * radios and labels, Arkaik is a scroll-snap track whose pager is four plain
 * `#anchor` links. This adds the two gestures HTML cannot spell, and finds its
 * targets by attribute so the sections stay server components:
 *
 *  - `data-showcase-pan` on an anchor: pan the target's own scroller to centre
 *    it, instead of the anchor jump, which also drags the PAGE until the card
 *    sits at the top of the viewport.
 *  - `data-showcase-swipe="<radio name>"` on a surface: a horizontal swipe
 *    checks the next or previous radio of that group.
 *
 * It renders `null` on the server and on the client alike, so the script-off
 * HTML is byte-for-byte what it is without it — the standard
 * `components/toc-rail.tsx` set. `lib/showcase-source.test.ts` pins it.
 */
export function ShowcaseEnhance() {
  useEffect(() => {
    const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onClick = (event: MouseEvent) => {
      // A modified click is the visitor asking for something else (a new tab);
      // leave it alone.
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
        "a[data-showcase-pan]",
      );
      const hash = link?.getAttribute("href");
      if (!link || !hash?.startsWith("#")) return;
      const node = document.getElementById(hash.slice(1));
      const track = node?.parentElement;
      if (!node || !track || getComputedStyle(track).overflowX === "visible") return;
      event.preventDefault();
      const n = node.getBoundingClientRect();
      const t = track.getBoundingClientRect();
      track.scrollTo({
        left: track.scrollLeft + (n.left - t.left) - (track.clientWidth - n.width) / 2,
        behavior: reduce() ? "auto" : "smooth",
      });
    };

    let start: { x: number; surface: Element } | null = null;
    const onDown = (event: PointerEvent) => {
      const surface = (event.target as Element | null)?.closest("[data-showcase-swipe]");
      start = surface ? { x: event.clientX, surface } : null;
    };
    const onUp = (event: PointerEvent) => {
      if (!start) return;
      const { x, surface } = start;
      start = null;
      const dx = event.clientX - x;
      if (Math.abs(dx) < 30) return;
      const name = surface.getAttribute("data-showcase-swipe");
      if (!name) return;
      const radios = Array.from(
        document.querySelectorAll<HTMLInputElement>(
          `input[type="radio"][name="${CSS.escape(name)}"]`,
        ),
      );
      const at = radios.findIndex((radio) => radio.checked);
      if (at < 0) return;
      radios[(at + (dx < 0 ? 1 : -1) + radios.length) % radios.length].checked = true;
    };

    document.addEventListener("click", onClick);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
    };
  }, []);

  return null;
}
