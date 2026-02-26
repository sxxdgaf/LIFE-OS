/**
 * Habit Model
 * Core data structure for every trackable habit.
 */
export class Habit {
  constructor(data = {}) {
    this.id                 = data.id                 || crypto.randomUUID();
    this.name               = data.name               || '';
    this.icon               = data.icon               || 'water_drop';
    this.color              = data.color              || 'blue';
    this.trackingType       = data.trackingType       || 'binary';   // binary | time | number
    this.frequency          = data.frequency          || 'daily';    // daily | weekly | monthly
    this.targetValue        = data.targetValue        != null ? Number(data.targetValue) : 1;
    this.unit               = data.unit               || null;       // minutes | hours | count | null
    this.requiredCompletions= data.requiredCompletions != null ? Number(data.requiredCompletions) : 1;
    this.cycleStartDate     = data.cycleStartDate     || new Date().toISOString();
    this.cycleEndDate       = data.cycleEndDate       || null;
    this.endCondition       = data.endCondition       || null;       // null | { type:'date'|'count', value }
    this.reminderSettings   = data.reminderSettings   || { enabled: false, time: '08:00' };
    this.streakCount        = data.streakCount        != null ? Number(data.streakCount) : 0;
    this.longestStreak      = data.longestStreak      != null ? Number(data.longestStreak) : 0;
    this.currentValue       = data.currentValue       != null ? Number(data.currentValue) : 0;
    this.completedThisCycle = data.completedThisCycle || false;
    this.archived           = data.archived           || false;
    this.createdAt          = data.createdAt          || new Date().toISOString();
    this.updatedAt          = data.updatedAt          || new Date().toISOString();
  }

  /** Returns a plain object safe for JSON serialization */
  toJSON() {
    return { ...this };
  }

  /** Build a Habit from a plain JSON object */
  static fromJSON(obj) {
    return new Habit(obj);
  }
}

/**
 * HabitLog — one timestamped entry for a habit
 */
export class HabitLog {
  constructor(data = {}) {
    this.id        = data.id        || crypto.randomUUID();
    this.habitId   = data.habitId   || '';
    this.value     = data.value     != null ? data.value : 0;  // boolean cast to 0/1 for binary
    this.timestamp = data.timestamp || new Date().toISOString();
    this.cycleKey  = data.cycleKey  || '';  // '2026-02-26' | '2026-W08' | '2026-02'
    this.note      = data.note      || '';
  }

  toJSON() { return { ...this }; }
  static fromJSON(obj) { return new HabitLog(obj); }
}

/**
 * CycleHistory — snapshot of a completed cycle
 */
export class CycleHistory {
  constructor(data = {}) {
    this.id          = data.id          || crypto.randomUUID();
    this.habitId     = data.habitId     || '';
    this.cycleKey    = data.cycleKey    || '';
    this.frequency   = data.frequency   || 'daily';
    this.startDate   = data.startDate   || '';
    this.endDate     = data.endDate     || '';
    this.totalValue  = data.totalValue  != null ? Number(data.totalValue) : 0;
    this.targetValue = data.targetValue != null ? Number(data.targetValue) : 1;
    this.completed   = data.completed   || false;
    this.streakAt    = data.streakAt    != null ? Number(data.streakAt) : 0;
    this.archivedAt  = data.archivedAt  || new Date().toISOString();
  }
  toJSON() { return { ...this }; }
  static fromJSON(obj) { return new CycleHistory(obj); }
}
