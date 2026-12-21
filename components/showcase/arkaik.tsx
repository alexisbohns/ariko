import "./arkaik.css";
import { pick, type ShowcaseProps } from "./types";

/**
 * Arkaik's section on the home page — its own art direction (Basalt, dark),
 * ported from explorations/showcase/arkaik/c.html.
 *
 * The gallery is a script-free horizontal scroll-snap track: every node's
 * `view-timeline` drives the card focus and the pager's lit item, and each
 * pager link is a plain `#arkc-nN` anchor that lands on its node with script
 * off. `data-showcase-pan` marks those links for the enhancement island that
 * turns the jump into a pan of the track (and keeps the page still).
 * Server-safe: no client boundary, no icon library, no router link.
 */

const FLOWER_D =
  "M50.0 0.0L52.6 0.4L55.1 1.6L57.4 3.5L59.4 5.8L61.1 8.5L62.6 11.2L63.9 13.7L65.2 15.9L66.5 17.6L68.0 18.8L69.8 19.5L71.9 19.8L74.5 19.8L77.3 19.7L80.4 19.6L83.6 19.8L86.6 20.3L89.4 21.4L91.6 23.0L93.3 25.0L94.2 27.5L94.5 30.2L94.0 33.1L93.0 36.0L91.5 38.9L89.9 41.5L88.4 43.9L87.1 46.1L86.3 48.1L86.0 50.0L86.3 51.9L87.1 53.9L88.4 56.1L89.9 58.5L91.5 61.1L93.0 64.0L94.0 66.9L94.5 69.8L94.2 72.5L93.3 75.0L91.6 77.0L89.4 78.6L86.6 79.7L83.6 80.2L80.4 80.4L77.3 80.3L74.5 80.2L71.9 80.2L69.8 80.5L68.0 81.2L66.5 82.4L65.2 84.1L63.9 86.3L62.6 88.8L61.1 91.5L59.4 94.2L57.4 96.5L55.1 98.4L52.6 99.6L50.0 100.0L47.4 99.6L44.9 98.4L42.6 96.5L40.6 94.2L38.9 91.5L37.4 88.8L36.1 86.3L34.8 84.1L33.5 82.4L32.0 81.2L30.2 80.5L28.1 80.2L25.5 80.2L22.7 80.3L19.6 80.4L16.4 80.2L13.4 79.7L10.6 78.6L8.4 77.0L6.7 75.0L5.8 72.5L5.5 69.8L6.0 66.9L7.0 64.0L8.5 61.1L10.1 58.5L11.6 56.1L12.9 53.9L13.7 51.9L14.0 50.0L13.7 48.1L12.9 46.1L11.6 43.9L10.1 41.5L8.5 38.9L7.0 36.0L6.0 33.1L5.5 30.2L5.8 27.5L6.7 25.0L8.4 23.0L10.6 21.4L13.4 20.3L16.4 19.8L19.6 19.6L22.7 19.7L25.5 19.8L28.1 19.8L30.2 19.5L32.0 18.8L33.5 17.6L34.8 15.9L36.1 13.7L37.4 11.2L38.9 8.5L40.6 5.8L42.6 3.5L44.9 1.6L47.4 0.4Z";

const WORDMARK_D = [
  "M316.906 7.70364C349.72 -4.14224 393.905 -2.03248 406.135 12.009C420.634 28.6574 433.833 41.1762 411.788 68.2636C394.216 89.8546 349.716 114.404 349.597 114.47C349.71 114.508 381.292 125.037 396.685 138.828C405.645 146.856 438.107 177.82 407.142 198.659C398.387 204.551 345.278 170.746 312.864 161.892C301.413 158.765 298.981 183.211 285.11 184.207C270.469 185.257 261.52 176.141 253.523 163.83C243.097 147.778 251.79 66.0585 261.653 49.6792C276.589 24.8751 291.419 16.9043 316.906 7.70364ZM325.308 47.3707C320.185 48.4607 301.385 50.1142 305.93 68.3549C309.218 81.5519 319.673 81.5683 324.203 80.2372C357.583 70.4286 372.952 37.2344 325.308 47.3707Z",
  "M861.124 32.0387C861.267 31.9604 861.409 31.8821 861.542 31.8055C903.763 22.063 888.905 76.9209 911.85 83.9768C915.877 82.5995 918.848 78.435 922.245 75.8551C943.766 59.5235 1011.3 32.3231 1037.19 36.0893C1060.87 39.5289 1075.21 66.1234 1062.02 81.3816C1053.83 90.8441 1017.02 88.4488 995.188 100.82C1005.79 107.096 1024.55 128.15 1034.65 137.124C1053.84 154.163 1067.77 161.134 1079.99 183.239C1080.15 189.211 1078.37 195.568 1072.01 197.763C1016.89 216.823 997.003 125.937 948.905 132.529C932.218 141.629 937.238 155.731 931.216 168.101C924.936 181.528 909.061 188.47 895.448 182.489C860.26 167.18 842.39 71.3287 850.094 40.2083C851.135 36.0051 857.667 33.4044 861.124 32.0387Z",
  "M439.907 22.7343C454.19 22.7043 464.898 25.3377 474.098 37.2344C479.657 44.4215 482.283 56.3138 487.524 63.8766C531.623 75.1724 601.861 9.71712 630.871 61.5183C648.901 93.7134 583.676 104.852 563.733 102.79C563.733 102.79 594.007 140.464 586.01 170.533C575.093 190.142 550.946 188.438 541.777 173.741C529.296 153.737 504.562 98.7987 492.382 119.536C482.865 135.735 501.496 165.435 484.924 180.455C468.937 194.945 441.012 186.629 436.121 167.525C432.984 155.274 438.124 94.7193 429.684 61.7615C425.346 44.8253 418.347 27.5389 439.907 22.7343Z",
  "M651.399 40.6323C662.047 12.3744 714.19 45.4648 724.327 57.5704C735.337 70.718 733.994 83.8036 740.47 95.1916C754.163 119.271 785.445 150.662 779.432 166.126C775.619 175.932 770.278 181.756 760.302 185.096C743.331 190.778 736.27 171.076 720.729 161.978C711.001 156.288 687.132 161.139 678.052 166.264C668.872 171.445 662.447 179.217 650.99 182.419C628.324 188.754 613.022 165.981 617.639 147.776C625.096 118.381 638.163 75.6281 651.399 40.6323ZM699.488 90.9673C690.021 66.8271 676.751 65.5424 669.515 91.7169C668.56 95.1741 665.284 107.028 684.068 106.373C703.183 105.707 704.164 102.892 699.488 90.9673Z",
  "M790.877 52.729C820.881 64.9472 840.046 84.9422 840.245 119.406C840.375 141.763 848.573 181.593 816.756 183.505C779.553 185.742 765.465 42.3808 790.877 52.729Z",
  "M95.6759 24.8084C115.634 -0.568543 172.112 72.9065 180.399 83.4408C182.778 86.4652 186.151 86.2474 189.281 84.8469C212.154 74.6168 235.353 79.7827 243.745 100.233C254.982 127.617 242.011 121.754 229.388 140.314C233.615 148.406 232.992 149.387 237.476 159.972C244.1 175.608 213.253 188.422 197.735 177.604C189.978 172.196 178.955 157.469 175.087 145.521C155.356 148.906 137.39 152.001 117.463 154.878C97.4201 163.592 100.955 197.928 86.6707 214.771C84.4176 216.744 81.023 215.863 78.6931 215.386C47.7723 209.054 35.7779 198.502 43.5237 167.309C37.9554 163.315 17.3393 162.879 8.57038 151.961C3.40611 145.531 0.414643 141.438 0.0104128 131.615C-0.89813 109.5 57.9394 119.745 62.1094 111.621C74.0754 88.2946 79.0585 45.9444 95.6759 24.8084ZM138.15 87.1977C124.538 65.1285 111.251 66.2267 108.79 93.2715C108.464 96.8436 107.351 109.091 125.718 105.103C144.41 101.044 144.874 98.0996 138.15 87.1977Z",
];

const EDGE_UP = "M0 0 C44 0 44 52 88 52";
const EDGE_DOWN = "M0 52 C44 52 44 0 88 0";

type Node = {
  n: 1 | 2 | 3 | 4;
  image: string;
  edge?: string;
  alt: [string, string];
  title: [string, string];
  text: [string, string];
  tab: [string, string];
};

const NODES: Node[] = [
  {
    n: 1,
    image: "screens.jpg",
    edge: EDGE_UP,
    alt: [
      "Arkaik's Screens map: a flow's screens laid out side by side, mobile above desktop, each marked Live.",
      "La carte des écrans d'Arkaik : les écrans d'un parcours côte à côte, mobile au-dessus du bureau, chacun marqué Live.",
    ],
    title: ["Every screen, side by side", "Tous les écrans, côte à côte"],
    text: [
      "Each flow lays out its screens in order — phone above desktop — with what is live on every platform at a glance.",
      "Chaque parcours aligne ses écrans dans l'ordre — mobile au-dessus, bureau en dessous — et tu vois d'un coup d'œil ce qui est en ligne sur chaque plateforme.",
    ],
    tab: ["Screens", "Écrans"],
  },
  {
    n: 2,
    image: "acceptance.jpg",
    edge: EDGE_DOWN,
    alt: [
      "An acceptance open beside its journey: Given, When, Then, and its status per platform.",
      "Un critère de recette ouvert à côté de son parcours : Given, When, Then, et son statut par plateforme.",
    ],
    title: ["Promises you can check", "Des promesses vérifiables"],
    text: [
      "A journey says what it must do in Given / When / Then, and each platform says whether it does yet.",
      "Un parcours dit ce qu'il doit faire en Given / When / Then, et chaque plateforme indique si elle y arrive déjà.",
    ],
    tab: ["Acceptance", "Recette"],
  },
  {
    n: 3,
    image: "changelog.jpg",
    edge: EDGE_UP,
    alt: [
      "The changelog: releases on the left, each shipped change dated and linked to its nodes.",
      "Le changelog : les versions à gauche, chaque changement livré daté et relié à ses nœuds.",
    ],
    title: ["A changelog that writes itself", "Un changelog qui s'écrit tout seul"],
    text: [
      "Releases are derived from the map's own journal: every change shipped, dated, and tied to the nodes it touched.",
      "Les versions se déduisent du journal de la carte : chaque changement livré est daté et relié aux nœuds qu'il touche.",
    ],
    tab: ["Changelog", "Changelog"],
  },
  {
    n: 4,
    image: "findings.jpg",
    alt: [
      "Findings: 188 open over time, and one finding weighed on a risk matrix as priority P1.",
      "Les constats : 188 ouverts au fil du temps, et un constat pesé sur une matrice de risques en priorité P1.",
    ],
    title: ["Findings, weighed", "Des constats, pesés"],
    text: [
      "Audit findings land on a risk matrix — severity, priority, cost — so the next milestone picks itself.",
      "Les constats d'audit atterrissent sur une matrice de risques — gravité, priorité, coût — et la prochaine étape se choisit d'elle-même.",
    ],
    tab: ["Findings", "Constats"],
  },
];

export function ArkaikShowcase({ slug, name, description, lang, href, url }: ShowcaseProps) {
  return (
    <section className="arkc" id={slug} aria-labelledby="arkc-title">
      <div className="arkc-flower" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <path fill="currentColor" d={FLOWER_D} />
        </svg>
      </div>
      <div className="arkc-inner">
        <div className="arkc-info">
          <div className="arkc-mark">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/showcase/arkaik/arkaik-stone.svg" alt="" width={72} height={72} decoding="async" />
            <h2 id="arkc-title">
              <svg className="arkc-word" viewBox="0 0 1080 216" role="img" aria-label={name}>
                {WORDMARK_D.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
            </h2>
          </div>
          <p className="arkc-hand">{pick(lang, "for product architects", "pour les architectes produit")}</p>
          {description ? <p className="arkc-desc">{description}</p> : null}
          <ul className="arkc-facts">
            <li className="arkc-chip">
              <i aria-hidden="true"></i>
              {pick(lang, "Since", "Depuis")} <b>2026</b>
            </li>
            <li className="arkc-chip is-live">
              <i aria-hidden="true"></i>
              <b>{pick(lang, "Live", "En ligne")}</b> {pick(lang, "on the web", "sur le web")}
            </li>
          </ul>
          <div className="arkc-actions">
            {url ? (
              <a className="arkc-btn arkc-btn--filled" href={url}>
                {pick(lang, "Open Arkaik", "Ouvrir Arkaik")}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 7h10v10" />
                  <path d="M7 17 17 7" />
                </svg>
              </a>
            ) : null}
            <a className="arkc-btn arkc-btn--tonal" href={href}>
              {pick(lang, "The story on Ariko", "Son histoire sur Ariko")}
            </a>
          </div>
        </div>

        <div className="arkc-canvas">
          <ol className="arkc-track" aria-label={pick(lang, "Screens of Arkaik", "Écrans d'Arkaik")}>
            {NODES.map((node) => (
              <li className="arkc-node" id={`arkc-n${node.n}`} data-n={node.n} key={node.n}>
                <span className="arkc-handle l" aria-hidden="true"></span>
                <span className="arkc-handle r" aria-hidden="true"></span>
                {node.edge ? (
                  <svg className="arkc-edge" viewBox="0 0 88 52" preserveAspectRatio="none" aria-hidden="true">
                    <path d={node.edge} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
                  </svg>
                ) : null}
                <article className="arkc-card">
                  <a className="arkc-frame" href={`/showcase/arkaik/${node.image}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/showcase/arkaik/${node.image}`}
                      alt={pick(lang, ...node.alt)}
                      width={1856}
                      height={990}
                      decoding="async"
                      loading="lazy"
                    />
                  </a>
                  <div className="arkc-cap">
                    <h3>{pick(lang, ...node.title)}</h3>
                    <p>{pick(lang, ...node.text)}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>

          <ul className="arkc-tools" aria-label={pick(lang, "Jump to a screen", "Aller à un écran")}>
            {NODES.map((node) => (
              <li key={node.n}>
                <a href={`#arkc-n${node.n}`} data-showcase-pan="">
                  <i aria-hidden="true">{node.n}</i>
                  {pick(lang, ...node.tab)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
