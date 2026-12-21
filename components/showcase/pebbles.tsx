import "./pebbles.css";
import { pick, type ShowcaseProps } from "./types";

/**
 * Pebbles' showcase — "the scrapbook volume": an open book, the project's
 * facts on the verso, a taped phone and its instant-photo caption on the recto.
 *
 * Ported from explorations/showcase/pebbles/c.html. Server-safe and script-free:
 * the gallery is three radios and `:checked ~` selectors (pebbles.css), the
 * stones are `<label for>` prev/next, and every screen is in the HTML.
 */

const ASSETS = "/showcase/pebbles";

/** The same pebble path as the stones under the title; drawn once, used six times. */
const STONE_PATH =
  "M9.75 205.3C-14.3 161.3 30.5 46.9 73.2 14.4C141.4 -37.7 261.5 101.4 247.3 177.8C232.8 255.3 48.8 276.7 9.75 205.3Z";

function Stone({
  dir,
  screen,
  to,
}: {
  dir: "prev" | "next";
  screen: number;
  to: number;
}) {
  return (
    <label className={`stone ${dir} st-${screen}`} htmlFor={`pbb-s${to}`}>
      <svg viewBox="-6 -6 264 264">
        <path className="s" d={STONE_PATH} />
        <path
          className="c"
          d={dir === "prev" ? "M146 92 L108 128 L146 164" : "M110 92 L148 128 L110 164"}
        />
      </svg>
    </label>
  );
}

export function PebblesShowcase({ slug, name, description, lang, href, url }: ShowcaseProps) {
  const screens = [
    {
      file: "pebbles-path.webp",
      label: pick(lang, "Screen 1 of 3: the Path", "Écran 1 sur 3 : le Chemin"),
      alt: pick(
        lang,
        "The Path: moments kept as instant photos along a timeline, under a strip of stacked stones, one per week.",
        "Le Chemin : les moments gardés comme des photos instantanées le long d'une ligne du temps, sous une bande de galets empilés, un par semaine.",
      ),
      title: pick(lang, "The Path", "Le Chemin"),
      text: pick(
        lang,
        "Every moment you keep lands on one long path, printed like an instant photo.",
        "Chaque moment que tu gardes se pose sur un long chemin, tiré comme une photo instantanée.",
      ),
    },
    {
      file: "pebbles-month.webp",
      label: pick(lang, "Screen 2 of 3: the month", "Écran 2 sur 3 : le mois"),
      alt: pick(
        lang,
        "November, set as a book chapter: the month's pebbles around its days, and its people in order of appearance.",
        "Novembre, mis en page comme un chapitre de livre : les galets du mois autour de ses jours, et les personnes croisées, dans l'ordre d'apparition.",
      ),
      title: pick(lang, "A month, bound", "Un mois, relié"),
      text: pick(
        lang,
        "Each month closes like a chapter: its pebbles, and the people in order of appearance.",
        "Chaque mois se referme comme un chapitre : ses galets, et les personnes dans l'ordre où elles sont apparues.",
      ),
    },
    {
      file: "pebbles-pebble.webp",
      label: pick(lang, "Screen 3 of 3: a pebble", "Écran 3 sur 3 : un galet"),
      alt: pick(
        lang,
        "A single pebble: a cassette, a reel-to-reel voice note, and the polished stone with its emotion and domains.",
        "Un seul galet : une cassette, une note vocale sur bobine, et la pierre polie avec son émotion et ses domaines.",
      ),
      title: pick(lang, "One pebble", "Un galet"),
      text: pick(
        lang,
        "A voice note on tape, a polished stone, the emotion of the day.",
        "Une note vocale sur cassette, une pierre polie, l'émotion du jour.",
      ),
    },
  ];

  return (
    <section id={slug} className="pbb" aria-labelledby="pbb-title">
      <div className="book">
        <div className="gutter" aria-hidden="true" />

        {/* VERSO — standard fields, set as a chapter opener */}
        <div className="page verso">
          <span className="running sc" aria-hidden="true">
            {name} · {pick(lang, "since", "depuis")} 2026
          </span>
          <span className="ticks" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="verso__icon" src={`${ASSETS}/app-icon.png`} alt="" loading="lazy" decoding="async" />
          <span className="part sc">{pick(lang, "part the first", "première partie")}</span>
          <h2 id="pbb-title">{name}</h2>
          <span className="since">
            {pick(lang, "since", "depuis")} <b>2026</b>
          </span>
          <span className="marks" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSETS}/low-neutral.svg`} alt="" loading="lazy" decoding="async" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSETS}/medium-positive.svg`} alt="" loading="lazy" decoding="async" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSETS}/high-positive.svg`} alt="" loading="lazy" decoding="async" />
          </span>
          {description ? <p className="lede">{description}</p> : null}
          <p className="colophon">
            {pick(lang, "Kept in ", "Gardés dans la ")}
            <em>{pick(lang, "joy", "joie")}</em>
            {pick(lang, ", ", ", la ")}
            <em>{pick(lang, "peace", "paix")}</em>
            {pick(lang, " & ", " & la ")}
            <em>{pick(lang, "sadness", "tristesse")}</em>
            {pick(lang, ", on iPhone & the web.", ", sur iPhone & sur le web.")}
          </p>
          <div className="verso__actions">
            {url ? (
              <a className="btn" href={url}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
                {pick(lang, "Open ", "Ouvrir ")}
                {name}
              </a>
            ) : null}
            <a className="more sc" href={href}>
              {pick(lang, "read the story on ariko", "lire l'histoire sur ariko")}
            </a>
          </div>
          <span className="folio" aria-hidden="true">
            — i —
          </span>
        </div>

        {/* RECTO — a scrapbook page: one screen at a time; the instant photo carries its caption */}
        <div className="page recto">
          <div className="scrap">
            {/* state: one radio per screen (arrow keys move between them), no script */}
            {screens.map((screen, i) => (
              <input
                key={screen.file}
                type="radio"
                name="pbb-screen"
                id={`pbb-s${i + 1}`}
                defaultChecked={i === 0}
                aria-label={screen.label}
              />
            ))}

            <div className="board">
              <div className="mount">
                <div className="phone">
                  <div className="phone__screen">
                    {screens.map((screen, i) => (
                      <figure key={screen.file} className={`shot shot-${i + 1}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${ASSETS}/${screen.file}`} alt={screen.alt} loading="lazy" decoding="async" />
                      </figure>
                    ))}
                  </div>
                </div>
              </div>

              <div className="noter">
                <div className="stones" aria-hidden="true">
                  <Stone dir="prev" screen={1} to={3} />
                  <Stone dir="next" screen={1} to={2} />
                  <Stone dir="prev" screen={2} to={1} />
                  <Stone dir="next" screen={2} to={3} />
                  <Stone dir="prev" screen={3} to={2} />
                  <Stone dir="next" screen={3} to={1} />
                </div>
                <div className="polaroid">
                  <span className="tape" aria-hidden="true" />
                  <div className="caps" aria-live="polite">
                    {screens.map((screen, i) => (
                      <div key={screen.file} className={`cap cap-${i + 1}`}>
                        <h3>{screen.title}</h3>
                        <p>{screen.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <span className="folio" aria-hidden="true">
            — ii —
          </span>
        </div>
      </div>
    </section>
  );
}
