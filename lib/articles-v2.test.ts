import { test } from "node:test";
import assert from "node:assert/strict";
import { isV2Shape, validateArticlesV2 } from "./articles-v2";

const HOST = { cloud: "ariko", folder: "beanstalk" };
const IMG = "https://res.cloudinary.com/ariko/image/upload/v1/beanstalk/x.png";
const essay = (over: Record<string, unknown> = {}) => ({
  slug: "feed-redesign",
  date: "2026-11-14",
  name: { en: "Redrawing the feed", fr: "Redessiner le fil" },
  content: { en: `Body\n\n![shot](${IMG})` },
  about: ["pbbls", "feed"],
  ...over,
});
const narrative = (over: Record<string, unknown> = {}) => ({ slug: "feed", content: "Now…", ...over });
const v = (body: unknown) => validateArticlesV2(body, { host: HOST });

test("isV2Shape keys on essays/narratives", () => {
  assert.equal(isV2Shape({ essays: [] }), true);
  assert.equal(isV2Shape({ narratives: [] }), true);
  assert.equal(isV2Shape({ plant: {} }), true);
  assert.equal(isV2Shape({ container: "pod:x" }), false);
  assert.equal(isV2Shape(null), false);
});

test("a valid essay and narrative pass", () => {
  assert.deepEqual(v({ essays: [essay()], narratives: [narrative()] }), { ok: true });
});

test("the payload must carry something", () => {
  assert.equal(v({}).ok, false);
  assert.equal(v({ essays: [], narratives: [] }).ok, false);
});

test("mixing the legacy shape in is refused", () => {
  const r = v({ essays: [essay()], container: "pod:pbbls" });
  assert.deepEqual(r, { ok: false, error: "container is a legacy key — v2 takes essays, narratives and plant only" });
});

for (const key of ["state", "visibility", "kind", "type", "parents", "exhibited"]) {
  test(`refused key on an essay: ${key}`, () => {
    const r = v({ essays: [essay({ [key]: null })] });
    assert.deepEqual(r, { ok: false, error: `feed-redesign: ${key} is not accepted on this door` });
  });
  test(`refused key on a narrative: ${key}`, () => {
    const r = v({ narratives: [narrative({ [key]: "x" })] });
    assert.deepEqual(r, { ok: false, error: `feed: ${key} is not accepted on this door` });
  });
}

test("essay fields", () => {
  assert.match((v({ essays: [essay({ slug: "Bad Slug" })] }) as { error: string }).error, /slug must match/);
  assert.match((v({ essays: [essay({ date: "14/11/2026" })] }) as { error: string }).error, /date is required \(YYYY-MM-DD\)/);
  assert.match((v({ essays: [essay({ name: "  " })] }) as { error: string }).error, /name is required/);
  assert.match((v({ essays: [essay({ content: " " })] }) as { error: string }).error, /content is required/);
  assert.match((v({ essays: [essay({ about: [] })] }) as { error: string }).error, /omit it for an essay about the whole plant/);
  const { about: _omit, ...plantLevel } = essay();
  assert.deepEqual(v({ essays: [plantLevel] }), { ok: true });
  assert.match((v({ essays: [essay({ about: ["pod:pbbls"] })] }) as { error: string }).error, /about takes bare slugs/);
  assert.match((v({ essays: [essay({ about: ["feed", "feed"] })] }) as { error: string }).error, /about repeats feed/);
  assert.match((v({ essays: [essay(), essay()] }) as { error: string }).error, /duplicate essay slug: feed-redesign/);
});

test("a narrative's pod is a bare slug", () => {
  assert.deepEqual(v({ narratives: [narrative({ pod: "pbbls-web", name: "Feed" })] }), { ok: true });
  assert.match((v({ narratives: [narrative({ pod: "pod:pbbls-web" })] }) as { error: string }).error, /feed: pod must be a bare pod slug/);
});

test("narrative fields", () => {
  assert.match((v({ narratives: [narrative({ content: "" })] }) as { error: string }).error, /content is required/);
  assert.match((v({ narratives: [narrative(), narrative()] }) as { error: string }).error, /duplicate narrative slug: feed/);
});

test("images: every content part is checked, in both languages", () => {
  const r = v({ essays: [essay({ content: { en: "ok", fr: "![x](https://example.com/a.png)" } })] });
  assert.equal(r.ok, false);
  assert.match((r as { error: string }).error, /^feed-redesign: content\.fr: https:\/\/example\.com\/a\.png is not hosted by Ariko/);
  const n = v({ narratives: [narrative({ content: "![x](./a.png)" })] });
  assert.match((n as { error: string }).error, /^feed: content: \.\/a\.png is not hosted by Ariko/);
});

test("unknown keys are refused by name", () => {
  assert.deepEqual(v({ essays: [essay({ descripton: "x" })] }), {
    ok: false,
    error: "feed-redesign: unknown key descripton",
  });
  assert.deepEqual(v({ narratives: [narrative({ date: "2026-11-14" })] }), {
    ok: false,
    error: "feed: unknown key date",
  });
});

test("an essay's problems with several images come back in one message", () => {
  const r = v({ essays: [essay({ content: "![a](https://a.test/1.png) ![b](https://b.test/2.png)" })] }) as { error: string };
  assert.match(r.error, /1\.png is not hosted by Ariko.*; .*2\.png is not hosted/);
});

test("staging: a typo in a block is refused by name, with the essay and the half", () => {
  const md = `Body\n\n:::figure{size=xl}\n![shot](${IMG})\n:::`;
  const r = v({ essays: [essay({ content: { en: "ok", fr: md } })] }) as { error: string };
  assert.equal(r.error, "feed-redesign: content.fr: figure: size=xl is not one of s, m, l, wide");
  const n = v({ narratives: [narrative({ content: ":::warning\nCareful.\n:::\n\n:::quote\nWords.\n:::" })] }) as { error: string };
  assert.match(n.error, /^feed: content: :::warning is not a staging block .*; quote: by is required$/);
});

test("staging: an SVG outside a figure is refused even when Ariko hosts it", () => {
  const svg = "https://res.cloudinary.com/ariko/image/upload/v1/beanstalk/clock.svg";
  assert.deepEqual(v({ essays: [essay({ content: `:::figure\n![clock](${svg})\n:::` })] }), { ok: true });
  const r = v({ essays: [essay({ content: `![clock](${svg})` })] }) as { error: string };
  assert.equal(r.error, `feed-redesign: content: ${svg}: SVG is accepted only inside :::figure`);
});

test("the plant's own narrative: content, an optional description, nothing else", () => {
  const err = (plant: unknown) => (v({ plant }) as { error: string }).error;
  assert.deepEqual(v({ plant: { content: { fr: "Texte" }, description: { fr: "Ligne" } } }), { ok: true });
  assert.match(err("x"), /plant must be an object/);
  assert.match(err({}), /plant: content/);
  assert.equal(err({ content: "x", slug: "pbbls" }), "plant: unknown key slug");
  assert.equal(err({ content: "x", visibility: "public" }), "plant: visibility is not accepted on this door");
  assert.match(err({ content: { fr: "![a](https://elsewhere.test/a.png)" } }), /^plant: content\.fr: /);
  assert.match(err({ content: { fr: ":::callout\nopen" } }), /unclosed/);
});

test("a blank half of the plant's narrative is refused: it would erase the stored one", () => {
  assert.deepEqual(v({ plant: { content: { en: " ", fr: "Texte" } } }), {
    ok: false, error: "plant: content.en is blank — omit it to keep what is stored",
  });
  assert.equal(v({ plant: { content: "x", description: "" } }).ok, false);
});
