import { Formatters } from '../utils/Formatters.js';
import { CycleEngine } from '../services/CycleEngine.js';
import { DateUtils } from '../utils/DateUtils.js';

/**
 * HomeScreen — Dashboard with habits list.
 * Preserves the Stitch design; injects real data.
 */
export class HomeScreen {
  constructor(state, habitCtrl, navigate) {
    this.state     = state;
    this.habitCtrl = habitCtrl;
    this.navigate  = navigate;
    this._unsubs   = [];
  }

  mount(container) {
    this._container = container;
    this.render();
    // Re-render when habits change
    this._unsubs.push(this.state.subscribe('habits', () => this.render()));
    this._unsubs.push(this.state.subscribe('activeFilter', () => this.render()));
  }

  unmount() {
    this._unsubs.forEach(fn => fn());
    this._unsubs = [];
  }

  render() {
    const habits   = this.habitCtrl.getFilteredHabits(this.state.get('activeFilter'));
    const settings = this.state.get('settings') || {};
    const all      = this.state.get('habits').filter(h => !h.archived);
    const done     = all.filter(h => h.completedThisCycle).length;
    const pct      = all.length ? Math.round((done / all.length) * 100) : 0;
    const streak   = all.length ? Math.max(0, ...all.map(h => h.streakCount || 0)) : 0;
    const circumference = 534;
    const offset = circumference - (pct / 100) * circumference;
    const hour   = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    const filter = this.state.get('activeFilter') || 'all';

    this._container.innerHTML = `
      <!-- Top Header -->
      <header class="flex items-center justify-between p-6">
        <div class="flex items-center gap-3">
          <div class="size-10 rounded-full overflow-hidden border-2 border-primary/30 bg-primary/20 flex items-center justify-center">
            <span class="material-symbols-outlined text-primary">person</span>
          </div>
          <div>
            <p class="text-xs text-slate-400 font-medium uppercase tracking-wider">LifeOS</p>
            <h1 class="text-xl font-bold tracking-tight">${greeting}, ${settings.userName || 'Alex'}</h1>
          </div>
        </div>
        <button id="btn-notif" class="size-10 flex items-center justify-center rounded-xl glass-card text-slate-400 hover:text-primary transition-colors">
          <span class="material-symbols-outlined">notifications</span>
        </button>
      </header>

      <!-- Hero Progress Ring -->
      <section class="px-6 mb-8">
        <div class="glass-card rounded-3xl p-8 relative overflow-hidden flex flex-col items-center">
          <div class="absolute -top-24 -right-24 size-64 bg-primary/20 blur-[100px] rounded-full"></div>
          <div class="relative flex items-center justify-center mb-6">
            <svg class="size-48">
              <circle class="text-slate-800" cx="96" cy="96" fill="transparent" r="85" stroke="currentColor" stroke-width="12"></circle>
              <circle class="text-primary progress-ring-circle" cx="96" cy="96" fill="transparent" r="85"
                stroke="currentColor" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
                stroke-linecap="round" stroke-width="12"
                style="filter:drop-shadow(0 0 8px rgba(13,89,242,0.4)); transition: stroke-dashoffset 0.6s ease;"></circle>
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class="text-5xl font-black text-white">${pct}<span class="text-2xl font-bold text-primary">%</span></span>
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1">Daily Goal</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4 w-full">
            <div class="glass-card bg-white/5 rounded-2xl p-4 flex flex-col items-center text-center">
              <div class="flex items-center gap-2 mb-1">
                <span class="material-symbols-outlined text-orange-400 text-xl">local_fire_department</span>
                <span class="text-lg font-bold text-white leading-none">${Formatters.streakLabel(streak)}</span>
              </div>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Best Streak</p>
            </div>
            <div class="glass-card bg-white/5 rounded-2xl p-4 flex flex-col items-center text-center">
              <div class="flex items-center gap-2 mb-1">
                <span class="material-symbols-outlined text-blue-400 text-xl">military_tech</span>
                <span class="text-lg font-bold text-white leading-none">${done}/${all.length}</span>
              </div>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Completed</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Filter Tabs -->
      <div class="px-6 flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold">Habits</h2>
        <div class="flex gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
          ${['all','daily','weekly','monthly'].map(f => `
            <button data-filter="${f}" class="filter-tab px-3 py-1 text-xs font-bold rounded-md transition-all ${filter === f ? 'bg-primary text-white' : 'text-slate-500 hover:text-slate-200'}">
              ${Formatters.capitalize(f)}
            </button>`).join('')}
        </div>
      </div>

      <!-- Habits List -->
      <section class="px-6 flex flex-col gap-4 pb-32" id="habits-list">
        ${habits.length === 0
          ? `<div class="glass-card rounded-2xl p-8 text-center text-slate-400">
               <span class="material-symbols-outlined text-4xl mb-3 block opacity-40">add_task</span>
               <p class="font-medium">No habits yet.</p>
               <p class="text-sm mt-1">Tap <span class="text-primary font-bold">+</span> to add your first habit.</p>
             </div>`
          : habits.map(h => this._habitCard(h)).join('')
        }
      </section>

      <!-- Bottom Nav -->
      ${this._bottomNav('home')}
    `;

    this._bindEvents();
  }

  _habitCard(h) {
    const c   = Formatters.colorClasses(h.color);
    const pct = Formatters.progressRatio(h);
    const barW = Math.round(pct * 100);
    const progress = Formatters.progressLabel(h);
    const resetLabel = CycleEngine.timeUntilReset(h);
    const freqCap = Formatters.capitalize(h.frequency);

    if (h.trackingType === 'binary') {
      return `
        <div class="relative overflow-hidden glass-card rounded-2xl p-5 group" data-habit-id="${h.id}">
          <div class="absolute inset-0 bg-gradient-to-br from-${h.color}-500/10 to-transparent opacity-50"></div>
          <div class="relative flex justify-between items-center">
            <div class="flex gap-4 items-center">
              <div class="size-12 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white shadow-lg ${c.glow}">
                <span class="material-symbols-outlined">${h.icon}</span>
              </div>
              <div>
                <h3 class="font-bold text-white">${this._esc(h.name)}</h3>
                <div class="flex gap-2 items-center text-xs text-slate-400 mt-0.5">
                  <span class="px-1.5 py-0.5 rounded bg-white/5">${freqCap}</span>
                  <span>•</span>
                  <span class="font-medium ${c.text}">${progress}</span>
                </div>
              </div>
            </div>
            <button class="btn-toggle size-12 rounded-full border flex items-center justify-center text-white transition-all active:scale-95
              ${h.completedThisCycle ? 'bg-primary border-primary' : 'bg-white/5 border-white/10 hover:bg-primary hover:border-primary'}"
              data-habit-id="${h.id}">
              <span class="material-symbols-outlined text-2xl">check</span>
            </button>
          </div>
          <div class="relative flex justify-end mt-1">
            <span class="text-[10px] text-slate-600">${resetLabel}</span>
          </div>
        </div>`;
    }

    if (h.trackingType === 'time') {
      return `
        <div class="relative overflow-hidden glass-card rounded-2xl p-5" data-habit-id="${h.id}">
          <div class="absolute inset-0 bg-gradient-to-br from-${h.color}-500/10 to-transparent opacity-50"></div>
          <div class="relative">
            <div class="flex justify-between items-start mb-4">
              <div class="flex gap-4 items-center">
                <div class="size-12 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white shadow-lg ${c.glow}">
                  <span class="material-symbols-outlined">${h.icon}</span>
                </div>
                <div>
                  <h3 class="font-bold text-white">${this._esc(h.name)}</h3>
                  <div class="flex gap-2 items-center text-xs text-slate-400 mt-0.5">
                    <span class="px-1.5 py-0.5 rounded bg-white/5">${freqCap}</span>
                    <span>•</span>
                    <span class="font-medium ${c.text}">${progress}</span>
                  </div>
                </div>
              </div>
              <button class="btn-add-time px-4 py-2 rounded-lg ${c.badge} text-xs font-bold border ${c.border} hover:opacity-80 transition-colors"
                data-habit-id="${h.id}">+ Add Time</button>
            </div>
            <div class="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
              <div class="${c.bar} h-full rounded-full transition-all" style="width:${barW}%; box-shadow:0 0 8px rgba(16,185,129,0.4);"></div>
            </div>
            <div class="flex justify-between mt-1">
              <span class="text-[10px] text-slate-600">${resetLabel}</span>
              <span class="text-[10px] ${c.text} font-bold">${barW}%</span>
            </div>
          </div>
        </div>`;
    }

    // number — no upper cap; allow tracking beyond target
    const isOver    = h.currentValue > h.targetValue;
    const rawBarW   = h.targetValue > 0 ? (h.currentValue / h.targetValue) * 100 : 0;
    const displayBarW = Math.min(rawBarW, 100);   // bar caps at 100% visually
    const overBarW    = isOver ? Math.min(((h.currentValue - h.targetValue) / h.targetValue) * 100, 100) : 0;
    return `
      <div class="relative overflow-hidden glass-card rounded-2xl p-5" data-habit-id="${h.id}">
        <div class="absolute inset-0 bg-gradient-to-br from-${h.color}-500/10 to-transparent opacity-50"></div>
        <div class="relative flex justify-between items-center">
          <div class="flex gap-4 items-center">
            <div class="size-12 rounded-xl bg-gradient-to-br ${c.bg} flex items-center justify-center text-white shadow-lg ${c.glow}">
              <span class="material-symbols-outlined">${h.icon}</span>
            </div>
            <div>
              <h3 class="font-bold text-white">${this._esc(h.name)}</h3>
              <div class="flex gap-2 items-center text-xs text-slate-400 mt-0.5">
                <span class="px-1.5 py-0.5 rounded bg-white/5">${freqCap}</span>
                <span>•</span>
                <span class="font-medium ${isOver ? 'text-emerald-400' : c.text}">${progress}${isOver ? ' ✓' : ''}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button class="btn-decrement size-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              data-habit-id="${h.id}">
              <span class="material-symbols-outlined text-lg">remove</span>
            </button>
            <span class="text-xl font-bold text-white min-w-[2rem] text-center tabular-nums leading-none">${h.currentValue}</span>
            <button class="btn-increment size-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              data-habit-id="${h.id}">
              <span class="material-symbols-outlined text-lg">add</span>
            </button>
          </div>
        </div>
        <!-- Progress bar: base layer + emerald overflow layer -->
        <div class="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden relative">
          <div class="${isOver ? 'bg-emerald-500' : c.bar} h-full rounded-full transition-all"
            style="width:${displayBarW}%;"></div>
        </div>
        <div class="flex justify-between mt-1">
          <span class="text-[10px] text-slate-600">${resetLabel}</span>
          <span class="text-[10px] ${isOver ? 'text-emerald-400' : c.text} font-bold tabular-nums">${Math.round(rawBarW)}%</span>
        </div>
      </div>`;
  }

  _bottomNav(active) {
    const items = [
      { id: 'home',      icon: 'home',       label: 'Home',     screen: 'home' },
      { id: 'stats',     icon: 'monitoring', label: 'Stats',    screen: 'stats' },
      { id: 'add',       icon: 'add',        label: '',         screen: 'add-habit', isCta: true },
      { id: 'settings',  icon: 'settings',   label: 'Settings', screen: 'settings' },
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
            <button data-nav="${item.screen || ''}" class="flex flex-col items-center gap-1 group transition-colors ${active === item.id ? 'text-primary' : 'text-slate-500 hover:text-slate-300'}">
              <span class="material-symbols-outlined text-[28px]">${item.icon}</span>
              ${item.label ? `<span class="text-[10px] font-bold uppercase tracking-widest">${item.label}</span>` : ''}
            </button>`
          ).join('')}
        </div>
      </nav>`;
  }

  _bindEvents() {
    // Filter tabs
    this._container.querySelectorAll('.filter-tab').forEach(btn => {
      btn.addEventListener('click', () => this.state.set('activeFilter', btn.dataset.filter));
    });

    // Binary toggle
    this._container.querySelectorAll('.btn-toggle').forEach(btn => {
      btn.addEventListener('click', () => this.habitCtrl.toggleBinary(btn.dataset.habitId));
    });

    // Time + Add Time
    this._container.querySelectorAll('.btn-add-time').forEach(btn => {
      btn.addEventListener('click', () => this._showAddTimeDialog(btn.dataset.habitId));
    });

    // Number: inc/dec
    this._container.querySelectorAll('.btn-increment').forEach(btn => {
      btn.addEventListener('click', () => this.habitCtrl.increment(btn.dataset.habitId));
    });
    this._container.querySelectorAll('.btn-decrement').forEach(btn => {
      btn.addEventListener('click', () => this.habitCtrl.decrement(btn.dataset.habitId));
    });

    // Long-press / right-click on habit card: edit
    this._container.querySelectorAll('[data-habit-id]').forEach(card => {
      if (card.classList.contains('btn-toggle') || card.classList.contains('btn-increment') ||
          card.classList.contains('btn-decrement') || card.classList.contains('btn-add-time')) return;
      let pressTimer;
      card.addEventListener('pointerdown', () => {
        pressTimer = setTimeout(() => {
          const id = card.dataset.habitId;
          if (id) this.navigate('add-habit', { selectedHabit: this.habitCtrl.getHabit(id), editMode: true });
        }, 600);
      });
      card.addEventListener('pointerup', () => clearTimeout(pressTimer));
      card.addEventListener('pointercancel', () => clearTimeout(pressTimer));
    });

    // Bottom nav
    this._container.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const screen = btn.dataset.nav;
        if (screen) this.navigate(screen);
      });
    });
  }

  _showAddTimeDialog(habitId) {
    const habit = this.habitCtrl.getHabit(habitId);
    if (!habit) return;
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[200] flex items-end justify-center p-4 bg-black/60 backdrop-blur-sm';
    modal.innerHTML = `
      <div class="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5">
        <h3 class="text-lg font-bold text-white">Add Time — ${this._esc(habit.name)}</h3>
        <div class="grid grid-cols-3 gap-3">
          ${[15, 30, 45, 60, 90, 120].map(m => `
            <button class="quick-time py-3 rounded-xl bg-slate-800 hover:bg-primary/20 border border-slate-700 hover:border-primary/50 text-sm font-bold text-slate-200 transition-all" data-mins="${m}">
              ${m < 60 ? m + 'm' : (m/60) + 'h'}
            </button>`).join('')}
        </div>
        <div class="flex items-center gap-3">
          <input id="custom-time-input" type="number" min="1" max="999" placeholder="Custom mins"
            class="flex-1 h-12 px-4 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-primary outline-none"/>
          <button id="add-custom-time" class="px-5 h-12 bg-primary rounded-xl text-white font-bold hover:bg-primary/90 transition-colors">Add</button>
        </div>
        <button id="close-time-modal" class="w-full py-3 rounded-xl bg-slate-800 text-slate-400 text-sm font-medium hover:bg-slate-700 transition-colors">Cancel</button>
      </div>`;

    document.body.appendChild(modal);

    modal.querySelectorAll('.quick-time').forEach(btn => {
      btn.addEventListener('click', () => {
        this.habitCtrl.addTime(habitId, parseInt(btn.dataset.mins));
        modal.remove();
      });
    });
    modal.querySelector('#add-custom-time').addEventListener('click', () => {
      const val = parseInt(modal.querySelector('#custom-time-input').value);
      if (val > 0) { this.habitCtrl.addTime(habitId, val); modal.remove(); }
    });
    modal.querySelector('#close-time-modal').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
  }

  _esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
}
