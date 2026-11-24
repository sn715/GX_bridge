import { ARTISTS, Entry, POSTS, SHOWS, TODAY, VENUES } from "./data";
import { parseDate, toDateString } from "./format";

// Search across artists, venues, shows and other people's posts. One field, no mode: the query decides.

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// "feb 14", "sep 28 2026", "9/14" → a date. Without a year, the next one from today.
export function parseQueryDate(query: string): string | null {
  const text = query.trim().toLowerCase();
  let month = -1;
  let day = 0;
  let year: number | null = null;
  const named = text.match(/^([a-z]+)\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?$/);
  const numeric = text.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
  if (named) {
    month = MONTHS.indexOf(named[1].slice(0, 3));
    day = Number(named[2]);
    year = named[3] ? Number(named[3]) : null;
  } else if (numeric) {
    month = Number(numeric[1]) - 1;
    day = Number(numeric[2]);
    year = numeric[3] ? Number(numeric[3].length === 2 ? `20${numeric[3]}` : numeric[3]) : null;
  }
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  if (year) return toDateString(new Date(year, month, day));
  const today = parseDate(TODAY);
  const thisYear = new Date(today.getFullYear(), month, day);
  // Dates searched without a year look forward, except when a logged show matches this year (handled by the caller).
  return toDateString(thisYear < today ? new Date(today.getFullYear() + 1, month, day) : thisYear);
}

const has = (text: string, query: string) => text.toLowerCase().includes(query.trim().toLowerCase());

export function search(query: string, entries: Entry[]) {
  const q = query.trim().toLowerCase();
  const date = parseQueryDate(q);
  const artists = q ? ARTISTS.filter((artist) => has(artist, q)) : [];
  const venues = q ? VENUES.filter((venue) => has(venue.name, q)) : [];
  const upcoming = q ? SHOWS.filter((show) => has(show.artist, q) || has(show.venue, q) || show.date === date) : [];
  const past = q ? entries.filter((entry) => has(entry.artist, q) || has(entry.venue, q) || entry.date.slice(5) === date?.slice(5)) : [];
  const posts = q ? POSTS.filter((post) => has(post.artist, q) || has(post.venue, q)) : [];
  return { query: q, date, artists, venues, upcoming, past, posts, total: artists.length + venues.length + upcoming.length + past.length + posts.length };
}

export type SearchResults = ReturnType<typeof search>;
