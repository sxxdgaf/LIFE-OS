/**
 * main.js — App bootstrap and screen router.
 * Wires all layers together: state → controllers → screens.
 */
import { appState }           from './state/AppState.js';
import { HabitController }    from './controllers/HabitController.js';
import { StatsController }    from './controllers/StatsController.js';
import { LoadingScreen }      from './ui/LoadingScreen.js';
import { HomeScreen }         from './ui/HomeScreen.js';
import { AddHabitScreen }     from './ui/AddHabitScreen.js';
import { StatsScreen }        from './ui/StatsScreen.js';
import { SettingsScreen }     from './ui/SettingsScreen.js';
import { StorageService }     from './services/StorageService.js';

// ─── Controllers ──────────────────────────────────────────────────────────────
const habitCtrl = new HabitController(appState);
const statsCtrl = new StatsController(appState);

// ─── Navigation ───────────────────────────────────────────────────────────────
/** navigate(screen, extraState) — changes screen + optional state updates */
function navigate(screen, extra = {}) {
  // Unmount current screen first
  if (currentScreen) {
    try { currentScreen.unmount(); } catch {}
    currentScreen = null;
  }
  // Apply extra state BEFORE currentScreen so new screen reads correct values
  if (Object.keys(extra).length > 0) {
    Object.entries(extra).forEach(([k, v]) => appState.set(k, v));
  }
  // Trigger screen transition
  appState.set('currentScreen', screen);
}

// ─── Screen Router ─────────────────────────────────────────────────────────────
let currentScreen = null;

appState.subscribe('currentScreen', (screen) => {
  const root = document.getElementById('app-root');
  if (!root) return;
  root.scrollTop = 0;

  switch (screen) {
    case 'loading': {
      const s = new LoadingScreen(appState, () => {
        try {
          habitCtrl.boot();
          if (appState.get('habits').length === 0) {
            habitCtrl.seedDemoData();
          }
        } catch (err) {
          console.error('Boot error:', err);
        }
        navigate('home');
      });
      currentScreen = s;
      s.render(root);
      break;
    }

    case 'home': {
      const s = new HomeScreen(appState, habitCtrl, navigate);
      currentScreen = s;
      s.mount(root);
      break;
    }

    case 'add-habit': {
      const s = new AddHabitScreen(appState, habitCtrl, navigate);
      currentScreen = s;
      s.mount(root);
      break;
    }

    case 'stats': {
      const s = new StatsScreen(appState, statsCtrl, navigate);
      currentScreen = s;
      s.mount(root);
      break;
    }

    case 'settings': {
      const s = new SettingsScreen(appState, habitCtrl, navigate);
      currentScreen = s;
      s.mount(root);
      break;
    }

    default:
      console.warn('Unknown screen:', screen);
  }
});

// ─── Cycle Reset Scheduler ─────────────────────────────────────────────────────
/** Schedule the next midnight reset check */
function scheduleMidnightCheck() {
  const now     = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5); // 5s after midnight
  const msUntil = midnight - now;
  setTimeout(() => {
    habitCtrl.boot();   // re-checks and resets cycles
    scheduleMidnightCheck();
  }, msUntil);
}

// ─── App init ─────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme
  const settings = StorageService.getSettings();
  if (settings.theme === 'light') {
    document.documentElement.classList.remove('dark');
  } else {
    document.documentElement.classList.add('dark');
  }

  // Start at loading screen
  appState.set('currentScreen', 'loading');

  // Schedule nightly cycle reset
  scheduleMidnightCheck();
});
