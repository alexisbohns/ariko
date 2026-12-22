import type { CSSProperties } from "react";

import type { Lang } from "@/lib/locale";
import { ClearingLive } from "./clearing-live";
import {
  ACTOR_ATTR, CAST, CENTRE_SCRIPT, CHIP, CLOUDS, DOT, DOT_TO_SUN, HOST_ATTR, LAYERS, PART_ATTR, PERCHES,
  STAGE_ATTR, TRACK_ATTR, castBox, placed, skyBox, type Box,
} from "./data";
import "./clearing.css";

/** A picture of the scene. Decorative: the `h1` says what the letters spell. */
function Picture({ src, box, z, part, className, style, eager }: {
  src: string; box: Box; z?: number; part?: string; className?: string; style?: CSSProperties; eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      decoding="async"
      draggable={false}
      fetchPriority={eager ? "high" : undefined}
      className={className}
      style={{ ...placed(box), zIndex: z, ...style }}
      {...(part ? { [PART_ATTR]: part } : {})}
    />
  );
}

const vars = (values: Record<`--${string}`, string>) => values as CSSProperties;

/**
 * The top of the home page: the Ariko mark in a clearing, and seven Alexis
 * living in it.
 *
 * Everything a visitor sees at rest is in this server component — the setting,
 * the butterflies, and a still of each Alexis — so the scene is complete before
 * any script and stays complete without it. `<ClearingLive />` renders nothing:
 * it finds the stills by attribute and puts a living one over each.
 *
 * The frame is one screen high (`100svh`: the height that is there while the
 * browser's own bars show). In a landscape window the stage fits it and the
 * pictures' bleed fills what is left. In a portrait one nothing is re-staged:
 * the same landscape stage takes the full height, keeps its ratio, and the
 * visitor walks along it sideways — while a vertical swipe still scrolls the
 * page. All of that is `clearing.css`; no script measures anything.
 */
export function Clearing({ lang }: { lang: Lang }) {
  return (
    <header className="clearing" {...{ [HOST_ATTR]: "" }}>
      <h1 className="sr-only">Ariko</h1>
      <div className="sc-track" {...{ [TRACK_ATTR]: "" }}>
        <div className="sc-stage" {...{ [STAGE_ATTR]: "" }}>
          {LAYERS.map((layer) => (
            <Picture key={layer.src} {...layer} eager={/letters|woods/.test(layer.src)} />
          ))}
          {CLOUDS.map(({ seconds, ...cloud }) => (
            <Picture key={cloud.src} {...cloud} className="sc-cloud" style={vars({ "--t": `${seconds}s` })} />
          ))}
          <div className="sc-sun" style={{ ...placed(skyBox(230)), zIndex: 2 }}>
            {(["halo", "spears", "flames", "disc"] as const).map((name) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={name} src={`/clearing/sky/${name}.webp`} alt="" decoding="async" draggable={false} className={`sc-${name}`} />
            ))}
          </div>
          <Picture
            {...DOT}
            part="dot"
            className="sc-dot"
            style={vars({
              "--mx": `${((DOT_TO_SUN[0] / DOT.box[2]) * 100).toFixed(3)}%`,
              "--my": `${((DOT_TO_SUN[1] / DOT.box[3]) * 100).toFixed(3)}%`,
            })}
          />
          <Picture src={CHIP.src} box={CHIP.box} z={CHIP.z} part="chip" />
          {CAST.map((place) => (
            <div
              key={place.id}
              className="sc-actor"
              style={{ ...placed(castBox(place)), zIndex: place.z }}
              data-label={place.label[lang]}
              {...{ [ACTOR_ATTR]: place.id }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/clearing/still/${place.id}.webp`} alt="" decoding="async" draggable={false} />
            </div>
          ))}
          {PERCHES.map(({ name, x, y, turn, flip, above }, i) => (
            <div
              key={name}
              className={above ? "sc-butterfly above" : "sc-butterfly"}
              style={{ ...placed([x - 39.6, y - 43.2, 79.2, 79.2]), zIndex: 28 }}
              {...{ [PART_ATTR]: "butterfly" }}
            >
              <div style={{ transform: `rotate(${turn}deg) scaleX(${flip})`, ...vars({ "--d": `${-i * 1.3}s` }) }}>
                {(["far", "body", "near"] as const).map((wing) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={wing} src={`/clearing/butterfly/${name}-${wing}.webp`} alt="" decoding="async" draggable={false} className={`sc-${wing}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* Reads the element right before it, so nothing may come between the two. */}
      <script dangerouslySetInnerHTML={{ __html: CENTRE_SCRIPT }} />
      <ClearingLive />
    </header>
  );
}
