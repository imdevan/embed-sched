import { normalizeSchedule, type Schedule } from '@embed-sched/core';

/** Stored schedules may predate newer fields; fill defaults the same way imports do. */
function upgrade(s: unknown): Schedule | undefined {
  try {
    return s ? normalizeSchedule(s) : undefined;
  } catch {
    return undefined;
  }
}

const DB_NAME = 'embed-sched';
const DB_VERSION = 1;
const STORE = 'schedules';

export interface ScheduleSummary {
  id: string;
  name: string;
  updatedAt: number;
  createdAt: number;
  days: number;
  events: number;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        let result: T;
        if (req) req.onsuccess = () => (result = req.result);
        t.oncomplete = () => resolve(result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      }),
  );
}

export function saveSchedule(s: Schedule): Promise<void> {
  return tx('readwrite', (st) => {
    st.put(s);
  });
}

export function saveSchedules(list: Schedule[]): Promise<void> {
  return tx('readwrite', (st) => {
    for (const s of list) st.put(s);
  });
}

export function getSchedule(id: string): Promise<Schedule | undefined> {
  return tx<unknown>('readonly', (st) => st.get(id)).then(upgrade);
}

export function getAllSchedules(): Promise<Schedule[]> {
  return tx<unknown[]>('readonly', (st) => st.getAll()).then((l) =>
    l.map(upgrade).filter((s): s is Schedule => !!s).sort((a, b) => b.updatedAt - a.updatedAt),
  );
}

export async function listSchedules(): Promise<ScheduleSummary[]> {
  const all = await getAllSchedules();
  return all.map((s) => ({
    id: s.id,
    name: s.name,
    updatedAt: s.updatedAt,
    createdAt: s.createdAt,
    days: s.days.length,
    events: s.events.length,
  }));
}

export function deleteSchedule(id: string): Promise<void> {
  return tx('readwrite', (st) => {
    st.delete(id);
  });
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

const LAST_KEY = 'embed-sched:last';
export const lastOpened = {
  get: (): string | null => {
    try {
      return localStorage.getItem(LAST_KEY);
    } catch {
      return null;
    }
  },
  set: (id: string) => {
    try {
      localStorage.setItem(LAST_KEY, id);
    } catch {
      /* ignore */
    }
  },
};
