import { notFound } from "next/navigation";

import { SpotifyTokenView } from "@/components/spotify-token-view";
import { spotifySetupEnabled } from "@/lib/spotify";

export default function SpotifyTokenPage() {
  if (!spotifySetupEnabled) {
    notFound();
  }

  return <SpotifyTokenView />;
}
