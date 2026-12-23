import { NextRequest, NextResponse } from "next/server";

import {
  exchangeCodeForRefreshToken,
  isSpotifyConfigured,
  spotifySetupEnabled,
} from "@/lib/spotify";

export async function GET(request: NextRequest) {
  if (!spotifySetupEnabled) {
    return new NextResponse(null, { status: 404 });
  }

  /* Next reports localhost even when the page was opened on 127.0.0.1, and cookies belong to one host. */
  const base = `${request.nextUrl.protocol}//${request.headers.get("host")}`;

  if (!isSpotifyConfigured()) {
    return NextResponse.redirect(new URL("/?spotify=config-error", base));
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get("spotify_oauth_state")?.value;

  if (!code || !state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/?spotify=auth-error", base));
  }

  try {
    const refreshToken = await exchangeCodeForRefreshToken(
      code,
      request.nextUrl.origin,
    );

    const response = NextResponse.redirect(
      new URL("/spotify/token", base),
    );

    response.cookies.set("spotify_pending_refresh_token", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      path: "/",
      maxAge: 60 * 10,
    });
    response.cookies.delete("spotify_oauth_state");

    return response;
  } catch {
    return NextResponse.redirect(new URL("/?spotify=exchange-error", base));
  }
}
