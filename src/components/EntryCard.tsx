import { useState } from 'react';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import type { StandupEntry } from '../types';
import { MOOD_LABELS, MOOD_COLORS } from '../types';

interface EntryCardProps {
  entry: StandupEntry;
  onDelete: (id: string) => void;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === today.toISOString().split('T')[0]) return 'Today';
  if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function EntryCard({ entry, onDelete }: EntryCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="entry-card">
      <div className="entry-card__header" onClick={() => setExpanded(e => !e)}>
        <div className="entry-card__left">
          <span
            className="entry-mood-dot"
            style={{ background: MOOD_COLORS[entry.mood] }}
            title={MOOD_LABELS[entry.mood]}
          />
          <div>
            <span className="entry-date">{formatDate(entry.date)}</span>
            <p className="entry-preview">{entry.today.slice(0, 80)}{entry.today.length > 80 ? '…' : ''}</p>
          </div>
        </div>
        <div className="entry-card__right">
          <div className="entry-tags">
            {entry.tags.slice(0, 3).map(tag => (
              <span key={tag} className="entry-tag">{tag}</span>
            ))}
          </div>
          <button
            className="icon-btn-sm"
            onClick={e => { e.stopPropagation(); onDelete(entry.id); }}
            title="Delete entry"
          >
            <Trash2 size={13} />
          </button>
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </div>
      </div>

      {expanded && (
        <div className="entry-card__body">
          <div className="entry-section">
            <span className="entry-section__label">✅ Yesterday</span>
            <p>{entry.yesterday}</p>
          </div>
          <div className="entry-section">
            <span className="entry-section__label">🎯 Today</span>
            <p>{entry.today}</p>
          </div>
          {entry.blockers && entry.blockers !== 'No blockers.' && (
            <div className="entry-section entry-section--blockers">
              <span className="entry-section__label">🚧 Blockers</span>
              <p>{entry.blockers}</p>
            </div>
          )}
          <div className="entry-section">
            <span className="entry-section__label">Mood</span>
            <span style={{ color: MOOD_COLORS[entry.mood] }}>{MOOD_LABELS[entry.mood]}</span>
          </div>
        </div>
      )}
    </div>
  );
}
