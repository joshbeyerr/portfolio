import Link from "next/link";
import { ArrowUpRight, FileText, Github, Linkedin, Mail } from "lucide-react";

import { contactChannels } from "@/lib/site-data";

const BELI_WORDMARK =
  "M6.2 0.1L3.0 0.4L0.2 0.3L0.0 0.5L0.0 0.8L0.9 1.1L1.2 1.4L1.6 2.9L1.6 20.3L1.4 21.7L1.7 22.0L2.7 21.5L4.1 21.2L5.7 21.4L7.1 21.8L8.0 21.9L9.8 21.9L11.5 21.6L12.9 20.9L13.9 19.9L14.7 18.7L15.2 17.2L15.5 14.2L15.3 11.4L14.7 9.4L13.7 8.0L12.7 7.3L12.1 7.1L11.2 6.9L9.9 6.9L8.0 7.5L6.5 8.8L6.5 0.2L6.4 0.0ZM36.9 0.1L33.9 0.4L30.8 0.3L30.8 0.8L31.6 1.1L32.1 1.7L32.3 3.6L32.3 19.4L32.1 20.4L31.6 20.9L30.8 21.1L30.8 21.6L38.8 21.5L38.8 21.0L38.1 20.9L37.6 20.6L37.3 19.6L37.3 0.2L37.2 0.0ZM42.9 0.1L41.8 0.5L41.0 1.3L40.8 2.5L41.2 3.7L41.8 4.3L43.0 4.7L44.6 4.7L45.8 4.3L46.5 3.6L46.8 2.9L46.8 2.0L46.5 1.1L45.9 0.6L45.1 0.2L44.2 0.0ZM23.1 6.9L21.5 7.3L20.2 8.0L19.1 8.9L18.4 9.8L17.8 10.9L17.4 12.3L17.3 15.5L17.8 18.3L18.4 19.4L19.1 20.2L20.0 21.0L21.5 21.7L24.1 22.0L25.8 21.6L27.2 20.7L28.6 19.1L29.4 17.3L28.9 17.2L27.7 18.3L26.5 18.9L25.4 19.0L24.2 18.6L23.4 17.9L22.7 16.5L22.4 14.8L22.4 13.2L29.5 13.1L29.5 11.9L28.9 9.5L28.3 8.4L27.7 7.9L26.0 7.0L24.7 6.9ZM45.7 7.1L43.8 7.3L39.9 7.4L40.0 7.8L40.7 8.0L41.1 8.4L41.5 10.1L41.4 19.9L40.9 20.8L40.0 21.0L40.0 21.6L48.0 21.5L48.0 21.1L47.2 20.9L46.8 20.6L46.5 19.6L46.4 7.1ZM23.8 7.6L24.5 7.6L25.1 8.4L25.5 10.5L25.5 12.3L25.4 12.5L22.4 12.5L22.5 10.5L22.8 9.1L23.2 8.2ZM8.4 8.3L9.0 8.4L9.4 8.7L10.1 10.3L10.3 12.6L10.3 16.0L10.1 18.4L9.5 20.2L8.7 21.2L7.7 21.4L6.9 21.3L6.5 21.0L6.5 10.2L6.6 9.6L7.1 8.9L7.6 8.5Z";

function BeliWordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 22"
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
    >
      <path d={BELI_WORDMARK} />
    </svg>
  );
}

export function ContactIcon({ label }: { label: string }) {
  switch (label) {
    case "Email":
      return <Mail className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
    case "LinkedIn":
      return <Linkedin className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
    case "GitHub":
      return <Github className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
    case "X":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
        </svg>
      );
    case "Beli":
      return <BeliWordmark className="h-4 w-4" />;
    default:
      return <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />;
  }
}

const APP_GLYPHS: Record<string, string> = {
  LinkedIn:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z",
  GitHub:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  X: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
};

/** Solid one-colour glyph. The envelope fold uses --glyph-ground, the colour behind it. */
export function ContactGlyph({ label }: { label: string }) {
  if (label === "Email") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="1.5" y="4" width="21" height="16" rx="3" fill="currentColor" />
        <path
          d="m3.6 7 7.1 6.1a2 2 0 0 0 2.6 0L20.4 7"
          stroke="var(--glyph-ground)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (label === "Beli") {
    return <BeliWordmark />;
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={APP_GLYPHS[label]} />
    </svg>
  );
}

/** Email opens the mail app; everything else opens in a new tab. */
export function contactLinkProps(href: string) {
  return href.startsWith("mailto:")
    ? { href }
    : { href, target: "_blank", rel: "noopener noreferrer" };
}

export function ContactChannels() {
  return (
    <ul className="contact-list">
      {contactChannels.map((channel) => (
        <li key={channel.label}>
          <a className="contact-row" {...contactLinkProps(channel.href)}>
            <ContactIcon label={channel.label} />
            <span className="contact-row-label">{channel.label}</span>
            <span className="contact-row-value">{channel.value}</span>
            <ArrowUpRight className="contact-row-arrow h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </a>
        </li>
      ))}
      <li>
        <Link className="contact-row" href="/resume">
          <FileText className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          <span className="contact-row-label">Resume</span>
          <span className="contact-row-value">joshuabeyer.xyz/resume</span>
          <ArrowUpRight className="contact-row-arrow h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </li>
    </ul>
  );
}
