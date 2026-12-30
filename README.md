# URXMP

## Quick Links (Direct Open)
- **Live Website (URXMP):** [https://mohitprajapati3479-cpu.github.io/URXMP/](https://mohitprajapati3479-cpu.github.io/URXMP/) *(installable as Desktop/Mobile PWA!)*
- **Local URL (Optional):** [http://127.0.0.1:8765/](http://127.0.0.1:8765/) *(run `start-urxmp.bat` first if using locally)*
- **Live 3D Bookshelf (20 Books):** [https://mohitprajapati3479-cpu.github.io/mp-bookshelf/](https://mohitprajapati3479-cpu.github.io/mp-bookshelf/)
- **HD PDF & Chapter Reader:** [https://mohitprajapati3479-cpu.github.io/mp-bookshelf/books.html](https://mohitprajapati3479-cpu.github.io/mp-bookshelf/books.html)
- **Script-Wise Reel Ideas (28 Scripts):** [reel-ideas/README.md](reel-ideas/README.md)
- **GitHub Repository:** [https://github.com/mohitprajapati3479-cpu/URXMP](https://github.com/mohitprajapati3479-cpu/URXMP)

> **Privacy Note:** Your habits, journal entries, calendar events, Workspace pages, notes, and personal Reels stay 100% private inside your own browser (`IndexedDB` + `localStorage` mirror) — nothing personal is ever stored in this repository.

**URXMP** is a local-first, offline-ready, installable **Progressive Web App (PWA)** personal workspace built with zero build tools and zero external runtime dependencies.

It combines everything in one clean browser app:
- **Home** — Daily overview (Daily Score ring, Habits %, Journal 14-day graph, Upcoming Indian/Gujarat festivals, Reels pipeline, Book Summaries shelf, quick actions).
- **Calendar (2000–2100)** — Every year from 2000 to 2100 with full 12-month overview, Month view, searchable Holidays list, **verified 2027 DoPT + Gujarat GAD/RBI holidays**, astronomical Lahiri Panchang (Tithi, Paksha, Hindu Month, Nakshatra, Vikram/Saka Samvat, Hijri estimate), personal events, birthday reminders, custom reminders, and date notes.
- **Habits** — Prominent **top percentage strip** (`Today %`, `7-Day %`, `30-Day %`, `Yearly %`), 12 customizable default slots with schedules (`Daily`, `Weekdays`, `Weekends`, `Custom Days`), daily check-off with 100% confetti celebration, **Monthly Matrix (1–31)**, 26-week contribution heatmap, and individual `%` + missed-habit stats.
- **Journal** — Researched AM + PM daily format combining *Five Minute Journal*, *Bullet Journal Daily Log*, and *Evening Reflection* (Quick Check-In, Morning Prime, Evening Reflection + dedicated `7d | 30d | 90d | 1y` **Daily Journaling Graphs**), plus a built-in **Workspace** tab (folders, 11-type block editor, `/` slash commands, Markdown shortcuts, emoji & gradient covers, templates, `.md` export, and auto-save).
- **Reels** — Clean 7-stage content studio (`Content Ideas → Research → Script Writing → Recording → Editing → Ready to Publish → Published`), 10-point Pre-Post Perfection Checklist inside every Reel (`x/10 %`), simple optional post notes (`Views, Likes, Shares, Saves, What to Change Next Time`), Hook templates & IST posting guide. *(No bloated Reel Analyzer / Reanalyze clutter.)*
- **Reel Ideas (Scripts)** — **28 ready-to-shoot 5-beat Hinglish scripts** generated from all **20 real books** in your GitHub `mp-bookshelf` library (`reel-ideas/` folder + built-in Teleprompter modal, Copy Script, Export `.md`, URL-encoded PDF jump links, and 1-click **Send to Reels Board**).
- **Book Summaries** — Integrated **20 real books (366 chapters — English 16, Hindi 3, Gujarati 1)** from [`mp-bookshelf`](https://github.com/mohitprajapati3479-cpu/mp-bookshelf), with offline chapter-by-chapter reader, instant cross-book chapter search (e.g., `Law 15`), embedded live **3D Bookshelf** & **HD PDF Reader**, personal yearly reading notes (`.md/.txt/.json` import), and 1-click **Send to Reels** on every chapter.
- **Progress** — Combined overview across Habits %, Journal consistency, Daily Productivity Trend (`70% Habits + 30% Journal`), 2027 Monthly Habit %, Reels, and Book Summaries.
- **Settings** — Display name, Dark/Light theme toggle (synced between header & settings), week start day, yearly book goal, live **dual-safety storage status**, JSON Backup Export/Import, optional `[SAMPLE]` data toggle (never auto-loaded), and Factory Reset.

---

## Restore Full App Anytime From GitHub
```powershell
git clone https://github.com/mohitprajapati3479-cpu/URXMP.git
cd URXMP
.\start-urxmp.bat
```
*(If the repository is **Private**, sign in with GitHub CLI `gh auth login` or a personal access token when cloning. All 20 book chapter summaries, 28 Reel scripts, Calendar Panchang engine, Habits, Journal, Workspace, Reels Studio, icons, and PWA files are stored completely inside this repo.)*

## How to Run Locally

### Option 1: 1-Click Windows Launcher (Recommended)
Double-click **`start-urxmp.bat`**. It automatically checks whether port `8765` is free, starts Python's local HTTP server (`127.0.0.1:8765`), and opens **URXMP** in your default browser.

### Option 2: Terminal Command
```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory .
```
Then open **`http://127.0.0.1:8765/`** in Chrome or Edge.

### Option 3: Install as Desktop App (PWA)
Open `http://127.0.0.1:8765/` in Chrome or Edge and click the **"Install URXMP"** icon in the address bar. `manifest.json` + `sw.js` cache the app shell so it opens cleanly offline as a standalone desktop app.

### Option 4: Direct Offline File
You can also double-click `index.html` directly (classic `<script defer>` modules avoid `file://` ES-module CORS issues). *Tip: stick to one origin (`http://127.0.0.1:8765/` recommended) so browser storage always points to the same database.*

---

## Ise Kaise Banaya Gaya (How It Was Built — Start to Finish)

### 1. Environment Choice & Zero-Build Architecture
- Inspected the Windows machine and found **Python 3.11** (without Node.js/npm installed).
- Designed **URXMP** as a clean, modular, **zero-build HTML5 + CSS3 + vanilla ES6 JavaScript** web app with classic `<script defer>` modules attached to clean `window.URXMP*` namespaces.
- Benefits: zero `node_modules`, zero bundler config, zero CDN risk for core UI (all icons are inline SVGs in `js/icons.js`, all charts are custom interactive SVGs in `js/charts.js`), instant loading, and works on both `http://127.0.0.1:8765/` and `file://`.

### 2. Evolution Across Requirements
1. **Stage 1 (`Sankalp` prototype):** Built the initial dashboard, astronomical Lahiri Ayanamsa Panchang engine (`2000–2100`), habit tracker with monthly matrix, daily journaling graph, and Reels analyzer.
2. **Stage 2 (`LIFE OS` structured rebuild):** Upgraded to **IndexedDB** persistence, researched & added **Gujarat GAD / RBI 2027 official public & bank holidays** alongside **DoPT 2027**, added habit schedules (`Daily/Weekdays/Weekends/Custom`), personal events/birthdays/date notes, honest zero-fake-data default state, and opt-in demo data.
3. **Stage 3 (Merged Final App — `URXMP`):**
   - Combined the strongest features of both versions into one unified app strictly named **`URXMP`**.
   - Removed the complex Reel Analyzer / Reanalyze scorer and replaced it with a clean, practical **7-stage Reels Studio** + **10-point Pre-Post Perfection Checklist** + Hook Bank.
   - Researched real-world daily journaling frameworks (*Five Minute Journal*, *Bullet Journal Daily Log*, and *Evening Reflection*) and structured the **Journal** around Quick Check-In, Morning Prime, and Evening Reflection + dedicated `7d/30d/90d/1y` graphs.
   - Restored **full 2000–2100 Indian & Gujarat Calendar** (defaulting to 2027 with Full Year 12M overview, Month view, Holidays list, and Panchang).
   - Added the prominent **Top Percentage Strip** (`Today %`, `7-Day %`, `30-Day %`, `Yearly %`) at the top of **Habits**.
   - Implemented **Dual-Safety Persistence** (`IndexedDB` `URXMP_DB` + `navigator.storage.persist()` + automatic `localStorage` mirror snapshot `urxmp_mirror_v1` that auto-heals IndexedDB if cleared).
4. **Stage 4 (GitHub Bookshelf Integration):**
   - Connected the user's earlier GitHub-hosted book web app ([`mohitprajapati3479-cpu/mp-bookshelf`](https://github.com/mohitprajapati3479-cpu/mp-bookshelf)).
   - Bundled the lightweight **`books-files/index.json`** (`~179 KB`) into `js/mp-bookshelf-data.js` so all **20 real books (366 chapters across English, Hindi & Gujarati)** load instantaneously offline without copying 105 MB of PDFs into the app repo.
   - Added a native chapter reader, offline cross-book chapter search, embedded **3D Bookshelf (Live)** iframe, HD PDF links, and 1-click **Send to Reels** on every chapter.
5. **Stage 5 (Script-Wise Reel Ideas + PWA Local App):**
   - Generated **28 complete 5-beat Hinglish Reel scripts** grounded in real chapter titles, summaries, bullet points, and page ranges from all 20 books — saved both inside **`js/reel-ideas-data.js`** (`Reel Ideas` view inside URXMP) and as **21 Markdown files** inside **`reel-ideas/`**.
   - Generated pure-Python PNG app icons (`icons/icon-192.png`, `icons/icon-512.png`), `manifest.json`, network-first `sw.js`, and `start-urxmp.bat` so **URXMP** runs as an installable offline-capable local app.

### 3. Astronomical Indian Calendar & Verified 2027 Holidays
- `js/panchang.js` implements Jean Meeus solar & lunar longitude equations with **Lahiri (Chitra Paksha) Ayanamsa** referenced at IST (`UTC+05:30`), computing Tithi, Paksha, Purnimanta/Amanta Hindu months, Adhik Maas, Nakshatra, Vikram Samvat, Saka Samvat, moon phase emoji, and tabular Hijri estimates for every year from **2000 to 2100**.
- `js/calendar-engine.js` layers **verified 2027 DoPT + Government of Gujarat GAD/RBI Ahmedabad** holidays (e.g., Uttarayan Jan 14, Vasi Uttarayan Jan 15, Republic Day Jan 26, Maha Shivaratri Mar 6, Dhuleti Mar 23, Good Friday Mar 26, Bank Closing Apr 1, Ambedkar Jayanti Apr 14, Ram Navami Apr 15, Mahavir Jayanti Apr 19, Raksha Bandhan Aug 17, Janmashtami Aug 25, Samvatsari Sep 4, Diwali Oct 29, Bestu Varas Oct 30, Sardar Patel Jayanti / Bhai Bij Oct 31, Labh Pancham Nov 3), with Gregorian Computus for Easter/Good Friday on all other years. Lunar/moon-sighting dates are clearly flagged **Provisional**.

### 4. Dual-Safety Data Storage (`js/db.js`)
Every write goes to:
1. **IndexedDB (`URXMP_DB` v2)** — 10 object stores (`habits`, `habitLogs`, `journal`, `noteFolders`, `notes`, `calendarEvents`, `calendarNotes`, `reels`, `books`, `preferences`).
2. **`localStorage` mirror snapshot (`urxmp_mirror_v1`)** — updated automatically after every mutation. On launch, if IndexedDB is empty while the mirror holds user data, URXMP restores the mirror back into IndexedDB automatically.
3. Plus **manual JSON Export/Import Backup** inside **Settings**.

No fake user performance data is loaded by default; demonstration data is strictly opt-in from **Settings → Load Sample Data** (`[SAMPLE]` tagged).

### 5. Testing & Quality Fixes
Verified live in the browser across desktop (`1440×900`) and mobile (`390×844`) viewports with **0 console errors / 0 runtime exceptions**:
- Verified all 9 views, 2000–2100 calendar dynamics (e.g., Diwali 2000 = `26 Oct 2000`, Diwali 2027 = `29 Oct 2027`), Gujarat holidays, habit top `%` rings, Matrix & Heatmap, AM+PM Journal graphs, Reels 10-point perfection checklist, all 20 books (366 chapters), cross-book `Law 15` search, 3D Bookshelf iframe, 28 script-wise Reel ideas, PWA `manifest.json` + `sw.js` (HTTP 200), full reload persistence, Dark/Light theme sync, and clean Factory Reset.
- Key bugs caught and fixed during testing:
  - Fixed `.icon-btn` overriding `.mobile-only` so the mobile menu button stays hidden on desktop.
  - Synced the header Dark/Light toggle with the Settings Theme `<select>`.
  - Added immediate `await refresh()` before navigating from Book Summaries / Reel Ideas into **Reels** so newly sent cards render immediately without reload.
  - Fixed modal flex-header/body scroll clipping (`flex-shrink: 0` + `scrollTop = 0`).
  - Added URI-encoding for spaces and non-ASCII (Hindi/Gujarati) segments in PDF URLs.

---

## Project Structure

```text
URXMP/
├── index.html                  # App shell, sidebar (9 items), mobile nav, PWA links
├── manifest.json               # Standalone PWA manifest
├── sw.js                       # Network-first offline Service Worker
├── start-urxmp.bat             # 1-click Windows local server + browser launcher
├── README.md                   # Complete documentation & build write-up
├── .gitignore
├── icons/
│   ├── icon-192.png            # PWA icon (192x192)
│   └── icon-512.png            # PWA icon (512x512)
├── css/
│   └── styles.css              # Dark/Light design system, responsive layouts, components
├── js/
│   ├── app.js                  # Routing, theme, modals, confetti, SW registration
│   ├── icons.js                # Inline SVG icon registry
│   ├── panchang.js             # Astronomical Lahiri Ayanamsa Panchang engine (2000–2100)
│   ├── calendar-engine.js      # DoPT + Gujarat 2027 verified & 2000–2100 festival engine
│   ├── db.js                   # Dual-safety IndexedDB + localStorage mirror storage
│   ├── charts.js               # Zero-dependency interactive SVG charts & heatmaps
│   ├── analytics.js            # Habit %, Journal stats, Reel checklist & Hook templates
│   ├── mp-bookshelf-data.js    # Bundled 20-book / 366-chapter offline dataset (EN/HI/GU)
│   ├── reel-ideas-data.js      # 28 generated 5-beat script-wise Reel ideas
│   └── views/
│       ├── home.js             # Daily Home dashboard
│       ├── calendar.js         # 2000–2100 Calendar, 12M grid, Holidays & Day Inspector
│       ├── habits.js           # Top % strip, 12 slots, Matrix (1–31), Heatmap
│       ├── journal.js          # AM + PM Journal, daily graphs & Workspace tab
│       ├── journal-notion.js   # Workspace (folders, block editor, / slash menu, auto-save)
│       ├── reels.js            # 7-stage Reels board + 10-point perfection checklist
│       ├── reel-ideas.js       # Script-wise Reel Ideas folder + Teleprompter modal
│       ├── books.js            # 20-book library, chapter search, 3D shelf, personal notes
│       ├── progress.js         # Unified Progress dashboard
│       └── settings.js         # Preferences, storage status, JSON backup, reset
└── reel-ideas/
    ├── README.md               # Master index of all 20 book script files
    └── 01..20-*.md             # Individual Markdown script files (28 scripts total)
```

---

## External Links / Optional Integrations
- **Live 3D Bookshelf & HD PDFs:** Hosted via GitHub Pages on `https://mohitprajapati3479-cpu.github.io/mp-bookshelf/`. *(If `mp-bookshelf` is made private on GitHub Free, GitHub Pages stops serving the live 3D iframe, book cover images, and external PDF links online — all 20 book chapter summaries and 28 Reel scripts remain 100% available offline inside `URXMP`, and full PDFs stay safely backed up in the `mp-bookshelf` repo.)*
- **Not connected (local-first by design):** Multi-device cloud sync / auth (would require Firebase or Supabase credentials) and automatic Instagram Graph API metrics sync (would require an approved Meta Developer app token). Use manual notes + JSON Export/Import Backup anytime.
