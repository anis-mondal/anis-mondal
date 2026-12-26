(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const CACHE_KEY = 'al-qp-cache-v3';
  const CACHE_TTL = 15 * 60 * 1000;

  let open = false, statsCache = null, fetchP = null, lockedH = 134, userSlug = '8395618';
  let cardEl = null, hiddenNodes = [], btnEl = null, wrapEl = null;

  const STATUS_META = [
    { key: 'completed', label: 'Completed', dark: '#a6e3a1', light: '#2f8a4b' },
    { key: 'planning',  label: 'Planning',  dark: '#a5c8ff', light: '#356ac3' },
    { key: 'watching',  label: 'Watching',  dark: '#88e2cf', light: '#8a4fd0' },
    { key: 'dropped',   label: 'Dropped',   dark: '#f2a29b', light: '#c94c44' }
  ];

  const GENRE_COLORS = {
    dark: [
      { bg: '#3e5e84', fg: '#e5f1ff' },
      { bg: '#6e3f52', fg: '#ffe7ef' },
      { bg: '#6c5824', fg: '#fff3d4' },
      { bg: '#355f3d', fg: '#e4fae8' },
      { bg: '#2f6150', fg: '#e1faf1' },
      { bg: '#554778', fg: '#efeaff' },
      { bg: '#663f5b', fg: '#fde8f7' },
      { bg: '#6f4239', fg: '#ffebe6' },
      { bg: '#2f5d6b', fg: '#e1f6fc' },
      { bg: '#2c615f', fg: '#e0faf8' },
      { bg: '#6e452f', fg: '#ffede3' },
      { bg: '#5d5f2b', fg: '#f9fad9' },
      { bg: '#474e7a', fg: '#eaefff' }
    ],
    light: [
      { bg: '#cde2ff', fg: '#12335c' },
      { bg: '#ffd6e4', fg: '#591a31' },
      { bg: '#fae5ad', fg: '#4b3808' },
      { bg: '#caefd1', fg: '#144220' },
      { bg: '#c4efe2', fg: '#0f4134' },
      { bg: '#e3d9ff', fg: '#312159' },
      { bg: '#f7d6ef', fg: '#511c45' },
      { bg: '#ffd9d0', fg: '#5c2115' },
      { bg: '#c5ecf7', fg: '#103c4a' },
      { bg: '#c2f0ed', fg: '#0d403d' },
      { bg: '#f9dccb', fg: '#572a13' },
      { bg: '#ecefc2', fg: '#3f4210' },
      { bg: '#d8ddff', fg: '#20285c' }
    ]
  };

  function injectStyles() {
    if (document.getElementById('al-qp-css')) return;
    const st = document.createElement('style');
    st.id = 'al-qp-css';
    st.textContent =
      '.al-qp-hdr{display:flex!important;align-items:center!important;gap:10px;width:100%}' +
      '.al-qp-btn{margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:7px 12px 7px 13px;border-radius:999px;border:0;outline:none;background:var(--al-btn-bg,rgba(155,190,255,.18));color:var(--al-btn-fg,#b4ceff);font:inherit;font-size:.76rem;font-weight:760;line-height:1;cursor:pointer;flex:none;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.34,1.5,.64,1),border-radius .22s ease,background .22s ease,color .22s ease}' +
      '.al-qp-btn:active{transform:scale(.93);border-radius:14px}' +
      '.al-qp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .34s cubic-bezier(.34,1.56,.64,1)}' +
      '.al-qp-btn[aria-expanded="true"] svg{transform:rotate(180deg)}' +
      '.al-qp-wrap{display:none;width:100%;margin-top:12px}' +
      '.al-qp-wrap.on{display:block;animation:alFadeIn .26s cubic-bezier(.22,1,.36,1)}' +
      '@keyframes alFadeIn{from{opacity:0;transform:translate3d(0,6px,0) scale(.98)}to{opacity:1;transform:none}}' +
      '.al-box{--al-r:10px;display:flex;flex-direction:column;width:100%;overflow:hidden;box-sizing:border-box}' +
      '.al-stat-block{display:flex;flex-direction:column;gap:5px;flex:none}' +
      '.al-seg-bar{display:flex;align-items:center;gap:4px;width:100%;height:10px}' +
      '.al-seg-pill{height:100%;border-radius:999px;min-width:8px;transform-origin:left center;transition:transform .48s cubic-bezier(.22,1,.36,1)}' +
      '.al-leg{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:nowrap;overflow:hidden;font-size:.67rem;font-weight:680;line-height:1.1;color:var(--ink-muted);font-variant-numeric:tabular-nums}' +
      '.al-leg-it{display:inline-flex;align-items:center;gap:4px;min-width:0;white-space:nowrap}' +
      '.al-dot{width:7px;height:7px;border-radius:50%;flex:none}' +
      '.al-leg-num{color:var(--ink);font-weight:780}' +
      '.al-genres-wrap{position:relative;flex:1;min-height:0;margin-top:8px;padding:5px;box-sizing:border-box;border-radius:calc(var(--al-r) + 5px);background:color-mix(in srgb,var(--ink,#2b1f2d) 6.5%,transparent);overflow:hidden}' +
      '[data-theme="dark"] .al-genres-wrap{background:color-mix(in srgb,#ffffff 6.5%,transparent)}' +
      '.al-genres{height:100%;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scroll-snap-type:y proximity;display:flex;flex-direction:column;gap:5px;justify-content:flex-start;border-radius:var(--al-r);-webkit-clip-path:inset(0 round var(--al-r));clip-path:inset(0 round var(--al-r));scrollbar-width:none;-ms-overflow-style:none;touch-action:pan-y}' +
      '.al-genres::-webkit-scrollbar{display:none}' +
      '.al-g-row{position:relative;flex:none;height:20px;border-radius:var(--al-r);background:color-mix(in srgb,var(--ink,rgba(128,128,128,.5)) 8%,transparent);overflow:hidden;display:flex;align-items:center;scroll-snap-align:start}' +
      '.al-g-fill{height:100%;border-radius:var(--al-r);display:flex;align-items:center;justify-content:space-between;padding:0 9px;box-sizing:border-box;min-width:74px;white-space:nowrap;overflow:hidden;transition:width .52s cubic-bezier(.22,1,.36,1)}' +
      '.al-g-name{font-size:.70rem;font-weight:760;overflow:hidden;text-overflow:ellipsis;margin-right:6px}' +
      '.al-g-cnt{font-size:.68rem;font-weight:820;font-variant-numeric:tabular-nums;opacity:.92;flex:none}' +
      '.al-skel{display:flex;flex-direction:column;gap:8px;width:100%}' +
      '.al-skel span{display:block;border-radius:999px;background:linear-gradient(90deg,rgba(128,128,128,.14) 25%,rgba(128,128,128,.24) 50%,rgba(128,128,128,.14) 75%);background-size:200% 100%;animation:alShm 1.2s ease infinite}' +
      '@keyframes alShm{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
      '.al-qp-msg{height:100%;display:grid;place-items:center;padding:12px;text-align:center;font-size:.82rem;color:var(--ink-muted);border-radius:20px;background:var(--surf-hi,rgba(128,128,128,.10));box-sizing:border-box}' +
      '.al-qp-msg a{color:var(--al-btn-fg,var(--pri));font-weight:740;text-decoration:none}';
    document.head.appendChild(st);
  }
  function findAniListCard() {
    const link = document.querySelector('a[href*="anilist.co"], a[href*="/api/anilist"]');
    if (link) {
      const m = (link.getAttribute('href') || '').match(/anilist\.co\/user\/([a-zA-Z0-9_-]+)/i);
      if (m && m[1]) userSlug = m[1];
      const card = link.closest('.card, .social-card, .hobby-card, article, li, [class*="card"]') || link.parentElement;
      if (card) return card;
    }
    const heads = document.querySelectorAll('h2, h3, h4');
    for (let i = 0; i < heads.length; i++) {
      if (/anilist/i.test(heads[i].textContent || '')) {
        return heads[i].closest('.card, .social-card, .hobby-card, article, li, div');
      }
    }
    return null;
  }

  function syncCardThemeColors() {
    if (!cardEl || !btnEl) return;
    const ico = cardEl.querySelector('.m3-ico, .social-ico, .card-ico, [class*="ico"]');
    const visit = cardEl.querySelector('a[href*="anilist.co"], a[href*="/api/anilist"]');
    let bg = '', fg = '';
    if (ico) {
      const cs = getComputedStyle(ico);
      if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
        bg = cs.backgroundColor;
        fg = cs.color;
      }
    }
    if (!bg && visit) {
      const cs = getComputedStyle(visit);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      bg = isDark ? `color-mix(in srgb, ${cs.backgroundColor} 20%, transparent)` : `color-mix(in srgb, ${cs.backgroundColor} 32%, transparent)`;
      fg = isDark ? cs.backgroundColor : cs.color;
    }
    if (bg) btnEl.style.setProperty('--al-btn-bg', bg);
    if (fg) btnEl.style.setProperty('--al-btn-fg', fg);
    if (open && statsCache && wrapEl) renderPreview(wrapEl, statsCache, false);
  }

  function readCached(allowStale) {
    try {
      const raw = localStorage.getItem(CACHE_KEY + ':' + userSlug.toLowerCase());
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj && obj.data && obj.data.ok) {
        if (allowStale || (Date.now() - obj.ts) < CACHE_TTL) return obj;
      }
    } catch (_) {}
    return null;
  }

  function fetchFresh() {
    if (!fetchP) {
      fetchP = fetch('/api/anilist')
        .then((r) => (r.ok ? r.json() : { ok: false }))
        .then((d) => {
          if (d && d.ok) {
            statsCache = d;
            if (d.siteUrl && cardEl) {
              const a = cardEl.querySelector('a[href*="anilist.co"], a[href*="/api/anilist"]');
              if (a) a.href = d.siteUrl;
            }
            try { localStorage.setItem(CACHE_KEY + ':' + userSlug.toLowerCase(), JSON.stringify({ ts: Date.now(), data: d })); } catch (_) {}
          }
          return d && d.ok ? d : statsCache;
        })
        .catch(() => statsCache);
    }
    return fetchP;
  }

  function loadStats() {
    if (statsCache) return Promise.resolve(statsCache);
    const cached = readCached(true);
    if (cached) {
      statsCache = cached.data;
      if ((Date.now() - cached.ts) >= CACHE_TTL) fetchFresh();
      return Promise.resolve(statsCache);
    }
    return fetchFresh();
  }
  function renderPreview(container, data, animate = true) {
    container.innerHTML = '';
    if (!data || !data.ok) {
      container.innerHTML = `<div class="al-qp-msg" style="height:${lockedH}px"><span>Could not load AniList stats. <a href="/api/anilist?go=1" target="_blank" rel="noopener">Open AniList &rarr;</a></span></div>`;
      return;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const mode = isDark ? 'dark' : 'light';
    const st = data.statuses || {};
    const activeStatuses = STATUS_META.map((m, i) => ({
      ...m,
      color: m[mode],
      val: Number(st[m.key] || 0),
      ord: i
    })).sort((a, b) => (b.val - a.val) || (a.ord - b.ord));
    const sumSt = activeStatuses.reduce((acc, s) => acc + s.val, 0) || 1;

    const genres = (data.genres || [])
      .slice()
      .sort((a, b) => (Number(b.count || 0) - Number(a.count || 0)) || (Number(b.score || 0) - Number(a.score || 0)));
    const topCnt = genres.length ? Math.max(1, Number(genres[0].count || 1)) : 1;
    const gPal = GENRE_COLORS[mode];

    const compactLeg = (container.clientWidth || 300) < 310;
    const shortLbl = { completed: 'Done', planning: 'Plan', watching: 'Watch', dropped: 'Drop' };

    const box = document.createElement('div');
    box.className = 'al-box';
    box.style.height = lockedH + 'px';

    const segsHtml = activeStatuses
      .filter((s) => s.val > 0)
      .map((s) => {
        const flexVal = Math.max(0.03, s.val / sumSt);
        const initTf = (animate && !RM) ? 'transform:scaleX(0.01)' : '';
        return `<span class="al-seg-pill" style="flex:${flexVal.toFixed(4)};background:${s.color};${initTf}" title="${s.label}: ${s.val}"></span>`;
      })
      .join('');

    const legHtml = activeStatuses
      .map((s) => {
        const lbl = compactLeg ? shortLbl[s.key] : s.label;
        return `<span class="al-leg-it"><span class="al-dot" style="background:${s.color}"></span><span>${lbl}</span><span class="al-leg-num">${s.val}</span></span>`;
      })
      .join('');

    const genresHtml = genres
      .map((g, i) => {
        const col = gPal[i % gPal.length];
        const pct = Math.max(26, Math.min(100, Math.round((Number(g.count || 0) / topCnt) * 100)));
        const initW = (animate && !RM) ? '22%' : (pct + '%');
        return (
          `<div class="al-g-row">` +
            `<div class="al-g-fill" data-w="${pct}%" style="width:${initW};background:${col.bg};color:${col.fg}">` +
              `<span class="al-g-name">${g.name}</span>` +
              `<span class="al-g-cnt">${g.count}</span>` +
            `</div>` +
          `</div>`
        );
      })
      .join('');

    box.innerHTML =
      `<div class="al-stat-block">` +
        `<div class="al-seg-bar">${segsHtml}</div>` +
        `<div class="al-leg">${legHtml}</div>` +
      `</div>` +
      `<div class="al-genres-wrap"><div class="al-genres">${genresHtml}</div></div>`;
    container.appendChild(box);

    if (animate && !RM) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          box.querySelectorAll('.al-seg-pill').forEach((p) => { p.style.transform = 'scaleX(1)'; });
          box.querySelectorAll('.al-g-fill').forEach((f) => { f.style.width = f.getAttribute('data-w'); });
        });
      });
    }
  }

  function measureContentHeight(hdrRow) {
    if (!cardEl || !hdrRow) return 132;
    const cs = getComputedStyle(cardEl);
    const padB = parseFloat(cs.paddingBottom) || 20;
    const cardR = cardEl.getBoundingClientRect();
    const hdrR = hdrRow.getBoundingClientRect();
    const space = Math.round(cardR.bottom - padB - hdrR.bottom - 12);
    return Math.max(116, Math.min(148, space || 132));
  }

  function setPreviewOpen(next, hdrRow) {
    if (!cardEl || !btnEl || !wrapEl) return;
    if (next && !open) lockedH = measureContentHeight(hdrRow);
    open = !!next;
    btnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    hiddenNodes.forEach((n) => { n.style.display = open ? 'none' : ''; });
    wrapEl.classList.toggle('on', open);
    vibe(8);
    if (open) {
      if (statsCache) { renderPreview(wrapEl, statsCache, true); return; }
      wrapEl.innerHTML =
        `<div class="al-skel" style="height:${lockedH}px">` +
          `<span style="height:10px;width:100%"></span>` +
          `<span style="height:20px;width:96%"></span>` +
          `<span style="height:20px;width:82%"></span>` +
          `<span style="height:20px;width:68%"></span>` +
        `</div>`;
      loadStats().then((d) => { if (open) renderPreview(wrapEl, d, true); });
    }
  }

  function mount() {
    if (btnEl && btnEl.isConnected) return;
    cardEl = findAniListCard();
    if (!cardEl) return;
    injectStyles();

    const head = cardEl.querySelector('h2, h3, h4');
    if (!head) return;
    let hdrRow = head.parentElement;
    if (hdrRow === cardEl) {
      hdrRow = document.createElement('div');
      hdrRow.className = 'al-qp-hdr';
      cardEl.insertBefore(hdrRow, head);
      hdrRow.appendChild(head);
    } else {
      hdrRow.classList.add('al-qp-hdr');
    }

    btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.className = 'al-qp-btn';
    btnEl.setAttribute('aria-expanded', 'false');
    btnEl.innerHTML = '<span>Quick Preview</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>';
    hdrRow.appendChild(btnEl);

    hiddenNodes = [...cardEl.children].filter((ch) => ch !== hdrRow && !ch.contains(hdrRow) && !ch.classList.contains('al-qp-wrap'));
    wrapEl = document.createElement('div');
    wrapEl.className = 'al-qp-wrap';
    cardEl.appendChild(wrapEl);

    syncCardThemeColors();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => requestAnimationFrame(syncCardThemeColors))
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
    }

    btnEl.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      setPreviewOpen(!open, hdrRow);
    });

    setTimeout(() => loadStats(), 220);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
