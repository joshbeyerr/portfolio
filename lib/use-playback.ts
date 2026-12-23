"use client";

import { useCallback, useEffect, useState } from "react";

import type { SpotifyPlayback } from "@/lib/spotify";

/* Kept between pages, so the top bar doesn't start over on each one. */
let last: SpotifyPlayback | null | undefined;

/** What Josh is playing, checked every minute. Undefined until the first answer. */
export function usePlayback() {
  const [playback, setPlayback] = useState(() => last);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/spotify/status", { cache: "no-store" });
      const payload = (await response.json()) as { playback: SpotifyPlayback | null };
      last = payload.playback;
      setPlayback(payload.playback);
    } catch {
      /* Keeps the last known song if a later check fails. */
      setPlayback((current) => current ?? null);
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(refresh, 0);
    const interval = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [refresh]);

  return playback;
}
