# Alexis

A character drawn in ink, alive on one canvas. He is not tied to the clearing:
anything in the app may put him on an edge, beside an aside or in a diagram.

```ts
const a = new Acteur(carte, { calques, image }); // a role, the atlas index, the outfit's picture
a.monte(canvas, { taille: 240 }); // CSS px for the 240 units of a standing figure; y = 0 is the ground, or the seat
a.regarde([x, y]);                // looks at a point of the page; `null` lets go
await a.joue();                   // his little scene
a.demonte();
```

- The code speaks French, because it is a copy of the workshop he is drawn in
  (`encre` = ink, `tenue` = outfit, `calques` = layers, `joue` = play,
  `vit` = what moves at rest). Ariko's own files around it speak English.
- `roles.mjs` is data: an outfit, a pose, what moves at rest, a scene in keys.
- `encre/` is the character's own pen, verbatim. Do not edit it here.
- `public/alexis/<tenue>.webp` are the outfits cut into layers; `calques.json`
  says where each layer is.
- He is never mirrored: the silver heart and the earring have a side.
- He sleeps off screen, and holds still under `prefers-reduced-motion`.
