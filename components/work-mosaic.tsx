"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";

import { ContactGlyph, contactLinkProps } from "@/components/contact-channels";
import { brandColors, contactChannels, projects } from "@/lib/site-data";
import {
  useIntroPhase,
  StaticNoise,
  VooshGlow,
  INTRO_EASE,
} from "./intro-animation";
import introStyles from "./intro-animation.module.css";
import { InBetweenCard } from "./in-between-card";
import { CidelCard, DeloeCard, LogoCard, SneakerCard } from "./small-cards";
import { CommitGraph } from "./commit-graph";
import { GlobeCard } from "./globe-card";
import { ResydCard } from "./resyd-card";
import { TradingCard } from "./trading-card";
import type { GithubActivity } from "@/lib/github";
import { hasVisited, leaveHome, takeReturnPoint } from "@/lib/return-home";
import { useSunlight } from "@/lib/sun";
import { usePointedCard } from "@/lib/use-pointed-card";
import { useTwoScreens } from "@/lib/use-two-screens";
import { TorontoSky } from "./toronto-sky";
import type { WorkWeatherSnapshot } from "@/lib/weather";
import styles from "./work-mosaic.module.css";

function getProject(slug: string) {
  const project = projects.find((entry) => entry.slug === slug);

  if (!project) {
    throw new Error(`Missing project data for ${slug}`);
  }

  return project;
}

const tdProject = getProject("td-securities");
const lapisProject = getProject("lapis");
const cidelProject = getProject("cidel");
const cohereProject = getProject("cohere-ai");
const deloeProject = getProject("deloe");
const kicProject = getProject("kic-product-acquisition");
const resydProject = getProject("get-resyd");
const inBetweenProject = getProject("in-between-spaces");
const westernuProject = getProject("westernu-ai");
const fallbackAlbumImages = ["/album/IMG_1905.JPEG"];

/* Kept between visits, so coming back doesn't load them again from nothing. */
let lastImages = fallbackAlbumImages;
let lastWeather: WorkWeatherSnapshot | null = null;

type AlbumImagePayload = {
  images: string[];
};

/** Current minute, or null during server render so cached HTML never disagrees with the client. */
function useCurrentMinute() {
  const minute = useSyncExternalStore(
    subscribeToClock,
    () => Math.floor(Date.now() / 60000),
    () => null,
  );

  return useMemo(
    () => (minute === null ? null : new Date(minute * 60000)),
    [minute],
  );
}

function subscribeToClock(onTick: () => void) {
  const intervalId = window.setInterval(onTick, 5000);
  return () => window.clearInterval(intervalId);
}

function formatToronto(now: Date | null, options: Intl.DateTimeFormatOptions) {
  return now
    ? new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        ...options,
      }).format(now)
    : "\u00A0";
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "short",
  month: "short",
  day: "numeric",
};

function TorontoTimeCard() {
  const now = useCurrentMinute();
  const timeLabel = formatToronto(now, { hour: "numeric", minute: "2-digit" });
  const dateLabel = formatToronto(now, DATE_FORMAT);

  return (
    <article className={`${styles.card} ${styles.timeCard}`}>
      <div className={styles.compactHeader}>
        <p className={styles.eyebrow}>Right now</p>
        <p className={styles.timeDate}>
          {dateLabel}, {timeLabel}
        </p>
      </div>
      <div className={styles.timeNotes}>
        <p>
          Building trading floor applications at{" "}
          <Link
            href="/projects/td-securities"
            className={styles.highlight}
            style={{ "--highlight": brandColors.td } as CSSProperties}
          >
            TD Securities
          </Link>
        </p>
        <p>
          Founding engineer at{" "}
          <Link
            href="/projects/lapis"
            className={styles.highlight}
            style={{ "--highlight": brandColors.lapis } as CSSProperties}
          >
            Lapis
          </Link>
          , AI for deep-tech R&amp;D
        </p>
      </div>
      <ContactStrip />
    </article>
  );
}

function PhotoAlbumCard() {
  const [images, setImages] = useState<string[]>(() => lastImages);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadAlbumImages() {
      try {
        const response = await fetch("/api/album", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load album images.");
        }

        const payload = (await response.json()) as AlbumImagePayload;
        const nextImages =
          payload.images.length > 0 ? payload.images : fallbackAlbumImages;

        if (!cancelled) {
          lastImages = nextImages;
          setImages(nextImages);
          setActiveIndex((current) => Math.min(current, nextImages.length - 1));
        }
      } catch {
        if (!cancelled) {
          setImages(lastImages);
          setActiveIndex(0);
        }
      }
    }

    void loadAlbumImages();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (images.length <= 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % images.length);
    }, 3600);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [images]);

  return (
    <article
      className={`${styles.card} ${styles.photoAlbumPanel}`}
    >
      <div className={styles.photoAlbumBackdrop} aria-hidden="true">
        {images.map((image, index) => (
          <Image
            key={image}
            src={image}
            alt=""
            fill
            sizes="(max-width: 720px) 100vw, 58vw"
            className={`${styles.photoAlbumImage} ${index === activeIndex ? styles.photoAlbumImageActive : ""}`}
          />
        ))}
      </div>
      <div className={styles.photoAlbumCopy}>
        {images.length > 1 ? (
          <div className={styles.photoAlbumControls} aria-label="Photo album selection">
            {images.map((image, index) => (
              <button
                key={image}
                type="button"
                className={`${styles.photoAlbumDot} ${index === activeIndex ? styles.photoAlbumDotActive : ""}`}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

/** App tiles, matching the logo tiles on the graph. Pointing at one names it at the end of the row. */
function ContactStrip() {
  return (
    <nav className={styles.contactStrip} aria-label="Contact">
      {contactChannels.map((channel) => (
        <a
          key={channel.label}
          data-app={channel.label}
          aria-label={channel.label}
          {...contactLinkProps(channel.href)}
        >
          <span className={styles.contactTile}>
            <ContactGlyph label={channel.label} />
          </span>
          <span className={styles.contactName} aria-hidden="true">
            {channel.label}
          </span>
        </a>
      ))}
    </nav>
  );
}

function WeatherCard() {
  const [weather, setWeather] = useState(() => lastWeather);
  const [loading, setLoading] = useState(() => lastWeather === null);
  const now = useCurrentMinute();

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      try {
        const response = await fetch("/api/weather/toronto", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load Toronto weather.");
        }

        const payload = (await response.json()) as WorkWeatherSnapshot;

        if (!cancelled) {
          lastWeather = payload;
          setWeather(payload);
        }
      } catch {
        if (!cancelled) {
          setWeather(lastWeather);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadWeather();

    const intervalId = window.setInterval(() => {
      void loadWeather();
    }, 1000 * 60 * 30);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, []);

  const hour = now
    ? Number(formatToronto(now, { hour: "numeric", hourCycle: "h23" })) + now.getMinutes() / 60
    : null;

  return (
    <article className={`${styles.card} ${styles.weatherCard}`}>
      <TorontoSky weather={weather} loading={loading} hour={hour} />
    </article>
  );
}

/** How far the page scrolls while a card settles into place. */
const REVEAL_DISTANCE = 280;

/**
 * Project cards settle in with the scroll itself rather than on a timer. Nothing shows at the very
 * top of the page, and `offset` lets the second card in a row trail the first. On the way back to
 * the page they are simply there.
 */
function ScrollReveal({
  children,
  offset = 0,
  className,
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollY } = useScroll();
  const target = useMotionValue(hasVisited() ? 1 : 0);
  const progress = useSpring(target, { stiffness: 170, damping: 30, mass: 0.6 });
  const opacity = useTransform(progress, [0, 1], [0, 1]);
  const y = useTransform(progress, [0, 1], [56, 0]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    /* On the way back the page can still be moving to its place, and the cards go with it. */
    const settledBy = hasVisited() ? performance.now() + 500 : 0;

    const update = () => {
      /* offsetTop ignores the transform, so the card's own movement can't feed back in. */
      let top = 0;
      for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
        top += node.offsetTop;
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const start = Math.max(0, top - window.innerHeight) + offset;
      const end = Math.max(start + 1, Math.min(start + REVEAL_DISTANCE, maxScroll));
      const linear = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
      target.set(1 - (1 - linear) ** 2);
      if (performance.now() < settledBy) progress.jump(target.get());
    };

    update();
    /* Starts wherever the page is, rather than springing there. */
    progress.jump(target.get());
    const stop = scrollY.on("change", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [offset, progress, scrollY, target]);

  return (
    <motion.div
      ref={ref}
      className={`${introStyles.scrollRevealWrap} ${className ?? ""}`}
      style={{ opacity, y }}
    >
      {children}
    </motion.div>
  );
}

/** Goes first in the page, so it has scrolled back before the cards work out where they are. */
function ReturnPoint() {
  useLayoutEffect(() => {
    const point = takeReturnPoint();
    if (point !== null) window.scrollTo({ top: point, behavior: "instant" });
    return leaveHome;
  }, []);

  return null;
}

export function WorkMosaic({ activity }: { activity: GithubActivity | null }) {
  const { phase, registerAboutRef, triggerCascade } = useIntroPhase();
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const shellRef = useRef<HTMLElement | null>(null);
  const firstRef = useRef<HTMLDivElement | null>(null);
  const secondRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLAnchorElement | null>(null);
  const turnTo = useTwoScreens({
    first: firstRef,
    second: secondRef,
    cue: cueRef,
    ready: phase === "complete",
  });

  useSunlight(shellRef);
  usePointedCard(shellRef, phase === "complete");

  /* Coming back, the page is as it was left: same place, nothing making an entrance. */
  const [returning] = useState(hasVisited);

  useEffect(() => {
    registerAboutRef(aboutRef);
  }, [registerAboutRef]);

  const isAnimating = phase !== "complete";
  const aboutRevealed =
    phase === "about-reveal" ||
    phase === "waiting-cascade" ||
    phase === "cascade-reveal" ||
    phase === "complete";
  const cascadeRevealed =
    phase === "cascade-reveal" ||
    phase === "complete";
  const waitingForCascade = phase === "waiting-cascade";

  /* Retro CRT look: blur + desaturated + high contrast for posterized feel */
  const retroInitial = {
    filter: "blur(6px) saturate(0.15) brightness(0.82) contrast(1.6)",
    opacity: 0.85,
    scale: 0.985,
  };
  const retroClear = {
    filter: "blur(0px) saturate(1) brightness(1) contrast(1)",
    opacity: 1,
    scale: 1,
  };

  return (
    <section ref={shellRef} className={styles.pageShell} data-settled={returning || undefined}>
      <ReturnPoint />
      <div ref={firstRef} className={styles.firstScreen}>
        <div className={introStyles.heroGrid}>
        {/* ── AboutCard with voosh reveal ── */}
        <motion.div
          ref={aboutRef}
          className={`${introStyles.introAboutWrap} ${isAnimating ? introStyles.introAnimating : ""}`}
          initial={returning ? false : retroInitial}
          animate={aboutRevealed ? retroClear : retroInitial}
          transition={
            aboutRevealed
              ? { duration: 0.6, ease: INTRO_EASE }
              : { duration: 0 }
          }
        >
          {returning ? null : <StaticNoise visible={isAnimating && !aboutRevealed} />}
          <VooshGlow active={phase === "about-reveal"} />
          <article className={`${styles.card} ${styles.aboutCard}`}>
            <h1 className={styles.aboutTitle}>
              Hey, I&apos;m Josh, a software engineer, musician, product
              designer and computer science graduate.
            </h1>
            {activity ? (
              <CommitGraph activity={activity} active={aboutRevealed} />
            ) : null}
          </article>
        </motion.div>

        {/* ── Cascade cards (click or scroll to reveal) ── */}
        <motion.div
          className={`${introStyles.introTimeWrap} ${isAnimating ? introStyles.introAnimating : ""}`}
          initial={returning ? false : retroInitial}
          animate={cascadeRevealed ? retroClear : retroInitial}
          transition={
            cascadeRevealed
              ? { duration: 0.7, delay: 0, ease: INTRO_EASE }
              : { duration: 0 }
          }
        >
          {returning ? null : <StaticNoise visible={isAnimating && !cascadeRevealed} />}
          <VooshGlow active={phase === "cascade-reveal"} />
          {waitingForCascade && (
            <div className={introStyles.clickableOverlay} onClick={triggerCascade} />
          )}
          <TorontoTimeCard />
        </motion.div>

        <motion.div
          className={`${introStyles.introWeatherWrap} ${isAnimating ? introStyles.introAnimating : ""}`}
          initial={returning ? false : retroInitial}
          animate={cascadeRevealed ? retroClear : retroInitial}
          transition={
            cascadeRevealed
              ? { duration: 0.7, delay: 0.3, ease: INTRO_EASE }
              : { duration: 0 }
          }
        >
          {returning ? null : <StaticNoise visible={isAnimating && !cascadeRevealed} />}
          <VooshGlow active={phase === "cascade-reveal"} />
          {waitingForCascade && (
            <div className={introStyles.clickableOverlay} onClick={triggerCascade} />
          )}
          <WeatherCard />
        </motion.div>
        </div>

        <a
          ref={cueRef}
          href="#selected-work"
          className={`${styles.moreBelow} ${phase === "complete" ? styles.moreBelowVisible : ""}`}
          onClick={(event) => {
            if (turnTo("second")) event.preventDefault();
          }}
        >
          Selected work
          <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>

      <div ref={secondRef} id="selected-work" aria-label="Selected work" className={styles.secondScreen}>
        <div className={styles.topCluster}>
          <div className={styles.tdCard}>
            <TradingCard
              title={tdProject.title}
              line="Trading floor applications for the front and middle office."
              role={tdProject.role}
              dates={tdProject.duration}
              href={`/projects/${tdProject.slug}`}
              brand="td"
            />
          </div>

          <div className={styles.lapisCard}>
            <GlobeCard
              title={lapisProject.title}
              line="Competitive intelligence for deep-tech R&D."
              role={lapisProject.role}
              dates={lapisProject.duration}
              href={`/projects/${lapisProject.slug}`}
              brand="lapis"
            />
          </div>

          <div className={styles.shiftedRow}>
            <div id="projects" className={styles.inBetweenCard}>
              <ScrollReveal>
                <InBetweenCard
                  title={inBetweenProject.title}
                  line="A map of Toronto's creative and third spaces."
                  role="Project"
                  dates={inBetweenProject.duration}
                  href={`/projects/${inBetweenProject.slug}`}
                />
              </ScrollReveal>
            </div>

            <ScrollReveal offset={60} className={styles.resydCard}>
              <ResydCard
                title={resydProject.title}
                line="Books the table while you do something else."
                role="Project"
                dates={resydProject.duration}
                href={`/projects/${resydProject.slug}`}
                site={resydProject.website ?? ""}
              />
            </ScrollReveal>
          </div>

          <ScrollReveal className={styles.deloeCard}>
            <DeloeCard
              title={deloeProject.title}
              line="Moving day, with help from students who own a truck."
              role={deloeProject.role}
              dates={deloeProject.duration}
              href={`/projects/${deloeProject.slug}`}
              brand="deloe"
            />
          </ScrollReveal>

          <ScrollReveal offset={60} className={styles.kicCard}>
            <SneakerCard
              title={kicProject.title}
              line="Bots that bought the shoes. About $2M in sales."
              role={kicProject.role}
              dates={kicProject.duration}
              href={`/projects/${kicProject.slug}`}
              brand="kic"
            />
          </ScrollReveal>
        </div>

        <div className={styles.bottomCluster}>
          <ScrollReveal className={styles.cidelCard}>
            <CidelCard
              title={cidelProject.title}
              line="A secure internal banking platform, and the automation around it."
              role={cidelProject.role}
              dates={cidelProject.duration}
              href={`/projects/${cidelProject.slug}`}
              brand="cidel"
            />
          </ScrollReveal>

          <ScrollReveal offset={60} className={styles.cohereCard}>
            <LogoCard
              title={cohereProject.title}
              line="Labelled and tested the data behind their models."
              role={cohereProject.role}
              dates={cohereProject.duration}
              href={`/projects/${cohereProject.slug}`}
              logo="/carousel/cohere_ai_logo.png"
            />
          </ScrollReveal>

          <ScrollReveal className={styles.westernuCard}>
            <LogoCard
              title={westernuProject.title}
              line="Kept the AI club's books and found its sponsors."
              role={westernuProject.role}
              dates={westernuProject.duration}
              href={`/projects/${westernuProject.slug}`}
              logo="/carousel/westernuai_logo_transparent.png"
            />
          </ScrollReveal>

          <ScrollReveal offset={60} className={styles.photoCard}>
            <PhotoAlbumCard />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
