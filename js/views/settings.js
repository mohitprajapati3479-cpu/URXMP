/* URXMP — Settings, Dual-Persistence Status, Backup & Sample Data Controls */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.settings = function (el, ctx) {
  const { state, DB, icons, confirmAction, toast, applyTheme, refresh } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  el.innerHTML = `
    <div class="grid-2" style="align-items:start;">
      <div class="stack-16">
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">${icons.svg('settings')} Preferences</h3></div></div>
          <form id="st-f" class="stack-12">
            <div class="field"><label class="field-label">Your Name</label><input class="input" name="userName" value="${esc(state.prefs.userName || 'Friend')}" /></div>
            <div class="grid-3" style="gap:10px;">
              <div class="field"><label class="field-label">Theme</label><select class="select" name="theme"><option value="dark" ${state.prefs.theme === 'dark' ? 'selected' : ''}>Dark</option><option value="light" ${state.prefs.theme === 'light' ? 'selected' : ''}>Light</option></select></div>
              <div class="field"><label class="field-label">Week Start</label><select class="select" name="weekStart"><option value="1" ${state.prefs.weekStart === 1 ? 'selected' : ''}>Monday</option><option value="0" ${state.prefs.weekStart === 0 ? 'selected' : ''}>Sunday</option></select></div>
              <div class="field"><label class="field-label">Book Goal / Yr</label><input class="input mono" type="number" min="1" max="200" name="yearlyBookGoal" value="${state.prefs.yearlyBookGoal || 12}" /></div>
            </div>
            <div><button class="btn btn-primary btn-sm" type="submit">Save Preferences</button></div>
          </form>
        </div>

        <div class="card">
          <div class="card-header"><div><h3 class="card-title">${icons.svg('database')} Data Durability &amp; Auto-Save</h3></div></div>
          <div class="stack-8" style="font-size:0.8rem;color:var(--text-2);line-height:1.55;">
            <div><strong>Active Engine:</strong> <span class="badge badge-green">${esc(state.storageLabel)}</span></div>
            <div>Har change turant <strong>IndexedDB (<code>URXMP_DB</code>)</strong> aur ek automatic <strong><code>localStorage</code> mirror snapshot</strong> dono mein save hota hai — app band karke kal kholne par aapka data safe rehta hai.</div>
            ${state.lastMirror ? `<div class="muted mono" style="font-size:0.72rem;">Last backup mirror sync: ${new Date(state.lastMirror).toLocaleString('en-IN')}</div>` : ''}
          </div>
        </div>
      </div>

      <div class="stack-16">
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Saved Record Counts</h3></div></div>
          <div class="grid-2" style="gap:8px;font-size:0.8rem;">
            <div class="list-item"><span style="flex:1">Habits</span><strong class="mono">${state.habits.length}</strong></div>
            <div class="list-item"><span style="flex:1">Habit Days Logged</span><strong class="mono">${Object.keys(state.habitLogs).length}</strong></div>
            <div class="list-item"><span style="flex:1">Journal Entries</span><strong class="mono">${Object.keys(state.journal).length}</strong></div>
            <div class="list-item"><span style="flex:1">Note Folders</span><strong class="mono">${(state.noteFolders || []).length}</strong></div>
            <div class="list-item"><span style="flex:1">Workspace Pages</span><strong class="mono">${(state.notes || []).length}</strong></div>
            <div class="list-item"><span style="flex:1">Personal Events</span><strong class="mono">${state.calendarEvents.length}</strong></div>
            <div class="list-item"><span style="flex:1">Reels</span><strong class="mono">${state.reels.length}</strong></div>
            <div class="list-item"><span style="flex:1">Book Summaries</span><strong class="mono">${state.books.length}</strong></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div><h3 class="card-title">${icons.svg('download')} Full Backup &amp; Restore</h3></div></div>
          <div class="row">
            <button class="btn btn-sm" id="st-exp" type="button">${icons.svg('download', 14)} Export JSON Backup</button>
            <label class="btn btn-sm" style="cursor:pointer;">${icons.svg('upload', 14)} Import JSON Backup<input type="file" id="st-imp" accept=".json" hidden /></label>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Optional Sample Data</h3><p class="card-subtitle">Clearly tagged <code>[SAMPLE]</code> — never auto-loaded</p></div></div>
          <div class="row">
            <button class="btn btn-sm" id="st-smp-load" type="button">Load Sample Data</button>
            ${state.hasSample ? '<button class="btn btn-sm" id="st-smp-rm" type="button">Remove Sample Data</button>' : ''}
          </div>
        </div>

        <div class="card" style="border-color:rgba(239,68,68,0.28);">
          <div class="card-header"><div><h3 class="card-title" style="color:var(--red)">Reset Options</h3></div></div>
          <button class="btn btn-danger btn-sm" id="st-reset" type="button">Factory Reset All Data</button>
        </div>
      </div>
    </div>
  `;

  el.querySelector('#st-f').addEventListener('submit', async (e) => {
    e.preventDefault(); const fd = new FormData(e.target);
    const prefs = { id: 'main', userName: String(fd.get('userName')).trim() || 'Friend', theme: String(fd.get('theme')), weekStart: Number(fd.get('weekStart')), yearlyBookGoal: Math.max(1, Number(fd.get('yearlyBookGoal')) || 12) };
    await DB.put('preferences', prefs); applyTheme(prefs.theme); toast('Preferences saved!'); await refresh();
  });
  el.querySelector('#st-exp').addEventListener('click', async () => {
    const json = await DB.exportJSON();
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = `urxmp-backup-${DB.todayISO()}.json`; a.click(); toast('Backup downloaded!');
  });
  el.querySelector('#st-imp').addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader(); r.onload = async () => { try { await DB.importJSON(String(r.result)); toast('Backup restored!'); await refresh(); } catch (err) { toast(err.message, 'error'); } }; r.readAsText(f);
  });
  el.querySelector('#st-smp-load').addEventListener('click', async () => { await DB.loadSampleData(); toast('Tagged [SAMPLE] data loaded.', 'warn'); await refresh(); });
  el.querySelector('#st-smp-rm')?.addEventListener('click', async () => { await DB.removeSampleData(); toast('Sample data removed!'); await refresh(); });
  el.querySelector('#st-reset').addEventListener('click', () => confirmAction('Reset URXMP?', 'Deletes all saved logs, journals, events, reels, and book summaries. Default 12 habits stay.', async () => { await DB.resetAll(); toast('URXMP reset to clean start.', 'warn'); await refresh(); }));
};
