import type { MouseEvent } from "react";

/**
 * The way into the vinyl page. A link asks for the door here, components/cabin-door.tsx opens it,
 * and the page waits for it before putting its records out.
 */
let open: (() => boolean) | null = null;
let clear: Promise<void> = Promise.resolve();

export function setDoor(opener: (() => boolean) | null) {
  open = opener;
}

export function setWayIn(promise: Promise<void>) {
  clear = promise;
}

/** Settles once there is a view of the page through the doorway. Straight away if there is no door. */
export const wayIn = () => clear;

/** For a link to the vinyl page. If the door can't open, the link works as usual. */
export function throughTheDoor(event: MouseEvent) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (open?.()) event.preventDefault();
}
