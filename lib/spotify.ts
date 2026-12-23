const SPOTIFY_ACCOUNTS_URL = "https://accounts.spotify.com";
const SPOTIFY_API_URL = "https://api.spotify.com/v1";

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
const refreshTokenFromEnv = process.env.SPOTIFY_REFRESH_TOKEN;
const redirectUriFromEnv = process.env.SPOTIFY_REDIRECT_URI;

const spotifyScopes = [
  "user-read-currently-playing",
  "user-read-recently-played",
];

export type SpotifyPlayback = {
  isPlaying: boolean;
  trackId: string | null;
  trackName: string;
  artistName: string;
  albumImageUrl: string | null;
};

/** Reconnecting Spotify is a local-only task; these routes 404 in production. */
export const spotifySetupEnabled = process.env.NODE_ENV === "development";

export function isSpotifyConfigured() {
  return Boolean(clientId && clientSecret);
}

export function getSpotifyAuthorizeUrl(origin: string, state: string) {
  if (!clientId) {
    throw new Error("Missing SPOTIFY_CLIENT_ID");
  }

  const url = new URL(`${SPOTIFY_ACCOUNTS_URL}/authorize`);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("redirect_uri", getSpotifyRedirectUri(origin));
  url.searchParams.set("scope", spotifyScopes.join(" "));
  url.searchParams.set("state", state);
  url.searchParams.set("show_dialog", "true");

  return url.toString();
}

function getSpotifyRedirectUri(origin: string) {
  const fallbackRedirectUri = `${origin}/api/spotify/callback`;

  if (!redirectUriFromEnv) {
    return fallbackRedirectUri;
  }

  const configuredRedirectUris = redirectUriFromEnv
    .split(/[\n,]/)
    .map((value) => value.trim())
    .filter(Boolean);

  if (configuredRedirectUris.length === 0) {
    return fallbackRedirectUri;
  }

  const requestOrigin = new URL(origin).origin;
  const sameOriginRedirectUri = configuredRedirectUris.find((value) => {
    try {
      return new URL(value).origin === requestOrigin;
    } catch {
      return false;
    }
  });

  return sameOriginRedirectUri ?? configuredRedirectUris[0] ?? fallbackRedirectUri;
}

export function getSpotifyRefreshToken() {
  return refreshTokenFromEnv || null;
}

function getBasicAuthHeader() {
  if (!clientId || !clientSecret) {
    throw new Error("Spotify environment variables are incomplete");
  }

  return Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
}

export async function exchangeCodeForRefreshToken(code: string, origin: string) {
  const response = await fetch(`${SPOTIFY_ACCOUNTS_URL}/api/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${getBasicAuthHeader()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: getSpotifyRedirectUri(origin),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify code exchange failed: ${errorText}`);
  }

  const payload = (await response.json()) as {
    access_token: string;
    refresh_token?: string;
  };

  if (!payload.refresh_token) {
    throw new Error("Spotify did not return a refresh token");
  }

  return payload.refresh_token;
}

async function refreshSpotifyAccessToken(refreshToken: string) {
  const response = await fetch(`${SPOTIFY_ACCOUNTS_URL}/api/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${getBasicAuthHeader()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify token refresh failed: ${errorText}`);
  }

  const payload = (await response.json()) as { access_token: string };
  return payload.access_token;
}

type SpotifyTrack = {
  id?: string;
  name: string;
  artists?: { name: string }[];
  album?: { images?: { url: string }[] };
};

function mapTrack(
  track: SpotifyTrack | null | undefined,
  isPlaying: boolean,
): SpotifyPlayback | null {
  if (!track) {
    return null;
  }

  return {
    isPlaying,
    trackId: track.id ?? null,
    trackName: track.name,
    artistName:
      track.artists?.map((artist) => artist.name).join(", ") ?? "Unknown artist",
    albumImageUrl: track.album?.images?.[0]?.url ?? null,
  };
}

export async function getSpotifyPlayback(refreshToken: string) {
  const accessToken = await refreshSpotifyAccessToken(refreshToken);

  const currentResponse = await fetch(
    `${SPOTIFY_API_URL}/me/player/currently-playing`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  );

  if (currentResponse.status === 200) {
    const payload = (await currentResponse.json()) as {
      is_playing: boolean;
      item?: SpotifyTrack | null;
    };

    const mapped = mapTrack(payload.item, payload.is_playing);
    if (mapped) {
      return mapped;
    }
  }

  if (currentResponse.status !== 204 && !currentResponse.ok) {
    const errorText = await currentResponse.text();
    throw new Error(`Spotify current playback failed: ${errorText}`);
  }

  const recentResponse = await fetch(
    `${SPOTIFY_API_URL}/me/player/recently-played?limit=1`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  );

  if (!recentResponse.ok) {
    const errorText = await recentResponse.text();
    throw new Error(`Spotify recent playback failed: ${errorText}`);
  }

  const recentPayload = (await recentResponse.json()) as {
    items?: { track: SpotifyTrack }[];
  };

  return mapTrack(recentPayload.items?.[0]?.track, false);
}
