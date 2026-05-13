import { useState } from 'react';
import type { EntryDraft, Mood } from '../types';
import { MOOD_LABELS, MOOD_COLORS } from '../types';

interface EntryFormProps {
  initial?: Partial<EntryDraft>;
  onSubmit: (draft: EntryDraft) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const today = new Date().toISOString().split('T')[0];

export function EntryForm({ initial, onSubmit, onCancel, submitLabel = 'Save Entry' }: EntryFormProps) {
  const [yesterday, setYesterday] = useState(initial?.yesterday ?? '');
  const [todayText, setTodayText] = useState(initial?.today ?? '');
  const [blockers, setBlockers] = useState(initial?.blockers ?? '');
  const [mood, setMood] = useState<Mood>(initial?.mood ?? 3);
  const [tagInput, setTagInput] = useState(initial?.tags?.join(', ') ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!yesterday.trim()) e.yesterday = 'Required';
    if (!todayText.trim()) e.today = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const tags = tagInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean);
    onSubmit({
      date: initial?.date ?? today,
      yesterday: yesterday.trim(),
      today: todayText.trim(),
      blockers: blockers.trim() || 'No blockers.',
      mood,
      tags,
    });
  };

  return (
    <div className="entry-form">
      <div className="form-field">
        <label className="form-label">
          ✅ What did you do yesterday?
          {errors.yesterday && <span className="form-error">{errors.yesterday}</span>}
        </label>
        <textarea
          className={`form-textarea ${errors.yesterday ? 'form-textarea--error' : ''}`}
          value={yesterday}
          onChange={e => setYesterday(e.target.value)}
          placeholder="Completed the cart refactor, fixed the price bug..."
          rows={3}
        />
      </div>

      <div className="form-field">
        <label className="form-label">
          🎯 What are you working on today?
          {errors.today && <span className="form-error">{errors.today}</span>}
        </label>
        <textarea
          className={`form-textarea ${errors.today ? 'form-textarea--error' : ''}`}
          value={todayText}
          onChange={e => setTodayText(e.target.value)}
          placeholder="Building the TaskFlow API service layer..."
          rows={3}
        />
      </div>

      <div className="form-field">
        <label className="form-label">🚧 Any blockers?</label>
        <textarea
          className="form-textarea"
          value={blockers}
          onChange={e => setBlockers(e.target.value)}
          placeholder="No blockers. / Waiting on review from..."
          rows={2}
        />
      </div>

      <div className="form-row">
        <div className="form-field form-field--half">
          <label className="form-label">😊 How's your day going?</label>
          <div className="mood-picker">
            {([1, 2, 3, 4, 5] as Mood[]).map(m => (
              <button
                key={m}
                type="button"
                className={`mood-btn ${mood === m ? 'mood-btn--active' : ''}`}
                style={mood === m ? { borderColor: MOOD_COLORS[m], background: `${MOOD_COLORS[m]}18` } : {}}
                onClick={() => setMood(m)}
                title={MOOD_LABELS[m]}
              >
                {MOOD_LABELS[m].split(' ')[0]}
              </button>
            ))}
          </div>
          <span className="mood-label" style={{ color: MOOD_COLORS[mood] }}>
            {MOOD_LABELS[mood]}
          </span>
        </div>

        <div className="form-field form-field--half">
          <label className="form-label">🏷️ Tags (comma separated)</label>
          <input
            className="form-input"
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            placeholder="react, backend, bugfix"
          />
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
        )}
        <button className="btn-primary" onClick={handleSubmit}>{submitLabel}</button>
      </div>
    </div>
  );
}
