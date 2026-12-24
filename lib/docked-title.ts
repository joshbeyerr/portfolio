import { useSyncExternalStore } from "react";

/** The page title that has scrolled up into the top bar, if there is one. */
export type Docked = { slug: string; title: string };

const listeners = new Set<() => void>();
let docked: Docked | null = null;

export function dock(next: Docked | null) {
  if (docked?.slug === next?.slug) return;
  docked = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Only for the page it belongs to, so a new page never opens with the last one's title. */
export function useDocked(slug: string | undefined) {
  const current = useSyncExternalStore(subscribe, () => docked, () => null);
  return slug && current?.slug === slug ? current : null;
}
