"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

import { goBackHome } from "@/lib/return-home";

/** Back to home exactly where it was left. Without a visit to go back to, it is a plain link. */
export function BackLink(props: Omit<ComponentProps<typeof Link>, "onClick">) {
  const router = useRouter();

  return (
    <Link
      {...props}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !goBackHome()) return;
        event.preventDefault();
        router.push("/work", { scroll: false });
      }}
    />
  );
}
