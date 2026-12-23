import { uid } from './id';
import { PRESETS } from './presets';
import { SCHEMA_VERSION, type Category, type Day, type Room, type Schedule, type ScheduleEvent, type Style } from './types';

export function defaultStyle(): Style {
  const p = PRESETS[0];
  return {
    preset: p.id,
    customBase: '',
    savedCustom: null,
    colors: { ...p.colors },
    fontFamily: 'inherit',
    headingFont: 'inherit',
    baseFontSize: 15,
    radius: p.radius,
    gap: p.gap,
    rowMinHeight: 64,
    roomMinWidth: 170,
    maxWidth: 0,
    timeFormat: '12h',
    timeColumnRight: false,
    showEventTimes: false,
    showUnselectable: true,
    uppercaseHeaders: true,
    transparentBackground: false,
    defaultView: 'grid',
    mobileView: 'list',
    toolbar: { views: true, days: true, search: true, categoryFilter: true, legend: true, details: true, calendar: true },
    fullScheduleLabel: 'Full Schedule',
  };
}

export function newRoom(name = 'New room'): Room {
  return { id: uid('r_'), name };
}

export function newCategory(partial: Partial<Category> = {}): Category {
  return {
    id: uid('c_'),
    name: 'New category',
    color: PRESETS[0].categories[0],
    textColor: '',
    themeColor: 0,
    showInFilter: true,
    ...partial,
  };
}

export function newDay(partial: Partial<Day> = {}): Day {
  return {
    id: uid('d_'),
    name: 'New day',
    subtitle: '',
    notes: '',
    roomIds: [],
    date: '',
    dayStart: '06:00',
    ...partial,
  };
}

export function newEvent(partial: Partial<ScheduleEvent> = {}): ScheduleEvent {
  return {
    id: uid('e_'),
    dayId: '',
    roomIds: [],
    start: '10:00',
    end: '11:00',
    title: 'New event',
    people: '',
    location: '',
    details: '',
    image: '',
    categoryId: '',
    reminder: false,
    ...partial,
  };
}

export function blankSchedule(name = 'Untitled schedule'): Schedule {
  const room = newRoom('Main room');
  const day = newDay({ name: 'Day 1', roomIds: [room.id] });
  const cat = newCategory({ name: 'Workshops' });
  const now = Date.now();
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid('s_'),
    name,
    title: '',
    footer: '',
    linkDates: false,
    rooms: [room],
    categories: [cat],
    days: [day],
    events: [
      newEvent({ dayId: day.id, title: 'Welcome', start: '10:00', end: '11:00', categoryId: cat.id }),
    ],
    style: defaultStyle(),
    createdAt: now,
    updatedAt: now,
  };
}
