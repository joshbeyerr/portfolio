"use client";

import { useEffect, useRef, useState } from "react";

import styles from "./item-list.module.css";

/**
 * A list with one line in focus. The focus moves down as the page scrolls, and a mouse can move it
 * too. The rest stay quieter, but still easy to read.
 */
export function ItemList({ items }: { items: { name: string; body: string }[] }) {
  const ref = useRef<HTMLUListElement | null>(null);
  const [focus, setFocus] = useState(0);

  useEffect(() => {
    const update = () => {
      const rows = [...(ref.current?.children ?? [])];
      const room = document.documentElement.scrollHeight - window.innerHeight;
      /* On a page that hardly scrolls, the first one keeps it. */
      if (room < 80) {
        setFocus(0);
        return;
      }
      const middle = window.innerHeight * 0.45;
      const away = rows.map((row) => {
        const box = row.getBoundingClientRect();
        return Math.abs(box.top + box.height / 2 - middle);
      });
      setFocus(away.indexOf(Math.min(...away)));
    };

    const first = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(first);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <ul ref={ref} className={styles.list}>
      {items.map((item, index) => (
        <li
          key={item.name}
          data-focus={index === focus}
          onPointerMove={(event) => {
            if (event.pointerType === "mouse") setFocus(index);
          }}
        >
          <h3>{item.name}</h3>
          <p>{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
