/* URXMP — Habits View (TOP PERCENTAGE STRIP + 12 Editable Slots + Matrix + Heatmap) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.habits = function (el, ctx) {
  const { state, DB, Cal, Charts, A, icons, ui, openModal, closeModal, confirmAction, toast, refresh } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const today = DB.todayISO();
  const activeDate = ui.habDate || today;
  const tab = ui.habTab || 'daily'; // daily | matrix | stats
  const matY = ui.matY || Number(activeDate.slice(0, 4));
  const matM = ui.matM || Number(activeDate.slice(5, 7));

  const dStats = A.dayHabits(state, activeDate);
  const wSum = A.habitRange(state, 7, today);
  const mSum = A.habitRange(state, 30, today);
  const ySum = A.habitRange(state, 365, today);
  const streak = A.globalStreak(state, today, 50);

  function renderDaily() {
    return `
      <div class="card" style="margin-bottom:14px;">
        <div class="between">
          <div class="row">
            <button class="icon-btn" id="h-prev" type="button">${icons.svg('chevronLeft', 15)}</button>
            <input class="input mono" type="date" id="h-date" value="${activeDate}" style="width:155px;font-weight:700;" />
            <button class="icon-btn" id="h-next" type="button">${icons.svg('chevronRight', 15)}</button>
            ${activeDate !== today ? '<button class="btn btn-xs" id="h-today" type="button">Today</button>' : '<span class="badge badge-green">Today</span>'}
          </div>
          <div style="flex:1;min-width:210px;">
            <div class="between" style="font-size:0.76rem;font-weight:700;margin-bottom:4px;"><span>Completion Percentage</span><span class="mono" style="color:var(--green);">${dStats.pct}% (${dStats.done.length}/${dStats.scheduled.length})</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${dStats.pct}%"></div></div>
          </div>
        </div>
      </div>
      <div class="grid-2" style="gap:10px;">
        ${state.habits.map((h) => {
          const sched = A.isScheduled(h, activeDate);
          const done = dStats.doneSet.has(h.id);
          const hs = A.streakForHabit(state, h, today);
          return `
            <div class="habit-row ${done ? 'done' : ''} ${!sched ? 'off-day' : ''}">
              <button class="habit-check" data-tog="${h.id}" type="button">${icons.svg('check', 13)}</button>
              <div style="flex:1;min-width:0;">
                <div class="habit-name">${esc(h.name)}</div>
                <div class="habit-meta"><span class="badge badge-muted">${esc(h.category || 'General')}</span><span>${esc(A.scheduleText(h))}</span>${h.target ? `<span>· ${esc(h.target)}</span>` : ''}${!sched ? '<span class="badge badge-amber">Rest Day</span>' : ''}</div>
              </div>
              <span class="badge ${hs > 0 ? 'badge-amber' : 'badge-muted'} mono">${hs}d</span>
              <button class="icon-btn" style="width:28px;height:28px;" data-edit="${h.id}" type="button">${icons.svg('edit', 13)}</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderMatrix() {
    const dim = Cal.daysInMonth(matY, matM);
    let head = `<th class="sticky-col">Habit (${Cal.MONTHS[matM - 1]} ${matY})</th>`;
    for (let d = 1; d <= dim; d++) head += `<th style="${`${matY}-${Cal.pad2(matM)}-${Cal.pad2(d)}` === today ? 'color:var(--green)' : ''}">${d}</th>`;
    head += '<th>%</th>';
    const rows = state.habits.map((h) => {
      let ok = 0, tot = 0, cells = '';
      for (let d = 1; d <= dim; d++) {
        const iso = `${matY}-${Cal.pad2(matM)}-${Cal.pad2(d)}`;
        const checked = (state.habitLogs[iso]?.completedIds || []).includes(h.id);
        if (iso <= today && A.isScheduled(h, iso)) { tot++; if (checked) ok++; }
        cells += `<td><button class="matrix-btn ${checked ? 'checked' : ''}" data-mt="${iso}|${h.id}" type="button">${checked ? icons.svg('check', 11) : ''}</button></td>`;
      }
      const p = tot ? Math.round((ok / tot) * 100) : 0;
      return `<tr><td class="sticky-col"><strong style="font-size:0.78rem;">${esc(h.name)}</strong></td>${cells}<td class="mono" style="text-align:center;font-size:0.71rem;font-weight:700;color:${p >= 75 ? 'var(--green)' : p >= 40 ? 'var(--amber)' : 'var(--text-3)'}">${p}%</td></tr>`;
    }).join('');
    return `<div class="card"><div class="card-header"><div><h3 class="card-title">Monthly Habit Matrix</h3><p class="card-subtitle">Click any day cell to check/uncheck — live % updates automatically</p></div><div class="row"><button class="icon-btn" id="mat-p" type="button">${icons.svg('chevronLeft', 15)}</button><strong class="mono">${Cal.MONTHS_SHORT[matM - 1]} ${matY}</strong><button class="icon-btn" id="mat-n" type="button">${icons.svg('chevronRight', 15)}</button></div></div><div class="matrix-scroll"><table class="matrix-table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }

  function renderStats() {
    return `
      <div class="stack-16">
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">26-Week Contribution Heatmap</h3><p class="card-subtitle">Every square is one day — green intensity matches daily habit %</p></div></div>
          <div class="heatmap-scroll" id="hab-hm"></div>
        </div>
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Individual Habit Percentage &amp; Missed Stats</h3></div></div>
          <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Habit</th><th>Schedule</th><th>Done</th><th>Missed</th><th>Streak</th><th>%</th></tr></thead><tbody>
            ${mSum.perHabit.map((p) => `<tr><td><strong>${esc(p.h.name)}</strong></td><td>${esc(A.scheduleText(p.h))}</td><td class="mono" style="color:var(--green);font-weight:700;">${p.done}</td><td class="mono">${p.missed}</td><td class="mono">${p.streak}d</td><td style="min-width:140px;"><div class="row"><div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${p.pct}%;"></div></div><strong class="mono" style="width:36px;text-align:right;">${p.pct}%</strong></div></td></tr>`).join('')}
          </tbody></table></div>
        </div>
      </div>
    `;
  }

  el.innerHTML = `
    <!-- PROMINENT TOP PERCENTAGE STRIP (Explicit User Request!) -->
    <div class="pct-hero-strip">
      <div class="pct-card">
        ${Charts.ringSVG(dStats.pct, 58, 6, dStats.pct >= 80 ? '#10b981' : '#f59e0b')}
        <div><div class="pct-card-lbl">Today %</div><div class="pct-card-num" style="color:var(--green)">${dStats.pct}%</div><div class="pct-card-sub">${dStats.done.length}/${dStats.scheduled.length} done</div></div>
      </div>
      <div class="pct-card">
        ${Charts.ringSVG(wSum.pct, 58, 6, '#f59e0b')}
        <div><div class="pct-card-lbl">7-Day %</div><div class="pct-card-num" style="color:var(--amber)">${wSum.pct}%</div><div class="pct-card-sub">${wSum.tDone}/${wSum.tSched || 0} completed</div></div>
      </div>
      <div class="pct-card">
        ${Charts.ringSVG(mSum.pct, 58, 6, '#818cf8')}
        <div><div class="pct-card-lbl">30-Day %</div><div class="pct-card-num" style="color:var(--indigo)">${mSum.pct}%</div><div class="pct-card-sub">Streak: ${streak}d</div></div>
      </div>
      <div class="pct-card">
        ${Charts.ringSVG(ySum.pct, 58, 6, '#38bdf8')}
        <div><div class="pct-card-lbl">Yearly %</div><div class="pct-card-num" style="color:var(--sky)">${ySum.pct}%</div><div class="pct-card-sub">${Object.keys(state.habitLogs).length} tracked days</div></div>
      </div>
    </div>

    <div class="toolbar">
      <div class="seg-tabs">
        <button class="seg-tab ${tab === 'daily' ? 'active' : ''}" data-ht="daily" type="button">Daily Check-Off</button>
        <button class="seg-tab ${tab === 'matrix' ? 'active' : ''}" data-ht="matrix" type="button">Monthly Matrix (1–31)</button>
        <button class="seg-tab ${tab === 'stats' ? 'active' : ''}" data-ht="stats" type="button">Heatmap &amp; Individual %</button>
      </div>
      <div class="row">
        <button class="btn btn-sm" id="h-reset12" type="button">Reset 12 Defaults</button>
        <button class="btn btn-primary btn-sm" id="h-add" type="button">${icons.svg('plus', 14)} Add Habit</button>
      </div>
    </div>

    ${tab === 'daily' ? renderDaily() : tab === 'matrix' ? renderMatrix() : renderStats()}
  `;

  if (tab === 'stats') {
    const days = [];
    for (let i = -181; i <= 0; i++) {
      const iso = DB.shiftISO(today, i);
      const st = A.dayHabits(state, iso);
      days.push({ iso, level: st.pct === 0 ? 0 : st.pct < 35 ? 1 : st.pct < 65 ? 2 : st.pct < 95 ? 3 : 4, tip: `<strong>${iso}</strong><br>${st.done.length}/${st.scheduled.length} (${st.pct}%)` });
    }
    Charts.renderHeatmap(el.querySelector('#hab-hm'), days, { onClick: (iso) => { ui.habDate = iso; ui.habTab = 'daily'; window.URXMPViews.habits(el, ctx); } });
  }

  function openModalHabit(existing) {
    const isEdit = Boolean(existing);
    const cd = Array.isArray(existing?.scheduleDays) ? existing.scheduleDays : [1,2,3,4,5];
    openModal(isEdit ? 'Edit Habit' : 'Add Habit', `
      <form id="hf" class="stack-12">
        <div class="field"><label class="field-label">Habit Name *</label><input class="input" name="name" value="${esc(existing?.name || '')}" required /></div>
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Category</label><select class="select" name="category">${['Discipline','Health','Reading','Focus','Mind','Growth','Creator','Finance'].map((c) => `<option value="${c}" ${existing?.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="field"><label class="field-label">Target</label><input class="input" name="target" value="${esc(existing?.target || '')}" placeholder="e.g., 20 min" /></div>
        </div>
        <div class="field"><label class="field-label">Schedule</label><select class="select" name="scheduleType" id="hf-st"><option value="daily" ${(!existing || existing.scheduleType === 'daily') ? 'selected' : ''}>Daily</option><option value="weekdays" ${existing?.scheduleType === 'weekdays' ? 'selected' : ''}>Weekdays (Mon–Fri)</option><option value="weekends" ${existing?.scheduleType === 'weekends' ? 'selected' : ''}>Weekends (Sat–Sun)</option><option value="custom" ${existing?.scheduleType === 'custom' ? 'selected' : ''}>Custom Days</option></select></div>
        <div id="hf-cd" style="display:${existing?.scheduleType === 'custom' ? 'flex' : 'none'};gap:6px;flex-wrap:wrap;">${A.DOW.map((l, i) => `<label class="filter-pill" style="cursor:pointer;"><input type="checkbox" name="days" value="${i}" ${cd.includes(i) ? 'checked' : ''} style="margin-right:4px;"/>${l}</label>`).join('')}</div>
        <div class="between">${isEdit ? '<button class="btn btn-danger btn-sm" id="hf-del" type="button">Delete</button>' : '<span></span>'}<div class="row"><button class="btn btn-sm" id="hf-c" type="button">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save</button></div></div>
      </form>
    `);
    document.getElementById('hf-st').addEventListener('change', (e) => { document.getElementById('hf-cd').style.display = e.target.value === 'custom' ? 'flex' : 'none'; });
    document.getElementById('hf-c').addEventListener('click', closeModal);
    document.getElementById('hf-del')?.addEventListener('click', async () => { await DB.remove('habits', existing.id); closeModal(); toast('Habit deleted.', 'warn'); await refresh(); });
    document.getElementById('hf').addEventListener('submit', async (e) => {
      e.preventDefault(); const fd = new FormData(e.target); const st = String(fd.get('scheduleType'));
      const days = st === 'custom' ? fd.getAll('days').map(Number) : st === 'weekdays' ? [1,2,3,4,5] : st === 'weekends' ? [0,6] : [0,1,2,3,4,5,6];
      await DB.put('habits', { id: existing?.id || `h_${Date.now()}`, order: existing?.order || state.habits.length + 1, name: String(fd.get('name')).trim(), category: String(fd.get('category')), target: String(fd.get('target')).trim(), scheduleType: st, scheduleDays: days.length ? days : [0,1,2,3,4,5,6] });
      closeModal(); toast('Habit saved!'); await refresh();
    });
  }

  const re = () => window.URXMPViews.habits(el, ctx);
  el.querySelectorAll('[data-ht]').forEach((b) => b.addEventListener('click', () => { ui.habTab = b.getAttribute('data-ht'); re(); }));
  el.querySelector('#h-prev')?.addEventListener('click', () => { ui.habDate = DB.shiftISO(activeDate, -1); re(); });
  el.querySelector('#h-next')?.addEventListener('click', () => { ui.habDate = DB.shiftISO(activeDate, 1); re(); });
  el.querySelector('#h-today')?.addEventListener('click', () => { ui.habDate = today; re(); });
  el.querySelector('#h-date')?.addEventListener('change', (e) => { if (e.target.value) { ui.habDate = e.target.value; re(); } });
  el.querySelectorAll('[data-tog]').forEach((b) => b.addEventListener('click', () => ctx.toggleHabit(activeDate, b.getAttribute('data-tog'))));
  el.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => { const h = state.habits.find((x) => x.id === b.getAttribute('data-edit')); if (h) openModalHabit(h); }));
  el.querySelector('#h-add').addEventListener('click', () => openModalHabit(null));
  el.querySelector('#h-reset12').addEventListener('click', () => confirmAction('Reset to 12 Default Habits?', 'Logs stay safe; habit list resets to defaults.', async () => { await DB.clearStore('habits'); await DB.bulkPut('habits', DB.DEFAULT_HABITS.map((h) => ({ ...h }))); toast('12 default habits restored.'); await refresh(); }));
  el.querySelector('#mat-p')?.addEventListener('click', () => { if (matM === 1) { ui.matY = matY - 1; ui.matM = 12; } else { ui.matY = matY; ui.matM = matM - 1; } re(); });
  el.querySelector('#mat-n')?.addEventListener('click', () => { if (matM === 12) { ui.matY = matY + 1; ui.matM = 1; } else { ui.matY = matY; ui.matM = matM + 1; } re(); });
  el.querySelectorAll('[data-mt]').forEach((b) => b.addEventListener('click', () => { const [iso, hid] = b.getAttribute('data-mt').split('|'); ctx.toggleHabit(iso, hid); }));
};
