"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";

import { useOnScreen } from "@/lib/use-on-screen";

import card from "./feature-card.module.css";
import { FeatureHeader, type FeatureHeaderProps } from "./feature-header";
import styles from "./small-cards.module.css";
import { Travel } from "./travel";

const frame = `${card.card} ${card.small}`;

const SIZES = ["7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12", "13"];
/** Every size, gone before anybody else could pick one. The bot runs while the card is pointed at. */
export function SneakerCard(header: FeatureHeaderProps) {
  const shopRef = useRef<HTMLDivElement | null>(null);
  /* A phone can't point at it, so there it runs as it scrolls into view. */
  const onScreen = useOnScreen(shopRef);

  return (
    <article className={`${frame} ${styles.drop}`}>
      <FeatureHeader {...header} />
      <div ref={shopRef} className={styles.shop} data-seen={onScreen} aria-hidden="true">
        <div className={styles.sizes}>
          {SIZES.map((size, index) => (
            <span key={size} style={{ "--turn": index } as CSSProperties}>
              {size}
            </span>
          ))}
        </div>
        <p className={styles.status}>
          <span>Waiting for the drop</span>
          <span>Checked out in 0.5s</span>
        </p>
      </div>
    </article>
  );
}

/** Hours of processing against minutes of it, drawn to the same scale. Pointing at it starts a race. */
export function CidelCard(header: FeatureHeaderProps) {
  return (
    <article className={`${frame} ${styles.race}`}>
      <FeatureHeader {...header} />
      <dl className={styles.times}>
        <div>
          <dt>By hand</dt>
          <dd>Hours</dd>
        </div>
        <div data-now>
          <dt>With software</dt>
          <dd>Minutes</dd>
        </div>
      </dl>
    </article>
  );
}

/** A pickup with somebody's whole room in the back. It makes the trip while the card is pointed at. */
export function DeloeCard(header: FeatureHeaderProps) {
  return (
    <article className={`${frame} ${styles.move}`}>
      <FeatureHeader {...header} />
      <div className={styles.street} aria-hidden="true">
        <svg className={styles.house} viewBox="0 0 104 112">
          <path d="M14 112V50L52 18l38 32v62" />
          <path d="M4 58 52 18l48 40M74 36V20h9v24" />
          <path className={styles.door} d="M43 112V82h18v30" />
          <path d="M26 60h14v14H26zM64 60h14v14H64z" />
        </svg>
        <svg className={styles.truck} viewBox="0 0 172 98">
          <g className={styles.load}>
            <path d="M22 58V12" />
            <path d="M13 14 17 2h10l4 12z" fill="#f2c14e" />
            <path d="M12 58V40q0-7 7-7t7 7v4h24v-4q0-7 7-7t7 7v18z" fill="#e8743b" />
            <path d="M26 44V32q0-5 5-5h14q5 0 5 5v12" fill="#e8743b" />
            <path d="M67 34h24v24H67zM79 34v8" fill="#d9ad74" />
            <path d="M71 18h17v16H71zM79.5 18v6" fill="#e6c08c" />
          </g>
          <path className={styles.paint} d="M4 54h90V30q0-6 6-6h23q5 0 8 4l14 22 17 4q6 2 6 8v18H4z" />
          <path className={styles.glass} d="M101 32h21l11 18h-32z" />
          <path d="M94 54v26M106 58h7M4 62h90" />
          <path d="M162 62h6" stroke="#f2c14e" strokeWidth="4" />
          <g className={styles.wheel} transform="translate(32 82)">
            <circle r="13" />
            <path d="M-6 0H6M0-6V6" />
          </g>
          <g className={styles.wheel} transform="translate(134 82)">
            <circle r="13" />
            <path d="M-6 0H6M0-6V6" />
          </g>
        </svg>
        <svg className={styles.house} data-new="" viewBox="0 0 104 112">
          <path d="M16 112V16h72v96M9 16h86M9 9h86v7H9z" />
          <path className={styles.window} d="M28 30h16v16H28zM60 30h16v16H60zM28 58h16v16H28zM60 58h16v16H60z" />
          <path className={styles.door} d="M43 112V86h18v26" />
        </svg>
      </div>
    </article>
  );
}

/** Just the logo. Pointing at it flips it once, like a coin. */
export function LogoCard({ logo, ...header }: FeatureHeaderProps & { logo: string }) {
  return (
    <article className={`${frame} ${styles.flip}`}>
      <FeatureHeader {...header} />
      <div className={styles.logo}>
        <Travel name={`mark-${header.href.split("/").pop()}`}>
          <Image src={logo} alt="" width={240} height={240} />
        </Travel>
      </div>
    </article>
  );
}
