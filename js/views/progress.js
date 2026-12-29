/* URXMP — Progress Overview (Habits + Journal + Reels + Book Summaries) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.progress = function (el, ctx) {
  const { state, DB, Cal, Charts, A, icons } = ctx;
  const today = DB.todayISO();
  const h7 = A.habitRange(state, 7, today);
  const h30 = A.habitRange(state, 30, today);
  const hYear = A.habitRange(state, 365, today);
  const j30 = A.journalRange(state, 30, today);
  const jYear = A.journalRange(state, 365, today);

  const pubReels = state.reels.filter((r) => r.stage === 'Published').length;
  const doneBooks = state.books.filter((b) => b.status === 'Completed').length;

  const prod30 = h30.daily.map((d) => {
    const j = Boolean(state.journal[d.iso]);
    return d.hasLog || j ? Math.round(d.pct * 0.7 + (j ? 30 : 0)) : null;
  });
  const activeVals = prod30.filter((x) => x !== null);
  const avgProd = activeVals.length ? Math.round(activeVals.reduce((a, b) => a + b, 0) / activeVals.length) : 0;

  const m2027 = Cal.MONTHS_SHORT.map((mn, i) => {
    const mo = i + 1, dim = Cal.daysInMonth(2027, mo);
    let sc = 0, dn = 0, jc = 0;
    for (let d = 1; d <= dim; d++) {
      const iso = `2027-${Cal.pad2(mo)}-${Cal.pad2(d)}`;
      if (state.habitLogs[iso]) { const st = A.dayHabits(state, iso); sc += st.scheduled.length; dn += st.done.length; }
      if (state.journal[iso]) jc++;
    }
    return { label: mn, value: sc ? Math.round((dn / sc) * 100) : 0, color: '#10b981', tip: `<strong>${mn} 2027</strong><br>Habits: ${sc ? Math.round((dn/sc)*100) : 0}%<br>Journal: ${jc} entries` };
  });

  el.innerHTML = `
    <div class="grid-4" style="margin-bottom:16px;">
      <div class="kpi-card"><span class="kpi-label">Habits % (7d / 30d / Yr)</span><span class="kpi-value" style="color:var(--green);font-size:1.3rem;">${h7.pct}% · ${h30.pct}% · ${hYear.pct}%</span><span class="kpi-meta">Streak: ${A.globalStreak(state, today)}d</span></div>
      <div class="kpi-card"><span class="kpi-label">Journal Consistency (30d)</span><span class="kpi-value" style="color:var(--indigo);">${j30.consistencyPct}%</span><span class="kpi-meta">${jYear.lifetimeWords.toLocaleString()} lifetime words</span></div>
      <div class="kpi-card"><span class="kpi-label">Avg Daily Productivity</span><span class="kpi-value" style="color:var(--amber);">${avgProd}%</span><span class="kpi-meta">70% Habits + 30% Journal</span></div>
      <div class="kpi-card"><span class="kpi-label">Reels &amp; Books</span><span class="kpi-value" style="color:var(--rose);font-size:1.3rem;">${pubReels} Reels · ${doneBooks} Books</span><span class="kpi-meta">${state.reels.length} total Reels · ${state.books.length} summaries</span></div>
    </div>
    <div class="grid-2" style="margin-bottom:16px;">
      <div class="card"><div class="card-header"><div><h3 class="card-title">${icons.svg('trendingUp')} 30-Day Productivity Trend</h3><p class="card-subtitle">Real recorded habit + journal activity</p></div></div><div class="chart-box" id="pr-line"></div></div>
      <div class="card"><div class="card-header"><div><h3 class="card-title">${icons.svg('calendar')} 2027 Monthly Habit %</h3><p class="card-subtitle">Updates automatically as 2027 progresses</p></div></div><div class="chart-box" id="pr-bar"></div></div>
    </div>
    <div class="card">
      <div class="card-header"><div><h3 class="card-title">${icons.svg('barChart')} URXMP Activity Summary</h3></div></div>
      <div class="grid-3" style="gap:10px;">
        <div class="list-item"><span style="flex:1">Tracked Habit Days</span><strong class="mono">${Object.keys(state.habitLogs).length}</strong></div>
        <div class="list-item"><span style="flex:1">Lifetime Journal Entries</span><strong class="mono">${jYear.lifetimeEntries}</strong></div>
        <div class="list-item"><span style="flex:1">Personal Calendar Events</span><strong class="mono">${state.calendarEvents.length}</strong></div>
        <div class="list-item"><span style="flex:1">Reels Ready to Publish</span><strong class="mono">${state.reels.filter((r) => r.stage === 'Ready to Publish').length}</strong></div>
        <div class="list-item"><span style="flex:1">Books In Progress</span><strong class="mono">${state.books.filter((b) => b.status === 'Reading').length}</strong></div>
        <div class="list-item"><span style="flex:1">Avg Mood (30d)</span><strong class="mono">${j30.avgMood ? j30.avgMood + '/5' : '—'}</strong></div>
      </div>
    </div>
  `;

  Charts.renderMultiLine(el.querySelector('#pr-line'), h30.daily.map((d) => d.label), [{ name: 'Productivity %', color: '#f59e0b', values: prod30 }], { min: 0, max: 100, height: 210, fmt: (v) => `${Math.round(v)}%`, emptyTitle: 'No activity recorded yet' });
  Charts.renderBar(el.querySelector('#pr-bar'), m2027, { max: 100, height: 210, fmt: (v) => `${Math.round(v)}%` });
};
