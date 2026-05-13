import { useState, useCallback } from 'react';
import type { StandupEntry, EntryDraft } from '../types';

const STORAGE_KEY = 'standuplog_entries';

const DEMO_ENTRIES: StandupEntry[] = [
  {
    id: '1',
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    yesterday: 'Fixed the price rendering bug in the product dashboard. Pushed the fix and redeployed to Vercel.',
    today: 'Refactor TimbuCloud cart logic into a proper Context API. Should improve re-renders and make it easier to test.',
    blockers: 'None today.',
    mood: 4,
    tags: ['react', 'bugfix', 'deployment'],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: '2',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    yesterday: 'Extracted CartContext from App.js. All components now use useCart() hook. App.js is routing-only.',
    today: 'Start building TaskFlow API — set up Django project, models, serializers, and service layer.',
    blockers: 'Need to decide between SQLite for dev vs PostgreSQL from day one.',
    mood: 5,
    tags: ['django', 'backend', 'architecture'],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

function loadEntries(): StandupEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEMO_ENTRIES;
  } catch {
    return DEMO_ENTRIES;
  }
}

function saveEntries(entries: StandupEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage quota exceeded — degrade silently
  }
}

export function useEntries() {
  const [entries, setEntries] = useState<StandupEntry[]>(loadEntries);

  const addEntry = useCallback((draft: EntryDraft): StandupEntry => {
    const entry: StandupEntry = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setEntries(prev => {
      const next = [entry, ...prev];
      saveEntries(next);
      return next;
    });
    return entry;
  }, []);

  const updateEntry = useCallback((id: string, patch: Partial<EntryDraft>): void => {
    setEntries(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...patch } : e);
      saveEntries(next);
      return next;
    });
  }, []);

  const deleteEntry = useCallback((id: string): void => {
    setEntries(prev => {
      const next = prev.filter(e => e.id !== id);
      saveEntries(next);
      return next;
    });
  }, []);

  const todayEntry = entries.find(
    e => e.date === new Date().toISOString().split('T')[0]
  ) ?? null;

  const streak = (() => {
    let count = 0;
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (entries.find(e => e.date === dateStr)) count++;
      else if (i > 0) break;
    }
    return count;
  })();

  return { entries, todayEntry, streak, addEntry, updateEntry, deleteEntry };
}
