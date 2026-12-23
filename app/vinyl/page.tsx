import type { Metadata } from "next";

import { TopChrome } from "@/components/top-chrome";
import { VinylRoom } from "@/components/vinyl-room";
import styles from "@/components/vinyl-room.module.css";
import { vinylRecords } from "@/lib/vinyl";

export const metadata: Metadata = {
  title: "Vinyl | Joshua Beyer",
  description: "Josh's record collection.",
};

export default function VinylPage() {
  return (
    <main className={`content-page ${styles.page}`}>
      <TopChrome activePath="/vinyl" />
      <VinylRoom records={vinylRecords} />
    </main>
  );
}
