# StandupLog

Daily developer standup journal with mood tracking and stats.

**Live demo:** https://standuplog.vercel.app

## Features
- 📝 **Daily log** — yesterday / today / blockers format
- 😊 **Mood tracking** — 5-point scale with colour coding
- 🔥 **Streak tracking** — consecutive day counter
- 📊 **Stats view** — mood distribution chart, top tags bar chart
- 🏷️ **Tags** — categorise entries by topic (react, backend, bugfix...)
- Data persisted in localStorage

## Tech Stack
- React 18 + TypeScript
- Custom `useEntries` hook with localStorage persistence
- Streak algorithm, tag frequency analysis
- Vite build + Vitest for testing
- Error boundary for graceful error handling
- Lucide React for icons

## Architecture
```
src/
  components/   # EntryForm, EntryCard, ErrorBoundary
  hooks/        # useEntries (CRUD + streak + localStorage)
  types/        # StandupEntry, Mood, EntryDraft
  test/         # Component and hook tests
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Preview production build
npm run preview
```

Built by [Ajayi Taiwo John](https://groovyjwttp-portfolio.vercel.app)
