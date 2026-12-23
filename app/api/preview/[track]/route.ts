import { vinylRecords } from "@/lib/vinyl";

/**
 * Deezer's previews have links that expire, so this looks up a fresh one each time and passes it on.
 * Only for songs on the shelf that Apple doesn't have.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ track: string }> }) {
  const { track } = await params;
  if (!vinylRecords.some((record) => record.song?.preview === `/api/preview/${track}`)) {
    return new Response(null, { status: 404 });
  }

  try {
    const response = await fetch(`https://api.deezer.com/track/${track}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const { preview } = (await response.json()) as { preview?: string };
    if (!preview) return new Response(null, { status: 502 });
    return new Response(null, {
      status: 302,
      headers: { Location: preview, "Cache-Control": "no-store" },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
