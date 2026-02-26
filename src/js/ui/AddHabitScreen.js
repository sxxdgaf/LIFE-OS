import { Formatters } from '../utils/Formatters.js';

const ICONS = [
  'water_drop','fitness_center','menu_book','self_improvement','code','bedtime',
  'work_history','directions_run','restaurant','favorite','psychology','play_arrow',
  'music_note','brush','language','eco','local_fire_department','star',
];

const COLORS = ['blue','orange','green','purple','rose'];

/**
 * AddHabitScreen — Preserves Stitch design; wires full form logic.
 */
export class AddHabitScreen {
  constructor(state, habitCtrl, navigate) {
    this.state     = state;
    this.habitCtrl = habitCtrl;
    this.navigate  = navigate;
    this._draft    = this._defaultDraft();
  }

  mount(container) {
    this._container = container;

    // Populate draft from edit mode if applicable
    const editing = this.state.get('selectedHabit');
    if (this.state.get('editMode') && editing) {
      this._draft = { ...this._defaultDraft(), ...editing };
    } else {
      this._draft = this._defaultDraft();
    }
    this.render();
  }

  unmount() {}

  render() {
    const d    = this._draft;
    const isEdit = this.state.get('editMode') && this.state.get('selectedHabit');

    this._container.innerHTML = `
      <!-- Header -->
      <header class="sticky top-0 z-50 bg-background-dark/80 backdrop-blur-md border-b border-slate-800">
        <div class="flex items-center justify-between p-4 max-w-2xl mx-auto w-full">
          <button id="btn-close-add" class="flex items-center justify-center p-2 rounded-lg hover:bg-slate-800 transition-colors">
            <span class="material-symbols-outlined text-slate-400">close</span>
          </button>
          <h1 class="text-lg font-bold tracking-tight">${isEdit ? 'Edit Habit' : 'New Habit'}</h1>
          ${isEdit ? `<button id="btn-delete-habit" class="flex items-center justify-center p-2 rounded-lg hover:bg-rose-500/10 text-rose-400 transition-colors">
            <span class="material-symbols-outlined">delete</span>
          </button>` : '<div class="w-10"></div>'}
        </div>
      </header>

      <main class="max-w-2xl mx-auto px-4 py-6 pb-40 space-y-8">

        <!-- Section 1: Basic Info -->
        <section class="space-y-4">
          <label class="block text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Habit Details</label>
          <input id="habit-name" class="w-full h-14 px-4 bg-slate-900 border border-slate-800 rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all text-lg text-white"
            placeholder="e.g. Drink 2L Water" type="text" value="${this._esc(d.name)}"/>

          <!-- Icon Selector -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-2">Icon</label>
            <div class="flex gap-3 overflow-x-auto pb-2 no-scrollbar" id="icon-grid">
              ${ICONS.map(ic => `
                <button class="icon-btn flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-xl border transition-colors
                  ${d.icon === ic ? 'bg-primary border-primary text-white' : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-primary/50'}"
                  data-icon="${ic}">
                  <span class="material-symbols-outlined">${ic}</span>
                </button>`).join('')}
            </div>
          </div>

          <!-- Color Picker -->
          <div>
            <label class="block text-sm font-medium text-slate-400 mb-2">Color Tag</label>
            <div class="flex gap-4" id="color-grid">
              ${COLORS.map(col => {
                const map = { blue:'bg-blue-500', orange:'bg-orange-500', green:'bg-emerald-500', purple:'bg-purple-500', rose:'bg-rose-500' };
                return `<button class="color-btn w-6 h-6 rounded-full ${map[col]} transition-all cursor-pointer
                  ${d.color === col ? 'ring-4 ring-offset-2 dark:ring-offset-background-dark ring-current scale-110 opacity-100' : 'opacity-40 hover:opacity-100'}"
                  data-color="${col}" style="color:var(--tw-ring-color)"></button>`;
              }).join('')}
            </div>
          </div>
        </section>

        <!-- Section 2: Tracking Type -->
        <section class="space-y-4">
          <label class="block text-sm font-semibold text-slate-400 uppercase tracking-wider">Tracking Type</label>
          <div class="grid grid-cols-1 gap-3" id="tracking-grid">
            ${[
              { type:'binary', icon:'check_circle', title:'Binary', desc:"Simple 'Yes' or 'No' completion." },
              { type:'time',   icon:'timer',        title:'Time',   desc:'Track duration in minutes or hours.' },
              { type:'number', icon:'square',       title:'Number', desc:'Counter for repetitions or quantity.' },
            ].map(t => `
              <div class="tracking-option group relative overflow-hidden p-4 rounded-xl border-2 cursor-pointer transition-all
                ${d.trackingType === t.type ? 'border-primary bg-primary/5' : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'}"
                data-type="${t.type}">
                <div class="flex items-start gap-4">
                  <div class="p-3 rounded-lg text-white ${d.trackingType === t.type ? 'bg-primary' : 'bg-slate-800 text-slate-400'}">
                    <span class="material-symbols-outlined">${t.icon}</span>
                  </div>
                  <div>
                    <h4 class="font-bold text-white">${t.title}</h4>
                    <p class="text-sm text-slate-400">${t.desc}</p>
                  </div>
                  <div class="ml-auto">
                    <span class="material-symbols-outlined ${d.trackingType === t.type ? 'text-primary' : 'text-slate-700'}">
                      ${d.trackingType === t.type ? 'radio_button_checked' : 'radio_button_unchecked'}
                    </span>
                  </div>
                </div>
              </div>`).join('')}
          </div>
        </section>

        <!-- Section 2b: Target Value (shown for time/number) -->
        <section id="target-section" class="space-y-4 ${d.trackingType === 'binary' ? 'hidden' : ''}">
          <label class="block text-sm font-semibold text-slate-400 uppercase tracking-wider">Target Value</label>
          <div class="flex gap-3">
            <input id="target-value" type="number" min="1" placeholder="${d.trackingType === 'time' ? '60' : '8'}"
              value="${d.targetValue || ''}"
              class="flex-1 h-14 px-4 bg-slate-900 border border-slate-800 rounded-xl focus:ring-2 focus:ring-primary outline-none text-lg text-white"/>
            <select id="target-unit"
              class="w-36 h-14 px-4 bg-slate-900 border border-slate-800 rounded-xl focus:ring-2 focus:ring-primary outline-none text-white">
              <option value="" ${!d.unit ? 'selected' : ''}>— unit —</option>
              ${d.trackingType === 'time'
                ? `<option value="minutes" ${d.unit==='minutes'?'selected':''}>minutes</option>
                   <option value="hours"   ${d.unit==='hours'  ?'selected':''}>hours</option>`
                : `<option value="reps"    ${d.unit==='reps'   ?'selected':''}>reps</option>
                   <option value="glasses" ${d.unit==='glasses'?'selected':''}>glasses</option>
                   <option value="pages"   ${d.unit==='pages'  ?'selected':''}>pages</option>
                   <option value="km"      ${d.unit==='km'     ?'selected':''}>km</option>
                   <option value="count"   ${d.unit==='count'  ?'selected':''}>count</option>`}
            </select>
          </div>
        </section>

        <!-- Section 3: Frequency -->
        <section class="space-y-4">
          <label class="block text-sm font-semibold text-slate-400 uppercase tracking-wider">Frequency</label>
          <div class="flex p-1.5 bg-slate-900 rounded-xl border border-slate-800" id="freq-tabs">
            ${['daily','weekly','monthly'].map(f => `
              <button class="freq-tab flex-1 py-2 text-sm font-bold rounded-lg transition-all
                ${d.frequency === f ? 'bg-slate-800 text-primary shadow-sm' : 'text-slate-500 hover:text-slate-200'}"
                data-freq="${f}">${Formatters.capitalize(f)}</button>`).join('')}
          </div>
        </section>

        <!-- Section 4: Reminders -->
        <section class="space-y-4">
          <div class="flex items-center justify-between p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div class="flex items-center gap-3">
              <span class="material-symbols-outlined text-primary">notifications</span>
              <div>
                <p class="font-medium">Reminder</p>
                <p class="text-xs text-slate-400">Get notified to complete</p>
              </div>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input id="reminder-toggle" class="sr-only peer" type="checkbox" ${d.reminderSettings?.enabled ? 'checked' : ''}/>
              <div class="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>
          <div id="reminder-time-row" class="flex items-center justify-between p-4 bg-slate-900 rounded-xl border border-slate-800 ${d.reminderSettings?.enabled ? '' : 'hidden'}">
            <span class="text-sm font-medium">Notification Time</span>
            <input id="reminder-time" class="bg-transparent border-none focus:ring-0 text-primary font-bold text-lg p-0"
              type="time" value="${d.reminderSettings?.time || '08:00'}"/>
          </div>
        </section>
      </main>

      <!-- Bottom Action Area -->
      <div class="fixed bottom-0 left-0 right-0 p-4 bg-background-dark/90 backdrop-blur-xl border-t border-slate-800 z-50">
        <div class="max-w-2xl mx-auto space-y-4">
          <div class="p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-center gap-3">
            <span class="material-symbols-outlined text-primary text-xl">info</span>
            <p id="habit-summary" class="text-sm font-medium text-primary"></p>
          </div>
          <button id="btn-save-habit" class="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2">
            <span>${isEdit ? 'Save Changes' : 'Create Habit'}</span>
            <span class="material-symbols-outlined">${isEdit ? 'save' : 'add'}</span>
          </button>
        </div>
      </div>`;

    this._updateSummary();
    this._bindEvents();
  }

  _bindEvents() {
    const get = id => document.getElementById(id);

    // Close
    get('btn-close-add').addEventListener('click', () => this.navigate('home'));

    // Delete (edit mode)
    const delBtn = get('btn-delete-habit');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (confirm('Delete this habit? All history will be lost.')) {
          this.habitCtrl.deleteHabit(this.state.get('selectedHabit').id);
          this.navigate('home');
        }
      });
    }

    // Name
    get('habit-name').addEventListener('input', e => { this._draft.name = e.target.value; this._updateSummary(); });

    // Icons
    this._container.querySelectorAll('.icon-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._draft.icon = btn.dataset.icon;
        this._container.querySelectorAll('.icon-btn').forEach(b => {
          b.classList.toggle('bg-primary', b.dataset.icon === this._draft.icon);
          b.classList.toggle('border-primary', b.dataset.icon === this._draft.icon);
          b.classList.toggle('text-white', b.dataset.icon === this._draft.icon);
          b.classList.toggle('bg-slate-900', b.dataset.icon !== this._draft.icon);
          b.classList.toggle('border-slate-800', b.dataset.icon !== this._draft.icon);
          b.classList.toggle('text-slate-500', b.dataset.icon !== this._draft.icon);
        });
      });
    });

    // Colors
    this._container.querySelectorAll('.color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._draft.color = btn.dataset.color;
        this._container.querySelectorAll('.color-btn').forEach(b => {
          const isSelected = b.dataset.color === this._draft.color;
          b.classList.toggle('opacity-100', isSelected);
          b.classList.toggle('scale-110', isSelected);
          b.classList.toggle('ring-4', isSelected);
          b.classList.toggle('opacity-40', !isSelected);
          b.classList.toggle('scale-100', !isSelected);
        });
      });
    });

    // Tracking type
    this._container.querySelectorAll('.tracking-option').forEach(el => {
      el.addEventListener('click', () => {
        this._draft.trackingType = el.dataset.type;
        // Reset target when switching types
        if (el.dataset.type === 'binary') this._draft.targetValue = 1;
        else if (el.dataset.type === 'time') this._draft.targetValue = 60;
        else this._draft.targetValue = 10;
        this.render();
      });
    });

    // Target value
    const targetInput = get('target-value');
    if (targetInput) targetInput.addEventListener('input', e => { this._draft.targetValue = Number(e.target.value) || 1; this._updateSummary(); });

    const unitSel = get('target-unit');
    if (unitSel) unitSel.addEventListener('change', e => { this._draft.unit = e.target.value || null; this._updateSummary(); });

    // Frequency
    this._container.querySelectorAll('.freq-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this._draft.frequency = btn.dataset.freq;
        this._container.querySelectorAll('.freq-tab').forEach(b => {
          b.classList.toggle('bg-slate-800', b.dataset.freq === this._draft.frequency);
          b.classList.toggle('text-primary', b.dataset.freq === this._draft.frequency);
          b.classList.toggle('text-slate-500', b.dataset.freq !== this._draft.frequency);
        });
        this._updateSummary();
      });
    });

    // Reminder toggle
    get('reminder-toggle').addEventListener('change', e => {
      this._draft.reminderSettings = { ...this._draft.reminderSettings, enabled: e.target.checked };
      const row = get('reminder-time-row');
      if (row) row.classList.toggle('hidden', !e.target.checked);
    });

    get('reminder-time').addEventListener('change', e => {
      this._draft.reminderSettings = { ...this._draft.reminderSettings, time: e.target.value };
    });

    // Save
    get('btn-save-habit').addEventListener('click', () => this._submit());
  }

  _updateSummary() {
    const el = document.getElementById('habit-summary');
    if (!el) return;
    el.innerHTML = Formatters.habitSummary(
      this._draft.trackingType, this._draft.frequency, this._draft.targetValue, this._draft.unit
    );
  }

  _submit() {
    const name = (this._draft.name || '').trim();
    if (!name) {
      alert('Please enter a habit name.');
      document.getElementById('habit-name')?.focus();
      return;
    }
    if ((this._draft.trackingType !== 'binary') && (!this._draft.targetValue || this._draft.targetValue < 1)) {
      alert('Please enter a valid target value.');
      return;
    }

    const isEdit = this.state.get('editMode') && this.state.get('selectedHabit');
    if (isEdit) {
      this.habitCtrl.updateHabit(this.state.get('selectedHabit').id, this._draft);
    } else {
      this.habitCtrl.createHabit(this._draft);
    }
    this.navigate('home', { editMode: false, selectedHabit: null });
  }

  _defaultDraft() {
    return {
      name: '', icon: 'water_drop', color: 'blue',
      trackingType: 'binary', frequency: 'daily',
      targetValue: 1, unit: null,
      reminderSettings: { enabled: false, time: '08:00' },
    };
  }

  _esc(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
}
