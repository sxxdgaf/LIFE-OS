import { CycleHistory } from '../models/Habit.js';
import { DateUtils } from '../utils/DateUtils.js';
import { StorageService } from './StorageService.js';

/**
 * CycleEngine — Manages cycle rolling logic for all habit frequencies.
 *
 * On each app boot, checkAndResetAll() is called.
 * If a habit's cycle window has expired, the engine:
 *   1. Archives the completed (or missed) cycle into history.
 *   2. Recalculates the streak.
 *   3. Resets currentValue and completedThisCycle on the habit.
 *   4. Sets the new cycleStartDate.
 *
 * If the app was closed for multiple cycles (e.g., 5 missed days), the engine
 * will walk forward from the last cycleStartDate and archive every missed cycle.
 */
export class CycleEngine {

  /**
   * Check and reset all habits that have expired cycles.
   * @param {Habit[]} habits
   * @returns {Habit[]} updated habits array (mutations applied, ready to save)
   */
  static checkAndResetAll(habits) {
    return habits.map(habit => this._processHabit(habit));
  }

  // ─── Internal ──────────────────────────────────────────────────────────────

  static _processHabit(habit) {
    let h = { ...habit };

    // Walk forward through all expired cycles
    let safetyCounter = 0;
    while (this._isCycleExpired(h) && safetyCounter < 1000) {
      safetyCounter++;
      h = this._archiveAndReset(h);
    }

    return h;
  }

  static _isCycleExpired(habit) {
    const cycleStart = new Date(habit.cycleStartDate);
    const cycleEnd   = DateUtils.getCycleEnd(habit.frequency, cycleStart);
    return new Date() >= cycleEnd;
  }

  static _archiveAndReset(habit) {
    const cycleStart = new Date(habit.cycleStartDate);
    const cycleEnd   = DateUtils.getCycleEnd(habit.frequency, cycleStart);
    const cycleKey   = DateUtils.getCycleKey(habit.frequency, cycleStart);

    const completed = habit.completedThisCycle;

    // Build streak
    let newStreak = 0;
    let newLongest = habit.longestStreak || 0;
    if (completed) {
      newStreak  = (habit.streakCount || 0) + 1;
      newLongest = Math.max(newStreak, newLongest);
    } else {
      newStreak = 0; // streak broken
    }

    // Archive this cycle
    const entry = new CycleHistory({
      habitId:     habit.id,
      cycleKey,
      frequency:   habit.frequency,
      startDate:   cycleStart.toISOString(),
      endDate:     cycleEnd.toISOString(),
      totalValue:  habit.currentValue,
      targetValue: habit.targetValue,
      completed,
      streakAt:    newStreak,
    });
    StorageService.addHistoryEntry(entry);

    // Reset habit for next cycle
    return {
      ...habit,
      cycleStartDate:     cycleEnd.toISOString(),
      currentValue:       0,
      completedThisCycle: false,
      streakCount:        newStreak,
      longestStreak:      newLongest,
      updatedAt:          new Date().toISOString(),
    };
  }

  // ─── Helpers for manual use ────────────────────────────────────────────────

  /** Get the end date of the current cycle for a habit */
  static getCycleEndDate(habit) {
    return DateUtils.getCycleEnd(habit.frequency, new Date(habit.cycleStartDate));
  }

  /** Get the current cycle key for a habit */
  static currentCycleKey(habit) {
    return DateUtils.getCycleKey(habit.frequency, new Date(habit.cycleStartDate));
  }

  /** How many ms remain in the current cycle */
  static msRemainingInCycle(habit) {
    const end = this.getCycleEndDate(habit);
    return Math.max(0, end - new Date());
  }

  /** Human-readable time until reset */
  static timeUntilReset(habit) {
    const ms = this.msRemainingInCycle(habit);
    if (ms <= 0) return 'Resetting…';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    if (h > 0) return `${h}h ${m}m until reset`;
    return `${m}m until reset`;
  }

  /**
   * When frequency changes on an existing habit:
   * Archive current cycle with what's there, reset with new frequency.
   */
  static changeFrequency(habit, newFrequency) {
    const cycleKey   = DateUtils.getCycleKey(habit.frequency, new Date(habit.cycleStartDate));
    const cycleStart = new Date(habit.cycleStartDate);
    const cycleEnd   = DateUtils.getCycleEnd(habit.frequency, cycleStart);

    // Archive the partial cycle
    const entry = new CycleHistory({
      habitId:     habit.id,
      cycleKey,
      frequency:   habit.frequency,
      startDate:   cycleStart.toISOString(),
      endDate:     cycleEnd.toISOString(),
      totalValue:  habit.currentValue,
      targetValue: habit.targetValue,
      completed:   habit.completedThisCycle,
      streakAt:    habit.streakCount,
      note:        'frequency-changed',
    });
    StorageService.addHistoryEntry(entry);

    return {
      ...habit,
      frequency:          newFrequency,
      cycleStartDate:     DateUtils.getCycleStart(newFrequency).toISOString(),
      currentValue:       0,
      completedThisCycle: false,
      updatedAt:          new Date().toISOString(),
    };
  }
}
