/* URXMP — Researched Daily Journal (Morning Prime + Rapid Check-In + Evening Reflection + Dedicated Daily Graphs)
   Based on Five Minute Journal, Bullet Journal Daily Log, and Evening Reflection practices. */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.journal = function (el, ctx) {
  const { state, DB, Charts, A, icons, ui, toast, refresh } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const today = DB.todayISO();
  const activeDate = ui.jDate || today;
  const range = ui.jRange || 30;
  const search = (ui.jSearch || '').trim().toLowerCase();
  const activeTab = ui.jTab || 'daily';
  const noteCount = Array.isArray(state.notes) ? state.notes.length : 0;

  const tabsHTML = `
    <div class="between" style="margin-bottom:14px;gap:10px;flex-wrap:wrap;">
      <div class="seg-tabs">
        <button class="seg-tab ${activeTab === 'daily' ? 'active' : ''}" data-j-tab="daily" type="button">${icons.svg('barChart', 13)} Daily Journal &amp; Graphs (${Object.keys(state.journal).length})</button>
        <button class="seg-tab ${activeTab === 'notion' ? 'active' : ''}" data-j-tab="notion" type="button">${icons.svg('fileText', 13)} Notion Workspace (<span id="j-tab-notion-count">${noteCount}</span>)</button>
      </div>
      <div class="muted" style="font-size:0.74rem;">${activeTab === 'notion' ? 'Folders, block editor, / slash commands & auto-save' : 'Morning Prime + Evening Reflection + daily analytics'}</div>
    </div>
  `;

  if (activeTab === 'notion') {
    el.innerHTML = `${tabsHTML}<div id="j-notion-mount"></div>`;
    el.querySelectorAll('[data-j-tab]').forEach((b) => b.addEventListener('click', async () => {
      await window.URXMPViews.flushNotionSave?.();
      ui.jTab = b.getAttribute('data-j-tab');
      window.URXMPViews.journal(el, ctx);
    }));
    window.URXMPViews.journalNotion?.(el.querySelector('#j-notion-mount'), ctx);
    return;
  }

  const MOODS = [{ v:1,e:'😫',l:'Rough' },{ v:2,e:'😔',l:'Low' },{ v:3,e:'😐',l:'Neutral' },{ v:4,e:'😊',l:'Good' },{ v:5,e:'🤩',l:'Great' }];
  const EMOTIONS = ['Joyful','Calm','Focused','Grateful','Tired','Stressed','Anxious','Motivated'];

  const jr = A.journalRange(state, range, today);
  const ex = state.journal[activeDate] || {};
  let mood = Number(ex.mood) || 4;
  let emotionTags = Array.isArray(ex.emotionTags) ? [...ex.emotionTags] : [];

  const list = Object.values(state.journal)
    .sort((a, b) => (b.date || b.id).localeCompare(a.date || a.id))
    .filter((e) => !search || JSON.stringify(e).toLowerCase().includes(search));

  el.innerHTML = `
    ${tabsHTML}
    <!-- DEDICATED DAILY JOURNALING GRAPHS -->
    <div class="card" style="margin-bottom:18px;">
      <div class="card-header">
        <div>
          <h3 class="card-title">${icons.svg('barChart')} Daily Journaling Graphs</h3>
          <p class="card-subtitle">Har din ka real graph — words written, mood, energy, sleep, frequency &amp; consistency</p>
        </div>
        <div class="seg-tabs">
          ${[[7,'7 Days'],[30,'30 Days'],[90,'90 Days'],[365,'1 Year']].map(([d,l]) => `<button class="seg-tab ${range === d ? 'active' : ''}" data-jr="${d}" type="button">${l}</button>`).join('')}
        </div>
      </div>

      <div class="grid-4" style="margin-bottom:14px;">
        <div class="kpi-card" style="background:var(--surface-2);padding:12px 14px;"><span class="kpi-label">Entries (${range}d)</span><span class="kpi-value" style="font-size:1.35rem;">${jr.entries}</span><span class="kpi-meta">Lifetime: ${jr.lifetimeEntries}</span></div>
        <div class="kpi-card" style="background:var(--surface-2);padding:12px 14px;"><span class="kpi-label">Consistency %</span><span class="kpi-value" style="font-size:1.35rem;color:var(--indigo);">${jr.consistencyPct}%</span><span class="kpi-meta">${jr.entries}/${range} days</span></div>
        <div class="kpi-card" style="background:var(--surface-2);padding:12px 14px;"><span class="kpi-label">Total Words</span><span class="kpi-value" style="font-size:1.35rem;color:var(--sky);">${jr.words.toLocaleString()}</span><span class="kpi-meta">Lifetime: ${jr.lifetimeWords.toLocaleString()}</span></div>
        <div class="kpi-card" style="background:var(--surface-2);padding:12px 14px;"><span class="kpi-label">Avg Mood / Energy / Sleep</span><span class="kpi-value" style="font-size:1.18rem;color:var(--green);">${jr.avgMood || '—'} · ${jr.avgEnergy || '—'} · ${jr.avgSleep || '—'}</span><span class="kpi-meta">Out of 5.0</span></div>
      </div>

      <div class="grid-2" style="margin-bottom:12px;">
        <div><div class="field-label" style="margin-bottom:5px;">Daily Activity (Words Written)</div><div class="chart-box" id="jr-words" style="min-height:185px;"></div></div>
        <div><div class="field-label" style="margin-bottom:5px;">Mood, Energy &amp; Sleep Trend (1–5)</div><div class="chart-box" id="jr-lines" style="min-height:185px;"></div></div>
      </div>
      <div class="grid-2" style="margin-bottom:12px;">
        <div><div class="field-label" style="margin-bottom:5px;">Weekly Writing Frequency</div><div class="chart-box" id="jr-weekly" style="min-height:155px;"></div></div>
        <div><div class="field-label" style="margin-bottom:5px;">Monthly Consistency (Entries)</div><div class="chart-box" id="jr-monthly" style="min-height:155px;"></div></div>
      </div>
      <div><div class="field-label" style="margin-bottom:5px;">Activity Heatmap (${range} Days)</div><div class="heatmap-scroll" id="jr-hm"></div></div>
    </div>

    <div class="journal-layout">
      <!-- Structured Researched Daily Journal Editor -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icons.svg('edit')} Daily Journal — ${activeDate}</h3>
            <p class="card-subtitle">${ex.updatedAt ? `Saved: ${new Date(ex.updatedAt).toLocaleString('en-IN')}` : 'Researched AM + PM format (takes 5 mins daily)'}</p>
          </div>
          <div class="row">
            <button class="icon-btn" id="j-prev" type="button">${icons.svg('chevronLeft', 15)}</button>
            <input class="input mono" type="date" id="j-date" value="${activeDate}" style="width:152px;font-weight:700;" />
            <button class="icon-btn" id="j-next" type="button">${icons.svg('chevronRight', 15)}</button>
          </div>
        </div>

        <form id="j-form" class="stack-12">
          <!-- Rapid Check-In -->
          <div class="journal-section-box">
            <div class="journal-sec-title" style="color:var(--indigo);">Quick Check-In (Mood, Sleep, Energy &amp; Focus)</div>
            <div class="mood-row">${MOODS.map((m) => `<button type="button" class="mood-btn ${mood === m.v ? 'active' : ''}" data-mood="${m.v}"><span>${m.e}</span><span>${m.l}</span></button>`).join('')}</div>
            <div class="pill-row">${EMOTIONS.map((em) => `<button type="button" class="filter-pill ${emotionTags.includes(em) ? 'active' : ''}" data-em="${em}">${em}</button>`).join('')}</div>
            <div class="grid-3" style="gap:10px;">
              <div class="field"><label class="field-label">Sleep Quality <strong class="mono" id="sl-v">${ex.sleep || 3}/5</strong></label><input type="range" min="1" max="5" id="j-sleep" value="${ex.sleep || 3}" style="accent-color:var(--green);" /></div>
              <div class="field"><label class="field-label">Energy Level <strong class="mono" id="en-v">${ex.energy || 3}/5</strong></label><input type="range" min="1" max="5" id="j-energy" value="${ex.energy || 3}" style="accent-color:var(--amber);" /></div>
              <div class="field"><label class="field-label">Focus Score <strong class="mono" id="fo-v">${ex.focus || 3}/5</strong></label><input type="range" min="1" max="5" id="j-focus" value="${ex.focus || 3}" style="accent-color:var(--sky);" /></div>
            </div>
          </div>

          <!-- Part 1: Morning Prime -->
          <div class="journal-section-box">
            <div class="journal-sec-title" style="color:var(--amber);">Part 1 · Morning Prime (3 min)</div>
            <div class="field">
              <label class="field-label">3 Specific Things I'm Grateful For</label>
              <input class="input" id="j-g1" value="${esc(ex.gratitude1 || '')}" placeholder="1. Small micro-moment..." />
              <input class="input" id="j-g2" value="${esc(ex.gratitude2 || '')}" placeholder="2. Someone or something that helped..." />
              <input class="input" id="j-g3" value="${esc(ex.gratitude3 || '')}" placeholder="3. One thing you often take for granted..." />
            </div>
            <div class="field">
              <label class="field-label">What Would Make Today Great? (Top 3 Priorities)</label>
              <input class="input" id="j-p1" value="${esc(ex.priority1 || '')}" placeholder="1. Main must-do task..." />
              <input class="input" id="j-p2" value="${esc(ex.priority2 || '')}" placeholder="2. Secondary focus..." />
              <input class="input" id="j-p3" value="${esc(ex.priority3 || '')}" placeholder="3. Health / personal win..." />
            </div>
            <div class="field">
              <label class="field-label">Daily Intention / Affirmation</label>
              <input class="input" id="j-intent" value="${esc(ex.intention || '')}" placeholder="e.g., I don't need to rush; I just finish what matters." />
            </div>
            <div class="field">
              <label class="field-label">Quick Brain Dump (Clear Mental Clutter)</label>
              <textarea class="textarea" id="j-dump" rows="2" style="min-height:56px;" placeholder="Random thoughts, worries, or to-dos out of your head...">${esc(ex.brainDump || '')}</textarea>
            </div>
          </div>

          <!-- Part 2: Evening Reflection -->
          <div class="journal-section-box">
            <div class="journal-sec-title" style="color:var(--green);">Part 2 · Evening Reflection (3 min)</div>
            <div class="field">
              <label class="field-label">Daily Wins / Amazing Things That Happened</label>
              <input class="input" id="j-w1" value="${esc(ex.win1 || '')}" placeholder="1. Small or big win..." />
              <input class="input" id="j-w2" value="${esc(ex.win2 || '')}" placeholder="2. Second bright spot..." />
              <input class="input" id="j-w3" value="${esc(ex.win3 || '')}" placeholder="3. Optional third win..." />
            </div>
            <div class="field">
              <label class="field-label">One Lesson Learned Today</label>
              <textarea class="textarea" id="j-lesson" rows="2" style="min-height:54px;" placeholder="From a book, work, conversation, or mistake...">${esc(ex.lesson || '')}</textarea>
            </div>
            <div class="field">
              <label class="field-label">How Could I Have Made Today Better?</label>
              <input class="input" id="j-better" value="${esc(ex.betterTomorrow || '')}" placeholder="Growth note — not self-criticism..." />
            </div>
            <div class="field">
              <label class="field-label">Parking Lot for Tomorrow (Close Open Loops)</label>
              <input class="input" id="j-park" value="${esc(ex.parkingLot || '')}" placeholder="First task tomorrow morning so you can sleep peacefully..." />
            </div>
            <div class="field">
              <label class="field-label">Free Reflection <span class="mono muted" id="j-wc">0 words</span></label>
              <textarea class="textarea" id="j-ref" rows="3" placeholder="Anything else on your mind...">${esc(ex.reflection || '')}</textarea>
            </div>
          </div>

          <div class="grid-2" style="gap:10px;">
            <div class="field"><label class="field-label">Category</label><select class="select" id="j-cat">${['Daily Log','Productivity','Reading','Creator','Personal','Health'].map((c) => `<option value="${c}" ${ex.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            <div class="field"><label class="field-label">Tags</label><input class="input" id="j-tags" value="${esc((ex.tags || []).join(', '))}" placeholder="habits, books, reels" /></div>
          </div>

          <div class="between">
            ${ex.id ? '<button class="btn btn-danger btn-sm" id="j-del" type="button">Delete Entry</button>' : '<span class="muted" style="font-size:0.75rem;">Not saved yet</span>'}
            <button class="btn btn-indigo" type="submit">${icons.svg('check', 14)} Save Journal Entry</button>
          </div>
        </form>
      </div>

      <!-- Search & History -->
      <div class="card">
        <div class="card-header"><div><h3 class="card-title">Saved Entries (${list.length})</h3><p class="card-subtitle">Click any entry to view/edit</p></div></div>
        <input class="input" id="j-search" value="${esc(ui.jSearch || '')}" placeholder="Search wins, lessons, tags..." style="margin-bottom:10px;" />
        <div class="stack-8" style="max-height:760px;overflow-y:auto;">
          ${list.length ? list.map((e) => {
            const wc = A.journalWords(e);
            const me = MOODS.find((m) => m.v === Number(e.mood))?.e || '';
            return `<div class="list-item" data-jo="${e.date}" style="cursor:pointer;flex-direction:column;align-items:stretch;gap:3px;${e.date === activeDate ? 'border-color:var(--indigo);background:var(--indigo-soft);' : ''}">
              <div class="between"><strong class="mono" style="font-size:0.78rem;">${e.date} ${e.isSample ? '<span class="badge badge-amber">SAMPLE</span>' : ''}</strong><span style="font-size:0.73rem;">${me} ${e.mood || '—'}/5 · ${wc}w</span></div>
              <div class="text-2" style="font-size:0.76rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(e.reflection || e.lesson || e.win1 || e.intention || e.gratitude1 || '')}</div>
            </div>`;
          }).join('') : '<div class="empty-state"><strong>No journal entries yet</strong>Fill Morning Prime or Evening Reflection to build your daily graph!</div>'}
        </div>
      </div>
    </div>
  `;

  Charts.renderBar(el.querySelector('#jr-words'), jr.daily.map((d) => ({ label: d.label, value: d.words, color: '#38bdf8', tip: `<strong>${d.iso}</strong><br>${d.has ? `${d.words} words` : 'No entry'}` })), { height: 185 });
  Charts.renderMultiLine(el.querySelector('#jr-lines'), jr.daily.map((d) => d.label), [
    { name: 'Mood', color: '#818cf8', values: jr.daily.map((d) => d.mood) },
    { name: 'Energy', color: '#f59e0b', values: jr.daily.map((d) => d.energy) },
    { name: 'Sleep', color: '#10b981', values: jr.daily.map((d) => d.sleep) }
  ], { min: 1, max: 5, ySteps: 4, height: 185 });
  Charts.renderBar(el.querySelector('#jr-weekly'), jr.weekly.map((w) => ({ label: w.label, value: w.value, color: '#818cf8' })), { height: 155, max: 7 });
  Charts.renderBar(el.querySelector('#jr-monthly'), jr.monthly.map((m) => ({ label: m.label, value: m.value, color: '#10b981' })), { height: 155, max: Math.max(5, ...jr.monthly.map((x) => x.value)) });
  Charts.renderHeatmap(el.querySelector('#jr-hm'), jr.daily.map((d) => ({ iso: d.iso, level: !d.has ? 0 : d.words < 40 ? 1 : d.words < 100 ? 2 : 3, tip: `<strong>${d.iso}</strong><br>${d.has ? `${d.words} words` : 'Missed'}` })), { palette: 'journal', onClick: (iso) => { ui.jDate = iso; window.URXMPViews.journal(el, ctx); } });

  const ids = ['#j-g1','#j-g2','#j-g3','#j-p1','#j-p2','#j-p3','#j-intent','#j-dump','#j-w1','#j-w2','#j-w3','#j-lesson','#j-better','#j-park','#j-ref'];
  const updWC = () => { el.querySelector('#j-wc').textContent = `${ids.reduce((s, id) => s + DB.countWords(el.querySelector(id).value), 0)} words`; };
  updWC();
  ids.forEach((id) => el.querySelector(id).addEventListener('input', updWC));

  ['sleep','energy','focus'].forEach((k) => {
    const inp = el.querySelector(`#j-${k}`);
    const out = el.querySelector(`#${k.slice(0,2)}-v`);
    inp.addEventListener('input', () => { out.textContent = `${inp.value}/5`; });
  });

  el.querySelectorAll('[data-j-tab]').forEach((b) => b.addEventListener('click', () => {
    ui.jTab = b.getAttribute('data-j-tab');
    window.URXMPViews.journal(el, ctx);
  }));
  el.querySelectorAll('[data-mood]').forEach((b) => b.addEventListener('click', () => { mood = Number(b.getAttribute('data-mood')); el.querySelectorAll('[data-mood]').forEach((x) => x.classList.remove('active')); b.classList.add('active'); }));
  el.querySelectorAll('[data-em]').forEach((b) => b.addEventListener('click', () => { const em = b.getAttribute('data-em'); const idx = emotionTags.indexOf(em); if (idx >= 0) { emotionTags.splice(idx, 1); b.classList.remove('active'); } else { emotionTags.push(em); b.classList.add('active'); } }));
  el.querySelectorAll('[data-jr]').forEach((b) => b.addEventListener('click', () => { ui.jRange = Number(b.getAttribute('data-jr')); window.URXMPViews.journal(el, ctx); }));
  el.querySelector('#j-prev').addEventListener('click', () => { ui.jDate = DB.shiftISO(activeDate, -1); window.URXMPViews.journal(el, ctx); });
  el.querySelector('#j-next').addEventListener('click', () => { ui.jDate = DB.shiftISO(activeDate, 1); window.URXMPViews.journal(el, ctx); });
  el.querySelector('#j-date').addEventListener('change', (e) => { if (e.target.value) { ui.jDate = e.target.value; window.URXMPViews.journal(el, ctx); } });

  el.querySelector('#j-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const rec = {
      id: activeDate, date: activeDate,
      createdAt: ex.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      mood, emotionTags,
      sleep: Number(el.querySelector('#j-sleep').value),
      energy: Number(el.querySelector('#j-energy').value),
      focus: Number(el.querySelector('#j-focus').value),
      gratitude1: el.querySelector('#j-g1').value.trim(),
      gratitude2: el.querySelector('#j-g2').value.trim(),
      gratitude3: el.querySelector('#j-g3').value.trim(),
      priority1: el.querySelector('#j-p1').value.trim(),
      priority2: el.querySelector('#j-p2').value.trim(),
      priority3: el.querySelector('#j-p3').value.trim(),
      intention: el.querySelector('#j-intent').value.trim(),
      brainDump: el.querySelector('#j-dump').value.trim(),
      win1: el.querySelector('#j-w1').value.trim(),
      win2: el.querySelector('#j-w2').value.trim(),
      win3: el.querySelector('#j-w3').value.trim(),
      lesson: el.querySelector('#j-lesson').value.trim(),
      betterTomorrow: el.querySelector('#j-better').value.trim(),
      parkingLot: el.querySelector('#j-park').value.trim(),
      reflection: el.querySelector('#j-ref').value.trim(),
      category: el.querySelector('#j-cat').value,
      tags: el.querySelector('#j-tags').value.split(',').map((t) => t.trim()).filter(Boolean)
    };
    await DB.put('journal', rec);
    toast(`Journal saved for ${activeDate}!`);
    await refresh();
  });

  el.querySelector('#j-del')?.addEventListener('click', async () => { await DB.remove('journal', activeDate); toast('Entry deleted.', 'warn'); await refresh(); });
  el.querySelector('#j-search').addEventListener('input', (e) => { ui.jSearch = e.target.value; const pos = e.target.selectionStart; window.URXMPViews.journal(el, ctx); const nx = el.querySelector('#j-search'); if (nx) { nx.focus(); nx.setSelectionRange(pos, pos); } });
  el.querySelectorAll('[data-jo]').forEach((i) => i.addEventListener('click', () => { ui.jDate = i.getAttribute('data-jo'); window.URXMPViews.journal(el, ctx); }));
};
