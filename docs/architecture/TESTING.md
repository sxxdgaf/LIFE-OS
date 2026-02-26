# Testing Guide

LifeOS is a zero-build-step SPA. Testing is manual + browser-DevTools-based for now. This document covers the full test plan and instructions for adding automated tests in the future.

---

## Manual Test Checklist

### Loading Screen
- [ ] App opens at `http://localhost:7700`
- [ ] Animated ring spins
- [ ] Progress bar fills over ~2 seconds
- [ ] "LifeOS" text fades in
- [ ] App transitions to Home screen automatically

### Home Screen
- [ ] Daily habits shown by default (filter = All)
- [ ] Filter tabs: All / Daily / Weekly / Monthly switch correctly
- [ ] Hero progress ring fills based on completed habits
- [ ] Completed count label updates live

#### Binary Habit
- [ ] Tap circle: toggles complete ↔ incomplete
- [ ] Green color on completion
- [ ] Tap again: reverts to incomplete

#### Number Habit
- [ ] `+` increments value
- [ ] `–` decrements value (minimum 0)
- [ ] Going over target: shows green + ✓ + percentage (e.g., `9/8 ✓ 112%`)
- [ ] Progress bar clamps to full width at 100% but counter keeps going

#### Time Habit
- [ ] "Add Time" button opens modal
- [ ] Quick presets (15m / 30m / 45m / 60m / 90m / 120m) add correctly
- [ ] Custom minutes input works
- [ ] Modal closes on Cancel / backdrop tap
- [ ] Log entries list shown in card

### Add Habit Screen
- [ ] Icon grid: tap selects icon
- [ ] Color picker: 5 swatches, one selectable
- [ ] Tracking type selector changes visible fields
- [ ] Binary: no target/unit fields
- [ ] Number: shows target value + unit inputs
- [ ] Time: shows target minutes input
- [ ] Frequency tabs: Daily / Weekly / Monthly
- [ ] "Save" requires name (validation error if empty)
- [ ] Edit mode: prefills all fields from selected habit
- [ ] Delete button appears in edit mode
- [ ] "Cancel" returns to home without saving

### Stats Screen
- [ ] 4 KPI cards render (Today %, Avg Rate, Best Streak, Total Habits)
- [ ] Global trend chart renders (30-point line)
- [ ] Habit selector dropdown shows all habits
- [ ] Selecting a habit loads per-habit metrics
- [ ] Weekly bar chart updates per selected habit
- [ ] Doughnut/pie chart updates per selected habit
- [ ] Charts destroy cleanly when navigating away (no console error)

### Settings Screen
- [ ] Profile name saves on blur
- [ ] Week start preference saves
- [ ] Default reminder time saves
- [ ] Export: downloads `lifeos-backup-YYYY-MM-DD.json`
- [ ] Import: loads `.json` file, reloads app, habits appear
- [ ] Reset: confirmation prompt → clears all data → reloads to onboarding

### Navigation
- [ ] Bottom nav: Home → Stats → Add (+) → Settings
- [ ] Back arrow on Add Habit and Stats returns to Home
- [ ] No Social tab (removed)

### Cycle Reset (Time Jump Test)
1. Create a daily habit
2. Mark it incomplete
3. Open DevTools Console:
   ```javascript
   // Manually expire a habit's cycle
   const habits = JSON.parse(localStorage.getItem('lifeos_habits'))
   habits[0].cycleStartDate = '2020-01-01'
   habits[0].cycleEndDate = '2020-01-02'
   localStorage.setItem('lifeos_habits', JSON.stringify(habits))
   location.reload()
   ```
4. After reload: habit should be reset, streak = 0, history entry created

---

## Browser DevTools Testing

### Check localStorage state
```javascript
// View all keys
Object.keys(localStorage).filter(k => k.startsWith('lifeos'))

// Full state dump
JSON.parse(localStorage.getItem('lifeos_habits'))
JSON.parse(localStorage.getItem('lifeos_logs'))
JSON.parse(localStorage.getItem('lifeos_history'))
JSON.parse(localStorage.getItem('lifeos_settings'))
```

### Force demo data (first launch)
```javascript
localStorage.clear()
location.reload()
```

### Manually trigger cycle reset
```javascript
import('./js/services/CycleEngine.js').then(m => {
  const habits = JSON.parse(localStorage.getItem('lifeos_habits'))
  const updated = m.CycleEngine.checkAndResetAll(habits)
  console.table(updated.map(h => ({ name: h.name, streak: h.streakCount, val: h.currentValue })))
})
```

---

## Adding Automated Tests (Future)

The architecture makes unit testing trivial because services are pure functions.

### Recommended stack
- **Vitest** (zero-config, runs directly from ES modules)
- **@testing-library/dom** (for UI component tests)

### Setup (when ready)
```bash
npm init -y
npm install -D vitest @testing-library/dom jsdom
```

Add to `package.json`:
```json
{
  "scripts": { "test": "vitest" },
  "type": "module"
}
```

### Example: CycleEngine unit test
```javascript
// tests/CycleEngine.test.js
import { describe, it, expect } from 'vitest'
import { CycleEngine } from '../src/js/services/CycleEngine.js'

describe('CycleEngine.checkAndResetAll', () => {
  it('resets an expired daily habit', () => {
    const habits = [{
      id: '1', frequency: 'daily',
      cycleStartDate: '2020-01-01', cycleEndDate: '2020-01-02',
      currentValue: 5, completedThisCycle: false, streakCount: 3
    }]
    const result = CycleEngine.checkAndResetAll(habits)
    expect(result[0].currentValue).toBe(0)
    expect(result[0].streakCount).toBe(0)  // missed → streak broken
  })
})
```

### Example: StatsEngine unit test
```javascript
// tests/StatsEngine.test.js
import { StatsEngine } from '../src/js/services/StatsEngine.js'

describe('completionRate', () => {
  it('returns 100% with 1/1 completed cycles', () => {
    const history = [{ habitId: 'h1', completed: true }]
    const { rate } = StatsEngine.completionRate('h1', history, 10)
    expect(rate).toBe(100)
  })
})
```
