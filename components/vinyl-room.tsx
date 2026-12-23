"use client";

/* eslint-disable @next/next/no-img-element -- covers are already sized before they are saved */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Volume2, X } from "lucide-react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";

import { wayIn } from "@/lib/cabin-door";
import { useRecordPlayer } from "@/lib/use-record-player";
import type { VinylRecord } from "@/lib/vinyl";
import styles from "./vinyl-room.module.css";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Waits for its place on the wall to empty, so there are never two of it. */
const OUT = { delay: 0.06, duration: 0.8, ease: EASE };
const BACK = { duration: 0.65, ease: [0.5, 0, 0.15, 1] as const };

/** Where a record hangs on the wall, measured from where it ends up when it is held. */
type Pose = {
  x: number;
  y: number;
  /** How far the pointer had already raised it when it was picked. */
  lift: number;
  scale: number;
  size: number;
  left: number;
  top: number;
};

const nameOf = (record: VinylRecord) => `${record.title} by ${record.artist}`;

function measure(slot: HTMLElement): Pose {
  const rect = slot.getBoundingClientRect();
  const narrow = window.innerWidth <= 720;
  const size = narrow
    ? Math.min(window.innerWidth * 0.66, window.innerHeight * 0.42)
    : Math.min(window.innerHeight * 0.56, window.innerWidth * 0.32, 480);
  /* Leaves room for the disc and the text on the right, or underneath on a phone. */
  const left = narrow ? (window.innerWidth - size * 1.3) / 2 : (window.innerWidth - size * 1.36 - 320) / 2;
  const top = narrow ? window.innerHeight * 0.16 : (window.innerHeight - size) / 2;
  const scale = rect.height / size;
  const lift = new DOMMatrix(getComputedStyle(slot).transform).m42;
  return {
    size, left, top, scale, lift,
    x: rect.left - left,
    y: rect.top - lift + rect.height / 2 - (top + size / 2),
  };
}

/** Where a record hangs when the wall is this many squares wide. The title has the first one. */
const place = (index: number, columns: number) => [(index + 1) % columns, Math.floor((index + 1) / columns)];
const placeStyle = (index: number) => {
  const [[x7, y7], [x5, y5], [x3, y3]] = [place(index, 7), [index % 5, Math.floor(index / 5)], place(index, 3)];
  return { "--x7": x7, "--y7": y7, "--x5": x5, "--y5": y5, "--x3": x3, "--y3": y3 } as CSSProperties;
};

/** Gets a cover ready before it is needed, so it never turns up blank. */
function warm(record: VinylRecord | undefined) {
  if (!record) return;
  const image = new Image();
  image.src = record.photo;
  image.decode().catch(() => {});
}

/** One turn at 33 rpm. */
const TURN_MS = 1800;

/** The part of the disc that shows. Pointing at it plays the record, and so does a tap or Enter. */
function Disc({ record, playing, calm, onPlay, onStop }: {
  record: VinylRecord;
  playing: boolean;
  calm: boolean;
  onPlay: () => void;
  onStop: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const turning = useRef<Animation | null>(null);
  const over = useRef(false);

  /* Gets up to speed and slows down again, like a real turntable. */
  useEffect(() => {
    if (!ref.current || calm || (!playing && !turning.current)) return;
    turning.current ??= ref.current.animate(
      { rotate: ["0deg", "360deg"] },
      { duration: TURN_MS, iterations: Infinity },
    );
    const spin = turning.current;
    const from = spin.playState === "paused" ? 0 : spin.playbackRate;
    const goal = playing ? 1 : 0;
    const start = performance.now();
    if (playing) {
      spin.playbackRate = Math.max(from, 0.01);
      spin.play();
    }
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, Math.max(0, (now - start) / 700));
      spin.playbackRate = Math.max(from + (goal - from) * part, 0.001);
      if (part < 1) frame = requestAnimationFrame(step);
      else if (goal === 0) spin.pause();
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, calm]);

  return (
    <button
      ref={ref}
      type="button"
      className={styles.disc}
      data-playing={playing}
      style={{ "--label": record.color } as CSSProperties}
      aria-label={record.song ? `Play ${record.song.title}` : "Spin the record"}
      aria-pressed={playing}
      /* A move, not an enter: the disc also slides out under a pointer that is standing still. */
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || over.current || (!event.movementX && !event.movementY)) return;
        over.current = true;
        onPlay();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        over.current = false;
        onStop();
      }}
      onClick={() => (playing ? onStop() : onPlay())}
    />
  );
}

/** The record in hand. It lifts off the shelf and comes to you, and goes back to exactly where it was. */
function Held({ record, pose, calm, playing, onPlay, onStop }: {
  record: VinylRecord;
  pose: Pose;
  calm: boolean;
  playing: boolean;
  onPlay: () => void;
  onStop: () => void;
}) {
  const { size, left, top, scale, lift } = pose;
  /* False on its way back to the shelf. */
  const out = useIsPresent();
  return (
    <motion.div
      className={styles.held}
      style={{ width: size, height: size, left, top, originX: 0, originY: 0.5 }}
      initial={calm ? { opacity: 0 } : { x: pose.x, y: pose.y + lift, scale }}
      animate={calm ? { opacity: 1 } : { x: 0, y: 0, scale: 1, transition: OUT }}
      exit={
        calm
          ? { opacity: 0, transition: { duration: 0.15 } }
          : { x: pose.x, y: pose.y, scale, transition: BACK }
      }
    >
      <motion.div
        className={styles.shadow}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: calm ? 0 : 0.2, duration: 0.4 } }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
      />
      <div className={styles.turn}>
        <motion.div
          className={styles.discTrack}
          initial={{ x: 0 }}
          animate={{ x: "36%", transition: { delay: calm ? 0 : 0.6, duration: 0.7, ease: EASE } }}
          exit={{ x: 0, transition: { duration: 0.2 } }}
        >
          <Disc record={record} playing={playing && out} calm={calm} onPlay={onPlay} onStop={onStop} />
        </motion.div>
        <div className={styles.cover} style={{ background: record.color }}>
          <img src={record.photo} alt={`Cover of ${nameOf(record)}`} />
        </div>
      </div>
    </motion.div>
  );
}

/** All of Josh's records on long shelves. Take one down to look at it. */
export function VinylRoom({ records: all }: { records: VinylRecord[] }) {
  const calm = useReducedMotion() ?? false;
  const [open, setOpen] = useState<{ index: number; pose: Pose } | null>(null);
  const [pointed, setPointed] = useState<VinylRecord | null>(null);
  /* Which records are off the wall, including ones still on their way back. */
  const [away, setAway] = useState<string[]>([]);
  const slots = useRef(new Map<string, HTMLButtonElement>());
  const wallRef = useRef<HTMLDivElement | null>(null);
  /* The shelves start empty. The covers land on them together, once they have all loaded. */
  const [wall, setWall] = useState<"empty" | "landing" | "hung">("empty");
  const closeRef = useRef<HTMLButtonElement | null>(null);
  /* Focus goes back to the slot, once it is back on the wall and can take it. */
  const returning = useRef<string | null>(null);

  const held = open ? all[open.index] : undefined;
  const { playing, load, play, stop } = useRecordPlayer();
  /* Once one has been played, the hint has done its job. */
  const [heard, setHeard] = useState(false);

  const pick = (index: number) => {
    const record = all[index];
    const slot = record && slots.current.get(record.id);
    if (!slot) return;
    setWall("hung");
    setOpen({ index, pose: measure(slot) });
    load(record.song?.preview);
    warm(all[(index + 1) % all.length]);
    warm(all[(index - 1 + all.length) % all.length]);
    /* The slot stays until the record in hand has been drawn over it, so there is never a gap. */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setAway((current) => [...current, record.id])),
    );
  };
  const close = () => {
    returning.current = held?.id ?? null;
    stop();
    setOpen(null);
  };
  const step = (by: number) => {
    if (open) pick((open.index + by + all.length) % all.length);
  };

  useEffect(() => {
    if (away.length > 0 || !returning.current) return;
    slots.current.get(returning.current)?.focus({ preventScroll: true });
    returning.current = null;
  }, [away]);

  useEffect(() => {
    const covers = [...(wallRef.current?.querySelectorAll("img") ?? [])];
    const loaded = Promise.allSettled(covers.map((cover) => cover.decode()));
    let timer = 0;
    let gone = false;
    /* A slow connection doesn't hold it up for long. */
    const patience = new Promise((resolve) => {
      timer = window.setTimeout(resolve, 2500);
    });
    Promise.race([loaded, patience]).then(wayIn).then(() => {
      window.clearTimeout(timer);
      if (gone) return;
      setWall("landing");
      timer = window.setTimeout(() => setWall("hung"), 1500);
    });
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, []);

  const isOpen = open !== null;
  useEffect(() => {
    if (isOpen) closeRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const shut = () => {
      stop();
      setOpen(null);
    };
    window.addEventListener("resize", shut);
    return () => window.removeEventListener("resize", shut);
  }, [isOpen, stop]);

  return (
    <section className={styles.room} aria-label="Vinyl library">
      <div ref={wallRef} className={styles.wall} data-wall={wall} inert={isOpen}>
        {/* One under each row. The phone has the most rows, and wider screens hide the rest. */}
        {Array.from({ length: Math.ceil((all.length + 1) / 3) }, (_, row) => (
          <span key={row} className={styles.ledge} style={{ gridRow: `${row + 1} / ${row + 2}` }} aria-hidden="true" />
        ))}
        {/* The first square. The records take the rest. */}
        <header className={styles.title}>
          <h1 className="page-title">Vinyl</h1>
          <p>
            {pointed ? (
              <>
                <b>{pointed.title}</b> {pointed.artist}
              </>
            ) : (
              "A digital shelf of my real records. Click to Explore."
            )}
          </p>
        </header>
        {all.map((record, index) => (
          <button
            key={record.id}
            type="button"
            ref={(element) => {
              if (element) slots.current.set(record.id, element);
              else slots.current.delete(record.id);
            }}
            className={styles.record}
            data-away={away.includes(record.id)}
            style={placeStyle(index)}
            aria-label={nameOf(record)}
            onPointerEnter={(event) => {
              warm(record);
              if (event.pointerType === "mouse") setPointed(record);
            }}
            onPointerLeave={() => setPointed(null)}
            onFocus={() => warm(record)}
            onClick={() => pick(index)}
          >
            <img src={record.photo.replace(/([^/]+)\.jpg$/, "small/$1.webp")} alt="" />
          </button>
        ))}
      </div>

      <div
        className={styles.viewer}
        data-open={isOpen}
        role="dialog"
        aria-modal="true"
        aria-label={held ? nameOf(held) : undefined}
        aria-hidden={!isOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "Tab") {
            /* Tab stays among these while a record is out. */
            const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>("button, a")];
            const at = buttons.indexOf(document.activeElement as HTMLElement);
            event.preventDefault();
            buttons[(at + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus();
          }
        }}
      >
        <AnimatePresence
          onExitComplete={() => setAway(open && held ? [held.id] : [])}
        >
          {open && held ? (
            <Held
              key={held.id}
              record={held}
              pose={open.pose}
              calm={calm}
              playing={playing}
              onPlay={() => {
                setHeard(true);
                play();
              }}
              onStop={stop}
            />
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {open && held ? (
            <motion.div
              key={held.id}
              className={styles.details}
              style={
                {
                  "--beside": `${open.pose.left + open.pose.size * 1.36 + 56}px`,
                  "--below": `${open.pose.top + open.pose.size + 28}px`,
                } as CSSProperties
              }
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: calm ? 0 : 0.55, duration: 0.4 } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <h2>{held.title}</h2>
              <p>
                {held.artist}
                {held.year ? `, ${held.year}` : null}
              </p>
              {held.note ? <p className={styles.note}>{held.note}</p> : null}
              {held.song ? (
                <p className={styles.song} data-playing={playing}>
                  <Volume2 size={15} strokeWidth={1.6} aria-hidden="true" />
                  <a href={held.song.link} target="_blank" rel="noreferrer" aria-label={`${held.song.title} on ${held.song.link.includes("deezer") ? "Deezer" : "Apple Music"}`}>
                    {held.song.title}
                  </a>
                </p>
              ) : null}
              {held.song ? (
                <p className={styles.hint} data-heard={heard}>
                  <span>Hover over the record to listen</span>
                  <span>Tap the record to listen</span>
                </p>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>
        {isOpen ? (
          <div className={styles.controls}>
            <button type="button" aria-label="Previous record" onClick={() => step(-1)}>
              <ArrowLeft size={19} strokeWidth={1.5} />
            </button>
            <button type="button" aria-label="Next record" onClick={() => step(1)}>
              <ArrowRight size={19} strokeWidth={1.5} />
            </button>
            <button ref={closeRef} type="button" aria-label="Put it back" onClick={close}>
              <X size={19} strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </div>

    </section>
  );
}
