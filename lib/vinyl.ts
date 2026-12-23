import savedRecords from "./vinyl-records.json";

export type VinylRecord = {
  id: string;
  title: string;
  artist: string;
  year?: string;
  /** A line about it, such as where it was found. */
  note?: string;
  /** One song from it. The preview is a free 30 seconds, and the link goes to the whole thing. */
  song?: { title: string; preview: string; link: string };
  /** Photo of the cover. */
  photo: string;
  /** The colour of its label, taken from the photo. */
  color: string;
};

/** Every record in the order they hang. */
export const vinylRecords = savedRecords as VinylRecord[];
