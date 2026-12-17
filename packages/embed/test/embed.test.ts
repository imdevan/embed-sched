import { describe, expect, it } from 'vitest';
import { sampleSchedule } from '@embed-sched/core';
import { renderEmbed, renderStandalonePage } from '../src';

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
    expect(tpls).toBe(s.events.length);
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
    const dated = x.events.filter((e) => e.dayId === x.days[0].id).length;
    expect(html.match(/calendar\.google\.com/g)!.length).toBe(dated);
    expect(html.match(/data-es-ics=/g)!.length).toBe(dated);
    x.style.toolbar.calendar = false;
    expect(renderEmbed(x).html).not.toContain('data-es-ics');
  });

  it('runtime script is valid JavaScript', () => {
    expect(() => new Function(out.js)).not.toThrow();
  });
});
