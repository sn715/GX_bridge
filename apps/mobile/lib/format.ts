// Dates in the frames are lowercase and short: "sep 28", "sep 28 2026", "sun sep 28 2026", "september 2026".

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const parseDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const toDateString = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

const short = (date: Date) => `${MONTHS[date.getMonth()].slice(0, 3)} ${date.getDate()}`;

// "sep 28"
export const formatShort = (date: string) => short(parseDate(date));

// "sep 28 2026"
export const formatWithYear = (date: string) => `${formatShort(date)} ${date.slice(0, 4)}`;

// "thu nov 20"
export const formatWeekday = (date: string) => {
  const parsed = parseDate(date);
  return `${DAYS[parsed.getDay()]} ${short(parsed)}`;
};

// "sun sep 28 2026"
export const formatLong = (date: string) => `${formatWeekday(date)} ${date.slice(0, 4)}`;

// "28 sep 2026", the edit form's style
export const formatDayFirst = (date: string) => {
  const parsed = parseDate(date);
  return `${parsed.getDate()} ${MONTHS[parsed.getMonth()].slice(0, 3)} ${parsed.getFullYear()}`;
};

// "september 2026"
export const formatMonth = (date: string) => {
  const parsed = parseDate(date);
  return `${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}`;
};

export const monthLetter = (index: number) => MONTHS[index][0];
export const monthName = (index: number) => MONTHS[index];

export const formatSeconds = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

export const plural = (count: number, word: string, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;

const NUMBER_WORDS = ["zero", "once", "twice", "three times", "four times", "five times", "six times", "seven times", "eight times", "nine times", "ten times"];
// "four times", the artist and venue pages' style
export const timesInWords = (count: number) => NUMBER_WORDS[count] ?? `${count} times`;
