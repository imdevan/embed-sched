import { useEffect, useMemo, useRef } from 'react';
import {
  autoTextColor,
  eventRange,
  formatRange,
  imageLink,
  newDay,
  newEvent,
  newRoom,
  scheduleWarnings,
  toTimeString,
  type Schedule,
  type ScheduleEvent,
} from '@embed-sched/core';
import { Field, Section, TextArea, TextInput, Toggle, move } from './ui';

type Update = (fn: (d: Schedule) => void) => void;

export interface LeftPanelProps {
  schedule: Schedule;
  update: Update;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
  dayFilter: string;
  setDayFilter: (id: string) => void;
  query: string;
  setQuery: (q: string) => void;
  searchRef: React.RefObject<HTMLInputElement | null>;
}

export function LeftPanel(p: LeftPanelProps) {
  const { schedule: s, update } = p;
  const warnings = useMemo(() => scheduleWarnings(s), [s]);
  return (
    <div className="panel-scroll">
      <Section title="Schedule" defaultOpen={false}>
        <Field label="Library name" hint="only you see this">
          <TextInput value={s.name} onChange={(v) => update((d) => void (d.name = v))} />
        </Field>
        <Field label="Heading" hint="optional, shown above the schedule">
          <TextInput value={s.title} onChange={(v) => update((d) => void (d.title = v))} placeholder="e.g. Weekend Schedule" />
        </Field>
        <Field label="Footer" hint="optional">
          <TextArea value={s.footer} onChange={(v) => update((d) => void (d.footer = v))} placeholder="See you next year!" />
        </Field>
      </Section>
      <DaysSection {...p} />
      <RoomsSection {...p} />
      <EventsSection {...p} />
      {warnings.length > 0 && (
        <div className="warnings" role="status">
          <strong>⚠ {warnings.length} layout warning{warnings.length > 1 ? 's' : ''}</strong>
          <ul>
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function DaysSection({ schedule: s, update }: LeftPanelProps) {
  return (
    <Section
      title="Days"
      count={s.days.length}
      defaultOpen={false}
      actions={
        <button
          type="button"
          className="btn sm"
          onClick={() => update((d) => void d.days.push(newDay({ name: `Day ${d.days.length + 1}`, roomIds: d.rooms.map((r) => r.id) })))}
        >
          + Day
        </button>
      }
    >
      {s.days.map((day, i) => (
        <div className="card" key={day.id}>
          <div className="row">
            <TextInput value={day.name} onChange={(v) => update((d) => void (d.days[i].name = v))} placeholder="Day name" />
            <div className="row-actions">
              <button type="button" className="icon-btn" title="Move up" disabled={i === 0} onClick={() => update((d) => move(d.days, i, -1))}>
                ↑
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Move down"
                disabled={i === s.days.length - 1}
                onClick={() => update((d) => move(d.days, i, 1))}
              >
                ↓
              </button>
              <button
                type="button"
                className="icon-btn danger"
                title="Delete day and its events"
                onClick={() => {
                  const n = s.events.filter((e) => e.dayId === day.id).length;
                  if (n && !confirm(`Delete "${day.name}" and its ${n} event(s)?`)) return;
                  update((d) => {
                    d.days.splice(i, 1);
                    d.events = d.events.filter((e) => e.dayId !== day.id);
                  });
                }}
              >
                🗑
              </button>
            </div>
          </div>
          <Field label="Date" hint={i > 0 && s.linkDates ? 'follows the first day' : 'optional · shown in event details'}>
            <input type="date" value={day.date} disabled={i > 0 && s.linkDates} onChange={(e) => update((d) => void (d.days[i].date = e.target.value))} />
          </Field>
          {i === 0 && s.days.length > 1 && (
            <Toggle label="Following days are the next dates" checked={s.linkDates} onChange={(v) => update((d) => void (d.linkDates = v))} />
          )}
          <Field label="Subtitle" hint="shown as “DAY | SUBTITLE”">
            <TextInput value={day.subtitle} onChange={(v) => update((d) => void (d.days[i].subtitle = v))} />
          </Field>
          <Field label="Notes" hint="one per line">
            <TextArea value={day.notes} onChange={(v) => update((d) => void (d.days[i].notes = v))} />
          </Field>
          <Field label="Day starts at" hint="earlier times count as after midnight">
            <input type="time" value={day.dayStart} onChange={(e) => e.target.value && update((d) => void (d.days[i].dayStart = e.target.value))} />
          </Field>
          <div className="field-label">Rooms on this day</div>
          <div className="chips">
            {s.rooms.map((r) => {
              const on = day.roomIds.includes(r.id);
              return (
                <label key={r.id} className={`chip ${on ? 'on' : ''}`}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      update((d) => {
                        const dd = d.days[i];
                        dd.roomIds = on ? dd.roomIds.filter((x) => x !== r.id) : d.rooms.filter((x) => x.id === r.id || dd.roomIds.includes(x.id)).map((x) => x.id);
                      })
                    }
                  />
                  {r.name}
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </Section>
  );
}

function RoomsSection({ schedule: s, update }: LeftPanelProps) {
  return (
    <Section
      title="Rooms / columns"
      count={s.rooms.length}
      defaultOpen={false}
      actions={
        <button
          type="button"
          className="btn sm"
          onClick={() =>
            update((d) => {
              const r = newRoom(`Room ${d.rooms.length + 1}`);
              d.rooms.push(r);
              d.days.forEach((day) => day.roomIds.push(r.id));
            })
          }
        >
          + Room
        </button>
      }
    >
      {s.rooms.map((room, i) => (
        <div className="row" key={room.id}>
          <TextInput value={room.name} onChange={(v) => update((d) => void (d.rooms[i].name = v))} />
          <div className="row-actions">
            <button type="button" className="icon-btn" title="Move left" disabled={i === 0} onClick={() => update((d) => move(d.rooms, i, -1))}>
              ↑
            </button>
            <button
              type="button"
              className="icon-btn"
              title="Move right"
              disabled={i === s.rooms.length - 1}
              onClick={() => update((d) => move(d.rooms, i, 1))}
            >
              ↓
            </button>
            <button
              type="button"
              className="icon-btn danger"
              title="Delete room"
              disabled={s.rooms.length < 2}
              onClick={() => {
                if (!confirm(`Delete room "${room.name}"? Events only in this room will move to all rooms.`)) return;
                update((d) => {
                  d.rooms.splice(i, 1);
                  d.days.forEach((day) => (day.roomIds = day.roomIds.filter((x) => x !== room.id)));
                  d.events.forEach((e) => (e.roomIds = e.roomIds.filter((x) => x !== room.id)));
                });
              }}
            >
              🗑
            </button>
          </div>
        </div>
      ))}
    </Section>
  );
}

function EventsSection(p: LeftPanelProps) {
  const { schedule: s, update, selectedId, setSelectedId, dayFilter, setDayFilter, query, setQuery } = p;
  const listRef = useRef<HTMLDivElement>(null);
  const days = s.days;
  const activeDay = days.find((d) => d.id === dayFilter);

  const events = useMemo(() => {
    const q = query.trim().toLowerCase();
    const dayOrder = new Map(days.map((d, i) => [d.id, i]));
    return s.events
      .filter((e) => (!activeDay || e.dayId === activeDay.id) && dayOrder.has(e.dayId))
      .filter((e) => !q || [e.title, e.people, e.location, e.details].join(' ').toLowerCase().includes(q))
      .map((e) => {
        const day = days[dayOrder.get(e.dayId)!];
        return { e, day, range: eventRange(e.start, e.end, day.dayStart) };
      })
      .sort((a, b) => dayOrder.get(a.e.dayId)! - dayOrder.get(b.e.dayId)! || a.range[0] - b.range[0]);
  }, [s.events, days, activeDay, query]);

  useEffect(() => {
    if (!selectedId) return;
    const el = listRef.current?.querySelector(`[data-eid="${selectedId}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  const addEvent = () => {
    const day = activeDay ?? days[0];
    if (!day) return;
    const dayEvents = s.events.filter((e) => e.dayId === day.id);
    const last = dayEvents.map((e) => eventRange(e.start, e.end, day.dayStart)[1]).sort((a, b) => b - a)[0];
    const start = last ?? 600;
    const ev = newEvent({
      dayId: day.id,
      start: toTimeString(start),
      end: toTimeString(start + 60),
      categoryId: s.categories[0]?.id ?? '',
      roomIds: day.roomIds.slice(0, 1),
    });
    update((d) => void d.events.push(ev));
    setSelectedId(ev.id);
    setQuery('');
  };

  return (
    <Section
      title="Events"
      count={s.events.length}
      actions={
        <button type="button" className="btn sm primary" onClick={addEvent} title="New event (N)">
          + Event
        </button>
      }
    >
      <div className="day-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={!activeDay} className={!activeDay ? 'on' : ''} onClick={() => setDayFilter('')}>
          All
        </button>
        {days.map((d, i) => (
          <button
            type="button"
            role="tab"
            key={d.id}
            aria-selected={activeDay?.id === d.id}
            className={activeDay?.id === d.id ? 'on' : ''}
            onClick={() => setDayFilter(d.id)}
            title={`${d.name} (Alt+${i + 1})`}
          >
            {d.name || 'Untitled'}
          </button>
        ))}
      </div>
      <input
        ref={p.searchRef}
        className="search"
        type="search"
        placeholder="Filter events…  ( / )"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="event-list" ref={listRef}>
        {events.length === 0 && <div className="empty">No events{query ? ' match' : ' yet'}. Press N to add one.</div>}
        {events.map(({ e, day, range }, idx) => {
          const prev = events[idx - 1];
          const showDay = !activeDay && (!prev || prev.e.dayId !== e.dayId);
          return (
            <div key={e.id}>
              {showDay && <div className="list-day">{day.name}</div>}
              <EventRow
                schedule={s}
                ev={e}
                range={formatRange(range[0], range[1], s.style.timeFormat)}
                open={selectedId === e.id}
                onToggle={() => setSelectedId(selectedId === e.id ? null : e.id)}
                update={update}
                onDeleted={() => setSelectedId(null)}
                onDuplicated={(id) => setSelectedId(id)}
              />
            </div>
          );
        })}
      </div>
    </Section>
  );
}

function EventRow(props: {
  schedule: Schedule;
  ev: ScheduleEvent;
  range: string;
  open: boolean;
  onToggle: () => void;
  update: Update;
  onDeleted: () => void;
  onDuplicated: (id: string) => void;
}) {
  const { schedule: s, ev, update } = props;
  const cat = s.categories.find((c) => c.id === ev.categoryId);
  const day = s.days.find((d) => d.id === ev.dayId);
  const dayRoomIds = day?.roomIds.length ? day.roomIds : s.rooms.slice(0, 1).map((r) => r.id);
  const rooms = s.rooms.filter((r) => dayRoomIds.includes(r.id));
  const roomLabel = ev.roomIds.length === 0 ? 'All rooms' : rooms.filter((r) => ev.roomIds.includes(r.id)).map((r) => r.name).join(', ') || '⚠ hidden room';
  const set = (fn: (e: ScheduleEvent) => void) =>
    update((d) => {
      const t = d.events.find((x) => x.id === ev.id);
      if (t) fn(t);
    });
  const bg = cat?.color ?? s.style.colors.defaultEvent;

  return (
    <div className={`event ${props.open ? 'open' : ''}`} data-eid={ev.id}>
      <button type="button" className="event-head" onClick={props.onToggle} aria-expanded={props.open}>
        <span className="dot" style={{ background: bg, color: cat?.textColor || autoTextColor(bg) }} />
        <span className="event-main">
          <span className="event-title">
            {ev.reminder && <span title="Reminder">🔔 </span>}
            {ev.title || <em>Untitled</em>}
          </span>
          <span className="event-meta">
            {props.range} · {roomLabel}
          </span>
        </span>
      </button>
      {props.open && (
        <div className="event-form">
          <Field label="Title" wide>
            <TextInput value={ev.title} onChange={(v) => set((e) => (e.title = v))} autoFocus />
          </Field>
          <div className="grid2">
            <Field label="Start">
              <input type="time" value={ev.start} onChange={(e) => e.target.value && set((x) => (x.start = e.target.value))} />
            </Field>
            <Field label="End">
              <input type="time" value={ev.end} onChange={(e) => e.target.value && set((x) => (x.end = e.target.value))} />
            </Field>
          </div>
          <div className="grid2">
            <Field label="Day">
              <select value={ev.dayId} onChange={(e) => set((x) => (x.dayId = e.target.value))}>
                {s.days.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <select value={ev.categoryId} onChange={(e) => set((x) => (x.categoryId = e.target.value))}>
                <option value="">— none —</option>
                {s.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="field-label">
            Rooms <span className="hint">none ticked = spans all rooms; several = one wide block</span>
          </div>
          <div className="chips">
            {rooms.map((r) => {
              const on = ev.roomIds.includes(r.id);
              return (
                <label key={r.id} className={`chip ${on ? 'on' : ''}`}>
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      set((x) => {
                        x.roomIds = on ? x.roomIds.filter((id) => id !== r.id) : s.rooms.filter((rr) => rr.id === r.id || x.roomIds.includes(rr.id)).map((rr) => rr.id);
                      })
                    }
                  />
                  {r.name}
                </label>
              );
            })}
          </div>
          <Toggle
            label="Reminder"
            hint="never flagged as an overlap, no details popup"
            checked={!!ev.reminder}
            onChange={(v) => set((e) => (e.reminder = v))}
          />
          <Field label="People / host" wide>
            <TextInput value={ev.people} onChange={(v) => set((e) => (e.people = v))} placeholder="e.g. Kelly & Ryan" />
          </Field>
          <Field label="Location note" wide>
            <TextInput value={ev.location} onChange={(v) => set((e) => (e.location = v))} placeholder="e.g. In the foyer" />
          </Field>
          <Field label="Details" hint="one per line" wide>
            <TextArea value={ev.details} onChange={(v) => set((e) => (e.details = v))} rows={3} />
          </Field>
          {!ev.reminder && (
            <Field label="Image link" hint="shown in the details popup" wide>
              <TextInput value={ev.image} onChange={(v) => set((e) => (e.image = v))} placeholder="https://example.com/photo.jpg" />
              {ev.image.trim() && !imageLink(ev.image) && (
                <span className="field-error" role="alert">
                  Must be a web link starting with https:// or http://
                </span>
              )}
            </Field>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="btn sm"
              onClick={() => {
                const copy = { ...structuredClone(ev), id: newEvent().id };
                update((d) => {
                  const i = d.events.findIndex((x) => x.id === ev.id);
                  d.events.splice(i + 1, 0, copy);
                });
                props.onDuplicated(copy.id);
              }}
            >
              Duplicate
            </button>
            <button
              type="button"
              className="btn sm danger"
              onClick={() => {
                update((d) => void (d.events = d.events.filter((x) => x.id !== ev.id)));
                props.onDeleted();
              }}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
