import { useEffect, type RefObject } from "react";

/** How far a card's edge sinks under the pointer, whatever the size of the card. */
const DIP = 8;
const MAX_DEGREES = 1.6;
/** Cards hold still while one of these is being used. */
const CONTROLS = "button, nav, a[target], input";

/** The page counts as still this long after it last scrolled. */
const STILL_MS = 160;
/** How often the pointer is checked, and how little it moves in that time when it has settled. */
const CHECK_MS = 90;
const SETTLED_PX = 24;
/** A pointer that never settles still wakes the card after this many checks. */
const PATIENCE = 6;

/** Sent to a card when it wakes, and when it goes back to sleep. */
export const WAKE = "cardwake";
export const SLEEP = "cardsleep";

/**
 * Wakes the card the pointer has settled on, by marking it `data-pointed`. Cards passing under a
 * resting pointer stay asleep while the page scrolls, and so do cards the pointer only crosses.
 * An awake card also has a little weight: the side being pointed at dips. Mouse only.
 */
export function usePointedCard(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled || !matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let awake: HTMLElement | null = null;
    let next: HTMLElement | null = null;
    let timer = 0;
    let scrolled = -Infinity;
    let pointer = { x: NaN, y: NaN };

    const forget = () => {
      window.clearTimeout(timer);
      next = null;
    };

    const sleep = () => {
      awake?.removeAttribute("data-pointed");
      awake?.style.removeProperty("transform");
      awake?.dispatchEvent(new Event(SLEEP));
      awake = null;
    };

    const settle = (from: { x: number; y: number }, checks: number) => {
      timer = window.setTimeout(() => {
        const moved = Math.hypot(pointer.x - from.x, pointer.y - from.y);
        if (moved > SETTLED_PX && checks < PATIENCE) {
          settle(pointer, checks + 1);
          return;
        }
        awake = next;
        next = null;
        awake?.setAttribute("data-pointed", "true");
        awake?.dispatchEvent(new Event(WAKE));
      }, CHECK_MS);
    };

    const onMove = (event: PointerEvent) => {
      /* Browsers also send a move when the page slides under a pointer that is standing still. */
      const real = event.clientX !== pointer.x || event.clientY !== pointer.y;
      pointer = { x: event.clientX, y: event.clientY };

      const target = event.target as Element;
      const card = target.closest<HTMLElement>("article");
      if (awake && card !== awake) sleep();
      if (!real || event.pointerType !== "mouse" || performance.now() - scrolled < STILL_MS) {
        return;
      }
      if (card !== awake && card !== next) {
        forget();
        if (card) {
          next = card;
          settle(pointer, 1);
        }
      } else if (!card) {
        forget();
      }

      if (!awake || calm || event.buttons > 0 || target.closest(CONTROLS)) {
        return;
      }
      const box = awake.getBoundingClientRect();
      const lean = (at: number, size: number) => {
        const angle = (Math.atan(DIP / (size / 2)) * 180) / Math.PI;
        return Math.max(-1, Math.min(1, at / (size / 2))) * Math.min(MAX_DEGREES, angle);
      };
      const x = lean(event.clientX - box.left - box.width / 2, box.width);
      const y = lean(event.clientY - box.top - box.height / 2, box.height);
      awake.style.transform = `perspective(1400px) rotateX(${(-y).toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
    };

    const onScroll = () => {
      scrolled = performance.now();
      forget();
      if (!awake) return;
      const box = awake.getBoundingClientRect();
      const inside =
        pointer.x >= box.left && pointer.x <= box.right && pointer.y >= box.top && pointer.y <= box.bottom;
      if (!inside) sleep();
    };

    const onLeave = () => {
      forget();
      sleep();
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      onLeave();
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [root, enabled]);
}
