/* URXMP — Clean Reels Studio
   Focused on planning, perfecting before posting (10-point checklist),
   and simple post notes so you always know what to tweak next. */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.reels = function (el, ctx) {
  const { state, DB, A, icons, ui, openModal, closeModal, toast, refresh } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tab = ui.reelTab || 'board'; // board | table | guide
  const stageFilter = ui.reelStage || 'All';

  const filtered = state.reels.filter((r) => stageFilter === 'All' || r.stage === stageFilter);

  const stageBadge = (st) => st === 'Published' ? 'badge-green' : st === 'Ready to Publish' ? 'badge-amber' : st === 'Editing' || st === 'Recording' ? 'badge-rose' : st === 'Script Writing' || st === 'Research' ? 'badge-indigo' : 'badge-muted';

  function renderBoard() {
    return `
      <div class="kanban-scroll"><div class="kanban-board">
        ${A.REEL_STAGES.map((st) => {
          const items = filtered.filter((r) => r.stage === st);
          return `
            <div class="kanban-col">
              <div class="kanban-head"><span>${st}</span><span class="badge ${stageBadge(st)} mono">${items.length}</span></div>
              ${items.length ? items.map((r) => {
                const rp = A.reelReadyPct(r);
                return `
                  <div class="kanban-card" data-open-reel="${r.id}">
                    <div class="between" style="gap:4px;"><span class="badge badge-muted">${esc(r.topic || 'Concept')}</span>${r.isSample ? '<span class="badge badge-amber">SAMPLE</span>' : ''}</div>
                    <strong style="font-size:0.83rem;line-height:1.3;">${esc(r.title)}</strong>
                    ${r.reference ? `<div class="muted" style="font-size:0.71rem;">${esc(r.reference)}</div>` : ''}
                    <div style="margin-top:3px;">
                      <div class="between" style="font-size:0.67rem;margin-bottom:2px;"><span class="muted">Ready Check</span><strong class="mono" style="color:${rp.pct === 100 ? 'var(--green)' : 'var(--amber)'}">${rp.done}/${rp.total} (${rp.pct}%)</strong></div>
                      <div class="progress-track" style="height:5px;"><div class="progress-fill" style="width:${rp.pct}%;background:${rp.pct === 100 ? 'var(--green)' : 'var(--amber)'};"></div></div>
                    </div>
                    ${r.plannedDate ? `<div class="mono" style="font-size:0.67rem;color:var(--sky);">Plan: ${esc(r.plannedDate)}</div>` : ''}
                  </div>
                `;
              }).join('') : '<div class="muted" style="font-size:0.72rem;text-align:center;padding:16px 4px;">Empty</div>'}
            </div>
          `;
        }).join('')}
      </div></div>
    `;
  }

  function renderTable() {
    return `
      <div class="card"><div class="data-table-wrap"><table class="data-table">
        <thead><tr><th>Title</th><th>Book / Law</th><th>Stage</th><th>Perfection</th><th>Planned</th><th>Views</th><th>Next Change</th><th></th></tr></thead>
        <tbody>
          ${filtered.length ? filtered.map((r) => {
            const rp = A.reelReadyPct(r);
            return `<tr>
              <td><strong>${esc(r.title)}</strong> ${r.isSample ? '<span class="badge badge-amber">SAMPLE</span>' : ''}</td>
              <td class="text-2">${esc(r.reference || '—')}</td>
              <td><span class="badge ${stageBadge(r.stage)}">${esc(r.stage)}</span></td>
              <td class="mono">${rp.done}/${rp.total} (${rp.pct}%)</td>
              <td class="mono">${esc(r.plannedDate || '—')}</td>
              <td class="mono">${r.views ? Number(r.views).toLocaleString() : '—'}</td>
              <td class="text-2" style="max-width:180px;">${esc(r.nextChange || '—')}</td>
              <td><button class="btn btn-xs" data-open-reel="${r.id}" type="button">Open</button></td>
            </tr>`;
          }).join('') : '<tr><td colspan="8"><div class="empty-state"><strong>No Reels yet</strong>Click "New Reel" to plan your first Reel cleanly.</div></td></tr>'}
        </tbody>
      </table></div></div>
    `;
  }

  function renderGuide() {
    return `
      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <div class="card-header"><div><h3 class="card-title">Ready Hook Templates (Books &amp; Laws)</h3><p class="card-subtitle">Click "Use Hook" to create a Reel instantly</p></div></div>
          <div class="stack-8">
            ${A.HOOK_BANK.map((h) => `
              <div class="list-item" style="flex-direction:column;align-items:stretch;gap:6px;">
                <div class="between"><span class="badge badge-rose">${h.tag}</span><button class="btn btn-xs btn-primary" data-use-hook="${esc(h.text)}" data-use-tag="${h.tag}" type="button">Use Hook</button></div>
                <div style="font-size:0.83rem;font-weight:600;">"${esc(h.text)}"</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="stack-16">
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Simple 3-Step Reel Script Formula</h3>
            <div class="stack-8" style="font-size:0.81rem;">
              <div class="list-item"><span class="badge badge-amber">0–3s</span><span><strong>Hook:</strong> Start with the conflict, number, or surprising law. No greeting.</span></div>
              <div class="list-item"><span class="badge badge-indigo">3–25s</span><span><strong>Value:</strong> Give 1 clear example from the book/law with visual cuts every ~2 seconds.</span></div>
              <div class="list-item"><span class="badge badge-green">Last 3s</span><span><strong>CTA / Loop:</strong> "Save this rule for next time" and end cleanly into your hook.</span></div>
            </div>
          </div>
          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">Best Posting Times (India IST)</h3>
            <div class="stack-8">
              ${A.IST_WINDOWS.map((w) => `<div class="list-item"><div style="flex:1"><strong>${w.slot}</strong><div class="muted" style="font-size:0.74rem;">${w.note}</div></div><span class="badge badge-amber mono">${w.time}</span></div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="toolbar">
      <div class="seg-tabs">
        <button class="seg-tab ${tab === 'board' ? 'active' : ''}" data-rt="board" type="button">7-Stage Board</button>
        <button class="seg-tab ${tab === 'table' ? 'active' : ''}" data-rt="table" type="button">List View</button>
        <button class="seg-tab ${tab === 'guide' ? 'active' : ''}" data-rt="guide" type="button">Hooks &amp; Posting Guide</button>
      </div>
      <button class="btn btn-primary btn-sm" id="reel-add" type="button">${icons.svg('plus', 14)} New Reel</button>
    </div>

    ${tab !== 'guide' ? `<div class="pill-row" style="margin-bottom:14px;">${['All',...A.REEL_STAGES].map((s) => `<button class="filter-pill ${stageFilter === s ? 'active' : ''}" data-rs="${s}" type="button">${s} (${s === 'All' ? state.reels.length : state.reels.filter((r) => r.stage === s).length})</button>`).join('')}</div>` : ''}

    ${tab === 'board' ? renderBoard() : tab === 'table' ? renderTable() : renderGuide()}
  `;

  function openReelModal(existing, prefillHook = '') {
    const isEdit = Boolean(existing);
    const ch = existing?.checks || {};
    openModal(isEdit ? 'Edit Reel & Perfection Checklist' : 'New Reel', `
      <form id="rf" class="stack-12">
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Reel Title *</label><input class="input" name="title" value="${esc(existing?.title || '')}" placeholder="e.g., 2-Minute Rule Explained" required /></div>
          <div class="field"><label class="field-label">Stage</label><select class="select" name="stage">${A.REEL_STAGES.map((s) => `<option value="${s}" ${(existing?.stage || 'Content Ideas') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        </div>
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Topic</label><input class="input" name="topic" value="${esc(existing?.topic || '')}" placeholder="Habits, Psychology, Law..." /></div>
          <div class="field"><label class="field-label">Book / Law Reference</label><input class="input" name="reference" value="${esc(existing?.reference || '')}" placeholder="e.g., Atomic Habits" /></div>
        </div>
        <div class="field"><label class="field-label">Opening Hook (First 2–3s)</label><textarea class="textarea" name="hook" rows="2" style="min-height:54px;">${esc(existing?.hook || prefillHook)}</textarea></div>
        <div class="field"><label class="field-label">Script</label><textarea class="textarea" name="script" rows="3">${esc(existing?.script || '')}</textarea></div>
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Caption</label><input class="input" name="caption" value="${esc(existing?.caption || '')}" /></div>
          <div class="field"><label class="field-label">Hashtags (3–5 niche)</label><input class="input" name="hashtags" value="${esc(existing?.hashtags || '')}" placeholder="#books #laws #habits" /></div>
        </div>
        <div class="grid-3" style="gap:10px;">
          <div class="field"><label class="field-label">CTA</label><input class="input" name="cta" value="${esc(existing?.cta || '')}" placeholder="Save this Reel" /></div>
          <div class="field"><label class="field-label">Planned Date</label><input class="input mono" type="date" name="plannedDate" value="${esc(existing?.plannedDate || '')}" /></div>
          <div class="field"><label class="field-label">Posted Date</label><input class="input mono" type="date" name="actualDate" value="${esc(existing?.actualDate || '')}" /></div>
        </div>

        <div class="journal-section-box">
          <div class="journal-sec-title" style="color:var(--green);">Pre-Post Perfection Checklist (10 Checks)</div>
          <div class="grid-2" style="gap:6px;">
            ${A.REEL_CHECKLIST.map((c) => `<label class="check-item ${ch[c.id] ? 'done' : ''}"><input type="checkbox" name="chk_${c.id}" ${ch[c.id] ? 'checked' : ''}/><span>${c.label}</span></label>`).join('')}
          </div>
        </div>

        <div class="journal-section-box">
          <div class="journal-sec-title" style="color:var(--sky);">After Posting (Simple Optional Notes)</div>
          <div class="grid-4" style="gap:8px;">
            <div class="field"><label class="field-label">Views</label><input class="input mono" type="number" name="views" value="${esc(existing?.views || '')}" /></div>
            <div class="field"><label class="field-label">Likes</label><input class="input mono" type="number" name="likes" value="${esc(existing?.likes || '')}" /></div>
            <div class="field"><label class="field-label">Shares</label><input class="input mono" type="number" name="shares" value="${esc(existing?.shares || '')}" /></div>
            <div class="field"><label class="field-label">Saves</label><input class="input mono" type="number" name="saves" value="${esc(existing?.saves || '')}" /></div>
          </div>
          <div class="field"><label class="field-label">What to Change / Improve Next Time</label><input class="input" name="nextChange" value="${esc(existing?.nextChange || '')}" placeholder="e.g., Faster hook cut, bigger subtitle font" /></div>
        </div>

        <div class="between">
          ${isEdit ? '<button class="btn btn-danger btn-sm" id="rf-del" type="button">Delete</button>' : '<span></span>'}
          <div class="row"><button class="btn btn-sm" id="rf-c" type="button">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save Reel</button></div>
        </div>
      </form>
    `);
    document.getElementById('rf-c').addEventListener('click', closeModal);
    document.getElementById('rf-del')?.addEventListener('click', async () => { await DB.remove('reels', existing.id); closeModal(); toast('Reel deleted.', 'warn'); await refresh(); });
    document.getElementById('rf').addEventListener('submit', async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      const checks = {}; A.REEL_CHECKLIST.forEach((c) => { checks[c.id] = Boolean(fd.get(`chk_${c.id}`)); });
      await DB.put('reels', {
        id: existing?.id || `r_${Date.now()}`,
        title: String(fd.get('title')).trim(),
        stage: String(fd.get('stage')),
        topic: String(fd.get('topic')).trim(),
        reference: String(fd.get('reference')).trim(),
        hook: String(fd.get('hook')).trim(),
        script: String(fd.get('script')).trim(),
        caption: String(fd.get('caption')).trim(),
        hashtags: String(fd.get('hashtags')).trim(),
        cta: String(fd.get('cta')).trim(),
        plannedDate: String(fd.get('plannedDate')),
        actualDate: String(fd.get('actualDate')),
        views: String(fd.get('views')),
        likes: String(fd.get('likes')),
        shares: String(fd.get('shares')),
        saves: String(fd.get('saves')),
        nextChange: String(fd.get('nextChange')).trim(),
        checks,
        isSample: existing?.isSample || false
      });
      closeModal(); toast('Reel saved!'); await refresh();
    });
  }

  el.querySelectorAll('[data-rt]').forEach((b) => b.addEventListener('click', () => { ui.reelTab = b.getAttribute('data-rt'); window.URXMPViews.reels(el, ctx); }));
  el.querySelectorAll('[data-rs]').forEach((b) => b.addEventListener('click', () => { ui.reelStage = b.getAttribute('data-rs'); window.URXMPViews.reels(el, ctx); }));
  el.querySelector('#reel-add').addEventListener('click', () => openReelModal(null));
  el.querySelectorAll('[data-open-reel]').forEach((c) => c.addEventListener('click', () => { const f = state.reels.find((x) => x.id === c.getAttribute('data-open-reel')); if (f) openReelModal(f); }));
  el.querySelectorAll('[data-use-hook]').forEach((b) => b.addEventListener('click', () => openReelModal(null, b.getAttribute('data-use-hook'))));
};
