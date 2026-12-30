/* URXMP — Notion-Style Writing Workspace inside Journal (Folders, Pages, Block Editor, / Slash Commands) */
window.URXMPViews = window.URXMPViews || {};

(() => {
  const EMOJIS = ['📝','📄','💡','📚','🎬','🎯','🔥','🧠','✅','📌','🗓️','✨','💼','🚀','🌱','🎨','💬','📖','⚡','🧩','🛠️','📊','❤️','⭐'];
  const COVERS = [
    { id: 'none', label: 'None', css: '' },
    { id: 'amber', label: 'Amber', css: 'linear-gradient(125deg, #f59e0b 0%, #ea580c 55%, #7c2d12 100%)' },
    { id: 'indigo', label: 'Indigo', css: 'linear-gradient(125deg, #6366f1 0%, #4338ca 55%, #1e1b4b 100%)' },
    { id: 'emerald', label: 'Emerald', css: 'linear-gradient(125deg, #10b981 0%, #047857 55%, #064e3b 100%)' },
    { id: 'sky', label: 'Ocean', css: 'linear-gradient(125deg, #38bdf8 0%, #0284c7 55%, #0c4a6e 100%)' },
    { id: 'rose', label: 'Velvet', css: 'linear-gradient(125deg, #fb7185 0%, #be123c 55%, #4c0519 100%)' }
  ];
  const BLOCK_TYPES = [
    { type: 'text', icon: '¶', label: 'Text', desc: 'Plain writing block' },
    { type: 'h1', icon: 'H1', label: 'Heading 1', desc: 'Big section title' },
    { type: 'h2', icon: 'H2', label: 'Heading 2', desc: 'Medium subheading' },
    { type: 'h3', icon: 'H3', label: 'Heading 3', desc: 'Small heading' },
    { type: 'bullet', icon: '•', label: 'Bullet List', desc: 'Simple bullet point' },
    { type: 'number', icon: '1.', label: 'Numbered List', desc: 'Auto-numbered item' },
    { type: 'todo', icon: '☑', label: 'To-Do Checkbox', desc: 'Task with check mark' },
    { type: 'quote', icon: '“', label: 'Quote', desc: 'Highlighted excerpt' },
    { type: 'callout', icon: '💡', label: 'Callout', desc: 'Key idea or reminder' },
    { type: 'code', icon: '</>', label: 'Code / Script', desc: 'Monospace raw block' },
    { type: 'divider', icon: '—', label: 'Divider', desc: 'Clean horizontal line' }
  ];

  const uid = (p) => `${p}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtTime = (iso) => {
    if (!iso) return '';
    try { return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
  };
  const fmtDate = (iso) => {
    if (!iso) return '';
    try { return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); } catch { return ''; }
  };

  function makeBlock(type = 'text', text = '', checked = false) {
    return { id: uid('b'), type, text, checked };
  }

  function makeTemplate(kind, folderId = '') {
    const now = new Date().toISOString();
    const base = { id: uid('p'), folderId: folderId || '', pinned: false, cover: 'none', createdAt: now, updatedAt: now };
    if (kind === 'article') {
      return {
        ...base, icon: '📝', title: 'Untitled Article / Post', cover: 'amber',
        blocks: [
          makeBlock('callout', 'Core Message: Ek line mein likho is post ka main point kya hai.'),
          makeBlock('h2', 'Opening Hook'),
          makeBlock('text', ''),
          makeBlock('h2', 'Main Points'),
          makeBlock('bullet', ''),
          makeBlock('bullet', ''),
          makeBlock('h2', 'Closing / Takeaway'),
          makeBlock('text', '')
        ]
      };
    }
    if (kind === 'reel') {
      return {
        ...base, icon: '🎬', title: 'Untitled Reel Script', cover: 'rose',
        blocks: [
          makeBlock('callout', 'Hook (0–3s): Pehli line jo scroll rok de.'),
          makeBlock('h3', 'Problem / Setup (3–10s)'),
          makeBlock('text', ''),
          makeBlock('h3', 'Core Insight (10–22s)'),
          makeBlock('text', ''),
          makeBlock('h3', 'Action Step & CTA (22–32s)'),
          makeBlock('todo', 'Bold subtitles & 9:16 safe zone'),
          makeBlock('todo', 'Save / Share CTA line')
        ]
      };
    }
    if (kind === 'book') {
      return {
        ...base, icon: '📚', title: 'Untitled Book Notes', cover: 'sky',
        blocks: [
          makeBlock('callout', 'Author · Year · 1-line summary'),
          makeBlock('h2', 'Key Takeaways'),
          makeBlock('number', ''),
          makeBlock('number', ''),
          makeBlock('h2', 'Favorite Quote'),
          makeBlock('quote', ''),
          makeBlock('h2', 'How I Will Apply This'),
          makeBlock('todo', '')
        ]
      };
    }
    if (kind === 'todo') {
      return {
        ...base, icon: '✅', title: 'Untitled Checklist', cover: 'emerald',
        blocks: [
          makeBlock('h2', 'Top Priorities'),
          makeBlock('todo', ''),
          makeBlock('todo', ''),
          makeBlock('todo', ''),
          makeBlock('divider', ''),
          makeBlock('h3', 'Notes'),
          makeBlock('text', '')
        ]
      };
    }
    return {
      ...base, icon: '📄', title: '',
      blocks: [makeBlock('text', '')]
    };
  }

  function pageWords(p) {
    if (!p) return 0;
    const w = (s) => (s ? String(s).trim().split(/\s+/).filter(Boolean).length : 0);
    return w(p.title) + (p.blocks || []).reduce((sum, b) => sum + (b.type === 'divider' ? 0 : w(b.text)), 0);
  }

  function pageSnippet(p) {
    const first = (p?.blocks || []).find((b) => b.type !== 'divider' && b.text && b.text.trim());
    return first ? first.text.trim().slice(0, 95) : 'Empty page — click to start writing...';
  }

  function toMarkdown(p) {
    const out = [`# ${p.icon ? p.icon + ' ' : ''}${p.title || 'Untitled'}`];
    let n = 0;
    (p.blocks || []).forEach((b) => {
      if (b.type === 'number') n++; else n = 0;
      if (b.type === 'h1') out.push(`# ${b.text}`);
      else if (b.type === 'h2') out.push(`## ${b.text}`);
      else if (b.type === 'h3') out.push(`### ${b.text}`);
      else if (b.type === 'bullet') out.push(`- ${b.text}`);
      else if (b.type === 'number') out.push(`${n}. ${b.text}`);
      else if (b.type === 'todo') out.push(`- [${b.checked ? 'x' : ' '}] ${b.text}`);
      else if (b.type === 'quote') out.push(`> ${b.text}`);
      else if (b.type === 'callout') out.push(`> 💡 ${b.text}`);
      else if (b.type === 'code') out.push('```\n' + b.text + '\n```');
      else if (b.type === 'divider') out.push('---');
      else out.push(b.text);
    });
    return out.join('\n\n');
  }

  let saveTimer = null;
  let pendingSave = null;

  async function flushSave(DB) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (pendingSave) {
      const fn = pendingSave;
      pendingSave = null;
      await fn(DB);
    }
  }

  window.URXMPViews.flushNotionSave = () => flushSave(window.URXMPDB);
  window.addEventListener('beforeunload', () => { if (pendingSave) flushSave(window.URXMPDB); });

  window.URXMPViews.journalNotion = function (el, ctx) {
    const { state, DB, icons, ui, openModal, closeModal, confirmAction, toast } = ctx;
    if (!Array.isArray(state.noteFolders)) state.noteFolders = [];
    if (!Array.isArray(state.notes)) state.notes = [];

    const folders = [...state.noteFolders].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.name || '').localeCompare(b.name || ''));
    const notes = [...state.notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    const search = (ui.nSearch || '').trim().toLowerCase();
    const collapsed = ui.nCollapsed || (ui.nCollapsed = {});
    const navOpenMobile = Boolean(ui.nSidebarOpen);

    // Ensure valid active mode / page
    let mode = ui.nMode || (notes.length ? 'page' : 'home');
    let activePage = ui.nPageId ? notes.find((p) => p.id === ui.nPageId) : null;
    if (mode === 'page' && !activePage) {
      activePage = notes[0] || null;
      ui.nPageId = activePage?.id || '';
      if (!activePage) mode = 'home';
    }
    const activeFolder = ui.nFolderId ? folders.find((f) => f.id === ui.nFolderId) : null;

    const filterNote = (p) => {
      if (!search) return true;
      const hay = `${p.title || ''} ${(p.blocks || []).map((b) => b.text || '').join(' ')}`.toLowerCase();
      return hay.includes(search);
    };

    const pinnedNotes = notes.filter((p) => p.pinned && filterNote(p));
    const unfiledNotes = notes.filter((p) => (!p.folderId || !folders.some((f) => f.id === p.folderId)) && filterNote(p));
    const allFiltered = notes.filter(filterNote);

    const updateJournalTabBadge = () => {
      const b = document.getElementById('j-tab-notion-count');
      if (b) b.textContent = String(state.notes.length);
    };

    const rerender = () => window.URXMPViews.journalNotion(el, ctx);

    const setStatus = (txt, color = '') => {
      const s = el.querySelector('#nw-save-status');
      if (s) { s.textContent = txt; s.style.color = color || ''; }
    };

    const syncSidebarTitle = (p) => {
      const t = el.querySelector(`[data-np-title="${p.id}"]`);
      if (t) t.textContent = p.title || 'Untitled';
      const ic = el.querySelector(`[data-np-icon="${p.id}"]`);
      if (ic) ic.textContent = p.icon || '📄';
      const bc = el.querySelector('#nw-bc-title');
      if (bc) bc.textContent = p.title || 'Untitled';
      const wc = pageWords(p);
      const wcEl = el.querySelector('#nw-word-count');
      if (wcEl) wcEl.textContent = `${wc} words · ${Math.max(1, Math.ceil(wc / 200))} min read`;
    };

    const schedulePageSave = (p) => {
      p.updatedAt = new Date().toISOString();
      setStatus('Saving…', 'var(--amber)');
      syncSidebarTitle(p);
      pendingSave = async (dbRef) => {
        await dbRef.put('notes', p);
        const idx = state.notes.findIndex((x) => x.id === p.id);
        if (idx >= 0) state.notes[idx] = p; else state.notes.push(p);
        setStatus(`Saved ✓ ${fmtTime(p.updatedAt)}`, 'var(--green)');
        updateJournalTabBadge();
      };
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { flushSave(DB); }, 420);
    };

    const createFolderModal = (existing = null) => {
      let chosen = existing?.icon || '📁';
      openModal(existing ? 'Rename Folder' : 'New Folder', `
        <form id="nf-form" class="stack-12">
          <div class="field">
            <label class="field-label">Folder Name</label>
            <input class="input" id="nf-name" value="${esc(existing?.name || '')}" placeholder="e.g., Content Drafts, Books, Personal Essays" required autofocus />
          </div>
          <div class="field">
            <label class="field-label">Icon</label>
            <div class="pill-row">${['📁','📝','📚','🎬','💡','🎯','💼','🧠','✨','📌','🗂️','🌱'].map((em) => `<button type="button" class="filter-pill ${chosen === em ? 'active' : ''}" data-nfe="${em}" style="font-size:1rem;padding:4px 8px;">${em}</button>`).join('')}</div>
          </div>
          <div class="row" style="justify-content:flex-end;">
            <button class="btn btn-sm" type="button" id="nf-cancel">Cancel</button>
            <button class="btn btn-indigo btn-sm" type="submit">${existing ? 'Save Changes' : 'Create Folder'}</button>
          </div>
        </form>
      `);
      document.querySelectorAll('[data-nfe]').forEach((btn) => btn.addEventListener('click', () => {
        chosen = btn.getAttribute('data-nfe');
        document.querySelectorAll('[data-nfe]').forEach((x) => x.classList.remove('active'));
        btn.classList.add('active');
      }));
      document.getElementById('nf-cancel').addEventListener('click', closeModal);
      document.getElementById('nf-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('nf-name').value.trim();
        if (!name) return;
        const rec = existing
          ? { ...existing, name, icon: chosen, updatedAt: new Date().toISOString() }
          : { id: uid('f'), name, icon: chosen, order: state.noteFolders.length + 1, createdAt: new Date().toISOString() };
        await DB.put('noteFolders', rec);
        const idx = state.noteFolders.findIndex((x) => x.id === rec.id);
        if (idx >= 0) state.noteFolders[idx] = rec; else state.noteFolders.push(rec);
        ui.nFolderId = rec.id;
        ui.nMode = 'folder';
        closeModal();
        toast(existing ? 'Folder updated!' : `Folder "${name}" created!`);
        rerender();
      });
    };

    const createPage = async (kind = 'blank', folderId = '') => {
      await flushSave(DB);
      const p = makeTemplate(kind, folderId);
      await DB.put('notes', p);
      state.notes.push(p);
      ui.nPageId = p.id;
      ui.nMode = 'page';
      ui.nSidebarOpen = false;
      updateJournalTabBadge();
      rerender();
      const titleEl = el.querySelector('#nw-title-input');
      if (titleEl && kind === 'blank') titleEl.focus();
    };

    // Build sidebar tree HTML
    const navRow = (p) => `
      <button type="button" class="nw-page-item ${mode === 'page' && activePage?.id === p.id ? 'active' : ''}" data-n-open-page="${p.id}">
        <span class="nw-page-emoji" data-np-icon="${p.id}">${esc(p.icon || '📄')}</span>
        <span class="nw-page-title" data-np-title="${p.id}">${esc(p.title || 'Untitled')}</span>
        ${p.pinned ? '<span class="nw-pin-dot" title="Pinned">★</span>' : ''}
      </button>
    `;

    const sidebarHTML = `
      <aside class="nw-sidebar ${navOpenMobile ? 'mobile-open' : ''}">
        <div class="nw-sb-top">
          <div class="nw-sb-heading">Workspace</div>
          <div class="row" style="gap:4px;">
            <button type="button" class="btn btn-xs" id="nw-new-folder" title="New Folder">+ Folder</button>
            <button type="button" class="btn btn-xs btn-indigo" id="nw-new-page" title="New Page">+ Page</button>
          </div>
        </div>
        <input class="input" id="nw-search" value="${esc(ui.nSearch || '')}" placeholder="Search pages..." style="font-size:0.78rem;padding:6px 9px;" />

        <div class="nw-tree">
          <button type="button" class="nw-nav-link ${mode === 'home' ? 'active' : ''}" data-n-mode="home">
            <span>🏠</span><span style="flex:1;">All Pages</span><span class="mono muted" style="font-size:0.68rem;">${notes.length}</span>
          </button>
          ${pinnedNotes.length ? `
            <div class="nw-sec-lbl">Pinned</div>
            ${pinnedNotes.map(navRow).join('')}
          ` : ''}

          <div class="nw-sec-lbl">Folders (${folders.length})</div>
          ${folders.map((f) => {
            const fPages = notes.filter((p) => p.folderId === f.id && filterNote(p));
            const isClosed = Boolean(collapsed[f.id]);
            return `
              <div class="nw-folder-group">
                <div class="nw-folder-row ${mode === 'folder' && activeFolder?.id === f.id ? 'active' : ''}">
                  <button type="button" class="nw-caret" data-n-toggle-f="${f.id}" title="Collapse/Expand">${isClosed ? '▸' : '▾'}</button>
                  <button type="button" class="nw-folder-btn" data-n-open-f="${f.id}">
                    <span>${esc(f.icon || '📁')}</span>
                    <span class="nw-page-title">${esc(f.name)}</span>
                    <span class="mono muted" style="font-size:0.66rem;">${fPages.length}</span>
                  </button>
                  <button type="button" class="nw-mini-add" data-n-add-in="${f.id}" title="New page in ${esc(f.name)}">+</button>
                </div>
                ${isClosed ? '' : `<div class="nw-folder-children">${fPages.length ? fPages.map(navRow).join('') : '<div class="nw-empty-sub">Empty folder</div>'}</div>`}
              </div>
            `;
          }).join('') || '<div class="nw-empty-sub" style="padding:4px 8px;">No folders yet — click + Folder</div>'}

          ${unfiledNotes.length ? `
            <div class="nw-sec-lbl">General Pages (${unfiledNotes.length})</div>
            ${unfiledNotes.map(navRow).join('')}
          ` : ''}
        </div>
      </aside>
    `;

    // Main panel HTML depending on mode
    const renderCards = (items) => items.map((p) => {
      const f = folders.find((x) => x.id === p.folderId);
      const cov = COVERS.find((c) => c.id === p.cover)?.css || '';
      const wc = pageWords(p);
      return `
        <div class="nw-card" data-n-open-page="${p.id}">
          ${cov ? `<div class="nw-card-cover" style="background:${cov};"></div>` : '<div class="nw-card-cover subtle"></div>'}
          <div class="nw-card-body">
            <div class="between" style="gap:6px;">
              <span style="font-size:1.15rem;line-height:1;">${esc(p.icon || '📄')}</span>
              <span class="muted mono" style="font-size:0.66rem;">${wc}w · ${fmtDate(p.updatedAt)}</span>
            </div>
            <div class="nw-card-title">${esc(p.title || 'Untitled')}</div>
            <div class="nw-card-snip">${esc(pageSnippet(p))}</div>
            <div class="row" style="margin-top:auto;padding-top:4px;gap:5px;">
              ${f ? `<span class="badge badge-muted">${esc(f.icon || '📁')} ${esc(f.name)}</span>` : '<span class="badge badge-muted">General</span>'}
              ${p.pinned ? '<span class="badge badge-amber">★ Pinned</span>' : ''}
            </div>
          </div>
        </div>
      `;
    }).join('');

    const starterBar = (folderId = '') => `
      <div class="nw-templates">
        <div class="nw-sec-lbl" style="padding:0 0 6px;">Quick Start Templates</div>
        <div class="pill-row">
          <button type="button" class="btn btn-xs btn-indigo" data-n-tpl="blank" data-n-tpl-f="${folderId}">📄 Blank Page</button>
          <button type="button" class="btn btn-xs" data-n-tpl="article" data-n-tpl-f="${folderId}">📝 Article / Post</button>
          <button type="button" class="btn btn-xs" data-n-tpl="reel" data-n-tpl-f="${folderId}">🎬 Reel Script Draft</button>
          <button type="button" class="btn btn-xs" data-n-tpl="book" data-n-tpl-f="${folderId}">📚 Book Notes</button>
          <button type="button" class="btn btn-xs" data-n-tpl="todo" data-n-tpl-f="${folderId}">✅ Checklist</button>
        </div>
      </div>
    `;

    let mainHTML = '';
    if (mode === 'home') {
      mainHTML = `
        <div class="nw-overview">
          <div class="between" style="gap:10px;">
            <div>
              <h2 style="font-size:1.28rem;font-weight:800;letter-spacing:-0.02em;">Notion-Style Workspace</h2>
              <p class="muted" style="font-size:0.8rem;">Write your own articles, scripts, ideas, book notes &amp; checklists — organized in folders with auto-save.</p>
            </div>
            <div class="row">
              <button type="button" class="btn btn-sm" id="nw-home-folder">+ New Folder</button>
              <button type="button" class="btn btn-sm btn-indigo" id="nw-home-page">+ New Page</button>
            </div>
          </div>
          ${starterBar('')}
          ${allFiltered.length
            ? `<div class="nw-card-grid">${renderCards(allFiltered)}</div>`
            : `<div class="empty-state"><strong>Your writing space is empty</strong>Create a folder or click any template above to start writing your own content — saved offline with dual backup!</div>`}
        </div>
      `;
    } else if (mode === 'folder' && activeFolder) {
      const fPages = notes.filter((p) => p.folderId === activeFolder.id && filterNote(p));
      mainHTML = `
        <div class="nw-overview">
          <div class="between" style="gap:10px;">
            <div>
              <div class="muted" style="font-size:0.74rem;margin-bottom:2px;"><button type="button" class="nw-crumb-btn" data-n-mode="home">All Pages</button> / Folder</div>
              <h2 style="font-size:1.3rem;font-weight:800;letter-spacing:-0.02em;">${esc(activeFolder.icon || '📁')} ${esc(activeFolder.name)}</h2>
              <p class="muted" style="font-size:0.78rem;">${fPages.length} ${fPages.length === 1 ? 'page' : 'pages'} in this folder</p>
            </div>
            <div class="row">
              <button type="button" class="btn btn-xs" id="nw-f-rename">Rename</button>
              <button type="button" class="btn btn-xs btn-danger" id="nw-f-delete">Delete Folder</button>
              <button type="button" class="btn btn-sm btn-indigo" id="nw-f-new-page">+ Page Here</button>
            </div>
          </div>
          ${starterBar(activeFolder.id)}
          ${fPages.length
            ? `<div class="nw-card-grid">${renderCards(fPages)}</div>`
            : `<div class="empty-state"><strong>No pages in "${esc(activeFolder.name)}" yet</strong>Pick a template above or click "+ Page Here" to start writing.</div>`}
        </div>
      `;
    } else if (activePage) {
      if (!Array.isArray(activePage.blocks) || !activePage.blocks.length) activePage.blocks = [makeBlock('text', '')];
      const covObj = COVERS.find((c) => c.id === activePage.cover) || COVERS[0];
      const wc = pageWords(activePage);
      const folderObj = folders.find((x) => x.id === activePage.folderId);

      mainHTML = `
        <div class="nw-editor-wrap">
          <div class="nw-topbar">
            <div class="nw-breadcrumbs">
              <button type="button" class="nw-crumb-btn" data-n-mode="home">All Pages</button>
              <span>/</span>
              ${folderObj ? `<button type="button" class="nw-crumb-btn" data-n-open-f="${folderObj.id}">${esc(folderObj.icon || '📁')} ${esc(folderObj.name)}</button><span>/</span>` : ''}
              <span id="nw-bc-title" class="nw-bc-curr">${esc(activePage.title || 'Untitled')}</span>
            </div>
            <div class="row" style="gap:5px;flex-wrap:wrap;">
              <span id="nw-save-status" class="nw-save-pill">Saved ✓ ${fmtTime(activePage.updatedAt)}</span>
              <select class="select" id="nw-move-folder" title="Move to folder" style="width:auto;max-width:140px;padding:4px 7px;font-size:0.72rem;">
                <option value="">General</option>
                ${folders.map((f) => `<option value="${f.id}" ${activePage.folderId === f.id ? 'selected' : ''}>${esc(f.icon || '📁')} ${esc(f.name)}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-xs" id="nw-pin" title="Pin/Favorite">${activePage.pinned ? '★ Pinned' : '☆ Pin'}</button>
              <button type="button" class="btn btn-xs" id="nw-dup" title="Duplicate Page">Duplicate</button>
              <button type="button" class="btn btn-xs" id="nw-export-md" title="Export Markdown">.md</button>
              <button type="button" class="btn btn-xs btn-danger" id="nw-del-page" title="Delete Page">${icons.svg('trash', 13)}</button>
            </div>
          </div>

          ${covObj.css ? `<div class="nw-cover" style="background:${covObj.css};"></div>` : ''}

          <div class="nw-editor-canvas">
            <div class="nw-meta-controls">
              <button type="button" class="nw-emoji-btn" id="nw-emoji-trigger" title="Change page icon">${esc(activePage.icon || '📄')}</button>
              <div class="nw-cover-picker">
                <span class="muted" style="font-size:0.68rem;">Cover:</span>
                ${COVERS.map((c) => `<button type="button" class="nw-cov-dot ${covObj.id === c.id ? 'active' : ''}" data-n-cov="${c.id}" title="${c.label}" style="${c.css ? `background:${c.css}` : 'background:var(--surface-3);'}"></button>`).join('')}
              </div>
              <span id="nw-word-count" class="mono muted" style="font-size:0.7rem;margin-left:auto;">${wc} words · ${Math.max(1, Math.ceil(wc / 200))} min read</span>
            </div>

            <div class="nw-emoji-popover" id="nw-emoji-pop" hidden>
              ${EMOJIS.map((em) => `<button type="button" data-n-emoji="${em}">${em}</button>`).join('')}
            </div>

            <input type="text" class="nw-title-input" id="nw-title-input" value="${esc(activePage.title || '')}" placeholder="Untitled Page..." />

            <div class="nw-blocks" id="nw-blocks"></div>

            <div class="nw-add-bar">
              <span class="muted" style="font-size:0.72rem;">Type <kbd class="nw-kbd">/</kbd> for block menu · or shortcuts <kbd class="nw-kbd">#</kbd> <kbd class="nw-kbd">-</kbd> <kbd class="nw-kbd">1.</kbd> <kbd class="nw-kbd">[]</kbd> <kbd class="nw-kbd">&gt;</kbd> <kbd class="nw-kbd">---</kbd></span>
              <div class="row" style="gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn btn-xs" data-n-add-type="text">+ Text</button>
                <button type="button" class="btn btn-xs" data-n-add-type="h2">+ H2</button>
                <button type="button" class="btn btn-xs" data-n-add-type="bullet">+ Bullet</button>
                <button type="button" class="btn btn-xs" data-n-add-type="todo">+ To-Do</button>
                <button type="button" class="btn btn-xs" data-n-add-type="callout">+ Callout</button>
                <button type="button" class="btn btn-xs" data-n-add-type="quote">+ Quote</button>
                <button type="button" class="btn btn-xs" data-n-add-type="code">+ Code</button>
                <button type="button" class="btn btn-xs" data-n-add-type="divider">+ Divider</button>
              </div>
            </div>
          </div>

          <div class="nw-slash-menu" id="nw-slash-menu" hidden></div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="nw-mobile-bar">
        <button type="button" class="btn btn-sm" id="nw-mobile-toggle">${navOpenMobile ? 'Hide Folders' : '📁 Pages & Folders'} (${notes.length})</button>
        <button type="button" class="btn btn-sm btn-indigo" id="nw-mobile-new">+ Page</button>
      </div>
      <div class="nw-shell">
        ${sidebarHTML}
        <div class="nw-main">${mainHTML}</div>
      </div>
    `;

    // Bind common navigation
    el.querySelector('#nw-mobile-toggle')?.addEventListener('click', () => { ui.nSidebarOpen = !ui.nSidebarOpen; rerender(); });
    el.querySelector('#nw-mobile-new')?.addEventListener('click', () => createPage('blank', activeFolder?.id || ''));
    el.querySelector('#nw-new-folder')?.addEventListener('click', () => createFolderModal(null));
    el.querySelector('#nw-home-folder')?.addEventListener('click', () => createFolderModal(null));
    el.querySelector('#nw-new-page')?.addEventListener('click', () => createPage('blank', mode === 'folder' && activeFolder ? activeFolder.id : ''));
    el.querySelector('#nw-home-page')?.addEventListener('click', () => createPage('blank', ''));
    el.querySelector('#nw-f-new-page')?.addEventListener('click', () => createPage('blank', activeFolder.id));

    el.querySelector('#nw-search')?.addEventListener('input', (e) => {
      ui.nSearch = e.target.value;
      const pos = e.target.selectionStart;
      rerender();
      const nx = el.querySelector('#nw-search');
      if (nx) { nx.focus(); nx.setSelectionRange(pos, pos); }
    });

    el.querySelectorAll('[data-n-mode]').forEach((b) => b.addEventListener('click', async () => {
      await flushSave(DB);
      ui.nMode = b.getAttribute('data-n-mode');
      ui.nSidebarOpen = false;
      rerender();
    }));
    el.querySelectorAll('[data-n-open-f]').forEach((b) => b.addEventListener('click', async () => {
      await flushSave(DB);
      ui.nFolderId = b.getAttribute('data-n-open-f');
      ui.nMode = 'folder';
      ui.nSidebarOpen = false;
      rerender();
    }));
    el.querySelectorAll('[data-n-toggle-f]').forEach((b) => b.addEventListener('click', () => {
      const fid = b.getAttribute('data-n-toggle-f');
      collapsed[fid] = !collapsed[fid];
      rerender();
    }));
    el.querySelectorAll('[data-n-add-in]').forEach((b) => b.addEventListener('click', () => createPage('blank', b.getAttribute('data-n-add-in'))));
    el.querySelectorAll('[data-n-open-page]').forEach((b) => b.addEventListener('click', async () => {
      await flushSave(DB);
      ui.nPageId = b.getAttribute('data-n-open-page');
      ui.nMode = 'page';
      ui.nSidebarOpen = false;
      rerender();
    }));
    el.querySelectorAll('[data-n-tpl]').forEach((b) => b.addEventListener('click', () => createPage(b.getAttribute('data-n-tpl'), b.getAttribute('data-n-tpl-f') || '')));

    if (mode === 'folder' && activeFolder) {
      el.querySelector('#nw-f-rename')?.addEventListener('click', () => createFolderModal(activeFolder));
      el.querySelector('#nw-f-delete')?.addEventListener('click', () => confirmAction(
        `Delete folder "${activeFolder.name}"?`,
        'Pages inside this folder will stay safe and move to General Pages.',
        async () => {
          for (const p of state.notes.filter((x) => x.folderId === activeFolder.id)) {
            p.folderId = '';
            await DB.put('notes', p);
          }
          await DB.remove('noteFolders', activeFolder.id);
          state.noteFolders = state.noteFolders.filter((x) => x.id !== activeFolder.id);
          ui.nFolderId = '';
          ui.nMode = 'home';
          toast('Folder deleted. Pages moved to General.', 'warn');
          rerender();
        }
      ));
    }

    // Bind full block editor if viewing a page
    if (mode === 'page' && activePage) {
      const blocksWrap = el.querySelector('#nw-blocks');
      const slashMenu = el.querySelector('#nw-slash-menu');
      let slashIdx = null;
      let slashSel = 0;

      const closeSlash = () => { slashIdx = null; if (slashMenu) slashMenu.hidden = true; };

      const autoGrow = (ta) => {
        if (!ta) return;
        ta.style.height = 'auto';
        ta.style.height = `${Math.max(26, ta.scrollHeight)}px`;
      };

      const focusBlock = (idx, toEnd = true) => {
        const ta = blocksWrap.querySelector(`[data-b-input="${idx}"]`);
        if (ta) {
          ta.focus();
          const pos = toEnd ? ta.value.length : 0;
          try { ta.setSelectionRange(pos, pos); } catch {}
        }
      };

      const openSlash = (idx, anchorEl, filter = '') => {
        const f = filter.toLowerCase();
        const items = BLOCK_TYPES.filter((bt) => !f || bt.label.toLowerCase().includes(f) || bt.type.includes(f) || bt.desc.toLowerCase().includes(f));
        if (!items.length) { closeSlash(); return; }
        slashIdx = idx;
        slashSel = 0;
        slashMenu.innerHTML = items.map((bt, i) => `
          <button type="button" class="nw-slash-item ${i === 0 ? 'sel' : ''}" data-sl-type="${bt.type}">
            <span class="nw-slash-ic">${bt.icon}</span>
            <span><strong>${bt.label}</strong><small>${bt.desc}</small></span>
          </button>
        `).join('');
        const rect = anchorEl.getBoundingClientRect();
        const parentRect = el.querySelector('.nw-editor-wrap').getBoundingClientRect();
        slashMenu.style.top = `${Math.max(48, rect.bottom - parentRect.top + 4)}px`;
        slashMenu.style.left = `${Math.max(12, Math.min(rect.left - parentRect.left, parentRect.width - 248))}px`;
        slashMenu.hidden = false;

        slashMenu.querySelectorAll('[data-sl-type]').forEach((btn) => btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
          applyBlockType(idx, btn.getAttribute('data-sl-type'));
        }));
      };

      const applyBlockType = (idx, newType) => {
        const b = activePage.blocks[idx];
        if (!b) return;
        b.type = newType;
        if (newType === 'divider') b.text = '';
        else if (b.text.startsWith('/')) b.text = '';
        closeSlash();
        if (newType === 'divider' && idx === activePage.blocks.length - 1) {
          activePage.blocks.push(makeBlock('text', ''));
        }
        renderBlocks();
        schedulePageSave(activePage);
        focusBlock(newType === 'divider' ? Math.min(idx + 1, activePage.blocks.length - 1) : idx);
      };

      const renderBlocks = () => {
        let numCounter = 0;
        blocksWrap.innerHTML = activePage.blocks.map((b, i) => {
          if (b.type === 'number') numCounter++; else numCounter = 0;
          const isDivider = b.type === 'divider';
          const phMap = {
            h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3',
            bullet: 'List item...', number: 'List item...',
            todo: 'To-do item...', quote: 'Write a quote...',
            callout: 'Key insight or reminder...', code: 'Write code or raw script...',
            text: "Write anything, or type '/' for commands..."
          };
          let prefix = '';
          if (b.type === 'bullet') prefix = '<span class="nw-prefix bullet">•</span>';
          else if (b.type === 'number') prefix = `<span class="nw-prefix num mono">${numCounter}.</span>`;
          else if (b.type === 'todo') prefix = `<input type="checkbox" class="nw-todo-cb" data-b-check="${i}" ${b.checked ? 'checked' : ''} />`;
          else if (b.type === 'callout') prefix = '<span class="nw-prefix callout">💡</span>';

          const bodyEl = isDivider
            ? '<div class="nw-divider-line"></div>'
            : `<textarea class="nw-b-input type-${b.type} ${b.type === 'todo' && b.checked ? 'done' : ''}" rows="1" data-b-input="${i}" placeholder="${phMap[b.type] || phMap.text}">${esc(b.text || '')}</textarea>`;

          return `
            <div class="nw-block row-${b.type}" data-b-row="${i}">
              <div class="nw-block-tools">
                <button type="button" data-b-add="${i}" title="Add block below">+</button>
                <button type="button" data-b-up="${i}" title="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" data-b-dn="${i}" title="Move down" ${i === activePage.blocks.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" data-b-del="${i}" title="Delete block">×</button>
              </div>
              <div class="nw-block-content">
                ${prefix}
                ${bodyEl}
              </div>
            </div>
          `;
        }).join('');

        blocksWrap.querySelectorAll('textarea').forEach((ta) => {
          autoGrow(ta);
          const idx = Number(ta.getAttribute('data-b-input'));

          ta.addEventListener('input', () => {
            const val = ta.value;
            const b = activePage.blocks[idx];

            // Notion-style Markdown shortcuts at line start
            if (b.type === 'text') {
              if (val === '# ') { b.type = 'h1'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '## ') { b.type = 'h2'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '### ') { b.type = 'h3'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '- ' || val === '* ') { b.type = 'bullet'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '1. ') { b.type = 'number'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '[] ' || val === '[ ] ') { b.type = 'todo'; b.text = ''; b.checked = false; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '> ') { b.type = 'quote'; b.text = ''; renderBlocks(); schedulePageSave(activePage); focusBlock(idx); return; }
              if (val === '---') { applyBlockType(idx, 'divider'); return; }
            }

            b.text = val;
            autoGrow(ta);
            if (val.startsWith('/') && !val.includes(' ') && val.length <= 16) {
              openSlash(idx, ta, val.slice(1));
            } else if (slashIdx === idx) {
              closeSlash();
            }
            schedulePageSave(activePage);
          });

          ta.addEventListener('keydown', (e) => {
            const b = activePage.blocks[idx];
            if (slashIdx === idx && !slashMenu.hidden) {
              const items = [...slashMenu.querySelectorAll('[data-sl-type]')];
              if (e.key === 'ArrowDown') { e.preventDefault(); slashSel = (slashSel + 1) % items.length; items.forEach((x, j) => x.classList.toggle('sel', j === slashSel)); return; }
              if (e.key === 'ArrowUp') { e.preventDefault(); slashSel = (slashSel - 1 + items.length) % items.length; items.forEach((x, j) => x.classList.toggle('sel', j === slashSel)); return; }
              if (e.key === 'Enter') { e.preventDefault(); const t = items[slashSel]?.getAttribute('data-sl-type'); if (t) applyBlockType(idx, t); return; }
              if (e.key === 'Escape') { e.preventDefault(); closeSlash(); return; }
            }
            if (e.key === 'Enter' && !e.shiftKey && b.type !== 'code') {
              e.preventDefault();
              if ((b.type === 'bullet' || b.type === 'number' || b.type === 'todo') && !b.text.trim()) {
                b.type = 'text';
                renderBlocks();
                schedulePageSave(activePage);
                focusBlock(idx);
                return;
              }
              const pos = ta.selectionStart ?? b.text.length;
              const left = b.text.slice(0, pos);
              const right = b.text.slice(pos);
              b.text = left;
              const nextType = ['bullet','number','todo'].includes(b.type) ? b.type : 'text';
              activePage.blocks.splice(idx + 1, 0, makeBlock(nextType, right));
              renderBlocks();
              schedulePageSave(activePage);
              focusBlock(idx + 1, false);
              return;
            }
            if (e.key === 'Backspace' && b.text === '' && activePage.blocks.length > 1) {
              e.preventDefault();
              activePage.blocks.splice(idx, 1);
              renderBlocks();
              schedulePageSave(activePage);
              focusBlock(Math.max(0, idx - 1));
              return;
            }
            if (e.key === 'ArrowUp' && ta.selectionStart === 0 && idx > 0) {
              focusBlock(idx - 1, true);
            }
            if (e.key === 'ArrowDown' && ta.selectionEnd === b.text.length && idx < activePage.blocks.length - 1) {
              focusBlock(idx + 1, false);
            }
          });
        });

        blocksWrap.querySelectorAll('[data-b-check]').forEach((cb) => cb.addEventListener('change', () => {
          const i = Number(cb.getAttribute('data-b-check'));
          activePage.blocks[i].checked = cb.checked;
          const inp = blocksWrap.querySelector(`[data-b-input="${i}"]`);
          if (inp) inp.classList.toggle('done', cb.checked);
          schedulePageSave(activePage);
        }));
        blocksWrap.querySelectorAll('[data-b-add]').forEach((btn) => btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-b-add'));
          activePage.blocks.splice(i + 1, 0, makeBlock('text', ''));
          renderBlocks(); schedulePageSave(activePage); focusBlock(i + 1);
        }));
        blocksWrap.querySelectorAll('[data-b-up]').forEach((btn) => btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-b-up'));
          if (i <= 0) return;
          const [it] = activePage.blocks.splice(i, 1);
          activePage.blocks.splice(i - 1, 0, it);
          renderBlocks(); schedulePageSave(activePage);
        }));
        blocksWrap.querySelectorAll('[data-b-dn]').forEach((btn) => btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-b-dn'));
          if (i >= activePage.blocks.length - 1) return;
          const [it] = activePage.blocks.splice(i, 1);
          activePage.blocks.splice(i + 1, 0, it);
          renderBlocks(); schedulePageSave(activePage);
        }));
        blocksWrap.querySelectorAll('[data-b-del]').forEach((btn) => btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-b-del'));
          if (activePage.blocks.length === 1) { activePage.blocks[0] = makeBlock('text', ''); }
          else { activePage.blocks.splice(i, 1); }
          renderBlocks(); schedulePageSave(activePage);
        }));
      };

      renderBlocks();

      // Title input (live auto-save, enter jumps to first block!)
      const titleInp = el.querySelector('#nw-title-input');
      titleInp?.addEventListener('input', () => {
        activePage.title = titleInp.value;
        schedulePageSave(activePage);
      });
      titleInp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); focusBlock(0, false); }
      });

      // Quick bottom add-block buttons
      el.querySelectorAll('[data-n-add-type]').forEach((btn) => btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-n-add-type');
        activePage.blocks.push(makeBlock(type, ''));
        if (type === 'divider') activePage.blocks.push(makeBlock('text', ''));
        renderBlocks();
        schedulePageSave(activePage);
        focusBlock(activePage.blocks.length - 1);
      }));

      // Emoji & Cover pickers
      const pop = el.querySelector('#nw-emoji-pop');
      el.querySelector('#nw-emoji-trigger')?.addEventListener('click', () => { pop.hidden = !pop.hidden; });
      el.querySelectorAll('[data-n-emoji]').forEach((btn) => btn.addEventListener('click', () => {
        activePage.icon = btn.getAttribute('data-n-emoji');
        el.querySelector('#nw-emoji-trigger').textContent = activePage.icon;
        pop.hidden = true;
        schedulePageSave(activePage);
      }));
      el.querySelectorAll('[data-n-cov]').forEach((btn) => btn.addEventListener('click', async () => {
        activePage.cover = btn.getAttribute('data-n-cov');
        await flushSave(DB);
        await DB.put('notes', activePage);
        rerender();
      }));

      // Toolbar actions
      el.querySelector('#nw-move-folder')?.addEventListener('change', async (e) => {
        activePage.folderId = e.target.value;
        await flushSave(DB);
        await DB.put('notes', activePage);
        toast('Moved page to ' + (folders.find((f) => f.id === activePage.folderId)?.name || 'General'));
        rerender();
      });
      el.querySelector('#nw-pin')?.addEventListener('click', async () => {
        activePage.pinned = !activePage.pinned;
        await flushSave(DB);
        await DB.put('notes', activePage);
        toast(activePage.pinned ? 'Pinned to top!' : 'Unpinned.');
        rerender();
      });
      el.querySelector('#nw-dup')?.addEventListener('click', async () => {
        await flushSave(DB);
        const copy = {
          ...activePage, id: uid('p'),
          title: `${activePage.title || 'Untitled'} (Copy)`,
          blocks: activePage.blocks.map((b) => ({ ...b, id: uid('b') })),
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        };
        await DB.put('notes', copy);
        state.notes.push(copy);
        ui.nPageId = copy.id;
        updateJournalTabBadge();
        toast('Page duplicated!');
        rerender();
      });
      el.querySelector('#nw-export-md')?.addEventListener('click', () => {
        const md = toMarkdown(activePage);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
        a.download = `${(activePage.title || 'note').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'note'}.md`;
        a.click();
        toast('Exported as Markdown (.md)!');
      });
      el.querySelector('#nw-del-page')?.addEventListener('click', () => confirmAction(
        `Delete "${activePage.title || 'Untitled'}"?`,
        'This page and all its blocks will be permanently removed.',
        async () => {
          if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; pendingSave = null; }
          await DB.remove('notes', activePage.id);
          state.notes = state.notes.filter((x) => x.id !== activePage.id);
          ui.nPageId = state.notes[0]?.id || '';
          ui.nMode = ui.nPageId ? 'page' : 'home';
          updateJournalTabBadge();
          toast('Page deleted.', 'warn');
          rerender();
        }
      ));
    }
  };
})();
