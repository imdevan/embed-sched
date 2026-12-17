import { useEffect, useMemo, useRef, useState } from 'react';
import type { Schedule } from '@embed-sched/core';
import { renderEmbed } from '@embed-sched/embed';
import { handleHotkey } from '../hotkeys';

export type Device = 'desktop' | 'tablet' | 'mobile';
export const DEVICES: { id: Device; label: string; width: number | null }[] = [
  { id: 'desktop', label: 'Desktop', width: null },
  { id: 'tablet', label: 'Tablet', width: 820 },
  { id: 'mobile', label: 'Phone', width: 390 },
];

const SHELL = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style id="page">html,body{margin:0}body{padding:16px;font-family:system-ui,sans-serif}</style>
<style>html{overflow:hidden}</style>
<style id="editor">[data-id]{cursor:pointer}[data-id]:hover{outline:2px dashed rgba(127,127,127,.8);outline-offset:1px}</style>
</head><body><div id="mount"></div></body></html>`;

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function Preview(props: {
  schedule: Schedule;
  device: Device;
  setDevice: (d: Device) => void;
  pageBg: string;
  setPageBg: (c: string) => void;
  selectedId: string | null;
  onSelectEvent: (id: string) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const schedule = useDebounced(props.schedule, 120);
  const out = useMemo(() => renderEmbed(schedule), [schedule]);
  const lastDefaultView = useRef(schedule.style.defaultView);
  const onSelect = useRef(props.onSelectEvent);
  onSelect.current = props.onSelectEvent;

  // Re-render the embed in place, keeping scroll position and the viewer's tab/filter state.
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!ready || !doc) return;
    const mount = doc.getElementById('mount');
    if (!mount) return;
    const old = mount.querySelector('.es-root');
    const viewChanged = lastDefaultView.current !== schedule.style.defaultView;
    lastDefaultView.current = schedule.style.defaultView;
    const keep: string[] = [];
    let q = '';
    if (old) {
      old.querySelectorAll('[aria-pressed="true"]').forEach((b) => {
        for (const a of ['data-es-view', 'data-es-day', 'data-es-cat']) {
          const v = b.getAttribute(a);
          if (v && v !== 'all' && !(viewChanged && a === 'data-es-view')) keep.push(`[${a}="${CSS.escape(v)}"]`);
        }
      });
      q = (old.querySelector('.es-search input') as HTMLInputElement | null)?.value ?? '';
    }
    mount.innerHTML = `${out.head}<style>${out.css}</style>${out.html}`;
    const script = doc.createElement('script');
    script.textContent = out.js;
    mount.appendChild(script);
    const root = mount.querySelector('.es-root');
    keep.forEach((sel) => (root?.querySelector(sel) as HTMLElement | null)?.click());
    const input = root?.querySelector('.es-search input') as HTMLInputElement | null;
    if (input && q) {
      input.value = q;
      input.dispatchEvent(new Event('input'));
    }
  }, [out, ready, schedule.style.defaultView]);

  useEffect(() => {
    const doc = frame.current?.contentDocument;
    const page = doc?.getElementById('page');
    if (page) page.textContent = `html,body{margin:0}body{padding:16px;background:${props.pageBg};font-family:system-ui,sans-serif}`;
  }, [props.pageBg, ready]);

  useEffect(() => {
    const doc = frame.current?.contentDocument;
    const st = doc?.getElementById('editor');
    if (!st) return;
    const sel = props.selectedId ? `[data-id="${CSS.escape(props.selectedId)}"]{outline:3px solid #ff2bd6!important;outline-offset:1px}` : '';
    st.textContent = `[data-id]{cursor:pointer}[data-id]:hover{outline:2px dashed rgba(127,127,127,.8);outline-offset:1px}${sel}`;
  }, [props.selectedId, ready]);

  const onLoad = () => {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    doc.addEventListener('click', (e) => {
      const el = (e.target as Element | null)?.closest?.('[data-id]');
      if (el) onSelect.current(el.getAttribute('data-id')!);
    });
    // Forward editor hotkeys typed while the preview has focus.
    doc.addEventListener('keydown', handleHotkey);
    // Size the iframe to its content so the preview pane is the only scroller
    // (no nested scrollbars, no scroll hand-off at the inner edge).
    const fit = () => {
      if (frame.current) frame.current.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`;
    };
    new ResizeObserver(fit).observe(doc.body);
    fit();
    setReady(true);
  };

  const width = DEVICES.find((d) => d.id === props.device)?.width;
  const kb = (out.snippet.length / 1024).toFixed(1);

  return (
    <div className="preview">
      <div className="preview-bar">
        <div className="seg" role="group" aria-label="Preview size">
          {DEVICES.map((d) => (
            <button type="button" key={d.id} className={props.device === d.id ? 'on' : ''} onClick={() => props.setDevice(d.id)} title="Cycle with D">
              {d.label}
            </button>
          ))}
        </div>
        <label className="page-bg" title="Simulated website background behind the embed">
          Page
          <input type="color" value={props.pageBg} onChange={(e) => props.setPageBg(e.target.value)} />
        </label>
        <span className="muted small">
          {kb} KB · click an event to edit it
        </span>
      </div>
      <div className="preview-stage">
        <div className="frame-wrap" style={{ width: width ? `${width}px` : '100%' }}>
          <iframe ref={frame} title="Schedule preview" srcDoc={SHELL} onLoad={onLoad} />
        </div>
      </div>
    </div>
  );
}
