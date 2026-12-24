"use client";

/// <reference types="react/canary" />

import Link from "next/link";
import { ArrowRight, Heart, Moon, Music2, Sun } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, ViewTransition, type MouseEvent } from "react";

import { MusicPanel } from "@/components/music-panel";
import { Travel } from "@/components/travel";
import { throughTheDoor } from "@/lib/cabin-door";
import { type Docked, useDocked } from "@/lib/docked-title";
import { navigationItems } from "@/lib/site-data";
import { isGoingBack, markVisited } from "@/lib/return-home";
import type { SpotifyPlayback } from "@/lib/spotify";
import { trivia } from "@/lib/trivia";
import { usePlayback } from "@/lib/use-playback";

type TopBarProps = {
  activePath: string;
  /** The project the page is about, whose title can move up here. */
  slug?: string;
  /** Lines for the top bar that come from the server. */
  facts: string[];
};

const THEME_EVENT = "portfolio-theme-change";

/* The inline script in app/layout.tsx sets data-theme before first paint. */
function readTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

/** Makes a change to the whole page appear in a circle that opens from one point. */
function openOutFrom(x: number, y: number, change: () => void) {
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    return;
  }
  root.dataset.opening = "";
  const transition = document.startViewTransition(change);
  transition.ready.then(
    () => {
      const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 620, easing: "cubic-bezier(.5, 0, .2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    },
    () => {},
  );
  transition.finished.finally(() => {
    delete root.dataset.opening;
  });
}

const FACT_SECONDS = 5;
const SUN_FACT = "The card shadows follow the sun in Toronto";

/* The line that was showing when the last page closed, so a new page picks up from it. */
let lastLine: string | null = null;

function shuffle(items: string[]) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/**
 * One line at a time, rolling over like a departure board: something about Josh, then a bit of
 * trivia, and so on. Waits under the pointer; a click skips on. When a page's title has scrolled out
 * of sight it rolls in here and stays, and a click goes back up to it.
 */
function Facts({ facts, docked }: { facts: string[]; docked: Docked | null }) {
  /* Opens on a fixed line, so the server and the browser agree. */
  const [line, setLine] = useState(() => ({ now: lastLine ?? facts[0] ?? trivia[0], past: "" }));
  const [title, setTitle] = useState(docked);
  if (title !== docked) {
    setTitle(docked);
    /* Rolls from the fact to the title, or back to the same fact. */
    setLine(({ now }) => ({ now, past: docked ? now : (title?.title ?? "") }));
  }
  const [held, setHeld] = useState(false);
  const turn = useRef(0);
  const deck = useRef<string[]>([]);

  useEffect(() => {
    lastLine = line.now;
  }, [line]);

  const advance = useCallback(() => {
    turn.current += 1;
    let next: string;
    if (turn.current % 2 === 0 && facts.length > 0) {
      next = facts[(turn.current / 2) % facts.length];
    } else {
      /* Every line gets a turn before any repeats. */
      if (deck.current.length === 0) deck.current = shuffle(trivia);
      next = deck.current.pop() ?? trivia[0];
    }
    setLine((current) => (current.now === next ? current : { now: next, past: current.now }));
  }, [facts]);

  useEffect(() => {
    if (held || docked || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setInterval(() => {
      /* Holds its line while the intro has it blurred. */
      if (!document.documentElement.dataset.intro) advance();
    }, FACT_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [advance, docked, held]);

  return (
    <button
      type="button"
      className="facts"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onClick={docked ? () => window.scrollTo({ top: 0 }) : advance}
    >
      {line.past ? (
        <span key={line.past} data-state="past" aria-hidden="true">
          {line.past}
        </span>
      ) : null}
      {docked ? (
        <span key={docked.slug} data-state="active">
          <Travel name={`title-${docked.slug}`}>
            <b>{docked.title}</b>
          </Travel>
        </span>
      ) : (
        <span key={line.now} data-state={line.past ? "active" : "still"}>
          {line.now}
        </span>
      )}
    </button>
  );
}

/** Drops down on hover. A click goes to the vinyl shelf. */
function MusicTool({ playback, active }: {
  playback: SpotifyPlayback | null | undefined;
  active: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const isOpen = hovered && playback !== undefined;

  useEffect(() => {
    if (!isOpen) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setHovered(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.clearTimeout(closeTimer.current);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return (
    <div
      className="music-tool"
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        window.clearTimeout(closeTimer.current);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        closeTimer.current = window.setTimeout(() => setHovered(false), 220);
      }}
    >
      <Link
        href="/vinyl"
        className={`record ${playback?.isPlaying ? "record-playing" : ""} ${isOpen ? "record-open" : ""}`}
        aria-label="Vinyl library"
        aria-current={active ? "page" : undefined}
        onClick={(event) => {
          setHovered(false);
          throughTheDoor(event);
        }}
      >
        {active ? null : (
          <span className="record-hint">
            Click me
            <ArrowRight className="h-3 w-3" strokeWidth={1.5} />
          </span>
        )}
        <span className="record-vinyl" />
        <span className="record-sleeve">
          {playback?.albumImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- Spotify's CDN already serves sized covers
            <img src={playback.albumImageUrl} alt="" />
          ) : (
            <Music2 className="h-[13px] w-[13px]" strokeWidth={1.7} />
          )}
        </span>
      </Link>
      {isOpen ? (
        <div className="music-drop">
          <MusicPanel playback={playback} />
        </div>
      ) : null}
    </div>
  );
}

let lastSection = "/work";

/** Which part of the home page is on screen, named by its link in the navigation. */
function useHomeSection(enabled: boolean) {
  const [section, setSection] = useState(() => (isGoingBack() ? lastSection : "/work"));

  useEffect(() => {
    if (enabled) lastSection = section;
  }, [enabled, section]);

  useEffect(() => {
    if (!enabled) return;

    const update = () => {
      const passed = (id: string) => {
        const element = document.getElementById(id);
        return element !== null && element.getBoundingClientRect().top < window.innerHeight * 0.45;
      };
      setSection(
        passed("selected-work") ? "/work#selected-work" : "/work",
      );
    };

    const first = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(first);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [enabled]);

  return section;
}

export function TopBar({ activePath, slug, facts }: TopBarProps) {
  const playback = usePlayback();

  useEffect(markVisited, []);

  const song = playback
    ? `${playback.isPlaying ? "Listening to" : "Last played"} ${playback.trackName} by ${playback.artistName}`
    : null;
  /* Kept stable, so the timer only restarts when the song changes. */
  const allFacts = useMemo(() => [...facts, SUN_FACT, ...(song ? [song] : [])], [facts, song]);
  const docked = useDocked(slug);
  const homeSection = useHomeSection(activePath === "/work");
  const current = activePath === "/work" ? homeSection : activePath;
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "light");
  const handleThemeToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const nextTheme = theme === "light" ? "dark" : "light";
    const box = event.currentTarget.getBoundingClientRect();
    openOutFrom(box.left + box.width / 2, box.top + box.height / 2, () => {
      document.documentElement.dataset.theme = nextTheme;
      window.localStorage.setItem("portfolio-theme", nextTheme);
      window.dispatchEvent(new Event(THEME_EVENT));
    });
  };

  return (
    /* The same bar on every page, so it holds still while the rest changes. */
    <ViewTransition name="top-bar" share="top-bar" default="none">
      <header className="landing-topbar">
        <Link href="/" className="landing-heart" aria-label="Home">
          <Heart className="h-[15px] w-[15px] fill-current" strokeWidth={1.8} />
        </Link>

        {/* The records are enough to look at. */}
        {activePath === "/vinyl" ? null : <Facts facts={allFacts} docked={docked} />}

        {/* On its own, so it glides over when the hint beside it comes or goes. */}
        <ViewTransition name="tabs" share="tabs" default="none">
          <nav className="landing-nav" aria-label="Primary navigation">
            {navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="landing-nav-link"
                aria-current={current === item.href ? "true" : undefined}
              >
                {item.label}
              </Link>
            ))}
            {/* Phones don't have the record button. */}
            <Link
              href="/vinyl"
              className="landing-nav-link landing-nav-phone"
              aria-current={current === "/vinyl" ? "true" : undefined}
              onClick={throughTheDoor}
            >
              Vinyl
            </Link>
          </nav>
        </ViewTransition>

        <div className="landing-tools">
          <MusicTool playback={playback} active={activePath === "/vinyl"} />
          <button
            type="button"
            className="theme-button"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            onClick={handleThemeToggle}
          >
            {theme === "dark" ? (
              <Sun className="h-[15px] w-[15px]" strokeWidth={1.6} />
            ) : (
              <Moon className="h-[15px] w-[15px]" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </header>
    </ViewTransition>
  );
}
