import { normalizeHex } from './color';
import { defaultStyle } from './defaults';
import { linkDayDates } from './layout';
import { uid } from './id';
import { imageLink } from './image';
import { CUSTOM, PRESETS, THEME_COLOR_COUNT, nextThemeColor, themeLook } from './presets';
import { isValidDate, isValidTime } from './time';
import { SCHEMA_VERSION, type Category, type Day, type Room, type SavedTheme, type Schedule, type ScheduleEvent, type Style } from './types';

export const FILE_FORMAT = 'embed-sched';
export const BACKUP_FORMAT = 'embed-sched-backup';

export interface ScheduleFile {
  format: typeof FILE_FORMAT;
  version: number;
  exportedAt: string;
  schedule: Schedule;
}

export interface BackupFile {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  schedules: Schedule[];
}

export function exportSchedule(schedule: Schedule): string {
  const file: ScheduleFile = {
    format: FILE_FORMAT,
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    schedule,
  };
  return JSON.stringify(file, null, 2);
}

export function exportBackup(schedules: Schedule[]): string {
  const file: BackupFile = {
    format: BACKUP_FORMAT,
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    schedules,
  };
  return JSON.stringify(file, null, 2);
}

export class ImportError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : d);
const num = (v: unknown, d: number, min = -Infinity, max = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
const bool = (v: unknown, d: boolean): boolean => (typeof v === 'boolean' ? v : d);
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const time = (v: unknown, d: string): string => {
  const s = str(v);
  if (!isValidTime(s)) return d;
  const [h, m] = s.split(':');
  return `${h.padStart(2, '0')}:${m}`;
};

const themeSlot = (v: unknown): number | null =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < THEME_COLOR_COUNT ? v : null;

function normSavedTheme(v: unknown): SavedTheme | null {
  if (!isObj(v) || !isObj(v.look)) return null;
  const cats = isObj(v.categories) ? v.categories : {};
  return {
    base: str(v.base),
    look: themeLook(normStyle({ ...v.look, savedCustom: null })),
    categories: Object.fromEntries(
      Object.entries(cats).flatMap(([id, c]) =>
        isObj(c)
          ? [[id, {
              color: normalizeHex(str(c.color), '#888888'),
              textColor: c.textColor ? normalizeHex(str(c.textColor), '') : '',
              themeColor: themeSlot(c.themeColor),
            }]]
          : [],
      ),
    ),
  };
}

function normStyle(v: unknown): Style {
  const d = defaultStyle();
  if (!isObj(v)) return d;
  const c = isObj(v.colors) ? v.colors : {};
  const colors = { ...d.colors };
  for (const k of Object.keys(colors) as (keyof typeof colors)[]) {
    colors[k] = normalizeHex(str(c[k]), d.colors[k]);
  }
  const tb = isObj(v.toolbar) ? v.toolbar : {};
  // Presets that no longer exist live on as the custom theme.
  const wanted = str(v.preset, d.preset);
  const preset = PRESETS.some((p) => p.id === wanted) ? wanted : CUSTOM;
  return {
    preset,
    customBase: preset === CUSTOM ? str(v.customBase) : '',
    savedCustom: preset === CUSTOM ? null : normSavedTheme(v.savedCustom),
    colors,
    fontFamily: str(v.fontFamily, d.fontFamily) || d.fontFamily,
    headingFont: str(v.headingFont, d.headingFont) || d.headingFont,
    baseFontSize: num(v.baseFontSize, d.baseFontSize, 10, 24),
    radius: num(v.radius, d.radius, 0, 32),
    gap: num(v.gap, d.gap, 0, 24),
    rowMinHeight: num(v.rowMinHeight, d.rowMinHeight, 24, 240),
    roomMinWidth: num(v.roomMinWidth, d.roomMinWidth, 80, 480),
    maxWidth: num(v.maxWidth, d.maxWidth, 0, 4000),
    timeFormat: v.timeFormat === '24h' ? '24h' : '12h',
    timeColumnRight: bool(v.timeColumnRight, d.timeColumnRight),
    showEventTimes: bool(v.showEventTimes, d.showEventTimes),
    showUnselectable: bool(v.showUnselectable, d.showUnselectable),
    uppercaseHeaders: bool(v.uppercaseHeaders, d.uppercaseHeaders),
    transparentBackground: bool(v.transparentBackground, d.transparentBackground),
    defaultView: v.defaultView === 'list' ? 'list' : 'grid',
    mobileView: v.mobileView === 'grid' ? 'grid' : 'list',
    toolbar: {
      views: bool(tb.views, true),
      days: bool(tb.days, true),
      search: bool(tb.search, true),
      categoryFilter: bool(tb.categoryFilter, true),
      legend: bool(tb.legend, true),
      details: bool(tb.details, true),
      calendar: bool(tb.calendar, true),
    },
    fullScheduleLabel: str(v.fullScheduleLabel, d.fullScheduleLabel),
  };
}

/** Default category colours (and text colours) from before categories followed the theme, by slot. */
const OLD_DEFAULTS: [string, string][] = [
  ['#fbe3d6', ''],
  ['#b4a7d6', ''],
  ['#a8d08d', ''],
  ['#ea9999', ''],
  ['#ff2bd6', '#ffffff'],
  ['#ffe599', ''],
  ['#5a5c60', '#e6e7ea'],
];
const OLD_NEW_CATEGORY = '#5ecfee';

/** Older files have no `themeColor`: colours still at the old defaults follow the theme, others were hand-picked. */
function normThemeColors(raw: Obj[], categories: Category[]): void {
  raw.forEach((r, i) => {
    const c = categories[i];
    if ('themeColor' in r) {
      c.themeColor = themeSlot(r.themeColor);
    } else {
      const slot = OLD_DEFAULTS.findIndex(([color, text]) => c.color === color && c.textColor === text);
      if (slot >= 0) c.themeColor = slot;
    }
  });
  raw.forEach((r, i) => {
    const c = categories[i];
    if (!('themeColor' in r) && c.color === OLD_NEW_CATEGORY && !c.textColor) c.themeColor = nextThemeColor(categories);
  });
}

/** Validates and fills defaults for anything that looks like a schedule. */
export function normalizeSchedule(v: unknown): Schedule {
  if (!isObj(v)) throw new ImportError('Schedule must be an object.');
  if (!Array.isArray(v.days) || !Array.isArray(v.events)) {
    throw new ImportError('This does not look like a schedule (missing days or events).');
  }
  const rooms: Room[] = arr(v.rooms)
    .filter(isObj)
    .map((r) => ({ id: str(r.id) || uid('r_'), name: str(r.name, 'Room') }));
  const roomIds = new Set(rooms.map((r) => r.id));

  const rawCategories = arr(v.categories).filter(isObj);
  const categories: Category[] = rawCategories.map((c) => ({
    id: str(c.id) || uid('c_'),
    name: str(c.name, 'Category'),
    color: normalizeHex(str(c.color), '#888888'),
    textColor: c.textColor ? normalizeHex(str(c.textColor), '') : '',
    themeColor: null,
    showInFilter: bool(c.showInFilter, true),
  }));
  normThemeColors(rawCategories, categories);

  const days: Day[] = arr(v.days)
    .filter(isObj)
    .map((d) => ({
      id: str(d.id) || uid('d_'),
      name: str(d.name, 'Day'),
      subtitle: str(d.subtitle),
      notes: str(d.notes),
      roomIds: arr(d.roomIds).map((x) => str(x)).filter((x) => roomIds.has(x)),
      date: isValidDate(str(d.date)) ? str(d.date) : '',
      dayStart: time(d.dayStart, '06:00'),
    }));

  const events: ScheduleEvent[] = arr(v.events)
    .filter(isObj)
    .map((e) => ({
      id: str(e.id) || uid('e_'),
      dayId: str(e.dayId),
      roomIds: arr(e.roomIds).map((x) => str(x)).filter((x) => roomIds.has(x)),
      start: time(e.start, '09:00'),
      end: time(e.end, '10:00'),
      title: str(e.title),
      people: str(e.people),
      location: str(e.location),
      details: str(e.details),
      image: imageLink(str(e.image)),
      categoryId: str(e.categoryId),
      reminder: bool(e.reminder, false),
    }));

  const now = Date.now();
  return linkDayDates({
    schemaVersion: SCHEMA_VERSION,
    id: str(v.id) || uid('s_'),
    name: str(v.name) || str(v.title) || 'Imported schedule',
    title: str(v.title),
    footer: str(v.footer),
    linkDates: bool(v.linkDates, false),
    rooms,
    categories,
    days,
    events,
    style: normStyle(v.style),
    createdAt: num(v.createdAt, now),
    updatedAt: num(v.updatedAt, now),
  });
}

/** Parses a schedule file, a backup file, or a bare schedule object. */
export function parseImport(text: string): Schedule[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError('File is not valid JSON.');
  }
  if (isObj(data) && data.format === BACKUP_FORMAT) {
    return arr(data.schedules).map(normalizeSchedule);
  }
  if (isObj(data) && data.format === FILE_FORMAT) {
    return [normalizeSchedule(data.schedule)];
  }
  if (Array.isArray(data)) return data.map(normalizeSchedule);
  return [normalizeSchedule(data)];
}

/** Deep copy with fresh ids everywhere (for duplicating / importing as copy). */
export function cloneWithNewIds(s: Schedule, name?: string): Schedule {
  const map = new Map<string, string>();
  const re = (old: string, prefix: string) => {
    if (!map.has(old)) map.set(old, uid(prefix));
    return map.get(old)!;
  };
  const now = Date.now();
  const style = structuredClone(s.style);
  if (style.savedCustom) {
    style.savedCustom.categories = Object.fromEntries(
      Object.entries(style.savedCustom.categories).map(([id, c]) => [re(id, 'c_'), c]),
    );
  }
  return {
    ...structuredClone(s),
    id: uid('s_'),
    name: name ?? s.name,
    rooms: s.rooms.map((r) => ({ ...r, id: re(r.id, 'r_') })),
    categories: s.categories.map((c) => ({ ...c, id: re(c.id, 'c_') })),
    days: s.days.map((d) => ({ ...d, id: re(d.id, 'd_'), roomIds: d.roomIds.map((id) => re(id, 'r_')) })),
    events: s.events.map((e) => ({
      ...e,
      id: uid('e_'),
      dayId: re(e.dayId, 'd_'),
      categoryId: e.categoryId ? re(e.categoryId, 'c_') : '',
      roomIds: e.roomIds.map((id) => re(id, 'r_')),
    })),
    style,
    createdAt: now,
    updatedAt: now,
  };
}
