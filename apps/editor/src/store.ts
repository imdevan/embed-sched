import { useCallback, useRef, useState } from 'react';
import { linkDayDates, type Schedule } from '@embed-sched/core';

const HISTORY_LIMIT = 100;
const COALESCE_MS = 600;

/**
 * Schedule state with undo/redo. `update` receives a mutable draft copy.
 * History lives in refs (not inside setState updaters) so StrictMode's double
 * invocation can't corrupt it.
 */
export function useScheduleState(initial: Schedule) {
  const [schedule, setSchedule] = useState(initial);
  const current = useRef(initial);
  const past = useRef<Schedule[]>([]);
  const future = useRef<Schedule[]>([]);
  const lastPush = useRef(0);

  const commit = (s: Schedule) => {
    current.current = s;
    setSchedule(s);
  };

  const update = useCallback((fn: (draft: Schedule) => void) => {
    const prev = current.current;
    const draft = structuredClone(prev);
    fn(draft);
    // Linked dates: the first position keeps the start date, even when days are reordered or deleted.
    const sameFirst = draft.days[0]?.id === prev.days[0]?.id;
    linkDayDates(draft, sameFirst ? draft.days[0]?.date : prev.days[0]?.date);
    const now = Date.now();
    draft.updatedAt = now;
    if (now - lastPush.current > COALESCE_MS) {
      past.current.push(prev);
      if (past.current.length > HISTORY_LIMIT) past.current.shift();
    }
    lastPush.current = now;
    future.current = [];
    commit(draft);
  }, []);

  /** Replace the whole schedule (open/new/import) and reset history. */
  const replace = useCallback((s: Schedule) => {
    past.current = [];
    future.current = [];
    lastPush.current = 0;
    commit(s);
  }, []);

  const undo = useCallback(() => {
    const prev = past.current.pop();
    if (!prev) return false;
    future.current.push(current.current);
    lastPush.current = 0;
    commit({ ...prev, updatedAt: Date.now() });
    return true;
  }, []);

  const redo = useCallback(() => {
    const next = future.current.pop();
    if (!next) return false;
    past.current.push(current.current);
    lastPush.current = 0;
    commit({ ...next, updatedAt: Date.now() });
    return true;
  }, []);

  return {
    schedule,
    update,
    replace,
    undo,
    redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
  };
}
