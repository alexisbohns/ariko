import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import {
  CAST, CAST_IDS, CENTRE_SCRIPT, CHIP, CLOUDS, DOT, LAYERS, PERCHES,
} from "@/components/clearing/data";
import * as roles from "@/components/alexis/roles.mjs";

/**
 * The clearing's promises, each of which passes `tsc` and `npm run build` while
 * quietly becoming false. Source text, data and one script-off render: the
 * component itself imports its `.css`, which the test runner cannot load.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const inPublic = (path: string) => existsSync(join(process.cwd(), "public", path));

const component = read("components/clearing/clearing.tsx");
const island = read("components/clearing/clearing-live.tsx");
const scene = read("components/clearing/scene.ts");
const css = read("components/clearing/clearing.css").replace(/\/\*[\s\S]*?\*\//g, "");

test("the island renders nothing at all", async () => {
  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { ClearingLive } = await import("@/components/clearing/clearing-live");
  assert.equal(renderToStaticMarkup(React.createElement(ClearingLive)), "");
});

test("the engine is fetched on its own, never with the page", () => {
  assert.match(island, /await import\("\.\/scene"\)/);
  assert.doesNotMatch(island, /^import .*(scene|alexis)/m);
  assert.doesNotMatch(component, /from ".*(\/scene|alexis)/);
});

test("Alexis does not depend on the clearing", () => {
  const files = readdirSync(join(process.cwd(), "components/alexis"), { recursive: true }) as string[];
  for (const file of files.filter((name) => /\.(mjs|mts)$/.test(name)))
    assert.doesNotMatch(read(`components/alexis/${file}`), /clearing/, file);
});

test("clearing.css styles nothing outside .clearing, and its keyframes are its own", () => {
  const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  assert.ok(names.length > 0);
  for (const name of names) assert.match(name, /^sc-/);
  const rules = css
    .replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "")
    .replace(/@(media|container)[^{]*\{/g, "");
  for (const [, prelude] of rules.matchAll(/([^{}]+)\{[^{}]*\}/g))
    for (const selector of prelude.split(",").map((s) => s.trim()))
      assert.match(selector, /^\.clearing($|[ .[])/, `"${selector}" is not scoped under .clearing`);
});

test("every picture is in public/", () => {
  const paths = [
    ...[...LAYERS, ...CLOUDS, DOT, CHIP].map((layer) => layer.src),
    ...["halo", "spears", "flames", "disc", "veils", "filaments", "rim", "moon", "diamond"].map((n) => `/clearing/sky/${n}.webp`),
    ...PERCHES.flatMap(({ name }) => ["far", "body", "near"].map((wing) => `/clearing/butterfly/${name}-${wing}.webp`)),
    ...CAST_IDS.flatMap((id) => [`/clearing/still/${id}.webp`, `/alexis/${roles[id].tenue}.webp`]),
  ];
  for (const path of paths) assert.ok(inPublic(path), `missing public${path}`);
});

test("a still stands exactly where its actor will", () => {
  assert.deepEqual(CAST.map((place) => place.id), [...CAST_IDS]);
  for (const { id, box } of CAST) assert.deepEqual([...box], roles[id].boite, id);
});

test("each of the seven says what he does, in both languages", () => {
  for (const { id, label } of CAST) {
    assert.match(label.en, /^Alexis .+/, id);
    assert.match(label.fr, /^Alexis .+/, id);
    assert.notEqual(label.en, label.fr, id);
  }
  // The rig's own data carries no project either: it ships to every visitor.
  assert.doesNotMatch(read("components/alexis/roles.mjs"), /projet/);
});

test("the page's name is a heading, since the letters are a picture", () => {
  assert.match(component, /<h1 className="sr-only">Ariko<\/h1>/);
});

test("a portrait window opens on the middle", () => {
  const track = { scrollWidth: 1316, clientWidth: 392, scrollLeft: 0 };
  new Function("document", CENTRE_SCRIPT)({ currentScript: { previousElementSibling: track } });
  assert.equal(track.scrollLeft, 462);
  // It reads its previous sibling, so it must stay right behind the track.
  assert.match(component, /<\/div>\s*<\/div>\s*(\{\/\*[^}]*\*\/\}\s*)?<script dangerouslySetInnerHTML=\{\{ __html: CENTRE_SCRIPT \}\} \/>/);
  // A template literal is what SWC has mangled before (lib/theme.ts).
  assert.doesNotMatch(CENTRE_SCRIPT, /\$\{|`/);
});

test("a portrait window scrolls sideways only, over the same stage", () => {
  const portrait = /@container clearing \(max-aspect-ratio: 23\/20\)\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
  assert.match(portrait, /overflow-x:auto;overflow-y:hidden/);
  assert.match(portrait, /--w:calc\(100cqh \* 16 \/ 9\)/);
  assert.match(css, /height:100svh/);
});

test("the two halves meet on shared names only", () => {
  // A literal attribute in the engine would survive a rename in the component, and the scene would silently stay still.
  assert.doesNotMatch(scene.replace(/"data-(alive|asleep)"/g, ""), /["'`[]data-/);
});
