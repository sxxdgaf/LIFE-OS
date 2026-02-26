/**
 * AppState — Centralized reactive state store.
 * Simple pub/sub: subscribe to key changes to update UI.
 */
export class AppState {
  constructor() {
    this._state = {
      currentScreen:   'loading',   // loading | home | add-habit | stats | settings
      habits:          [],
      logs:            [],
      history:         [],
      settings:        {},
      selectedHabit:   null,        // habit being edited
      editMode:        false,
      statsHabitId:    null,        // habit selected in stats view
      activeFilter:    'all',       // all | daily | weekly | monthly
      statsRange:      30,          // days to look back
      addHabitDraft:   null,        // partial data while filling form
      loading:         true,
    };
    this._listeners = {};
  }

  // ─── Read ──────────────────────────────────────────────────────────────────

  get(key) {
    return this._state[key];
  }

  getAll() {
    return { ...this._state };
  }

  // ─── Write ─────────────────────────────────────────────────────────────────

  set(key, value) {
    const prev = this._state[key];
    this._state[key] = value;
    this._notify(key, value, prev);
  }

  setMany(updates) {
    Object.entries(updates).forEach(([k, v]) => this.set(k, v));
  }

  // ─── Subscribe ─────────────────────────────────────────────────────────────

  /**
   * Subscribe to a state key change.
   * @param {string}   key
   * @param {Function} callback (newValue, prevValue) => void
   * @returns {Function} unsubscribe
   */
  subscribe(key, callback) {
    if (!this._listeners[key]) this._listeners[key] = [];
    this._listeners[key].push(callback);
    return () => {
      this._listeners[key] = this._listeners[key].filter(cb => cb !== callback);
    };
  }

  // ─── Navigate ──────────────────────────────────────────────────────────────

  navigate(screen, extra = {}) {
    // Extra state must be set before currentScreen to avoid race
    Object.entries(extra).forEach(([k, v]) => this.set(k, v));
    this.set('currentScreen', screen);
  }

  // ─── Internal ──────────────────────────────────────────────────────────────

  _notify(key, newVal, prevVal) {
    if (this._listeners[key]) {
      this._listeners[key].forEach(cb => {
        try { cb(newVal, prevVal); } catch (e) { console.error('AppState listener error:', e); }
      });
    }
    // Always fire wildcard listeners
    if (this._listeners['*']) {
      this._listeners['*'].forEach(cb => {
        try { cb(key, newVal, prevVal); } catch (e) { console.error('AppState wildcard listener error:', e); }
      });
    }
  }
}

// Singleton export
export const appState = new AppState();
