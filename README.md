<div align="center">

<img src="docs/design/home_dashboard/screen.png" alt="LifeOS Dashboard" width="280"/>

# LifeOS — Habit Tracker

**Level up your existence.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Stars](https://img.shields.io/github/stars/SXXDGAF/LIFE-OS?style=flat&color=blue)](https://github.com/SXXDGAF/LIFE-OS/stargazers)
[![Issues](https://img.shields.io/github/issues/SXXDGAF/LIFE-OS)](https://github.com/SXXDGAF/LIFE-OS/issues)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-brightgreen)
![Runs Anywhere](https://img.shields.io/badge/runs%20anywhere-open%20index.html-blue)

</div>

---

## 🚀 Overview

**LifeOS** is a production-grade, zero-dependency habit tracking Progressive Web App. It runs entirely in the browser — no server, no database, no account required. Your data lives on your device.

Built with a clean layered architecture (Models → Services → State → Controllers → UI), LifeOS is designed to be fast, offline-capable, and extensible.

---

## 🧠 Problem Statement

Most habit trackers are:
- Locked behind paywalls or require accounts
- Bloated with frameworks, trackers, and third-party services
- Not privacy-respecting (your data is synced to someone else's cloud)
- Too simple (binary only) or too complex to actually use daily

---

## 💡 Solution

LifeOS gives you a **private, beautiful, offline-first** habit tracker that:
- Works on any device without installation
- Supports **3 tracking types** (Binary, Time, Number)
- Supports **3 cycle frequencies** (Daily, Weekly, Monthly)
- Calculates streaks, completion rates, and trends automatically
- Stores everything locally via `localStorage` — nothing leaves your device
- Resets and archives habits automatically at cycle boundaries

---

## ✨ Features

| Feature | Details |
|---|---|
| **Tracking Types** | Binary (done/not done), Time (minutes/hours), Number (counter) |
| **Frequencies** | Daily (midnight reset), Weekly (7-day rolling), Monthly (calendar-based) |
| **Cycle Engine** | Auto-resets habits, handles missed days, archives history |
| **Streak Engine** | Tracks current streak + all-time best; breaks on missed cycles |
| **Stats Dashboard** | Completion rate, trend line, weekly bar chart, pie chart breakdown |
| **Overflow Tracking** | Number habits track beyond target (125%, 200% etc.) |
| **Quick Time Logging** | Pre-set (15m, 30m, 1h) and custom time entry dialog |
| **Settings** | Export/import JSON backups, display name, week start, reminder time |
| **Zero Dependencies** | No npm, no webpack, no React — pure ES Modules |
| **Offline First** | Fully functional without internet after first load |

---

## 🏗 Tech Stack

| Layer | Technology |
|---|---|
| **UI** | Vanilla HTML5, Tailwind CSS (CDN), Material Symbols |
| **Logic** | Vanilla JavaScript ES Modules (no framework) |
| **Charts** | Chart.js 4.x (CDN) |
| **Storage** | Browser `localStorage` |
| **Fonts** | Google Fonts — Inter |
| **Deployment** | Any static host: GitHub Pages, Netlify, Vercel, Cloudflare Pages |

---

## 🏛 Architecture

LifeOS follows a strict **layered architecture** — UI never touches storage, business logic never touches DOM.

```
src/
├── index.html                  ← SPA shell + CDN imports
└── js/
    ├── main.js                 ← App bootstrap + screen router
    │
    ├── models/                 ── Data definitions (no logic)
    │   └── Habit.js            ← Habit, HabitLog, CycleHistory
    │
    ├── services/               ── Pure business logic (no state, no DOM)
    │   ├── StorageService.js   ← All localStorage read/write
    │   ├── CycleEngine.js      ← Cycle reset + history archiving
    │   └── StatsEngine.js      ← Stats calculation (completion, streaks, charts)
    │
    ├── state/                  ── Centralized reactive state
    │   └── AppState.js         ← Pub/sub singleton (subscribe to key changes)
    │
    ├── controllers/            ── Orchestrate services + update state
    │   ├── HabitController.js  ← CRUD, binary/time/number tracking
    │   └── StatsController.js  ← Aggregate stats for Stats screen
    │
    ├── ui/                     ── Screen renderers (read state, emit events)
    │   ├── LoadingScreen.js
    │   ├── HomeScreen.js
    │   ├── AddHabitScreen.js
    │   ├── StatsScreen.js
    │   └── SettingsScreen.js
    │
    └── utils/                  ── Pure utility functions
        ├── DateUtils.js        ← Cycle keys, timezone-safe helpers
        └── Formatters.js       ← Progress labels, color maps, summaries
```

### Data Flow

```
User Action → UI Screen → Controller → Service → StorageService
                 ↑                         ↓
            AppState ←──────── Controller ←─────── StorageService
         (pub/sub notify)
```

---

## ⚙ Installation

### Option 1 — Open directly (simplest)

```bash
git clone https://github.com/SXXDGAF/LIFE-OS.git
cd LIFE-OS
# Simply open src/index.html in any modern browser
open src/index.html       # macOS
start src/index.html      # Windows
xdg-open src/index.html   # Linux
```

> ⚠️ Some browsers restrict ES Modules when opened via `file://`. Use Option 2 if you see module errors.

### Option 2 — Local development server (recommended)

**Python (built-in, zero setup):**
```bash
git clone https://github.com/SXXDGAF/LIFE-OS.git
cd LIFE-OS/src
python -m http.server 7700
# Open http://localhost:7700
```

**Node.js (npx, zero install):**
```bash
cd LIFE-OS/src
npx serve .
```

**Or use the included script:**
```bash
# macOS / Linux
bash scripts/serve.sh

# Windows PowerShell
scripts\serve.ps1
```

---

## 🔑 Environment Variables

None required. LifeOS has no backend and stores all data in `localStorage`.

For future cloud sync features, a `.env` file will be documented here.

---

## 📱 Screens

| Screen | Description |
|---|---|
| **Loading** | Animated boot with progress bar |
| **Home** | Progress ring, streak, habit cards with live controls |
| **Add Habit** | Form with icon/color picker, tracking type, frequency, reminder |
| **Stats** | KPI cards, line trend, weekly bar chart, per-habit pie chart |
| **Settings** | Display name, week start, JSON export/import, data reset |

---

## 🔁 Cycle Engine

The cycle engine runs on **every app boot** and handles missed days automatically:

| Frequency | Reset Trigger | Missed Cycles |
|---|---|---|
| **Daily** | Midnight (local time) | Walks forward day-by-day, archives each |
| **Weekly** | 7 days from `cycleStartDate` | Archives each missed 7-day block |
| **Monthly** | Calendar month boundary | Archives each missed month |

A **nightly timer** also fires 5 seconds after midnight while the app is open, so habits reset in real-time without requiring a reload.

---

## 🧪 Testing

Manual test cases are documented in [docs/architecture/testing.md](docs/architecture/testing.md).

Automated testing is on the roadmap (see below). To verify core logic manually:

1. Create a **Binary** daily habit → toggle it → verify streak increments
2. Create a **Time** weekly habit → add 30m five times → verify progress bar
3. Create a **Number** daily habit with target 5 → increment to 8 → verify 160% display
4. Change device clock forward by 2 days → reload → verify 2 cycles archived in stats
5. Export data → clear all → import → verify all habits restored

---

## 🚀 Deployment

LifeOS is a **static site** — deploy anywhere that serves HTML:

### GitHub Pages (free, automatic)
```bash
# In GitHub repository settings → Pages → Source: main branch / src folder
```

### Netlify (drag & drop)
1. Go to [netlify.com/drop](https://netlify.com/drop)
2. Drag the `src/` folder onto the page
3. Done — live in seconds

### Vercel
```bash
npm i -g vercel
cd LIFE-OS/src
vercel --public
```

### Cloudflare Pages
Connect GitHub repo → set build output directory to `src/` → deploy.

---

## 🛣 Roadmap

### v1.1 — Polish
- [ ] PWA manifest + service worker (true offline install)
- [ ] Dark/light theme toggle
- [ ] Habit reordering via drag-and-drop
- [ ] Notification API integration for reminders

### v1.2 — Power User
- [ ] Custom habit colors (full color picker)
- [ ] Multiple reminder times per habit
- [ ] Weekly review screen
- [ ] CSV export format

### v2.0 — Cloud Sync (Optional)
- [ ] Anonymous sync via Supabase / Firebase
- [ ] Cross-device sync with no account (device-link codes)
- [ ] Shareable habit templates

### v2.1 — Social
- [ ] Accountability partner sharing
- [ ] Public habit streaks (opt-in)

---

## 📈 Performance

| Metric | Value |
|---|---|
| First load | < 1.5s (CDN cached) |
| Subsequent loads | < 200ms (all cached) |
| Bundle size | **0 KB** (no build step, no bundle) |
| Offline capable | ✅ after first load |
| DOM elements on home | ~80 (lazy rendered per habit) |

---

## 🤝 Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a PR.

```bash
# 1. Fork the repository
# 2. Create a feature branch
git checkout -b feature/your-feature-name

# 3. Make changes (no build step required)
# 4. Test locally with the dev server
cd src && python -m http.server 7700

# 5. Commit with a descriptive message
git commit -m "feat: add habit reordering via drag-and-drop"

# 6. Push and open a Pull Request
git push origin feature/your-feature-name
```

**Commit message convention:**
- `feat:` — new feature
- `fix:` — bug fix
- `refactor:` — code change (no feature/fix)
- `docs:` — documentation
- `style:` — formatting only
- `chore:` — tooling/config

---

## 📜 License

[MIT](LICENSE) © 2026 LifeOS Contributors

---

<div align="center">

**Built with 0 dependencies. Runs anywhere. Your data stays yours.**

[⭐ Star this repo](https://github.com/SXXDGAF/LIFE-OS) · [🐛 Report a bug](https://github.com/SXXDGAF/LIFE-OS/issues/new?template=bug_report.md) · [💡 Request a feature](https://github.com/SXXDGAF/LIFE-OS/issues/new?template=feature_request.md)

</div>
