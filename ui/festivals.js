(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PREF_KEY = 'anis-festive-enabled';
  const CDN_URL = 'https://cdn.jsdelivr.net/npm/tsparticles-slim@2.12.0/tsparticles.slim.bundle.min.js';

  // Custom inline SVG icons (URL-encoded data URIs for tsParticles)
  const svgUri = (svg) => 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  const ICONS = {
    snow: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffffff"><path d="M11 2h2v4.1l2.8-2.8 1.4 1.4L13 8.9V11h2.1l4.2-4.2 1.4 1.4L17.9 11H22v2h-4.1l2.8 2.8-1.4 1.4L15.1 13H13v2.1l4.2 4.2-1.4 1.4L13 17.9V22h-2v-4.1l-2.8 2.8-1.4-1.4L11 15.1V13H8.9l-4.2 4.2-1.4-1.4L6.1 13H2v-2h4.1L3.3 8.2l1.4-1.4L8.9 11H11V8.9L6.8 4.7l1.4-1.4L11 6.1V2z"/></svg>'),
    pumpkin: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4a8c3f" d="M11 2h2.2c.2 1.5.7 2.8 1.4 3.7l-1.9.8c-.7-.8-1.2-2-1.7-4.5z"/><ellipse cx="12" cy="14" rx="9" ry="7.2" fill="#f57c00"/><ellipse cx="12" cy="14" rx="5.2" ry="7.2" fill="#ff9800"/><polygon points="8,11 10.5,13 7,13.5" fill="#2b1600"/><polygon points="16,11 13.5,13 17,13.5" fill="#2b1600"/><path d="M7.5 16.5c1.5 2 7.5 2 9 0-.8.8-2.2 1.2-4.5 1.2s-3.7-.4-4.5-1.2z" fill="#2b1600"/></svg>'),
    bat: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#2a1f33"><path d="M12 10c.9 0 1.6-.6 1.9-1.4l.8-1.6.5 1.8c.5.1 1 .4 1.3.8 1.6-2 3.8-3.6 6.5-3.6-1.5 1.3-2.1 2.9-2 4.6-1.3-.3-2.3.2-3 1.2-.8-.6-1.8-.5-2.6.2L12 15l-3.4-3c-.8-.7-1.8-.8-2.6-.2-.7-1-1.7-1.5-3-1.2.1-1.7-.5-3.3-2-4.6 2.7 0 4.9 1.6 6.5 3.6.3-.4.8-.7 1.3-.8l.5-1.8.8 1.6c.3.8 1 1.4 1.9 1.4z"/></svg>'),
    crescent: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffd54f"><path d="M14.5 2.6a9.5 9.5 0 1 0 6.9 16A7.6 7.6 0 0 1 14.5 2.6z"/></svg>'),
    lantern: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="11" y="2" width="2" height="3" fill="#ffd54f"/><path d="M9 5h6l2 4v6l-2 4H9l-2-4V9l2-4z" fill="#26a69a" stroke="#ffd54f" stroke-width="1.4"/><circle cx="12" cy="12" r="2.2" fill="#fff59d"/></svg>'),
    shiuli: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="7" r="3.4" fill="#ffffff"/><circle cx="16.8" cy="10.5" r="3.4" fill="#ffffff"/><circle cx="15" cy="16.2" r="3.4" fill="#ffffff"/><circle cx="9" cy="16.2" r="3.4" fill="#ffffff"/><circle cx="7.2" cy="10.5" r="3.4" fill="#ffffff"/><circle cx="12" cy="12" r="2.6" fill="#ff7043"/></svg>'),
    diya: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 3c2 3 3.2 4.8 3.2 6.8a3.2 3.2 0 1 1-6.4 0C8.8 7.8 10 6 12 3z" fill="#ffca28"/><path d="M4 13h16c0 4.5-3.6 7.5-8 7.5S4 17.5 4 13z" fill="#c6692b"/><ellipse cx="12" cy="13" rx="8" ry="1.8" fill="#ffb74d"/></svg>'),
    heart: svgUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#f48fb1"><path d="M12 21s-7.5-4.7-9.6-9C.9 8.8 2.8 5 6.8 5c2.1 0 3.7 1.1 5.2 2.9C13.5 6.1 15.1 5 17.2 5c4 0 5.9 3.8 4.4 7-2.1 4.3-9.6 9-9.6 9z"/></svg>')
  };

  // Global, Indian, Bengali & Islamic Festival Calendar (IST dates for lunar festivals, 2026–2030)
  const LUNAR_RANGES = {
    'saraswati-puja': [['2026-01-23','2026-01-23'],['2027-02-11','2027-02-11'],['2028-01-31','2028-01-31'],['2029-02-18','2029-02-18'],['2030-02-07','2030-02-07']],
    'holi':           [['2026-03-03','2026-03-04'],['2027-03-22','2027-03-23'],['2028-03-11','2028-03-12'],['2029-02-28','2029-03-01'],['2030-03-19','2030-03-20']],
    'eid-fitr':       [['2026-03-20','2026-03-22'],['2027-03-09','2027-03-11'],['2028-02-26','2028-02-28'],['2029-02-14','2029-02-16'],['2030-02-04','2030-02-06']],
    'eid-adha':       [['2026-05-26','2026-05-28'],['2027-05-16','2027-05-18'],['2028-05-04','2028-05-06'],['2029-04-23','2029-04-25'],['2030-04-13','2030-04-15']],
    'durgapuja':      [['2026-10-17','2026-10-21'],['2027-10-06','2027-10-10'],['2028-09-24','2028-09-28'],['2029-10-13','2029-10-17'],['2030-10-02','2030-10-06']],
    'diwali':         [['2026-11-08','2026-11-10'],['2027-10-28','2027-10-30'],['2028-10-16','2028-10-18'],['2029-11-04','2029-11-06'],['2030-10-25','2030-10-27']],
    'ramadan':        [['2026-02-18','2026-02-21'],['2026-03-15','2026-03-19'],['2027-02-08','2027-02-10'],['2027-03-05','2027-03-08'],['2028-01-28','2028-01-30']]
  };

  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const m = {};
    parts.forEach(p => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  function detectFestival() {
    const param = new URLSearchParams(location.search).get('festival');
    if (param === 'off') return null;
    if (param && FESTIVAL_CONFIGS[param]) return param;

    const { iso, mmdd } = getTodayIST();
    if (mmdd >= '12-23' && mmdd <= '12-26') return 'christmas';
    if (mmdd >= '12-31' || mmdd <= '01-02') return 'newyear';
    if (mmdd === '01-26') return 'republicday';
    if (mmdd === '02-14') return 'valentines';
    if (mmdd >= '04-14' && mmdd <= '04-15') return 'pohelaboishakh';
    if (mmdd === '08-15') return 'independenceday';
    if (mmdd >= '10-28' && mmdd <= '10-31') return 'halloween';

    for (const [id, ranges] of Object.entries(LUNAR_RANGES)) {
      if (ranges.some(([a, b]) => iso >= a && iso <= b)) return id;
    }

    // Automatic Islamic calendar fallback for years beyond 2030
    try {
      const hParts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const hm = +hParts.find(p => p.type === 'month').value;
      const hd = +hParts.find(p => p.type === 'day').value;
      if (hm === 10 && hd >= 1 && hd <= 3) return 'eid-fitr';
      if (hm === 12 && hd >= 10 && hd <= 12) return 'eid-adha';
      if (hm === 9 && (hd <= 3 || hd >= 26)) return 'ramadan';
    } catch {}
    return null;
  }

  const isMobile = () => window.innerWidth < 760;
  const baseOpts = (count, shape, colors, size, speed, dir = 'bottom', mode = 'repulse') => ({
    fullScreen: { enable: false },
    fpsLimit: 60,
    detectRetina: true,
    interactivity: {
      detectsOn: 'window',
      events: {
        onHover: { enable: true, mode },
        onClick: { enable: true, mode: 'push' },
        resize: true
      },
      modes: {
        repulse: { distance: 105, duration: 0.45 },
        bubble: { distance: 120, size: (size.max || 14) * 1.45, duration: 0.4, opacity: 0.95 },
        push: { quantity: 3 }
      }
    },
    particles: {
      number: { value: isMobile() ? Math.round(count * 0.72) : count, density: { enable: true, area: 850 } },
      color: { value: colors },
      shape,
      opacity: { value: { min: 0.35, max: 0.88 } },
      size: { value: size },
      rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 6, sync: false } },
      move: {
        enable: true,
        speed,
        direction: dir,
        random: true,
        straight: false,
        outModes: { default: 'out' },
        drift: 0.4
      }
    }
  });

  const imgShape = (srcs, w = 24, h = 24) => ({
    type: 'image',
    image: srcs.map(src => ({ src, width: w, height: h }))
  });

  const FESTIVAL_CONFIGS = {
    christmas: {
      label: 'Christmas Snow',
      config: () => baseOpts(34, imgShape([ICONS.snow]), ['#ffffff'], { min: 6, max: 14 }, { min: 0.8, max: 2.2 }, 'bottom', 'repulse')
    },
    newyear: {
      label: 'New Year Sparkles',
      config: () => baseOpts(30, { type: ['circle', 'star'] }, ['#ffd54f', '#f48fb1', '#90caf9', '#a5d6a7', '#ce93d8'], { min: 3, max: 7 }, { min: 1.0, max: 2.4 }, 'bottom', 'repulse')
    },
    valentines: {
      label: "Valentine's Hearts",
      config: () => baseOpts(22, imgShape([ICONS.heart]), ['#f48fb1'], { min: 7, max: 14 }, { min: 0.7, max: 1.7 }, 'top', 'repulse')
    },
    halloween: {
      label: 'Halloween Night',
      config: () => baseOpts(18, imgShape([ICONS.pumpkin, ICONS.bat]), ['#ff9800'], { min: 11, max: 19 }, { min: 0.9, max: 2.1 }, 'none', 'repulse')
    },
    republicday: {
      label: 'Republic Day',
      config: () => baseOpts(28, { type: ['circle', 'polygon'] }, ['#ff9933', '#ffffff', '#138808'], { min: 4, max: 8 }, { min: 0.9, max: 2.0 }, 'bottom', 'repulse')
    },
    independenceday: {
      label: 'Independence Day',
      config: () => baseOpts(28, { type: ['circle', 'polygon'] }, ['#ff9933', '#ffffff', '#138808'], { min: 4, max: 8 }, { min: 0.9, max: 2.0 }, 'bottom', 'repulse')
    },
    pohelaboishakh: {
      label: 'Pohela Boishakh',
      config: () => baseOpts(26, imgShape([ICONS.shiuli]), ['#d32f2f', '#ffffff'], { min: 8, max: 15 }, { min: 0.7, max: 1.6 }, 'bottom', 'repulse')
    },
    ramadan: {
      label: 'Ramadan Kareem',
      config: () => baseOpts(24, imgShape([ICONS.crescent, ICONS.lantern]), ['#ffd54f'], { min: 8, max: 16 }, { min: 0.4, max: 1.0 }, 'none', 'bubble')
    },
    'eid-fitr': {
      label: 'Eid-ul-Fitr',
      config: () => baseOpts(26, imgShape([ICONS.crescent, ICONS.lantern]), ['#ffd54f', '#26a69a'], { min: 9, max: 17 }, { min: 0.5, max: 1.2 }, 'top', 'bubble')
    },
    'eid-adha': {
      label: 'Eid-ul-Adha',
      config: () => baseOpts(24, imgShape([ICONS.crescent]), ['#ffd54f', '#4db6ac'], { min: 8, max: 15 }, { min: 0.5, max: 1.1 }, 'none', 'bubble')
    },
    'saraswati-puja': {
      label: 'Saraswati Puja',
      config: () => baseOpts(26, { type: ['circle', 'star'] }, ['#ffca28', '#ff9800', '#ffe082'], { min: 4, max: 9 }, { min: 0.7, max: 1.7 }, 'bottom', 'repulse')
    },
    holi: {
      label: 'Holi Colors',
      config: () => baseOpts(30, { type: 'circle' }, ['#f48fb1', '#81d4fa', '#fff176', '#a5d6a7', '#ce93d8', '#ffab91'], { min: 6, max: 13 }, { min: 0.8, max: 2.0 }, 'none', 'bubble')
    },
    durgapuja: {
      label: 'Durga Puja',
      config: () => baseOpts(24, imgShape([ICONS.shiuli]), ['#ffffff'], { min: 9, max: 16 }, { min: 0.7, max: 1.6 }, 'bottom', 'repulse')
    },
    diwali: {
      label: 'Diwali Lights',
      config: () => baseOpts(22, imgShape([ICONS.diya]), ['#ffca28'], { min: 10, max: 18 }, { min: 0.5, max: 1.3 }, 'top', 'bubble')
    }
  };

  function isEnabled() {
    try { return localStorage.getItem(PREF_KEY) !== '0'; } catch { return true; }
  }

  let layerEl = null, instance = null, scriptPromise = null;
  const activeFestId = detectFestival();

  function ensureLayer() {
    if (layerEl) return layerEl;
    layerEl = document.createElement('div');
    layerEl.id = 'festive-layer';
    layerEl.setAttribute('aria-hidden', 'true');
    layerEl.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden;';
    document.body.prepend(layerEl);
    return layerEl;
  }

  function loadTsParticles() {
    if (window.tsParticles) return Promise.resolve(window.tsParticles);
    if (scriptPromise) return scriptPromise;
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = CDN_URL;
      s.async = true;
      s.onload = () => resolve(window.tsParticles);
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return scriptPromise;
  }

  async function startFestival() {
    if (RM || !activeFestId || !isEnabled()) return;
    try {
      const tsP = await loadTsParticles();
      const el = ensureLayer();
      if (instance) { await instance.destroy(); instance = null; }
      const cfg = FESTIVAL_CONFIGS[activeFestId].config();
      instance = await tsP.load('festive-layer', cfg);
      el.style.display = 'block';
    } catch {}
  }

  async function stopFestival() {
    if (instance) {
      try { await instance.destroy(); } catch {}
      instance = null;
    }
    if (layerEl) layerEl.style.display = 'none';
  }

  // Pause when tab hidden or GitHub Insights bottom sheet is open
  function syncPause() {
    if (!instance) return;
    const sheetOpen = !!document.querySelector('#gs-sh.on');
    if (document.hidden || sheetOpen) instance.pause();
    else instance.play();
  }
  document.addEventListener('visibilitychange', syncPause);
  const sheetEl = document.getElementById('gs-sh');
  if (sheetEl && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncPause).observe(sheetEl, { attributes: true, attributeFilter: ['class'] });
  }

  // Add a clean toggle row inside Typography & Style dialog (#settings-dlg)
  function injectToggle() {
    const dlgInner = document.querySelector('#settings-dlg .dlg-inner');
    if (!dlgInner || document.getElementById('festive-toggle-row')) return;
    const row = document.createElement('div');
    row.id = 'festive-toggle-row';
    row.className = 'ctl-row';
    const festText = activeFestId ? FESTIVAL_CONFIGS[activeFestId].label : 'Auto (No festival today)';
    row.innerHTML =
      `<label class="ctl-label" style="cursor:pointer;margin:0">` +
      `<span>Festive Effects <small style="opacity:.7">(${festText})</small></span>` +
      `<input type="checkbox" id="festive-toggle-cb" ${isEnabled() ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--pri);cursor:pointer">` +
      `</label>`;
    dlgInner.appendChild(row);
    row.querySelector('#festive-toggle-cb').addEventListener('change', (e) => {
      const on = e.target.checked;
      try { localStorage.setItem(PREF_KEY, on ? '1' : '0'); } catch {}
      if (on) startFestival();
      else stopFestival();
    });
  }

  const init = () => {
    injectToggle();
    if (activeFestId && isEnabled()) startFestival();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
