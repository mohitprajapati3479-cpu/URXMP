/* URXMP — Main Application Controller */
(() => {
  const DB = window.URXMPDB;
  const P = window.URXMPPanchang;
  const Cal = window.URXMPCalendar;
  const Charts = window.URXMPCharts;
  const A = window.URXMPAnalytics;
  const icons = window.URXMPIcons;

  const META = {
    home: { title: 'Home', sub: 'URXMP — Sab kuch ek jagah' },
    calendar: { title: 'Calendar (2000–2100)', sub: 'All years, full 12 months, Indian & Gujarat holidays + Panchang' },
    habits: { title: 'Habits', sub: 'Top percentages, 12 customizable slots, Matrix & Heatmap' },
    journal: { title: 'Journal', sub: 'Researched Morning & Evening format + daily graphs' },
    reels: { title: 'Reels', sub: 'Clean 7-stage studio & 10-point perfection checklist' },
    ideas: { title: 'Reel Ideas (Scripts)', sub: '28 script-wise Reel ideas from all 20 books (e:\\app\\reel-ideas)' },
    books: { title: 'Book Summaries', sub: '20 real books from GitHub (EN/HI/GU) + 3D Bookshelf + Personal Notes' },
    progress: { title: 'Progress', sub: 'Combined overview across Habits, Journal, Reels & Books' },
    settings: { title: 'Settings', sub: 'Preferences, dual-safety local storage & backup' }
  };

  let state = null;
  let currentView = 'home';
  const ui = {
    calYear: 2027, calMonth: 1, calMode: 'year', calFilter: 'all', calSelected: '2027-01-14', calSearch: '',
    habDate: DB.todayISO(), habTab: 'daily', matY: Number(DB.todayISO().slice(0,4)), matM: Number(DB.todayISO().slice(5,7)),
    jDate: DB.todayISO(), jRange: 30, jSearch: '',
    reelTab: 'board', reelStage: 'All',
    bookYear: 'All', bookSearch: ''
  };

  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t === 'light' ? 'light' : 'dark');
    const ic = document.getElementById('theme-icon');
    if (ic) ic.innerHTML = icons.svg(t === 'light' ? 'moon' : 'sun', 17);
  }

  function toast(msg, kind = 'success') {
    const el = document.createElement('div');
    el.className = `toast ${kind}`; el.textContent = msg;
    document.getElementById('toast-stack').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2800);
  }

  function openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    const body = document.getElementById('modal-body');
    body.innerHTML = html;
    document.getElementById('modal-backdrop').hidden = false;
    body.scrollTop = 0;
  }
  function closeModal() { document.getElementById('modal-backdrop').hidden = true; }
  function confirmAction(title, msg, fn) {
    openModal(title, `<p class="text-2" style="font-size:0.86rem;line-height:1.55;">${msg}</p><div class="row" style="justify-content:flex-end;margin-top:16px;"><button class="btn btn-sm" id="cf-n" type="button">Cancel</button><button class="btn btn-danger btn-sm" id="cf-y" type="button">Confirm</button></div>`);
    document.getElementById('cf-n').addEventListener('click', closeModal);
    document.getElementById('cf-y').addEventListener('click', async () => { closeModal(); await fn(); });
  }

  function fireConfetti() {
    const c = document.getElementById('confetti-canvas'); if (!c) return;
    const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = ['#f59e0b','#10b981','#818cf8','#fb7185','#38bdf8'];
    const ps = Array.from({ length: 65 }, () => ({ x: Math.random() * c.width, y: -15, vx: (Math.random() - 0.5) * 4, vy: 3 + Math.random() * 4, s: 5 + Math.random() * 4, c: cols[Math.floor(Math.random() * cols.length)] }));
    let f = 0; const tick = () => { x.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.05; x.fillStyle = p.c; x.fillRect(p.x, p.y, p.s, p.s * 0.65); }); if (++f < 110) requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height); };
    requestAnimationFrame(tick);
  }

  function updateChrome() {
    const today = DB.todayISO();
    const ht = A.dayHabits(state, today);
    document.getElementById('badge-habits').textContent = `${ht.pct}%`;
    document.getElementById('badge-journal').textContent = String(Object.keys(state.journal).length);
    document.getElementById('badge-reels').textContent = String(state.reels.length);
    const ideaEl = document.getElementById('badge-ideas');
    if (ideaEl) ideaEl.textContent = String((window.URXMPReelIdeas || []).length);
    const shelfCount = (window.URXMPBookshelf?.books?.length) || 0;
    document.getElementById('badge-books').textContent = String(shelfCount + state.books.length);
    document.getElementById('storage-detail').textContent = state.storageLabel;
    document.getElementById('sample-pill').hidden = !state.hasSample;
    const [ty, tm, td] = today.split('-').map(Number);
    document.getElementById('topbar-date-text').textContent = new Date(ty, tm - 1, td).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  async function toggleHabit(iso, hid) {
    const ex = state.habitLogs[iso];
    const set = new Set(ex?.completedIds || []);
    const wasDone = set.has(hid);
    if (wasDone) set.delete(hid); else set.add(hid);
    await DB.put('habitLogs', { id: iso, completedIds: Array.from(set), isSample: ex?.isSample || false });
    await refresh();
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    if (!wasDone) {
      const st = A.dayHabits(state, iso);
      if (st.scheduled.length > 0 && st.pct === 100) { fireConfetti(); toast('100% Habits Completed!'); }
    }
  }

  function render() {
    const panel = document.getElementById(`view-${currentView}`);
    if (!panel || !state) return;
    window.URXMPViews[currentView]?.(panel, { state, DB, P, Cal, Charts, A, icons, ui, navigate, openModal, closeModal, confirmAction, toast, applyTheme, refresh, toggleHabit });
  }

  function closeDrawer() { document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').hidden = true; }
  function navigate(view) {
    if (!META[view]) return;
    currentView = view; closeDrawer();
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.dataset.panel === view));
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.getElementById('topbar-title').textContent = META[view].title;
    document.getElementById('topbar-subtitle').textContent = META[view].sub;
    render(); scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function refresh() {
    state = await DB.loadAll();
    applyTheme(state.prefs.theme);
    updateChrome();
    render();
  }

  async function boot() {
    icons.hydrate();
    document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.view)));
    document.getElementById('btn-mobile-menu').addEventListener('click', () => { document.getElementById('sidebar').classList.add('open'); document.getElementById('sidebar-overlay').hidden = false; });
    document.getElementById('sidebar-overlay').addEventListener('click', closeDrawer);
    document.getElementById('topbar-date-btn').addEventListener('click', () => { const t = DB.todayISO(); ui.calYear = Number(t.slice(0,4)); ui.calMonth = Number(t.slice(5,7)); ui.calSelected = t; ui.calMode = 'month'; navigate('calendar'); });
    document.getElementById('modal-close').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.getElementById('btn-theme-toggle').addEventListener('click', async () => {
      const next = state.prefs.theme === 'light' ? 'dark' : 'light';
      state.prefs.theme = next; await DB.put('preferences', state.prefs); applyTheme(next);
      const sel = document.querySelector('#st-f select[name="theme"]'); if (sel) sel.value = next;
    });
    await refresh();
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
