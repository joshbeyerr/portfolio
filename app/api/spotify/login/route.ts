import { randomUUID } from "crypto";

import { NextRequest, NextResponse } from "next/server";

import {
  getSpotifyAuthorizeUrl,
  isSpotifyConfigured,
  spotifySetupEnabled,
} from "@/lib/spotify";

export async function GET(request: NextRequest) {
  if (!spotifySetupEnabled) {
    return new NextResponse(null, { status: 404 });
  }

  if (!isSpotifyConfigured()) {
    return NextResponse.json(
      { error: "Spotify is not configured on the server." },
      { status: 500 },
    );
  }

  const requestOrigin = request.nextUrl.origin;
  const state = randomUUID();
  const redirectUrl = getSpotifyAuthorizeUrl(requestOrigin, state);

  const response = NextResponse.redirect(redirectUrl);
  response.cookies.set("spotify_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}
