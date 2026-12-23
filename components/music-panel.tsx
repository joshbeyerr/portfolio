"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { SpotifyPlayback } from "@/lib/spotify";
import styles from "./music-panel.module.css";

type EmbedController = {
  addListener: (
    event: "ready" | "playback_update",
    callback: (event: { data: { isPaused: boolean } }) => void,
  ) => void;
  play: () => void;
  destroy: () => void;
};

type SpotifyIframeApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: EmbedController) => void,
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
  }
}

let iframeApi: Promise<SpotifyIframeApi> | null = null;

function loadIframeApi() {
  iframeApi ??= new Promise((resolve) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  });
  return iframeApi;
}

/* Decorative: Spotify doesn't share audio data, so the bars only follow play and pause. */
const WAVE_BARS = Array.from({ length: 44 }, (_, index) => ({
  height: 24 + Math.round(Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.53)) * 76),
  delay: -((index * 137) % 900),
}));

/**
 * Josh's current (or last) track. Audio comes from Spotify's embed in the
 * visitor's own session, so no Spotify token ever reaches the browser.
 */
export function MusicPanel({ playback }: { playback: SpotifyPlayback | null }) {
  const [previewing, setPreviewing] = useState(false);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const trackId = playback?.trackId;

  useEffect(() => {
    const host = playerRef.current;
    if (!host || !trackId) return;

    let cancelled = false;
    let controller: EmbedController | null = null;
    const mount = document.createElement("div");
    host.replaceChildren(mount);

    void loadIframeApi().then((api) => {
      if (cancelled) return;
      api.createController(
        mount,
        { uri: `spotify:track:${trackId}`, width: "100%", height: 80 },
        (created) => {
          if (cancelled) {
            created.destroy();
            return;
          }
          controller = created;
          created.addListener("playback_update", ({ data }) =>
            setPreviewing(!data.isPaused),
          );
          /* Browsers block sound until the visitor has clicked somewhere on the page. */
          created.addListener("ready", () => {
            if (navigator.userActivation?.hasBeenActive) created.play();
          });
        },
      );
    });

    return () => {
      cancelled = true;
      controller?.destroy();
      host.replaceChildren();
    };
  }, [trackId]);

  if (!playback) {
    return (
      <p className={`${styles.panel} ${styles.empty}`}>Nothing playing right now</p>
    );
  }

  const cover = playback.albumImageUrl;

  return (
    <section className={styles.panel} aria-label="Josh's music">
      {/* eslint-disable @next/next/no-img-element -- Spotify's CDN already serves sized covers */}
      {cover ? <img src={cover} alt="" className={styles.backdrop} /> : null}
      {cover ? (
        <img
          src={cover}
          alt={`Album cover for ${playback.trackName}`}
          className={styles.cover}
        />
      ) : null}
      {/* eslint-enable @next/next/no-img-element */}
      <div className={styles.copy}>
        <p>{playback.isPlaying ? "Josh is listening to" : "Josh last listened to"}</p>
        <h2>{playback.trackName}</h2>
        <p>{playback.artistName}</p>
      </div>
      <div
        className={`${styles.wave} ${previewing ? styles.waveActive : ""}`}
        aria-hidden="true"
      >
        {WAVE_BARS.map((bar, index) => (
          <span
            key={index}
            style={
              {
                height: `${bar.height}%`,
                animationDelay: `${bar.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div ref={playerRef} className={styles.player} />
    </section>
  );
}
