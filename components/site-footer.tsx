import Link from "next/link";

import { contactLinkProps } from "@/components/contact-channels";
import { profile } from "@/lib/site-data";
import styles from "./site-footer.module.css";

/** One quiet line, matching the top bar. The vinyl page goes without, since it fills the window. */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p>{profile.name}, Toronto</p>
      <nav aria-label="Footer">
        {profile.socialLinks.map((link) => (
          <a key={link.label} {...contactLinkProps(link.href)}>
            {link.label}
          </a>
        ))}
        <Link href="/resume">Resume</Link>
      </nav>
    </footer>
  );
}
