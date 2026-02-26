import { StorageService } from '../services/StorageService.js';

/**
 * SettingsScreen — App preferences, built in LifeOS dark design language.
 */
export class SettingsScreen {
  constructor(state, habitCtrl, navigate) {
    this.state     = state;
    this.habitCtrl = habitCtrl;
    this.navigate  = navigate;
    this._unsubs   = [];
  }

  mount(container) {
    this._container = container;
    this.render();
  }

  unmount() {
    this._unsubs.forEach(fn => fn());
    this._unsubs = [];
  }

  render() {
    const s = this.state.get('settings') || StorageService.defaultSettings();
    this._container.innerHTML = `
      <!-- Header -->
      <header class="flex items-center gap-4 p-6 pt-8">
        <div class="size-14 rounded-2xl bg-primary/20 border border-primary/20 flex items-center justify-center">
          <span class="material-symbols-outlined text-primary text-3xl">settings</span>
        </div>
        <div>
          <p class="text-xs text-slate-400 font-medium uppercase tracking-wider">LifeOS</p>
          <h1 class="text-2xl font-bold tracking-tight">Settings</h1>
        </div>
      </header>

      <main class="px-6 pb-32 space-y-6">

        <!-- Profile -->
        <section class="space-y-3">
          <label class="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Profile</label>
          <div class="glass-card rounded-2xl p-4 flex items-center gap-4">
            <div class="size-12 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary">person</span>
            </div>
            <div class="flex-1">
              <label class="text-xs text-slate-400 block mb-1">Display name</label>
              <input id="setting-name" type="text" value="${this._esc(s.userName || 'Alex')}"
                class="w-full bg-transparent border-none outline-none text-white font-bold text-base focus:ring-0 p-0"/>
            </div>
          </div>
        </section>

        <!-- Preferences -->
        <section class="space-y-3">
          <label class="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Preferences</label>
          <div class="glass-card rounded-2xl divide-y divide-slate-800">
            <!-- Week starts on -->
            <div class="flex items-center justify-between p-4">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-slate-400">calendar_today</span>
                <span class="text-sm font-medium">Week starts on</span>
              </div>
              <select id="setting-week-start" class="bg-slate-900 border border-slate-700 text-sm text-primary font-bold rounded-lg px-3 py-1 focus:ring-2 focus:ring-primary outline-none">
                <option value="monday" ${s.weekStartsOn==='monday'?'selected':''}>Monday</option>
                <option value="sunday" ${s.weekStartsOn==='sunday'?'selected':''}>Sunday</option>
              </select>
            </div>
            <!-- Default reminder time -->
            <div class="flex items-center justify-between p-4">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-slate-400">alarm</span>
                <span class="text-sm font-medium">Default reminder</span>
              </div>
              <input id="setting-default-time" type="time" value="${s.defaultReminderTime || '08:00'}"
                class="bg-transparent border-none text-primary font-bold text-base focus:ring-0 outline-none p-0"/>
            </div>
            <!-- Notifications -->
            <div class="flex items-center justify-between p-4">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-slate-400">notifications</span>
                <div>
                  <span class="text-sm font-medium block">Notifications</span>
                  <span class="text-xs text-slate-500">Browser push alerts</span>
                </div>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input id="setting-notifs" class="sr-only peer" type="checkbox" ${s.notificationsEnabled ? 'checked' : ''}/>
                <div class="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </section>

        <!-- Data Management -->
        <section class="space-y-3">
          <label class="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Data</label>
          <div class="glass-card rounded-2xl divide-y divide-slate-800">
            <button id="btn-export" class="w-full flex items-center gap-3 p-4 text-left hover:bg-white/5 transition-colors rounded-t-2xl">
              <span class="material-symbols-outlined text-slate-400">download</span>
              <div>
                <p class="text-sm font-medium">Export Data</p>
                <p class="text-xs text-slate-500">Download all habits and history as JSON</p>
              </div>
              <span class="material-symbols-outlined text-slate-600 ml-auto">chevron_right</span>
            </button>
            <button id="btn-import" class="w-full flex items-center gap-3 p-4 text-left hover:bg-white/5 transition-colors">
              <span class="material-symbols-outlined text-slate-400">upload</span>
              <div>
                <p class="text-sm font-medium">Import Data</p>
                <p class="text-xs text-slate-500">Restore from a JSON backup</p>
              </div>
              <span class="material-symbols-outlined text-slate-600 ml-auto">chevron_right</span>
            </button>
            <button id="btn-reset" class="w-full flex items-center gap-3 p-4 text-left hover:bg-rose-500/10 transition-colors rounded-b-2xl">
              <span class="material-symbols-outlined text-rose-400">delete_forever</span>
              <div>
                <p class="text-sm font-medium text-rose-400">Reset All Data</p>
                <p class="text-xs text-slate-500">Permanently erase all habits and history</p>
              </div>
            </button>
          </div>
        </section>

        <!-- About -->
        <section class="space-y-3">
          <label class="block text-xs font-semibold text-slate-500 uppercase tracking-wider">About</label>
          <div class="glass-card rounded-2xl p-4 flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="size-10 bg-primary/20 rounded-xl flex items-center justify-center">
                <span class="material-symbols-outlined text-primary">grid_view</span>
              </div>
              <div>
                <p class="text-sm font-bold text-white">LifeOS</p>
                <p class="text-xs text-slate-500">Habit Tracker · v1.0.0</p>
              </div>
            </div>
            <span class="text-xs text-slate-600">Level up your existence.</span>
          </div>
        </section>

        <!-- Save Button -->
        <button id="btn-save-settings" class="w-full h-14 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2">
          <span>Save Settings</span>
          <span class="material-symbols-outlined">save</span>
        </button>

      </main>

      <!-- Hidden file input for import -->
      <input id="import-file" type="file" accept=".json" class="hidden"/>

      <!-- Bottom Nav -->
      ${this._bottomNav('settings')}
    `;

    this._bindEvents(s);
  }

  _bindEvents(s) {
    // Save
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const updated = {
        ...s,
        userName:              document.getElementById('setting-name').value.trim() || 'Alex',
        weekStartsOn:          document.getElementById('setting-week-start').value,
        defaultReminderTime:   document.getElementById('setting-default-time').value,
        notificationsEnabled:  document.getElementById('setting-notifs').checked,
      };
      this.habitCtrl.saveSettings(updated);
      this._showToast('Settings saved ✓');
    });

    // Export
    document.getElementById('btn-export').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({
        habits:   JSON.parse(localStorage.getItem('lifeos_habits')  || '[]'),
        logs:     JSON.parse(localStorage.getItem('lifeos_logs')    || '[]'),
        history:  JSON.parse(localStorage.getItem('lifeos_history') || '[]'),
        settings: JSON.parse(localStorage.getItem('lifeos_settings')|| '{}'),
        exportedAt: new Date().toISOString(),
      }, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `lifeos-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    // Import
    document.getElementById('btn-import').addEventListener('click', () => {
      document.getElementById('import-file').click();
    });
    document.getElementById('import-file').addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = evt => {
        try {
          const data = JSON.parse(evt.target.result);
          if (data.habits)   localStorage.setItem('lifeos_habits',   JSON.stringify(data.habits));
          if (data.logs)     localStorage.setItem('lifeos_logs',     JSON.stringify(data.logs));
          if (data.history)  localStorage.setItem('lifeos_history',  JSON.stringify(data.history));
          if (data.settings) localStorage.setItem('lifeos_settings', JSON.stringify(data.settings));
          this._showToast('Import successful. Reloading…');
          setTimeout(() => location.reload(), 1200);
        } catch { this._showToast('Invalid backup file.'); }
      };
      reader.readAsText(file);
    });

    // Reset
    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('This will permanently delete ALL habits, logs, and history. Cannot be undone. Continue?')) {
        StorageService.clearAll();
        this._showToast('All data cleared. Reloading…');
        setTimeout(() => location.reload(), 1000);
      }
    });

    // Nav
    this._container.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => { if (btn.dataset.nav) this.navigate(btn.dataset.nav); });
    });
  }

  _showToast(msg) {
    const t = document.createElement('div');
    t.className = 'fixed top-6 left-1/2 -translate-x-1/2 z-[500] bg-slate-800 text-white text-sm font-medium px-5 py-3 rounded-xl shadow-xl border border-slate-700 transition-all';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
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
