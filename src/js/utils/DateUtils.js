/**
 * DateUtils — All date/timezone helpers
 */
export const DateUtils = {

  /** Local midnight for a given date (or today) */
  localMidnight(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  },

  /** ISO date string YYYY-MM-DD in LOCAL time */
  toLocalDateString(date = new Date()) {
    const d = new Date(date);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  /** ISO week key: YYYY-WNN */
  toWeekKey(date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    // ISO week: Monday-based
    const dayOfWeek = (d.getDay() + 6) % 7;
    const startOfWeek = new Date(d);
    startOfWeek.setDate(d.getDate() - dayOfWeek);
    const y = startOfWeek.getFullYear();
    const startOfYear = new Date(y, 0, 1);
    const weekNum = Math.ceil(((startOfWeek - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
    return `${y}-W${String(weekNum).padStart(2, '0')}`;
  },

  /** Month key: YYYY-MM */
  toMonthKey(date = new Date()) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  },

  /** Get the cycle key based on frequency */
  getCycleKey(frequency, date = new Date()) {
    switch (frequency) {
      case 'daily':   return this.toLocalDateString(date);
      case 'weekly':  return this.toWeekKey(date);
      case 'monthly': return this.toMonthKey(date);
      default:        return this.toLocalDateString(date);
    }
  },

  /** Get start of current cycle for a habit */
  getCycleStart(frequency, date = new Date()) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    if (frequency === 'daily') {
      return d;
    } else if (frequency === 'weekly') {
      const dayOfWeek = (d.getDay() + 6) % 7; // Monday = 0
      d.setDate(d.getDate() - dayOfWeek);
      return d;
    } else if (frequency === 'monthly') {
      return new Date(d.getFullYear(), d.getMonth(), 1);
    }
    return d;
  },

  /** Get end of current cycle (exclusive) */
  getCycleEnd(frequency, cycleStart) {
    const d = new Date(cycleStart);
    if (frequency === 'daily') {
      d.setDate(d.getDate() + 1);
    } else if (frequency === 'weekly') {
      d.setDate(d.getDate() + 7);
    } else if (frequency === 'monthly') {
      d.setMonth(d.getMonth() + 1);
      d.setDate(1);
    }
    return d;
  },

  /** Check if a habit's cycle has expired */
  isCycleExpired(frequency, cycleStartDate) {
    const cycleStart = new Date(cycleStartDate);
    const cycleEnd   = this.getCycleEnd(frequency, cycleStart);
    return new Date() >= cycleEnd;
  },

  /** Get previous N cycle keys */
  getPreviousCycleKeys(frequency, n = 30) {
    const keys = [];
    const now  = new Date();
    for (let i = 0; i < n; i++) {
      const d = new Date(now);
      if (frequency === 'daily') {
        d.setDate(d.getDate() - i);
      } else if (frequency === 'weekly') {
        d.setDate(d.getDate() - i * 7);
      } else if (frequency === 'monthly') {
        d.setMonth(d.getMonth() - i);
      }
      keys.unshift(this.getCycleKey(frequency, d));
    }
    return keys;
  },

  /** Friendly display for a date */
  friendlyDate(isoString) {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  },

  /** Format minutes as "Xh Ym" */
  formatMinutes(mins) {
    if (mins < 60) return `${mins}m`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  },

  /** Number of days between two dates */
  daysBetween(a, b) {
    const msPerDay = 86400000;
    return Math.floor((new Date(b) - new Date(a)) / msPerDay);
  },

  /** Short weekday label */
  shortWeekday(date) {
    return new Date(date).toLocaleDateString(undefined, { weekday: 'short' });
  },
};
