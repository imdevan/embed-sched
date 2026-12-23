import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  blankSchedule,
  cloneWithNewIds,
  sampleSchedule,
  eventRange,
  exportBackup,
  exportSchedule,
  newEvent,
  parseImport,
  toTimeString,
  type Schedule,
} from '@embed-sched/core';
import {
  deleteSchedule,
  getAllSchedules,
  getSchedule,
  lastOpened,
  requestPersistence,
  saveSchedule,
  saveSchedules,
} from '@embed-sched/storage';
import { LeftPanel } from './components/LeftPanel';
import { EmbedModal, HelpModal, LibraryModal } from './components/Modals';
import { DEVICES, Preview, type Device } from './components/Preview';
import { FullPreview } from './components/FullPreview';
import { PrintModal } from './components/PrintModal';
import { RightPanel } from './components/RightPanel';
import { useHotkeys, type Hotkey } from './hotkeys';
import { useScheduleState } from './store';
import { download, pickFile, slugify } from './util';
import { Kbd } from './components/ui';
import { usePersistentState } from './persist';

type ModalKind = null | 'help' | 'library' | 'embed' | 'print';
type SaveState = 'saved' | 'saving' | 'error';

export function App() {
  const [boot, setBoot] = useState<Schedule | null>(null);
  useEffect(() => {
    (async () => {
      try {
        const id = lastOpened.get();
        let s = id ? await getSchedule(id) : undefined;
        if (!s) s = (await getAllSchedules())[0];
        if (!s) {
          s = sampleSchedule();
          await saveSchedule(s);
        }
        setBoot(s);
      } catch (err) {
        console.error(err);
        setBoot(sampleSchedule());
      }
      requestPersistence();
    })();
  }, []);
  if (!boot) return <div className="boot">Loading…</div>;
  return <Editor initial={boot} />;
}

function Editor({ initial }: { initial: Schedule }) {
  const { schedule, update, replace, undo, redo, canUndo, canRedo } = useScheduleState(initial);
  const [leftOpen, setLeftOpen] = usePersistentState('embed-sched:left', true);
  const [rightOpen, setRightOpen] = usePersistentState('embed-sched:right', true);
  const [device, setDevice] = usePersistentState<Device>('embed-sched:device', 'desktop');
  const [pageBg, setPageBg] = usePersistentState('embed-sched:pagebg', '#1b1c1f');
  const [modal, setModal] = useState<ModalKind>(null);
  const [fullPreview, setFullPreview] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dayFilter, setDayFilter] = useState('');
  const [query, setQuery] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [libKey, setLibKey] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<number>(0);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Autosave to IndexedDB
  const saveNow = useCallback(async (s: Schedule) => {
    setSaveState('saving');
    try {
      await saveSchedule(s);
      lastOpened.set(s.id);
      setSaveState('saved');
    } catch (err) {
      console.error(err);
      setSaveState('error');
    }
  }, []);
  useEffect(() => {
    setSaveState('saving');
    const t = setTimeout(() => saveNow(schedule), 500);
    return () => clearTimeout(t);
  }, [schedule, saveNow]);

  useEffect(() => {
    document.title = `${schedule.name || 'Untitled'} · Schedule Embed Builder`;
  }, [schedule.name]);

  const open = useCallback(
    async (s: Schedule) => {
      replace(s);
      setSelectedId(null);
      setDayFilter('');
      setQuery('');
      lastOpened.set(s.id);
    },
    [replace],
  );

  const showInLibrary = async () => {
    setModal('library');
    if (saveState === 'saved') return;
    // Flush the pending autosave so the library lists the latest version.
    await saveNow(schedule);
    setLibKey((k) => k + 1);
  };

  const openById = async (id: string) => {
    await saveSchedule(schedule);
    const s = await getSchedule(id);
    if (s) {
      open(s);
      setModal(null);
      toast(`Opened "${s.name}"`);
    }
  };

  const createNew = async (kind: 'blank' | 'example') => {
    await saveSchedule(schedule);
    const s = kind === 'blank' ? blankSchedule() : sampleSchedule();
    await saveSchedule(s);
    open(s);
    setModal(null);
    toast(kind === 'blank' ? 'New schedule created' : 'Example schedule created');
  };

  const doImport = async () => {
    const file = await pickFile('.json,application/json');
    if (!file) return;
    try {
      const imported = parseImport(await file.text());
      if (!imported.length) throw new Error('The file contains no schedules.');
      const existing = new Set((await getAllSchedules()).map((s) => s.id));
      // Never silently overwrite a saved schedule: clashing ids become copies.
      const ready = imported.map((s) => (existing.has(s.id) ? cloneWithNewIds(s, `${s.name} (imported)`) : s));
      await saveSchedule(schedule);
      await saveSchedules(ready);
      open(ready[0]);
      setModal(null);
      setLibKey((k) => k + 1);
      toast(ready.length === 1 ? `Imported "${ready[0].name}"` : `Imported ${ready.length} schedules`);
    } catch (err) {
      toast(`Import failed: ${(err as Error).message}`);
    }
  };

  const exportJson = () => {
    download(`${slugify(schedule.name)}.schedule.json`, exportSchedule(schedule));
    toast('Schedule exported as JSON');
  };

  const backupAll = async () => {
    await saveSchedule(schedule);
    const all = await getAllSchedules();
    download(`schedules-backup-${new Date().toISOString().slice(0, 10)}.json`, exportBackup(all));
    toast(`Backed up ${all.length} schedule(s)`);
  };

  const duplicate = async (id: string) => {
    await saveSchedule(schedule);
    const src = id === schedule.id ? schedule : await getSchedule(id);
    if (!src) return;
    const copy = cloneWithNewIds(src, `${src.name} (copy)`);
    await saveSchedule(copy);
    setLibKey((k) => k + 1);
    toast(`Duplicated "${src.name}"`);
  };

  const remove = async (id: string) => {
    await deleteSchedule(id);
    if (id === schedule.id) {
      const rest = await getAllSchedules();
      const next = rest[0] ?? blankSchedule();
      if (!rest.length) await saveSchedule(next);
      open(next);
    }
    setLibKey((k) => k + 1);
    toast('Deleted');
  };

  const addEvent = () => {
    const day = schedule.days.find((d) => d.id === dayFilter) ?? schedule.days[0];
    if (!day) return toast('Add a day first');
    const last = schedule.events
      .filter((e) => e.dayId === day.id)
      .map((e) => eventRange(e.start, e.end, day.dayStart)[1])
      .sort((a, b) => b - a)[0];
    const start = last ?? 600;
    const ev = newEvent({
      dayId: day.id,
      start: toTimeString(start),
      end: toTimeString(start + 60),
      categoryId: schedule.categories[0]?.id ?? '',
      roomIds: day.roomIds.slice(0, 1),
    });
    update((d) => void d.events.push(ev));
    setLeftOpen(true);
    setQuery('');
    setSelectedId(ev.id);
  };

  const selectFromPreview = (id: string) => {
    setLeftOpen(true);
    setQuery('');
    const ev = schedule.events.find((e) => e.id === id);
    if (ev && dayFilter && ev.dayId !== dayFilter) setDayFilter(ev.dayId);
    setSelectedId(id);
  };

  const hotkeys: Hotkey[] = useMemo(
    () => [
      { group: 'Panels', label: 'Toggle event panel', keys: ['[', 'alt+['], run: () => setLeftOpen((v) => !v) },
      { group: 'Panels', label: 'Toggle style panel', keys: [']', 'alt+]'], run: () => setRightOpen((v) => !v) },
      {
        group: 'Panels',
        label: 'Focus preview (hide both)',
        keys: ['\\', 'alt+\\'],
        run: () => {
          const anyOpen = leftOpen || rightOpen;
          setLeftOpen(!anyOpen);
          setRightOpen(!anyOpen);
        },
      },
      {
        group: 'Panels',
        label: 'Cycle preview size',
        keys: ['d'],
        run: () => setDevice((d) => DEVICES[(DEVICES.findIndex((x) => x.id === d) + 1) % DEVICES.length].id),
      },
      { group: 'Panels', label: 'Full page preview', keys: ['p'], run: () => setFullPreview((v) => !v) },
      { group: 'Events', label: 'New event', keys: ['n', 'alt+n'], run: addEvent },
      {
        group: 'Events',
        label: 'Filter events',
        keys: ['/'],
        run: () => {
          setLeftOpen(true);
          setTimeout(() => searchRef.current?.focus(), 0);
        },
      },
      { group: 'Events', label: 'Show day 1–9 / all days', keys: ['alt+1…9', 'alt+0'], helpOnly: true, run: () => {} },
      { group: 'Events', label: 'Leave field / close event / dialog', keys: ['escape'], helpOnly: true, run: () => {} },
      { group: 'Edit', label: 'Undo', keys: ['mod+z'], inInputs: false, run: () => void (undo() || toast('Nothing to undo')) },
      { group: 'Edit', label: 'Redo', keys: ['mod+shift+z', 'mod+y'], inInputs: false, run: () => void (redo() || toast('Nothing to redo')) },
      {
        group: 'File',
        label: 'Save now',
        keys: ['mod+s'],
        run: () => saveNow(schedule).then(() => toast('Saved to this browser')),
      },
      { group: 'File', label: 'Get embed code', keys: ['mod+e'], run: () => setModal('embed') },
      { group: 'File', label: 'Print / PDF', keys: ['mod+p'], run: () => setModal('print') },
      { group: 'File', label: 'Saved schedules', keys: ['mod+o'], run: () => setModal('library') },
      { group: 'File', label: 'Import JSON', keys: ['mod+i'], run: doImport },
      { group: 'File', label: 'Export JSON', keys: ['mod+shift+s'], run: exportJson },
      { group: 'Help', label: 'Show shortcuts', keys: ['?'], run: () => setModal((m) => (m === 'help' ? null : 'help')) },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schedule, leftOpen, rightOpen, dayFilter],
  );

  // Real handlers for the rows above that are listed for help only.
  const extraKeys: Hotkey[] = useMemo(
    () => [
      ...Array.from({ length: 9 }, (_, i) => ({
        group: '',
        label: `day ${i + 1}`,
        keys: [`alt+${i + 1}`],
        run: () => {
          const d = schedule.days[i];
          if (d) {
            setLeftOpen(true);
            setDayFilter(d.id);
          }
        },
      })),
      { group: '', label: 'all days', keys: ['alt+0'], run: () => setDayFilter('') },
      {
        group: '',
        label: 'escape',
        keys: ['escape'],
        run: () => {
          const el = document.activeElement as HTMLElement | null;
          if (modal) setModal(null);
          else if (fullPreview) setFullPreview(false);
          else if (el && el !== document.body && /INPUT|TEXTAREA|SELECT/.test(el.tagName)) el.blur();
          else setSelectedId(null);
        },
      },
    ],
    [schedule.days, modal, fullPreview],
  );

  const allKeys = useMemo(() => [...extraKeys, ...hotkeys], [hotkeys, extraKeys]);
  // While a dialog is open only Esc, ?, save and print stay active.
  // While full preview is open only Esc and P (back) stay active.
  useHotkeys(
    modal
      ? allKeys.filter((h) => h.keys.some((k) => k === 'escape' || k === '?' || k === 'mod+s' || k === 'mod+p'))
      : fullPreview
        ? allKeys.filter((h) => h.keys.some((k) => k === 'escape' || k === 'p'))
        : allKeys,
  );

  const layout = `app ${leftOpen ? '' : 'left-closed'} ${rightOpen ? '' : 'right-closed'}`;

  return (
    <div className={layout}>
      <header className="topbar">
        <div className="brand" title="Schedule Embed Builder">
          <img src="./icon.svg" alt="" width={22} height={22} />
        </div>
        <button type="button" className={`icon-btn panel-tg ${leftOpen ? 'on' : ''}`} onClick={() => setLeftOpen(!leftOpen)} title="Toggle event panel ( [ )">
          ◧
        </button>
        <input className="name" value={schedule.name} onChange={(e) => update((d) => void (d.name = e.target.value))} aria-label="Schedule name" />
        <button
          type="button"
          className={`save-state ${saveState}`}
          onClick={showInLibrary}
          title="Changes save automatically to this browser. Click to show this schedule in the library"
        >
          {saveState === 'saved' ? '● Saved' : saveState === 'saving' ? '○ Saving…' : '⚠ Not saved'}
        </button>
        <div className="tb-group">
          <button type="button" className="icon-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl/⌘+Z)">
            ↶
          </button>
          <button type="button" className="icon-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl/⌘+Shift+Z)">
            ↷
          </button>
        </div>
        <span className="spacer" />
        <button type="button" className="btn ghost" onClick={() => setModal('library')} title="Saved schedules (Ctrl/⌘+O)">
          Library
        </button>
        <button type="button" className="btn ghost" onClick={doImport} title="Import JSON (Ctrl/⌘+I)">
          Import
        </button>
        <button type="button" className="btn ghost" onClick={exportJson} title="Export JSON (Ctrl/⌘+Shift+S)">
          Export
        </button>
        <button type="button" className="btn ghost" onClick={() => setFullPreview(true)} title="Full page preview (P)">
          Preview
        </button>
        <button type="button" className="btn ghost" onClick={() => setModal('print')} title="Print or save as PDF (Ctrl/⌘+P)">
          Print
        </button>
        <button type="button" className="btn primary" onClick={() => setModal('embed')} title="Get embed code (Ctrl/⌘+E)">
          {'</>'} Embed code
        </button>
        <button type="button" className="icon-btn" onClick={() => setModal('help')} title="Keyboard shortcuts (?)">
          ?
        </button>
        <button type="button" className={`icon-btn panel-tg ${rightOpen ? 'on' : ''}`} onClick={() => setRightOpen(!rightOpen)} title="Toggle style panel ( ] )">
          ◨
        </button>
      </header>

      <aside className="panel left" aria-label="Events" aria-hidden={!leftOpen}>
        <div className="panel-title">
          <span>Events &amp; content</span>
          <button type="button" className="icon-btn" onClick={() => setLeftOpen(false)} title="Collapse ( [ )">
            «
          </button>
        </div>
        {leftOpen && (
          <LeftPanel
            schedule={schedule}
            update={update}
            selectedId={selectedId}
            setSelectedId={setSelectedId}
            dayFilter={dayFilter}
            setDayFilter={setDayFilter}
            query={query}
            setQuery={setQuery}
            searchRef={searchRef}
          />
        )}
      </aside>
      {!leftOpen && (
        <button type="button" className="rail left" onClick={() => setLeftOpen(true)} title="Show event panel ( [ )">
          <span>Events</span> <Kbd combo={['[']} />
        </button>
      )}

      <main className="center">
        <Preview
          schedule={schedule}
          device={device}
          setDevice={setDevice}
          pageBg={pageBg}
          setPageBg={setPageBg}
          selectedId={selectedId}
          onSelectEvent={selectFromPreview}
        />
      </main>

      <aside className="panel right" aria-label="Style" aria-hidden={!rightOpen}>
        <div className="panel-title">
          <span>Style</span>
          <button type="button" className="icon-btn" onClick={() => setRightOpen(false)} title="Collapse ( ] )">
            »
          </button>
        </div>
        {rightOpen && <RightPanel schedule={schedule} update={update} />}
      </aside>
      {!rightOpen && (
        <button type="button" className="rail right" onClick={() => setRightOpen(true)} title="Show style panel ( ] )">
          <span>Style</span> <Kbd combo={[']']} />
        </button>
      )}

      {fullPreview && <FullPreview schedule={schedule} pageBg={pageBg} onClose={() => setFullPreview(false)} />}
      {modal === 'help' && <HelpModal hotkeys={hotkeys} onClose={() => setModal(null)} />}
      {modal === 'embed' && <EmbedModal schedule={schedule} onClose={() => setModal(null)} toast={toast} />}
      {modal === 'print' && <PrintModal schedule={schedule} onClose={() => setModal(null)} />}
      {modal === 'library' && (
        <LibraryModal
          currentId={schedule.id}
          refreshKey={libKey}
          onClose={() => setModal(null)}
          onOpen={openById}
          onDuplicate={duplicate}
          onDelete={remove}
          onNew={createNew}
          onImport={doImport}
          onBackup={backupAll}
        />
      )}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
