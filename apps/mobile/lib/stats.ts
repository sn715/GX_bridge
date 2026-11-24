import { Entry } from "./data";

// Numbers for the profile stat strip and 7.4 stats. Reported plainly: counts, no streaks or badges.

const count = <T,>(items: T[]) => {
  const counts = new Map<T, number>();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
};

export function profileStats(entries: Entry[], year: string) {
  const thisYear = entries.filter((entry) => entry.date.startsWith(year));
  const [top] = count(thisYear.map((entry) => entry.artist));
  return {
    thisYear: thisYear.length,
    allTime: entries.length,
    venues: new Set(entries.map((entry) => entry.venue)).size,
    artists: new Set(entries.map((entry) => entry.artist)).size,
    mostSeen: top ? { artist: top[0], count: top[1] } : null,
  };
}

export function yearStats(entries: Entry[], year: string | null) {
  const shows = year ? entries.filter((entry) => entry.date.startsWith(year)) : entries;
  const perMonth = Array.from({ length: 12 }, (_, month) => shows.filter((entry) => Number(entry.date.slice(5, 7)) === month + 1).length);
  const first = [...shows].sort((a, b) => a.date.localeCompare(b.date))[0];
  const busiest = perMonth.indexOf(Math.max(...perMonth));
  return {
    shows: shows.length,
    venues: new Set(shows.map((entry) => entry.venue)).size,
    artists: new Set(shows.map((entry) => entry.artist)).size,
    cities: new Set(shows.map((entry) => entry.city)).size,
    perMonth,
    topArtists: count(shows.map((entry) => entry.artist)).slice(0, 5),
    topVenues: count(shows.map((entry) => entry.venue)).slice(0, 5),
    topCities: count(shows.map((entry) => entry.city)).slice(0, 5),
    first,
    busiest: { month: busiest, count: perMonth[busiest] ?? 0 },
  };
}
