/* URXMP — Reel Ideas Folder (28 Script-Wise Ready-to-Shoot Ideas from ALL 20 Real Books) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.ideas = function (el, ctx) {
  const { DB, icons, ui, openModal, closeModal, toast, refresh, navigate } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const ideas = window.URXMPReelIdeas || [];

  const catFilter = ui.ideaCat || 'All';
  const bookFilter = ui.ideaBook || 'All';
  const search = (ui.ideaSearch || '').trim().toLowerCase();

  const cats = ['All', ...new Set(ideas.map((x) => x.category).filter(Boolean))];
  const booksList = [...new Set(ideas.map((x) => x.bookTitle))];

  const filtered = ideas.filter((x) => {
    if (catFilter !== 'All' && x.category !== catFilter) return false;
    if (bookFilter !== 'All' && x.bookTitle !== bookFilter) return false;
    if (search) {
      const hay = `${x.title} ${x.bookTitle} ${x.chapterTitle} ${x.hook} ${x.category} ${x.lang}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  // Featured ready-to-shoot script (default: 48 Laws Law 1, or cycled by user!)
  const featIdx = (ui.ideaFeatIdx ?? ideas.findIndex((i) => i.bookTitle.includes('48 Laws'))) % Math.max(1, ideas.length);
  const feat = ideas[featIdx >= 0 ? featIdx : 0];

  const sendIdeaToReels = async (idea) => {
    await DB.put('reels', {
      id: `r_${Date.now()}`,
      title: idea.title,
      stage: 'Script Writing',
      topic: idea.category,
      reference: `${idea.bookTitle} — ${idea.chapterTitle} (${idea.pages})`,
      hook: idea.hook,
      script: idea.fullScript,
      caption: idea.caption,
      hashtags: idea.hashtags,
      cta: idea.cta,
      plannedDate: '',
      actualDate: '',
      checks: { hook2s: true, noIntro: true },
      views: '', likes: '', shares: '', saves: '',
      nextChange: ''
    });
    toast(`Sent "${idea.title}" to Reels → Script Writing!`);
    ui.reelTab = 'board';
    await refresh();
    navigate('reels');
  };

  const downloadIdeaMD = (idea) => {
    const md = [
      `# ${idea.title}`,
      `**Book:** ${idea.bookTitle} (${idea.author || ''})`,
      `**Chapter:** ${idea.chapterTitle} (${idea.pages}) | **Duration:** ${idea.duration}`,
      '',
      `## On-Screen Hook Text`,
      `\`${idea.hookOnScreen}\``,
      '',
      '## Beat-by-Beat Script',
      ...idea.beats.map((b) => `- **${b.time} — ${b.beat}**\n  - *Say:* ${b.spoken}\n  - *Visual:* ${b.visual}`),
      '',
      '## Key Points',
      ...idea.keyPoints.map((k) => `- ${k}`),
      '',
      '## Caption & Hashtags',
      '```text',
      idea.caption,
      '```'
    ].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    a.download = `${idea.id.toLowerCase()}-reel-script.md`;
    a.click();
    toast('Script exported as Markdown!');
  };

  el.innerHTML = `
    <div class="grid-4" style="margin-bottom:16px;">
      <div class="kpi-card"><span class="kpi-label">Total Script-Wise Ideas</span><span class="kpi-value" style="color:var(--rose);">${ideas.length}</span><span class="kpi-meta">Ready-to-shoot Hinglish scripts</span></div>
      <div class="kpi-card"><span class="kpi-label">Books Covered</span><span class="kpi-value" style="color:var(--sky);">${booksList.length}</span><span class="kpi-meta">All books from MP Bookshelf</span></div>
      <div class="kpi-card"><span class="kpi-label">Scripts Folder</span><span class="kpi-value" style="color:var(--amber);font-size:1.12rem;"><a href="https://github.com/mohitprajapati3479-cpu/URXMP/tree/main/reel-ideas" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;">reel-ideas/ ↗</a></span><span class="kpi-meta">20 book .md files + README</span></div>
      <div class="kpi-card"><span class="kpi-label">Script Structure</span><span class="kpi-value" style="color:var(--green);font-size:1.18rem;">5-Beat Flow</span><span class="kpi-meta">Hook → Setup → Rule → Step → CTA</span></div>
    </div>

    ${feat ? `
      <div class="card" style="margin-bottom:18px;background:radial-gradient(540px 220px at 92% 0%,rgba(251,113,133,0.14),transparent 65%),var(--surface);border-color:rgba(251,113,133,0.3);">
        <div class="card-header">
          <div>
            <div class="row" style="gap:6px;margin-bottom:4px;">
              <span class="badge badge-rose">Featured Ready-to-Shoot Script</span>
              <span class="badge badge-amber mono">${feat.id} · ${feat.duration}</span>
              <span class="badge badge-sky">${esc(feat.category)}</span>
            </div>
            <h3 class="card-title" style="font-size:1.08rem;">${esc(feat.title)}</h3>
            <p class="card-subtitle">${esc(feat.bookTitle)} · ${esc(feat.chapterTitle)} (${esc(feat.pages)})</p>
          </div>
          <div class="row">
            <button class="btn btn-xs" id="feat-next" type="button">Next Idea →</button>
            <button class="btn btn-xs" id="feat-copy" type="button">Copy Script</button>
            <button class="btn btn-xs btn-rose" id="feat-send" type="button">Send to Reels Board</button>
          </div>
        </div>
        <div class="grid-3" style="gap:9px;">
          ${feat.beats.map((b) => `
            <div style="padding:10px 11px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border);font-size:0.76rem;">
              <div class="between" style="margin-bottom:4px;"><strong style="color:var(--amber);">${esc(b.beat)}</strong><span class="badge badge-muted mono">${esc(b.time)}</span></div>
              <div style="font-weight:600;margin-bottom:4px;line-height:1.45;">${esc(b.spoken)}</div>
              <div class="muted" style="font-size:0.7rem;">Visual: ${esc(b.visual)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="toolbar">
      <div class="row">
        <select class="select" id="ri-book" style="max-width:250px;">
          <option value="All">All 20 Books</option>
          ${booksList.map((bt) => `<option value="${esc(bt)}" ${bookFilter === bt ? 'selected' : ''}>${esc(bt)}</option>`).join('')}
        </select>
        <input class="input" id="ri-search" value="${esc(ui.ideaSearch || '')}" placeholder="Search hook, book, chapter..." style="width:220px;" />
      </div>
      <div class="muted mono" style="font-size:0.76rem;">Showing ${filtered.length}/${ideas.length} scripts</div>
    </div>

    <div class="pill-row" style="margin-bottom:14px;">
      ${cats.map((c) => `<button class="filter-pill ${catFilter === c ? 'active' : ''}" data-ic="${esc(c)}" type="button">${esc(c)} (${c === 'All' ? ideas.length : ideas.filter((i) => i.category === c).length})</button>`).join('')}
    </div>

    <div class="grid-3">
      ${filtered.map((it) => `
        <div class="book-card" data-open-idea="${it.id}">
          <div class="between" style="gap:5px;">
            <span class="badge badge-rose">${esc(it.id)} · ${esc(it.category)}</span>
            <span class="badge badge-muted mono">${esc(it.pages)}</span>
          </div>
          <h3 style="font-size:0.9rem;font-weight:800;line-height:1.3;">${esc(it.title)}</h3>
          <div class="muted" style="font-size:0.72rem;">${esc(it.bookTitle)} · ${esc(it.lang)}</div>
          <div style="font-size:0.77rem;padding:8px 9px;border-radius:8px;background:var(--surface);border:1px solid var(--border);color:var(--text);">
            <strong style="color:var(--amber);">0–3s Hook:</strong> "${esc(it.hook)}"
          </div>
          <div class="between" style="margin-top:auto;padding-top:4px;">
            <span class="mono muted" style="font-size:0.7rem;">${esc(it.duration)} · 5 beats</span>
            <span class="badge badge-green">Open Script →</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  function openIdeaModal(it) {
    openModal(`${it.id} — ${it.title}`, `
      <div class="stack-12">
        <div class="between">
          <div class="row" style="gap:5px;">
            <span class="badge badge-rose">${esc(it.category)}</span>
            <span class="badge badge-sky">${esc(it.lang)}</span>
            <span class="badge badge-muted mono">${esc(it.duration)}</span>
            <span class="badge badge-amber mono">${esc(it.pages)}</span>
          </div>
          <div class="row" style="gap:5px;">
            <button class="btn btn-xs" id="im-copy" type="button">Copy Script</button>
            <button class="btn btn-xs" id="im-md" type="button">Export .md</button>
            <a class="btn btn-xs" href="${esc(it.pdfUrl)}" target="_blank" rel="noopener">Open PDF ↗</a>
            <button class="btn btn-xs btn-rose" id="im-send" type="button">Send to Reels Board</button>
          </div>
        </div>
        <div class="muted" style="font-size:0.8rem;"><strong>Book:</strong> ${esc(it.bookTitle)} (${esc(it.author)}) · <strong>Chapter:</strong> ${esc(it.chapterTitle)}</div>
        <div class="stack-8">
          ${it.beats.map((b) => `
            <div class="chapter-item">
              <div class="between"><strong style="color:var(--amber);font-size:0.82rem;">${esc(b.beat)}</strong><span class="badge badge-muted mono">${esc(b.time)}</span></div>
              <div style="font-size:0.83rem;font-weight:600;line-height:1.5;">${esc(b.spoken)}</div>
              <div class="muted" style="font-size:0.74rem;"><strong>Visual:</strong> ${esc(b.visual)}</div>
            </div>
          `).join('')}
        </div>
        <div class="journal-section-box">
          <div class="journal-sec-title" style="color:var(--sky);">Ready Caption &amp; Hashtags</div>
          <pre style="margin:0;white-space:pre-wrap;font-family:var(--font-sans);font-size:0.78rem;color:var(--text-2);">${esc(it.caption)}</pre>
        </div>
      </div>
    `);
    const copyText = (txt, msg) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt).then(() => toast(msg)).catch(() => toast('Copy blocked — select text manually.', 'warn'));
      } else {
        toast('Clipboard unavailable in this browser.', 'warn');
      }
    };
    document.getElementById('im-copy').addEventListener('click', () => copyText(it.fullScript + '\n\n' + it.caption, 'Full script + caption copied!'));
    document.getElementById('im-md').addEventListener('click', () => downloadIdeaMD(it));
    document.getElementById('im-send').addEventListener('click', async () => { closeModal(); await sendIdeaToReels(it); });
  }

  const re = () => window.URXMPViews.ideas(el, ctx);
  el.querySelector('#feat-next')?.addEventListener('click', () => { ui.ideaFeatIdx = (featIdx + 1) % ideas.length; re(); });
  el.querySelector('#feat-copy')?.addEventListener('click', () => {
    const txt = feat.fullScript + '\n\n' + feat.caption;
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(() => toast('Featured script copied!')).catch(() => toast('Copy blocked — select text manually.', 'warn'));
    else toast('Clipboard unavailable in this browser.', 'warn');
  });
  el.querySelector('#feat-send')?.addEventListener('click', () => sendIdeaToReels(feat));
  el.querySelectorAll('[data-ic]').forEach((b) => b.addEventListener('click', () => { ui.ideaCat = b.getAttribute('data-ic'); re(); }));
  el.querySelector('#ri-book').addEventListener('change', (e) => { ui.ideaBook = e.target.value; re(); });
  el.querySelector('#ri-search').addEventListener('input', (e) => { ui.ideaSearch = e.target.value; const pos = e.target.selectionStart; re(); const nx = el.querySelector('#ri-search'); if (nx) { nx.focus(); nx.setSelectionRange(pos, pos); } });
  el.querySelectorAll('[data-open-idea]').forEach((c) => c.addEventListener('click', () => {
    const it = ideas.find((x) => x.id === c.getAttribute('data-open-idea'));
    if (it) openIdeaModal(it);
  }));
};
