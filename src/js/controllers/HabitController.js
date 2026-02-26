import { Habit, HabitLog } from '../models/Habit.js';
import { StorageService } from '../services/StorageService.js';
import { CycleEngine } from '../services/CycleEngine.js';
import { DateUtils } from '../utils/DateUtils.js';

/**
 * HabitController — All CRUD and tracking operations.
 * Operates on appState and persists via StorageService.
 */
export class HabitController {
  constructor(state) {
    this.state = state;
  }

  // ─── Boot ──────────────────────────────────────────────────────────────────

  /** Load habits from storage, run cycle engine, update state */
  boot() {
    let habits  = StorageService.getHabits();
    const logs  = StorageService.getLogs();
    const history = StorageService.getHistory();
    const settings = StorageService.getSettings();

    // Run cycle reset for all habits
    habits = CycleEngine.checkAndResetAll(habits);
    StorageService.saveHabits(habits);

    this.state.setMany({ habits, logs, history, settings, loading: false });
  }

  // ─── CRUD ──────────────────────────────────────────────────────────────────

  createHabit(formData) {
    const habit = new Habit({
      ...formData,
      cycleStartDate: DateUtils.getCycleStart(formData.frequency).toISOString(),
    });
    const habits = [...this.state.get('habits'), habit];
    StorageService.saveHabits(habits);
    this.state.set('habits', habits);
    return habit;
  }

  updateHabit(id, changes) {
    let habits = this.state.get('habits');
    habits = habits.map(h => {
      if (h.id !== id) return h;
      let updated = { ...h, ...changes, updatedAt: new Date().toISOString() };

      // If frequency changed: archive current cycle, reset
      if (changes.frequency && changes.frequency !== h.frequency) {
        updated = CycleEngine.changeFrequency(updated, changes.frequency);
        // Refresh history in state
        const history = StorageService.getHistory();
        this.state.set('history', history);
      }

      return new Habit(updated);
    });
    StorageService.saveHabits(habits);
    this.state.set('habits', habits);
  }

  deleteHabit(id) {
    const habits = this.state.get('habits').filter(h => h.id !== id);
    StorageService.saveHabits(habits);
    StorageService.deleteLogsForHabit(id);
    StorageService.deleteHistoryForHabit(id);
    const logs    = StorageService.getLogs();
    const history = StorageService.getHistory();
    this.state.setMany({ habits, logs, history });
  }

  getHabit(id) {
    return this.state.get('habits').find(h => h.id === id) || null;
  }

  // ─── Binary Tracking ───────────────────────────────────────────────────────

  toggleBinary(habitId) {
    const habits = this.state.get('habits');
    const habit  = habits.find(h => h.id === habitId);
    if (!habit) return;

    const nowDone = !habit.completedThisCycle;
    const cycleKey = CycleEngine.currentCycleKey(habit);

    if (nowDone) {
      // Log completion
      const log = new HabitLog({ habitId, value: 1, cycleKey });
      StorageService.addLog(log);
      const logs = StorageService.getLogs();
      this.state.set('logs', logs);
    } else {
      // Remove logs for this cycle
      const allLogs = StorageService.getLogs().filter(
        l => !(l.habitId === habitId && l.cycleKey === cycleKey)
      );
      StorageService.saveLogs(allLogs);
      this.state.set('logs', allLogs);
    }

    this.updateHabit(habitId, {
      completedThisCycle: nowDone,
      currentValue: nowDone ? 1 : 0,
    });
  }

  // ─── Time Tracking ─────────────────────────────────────────────────────────

  addTime(habitId, minutes) {
    const habit = this.getHabit(habitId);
    if (!habit) return;

    const cycleKey = CycleEngine.currentCycleKey(habit);
    const log = new HabitLog({ habitId, value: minutes, cycleKey });
    StorageService.addLog(log);

    const newValue = habit.currentValue + minutes;
    const completed = newValue >= habit.targetValue;

    this.updateHabit(habitId, {
      currentValue: newValue,
      completedThisCycle: completed,
    });
    const logs = StorageService.getLogs();
    this.state.set('logs', logs);
  }

  removeTimeLog(logId) {
    const allLogs = StorageService.getLogs();
    const log = allLogs.find(l => l.id === logId);
    if (!log) return;

    const habit = this.getHabit(log.habitId);
    if (!habit) return;

    const remaining = allLogs.filter(l => l.id !== logId);
    StorageService.saveLogs(remaining);

    // Recalculate currentValue from remaining logs for this cycle
    const cycleKey = CycleEngine.currentCycleKey(habit);
    const cycleTotal = remaining
      .filter(l => l.habitId === log.habitId && l.cycleKey === cycleKey)
      .reduce((sum, l) => sum + (Number(l.value) || 0), 0);

    this.updateHabit(log.habitId, {
      currentValue: cycleTotal,
      completedThisCycle: cycleTotal >= habit.targetValue,
    });
    this.state.set('logs', remaining);
  }

  // ─── Number Tracking ───────────────────────────────────────────────────────

  increment(habitId, amount = 1) {
    const habit = this.getHabit(habitId);
    if (!habit) return;

    const cycleKey = CycleEngine.currentCycleKey(habit);
    const log = new HabitLog({ habitId, value: amount, cycleKey });
    StorageService.addLog(log);

    const newValue  = habit.currentValue + amount;
    const completed = newValue >= habit.targetValue;
    this.updateHabit(habitId, { currentValue: newValue, completedThisCycle: completed });
    this.state.set('logs', StorageService.getLogs());
  }

  decrement(habitId, amount = 1) {
    const habit = this.getHabit(habitId);
    if (!habit) return;

    const newValue = Math.max(0, habit.currentValue - amount);
    const cycleKey = CycleEngine.currentCycleKey(habit);

    // Adjust log: remove last increment log
    const allLogs = StorageService.getLogs();
    const cycleLogs = allLogs.filter(l => l.habitId === habitId && l.cycleKey === cycleKey && l.value > 0);
    if (cycleLogs.length > 0) {
      const last = cycleLogs[cycleLogs.length - 1];
      const updated = allLogs.filter(l => l.id !== last.id);
      StorageService.saveLogs(updated);
      this.state.set('logs', updated);
    }

    this.updateHabit(habitId, {
      currentValue: newValue,
      completedThisCycle: newValue >= habit.targetValue,
    });
  }

  // ─── Filtering ─────────────────────────────────────────────────────────────

  getFilteredHabits(filter = 'all') {
    const habits = this.state.get('habits').filter(h => !h.archived);
    if (filter === 'all') return habits;
    return habits.filter(h => h.frequency === filter);
  }

  // ─── Settings ──────────────────────────────────────────────────────────────

  saveSettings(settings) {
    StorageService.saveSettings(settings);
    this.state.set('settings', settings);
  }

  // ─── Seed demo data (first launch) ────────────────────────────────────────

  seedDemoData() {
    const demo = [
      new Habit({ name: 'Morning Meditation', icon: 'self_improvement', color: 'orange', trackingType: 'binary',  frequency: 'daily',   targetValue: 1,  unit: null }),
      new Habit({ name: 'Deep Work',          icon: 'work_history',     color: 'green',  trackingType: 'time',    frequency: 'weekly',  targetValue: 600, unit: 'minutes' }),
      new Habit({ name: 'Water Intake',       icon: 'water_drop',       color: 'blue',   trackingType: 'number',  frequency: 'daily',   targetValue: 8,  unit: 'glasses' }),
    ];
    StorageService.saveHabits(demo);
    this.state.set('habits', demo);
  }
}
