/**
 * Formatters — Display helpers for the UI
 */
export const Formatters = {

  /** Format a habit's current progress as a string */
  progressLabel(habit) {
    switch (habit.trackingType) {
      case 'binary':
        return habit.completedThisCycle ? 'Done ✓' : 'Not done';
      case 'time': {
        const unit = habit.unit || 'min';
        const target = habit.targetValue;
        const current = habit.currentValue;
        if (unit === 'hours') {
          return `${(current / 60).toFixed(1)} / ${target} hrs`;
        }
        return `${current} / ${target} min`;
      }
      case 'number': {
        const u = habit.unit || '';
        return `${habit.currentValue} / ${habit.targetValue}${u ? ' ' + u : ''}`;
      }
      default:
        return '';
    }
  },

  /** 0–1 progress ratio clamped */
  progressRatio(habit) {
    if (habit.trackingType === 'binary') {
      return habit.completedThisCycle ? 1 : 0;
    }
    if (habit.targetValue === 0) return 0;
    return Math.min(1, habit.currentValue / habit.targetValue);
  },

  /** Percentage string */
  progressPercent(habit) {
    return Math.round(this.progressRatio(habit) * 100) + '%';
  },

  /** Color classes per habit color */
  colorClasses(color) {
    const map = {
      blue:   { bg: 'from-blue-400 to-purple-500',   text: 'text-blue-400',   glow: 'shadow-blue-500/20',   bar: 'bg-blue-500',    border: 'border-blue-500/20', badge: 'bg-blue-500/20 text-blue-400' },
      orange: { bg: 'from-orange-400 to-rose-500',   text: 'text-orange-400', glow: 'shadow-orange-500/20', bar: 'bg-orange-500',  border: 'border-orange-500/20', badge: 'bg-orange-500/20 text-orange-400' },
      green:  { bg: 'from-emerald-400 to-teal-500',  text: 'text-emerald-400',glow: 'shadow-emerald-500/20',bar: 'bg-emerald-500', border: 'border-emerald-500/20', badge: 'bg-emerald-500/20 text-emerald-400' },
      purple: { bg: 'from-purple-400 to-pink-500',   text: 'text-purple-400', glow: 'shadow-purple-500/20', bar: 'bg-purple-500',  border: 'border-purple-500/20', badge: 'bg-purple-500/20 text-purple-400' },
      rose:   { bg: 'from-rose-400 to-pink-500',     text: 'text-rose-400',   glow: 'shadow-rose-500/20',   bar: 'bg-rose-500',    border:'border-rose-500/20',   badge: 'bg-rose-500/20 text-rose-400' },
    };
    return map[color] || map['blue'];
  },

  /** Summary sentence for Add Habit preview */
  habitSummary(trackingType, frequency, targetValue, unit) {
    const freqLabel = { daily: 'day', weekly: 'week', monthly: 'month' }[frequency] || 'day';
    if (trackingType === 'binary') {
      return `You will <span class="font-bold">mark as done</span> this habit <span class="font-bold">once per ${freqLabel}</span>.`;
    } else if (trackingType === 'time') {
      const u = unit || 'minutes';
      return `You will <span class="font-bold">log ${targetValue} ${u}</span> per <span class="font-bold">${freqLabel}</span>.`;
    } else {
      const u = unit ? ` ${unit}` : '';
      return `You will <span class="font-bold">reach ${targetValue}${u}</span> per <span class="font-bold">${freqLabel}</span>.`;
    }
  },

  /** Streak label */
  streakLabel(n) {
    if (n === 0) return 'No streak';
    if (n === 1) return '1 Day';
    return `${n} Days`;
  },

  /** Capitalize first letter */
  capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  },

  /** Short number display */
  shortNum(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return String(n);
  },
};
