"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";

import type { GithubActivity, GithubWeek } from "@/lib/github";
import { milestones } from "@/lib/site-data";
import styles from "./commit-graph.module.css";

const DAY = 24 * 60 * 60 * 1000;

function formatWeek(start: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    month: "long",
    day: "numeric",
  }).format(new Date(`${start}T00:00:00Z`));
}

function toTime(date: string) {
  return Date.parse(`${date}T00:00:00Z`);
}

function formatMonth(time: number) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", month: "short" })
    .format(time)
    .replace(".", "");
}

const NARROW_QUERY = "(max-width: 720px)";

function subscribeToNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Pairs weeks up, newest pair last, so phones get half the columns at twice the size. */
function pairWeeks(weeks: GithubWeek[]) {
  const pairs: GithubWeek[] = [];
  for (let end = weeks.length; end > 0; end -= 2) {
    const pair = weeks.slice(Math.max(0, end - 2), end);
    pairs.unshift({
      start: pair[0].start,
      count: pair.reduce((sum, week) => sum + week.count, 0),
    });
  }
  return pairs;
}

export function CommitGraph({
  activity,
  active,
}: {
  activity: GithubActivity;
  active: boolean;
}) {
  const { total } = activity;
  const narrow = useSyncExternalStore(
    subscribeToNarrow,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );
  /* Each column covers this many weeks. */
  const span = narrow ? 2 : 1;
  const weeks = useMemo(
    () => (narrow ? pairWeeks(activity.weeks) : activity.weeks),
    [activity.weeks, narrow],
  );
  const [picked, setSelected] = useState<number | null>(null);
  const selected = picked !== null && picked < weeks.length ? picked : null;

  /* Square-root scale: quiet weeks stay visible next to busy ones. The readout shows real counts. */
  const heights = useMemo(() => {
    const max = Math.max(1, ...weeks.map((week) => week.count));
    return weeks.map((week) => Math.sqrt(week.count / max));
  }, [weeks]);

  const { events, months } = useMemo(() => {
    const lastIndex = weeks.length - 1;
    /* Counted back from the newest column, since the oldest pair can be a single week. */
    const start = toTime(weeks[lastIndex].start) - lastIndex * span * 7 * DAY;
    /* Position on the graph in columns, where 0 is the first one shown. */
    const toIndex = (time: number) => (time - start) / (span * 7 * DAY);

    const nextEvents = milestones
      .map((event) => ({ ...event, index: Math.floor(toIndex(toTime(event.date))) }))
      .filter((event) => event.index >= 0 && event.index <= lastIndex);

    const first = new Date(start);
    const nextMonths = Array.from({ length: 13 }, (_, offset) =>
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + offset + 1, 1),
    )
      .map((time) => ({ label: formatMonth(time), time, index: toIndex(time) }))
      .filter((month) => month.index >= 0 && month.index <= lastIndex + 1 - 2.5 / span);

    return { events: nextEvents, months: nextMonths };
  }, [weeks, span]);

  const week = selected === null ? null : weeks[selected];
  const toPercent = (index: number) => (index / weeks.length) * 100;

  const selectFromPointer = (event: React.PointerEvent<HTMLInputElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - bounds.left) / bounds.width;
    setSelected(
      Math.min(weeks.length - 1, Math.max(0, Math.floor(ratio * weeks.length))),
    );
  };

  return (
    <div className={`${styles.graph} ${active ? styles.graphActive : ""}`}>
      <p className={styles.readout}>
        <strong>{(week?.count ?? total).toLocaleString("en-CA")}</strong>
        <span>
          {week
            ? `${narrow ? "two weeks from" : "the week of"} ${formatWeek(week.start)}`
            : "GitHub contributions in the last year"}
        </span>
      </p>

      <div
        className={styles.plot}
        style={{ "--weeks": weeks.length } as CSSProperties}
      >
        {/* Stacks of squares, after GitHub's own calendar: taller and deeper means busier. */}
        <div className={styles.columns} aria-hidden="true">
          {heights.map((height, index) => (
            <span
              key={weeks[index].start}
              data-level={height === 0 ? 0 : Math.ceil(height * 4)}
              data-state={
                selected === null ? undefined : index === selected ? "selected" : "rest"
              }
              style={{ "--week": index, "--height": height } as CSSProperties}
            />
          ))}
        </div>
        {/* An invisible range input gives hover, touch drag, and arrow keys in one control. */}
        <input
          type="range"
          className={styles.scrubber}
          min={0}
          max={weeks.length - 1}
          value={selected ?? weeks.length - 1}
          aria-label="GitHub contributions over the last year"
          aria-valuetext={`${weeks[selected ?? weeks.length - 1].count} contributions, ${narrow ? "two weeks from" : "week of"} ${formatWeek(weeks[selected ?? weeks.length - 1].start)}`}
          onChange={(event) => setSelected(Number(event.target.value))}
          onPointerMove={selectFromPointer}
          onPointerLeave={() => setSelected(null)}
          onBlur={() => setSelected(null)}
        />
        {events.map((event) => {
          const left = toPercent(event.index + 0.5);
          const mark = event.logo ? (
            <Image src={event.logo} alt="" width={68} height={68} />
          ) : (
            event.label
          );
          const label = event.href ? (
            <Link href={event.href} aria-label={event.note}>
              {mark}
            </Link>
          ) : (
            <span>{mark}</span>
          );

          return (
            <div
              key={`${event.date}-${event.label}`}
              className={`${styles.milestone} ${event.index === selected ? styles.milestoneActive : ""}`}
              style={
                { left: `${left}%`, "--height": heights[event.index] } as CSSProperties
              }
            >
              {/* Centred on the stem, except at the very edges, where it stays inside the card. */}
              <div
                style={{
                  transform: `translateX(-${left < 5 ? 0 : left > 95 ? 100 : 50}%)`,
                }}
              >
                {label}
                {/* Opens towards the middle, so it never runs off the card. */}
                <p className={styles.note} data-side={left < 50 ? "right" : "left"}>
                  {event.note}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.months} aria-hidden="true">
        {months.map((month) => (
          <span key={month.time} style={{ left: `${toPercent(month.index)}%` }}>
            {month.label}
          </span>
        ))}
      </div>
    </div>
  );
}
