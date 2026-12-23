import savedRecords from "./vinyl-records.json";

export type VinylRecord = {
  id: string;
  title: string;
  artist: string;
  year?: string;
  /** A line about it, such as where it was found. */
  note?: string;
  /** Photo of the cover. */
  photo: string;
  /** The colour of its label, taken from the photo. */
  color: string;
};

/** Every record in the order they hang. */
export const vinylRecords = savedRecords as VinylRecord[];
