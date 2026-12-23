const CONTRIBUTIONS_URL = "https://github.com/users/joshbeyerr/contributions";

export type GithubWeek = {
  /** ISO date of the first day in the week. */
  start: string;
  count: number;
};

export type GithubActivity = {
  total: number;
  weeks: GithubWeek[];
  /** Short lines about the year, for the top bar. */
  facts: string[];
};

/** Reads the public contribution calendar, which needs no token. Null if GitHub is down or changes its markup. */
export async function fetchGithubActivity(): Promise<GithubActivity | null> {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, {
      next: { revalidate: 60 * 60 * 6 },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return null;
    }

    return parseContributions(await response.text());
  } catch {
    return null;
  }
}

function parseContributions(html: string): GithubActivity | null {
  const counts = new Map<string, number>();

  for (const [, id, label] of html.matchAll(
    /<tool-tip[^>]*\bfor="(contribution-day-component-[\d-]+)"[^>]*>\s*(No|[\d,]+) contributions?/g,
  )) {
    counts.set(id, label === "No" ? 0 : Number(label.replaceAll(",", "")));
  }

  const days = [
    ...html.matchAll(
      /data-date="(\d{4}-\d{2}-\d{2})"[^>]*\bid="(contribution-day-component-[\d-]+)"/g,
    ),
  ]
    .map(([, date, id]) => ({ date, count: counts.get(id) ?? 0 }))
    .sort((left, right) => left.date.localeCompare(right.date));

  if (days.length < 300 || counts.size < 300) {
    return null;
  }

  const weeks: GithubWeek[] = [];
  for (let index = 0; index < days.length; index += 7) {
    const week = days.slice(index, index + 7);
    weeks.push({
      start: week[0].date,
      count: week.reduce((sum, day) => sum + day.count, 0),
    });
  }

  return { total: days.reduce((sum, day) => sum + day.count, 0), weeks, facts: describe(days) };
}

function describe(days: { date: string; count: number }[]) {
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", ...options }).format(
      new Date(`${date}T00:00:00Z`),
    );

  let run = 0;
  let longest = 0;
  const byWeekday = new Map<string, number>();
  for (const { date, count } of days) {
    run = count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    const weekday = format(date, { weekday: "long" });
    byWeekday.set(weekday, (byWeekday.get(weekday) ?? 0) + count);
  }

  const busiest = days.reduce((best, day) => (day.count > best.count ? day : best));
  const [favourite] = [...byWeekday].reduce((best, entry) => (entry[1] > best[1] ? entry : best));

  return [
    `Longest coding streak: ${longest} days`,
    `Busiest day: ${busiest.count.toLocaleString("en-CA")} contributions on ${format(busiest.date, { month: "long", day: "numeric" })}`,
    `Most productive on ${favourite}s`,
    `Wrote code on ${days.filter((day) => day.count > 0).length} days in the last year`,
  ];
}
