import {
  computeDayLayout,
  eventsForDay,
  eventColumns,
  dayRooms,
  eventRange,
  formatRange,
  formatTime,
  formatDate,
  calendarEntry,
  googleCalendarUrl,
  icsFile,
  icsFileName,
  imageLink,
  FONT_OPTIONS,
  shortHash,
  type Schedule,
  type ScheduleEvent,
  type Day,
  type DayLayout,
} from '@embed-sched/core';
import { categoryClass, renderCss } from './css';
import { esc, escLines } from './escape';
import { ICONS } from './icons';
import { runtimeScript } from './runtime';

export interface EmbedOutput {
  id: string;
  html: string;
  css: string;
  js: string;
  /** <link> tags for web fonts, if any are used. */
  head: string;
  /** Everything in one block, ready to paste into a Squarespace Code block. */
  snippet: string;
}

export function embedId(s: Schedule): string {
  return `es-${shortHash(s.id)}`;
}

interface Ctx {
  s: Schedule;
  catIndex: Map<string, number>;
}

function catAttrs(ctx: Ctx, ev: ScheduleEvent) {
  const i = ctx.catIndex.get(ev.categoryId);
  const cat = i === undefined ? undefined : ctx.s.categories[i];
  return { cls: i === undefined ? '' : ' ' + categoryClass(i), cat };
}

function searchText(ctx: Ctx, ev: ScheduleEvent, roomNames: string): string {
  const { cat } = catAttrs(ctx, ev);
  return [ev.title, ev.people, ev.location, ev.details, cat?.name ?? '', roomNames].join(' ').toLowerCase().replace(/\s+/g, ' ');
}

function eventBody(ctx: Ctx, ev: ScheduleEvent, range: string, showTime: boolean): string {
  let h = `<div class="es-ev-title">${ev.reminder ? ICONS.bell : ''}${esc(ev.title)}</div>`;
  if (ev.people) h += `<div class="es-ev-people">${esc(ev.people)}</div>`;
  if (showTime) h += `<div class="es-ev-time">${esc(range)}</div>`;
  if (ev.details.trim()) h += `<div class="es-ev-details">${escLines(ev.details)}</div>`;
  if (ev.location) h += `<div class="es-ev-loc">${ICONS.pin}${esc(ev.location)}</div>`;
  return h;
}

interface DayItem {
  ev: ScheduleEvent;
  s: number;
  e: number;
  rooms: string;
}

function dayItems(ctx: Ctx, day: Day): DayItem[] {
  const rooms = dayRooms(ctx.s, day);
  const out: DayItem[] = [];
  for (const ev of eventsForDay(ctx.s, day)) {
    const cols = eventColumns(ev, rooms);
    if (!cols) continue;
    const [s, e] = eventRange(ev.start, ev.end, day.dayStart);
    const names = cols[1] - cols[0] === rooms.length && rooms.length > 1 ? 'All rooms' : rooms.slice(cols[0], cols[1]).map((r) => r.name).join(' · ');
    out.push({ ev, s, e, rooms: names });
  }
  return out;
}

/** Details dialog content for one event, plus everything that overlaps it in time. */
function renderDetails(ctx: Ctx, day: Day, it: DayItem, items: DayItem[]): string {
  const fmt = ctx.s.style.timeFormat;
  const { ev } = it;
  const { cls, cat } = catAttrs(ctx, ev);
  let h = `<div class="es-dlg-top${cls}">`;
  if (cat) h += `<div class="es-dlg-cat">${esc(cat.name)}</div>`;
  h += `<div class="es-dlg-title" role="heading" aria-level="2">${esc(ev.title)}</div>`;
  const date = formatDate(day.date);
  h += `<div class="es-dlg-meta"><span>${ICONS.clock}${esc(formatRange(it.s, it.e, fmt))} · ${esc(day.name)}${date ? `, ${esc(date)}` : ''}</span>`;
  if (it.rooms) h += `<span>${ICONS.pin}${esc(it.rooms)}</span>`;
  h += `</div></div><div class="es-dlg-body">`;
  const image = imageLink(ev.image);
  if (image) h += `<img class="es-dlg-img" src="${esc(image)}" alt="${esc(ev.title)}">`;
  if (ev.people) h += `<div class="es-dlg-row">${ICONS.people}<span>${esc(ev.people)}</span></div>`;
  if (ev.location) h += `<div class="es-dlg-row">${ICONS.pin}<span>${esc(ev.location)}</span></div>`;
  if (ev.details.trim()) h += `<div class="es-dlg-details">${escLines(ev.details)}</div>`;
  const same = items.filter((o) => o !== it && !o.ev.reminder && o.s < it.e && it.s < o.e);
  if (same.length) {
    h += `<div class="es-dlg-sub">${ICONS.layers}At the same time <span>${same.length}</span></div><div class="es-dlg-list">`;
    for (const o of same) {
      const oc = catAttrs(ctx, o.ev);
      h += `<button type="button" class="es-dlg-item${oc.cls}" data-es-open="${esc(o.ev.id)}"><span class="es-dlg-item-t">${esc(o.ev.title)}</span><span class="es-dlg-item-m">${esc(formatRange(o.s, o.e, fmt))}${o.rooms ? ` · ${esc(o.rooms)}` : ''}</span>${o.ev.people ? `<span class="es-dlg-item-m">${esc(o.ev.people)}</span>` : ''}${oc.cat ? `<span class="es-dlg-item-c">${esc(oc.cat.name)}</span>` : ''}</button>`;
    }
    h += `</div>`;
  }
  h += `</div>`;
  const cal = ctx.s.style.toolbar.calendar ? calendarEntry(ctx.s, day, ev, it.rooms) : null;
  if (cal) {
    h += `<div class="es-dlg-cal"><a class="es-dlg-btn" href="${esc(googleCalendarUrl(cal))}" target="_blank" rel="noopener">${ICONS.calendar}Add to Google Calendar</a><button type="button" class="es-dlg-btn" data-es-ics="${esc(icsFile(cal, ctx.s.updatedAt))}" data-es-file="${esc(icsFileName(ev.title))}">${ICONS.download}Apple / iCal (.ics)</button></div>`;
  }
  return `<template data-es-tpl="${esc(ev.id)}">${h}</template>`;
}

function renderGrid(ctx: Ctx, L: DayLayout): string {
  const st = ctx.s.style;
  const n = L.rooms.length;
  const rows = L.boundaries.length - 1;
  if (rows < 1) return '';
  // The right-hand time column is always rendered; CSS shows it on wide containers
  // (or always, when `timeColumnRight` is set) and picks the matching column template.
  const base = `var(--es-time-w) repeat(${n},minmax(var(--es-room-w),1fr))`;
  const parts: string[] = [];
  const area = (r1: number, c1: number, r2: number, c2: number) => `grid-area:${r1}/${c1}/${r2}/${c2}`;

  parts.push(`<div class="es-cell es-corner es-l" style="${area(1, 1, 2, 2)}"></div>`);
  L.rooms.forEach((room, i) => {
    parts.push(`<div class="es-cell es-head" style="${area(1, i + 2, 2, i + 3)}">${esc(room.name)}</div>`);
  });
  parts.push(`<div class="es-cell es-corner es-r" style="${area(1, n + 2, 2, n + 3)}"></div>`);

  for (let r = 0; r < rows; r++) {
    const label = esc(formatTime(L.boundaries[r], st.timeFormat));
    parts.push(`<div class="es-cell es-time es-l" data-r="${r}" style="${area(r + 2, 1, r + 3, 2)}">${label}</div>`);
    parts.push(`<div class="es-cell es-time es-r" data-r="${r}" style="${area(r + 2, n + 2, r + 3, n + 3)}">${label}</div>`);
    // merge horizontally-adjacent empty cells into one block
    let c = 0;
    while (c < n) {
      if (L.occupied[r][c]) {
        c++;
        continue;
      }
      let e = c;
      while (e < n && !L.occupied[r][e]) e++;
      parts.push(`<div class="es-cell es-empty" style="${area(r + 2, c + 2, r + 3, e + 2)}"></div>`);
      c = e;
    }
  }

  for (const p of L.placements) {
    const ev = p.event;
    const { cls } = catAttrs(ctx, ev);
    const roomNames = L.rooms.slice(p.colStart, p.colEnd).map((r) => r.name).join(', ');
    const range = formatRange(p.start, p.end, st.timeFormat);
    parts.push(
      `<div class="es-cell es-ev${cls}${ev.reminder ? ' es-rem' : ''}" data-es-ev${ev.reminder ? ' data-es-rem' : ''} data-id="${esc(ev.id)}" data-cat="${esc(ev.categoryId)}" data-q="${esc(searchText(ctx, ev, roomNames))}" data-g="${p.rowStart},${p.colStart},${p.rowEnd},${p.colEnd}" title="${esc(`${range} · ${roomNames}`)}" style="${area(p.rowStart + 2, p.colStart + 2, p.rowEnd + 2, p.colEnd + 2)}">${eventBody(ctx, ev, range, st.showEventTimes)}</div>`,
    );
  }

  return `<div class="es-grid-wrap"><div class="es-scroll"><div class="es-grid" style="--es-cols:${base};--es-cols-r:${base} var(--es-time-w);grid-template-rows:auto repeat(${rows},minmax(var(--es-row),auto))">${parts.join('')}</div></div></div>`;
}

function renderList(ctx: Ctx, day: Day): string {
  const st = ctx.s.style;
  const multi = dayRooms(ctx.s, day).length > 1;
  const items = dayItems(ctx, day).map(({ ev, s, e, rooms }) => {
    const { cls } = catAttrs(ctx, ev);
    return `<div class="es-li${ev.reminder ? ' es-rem' : ''}" data-es-li${ev.reminder ? ' data-es-rem' : ''} data-id="${esc(ev.id)}" data-cat="${esc(ev.categoryId)}" data-q="${esc(searchText(ctx, ev, rooms))}"><div class="es-li-time">${esc(formatTime(s, st.timeFormat))}<span>${esc(formatTime(e, st.timeFormat))}</span></div><div class="es-li-card${cls}">${multi ? `<div class="es-li-rooms">${esc(rooms)}</div>` : ''}${eventBody(ctx, ev, formatRange(s, e, st.timeFormat), false)}</div></div>`;
  });
  return `<div class="es-list">${items.join('')}</div><div class="es-li-empty es-hide">No matching events</div>`;
}

function renderDay(ctx: Ctx, day: Day): string {
  const L = computeDayLayout(ctx.s, day);
  const title = `${esc(day.name)}${day.subtitle ? `<span class="es-sep">|</span>${esc(day.subtitle)}` : ''}`;
  const notes = day.notes.trim()
    ? `<div class="es-notes">${day.notes
        .split(/\r?\n/)
        .filter((l) => l.trim())
        .map((l) => `<div>${esc(l)}</div>`)
        .join('')}</div>`
    : '';
  return `<section class="es-day" data-day="${esc(day.id)}"><div class="es-day-title" role="heading" aria-level="3">${title}</div>${notes}${renderGrid(ctx, L)}${renderList(ctx, day)}</section>`;
}

export function fontLinks(s: Schedule): string {
  const fams = new Set<string>();
  for (const f of [s.style.fontFamily, s.style.headingFont]) {
    const opt = FONT_OPTIONS.find((o) => o.value === f);
    if (opt?.google) fams.add(opt.google);
  }
  if (!fams.size) return '';
  const q = [...fams].map((f) => `family=${f}`).join('&');
  return `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${esc(q)}&amp;display=swap">`;
}

export function renderHtml(s: Schedule, id = embedId(s)): string {
  const st = s.style;
  const catIndex = new Map(s.categories.map((c, i) => [c.id, i]));
  const ctx: Ctx = { s, catIndex };
  const usedCats = new Set(s.events.map((e) => e.categoryId));
  const legendCats = s.categories.filter((c) => usedCats.has(c.id));
  const filterCats = legendCats.filter((c) => c.showInFilter);
  const tb = st.toolbar;
  const out: string[] = [];

  const toolbar: string[] = [];
  if (tb.views) {
    toolbar.push(
      `<div class="es-seg es-views" role="group" aria-label="View"><button type="button" data-es-view="grid">${ICONS.grid}Grid View</button><button type="button" data-es-view="list">${ICONS.list}List View</button></div>`,
    );
  }
  if (tb.days && s.days.length > 1) {
    toolbar.push(
      `<div class="es-seg es-days" role="group" aria-label="Day"><button type="button" data-es-day="all">${esc(st.fullScheduleLabel || 'Full Schedule')}</button>${s.days
        .map((d) => `<button type="button" data-es-day="${esc(d.id)}">${esc(d.name)}</button>`)
        .join('')}</div>`,
    );
  }
  if (tb.search) {
    toolbar.push(`<label class="es-search">${ICONS.search}<input type="search" placeholder="Search schedule…" aria-label="Search schedule"></label>`);
  }
  if (toolbar.length) out.push(`<div class="es-toolbar">${toolbar.join('')}</div>`);

  const showFilter = tb.categoryFilter && filterCats.length > 1;
  if (showFilter) {
    // Each chip carries its category colour, so it doubles as the legend.
    out.push(
      `<div class="es-cats" role="group" aria-label="Category"><button type="button" data-es-cat="all">All</button>${filterCats
        .map(
          (c) =>
            `<button type="button" class="${categoryClass(catIndex.get(c.id)!)}" data-es-cat="${esc(c.id)}"><i class="es-sw" aria-hidden="true"></i>${esc(c.name)}</button>`,
        )
        .join('')}</div>`,
    );
  }
  // The legend only lists what the filter chips don't already show.
  const legendOnly = legendCats.filter((c) => (c.showInFilter ? !showFilter : st.showUnselectable));
  if (tb.legend && legendOnly.length) {
    out.push(
      `<div class="es-legend">${legendOnly
        .map(
          (c) =>
            `<span class="${categoryClass(catIndex.get(c.id)!)}"><i class="es-sw"></i>${esc(c.name)}</span>`,
        )
        .join('')}</div>`,
    );
  }
  if (s.title) out.push(`<div class="es-title" role="heading" aria-level="2">${esc(s.title)}</div>`);
  for (const day of s.days) out.push(renderDay(ctx, day));
  if (s.footer) out.push(`<div class="es-footer">${escLines(s.footer)}</div>`);
  if (tb.details) {
    for (const day of s.days) {
      const items = dayItems(ctx, day);
      // Reminders have no popup.
      for (const it of items) if (!it.ev.reminder) out.push(renderDetails(ctx, day, it, items));
    }
    out.push(`<dialog class="es-dlg"><button type="button" class="es-dlg-x" data-es-close aria-label="Close">${ICONS.close}</button><div class="es-dlg-c"></div></dialog>`);
  }

  return `<div id="${id}" class="es-root${st.timeColumnRight ? ' es-tr' : ''}" data-view="${st.defaultView}">${out.join('')}</div>`;
}

export function renderEmbed(s: Schedule): EmbedOutput {
  const id = embedId(s);
  const html = renderHtml(s, id);
  const css = renderCss(s, id);
  const js = runtimeScript(id, s.style.mobileView);
  const head = fontLinks(s);
  const snippet = `<!-- Schedule embed: ${esc(s.name).replace(/--/g, '—')} -->\n${head ? head + '\n' : ''}<style>\n${css}\n</style>\n${html}\n<script>\n${js}\n</script>\n`;
  return { id, html, css, js, head, snippet };
}

/** A full HTML page wrapping the embed (for download, and the editor preview). */
export function renderStandalonePage(s: Schedule, opts: { pageBackground?: string; padding?: number } = {}): string {
  const e = renderEmbed(s);
  const bg = opts.pageBackground ?? s.style.colors.background;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.title || s.name)}</title>
${e.head}
<style>html,body{margin:0}body{background:${bg};padding:${opts.padding ?? 16}px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}</style>
</head>
<body>
${e.snippet}
</body>
</html>
`;
}
