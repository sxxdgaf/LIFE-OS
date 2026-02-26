import { Formatters } from '../utils/Formatters.js';
import { DateUtils } from '../utils/DateUtils.js';

/**
 * StatsScreen — Statistics dashboard matching the LifeOS dark design language.
 * Charts are rendered using Chart.js (loaded via CDN in index.html).
 */
export class StatsScreen {
  constructor(state, statsCtrl, navigate) {
    this.state     = state;
    this.statsCtrl = statsCtrl;
    this.navigate  = navigate;
    this._charts   = {};
    this._unsubs   = [];
    this._selectedId = null;
  }

  mount(container) {
    this._container = container;
    const habits = this.state.get('habits').filter(h => !h.archived);
    this._selectedId = habits.length > 0 ? habits[0].id : null;
    this.render();
    this._unsubs.push(this.state.subscribe('habits', () => this.render()));
  }

  unmount() {
    this._unsubs.forEach(fn => fn());
    this._unsubs = [];
    Object.values(this._charts).forEach(c => { try { c.destroy(); } catch {} });
    this._charts = {};
  }

  render() {
    const overall = this.statsCtrl.getOverallStats();
    const habits  = this.state.get('habits').filter(h => !h.archived);
    const sel     = this.state.get('statsHabitId') || this._selectedId;
    this._selectedId = sel;
    const hStats  = sel ? this.statsCtrl.getHabitStats(sel) : null;

    this._container.innerHTML = `
      <!-- Header -->
      <header class="flex items-center justify-between p-6 pt-8">
        <div>
          <p class="text-xs text-slate-400 font-medium uppercase tracking-wider">LifeOS</p>
          <h1 class="text-2xl font-bold tracking-tight">Statistics</h1>
        </div>
        <div class="flex items-center gap-2">
          <select id="stats-range" class="bg-slate-900 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-1 focus:ring-2 focus:ring-primary outline-none">
            <option value="7"  ${(this.state.get('statsRange')||30)===7  ?'selected':''}>7 days</option>
            <option value="30" ${(this.state.get('statsRange')||30)===30 ?'selected':''}>30 days</option>
            <option value="90" ${(this.state.get('statsRange')||30)===90 ?'selected':''}>90 days</option>
          </select>
        </div>
      </header>

      <!-- Overall KPI Cards -->
      <section class="px-6 mb-6">
        <div class="grid grid-cols-2 gap-3">
          <div class="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <span class="text-xs text-slate-400 uppercase tracking-widest font-semibold">Today</span>
            <span class="text-3xl font-black text-white">${overall.completedToday}<span class="text-lg text-slate-500">/${overall.totalToday}</span></span>
            <span class="text-xs text-slate-500">Habits done</span>
          </div>
          <div class="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <span class="text-xs text-slate-400 uppercase tracking-widest font-semibold">Avg Rate</span>
            <span class="text-3xl font-black text-primary">${overall.completionRate}<span class="text-lg text-primary/60">%</span></span>
            <span class="text-xs text-slate-500">Last 30 days</span>
          </div>
          <div class="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <span class="text-xs text-slate-400 uppercase tracking-widest font-semibold">Best Streak</span>
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-orange-400 text-xl">local_fire_department</span>
              <span class="text-2xl font-black text-white">${overall.bestStreak}</span>
            </div>
            <span class="text-xs text-slate-500">days</span>
          </div>
          <div class="glass-card rounded-2xl p-4 flex flex-col gap-1">
            <span class="text-xs text-slate-400 uppercase tracking-widest font-semibold">Total Habits</span>
            <span class="text-3xl font-black text-white">${overall.totalHabits}</span>
            <span class="text-xs text-slate-500">active</span>
          </div>
        </div>
      </section>

      <!-- Global Trend Chart -->
      <section class="px-6 mb-6">
        <div class="glass-card rounded-2xl p-5">
          <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Overall Completion Trend</h3>
          <div class="h-36">
            <canvas id="global-trend-chart"></canvas>
          </div>
        </div>
      </section>

      <!-- Habit Selector -->
      ${habits.length > 0 ? `
      <div class="px-6 mb-4">
        <label class="block text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">Habit Detail</label>
        <select id="habit-stat-select" class="w-full bg-slate-900 border border-slate-800 text-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary outline-none">
          ${habits.map(h => `<option value="${h.id}" ${h.id===sel?'selected':''}>${this._esc(h.name)}</option>`).join('')}
        </select>
      </div>` : ''}

      ${habits.length === 0 ? `
        <div class="px-6">
          <div class="glass-card rounded-2xl p-8 text-center text-slate-400">
            <span class="material-symbols-outlined text-4xl mb-3 block opacity-40">monitoring</span>
            <p class="font-medium">No habits to analyze yet.</p>
          </div>
        </div>` : ''}

      <!-- Per-habit Stats -->
      ${hStats ? this._habitStatsHTML(hStats) : ''}

      <!-- Bottom spacer for nav -->
      <div class="pb-32"></div>

      <!-- Bottom Nav -->
      ${this._bottomNav('stats')}
    `;

    this._bindEvents();
    this._renderCharts(hStats);
  }

  _habitStatsHTML(s) {
    const { habit, completionRate, currentStreak, longestStreak, pieData } = s;
    const c = Formatters.colorClasses(habit.color);
    return `
      <!-- Metric Cards -->
      <section class="px-6 mb-6">
        <div class="grid grid-cols-3 gap-3">
          <div class="glass-card rounded-2xl p-4 text-center">
            <span class="text-2xl font-black text-white">${completionRate.rate}<span class="text-sm text-primary">%</span></span>
            <p class="text-[10px] text-slate-400 uppercase tracking-wider mt-1">Completion</p>
          </div>
          <div class="glass-card rounded-2xl p-4 text-center">
            <div class="flex justify-center items-center gap-1 mb-1">
              <span class="material-symbols-outlined text-orange-400 text-lg">local_fire_department</span>
              <span class="text-2xl font-black text-white">${currentStreak}</span>
            </div>
            <p class="text-[10px] text-slate-400 uppercase tracking-wider">Streak</p>
          </div>
          <div class="glass-card rounded-2xl p-4 text-center">
            <span class="text-2xl font-black text-white">${longestStreak}</span>
            <p class="text-[10px] text-slate-400 uppercase tracking-wider mt-1">All-time Best</p>
          </div>
        </div>
      </section>

      <!-- Trend Line Chart -->
      <section class="px-6 mb-6">
        <div class="glass-card rounded-2xl p-5">
          <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Trend (${Formatters.capitalize(habit.frequency)})</h3>
          <div class="h-40">
            <canvas id="trend-chart"></canvas>
          </div>
        </div>
      </section>

      <!-- Weekly Bar Chart -->
      <section class="px-6 mb-6">
        <div class="glass-card rounded-2xl p-5">
          <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Last 7 Days</h3>
          <div class="h-36">
            <canvas id="weekly-chart"></canvas>
          </div>
        </div>
      </section>

      <!-- Pie Stats -->
      <section class="px-6 mb-6">
        <div class="glass-card rounded-2xl p-5">
          <h3 class="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Completion Breakdown</h3>
          <div class="flex items-center gap-6">
            <div class="w-28 h-28 flex-shrink-0">
              <canvas id="pie-chart"></canvas>
            </div>
            <div class="flex flex-col gap-3">
              <div class="flex items-center gap-3">
                <div class="w-3 h-3 rounded-full bg-primary"></div>
                <div><p class="text-sm font-bold text-white">${pieData.completed}</p><p class="text-[10px] text-slate-400">Completed</p></div>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-3 h-3 rounded-full bg-rose-500"></div>
                <div><p class="text-sm font-bold text-white">${pieData.missed}</p><p class="text-[10px] text-slate-400">Missed</p></div>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-3 h-3 rounded-full bg-slate-600"></div>
                <div><p class="text-sm font-bold text-white">${pieData.inProgress}</p><p class="text-[10px] text-slate-400">In Progress</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  _bindEvents() {
    const rangeSel = document.getElementById('stats-range');
    if (rangeSel) rangeSel.addEventListener('change', e => {
      this.state.set('statsRange', parseInt(e.target.value));
      this.render();
    });

    const habitSel = document.getElementById('habit-stat-select');
    if (habitSel) habitSel.addEventListener('change', e => {
      this._selectedId = e.target.value;
      this.state.set('statsHabitId', e.target.value);
      this.render();
    });

    this._container.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => { if (btn.dataset.nav) this.navigate(btn.dataset.nav); });
    });
  }

  _renderCharts(hStats) {
    if (typeof Chart === 'undefined') return;
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font  = { family: 'Inter', size: 11 };

    // Global trend
    this._drawGlobalTrend();

    if (!hStats) return;

    // Trend
    this._drawTrend(hStats);
    this._drawWeekly(hStats);
    this._drawPie(hStats);
  }

  _drawGlobalTrend() {
    const el = document.getElementById('global-trend-chart');
    if (!el) return;
    const trend = this.statsCtrl.getGlobalTrend();
    const labels = trend.map(t => t.label);
    const data   = trend.map(t => t.rate);
    this._charts['global'] = new Chart(el, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          data, fill: true,
          borderColor: '#0d59f2', tension: 0.4,
          backgroundColor: 'rgba(13,89,242,0.1)',
          pointRadius: 0, borderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => `${ctx.raw}%` } } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 6 } },
          y: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => v + '%', maxTicksLimit: 4 } },
        },
      },
    });
  }

  _drawTrend(hStats) {
    const el = document.getElementById('trend-chart');
    if (!el) return;
    const { trendData, habit } = hStats;
    const c = Formatters.colorClasses(habit.color);
    const color = c.bar.replace('bg-','').split('-')[0];
    const colorHex = { blue:'#3b82f6', orange:'#f97316', green:'#10b981', purple:'#a855f7', rose:'#f43f5e' }[color] || '#3b82f6';
    this._charts['trend'] = new Chart(el, {
      type: 'line',
      data: {
        labels: trendData.map(d => d.label),
        datasets: [{
          data: trendData.map(d => d.value),
          fill: true, tension: 0.4,
          borderColor: colorHex,
          backgroundColor: colorHex + '20',
          pointRadius: 0, borderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 7 } },
          y: { min: 0, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { maxTicksLimit: 4 } },
        },
      },
    });
  }

  _drawWeekly(hStats) {
    const el = document.getElementById('weekly-chart');
    if (!el) return;
    const { weeklyBarData, habit } = hStats;
    const c = Formatters.colorClasses(habit.color);
    const color = c.bar.replace('bg-','').split('-')[0];
    const colorHex = { blue:'#3b82f6', orange:'#f97316', green:'#10b981', purple:'#a855f7', rose:'#f43f5e' }[color] || '#3b82f6';
    this._charts['weekly'] = new Chart(el, {
      type: 'bar',
      data: {
        labels: weeklyBarData.map(d => d.label),
        datasets: [{
          data: weeklyBarData.map(d => d.value),
          backgroundColor: weeklyBarData.map(d => d.completed ? colorHex : colorHex + '40'),
          borderRadius: 6, borderSkipped: false,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { min: 0, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { maxTicksLimit: 4 } },
        },
      },
    });
  }

  _drawPie(hStats) {
    const el = document.getElementById('pie-chart');
    if (!el) return;
    const { pieData } = hStats;
    const total = pieData.completed + pieData.missed + pieData.inProgress;
    if (total === 0) return;
    this._charts['pie'] = new Chart(el, {
      type: 'doughnut',
      data: {
        labels: ['Completed','Missed','In Progress'],
        datasets: [{ data: [pieData.completed, pieData.missed, pieData.inProgress], backgroundColor: ['#0d59f2','#f43f5e','#475569'], borderWidth: 0, hoverOffset: 4 }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        cutout: '70%',
        plugins: { legend: { display: false } },
      },
    });
  }

  _bottomNav(active) {
    const items = [
      { id:'home',     icon:'home',       label:'Home',     screen:'home' },
      { id:'stats',    icon:'monitoring', label:'Stats',    screen:'stats' },
      { id:'add',      icon:'add',        isCta:true,       screen:'add-habit' },
      { id:'settings', icon:'settings',   label:'Settings', screen:'settings' },
    ];
    return `
      <nav class="fixed bottom-0 left-0 right-0 bg-background-dark/80 backdrop-blur-xl border-t border-white/5 px-6 pb-8 pt-4 z-50">
        <div class="flex items-center justify-between max-w-md mx-auto relative">
          ${items.map(item => item.isCta ? `
            <div class="relative -top-10">
              <button data-nav="${item.screen}" class="size-16 rounded-full bg-primary flex items-center justify-center text-white shadow-[0_8px_24px_rgba(13,89,242,0.4)] hover:scale-105 active:scale-95 transition-all">
                <span class="material-symbols-outlined text-3xl">${item.icon}</span>
              </button>
            </div>` : `
            <button data-nav="${item.screen||''}" class="flex flex-col items-center gap-1 transition-colors ${active===item.id ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}">
              <span class="material-symbols-outlined text-[28px]">${item.icon}</span>
              ${item.label?`<span class="text-[10px] font-bold uppercase tracking-widest">${item.label}</span>`:''}
            </button>`).join('')}
        </div>
      </nav>`;
  }

  _esc(str) {
    return String(str||'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
}
