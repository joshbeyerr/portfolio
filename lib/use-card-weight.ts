import { useEffect, type RefObject } from "react";

/** How far a card's edge sinks under the pointer, whatever the size of the card. */
const DIP = 8;
const MAX_DEGREES = 1.6;
/** Cards hold still while one of these is being used. */
const CONTROLS = "button, nav, a[target], input";

/** Gives every card inside `root` a little weight: the side being pointed at dips. Mouse only. */
export function useCardWeight(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const element = root.current;
    if (
      !element ||
      !enabled ||
      !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches
    ) {
      return;
    }

    let current: HTMLElement | null = null;

    const release = () => {
      current?.style.removeProperty("transform");
      current = null;
    };

    const onMove = (event: PointerEvent) => {
      const target = event.target as Element;
      const card = target.closest<HTMLElement>("article");
      if (card !== current) {
        release();
        current = card;
      }
      if (!card || event.buttons > 0 || target.closest(CONTROLS)) {
        return;
      }
      const box = card.getBoundingClientRect();
      const lean = (at: number, size: number) => {
        const angle = (Math.atan(DIP / (size / 2)) * 180) / Math.PI;
        return Math.max(-1, Math.min(1, at / (size / 2))) * Math.min(MAX_DEGREES, angle);
      };
      const x = lean(event.clientX - box.left - box.width / 2, box.width);
      const y = lean(event.clientY - box.top - box.height / 2, box.height);
      card.style.transform = `perspective(1400px) rotateX(${(-y).toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", release);
    return () => {
      release();
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", release);
    };
  }, [root, enabled]);
}
