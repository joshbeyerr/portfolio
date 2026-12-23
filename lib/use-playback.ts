"use client";

import { useCallback, useEffect, useState } from "react";

import type { SpotifyPlayback } from "@/lib/spotify";

/** What Josh is playing, checked every minute. Undefined until the first answer. */
export function usePlayback() {
  const [playback, setPlayback] = useState<SpotifyPlayback | null | undefined>();

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/spotify/status", { cache: "no-store" });
      const payload = (await response.json()) as { playback: SpotifyPlayback | null };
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
