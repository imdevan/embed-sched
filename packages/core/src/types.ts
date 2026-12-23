export const SCHEMA_VERSION = 1;

export interface Room {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  /** Background colour of events in this category (hex). */
  color: string;
  /** Text colour; empty = automatic contrast. */
  textColor: string;
  /** Slot in the theme's category colours, so the colour changes with the theme. null = hand-picked. */
  themeColor: number | null;
  /** Show in the legend / category filter of the embed. */
  showInFilter: boolean;
}

export interface Day {
  id: string;
  name: string;
  /** Shown next to the day name, e.g. "GLOW TIME". */
  subtitle: string;
  /** Free text notes shown under the day heading (one per line). */
  notes: string;
  /** Rooms shown as columns for this day (ordered by schedule room order). */
  roomIds: string[];
  /** Calendar date of the day, YYYY-MM-DD; empty = not set. */
  date: string;
  /** Times earlier than this (HH:MM) belong to the following night, e.g. 01:00 after a late party. */
  dayStart: string;
}

export interface ScheduleEvent {
  id: string;
  dayId: string;
  /** Rooms the event occupies. Empty = every room of the day. Rendered as one span from first to last. */
  roomIds: string[];
  /** HH:MM, 24h. */
  start: string;
  /** HH:MM, 24h. May be earlier than start when crossing midnight. */
  end: string;
  title: string;
  /** Instructors / hosts / DJ, shown under the title. */
  people: string;
  /** Location note, shown with a pin. */
  location: string;
  /** Extra lines (one per line). */
  details: string;
  /** Link (http/https) to an image shown in the details popup; empty = none. Never file data. */
  image: string;
  categoryId: string;
  /** A reminder / note block: never reported as an overlap, not listed under "At the same time", and has no details popup. */
  reminder: boolean;
}

export type ViewMode = 'grid' | 'list';
export type TimeFormat = '12h' | '24h';

export interface StyleColors {
  background: string;
  surface: string;
  emptyCell: string;
  text: string;
  mutedText: string;
  border: string;
  headerBg: string;
  headerText: string;
  timeBg: string;
  timeText: string;
  dayTitle: string;
  accent: string;
  accentText: string;
  defaultEvent: string;
}

/** The style settings that make up a custom theme. */
export const THEME_KEYS = [
  'colors',
  'transparentBackground',
  'fontFamily',
  'headingFont',
  'baseFontSize',
  'uppercaseHeaders',
  'radius',
  'gap',
  'rowMinHeight',
  'roomMinWidth',
] as const;

/** A custom theme put aside while another theme is in use. */
export interface SavedTheme {
  /** Preset it started from. */
  base: string;
  look: Pick<Style, (typeof THEME_KEYS)[number]>;
  /** Category colours by category id. */
  categories: Record<string, Pick<Category, 'color' | 'textColor' | 'themeColor'>>;
}

export interface Style {
  /** Preset id, or 'custom' once edited. */
  preset: string;
  /** While on a custom theme: the preset it started from. Otherwise empty. */
  customBase: string;
  /** The custom theme to come back to, while a preset is in use. */
  savedCustom: SavedTheme | null;
  colors: StyleColors;
  fontFamily: string;
  headingFont: string;
  baseFontSize: number;
  radius: number;
  gap: number;
  rowMinHeight: number;
  roomMinWidth: number;
  maxWidth: number;
  timeFormat: TimeFormat;
  timeColumnRight: boolean;
  showEventTimes: boolean;
  /** List categories that are not filters (`showInFilter` off) in the legend. */
  showUnselectable: boolean;
  uppercaseHeaders: boolean;
  transparentBackground: boolean;
  defaultView: ViewMode;
  mobileView: ViewMode;
  toolbar: {
    views: boolean;
    days: boolean;
    search: boolean;
    categoryFilter: boolean;
    legend: boolean;
    /** Clicking an event opens a details dialog (with what runs at the same time). */
    details: boolean;
    /** "Add to Google Calendar" / ".ics" buttons in the details dialog (for days with a date). */
    calendar: boolean;
  };
  fullScheduleLabel: string;
}

export interface Schedule {
  schemaVersion: number;
  id: string;
  /** Internal name in the library. */
  name: string;
  /** Heading shown above the embed (optional). */
  title: string;
  /** Text shown at the bottom of the embed. */
  footer: string;
  /** Days fall on consecutive dates, counted from the first day's date. */
  linkDates: boolean;
  rooms: Room[];
  categories: Category[];
  days: Day[];
  events: ScheduleEvent[];
  style: Style;
  createdAt: number;
  updatedAt: number;
}
