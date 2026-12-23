"use client";

/* eslint-disable @next/next/no-img-element -- both pictures are loaded and decoded ahead of time */
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { setDoor, setWayIn, type From } from "@/lib/cabin-door";
import styles from "./cabin-door.module.css";

/* All cut or made from one photo of a door. */
const WALL = "/cabin/wall.webp";
const DOOR = "/cabin/door.webp";
/** Lamplight through the dirt on the window. */
const GLASS = "/cabin/glass.webp";
/** The wood and stone round the doorway, as they look with the light on them. */
const LIT = "/cabin/lit.webp";
/** Indoors, out of focus. */
const ROOM = "/cabin/room.webp";
/** The side of the frame, for the thickness of the wall. */
const POST = "/cabin/post.webp";
/** The size of the wall picture. The door's own measurements are in the CSS. */
const WIDTH = 1664;
const HEIGHT = 936;
/** How far the camera stands from the wall, in picture pixels. Matches the CSS. */
const DISTANCE = 1100;
/** The outline of the doorway. */
const OUTLINE = "M0 522V55Q21 38 53 21Q95 0 145 0Q195 0 238 21Q266 35 291 53V522Z";
/** How far back the walk up to the door begins, in picture pixels. */
const APPROACH = 330;
/** Slices of the frame, one behind the other, that make the wall look thick. */
const FRAME = [0, 1, 2, 3, 4, 5, 6, 7];

type Scene = {
  /** Screen pixels for each picture pixel. */
  scale: number;
  /** How far to walk before the doorway is wider than the window. */
  walk: number;
  /** What was clicked. The dark closes in on it. */
  from: From;
};

/** Fits the whole door, with wall to every edge of the window. */
function measure(from: From): Scene {
  const { innerWidth: width, innerHeight: height } = window;
  /* On a wide window the ground and the top logs go first, before the ends of the cabin show. */
  const tall = Math.min(745, Math.max(645, (1344 * height) / width));
  const scale = Math.max(Math.min(width / 410, height / tall), width / WIDTH, height / HEIGHT);
  const closeness = 1.15 * Math.max(width / (276 * scale), height / (430 * scale), 1.6);
  return { scale, from, walk: DISTANCE * scale * (1 - 1 / closeness) };
}

/**
 * A cabin door between the rest of the site and the vinyl page. The page goes dark around the
 * record that was clicked, and changes while nobody can see it. A lamp comes on in a small window,
 * the cabin appears around it, and the door opens onto the real page.
 * Plays once per visit. A click or Escape hurries it along.
 */
export function CabinDoor() {
  const router = useRouter();
  const pathname = usePathname();
  const [scene, setScene] = useState<Scene | null>(null);
  const world = useRef<HTMLDivElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const iris = useRef<HTMLDivElement | null>(null);
  const shut = useRef<HTMLDivElement | null>(null);
  const camera = useRef<HTMLDivElement | null>(null);
  const night = useRef<HTMLDivElement | null>(null);
  const lamp = useRef<HTMLDivElement | null>(null);
  const edge = useRef<HTMLDivElement | null>(null);
  const door = useRef<HTMLDivElement | null>(null);
  const shade = useRef<HTMLDivElement | null>(null);
  const spill = useRef<HTMLImageElement | null>(null);
  const light = useRef<HTMLDivElement | null>(null);
  const hurry = useRef<() => void>(() => {});
  const arrived = useRef<() => void>(() => {});
  const inside = useRef<() => void>(() => {});
  const used = useRef(false);

  useEffect(() => {
    if (pathname === "/vinyl") arrived.current();
  }, [pathname]);

  /* Gets the pictures once the page has settled. Until they are here, the link just works. */
  useEffect(() => {
    let ready = false;
    const pictures: HTMLImageElement[] = [];
    const timer = window.setTimeout(() => {
      const loading = [WALL, DOOR, GLASS, LIT, ROOM, POST].map((source) => {
        const picture = new Image();
        picture.src = source;
        pictures.push(picture);
        return picture.decode();
      });
      Promise.all(loading).then(() => { ready = true; }, () => {});
    }, 1200);

    setDoor((from) => {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!ready || still || used.current || location.pathname === "/vinyl") return false;
      used.current = true;
      setWayIn(new Promise((resolve) => { inside.current = resolve; }));
      setScene(measure(from));
      return true;
    });
    return () => {
      window.clearTimeout(timer);
      setDoor(null);
    };
  }, []);

  useEffect(() => {
    if (!scene) return;
    let gone = false;
    let speed = 1;
    let skipWait = () => {};
    const running = new Set<Animation>();
    const page = new Promise<void>((resolve) => { arrived.current = resolve; });

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, ms / speed);
        skipWait = () => {
          window.clearTimeout(timer);
          resolve();
        };
      });
    const move = (element: Element | null, frames: Keyframe[], duration: number, easing: string, delay = 0) => {
      if (!element) return Promise.resolve();
      const animation = element.animate(frames, { duration, easing, delay, fill: "both" });
      animation.updatePlaybackRate(speed);
      running.add(animation);
      return animation.finished.then(() => {}, () => {});
    };
    hurry.current = () => {
      speed = 4;
      skipWait();
      running.forEach((animation) => animation.updatePlaybackRate(speed));
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") hurry.current();
    };
    window.addEventListener("keydown", onKey);

    const enter = async () => {
      move(iris.current, [{ opacity: 0 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], 720, "linear");
      move(shut.current, [{ opacity: 0 }, { opacity: 1 }], 300, "ease-in", 400);
      await move(iris.current, [{ transform: "scale(45)" }, { transform: "scale(5)" }], 720, "cubic-bezier(.45, 0, .3, 1)");
      if (gone) return;
      /* The cabin is all dark too, so nobody sees the swap. */
      camera.current?.style.setProperty("visibility", "visible");
      light.current?.style.setProperty("visibility", "visible");
      iris.current?.style.setProperty("visibility", "hidden");
      shut.current?.style.setProperty("visibility", "hidden");
      root.current?.setAttribute("data-cabin", "dark");
      router.push("/vinyl");
      /* The page changes while there is nothing to see, so it can't make anything stutter. */
      await page;
      if (gone) return;
      move(lamp.current, [{ opacity: 0 }, { opacity: 1 }], 380, "ease-out");
      await wait(300);
      if (gone) return;
      root.current?.setAttribute("data-cabin", "");

      const back = -APPROACH * scene.scale;
      move(night.current, [{ opacity: 1 }, { opacity: 0 }], 900, "cubic-bezier(.4, 0, .5, 1)");
      move(lamp.current, [{ opacity: 1 }, { opacity: 0 }], 600, "ease-in-out", 450);
      move(edge.current, [{ opacity: 1 }, { opacity: 0 }], 500, "ease-in", 550);
      move(
        world.current,
        [{ transform: `translateZ(${back}px)` }, { transform: "translateZ(0)" }],
        1150, "cubic-bezier(.3, 0, .2, 1)",
      );
      await wait(680);
      if (gone) return;

      const swing = "cubic-bezier(.5, .02, .25, 1)";
      move(door.current, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(118deg)" }], 1500, swing);
      move(shade.current, [{ opacity: 0 }, { opacity: 0.7 }], 900, "ease-in");
      move(spill.current, [{ opacity: 0 }, { opacity: 1 }], 800, "ease-out", 100);
      const walked = move(
        world.current,
        [{ transform: "translateZ(0)" }, { transform: `translateZ(${scene.walk}px)` }],
        1650, "cubic-bezier(.55, 0, .35, 1)", 450,
      );
      const cleared = move(light.current, [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.25)" }], 900, "ease-in-out", 750);
      wait(1100).then(() => inside.current());
      await Promise.all([walked, cleared]);
      if (!gone) setScene(null);
    };
    enter();

    return () => {
      gone = true;
      window.removeEventListener("keydown", onKey);
      running.forEach((animation) => animation.cancel());
      inside.current();
    };
  }, [scene, router]);

  if (!scene) return null;

  return (
    <div
      ref={root}
      data-cabin=""
      className={styles.door}
      style={{ "--s": `${scene.scale}px`, "--w": WIDTH, "--h": HEIGHT } as CSSProperties}
      aria-hidden="true"
      onClick={() => hurry.current()}
    >
      <div ref={iris} className={styles.iris} style={{ left: scene.from.x, top: scene.from.y }} />
      <div ref={shut} className={styles.shut} />
      <div ref={light} className={styles.light}>
        <img src={ROOM} alt="" />
      </div>
      <div ref={camera} className={styles.camera}>
        <div ref={world} className={styles.world} style={{ transform: `translateZ(${-APPROACH * scene.scale}px)` }}>
          {FRAME.map((slice) => (
            <svg
              key={slice}
              className={styles.frame}
              viewBox="0 0 291 522"
              style={{ "--slice": slice } as CSSProperties}
            >
              <path d={OUTLINE} />
            </svg>
          ))}
          <img className={styles.post} src={POST} alt="" />
          <div ref={door} className={styles.leaf}>
            <img src={DOOR} alt="" />
            <img className={styles.glass} src={GLASS} alt="" />
            <div ref={shade} className={styles.shade} />
          </div>
          <img className={styles.wall} src={WALL} alt="" />
          <img ref={spill} className={styles.spill} src={LIT} alt="" />
          <div ref={edge} className={styles.edge} />
          <div ref={night} className={styles.night} />
          <div ref={lamp} className={styles.lamp}>
            <img src={GLASS} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
