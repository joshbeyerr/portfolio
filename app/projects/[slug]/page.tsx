import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";

import { BrandMark } from "@/components/brand-mark";
import { Travel } from "@/components/travel";
import { TopChrome } from "@/components/top-chrome";
import { profile, projects } from "@/lib/site-data";
import styles from "./project.module.css";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);

  if (!project) {
    return {};
  }

  return {
    title: `${project.title} | ${profile.name}`,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);

  if (!project) {
    notFound();
  }

  /* Only pages linked from the home grid are part of the "next" loop. */
  const linked = projects.filter((entry) => entry.sections.length > 0);
  const next = linked[(linked.indexOf(project) + 1) % linked.length];

  return (
    <main className="content-page">
      <TopChrome activePath={project.category === "Project" ? "/work#projects" : "/work#selected-work"} />

      <article className={styles.page}>
        <header className={styles.header}>
          <Travel name={`title-${slug}`}>
            <h1 className="page-title">{project.title}</h1>
          </Travel>
          <p>
            {project.role}, {project.duration}
          </p>
          {project.brand ? (
            <Travel name={`mark-${slug}`}>
              <BrandMark brand={project.brand} className={styles.mark} />
            </Travel>
          ) : project.logo ? (
            <Travel name={`mark-${slug}`}>
              <Image src={project.logo} alt="" width={240} height={240} className={styles.logo} priority />
            </Travel>
          ) : null}
        </header>

        <p>{project.summary}</p>

        {project.video ? (
          <div className={styles.figure}>
            <video
              src={project.video.src}
              poster={project.video.poster}
              width={project.video.width}
              height={project.video.height}
              aria-label={project.video.alt}
              autoPlay
              muted
              loop
              playsInline
            />
          </div>
        ) : null}

        {project.image ? (
          <div className={styles.figure}>
            <Image
              src={project.image.src}
              alt={project.image.alt}
              width={project.image.width}
              height={project.image.height}
              sizes="(max-width: 720px) 94vw, 680px"
              priority
            />
          </div>
        ) : null}

        {project.sections.map((section) => (
          <section key={section.question} className={styles.section}>
            <h2>{section.question}</h2>
            {section.answer ? <p>{section.answer}</p> : null}
            {section.items ? (
              <ul>
                {section.items.map((item) => (
                  <li key={item.body}>
                    {item.name ? <strong>{item.name}. </strong> : null}
                    {item.body}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <section className={styles.section}>
          <h2>Skills</h2>
          <p>{project.skills.join(", ")}</p>
        </section>

        <footer className={styles.footer}>
          {project.website ? (
            <a href={project.website} target="_blank" rel="noreferrer">
              Visit {new URL(project.website).host.replace("www.", "")}
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          ) : null}
          <Link href={`/projects/${next.slug}`}>
            Next: {next.title}
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </footer>
      </article>
    </main>
  );
}
