/* URXMP — Book Summaries Folder (GitHub Library: 20 Real Books EN/HI/GU + Chapter Search + Live 3D Bookshelf + Personal Notes) */
window.URXMPViews = window.URXMPViews || {};

window.URXMPViews.books = function (el, ctx) {
  const { state, DB, Charts, icons, ui, openModal, closeModal, toast, refresh, navigate } = ctx;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const shelf = window.URXMPBookshelf || { baseUrl: '', repoUrl: '', readerUrl: '', shelfUrl: '', books: [] };
  const ghBooks = shelf.books || [];
  const totalChapters = ghBooks.reduce((s, b) => s + (b.chapters?.length || 0), 0);

  const tab = ui.bookTab || 'library'; // library | search | shelf3d | notes
  const langFilter = ui.bookLang || 'All';
  const search = (ui.bookSearch || '').trim().toLowerCase();
  const embedMode = ui.bookEmbedMode || '3d'; // 3d | reader
  const yearFilter = ui.bookYear || 'All';

  const encodeRelPath = (rel) => String(rel || '').split('/').map((seg) => encodeURIComponent(seg)).join('/');
  const absUrl = (rel) => rel ? shelf.baseUrl + encodeRelPath(rel) : '';

  const langs = ['All', ...new Set(ghBooks.map((b) => b.lang).filter(Boolean))];
  const filteredGH = ghBooks.filter((b) => {
    if (langFilter !== 'All' && b.lang !== langFilter) return false;
    if (search) {
      const hay = `${b.title} ${b.author} ${b.overview} ${(b.chapters || []).map((c) => c.title).join(' ')}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  // Search across all 300+ chapters (offline instant Book Finder!)
  function findChapters(query, limit = 18) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    const numMatch = q.match(/(?:law|rule|chapter|ch|अध्याय)\s*(\d+)/i);
    const targetNum = numMatch ? Number(numMatch[1]) : null;
    const stop = new Set(['the','and','for','with','from','what','how','why','about','book','chapter','mein','kya','hai']);
    const terms = q.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length >= 2 && !stop.has(w));
    const hits = [];
    ghBooks.forEach((b) => {
      const bt = (b.title || '').toLowerCase();
      const bBoost = terms.reduce((a, t) => a + (bt.includes(t) ? 4 : 0), 0);
      (b.chapters || []).forEach((ch, idx) => {
        const hay = `${ch.title} ${ch.summary} ${(ch.points || []).join(' ')}`.toLowerCase();
        let score = bBoost;
        if (targetNum !== null && (ch.num === targetNum || idx + 1 === targetNum)) score += 12;
        terms.forEach((t) => {
          if ((ch.title || '').toLowerCase().includes(t)) score += 5;
          if (hay.includes(t)) score += 2;
        });
        if (score > 0) hits.push({ book: b, ch, score });
      });
    });
    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  function renderLibrary() {
    return `
      <div class="toolbar">
        <div class="pill-row">
          ${langs.map((l) => `<button class="filter-pill ${langFilter === l ? 'active' : ''}" data-bl="${esc(l)}" type="button">${esc(l)} (${l === 'All' ? ghBooks.length : ghBooks.filter((b) => b.lang === l).length})</button>`).join('')}
        </div>
        <input class="input" id="gh-search" value="${esc(ui.bookSearch || '')}" placeholder="Search 20 books, authors, chapters..." style="max-width:260px;" />
      </div>
      <div class="grid-3">
        ${filteredGH.map((b) => {
          const cover = b.cover_url ? absUrl(b.cover_url) : '';
          const initials = (b.title || 'B').slice(0, 2).toUpperCase();
          return `
            <div class="book-card" data-open-gh="${esc(b.id)}">
              <div class="book-top-row">
                ${cover ? `<img class="book-cover-thumb" src="${esc(cover)}" alt="${esc(b.title)}" loading="lazy" onerror="this.outerHTML='<div class=\\'book-cover-fallback\\'>${esc(initials)}</div>'" />` : `<div class="book-cover-fallback">${esc(initials)}</div>`}
                <div style="flex:1;min-width:0;">
                  <div class="between" style="gap:4px;margin-bottom:3px;">
                    <span class="badge badge-sky">${esc(b.lang || 'Book')}</span>
                    <span class="mono muted" style="font-size:0.68rem;">${b.pages || 0}p · ${(b.chapters || []).length}ch</span>
                  </div>
                  <h3 style="font-size:0.9rem;font-weight:800;line-height:1.25;">${esc(b.title)}</h3>
                  <div class="muted" style="font-size:0.72rem;margin-top:2px;">${esc(b.author || '')}</div>
                </div>
              </div>
              <div class="text-2" style="font-size:0.76rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">${esc(b.overview || '')}</div>
              <div class="between" style="margin-top:auto;padding-top:4px;">
                <span class="mono muted" style="font-size:0.69rem;">${b.size_mb || 0} MB PDF</span>
                <span class="badge badge-amber">Read Chapters →</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderChapterSearch() {
    const q = ui.chapterQuery || '';
    const hits = findChapters(q);
    const chips = ['Law 15', 'procrastination', 'SQVID', 'emotions', 'silence', 'freelancing', 'habit'];
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${icons.svg('sparkles')} Instant Search Across ${totalChapters} Chapters</h3>
            <p class="card-subtitle">Works 100% offline across all 20 GitHub library books — send any chapter straight to Reels!</p>
          </div>
        </div>
        <div class="row" style="margin-bottom:10px;">
          <input class="input" id="ch-query" value="${esc(q)}" placeholder="Type a law, concept, keyword (e.g. Law 15, procrastination, SQVID)..." style="flex:1;" />
          <button class="btn btn-primary btn-sm" id="ch-go" type="button">Search</button>
        </div>
        <div class="pill-row" style="margin-bottom:14px;">
          ${chips.map((c) => `<button class="filter-pill" data-ch-chip="${c}" type="button">${c}</button>`).join('')}
        </div>
        <div class="stack-8">
          ${q ? (hits.length ? hits.map((h) => `
            <div class="chapter-item">
              <div class="between">
                <div>
                  <strong style="font-size:0.86rem;">${esc(h.ch.title)}</strong>
                  <div class="muted" style="font-size:0.72rem;">${esc(h.book.title)} · Pages ${h.ch.start}–${h.ch.end} · ${esc(h.book.lang || '')}</div>
                </div>
                <div class="row" style="gap:5px;">
                  <a class="btn btn-xs" href="${esc(absUrl(h.book.pdf_url))}#page=${h.ch.start}" target="_blank" rel="noopener">Open PDF p.${h.ch.start}</a>
                  <button class="btn btn-xs btn-rose" data-ch-reel="${esc(h.book.id)}|${h.ch.num}" type="button">Send to Reels</button>
                </div>
              </div>
              <div class="text-2" style="font-size:0.78rem;">${esc(h.ch.summary)}</div>
              ${(h.ch.points || []).length ? `<ul>${h.ch.points.slice(0, 4).map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
            </div>
          `).join('') : '<div class="empty-state">No chapters matched. Try another keyword or Law number.</div>') : '<div class="empty-state"><strong>Ask any topic across all 20 books</strong>Pick a suggestion pill above or type a keyword like "Law 1", "emotions", or "habit".</div>'}
        </div>
      </div>
    `;
  }

  function renderShelf3D() {
    const src = embedMode === 'reader' ? shelf.readerUrl : shelf.shelfUrl;
    return `
      <div class="stack-12">
        <div class="toolbar" style="margin-bottom:4px;">
          <div class="seg-tabs">
            <button class="seg-tab ${embedMode === '3d' ? 'active' : ''}" data-em="3d" type="button">3D Bookshelf Cupboard</button>
            <button class="seg-tab ${embedMode === 'reader' ? 'active' : ''}" data-em="reader" type="button">HD PDF Reader (books.html)</button>
          </div>
          <div class="row">
            <a class="btn btn-sm" href="${esc(src)}" target="_blank" rel="noopener">Open Fullscreen ↗</a>
            <a class="btn btn-sm" href="${esc(shelf.repoUrl)}" target="_blank" rel="noopener">GitHub Repo ↗</a>
          </div>
        </div>
        <div class="notice-bar info" style="padding:8px 12px;font-size:0.75rem;">
          Live view hosted on your GitHub Pages (<code>mohitprajapati3479-cpu/mp-bookshelf</code>). Requires internet to load the 3D scene &amp; full PDFs; the 20-book chapter summaries tab works offline anytime.
        </div>
        <iframe class="bookshelf-frame" src="${esc(src)}" title="MP Bookshelf Live" loading="lazy"></iframe>
      </div>
    `;
  }

  function renderPersonalNotes() {
    const years = [...new Set([2027, 2026, ...state.books.map((b) => Number(b.year)).filter(Boolean)])].sort((a, b) => b - a);
    const filtered = state.books.filter((b) => (yearFilter === 'All' || String(b.year) === String(yearFilter)));
    const completedThisYear = state.books.filter((b) => b.status === 'Completed' && Number(b.year) === (yearFilter === 'All' ? 2027 : Number(yearFilter))).length;
    const goal = state.prefs.yearlyBookGoal || 12;

    return `
      <div class="stack-16">
        <div class="toolbar" style="margin-bottom:0;">
          <div class="pill-row">
            <button class="filter-pill ${yearFilter === 'All' ? 'active' : ''}" data-by="All" type="button">All Years</button>
            ${years.map((y) => `<button class="filter-pill ${String(yearFilter) === String(y) ? 'active' : ''}" data-by="${y}" type="button">${y}</button>`).join('')}
            <span class="badge badge-amber">Goal: ${completedThisYear}/${goal} books</span>
          </div>
          <div class="row">
            <label class="btn btn-sm" style="cursor:pointer;">${icons.svg('upload', 14)} Import .md/.txt<input type="file" id="bk-import" accept=".md,.txt,.json" hidden /></label>
            <button class="btn btn-primary btn-sm" id="bk-add" type="button">${icons.svg('plus', 14)} Add Personal Book Note</button>
          </div>
        </div>
        <div class="card"><div class="card-header"><div><h3 class="card-title">Personal Books by Year</h3></div></div><div class="chart-box" id="bk-yr-chart" style="min-height:140px;"></div></div>
        ${filtered.length ? `<div class="grid-3">${filtered.map((b) => `
          <div class="book-card" data-open-personal="${b.id}">
            <div class="between"><span class="badge ${b.status === 'Completed' ? 'badge-green' : 'badge-amber'}">${esc(b.status || 'Reading')}</span><span class="mono muted" style="font-size:0.7rem;">${b.year || ''}</span></div>
            <h3 style="font-size:0.94rem;font-weight:800;">${esc(b.title)}</h3>
            <div class="muted" style="font-size:0.74rem;">${esc(b.author || '')}</div>
            <div class="text-2" style="font-size:0.77rem;">${esc(b.coreIdea || '')}</div>
          </div>`).join('')}</div>`
          : '<div class="empty-state"><strong>No personal notes yet</strong>Click "Add Personal Book Note" or save any of the 20 GitHub books into your personal yearly log!</div>'}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="grid-4" style="margin-bottom:16px;">
      <div class="kpi-card"><span class="kpi-label">GitHub Library Books</span><span class="kpi-value" style="color:var(--sky);">${ghBooks.length}</span><span class="kpi-meta">English, Hindi &amp; Gujarati</span></div>
      <div class="kpi-card"><span class="kpi-label">Indexed Chapters</span><span class="kpi-value" style="color:var(--amber);">${totalChapters}</span><span class="kpi-meta">Full summaries &amp; bullet points</span></div>
      <div class="kpi-card"><span class="kpi-label">Personal Notes</span><span class="kpi-value" style="color:var(--green);">${state.books.length}</span><span class="kpi-meta">Saved in IndexedDB + Mirror</span></div>
      <div class="kpi-card clickable" id="bk-jump-3d"><span class="kpi-label">Live 3D Bookshelf</span><span class="kpi-value" style="color:var(--rose);font-size:1.18rem;">Open Shelf ↗</span><span class="kpi-meta">GitHub Pages + HD PDFs</span></div>
    </div>

    <div class="toolbar">
      <div class="seg-tabs">
        <button class="seg-tab ${tab === 'library' ? 'active' : ''}" data-bt="library" type="button">Library (${ghBooks.length} Books)</button>
        <button class="seg-tab ${tab === 'search' ? 'active' : ''}" data-bt="search" type="button">Search All Chapters</button>
        <button class="seg-tab ${tab === 'shelf3d' ? 'active' : ''}" data-bt="shelf3d" type="button">3D Bookshelf (Live)</button>
        <button class="seg-tab ${tab === 'notes' ? 'active' : ''}" data-bt="notes" type="button">My Book Notes (${state.books.length})</button>
      </div>
      <a class="btn btn-sm" href="${esc(shelf.readerUrl)}" target="_blank" rel="noopener">HD PDF Reader ↗</a>
    </div>

    ${tab === 'library' ? renderLibrary() : tab === 'search' ? renderChapterSearch() : tab === 'shelf3d' ? renderShelf3D() : renderPersonalNotes()}
  `;

  function openGHBook(book) {
    const pdfHref = absUrl(book.pdf_url);
    const sumHref = absUrl(book.summary_html_url);
    openModal(book.title, `
      <div class="stack-12">
        <div class="between">
          <div>
            <div class="row" style="gap:5px;margin-bottom:5px;">
              <span class="badge badge-sky">${esc(book.lang || '')}</span>
              <span class="badge badge-muted mono">${book.pages || 0} pages</span>
              <span class="badge badge-muted mono">${(book.chapters || []).length} chapters</span>
              <span class="badge badge-muted mono">${book.size_mb || 0} MB</span>
            </div>
            <div class="muted" style="font-size:0.8rem;">By ${esc(book.author || 'Unknown')}</div>
          </div>
          <div class="row">
            ${pdfHref ? `<a class="btn btn-primary btn-sm" href="${esc(pdfHref)}" target="_blank" rel="noopener">Open PDF ↗</a>` : ''}
            ${sumHref ? `<a class="btn btn-sm" href="${esc(sumHref)}" target="_blank" rel="noopener">Summary.html ↗</a>` : ''}
          </div>
        </div>
        <div style="padding:10px 12px;border-radius:10px;background:var(--surface-2);font-size:0.82rem;line-height:1.55;">${esc(book.overview || '')}</div>
        <div class="row">
          <button class="btn btn-sm btn-green" id="gh-save-personal" type="button">Save to My Personal Notes</button>
        </div>
        <div class="field-label">Chapters &amp; Summaries (${(book.chapters || []).length})</div>
        <div class="stack-8">
          ${(book.chapters || []).map((ch) => `
            <div class="chapter-item">
              <div class="between">
                <div>
                  <strong style="font-size:0.84rem;">${esc(ch.title)}</strong>
                  <span class="muted mono" style="font-size:0.69rem;margin-left:6px;">p.${ch.start}–${ch.end}</span>
                </div>
                <div class="row" style="gap:4px;">
                  ${pdfHref ? `<a class="btn btn-xs" href="${esc(pdfHref)}#page=${ch.start}" target="_blank" rel="noopener">p.${ch.start}</a>` : ''}
                  <button class="btn btn-xs btn-rose" data-send-ch="${ch.num}" type="button">Send to Reels</button>
                </div>
              </div>
              <div class="text-2" style="font-size:0.77rem;">${esc(ch.summary || '')}</div>
              ${(ch.points || []).length ? `<ul>${ch.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `);
    document.getElementById('gh-save-personal')?.addEventListener('click', async () => {
      await DB.put('books', {
        id: `gh_${book.id}`, title: book.title, author: book.author || '', year: 2027, status: 'Reading', rating: 5,
        category: book.lang || 'Books', coreIdea: book.overview || '',
        chapters: (book.chapters || []).slice(0, 10).map((c) => `• ${c.title}: ${c.summary}`).join('\n'),
        laws: '', quotes: '', actions: '', reelIdeas: (book.chapters || []).slice(0, 3).map((c) => c.title).join('\n')
      });
      toast(`Saved "${book.title}" to My Book Notes!`);
      await refresh();
    });
    document.querySelectorAll('[data-send-ch]').forEach((btn) => btn.addEventListener('click', async () => {
      const ch = (book.chapters || []).find((c) => String(c.num) === btn.getAttribute('data-send-ch'));
      if (!ch) return;
      await DB.put('reels', {
        id: `r_${Date.now()}`, title: ch.title, stage: 'Content Ideas', topic: book.lang || 'Books',
        reference: `${book.title} (p.${ch.start}–${ch.end})`, hook: '', script: `${ch.summary}\n${(ch.points || []).map((p) => '- ' + p).join('\n')}`,
        caption: '', hashtags: '#books #laws #summary', cta: 'Save this Reel', plannedDate: '', actualDate: '', checks: {}, views: '', likes: '', shares: '', saves: '', nextChange: ''
      });
      closeModal(); toast(`Sent "${ch.title}" to Reels!`); ui.reelTab = 'board'; await refresh(); navigate('reels');
    }));
  }

  function openPersonalModal(existing) {
    const isEdit = Boolean(existing);
    openModal(isEdit ? 'Edit Personal Book Note' : 'Add Personal Book Note', `
      <form id="bf" class="stack-12">
        <div class="grid-2" style="gap:10px;">
          <div class="field"><label class="field-label">Book Title *</label><input class="input" name="title" value="${esc(existing?.title || '')}" required /></div>
          <div class="field"><label class="field-label">Author</label><input class="input" name="author" value="${esc(existing?.author || '')}" /></div>
        </div>
        <div class="grid-3" style="gap:8px;">
          <div class="field"><label class="field-label">Year Read</label><input class="input mono" type="number" name="year" value="${existing?.year || 2027}" /></div>
          <div class="field"><label class="field-label">Status</label><select class="select" name="status">${['Want to Read','Reading','Completed'].map((s) => `<option value="${s}" ${(existing?.status||'Reading')===s?'selected':''}>${s}</option>`).join('')}</select></div>
          <div class="field"><label class="field-label">Rating</label><select class="select" name="rating">${[5,4,3,2,1].map((r) => `<option value="${r}" ${Number(existing?.rating||5)===r?'selected':''}>${r} Stars</option>`).join('')}</select></div>
        </div>
        <div class="field"><label class="field-label">Core Idea</label><textarea class="textarea" name="coreIdea" rows="2">${esc(existing?.coreIdea || '')}</textarea></div>
        <div class="field"><label class="field-label">Chapter Summary / Notes</label><textarea class="textarea" name="chapters" rows="4">${esc(existing?.chapters || '')}</textarea></div>
        <div class="field"><label class="field-label">Reel Ideas (1 per line)</label><textarea class="textarea" name="reelIdeas" rows="2">${esc(existing?.reelIdeas || '')}</textarea></div>
        <div class="between">
          <div class="row">${isEdit ? '<button class="btn btn-danger btn-sm" id="bf-del" type="button">Delete</button>' : ''}${isEdit && existing?.reelIdeas?.trim() ? '<button class="btn btn-rose btn-sm" id="bf-send" type="button">Send 1st Idea to Reels</button>' : ''}</div>
          <div class="row"><button class="btn btn-sm" id="bf-c" type="button">Cancel</button><button class="btn btn-primary btn-sm" type="submit">Save</button></div>
        </div>
      </form>
    `);
    document.getElementById('bf-c').addEventListener('click', closeModal);
    document.getElementById('bf-del')?.addEventListener('click', async () => { await DB.remove('books', existing.id); closeModal(); toast('Removed.', 'warn'); await refresh(); });
    document.getElementById('bf-send')?.addEventListener('click', async () => {
      const line = existing.reelIdeas.split('\n').map((l) => l.trim()).filter(Boolean)[0]; if (!line) return;
      await DB.put('reels', { id: `r_${Date.now()}`, title: line, stage: 'Content Ideas', topic: 'Books', reference: existing.title, hook: '', script: '', caption: '', hashtags: '#books', cta: 'Save this Reel', plannedDate: '', actualDate: '', checks: {}, views: '', likes: '', shares: '', saves: '', nextChange: '' });
      closeModal(); toast(`Sent "${line}" to Reels!`); ui.reelTab = 'board'; await refresh(); navigate('reels');
    });
    document.getElementById('bf').addEventListener('submit', async (e) => {
      e.preventDefault(); const fd = new FormData(e.target);
      await DB.put('books', { id: existing?.id || `b_${Date.now()}`, title: String(fd.get('title')).trim(), author: String(fd.get('author')).trim(), year: Number(fd.get('year')) || 2027, status: String(fd.get('status')), rating: Number(fd.get('rating')) || 5, category: 'Personal', coreIdea: String(fd.get('coreIdea')).trim(), chapters: String(fd.get('chapters')).trim(), reelIdeas: String(fd.get('reelIdeas')).trim() });
      closeModal(); toast('Saved!'); await refresh();
    });
  }

  const re = () => window.URXMPViews.books(el, ctx);
  el.querySelectorAll('[data-bt]').forEach((b) => b.addEventListener('click', () => { ui.bookTab = b.getAttribute('data-bt'); re(); }));
  el.querySelector('#bk-jump-3d').addEventListener('click', () => { ui.bookTab = 'shelf3d'; re(); });
  el.querySelectorAll('[data-bl]').forEach((b) => b.addEventListener('click', () => { ui.bookLang = b.getAttribute('data-bl'); re(); }));
  el.querySelectorAll('[data-em]').forEach((b) => b.addEventListener('click', () => { ui.bookEmbedMode = b.getAttribute('data-em'); re(); }));
  el.querySelectorAll('[data-open-gh]').forEach((c) => c.addEventListener('click', () => { const b = ghBooks.find((x) => x.id === c.getAttribute('data-open-gh')); if (b) openGHBook(b); }));
  const gs = el.querySelector('#gh-search');
  if (gs) gs.addEventListener('input', (e) => { ui.bookSearch = e.target.value; const pos = e.target.selectionStart; re(); const nx = el.querySelector('#gh-search'); if (nx) { nx.focus(); nx.setSelectionRange(pos, pos); } });

  // Search tab events
  const cq = el.querySelector('#ch-query');
  const runQ = () => { ui.chapterQuery = cq.value; re(); };
  el.querySelector('#ch-go')?.addEventListener('click', runQ);
  cq?.addEventListener('keydown', (e) => { if (e.key === 'Enter') runQ(); });
  el.querySelectorAll('[data-ch-chip]').forEach((b) => b.addEventListener('click', () => { ui.chapterQuery = b.getAttribute('data-ch-chip'); re(); }));
  el.querySelectorAll('[data-ch-reel]').forEach((b) => b.addEventListener('click', async () => {
    const [bid, cnum] = b.getAttribute('data-ch-reel').split('|');
    const book = ghBooks.find((x) => x.id === bid);
    const ch = (book?.chapters || []).find((c) => String(c.num) === cnum);
    if (!book || !ch) return;
    await DB.put('reels', { id: `r_${Date.now()}`, title: ch.title, stage: 'Content Ideas', topic: book.lang || 'Books', reference: `${book.title} (p.${ch.start}–${ch.end})`, hook: '', script: ch.summary || '', caption: '', hashtags: '#books #laws', cta: 'Save this Reel', plannedDate: '', actualDate: '', checks: {}, views: '', likes: '', shares: '', saves: '', nextChange: '' });
    toast(`Sent "${ch.title}" to Reels!`); ui.reelTab = 'board'; await refresh(); navigate('reels');
  }));

  // Personal Notes tab events
  if (tab === 'notes') {
    const years = [...new Set([2027, 2026, ...state.books.map((b) => Number(b.year)).filter(Boolean)])].sort((a, b) => a - b);
    Charts.renderBar(el.querySelector('#bk-yr-chart'), years.map((y) => ({ label: String(y), value: state.books.filter((b) => Number(b.year) === y).length, color: '#38bdf8' })), { height: 140, max: Math.max(4, ...years.map((y) => state.books.filter((b) => Number(b.year) === y).length)) });
  }
  el.querySelectorAll('[data-by]').forEach((b) => b.addEventListener('click', () => { ui.bookYear = b.getAttribute('data-by'); re(); }));
  el.querySelector('#bk-add')?.addEventListener('click', () => openPersonalModal(null));
  el.querySelectorAll('[data-open-personal]').forEach((c) => c.addEventListener('click', () => { const b = state.books.find((x) => x.id === c.getAttribute('data-open-personal')); if (b) openPersonalModal(b); }));
  el.querySelector('#bk-import')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const r = new FileReader();
    r.onload = async () => {
      const txt = String(r.result);
      if (f.name.endsWith('.json')) {
        try { const arr = [].concat(JSON.parse(txt)); await DB.bulkPut('books', arr.filter((x) => x?.title).map((x, i) => ({ ...x, id: x.id || `bi_${Date.now()}_${i}` }))); toast('Imported JSON!'); await refresh(); } catch { toast('Invalid JSON', 'error'); }
      } else {
        await DB.put('books', { id: `bi_${Date.now()}`, title: f.name.replace(/\.(md|txt)$/i, ''), author: '', year: 2027, status: 'Completed', rating: 5, coreIdea: txt.slice(0, 200), chapters: txt, reelIdeas: '' });
        toast('Imported note!'); await refresh();
      }
    };
    r.readAsText(f);
  });
};
