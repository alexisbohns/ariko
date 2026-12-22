# CLAUDE.md — working in the Ariko repo

Ariko is a personal "central node": a portfolio on a botanical content model
(`Plant → Pod → Bean`, with `Sprout` journal entries about them and inbox
`Seed`s), Next.js 15 / React 19 / TypeScript / MongoDB.

Both zones run on the design system: Tailwind v4 + shadcn on **Base UI**
(`components.json`, preset `b3vqDobYF1` — style `base-nova`, neutral base /
green theme, large radius, lucide). Body face is Inclusive Sans, display face
Geist Mono, wired through `--font-inclusive-sans` / `--font-geist-mono` in
`app/globals.css`.

- Primitives live in `components/ui/`. Add more with
  `npx shadcn@latest add <name>` — never hand-roll one the registry already has.
- Chrome belongs to the zones, not the root layout: `app/(public)/(chrome)/layout.tsx`
  and `app/admin/(chrome)/layout.tsx` + `app/admin/_components/admin-chrome.tsx`
  (three clusters: the Ariko mark and the plant switcher top-left, a floating
  icon rail on the left edge, and the public-site and log-out icon buttons
  top-right — and the rail changes shape with the scope, per the scope rule
  below). The root layout owns only the document shell and the fonts.
  **Both zones spell "this page has no chrome" as a route group, and in
  the admin that is a privacy boundary rather than a tidiness one**: the chrome
  layout reads the garden to compose the plant switcher's marks, and it hands
  them to a client island — so they are serialized into the flight payload and
  inlined in the HTML *before* the island can decline to render. The admin
  chrome used to withdraw on `/admin/login` with an early `return null` while
  the layout above it read anyway, which published every plant, logo URL and
  visibility to an anonymous `curl` of the one route `middleware.ts` lets
  through. `login/` is now the one routeable thing left outside
  `app/admin/(chrome)/`; `lib/admin-login-layout-source.test.ts` pins it.
  A route group's name is invisible to the URL, so no admin URL and no
  middleware matcher changed.
- **Four things the two zones now DRAW FROM ONE FILE** (the shared-surfaces
  slice, [`specs/2026-09-06-shared-surfaces-design.md`](docs/superpowers/specs/2026-09-06-shared-surfaces-design.md)).
  All four are **server-safe** — no `"use client"`, no `lucide-react` — which is
  the property that lets one file serve `app/(public)` and an admin client island
  at the same time. Adding either to one of them breaks the public zone silently:

  - `components/chrome-plate.ts` — the plate every floating cluster wears.
  - `components/chrome.tsx` + `lib/chrome-magnet.ts` — the cluster itself.
    `Chrome` takes a **magnet** (eight edge positions) and an orientation;
    `ChromeLink` / `ChromeItem` / `chromeItemClass()` are the ghost icon-buttons.
    The hover label is CSS, and the side it opens toward is **derived from the
    magnet** rather than passed. `ChromeLink` takes its anchor as `as` — the
    admin passes `next/link`, the public zone takes the default `<a>` — which is
    the shared-surfaces rule doing exactly the work it exists for: one geometry,
    and what differs is a parameter. `lib/server-safe-source.test.ts` enforces
    the rules above **plus** the `next/link` ban, because every violation passes
    `tsc`, `npm test` *and* `npm run build`.
  - `components/page-column.tsx` — `READING_COLUMN` is the same string in both
    zones, which is what makes the author's column the visitor's column.
    `resolveColumn()` in `lib/admin-nav.ts` picks it: a section index is
    `WIDE_COLUMN`, the welcome page is too — it holds two tables — and
    everything else reads — except the garden map, which is `bleed`: no column at
    all (see the garden-map bullet). There is no `bare` any more: login left the chrome
    group, so `resolveColumn`'s only caller can no longer be asked about it,
    and a special case for a path that cannot arrive is dead code reading as a
    live rule. Chrome clearance goes **outside** the measure, never inside it.
  - `components/plant-header.tsx` and `components/entity-card.tsx` — the entity
    head and the entity card. Each takes slots or one extra prop where the admin
    genuinely shows more (`refText` on a card in the editor), and nothing else.
    The head's `mark` is OPTIONAL, which is what lets a sprout — which has no
    logo and wants no monogram — draw its name, description and facts from the
    same file a plant does. Absent is a statement about the entity, never a mark
    that failed to load. It is in `lib/server-safe-source.test.ts` now, which it
    should have been from the day it was written.

  The rule these four share: **if the admin and the public site draw the same
  thing, they draw it from the same file, and what differs is a parameter.**
  Anything new that floats at an edge, sets a measure, or renders an entity
  belongs here too — grep for the name rather than copying the classes.

## Script, by zone

**The public zone is progressively enhanced.** Every page reads, every link
navigates and every media item is reachable with script off. Islands add — a
reading position, a lightbox, a filter that narrows without a reload — and
never replace. A component the public zone renders must not carry
`"use client"` unless it renders nothing until it mounts, and must never be the
only route to anything.

`lib/server-safe-source.test.ts` **is** that rule, not a restatement of it: it
pins the list of public-rendered files, it forbids `lucide-react` (one import
is one client boundary, via an `Icon.mjs` carrying the directive), and it
forbids `node:` imports. **Add a file to it the day you write it.**
`app/(public)/(chrome)/sprout/[slug]/page.tsx` is the first PAGE on the list,
per the journal spec; a page that imports only listed components is otherwise
kept honest by them. All three violations pass `tsc`, `npm test` and `npm run build` while quietly costing the
public site its navigation or its media list — which is how a stock
`"use client"` on `components/ui/table.tsx` shipped 8.5 kB to every prose page
for twenty slices. `components/public-icons.tsx` is the way around lucide in
the chrome; `components/chrome.tsx` does its hover labels in CSS for the same
reason, with the accessible name on the control's `aria-label`.
`components/staging/*` — the five staged blocks and their image, rendered on
every prose page — joined the list with the staging grammar, and the admin
editor's node views draw their previews from those same files, so one slip
there costs the public zone a boundary and leaves the preview and the page
drawn alike, wrongly. They add no island.

Today the public zone has FIVE islands (two of them draw nothing: the
showcases' gesture island and the clearing's — see their bullets below). `components/toc-rail.tsx` (1.2 kB) is
the mild one — `lib/toc-mount.test.ts` pins that it renders nothing until it
mounts, so script-off the page is byte-for-byte what it was.

`app/(public)/_components/screen-lightbox.tsx` is built to the same standard,
on the plant page only: it opens an exhibited screen large, with its legend,
arrow keys, prev/next and a swipe. Script-off it costs **nothing but itself** —
every screen in `components/screen-strip.tsx` is already a real `<a href>` to
the full image, server-rendered by the gallery, and the island only
INTERCEPTS a plain left click on one (a modified click still opens the image
the way the visitor asked). It finds those anchors by `SCREEN_ANCHOR_ATTR`
from `lib/screen-lightbox.ts`, which both sides import, so the island supplies
no destination of its own. Rename the attribute on one side and every screen
quietly falls back to the bare image — safe, and therefore silent, which is
why `lib/screen-lightbox-mount.test.ts` (nothing rendered, no `href`, the
shared constant) and `components/screen-strip.test.tsx` (the attribute is on
every anchor) pin the two halves. Base UI's Dialog does the focus trap and
Escape. It adds about 7 kB gzipped over the public chrome layout. Next's
rounded first-load figure for `/plant/[slug]` moves from 103 kB to 144 kB,
because it counts chunks the layout already loaded.

`app/(public)/_components/preferences-menu.tsx` is the second by age, and the one
that COSTS something: it replaced the language pill, so **a visitor with
scripting off no longer has a language switch**. That is a real narrowing of
this zone's promise and is written here rather than discovered. It was taken
deliberately — a menu is a client component by construction in Base UI, and
hand-rolling a CSS disclosure to keep the island count at one would break the
older and more load-bearing rule (never hand-roll a primitive the registry has)
to satisfy a rule that was never absolute. Everything else the zone promises is
untouched: every page reads, every link navigates, every media item is
reachable. Unlike the rail it is NOT mount-gated — chrome that arrives late
reads as broken — so its trigger is in the server HTML, which
`lib/preferences-a11y.test.ts` pins. It takes the public chrome layout's client
chunk from 2.35 kB to 11.9 kB raw; Next's rounded first-load figure for
`/beanstalk` reads 105 kB either way.

That island imports `lucide-react` directly, and that is the lucide rule working
rather than being broken: the ban is on lucide in a SERVER-SAFE file, where one
import is one boundary under every public page. A declared client boundary
holding one cluster is where an icon is allowed to come from.

The theme the two zones share is `lib/theme.ts` — a named vocabulary like
`lib/plant-status.ts`, plus `THEME_SCRIPT`, a bare blocking `<script>` in the
root layout's head. It is a STRING and not a component on purpose (it must run
before first paint, in both zones), which means the compiler cannot see inside
it: rename the storage key or change the `dark` class and `tsc`, `npm test` and
`npm run build` all pass while the theme silently stops working.
`lib/theme-script.test.ts` is the only thing that reports it. The minifier can
break it too, with the source still correct. Built from `${}` templates, the
string shipped unparseable, because SWC's compressor folds `+`-joined templates
and drops text between them (#112). So it is plain `+` between quoted strings,
and that test runs it through the production minifier as well as executing it.
The theme is
localStorage and never a cookie, which is why a theme choice costs no
navigation and why the server can never name one.

**The admin zone is a JavaScript application.** Server actions are the write
path and a server-rendered `<form action>` is the default form, because both
are less code and are testable without a browser — not because script is
forbidden. That is also why `components/ui/native-controls.tsx` stays: 49 lines
that let six metadata forms keep a styled `<select>` and radio without becoming
islands. Reaching for the Base UI Select/RadioGroup/Checkbox composites there
would turn five server components into client ones and write more code, which
is the opposite of the reason the default exists.

Client state, hotkeys, popovers, sheets, editors and pickers are ordinary tools
here and need no justification paragraph. Use the registry's primitives,
including the client ones — `npx shadcn@latest add <name>` rather than
hand-rolling what the registry already has.

**A write never mis-saves from a partial form.** When a form's controls live
inside an island, the island also owns the submit, and the action refuses a
payload lacking the island's intent marker (`__ready`, checked by
`buildMediaPatch`, `buildPlantLogoPatch`, `buildBeanCoverPatch`,
`buildScreenImagePatch` and `buildNewScreenInput`). This is what makes an
unmounted island **inert** rather than **destructive**: a form that is nothing
but the picker renders no submit button script-off, because a server-rendered
button there would post an empty media list, and an empty list is
indistinguishable from a deliberate clear-all. It would silently delete every
stored image.

A form carrying its own fields *plus* an island's submit is admissible only
where it **creates** — a record that never came into existence loses nothing
and mis-saves nothing (`app/admin/_components/screen-create-form.tsx`, and
`lib/screen-create.ts`'s docblock argues it at the write path). Two details
there are load-bearing: **two** text inputs rather than one, because a lone
text input in a button-less form submits on Enter, and the `__ready` refusal
regardless. Widening this shape to a form that EDITS would be a different
decision, and a worse one.

`lib/media-picker-mount.test.ts` pins the data-loss half.

## Rules the tests pin, and why

These are not about script, and they are the easiest things in the repo to
delete by accident — each one passes `tsc`, `npm test` and `npm run build`
while quietly becoming false.

- **Exhibiting and publishing are one act.** A screen is private at birth, so
  `writeExhibition` writes `visibility: "public"` beside `exhibited: true` and
  reverses both on withdrawal. An author who had to flip visibility separately
  would produce, as the commonest mistake, a screen marked for a strip it
  cannot appear on.
- **The strip requires both facts.** `filterPublic` enforces privacy,
  `Dataset.exhibitionForPlant` enforces the editorial opt-in, and **neither
  re-checks the other's** — which is why a screen made public by some other
  route never silently appears on a plant page. The renumbering half of the
  write is filtered on `exhibited: true` for a related reason: a reorder
  computed against a stale strip would republish a screen someone had just
  withdrawn.
- **No enum writes on the click that opens it.** Six fields work this way now
  — a plant's `status` and `visibility`, a sprout's `state` and `kind`, a
  bean's `visibility` and a pod's. The icon opens
  the vocabulary as a list of native radios, the author picks a member, and a
  Save button commits it — disabled until the pick differs from what is stored,
  so the second click is a confirmation rather than a formality. A one-click
  flip was the first shape tried and the wrong one: a stray click on the globe
  unpublishes a project, and the undo is another stray click on the same pixel.
  The sprout's `state` earns the rule hardest — publishing makes its plant
  public. All six post **a named member of a vocabulary**
  (`lib/plant-status.ts`, `lib/plant-visibility.ts`, `lib/sprout-state.ts`,
  `lib/sprout-kind.ts`) which the action re-validates rather than trusting.
  The Meta sheet still carries `status` as a hidden input because
  `buildPlantMetaPatch` reads an absent status as `active`, so dropping the
  field would silently reactivate an inactive plant on every name edit. A
  sprout's `date` opens the same way but is **not** an enum and does not
  inherit the guard: there is no vocabulary to draw as radios, so the popover
  holds one field and a plain Save — what the author typed is on screen, which
  is the confirmation the radios otherwise have to manufacture. It still
  posts through a **shape** module the action applies rather than a vocabulary
  it picks from: `lib/sprout-date.ts` rejects a date that is not `YYYY-MM-DD`,
  because one that is merely non-empty sorts the sprout to the bottom of every
  timeline the garden builds. That is the argument for a module for a field
  with no vocabulary: the shape is load-bearing even when the value is
  free-form. A sprout's `kind` was such a field until it became the fifth
  enum — a stored `"digest "` drew identically to `"digest"` and escaped the
  digest's cascade exemption, so publishing it flipped a curated private bean
  public — which is why the vocabulary is closed in `lib/sprout-kind.ts` and
  `shouldCascadePublish` keys on a member rather than a string. A bean's
  `tags` is the second free field to earn the shape argument, through
  `lib/bean-tags.ts`: the garden's tag
  filters compare with `===` and do not trim either, so a stored `" ariko"`
  draws identically to `"ariko"` in every badge and matches nothing at all —
  the tag exists, looks right, and filters to an empty list. A bean's
  `visibility` is the fourth enum, and the one that does NOT cascade in either
  direction: downward privacy is a read-time projection, so going private needs
  no write beneath, and going public must not republish sprouts that were held
  back on their own terms. A pod's `visibility` is the sixth, with the same no-cascade
  rule, and the only door a pod has to the public site: since the journal
  model a published sprout flips its plant and nothing beneath it, a pod is
  private at birth, and `filterPublic` drops a bean whose only parent is a
  private pod —
  so before `setPodVisibilityAction` a published bean in a planted pod was
  invisible with nothing failing. The bean head and the pod page draw the
  radios from one file, `app/admin/_components/visibility-form.tsx`.
- **A sprout's plant is derived, never stored.** `resolveSproutPlant`
  (`lib/data.ts`) is the one derivation: `about` names the pods and beans an
  entry is about, every ref rolls up to a plant, and the sprout HAS a plant
  only when all of them roll up to the same one — with `about` empty, its one
  `plant:` parent. `filterPublic`, `buildDataset`, `publishCascade` and
  `resolveAnchor` (`lib/sprout-anchor.ts`, the write-side validator behind
  `setSproutAboutAction` and seed promotion) all call it, and nothing
  re-derives, so no two pages can answer "whose entry is this" differently.
  A sprout carries `about` OR a `plant:` parent, never both:
  `updateSproutAnchor` sets one field and unsets the other in a single write,
  because a stale `parents` beside a real `about` is a second source of truth
  that drifts the day a bean moves pod. An ambiguous sprout — refs rolling up
  to two plants — is unresolvable on every read and dropped by the
  projection: fail-closed, never picked for. Publishing flips the derived
  plant and nothing beneath it (a bean's visibility is editorial, and going
  public must not republish a feature held back on its own terms), and there
  is no unpublish cascade at all: a plant stays public once chosen, and a
  delete changes no visibility. `lib/data.test.ts`, `lib/visibility.test.ts`
  and `lib/sprout-anchor.test.ts` pin the derivation, the projection and the
  validator; `lib/sprout-hero-a11y.test.ts` pins that `kind` opens as radios
  under the enum rule above.
- **A screen's image cannot be cleared**, because `Screen.image` is required —
  the one rule `buildScreenImagePatch` has that its three siblings lack.
- **An article's halves are edited one at a time, and the URL names which.**
  `?lang=fr` on the sprout, plant-narrative and pod pages opens the editor on
  the French half (`lib/edit-lang.ts`); every page opens in English and the
  choice is never a cookie, so a URL always says which half is on screen. The
  load is `editorHalves` — STRICT per half, so an empty French body opens
  empty with "Start from English" floating over it (out of flow: it vanishes
  on the first keystroke and must not move the caret), never as the English
  body wearing a French label — and `buildContentPatch` takes `lang` as a
  REQUIRED parameter and carries the other half back verbatim. The content
  actions treat an absent `lang` as English (a tab open across the deploy) and
  refuse an unknown one. `ProseEditor`'s `save` posts `lang` itself, from
  `langSwitch.current`, after the `hidden` loop so it wins — the editor posts
  the half it is DRAWING, so the switch, the spellcheck and the save cannot
  disagree. The three pages' own `hidden.lang` is belt-and-braces on top of
  that, covering a caller with no switch at all. Every save on the sprout page,
  not only the body, lands back on the half it came from. The EN/FR switch is
  dead while the editor is dirty, saving, or uploading an image, because the
  editor has no `beforeunload` guard — dead but perceivable: no `href`, still
  a focusable `role="link"` with `aria-disabled` and a "Save first" description.
  `extractRefs` reads BOTH halves, so a card embedded only in French still
  mirrors into `relations`. The admin's `lang` shares its name with the public
  zone's, which is safe only because `middleware.ts`'s language branch never
  sees an `/admin` path. `lib/admin-lang-middleware.test.ts`,
  `lib/content-actions-lang-source.test.ts`,
  `lib/sprout-lang-redirect-source.test.ts` and `lib/edit-lang-source.test.ts`
  pin it.
- **The Exhibition panel composes no payload.** Its contents are
  server-rendered by `app/admin/(chrome)/plant/[slug]/page.tsx` and handed down
  as a prop, exactly as `metaForm` / `roleForm` / `logoForm` are, so
  `plant-rail.tsx` learns no field name.
  `lib/exhibition-panel-source.test.ts` pins it.
- **An entity rail composes no payload, and its panels stay mounted.**
  `app/admin/_components/entity-rail.tsx` takes ids, labels, icons and
  `ReactNode`s; every panel is server-rendered by the page and handed down,
  exactly as `metaForm` and the Exhibition panel are.
  `lib/entity-rail-source.test.ts` pins the shell *and* each panel, and it
  matters more than its sibling because one of these panels is a delete. The
  panels do **not** unmount on close — they go `inert` and translate off-screen
  — which is the one place the popovers' rule that an abandoned pick is not a
  pending write is deliberately inverted: `MediaPicker` uploads to Cloudinary
  before Save, so unmounting on a mis-click would strand assets
  `npm run check:orphans` then has to sweep. Hand-rolling a dismissible surface
  instead of taking `Dialog.Root` — correctly, since the page behind it stays
  live — means re-supplying the two halves that are not about modality: Escape
  dismisses, and closing puts focus back on the trigger when focus was inside
  the panel (or already on `document.body`), without which `inert` swallows the
  Close button, focus falls to `document.body`, and the next Tab restarts at the
  top of the document — but never when the author had clicked back into the
  page, where taking focus would steal the caret from the prose. The rail also
  hosts PAGE panels: `useRailPanel()` (`app/admin/_components/rail-panel.tsx`)
  lets something inside the page — a staged block in the editor — open a panel
  in the same `PanelShell`, one panel at a time across both kinds. A page panel
  is the opposite case to the media picker and UNMOUNTS on close, because its
  draft is meant to be discarded. Every page that renders the prose editor
  renders an `EntityRail` (the narrative and pod pages with no items) so a block
  always has its host; `lib/entity-rail-source.test.ts` pins that and the API's
  shape, `lib/staging-panel.test.tsx` the behaviour. The page makes room with a **relative
  offset**, never a transform: `transform` makes the wrapper a containing block
  for its `position: fixed` descendants, and the wrapper holds the whole page
  body — so a panel opening dropped the editor's floating commit to the end of
  the article and threw its `@` / `/` menu 224px from the caret — both gated on
  a panel being open and on the viewport, so every check passed. `right-56` moves
  the same 224px in the same direction, is applied after layout so nothing
  re-flows under the caret, and establishes no containing block. Padding is not an option at all, since the page renders inside
  `READING_COLUMN` and a right padding there squeezes the editor to ~320px. The
  offset is gated at 1216px because below that width no offset both clears a
  448px panel and keeps a 768px column on screen.
- **An icon crossing from a server component to a client one needs a declared
  boundary.** `RailItem.icon` is a `ComponentType` and an entity page is a
  server component, so importing `FileCode2` straight from `lucide-react` there
  puts a bare function in the flight payload, React refuses to serialize it, and
  the page 500s on every request. No per-icon module in the package carries the
  directive, so `app/admin/_components/rail-icons.ts` does: re-exporting from a
  file that is a client boundary is what registers each icon as a client
  reference. `RAIL_PAGES` in `lib/entity-rail-source.test.ts` is the only thing
  in the repo that reports the mistake — every page using the rail is
  `force-dynamic`, so `next build` never renders one and `tsc`, `eslint`,
  `npm test` **and** `npm run build` all pass. This is not the public zone's
  lucide rule turned around: there the client boundary is the thing to avoid
  entirely, here it is wanted and merely has to be spelled where the icon is
  named. `app/admin/_components/section-icons.ts` needs none of this only
  because both of its importers are already client components.
- **The screen sheet's slot imports the page's own module.**
  `app/admin/(chrome)/@sheet/(.)screens/[slug]` wraps
  `app/admin/(chrome)/screens/[slug]/page.tsx` rather than reimplementing it,
  and every tile, prev, next and close is a real `href` — never
  `router.back()` — so the same click is an ordinary navigation when
  interception does not happen.
  `lib/screen-sheet-source.test.ts` pins both halves. Interception needs a
  client-side navigation, which is why the library reached for `next/link`
  first — but it is no longer the only place: **the admin chrome navigates
  client-side too**, see the rule below.
- **The admin navigates client-side, and the public zone does not — out of one
  `ChromeLink`.** Every admin nav item is a `next/link`; the public zone's are
  plain `<a>`. The difference is `ChromeLink`'s `as` parameter, and it is a
  parameter rather than an import because `components/chrome.tsx` is
  server-safe: `next/link` is a client component, so reaching for it *there*
  would put a client boundary under every public page — the
  `components/ui/table.tsx` regression again, arriving by a door neither the
  `"use client"` check nor the `lucide-react` check watches.
  `lib/server-safe-source.test.ts` now watches it for every server-safe file
  on its list. The admin's hard navigations were a POC-era fossil and cost 284–358 ms
  of visibly broken chrome per click: a white frame, the plant switcher's logo
  flashing its monogram (Base UI's `Avatar.Image` starts `idle` and only calls
  `new Image()` from a layout effect, so the `<img>` is never in the server
  HTML), and the search icon arriving last. A soft navigation does not fix
  those three — it keeps the layout and its islands **mounted**, so there is no
  frame in which the chrome is half-built. `app/admin/_components/admin-chrome.tsx`
  carries the measurements.
- **The layout above every admin page reads twelve plants, not the garden.**
  `loadPlantMarks` (`lib/store.ts`), not `loadRawGarden` — still live, per the
  garden rule below, and narrowed only in WHAT it reads. The chrome needs
  `slug`, `name`, `logo.url` and `visibility` for twelve plants; `loadRawGarden`
  answered that with six unfiltered collection scans — 421 KB, ~130 ms warm,
  most of it sprout markdown bodies and pod narrative — to compose 1.6 KB of
  marks, and it did so above **every** admin page, where its `await` gates the
  first byte. The projection is spelled as the four fields rather than as an
  exclusion, so adding a field to the switcher means widening it deliberately
  rather than by default.
- **The garden map is a read-only, live-garden reader, and a `bleed` page.**
  `/admin/map` ([`specs/2026-11-15-garden-map-design.md`](docs/superpowers/specs/2026-11-15-garden-map-design.md))
  draws `Plant → Pod → Bean` with draft sprouts as leaves and inbox seeds as one
  count leaf per parent ("62 seeds", linking to the plant-level inbox) — 62
  individual seed nodes made the map unreadable — laid out as a bloom: plants as
  pills (a round logo medallion and a 24px name) in a row, each plant's pods and
  beans hanging below on soft Bezier edges, every bean stack centred in its
  column under its pod (nothing indented), and a plant's own beans fanning out as
  a grid of tiles; pods show their cover, beans a square thumbnail
  (`MapNode.image`, a ready Cloudinary thumbnail from the builder, drawn as a
  plain lazy `<img>`; no image draws an initial) — each card a stretched link
  whose name stays the one tab stop, with `stats` weighted by that
  count. What
  waits is an amber ring *and* the word "Waiting"; what is missing is a chip.
  `lib/garden-map.ts` decides every flag and `lib/garden-map-layout.ts` (a deterministic
  column layout, on the server) every coordinate, so `app/admin/_components/garden-map.tsx` is
  a thin island that imports **types only** from them — `lib/garden-map.ts`
  reaches `lib/data.ts` and so `node:fs`, which fails the build from a client
  file. It reads `loadRawGarden` and `listSeeds`, never the cache, because a map
  of "what waits" that lagged a write shows a garden you already changed. The
  canvas has no write path: each node is a `next/link` to the page where the
  decision lives, and for a plant, pod, bean or sprout a soft click opens THAT
  PAGE in a side sheet over the map ([`specs/2026-11-15-map-entity-sheet-design.md`](docs/superpowers/specs/2026-11-15-map-entity-sheet-design.md)):
  five `(..)` interceptors under `map/@entity/` wrap the standalone page modules
  and `MapSheet` draws the frame. **The slot is under `map/`, not `(chrome)/@sheet/`,
  and that is the point** — an interceptor at the chrome level would turn every
  link to a bean in the tables, the palette and the lineage chrome into a sheet.
  Four things in it pass `tsc`, `npm test` and `npm run build` while being
  broken, and `lib/map-sheet-source.test.ts` pins each: the frame is a
  `transform`ed box (with the scroller a separate inner box) so the rail, its
  panel and the editor commit land inside it; `@entity/page.tsx` renders nothing
  because without a route that matches the map the sheet stays open after Close;
  **`AdminMain` takes its column from the active layout SEGMENT, not the URL**
  (the sheet's URL is `/admin/bean/x`, and a column that followed it would change
  `<main>`'s tree shape and remount the map, the sheet and any editor in it,
  dropping an unsaved draft); and a dirty editor marks itself
  `data-editor-dirty`, so a close or a node click asks first. The `@` / `/` menu
  is portalled to `document.body` for the same containing-block reason. In
  `next dev` the interception table is built at startup: restart the dev server
  after adding the first interceptor or nothing intercepts. The map is the one
  route `resolveColumn` calls `"bleed"` — a canvas in a
  1024px column defeats itself — so `AdminMain` gives it `fixed inset-0 z-0`
  under the chrome's `z-40` plates. A published sprout is **not** drawn (a
  hairball) but still counts toward "bean has no journal", and a machine-
  projected bean is exempt from every gap. A draft sprout whose plant does not
  resolve (ambiguous or dangling) still links to every pod and bean its `about`
  names that exists, and falls to the Unrooted node only when it names nothing
  that does. Seeds resolve against the whole garden first and the scope filters
  them afterwards, so the most specific suggestion wins the same way in every
  scope. `lib/garden-map.test.ts` pins the rules,
  `lib/garden-map-source.test.ts` the boundary.
- **A showcase is a plant's own section on the home page, and only its art is
  its own.** `showcaseFor(slug)` (`components/showcase/registry.ts`) hands
  `app/(public)/page.tsx` a section for `pbbls`, `lasource` and `arkaik`; every
  other plant keeps the generic one, and the page — reading the public
  dataset — still decides whether a plant is drawn at all, so a private plant
  named in the registry stays off the page. The facts are Ariko's: name,
  description, `/plant/<slug>` and the plant's first link arrive resolved as
  `ShowcaseProps` (strings, never a `Plant` — `lib/data.ts` opens with
  `node:fs` and a showcase is server-safe). "Since 2026" is hard-coded in each
  section until the model has the field. Adding one is a component, a
  stylesheet, its assets under `public/showcase/<name>/` and a line in the
  registry. These things pass `tsc`, `npm test` and `npm run build` while being
  broken, and `lib/showcase-source.test.ts` pins each: the stylesheet is plain
  global CSS written against generic names (`.stage`, `.phone`, `.band`), so
  **every rule is scoped under the section's root class** or it restyles
  another project's section; **font family names are prefixed per showcase**
  (`"Lsc DynaPuff"`, `"Arkc DynaPuff"` — two cuts of one family under one name
  merge, and each section draws with whichever file loaded last); every
  `/showcase/…` path named exists in `public/`; and the root carries
  `id={slug}`, which is what the home page's project rail links to. Two more
  are about sharing one page: **a root class is nobody else's class** — the
  clearing's was `.sc`, so were Pebbles' small caps, and three captions became
  sky-blue boxes one screen high — and every section is capped by
  `--showcase-w` (`app/globals.css`), which keeps the rail's room clear. The
  galleries are script-free — radios and `<label for>` for Pebbles and La
  Source, a scroll-snap track with `#anchor` pager links for Arkaik — and
  `components/showcase/enhance.tsx` is the one island: it renders `null` and
  adds the two gestures HTML cannot spell, found by attribute
  (`data-showcase-pan` pans the track instead of dragging the page to the
  anchor, `data-showcase-swipe="<radio name>"` turns a swipe into the next
  radio). The rail (`app/(public)/_components/project-rail.tsx`) is the shared
  `Chrome` at the `left` magnet holding plain `#slug` anchors, drawn from `xl`
  up, inside the box that holds the projects so that it arrives with the first
  one and never floats over the clearing; its smooth scroll is CSS in `app/globals.css`, scoped by
  `main[data-project-rail]` so no prose page's in-document links change.
- **The clearing is complete before its script, and Alexis is a guest in it.**
  The home page opens on the mark standing in a glade
  ([`specs/2026-12-22-clearing-design.md`](docs/superpowers/specs/2026-12-22-clearing-design.md)):
  `components/clearing/clearing.tsx` is server-safe and draws everything at
  rest, a still of each of the seven Alexis included;
  `clearing-live.tsx` renders `null`, waits for idle and `import()`s the engine
  (`scene.ts`, `components/alexis/`), which puts a living canvas over each still
  and hides it only then. A static import there puts the rig in every visitor's
  first load; a control rendered by the island is missing script-off. Placement
  is `components/clearing/data.ts`, read by both halves, and a place's `box`
  must equal its role's `boite` or the still and the actor jump at the swap.
  Framing is CSS only: a landscape window fits the 1600 × 900 stage and the
  pictures' bleed fills the rest; a portrait one keeps **the same landscape
  stage** at the full `100svh` and scrolls it sideways, opened on its middle by
  `CENTRE_SCRIPT`, which reads its previous sibling — so nothing may stand
  between the two. There is no portrait staging, on purpose. The track scrolls
  on x only, so a vertical swipe stays the page's. An actor's label says what
  he does and never names a project: a plant may be private.
  `components/alexis/` is not the clearing's: he is meant to turn up elsewhere,
  so nothing in it may import from `components/clearing/`.
  `lib/clearing-source.test.ts` pins all of it.
- **`lib/palette.ts` is server-only; `lib/palette-items.ts` is the client
  half.** `lib/palette.ts` imports `lib/data.ts`, which opens with `node:fs`.
  Importing the wrong one from the palette component does not merely bloat the
  bundle — it fails the build. (The same trap is why `lib/exhibition.ts` may
  import `MediaImage` only as a type, pinned by
  `lib/exhibition-source.test.ts`.)
- **The service worker writes to no cache at runtime.** `public/sw.js`'s
  fetch handler returns — without calling `respondWith` — for anything that
  is not a GET navigation; navigations always go to the network, and the
  cache is consulted only when that fetch rejects, so it holds exactly what
  `install` precached, forever. It matters because the worker's scope is
  `/`, which includes `/admin` — a runtime cache there could store an
  authenticated response, or serve a page composed against a pre-write
  garden, the same staleness `loadCachedGarden` is careful about, arriving
  by a second door. `lib/pwa-source.test.ts` counts the write family against
  **comment-stripped** source — `caches.open` exactly once (in `install`),
  `.put(` and `.add(` never, `.addAll(` exactly once — because the only
  `caches.open(` the original regex matched was a sentence inside a docblock
  while the real, line-wrapped call went unmatched; `.add(` is counted on
  its own because it fetches *and* stores, so hoisting the cache handle out
  of `install` would defeat every other assertion at once. A digest of the
  precached bytes is embedded in `VERSION`, so editing `public/offline.html`
  without bumping it fails rather than shipping a change no
  already-installed browser ever sees — and a fifth test pins the offline
  page's inlined mark against `app/icon.svg`, since an `<img>` there cannot
  read the Cache API and would fail offline, the one situation the page
  exists for.
- `components/brand/ariko-icon.tsx` and `ariko-logo.tsx` are **generated**,
  not hand-drawn: `npm run brand:build` derives both, in one batch, from
  `assets/brand/*.svg`. Edit the source SVGs and re-run — never hand-patch
  a component, since the next regeneration overwrites the patch without
  warning, and nothing else would catch the drift: hand-patch a component,
  or paste a fresh export's paths in by hand, and `tsc`, `npm test` and
  `npm run build` all pass while the marks silently lose their tokens
  (rendering black on a ground `.dark` will one day make black too) or lose
  their `viewBox` (sizing from a `className` they no longer have — svgo's
  `preset-default` deletes it outright once width/height are present).
  `lib/brand-source.test.ts` pins that both paint their letterforms from
  `currentColor` and their leaves from `--ariko-leaf-dark` /
  `--ariko-leaf-light` rather than the artwork's literal colours, and that
  each keeps its `viewBox` — which is what turns both silent losses into a
  failure.
- **Every glyph carries its word.** `components/admin/glyphs.tsx` draws the
  admin tables' values as icons, and each also renders its word in an
  `sr-only` span from `lib/glyphs.ts` — the one place a display form is
  decided, exactly as `lib/plant-status.ts` is for its enum. No value is ever
  icon-only in the accessibility tree. Everything that draws an admin row
  shares that one island: the four tier tables and their shared cells, the
  inbox, the screen library's tiles, the palette's plant rows and the plant
  switcher's.
- **The entity mark's `<img>` is in the server HTML — and that is the one place
  the registry primitive is the wrong answer.** `AvatarMark` in
  `components/admin/glyphs.tsx` renders plain elements and branches on
  the server: no logo draws a monogram on a `bg-muted` square, a logo draws a
  real `<img>` on nothing at all — no initials beneath it and no backfill, so a
  transparent PNG breathes instead of showing both through its own holes. A 404
  collapses to an empty square (`alt=""`), which is a missing mark drawn as a
  missing mark; the monogram-underneath fallback is gone because CSS cannot tell
  "not arrived yet" from "see-through". It replaced `components/ui/avatar.tsx`, now
  **deleted** because that file had exactly one importer: Base UI's
  `Avatar.Image` keeps its status in client state (`useState('idle')`), fetches
  from a layout effect via `new window.Image()`, and renders with
  `enabled: mounted` — so the `<img>` never reached the server HTML, the
  preload scanner never saw it, and the request could not start until the bundle
  had hydrated. Every plant logo in the admin flashed its initials on arrival.
  This is the ONE documented exception to "never hand-roll one the registry
  already has": the primitive is correct for a photo avatar on a client-rendered
  page and wrong for a mark whose URL the server already knows. Reaching back for
  `<Avatar>` looks identical once loaded and passes `tsc`, `eslint` and
  `npm run build`, so `lib/entity-avatar-ssr.test.tsx` is what reports it. The
  `data-slot` contract (`avatar` / `avatar-image` / `avatar-fallback`) is kept
  deliberately — `lib/palette-render.test.ts` queries it, and the markup staying
  addressable is the half of the primitive worth keeping. If a round, ringed
  photo avatar is ever wanted, `npx shadcn@latest add avatar` restores it; do not
  route the entity mark back through it.
- **An icon trigger names its stored value.** The plant header's five editors,
  the sprout header's four, the bean header's four and the pod page's one are
  icons; the only place
  a reader learns what `status`, `visibility`, `state`, `date`, `type`,
  `keyword` and `tags` currently ARE is each trigger's accessible name, set on
  the control rather than on a visible span (the hover label is CSS). Replace
  `Status: Active` or `State: Draft` with a bare word and the page looks
  identical and stops saying what it is. An empty value states itself too — the
  bean's `Keyword: none` — because a label ending in a colon reads as broken
  rather than as blank. `lib/plant-hero-a11y.test.ts`,
  `lib/sprout-hero-a11y.test.ts`, `lib/bean-hero-a11y.test.ts` and
  `lib/pod-visibility-a11y.test.ts` pin it, the bean's also pinning that a projected bean draws no trigger at all while
  still stating all three facts.
  The public zone's preferences trigger is the one DOCUMENTED EXCEPTION: it
  names its language and not its theme, because the theme lives in
  `localStorage` and the server cannot read it — a name that guessed would be
  wrong on every first paint. The theme states itself on its own radio rows,
  where a radio group's checked state is the accessible statement.
  `lib/preferences-a11y.test.ts` pins the half that is knowable.
- **The admin's subject lives in the URL, and picking one is a navigation.**
  `lib/admin-scope.ts` is the only reader of the scope — the slug on
  `/admin/plant/[slug]` first, `?plant=` second — and the only builder of the
  hrefs that change it; `lib/plant-path.ts` spells the plant address once, so
  `resolveNavItem` and `resolveScope` cannot disagree about which plant
  `/admin/plant/ariko/anything` names. Every row of the switcher is a plain
  `<a href>`: no cookie, no server action, nothing written — which is what
  keeps the URL a description of the view, and makes the island inert rather
  than destructive script-off, since every plant it offers is a row in a table
  on the root. Scoped, the rail gains **Overview** — the one item that cannot
  aggregate, because the all-plants overview IS the root — and loses
  **Beanstalk**, which merges sprouts with pollen envelopes that have no plant
  and would answer half its own question narrowed. A cookie, a `router.push`,
  or a second page re-reading `?plant=` its own way would each pass `tsc`,
  `npm test` and `npm run build` while leaving the chrome naming one plant and
  the rows beneath it showing another. `lib/admin-scope.test.ts`,
  `lib/admin-nav.test.ts` and `lib/plant-switcher-a11y.test.ts` pin the rule,
  the rail's two shapes, and a closed trigger that names its plant and posts
  nothing. (`lib/admin-scope.ts` is imported by that island, so it must stay
  client-safe — which is why the per-section filter keys live in
  `lib/section-keys.ts` rather than in `lib/sprouts.ts` and `lib/screens.ts`,
  four hops from `node:fs`.)
- **Images upload through `uploadImageAction`, never from the browser to a
  third party**, and a pasted link's `provider` is derived server-side rather
  than read from the payload. The credential never leaves the server, and a
  stored provider cannot be set by whoever posted the form.
  `uploadOptions` (`lib/storage.ts`) sets `allowed_formats`, so the raster rule
  is enforced from the uploaded bytes for the admin and the article door alike —
  `checkUploadFile` only sees a MIME type the client chose. The one upload that
  sets none is `uploadSvg`, deliberately — a figure's SVG is judged by
  `lib/svg-check.ts` instead; see the staging bullet below.
- **A staged block's shape is decided once, and three consumers ask.** The
  staging grammar ([`specs/2026-11-15-staging-grammar-design.md`](docs/superpowers/specs/2026-11-15-staging-grammar-design.md))
  is five container directives — `:::figure`, `:::gallery`, `::::compare`
  around `:::do` / `:::dont`, `:::callout[label]`, `:::quote{by}` — named in
  `lib/staging.ts` and judged by `parseStagedBlock` (`lib/staging-parse.ts`)
  for the renderer's `remarkStaging`, the door's `stagingProblems` and the
  editor's tokenizers alike; a second derivation is how the editor comes to
  claim a block the site unwraps. The door also reads every PARAGRAPH line,
  because a malformed opener (`:::callout In two words`, a space before `{`)
  or a stray `:::` is no directive at all — remark reads it as prose and the
  page shows the colons — so it is refused by name rather than missed. The modes differ ONLY on vocabulary: render
  is lenient (`size=xl` draws the default, a malformed block unwraps to its
  children with every word and image kept), the door strict, and a wrong
  shape is refused by both. marked knows no containers, so the editor finds a
  block's extent by remark's closing rules (`lib/staging-fence.ts`: a closer
  of length L closes every opener ≤ L, and a closer inside fenced code still
  closes) — over-reading swallows the rest of the article into one block —
  and every stored body reaches marked through `prepareEditorMarkdown`
  (`lib/entity-markdown.ts`), the one entry point the editor and the
  conformance suite share. Figure, gallery and compare are atoms rebuilt from
  their fields in canonical form (`lib/staging-markdown.ts`); one left empty
  serializes to nothing, and no view ever deletes its node, because every
  reason an editing surface closes — a focus-out, the click that picked the `/`
  row, a file dialog's blur — was a way to lose one. A block is edited in the
  rail's page panel, not a popover: a popover anchored under a tall figure
  opened below the viewport on production. The panel tracks its block by
  position range and closes rather than write to a different node. The `/` rows are withheld in a
  list item, a table cell (a GFM cell is one line: a figure saved there came
  back as literal text and a callout vanished), and the whole `/` menu stays
  shut in a callout or quote, whose schema refuses a staged child. A plain
  image alone on its line becomes a figure from the bubble menu in ONE
  transaction (one undo restores it byte for byte); `figureFromImage`
  (`lib/staging-convert.ts`) decides that, and owns the one list of places a
  staged block may not stand, which `stagingAllowedAt` asks too. Every staged image is an `<a href>` to its
  original, so each is reachable full size script-off. An SVG is only ever an
  untransformed `<img>`, and only in a figure: `lib/svg-check.ts` REFUSES
  outside an allowlist rather than strips (a stripped drawing is not the one
  approved), what is stored is svgo's re-serialization, re-checked, never
  the posted bytes, and it uploads through `uploadSvg` — deliberately with NO
  `allowed_formats`, because Cloudinary refuses every SVG under
  `allowed_formats: ["svg"]`; the raster list stays SVG-free, so every cover,
  screen and media item still cannot be one (the admin's door is
  `uploadImageAction`'s `purpose=figure-svg`). `PhoneFrame` is a quiet `border-border` outline everywhere — cover,
  strip, lightbox and figure — not a dark bezel. Pinned by
  `lib/staging-parse.test.ts`, `lib/staging-markdown.test.ts`,
  `lib/staging-render.test.ts`, `lib/staging-fence.test.ts`,
  `lib/staging-editor.test.ts`, `lib/markdown-conformance.test.ts` (the editor
  and the site mean the same thing, over `lib/staging-fixtures.ts`),
  `lib/editor.test.ts` (the withheld rows, and no delete in
  `staging-views.tsx`), `lib/svg-check.test.ts`,
  `components/staging/staging.test.tsx`, `components/phone-frame.test.tsx` and
  `lib/server-safe-source.test.ts` and `lib/staging-source.test.ts` (no file
  in `components/staging/` inlines markup or fetches).
- **A new admin data route goes under `/admin`, not `/api`.** `middleware.ts`
  matches `/admin/:path*`, so `app/admin/(chrome)/palette/route.ts` inherits
  the session gate with zero new auth code — a route group's name never reaches the
  URL, so the matcher does not know it exists. A sibling under `/api/admin/…`
  falls outside that matcher and is public unless it writes its own check.
- **The garden has two readers, and which one you import is a privacy
  decision.** `loadRawGarden` (`lib/store.ts`) is live; `loadCachedGarden`
  (`lib/garden-cache.ts`) is behind Next's Data Cache under the `garden` tag.
  The public zone reads the cached one, the admin and **every server action**
  read the live one — because `setSproutStateAction` and `promoteSeedAction`
  re-read *after* writing so `publishCascade` sees the just-saved state, and a
  cached read there derives the sprout's plant from the pre-write garden: a
  sprout just re-anchored and published flips the plant it LEFT public while
  the one it now belongs to silently stays private. In the other direction, a public page that imports
  anything from `lib/store.ts` bypasses the cache — and `getFullDataset` skips
  `filterPublic` on the way, which is a leak rather than a slow page.
  `app/admin/(chrome)/layout.tsx` is a reader too, on every admin page: it
  composes the plant switcher's marks, and it reads live because the chrome is
  the surface most likely to be looked at immediately after a rename. Writes
  invalidate at four doors, three of which are not actions:
  `app/admin/actions.ts` plus `/api/articles`, `/api/synthesis` and
  `/api/pollen/sync`. `lib/garden-cache-source.test.ts` pins all of it,
  per-function for `actions.ts` because a whole-file check there would pass on
  one call out of twenty-five.

The slice histories that used to be narrated here — the prose editor, the media
picker, the seed overlay, the ⌘K palette, the plant hero, the TOC rail, the
screen library — live in `docs/superpowers/specs/`, which is where history
belongs. `docs/audits/2026-09-10-code-quality-audit.md` §1 explains why this
section is three invariants rather than a ledger of six exceptions.

## Planting a project from another repo

A sibling repo describes itself as a `garden.yml` — one pod, its beans, and the
journal entries about them — and **Ariko plants it**, never the other way round:

```bash
npm run garden:plant -- ../krabs/garden.yml --dry-run   # prints the tree
npm run garden:plant -- ../krabs/garden.yml             # writes it, privately
```

`lib/garden-manifest.ts` validates the whole file before a single write, because
a pod that exists with three of its five beans missing is a worse state than an
untouched garden — and it is the state a per-entity validator produces on the
first bad sprout. `lib/garden-plan.ts` diffs the manifest against the garden and
prints the tree a human approves; `lib/plant-garden-apply.ts` writes through
`createPod` / `createBean` / `createSprout`, which is what inherits the unique
slug index, the prefixed-ref grammar and private-at-birth rather than restating
them. `lib/plant-garden.test.ts` exercises all of it against a real database.

**There is no HTTP door, and that is the design.** The sibling agent writes a
file and stops; the credential never leaves this repo and the write is a human
decision made while looking at a diff. An ingest route would put a bad payload
one `curl` from production, and `plugins/garden-plant/` says so to the agent
that would otherwise reach for one.

Six rules the tests pin, each of which passes `tsc`, `npm test` **and**
`npm run build` while quietly becoming false:

- **A manifest cannot publish.** `visibility`, `state`, `exhibited` and `order`
  are REFUSED keys, not ignored ones, and the applier writes a sprout as
  `"draft"` and never touches visibility. Publishing stays in the admin behind
  the enum rule — a named member of a vocabulary and a Save that confirms. A
  `--publish` flag here would run `publishCascade` from a CLI and flip the
  plant above it with no confirmation, which is the shape the rulebook
  rejected for a stray click on a globe. A sprout's `kind:` is likewise a
  member of `lib/sprout-kind.ts`, and `type` is refused BY NAME as a key that
  is not one any more — a `type:` with a null value is still the old key,
  typed by an author who meant it. `digest` is refused as a member: it is the
  one machine-written kind and the one with behaviour (exempt from the
  cascade, skipped by its own bucketing), and a file in another repo is where
  nothing would look wrong.
- **A manifest sprout is ABOUT what its `about:` names, never under
  anything.** Sprouts are a top-level `sprouts:` list; each `about:` is one or
  more bare slugs from the same file — the pod's or a bean's — which
  `lib/garden-manifest.ts` resolves to `pod:` / `bean:` refs against that file
  and refuses by name when they name nothing, are already prefixed, or repeat.
  The applier writes the list verbatim and no `parents`, so
  `resolveSproutPlant` derives the plant through whatever the entry is about,
  and re-homing a bean carries its entries with it. `parents: ["bean:…"]`
  would type-check — `parents` is `string[]` — and `resolveSproutPlant` reads
  only `plant:` refs from it, so the sprout would have no plant and
  `filterPublic` would drop it with nothing failing. The old shape — `sprouts:`
  nested under a bean — is refused BY NAME, before anything else on that bean
  is read, with the new one spelled in the message, because a manifest that
  nested would otherwise parse with its journal silently dropped. `--update`
  never rewrites a stored `about` — re-anchoring an entry is the admin's
  decision — and the tree says so on that line, `(about kept: edit it in the
  admin)`, rather than leaving an author to believe the edit landed.
- **A bean's `content` is its narrative, and a sprout is not a version of it.**
  Since the journal model (`specs/2026-10-10-journal-model-design.md`) a bean
  carries one body — what the feature is now and how it got there — rewritten
  in place, never versioned or appended. `editContainerContentAction` takes a
  `bean:` ref, `/api/articles` takes a bean narrative by slug,
  and the manifest's `content:` on a bean is a second write exactly as a pod's.
  The public bean page renders that `content` and nothing else — the sprout
  fallback went with the fold — and the related-beans rail admits a candidate
  only by `hasNarrative(bean.content)`, a narrative of its own, and dates it by
  its newest journal entry, `sproutsForBean(slug)[0]`.
- **An update preserves hand-authored relations.** `contentPatch` takes the
  stored `relations` as a REQUIRED parameter, never a defaulted one.
  `lib/content-edit.ts`'s §2.10 note records that the retired legacy article
  door's `undefined` was "wrong for an edit path" — `--update` is an edit path, and passing `undefined` there
  deletes every non-mirrored kind with nothing failing anywhere. The parameter is
  required so no future call site can omit it back into the bug.
- **An image is written only where there is none.** A bean's `cover:` and a
  sprout's `media:` are manifest-relative file paths; `lib/garden-assets.ts`
  stats and size-checks every one through the same `checkUploadFile` the admin
  picker uses BEFORE the garden is read, uploads only what `assetsNeeded` says
  a created or image-less entity will take, and the applier looks each one up
  by the author's own path. On `--update` a stored cover or media is never
  replaced: a cover the maintainer chose in the admin is a decision, and a
  routine re-plant must not undo it. `lib/garden-assets.test.ts` pins it with
  a fake disk and a fake uploader.
- **The script does not invalidate the cache, deliberately.** A CLI has no Next
  request store, so `revalidateGarden()` would take its tolerated branch and do
  nothing — an invalidation that looks like one and is not. It is also
  unnecessary, by construction rather than by luck: a create is private, so
  `filterPublic` drops it; and `--update` never touches a published entity's
  narrative or images — a pod or bean whose stored `visibility` is `"public"`
  keeps its `content` (the plan marks it `(narrative kept: published)`,
  `keepsPublishedNarrative` in `lib/garden-plan.ts`), exactly as a stored
  cover or media is never replaced. What `--update` still rewrites on a public
  entity is its `name` and `description`, which the cached dataset shows stale
  until the next admin write — a stale title, not a leak and not a rewritten
  page. `lib/plant-garden.test.ts` pins the kept narrative.

The manifest also refuses a slug reused anywhere in one file. That one is an
**authoring** guard, not a database constraint, and the docblock says so:
`ensureBotanicalIndexes` builds a separate unique index per collection, so Mongo
would accept a pod and a bean both called `krabs`. The reader would not — a
manifest is prose plus references, and a bare mention of a name that two
entities answer to is ambiguous to whoever edits the file next.

Sibling agents get all of this as a skill — `plugins/garden-plant/`, installable
with `/plugin install garden-plant@ariko`, beside the Lab Note plugin.

Orientation lives in
[`README.md`](README.md); the sequenced plan lives in
[`docs/superpowers/ROADMAP.md`](docs/superpowers/ROADMAP.md).

## Writing for Ariko from another repo

A sibling repo's agent posts **drafts** to Ariko directly — local or cloud
session, no CI, nothing committed to the sibling
([`specs/2026-11-14-article-door-v2-design.md`](docs/superpowers/specs/2026-11-14-article-door-v2-design.md)).
It holds a **per-repo token** scoped to its **plant** — a repo is a plant, and
pbbls alone has eleven pods — minted here:

```bash
npm run token:mint -- --plant pbbls --env ../pbbls/.env
npm run token:mint -- --plant pbbls --plant arkaik --sheet ~/Desktop/ariko-cloud-setup.md
npm run token:list
npm run token:revoke -- --plant pbbls
```

Minting writes to the database `.env.local` names — production — and says
which before it starts. It prints a setup card per repo for its Claude Code
cloud preset — env vars, `www.ariko.app` on the allowlist, a ping to check —
and **nothing for the repo itself**. Every guard runs **before the first mint**: an unknown
plant, a repeated `--plant`, `--env` with more than one plant, an `--env` file git
tracks or does not ignore (`envTargetProblem`: `rev-parse` → `ls-files` →
`check-ignore`), a `--sheet` inside any work tree, an `--env` file whose ariko
block is unterminated (`upsertEnvBlock` throws; the script dry-runs it first).
A token minted and then lost to a failed write cannot be recovered — Ariko
stores hashes — so a failed write prints the cards instead of dropping them.

Three doors, all token-gated: `GET /api/articles/ping` (scope), `POST
/api/articles/assets` (one raster image — or, for a `:::figure`, one SVG —
uploaded server-side), `POST
/api/articles` (`{ essays, narratives, plant }`). `authorizeRepo` and the token
store are `lib/repo-token-store.ts`; the pure half (hashing, setup card, `.env`
block, target guards) is `lib/repo-token.ts`. A bearer that does not start
`ariko_` is refused without a database read, which is what lets the retired
shared-token test run with no database at all; every refusal is the same 401 body. Rules the tests
pin, each of which passes `tsc`, `npm test` **and** `npm run build` while
quietly becoming false:

- **A repo writes inside its plant only.** `writeArticlesV2` resolves every
  `about` and narrative slug against the token's plant — its pods, and the
  beans under them or directly under it; a slug elsewhere is refused by name.
  A slug naming one of the plant's pods means the pod. A new bean names its
  `pod:` (one of the plant's); `pod:` on an existing bean must be the pod it is
  in, so re-posting the payload that created it stays safe — moving is the
  admin's. An essay with no `about` is about the plant: it is written with a
  `plant:` parent and no `about`, one or the other, never both. The plant is the
  one stored beside the token's hash — the `ariko_<plant>_` prefix is for
  humans and is never parsed as a claim.
- **Only private things are writable, and absent means public.** A pod or bean
  with no `visibility` is public (`lib/data.ts` and `filterPublic` read it so),
  so the store checks `(visibility ?? "public") === "public"` and every write
  filter demands `visibility: "private"` outright — never `$ne: "public"`,
  which would match the absent field and write over reviewed work. A public pod
  is refused **even with a blank narrative**: writing it would put the door's
  text live with no review, the one thing this door exists not to do. Refusal
  text is `(already reviewed)`.
- **The plant's own narrative is the exception, and it is written live.**
  `plant: { content, description? }` carries no slug (the token names the plant,
  and a pod may share its slug) and has no visibility check, by the maintainer's
  decision of 2026-12-22: most plants are public, so the private-only rule would
  have closed the door on nearly all of them. The review is the skill's "show the
  draft and wait". The store writes it last, so a refusal elsewhere leaves the
  live page alone, and filters on the content it merged from, so an admin save
  made meanwhile is refused rather than clobbered. A blank half is refused,
  because it would erase the stored one. The ping returns the stored narrative so
  an agent edits the current text.
- **The door cannot publish.** `state`, `visibility`, `kind`, `type`,
  `parents`, `exhibited` are refused keys, and so is any other key, by name
  (`unknown key descripton`) — a typo must not be a silently dropped field.
  Essays are written `draft`, `kind: "essay"`; no code path writes `published`.
- **An essay is replaceable only by the door that wrote it, for that plant.**
  `ownsEssay`: kind `essay`, `source.kind` `article-door`, `source.externalId`
  the plant, and still a draft. A published or private sprout is `(already
  reviewed)`; the maintainer's own draft or another plant's essay is `(not
  written by this door)`.
- **Halves are merged, never replaced.** `{ en }` keeps a stored `fr` on
  `content`, `name` and `description`, and the reverse — the admin's "halves
  are edited one at a time" rule applied to this door. An omitted `description`
  on a re-post leaves the stored one. Replacing the other half to match what was
  posted would delete a translation the maintainer wrote, with nothing failing.
- **Every image is Ariko-hosted, and the host judges the bytes.**
  `lib/article-images.ts` parses each `![](url)` URL and matches its
  **normalized** path against `https://res.cloudinary.com/<cloud>/image/upload/
  (v…/)<folder>/` — the shape `uploadImage` returns. A raw prefix check is not
  enough: `/<cloud>/../other/` passes it, and so does `/<cloud>/image/fetch/<url>`,
  which is a proxied hotlink. Reference-style images are refused. This is what
  makes the draft the maintainer approved the draft that is stored. And
  `checkUploadFile` can only read a MIME type the client chose, so
  `uploadOptions` sets `allowed_formats` and Cloudinary refuses a non-raster
  upload from its bytes: an SVG renamed `.png` fails (502, fixed body `upload
  failed` — the provider's message can carry account detail and stays in the
  log).
- **Hand-authored relations survive a re-post** — `mergeMirrored` over the
  stored list, never over `undefined`.
- **A 409 says what, if anything, was written.** Every refusal is collected
  before any write and the body is `{ error: "refused", refused, written }`.
  `written` is non-empty only when a race interrupted a batch mid-way; what it
  lists is private or draft, the route invalidates the cache for it, and
  re-posting the whole payload is safe. "Nothing was written" is true only when
  `written` is empty — the skill says so.
- **A staging typo is an error, and an SVG lives only in a figure.**
  `stagingProblems` (`lib/staging-check.ts`) runs beside `imageProblems` on
  every posted half and refuses by name what the renderer quietly forgives —
  an unknown attribute or value, a wrong shape, an unclosed block (remark runs
  it to the end of the document), nesting, `:::do` outside a compare, the leaf
  `::figure`, and an unknown container (`:::warning` — an agent that wrote one
  expected it to mean something) — or the maintainer reviews a draft that is
  not what its author staged. `markdownImages` (`lib/article-images.ts`)
  refuses an `.svg` whose nearest container is not a `:::figure`, by the
  renderer's own parse, and `POST /api/articles/assets` takes `image/svg+xml`
  only through `checkSvg` (`400 svg refused: <what>`).
  `lib/staging-check.test.ts`, `lib/article-images.test.ts`,
  `lib/articles-v2.test.ts` and `lib/articles-assets.test.ts` pin it; the skill
  teaches the grammar, so an edit to it means re-running `npm run skill:zip`
  and re-uploading.
- **The asset door has no rate limit.** A leaked token can fill Ariko's
  Cloudinary quota; the answer is `npm run token:revoke -- --plant <slug>`, which
  the skill's troubleshooting and the README both say.

**There is no other credential.** The shared `ARTICLES_TOKEN` and its
`container` / `narrative` / `articles` shape were retired on 2026-11-15: they
ran none of the checks above, so a leaked shared token could write past a
plant's scope, host any image and skip the staging grammar. A bearer that is not
a live repo token is a `401` with the one body, **whatever the environment
holds** — `lib/articles-route-v2.test.ts` sets `ARTICLES_TOKEN` and asserts it
opens nothing in either shape, which is the only thing that notices the branch
creeping back (`tsc`, `npm test` and `npm run build` all pass with it restored).
A repo token posting the old shape still gets a `400` naming the new one.
Sibling agents get the flow as the `ariko-article` skill
(`plugins/ariko-article/`), installed **once per account, never per repo**: a
cloud session ignores a repo's `enabledPlugins` and never sees user-level
plugins, but it loads skills enabled on the claude.ai account — so
`npm run skill:zip` builds the zip uploaded there, and locally it is
`/plugin install ariko-article@ariko` at user scope. Nothing is pasted into a
sibling's `CLAUDE.md`: a skill costs one description in context until it is
used, and an edit to it reaches every repo with one re-upload.

## Lab Note requirement — read before opening a PR

Ariko is wired to several repos' CIs (`ariko`, `pbbls`, `femfolk`, `arkaik`,
`melogram`). **When you open a PR that ships something a user, visitor, or
listener would notice, you MUST include a Lab Note in the PR body.** Merging the
PR posts it to the Ariko inbox automatically — no copy-paste.

This section is the always-loaded summary and is **self-sufficient**: you can
author a valid note from it alone, with no plugin installed. The `lab-note`
skill (installable via `/plugin install lab-note@ariko`) is the source of truth
for full tone guidance and the per-repo pod table.

**The gate.** User/visitor/listener-facing change → write a note. Chore,
refactor, infra, or docs-only change → **no note** (leave the section out; if the
advisory reminder comments on your PR, add the **`no-lab-note`** label to silence
it).

**The contract.** One section whose heading **starts with** `## Lab Note`,
containing exactly one ` ```yaml ` fence. `en.title` and `en.summary` are
**required**; `fr.*` is recommended (a real adaptation, not a literal
translation, using the informal "Tu"); `suggested` is optional. Unknown
top-level keys are ignored. Skeleton:

```yaml
en:
  title: Short, benefit-first title             # required
  summary: One or two sentences, user-facing.   # required
fr:                                             # recommended — adaptation, informal "Tu"
  title: Titre court, orienté bénéfice
  summary: Une ou deux phrases, adaptées, pas traduites littéralement.
suggested:                                      # optional — prefills triage in the Ariko admin
  molecule: ariko        # THIS repo's pod slug (YAML key stays `molecule`)
  type: feature          # feature | improvement | fix | announcement
  tags: [changelog]
  # atom: <slug>         # ONLY when you know the slug exists — never guess
```

**Tone.** Lead with the benefit, not the mechanism; keep it short; warm and a
little playful, never corporate; no engineering jargon, ticket numbers, or
internal names.

**This repo's pod slug is `ariko`** (sent as `molecule:` in the YAML — the wire contract is unchanged). A malformed note fails the post-on-merge
job loudly (e.g. `en.title is required`); the advisory reminder surfaces the same
problems at PR-open time. Fix by editing the PR body — posting is idempotent.

Full pipeline docs: [`README.md` §Lab Note pipeline](README.md).
