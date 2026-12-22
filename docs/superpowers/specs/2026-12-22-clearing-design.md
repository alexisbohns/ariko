# The clearing — design

**Date:** 2026-12-22
**Status:** implemented

## What it is

The home page opens on the Ariko mark, immense, standing in a forest clearing,
with seven Alexis living around it: one reads a map on a bench, one skips stones,
one calls an eclipse, one carves the k, one sits on the o with his laptop, one
plays the guitar, one listens to music in the grass. They breathe, blink and
look about. Hovering, tapping or pressing Enter on one plays his little scene.
It replaces the small centred logo that used to open the page.

Alexis is Ariko's animator, not this scene's: he is meant to explain diagrams,
sit on callouts and present pictures later. So he is a separate module.

## Approaches

Three stagings were drawn: a clearing, a theatre, a desk. The clearing was
chosen. For the phone, a separate portrait staging was drawn and dropped: the
maintainer wants the same landscape scene, at the full height, walked along
sideways.

## The parts

| Part | Where |
|---|---|
| The rig: an outfit in layers, arms, hands, eyes and props inked live | `components/alexis/`, `public/alexis/` |
| Where everything stands | `components/clearing/data.ts` |
| The scene at rest, server-rendered | `components/clearing/clearing.tsx`, `.css`, `public/clearing/` |
| The island: renders nothing, fetches the engine when idle | `components/clearing/clearing-live.tsx` |
| What the seven do to the place | `components/clearing/scene.ts` |

**Script off, or before it arrives**, the scene is whole: setting, clouds, sun,
butterflies, and a still of each Alexis. The engine puts a canvas over a still
and hides it only once the canvas is drawn. If it fails, the stills stay.

**Framing** is CSS container units; no script measures the window.

- Landscape: the 1600 × 900 stage fits the window, enlarged only as far as the
  pictures' bleed needs to reach the edges.
- Portrait and square (up to 23/20): the same stage at the full height. It is
  clipped to its own box, opens on its middle, scrolls sideways, and leaves the
  vertical swipe to the page. A turn of the phone and back keeps the place.
- Height is `100svh`, the height there is while the browser's bars show.

**Motion.** Actors draw at 24 frames a second and stop off screen, with every
CSS animation. The effects canvas exists only while something flies. Under
`prefers-reduced-motion` nothing moves until asked, and the eclipse cuts
instead of travelling.

**The project rail** moved into the box that holds the projects: over the scene
it floated on the bench and its reader.

## Kept out

- No project is named in the rig or in the labels, because a plant may be
  private.
- The drawings are made outside this repository's tracked files. What is
  committed is their output.
