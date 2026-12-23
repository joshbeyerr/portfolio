import { useCallback, useEffect, useRef, useState } from "react";

const VOLUME = 0.7;
const FADE_MS = 350;

/** Plays one 30-second preview at a time, fading in and out. */
export function useRecordPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const [playing, setPlaying] = useState(false);

  const fadeTo = useCallback((goal: number, done?: () => void) => {
    const player = audio.current;
    if (!player) return;
    cancelAnimationFrame(fade.current);
    const from = player.volume;
    const start = performance.now();
    const step = (now: number) => {
      const part = Math.min(1, Math.max(0, (now - start) / FADE_MS));
      player.volume = from + (goal - from) * part;
      if (part < 1) fade.current = requestAnimationFrame(step);
      else done?.();
    };
    fade.current = requestAnimationFrame(step);
  }, []);

  const stop = useCallback(() => {
    setPlaying(false);
    fadeTo(0, () => audio.current?.pause());
  }, [fadeTo]);

  /** Fetches a song when its record comes out, so it starts without a wait. */
  const load = useCallback((preview: string | undefined) => {
    cancelAnimationFrame(fade.current);
    audio.current?.pause();
    setPlaying(false);
    if (!preview) {
      audio.current = null;
      return;
    }
    const player = new Audio(preview);
    player.preload = "auto";
    player.volume = 0;
    /* The disc stops with the song. */
    player.addEventListener("ended", () => {
      player.currentTime = 0;
      if (audio.current === player) setPlaying(false);
    });
    audio.current = player;
  }, []);

  const play = useCallback(() => {
    setPlaying(true);
    const player = audio.current;
    if (!player) return;
    /* The disc still turns if the song can't be played. */
    player.play().then(undefined, () => {});
    fadeTo(VOLUME);
  }, [fadeTo]);

  useEffect(
    () => () => {
      cancelAnimationFrame(fade.current);
      audio.current?.pause();
    },
    [],
  );

  return { playing, load, play, stop };
}
