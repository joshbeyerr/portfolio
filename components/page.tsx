/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

/**
 * The outside of every page. Between any two of them the old one clears, the new one settles in,
 * and the top bar stays put. The movement itself is in app/globals.css.
 */
export function Page({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <main className={`content-page ${className}`}>{children}</main>
    </ViewTransition>
  );
}
