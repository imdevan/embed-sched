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
