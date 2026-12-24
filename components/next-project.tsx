"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { Travel } from "@/components/travel";
import styles from "./next-project.module.css";

/**
 * The top of the next page, waiting at the bottom of this one. Following it carries the title and
 * logo up to where they belong. They only get their names on the way out, so that leaving for home
 * doesn't take them along.
 */
export function NextProject({ slug, title, mark }: { slug: string; title: string; mark: ReactNode }) {
  const [leaving, setLeaving] = useState(false);

  return (
    <Link
      href={`/projects/${slug}`}
      className={styles.next}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        flushSync(() => setLeaving(true));
      }}
    >
      <span className={styles.label}>Next</span>
      <span className={styles.title}>
        <Travel name={leaving ? `title-${slug}` : undefined}>
          <span className="page-title">{title}</span>
        </Travel>
        <ArrowRight strokeWidth={1.4} aria-hidden="true" />
      </span>
      {mark ? (
        <Travel name={leaving ? `mark-${slug}` : undefined} late>
          {mark}
        </Travel>
      ) : null}
    </Link>
  );
}
