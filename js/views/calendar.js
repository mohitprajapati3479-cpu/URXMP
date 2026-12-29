/* URXMP — Calendar View (Every Year 2000–2100, Default 2027, Full 12 Months + India & Gujarat Holidays + Panchang) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.calendar = function (el, ctx) {
  const { state, DB, Cal, P, icons, ui, openModal, closeModal, toast, refresh } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pad2 = Cal.pad2;
  const today = DB.todayISO();

  const year = Math.max(2000, Math.min(2100, ui.calYear || 2027));
  const month = Math.max(1, Math.min(12, ui.calMonth || 1));
  const mode = ui.calMode || 'year'; // Default to full 12-month overview OR month view! Let's default to 'month' with easy "All 12 Months" tab
  const filter = ui.calFilter || 'all';
  const selectedISO = ui.calSelected || `${year}-${pad2(month)}-01`;
  const search = (ui.calSearch || '').trim().toLowerCase();

  const weekStart = state.prefs.weekStart ?? 1;
  const wdLabels = weekStart === 1 ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

  const yearMap = Cal.buildYear(year);
  const yearPersonal = state.calendarEvents.filter((e) => Number((e.date || '').slice(0, 4)) === year);
  const plannedYear = state.reels.filter((r) => Number((r.plannedDate || '').slice(0, 4)) === year);

  function itemsFor(iso) {
    const off = (Number(iso.slice(0, 4)) === year ? (yearMap.get(iso) || []) : Cal.getForDate(iso));
    const per = state.calendarEvents.filter((e) => e.date === iso).map((e) => ({
      ...e, category: 'personal', status: e.type === 'birthday' ? 'Birthday' : e.type === 'reminder' ? 'Reminder' : 'Personal Event', desc: e.notes || '', isPersonal: true
    }));
    const all = [...off, ...per];
    return filter === 'all' ? all : all.filter((x) => x.category === filter);
  }

  const allYearItems = [
    ...Cal.getYearList(year),
    ...yearPersonal.map((e) => ({ ...e, category: 'personal', status: e.type === 'birthday' ? 'Birthday' : e.type === 'reminder' ? 'Reminder' : 'Personal Event', desc: e.notes || '', isPersonal: true }))
  ].sort((a, b) => a.date.localeCompare(b.date));

  let yearOpts = '';
  for (let y = 2000; y <= 2100; y++) yearOpts += `<option value="${y}" ${y === year ? 'selected' : ''}>${y}</option>`;

  const [sy, sm, sd] = selectedISO.split('-').map(Number);
  const sp = P.getDay(sy, sm, sd);
  const selAll = [...Cal.getForDate(selectedISO), ...state.calendarEvents.filter((e) => e.date === selectedISO).map((e) => ({ ...e, category: 'personal', isPersonal: true }))];
  const selNote = state.calendarNotes[selectedISO]?.note || '';
  const selReels = state.reels.filter((r) => r.plannedDate === selectedISO);

  const inspectorHTML = `
    <div class="card inspector-sticky">
      <div class="between" style="margin-bottom:10px;">
        <div>
          <div class="mono" style="font-size:2rem;font-weight:800;line-height:1;color:var(--amber);">${sd}</div>
          <div style="font-size:0.93rem;font-weight:700;">${Cal.MONTHS[sm - 1]} ${sy}</div>
          <div class="muted" style="font-size:0.74rem;">${new Date(sy, sm - 1, sd).toLocaleDateString('en-IN', { weekday: 'long' })}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:1.7rem;line-height:1;">${sp.moonEmoji}</div>
          <span class="badge badge-amber" style="margin-top:4px;">VS ${sp.vikramSamvat}</span>
        </div>
      </div>

      <div style="padding:9px 11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);font-size:0.75rem;margin-bottom:12px;">
        <div class="between"><span>Hindu Month</span><strong>${esc(sp.monthLabel)}</strong></div>
        <div class="between"><span>Tithi</span><strong>${esc(sp.paksha)} ${esc(sp.tithiName)}</strong></div>
        <div class="between"><span>Nakshatra</span><strong>${esc(sp.nakshatra)}</strong></div>
        <div class="between"><span>Saka / Hijri*</span><strong>${sp.sakaSamvat} · ${sp.hijri.day} ${esc(sp.hijri.monthName)}</strong></div>
      </div>

      <div class="between" style="margin-bottom:6px;">
        <span class="field-label">Holidays &amp; Events (${selAll.length})</span>
        <button class="btn btn-xs btn-primary" id="cal-add-ev" type="button">${icons.svg('plus', 12)} Event</button>
      </div>
      <div class="stack-8" style="margin-bottom:12px;">
        ${selAll.length ? selAll.map((ev) => {
          const cm = Cal.CAT_META[ev.category] || Cal.CAT_META.cultural;
          return `
            <div style="padding:8px 10px;border-radius:9px;background:var(--surface-2);border:1px solid var(--border);font-size:0.75rem;">
              <div class="between" style="gap:4px;"><strong>${esc(ev.title)}</strong><span class="badge ${cm.badge}">${cm.label}</span></div>
              ${ev.provisional ? '<div style="margin-top:3px;"><span class="badge badge-amber">Provisional / Lunar</span></div>' : ''}
              ${ev.desc || ev.notes ? `<div class="text-2" style="margin-top:3px;">${esc(ev.desc || ev.notes)}</div>` : ''}
              ${ev.isPersonal ? `<div class="row" style="justify-content:flex-end;margin-top:5px;"><button class="btn btn-xs btn-danger" data-del-ev="${ev.id}" type="button">Delete</button></div>` : ''}
            </div>
          `;
        }).join('') : `<div class="muted" style="font-size:0.75rem;padding:7px 9px;background:var(--surface-2);border-radius:8px;">${sp.isPurnima ? '🌕 Purnima' : sp.isAmavasya ? '🌑 Amavasya' : sp.isEkadashi ? `🙏 ${sp.paksha} Ekadashi` : 'No major holiday listed.'}</div>`}
      </div>

      ${selReels.length ? `<div class="stack-8" style="margin-bottom:12px;"><span class="field-label">Planned Reels</span>${selReels.map((r) => `<div class="badge badge-rose" style="padding:5px 9px;">🎬 ${esc(r.title)} (${esc(r.stage)})</div>`).join('')}</div>` : ''}

      <div class="field">
        <label class="field-label">Note for ${selectedISO}</label>
        <textarea class="textarea" id="cal-note" rows="2" style="min-height:58px;" placeholder="Add a personal note...">${esc(selNote)}</textarea>
        <button class="btn btn-sm btn-indigo" id="cal-note-save" type="button">Save Note</button>
      </div>
    </div>
  `;

  function renderMonth() {
    const firstDow = new Date(year, month - 1, 1).getDay();
    const lead = weekStart === 1 ? (firstDow + 6) % 7 : firstDow;
    const dim = Cal.daysInMonth(year, month);
    const prevM = month === 1 ? 12 : month - 1, prevY = month === 1 ? year - 1 : year;
    const prevDim = Cal.daysInMonth(prevY, prevM);
    const totalCells = Math.ceil((lead + dim) / 7) * 7;

    let cells = wdLabels.map((w) => `<div class="cal-wd ${w === 'Sun' ? 'sun' : ''}">${w}</div>`).join('');
    for (let i = 0; i < totalCells; i++) {
      let cy = year, cm = month, cd, other = false;
      if (i < lead) { cd = prevDim - lead + 1 + i; cm = prevM; cy = prevY; other = true; }
      else if (i >= lead + dim) { cd = i - (lead + dim) + 1; cm = month === 12 ? 1 : month + 1; cy = month === 12 ? year + 1 : year; other = true; }
      else cd = i - lead + 1;
      const iso = `${cy}-${pad2(cm)}-${pad2(cd)}`;
      const dow = new Date(cy, cm - 1, cd).getDay();
      const items = itemsFor(iso);
      const p = P.getDay(cy, cm, cd);
      const cls = ['cal-cell', other ? 'other' : '', dow === 0 ? 'sun' : '', iso === today ? 'today' : '', iso === selectedISO ? 'selected' : '', items.some((x) => x.category === 'national' || (x.status || '').includes('Official Public')) ? 'pub' : items.some((x) => x.category === 'gujarat') ? 'guj' : ''].filter(Boolean).join(' ');
      cells += `
        <button class="${cls}" data-pick="${iso}" type="button">
          <div class="cal-cell-top"><span class="cal-d">${cd}</span><span style="font-size:0.68rem;">${p.isPurnima ? '🌕' : p.isAmavasya ? '🌑' : ''}</span></div>
          <div class="cal-tithi">${p.shortTithi} · ${p.monthLabel.slice(0,4)}</div>
          ${items.slice(0, 2).map((ev) => `<div class="cal-pill ${ev.category}">${esc(ev.title.split('/')[0].trim())}</div>`).join('')}
          ${items.length > 2 ? `<div class="cal-tithi">+${items.length - 2} more</div>` : ''}
          <div class="cal-dots">${state.calendarNotes[iso]?.note ? '<span class="dot" style="background:var(--amber)"></span>' : ''}${plannedYear.some((r) => r.plannedDate === iso) ? '<span class="dot" style="background:var(--rose)"></span>' : ''}</div>
        </button>
      `;
    }
    return `<div class="cal-layout"><div class="card" style="padding:14px;"><div class="card-header" style="margin-bottom:8px;"><div><h3 class="card-title">${Cal.MONTHS[month - 1]} ${year}</h3><p class="card-subtitle">${year === 2027 ? 'Verified DoPT + Gujarat GAD/RBI 2027' : 'Astronomical Lahiri Panchang + Computus + Hijri*'}</p></div><div class="pill-row"><span class="badge badge-rose">National</span><span class="badge badge-green">Gujarat</span><span class="badge badge-violet">Religious</span><span class="badge badge-sky">Cultural</span><span class="badge badge-indigo">Personal</span></div></div><div class="cal-grid">${cells}</div></div>${inspectorHTML}</div>`;
  }

  function renderAllYear() {
    const wdS = weekStart === 1 ? ['M','T','W','T','F','S','S'] : ['S','M','T','W','T','F','S'];
    let html = '<div class="year-12-grid">';
    for (let m = 1; m <= 12; m++) {
      const fDow = new Date(year, m - 1, 1).getDay();
      const lead = weekStart === 1 ? (fDow + 6) % 7 : fDow;
      const dim = Cal.daysInMonth(year, m);
      let cnt = 0, g = wdS.map((w) => `<div class="mini-wd">${w}</div>`).join('');
      for (let b = 0; b < lead; b++) g += '<div></div>';
      for (let d = 1; d <= dim; d++) {
        const iso = `${year}-${pad2(m)}-${pad2(d)}`;
        const items = itemsFor(iso);
        cnt += items.length;
        const dow = new Date(year, m - 1, d).getDay();
        const c = ['mini-d', dow === 0 ? 'sun' : '', iso === today ? 'today' : '', items.some((x) => x.category === 'national') ? 'nat' : items.some((x) => x.category === 'gujarat') ? 'guj' : items.some((x) => x.category === 'personal') ? 'per' : items.some((x) => (x.status||'').includes('Public')) ? 'pub' : items.length ? 'fest' : ''].filter(Boolean).join(' ');
        g += `<div class="${c}" title="${esc(items.map((x) => x.title).join(' · '))}">${d}</div>`;
      }
      html += `<div class="mini-month" data-om="${m}"><div class="between" style="margin-bottom:6px;"><strong style="font-size:0.85rem;">${Cal.MONTHS[m - 1]} ${year}</strong><span class="badge badge-amber mono">${cnt}</span></div><div class="mini-grid">${g}</div></div>`;
    }
    return html + '</div>';
  }

  function renderList() {
    const filtered = allYearItems.filter((e) => {
      if (filter !== 'all' && e.category !== filter) return false;
      if (search && !`${e.title} ${e.desc} ${e.status}`.toLowerCase().includes(search)) return false;
      return true;
    });
    return `<div class="card"><div class="card-header"><div><h3 class="card-title">${year} Holidays &amp; Festivals (${filtered.length})</h3><p class="card-subtitle">Lunar/moon-sighting dates marked Provisional</p></div><input class="input" id="cal-search" value="${esc(ui.calSearch || '')}" placeholder="Search e.g. Diwali, Uttarayan..." style="max-width:250px;" /></div><div class="stack-8">${filtered.length ? filtered.map((ev) => {
      const m = Number(ev.date.slice(5, 7)), d = Number(ev.date.slice(8, 10));
      const dw = new Date(year, m - 1, d).toLocaleDateString('en-IN', { weekday: 'short' });
      const cm = Cal.CAT_META[ev.category] || Cal.CAT_META.cultural;
      return `<div class="list-item" data-jump="${ev.date}" style="cursor:pointer;"><div class="date-box"><div class="date-box-num">${d}</div><div class="date-box-mon">${Cal.MONTHS_SHORT[m - 1]} · ${dw}</div></div><div style="flex:1;min-width:0;"><div class="row" style="gap:5px;"><strong>${esc(ev.title)}</strong><span class="badge ${cm.badge}">${cm.label}</span>${ev.provisional ? '<span class="badge badge-amber">Provisional</span>' : ''}</div><div class="text-2" style="font-size:0.75rem;">${esc(ev.desc || '')}</div></div></div>`;
    }).join('') : '<div class="empty-state">No matching holidays.</div>'}</div></div>`;
  }

  el.innerHTML = `
    <div class="toolbar">
      <div class="row">
        <button class="icon-btn" id="cal-py" type="button" title="Previous Year">${icons.svg('chevronsLeft', 15)}</button>
        <button class="icon-btn" id="cal-pm" type="button" title="Previous Month">${icons.svg('chevronLeft', 15)}</button>
        <select class="select mono" id="cal-yr" style="width:88px;font-weight:800;">${yearOpts}</select>
        <select class="select" id="cal-mo" style="width:126px;font-weight:700;">${Cal.MONTHS.map((mn, i) => `<option value="${i + 1}" ${i + 1 === month ? 'selected' : ''}>${mn}</option>`).join('')}</select>
        <button class="icon-btn" id="cal-nm" type="button" title="Next Month">${icons.svg('chevronRight', 15)}</button>
        <button class="icon-btn" id="cal-ny" type="button" title="Next Year">${icons.svg('chevronsRight', 15)}</button>
      </div>
      <div class="row">
        <button class="filter-pill ${year === 2027 ? 'active' : ''}" data-qy="2027" type="button">2027</button>
        <button class="filter-pill" id="cal-today" type="button">Today</button>
        <button class="filter-pill ${year === 2000 ? 'active' : ''}" data-qy="2000" type="button">2000</button>
        <div class="seg-tabs">
          <button class="seg-tab ${mode === 'year' ? 'active' : ''}" data-cm="year" type="button">Full Year (12M)</button>
          <button class="seg-tab ${mode === 'month' ? 'active' : ''}" data-cm="month" type="button">Month</button>
          <button class="seg-tab ${mode === 'list' ? 'active' : ''}" data-cm="list" type="button">Holidays (${allYearItems.length})</button>
        </div>
      </div>
    </div>
    <div class="pill-row" style="margin-bottom:14px;">
      ${[['all','All'],['national','National'],['gujarat','Gujarat State'],['religious','Religious'],['cultural','Cultural'],['personal','Personal']].map(([k, l]) => `<button class="filter-pill ${filter === k ? 'active' : ''}" data-cf="${k}" type="button">${l}</button>`).join('')}
    </div>
    ${mode === 'year' ? renderAllYear() : mode === 'month' ? renderMonth() : renderList()}
  `;

  const re = () => window.URXMPViews.calendar(el, ctx);
  el.querySelector('#cal-yr').addEventListener('change', (e) => { ui.calYear = Number(e.target.value); ui.calSelected = `${ui.calYear}-${pad2(month)}-01`; re(); });
  el.querySelector('#cal-mo').addEventListener('change', (e) => { ui.calMonth = Number(e.target.value); ui.calMode = 'month'; re(); });
  el.querySelector('#cal-py').addEventListener('click', () => { ui.calYear = Math.max(2000, year - 1); re(); });
  el.querySelector('#cal-ny').addEventListener('click', () => { ui.calYear = Math.min(2100, year + 1); re(); });
  el.querySelector('#cal-pm').addEventListener('click', () => { if (month === 1) { if (year > 2000) { ui.calYear = year - 1; ui.calMonth = 12; } } else ui.calMonth = month - 1; ui.calMode = 'month'; re(); });
  el.querySelector('#cal-nm').addEventListener('click', () => { if (month === 12) { if (year < 2100) { ui.calYear = year + 1; ui.calMonth = 1; } } else ui.calMonth = month + 1; ui.calMode = 'month'; re(); });
  el.querySelector('#cal-today').addEventListener('click', () => { ui.calYear = Number(today.slice(0,4)); ui.calMonth = Number(today.slice(5,7)); ui.calSelected = today; ui.calMode = 'month'; re(); });
  el.querySelectorAll('[data-qy]').forEach((b) => b.addEventListener('click', () => { ui.calYear = Number(b.getAttribute('data-qy')); ui.calMonth = 1; ui.calSelected = `${ui.calYear}-01-01`; re(); }));
  el.querySelectorAll('[data-cm]').forEach((b) => b.addEventListener('click', () => { ui.calMode = b.getAttribute('data-cm'); re(); }));
  el.querySelectorAll('[data-cf]').forEach((b) => b.addEventListener('click', () => { ui.calFilter = b.getAttribute('data-cf'); re(); }));
  el.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => { const iso = b.getAttribute('data-pick'); ui.calSelected = iso; ui.calYear = Number(iso.slice(0,4)); ui.calMonth = Number(iso.slice(5,7)); re(); }));
  el.querySelectorAll('[data-om]').forEach((b) => b.addEventListener('click', () => { ui.calMonth = Number(b.getAttribute('data-om')); ui.calMode = 'month'; re(); }));
  el.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => { const iso = b.getAttribute('data-jump'); ui.calSelected = iso; ui.calYear = Number(iso.slice(0,4)); ui.calMonth = Number(iso.slice(5,7)); ui.calMode = 'month'; re(); }));
  const si = el.querySelector('#cal-search');
  if (si) si.addEventListener('input', (e) => { ui.calSearch = e.target.value; const pos = e.target.selectionStart; re(); const nx = el.querySelector('#cal-search'); if (nx) { nx.focus(); nx.setSelectionRange(pos, pos); } });

  el.querySelector('#cal-note-save')?.addEventListener('click', async () => {
    const note = el.querySelector('#cal-note').value.trim();
    if (note) await DB.put('calendarNotes', { id: selectedISO, note, updatedAt: new Date().toISOString() });
    else await DB.remove('calendarNotes', selectedISO);
    toast(`Note saved for ${selectedISO}.`);
    await refresh();
  });
  el.querySelectorAll('[data-del-ev]').forEach((b) => b.addEventListener('click', async () => {
    await DB.remove('calendarEvents', b.getAttribute('data-del-ev'));
    toast('Event deleted.', 'warn');
    await refresh();
  }));
  el.querySelector('#cal-add-ev')?.addEventListener('click', () => {
    openModal('Add Personal Event / Reminder', `
      <form id="cev-form" class="stack-12">
        <div class="field"><label class="field-label">Title *</label><input class="input" name="title" required placeholder="e.g., Birthday / Exam / Goal Check-in" /></div>
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Date</label><input class="input mono" type="date" name="date" min="2000-01-01" max="2100-12-31" value="${selectedISO}" required /></div>
          <div class="field"><label class="field-label">Type</label><select class="select" name="type"><option value="event">Personal Event</option><option value="birthday">Birthday Reminder</option><option value="reminder">Custom Reminder</option></select></div>
        </div>
        <div class="field"><label class="field-label">Notes</label><textarea class="textarea" name="notes" rows="2"></textarea></div>
        <div class="row" style="justify-content:flex-end;"><button class="btn btn-sm" id="cev-c" type="button">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save Event</button></div>
      </form>
    `);
    document.getElementById('cev-c').addEventListener('click', closeModal);
    document.getElementById('cev-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const date = String(fd.get('date'));
      await DB.put('calendarEvents', { id: `ev_${Date.now()}`, title: String(fd.get('title')).trim(), date, type: String(fd.get('type')), notes: String(fd.get('notes')).trim() });
      ui.calSelected = date; ui.calYear = Number(date.slice(0,4)); ui.calMonth = Number(date.slice(5,7));
      closeModal(); toast('Event saved!'); await refresh();
    });
  });
};
