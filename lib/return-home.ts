/**
 * What the home page needs to come back the way it was left. It lives as long as the tab does, and
 * is only written from effects and events, so the server always sees a first visit.
 */
let visited = false;
let leftAt: number | null = null;
let goingBack = false;
/** The page being shown. */
let path = "";
let settling = 0;

/** True once any page has been shown, so nothing makes an entrance twice. */
export function hasVisited() {
  return visited;
}

export function markVisited() {
  visited = true;
  path = window.location.pathname;
  /* A page that isn't home was reached, so an earlier "back" is over. */
  goingBack = false;
}

/** Remembers where the home page was scrolled to when it closed. */
export function leaveHome() {
  leftAt = window.scrollY;
}

/** The next time home opens, it opens where it was left. False if it hasn't been open yet. */
export function goBackHome() {
  goingBack = leftAt !== null;
  return goingBack;
}

/** True while home is on its way to where it was left. */
export function isGoingBack() {
  return goingBack;
}

/** Where to scroll to, when home is opening because of a "back". */
export function takeReturnPoint() {
  const point = goingBack ? leftAt : null;
  goingBack = false;
  return point;
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    goBackHome();
    if (window.location.pathname === path) return;
    const root = document.documentElement;
    root.dataset.stepped = "";
    window.clearTimeout(settling);
    settling = window.setTimeout(() => delete root.dataset.stepped, 700);
  });
}
