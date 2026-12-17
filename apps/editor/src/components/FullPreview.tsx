import { useEffect, useMemo, useRef } from 'react';
import type { Schedule } from '@embed-sched/core';
import { renderStandalonePage } from '@embed-sched/embed';
import { handleHotkey } from '../hotkeys';
import { Kbd } from './ui';

/** Full-window preview of the embed as it would appear on a real page, without editor chrome. */
export function FullPreview({ schedule, pageBg, onClose }: { schedule: Schedule; pageBg: string; onClose: () => void }) {
  const html = useMemo(() => renderStandalonePage(schedule, { pageBackground: pageBg, padding: 24 }), [schedule, pageBg]);
  const frame = useRef<HTMLIFrameElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    backBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Forward hotkeys (Esc / P) pressed while the preview page has focus.
  const onLoad = () => frame.current?.contentDocument?.addEventListener('keydown', handleHotkey);

  return (
    <div className="full-preview" role="dialog" aria-modal="true" aria-label="Full page preview">
      <iframe ref={frame} title="Full page preview" srcDoc={html} onLoad={onLoad} />
      <button ref={backBtn} type="button" className="btn full-preview-back" onClick={onClose} title="Back to editor (Esc)">
        ← Back to editor <Kbd combo={['Esc']} />
      </button>
    </div>
  );
}
