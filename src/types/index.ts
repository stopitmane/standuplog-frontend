export interface StandupEntry {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  yesterday: string;
  today: string;
  blockers: string;
  mood: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  createdAt: string;
}

export type EntryDraft = Omit<StandupEntry, 'id' | 'createdAt'>;

export type Mood = 1 | 2 | 3 | 4 | 5;

export const MOOD_LABELS: Record<Mood, string> = {
  1: '😓 Rough',
  2: '😐 Meh',
  3: '🙂 Decent',
  4: '😊 Good',
  5: '🔥 Great',
};

export const MOOD_COLORS: Record<Mood, string> = {
  1: '#ef4444',
  2: '#f97316',
  3: '#eab308',
  4: '#22c55e',
  5: '#10b981',
};
