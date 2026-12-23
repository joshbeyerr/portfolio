"use client";

import { useEffect, useRef, useState } from "react";

export type SectionLink = { id: string; label: string };

/** The headings on this page. The one being read is dark, the rest are grey. */
export function SectionNav({ sections, className }: { sections: SectionLink[]; className?: string }) {
  const [current, setCurrent] = useState<string | null>(null);
  /* A clicked heading stays marked until the reader scrolls, even if the page is too short to reach it. */
  const clicked = useRef(false);

  useEffect(() => {
    const update = () => {
      if (clicked.current) return;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      /* The reading line moves down the screen as the page scrolls, so the last headings get a turn. */
      const line = 90 + (room > 0 ? window.scrollY / room : 0) * (window.innerHeight - 90);
      const passed = sections.filter(({ id }) => {
        const element = document.getElementById(id);
        return element !== null && element.getBoundingClientRect().top <= line;
      });
      setCurrent(passed.at(-1)?.id ?? null);
    };
    const release = () => {
      clicked.current = false;
    };

    const first = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    return () => {
      window.cancelAnimationFrame(first);
      window.removeEventListener("scroll", update);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
  }, [sections]);

  return (
    <nav className={className} aria-label="On this page">
      {sections.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? "true" : undefined}
          onClick={() => {
            clicked.current = true;
            setCurrent(id);
          }}
        >
          {label}
        </a>
      ))}
    </nav>
  );
}
