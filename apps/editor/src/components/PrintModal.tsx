import { useEffect, useMemo, useRef, useState } from 'react';
import type { Schedule } from '@embed-sched/core';
import { DEFAULT_PRINT, PAPER_SIZES, paperSize, renderPrintPage, type PrintOptions } from '@embed-sched/embed';
import { usePersistentState } from '../persist';
import { Field, Modal, Select } from './ui';

const MM_PX = 96 / 25.4;

type PrintWindow = Window & { esReady?: Promise<number[]> };

/** Pick a paper size (remembered), preview the sheet(s), then print or save as PDF. */
export function PrintModal({ schedule, onClose }: { schedule: Schedule; onClose: () => void }) {
  const [saved, setOpts] = usePersistentState<PrintOptions>('embed-sched:print', DEFAULT_PRINT);
  const opts: PrintOptions = { ...DEFAULT_PRINT, ...saved };
  const set = (patch: Partial<PrintOptions>) => setOpts({ ...opts, ...patch });
  const html = useMemo(() => renderPrintPage(schedule, opts), [schedule, opts.paper, opts.orientation, opts.layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const { w, h, paper } = paperSize(opts);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scales, setScales] = useState<number[] | null>(null);

  useEffect(() => setScales(null), [html]);

  const onLoad = async () => {
    const f = frame.current;
    const win = f?.contentWindow as PrintWindow | null;
    if (!f || !win?.esReady) return;
    const z = await win.esReady;
    // Shrink the real-size sheets to fit the preview box (screen only; print ignores it).
    const zoom = (f.clientWidth - 20) / (w * MM_PX + 48);
    win.document.body.style.setProperty('--preview-zoom', String(Math.min(1, zoom)));
    setScales(z);
  };

  const print = () => {
    const win = frame.current?.contentWindow;
    if (!win) return;
    // Browsers name the PDF after the page title.
    const prev = document.title;
    document.title = `${schedule.title || schedule.name} - ${paper.label.split(' (')[0]}`;
    win.focus();
    win.print();
    document.title = prev;
  };

  const sheets = scales?.length ?? 0;
  const minScale = scales ? Math.min(...scales) : 0;
  const inches = (mm: number) => +(mm / 25.4).toFixed(1);

  return (
    <Modal title="Print / PDF" onClose={onClose} wide>
      <div className="print-opts">
        <Field label="Paper size">
          <Select value={paper.id} onChange={(v) => set({ paper: v })} options={PAPER_SIZES.map((p) => ({ value: p.id, label: p.label }))} />
        </Field>
        <Field label="Orientation">
          <div className="seg">
            {(['portrait', 'landscape'] as const).map((o) => (
              <button key={o} type="button" className={opts.orientation === o ? 'on' : ''} onClick={() => set({ orientation: o })}>
                {o === 'portrait' ? 'Portrait' : 'Landscape'}
              </button>
            ))}
          </div>
        </Field>
        <Field label="Pages">
          <div className="seg">
            <button type="button" className={opts.layout === 'one' ? 'on' : ''} onClick={() => set({ layout: 'one' })}>
              All on one sheet
            </button>
            <button
              type="button"
              className={opts.layout === 'day' ? 'on' : ''}
              onClick={() => set({ layout: 'day' })}
              disabled={schedule.days.length < 2}
            >
              One sheet per day
            </button>
          </div>
        </Field>
      </div>
      <div className="print-preview">
        <iframe ref={frame} title="Print preview" srcDoc={html} onLoad={onLoad} />
      </div>
      <div className="modal-actions">
        <span className="muted small">
          {Math.round(w)} × {Math.round(h)} mm ({inches(w)} × {inches(h)} in)
          {scales
            ? ` · ${sheets} sheet${sheets === 1 ? '' : 's'} · text at ${Math.round(minScale * 100)}% of on-screen size`
            : ' · laying out…'}
        </span>
        <button type="button" className="btn primary" onClick={print} disabled={!scales}>
          Print / Save as PDF
        </button>
      </div>
      <p className="muted small">
        In the print dialog, pick <b>Save as PDF</b> as the destination to get a {paper.label.split(' (')[0]} PDF. Leave the scale at
        100% and margins at Default. In Firefox, also tick <b>Print backgrounds</b>.
        {minScale > 0 && minScale < 0.8 ? ' The text is small at this size: try a larger paper size or one sheet per day.' : ''}
      </p>
    </Modal>
  );
}
