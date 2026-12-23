import styles from "./brand-mark.module.css";

export type Brand = "td" | "lapis" | "cidel" | "deloe" | "kic";

/** A company logo as a plain shape, black on light and white on dark. */
export function BrandMark({ brand, className = "" }: { brand: Brand; className?: string }) {
  return <span className={`${styles.mark} ${className}`} data-brand={brand} aria-hidden="true" />;
}
