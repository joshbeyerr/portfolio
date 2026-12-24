import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { BrandMark, type Brand } from "./brand-mark";
import card from "./feature-card.module.css";
import { Travel } from "./travel";

export type FeatureHeaderProps = {
  title: string;
  line: string;
  role: string;
  dates: string;
  href: string;
  brand?: Brand;
};

/** Name, one line, role and dates. The link stretches over the whole card, under its controls. */
export function FeatureHeader({ title, line, role, dates, href, brand }: FeatureHeaderProps) {
  const slug = href.split("/").pop();
  const words = title.split(" ");
  const last = words.pop();

  return (
    <header className={card.header}>
      <div>
        <Travel name={`title-${slug}`}>
          <h2 className={card.title}>
            <Link href={href} className={card.link}>
              {words.length > 0 ? `${words.join(" ")} ` : null}
              {/* Kept together, so the arrow never ends up on its own line. */}
              <span>
                {last}
                <ArrowRight strokeWidth={1.4} aria-hidden="true" />
              </span>
            </Link>
          </h2>
        </Travel>
        <p className={card.line}>{line}</p>
        <p className={card.role}>
          {role}, {dates}
        </p>
      </div>
      {brand ? (
        <Travel name={`mark-${slug}`} late>
          <BrandMark brand={brand} />
        </Travel>
      ) : null}
    </header>
  );
}
