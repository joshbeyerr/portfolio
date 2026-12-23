"use client";

import { useEffect, useRef } from "react";

import { LAND_BITS, LAND_STEP } from "@/lib/land";
import { useOnScreen } from "@/lib/use-on-screen";
import card from "./feature-card.module.css";
import { FeatureHeader, type FeatureHeaderProps } from "./feature-header";
import styles from "./globe-card.module.css";

type Point = [number, number, number];

const RADIANS = Math.PI / 180;
const HOME: [number, number] = [43.7, -79.4];
type Kind = "patent" | "paper" | "grant" | "trial" | "startup";
const SIGNAL_COLORS: Record<Kind, string> = {
  patent: "#6f9bff",
  paper: "#5cc8ff",
  grant: "#b197fc",
  trial: "#3fd6b0",
  startup: "#ff86b3",
};
/* From the rim to the middle, so the land fades as it curves away. */
const LAND_COLORS = ["#2c4590", "#4a6cc4", "#7397ee", "#a9c3ff"];
/* The kinds of record Lapis watches, in places that produce plenty of them. */
const PLACES: [string, number, number, Kind][] = [
  ["Patent, Tokyo", 35.7, 139.7, "patent"],
  ["Paper, Cambridge", 52.2, 0.1, "paper"],
  ["Grant, Bethesda", 39, -77.1, "grant"],
  ["Patent, Munich", 48.1, 11.6, "patent"],
  ["Clinical trial, S\u00e3o Paulo", -23.5, -46.6, "trial"],
  ["Paper, Beijing", 39.9, 116.4, "paper"],
  ["Patent, Seoul", 37.6, 127, "patent"],
  ["Startup, Bangalore", 13, 77.6, "startup"],
  ["Paper, Cape Town", -33.9, 18.4, "paper"],
  ["Grant, Brussels", 50.8, 4.4, "grant"],
  ["Clinical trial, Sydney", -33.9, 151.2, "trial"],
  ["Startup, San Francisco", 37.8, -122.4, "startup"],
  ["Paper, Singapore", 1.4, 103.8, "paper"],
  ["Paper, Mexico City", 19.4, -99.1, "paper"],
  ["Startup, Lagos", 6.5, 3.4, "startup"],
];

function toPoint(latitude: number, longitude: number): Point {
  const lat = latitude * RADIANS;
  const lon = longitude * RADIANS;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

function readLand() {
  const dots: Point[] = [];
  let index = 0;
  for (let row = 0; row < Math.floor(177.7 / LAND_STEP) + 1; row += 1) {
    const latitude = -88.8 + row * LAND_STEP;
    const count = Math.max(1, Math.round((360 / LAND_STEP) * Math.cos(latitude * RADIANS)));
    for (let column = 0; column < count; column += 1) {
      const digit = parseInt(LAND_BITS[index >> 2] ?? "0", 16);
      if ((digit >> (3 - (index % 4))) & 1) {
        dots.push(toPoint(latitude, -180 + ((column + 0.5) * 360) / count));
      }
      index += 1;
    }
  }
  return dots;
}

/** Points along the way from one place to another, lifted off the surface in the middle. */
function readArc(from: Point, to: Point) {
  const angle = Math.acos(Math.min(1, from[0] * to[0] + from[1] * to[1] + from[2] * to[2]));
  return Array.from({ length: 41 }, (_, step) => {
    const at = step / 40;
    const start = Math.sin((1 - at) * angle) / Math.sin(angle);
    const end = Math.sin(at * angle) / Math.sin(angle);
    const lift = 1 + Math.sin(at * Math.PI) * Math.min(0.09, angle * 0.12);
    return from.map((value, axis) => (value * start + to[axis] * end) * lift) as Point;
  });
}

const SIGNAL_SECONDS = 4.4;

/* Outside the card, so the globe hasn't moved when the page is opened again. */
const globeView = { turn: 62 * RADIANS, tilt: 24 * RADIANS, spin: 0, dragging: false };

/** Signals from around the world, landing in Toronto. Drag to spin it; a plain click opens the page. */
export function GlobeCard(header: FeatureHeaderProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onScreen = useOnScreen(rootRef);
  /* Kept outside the drawing loop, so the globe picks up where it left off. */
  const view = useRef(globeView);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !onScreen) {
      return;
    }

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = readLand();
    const home = toPoint(...HOME);
    const places = PLACES.map(([label, latitude, longitude, kind]) => {
      const point = toPoint(latitude, longitude);
      return { label, kind, point, arc: readArc(point, home) };
    });
    const signals: { place: (typeof places)[number]; age: number }[] = [];
    const font = `13px ${getComputedStyle(canvas).fontFamily}`;
    let width = 0;
    let height = 0;
    let wait = 0;
    let turnIndex = 0;
    let before = performance.now();
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      const seconds = Math.min(0.05, (now - before) / 1000);
      before = now;
      const state = view.current;

      if (!state.dragging) {
        state.turn += state.spin + (calm ? 0 : seconds * 0.11);
        state.spin *= 0.95;
      }

      /* At least as wide as the card, larger on a tall one, and always running off the bottom. */
      const radius = Math.max(width * 0.49, Math.min(height * 0.5, width * 0.58));
      const centreX = width / 2;
      const centreY = Math.max(radius * 1.07 + 4, height + 44 - radius);
      const sinTurn = Math.sin(state.turn);
      const cosTurn = Math.cos(state.turn);
      const sinTilt = Math.sin(state.tilt);
      const cosTilt = Math.cos(state.tilt);
      const project = ([x, y, z]: Point): Point => {
        const across = x * cosTurn + z * sinTurn;
        const depth = z * cosTurn - x * sinTurn;
        return [
          centreX + across * radius,
          centreY - (y * cosTilt - depth * sinTilt) * radius,
          y * sinTilt + depth * cosTilt,
        ];
      };

      context.clearRect(0, 0, width, height);
      /* A thin blue atmosphere, then the ocean, lit from the upper left. */
      const air = context.createRadialGradient(centreX, centreY, radius * 0.97, centreX, centreY, radius * 1.09);
      air.addColorStop(0, "rgba(86, 134, 255, 0.55)");
      air.addColorStop(0.35, "rgba(86, 134, 255, 0.16)");
      air.addColorStop(1, "rgba(86, 134, 255, 0)");
      context.fillStyle = air;
      context.beginPath();
      context.arc(centreX, centreY, radius * 1.09, 0, Math.PI * 2);
      context.fill();

      const ocean = context.createRadialGradient(
        centreX - radius * 0.45, centreY - radius * 0.55, 0,
        centreX - radius * 0.2, centreY - radius * 0.25, radius * 1.3,
      );
      ocean.addColorStop(0, "#1f3f9e");
      ocean.addColorStop(0.45, "#13276b");
      ocean.addColorStop(1, "#070d2b");
      context.fillStyle = ocean;
      context.beginPath();
      context.arc(centreX, centreY, radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(140, 176, 255, 0.4)";
      context.lineWidth = 1;
      context.stroke();

      /* Drawn in a few passes, one per shade, rather than changing colour for every dot. */
      const passes: Point[][] = LAND_COLORS.map(() => []);
      for (const dot of land) {
        const spot = project(dot);
        if (spot[2] > 0.03) passes[Math.min(3, Math.floor(spot[2] * 4.6))].push(spot);
      }
      passes.forEach((spots, index) => {
        const size = radius * (0.0042 + index * 0.0007);
        context.fillStyle = LAND_COLORS[index];
        context.beginPath();
        for (const [x, y] of spots) {
          context.moveTo(x + size, y);
          context.arc(x, y, size, 0, Math.PI * 2);
        }
        context.fill();
      });

      /* Night falls towards the bottom of the globe, which keeps the count readable. */
      const night = context.createLinearGradient(0, height - 150, 0, height - 30);
      night.addColorStop(0, "rgba(8, 15, 48, 0)");
      night.addColorStop(1, "rgba(8, 15, 48, 0.94)");
      context.fillStyle = night;
      context.beginPath();
      context.arc(centreX, centreY, radius, 0, Math.PI * 2);
      context.fill();

      /* One new signal at a time, from whichever place is next and facing us. */
      wait -= seconds;
      if (wait <= 0 && (!calm || signals.length < 2)) {
        for (let tries = 0; tries < places.length; tries += 1) {
          turnIndex = (turnIndex + 5) % places.length;
          const place = places[turnIndex];
          if (project(place.point)[2] > 0.35 && project(place.point)[1] < height - 110 && !signals.some((signal) => signal.place === place)) {
            signals.push({ place, age: calm ? 2 : 0 });
            break;
          }
        }
        wait = 1.5;
      }

      const homeSpot = project(home);
      if (homeSpot[2] > 0) {
        context.fillStyle = "#fff";
        context.beginPath();
        context.arc(homeSpot[0], homeSpot[1], 3.5, 0, Math.PI * 2);
        context.fill();
      }

      const labels: [number, number, number][] = [];
      for (const signal of signals) {
        if (!calm) signal.age += seconds;
        const { place, age } = signal;
        const color = SIGNAL_COLORS[place.kind];
        const spot = project(place.point);
        const fade = Math.min(1, age * 3, (SIGNAL_SECONDS - age) * 1.6) * Math.min(1, Math.max(0, spot[2] * 5));
        const reach = Math.min(1, Math.max(0, (age - 0.4) / 1.6));

        context.globalAlpha = Math.max(0, fade);
        context.strokeStyle = color;
        context.lineWidth = 1.4;
        context.beginPath();
        let drawing = false;
        place.arc.slice(0, Math.ceil(reach * 40) + 1).forEach((step) => {
          const [x, y, depth] = project(step);
          const hidden = depth < 0 && Math.hypot(x - centreX, y - centreY) < radius;
          if (hidden) {
            drawing = false;
          } else if (drawing) {
            context.lineTo(x, y);
          } else {
            context.moveTo(x, y);
            drawing = true;
          }
        });
        if (reach > 0) context.stroke();

        if (spot[2] > 0) {
          const [x, y] = spot;
          context.fillStyle = color;
          context.beginPath();
          context.arc(x, y, 4, 0, Math.PI * 2);
          context.fill();
          const ring = age % 1.5;
          context.globalAlpha = Math.max(0, fade * (1 - ring / 1.5));
          context.beginPath();
          context.arc(x, y, 4 + ring * 13, 0, Math.PI * 2);
          context.stroke();

          context.font = font;
          const wide = context.measureText(place.label).width;
          const left = x + 20 + wide > width - 10 ? x - 20 - wide : x + 20;
          const clear = labels.every(([a, b, c]) => Math.abs(b - y) > 26 || left > a + c + 18 || left + wide < a - 18);
          if (clear) {
            labels.push([left, y, wide]);
            context.globalAlpha = Math.max(0, fade);
            /* A tag, so it reads the same over land, ocean or the card. */
            context.fillStyle = "#0a1238";
            context.beginPath();
            context.roundRect(left - 7, y - 11, wide + 14, 22, 5);
            context.fill();
            context.fillStyle = "#fff";
            context.fillText(place.label, left, y + 4.5);
          }
        }
        context.globalAlpha = 1;
      }
      for (let index = signals.length - 1; index >= 0; index -= 1) {
        if (signals[index].age > SIGNAL_SECONDS) signals.splice(index, 1);
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [onScreen]);

  const drag = useRef({ x: 0, y: 0, moved: 0 });

  return (
    <article ref={rootRef} className={`${card.card} ${styles.globe}`}>
      <FeatureHeader {...header} />
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-hidden="true"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
          view.current.dragging = true;
          view.current.spin = 0;
        }}
        onPointerMove={(event) => {
          const state = view.current;
          if (!state.dragging) return;
          const acrossBy = event.clientX - drag.current.x;
          const downBy = event.clientY - drag.current.y;
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            moved: drag.current.moved + Math.abs(acrossBy) + Math.abs(downBy),
          };
          state.spin = acrossBy * 0.005;
          state.turn += state.spin;
          state.tilt = Math.min(1.1, Math.max(-0.9, state.tilt + downBy * 0.004));
        }}
        onPointerUp={() => {
          view.current.dragging = false;
          if (drag.current.moved < 5) rootRef.current?.querySelector("a")?.click();
        }}
        onPointerCancel={() => {
          view.current.dragging = false;
        }}
      />
      <p className={styles.count}>
        <strong>1.6B+</strong>
        <span>patents, papers and grants watched</span>
      </p>
    </article>
  );
}
