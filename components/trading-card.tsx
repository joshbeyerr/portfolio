"use client";

import { useEffect, useRef, useState } from "react";

import { useOnScreen } from "@/lib/use-on-screen";
import card from "./feature-card.module.css";
import { FeatureHeader, type FeatureHeaderProps } from "./feature-header";
import styles from "./trading-card.module.css";

const TICK_MS = 420;
/** Distance between two prices on the chart, in pixels. */
const STEP = 6;
/** Room to the right of the newest price, for its glow. */
const EDGE = 40;
/** Prices kept, which is more than the widest card shows. */
const KEPT = 180;
const LOT = 100;
const MAX_LOTS = 5;

type Trade = { at: number; price: number; side: 1 | -1 };
type Tape = {
  prices: number[];
  /** How many prices have ever been dropped, so trades keep their place. */
  dropped: number;
  drift: number;
};

function advance({ prices, dropped, drift }: Tape, noise: number, turn: number): Tape {
  const last = prices[prices.length - 1];
  const push = drift * 0.94 + turn * 0.07;
  /* Pulled gently back towards 104, so it never wanders off. */
  const next = [...prices, last + noise * 1.05 + push + (104 - last) * 0.008];
  const extra = Math.max(0, next.length - KEPT);
  return { prices: next.slice(extra), dropped: dropped + extra, drift: push };
}

/** The same opening prices for everyone, so the server and the browser agree. */
function openTape() {
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647 - 0.5;
  };
  let tape: Tape = { prices: [96], dropped: 0, drift: 0 };
  for (let count = 1; count < KEPT; count += 1) {
    tape = advance(tape, random(), random());
  }
  return tape;
}

const OPENING = openTape();
const OPEN_PRICE = OPENING.prices[0];

/* The market as it was when the card was last on a page, so coming back carries on from there. */
let market = {
  tape: OPENING,
  trades: [] as Trade[],
  position: { lots: 0, average: 0, banked: 0, traded: false },
};

function dollars(value: number, digits: number) {
  return `$${Math.abs(value).toLocaleString("en-CA", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

function describe(lots: number, traded: boolean) {
  if (lots > 0) return `You own ${lots * LOT}. Great taste.`;
  if (lots < 0) return `You're betting against ${-lots * LOT} of me. Rude.`;
  return traded ? "All sold. No hard feelings." : "Trade away";
}

/** One stock, one line, two buttons. The stock is Josh, and the price is made up. */
export function TradingCard(header: FeatureHeaderProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onScreen = useOnScreen(rootRef);
  /* The chart draws from these every frame. State only holds what the text needs. */
  const tapeRef = useRef(market.tape);
  const tradesRef = useRef(market.trades);
  const aimRef = useRef<number | null>(null);
  const [price, setPrice] = useState(() => market.tape.prices[market.tape.prices.length - 1]);
  const [aimed, setAimed] = useState<number | null>(null);
  const [position, setPosition] = useState(() => market.position);

  useEffect(() => {
    /* Read when the card closes, which is when the newest prices matter. */
    return () => {
      market = { tape: tapeRef.current, trades: tradesRef.current, position };
    };
  }, [position]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !onScreen) {
      return;
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pace = calm ? TICK_MS * 8 : TICK_MS;
    let width = 0;
    let height = 0;
    let low = NaN;
    let high = NaN;
    let ticked = performance.now();
    let frame = 0;

    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now: number) => {
      if (now - ticked >= pace) {
        /* After a long pause it carries on from here rather than catching up. */
        ticked = now - ticked > pace * 3 ? now : ticked + pace;
        tapeRef.current = advance(tapeRef.current, Math.random() - 0.5, Math.random() - 0.5);
        setPrice(tapeRef.current.prices[tapeRef.current.prices.length - 1]);
      }
      const { prices, dropped } = tapeRef.current;
      const newest = prices.length - 1;
      const part = calm ? 1 : Math.min(1, (now - ticked) / pace);
      const head = newest - 1 + part;
      const headPrice = prices[newest - 1] + (prices[newest] - prices[newest - 1]) * part;
      const right = width - EDGE;
      const toX = (index: number) => right - (head - index) * STEP;

      /* The scale eases towards what is in view, so it never jumps. */
      const first = Math.max(0, Math.floor(head - right / STEP) - 1);
      const inView = prices.slice(first);
      const ease = Number.isNaN(low) || calm ? 1 : 0.06;
      low = (Number.isNaN(low) ? 0 : low) + (Math.min(...inView) - (Number.isNaN(low) ? 0 : low)) * ease;
      high = (Number.isNaN(high) ? 0 : high) + (Math.max(...inView) - (Number.isNaN(high) ? 0 : high)) * ease;
      const toY = (value: number) => height - 22 - ((value - low) / Math.max(1, high - low)) * (height - 44);

      /* The page can close between two frames, and then there are no colours to read. */
      if (!canvas.isConnected) return;
      const style = getComputedStyle(canvas);
      const color = style.getPropertyValue(headPrice >= OPEN_PRICE ? "--up" : "--down").trim();
      const ink = style.getPropertyValue("--ink").trim();
      const back = style.getPropertyValue("--card").trim();
      context.clearRect(0, 0, width, height);

      /* Fades in from the left, like it came from somewhere. */
      const fade = context.createLinearGradient(0, 0, right, 0);
      fade.addColorStop(0, `${color}00`);
      fade.addColorStop(0.4, color);
      context.strokeStyle = fade;
      context.lineWidth = 2;
      context.lineJoin = "round";
      context.beginPath();
      for (let index = first; index < newest; index += 1) {
        context.lineTo(toX(index), toY(prices[index]));
      }
      context.lineTo(right, toY(headPrice));
      context.stroke();

      for (const trade of tradesRef.current) {
        const x = toX(trade.at - dropped);
        if (x < 0) continue;
        context.beginPath();
        context.arc(x, toY(trade.price), 5, 0, Math.PI * 2);
        context.fillStyle = back;
        context.fill();
        context.lineWidth = 2;
        context.strokeStyle = style.getPropertyValue(trade.side === 1 ? "--up" : "--down").trim();
        context.stroke();
      }

      const y = toY(headPrice);
      const pulse = calm ? 0.4 : (now % 1800) / 1800;
      context.fillStyle = color;
      context.globalAlpha = 0.32 * (1 - pulse);
      context.beginPath();
      context.arc(right, y, 6 + pulse * 16, 0, Math.PI * 2);
      context.fill();
      context.globalAlpha = 1;
      context.beginPath();
      context.arc(right, y, 5, 0, Math.PI * 2);
      context.fill();

      if (aimRef.current !== null) {
        const index = Math.round(head - (right - Math.min(right, aimRef.current)) / STEP);
        const value = prices[Math.max(first, Math.min(newest, index))];
        const x = Math.min(right, toX(index));
        context.strokeStyle = ink;
        context.globalAlpha = 0.35;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, height);
        context.stroke();
        context.globalAlpha = 1;
        context.fillStyle = ink;
        context.beginPath();
        context.arc(x, toY(value), 4, 0, Math.PI * 2);
        context.fill();
        setAimed(value);
      }
      frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [onScreen]);

  const trade = (side: 1 | -1) => {
    const { prices, dropped } = tapeRef.current;
    const now = prices[prices.length - 1];
    tradesRef.current = [...tradesRef.current, { at: dropped + prices.length - 1, price: now, side }].slice(-12);
    setPosition(({ lots, average, banked }) => {
      const adding = lots === 0 || Math.sign(lots) === side;
      return {
        lots: lots + side,
        average: adding ? (average * Math.abs(lots) + now) / (Math.abs(lots) + 1) : average,
        banked: adding ? banked : banked + (now - average) * Math.sign(lots) * LOT,
        traded: true,
      };
    });
  };

  const { lots, average, banked, traded } = position;
  const profit = Math.round(banked + (price - average) * lots * LOT);
  const shown = aimed ?? price;
  const change = shown - OPEN_PRICE;

  return (
    <article ref={rootRef} className={`${card.card} ${styles.trading}`}>
      <FeatureHeader {...header} />

      <div
        className={styles.chart}
        aria-hidden="true"
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" && rootRef.current?.dataset.pointed) {
            aimRef.current = event.clientX - event.currentTarget.getBoundingClientRect().left;
          }
        }}
        onPointerLeave={() => {
          aimRef.current = null;
          setAimed(null);
        }}
      >
        <p className={styles.quote}>
          JOSH <strong>{dollars(shown, 2)}</strong>
          <span data-up={change >= 0}>
            {change >= 0 ? "\u25b2" : "\u25bc"} {((Math.abs(change) / OPEN_PRICE) * 100).toFixed(1)}%
          </span>
        </p>
        <canvas ref={canvasRef} />
      </div>

      <div className={styles.bar}>
        <p className={card.readout}>
          {traded ? (
            <strong className={styles.profit} data-up={profit >= 0}>
              {profit < 0 ? "\u2212" : "+"}
              {dollars(profit, 0)}
            </strong>
          ) : null}
          <span>{describe(lots, traded)}</span>
        </p>
        <div className={styles.orders}>
          <button type="button" disabled={lots >= MAX_LOTS} onClick={() => trade(1)}>
            Buy
          </button>
          <button type="button" disabled={lots <= -MAX_LOTS} onClick={() => trade(-1)}>
            Sell
          </button>
        </div>
      </div>
    </article>
  );
}
