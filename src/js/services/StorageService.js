import { Habit, HabitLog, CycleHistory } from '../models/Habit.js';

/**
 * StorageService — All localStorage read/write operations
 */
export class StorageService {
  static KEYS = {
    HABITS:   'lifeos_habits',
    LOGS:     'lifeos_logs',
    HISTORY:  'lifeos_history',
    SETTINGS: 'lifeos_settings',
  };

  // ─── Habits ────────────────────────────────────────────────────────────────

  static getHabits() {
    try {
      const raw = localStorage.getItem(this.KEYS.HABITS);
      if (!raw) return [];
      return JSON.parse(raw).map(h => Habit.fromJSON(h));
    } catch { return []; }
  }

  static saveHabits(habits) {
    localStorage.setItem(this.KEYS.HABITS, JSON.stringify(habits.map(h => h.toJSON())));
  }

  // ─── Logs ──────────────────────────────────────────────────────────────────

  static getLogs() {
    try {
      const raw = localStorage.getItem(this.KEYS.LOGS);
      if (!raw) return [];
      return JSON.parse(raw).map(l => HabitLog.fromJSON(l));
    } catch { return []; }
  }

  static saveLogs(logs) {
    localStorage.setItem(this.KEYS.LOGS, JSON.stringify(logs.map(l => l.toJSON())));
  }

  static addLog(log) {
    const logs = this.getLogs();
    logs.push(log);
    this.saveLogs(logs);
  }

  static getLogsForHabit(habitId) {
    return this.getLogs().filter(l => l.habitId === habitId);
  }

  static getLogsForHabitInCycle(habitId, cycleKey) {
    return this.getLogs().filter(l => l.habitId === habitId && l.cycleKey === cycleKey);
  }

  static deleteLogsForHabit(habitId) {
    const logs = this.getLogs().filter(l => l.habitId !== habitId);
    this.saveLogs(logs);
  }

  // ─── Cycle History ─────────────────────────────────────────────────────────

  static getHistory() {
    try {
      const raw = localStorage.getItem(this.KEYS.HISTORY);
      if (!raw) return [];
      return JSON.parse(raw).map(h => CycleHistory.fromJSON(h));
    } catch { return []; }
  }

  static saveHistory(history) {
    localStorage.setItem(this.KEYS.HISTORY, JSON.stringify(history.map(h => h.toJSON())));
  }

  static addHistoryEntry(entry) {
    const history = this.getHistory();
    history.push(entry);
    this.saveHistory(history);
  }

  static getHistoryForHabit(habitId) {
    return this.getHistory().filter(h => h.habitId === habitId);
  }

  static deleteHistoryForHabit(habitId) {
    const history = this.getHistory().filter(h => h.habitId !== habitId);
    this.saveHistory(history);
  }

  // ─── Settings ──────────────────────────────────────────────────────────────

  static getSettings() {
    try {
      const raw = localStorage.getItem(this.KEYS.SETTINGS);
      if (!raw) return StorageService.defaultSettings();
      return { ...StorageService.defaultSettings(), ...JSON.parse(raw) };
    } catch { return StorageService.defaultSettings(); }
  }

  static saveSettings(settings) {
    localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
  }

  static defaultSettings() {
    return {
      userName: 'Alex',
      theme: 'dark',
      weekStartsOn: 'monday', // monday | sunday
      notificationsEnabled: true,
      defaultReminderTime: '08:00',
    };
  }

  // ─── Full Reset (settings preserved) ──────────────────────────────────────

  static clearAll() {
    localStorage.removeItem(this.KEYS.HABITS);
    localStorage.removeItem(this.KEYS.LOGS);
    localStorage.removeItem(this.KEYS.HISTORY);
  }
}
