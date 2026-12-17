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

  it('runtime script is valid JavaScript', () => {
    expect(() => new Function(out.js)).not.toThrow();
  });
});
