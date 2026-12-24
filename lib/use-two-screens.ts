import { animate, type AnimationPlaybackControls } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";

type Screen = "first" | "second";

/** How far a slow scroll has to pull before the page turns. A fast one needs half of it. */
const PULL = 260;
/** Let go past this share of the pull and the page still turns. Short of it, it springs back. */
const LET_GO_AT = 0.5;
/** A pause this long counts as letting go. */
const LET_GO_MS = 420;
/** How much of the way the page moves while it is being pulled. */
const GIVE = 0.14;
/** After the page lands, everything is ignored for this long. */
const LANDING_MS = 250;
/** Wheel events closer together than this belong to one gesture, including its momentum. */
const GESTURE_GAP_MS = 150;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

function pageTop(element: HTMLElement) {
  /* offsetTop ignores transforms, so the effect below can't feed back into the measurement. */
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

/** True when the pointer is over something that scrolls by itself, or that uses the wheel. */
function scrollsItself(target: EventTarget | null) {
  for (let node = target as HTMLElement | null; node && node !== document.body; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
      return true;
    }
  }
  return false;
}

/**
 * Makes two stacked sections feel like two pages. Between them the scroll resists, then either turns
 * the page or springs back, depending on how far and how fast it was pulled. Inside each section it
 * is ordinary scrolling. Touch scrolls freely and settles on one side when it stops.
 *
 * `cue` gets a --pull value from 0 to 1, to show how close the page is to turning.
 */
export function useTwoScreens({ first, second, cue, ready }: {
  first: RefObject<HTMLElement | null>;
  second: RefObject<HTMLElement | null>;
  cue: RefObject<HTMLElement | null>;
  /** The page can't turn until this is true. */
  ready: boolean;
}) {
  const readyRef = useRef(ready);
  const turnRef = useRef<((screen: Screen) => void) | null>(null);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  /* A layout effect, so it lets go of the scroll before the next page sets its own. */
  useLayoutEffect(() => {
    const one = first.current;
    const two = second.current;
    if (!one || !two || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let screen: Screen = "first";
    let flight: AnimationPlaybackControls | null = null;
    let nudge: AnimationPlaybackControls | null = null;
    let pull = 0;
    let speed = 0;
    let lastWheel = 0;
    let lastDelta = 0;
    let landed = 0;
    /* Set while leftover momentum should be ignored, so one flick never does two things. */
    let coasting = false;
    /* A push that began further away only gets as far as the edge. */
    let beganAtEdge = false;
    let reachedEdge = 0;
    let touching = false;
    let letGoTimer = 0;
    let settleTimer = 0;

    /* `from` is where the first screen ends, `to` is where the second begins. */
    const measure = () => {
      const to = pageTop(two);
      return { from: Math.max(0, to - window.innerHeight), to };
    };
    const jump = (top: number) => window.scrollTo({ top, behavior: "instant" });

    const paint = () => {
      const { from, to } = measure();
      const progress = clamp((window.scrollY - from) / (to - from));
      const leaving = clamp(progress / 0.55);
      const arriving = clamp((progress - 0.4) / 0.5);
      one.style.setProperty("opacity", `${1 - leaving}`);
      one.style.setProperty("transform", leaving > 0 ? `scale(${1 - leaving * 0.04})` : "");
      two.style.setProperty("opacity", `${arriving}`);
    };

    const setPull = (value: number, need = PULL) => {
      pull = value;
      cue.current?.style.setProperty("--pull", `${clamp(value / need)}`);
    };

    const turn = (next: Screen, velocity = 0) => {
      const { from, to } = measure();
      window.clearTimeout(letGoTimer);
      window.clearTimeout(settleTimer);
      nudge?.stop();
      flight?.stop();
      const turning = next !== screen;
      screen = next;
      setPull(0);
      flight = animate(window.scrollY, next === "first" ? from : to, {
        type: "spring",
        bounce: 0,
        duration: turning ? 0.85 : 0.45,
        velocity,
        onUpdate: jump,
        onComplete: () => {
          flight = null;
          landed = performance.now();
          coasting = true;
        },
      });
    };
    turnRef.current = turn;

    const pullBy = (amount: number) => {
      const { from, to } = measure();
      const forward = screen === "first";
      const need = PULL * (1 - 0.5 * clamp((speed - 0.8) / 2.5));
      setPull(Math.max(0, pull + amount), need);
      const other = forward ? "second" : "first";

      if (pull >= need) {
        turn(other, (forward ? 1 : -1) * Math.min(3000, speed * 600));
        return;
      }
      const eased = 1 - (1 - pull / need) ** 2;
      const rest = forward ? from : to;
      nudge?.stop();
      nudge = animate(window.scrollY, rest + (forward ? 1 : -1) * (to - from) * GIVE * eased, {
        duration: 0.16,
        ease: "easeOut",
        onUpdate: jump,
      });
      window.clearTimeout(letGoTimer);
      letGoTimer = window.setTimeout(
        () => turn(pull / need >= LET_GO_AT ? other : screen),
        LET_GO_MS,
      );
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || scrollsItself(event.target)) {
        return;
      }
      if (!readyRef.current) {
        event.preventDefault();
        return;
      }

      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      const now = performance.now();
      const gap = now - lastWheel;
      /* Momentum only ever fades, so a clear jump in strength is a new push. */
      const fresh = gap > GESTURE_GAP_MS || Math.abs(delta) > Math.abs(lastDelta) * 1.6 + 4;
      speed = gap > GESTURE_GAP_MS ? 0 : speed * 0.6 + (Math.abs(delta) / Math.max(8, gap)) * 0.4;
      lastWheel = now;
      lastDelta = delta;

      if (flight) {
        event.preventDefault();
        return;
      }
      if (coasting) {
        const fading = Math.abs(delta) < 50;
        if (now - landed < LANDING_MS || (!fresh && now - landed < (fading ? 1600 : 700))) {
          event.preventDefault();
          return;
        }
        coasting = false;
      }

      const { from, to } = measure();
      const forward = screen === "first";
      const edge = forward ? from : to;
      const towards = forward ? delta : -delta;
      const left = forward ? edge - window.scrollY : window.scrollY - edge;

      const atEdge = left <= 24;
      if (gap > GESTURE_GAP_MS) {
        beganAtEdge = atEdge;
      }
      if (!atEdge) {
        reachedEdge = 0;
      } else if (reachedEdge === 0) {
        reachedEdge = now;
      }

      if (pull > 0) {
        event.preventDefault();
        pullBy(towards);
      } else if (towards > 0 && atEdge) {
        event.preventDefault();
        if (beganAtEdge || now - reachedEdge > 700) {
          pullBy(towards);
        } else if (Math.abs(left) > 1) {
          jump(edge);
        }
      } else if (towards > left) {
        /* Reaching the edge stops there. Crossing it takes another push. */
        event.preventDefault();
        turn(screen);
      }
    };

    const settle = () => {
      const { from, to } = measure();
      const progress = (window.scrollY - from) / (to - from);
      if (touching || flight || pull > 0 || progress <= 0 || progress >= 1) {
        return;
      }
      if (screen === "first") {
        turn(progress > 0.25 ? "second" : "first");
      } else {
        turn(progress < 0.75 ? "first" : "second");
      }
    };
    const settleSoon = () => {
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 140);
    };

    const onScroll = () => {
      paint();
      if (flight || pull > 0) {
        return;
      }
      const { from, to } = measure();
      const { scrollY } = window;
      /* The browser's own smooth scrolling can overshoot an edge that the wheel should stop at. */
      if (performance.now() - lastWheel < 500) {
        if (screen === "first" && scrollY > from + 1) {
          jump(from);
          return;
        }
        if (screen === "second" && scrollY < to - 1) {
          jump(to);
          return;
        }
      }
      if (scrollY >= to - 1) {
        screen = "second";
      } else if (scrollY <= from + 1) {
        screen = "first";
      } else {
        settleSoon();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      lastWheel = 0;
      const target = event.target as HTMLElement;
      const space = event.key === " ";
      if (
        event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        target.closest("input, textarea, select, [contenteditable]") ||
        (space && target.closest("button, a"))
      ) {
        return;
      }
      const down = event.key === "ArrowDown" || event.key === "PageDown" || (space && !event.shiftKey);
      const up = event.key === "ArrowUp" || event.key === "PageUp" || (space && event.shiftKey);
      const { from, to } = measure();
      if (down && screen === "first" && window.scrollY >= from - 1) {
        event.preventDefault();
        if (readyRef.current) turn("second");
      } else if (up && screen === "second" && window.scrollY <= to + 1) {
        event.preventDefault();
        turn("first");
      }
    };

    /* Tabbing from one screen into the other turns the page too. */
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (!target.matches(":focus-visible")) {
        return;
      }
      if (screen === "first" && two.contains(target)) {
        turn("second");
      } else if (screen === "second" && one.contains(target)) {
        turn("first");
      }
    };

    /* A click on a link may scroll the page itself, so the wheel no longer has a say. */
    const onPointerDown = () => {
      lastWheel = 0;
    };
    const onTouchStart = () => {
      touching = true;
      lastWheel = 0;
      flight?.stop();
      flight = null;
    };
    const onTouchEnd = () => {
      touching = false;
      settleSoon();
    };

    const { from, to } = measure();
    if (window.scrollY > (from + to) / 2) {
      screen = "second";
    }
    paint();

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("focusin", onFocus);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    return () => {
      flight?.stop();
      nudge?.stop();
      window.clearTimeout(letGoTimer);
      window.clearTimeout(settleTimer);
      turnRef.current = null;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("focusin", onFocus);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [first, second, cue]);

  /** Turns to a screen. Returns false when the effect is off, so a plain link can take over. */
  return useCallback((screen: Screen) => {
    turnRef.current?.(screen);
    return turnRef.current !== null;
  }, []);
}
