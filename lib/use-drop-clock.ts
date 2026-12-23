import { useEffect, useRef, useState, type RefObject } from "react";

import { SLEEP, WAKE } from "@/lib/use-pointed-card";

/** Milliseconds from 11:00:00. The clock always starts this far ahead of the drop. */
const START = -2600;
/** When the first pair goes, and how long each one after it takes. */
const FIRST = 60;
const EACH = 45;

function format(at: number) {
  const time = 11 * 3_600_000 + Math.round(at);
  const pad = (value: number, digits = 2) => String(Math.floor(value)).padStart(digits, "0");
  return `${pad(time / 3_600_000)}:${pad((time / 60_000) % 60)}:${pad((time / 1000) % 60)}.${pad(time % 1000, 3)}`;
}

export const OPENING_TIME = format(START);

/**
 * A pretend clock, a few seconds before a drop at 11:00:00. It runs while its card is awake or
 * focused, or once it is in view on a touch screen, and everything is bought the moment the hour comes.
 * Returns how many of the `pairs` have been checked out.
 */
export function useDropClock(clock: RefObject<HTMLElement | null>, pairs: number) {
  const [bought, setBought] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const face = clock.current;
    const card = face?.closest("article");
    if (!face || !card) return;

    const end = FIRST + EACH * (pairs - 1);
    const show = (at: number) => {
      /* Written straight to the page, since it changes on every frame. */
      face.textContent = format(at);
      setBought(at < FIRST ? 0 : Math.min(pairs, Math.floor((at - FIRST) / EACH) + 1));
    };
    const reset = () => {
      cancelAnimationFrame(frame.current);
      show(START);
    };
    const run = () => {
      cancelAnimationFrame(frame.current);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        show(end);
        return;
      }
      const began = performance.now();
      const tick = (now: number) => {
        const at = Math.min(end, START + Math.max(0, now - began));
        show(at);
        if (at < end) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    };

    const onFocus = (event: FocusEvent) => {
      if ((event.target as Element).matches(":focus-visible")) run();
    };

    card.addEventListener(WAKE, run);
    card.addEventListener(SLEEP, reset);
    card.addEventListener("focusin", onFocus);
    card.addEventListener("focusout", reset);

    /* A touch screen can't point at it, so there it runs when most of it has scrolled into view. */
    let observer: IntersectionObserver | undefined;
    if (matchMedia("(hover: none)").matches) {
      observer = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? run() : reset()),
        { threshold: 0.7 },
      );
      observer.observe(face.parentElement?.parentElement ?? face);
    }

    return () => {
      cancelAnimationFrame(frame.current);
      card.removeEventListener(WAKE, run);
      card.removeEventListener(SLEEP, reset);
      card.removeEventListener("focusin", onFocus);
      card.removeEventListener("focusout", reset);
      observer?.disconnect();
    };
  }, [clock, pairs]);

  return bought;
}
