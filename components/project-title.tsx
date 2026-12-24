"use client";

import { useEffect, useRef } from "react";

import { Travel } from "@/components/travel";
import { dock, useDocked } from "@/lib/docked-title";

/**
 * The page's title. Once it has scrolled out of sight the top bar shows it instead, and from then on
 * that is the one that flies back to the card.
 */
export function ProjectTitle({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLHeadingElement | null>(null);
  const docked = useDocked(slug);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        dock(!entry.isIntersecting && entry.boundingClientRect.top < 60 ? { slug, title } : null);
      },
      { rootMargin: "-52px 0px 0px" },
    );
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      dock(null);
    };
  }, [slug, title]);

  return (
    <Travel name={docked ? undefined : `title-${slug}`}>
      <h1 ref={ref} className="page-title">
        {title}
      </h1>
    </Travel>
  );
}
