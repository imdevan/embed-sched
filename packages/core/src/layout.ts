import { addDays, eventRange, isValidDate } from './time';
import type { Category, Day, Room, Schedule, ScheduleEvent } from './types';

export interface Placement {
  event: ScheduleEvent;
  start: number;
  end: number;
  /** 0-based row index of the first time slot, inclusive. */
  rowStart: number;
  /** 0-based row index after the last slot (exclusive). */
  rowEnd: number;
  /** 0-based room column index, inclusive. */
  colStart: number;
  /** exclusive */
  colEnd: number;
}

export interface DayLayout {
  day: Day;
  rooms: Room[];
  /** Sorted unique time boundaries; row i spans boundaries[i]..boundaries[i+1]. */
  boundaries: number[];
  placements: Placement[];
  /** [row][col] true when a cell is covered by an event. */
  occupied: boolean[][];
  warnings: string[];
}

export function dayRooms(schedule: Schedule, day: Day): Room[] {
  const set = new Set(day.roomIds);
  const rooms = schedule.rooms.filter((r) => set.has(r.id));
  return rooms.length ? rooms : schedule.rooms.slice(0, 1);
}

export function eventsForDay(schedule: Schedule, day: Day): ScheduleEvent[] {
  return schedule.events
    .filter((e) => e.dayId === day.id)
    .sort((a, b) => {
      const [as] = eventRange(a.start, a.end, day.dayStart);
      const [bs] = eventRange(b.start, b.end, day.dayStart);
      return as - bs || a.title.localeCompare(b.title);
    });
}

/** Column span of an event within the day's rooms, or null if none of its rooms is shown. */
export function eventColumns(ev: ScheduleEvent, rooms: Room[]): [number, number] | null {
  if (!ev.roomIds.length) return [0, rooms.length];
  const idx = ev.roomIds.map((id) => rooms.findIndex((r) => r.id === id)).filter((i) => i >= 0);
  if (!idx.length) return null;
  return [Math.min(...idx), Math.max(...idx) + 1];
}

export function computeDayLayout(schedule: Schedule, day: Day): DayLayout {
  const rooms = dayRooms(schedule, day);
  const events = eventsForDay(schedule, day);
  const warnings: string[] = [];
  const ranged: { ev: ScheduleEvent; s: number; e: number; cols: [number, number] }[] = [];

  for (const ev of events) {
    const cols = eventColumns(ev, rooms);
    if (!cols) {
      warnings.push(`"${ev.title}" is in a room not shown on ${day.name}.`);
      continue;
    }
    const [s, e] = eventRange(ev.start, ev.end, day.dayStart);
    ranged.push({ ev, s, e, cols });
  }

  const bset = new Set<number>();
  for (const r of ranged) {
    bset.add(r.s);
    bset.add(r.e);
  }
  const boundaries = [...bset].sort((a, b) => a - b);
  const rowOf = new Map(boundaries.map((b, i) => [b, i]));
  const rows = Math.max(0, boundaries.length - 1);
  const occupied: boolean[][] = Array.from({ length: rows }, () => new Array(rooms.length).fill(false));
  const owner: (ScheduleEvent | null)[][] = Array.from({ length: rows }, () => new Array(rooms.length).fill(null));

  const placements: Placement[] = [];
  for (const r of ranged) {
    const rowStart = rowOf.get(r.s)!;
    const rowEnd = rowOf.get(r.e)!;
    for (let row = rowStart; row < rowEnd; row++) {
      for (let c = r.cols[0]; c < r.cols[1]; c++) {
        const prev = owner[row][c];
        // Reminders sit alongside other events by design, so they never count as a conflict.
        if (prev && prev !== r.ev && !prev.reminder && !r.ev.reminder) {
          const msg = `"${prev.title}" overlaps "${r.ev.title}" in ${rooms[c].name} on ${day.name}.`;
          if (!warnings.includes(msg)) warnings.push(msg);
        }
        if (!r.ev.reminder || !owner[row][c]) owner[row][c] = r.ev;
        occupied[row][c] = true;
      }
    }
    placements.push({ event: r.ev, start: r.s, end: r.e, rowStart, rowEnd, colStart: r.cols[0], colEnd: r.cols[1] });
  }

  return { day, rooms, boundaries, placements, occupied, warnings };
}

/**
 * With `linkDates` on, re-dates every day from `start` (default: the first day's date),
 * one calendar day apart. Mutates and returns the schedule.
 */
export function linkDayDates(schedule: Schedule, start = schedule.days[0]?.date ?? ''): Schedule {
  if (!schedule.linkDates || !isValidDate(start)) return schedule;
  schedule.days.forEach((d, i) => (d.date = addDays(start, i)));
  return schedule;
}

export function scheduleWarnings(schedule: Schedule): string[] {
  const out: string[] = [];
  for (const day of schedule.days) out.push(...computeDayLayout(schedule, day).warnings);
  const dayIds = new Set(schedule.days.map((d) => d.id));
  const orphans = schedule.events.filter((e) => !dayIds.has(e.dayId)).length;
  if (orphans) out.push(`${orphans} event(s) belong to a deleted day and are hidden.`);
  return out;
}

export function categoryById(schedule: Schedule, id: string): Category | undefined {
  return schedule.categories.find((c) => c.id === id);
}
