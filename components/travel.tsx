/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

/**
 * Something that exists on both a card and the page it opens. With the same name in both places,
 * it glides from one to the other. The movement itself is in app/globals.css.
 */
export function Travel({ name, children }: { name: string; children: ReactNode }) {
  return (
    <ViewTransition name={name} share="travel" default="none">
      {children}
    </ViewTransition>
  );
}
