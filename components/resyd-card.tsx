"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";

import card from "./feature-card.module.css";
import { WAKE } from "@/lib/use-pointed-card";
import { FeatureHeader, type FeatureHeaderProps } from "./feature-header";
import styles from "./resyd-card.module.css";

/** Times that were already taken, and then the one it got. A real booking. */
const TIMES = ["6:30", "7:00", "7:45", "8:15", "9:00", "10:15"];
const GOT = TIMES.length - 1;

/** A table it really booked. Pointing at the card looks for it again. */
export function ResydCard({ site, ...header }: FeatureHeaderProps & { site: string }) {
  const [at, setAt] = useState(GOT);
  const cardRef = useRef<HTMLElement | null>(null);
  const booked = at === GOT;

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;
    let timer = 0;
    const look = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      window.clearInterval(timer);
      setAt(0);
      timer = window.setInterval(
        () =>
          setAt((current) => {
            if (current + 1 >= GOT) window.clearInterval(timer);
            return Math.min(current + 1, GOT);
          }),
        330,
      );
    };
    element.addEventListener(WAKE, look);
    return () => {
      element.removeEventListener(WAKE, look);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <article ref={cardRef} className={`${card.card} ${styles.resyd}`}>
      <FeatureHeader {...header} />
      <div className={styles.ticket} data-booked={booked}>
        <div className={styles.table}>
          <p>
            Danny&apos;s Pizza Tavern
            <span>
              {booked ? <Check size={15} strokeWidth={2} aria-hidden="true" /> : null}
              {booked ? "Booked" : "Taken"}
            </span>
          </p>
          <strong>
            <span>{TIMES[at]}</span> PM
          </strong>
        </div>
        <div className={styles.stub}>
          <span>Got it at 5:23 PM</span>
          <a href={site} target="_blank" rel="noreferrer">
            Find your reservation
            <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
