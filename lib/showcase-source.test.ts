import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The showcases' three promises, each of which passes `tsc`, `npm test` and
 * `npm run build` while quietly becoming false.
 *
 *  1. The enhancement island draws nothing. It is the home page's only client
 *     code for these sections; the day it renders a control, that control is
 *     missing script-off and the galleries have a second, script-only door.
 *  2. A showcase's stylesheet stays inside its own section. These files are
 *     plain global CSS written against generic names (`.stage`, `.phone`,
 *     `.band`), so one unscoped rule restyles another project's section — or
 *     the whole site — and only on the page that happens to load both.
 *  3. Every file a showcase points at exists. A missing font or screen is a
 *     404 the build never sees.
 *
 * Source text and a script-off render, never a full render of a section: the
 * sections import their `.css`, which the test runner cannot load.
 */
const SHOWCASES = [
  { name: "pebbles", root: ".pbb" },
  { name: "lasource", root: ".lsc" },
  { name: "arkaik", root: ".arkc" },
];

/** Every component on the home page whose stylesheet hangs off one root class. */
const SECTIONS = [
  { file: "components/clearing/clearing.tsx", root: ".clearing" },
  ...SHOWCASES.map(({ name, root }) => ({ file: `components/showcase/${name}.tsx`, root })),
];

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

test("the enhancement island renders nothing at all", async () => {
  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { ShowcaseEnhance } = await import("@/components/showcase/enhance");
  assert.equal(renderToStaticMarkup(React.createElement(ShowcaseEnhance)), "");
});

/** The selectors of every TOP-LEVEL rule, skipping at-rule preludes and
 *  descending into `@media` / `@supports` / `@container` / `@layer` blocks. */
function topLevelSelectors(css: string): string[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  const walk = (from: number, to: number) => {
    let at = from;
    while (at < to) {
      const open = source.indexOf("{", at);
      if (open < 0 || open >= to) return;
      let depth = 1;
      let close = open + 1;
      while (close < to && depth > 0) {
        if (source[close] === "{") depth++;
        else if (source[close] === "}") depth--;
        close++;
      }
      const prelude = source.slice(at, open).trim();
      if (/^@(media|supports|container|layer)\b/.test(prelude))
        walk(open + 1, close - 1);
      else if (!prelude.startsWith("@")) out.push(prelude);
      at = close;
    }
  };
  walk(0, source.length);
  return out;
}

test("no section wears another section's root class", () => {
  // Scoping under a root protects nobody from the root's own name. The clearing's
  // was once `.sc`, which Pebbles had for its small caps: three of its captions
  // became sky-blue boxes one screen high, on the page that loads both.
  for (const { file } of SECTIONS) {
    const worn = [...read(file).matchAll(/className=(?:"([^"]*)"|\{([^}]*)\})/g)]
      .flatMap(([, plain, computed]) => (plain ?? computed).split(/[^\w-]+/));
    for (const other of SECTIONS.filter((section) => section.file !== file))
      assert.ok(!worn.includes(other.root.slice(1)), `${file} wears ${other.root}, the root of ${other.file}`);
  }
  for (const { file, root } of SECTIONS)
    assert.match(read(file), new RegExp(`className="${root.slice(1)}"`), `${file} no longer opens on ${root}`);
});

test("the showcases share one width, and it leaves the project rail its room", () => {
  const globals = read("app/globals.css");
  assert.match(globals, /main\[data-project-rail\]\s*{\s*--showcase-w:/);
  // The rail is drawn from Tailwind's `xl` (80rem) up: the reserve starts there too.
  assert.match(read("app/(public)/_components/project-rail.tsx"), /hidden xl:block/);
  assert.match(globals, /@media \(min-width: 80rem\) {\s*main\[data-project-rail\] {\s*--showcase-w: min\(1240px, 100vw - /);
  for (const { name } of SHOWCASES)
    assert.match(read(`components/showcase/${name}.css`), /max-width: var\(--showcase-w\)/, name);
});

for (const { name, root } of SHOWCASES) {
  const css = read(`components/showcase/${name}.css`);
  const tsx = read(`components/showcase/${name}.tsx`);

  test(`${name}.css styles nothing outside ${root}`, () => {
    for (const prelude of topLevelSelectors(css)) {
      for (const selector of prelude.split(",").map((s) => s.trim())) {
        assert.ok(
          selector === root ||
            selector.startsWith(`${root} `) ||
            selector.startsWith(`${root}:`) ||
            selector.startsWith(`${root}.`) ||
            selector.startsWith(`${root}[`) ||
            selector.startsWith(`${root}>`) ||
            // Arkaik prefixes every class instead of nesting: `.arkc-card`.
            selector.startsWith(`${root}-`),
          `components/showcase/${name}.css: "${selector}" is not scoped under ${root}`,
        );
      }
    }
  });

  test(`${name}'s font families are its own`, () => {
    // Two showcases ship a DynaPuff, cut differently. Under one family name
    // the browser merges the faces and each section draws with whichever file
    // loaded last.
    const families = [
      ...css.matchAll(/@font-face\s*{[^}]*font-family:\s*["']([^"']+)["']/g),
    ].map((m) => m[1]);
    const prefix = root.slice(1).toLowerCase();
    for (const family of families) {
      assert.ok(
        family.toLowerCase().startsWith(`${prefix} `),
        `${name}.css declares "${family}" — prefix it, another showcase may ship the same family`,
      );
    }
  });

  test(`every file ${name} points at is in public/`, () => {
    const paths = new Set(
      // Only a path that OPENS a string or a url(): a docblock naming the
      // mockup under explorations/showcase/ is not an asset.
      [
        ...(css + tsx).matchAll(
          /["'`(](\/showcase\/[A-Za-z0-9_./-]+\.[a-z0-9]+)/g,
        ),
      ].map((m) => m[1]),
    );
    assert.ok(paths.size > 0, `${name} references no asset at all`);
    for (const path of paths) {
      assert.ok(
        existsSync(join(process.cwd(), "public", path)),
        `missing public${path}`,
      );
    }
  });

  test(`${name} carries its slug as the section's id`, () => {
    // The project rail links to `#<slug>`; a section without it is a dead row.
    assert.ok(
      /id=\{(props\.)?slug\}/.test(tsx),
      `${name}.tsx must set id={slug} on its root`,
    );
  });
}
