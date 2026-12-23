import { describe, expect, it } from 'vitest';
import {
  autoTextColor,
  cloneWithNewIds,
  computeDayLayout,
  sampleSchedule,
  eventRange,
  exportBackup,
  exportSchedule,
  formatRange,
  formatTime,
  parseImport,
  scheduleWarnings,
  ImportError,
  formatDate,
  isValidDate,
  normalizeSchedule,
  linkDayDates,
  addDays,
  calendarEntry,
  googleCalendarUrl,
  icsFile,
  icsFileName,
  imageLink,
  PRESETS,
  THEME_COLOR_COUNT,
  activePreset,
  applyPreset,
  contrastRatio,
  followTheme,
  markCustom,
  nextThemeColor,
  restoreCustom,
} from '../src';

describe('time', () => {
  it('wraps events that cross midnight', () => {
    expect(eventRange('21:00', '03:30')).toEqual([1260, 1650]);
  });
  it('treats times before dayStart as the following night', () => {
    expect(eventRange('00:00', '06:30', '07:00')).toEqual([1440, 1830]);
  });
  it('formats 12h and 24h', () => {
    expect(formatTime(0, '12h')).toBe('12:00 AM');
    expect(formatTime(13 * 60 + 5, '12h')).toBe('1:05 PM');
    expect(formatTime(1440 + 90, '24h')).toBe('01:30');
    expect(formatRange(600, 660, '12h')).toBe('10:00 – 11:00 AM');
    expect(formatRange(690, 780, '12h')).toBe('11:30 AM – 1:00 PM');
  });
});

describe('colour', () => {
  it('picks readable text', () => {
    expect(autoTextColor('#ffffff')).toBe('#111418');
    expect(autoTextColor('#111111')).toBe('#ffffff');
  });
});

describe('layout', () => {
  const s = sampleSchedule();
  it('lays out the sample schedule without overlaps', () => {
    expect(scheduleWarnings(s)).toEqual([]);
  });
  it('spans multi-room events across columns and rows', () => {
    const sat = s.days.find((d) => d.name === 'Saturday')!;
    const L = computeDayLayout(s, sat);
    expect(L.rooms.map((r) => r.name)).toEqual(['Starlight Ballroom', 'Willow Room', 'Cedar Room']);
    const comps = L.placements.find((p) => p.event.title === 'Novice & Newcomer J&J')!;
    expect(comps.colStart).toBe(0);
    expect(comps.colEnd).toBe(1);
    expect(comps.rowEnd - comps.rowStart).toBeGreaterThan(2);
    const camp = L.placements.find((p) => p.event.title === 'Beginner Boot Camp')!;
    expect([camp.colStart, camp.colEnd]).toEqual([1, 3]);
    // late-night social dancing sorts last
    expect(L.placements.at(-1)!.start).toBeGreaterThanOrEqual(1440);
  });
  it('reports overlaps', () => {
    const copy = structuredClone(s);
    const ev = copy.events.find((e) => e.title === 'Anchors Aweigh')!;
    copy.events.push({ ...ev, id: 'x', title: 'Clash' });
    expect(scheduleWarnings(copy).some((w) => w.includes('Clash'))).toBe(true);
  });
});

describe('reminders', () => {
  const s = sampleSchedule();
  it('marks the sample notes, floor trials and floor cleanup as reminders', () => {
    const rem = s.events.filter((e) => e.reminder).map((e) => e.title);
    expect(rem).toEqual(
      expect.arrayContaining([
        'Reminder',
        'Please Note for WSDC Leveled Workshops',
        'Floor Trials',
        'Ballroom Closed for Floor Trials',
        'Ballroom Closed for Dinner Break/Cleaning',
      ]),
    );
    expect(s.events.find((e) => e.title === 'Opening Workshop')!.reminder).toBe(false);
  });
  it('never reports a reminder as an overlap', () => {
    const copy = structuredClone(s);
    const ev = copy.events.find((e) => e.title === 'Anchors Aweigh')!;
    copy.events.push({ ...ev, id: 'r1', title: 'Heads up', reminder: true });
    expect(scheduleWarnings(copy)).toEqual([]);
    // a reminder between two clashing events doesn't hide the real clash
    copy.events.push({ ...ev, id: 'x1', title: 'Clash' });
    expect(scheduleWarnings(copy).some((w) => w.includes('Clash') && w.includes('Anchors Aweigh'))).toBe(true);
  });
  it('defaults to false on import and keeps true', () => {
    const [a] = parseImport(JSON.stringify({ days: [{ id: 'd' }], events: [{ dayId: 'd' }, { dayId: 'd', reminder: true }] }));
    expect(a.events.map((e) => e.reminder)).toEqual([false, true]);
  });
});

describe('import / export', () => {
  const s = sampleSchedule();
  it('round-trips a schedule file', () => {
    const [back] = parseImport(exportSchedule(s));
    expect(back).toEqual(s);
  });
  it('reads backups', () => {
    expect(parseImport(exportBackup([s, s]))).toHaveLength(2);
  });
  it('fills defaults for partial data and drops unknown room refs', () => {
    const [x] = parseImport(
      JSON.stringify({ days: [{ id: 'd', name: 'Mon', roomIds: ['nope'] }], events: [{ dayId: 'd', title: 'Hi', start: '9:00' }] }),
    );
    expect(x.days[0].roomIds).toEqual([]);
    expect(x.events[0].start).toBe('09:00');
    expect(x.style.colors.background).toMatch(/^#/);
  });
  it('rejects garbage', () => {
    expect(() => parseImport('nope')).toThrow(ImportError);
    expect(() => parseImport('{"a":1}')).toThrow(ImportError);
  });
  it('clones with fresh ids while keeping references intact', () => {
    const c = cloneWithNewIds(s);
    expect(c.id).not.toBe(s.id);
    expect(scheduleWarnings(c)).toEqual([]);
    const ids = new Set(c.days.map((d) => d.id));
    expect(c.events.every((e) => ids.has(e.dayId))).toBe(true);
  });
});

describe('dates', () => {
  it('validates and formats day dates', () => {
    expect(isValidDate('2026-04-03')).toBe(true);
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('')).toBe(false);
    expect(formatDate('2026-04-03')).toBe('Apr 3, 2026');
    expect(formatDate('2026-04-03', { weekday: true })).toBe('Friday, Apr 3, 2026');
    expect(formatDate('nope')).toBe('');
  });

  it('keeps valid dates on import and drops invalid ones', () => {
    const s = sampleSchedule();
    s.days[0].date = '2026-13-01';
    const back = normalizeSchedule(JSON.parse(JSON.stringify(s)));
    expect(back.days[0].date).toBe('');
    expect(back.days[1].date).toBe(s.days[1].date);
  });
});

describe('linked dates', () => {
  it('dates days consecutively from the start, across month ends', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    const s = sampleSchedule();
    s.days[0].date = '2026-12-31';
    linkDayDates(s);
    expect(s.days.map((d) => d.date)).toEqual(['2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  });

  it('leaves dates alone when unlinked or without a start date', () => {
    const s = sampleSchedule();
    s.linkDates = false;
    s.days[0].date = '2030-01-01';
    expect(linkDayDates(s).days[1].date).toBe('2026-04-03');
    s.linkDates = true;
    s.days[0].date = '';
    expect(linkDayDates(s).days[1].date).toBe('2026-04-03');
  });

  it('re-links on import', () => {
    const s = sampleSchedule();
    s.days[2].date = '1999-01-01';
    expect(normalizeSchedule(JSON.parse(JSON.stringify(s))).days[2].date).toBe('2026-04-04');
  });
});

describe('calendar', () => {
  const s = sampleSchedule();
  const day = { ...s.days[1], date: '2026-04-03', dayStart: '07:00' };
  const ev = { ...s.events[0], start: '23:00', end: '01:30', title: 'Late, late; show', people: 'DJ A', details: 'Bring water', location: '' };

  it('returns null without a date', () => {
    expect(calendarEntry(s, { ...day, date: '' }, ev, 'Hall')).toBeNull();
  });

  it('rolls times after midnight onto the next date', () => {
    const e = calendarEntry(s, day, ev, 'Hall')!;
    expect(e.start).toBe('20260403T230000');
    expect(e.end).toBe('20260404T013000');
    const early = calendarEntry(s, day, { ...ev, start: '01:00', end: '02:00' }, 'Hall')!;
    expect(early.start).toBe('20260404T010000');
  });

  it('builds a Google Calendar link', () => {
    const url = new URL(googleCalendarUrl(calendarEntry(s, day, ev, 'Hall')!));
    expect(url.hostname).toBe('calendar.google.com');
    expect(url.searchParams.get('dates')).toBe('20260403T230000/20260404T013000');
    expect(url.searchParams.get('text')).toBe('Late, late; show');
    expect(url.searchParams.get('location')).toBe('Hall');
  });

  it('builds a valid, escaped, folded .ics file', () => {
    const e = calendarEntry(s, day, { ...ev, details: 'x'.repeat(200) }, 'Hall')!;
    const ics = icsFile(e, Date.UTC(2026, 0, 2, 3, 4, 5));
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics).toContain('SUMMARY:Late\\, late\\; show\r\n');
    expect(ics).toContain('DTSTAMP:20260102T030405Z');
    expect(ics).toContain('DTSTART:20260403T230000');
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(icsFileName('WCS: Level 2!')).toBe('WCS-Level-2.ics');
  });
});

describe('themes', () => {
  const preset = (id: string) => PRESETS.find((p) => p.id === id)!;

  it.each(PRESETS.map((p) => [p.name, p] as const))('%s is complete and readable', (_, p) => {
    const c = p.colors;
    expect(p.categories).toHaveLength(THEME_COLOR_COUNT);
    expect(new Set(p.categories).size).toBe(THEME_COLOR_COUNT);
    for (const [fg, bg, min] of [
      [c.text, c.background, 4.5],
      [c.text, c.surface, 4.5],
      [c.mutedText, c.background, 4.5],
      [c.timeText, c.timeBg, 4.5],
      [c.headerText, c.headerBg, 3],
      [c.accentText, c.accent, 3],
      [c.dayTitle, c.background, 3],
      ...[...p.categories, c.defaultEvent].map((x) => [autoTextColor(x), x, 4.5] as const),
    ] as const) {
      expect(contrastRatio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(min);
    }
  });

  it('recolours categories on a theme switch, except hand-picked ones', () => {
    const s = sampleSchedule();
    Object.assign(s.categories[1], { color: '#123456', textColor: '#fedcba', themeColor: null });
    s.categories.reverse(); // slots, not positions, decide the colour
    applyPreset(s, preset('dracula'));
    expect(s.style.colors).toEqual(preset('dracula').colors);
    for (const c of s.categories) {
      if (c.themeColor === null) expect(c).toMatchObject({ color: '#123456', textColor: '#fedcba' });
      else expect(c.color).toBe(preset('dracula').categories[c.themeColor]);
    }
  });

  it('keeps using the palette of the theme a custom one started from', () => {
    const s = sampleSchedule();
    applyPreset(s, preset('gruvbox'));
    s.style.preset = 'custom';
    expect(activePreset(s).id).toBe('gruvbox');
    s.categories[0].themeColor = null;
    s.categories[0].color = '#123456';
    followTheme(s, s.categories[0]);
    expect(s.categories[0]).toMatchObject({ themeColor: 0, color: preset('gruvbox').categories[0] });
  });

  it('hands out unused theme colours first', () => {
    expect(nextThemeColor([{ themeColor: 0 }, { themeColor: 2 }, { themeColor: null }])).toBe(1);
  });

  it('works out theme colours for older files without changing how they look', () => {
    const load = (categories: object[]) => normalizeSchedule({ days: [], events: [], categories }).categories;
    const old = load([
      { color: '#5ecfee' },
      { color: '#fbe3d6' },
      { color: '#ff2bd6', textColor: '#ffffff' },
      { color: '#ff2bd6', textColor: '#000000' },
      { color: '#abcdef' },
    ]);
    expect(old.map((c) => c.themeColor)).toEqual([1, 0, 4, null, null]);
    expect(old.map((c) => c.color)).toEqual(['#5ecfee', '#fbe3d6', '#ff2bd6', '#ff2bd6', '#abcdef']);
    expect(load([{ color: '#fbe3d6', themeColor: null }, { themeColor: 3 }, { themeColor: 99 }]).map((c) => c.themeColor)).toEqual([null, 3, null]);
  });
});

describe('custom theme', () => {
  const preset = (id: string) => PRESETS.find((p) => p.id === id)!;
  const edited = () => {
    const s = sampleSchedule();
    applyPreset(s, preset('gruvbox'));
    markCustom(s);
    s.style.colors.border = '#010203';
    s.style.fontFamily = 'Georgia';
    s.style.gap = 11;
    Object.assign(s.categories[1], { color: '#123456', themeColor: null });
    return s;
  };

  it('comes back exactly as it was left, across several themes and a save', () => {
    const s = edited();
    const before = structuredClone(s);
    applyPreset(s, preset('dracula'));
    applyPreset(s, preset('boho'));
    expect(s.style.colors).toEqual(preset('boho').colors);
    s.categories.forEach((c) => followTheme(s, c));
    const loaded = parseImport(exportSchedule(s))[0];
    restoreCustom(loaded);
    expect(loaded.style).toEqual(before.style);
    expect(loaded.categories).toEqual(before.categories);
  });

  it('survives cloning, and colours categories added in the meantime', () => {
    const s = edited();
    applyPreset(s, preset('dracula'));
    s.categories.push({ ...s.categories[0], id: 'new', themeColor: 7, color: preset('dracula').categories[7] });
    const copy = cloneWithNewIds(s);
    restoreCustom(copy);
    expect(copy.categories[1].color).toBe('#123456');
    expect(copy.categories.at(-1)!.color).toBe(preset('gruvbox').categories[7]);
  });

  it('is replaced when another theme is edited', () => {
    const s = edited();
    applyPreset(s, preset('dracula'));
    markCustom(s);
    expect(s.style).toMatchObject({ preset: 'custom', customBase: 'dracula', savedCustom: null });
  });

  it('keeps the look of presets that no longer exist', () => {
    const s = normalizeSchedule({ days: [], events: [], style: { preset: 'neon-night', colors: { background: '#2b2d30' } } });
    expect(s.style.preset).toBe('custom');
    applyPreset(s, preset('boho'));
    restoreCustom(s);
    expect(s.style.colors.background).toBe('#2b2d30');
  });
});

describe('event images', () => {
  it('accepts only http(s) links', () => {
    expect(imageLink(' https://example.com/a b.png ')).toBe('https://example.com/a%20b.png');
    for (const bad of ['', 'a.png', 'https://', 'data:image/png;base64,AA', 'blob:https://x.com/1', 'file:///a.png']) {
      expect(imageLink(bad)).toBe('');
    }
  });

  it('keeps links on import, drops file data, and defaults to none', () => {
    const s = sampleSchedule();
    const load = (image?: string) => normalizeSchedule({ ...s, events: [{ ...s.events[0], image }] }).events[0].image;
    expect(load('https://example.com/a.png')).toBe('https://example.com/a.png');
    expect(load('data:image/png;base64,AA')).toBe('');
    expect(load(undefined)).toBe('');
  });
});
