import { useState } from 'react';
import { PenSquare, BookOpen, BarChart2, Github, Flame } from 'lucide-react';
import { useEntries } from './hooks/useEntries';
import { EntryForm } from './components/EntryForm';
import { EntryCard } from './components/EntryCard';
import type { Mood } from './types';
import { MOOD_COLORS } from './types';
import './App.css';

type View = 'log' | 'new' | 'stats';

export default function App() {
  const { entries, todayEntry, streak, addEntry, deleteEntry } = useEntries();
  const [view, setView] = useState<View>(todayEntry ? 'log' : 'new');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (draft: Parameters<typeof addEntry>[0]) => {
    addEntry(draft);
    setSubmitted(true);
    setView('log');
    setTimeout(() => setSubmitted(false), 3000);
  };

  // Stats calculations
  const avgMood = entries.length
    ? (entries.reduce((s, e) => s + e.mood, 0) / entries.length).toFixed(1)
    : '—';

  const tagFreq = entries
    .flatMap(e => e.tags)
    .reduce<Record<string, number>>((acc, t) => ({ ...acc, [t]: (acc[t] ?? 0) + 1 }), {});

  const topTags = Object.entries(tagFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  const moodDist = ([1, 2, 3, 4, 5] as Mood[]).map(m => ({
    mood: m,
    count: entries.filter(e => e.mood === m).length,
  }));
  const maxMoodCount = Math.max(...moodDist.map(m => m.count), 1);

  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <div className="header__brand">
            <BookOpen size={19} className="header__icon" />
            <span className="header__title">StandupLog</span>
            {streak > 0 && (
              <span className="streak-badge">
                <Flame size={13} /> {streak} day streak
              </span>
            )}
          </div>
          <nav className="header__nav">
            <button className={`nav-btn ${view === 'log' ? 'nav-btn--active' : ''}`} onClick={() => setView('log')}>
              <BookOpen size={14} /> Log
            </button>
            <button className={`nav-btn ${view === 'new' ? 'nav-btn--active' : ''}`} onClick={() => setView('new')}>
              <PenSquare size={14} /> New Entry
            </button>
            <button className={`nav-btn ${view === 'stats' ? 'nav-btn--active' : ''}`} onClick={() => setView('stats')}>
              <BarChart2 size={14} /> Stats
            </button>
          </nav>
          <a href="https://github.com/stopitmane" target="_blank" rel="noopener noreferrer" className="header__link">
            <Github size={15} />
          </a>
        </div>
      </header>

      <main className="main">
        {submitted && (
          <div className="toast">✓ Standup logged for today!</div>
        )}

        {view === 'new' && (
          <div className="view">
            <div className="view-header">
              <h2>Today's Standup</h2>
              <p className="view-sub">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
            {todayEntry ? (
              <div className="already-logged">
                <span>✅ You've already logged today.</span>
                <button className="text-btn" onClick={() => setView('log')}>View entry →</button>
              </div>
            ) : (
              <EntryForm
                onSubmit={handleSubmit}
                onCancel={entries.length > 0 ? () => setView('log') : undefined}
              />
            )}
          </div>
        )}

        {view === 'log' && (
          <div className="view">
            <div className="view-header">
              <h2>Standup Log</h2>
              <p className="view-sub">{entries.length} entries</p>
            </div>
            {entries.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={40} />
                <p>No entries yet.</p>
                <button className="btn-primary" onClick={() => setView('new')}>
                  Log your first standup
                </button>
              </div>
            ) : (
              <div className="entries-list">
                {entries.map(entry => (
                  <EntryCard key={entry.id} entry={entry} onDelete={deleteEntry} />
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'stats' && (
          <div className="view">
            <div className="view-header">
              <h2>Your Stats</h2>
              <p className="view-sub">Based on {entries.length} entries</p>
            </div>

            <div className="stats-grid">
              <div className="stat-tile">
                <span className="stat-tile__value">{entries.length}</span>
                <span className="stat-tile__label">Total entries</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile__value">
                  <Flame size={20} style={{ color: '#f97316', display: 'inline' }} /> {streak}
                </span>
                <span className="stat-tile__label">Day streak</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile__value">{avgMood}</span>
                <span className="stat-tile__label">Avg mood / 5</span>
              </div>
              <div className="stat-tile">
                <span className="stat-tile__value">
                  {entries.filter(e => !e.blockers || e.blockers === 'No blockers.').length}
                </span>
                <span className="stat-tile__label">Blocker-free days</span>
              </div>
            </div>

            <div className="stats-section">
              <h3>Mood distribution</h3>
              <div className="mood-chart">
                {moodDist.map(({ mood, count }) => (
                  <div key={mood} className="mood-bar-wrap">
                    <div
                      className="mood-bar"
                      style={{
                        height: `${(count / maxMoodCount) * 80}px`,
                        background: MOOD_COLORS[mood],
                        minHeight: count > 0 ? '4px' : '0',
                      }}
                      title={`${count} entries`}
                    />
                    <span className="mood-bar-label">{['😓','😐','🙂','😊','🔥'][mood - 1]}</span>
                    <span className="mood-bar-count">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {topTags.length > 0 && (
              <div className="stats-section">
                <h3>Most used tags</h3>
                <div className="tag-freq">
                  {topTags.map(([tag, count]) => (
                    <div key={tag} className="tag-freq-item">
                      <span className="tag-freq-name">{tag}</span>
                      <div className="tag-freq-bar-wrap">
                        <div
                          className="tag-freq-bar"
                          style={{ width: `${(count / topTags[0][1]) * 100}%` }}
                        />
                      </div>
                      <span className="tag-freq-count">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        Built by <a href="https://groovyjwttp-portfolio.vercel.app" target="_blank" rel="noopener noreferrer">Ajayi Taiwo John</a>
      </footer>
    </div>
  );
}
