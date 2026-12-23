import { useEffect, useMemo, useRef, useState } from 'react';
import type { Schedule } from '@embed-sched/core';
import { renderEmbed, renderStandalonePage } from '@embed-sched/embed';
import { listSchedules, type ScheduleSummary } from '@embed-sched/storage';
import { prettyKey, type Hotkey } from '../hotkeys';
import { copyText, download, slugify, timeAgo } from '../util';
import { Kbd, Modal } from './ui';

export function HelpModal({ hotkeys, onClose }: { hotkeys: Hotkey[]; onClose: () => void }) {
  const groups = useMemo(() => {
    const m = new Map<string, Hotkey[]>();
    for (const h of hotkeys) m.set(h.group, [...(m.get(h.group) ?? []), h]);
    return [...m];
  }, [hotkeys]);
  return (
    <Modal title="Keyboard shortcuts" onClose={onClose}>
      <div className="help-grid">
        {groups.map(([g, list]) => (
          <div key={g}>
            <h3>{g}</h3>
            <dl>
              {list.map((h) => (
                <div className="help-row" key={h.label}>
                  <dt>{h.label}</dt>
                  <dd>
                    {h.keys.map((k, i) => (
                      <span key={k}>
                        {i > 0 && <span className="muted"> or </span>}
                        <Kbd combo={prettyKey(k)} />
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="muted small">Single-key shortcuts are ignored while typing in a field. Press Esc to leave a field.</p>
    </Modal>
  );
}

export function EmbedModal({ schedule, onClose, toast }: { schedule: Schedule; onClose: () => void; toast: (m: string) => void }) {
  const out = useMemo(() => renderEmbed(schedule), [schedule]);
  const base = slugify(schedule.name);
  return (
    <Modal title="Embed code" onClose={onClose} wide>
      <ol className="steps">
        <li>Copy the code below.</li>
        <li>
          In Squarespace, edit the page → <b>Add block</b> → <b>Code</b>. Set it to <b>HTML</b>, untick <b>Display source</b>, and paste.
        </li>
        <li>Save. Any other site works the same way: paste it where HTML is allowed.</li>
      </ol>
      <textarea className="code" readOnly value={out.snippet} onFocus={(e) => e.currentTarget.select()} />
      <div className="modal-actions">
        <span className="muted small">
          {(out.snippet.length / 1024).toFixed(1)} KB · self-contained, no external files
          {out.head ? ' (except Google fonts)' : ''}
        </span>
        <button type="button" className="btn" onClick={() => download(`${base}.embed.html`, out.snippet, 'text/html')}>
          Download snippet
        </button>
        <button type="button" className="btn" onClick={() => download(`${base}.html`, renderStandalonePage(schedule), 'text/html')}>
          Download full page
        </button>
        <button
          type="button"
          className="btn primary"
          onClick={async () => toast((await copyText(out.snippet)) ? 'Embed code copied' : 'Copy failed: select the text and copy it')}
        >
          Copy code
        </button>
      </div>
      <p className="muted small">
        The schedule is plain HTML, so it still shows if a site blocks scripts. Only the tabs, filters and search need JavaScript. Some
        Squarespace plans strip scripts from Code blocks; if the buttons do nothing, check your plan or hide them under Embed controls. Paste the new code again whenever you change the schedule.
      </p>
    </Modal>
  );
}

export function LibraryModal(props: {
  currentId: string;
  onClose: () => void;
  onOpen: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: (kind: 'blank' | 'example') => void;
  onImport: () => void;
  onBackup: () => void;
  refreshKey: number;
}) {
  const [items, setItems] = useState<ScheduleSummary[] | null>(null);
  useEffect(() => {
    listSchedules().then(setItems).catch(() => setItems([]));
  }, [props.refreshKey]);
  // Select the open schedule once, when it first appears in the list.
  const currentRef = useRef<HTMLButtonElement>(null);
  const didSelect = useRef(false);
  useEffect(() => {
    if (didSelect.current || !currentRef.current) return;
    didSelect.current = true;
    currentRef.current.focus({ preventScroll: true });
    currentRef.current.scrollIntoView({ block: 'center' });
  }, [items]);
  return (
    <Modal title="Saved schedules" onClose={props.onClose} wide>
      <div className="lib-actions">
        <button type="button" className="btn primary" onClick={() => props.onNew('blank')}>
          + New blank
        </button>
        <button type="button" className="btn" onClick={() => props.onNew('example')}>
          + New from example
        </button>
        <span className="spacer" />
        <button type="button" className="btn" onClick={props.onImport}>
          Import…
        </button>
        <button type="button" className="btn" onClick={props.onBackup} title="Download every saved schedule as one file">
          Back up all
        </button>
      </div>
      <p className="muted small">Saved in this browser (IndexedDB). Export or back up to move schedules to another device.</p>
      <ul className="lib">
        {items === null && <li className="muted">Loading…</li>}
        {items?.length === 0 && <li className="muted">Nothing saved yet.</li>}
        {items?.map((it) => (
          <li key={it.id} className={it.id === props.currentId ? 'current' : ''}>
            <button
              type="button"
              className="lib-open"
              ref={it.id === props.currentId ? currentRef : undefined}
              aria-current={it.id === props.currentId ? 'true' : undefined}
              onClick={() => props.onOpen(it.id)}
            >
              <span className="lib-name">{it.name || 'Untitled'}</span>
              <span className="muted small">
                {it.days} days · {it.events} events · edited {timeAgo(it.updatedAt)}
                {it.id === props.currentId ? ' · open now' : ''}
              </span>
            </button>
            <button type="button" className="btn sm" onClick={() => props.onDuplicate(it.id)}>
              Duplicate
            </button>
            <button
              type="button"
              className="btn sm danger"
              onClick={() => {
                if (confirm(`Delete "${it.name}" from this browser? This cannot be undone.`)) props.onDelete(it.id);
              }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
