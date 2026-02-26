import { DateUtils } from '../utils/DateUtils.js';

/**
 * StatsEngine — Computes all statistics from logs and history.
 * Pure functions: no side-effects, no state.
 */
export class StatsEngine {

  // ─── Completion Rate ───────────────────────────────────────────────────────

  /**
   * % of cycles completed over last N cycles.
   * @returns { rate: 0-100, completed: n, total: n }
   */
  static completionRate(habitId, history, cycleCount = 30) {
    const entries = history
      .filter(h => h.habitId === habitId)
      .slice(-cycleCount);
    if (entries.length === 0) return { rate: 0, completed: 0, total: 0 };
    const completed = entries.filter(e => e.completed).length;
    return {
      rate: Math.round((completed / entries.length) * 100),
      completed,
      total: entries.length,
    };
  }

  // ─── Streak ────────────────────────────────────────────────────────────────

  /**
   * Current streak from history + live habit state.
   */
  static currentStreak(habit) {
    return habit.streakCount || 0;
  }

  static longestStreak(habit, history) {
    const entries = history.filter(h => h.habitId === habit.id);
    let max = habit.longestStreak || 0;
    entries.forEach(e => { if (e.streakAt > max) max = e.streakAt; });
    return max;
  }

  // ─── Line Graph (Trend) ────────────────────────────────────────────────────

  /**
   * Returns 30 data points for a line/area chart.
   * Each point: { label, value, cycleKey, completed }
   */
  static trendData(habitId, habit, history, logs, pointCount = 30) {
    const frequency = habit.frequency;
    const keys = DateUtils.getPreviousCycleKeys(frequency, pointCount);
    const histMap = {};
    history.filter(h => h.habitId === habitId).forEach(e => { histMap[e.cycleKey] = e; });

    // current live cycle
    const currentKey = DateUtils.getCycleKey(frequency);

    return keys.map(key => {
      if (key === currentKey) {
        return {
          label:     this._shortLabel(frequency, key),
          value:     habit.currentValue,
          target:    habit.targetValue,
          completed: habit.completedThisCycle,
          cycleKey:  key,
          isCurrent: true,
        };
      }
      const entry = histMap[key];
      return {
        label:     this._shortLabel(frequency, key),
        value:     entry ? entry.totalValue : 0,
        target:    entry ? entry.targetValue : habit.targetValue,
        completed: entry ? entry.completed : false,
        cycleKey:  key,
        isCurrent: false,
      };
    });
  }

  // ─── Weekly Bar Graph ──────────────────────────────────────────────────────

  /**
   * 7-day bar data (always daily, regardless of habit frequency).
   * Returns [{ label, value, completed }] for Sun–Sat or Mon–Sun.
   */
  static weeklyBarData(habitId, habit, history, logs) {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = DateUtils.toLocalDateString(d);
      const label  = DateUtils.shortWeekday(d);

      // Look in history for daily habits, or in logs for others
      if (habit.frequency === 'daily') {
        const isToday = i === 0;
        if (isToday) {
          days.push({ label, value: habit.currentValue, target: habit.targetValue, completed: habit.completedThisCycle });
        } else {
          const histMap = {};
          history.filter(h => h.habitId === habitId).forEach(e => { histMap[e.cycleKey] = e; });
          const entry = histMap[dayKey];
          days.push({ label, value: entry ? entry.totalValue : 0, target: habit.targetValue, completed: entry ? entry.completed : false });
        }
      } else {
        // For weekly/monthly habits, show daily log totals
        const dayLogs = logs.filter(l => l.habitId === habitId && DateUtils.toLocalDateString(new Date(l.timestamp)) === dayKey);
        const sum = dayLogs.reduce((a, b) => a + (Number(b.value) || 0), 0);
        days.push({ label, value: sum, target: null, completed: false });
      }
    }
    return days;
  }

  // ─── Pie Data ──────────────────────────────────────────────────────────────

  /**
   * Returns { completed, missed, partial } counts for last N cycles.
   */
  static pieData(habitId, habit, history, cycleCount = 30) {
    const keys = DateUtils.getPreviousCycleKeys(habit.frequency, cycleCount);
    const currentKey = DateUtils.getCycleKey(habit.frequency);
    const histMap = {};
    history.filter(h => h.habitId === habitId).forEach(e => { histMap[e.cycleKey] = e; });

    let completed = 0, missed = 0, inProgress = 0;
    keys.forEach(key => {
      if (key === currentKey) {
        if (habit.completedThisCycle) completed++;
        else inProgress++;
      } else {
        const entry = histMap[key];
        if (!entry) missed++;
        else if (entry.completed) completed++;
        else missed++;
      }
    });
    return { completed, missed, inProgress };
  }

  // ─── Overall Stats (all habits) ────────────────────────────────────────────

  /**
   * Aggregate stats across all active habits.
   */
  static overallStats(habits, history, logs) {
    const total = habits.filter(h => !h.archived).length;
    if (total === 0) return { completedToday: 0, totalToday: 0, completionRate: 0, bestStreak: 0, totalHabits: 0 };

    const completedToday = habits.filter(h => !h.archived && h.completedThisCycle).length;
    const rates = habits
      .filter(h => !h.archived)
      .map(h => this.completionRate(h.id, history, 30).rate);
    const avgRate = rates.length ? Math.round(rates.reduce((a, b) => a + b, 0) / rates.length) : 0;
    const bestStreak = Math.max(0, ...habits.filter(h => !h.archived).map(h => h.streakCount || 0));

    return {
      completedToday,
      totalToday:     total,
      completionRate: avgRate,
      bestStreak,
      totalHabits:    total,
    };
  }

  // ─── Internal Helpers ──────────────────────────────────────────────────────

  static _shortLabel(frequency, key) {
    if (frequency === 'daily') {
      // key is YYYY-MM-DD
      const d = new Date(key + 'T00:00:00');
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } else if (frequency === 'weekly') {
      return key.replace(/\d{4}-/, ''); // W01
    } else {
      const parts = key.split('-');
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      return months[parseInt(parts[1], 10) - 1] || key;
    }
  }
}
