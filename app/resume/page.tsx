import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";

import { Page } from "@/components/page";
import { SiteFooter } from "@/components/site-footer";
import { TopChrome } from "@/components/top-chrome";
import page from "@/public/resume.webp";
import styles from "./resume.module.css";

/* The picture is a render of the PDF, because phones can't show one inside a page. Replace both together. */
const PDF = "/JoshuaBeyer_Resume2026.pdf";

export const metadata: Metadata = {
  title: "Resume | Joshua Beyer",
  description: "Joshua Beyer's resume.",
};

export default function ResumePage() {
  return (
    <Page>
      <TopChrome activePath="/resume" />

      <section className={styles.page}>
        <header className={styles.header}>
          <h1 className="page-title">Resume</h1>
          <a href={PDF} download>
            Download
            <ArrowDown className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </header>
        <a href={PDF} target="_blank" rel="noopener noreferrer" className={styles.sheet}>
          <Image
            src={page}
            alt="Joshua Beyer's resume. Opens the PDF."
            sizes="(max-width: 860px) 96vw, 820px"
            priority
          />
        </a>
      </section>

      <SiteFooter />
    </Page>
  );
}
