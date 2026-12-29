/* URXMP — Home Dashboard (Everything at a Glance) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.home = function (el, ctx) {
  const { state, DB, Cal, P, Charts, A, icons, navigate } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const today = DB.todayISO();
  const [ty, tm, td] = today.split('-').map(Number);
  const p = P.getDay(ty, tm, td);
  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Suprabhat' : hr < 17 ? 'Namaste' : hr < 21 ? 'Shubh Sandhya' : 'Shubh Ratri';

  const hToday = A.dayHabits(state, today);
  const h7 = A.habitRange(state, 7, today);
  const h30 = A.habitRange(state, 30, today);
  const streak = A.globalStreak(state, today, 50);
  const jToday = state.journal[today];
  const j14 = A.journalRange(state, 14, today);
  const upcoming = Cal.getUpcoming(today, 5);
  const pubReels = state.reels.filter((r) => r.stage === 'Published').length;
  const shelfBooks = window.URXMPBookshelf?.books || [];
  const totalBooks = shelfBooks.length + state.books.length;
  const doneBooks = state.books.filter((b) => b.status === 'Completed').length;
  const dailyScore = Math.round(hToday.pct * 0.75 + (jToday ? 25 : 0));

  el.innerHTML = `
    <div class="hero-card">
      <div>
        <div style="font-size:0.73rem;font-weight:700;color:var(--amber);text-transform:uppercase;letter-spacing:0.06em;">
          ${esc(p.monthLabel)} ${esc(p.paksha)} ${esc(p.tithiName)} ${p.moonEmoji} · VS ${p.vikramSamvat}
        </div>
        <h2 class="hero-title">${greet}, ${esc(state.prefs.userName || 'Friend')}!</h2>
        <p class="hero-desc">
          Habits today: <strong>${hToday.pct}%</strong> (${hToday.done.length}/${hToday.scheduled.length}) ·
          Journal: <strong>${jToday ? 'Logged' : 'Pending'}</strong> ·
          Reels: <strong>${state.reels.length}</strong> (${pubReels} published) ·
          Books: <strong>${totalBooks}</strong> (${shelfBooks.length} library + ${state.books.length} notes).
        </p>
        <div class="row" style="margin-top:14px;">
          <button class="btn btn-primary btn-sm" data-go="habits" type="button">${icons.svg('checkSquare', 14)} Habits (${hToday.pct}%)</button>
          <button class="btn btn-sm" data-go="journal" type="button">${icons.svg('edit', 14)} ${jToday ? 'Edit Journal' : 'Write Journal'}</button>
          <button class="btn btn-sm" data-go="calendar" type="button">${icons.svg('calendar', 14)} Calendar</button>
          <button class="btn btn-sm" data-go="reels" type="button">${icons.svg('film', 14)} Reels</button>
          <button class="btn btn-sm" data-go="ideas" type="button">${icons.svg('sparkles', 14)} Reel Ideas (${(window.URXMPReelIdeas || []).length})</button>
          <button class="btn btn-sm" data-go="books" type="button">${icons.svg('bookOpen', 14)} Book Summaries</button>
        </div>
      </div>
      <div class="ring-wrap">
        ${Charts.ringSVG(dailyScore, 114, 10, dailyScore >= 80 ? '#10b981' : '#f59e0b')}
        <div class="ring-inner">
          <div class="ring-val">${dailyScore}%</div>
          <div class="ring-lbl">Daily Score</div>
        </div>
      </div>
    </div>

    <div class="grid-4">
      <div class="kpi-card clickable" data-go="habits">
        <span class="kpi-label">Habits % (Today / 7d / 30d)</span>
        <span class="kpi-value" style="color:var(--green);font-size:1.3rem;">${hToday.pct}% · ${h7.pct}% · ${h30.pct}%</span>
        <span class="kpi-meta">${hToday.done.length}/${hToday.scheduled.length} done · Streak ${streak}d</span>
      </div>
      <div class="kpi-card clickable" data-go="journal">
        <span class="kpi-label">Journal (14d)</span>
        <span class="kpi-value" style="color:var(--indigo)">${j14.consistencyPct}%</span>
        <span class="kpi-meta">${j14.entries}/14 days · ${j14.lifetimeEntries} total entries</span>
      </div>
      <div class="kpi-card clickable" data-go="reels">
        <span class="kpi-label">Reels Pipeline</span>
        <span class="kpi-value" style="color:var(--rose)">${state.reels.length}</span>
        <span class="kpi-meta">${pubReels} published · ${state.reels.length - pubReels} in progress</span>
      </div>
      <div class="kpi-card clickable" data-go="books">
        <span class="kpi-label">Book Summaries</span>
        <span class="kpi-value" style="color:var(--sky)">${totalBooks}</span>
        <span class="kpi-meta">${shelfBooks.length} GitHub books · ${doneBooks} personal done</span>
      </div>
    </div>

    <div class="home-grid">
      <div class="stack-16">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icons.svg('checkSquare')} Aaj ki Habits (${hToday.pct}%)</h3>
              <p class="card-subtitle">Seedha check-off karo — data IndexedDB + Mirror mein auto-save hota hai</p>
            </div>
            <button class="btn btn-xs" data-go="habits" type="button">Full Tracker</button>
          </div>
          <div class="progress-track" style="margin-bottom:12px;"><div class="progress-fill" style="width:${hToday.pct}%"></div></div>
          <div class="stack-8">
            ${hToday.scheduled.map((h) => {
              const done = hToday.doneSet.has(h.id);
              const hs = A.streakForHabit(state, h, today);
              return `
                <div class="habit-row ${done ? 'done' : ''}" data-home-tog="${h.id}" style="cursor:pointer;padding:8px 11px;">
                  <button class="habit-check" type="button">${icons.svg('check', 13)}</button>
                  <div style="flex:1;min-width:0;">
                    <div class="habit-name" style="font-size:0.84rem;">${esc(h.name)}</div>
                    <div class="habit-meta">${esc(h.category)} · ${esc(h.target || A.scheduleText(h))}</div>
                  </div>
                  <span class="badge ${hs > 0 ? 'badge-amber' : 'badge-muted'} mono">${hs}d</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icons.svg('barChart')} Daily Journal Graph (14 Days)</h3>
              <p class="card-subtitle">Mood, Energy &amp; Sleep (1–5) from your real entries</p>
            </div>
            <button class="btn btn-xs" data-go="journal" type="button">Open Journal</button>
          </div>
          <div class="chart-box" id="home-j-chart" style="min-height:185px;"></div>
        </div>
      </div>

      <div class="stack-16">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icons.svg('calendar')} Upcoming Indian &amp; Gujarat Festivals</h3>
              <p class="card-subtitle">Full calendar 2000–2100 available</p>
            </div>
            <button class="btn btn-xs" data-go="calendar" type="button">Calendar</button>
          </div>
          <div class="stack-8">
            ${upcoming.map((f) => {
              const m = Number(f.date.slice(5, 7)), d = Number(f.date.slice(8, 10));
              const cm = Cal.CAT_META[f.category] || Cal.CAT_META.cultural;
              return `
                <div class="list-item" data-home-date="${f.date}" style="cursor:pointer;padding:9px 11px;">
                  <div class="date-box" style="min-width:58px;padding:4px 6px;">
                    <div class="date-box-num" style="font-size:0.95rem;">${d}</div>
                    <div class="date-box-mon">${Cal.MONTHS_SHORT[m - 1]} ${f.date.slice(2,4)}</div>
                  </div>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:0.82rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(f.title)}</div>
                    <span class="badge ${cm.badge}">${cm.label}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icons.svg('film')} Reels Board Snapshot</h3>
              <p class="card-subtitle">Clean 7-stage pipeline</p>
            </div>
            <button class="btn btn-xs" data-go="reels" type="button">Open Reels</button>
          </div>
          <div class="stack-8">
            ${A.REEL_STAGES.map((st) => {
              const cnt = state.reels.filter((r) => r.stage === st).length;
              return `
                <div class="bar-row" style="grid-template-columns:130px 1fr 30px;font-size:0.74rem;">
                  <span class="text-2" style="font-weight:600;">${st}</span>
                  <div class="progress-track"><div class="progress-fill" style="width:${state.reels.length ? Math.round((cnt / state.reels.length) * 100) : 0}%;background:var(--rose);"></div></div>
                  <strong class="mono" style="text-align:right;">${cnt}</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">${icons.svg('bookOpen')} Book Summaries (${totalBooks})</h3>
              <p class="card-subtitle">Your GitHub bookshelf (EN / HI / GU) + personal notes</p>
            </div>
            <button class="btn btn-xs" data-go="books" type="button">Open Library</button>
          </div>
          <div class="stack-8">
            ${shelfBooks.slice(0, 3).map((b) => `
              <div class="list-item" data-go="books" style="cursor:pointer;padding:9px 11px;">
                <div style="flex:1;min-width:0;">
                  <div style="font-size:0.83rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(b.title)}</div>
                  <div class="muted" style="font-size:0.72rem;">${esc(b.author || '')} · ${(b.chapters || []).length} chapters · ${esc(b.lang || '')}</div>
                </div>
                <span class="badge badge-sky">${b.pages || 0}p</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  Charts.renderMultiLine(
    el.querySelector('#home-j-chart'),
    j14.daily.map((d) => d.label),
    [
      { name: 'Mood', color: '#818cf8', values: j14.daily.map((d) => d.mood) },
      { name: 'Energy', color: '#f59e0b', values: j14.daily.map((d) => d.energy) },
      { name: 'Sleep', color: '#10b981', values: j14.daily.map((d) => d.sleep) }
    ],
    { min: 1, max: 5, ySteps: 4, height: 185, emptyTitle: 'No journal entries yet', emptyText: 'Write your first Morning/Evening journal entry!' }
  );

  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => navigate(b.getAttribute('data-go'))));
  el.querySelectorAll('[data-home-date]').forEach((r) => r.addEventListener('click', () => {
    const iso = r.getAttribute('data-home-date');
    ctx.ui.calYear = Number(iso.slice(0, 4));
    ctx.ui.calMonth = Number(iso.slice(5, 7));
    ctx.ui.calSelected = iso;
    ctx.ui.calMode = 'month';
    navigate('calendar');
  }));
  el.querySelectorAll('[data-home-tog]').forEach((r) => r.addEventListener('click', () => ctx.toggleHabit(today, r.getAttribute('data-home-tog'))));
};
