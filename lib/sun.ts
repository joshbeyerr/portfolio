import { useLayoutEffect, type RefObject } from "react";

const LATITUDE = 43.66;
const LONGITUDE = -79.42;
const RADIANS = Math.PI / 180;

/** Where the sun is over Toronto: height above the horizon in degrees, and east (1) to west (-1). */
export function sunOver(time: number) {
  const days = time / 86400000 - 10957.5;
  const anomaly = (357.529 + 0.98560028 * days) * RADIANS;
  const longitude = (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RADIANS;
  const tilt = 23.439 * RADIANS;
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(longitude), Math.cos(longitude));
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude));
  const hour = ((18.697374558 + 24.06570982441908 * days) * 15 + LONGITUDE) * RADIANS - ascension;
  const latitude = LATITUDE * RADIANS;
  const height = Math.asin(
    Math.sin(latitude) * Math.sin(declination) + Math.cos(latitude) * Math.cos(declination) * Math.cos(hour),
  );
  return {
    height: height / RADIANS,
    east: (-Math.cos(declination) * Math.sin(hour)) / Math.cos(height),
  };
}

/** Facing south, east is on the left. A low sun throws a long shadow. After sunset there is none. */
export function shadowAt(time: number) {
  const { height, east } = sunOver(time);
  if (height <= 0) return null;
  const length = Math.min(1, 1 / Math.tan(height * RADIANS) / 2.6);
  const strength = 0.045 + 0.04 * Math.min(1, height / 8);
  return `${(east * (5 + 17 * length)).toFixed(1)}px ${(8 + 5 * length).toFixed(1)}px ${(18 + 8 * length).toFixed(1)}px rgba(0, 0, 0, ${strength.toFixed(3)})`;
}

/** The cards' shadows follow the real sun, as --sun. */
export function useSunlight(root: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const update = () => {
      const shadow = shadowAt(Date.now());
      if (shadow) root.current?.style.setProperty("--sun", shadow);
      else root.current?.style.removeProperty("--sun");
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, [root]);
}
