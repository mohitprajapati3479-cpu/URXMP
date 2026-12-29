/* URXMP — Pure Calculations, Habit Percentages, Journal Fields & Reel Perfection Kit */
window.URXMPAnalytics = (() => {
  const DB = window.URXMPDB;
  const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  const REEL_STAGES = ['Content Ideas','Research','Script Writing','Recording','Editing','Ready to Publish','Published'];

  /* Practical 10-point Pre-Post Perfection Checklist (NO analyzer/scorer bloat!) */
  const REEL_CHECKLIST = [
    { id: 'hook2s', label: 'Strong Hook in first 2 seconds (problem, question, or number)' },
    { id: 'noIntro', label: 'Removed slow intro ("Hey guys / welcome back")' },
    { id: 'safeZone', label: 'Text stays inside 9:16 safe zone (away from UI buttons)' },
    { id: 'captions', label: 'Bold, easy-to-read subtitles added (key words highlighted)' },
    { id: 'cuts2s', label: 'Visual change / cut / zoom every 1.5–2.5 seconds' },
    { id: 'audio', label: 'Clear voiceover (background music kept low)' },
    { id: 'cover', label: 'Custom profile cover frame with 3–5 word title' },
    { id: 'tags5', label: '3–5 niche hashtags + searchable keywords in caption line 1' },
    { id: 'cta', label: 'Clear Save or Share CTA linked to value' },
    { id: 'loop', label: 'Smooth ending / loop (no slow "bye guys" outro)' }
  ];

  const HOOK_BANK = [
    { tag: 'Book', text: 'I read {Book} so you don’t have to — here is the #1 rule that actually works.' },
    { tag: 'Law', text: 'Most people break {Law} every day — and wonder why results stall.' },
    { tag: 'Habit', text: 'Stop relying on motivation. This 2-minute rule builds consistency fast.' },
    { tag: 'Contrast', text: 'Hard work alone fails if you ignore this one principle from {Book}.' },
    { tag: 'Question', text: 'Why does a 1-hour task take an entire week? Blame Parkinson’s Law.' },
    { tag: 'List', text: '3 psychology rules from {Book} you will notice everywhere starting today.' }
  ];

  const IST_WINDOWS = [
    { slot: 'Morning', time: '7:30 – 9:00 AM IST', note: 'Habits, Motivation, Book lessons' },
    { slot: 'Afternoon', time: '12:30 – 2:00 PM IST', note: 'Quick laws & concept explainers' },
    { slot: 'Evening Prime', time: '6:30 – 9:30 PM IST', note: 'Storytelling & deep breakdowns' }
  ];

  const isoDOW = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).getDay(); };

  function isScheduled(h, iso) {
    const dow = isoDOW(iso);
    if (h.scheduleType === 'weekdays') return dow >= 1 && dow <= 5;
    if (h.scheduleType === 'weekends') return dow === 0 || dow === 6;
    if (h.scheduleType === 'custom' && Array.isArray(h.scheduleDays)) return h.scheduleDays.includes(dow);
    return true;
  }

  function scheduleText(h) {
    if (h.scheduleType === 'weekdays') return 'Weekdays';
    if (h.scheduleType === 'weekends') return 'Weekends';
    if (h.scheduleType === 'custom' && Array.isArray(h.scheduleDays)) return h.scheduleDays.map((d) => DOW[d]).join(', ') || 'Custom';
    return 'Daily';
  }

  function dayHabits(state, iso) {
    const scheduled = state.habits.filter((h) => isScheduled(h, iso));
    const log = state.habitLogs[iso];
    const doneSet = new Set(log?.completedIds || []);
    const done = scheduled.filter((h) => doneSet.has(h.id));
    const pct = scheduled.length ? Math.round((done.length / scheduled.length) * 100) : 0;
    return { scheduled, done, doneSet, pct, hasLog: Boolean(log) };
  }

  function streakForHabit(state, h, endISO = DB.todayISO()) {
    let cursor = endISO, s = 0;
    const isDone = (iso) => (state.habitLogs[iso]?.completedIds || []).includes(h.id);
    if (isScheduled(h, cursor) && !isDone(cursor)) cursor = DB.shiftISO(cursor, -1);
    for (let i = 0; i < 400; i++) {
      if (!isScheduled(h, cursor)) { cursor = DB.shiftISO(cursor, -1); continue; }
      if (isDone(cursor)) { s++; cursor = DB.shiftISO(cursor, -1); } else break;
    }
    return s;
  }

  function globalStreak(state, endISO = DB.todayISO(), minPct = 50) {
    if (!state.habits.length) return 0;
    let cursor = endISO, s = 0;
    const hit = (iso) => { const d = dayHabits(state, iso); return d.scheduled.length > 0 && d.pct >= minPct; };
    if (!hit(cursor)) cursor = DB.shiftISO(cursor, -1);
    for (let i = 0; i < 400; i++) {
      if (hit(cursor)) { s++; cursor = DB.shiftISO(cursor, -1); } else break;
    }
    return s;
  }

  function habitRange(state, daysBack = 30, endISO = DB.todayISO()) {
    const daily = [];
    let tSched = 0, tDone = 0;
    const perHabit = state.habits.map((h) => ({ h, sched: 0, done: 0, missed: 0, pct: 0, streak: streakForHabit(state, h, endISO) }));
    const logDates = Object.keys(state.habitLogs).sort();
    const earliest = logDates[0] || null;

    for (let i = -(daysBack - 1); i <= 0; i++) {
      const iso = DB.shiftISO(endISO, i);
      const st = dayHabits(state, iso);
      // Track percentages across elapsed tracked days (or all days once logging started)
      if (earliest && iso >= earliest) { tSched += st.scheduled.length; tDone += st.done.length; }
      else if (iso === endISO) { tSched += st.scheduled.length; tDone += st.done.length; }

      daily.push({ iso, label: `${Number(iso.slice(8))} ${MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]}`, ...st });
      perHabit.forEach((ph) => {
        if (isScheduled(ph.h, iso) && ((earliest && iso >= earliest) || iso === endISO)) {
          ph.sched++;
          if (st.doneSet.has(ph.h.id)) ph.done++; else ph.missed++;
        }
      });
    }
    perHabit.forEach((ph) => { ph.pct = ph.sched ? Math.round((ph.done / ph.sched) * 100) : 0; });
    return {
      daily,
      pct: tSched ? Math.round((tDone / tSched) * 100) : 0,
      tDone, tSched,
      perHabit: perHabit.sort((a, b) => b.pct - a.pct),
      earliest
    };
  }

  function journalWords(e) {
    if (!e) return 0;
    const fields = ['gratitude1','gratitude2','gratitude3','priority1','priority2','priority3','intention','brainDump','win1','win2','win3','lesson','betterTomorrow','parkingLot','reflection','highlights','lessons','goals'];
    return fields.reduce((sum, k) => sum + DB.countWords(e[k]), 0);
  }

  function journalRange(state, daysBack = 30, endISO = DB.todayISO()) {
    const daily = [];
    let entries = 0, words = 0, mSum = 0, mCnt = 0, eSum = 0, eCnt = 0, sSum = 0, sCnt = 0;
    const weeklyMap = new Map(), monthlyMap = new Map();

    for (let i = -(daysBack - 1); i <= 0; i++) {
      const iso = DB.shiftISO(endISO, i);
      const e = state.journal[iso];
      const w = journalWords(e);
      const has = Boolean(e && (w > 0 || e.mood || e.energy || e.sleep || e.focus));
      if (has) {
        entries++; words += w;
        if (e.mood) { mSum += Number(e.mood); mCnt++; }
        if (e.energy) { eSum += Number(e.energy); eCnt++; }
        if (e.sleep) { sSum += Number(e.sleep); sCnt++; }
      }
      const wKey = `W${Math.floor((i + daysBack - 1) / 7) + 1}`;
      weeklyMap.set(wKey, (weeklyMap.get(wKey) || 0) + (has ? 1 : 0));
      const mKey = iso.slice(0, 7);
      monthlyMap.set(mKey, (monthlyMap.get(mKey) || 0) + (has ? 1 : 0));
      daily.push({
        iso,
        label: `${Number(iso.slice(8))} ${MONTHS_SHORT[Number(iso.slice(5, 7)) - 1]}`,
        has, words: w,
        mood: e?.mood ? Number(e.mood) : null,
        energy: e?.energy ? Number(e.energy) : null,
        sleep: e?.sleep ? Number(e.sleep) : null,
        focus: e?.focus ? Number(e.focus) : null
      });
    }
    const all = Object.values(state.journal);
    return {
      daily,
      entries,
      consistencyPct: Math.round((entries / daysBack) * 100),
      words,
      lifetimeEntries: all.length,
      lifetimeWords: all.reduce((s, e) => s + journalWords(e), 0),
      avgMood: mCnt ? (mSum / mCnt).toFixed(1) : null,
      avgEnergy: eCnt ? (eSum / eCnt).toFixed(1) : null,
      avgSleep: sCnt ? (sSum / sCnt).toFixed(1) : null,
      weekly: Array.from(weeklyMap.entries()).map(([label, value]) => ({ label, value })),
      monthly: Array.from(monthlyMap.entries()).map(([m, value]) => ({ label: `${MONTHS_SHORT[Number(m.slice(5)) - 1]} ${m.slice(2, 4)}`, value }))
    };
  }

  function reelReadyPct(r) {
    const chk = r?.checks || {};
    const done = REEL_CHECKLIST.filter((c) => chk[c.id]).length;
    return { done, total: REEL_CHECKLIST.length, pct: Math.round((done / REEL_CHECKLIST.length) * 100) };
  }

  return { MONTHS_SHORT, DOW, REEL_STAGES, REEL_CHECKLIST, HOOK_BANK, IST_WINDOWS, isScheduled, scheduleText, dayHabits, streakForHabit, globalStreak, habitRange, journalWords, journalRange, reelReadyPct };
})();
