/* URXMP — Zero-Dependency SVG Chart Toolkit */
window.URXMPCharts = (() => {
  function ringSVG(pct, size = 104, stroke = 9, color = '#10b981') {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(148,163,184,0.16)" stroke-width="${stroke}"/>
      <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c - (p/100)*c).toFixed(1)}" style="transition:stroke-dashoffset 0.45s cubic-bezier(.22,1,.36,1)"/>
    </svg>`;
  }

  function bindTips(container) {
    const tip = document.getElementById('chart-tooltip');
    if (!tip || !container) return;
    container.querySelectorAll('[data-tip]').forEach((el) => {
      el.addEventListener('mouseenter', (ev) => { tip.innerHTML = el.getAttribute('data-tip'); tip.hidden = false; move(ev); });
      el.addEventListener('mousemove', move);
      el.addEventListener('mouseleave', () => { tip.hidden = true; });
    });
    function move(ev) {
      let x = ev.clientX + 12, y = ev.clientY + 12;
      const rect = tip.getBoundingClientRect();
      if (x + rect.width > window.innerWidth - 10) x = ev.clientX - rect.width - 12;
      if (y + rect.height > window.innerHeight - 10) y = ev.clientY - rect.height - 12;
      tip.style.left = `${x}px`; tip.style.top = `${y}px`;
    }
  }

  function renderBar(container, items, opts = {}) {
    if (!container) return;
    if (!items?.length) {
      container.innerHTML = `<div class="empty-state"><strong>${opts.emptyTitle || 'No data yet'}</strong>${opts.emptyText || 'Log entries to populate this chart.'}</div>`;
      return;
    }
    const W = 720, H = opts.height || 200, pL = 42, pR = 14, pT = 18, pB = 34;
    const iw = W - pL - pR, ih = H - pT - pB;
    const maxV = Math.max(opts.max || 1, ...items.map((x) => Number(x.value) || 0));
    const slot = iw / items.length, bw = Math.max(3, Math.min(42, slot * 0.6));
    const fmt = opts.fmt || ((v) => String(Math.round(v * 10) / 10));
    const every = Math.max(1, Math.ceil(items.length / 12));

    let grid = '';
    for (let k = 0; k <= 4; k++) {
      const y = pT + ih - (k / 4) * ih;
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 4"/>`;
      grid += `<text x="${pL - 6}" y="${y + 4}" text-anchor="end" fill="currentColor" fill-opacity="0.48" font-size="10" font-family="var(--font-mono)">${fmt((maxV / 4) * k)}</text>`;
    }
    let bars = '';
    items.forEach((it, i) => {
      const v = Math.max(0, Number(it.value) || 0);
      const h = v > 0 ? Math.max(3, (v / maxV) * ih) : 2;
      const x = pL + i * slot + (slot - bw) / 2, y = pT + ih - h;
      const tip = (it.tip || `<strong>${it.label}</strong><br>${fmt(v)}`).replace(/"/g, '&quot;');
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="${bw > 8 ? 5 : 2}" fill="${it.color || opts.color || '#f59e0b'}" fill-opacity="${v > 0 ? 0.86 : 0.14}" data-tip="${tip}" style="cursor:pointer"/>`;
      if (i % every === 0 || i === items.length - 1) {
        bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="9.5" font-family="var(--font-mono)">${it.label.length > 10 ? it.label.slice(0,9)+'…' : it.label}</text>`;
      }
    });
    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${grid}${bars}<line x1="${pL}" y1="${pT + ih}" x2="${W - pR}" y2="${pT + ih}" stroke="currentColor" stroke-opacity="0.16"/></svg>`;
    bindTips(container);
  }

  function renderMultiLine(container, labels, series, opts = {}) {
    if (!container) return;
    const anyValid = series.some((s) => s.values.some((v) => v !== null && v !== undefined));
    if (!anyValid) {
      container.innerHTML = `<div class="empty-state"><strong>${opts.emptyTitle || 'No data logged yet'}</strong>${opts.emptyText || 'Save entries to plot daily trends.'}</div>`;
      return;
    }
    const W = 760, H = opts.height || 215, pL = 38, pR = 14, pT = 18, pB = 34;
    const iw = W - pL - pR, ih = H - pT - pB;
    const minV = opts.min ?? 0, maxV = opts.max ?? 5;
    const span = Math.max(0.001, maxV - minV);
    const xAt = (i) => labels.length > 1 ? pL + (i / (labels.length - 1)) * iw : pL + iw / 2;
    const yAt = (v) => pT + ih - ((v - minV) / span) * ih;
    const every = Math.max(1, Math.ceil(labels.length / 10));

    let grid = '';
    const steps = opts.ySteps || 4;
    for (let k = 0; k <= steps; k++) {
      const val = minV + (span / steps) * k, y = yAt(val);
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="currentColor" stroke-opacity="0.08" stroke-dasharray="3 4"/>`;
      grid += `<text x="${pL - 6}" y="${y + 4}" text-anchor="end" fill="currentColor" fill-opacity="0.5" font-size="10" font-family="var(--font-mono)">${opts.fmt ? opts.fmt(val) : Math.round(val)}</text>`;
    }

    let paths = '', dots = '';
    series.forEach((s) => {
      let d = '', inSeg = false;
      s.values.forEach((v, i) => {
        if (v === null || v === undefined) { inSeg = false; return; }
        const x = xAt(i), y = yAt(v);
        d += inSeg ? ` L ${x.toFixed(1)} ${y.toFixed(1)}` : `M ${x.toFixed(1)} ${y.toFixed(1)}`;
        inSeg = true;
        if (labels.length <= 62) {
          const tip = `<strong>${labels[i]}</strong><br>${s.name}: ${opts.fmt ? opts.fmt(v) : v}`.replace(/"/g, '&quot;');
          dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${labels.length <= 32 ? 3.5 : 2.3}" fill="${s.color}" stroke="var(--surface)" stroke-width="1.4" data-tip="${tip}" style="cursor:pointer"/>`;
        }
      });
      if (d) paths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    });

    let xLbl = '';
    labels.forEach((l, i) => {
      if (i % every === 0 || i === labels.length - 1) {
        xLbl += `<text x="${xAt(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="currentColor" fill-opacity="0.55" font-size="9.5" font-family="var(--font-mono)">${l}</text>`;
      }
    });
    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${grid}${paths}${dots}<line x1="${pL}" y1="${pT + ih}" x2="${W - pR}" y2="${pT + ih}" stroke="currentColor" stroke-opacity="0.16"/>${xLbl}</svg>`;
    bindTips(container);
  }

  function renderHeatmap(container, days, opts = {}) {
    if (!container || !days?.length) return;
    const [sy, sm, sd] = days[0].iso.split('-').map(Number);
    const lead = new Date(sy, sm - 1, sd).getDay();
    const pref = opts.palette === 'journal' ? 'hm-j' : 'hm-l';
    let html = '';
    for (let i = 0; i < lead; i++) html += '<div class="hm-cell" style="opacity:0"></div>';
    days.forEach((d) => {
      html += `<div class="hm-cell ${d.level > 0 ? pref + d.level : ''}" data-tip="${(d.tip || d.iso).replace(/"/g, '&quot;')}" data-hdate="${d.iso}" style="cursor:pointer"></div>`;
    });
    container.innerHTML = `<div class="heatmap-grid">${html}</div>`;
    bindTips(container);
    if (opts.onClick) {
      container.querySelectorAll('[data-hdate]').forEach((el) => el.addEventListener('click', () => opts.onClick(el.getAttribute('data-hdate'))));
    }
  }

  return { ringSVG, renderBar, renderMultiLine, renderHeatmap, bindTips };
})();
