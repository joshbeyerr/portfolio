import type { CSSProperties } from "react";

import card from "./feature-card.module.css";
import { FeatureHeader, type FeatureHeaderProps } from "./feature-header";
import styles from "./in-between-card.module.css";

/** Loose circles that almost share a middle, like the ones in the logo. */
const RINGS = Array.from({ length: 7 }, (_, index) => {
  const angle = index * 2.4;
  const drift = 10 + (index % 4) * 7;
  return {
    x: Math.cos(angle) * drift,
    y: Math.sin(angle) * drift,
    radius: 196 + ((index * 37) % 44),
    width: 1 + (index % 3) * 0.4,
    strength: 0.35 + ((index * 3) % 5) * 0.13,
    seconds: 46 + index * 9,
  };
});

/** Real places from the map, and where on the rings each one starts. */
const SPACES: [name: string, degrees: number][] = [
  ["New Stadium", -8],
  ["1RG", 60],
  ["eye dot studio", 196],
  ["Space Unltd", 292],
];

/** The logo's rings without its words, carrying some of the spaces. They turn while pointed at. */
export function InBetweenCard(header: FeatureHeaderProps) {
  return (
    <article className={`${card.card} ${styles.inBetween}`}>
      <FeatureHeader {...header} />
      <svg className={styles.rings} viewBox="-285 -320 660 560" aria-hidden="true">
        {RINGS.map((ring, index) => (
          <g
            key={index}
            className={styles.turning}
            style={{ "--seconds": `${ring.seconds}s`, "--way": index % 2 ? "reverse" : "normal" } as CSSProperties}
          >
            <circle
              cx={ring.x.toFixed(1)}
              cy={ring.y.toFixed(1)}
              r={ring.radius}
              strokeWidth={ring.width}
              opacity={ring.strength.toFixed(2)}
            />
          </g>
        ))}
        {SPACES.map(([name, degrees]) => (
          <g key={name} data-right={Math.abs(degrees) < 60 ? "" : undefined} transform={`rotate(${degrees})`}>
            <g className={styles.turning}>
              <g transform="translate(218 0)">
                {/* Turns the other way at the same speed, so the name stays level. */}
                <g className={styles.turning} style={{ "--way": "reverse" } as CSSProperties}>
                  <g transform={`rotate(${-degrees})`}>
                    <circle r="5" className={styles.dot} />
                    <text x="13" y="4.5">
                      {name}
                    </text>
                  </g>
                </g>
              </g>
            </g>
          </g>
        ))}
      </svg>
    </article>
  );
}
