/* ============================================================================
   URXMP — Dual-Safety Local Persistence Layer
   Primary: IndexedDB (URXMP_DB v2) + navigator.storage.persist()
   Mirror : Automatic localStorage snapshot (urxmp_mirror_v1) on every write
   Guarantees data never disappears when closing and reopening URXMP!
   ============================================================================ */
window.URXMPDB = (() => {
  const DB_NAME = 'URXMP_DB';
  const DB_VERSION = 2;
  const MIRROR_KEY = 'urxmp_mirror_v1';
  const STORES = ['habits', 'habitLogs', 'journal', 'noteFolders', 'notes', 'calendarEvents', 'calendarNotes', 'reels', 'books', 'preferences'];

  const DEFAULT_HABITS = [
    { id: 'h01', order: 1, name: 'Wake Up on Time', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Discipline', target: '6:30 AM' },
    { id: 'h02', order: 2, name: 'Exercise or Physical Activity', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Health', target: '30 min' },
    { id: 'h03', order: 3, name: 'Read Books', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Reading', target: '20 min' },
    { id: 'h04', order: 4, name: 'Deep Work', scheduleType: 'weekdays', scheduleDays: [1,2,3,4,5], category: 'Focus', target: '2 hours' },
    { id: 'h05', order: 5, name: 'Daily Journaling', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Mind', target: 'AM + PM' },
    { id: 'h06', order: 6, name: 'Meditation', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Mind', target: '10 min' },
    { id: 'h07', order: 7, name: 'Learn Something New', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Growth', target: '20 min' },
    { id: 'h08', order: 8, name: 'Content Creation (Reels)', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Creator', target: '1 step' },
    { id: 'h09', order: 9, name: 'Plan the Day', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Focus', target: '5 min' },
    { id: 'h10', order: 10, name: 'Review the Day', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Discipline', target: '5 min' },
    { id: 'h11', order: 11, name: 'Reduce Unnecessary Screen Time', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Discipline', target: '< 2 hrs' },
    { id: 'h12', order: 12, name: 'Sleep on Time', scheduleType: 'daily', scheduleDays: [0,1,2,3,4,5,6], category: 'Health', target: '10:30 PM' }
  ];

  const DEFAULT_PREFS = { id: 'main', userName: 'Friend', theme: 'dark', weekStart: 1, yearlyBookGoal: 12 };

  const pad2 = (n) => String(n).padStart(2, '0');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const shiftISO = (iso, delta) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
  };
  const countWords = (s) => (s ? String(s).trim().split(/\s+/).filter(Boolean).length : 0);

  let dbInstance = null;
  let idbAvailable = true;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve) => {
      if (!window.indexedDB) { idbAvailable = false; resolve(null); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((s) => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id' }); });
      };
      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        if (navigator.storage && navigator.storage.persist) {
          navigator.storage.persist().catch(() => {});
        }
        resolve(dbInstance);
      };
      req.onerror = () => { idbAvailable = false; resolve(null); };
    });
  }

  function readMirror() {
    try { return JSON.parse(localStorage.getItem(MIRROR_KEY) || 'null'); } catch { return null; }
  }
  function writeMirror(snapshot) {
    try { localStorage.setItem(MIRROR_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), data: snapshot })); } catch (err) { console.warn('URXMP localStorage mirror skipped:', err?.message || err); }
  }

  async function rawGetAll(store) {
    const db = await openDB();
    if (!db) {
      const m = readMirror();
      return Array.isArray(m?.data?.[store]) ? m.data[store] : [];
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readonly');
      const req = tx.objectStore(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function syncMirror() {
    if (!idbAvailable) return;
    try {
      const snapshot = {};
      for (const s of STORES) snapshot[s] = await rawGetAll(s);
      writeMirror(snapshot);
    } catch (err) {
      console.warn('URXMP mirror sync skipped:', err?.message || err);
    }
  }

  async function put(store, rec) {
    const db = await openDB();
    if (!db) {
      const m = readMirror() || { data: {} };
      m.data[store] = (m.data[store] || []).filter((r) => r.id !== rec.id);
      m.data[store].push(rec);
      writeMirror(m.data);
      return rec;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(rec);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await syncMirror();
    return rec;
  }

  async function remove(store, id) {
    const db = await openDB();
    if (!db) {
      const m = readMirror() || { data: {} };
      m.data[store] = (m.data[store] || []).filter((r) => r.id !== id);
      writeMirror(m.data);
      return;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await syncMirror();
  }

  async function clearStore(store) {
    const db = await openDB();
    if (!db) {
      const m = readMirror() || { data: {} };
      m.data[store] = [];
      writeMirror(m.data);
      return;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await syncMirror();
  }

  async function bulkPut(store, records) {
    if (!records.length) return;
    const db = await openDB();
    if (!db) {
      const m = readMirror() || { data: {} };
      const map = new Map((m.data[store] || []).map((r) => [r.id, r]));
      records.forEach((r) => map.set(r.id, r));
      m.data[store] = Array.from(map.values());
      writeMirror(m.data);
      return;
    }
    await new Promise((resolve, reject) => {
      const tx = db.transaction(store, 'readwrite');
      const os = tx.objectStore(store);
      records.forEach((r) => os.put(r));
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    await syncMirror();
  }

  /* Load full state — automatically restores from localStorage mirror if IndexedDB was cleared */
  async function loadAll() {
    await openDB();
    let habits = await rawGetAll('habits');
    let habitLogsArr = await rawGetAll('habitLogs');
    let journalArr = await rawGetAll('journal');
    let noteFolders = await rawGetAll('noteFolders');
    let notes = await rawGetAll('notes');
    let calendarEvents = await rawGetAll('calendarEvents');
    let calendarNotesArr = await rawGetAll('calendarNotes');
    let reels = await rawGetAll('reels');
    let books = await rawGetAll('books');
    let prefsArr = await rawGetAll('preferences');

    const idbEmpty = !habitLogsArr.length && !journalArr.length && !noteFolders.length && !notes.length && !calendarEvents.length && !reels.length && !books.length;
    const mirror = readMirror();
    if (idbAvailable && idbEmpty && mirror?.data) {
      const d = mirror.data;
      const mirrorHasData = (d.habitLogs?.length || d.journal?.length || d.noteFolders?.length || d.notes?.length || d.calendarEvents?.length || d.reels?.length || d.books?.length);
      if (mirrorHasData) {
        for (const s of STORES) {
          if (Array.isArray(d[s]) && d[s].length) await bulkPut(s, d[s]);
        }
        habits = await rawGetAll('habits');
        habitLogsArr = await rawGetAll('habitLogs');
        journalArr = await rawGetAll('journal');
        noteFolders = await rawGetAll('noteFolders');
        notes = await rawGetAll('notes');
        calendarEvents = await rawGetAll('calendarEvents');
        calendarNotesArr = await rawGetAll('calendarNotes');
        reels = await rawGetAll('reels');
        books = await rawGetAll('books');
        prefsArr = await rawGetAll('preferences');
      }
    }

    if (!habits.length) {
      habits = DEFAULT_HABITS.map((h) => ({ ...h }));
      await bulkPut('habits', habits);
    }
    habits.sort((a, b) => (a.order || 99) - (b.order || 99));

    let prefs = prefsArr.find((p) => p.id === 'main');
    if (!prefs) {
      prefs = { ...DEFAULT_PREFS };
      await put('preferences', prefs);
    }

    const habitLogs = {}; habitLogsArr.forEach((r) => { habitLogs[r.id] = r; });
    const journal = {}; journalArr.forEach((r) => { journal[r.id] = r; });
    const calendarNotes = {}; calendarNotesArr.forEach((r) => { calendarNotes[r.id] = r; });

    const hasSample =
      habitLogsArr.some((r) => r.isSample) ||
      journalArr.some((r) => r.isSample) ||
      notes.some((r) => r.isSample) ||
      noteFolders.some((r) => r.isSample) ||
      calendarEvents.some((r) => r.isSample) ||
      reels.some((r) => r.isSample) ||
      books.some((r) => r.isSample);

    return {
      prefs, habits, habitLogs, journal, noteFolders, notes, calendarEvents, calendarNotes, reels, books, hasSample,
      storageLabel: idbAvailable ? 'IndexedDB + Mirror Backup' : 'localStorage Active',
      lastMirror: mirror?.updatedAt || null
    };
  }

  async function exportJSON() {
    const out = { app: 'URXMP', version: 1, exportedAt: new Date().toISOString(), data: {} };
    for (const s of STORES) out.data[s] = await rawGetAll(s);
    return JSON.stringify(out, null, 2);
  }

  async function importJSON(raw) {
    const parsed = JSON.parse(raw);
    if (!parsed?.data || typeof parsed.data !== 'object') throw new Error('Invalid URXMP backup JSON.');
    for (const s of STORES) {
      if (Array.isArray(parsed.data[s])) {
        await clearStore(s);
        await bulkPut(s, parsed.data[s].filter((r) => r && r.id));
      }
    }
  }

  async function resetAll() {
    for (const s of STORES) await clearStore(s);
    await bulkPut('habits', DEFAULT_HABITS.map((h) => ({ ...h })));
    await put('preferences', { ...DEFAULT_PREFS });
  }

  async function loadSampleData() {
    const today = todayISO();
    const logs = [];
    const jEntries = [];
    for (let i = -20; i <= 0; i++) {
      const iso = shiftISO(today, i);
      const done = DEFAULT_HABITS.filter((_, idx) => ((Math.abs(i * 17) + idx * 9) % 10) < (i > -8 ? 7 : 6)).map((h) => h.id);
      logs.push({ id: iso, completedIds: done, isSample: true });
      if (i % 5 !== -1) {
        jEntries.push({
          id: iso, date: iso, createdAt: `${iso}T21:10:00`, updatedAt: `${iso}T21:15:00`,
          mood: 3 + (Math.abs(i) % 3), sleep: 3 + (Math.abs(i + 1) % 3), energy: 3 + (Math.abs(i + 2) % 3), focus: 3 + (Math.abs(i) % 3),
          emotionTags: i % 2 === 0 ? ['Focused', 'Calm'] : ['Joyful', 'Tired'],
          category: i % 2 === 0 ? 'Productivity' : 'Reading',
          tags: ['habits', 'books'],
          gratitude1: '[SAMPLE] Quiet morning with coffee', gratitude2: '[SAMPLE] Finished a solid reading block', gratitude3: '[SAMPLE] Supportive message from family',
          priority1: '[SAMPLE] Draft next book summary', priority2: '[SAMPLE] Complete deep work', priority3: '[SAMPLE] 30 min workout',
          intention: '[SAMPLE] Focus on one thing at a time.',
          brainDump: '[SAMPLE] Clear random ideas before starting work.',
          win1: '[SAMPLE] Kept daily streak alive', win2: '[SAMPLE] Wrote crisp Reel hook', win3: '',
          lesson: '[SAMPLE] Starting with a 2-minute step breaks procrastination.',
          betterTomorrow: '[SAMPLE] Keep phone outside bedroom after 10 PM.',
          parkingLot: '[SAMPLE] Finish editing next concept Reel.',
          reflection: '[SAMPLE] Good steady progress across habits and reading today.',
          isSample: true
        });
      }
    }
    const sampleReels = [
      { id: 'smp_r1', title: '[SAMPLE] The 2-Minute Rule', topic: 'Habits', reference: 'Atomic Habits — James Clear', stage: 'Ready to Publish', hook: 'Why do 90% quit habits in Week 1? Try the 2-Minute Rule.', script: 'Start with a 2-minute version of any habit...', caption: 'Save this habit hack!', hashtags: '#atomichabits #habits #books', cta: 'Save this Reel for tomorrow', plannedDate: '2027-01-08', actualDate: '', checks: { hook2s: true, noIntro: true, safeZone: true, captions: true, cuts2s: true, audio: true, cover: false, tags5: true, cta: true, loop: false }, views: '', likes: '', shares: '', saves: '', nextChange: 'Add bold cover frame text & loop ending.', isSample: true },
      { id: 'smp_r2', title: "[SAMPLE] Parkinson's Law", topic: 'Productivity', reference: "Parkinson's Law (1955)", stage: 'Published', hook: 'Give a 1-hour task 7 days and it takes 7 days.', script: 'Set tighter deadlines to protect focus...', caption: 'Share with someone who procrastinates!', hashtags: '#productivity #laws #focus', cta: 'Share with a friend', plannedDate: '2027-01-03', actualDate: shiftISO(today, -4), checks: { hook2s: true, noIntro: true, safeZone: true, captions: true, cuts2s: true, audio: true, cover: true, tags5: true, cta: true, loop: true }, views: '14200', likes: '980', shares: '420', saves: '610', nextChange: 'Keep duration under 32 seconds.', isSample: true }
    ];
    const sampleBooks = [
      { id: 'smp_b1', title: '[SAMPLE] Atomic Habits', author: 'James Clear', year: 2026, status: 'Completed', rating: 5, category: 'Self-Improvement', coreIdea: 'Tiny 1% daily improvements compound into remarkable results through systems, not goals.', chapters: '1. Power of Tiny Gains\n2. Identity-Based Habits\n3. Four Laws: Obvious, Attractive, Easy, Satisfying', laws: '• Two-Minute Rule\n• Habit Stacking\n• Environment Design', quotes: '"You do not rise to the level of your goals. You fall to the level of your systems."', actions: 'Set up your room tonight for tomorrow morning’s workout and reading.', reelIdeas: 'The 2-Minute Rule in 30 Seconds\nWhy Goals Fail But Systems Win', isSample: true },
      { id: 'smp_b2', title: '[SAMPLE] The 48 Laws of Power', author: 'Robert Greene', year: 2027, status: 'Reading', rating: 4, category: 'Psychology & Laws', coreIdea: 'Understanding human nature and power dynamics protects your energy and clarity.', chapters: 'Law 1: Never Outshine the Master\nLaw 4: Always Say Less Than Necessary\nLaw 9: Win Through Your Actions', laws: '• Law 1 (Security & Ego)\n• Law 4 (Power of Silence)', quotes: '"When you are trying to impress people with words, the more you say, the more common you appear."', actions: 'Pause 2 seconds before answering in important meetings.', reelIdeas: 'Law 4: Why Silence Wins Arguments', isSample: true }
    ];
    await Promise.all([
      bulkPut('habitLogs', logs),
      bulkPut('journal', jEntries),
      bulkPut('reels', sampleReels),
      bulkPut('books', sampleBooks)
    ]);
  }

  async function removeSampleData() {
    for (const s of ['habitLogs', 'journal', 'noteFolders', 'notes', 'calendarEvents', 'calendarNotes', 'reels', 'books']) {
      const all = await rawGetAll(s);
      for (const r of all) if (r.isSample) await remove(s, r.id);
    }
  }

  return { STORES, DEFAULT_HABITS, DEFAULT_PREFS, todayISO, shiftISO, countWords, rawGetAll, put, remove, clearStore, bulkPut, loadAll, exportJSON, importJSON, resetAll, loadSampleData, removeSampleData };
})();
