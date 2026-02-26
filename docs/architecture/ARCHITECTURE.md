# LifeOS Architecture

## Overview

LifeOS follows a strict **5-layer architecture** ensuring clean separation of concerns, testability, and future extensibility.

```
┌─────────────────────────────────────────────────────────────┐
│                          UI Layer                           │
│   LoadingScreen · HomeScreen · AddHabitScreen               │
│   StatsScreen · SettingsScreen                              │
├─────────────────────────────────────────────────────────────┤
│                     Controller Layer                        │
│   HabitController · StatsController                        │
├─────────────────────────────────────────────────────────────┤
│                       State Layer                           │
│   AppState (Pub/Sub singleton)                             │
├─────────────────────────────────────────────────────────────┤
│                      Service Layer                          │
│   StorageService · CycleEngine · StatsEngine               │
├─────────────────────────────────────────────────────────────┤
│                       Model Layer                           │
│   Habit · HabitLog · CycleHistory                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Layer Responsibilities

### Models (`src/js/models/`)
Plain data classes. No logic, no DOM, no imports from other layers.

| Class | Responsibility |
|---|---|
| `Habit` | Core habit entity — all properties, `toJSON()`, `fromJSON()` |
| `HabitLog` | Single timestamped tracking entry |
| `CycleHistory` | Snapshot of a completed/missed cycle |

### Services (`src/js/services/`)
Pure business logic. Stateless. No DOM, no state dependencies.

| Service | Responsibility |
|---|---|
| `StorageService` | All `localStorage` CRUD — single point of persistence |
| `CycleEngine` | Determines if cycles have expired, archives them, resets habits |
| `StatsEngine` | Calculates completion rates, streaks, chart data from raw history |

### State (`src/js/state/`)
Reactive singleton. No logic, no persistence.

| Class | Responsibility |
|---|---|
| `AppState` | Key-value store with `subscribe(key, fn)` and `set(key, val)` |

Changes propagate to subscribed UI components immediately.

### Controllers (`src/js/controllers/`)
Orchestrate services, write to state. The only classes that know about both services and state.

| Controller | Responsibility |
|---|---|
| `HabitController` | CRUD, binary/time/number tracking, boot sequence |
| `StatsController` | Aggregates StatsEngine data for Stats screen |

### UI (`src/js/ui/`)
Render state to DOM. Bind user events. Never write to storage directly.

| Screen | Responsibility |
|---|---|
| `LoadingScreen` | Animated boot, invokes `onComplete()` callback |
| `HomeScreen` | Progress ring, habit cards, filter tabs, tracking controls |
| `AddHabitScreen` | New/edit habit form — full validation and preview |
| `StatsScreen` | KPI cards, Chart.js charts, per-habit analytics |
| `SettingsScreen` | Preferences, export/import, reset |

---

## Data Flow

```
User taps "+" on Water Intake (number habit)
         │
         ▼
  HomeScreen._bindEvents()
  btn-increment click handler
         │
         ▼
  habitCtrl.increment(habitId)      ← Controller
         │
         ├── CycleEngine.currentCycleKey(habit)
         ├── new HabitLog(...)
         ├── StorageService.addLog(log)
         └── updateHabit(id, { currentValue: 7, completedThisCycle: false })
                   │
                   └── StorageService.saveHabits(habits)
                   └── appState.set('habits', habits)  ← State
                                     │
                                     ▼
                         HomeScreen subscription fires
                         HomeScreen.render()            ← UI re-renders
```

---

## Cycle Reset Algorithm

```
On app boot:
  For each habit:
    While habit.cycleStartDate + cycleDuration < now:
      1. Calculate cycleKey (e.g. "2026-02-25")
      2. Archive as CycleHistory { completed, totalValue, streakAt }
      3. If completed → streak++, else streak = 0
      4. cycleStartDate = previous cycleEnd
      5. currentValue = 0, completedThisCycle = false
    End
  End
```

This handles any number of missed cycles without infinite loops (capped at 1000 iterations per habit — ~2.7 years of daily habits).

---

## State Shape

```javascript
{
  currentScreen:   'home',          // loading | home | add-habit | stats | settings
  habits:          [],              // Habit[]
  logs:            [],              // HabitLog[]
  history:         [],              // CycleHistory[]
  settings:        {},              // StorageService.defaultSettings()
  selectedHabit:   null,            // Habit | null (edit mode)
  editMode:        false,
  statsHabitId:    null,            // habitId shown in stats detail
  activeFilter:    'all',           // all | daily | weekly | monthly
  statsRange:      30,              // number of cycles for stats lookback
  loading:         true,
}
```

---

## Performance Characteristics

| Operation | Complexity |
|---|---|
| Boot / cycle check | O(H × M) where H = habits, M = missed cycles |
| Habit render | O(H) |
| Stats calculation | O(H × N) where N = statsRange |
| Toggle binary | O(1) |
| Increment number | O(1) |
| Export | O(L + H + C) where L = logs, C = cycle history |

For a typical user (< 20 habits, < 365 days history), all operations complete in < 5ms.

---

## Storage Schema

All data is stored in `localStorage` under these keys:

| Key | Format | Contents |
|---|---|---|
| `lifeos_habits` | JSON array | Active and archived habits |
| `lifeos_logs` | JSON array | All tracking log entries |
| `lifeos_history` | JSON array | Cycle snapshots (archived cycles) |
| `lifeos_settings` | JSON object | User preferences |

---

## Future Extension Points

| Feature | Where to add |
|---|---|
| Cloud sync | New `SyncService` in `services/`, called from `HabitController.boot()` |
| Notifications | `ReminderService` in `services/`, scheduled in `main.js` |
| PWA offline | `sw.js` at `src/` root, registered in `index.html` |
| Multiple users | Replace `StorageService` with `IndexedDB` adapter |
| Import from Apple Health | New importer in `services/importers/` |
