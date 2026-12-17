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
    expect(L.rooms.map((r) => r.name)).toEqual(['Grand Ballroom', 'Evergreen AB', 'Evergreen EF']);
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
    const ev = copy.events.find((e) => e.title === 'Workshop 2')!;
    copy.events.push({ ...ev, id: 'x', title: 'Clash' });
    expect(scheduleWarnings(copy).some((w) => w.includes('Clash'))).toBe(true);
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
