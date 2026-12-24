/// <reference types="react/canary" />
import { ViewTransition, type ReactNode } from "react";

/**
 * Something that exists on both a card and the page it opens. With the same name in both places,
 * it glides from one to the other. The movement itself is in app/globals.css.
 */
export function Travel({ name, late = false, children }: {
  /** Without one it stays where it is. */
  name?: string;
  /** Sets off just after the others. For logos, which follow their title. */
  late?: boolean;
  children: ReactNode;
}) {
  return (
    <ViewTransition name={name} share={late ? "travel late" : "travel"} default="none">
      {children}
    </ViewTransition>
  );
}
