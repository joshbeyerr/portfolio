"use client";

import { memo, useState, type CSSProperties, type ReactNode } from "react";

import type { WorkWeatherSnapshot } from "@/lib/weather";
import styles from "./toronto-sky.module.css";

const DEGREE = "\u00B0";
/* Where the downtown skyline meets the park. */
const HORIZON = 204;
const YUMMY_URL =
  "https://www.google.com/maps/search/?api=1&query=Yummy+Korean+Food+Restaurant+710+Bloor+St+W+Toronto";

const FUTURE_URL =
  "https://www.google.com/maps/search/?api=1&query=Future+Bistro+483+Bloor+St+W+Toronto";

type Rgb = [number, number, number];
type Palette = Record<"top" | "low" | "far" | "near" | "grass" | "brick", Rgb>;

/* Flat print colours. The sky blends between them around the real sunrise and sunset. */
const NIGHT: Palette = { top: [30, 58, 138], low: [104, 152, 222], far: [58, 96, 176], near: [24, 44, 104], grass: [28, 84, 96], brick: [92, 52, 92] };
const DUSK: Palette = { top: [66, 102, 190], low: [255, 156, 108], far: [196, 112, 128], near: [70, 58, 116], grass: [74, 104, 104], brick: [138, 66, 78] };
const DAY: Palette = { top: [128, 200, 246], low: [226, 243, 248], far: [156, 200, 224], near: [84, 134, 176], grass: [126, 190, 122], brick: [198, 100, 76] };
/* The park turns white when it snows. */
const SNOWY: Rgb = [226, 236, 248];
const GREY: Rgb = [168, 178, 190];

/* Buildings as [left, width, height], standing on the horizon. */
const FAR = [
  [0, 34, 40], [40, 26, 56], [70, 40, 46], [116, 24, 66], [146, 36, 50], [188, 28, 62],
  [286, 30, 58], [322, 26, 76], [354, 36, 62], [396, 24, 84], [426, 34, 66], [466, 28, 56],
  [500, 38, 68], [544, 26, 50], [574, 30, 60],
];
const NEAR = [
  [-4, 40, 27], [44, 30, 38], [82, 26, 30], [114, 34, 44], [156, 24, 34], [292, 28, 42],
  [328, 34, 54], [370, 22, 38], [400, 36, 62], [444, 26, 46], [478, 32, 52], [518, 24, 36],
  [548, 34, 42], [588, 20, 30],
];
const WINDOWS = NEAR.flatMap(([x, width, height], building) => {
  const spots = [];
  for (let column = x + 5; column < x + width - 5; column += 6) {
    for (let row = 6; row < height - 6; row += 8) {
      /* A fixed scatter, so the same lights are on every visit. */
      if ((column * 7 + row * 13 + building * 5) % 11 < 4) {
        spots.push({ x: column, y: HORIZON - height + row, twinkle: (column + row) % 9 === 0 });
      }
    }
  }
  return spots;
});
/* Trees as [centre, base, size]. */
const TREES = [
  [166, 215, 15], [184, 219, 20], [206, 224, 14], [30, 212, 16], [54, 210, 21], [76, 210, 15],
  [404, 229, 17], [422, 228, 13],
];
const FLOODLIGHTS = [
  [240, 232], [372, 233],
];
const FLAKES = Array.from({ length: 26 }, (_, index) => ({
  left: (index * 61.8) % 100,
  delay: -((index * index * 1.37) % 6),
}));

function mix(from: Rgb, to: Rgb, amount: number) {
  return from.map((value, index) => value + (to[index] - value) * amount) as Rgb;
}

function mixPalette(from: Palette, to: Palette, amount: number): Palette {
  return {
    top: mix(from.top, to.top, amount),
    low: mix(from.low, to.low, amount),
    far: mix(from.far, to.far, amount),
    near: mix(from.near, to.near, amount),
    grass: mix(from.grass, to.grass, amount),
    brick: mix(from.brick, to.brick, amount),
  };
}

function css(color: Rgb) {
  return `rgb(${color.map(Math.round).join(" ")})`;
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

/** Height of the sun or moon above the horizon, as a CSS top value. */
function bodyTop(progress: number) {
  const height = progress < 0 || progress > 1 ? -1.2 : Math.sin(progress * Math.PI);
  return `${72 - height * 30}%`;
}

function formatHour(hour: number) {
  const whole = Math.floor(hour) % 24;
  return `${whole % 12 || 12} ${whole < 12 ? "a.m." : "p.m."}`;
}

/* Both drawings share this frame, so the shop lines up with the street behind it. */
const FRAME = {
  className: styles.scene,
  viewBox: "0 0 600 266",
  preserveAspectRatio: "xMaxYMax slice",
};

/** Christie Pits, with downtown behind it. */
const Park = memo(function Park() {
  return (
    <svg {...FRAME}>
      <g className={styles.far}>
        {FAR.map(([x, width, height]) => (
          <rect key={x} x={x} y={HORIZON - height} width={width} height={height + 40} />
        ))}
      </g>
      <g className={styles.near}>
        {NEAR.map(([x, width, height]) => (
          <rect key={x} x={x} y={HORIZON - height} width={width} height={height + 40} />
        ))}
        {/* CN Tower */}
        <path d="M256.6 236L260.4 112h3.2L267.4 236z" />
        <path d="M254 114q0-6.5 4.5-8h7q4.5 1.5 4.5 8l-3.5 4.500h-9z" />
        <path d="M260.6 107l.6-18h1.600l.6 18z" />
        <rect x="259.6" y="92" width="4.8" height="3.6" rx="1" />
        <rect x="261.5" y="70" width="1" height="20" />
      </g>
      <g className={styles.lights}>
        {WINDOWS.map(({ x, y, twinkle }) => (
          <rect
            key={`${x}-${y}`}
            className={twinkle ? styles.twinkle : undefined}
            x={x}
            y={y}
            width="2.4"
            height="3.2"
          />
        ))}
        <rect className={styles.towerLight} x="255" y="112" width="14" height="1.8" />
      </g>
      {/* The bowl: far bank, trees along the rim, then the diamond at the bottom. */}
      <path className={styles.bank} d="M-10 214C50 200 110 202 180 214S320 234 400 228S540 212 610 214V280H-10z" />
      <g className={styles.trees}>
        {TREES.map(([x, y, size]) => (
          <path key={x} d={`M${x} ${y - size * 1.7}l${size * 0.52} ${size * 1.5}h${-size * 1.04}zM${x - 1} ${y - 4}h2v6h-2z`} />
        ))}
        {FLOODLIGHTS.map(([x, y]) => (
          <path key={x} d={`M${x - 0.8} ${y - 42}h1.6v44h-1.6zM${x - 7} ${y - 47}h14v6h-14z`} />
        ))}
      </g>
      <g className={styles.lights}>
        {FLOODLIGHTS.map(([x, y]) => (
          <path key={x} d={`M${x - 5.6} ${y - 45.6}h3v3h-3zM${x - 1.5} ${y - 45.6}h3v3h-3zM${x + 2.6} ${y - 45.6}h3v3h-3z`} />
        ))}
      </g>
      <path className={styles.lawn} d="M-10 226C80 222 170 226 250 238S420 246 610 236V280H-10z" />
      <path className={styles.sand} d="M306 239l34 9-34 11-34-11z" />
      <path className={styles.lawn} d="M306 243.500l17 4.5-17 5.5-17-5.500z" />
      <path className={styles.bases} d="M304.5 239.500h3v1.600h-3zM336 247.200h3v1.600h-3zM304.5 256h3v1.600h-3zM273 247.200h3v1.600h-3z" />
    </svg>
  );
});

/** A place on the street that names itself under the pointer and links to its map. */
function Spot({
  href,
  note,
  className,
  onVisit,
  children,
}: {
  href: string;
  note: string;
  className: string;
  onVisit: (note: string | null) => void;
  children: ReactNode;
}) {
  return (
    <a
      className={`${styles.spot} ${className}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${note}, on Google Maps`}
      onPointerEnter={() => onVisit(note)}
      onPointerLeave={() => onVisit(null)}
      onFocus={() => onVisit(note)}
      onBlur={() => onVisit(null)}
    >
      {children}
    </a>
  );
}

/** Future Bistro, up on the rim of the park. Held to the left edge, so narrow cards never crop it. */
const Annex = memo(function Annex({ onVisit }: { onVisit: (note: string | null) => void }) {
  return (
    <svg {...FRAME} className={`${styles.scene} ${styles.street}`} preserveAspectRatio="xMinYMax slice">
      <Spot
        href={FUTURE_URL}
        note="Future Bistro, my favourite café"
        className={styles.future}
        onVisit={onVisit}
      >
        <path className={styles.plaster} d="M28 199h48v33H28zM26 196h52v4H26z" />
        <path className={styles.glow} d="M32 219h16v9H32zM62 219h10v9H62z" />
        <path className={styles.plasterDark} d="M52 218h7v14h-7z" />
        <rect className={styles.sign} x="28" y="202" width="48" height="12" />
        <text x="52" y="211" textAnchor="middle">
          FUTURE
        </text>
        <path className={styles.awningStripe} d="M28 214h48l2 3H26z" />
        {/* The patio */}
        <path className={styles.umbrella} d="M81 222q7-7 14 0z" />
        <path className={styles.plasterDark} d="M87.500 221h1v11h-1zM84 228h8v1h-8z" />
      </Spot>
    </svg>
  );
});

/** Koreatown's stretch of Bloor, with Yummy open. */
const Bloor = memo(function Bloor({ onVisit }: { onVisit: (note: string | null) => void }) {
  return (
    <svg {...FRAME} className={`${styles.scene} ${styles.street}`}>
      <g aria-hidden="true">
        <path className={styles.near} d="M440 196h42v54h-42zM548 200h62v50h-62z" />
        <path className={styles.awning} d="M444 224h34v7h-34zM554 226h52v7h-52z" />
        <path className={styles.lights} d="M448 204h8v10h-8zM466 204h8v10h-8zM558 208h8v9h-8zM576 208h8v9h-8zM448 234h26v12h-26zM558 236h44v10h-44z" />
      </g>
      <Spot
        href={YUMMY_URL}
        note="Yummy, my favourite local restaurant"
        className={styles.yummy}
        onVisit={onVisit}
      >
        <path className={styles.steam} d="M534 184c-4-5 4-7 0-13" />
        <path className={styles.steam} d="M539 184c-4-5 4-7 0-13" />
        <path className={styles.brick} d="M482 188h66v62h-66zM531 184h11v5h-11z" />
        <path className={styles.glow} d="M490 195h11v11h-11zM509.5 195h11v11h-11zM529 195h11v11h-11zM488 231h34v15h-34z" />
        <path className={styles.door} d="M527 230h14v20h-14z" />
        <rect className={styles.sign} x="480" y="211" width="70" height="15" />
        <text x="515" y="222.2" textAnchor="middle">
          YUMMY
        </text>
      </Spot>
      <path className={styles.pavement} aria-hidden="true" d="M432 250h180v20h-180z" />
    </svg>
  );
});

/** Toronto right now: the sky follows the real hour and weather. Moving across it moves through the day. */
export function TorontoSky({
  weather,
  loading,
  hour,
}: {
  weather: WorkWeatherSnapshot | null;
  loading: boolean;
  /** Hours since midnight in Toronto, or null before the clock is known. */
  hour: number | null;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [visiting, setVisiting] = useState<string | null>(null);
  /* Waits for the real sunset time, so the sky never flashes the wrong colours. */
  const shown = loading ? null : (picked ?? hour);
  const { sunrise, sunset } = weather ?? { sunrise: 7, sunset: 19 };
  const condition = weather?.conditionKey ?? "clear";

  const sky: CSSProperties = {};
  let light = false;

  if (shown !== null) {
    /* Hours inside daylight; negative at night. */
    const daylight = Math.min(shown - sunrise, sunset - shown);
    const overcast = ["cloudy", "fog", "rain", "snow", "storm"].includes(condition) ? 0.38 : 0;
    const base =
      daylight < 0
        ? mixPalette(DUSK, NIGHT, clamp(-daylight / 1.6))
        : mixPalette(DUSK, DAY, clamp(daylight / 1.6));
    const night = 24 - (sunset - sunrise);
    const sinceSunset = (shown - sunset + 24) % 24;
    light = daylight > 0.3;

    Object.assign(sky, {
      "--top": css(mix(base.top, GREY, light ? overcast : overcast * 0.4)),
      "--low": css(mix(base.low, GREY, overcast)),
      "--far": css(mix(base.far, GREY, overcast * 0.6)),
      "--near": css(base.near),
      "--grass": css(condition === "snow" ? mix(base.grass, SNOWY, light ? 0.92 : 0.6) : base.grass),
      "--brick": css(base.brick),
      "--lights": clamp(0.35 - daylight / 1.2),
      "--body-left": `${(shown / 24) * 100}%`,
      "--sun-top": bodyTop((shown - sunrise) / (sunset - sunrise)),
      "--moon-top": bodyTop(sinceSunset / night),
    });
  }

  const temperature =
    picked === null ? weather?.temperatureC : weather?.hourlyC[Math.min(23, Math.floor(picked))];
  const caption = visiting
    ? visiting
    : picked === null
      ? (weather?.condition ?? (loading ? "Checking the sky" : "Weather is unavailable"))
      : `At ${formatHour(picked)}`;

  const pickFromPointer = (event: React.PointerEvent<HTMLInputElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setPicked(clamp((event.clientX - bounds.left) / bounds.width) * 23.99);
  };

  return (
    <>
      {shown !== null ? (
        <div className={styles.sky} style={sky} aria-hidden="true">
          <span className={`${styles.body} ${styles.sun}`} />
          <span className={`${styles.body} ${styles.moon}`} />
          {condition === "clear" ? null : (
            <div className={styles.clouds}>
              <span />
              <span />
              {condition === "partly-cloudy" ? null : <span />}
            </div>
          )}
          <Park />
          {condition === "rain" || condition === "storm" || condition === "snow" ? (
            <div className={condition === "snow" ? styles.snow : styles.rain}>
              {FLAKES.map(({ left, delay }) => (
                <i key={left} style={{ left: `${left.toFixed(1)}%`, animationDelay: `${delay.toFixed(2)}s` }} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        className={styles.header}
        data-tone={shown === null ? undefined : light ? "ink" : "white"}
      >
        <p className={styles.place}>Christie Pits, Toronto</p>
        <div>
          <p className={styles.temperature}>
            {typeof temperature === "number" ? `${Math.round(temperature)}${DEGREE}` : "\u00A0"}
          </p>
          <p className={styles.caption}>{caption}</p>
        </div>
      </div>
      {/* Same control as the GitHub graph: hover, touch drag and arrow keys in one. */}
      {weather && shown !== null ? (
        <input
          type="range"
          className={styles.scrubber}
          min={0}
          max={23}
          value={Math.floor(shown)}
          aria-label="Toronto by hour"
          aria-valuetext={`${formatHour(shown)}, ${Math.round(temperature ?? 0)} degrees`}
          onChange={(event) => setPicked(Number(event.target.value))}
          onPointerMove={pickFromPointer}
          onPointerLeave={() => setPicked(null)}
          onBlur={() => setPicked(null)}
        />
      ) : null}
      {/* Last, so both places can be reached on top of the slider. */}
      {shown !== null ? (
        <div className={styles.front} style={sky}>
          <Annex onVisit={setVisiting} />
          <Bloor onVisit={setVisiting} />
        </div>
      ) : null}
    </>
  );
}
