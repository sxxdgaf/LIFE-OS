# Contributing to LifeOS

Thank you for your interest in contributing! LifeOS is a zero-dependency project — there's no build step, no npm install, and no CI pipeline to worry about. Contributions are straightforward.

---

## 🏁 Getting Started

```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/SXXDGAF/LIFE-OS.git
cd LIFE-OS

# 2. Create a feature branch (never commit to main directly)
git checkout -b feat/your-feature-name

# 3. Start the dev server
cd src
python -m http.server 7700
# Visit http://localhost:7700
```

---

## 📐 Architecture Rules

These rules are non-negotiable to keep the codebase clean:

| Rule | Why |
|---|---|
| UI code only reads state and emits user events | Screens stay presentational |
| Controllers orchestrate services + update AppState | Single source of truth |
| Services are pure functions with no DOM access | Testable in isolation |
| StorageService is the only class that touches localStorage | Swap to IndexedDB later with one file change |
| DateUtils handles ALL date operations | Prevents scattered timezone bugs |
| No `document.querySelector` outside of UI files | Clean separation |

---

## 🖋 Code Style

- **No semicolons** not required but consistency matters — match the file you're editing
- **2-space indentation**
- **Descriptive variable names** — `completedThisCycle` not `done`
- **JSDoc comments** on all public methods in services and controllers
- **Template literals** for HTML strings in UI files
- **No magic numbers** — extract constants with clear names

---

## 📦 No Build Step

LifeOS deliberately has no bundler. When adding a new file:
1. Create it in the correct layer directory
2. Import it with a relative path using ES Module syntax: `import { X } from '../services/X.js'`
3. Never use CommonJS (`require()`)

---

## 🧪 Testing Your Changes

Manual checklist before submitting a PR:

1. **Habit creation** — create one of each type (binary, time, number)
2. **Tracking** — toggle binary, add time, increment/decrement number
3. **Overflow** — increment a number habit past its target, verify display
4. **Navigation** — all 4 nav tabs work, back navigation works
5. **Edit habit** — long-press a habit card, edit name/type/frequency
6. **Delete habit** — confirming removes habit + all history
7. **Stats screen** — charts render for each habit type
8. **Settings** — export JSON, clear data, import JSON
9. **Reload test** — all data persists after page refresh
10. **Mobile** — test at 375px viewport width

---

## 📨 Submitting a PR

1. Commit with a clear message following Conventional Commits:
   ```
   feat: add drag-and-drop habit reordering
   fix: prevent negative values in number counter
   docs: add testing section to README
   ```
2. Push to your fork
3. Open a PR against `main` using the PR template
4. A maintainer will review within 48 hours

---

## 📜 License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
