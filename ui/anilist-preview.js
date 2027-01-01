(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const CACHE_KEY = 'al-qp-cache-v7';
  const CACHE_TTL = 15 * 60 * 1000;

  let open = false, statsCache = null, fetchP = null, lockedH = 148, userSlug = '8395618';
  let cardEl = null, hiddenNodes = [], btnEl = null, wrapEl = null, pillsSlot = null, pillsRO = null, pagerCleanup = null;
  let stageEl = null, normEl = null, dotsHost = null, hdrTopEl = null;
  let slideP = 0, slideV = 0, slideTgt = 0, slideRaf = 0, slideLt = 0;

  const STATUS_META = [
    { key: 'completed',  label: 'Completed',  short: 'Done',    dark: '#a6e3a1', light: '#2e8b47' },
    { key: 'planning',   label: 'Planning',   short: 'Plan',    dark: '#9cc2ff', light: '#3268c8' },
    { key: 'watching',   label: 'Watching',   short: 'Watch',   dark: '#64dfd6', light: '#008f9f' },
    { key: 'dropped',    label: 'Dropped',    short: 'Drop',    dark: '#f28fa3', light: '#cf3c56' },
    { key: 'paused',     label: 'Paused',     short: 'Pause',   dark: '#f4d86b', light: '#b38600' },
    { key: 'rewatching', label: 'Rewatching', short: 'Rewatch', dark: '#ffa05c', light: '#dc6214' }
  ];

  const GENRE_COLOR_MAP = {
    'drama':         { dark: ['#3e5e84', '#e5f1ff'], light: ['#cde2ff', '#12335c'] },
    'romance':       { dark: ['#6e3f52', '#ffe7ef'], light: ['#ffd6e4', '#591a31'] },
    'comedy':        { dark: ['#6c5824', '#fff3d4'], light: ['#fae5ad', '#4b3808'] },
    'slice of life': { dark: ['#355f3d', '#e4fae8'], light: ['#caefd1', '#144220'] },
    'adventure':     { dark: ['#2f6150', '#e1faf1'], light: ['#c4efe2', '#0f4134'] },
    'fantasy':       { dark: ['#554778', '#efeaff'], light: ['#e3d9ff', '#312159'] },
    'supernatural':  { dark: ['#663f5b', '#fde8f7'], light: ['#f7d6ef', '#511c45'] },
    'action':        { dark: ['#753e38', '#ffebe8'], light: ['#ffd8d2', '#5e1e17'] },
    'sci-fi':        { dark: ['#2c5d6e', '#e0f6ff'], light: ['#c4ebf8', '#0e3b4a'] },
    'mystery':       { dark: ['#2b615e', '#dffaf8'], light: ['#c1f0ed', '#0c3f3c'] },
    'ecchi':         { dark: ['#72472d', '#ffede0'], light: ['#fadbc6', '#572b12'] },
    'sports':        { dark: ['#596127', '#f7fad9'], light: ['#e8efc0', '#3a420e'] },
    'psychological': { dark: ['#454f7d', '#eaefff'], light: ['#d6dcff', '#1e2759'] },
    'horror':        { dark: ['#692f3a', '#ffe6eb'], light: ['#f7cad3', '#571220'] },
    'thriller':      { dark: ['#5c3c6b', '#f4e6ff'], light: ['#ebd4f7', '#441c57'] },
    'mecha':         { dark: ['#465b69', '#e6f2fa'], light: ['#d0e2ed', '#1e3442'] },
    'music':         { dark: ['#6e3b67', '#ffe6fb'], light: ['#f7cff2', '#52164a'] },
    'mahou shoujo':  { dark: ['#734461', '#ffe8f5'], light: ['#fcd4ec', '#591d42'] },
    'hentai':        { dark: ['#6b3d4a', '#ffe6ed'], light: ['#f5ced9', '#521828'] }
  };

  function genreColorFor(name, mode) {
    const key = String(name || '').trim().toLowerCase();
    const hit = GENRE_COLOR_MAP[key];
    if (hit && hit[mode]) return { bg: hit[mode][0], fg: hit[mode][1] };
    let h = 2166136261;
    for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
    const hue = Math.abs(h) % 360;
    return mode === 'dark'
      ? { bg: `hsl(${hue},36%,34%)`, fg: `hsl(${hue},85%,94%)` }
      : { bg: `hsl(${hue},72%,86%)`, fg: `hsl(${hue},58%,20%)` };
  }

  function formatWatchTime(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    if (m <= 0) return '0m';
    const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), rm = m % 60;
    if (d >= 1) return h > 0 ? `${d}d ${h}h` : `${d}d`;
    if (h >= 1) return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
    return `${rm}m`;
  }

  function formatGenreHours(mins) {
    const m = Math.max(0, Math.round(Number(mins) || 0));
    const h = Math.round(m / 60);
    if (h >= 1) return `${h.toLocaleString()} h`;
    return `${m} m`;
  }

  function formatEpisodes(eps) {
    const n = Math.max(0, Math.round(Number(eps) || 0));
    if (n >= 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k ep`;
    return `${n.toLocaleString()} ep`;
  }

  function computeLevel(data) {
    if (data && Number(data.level) > 0) return Math.round(Number(data.level));
    const eps = Number(data && data.episodesWatched) || 0;
    const mins = Number(data && data.minutesWatched) || 0;
    if (eps > 0) return Math.max(1, Math.floor(Math.sqrt(eps / 20)));
    if (mins > 0) return Math.max(1, Math.floor(mins / 6000));
    return 0;
  }
  function injectStyles() {
    const old = document.getElementById('al-qp-css');
    if (old) old.remove();
    const st = document.createElement('style');
    st.id = 'al-qp-css';
    st.textContent =
      '.al-qp-hdr{display:flex!important;align-items:center!important;gap:14px;width:100%}' +
      '.al-hdr-col{display:flex;flex-direction:column;justify-content:center;align-self:stretch;flex:1;min-width:0}' +
      '.al-hdr-top{position:relative;display:flex;align-items:center;gap:8px;width:100%;min-width:0;will-change:transform}' +
      '.al-pills-slot{position:absolute;left:0;right:0;top:calc(100% + 7px);width:100%;min-width:0;opacity:0;visibility:hidden;pointer-events:none;will-change:transform,opacity}' +
      '.al-pills-slot.on{visibility:visible;pointer-events:auto}' +
      '.al-qp-btn{margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:7px 12px 7px 13px;border-radius:999px;border:0;outline:none;background:var(--al-btn-bg,rgba(155,190,255,.18));color:var(--al-btn-fg,#b4ceff);font:inherit;font-size:.76rem;font-weight:760;line-height:1;cursor:pointer;flex:none;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.34,1.5,.64,1),border-radius .22s ease,background .22s ease,color .22s ease}' +
      '.al-qp-btn:active{transform:scale(.93);border-radius:14px}' +
      '.al-qp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .34s cubic-bezier(.34,1.56,.64,1)}' +
      '.al-qp-btn[aria-expanded="true"] svg{transform:rotate(180deg)}' +
      '.al-stage{position:relative;z-index:1;width:100%;border-radius:0;overflow:visible;box-sizing:border-box}' +
      '.al-stage.is-anim{overflow:hidden}' +
      '.al-norm{display:flex;flex-direction:column;gap:14px;width:100%;will-change:transform,opacity}' +
      '.al-norm.is-abs{position:absolute;inset:0;width:100%}' +
      '.al-qp-wrap{display:none;position:absolute;inset:0;width:100%;margin-top:0}' +
      '.al-qp-wrap.on{display:block}' +
      '.al-dots-host{position:absolute;left:0;right:0;bottom:9px;z-index:3;display:none;justify-content:center;pointer-events:auto;will-change:transform,opacity}' +
      '.al-dots-host.on{display:flex}' +
      '.al-box{--al-r:10px;display:flex;flex-direction:column;width:100%;overflow:hidden;box-sizing:border-box}' +
      '.al-pills{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;width:100%;margin:0;flex:none;box-sizing:border-box}' +
      '.al-pills[data-cols="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}' +
      '.al-pills[data-cols="1"]{grid-template-columns:minmax(0,1fr)}' +
      '.al-pills.is-measuring{display:flex!important;flex-wrap:nowrap!important;width:100%!important}' +
      '.al-pills.is-measuring .al-pill{flex:0 0 auto!important;width:max-content!important;display:inline-flex!important}' +
      '.al-pill{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:17px;padding:0 6px;border-radius:999px;font-size:.59rem;font-weight:760;line-height:1;white-space:nowrap;overflow:hidden;box-sizing:border-box;font-variant-numeric:tabular-nums;transition:background-color .22s ease,color .22s ease}' +
      '.al-pill svg{width:9.5px;height:9.5px;flex:none;fill:currentColor;opacity:.92}' +
      '.al-pill.p-lvl{background:#e5dcff;color:#382366}' +
      '.al-pill.p-time{background:#fde7bd;color:#543700}' +
      '.al-pill.p-eps{background:#c8f2eb;color:#0b453e}' +
      'html[data-theme="dark"] .al-pill.p-lvl{background:#3d3560;color:#ece6ff}' +
      'html[data-theme="dark"] .al-pill.p-time{background:#543f1c;color:#ffebc2}' +
      'html[data-theme="dark"] .al-pill.p-eps{background:#204a46;color:#d2f7f1}' +
      '.al-pills[data-cols="2"] .al-pill:nth-child(n+3){display:none!important}' +
      '.al-pills[data-cols="1"] .al-pill:nth-child(n+2){display:none!important}' +
      '.al-pills[data-cols="2"] .al-pill{padding:0 8px;font-variation-settings:"wght" calc(var(--f-wght,450) + 230),"ROND" var(--f-rond,100),"wdth" clamp(122,calc(var(--f-wdth,110) + 16),150),"GRAD" var(--f-grad,0),"slnt" var(--f-slnt,0),"opsz" 18}' +
      '.al-pills[data-cols="1"] .al-pill{padding:0 10px;font-variation-settings:"wght" calc(var(--f-wght,450) + 230),"ROND" var(--f-rond,100),"wdth" clamp(132,calc(var(--f-wdth,110) + 26),150),"GRAD" var(--f-grad,0),"slnt" var(--f-slnt,0),"opsz" 18}' +
      '.al-stat-block{display:flex;flex-direction:column;gap:5px;flex:none}' +
      '.al-seg-bar{display:flex;align-items:center;gap:4px;width:100%;height:10px}' +
      '.al-seg-pill{height:100%;border-radius:999px;min-width:8px;transform-origin:left center;transition:transform .48s cubic-bezier(.22,1,.36,1)}' +
      '.al-leg{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;font-size:.65rem;font-weight:680;line-height:1.15;color:var(--ink-muted);font-variant-numeric:tabular-nums}' +
      '.al-leg::-webkit-scrollbar{display:none}' +
      '.al-leg-it{display:inline-flex;align-items:center;gap:3.5px;flex:none;white-space:nowrap}' +
      '.al-dot{width:7px;height:7px;border-radius:50%;flex:none}' +
      '.al-leg-num{color:var(--ink);font-weight:780}' +
      '.al-gpager{position:relative;flex:1;min-height:0;margin-top:8px;width:100%;border-radius:calc(var(--al-r) + 5px);overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}' +
      '.al-gpager.is-moving{-webkit-clip-path:inset(0 round calc(var(--al-r) + 5px));clip-path:inset(0 round calc(var(--al-r) + 5px))}' +
      '.al-gpager.is-drag{cursor:grabbing}' +
      '.al-gtrack{display:flex;gap:10px;height:100%;width:100%}' +
      '.al-gslide{flex:0 0 100%;width:100%;height:100%;box-sizing:border-box;padding-right:0}' +
      '.al-genres-wrap{position:relative;height:100%;padding:5px;box-sizing:border-box;border-radius:calc(var(--al-r) + 5px);background:color-mix(in srgb,color-mix(in srgb,var(--surf-highest,#e1dce9) 82%,var(--pri,#6e5191)) 46%,transparent);-webkit-backdrop-filter:blur(22px) saturate(190%) brightness(.97);backdrop-filter:blur(22px) saturate(190%) brightness(.97);border:none;outline:none;box-shadow:none;overflow:hidden}' +
      '[data-theme="dark"] .al-genres-wrap{background:color-mix(in srgb,var(--surf-high,#251f25) 48%,transparent);-webkit-backdrop-filter:blur(24px) saturate(200%) brightness(1.12);backdrop-filter:blur(24px) saturate(200%) brightness(1.12);border:none;outline:none;box-shadow:none}' +
      '.al-genres{height:100%;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scroll-snap-type:y proximity;display:flex;flex-direction:column;gap:5px;justify-content:flex-start;border-radius:var(--al-r);-webkit-clip-path:inset(0 round var(--al-r));clip-path:inset(0 round var(--al-r));scrollbar-width:none;-ms-overflow-style:none;touch-action:pan-y}' +
      '.al-genres::-webkit-scrollbar{display:none}' +
      '.al-g-row{position:relative;flex:none;height:19px;border-radius:var(--al-r);background:color-mix(in srgb,var(--ink,rgba(128,128,128,.5)) 11%,transparent);border:none;outline:none;box-shadow:none;overflow:hidden;display:flex;align-items:center;scroll-snap-align:start}' +
      '[data-theme="dark"] .al-g-row{background:color-mix(in srgb,#ffffff 12%,transparent)}' +
      '.al-g-fill{height:100%;border-radius:var(--al-r);display:flex;align-items:center;justify-content:space-between;padding:0 9px;box-sizing:border-box;min-width:78px;white-space:nowrap;overflow:hidden;transition:width .52s cubic-bezier(.34,1.35,.64,1)}' +
      '.al-g-name{font-size:.69rem;font-weight:760;overflow:hidden;text-overflow:ellipsis;margin-right:6px}' +
      '.al-g-cnt{font-size:.67rem;font-weight:820;font-variant-numeric:tabular-nums;opacity:.92;flex:none}' +
      '.al-gdots{display:flex;align-items:center;justify-content:center;gap:6px;margin:0;height:6px;flex:none}' +
      '.al-gdot{border:0;padding:0;height:6px;width:6px;border-radius:999px;background:color-mix(in srgb,var(--ink,#888) 28%,transparent);cursor:pointer;will-change:width,background-color;-webkit-tap-highlight-color:transparent;touch-action:manipulation}' +
      '.al-gdot.on{background:var(--al-btn-fg,var(--pri,#9cc2ff))}' +
      '.al-skel{display:flex;flex-direction:column;gap:7px;width:100%}' +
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
        bg = cs.backgroundColor; fg = cs.color;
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

  function syncProfileLink(d) {
    if (!d || !cardEl) return;
    const href = d.user ? ('https://anilist.co/user/' + encodeURIComponent(d.user) + '/') : d.siteUrl;
    if (!href) return;
    const a = cardEl.querySelector('a[href*="anilist.co"], a[href*="/api/anilist"]');
    if (a) a.href = href;
  }

  async function enrichFromAniListGraphQL(d) {
    if (!d || !d.ok) return d;
    const hasMins = Number(d.minutesWatched) > 0 && Number(d.episodesWatched) > 0;
    const hasGenreHrs = Array.isArray(d.genres) && d.genres.some((g) => Number(g.minutesWatched) > 0);
    if (hasMins && hasGenreHrs) return d;

    const handle = d.user || userSlug;
    if (!handle) return d;
    const isNum = /^\d+$/.test(String(handle));
    const query = isNum
      ? 'query($id:Int){User(id:$id){name statistics{anime{count episodesWatched minutesWatched genres{genre count minutesWatched meanScore}}}}}'
      : 'query($name:String){User(name:$name){name statistics{anime{count episodesWatched minutesWatched genres{genre count minutesWatched meanScore}}}}}';
    const variables = isNum ? { id: Number(handle) } : { name: String(handle) };

    try {
      const r = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query, variables })
      });
      if (!r.ok) return d;
      const j = await r.json();
      const u = j && j.data && j.data.User;
      const a = u && u.statistics && u.statistics.anime;
      if (a) {
        d.episodesWatched = Number(a.episodesWatched || 0);
        d.minutesWatched = Number(a.minutesWatched || 0);
        d.animeCount = Number(a.count || 0);
        if (!d.user && u.name) d.user = u.name;
        if (Array.isArray(a.genres) && a.genres.length) {
          d.genres = a.genres.map((g) => ({
            name: g.genre,
            count: Number(g.count || 0),
            minutesWatched: Number(g.minutesWatched || 0),
            score: Number(g.meanScore || 0)
          }));
        }
      }
    } catch (_) {}
    return d;
  }

  function fetchFresh() {
    if (!fetchP) {
      fetchP = fetch('/api/anilist')
        .then((r) => (r.ok ? r.json() : { ok: false }))
        .then((d) => enrichFromAniListGraphQL(d))
        .then((d) => {
          if (d && d.ok) {
            statsCache = d;
            syncProfileLink(d);
            try { localStorage.setItem(CACHE_KEY + ':' + userSlug.toLowerCase(), JSON.stringify({ ts: Date.now(), data: d })); } catch (_) {}
            if (open && wrapEl) renderPreview(wrapEl, d, false);
          }
          return d && d.ok ? d : statsCache;
        })
        .catch(() => statsCache)
        .finally(() => { fetchP = null; });
    }
    return fetchP;
  }

  function loadStats() {
    if (statsCache) return Promise.resolve(statsCache);
    const cached = readCached(true);
    if (cached) {
      statsCache = cached.data;
      syncProfileLink(statsCache);
      const hasFull = Number(statsCache.minutesWatched) > 0 && Array.isArray(statsCache.genres) && statsCache.genres.some((g) => Number(g.minutesWatched) > 0);
      if (!hasFull || (Date.now() - cached.ts) >= CACHE_TTL) fetchFresh();
      return Promise.resolve(statsCache);
    }
    return fetchFresh();
  }
  function fitStatPills(row) {
    if (!row || !row.isConnected) return;
    const pills = [...row.querySelectorAll('.al-pill')];
    if (!pills.length) return;
    const avail = row.clientWidth;
    if (avail <= 0) return;

    row.classList.add('is-measuring');
    const widths = pills.map((p) => Math.ceil(p.getBoundingClientRect().width));
    row.classList.remove('is-measuring');

    const gap = 5;
    const need3 = pills.length >= 3 ? (widths[0] + widths[1] + widths[2] + gap * 2) : Infinity;
    const need2 = pills.length >= 2 ? (widths[0] + widths[1] + gap) : Infinity;

    let cols = 1;
    if (pills.length >= 3 && need3 <= avail - 1) cols = 3;
    else if (pills.length >= 2 && need2 <= avail - 1) cols = 2;
    row.setAttribute('data-cols', String(cols));

    if (cols === 1) {
      row.style.gridTemplateColumns = 'minmax(0,1fr)';
      return;
    }

    const activeW = widths.slice(0, cols);
    const sumW = activeW.reduce((a, b) => a + b, 0);
    const netAvail = Math.max(sumW, avail - gap * (cols - 1));
    const extraEach = Math.max(0, (netAvail - sumW) / cols);
    const minShare = cols === 3 ? 0.22 : 0.34;
    const maxShare = cols === 3 ? 0.46 : 0.66;

    const shares = activeW.map((w) => {
      const raw = (w + extraEach) / Math.max(1, netAvail);
      return Math.max(minShare, Math.min(maxShare, raw));
    });
    row.style.gridTemplateColumns = shares.map((s) => `minmax(0,${(s * 100).toFixed(2)}fr)`).join(' ');
  }

  function initGenrePager(pager, track, dots) {
    let page = 0, pos = 0, vel = 0, target = 0, raf = 0, lt = 0;
    let dragging = false, pid = -1, sx = 0, sy = 0, startPos = 0, lastX = 0, lastT = 0, vx = 0, locked = 0;
    let w0 = 20, v0 = 0, w1 = 6, v1 = 0;
    let animatedHours = false;

    const paint = (settled = false) => {
      const W = (pager.clientWidth || 280) + 10;
      pager.classList.toggle('is-moving', !settled || dragging);
      if (settled && !dragging) {
        track.style.transform = '';
        track.style.marginLeft = pos >= 0.5 ? `${(-W).toFixed(2)}px` : '0px';
      } else {
        track.style.marginLeft = '0px';
        track.style.transform = `translate3d(${(-pos * W).toFixed(2)}px,0,0)`;
      }
      if (dots[0]) {
        dots[0].style.width = `${Math.max(5.5, w0).toFixed(2)}px`;
        dots[0].classList.toggle('on', target === 0);
      }
      if (dots[1]) {
        dots[1].style.width = `${Math.max(5.5, w1).toFixed(2)}px`;
        dots[1].classList.toggle('on', target === 1);
      }
    };

    const tick = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000));
      lt = now;
      const tw0 = target === 0 ? 20 : 6;
      const tw1 = target === 1 ? 20 : 6;

      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        if (!dragging) {
          vel += ((target - pos) * 230 - vel * 19.5) * dt;
          pos += vel * dt;
        }
        v0 += ((tw0 - w0) * 260 - v0 * 16.5) * dt; w0 += v0 * dt;
        v1 += ((tw1 - w1) * 260 - v1 * 16.5) * dt; w1 += v1 * dt;
      }

      paint();
      const donePos = !dragging && Math.abs(target - pos) < 0.0015 && Math.abs(vel) < 0.008;
      const doneD0 = Math.abs(tw0 - w0) < 0.05 && Math.abs(v0) < 0.3;
      const doneD1 = Math.abs(tw1 - w1) < 0.05 && Math.abs(v1) < 0.3;
      if (donePos && doneD0 && doneD1) {
        pos = target; vel = 0; w0 = tw0; v0 = 0; w1 = tw1; v1 = 0;
        paint(true); raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (RM) {
        pos = target; vel = 0;
        w0 = target === 0 ? 20 : 6; w1 = target === 1 ? 20 : 6;
        v0 = v1 = 0; paint(true); return;
      }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(tick); }
    };

    const goTo = (nextPage) => {
      const np = nextPage ? 1 : 0;
      if (np !== page) vibe(6);
      page = np; target = np;
      if (np === 1 && !animatedHours) {
        animatedHours = true;
        const hrsSlide = track.children[1];
        if (hrsSlide && !RM) {
          requestAnimationFrame(() => {
            hrsSlide.querySelectorAll('.al-g-fill').forEach((f) => { f.style.width = f.getAttribute('data-w'); });
          });
        }
      }
      wake();
    };

    dots.forEach((d, idx) => d.addEventListener('click', (e) => { e.stopPropagation(); goTo(idx); }));

    pager.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      dragging = true; pid = e.pointerId; locked = 0;
      sx = lastX = e.clientX; sy = e.clientY;
      startPos = pos; vel = 0; vx = 0; lastT = performance.now();
    }, { passive: true });

    const onMove = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (locked === 0) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) { dragging = false; pid = -1; return; }
        if (Math.abs(dx) > 6) { locked = 1; pager.classList.add('is-drag'); wake(); }
        else return;
      }
      if (e.cancelable) e.preventDefault();
      const W = Math.max(120, (pager.clientWidth || 280) + 10);
      let next = startPos - dx / W;
      if (next < 0) next *= 0.28;
      else if (next > 1) next = 1 + (next - 1) * 0.28;
      const now = performance.now(), dt = Math.max(6, now - lastT) / 1000;
      vx = vx * 0.5 + (-(e.clientX - lastX) / W / dt) * 0.5;
      lastX = e.clientX; lastT = now;
      pos = next;
      const frac = Math.max(0, Math.min(1, pos));
      w0 = 20 - 14 * frac; w1 = 6 + 14 * frac;
      paint();
    };

    const onEnd = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = -1; pager.classList.remove('is-drag');
      if (locked !== 1) return;
      const dest = (pos + vx * 0.16) >= 0.48 ? 1 : 0;
      vel = Math.max(-5, Math.min(5, vx * 0.55));
      goTo(dest);
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd, { passive: true });
    window.addEventListener('pointercancel', onEnd, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => paint(!raf && !dragging)) : null;
    if (ro) ro.observe(pager);
    paint(true);

    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
    };
  }
  function renderPreview(container, data, animate = true) {
    if (pillsRO) { pillsRO.disconnect(); pillsRO = null; }
    if (pagerCleanup) { pagerCleanup(); pagerCleanup = null; }
    container.innerHTML = '';
    if (!data || !data.ok) {
      container.innerHTML = `<div class="al-qp-msg" style="height:${lockedH}px"><span>Could not load AniList stats. <a href="/api/anilist?go=1" target="_blank" rel="noopener">Open AniList &rarr;</a></span></div>`;
      return;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const mode = isDark ? 'dark' : 'light';
    const st = data.statuses || {};
    const activeStatuses = STATUS_META
      .map((m, i) => ({ ...m, color: m[mode], val: Number(st[m.key] || 0), ord: i }))
      .filter((s) => s.val > 0)
      .sort((a, b) => (b.val - a.val) || (a.ord - b.ord));
    const sumSt = activeStatuses.reduce((acc, s) => acc + s.val, 0) || 1;

    const genresByCount = (data.genres || [])
      .slice()
      .sort((a, b) => (Number(b.count || 0) - Number(a.count || 0)) || (Number(b.score || 0) - Number(a.score || 0)));
    const topCnt = genresByCount.length ? Math.max(1, Number(genresByCount[0].count || 1)) : 1;

    const genresByHrs = (data.genres || [])
      .filter((g) => Number(g.minutesWatched || 0) > 0)
      .slice()
      .sort((a, b) => Number(b.minutesWatched || 0) - Number(a.minutesWatched || 0));
    const topMins = genresByHrs.length ? Math.max(1, Number(genresByHrs[0].minutesWatched || 1)) : 1;

    const lvl = computeLevel(data), mins = Number(data.minutesWatched || 0), eps = Number(data.episodesWatched || 0);
    const pillsList = [];
    if (lvl > 0) {
      pillsList.push(`<span class="al-pill p-lvl" title="AniList Level ${lvl}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4c.5 0 .95.28 1.17.73l2.38 4.82 5.32.78c.49.07.88.41 1.03.88.15.47.02.98-.33 1.32l-3.85 3.75.91 5.3c.08.49-.12.98-.52 1.26-.4.29-.93.33-1.36.1L12 18.84l-4.75 2.5c-.44.23-.96.19-1.36-.1-.4-.29-.6-.78-.52-1.26l.91-5.3-3.85-3.75c-.35-.34-.48-.85-.33-1.32.15-.47.54-.81 1.03-.88l5.32-.78 2.38-4.82c.22-.45.67-.73 1.17-.73Z"/></svg><span>Lv ${lvl}</span></span>`);
    }
    if (mins > 0) {
      pillsList.push(`<span class="al-pill p-time" title="Watch Time: ${Math.round(mins / 60).toLocaleString()} hours"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6Zm.9 4.8a1 1 0 1 0-2 0v5.3c0 .34.17.66.45.84l3.5 2.3a1 1 0 1 0 1.1-1.67L12.9 11.75V7Z"/></svg><span>${formatWatchTime(mins)}</span></span>`);
    }
    if (eps > 0) {
      pillsList.push(`<span class="al-pill p-eps" title="Total Episodes: ${eps.toLocaleString()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Zm5.2 4.4c-.6-.35-1.35.09-1.35.78v4.64c0 .69.75 1.13 1.35.78l4.1-2.32c.62-.35.62-1.21 0-1.56l-4.1-2.32Z"/></svg><span>${formatEpisodes(eps)}</span></span>`);
    }
    const pillsHtml = pillsList.length ? `<div class="al-pills" data-cols="${pillsList.length}">${pillsList.join('')}</div>` : '';

    const segsHtml = activeStatuses.map((s) => {
      const f = Math.max(0.03, s.val / sumSt);
      return `<span class="al-seg-pill" style="flex:${f.toFixed(4)};background:${s.color};${(animate && !RM) ? 'transform:scaleX(0.01)' : ''}" title="${s.label}: ${s.val}"></span>`;
    }).join('');

    const legHtml = activeStatuses.map((s) =>
      `<span class="al-leg-it" title="${s.label}: ${s.val}"><span class="al-dot" style="background:${s.color}"></span><span>${s.short}</span><span class="al-leg-num">${s.val}</span></span>`
    ).join('');

    const buildRows = (list, valFn, maxVal, lblFn, deferAnim) => list.map((g) => {
      const col = genreColorFor(g.name, mode);
      const pct = Math.max(28, Math.min(100, Math.round((valFn(g) / maxVal) * 100)));
      const initW = (deferAnim && !RM) ? '22%' : (pct + '%');
      return `<div class="al-g-row"><div class="al-g-fill" data-w="${pct}%" style="width:${initW};background:${col.bg};color:${col.fg}"><span class="al-g-name">${g.name}</span><span class="al-g-cnt">${lblFn(g)}</span></div></div>`;
    }).join('');

    const countHtml = buildRows(genresByCount, (g) => Number(g.count || 0), topCnt, (g) => String(g.count), animate);
    const hasHrs = genresByHrs.length > 0;
    const hrsHtml = hasHrs ? buildRows(genresByHrs, (g) => Number(g.minutesWatched || 0), topMins, (g) => formatGenreHours(g.minutesWatched), true) : '';

    const box = document.createElement('div');
    box.className = 'al-box';
    box.style.height = lockedH + 'px';

    const pagerHtml = hasHrs
      ? `<div class="al-gpager"><div class="al-gtrack">` +
          `<div class="al-gslide"><div class="al-genres-wrap"><div class="al-genres">${countHtml}</div></div></div>` +
          `<div class="al-gslide"><div class="al-genres-wrap"><div class="al-genres">${hrsHtml}</div></div></div>` +
        `</div></div>`
      : `<div class="al-gpager"><div class="al-genres-wrap"><div class="al-genres">${countHtml}</div></div></div>`;

    box.innerHTML = `<div class="al-stat-block"><div class="al-seg-bar">${segsHtml}</div><div class="al-leg">${legHtml}</div></div>` + pagerHtml;
    container.appendChild(box);

    if (dotsHost) {
      dotsHost.innerHTML = '';
      if (hasHrs) {
        const dotsEl = document.createElement('div');
        dotsEl.className = 'al-gdots';
        dotsEl.setAttribute('role', 'tablist');
        dotsEl.setAttribute('aria-label', 'Genre charts');
        dotsEl.innerHTML =
          `<button type="button" class="al-gdot on" aria-label="Genres by titles"></button>` +
          `<button type="button" class="al-gdot" aria-label="Genres by watch hours"></button>`;
        dotsHost.appendChild(dotsEl);
        dotsHost.classList.toggle('on', open || slideP > 0.01);
      } else {
        dotsHost.classList.remove('on');
      }
    }

    if (pillsSlot) {
      pillsSlot.innerHTML = pillsHtml;
      const showP = open && !!pillsHtml;
      pillsSlot.classList.toggle('on', showP);
      if (showP && !slideRaf) {
        pillsSlot.style.opacity = '1';
        if (hdrTopEl) hdrTopEl.style.transform = 'translate3d(0,-11.5px,0)';
      }
    }
    const pillsRow = pillsSlot ? pillsSlot.querySelector('.al-pills') : null;
    if (pillsRow) {
      fitStatPills(pillsRow);
      requestAnimationFrame(() => fitStatPills(pillsRow));
      if (typeof ResizeObserver !== 'undefined') {
        pillsRO = new ResizeObserver(() => fitStatPills(pillsRow));
        pillsRO.observe(pillsRow);
      }
    }

    if (hasHrs) {
      const pager = box.querySelector('.al-gpager');
      const track = box.querySelector('.al-gtrack');
      const dots = dotsHost ? [...dotsHost.querySelectorAll('.al-gdot')] : [];
      if (pager && track && dots.length === 2) pagerCleanup = initGenrePager(pager, track, dots);
    }

    if (animate && !RM) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          box.querySelectorAll('.al-seg-pill').forEach((p) => { p.style.transform = 'scaleX(1)'; });
          const firstSlide = box.querySelector('.al-gslide') || box;
          firstSlide.querySelectorAll('.al-g-fill').forEach((f) => { f.style.width = f.getAttribute('data-w'); });
        });
      });
    }
  }

  function measureContentHeight(hdrRow) {
    if (!cardEl || !hdrRow) return 138;
    const cs = getComputedStyle(cardEl);
    const padB = parseFloat(cs.paddingBottom) || 24;
    const rowGap = parseFloat(cs.rowGap) || parseFloat(cs.gap) || 0;
    const space = Math.round(cardEl.getBoundingClientRect().bottom - padB - hdrRow.getBoundingClientRect().bottom - rowGap);
    return Math.max(114, Math.min(148, space || 134));
  }

  function paintSlide(p) {
    if (!stageEl || !normEl || !wrapEl) return;
    const c = Math.max(0, Math.min(1, p));
    const normY = p * 108, prevY = (p - 1) * 108;
    const normOp = Math.max(0, Math.min(1, 1 - c * 1.25));
    const prevOp = Math.max(0, Math.min(1, c * 1.25));
    normEl.style.transform = `translate3d(0,${normY.toFixed(2)}%,0)`;
    normEl.style.opacity = normOp.toFixed(3);
    normEl.style.filter = '';
    wrapEl.style.transform = `translate3d(0,${prevY.toFixed(2)}%,0)`;
    wrapEl.style.opacity = prevOp.toFixed(3);
    wrapEl.style.filter = '';
    const hasPills = !!(pillsSlot && pillsSlot.innerHTML);
    if (hdrTopEl) {
      const shift = hasPills ? 11.5 : 0;
      hdrTopEl.style.transform = shift ? `translate3d(0,${(-shift * p).toFixed(2)}px,0)` : '';
    }
    if (hasPills) {
      pillsSlot.style.opacity = prevOp.toFixed(3);
      pillsSlot.style.transform = `translate3d(0,${((1 - c) * 6).toFixed(2)}px,0)`;
    }
    if (dotsHost && dotsHost.innerHTML) {
      dotsHost.style.opacity = prevOp.toFixed(3);
      dotsHost.style.transform = `translate3d(0,${((1 - c) * 6).toFixed(2)}px,0)`;
    }
  }

  function stepSlide(now) {
    const fdt = Math.min(0.036, Math.max(0.002, (now - slideLt) / 1000));
    slideLt = now;
    let rem = fdt;
    while (rem > 0) {
      const dt = Math.min(0.004, rem); rem -= dt;
      slideV += ((slideTgt - slideP) * 185 - slideV * 17.6) * dt;
      slideP += slideV * dt;
    }
    paintSlide(slideP);
    if (Math.abs(slideTgt - slideP) < 0.0018 && Math.abs(slideV) < 0.012) {
      slideP = slideTgt; slideV = 0; slideRaf = 0;
      stageEl.classList.remove('is-anim');
      if (slideTgt === 1) {
        normEl.style.visibility = 'hidden'; normEl.style.pointerEvents = 'none';
        wrapEl.style.transform = ''; wrapEl.style.opacity = '1'; wrapEl.style.filter = ''; wrapEl.style.pointerEvents = 'auto';
        if (hdrTopEl) hdrTopEl.style.transform = (pillsSlot && pillsSlot.innerHTML) ? 'translate3d(0,-11.5px,0)' : '';
        if (pillsSlot) { pillsSlot.style.transform = ''; pillsSlot.style.opacity = '1'; }
        if (dotsHost) { dotsHost.style.transform = ''; dotsHost.style.opacity = ''; }
      } else {
        wrapEl.classList.remove('on'); wrapEl.style.transform = ''; wrapEl.style.filter = '';
        if (hdrTopEl) hdrTopEl.style.transform = '';
        if (pillsSlot) { pillsSlot.classList.remove('on'); pillsSlot.style.transform = ''; pillsSlot.style.opacity = '0'; }
        if (dotsHost) { dotsHost.classList.remove('on'); dotsHost.style.transform = ''; dotsHost.style.opacity = ''; }
        normEl.classList.remove('is-abs'); normEl.style.transform = ''; normEl.style.opacity = '';
        normEl.style.filter = ''; normEl.style.visibility = ''; normEl.style.pointerEvents = '';
        stageEl.style.height = '';
      }
      return;
    }
    slideRaf = requestAnimationFrame(stepSlide);
  }

  function setPreviewOpen(next, hdrRow) {
    if (!cardEl || !btnEl || !wrapEl || !stageEl || !normEl) return;
    const want = !!next;
    if (want && !open && slideP < 0.05) lockedH = measureContentHeight(hdrRow);
    open = want;
    btnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    vibe(8);

    if (open) {
      if (statsCache) renderPreview(wrapEl, statsCache, true);
      else {
        wrapEl.innerHTML = `<div class="al-skel" style="height:${lockedH}px"><span style="height:10px;width:100%"></span><span style="height:19px;width:92%"></span><span style="height:19px;width:76%"></span></div>`;
        loadStats().then((d) => { if (open) renderPreview(wrapEl, d, true); });
      }
    }

    if (RM) {
      cancelAnimationFrame(slideRaf); slideRaf = 0;
      slideP = slideTgt = open ? 1 : 0; slideV = 0;
      stageEl.classList.remove('is-anim');
      if (open) {
        stageEl.style.height = lockedH + 'px';
        normEl.classList.add('is-abs'); normEl.style.visibility = 'hidden'; normEl.style.pointerEvents = 'none';
        wrapEl.classList.add('on'); wrapEl.style.opacity = '1'; wrapEl.style.transform = ''; wrapEl.style.pointerEvents = 'auto';
        if (hdrTopEl && RM) hdrTopEl.style.transform = (open && pillsSlot && pillsSlot.innerHTML) ? 'translate3d(0,-11.5px,0)' : '';
        if (pillsSlot && pillsSlot.innerHTML) { pillsSlot.classList.add('on'); if (RM) pillsSlot.style.opacity = '1'; }
        if (dotsHost && dotsHost.innerHTML) dotsHost.classList.add('on');
      } else {
        wrapEl.classList.remove('on');
        if (hdrTopEl) hdrTopEl.style.transform = '';
        if (pillsSlot) { pillsSlot.classList.remove('on'); pillsSlot.style.opacity = '0'; }
        if (dotsHost) dotsHost.classList.remove('on');
        normEl.classList.remove('is-abs'); normEl.style.visibility = ''; normEl.style.pointerEvents = ''; normEl.style.opacity = ''; normEl.style.transform = '';
        stageEl.style.height = '';
      }
      return;
    }

    stageEl.style.height = lockedH + 'px';
    stageEl.classList.add('is-anim');
    normEl.classList.add('is-abs'); normEl.style.visibility = 'visible'; normEl.style.pointerEvents = open ? 'none' : 'auto';
    wrapEl.classList.add('on'); wrapEl.style.pointerEvents = open ? 'auto' : 'none';
    if (pillsSlot && pillsSlot.innerHTML) pillsSlot.classList.add('on');
    if (dotsHost && dotsHost.innerHTML) dotsHost.classList.add('on');
    slideTgt = open ? 1 : 0;
    paintSlide(slideP);
    if (!slideRaf) { slideLt = performance.now(); slideRaf = requestAnimationFrame(stepSlide); }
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
    } else hdrRow.classList.add('al-qp-hdr');

    btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.className = 'al-qp-btn';
    btnEl.setAttribute('aria-expanded', 'false');
    btnEl.innerHTML = '<span>Quick Preview</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>';

    const hdrCol = document.createElement('div');
    hdrCol.className = 'al-hdr-col';
    const hdrTop = document.createElement('div');
    hdrTop.className = 'al-hdr-top';
    hdrTopEl = hdrTop;
    hdrRow.insertBefore(hdrCol, head);
    hdrTop.appendChild(head);
    hdrTop.appendChild(btnEl);
    pillsSlot = document.createElement('div');
    pillsSlot.className = 'al-pills-slot';
    hdrTop.appendChild(pillsSlot);
    hdrCol.appendChild(hdrTop);

    hiddenNodes = [...cardEl.children].filter((ch) => ch !== hdrRow && !ch.contains(hdrRow) && !ch.classList.contains('soc-bg-shape') && !ch.classList.contains('al-stage') && !ch.classList.contains('al-dots-host') && !ch.classList.contains('al-qp-wrap'));
    stageEl = document.createElement('div');
    stageEl.className = 'al-stage';
    normEl = document.createElement('div');
    normEl.className = 'al-norm';
    hiddenNodes.forEach((n) => normEl.appendChild(n));
    wrapEl = document.createElement('div');
    wrapEl.className = 'al-qp-wrap';
    stageEl.appendChild(normEl);
    stageEl.appendChild(wrapEl);
    cardEl.appendChild(stageEl);
    dotsHost = document.createElement('div');
    dotsHost.className = 'al-dots-host';
    cardEl.appendChild(dotsHost);

    syncCardThemeColors();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => requestAnimationFrame(syncCardThemeColors))
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
    }
    btnEl.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setPreviewOpen(!open, hdrRow); });
    let _preDone = false;
    const triggerPreload = () => { if (_preDone) return; _preDone = true; loadStats(); };
    if (typeof IntersectionObserver !== 'undefined' && cardEl) {
      const io = new IntersectionObserver((en) => {
        if (en[0] && en[0].isIntersecting) { io.disconnect(); triggerPreload(); }
      }, { rootMargin: '300px' });
      io.observe(cardEl);
    }
    setTimeout(triggerPreload, 2500);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
