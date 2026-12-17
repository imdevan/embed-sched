import { addDays, eventRange, isValidDate } from './time';
import type { Day, Schedule, ScheduleEvent } from './types';

/** One event as a calendar entry. Times are "floating" (wall-clock at the venue, no time zone). */
export interface CalendarEntry {
  uid: string;
  title: string;
  /** YYYYMMDDTHHMMSS */
  start: string;
  end: string;
  location: string;
  description: string;
}

function stamp(date: string, minutes: number): string {
  const d = addDays(date, Math.floor(minutes / 1440)).replace(/-/g, '');
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${d}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
}

/**
 * Calendar entry for an event, or null when its day has no date.
 * Events after midnight (per the day's "day starts at") land on the next date.
 */
export function calendarEntry(s: Schedule, day: Day, ev: ScheduleEvent, rooms: string): CalendarEntry | null {
  if (!isValidDate(day.date)) return null;
  const [a, b] = eventRange(ev.start, ev.end, day.dayStart);
  const heading = s.title || s.name;
  return {
    uid: `${ev.id}-${day.date}@embed-sched`,
    title: ev.title,
    start: stamp(day.date, a),
    end: stamp(day.date, b),
    location: [rooms, ev.location].filter(Boolean).join(' · '),
    description: [ev.people, ev.details.trim(), heading].filter(Boolean).join('\n'),
  };
}

export function googleCalendarUrl(e: CalendarEntry): string {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${e.start}/${e.end}` });
  if (e.description) q.set('details', e.description);
  if (e.location) q.set('location', e.location);
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

function icsText(v: string): string {
  return v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Folds a content line at 75 octets (RFC 5545 §3.1) without splitting UTF-8 characters. */
function fold(line: string): string {
  const out: string[] = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (bytes + n > (out.length ? 74 : 75)) {
      out.push(cur);
      cur = '';
      bytes = 0;
    }
    cur += ch;
    bytes += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}

/** A single-event .ics file (CRLF line endings). `dtstamp` is ms since epoch. */
export function icsFile(e: CalendarEntry, dtstamp: number): string {
  const ts = new Date(dtstamp).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//embed-sched//Schedule//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${icsText(e.uid)}`,
    `DTSTAMP:${ts}`,
    `DTSTART:${e.start}`,
    `DTEND:${e.end}`,
    `SUMMARY:${icsText(e.title)}`,
    ...(e.location ? [`LOCATION:${icsText(e.location)}`] : []),
    ...(e.description ? [`DESCRIPTION:${icsText(e.description)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** A safe file name for the .ics download. */
export function icsFileName(title: string): string {
  const base = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'event'}.ics`;
}
