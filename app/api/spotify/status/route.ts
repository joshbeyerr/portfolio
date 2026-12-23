import { NextResponse } from "next/server";

import {
  getSpotifyPlayback,
  getSpotifyRefreshToken,
  isSpotifyConfigured,
} from "@/lib/spotify";

const LIVE_STATUS_URL = "https://www.joshuabeyer.xyz/api/spotify/status";

export async function GET() {
  const refreshToken = getSpotifyRefreshToken();

  if (!isSpotifyConfigured() || !refreshToken) {
    /* Without a local token, preview the panel with the live site's public now-playing data. */
    if (process.env.NODE_ENV === "development") {
      const live = await fetch(LIVE_STATUS_URL, { cache: "no-store" }).catch(() => null);
      if (live?.ok) return NextResponse.json(await live.json());
    }

    return NextResponse.json({ playback: null });
  }

  try {
    return NextResponse.json({ playback: await getSpotifyPlayback(refreshToken) });
  } catch (error) {
    console.error("Spotify status failed", error);
    return NextResponse.json({ playback: null });
  }
}
