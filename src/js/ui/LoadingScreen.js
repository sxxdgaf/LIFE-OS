/**
 * LoadingScreen — Animates the loading bar then routes to Home.
 * Preserves the Stitch design completely; only adds animation + routing logic.
 */
export class LoadingScreen {
  constructor(state, onComplete) {
    this.state      = state;
    this.onComplete = onComplete;
    this._timer     = null;
  }

  render(container) {
    container.innerHTML = `
      <div class="relative flex flex-col items-center justify-center w-full h-full bg-gradient-custom min-h-screen" id="loading-screen-inner">
        <!-- Abstract Geometric Logo -->
        <div class="relative mb-12">
          <div class="w-24 h-24 bg-primary/20 rounded-xl flex items-center justify-center rotate-45 border border-primary/30">
            <div class="w-12 h-12 bg-primary rounded-lg flex items-center justify-center -rotate-45">
              <span class="material-symbols-outlined text-white text-4xl">grid_view</span>
            </div>
          </div>
          <div class="absolute inset-0 bg-primary blur-3xl opacity-20 -z-10"></div>
        </div>
        <!-- LifeOS Branding -->
        <div class="text-center space-y-2 mb-16">
          <h1 class="text-slate-900 dark:text-slate-100 text-5xl font-bold tracking-tight">LifeOS</h1>
          <p class="text-slate-600 dark:text-slate-400 text-lg font-light tracking-wide">Level up your existence.</p>
        </div>
        <!-- Glassmorphic Loading Ring -->
        <div class="relative w-20 h-20">
          <div class="absolute inset-0 rounded-full border-4 border-slate-200/10 glass-ring"></div>
          <svg class="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 100 100">
            <circle class="text-primary progress-glow" cx="50" cy="50" fill="none" r="46"
              stroke="currentColor" stroke-dasharray="200" stroke-dashoffset="120"
              stroke-linecap="round" stroke-width="4"></circle>
          </svg>
        </div>
        <!-- Progress Bar -->
        <div class="mt-24 w-64 px-4 flex flex-col items-center">
          <div class="w-full h-1 bg-slate-200/10 rounded-full overflow-hidden">
            <div id="loading-bar" class="h-full bg-primary progress-glow transition-all duration-300" style="width: 0%;"></div>
          </div>
          <div class="mt-4 flex justify-between w-full opacity-60">
            <span id="loading-label" class="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest font-semibold">System Initializing</span>
            <span id="loading-pct" class="text-[10px] text-slate-500 dark:text-slate-400 font-bold">0%</span>
          </div>
        </div>
        <!-- Decorative background elements -->
        <div class="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px]"></div>
          <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[120px]"></div>
        </div>
      </div>`;
    this._animate();
  }

  _animate() {
    const bar    = document.getElementById('loading-bar');
    const pct    = document.getElementById('loading-pct');
    const label  = document.getElementById('loading-label');
    const stages = [
      { pct: 20, label: 'Loading Habits…' },
      { pct: 45, label: 'Checking Cycles…' },
      { pct: 70, label: 'Calculating Stats…' },
      { pct: 90, label: 'Almost Ready…' },
      { pct: 100, label: 'Done!' },
    ];

    let i = 0;
    const tick = () => {
      if (i >= stages.length) {
        setTimeout(() => this.onComplete(), 400);
        return;
      }
      const s = stages[i++];
      if (bar)   bar.style.width   = s.pct + '%';
      if (pct)   pct.textContent   = s.pct + '%';
      if (label) label.textContent = s.label;
      this._timer = setTimeout(tick, 380);
    };
    tick();
  }

  destroy() {
    if (this._timer) clearTimeout(this._timer);
  }

  /** Router calls unmount() — alias to destroy */
  unmount() {
    this.destroy();
  }
}
