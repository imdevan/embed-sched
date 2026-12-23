import { describe, expect, it } from 'vitest';
import { sampleSchedule } from '@embed-sched/core';
import { DEFAULT_PRINT, paperSize, renderEmbed, renderPrintPage, renderStandalonePage } from '../src';

describe('renderEmbed', () => {
  const s = sampleSchedule();
  const out = renderEmbed(s);

  it('scopes all css to the root id', () => {
    const selectors = [...out.css.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((sel) => !sel.startsWith('@'));
    expect(selectors.length).toBeGreaterThan(30);
    for (const sel of selectors) {
      for (const part of sel.split(',')) expect(part.trim().startsWith(`#${out.id}`), `unscoped: ${part}`).toBe(true);
    }
    expect(out.html.startsWith(`<div id="${out.id}"`)).toBe(true);
  });

  it('renders every day, room and event', () => {
    for (const d of s.days) expect(out.html).toContain(`data-day="${d.id}"`);
    for (const r of s.rooms) expect(out.html).toContain(r.name);
    const gridEvents = out.html.match(/data-es-ev /g)!.length;
    expect(gridEvents).toBe(s.events.length);
  });

  it('can hide categories that are not filters from the legend', () => {
    const x = structuredClone(s);
    const legend = () => renderEmbed(x).html.match(/<div class="es-legend">.*?<\/div>/)?.[0] ?? '';
    expect(legend()).toContain('Closed');
    x.style.showUnselectable = false;
    expect(legend()).toBe('');
    x.style.toolbar.categoryFilter = false;
    expect(legend()).toContain('Workshops');
    expect(legend()).not.toContain('Closed');
  });

  it('escapes user content', () => {
    const x = structuredClone(s);
    x.events[0].title = '<img src=x onerror=alert(1)>';
    x.name = 'a --> b';
    const o = renderEmbed(x);
    expect(o.html).not.toContain('<img src=x');
    expect(o.html).toContain('&lt;img');
    expect(o.snippet.split('-->').length).toBe(2);
  });

  it('keeps a stable id per schedule', () => {
    expect(renderEmbed(s).id).toBe(out.id);
  });

  it('produces a standalone page', () => {
    const page = renderStandalonePage(s);
    expect(page.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(page).toContain('<script>');
  });

  it('renders a details template per event, listing overlapping events', () => {
    const tpls = out.html.match(/<template data-es-tpl=/g)!.length;
    expect(tpls).toBe(s.events.filter((e) => !e.reminder).length);
    expect(out.html).toContain('<dialog class="es-dlg"');
    const day = s.days[0];
    const x = structuredClone(s);
    x.events = [
      { ...x.events[0], id: 'a', dayId: day.id, start: '20:00', end: '21:00', title: 'Alpha' },
      { ...x.events[0], id: 'b', dayId: day.id, start: '20:30', end: '21:30', title: 'Bravo' },
      { ...x.events[0], id: 'c', dayId: day.id, start: '21:00', end: '22:00', title: 'Charlie' },
    ];
    const html = renderEmbed(x).html;
    const tpl = (id: string) => html.match(new RegExp(`<template data-es-tpl="${id}">([\\s\\S]*?)</template>`))![1];
    expect(tpl('a')).toContain('data-es-open="b"');
    expect(tpl('a')).not.toContain('data-es-open="c"');
    expect(tpl('b')).toContain('data-es-open="a"');
    expect(tpl('b')).toContain('data-es-open="c"');
  });

  it('gives reminders no popup and leaves them out of "At the same time"', () => {
    const day = s.days[0];
    const x = structuredClone(s);
    x.events = [
      { ...x.events[0], id: 'a', dayId: day.id, start: '20:00', end: '21:00', title: 'Alpha', reminder: false },
      { ...x.events[0], id: 'r', dayId: day.id, start: '20:00', end: '21:00', title: 'Remember', reminder: true },
    ];
    const html = renderEmbed(x).html;
    expect(html).toContain('<template data-es-tpl="a">');
    expect(html).not.toContain('<template data-es-tpl="r">');
    expect(html).not.toContain('data-es-open="r"');
    expect(html).toMatch(/class="es-cell es-ev[^"]* es-rem" data-es-ev data-es-rem data-id="r"/);
    expect(html).toMatch(/class="es-li es-rem" data-es-li data-es-rem data-id="r"/);
  });

  it('shows an image link in the details popup, and nothing but web links', () => {
    const x = structuredClone(s);
    const i = x.events.findIndex((e) => !e.reminder);
    const render = (image: string) => {
      x.events[i].image = image;
      return renderEmbed(x).html;
    };
    expect(render('https://example.com/a.jpg?w=1&h=2')).toContain('<img class="es-dlg-img" src="https://example.com/a.jpg?w=1&amp;h=2"');
    for (const bad of ['', 'photo.jpg', 'data:image/png;base64,AAAA', 'file:///a.png', 'javascript:alert(1)']) {
      expect(render(bad)).not.toContain('<img');
    }
    expect(render('https://example.com/"onerror="alert(1)')).not.toContain('"onerror=');
  });

  it('omits details when turned off', () => {
    const x = structuredClone(s);
    x.style.toolbar.details = false;
    const html = renderEmbed(x).html;
    expect(html).not.toContain('<template');
    expect(html).not.toContain('<dialog');
  });

  it('adds calendar buttons only for days with a date', () => {
    const x = structuredClone(s);
    x.linkDates = false;
    x.days.forEach((d, i) => (d.date = i === 0 ? '2026-04-02' : ''));
    const html = renderEmbed(x).html;
    const dated = x.events.filter((e) => e.dayId === x.days[0].id && !e.reminder).length;
    expect(html.match(/calendar\.google\.com/g)!.length).toBe(dated);
    expect(html.match(/data-es-ics=/g)!.length).toBe(dated);
    x.style.toolbar.calendar = false;
    expect(renderEmbed(x).html).not.toContain('data-es-ics');
  });

  it('runtime script is valid JavaScript', () => {
    expect(() => new Function(out.js)).not.toThrow();
  });
});

describe('renderPrintPage', () => {
  const s = sampleSchedule();

  it('sets the page size and orientation', () => {
    expect(renderPrintPage(s, { paper: 'a2', orientation: 'portrait', layout: 'one' })).toContain('@page{size:420mm 594mm;margin:0}');
    expect(renderPrintPage(s, { paper: 'a2', orientation: 'landscape', layout: 'one' })).toContain('@page{size:594mm 420mm;margin:0}');
  });

  it('falls back to the default paper for an unknown size', () => {
    expect(paperSize({ ...DEFAULT_PRINT, paper: 'nope' }).paper.id).toBe(DEFAULT_PRINT.paper);
  });

  it('prints every day and event in grid view without controls', () => {
    const page = renderPrintPage(s, { paper: 'letter', orientation: 'portrait', layout: 'one' });
    expect(page.match(/class="sheet"/g)!.length).toBe(1);
    for (const d of s.days) expect(page).toContain(`data-day="${d.id}"`);
    expect(page.match(/data-es-ev /g)!.length).toBe(s.events.length);
    expect(page).toContain('data-view="grid"');
    expect(page).not.toContain('class="es-toolbar"');
    expect(page).not.toContain('<dialog');
  });

  it('can put each day on its own sheet', () => {
    const page = renderPrintPage(s, { paper: 'a3', orientation: 'landscape', layout: 'day' });
    expect(page.match(/class="sheet"/g)!.length).toBe(s.days.length);
    expect(page.match(/data-es-ev /g)!.length).toBe(s.events.length);
  });

  it('fit script is valid JavaScript', () => {
    const page = renderPrintPage(s, DEFAULT_PRINT);
    const js = page.slice(page.lastIndexOf('<script>') + 8, page.lastIndexOf('</script>'));
    expect(() => new Function(js)).not.toThrow();
  });
});
