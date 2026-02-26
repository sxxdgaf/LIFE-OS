import { StatsEngine } from '../services/StatsEngine.js';

/**
 * StatsController — Aggregates stats data for the Stats screen.
 * Reads from appState and delegates calculation to StatsEngine.
 */
export class StatsController {
  constructor(state) {
    this.state = state;
  }

  /** Overall combined stats for the header */
  getOverallStats() {
    const habits  = this.state.get('habits');
    const history = this.state.get('history');
    const logs    = this.state.get('logs');
    return StatsEngine.overallStats(habits, history, logs);
  }

  /** Full stats payload for a single habit */
  getHabitStats(habitId) {
    const habits  = this.state.get('habits');
    const history = this.state.get('history');
    const logs    = this.state.get('logs');
    const habit   = habits.find(h => h.id === habitId);
    if (!habit) return null;

    const range = this.state.get('statsRange') || 30;

    return {
      habit,
      completionRate: StatsEngine.completionRate(habitId, history, range),
      currentStreak:  StatsEngine.currentStreak(habit),
      longestStreak:  StatsEngine.longestStreak(habit, history),
      trendData:      StatsEngine.trendData(habitId, habit, history, logs, range),
      weeklyBarData:  StatsEngine.weeklyBarData(habitId, habit, history, logs),
      pieData:        StatsEngine.pieData(habitId, habit, history, range),
    };
  }

  /** Returns stats for all non-archived habits */
  getAllHabitStats() {
    const habits = this.state.get('habits').filter(h => !h.archived);
    return habits.map(h => this.getHabitStats(h.id));
  }

  /** Trend data for the global completion rate (last 30 days) */
  getGlobalTrend() {
    const habits  = this.state.get('habits').filter(h => !h.archived && h.frequency === 'daily');
    const history = this.state.get('history');
    const range   = 30;

    const keys = Array.from({ length: range }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (range - 1 - i));
      return { key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, date: d };
    });

    return keys.map(({ key, date }) => {
      if (habits.length === 0) return { label: date.toLocaleDateString(undefined, { month:'short', day:'numeric' }), rate: 0 };
      const rates = habits.map(h => {
        const entry = history.find(hx => hx.habitId === h.id && hx.cycleKey === key);
        return entry ? (entry.completed ? 100 : 0) : null;
      }).filter(r => r !== null);
      const avg = rates.length ? Math.round(rates.reduce((a,b)=>a+b,0)/rates.length) : 0;
      return { label: date.toLocaleDateString(undefined, { month:'short', day:'numeric' }), rate: avg };
    });
  }
}
