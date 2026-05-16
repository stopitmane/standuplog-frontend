import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEntries } from '../hooks/useEntries';
import type { EntryDraft } from '../types';

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const twoDaysAgo = new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0];

function makeEntryDraft(overrides: Partial<EntryDraft> = {}): EntryDraft {
  return {
    date: today,
    yesterday: 'Fixed the cart context bug',
    today: 'Writing frontend tests',
    blockers: 'No blockers.',
    mood: 4,
    tags: ['react', 'testing'],
    ...overrides,
  };
}

describe('useEntries', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initialises with demo entries when localStorage is empty', () => {
    const { result } = renderHook(() => useEntries());
    expect(result.current.entries.length).toBeGreaterThan(0);
  });

  it('addEntry adds a new entry and returns it', () => {
    const { result } = renderHook(() => useEntries());
    const draft = makeEntryDraft();
    let entry: ReturnType<typeof result.current.addEntry>;

    act(() => { entry = result.current.addEntry(draft); });

    expect(entry!.id).toBeDefined();
    expect(entry!.createdAt).toBeDefined();
    expect(result.current.entries.find(e => e.id === entry!.id)).toBeDefined();
  });

  it('addEntry places new entry at the front of the list', () => {
    const { result } = renderHook(() => useEntries());
    act(() => result.current.addEntry(makeEntryDraft({ yesterday: 'First' })));
    act(() => result.current.addEntry(makeEntryDraft({ yesterday: 'Second' })));
    expect(result.current.entries[0].yesterday).toBe('Second');
  });

  it('todayEntry returns the entry for today', () => {
    const { result } = renderHook(() => useEntries());
    act(() => result.current.addEntry(makeEntryDraft({ date: today })));
    expect(result.current.todayEntry).not.toBeNull();
    expect(result.current.todayEntry?.date).toBe(today);
  });

  it('todayEntry returns null when no entry exists for today', () => {
    const { result } = renderHook(() => useEntries());
    // Demo entries are for past days — clear to ensure no today entry
    act(() => {
      result.current.entries
        .filter(e => e.date === today)
        .forEach(e => result.current.deleteEntry(e.id));
    });
    expect(result.current.todayEntry).toBeNull();
  });

  it('deleteEntry removes the entry by id', () => {
    const { result } = renderHook(() => useEntries());
    let id: string;
    act(() => { id = result.current.addEntry(makeEntryDraft()).id; });
    act(() => result.current.deleteEntry(id!));
    expect(result.current.entries.find(e => e.id === id)).toBeUndefined();
  });

  it('updateEntry patches only the specified fields', () => {
    const { result } = renderHook(() => useEntries());
    let id: string;
    act(() => { id = result.current.addEntry(makeEntryDraft({ mood: 3 })).id; });

    act(() => result.current.updateEntry(id!, { mood: 5 }));

    const updated = result.current.entries.find(e => e.id === id);
    expect(updated?.mood).toBe(5);
    expect(updated?.yesterday).toBe('Fixed the cart context bug'); // unchanged
  });

  it('persists entries to localStorage', () => {
    const { result } = renderHook(() => useEntries());
    act(() => result.current.addEntry(makeEntryDraft({ yesterday: 'Persisted entry' })));

    const stored = JSON.parse(localStorage.getItem('standuplog_entries') ?? '[]');
    expect(stored.some((e: any) => e.yesterday === 'Persisted entry')).toBe(true);
  });

  it('streak is 1 when only today has an entry', () => {
    localStorage.clear();
    // Only add entry for today
    const entries = [{ id: '1', date: today, yesterday: '', today: '', blockers: '', mood: 4, tags: [], createdAt: '' }];
    localStorage.setItem('standuplog_entries', JSON.stringify(entries));

    const { result } = renderHook(() => useEntries());
    expect(result.current.streak).toBe(1);
  });

  it('streak is 2 for today and yesterday', () => {
    localStorage.clear();
    const entries = [
      { id: '1', date: today,     yesterday: '', today: '', blockers: '', mood: 4, tags: [], createdAt: '' },
      { id: '2', date: yesterday, yesterday: '', today: '', blockers: '', mood: 3, tags: [], createdAt: '' },
    ];
    localStorage.setItem('standuplog_entries', JSON.stringify(entries));

    const { result } = renderHook(() => useEntries());
    expect(result.current.streak).toBe(2);
  });

  it('streak breaks when a day is missing', () => {
    localStorage.clear();
    const entries = [
      { id: '1', date: today,       yesterday: '', today: '', blockers: '', mood: 4, tags: [], createdAt: '' },
      { id: '2', date: twoDaysAgo,  yesterday: '', today: '', blockers: '', mood: 3, tags: [], createdAt: '' },
      // yesterday is missing — streak should break at 1
    ];
    localStorage.setItem('standuplog_entries', JSON.stringify(entries));

    const { result } = renderHook(() => useEntries());
    expect(result.current.streak).toBe(1);
  });

  it('addEntry preserves all draft fields', () => {
    const { result } = renderHook(() => useEntries());
    const draft = makeEntryDraft({ mood: 5, tags: ['django', 'backend'], blockers: 'Waiting on review' });
    let id: string;
    act(() => { id = result.current.addEntry(draft).id; });

    const entry = result.current.entries.find(e => e.id === id);
    expect(entry?.mood).toBe(5);
    expect(entry?.tags).toEqual(['django', 'backend']);
    expect(entry?.blockers).toBe('Waiting on review');
  });
});
