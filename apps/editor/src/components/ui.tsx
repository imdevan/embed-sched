import { useEffect, useRef, useState, type ReactNode } from 'react';
import { normalizeHex } from '@embed-sched/core';

export function Section(props: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(props.defaultOpen ?? true);
  return (
    <section className={`sec ${open ? 'open' : ''}`}>
      <header className="sec-head">
        <button type="button" className="sec-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="chev" aria-hidden>
            ▸
          </span>
          {props.title}
          {props.count !== undefined && <span className="count">{props.count}</span>}
        </button>
        {props.actions && <div className="sec-actions">{props.actions}</div>}
      </header>
      {open && <div className="sec-body">{props.children}</div>}
    </section>
  );
}

export function Field(props: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`field ${props.wide ? 'wide' : ''}`}>
      <span className="field-label">
        {props.label}
        {props.hint && <span className="hint">{props.hint}</span>}
      </span>
      {props.children}
    </label>
  );
}

export function TextInput(props: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  return (
    <input
      ref={props.inputRef}
      type="text"
      value={props.value}
      placeholder={props.placeholder}
      autoFocus={props.autoFocus}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
}

export function TextArea(props: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={props.value}
      rows={props.rows ?? 2}
      placeholder={props.placeholder}
      onChange={(e) => props.onChange(e.target.value)}
    />
  );
}

export function NumberInput(props: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (n: number) => Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, n));
  const commit = (raw: string) => {
    const n = Number(raw);
    if (raw.trim() !== '' && Number.isFinite(n)) props.onChange(clamp(n));
    setDraft(null);
  };
  return (
    <div className="num">
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
      />
      <span className="num-val">
        <input
          type="number"
          min={props.min}
          max={props.max}
          step={props.step ?? 1}
          value={draft ?? String(props.value)}
          onChange={(e) => {
            const raw = e.target.value;
            setDraft(raw);
            const n = Number(raw);
            if (raw.trim() !== '' && Number.isFinite(n) && n === clamp(n)) props.onChange(n);
          }}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') {
              setDraft(null);
              e.currentTarget.blur();
            }
          }}
        />
        {props.suffix}
      </span>
    </div>
  );
}

export function Toggle(props: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
      <span className="switch" aria-hidden />
      <span>
        {props.label}
        {props.hint && <span className="hint block">{props.hint}</span>}
      </span>
    </label>
  );
}

export function Select<T extends string>(props: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <select value={props.value} onChange={(e) => props.onChange(e.target.value as T)}>
      {props.options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Colour swatch + hex text box (hex box accepts pasted values). */
export function ColorField(props: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(props.value);
  useEffect(() => setText(props.value), [props.value]);
  return (
    <div className="color-field">
      <input type="color" value={normalizeHex(props.value)} onChange={(e) => props.onChange(e.target.value)} aria-label={props.label} />
      <span className="color-label">{props.label}</span>
      <input
        className="hex"
        value={text}
        spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          const v = normalizeHex(e.target.value, '');
          if (v) props.onChange(v);
        }}
        onBlur={() => setText(props.value)}
      />
    </div>
  );
}


export function Kbd({ combo }: { combo: string[] }) {
  return (
    <span className="kbd-combo">
      {combo.map((k, i) => (
        <kbd key={i}>{k}</kbd>
      ))}
    </span>
  );
}

export function Modal(props: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && props.onClose()}>
      <div className={`modal ${props.wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={props.title} tabIndex={-1} ref={ref}>
        <header className="modal-head">
          <h2>{props.title}</h2>
          <button type="button" className="icon-btn" onClick={props.onClose} aria-label="Close" title="Close (Esc)">
            ✕
          </button>
        </header>
        <div className="modal-body">{props.children}</div>
      </div>
    </div>
  );
}

export function move<T>(list: T[], index: number, delta: number): void {
  const j = index + delta;
  if (j < 0 || j >= list.length) return;
  const [item] = list.splice(index, 1);
  list.splice(j, 0, item);
}
