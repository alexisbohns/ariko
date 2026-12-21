import { Fragment, type CSSProperties, type ImgHTMLAttributes } from "react";
import "./lasource.css";
import { pick, type ShowcaseProps } from "./types";

/**
 * La Source — "Le ponton". The project's section on the home page, drawn in its
 * own art direction (ported from explorations/showcase/lasource/c.html).
 *
 * Server-safe: no client boundary, no hooks, no icon library. The gallery is
 * four radios and `:checked ~` selectors, with `<label for>` arrows — script off
 * it still turns. The one enhancement, a swipe on the screen, is an island
 * someone else writes: it finds the screen by `data-showcase-swipe`, whose value
 * is the radio group's `name` (`RADIO`), so the two halves share a constant by
 * convention. Rename either side and the swipe silently stops; the gallery keeps
 * working, which is why it is written down here.
 */

const ASSETS = "/showcase/lasource";
/** The radio group's `name`, and the `data-showcase-swipe` value on the screen. */
const RADIO = "lsc-s";

/** `Art` — every picture in the section is a plain `<img>`: static, lazy, no optimizer. */
function Art({
  src,
  alt = "",
  ...rest
}: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`${ASSETS}/${src}`} alt={alt} loading="lazy" decoding="async" {...rest} />
  );
}

/** The wordmark: sixteen letters on a gentle arc — the rust shadow, then the cream face over it.
 *  [letter, rotation, centre x, centre y, shadow x, shadow y, face y] */
const WORDMARK: ReadonlyArray<readonly [string, number, number, number, number, number, number]> = [
  ["L", -6, -141.23641304347825, 3.586956521739131, -137.0516304347826, 31.086956521739133, 23.913043478260875],
  ["a", -4.5, -103.27445652173913, 0.44836956521739135, -99.08967391304347, 27.948369565217394, 20.774456521739133],
  ["S", -1.5, -48.57336956521739, -3.1385869565217392, -44.388586956521735, 24.361413043478265, 17.187500000000004],
  ["o", 0, -10.611413043478255, -3.586956521739131, -6.426630434782601, 23.913043478260875, 16.73913043478261],
  ["u", 1.5, 27.350543478260878, -3.1385869565217392, 31.53532608695653, 24.361413043478265, 17.187500000000004],
  ["r", 3, 65.31250000000001, -1.7934782608695654, 69.49728260869567, 25.706521739130437, 18.532608695652176],
  ["c", 4.5, 103.27445652173914, 0.44836956521739135, 107.4592391304348, 27.948369565217394, 20.774456521739133],
  ["e", 6, 141.23641304347828, 3.586956521739131, 145.42119565217394, 31.086956521739133, 23.913043478260875],
];

const LETTER = {
  fontSize: 59.78260869565218,
  textAnchor: "middle",
  stroke: "#26211f",
  strokeWidth: 10.163043478260871,
  strokeLinejoin: "round",
  paintOrder: "stroke",
} as const;

/** One entry per screen: the picture, its legend, who speaks, and what they say. */
const SCREENS = [
  {
    src: "screens/lasource-village-snow.webp",
    label: ["the village in the snow", "le village sous la neige"],
    alt: [
      "The village map under snow: market stalls, chalets on the frozen pond, a wooden sign reading « Mon nid ».",
      "La carte du village sous la neige : des étals de marché, des chalets sur l'étang gelé, un panneau en bois « Mon nid ».",
    ],
    speaker: "Michael P. Coq",
    line: [
      "Welcome to Le Creux-aux-Fougères, our little village!",
      "Bienvenue au Creux-aux-Fougères, notre petit village !",
    ],
  },
  {
    src: "screens/lasource-village-rain.webp",
    label: ["the village in the rain", "le village sous la pluie"],
    alt: [
      "The same map in the rain, the meadow green, with the map's labels in plain type.",
      "La même carte sous la pluie, la prairie toute verte, avec les étiquettes de la carte en caractères simples.",
    ],
    speaker: "Rico",
    line: [
      "When it rains in Paris, it rains here too. Same hour, same sky.",
      "Quand il pleut à Paris, il pleut ici aussi. Même heure, même ciel.",
    ],
  },
  {
    src: "screens/lasource-market.webp",
    label: ["the butterfly hunt at the market", "la chasse aux papillons au marché"],
    alt: [
      "In front of the market: a camera frames a butterfly landing on a flower held out by a paw.",
      "Devant le marché : un appareil photo cadre un papillon qui se pose sur une fleur tendue par une patte.",
    ],
    speaker: "Greeta",
    line: [
      "Hold out a flower, keep still… snap! Twenty butterflies to find.",
      "Tends une fleur, ne bouge plus… clic ! Vingt papillons à trouver.",
    ],
  },
  {
    src: "screens/lasource-domaine.webp",
    label: ["your own plot", "ton propre domaine"],
    alt: [
      "« Mon domaine »: an isometric plot with a pond, a path and a kitchen-garden bed, and a row of things to place.",
      "« Mon domaine » : une parcelle en isométrique avec un étang, un chemin et un carré de potager, et une rangée d'objets à placer.",
    ],
    speaker: "Maggie",
    line: [
      "And this plot is yours: a pond, a kitchen garden, an apple tree.",
      "Et ce domaine est à toi : un étang, un potager, un pommier.",
    ],
  },
] as const;

const N = SCREENS.length;
const radioId = (i: number) => `lsc-s${i + 1}`;

function Chevron({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={dir === "prev" ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"}
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LaSourceShowcase({ slug, name, description, lang, href, url }: ShowcaseProps) {
  return (
    <section id={slug} className="lsc" aria-labelledby="ls-c-title">
      <div className="bank top" aria-hidden="true">
        <svg viewBox="0 0 1000 60" preserveAspectRatio="none">
          <path
            d="M0 0 H1000 V34 C900 44 820 30 700 38 S480 48 360 36 S120 30 0 40Z"
            fill="#a9c47e"
            stroke="#26211f"
            strokeWidth="2.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="bank bottom" aria-hidden="true">
        <svg viewBox="0 0 1000 60" preserveAspectRatio="none">
          <path
            d="M0 60 H1000 V22 C880 14 780 30 640 20 S420 12 300 24 S100 28 0 18Z"
            fill="#a9c47e"
            stroke="#26211f"
            strokeWidth="2.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="water" aria-hidden="true">
        <svg
          className="rings"
          style={{ left: -60, top: "58%", width: 360, height: 220 }}
          viewBox="0 0 360 220"
        >
          <g fill="none" stroke="#3f7a6c" strokeWidth="2.4" opacity=".28">
            <ellipse cx="180" cy="110" rx="60" ry="30" />
            <ellipse cx="180" cy="110" rx="110" ry="56" />
            <ellipse cx="180" cy="110" rx="170" ry="92" />
          </g>
        </svg>
        <svg
          className="rings"
          style={{ right: -80, top: "10%", width: 340, height: 200 }}
          viewBox="0 0 340 200"
        >
          <g fill="none" stroke="#3f7a6c" strokeWidth="2.4" opacity=".24">
            <ellipse cx="170" cy="100" rx="50" ry="26" />
            <ellipse cx="170" cy="100" rx="100" ry="52" />
            <ellipse cx="170" cy="100" rx="160" ry="88" />
          </g>
        </svg>
        <Art src="pad-b.svg" style={{ left: -40, top: "20%", width: 120, rotate: "30deg" }} />
        <Art src="pad-a.svg" style={{ right: -40, top: "48%", width: 100, rotate: "-40deg" }} />
      </div>

      <div className="grid">
        {/* ================================================ info: B's column */}
        <div className="info">
          <Art className="emblem" src="emblem.svg" />
          <h2 id="ls-c-title">
            <svg
              viewBox="-170 -50 340 104"
              role="img"
              aria-label={name}
              fontFamily="Lsc DynaPuff"
              fontWeight={600}
            >
              {WORDMARK.map(([ch, rot, cx, cy, sx, sy]) => (
                <text
                  key={`shadow-${ch}`}
                  x={sx}
                  y={sy}
                  transform={`rotate(${rot} ${cx} ${cy})`}
                  fill="#c0532a"
                  {...LETTER}
                >
                  {ch}
                </text>
              ))}
              {WORDMARK.map(([ch, rot, cx, cy, , , fy]) => (
                <text
                  key={`face-${ch}`}
                  x={cx}
                  y={fy}
                  transform={`rotate(${rot} ${cx} ${cy})`}
                  fill="#fbf0d4"
                  {...LETTER}
                >
                  {ch}
                </text>
              ))}
            </svg>
          </h2>
          <p className="since">
            <svg viewBox="0 0 250 46" aria-hidden="true">
              <path
                d="M6 40 Q38 6 70 34 Q98 10 126 32 Q150 14 174 30 Q192 18 210 28 Q222 22 232 27"
                fill="none"
                stroke="#26211f"
                strokeWidth="2.4"
                strokeDasharray="0 7"
                strokeLinecap="round"
              />
              <g fill="none" stroke="#3f7a6c" strokeWidth="2">
                <ellipse cx="70" cy="37" rx="11" ry="4" />
                <ellipse cx="126" cy="35" rx="9" ry="3.5" />
                <ellipse cx="174" cy="33" rx="7" ry="3" />
                <ellipse cx="210" cy="31" rx="5" ry="2.2" />
              </g>
              <ellipse cx="238" cy="28" rx="7" ry="4.5" fill="#9aa0aa" stroke="#26211f" strokeWidth="2" />
            </svg>
            <span>{pick(lang, "SINCE 2026", "DEPUIS 2026")}</span>
          </p>
          {description ? <p className="lede">{description}</p> : null}
          <div className="actions">
            {url ? (
              <a className="play" href={url}>
                <Art className="leaf" src="pad-c.svg" />
                <Art className="lotus" src="lotus.svg" />
                <span>
                  {pick(lang, "Play", "Jouer")}
                  <small>{name}</small>
                </span>
              </a>
            ) : null}
            <a className="more" href={href}>
              {pick(lang, "The story on Ariko", "L'histoire sur Ariko")}
            </a>
          </div>
        </div>

        {/* ================================================ the expression space: the screen at the end of the jetty, the gang on the knoll */}
        <div
          className="stage"
          role="group"
          aria-roledescription={pick(lang, "gallery", "galerie")}
          aria-label={pick(lang, `${name}, four screens`, `${name}, quatre écrans`)}
        >
          {SCREENS.map((s, i) => (
            <input
              key={radioId(i)}
              type="radio"
              name={RADIO}
              id={radioId(i)}
              defaultChecked={i === 0}
              aria-label={pick(
                lang,
                `Screen ${i + 1} of ${N}: ${s.label[0]}`,
                `Écran ${i + 1} sur ${N} : ${s.label[1]}`,
              )}
            />
          ))}

          <div className="screen">
            <svg
              className="wring"
              viewBox="0 0 720 560"
              style={{ left: 0, top: 0, width: "100%", height: "100%" }}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g fill="none" stroke="#3f7a6c" strokeWidth="2.4" opacity=".22">
                <ellipse cx="360" cy="300" rx="190" ry="300" />
                <ellipse cx="360" cy="300" rx="260" ry="350" />
                <ellipse cx="615" cy="400" rx="80" ry="22" />
                <ellipse cx="130" cy="440" rx="70" ry="18" />
              </g>
            </svg>
            <Art className="deco lotus1" src="waterlily.svg" aria-hidden="true" />
            <div className="deco clawd-pad" aria-hidden="true">
              <div className="leaf">
                <Art src="pad-b.svg" />
              </div>
              <Art className="who" src="chars/clawd.svg" />
            </div>
            <div className="deco helena-pad" aria-hidden="true">
              <div className="leaf">
                <Art src="pad-a.svg" />
              </div>
              <Art className="who" src="chars/helena.svg" style={{ scale: "-1 1" } as CSSProperties} />
            </div>
            <div className="phone">
              <div className="glass" data-showcase-swipe={RADIO}>
                {SCREENS.map((s, i) => (
                  <Art
                    key={s.src}
                    className={`g${i + 1}`}
                    src={s.src}
                    alt={pick(lang, s.alt[0], s.alt[1])}
                    aria-describedby={`ls-c-s${i + 1}`}
                  />
                ))}
              </div>
            </div>
            <Art className="deco owl" src="chars/owl.svg" aria-hidden="true" />
            <Art className="deco fly1" src="fly-2.svg" aria-hidden="true" />
            <Art className="deco fly2" src="fly-0.svg" aria-hidden="true" />
          </div>

          <svg className="deck" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M-150 340 C-70 260 -20 170 60 108 C150 40 270 8 400 6 S650 40 740 108 C820 170 870 260 950 340 V1600 H-150Z"
              fill="#a9c47e"
            />
            <path
              d="M-150 340 C-70 260 -20 170 60 108 C150 40 270 8 400 6 S650 40 740 108 C820 170 870 260 950 340"
              fill="none"
              stroke="#26211f"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M110 70 C200 30 300 20 400 19 S600 30 690 70"
              fill="none"
              stroke="#c3d99a"
              strokeWidth="5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              opacity=".8"
            />
            <g fill="#d8d3c6" stroke="#26211f" strokeWidth="2.4">
              <ellipse cx="34" cy="134" rx="22" ry="15" vectorEffect="non-scaling-stroke" />
              <ellipse cx="76" cy="96" rx="15" ry="10" fill="#c4bfb2" vectorEffect="non-scaling-stroke" />
              <ellipse cx="766" cy="134" rx="21" ry="15" vectorEffect="non-scaling-stroke" />
              <ellipse cx="726" cy="96" rx="14" ry="9" fill="#c4bfb2" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>
          <div className="crowd">
            <span className="tufts" aria-hidden="true">
              <Art src="meadow.svg" />
            </span>
            <label className="who michael" htmlFor={radioId(0)} aria-hidden="true">
              <Art className="idle" src="chars/michael.svg" />
              <Art className="talk" src="chars/michael-cheer.svg" />
            </label>
            <Art className="who bench" src="bench.svg" aria-hidden="true" />
            <label className="who rico" htmlFor={radioId(1)} aria-hidden="true">
              <Art className="idle" src="chars/rico.svg" />
              <Art className="talk" src="chars/rico-cheer.svg" />
            </label>
            <span className="who mimi flip" aria-hidden="true">
              <Art src="chars/mimi.svg" />
            </span>
            <label className="who maggie" htmlFor={radioId(3)} aria-hidden="true">
              <Art className="idle" src="chars/maggie.svg" />
              <Art className="talk" src="chars/maggie-cheer.svg" />
            </label>
            <label className="who greeta flip" htmlFor={radioId(2)} aria-hidden="true">
              <Art className="idle" src="chars/greeta.svg" />
              <Art className="talk" src="chars/greeta-cheer.svg" />
            </label>
          </div>
          {/* the line, on the knoll under the gang; the arrows are labels for the previous / next radio (the radios carry the keyboard) */}
          <div className="band">
            {SCREENS.map((s, i) => (
              <div key={s.speaker} className={`say s${i + 1}`} id={`ls-c-s${i + 1}`}>
                <div className="box">
                  <b>{s.speaker}</b>
                  <p>{pick(lang, s.line[0], s.line[1])}</p>
                </div>
                <span className="tail" />
              </div>
            ))}
            <div className="navs" aria-hidden="true">
              {SCREENS.map((s, i) => (
                <Fragment key={s.speaker}>
                  <label className={`nav prev n${i + 1}`} htmlFor={radioId((i + N - 1) % N)}>
                    <Chevron dir="prev" />
                  </label>
                  <label className={`nav next n${i + 1}`} htmlFor={radioId((i + 1) % N)}>
                    <Chevron dir="next" />
                  </label>
                </Fragment>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
