import type { TimeFormat } from './types';

const TIME_RE = /^(\d{1,2}):(\d{2})$/;

export function isValidTime(t: string): boolean {
  const m = TIME_RE.exec(t);
  if (!m) return false;
  return Number(m[1]) < 24 && Number(m[2]) < 60;
}

/** "HH:MM" → minutes after midnight. Invalid → NaN. */
export function parseTime(t: string): number {
  const m = TIME_RE.exec(t);
  if (!m) return NaN;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return NaN;
  return h * 60 + min;
}

export function toTimeString(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/**
 * Event start/end in "schedule minutes" for a day: times before `dayStart`
 * count as the following night (+1440) and an end at/before the start wraps.
 */
export function eventRange(start: string, end: string, dayStart = '06:00'): [number, number] {
  const ds = parseTime(dayStart);
  const cutoff = Number.isNaN(ds) ? 360 : ds;
  let s = parseTime(start);
  let e = parseTime(end);
  if (Number.isNaN(s)) s = 0;
  if (Number.isNaN(e)) e = s + 60;
  if (s < cutoff) s += 1440;
  if (e < cutoff) e += 1440;
  while (e <= s) e += 1440;
  return [s, e];
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseDate(d: string): Date | null {
  const m = DATE_RE.exec(d);
  if (!m) return null;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return dt.getUTCMonth() === Number(m[2]) - 1 && dt.getUTCDate() === Number(m[3]) ? dt : null;
}

/** A real calendar date in YYYY-MM-DD form. */
export function isValidDate(d: string): boolean {
  return parseDate(d) !== null;
}

/** YYYY-MM-DD plus a number of days. Invalid → ''. */
export function addDays(d: string, n: number): string {
  const dt = parseDate(d);
  if (!dt) return '';
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().slice(0, 10);
}

/** "Friday, Apr 3, 2026" (or without the weekday). Locale-independent so embeds render the same everywhere. */
export function formatDate(d: string, opts: { weekday?: boolean } = {}): string {
  const dt = parseDate(d);
  if (!dt) return '';
  const md = `${MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
  return opts.weekday ? `${WEEKDAYS[dt.getUTCDay()]}, ${md}` : md;
}

export function formatTime(minutes: number, fmt: TimeFormat): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  if (fmt === '24h') return `${String(h).padStart(2, '0')}:${mm}`;
  const suffix = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mm} ${suffix}`;
}

/** "3:00 – 4:30 PM" style range, dropping the first suffix when both share it. */
export function formatRange(start: number, end: number, fmt: TimeFormat): string {
  const a = formatTime(start, fmt);
  const b = formatTime(end, fmt);
  if (fmt === '12h') {
    const sa = a.slice(-2);
    const sb = b.slice(-2);
    if (sa === sb) return `${a.slice(0, -3)} – ${b}`;
  }
  return `${a} – ${b}`;
}
