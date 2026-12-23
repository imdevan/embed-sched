import { useState } from 'react';
import {
  CUSTOM,
  FONT_OPTIONS,
  PRESETS,
  activePreset,
  applyPreset,
  autoTextColor,
  followTheme,
  markCustom,
  newCategory,
  nextThemeColor,
  restoreCustom,
  type Category, type Schedule, type StyleColors } from '@embed-sched/core';
import { ColorField, Field, NumberInput, Section, Select, TextInput, Toggle, move } from './ui';

type Update = (fn: (d: Schedule) => void) => void;

const COLOR_LABELS: [keyof StyleColors, string][] = [
  ['background', 'Background'],
  ['surface', 'Panels / toolbar'],
  ['emptyCell', 'Empty cells'],
  ['text', 'Text'],
  ['mutedText', 'Muted text'],
  ['border', 'Borders'],
  ['headerBg', 'Room header & active day'],
  ['headerText', 'Room header text'],
  ['timeBg', 'Time column'],
  ['timeText', 'Time text'],
  ['dayTitle', 'Day title'],
  ['accent', 'Accent (filters, focus)'],
  ['accentText', 'Accent text'],
  ['defaultEvent', 'Uncategorised event'],
];

export function RightPanel({ schedule: s, update }: { schedule: Schedule; update: Update }) {
  const st = s.style;
  const [openCat, setOpenCat] = useState<string | null>(null);
  /** A hand edit of a category's colours: it stops following the theme. */
  const setCatColors = (i: number, colors: Partial<Pick<Category, 'color' | 'textColor'>>) =>
    update((d) => {
      markCustom(d);
      Object.assign(d.categories[i], colors, { themeColor: null });
    });
  const setStyle = (fn: (st: Schedule['style']) => void) => update((d) => fn(d.style));
  /** Like setStyle, for settings that belong to the theme (THEME_KEYS): the theme becomes the custom one. */
  const setTheme = (fn: (st: Schedule['style']) => void) =>
    update((d) => {
      markCustom(d);
      fn(d.style);
    });
  const saved = st.savedCustom;
  const customColors = st.preset === CUSTOM ? st.colors : saved?.look.colors;
  const customCats = st.preset === CUSTOM ? s.categories : Object.values(saved?.categories ?? {});

  return (
    <div className="panel-scroll">
      <Section title="Theme">
        <div className="presets">
          {customColors && (
            <button
              type="button"
              className={`preset preset-custom ${st.preset === CUSTOM ? 'on' : ''}`}
              onClick={() => st.preset !== CUSTOM && update(restoreCustom)}
            >
              <Swatch colors={customColors} categories={customCats.map((c) => c.color)} />
              Custom
            </button>
          )}
          {PRESETS.map((p) => (
            <button
              type="button"
              key={p.id}
              className={`preset ${st.preset === p.id ? 'on' : ''}`}
              onClick={() => update((d) => applyPreset(d, p))}
            >
              <Swatch colors={p.colors} categories={p.categories} />
              {p.name}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Categories" count={s.categories.length} actions={
        <button
          type="button"
          className="btn sm"
          onClick={() => {
            const slot = nextThemeColor(s.categories);
            const c = newCategory({ themeColor: slot, color: activePreset(s).categories[slot] });
            update((d) => void d.categories.push(c));
            setOpenCat(c.id);
          }}
        >
          + Category
        </button>
      }>
        {s.categories.some((c) => c.themeColor === null) && (
          <button type="button" className="btn sm" onClick={() => update((d) => d.categories.forEach((c) => followTheme(d, c)))}>
            Use theme colours for all
          </button>
        )}
        <div className="cat-list">
          {s.categories.map((c, i) => {
            const used = s.events.filter((e) => e.categoryId === c.id).length;
            const open = openCat === c.id;
            return (
              <div className={`cat-item ${open ? 'open' : ''}`} key={c.id}>
                <button type="button" className="cat-row" onClick={() => setOpenCat(open ? null : c.id)} aria-expanded={open}>
                  <span className="dot" style={{ background: c.color, color: c.textColor || autoTextColor(c.color) }} />
                  <span className="cat-name">{c.name || 'Untitled'}</span>
                  <span className="cat-used" title={`${used} event(s)`}>{used}</span>
                </button>
                {open && (
                  <div className="cat-edit">
                    <div className="row">
                      <TextInput value={c.name} onChange={(v) => update((d) => void (d.categories[i].name = v))} />
                    </div>
                    <Toggle
                      label="Theme colour"
                      hint="changes when you switch theme"
                      checked={c.themeColor !== null}
                      onChange={(on) => update((d) => (on ? followTheme(d, d.categories[i]) : void (d.categories[i].themeColor = null)))}
                    />
                    <ColorField label="Colour" value={c.color} onChange={(v) => setCatColors(i, { color: v })} />
                    <Toggle
                      label="Auto text colour"
                      checked={!c.textColor}
                      onChange={(auto) => setCatColors(i, { textColor: auto ? '' : autoTextColor(c.color) })}
                    />
                    {c.textColor && (
                      <ColorField label="Text" value={c.textColor} onChange={(v) => setCatColors(i, { textColor: v })} />
                    )}
                    <div className="row">
                      <Toggle label="Show as filter" checked={c.showInFilter} onChange={(v) => update((d) => void (d.categories[i].showInFilter = v))} />
                      <div className="row-actions">
                        <button type="button" className="icon-btn" title="Move up" disabled={i === 0} onClick={() => update((d) => move(d.categories, i, -1))}>
                          ↑
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Move down"
                          disabled={i === s.categories.length - 1}
                          onClick={() => update((d) => move(d.categories, i, 1))}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          title="Delete category"
                          onClick={() => {
                            if (used && !confirm(`${used} event(s) use "${c.name}". Delete anyway?`)) return;
                            update((d) => {
                              d.categories.splice(i, 1);
                              d.events.forEach((e) => e.categoryId === c.id && (e.categoryId = ''));
                            });
                          }}
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Colours" defaultOpen={false}>
        {COLOR_LABELS.map(([k, label]) => (
          <ColorField key={k} label={label} value={st.colors[k]} onChange={(v) => setTheme((x) => void (x.colors[k] = v))} />
        ))}
        <Toggle label="Transparent background" hint="let the website background show through" checked={st.transparentBackground} onChange={(v) => setTheme((x) => void (x.transparentBackground = v))} />
      </Section>

      <Section title="Typography" defaultOpen={false}>
        <Field label="Body font">
          <Select value={st.fontFamily} onChange={(v) => setTheme((x) => void (x.fontFamily = v))} options={fontOptions(st.fontFamily)} />
        </Field>
        <Field label="Heading font">
          <Select value={st.headingFont} onChange={(v) => setTheme((x) => void (x.headingFont = v))} options={fontOptions(st.headingFont)} />
        </Field>
        <Field label="Base size">
          <NumberInput value={st.baseFontSize} min={11} max={20} suffix="px" onChange={(v) => setTheme((x) => void (x.baseFontSize = v))} />
        </Field>
        <Toggle label="Uppercase headings" checked={st.uppercaseHeaders} onChange={(v) => setTheme((x) => void (x.uppercaseHeaders = v))} />
        <p className="hint block">Google fonts load from the web inside the embed; “Inherit” uses your Squarespace site font.</p>
      </Section>

      <Section title="Layout" defaultOpen={false}>
        <Field label="Corner radius">
          <NumberInput value={st.radius} min={0} max={24} suffix="px" onChange={(v) => setTheme((x) => void (x.radius = v))} />
        </Field>
        <Field label="Cell gap">
          <NumberInput value={st.gap} min={0} max={16} suffix="px" onChange={(v) => setTheme((x) => void (x.gap = v))} />
        </Field>
        <Field label="Min row height">
          <NumberInput value={st.rowMinHeight} min={28} max={160} suffix="px" onChange={(v) => setTheme((x) => void (x.rowMinHeight = v))} />
        </Field>
        <Field label="Min room width">
          <NumberInput value={st.roomMinWidth} min={100} max={360} step={10} suffix="px" onChange={(v) => setTheme((x) => void (x.roomMinWidth = v))} />
        </Field>
        <Field label="Max width" hint="0 = full width">
          <NumberInput value={st.maxWidth} min={0} max={2000} step={20} suffix="px" onChange={(v) => setStyle((x) => void (x.maxWidth = v))} />
        </Field>
        <Field label="Time format">
          <Select value={st.timeFormat} onChange={(v) => setStyle((x) => void (x.timeFormat = v))} options={[{ value: '12h', label: '12-hour (3:00 PM)' }, { value: '24h', label: '24-hour (15:00)' }]} />
        </Field>
        <Toggle label="Always show time column on the right (auto on wide screens)" checked={st.timeColumnRight} onChange={(v) => setStyle((x) => void (x.timeColumnRight = v))} />
        <Toggle label="Show times inside events" checked={st.showEventTimes} onChange={(v) => setStyle((x) => void (x.showEventTimes = v))} />
      </Section>

      <Section title="Embed controls" defaultOpen={false}>
        <Field label="Default view">
          <Select value={st.defaultView} onChange={(v) => setStyle((x) => void (x.defaultView = v))} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
        </Field>
        <Field label="On phones (< 640px)">
          <Select value={st.mobileView} onChange={(v) => setStyle((x) => void (x.mobileView = v))} options={[{ value: 'list', label: 'Start in list view' }, { value: 'grid', label: 'Start in grid view' }]} />
        </Field>
        <Field label="“Full schedule” label">
          <TextInput value={st.fullScheduleLabel} onChange={(v) => setStyle((x) => void (x.fullScheduleLabel = v))} />
        </Field>
        <Toggle label="View switcher" checked={st.toolbar.views} onChange={(v) => setStyle((x) => void (x.toolbar.views = v))} />
        <Toggle label="Day tabs" checked={st.toolbar.days} onChange={(v) => setStyle((x) => void (x.toolbar.days = v))} />
        <Toggle label="Search box" checked={st.toolbar.search} onChange={(v) => setStyle((x) => void (x.toolbar.search = v))} />
        <Toggle label="Category filter" checked={st.toolbar.categoryFilter} onChange={(v) => setStyle((x) => void (x.toolbar.categoryFilter = v))} />
        <Toggle label="Colour legend" checked={st.toolbar.legend} onChange={(v) => setStyle((x) => void (x.toolbar.legend = v))} />
        <Toggle label="Show unselectable categories" checked={st.showUnselectable} onChange={(v) => setStyle((x) => void (x.showUnselectable = v))} />
        <Toggle label="Event details on click" checked={st.toolbar.details} onChange={(v) => setStyle((x) => void (x.toolbar.details = v))} />
        {st.toolbar.details && (
          <Toggle label="Add-to-calendar buttons" hint="for days with a date" checked={st.toolbar.calendar} onChange={(v) => setStyle((x) => void (x.toolbar.calendar = v))} />
        )}
      </Section>
    </div>
  );
}

function Swatch({ colors, categories }: { colors: StyleColors; categories: string[] }) {
  return (
    <span className="preset-sw" style={{ background: colors.background }}>
      {[colors.headerBg, ...categories.slice(0, 5)].map((c, i) => (
        <i key={i} style={{ background: c }} />
      ))}
    </span>
  );
}

function fontOptions(current: string) {
  const opts = FONT_OPTIONS.map((o) => ({ value: o.value, label: o.label }));
  if (!opts.some((o) => o.value === current)) opts.push({ value: current, label: `Custom: ${current}` });
  return opts;
}
