(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };

  const LNY = { 2026:[2,17], 2027:[2,6], 2028:[1,26], 2029:[2,13], 2030:[2,3], 2031:[1,23], 2032:[2,11] };
  const MID_AUTUMN = { 2026:[9,25], 2027:[9,15], 2028:[10,3], 2029:[9,22], 2030:[9,12], 2031:[10,1], 2032:[9,19] };
  const LOY_KRATHONG = { 2026:[11,24], 2027:[11,13], 2028:[11,1], 2029:[11,20], 2030:[11,9], 2031:[11,28], 2032:[11,17] };

  function easterDate(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mo = Math.floor((h + l - 7 * m + 114) / 31);
    const dy = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, dy);
  }
  function nthWeekday(y, m, wd, n) {
    const first = new Date(y, m - 1, 1).getDay();
    const day = 1 + ((wd - first + 7) % 7) + (n - 1) * 7;
    return new Date(y, m - 1, day);
  }
  function inRange(now, sM, sD, eM, eD) {
    const cur = (now.getMonth() + 1) * 100 + now.getDate();
    const s = sM * 100 + sD, e = eM * 100 + eD;
    return s <= e ? (cur >= s && cur <= e) : (cur >= s || cur <= e);
  }
  function nearDate(now, refDate, beforeDays, afterDays) {
    if (!refDate) return false;
    const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const r0 = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()).getTime();
    const diff = Math.round((d0 - r0) / 86400000);
    return diff >= -beforeDays && diff <= afterDays;
  }
  function tableMatch(now, tbl, beforeDays, afterDays) {
    const pair = tbl[now.getFullYear()];
    if (!pair) return false;
    return nearDate(now, new Date(now.getFullYear(), pair[0] - 1, pair[1]), beforeDays, afterDays);
  }

  const REGIONAL_FESTIVALS = [
    {
      id: 'lunar-new-year', name: 'Lunar New Year', short: 'Lunar NY', region: 'East & SE Asia',
      countries: ['CN','TW','HK','MO','SG','MY','VN','KR'],
      match: (d) => tableMatch(d, LNY, 1, 3),
      kind: 'lantern', colors: ['#e53935','#ff6f00','#ffd54f','#d81b60'],
      accentLight: '#b71c1c', accentDark: '#ffb4a9', bgLight: '#ffdad6', bgDark: '#5c1414',
      title: 'Happy Lunar New Year!', sub: 'Wishing you prosperity, good fortune, and a joyful new year ahead.', btn: 'Celebrate'
    },
    {
      id: 'sakura', name: 'Sakura Season', short: 'Sakura', region: 'Japan & Korea',
      countries: ['JP','KR'],
      match: (d) => inRange(d, 3, 25, 4, 10),
      kind: 'sakura', colors: ['#ffb7c5','#ffc8d6','#ffdce5','#f48fb1'],
      accentLight: '#9c2d56', accentDark: '#ffb1c8', bgLight: '#ffd9e3', bgDark: '#4d192b',
      title: 'Happy Hanami & Sakura Season!', sub: 'May your spring bloom with calm moments and cherry blossoms.', btn: 'Enjoy Spring'
    },
    {
      id: 'songkran', name: 'Songkran Festival', short: 'Songkran', region: 'SE Asia',
      countries: ['TH','LA','KH','MM'],
      match: (d) => inRange(d, 4, 13, 4, 15),
      kind: 'droplet', colors: ['#29b6f6','#4dd0e1','#81d4fa','#b3e5fc'],
      accentLight: '#006782', accentDark: '#7bd4f7', bgLight: '#c4efff', bgDark: '#0d3c4d',
      title: 'Sawasdee Pee Mai — Happy Songkran!', sub: 'Wishing you a refreshing, joyful, and blessed New Year.', btn: 'Splash In'
    },
    {
      id: 'mid-autumn', name: 'Mid-Autumn & Chuseok', short: 'Mid-Autumn', region: 'East Asia',
      countries: ['CN','TW','HK','KR','VN','SG'],
      match: (d) => tableMatch(d, MID_AUTUMN, 1, 1),
      kind: 'lantern', colors: ['#ffb300','#ff8f00','#ffe082','#ffca28'],
      accentLight: '#825500', accentDark: '#ffca64', bgLight: '#ffdea6', bgDark: '#4a3100',
      title: 'Happy Mid-Autumn & Chuseok!', sub: 'Warm wishes for reunion, gratitude, and bright moonlit nights.', btn: 'Warm Wishes'
    },
    {
      id: 'nowruz', name: 'Nowruz', short: 'Nowruz', region: 'Central Asia & Persia',
      countries: ['IR','AF','TJ','AZ','UZ','KZ','KG','TM'],
      match: (d) => inRange(d, 3, 20, 3, 22),
      kind: 'tulip', colors: ['#43a047','#66bb6a','#e53935','#fbc02d'],
      accentLight: '#1b6d37', accentDark: '#8ee0a3', bgLight: '#c6f6d1', bgDark: '#133d20',
      title: 'Nowruz Mobarak!', sub: 'Wishing you renewal, harmony, and a bright new spring season.', btn: 'Welcome Spring'
    },
    {
      id: 'bd-victory', name: 'Bangladesh Victory Day', short: 'BD Victory', region: 'Bangladesh',
      countries: ['BD'],
      match: (d) => inRange(d, 12, 16, 12, 16),
      kind: 'confetti', colors: ['#006a4e','#f42a41','#26a66b','#ffd54f'],
      accentLight: '#006a4e', accentDark: '#7ee0ba', bgLight: '#b9f3db', bgDark: '#0b3d2d',
      title: 'Happy Victory Day, Bangladesh!', sub: 'Honoring courage, heritage, and the proud spirit of 16 December.', btn: 'Salute'
    },
    {
      id: 'bd-independence', name: 'Bangladesh Independence Day', short: 'BD Indep.', region: 'Bangladesh',
      countries: ['BD'],
      match: (d) => inRange(d, 3, 26, 3, 26),
      kind: 'confetti', colors: ['#006a4e','#f42a41','#43a047','#ff5252'],
      accentLight: '#006a4e', accentDark: '#7ee0ba', bgLight: '#b9f3db', bgDark: '#0b3d2d',
      title: 'Happy Independence Day, Bangladesh!', sub: 'Warm greetings on 26 March — celebrating freedom and pride.', btn: 'Celebrate'
    },
    {
      id: 'st-patricks', name: "St. Patrick's Day", short: "St. Patrick's", region: 'Ireland & Anglosphere',
      countries: ['IE','GB','US','CA','AU','NZ'],
      match: (d) => inRange(d, 3, 17, 3, 17),
      kind: 'shamrock', colors: ['#2e7d32','#43a047','#66bb6a','#ffd54f'],
      accentLight: '#1e6b2d', accentDark: '#8fe09b', bgLight: '#c2f5cb', bgDark: '#123b1a',
      title: "Happy St. Patrick's Day!", sub: 'Wishing you a little extra luck, good cheer, and green vibes today.', btn: 'Cheers'
    },
    {
      id: 'july-4', name: '4th of July', short: '4th of July', region: 'United States',
      countries: ['US'],
      match: (d) => inRange(d, 7, 4, 7, 4),
      kind: 'firework', colors: ['#ef5350','#ffffff','#42a5f5','#ffd54f'],
      accentLight: '#2954a3', accentDark: '#a6c8ff', bgLight: '#d6e3ff', bgDark: '#1b3461',
      title: 'Happy 4th of July!', sub: 'Wishing you a sparkling Independence Day full of joy and celebration.', btn: 'Spark On'
    },
    {
      id: 'thanksgiving-us', name: 'Thanksgiving (US)', short: 'Thanksg. US', region: 'United States',
      countries: ['US'],
      match: (d) => nearDate(d, nthWeekday(d.getFullYear(), 11, 4, 4), 0, 1),
      kind: 'maple', colors: ['#e65100','#fb8c00','#ffb300','#bf360c'],
      accentLight: '#944300', accentDark: '#ffb780', bgLight: '#ffdcbe', bgDark: '#4d2607',
      title: 'Happy Thanksgiving!', sub: 'Wishing you warmth, gratitude, and wonderful moments with loved ones.', btn: 'Give Thanks'
    },
    {
      id: 'thanksgiving-ca', name: 'Thanksgiving (CA)', short: 'Thanksg. CA', region: 'Canada',
      countries: ['CA'],
      match: (d) => nearDate(d, nthWeekday(d.getFullYear(), 10, 1, 2), 0, 0),
      kind: 'maple', colors: ['#d84315','#ef6c00','#ffa000','#c62828'],
      accentLight: '#963b14', accentDark: '#ffb598', bgLight: '#ffdbd0', bgDark: '#4f200d',
      title: 'Happy Canadian Thanksgiving!', sub: 'Wishing you a cozy autumn harvest filled with gratitude.', btn: 'Give Thanks'
    },
    {
      id: 'dia-muertos', name: 'Día de los Muertos', short: 'Día Muertos', region: 'Mexico & LatAm',
      countries: ['MX','GT','CO','PE','EC','SV'],
      match: (d) => inRange(d, 11, 1, 11, 2),
      kind: 'marigold', colors: ['#ff9800','#ffb300','#ff5722','#ab47bc'],
      accentLight: '#9a4700', accentDark: '#ffbe7b', bgLight: '#ffe0bd', bgDark: '#4f2700',
      title: 'Feliz Día de los Muertos!', sub: 'Honoring cherished memories with marigold petals and warm light.', btn: 'Remember'
    },
    {
      id: 'brazil-carnival', name: 'Brazil Carnival', short: 'Carnival', region: 'Brazil',
      countries: ['BR'],
      match: (d) => {
        const eas = easterDate(d.getFullYear());
        const tue = new Date(eas.getFullYear(), eas.getMonth(), eas.getDate() - 47);
        return nearDate(d, tue, 4, 0);
      },
      kind: 'confetti', colors: ['#00c853','#ffd600','#2979ff','#ff4081'],
      accentLight: '#006e3b', accentDark: '#7ee8a9', bgLight: '#bdf7d3', bgDark: '#0b3d22',
      title: 'Feliz Carnaval!', sub: 'Bringing colorful rhythms, joy, and festive energy to your screen.', btn: 'Dance On'
    },
    {
      id: 'bastille-day', name: 'Bastille Day', short: 'Bastille', region: 'France',
      countries: ['FR'],
      match: (d) => inRange(d, 7, 14, 7, 14),
      kind: 'confetti', colors: ['#1e56c5','#f5f7ff','#e53935','#90caf9'],
      accentLight: '#1e4ea8', accentDark: '#a8c6ff', bgLight: '#d8e4ff', bgDark: '#162f63',
      title: 'Joyeux 14 Juillet!', sub: 'Wishing you a vibrant Bastille Day filled with celebration.', btn: 'Vive la Fête'
    },
    {
      id: 'canada-day', name: 'Canada Day', short: 'Canada Day', region: 'Canada',
      countries: ['CA'],
      match: (d) => inRange(d, 7, 1, 7, 1),
      kind: 'maple', colors: ['#d32f2f','#ff5252','#ffffff','#ffcdd2'],
      accentLight: '#a61c1c', accentDark: '#ffb3b3', bgLight: '#ffdadb', bgDark: '#541214',
      title: 'Happy Canada Day!', sub: 'Celebrating Canada from coast to coast with bright maple leaves.', btn: 'Celebrate'
    },
    {
      id: 'australia-day', name: 'Australia Day', short: 'Aus Day', region: 'Australia',
      countries: ['AU'],
      match: (d) => inRange(d, 1, 26, 1, 26),
      kind: 'firework', colors: ['#ffd600','#00897b','#42a5f5','#ffffff'],
      accentLight: '#00685b', accentDark: '#7fe3d4', bgLight: '#bcf5ec', bgDark: '#0b3b34',
      title: 'Happy Australia Day!', sub: 'Warm summer wishes and bright golden wattle cheer from afar.', btn: 'Cheers'
    },
    {
      id: 'oktoberfest', name: 'Oktoberfest', short: 'Oktoberfest', region: 'Germany & Alps',
      countries: ['DE','AT','CH'],
      match: (d) => inRange(d, 9, 19, 10, 4),
      kind: 'diamond', colors: ['#1e88e5','#90caf9','#ffffff','#ffca28'],
      accentLight: '#155fa0', accentDark: '#99cbff', bgLight: '#d1e6ff', bgDark: '#123357',
      title: 'O’zapft is — Happy Oktoberfest!', sub: 'Wishing you festive autumn cheer and Bavarian good times.', btn: 'Prost!'
    },
    {
      id: 'tanabata', name: 'Tanabata Star Festival', short: 'Tanabata', region: 'Japan',
      countries: ['JP'],
      match: (d) => inRange(d, 7, 7, 7, 7),
      kind: 'tanzaku', colors: ['#f48fb1','#81d4fa','#ffe082','#a5d6a7','#ce93d8'],
      accentLight: '#5a3d8a', accentDark: '#d6beff', bgLight: '#eadfff', bgDark: '#352254',
      title: 'Happy Tanabata!', sub: 'May your wishes reach the stars under tonight’s Milky Way.', btn: 'Make a Wish'
    },
    {
      id: 'midsummer', name: 'Midsummer', short: 'Midsummer', region: 'Nordics',
      countries: ['SE','FI','NO','DK','IS'],
      match: (d) => inRange(d, 6, 19, 6, 24),
      kind: 'marigold', colors: ['#ffd54f','#4fc3f7','#81c784','#fff176'],
      accentLight: '#7b5e00', accentDark: '#ffe078', bgLight: '#fff0b3', bgDark: '#473600',
      title: 'Glad Midsommar!', sub: 'Celebrating the brightest days of summer with blooms and sunshine.', btn: 'Enjoy Sun'
    },
    {
      id: 'bonfire-night', name: 'Bonfire Night', short: 'Bonfire', region: 'United Kingdom',
      countries: ['GB'],
      match: (d) => inRange(d, 11, 5, 11, 5),
      kind: 'firework', colors: ['#ff7043','#ffca28','#ab47bc','#29b6f6'],
      accentLight: '#9e3810', accentDark: '#ffb599', bgLight: '#ffdbce', bgDark: '#521e0a',
      title: 'Happy Bonfire Night!', sub: 'Remember, remember — wishing you cozy sparks and dazzling skies.', btn: 'Sparkle'
    },
    {
      id: 'loy-krathong', name: 'Loy Krathong', short: 'Loy Krathong', region: 'Thailand',
      countries: ['TH'],
      match: (d) => tableMatch(d, LOY_KRATHONG, 0, 1),
      kind: 'lotus', colors: ['#ffd54f','#ffab40','#f48fb1','#ffe082'],
      accentLight: '#8a5600', accentDark: '#ffd07a', bgLight: '#ffe3b3', bgDark: '#4d3000',
      title: 'Happy Loy Krathong!', sub: 'May floating lights carry away worries and bring peace and luck.', btn: 'Float a Light'
    }
  ];
  // STRICT FAIL-CLOSED GEO CHECK: if IP tracking fails or returns empty, NEVER fallback/show!
  async function getStrictGeoCountry() {
    try {
      let geo = null;
      try {
        const raw = sessionStorage.getItem('anis-fest-geo');
        if (raw) geo = JSON.parse(raw);
      } catch (_) {}
      if (!geo || !geo.country) {
        if (!window.__festGeoP) {
          const timeoutP = new Promise((res) => setTimeout(() => res({ country: '' }), 3500));
          const reqP = fetch('/api/geo', { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : { country: '' }))
            .catch(() => ({ country: '' }));
          window.__festGeoP = Promise.race([reqP, timeoutP]);
        }
        geo = await window.__festGeoP;
        if (geo && geo.country) {
          try { sessionStorage.setItem('anis-fest-geo', JSON.stringify(geo)); } catch (_) {}
        }
      }
      const c = String((geo && geo.country) || '').trim().toUpperCase();
      return /^[A-Z]{2}$/.test(c) ? c : '';
    } catch (_) {
      return '';
    }
  }

  function isFestiveDisabled() {
    try {
      if (localStorage.getItem('anis-festive-off') === '1' || localStorage.getItem('festive-off') === '1') return true;
      const prefs = JSON.parse(localStorage.getItem('anis-site-prefs') || '{}');
      if (prefs && (prefs.festive === false || prefs.festivals === false)) return true;
    } catch (_) {}
    const dlg = document.getElementById('settings-dlg');
    if (dlg) {
      const cbs = dlg.querySelectorAll('input[type="checkbox"]');
      for (let i = 0; i < cbs.length; i++) {
        const row = cbs[i].closest('.ctl-row, label, div');
        if (row && /festive\s*effects/i.test(row.textContent || '')) return !cbs[i].checked;
      }
    }
    return false;
  }

  function injectStyles() {
    if (document.getElementById('rf-styles')) return;
    const st = document.createElement('style');
    st.id = 'rf-styles';
    st.textContent =
      '#rf-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:42;display:block}' +
      'html.rf-preview-active canvas:not(#rf-canvas):not(#avatar-fx-canvas){opacity:0!important;transition:opacity .2s ease}' +
      'dialog.rf-dlg{border:0;padding:0;margin:auto;background:transparent;max-width:min(92vw,376px);width:100%;overflow:visible;color:var(--ink)}' +
      'dialog.rf-dlg::backdrop{background:rgba(12,10,16,.44);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);opacity:0;transition:opacity .3s cubic-bezier(.22,1,.36,1)}' +
      ':root:not([data-theme="dark"]) dialog.rf-dlg::backdrop{background:rgba(24,18,30,.24)}' +
      'dialog.rf-dlg.on::backdrop{opacity:1}' +
      '.rf-card{position:relative;width:100%;border-radius:32px;padding:24px 22px 20px;background:var(--surf,#1e181e);color:var(--ink,#f0e1ec);box-shadow:0 22px 54px rgba(0,0,0,.32);display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;will-change:transform,opacity;box-sizing:border-box}' +
      '.rf-ico-badge{width:62px;height:62px;border-radius:22px;display:grid;place-items:center;background:var(--rf-bg);color:var(--rf-fg);flex:none}' +
      '.rf-ico-badge svg{width:30px;height:30px;fill:currentColor}' +
      '.rf-region{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;background:var(--rf-bg);color:var(--rf-fg);font-size:.73rem;font-weight:760;letter-spacing:.01em}' +
      '.rf-title{margin:0;font-size:1.32rem;line-height:1.2;font-weight:840;letter-spacing:-.02em;color:var(--ink)}' +
      '.rf-sub{margin:0;font-size:.9rem;line-height:1.5;color:var(--ink-muted);max-width:30ch}' +
      '.rf-act{margin-top:4px;width:100%;min-height:46px;border:0;border-radius:999px;background:var(--rf-fg);color:var(--rf-bg);font:inherit;font-size:.95rem;font-weight:820;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.5,.64,1),border-radius .22s ease;-webkit-tap-highlight-color:transparent}' +
      '.rf-act:active{transform:scale(.95);border-radius:16px}' +
      '.rf-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border:0;border-radius:50%;background:var(--surf-highest,rgba(128,128,128,.18));color:var(--ink);display:grid;place-items:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent}' +
      '.rf-x svg{width:16px;height:16px;fill:currentColor}' +
      '.rf-dev-sec{grid-column:1/-1;display:flex;flex-direction:column;gap:8px;margin-top:4px;padding:10px;border-radius:18px;background:color-mix(in srgb,var(--ink,#888) 7%,transparent)}' +
      '.rf-dev-hdr{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.76rem;font-weight:780;color:var(--ink)}' +
      '.rf-dev-ctrl{display:inline-flex;gap:5px}' +
      '.rf-dev-mini{border:0;border-radius:999px;padding:4px 9px;font:inherit;font-size:.69rem;font-weight:760;cursor:pointer;background:var(--pri-c);color:var(--on-pri-c)}' +
      '.rf-dev-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;max-height:148px;overflow-y:auto;padding-right:2px}' +
      '.rf-dev-chip{border:0;border-radius:12px;padding:6px 5px;font:inherit;font-size:.69rem;font-weight:720;line-height:1.15;cursor:pointer;background:var(--surf-high,rgba(128,128,128,.14));color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:transform .16s ease,background .18s ease,color .18s ease}' +
      '.rf-dev-chip:active{transform:scale(.94)}' +
      '.rf-dev-chip.on{background:var(--pri);color:var(--on-pri)}';
    document.head.appendChild(st);
  }
  let canvasEl = null, ctx = null, particles = [], activeFest = null, rafId = 0, lastT = 0, isPreview = false;

  function makeParticle(W, H, fest, randomY) {
    const col = fest.colors[Math.floor(Math.random() * fest.colors.length)];
    const rise = fest.kind === 'lantern' || fest.kind === 'lotus';
    const isFw = fest.kind === 'firework';
    const baseSize = fest.kind === 'lantern' ? (10 + Math.random() * 8) :
      fest.kind === 'tanzaku' ? (7 + Math.random() * 5) :
      fest.kind === 'droplet' ? (4 + Math.random() * 5) :
      (6 + Math.random() * 7);
    const p = {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : (rise ? H + 26 : -26),
      vx: (Math.random() - 0.5) * (fest.kind === 'sakura' ? 32 : 22),
      vy: rise ? -(18 + Math.random() * 26) : (26 + Math.random() * 44),
      sz: baseSize,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.9,
      sway: Math.random() * Math.PI * 2,
      swaySpd: 1.1 + Math.random() * 1.4,
      op: 0.55 + Math.random() * 0.4,
      col,
      life: Math.random(),
      maxLife: 1.4 + Math.random() * 1.4,
      bx: Math.random() * W,
      by: H * (0.12 + Math.random() * 0.48),
      ang: Math.random() * Math.PI * 2,
      spd: 28 + Math.random() * 72
    };
    if (isFw) {
      p.x = p.bx; p.y = p.by;
      p.vx = Math.cos(p.ang) * p.spd;
      p.vy = Math.sin(p.ang) * p.spd;
    }
    return p;
  }

  function drawShape(c, p, kind) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.globalAlpha = Math.max(0, Math.min(1, p.op));
    c.fillStyle = p.col;
    const s = p.sz;

    if (kind === 'lantern') {
      c.beginPath();
      c.ellipse(0, 0, s * 0.62, s * 0.86, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffd54f';
      c.fillRect(-s * 0.28, -s * 0.96, s * 0.56, s * 0.2);
      c.fillRect(-s * 0.24, s * 0.78, s * 0.48, s * 0.18);
    } else if (kind === 'sakura') {
      c.beginPath();
      c.moveTo(0, -s);
      c.bezierCurveTo(s * 0.85, -s * 0.55, s * 0.72, s * 0.65, 0, s * 0.92);
      c.bezierCurveTo(-s * 0.72, s * 0.65, -s * 0.85, -s * 0.55, 0, -s);
      c.fill();
    } else if (kind === 'droplet') {
      c.beginPath();
      c.moveTo(0, -s);
      c.quadraticCurveTo(s * 0.8, s * 0.1, 0, s * 0.85);
      c.quadraticCurveTo(-s * 0.8, s * 0.1, 0, -s);
      c.fill();
    } else if (kind === 'tulip') {
      c.beginPath();
      c.moveTo(-s * 0.6, -s * 0.4);
      c.quadraticCurveTo(0, -s * 1.05, s * 0.6, -s * 0.4);
      c.quadraticCurveTo(s * 0.65, s * 0.65, 0, s * 0.85);
      c.quadraticCurveTo(-s * 0.65, s * 0.65, -s * 0.6, -s * 0.4);
      c.fill();
    } else if (kind === 'shamrock') {
      for (let k = 0; k < 3; k++) {
        c.save();
        c.rotate((k * Math.PI * 2) / 3);
        c.beginPath();
        c.arc(0, -s * 0.46, s * 0.42, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    } else if (kind === 'maple') {
      c.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI / 2 + (k * Math.PI * 2) / 7;
        const r1 = s * 0.95, r2 = s * 0.42;
        c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        c.lineTo(Math.cos(a + Math.PI / 7) * r2, Math.sin(a + Math.PI / 7) * r2);
      }
      c.closePath();
      c.fill();
    } else if (kind === 'marigold') {
      for (let k = 0; k < 6; k++) {
        c.save();
        c.rotate((k * Math.PI) / 3);
        c.beginPath();
        c.ellipse(0, -s * 0.45, s * 0.28, s * 0.46, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    } else if (kind === 'diamond') {
      c.beginPath();
      c.moveTo(0, -s * 0.95);
      c.lineTo(s * 0.65, 0);
      c.lineTo(0, s * 0.95);
      c.lineTo(-s * 0.65, 0);
      c.closePath();
      c.fill();
    } else if (kind === 'tanzaku') {
      c.beginPath();
      if (c.roundRect) c.roundRect(-s * 0.36, -s * 1.1, s * 0.72, s * 2.2, 3);
      else c.rect(-s * 0.36, -s * 1.1, s * 0.72, s * 2.2);
      c.fill();
    } else if (kind === 'lotus') {
      c.shadowColor = p.col;
      c.shadowBlur = 10;
      c.beginPath();
      c.arc(0, 0, s * 0.56, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 'firework') {
      c.shadowColor = p.col;
      c.shadowBlur = 8;
      c.beginPath();
      c.arc(0, 0, Math.max(1.8, s * 0.36), 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      if (c.roundRect) c.roundRect(-s * 0.65, -s * 0.32, s * 1.3, s * 0.64, 3);
      else c.rect(-s * 0.65, -s * 0.32, s * 1.3, s * 0.64);
      c.fill();
    }
    c.restore();
  }

  function resizeCanvas() {
    if (!canvasEl) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.floor(window.innerWidth * dpr);
    canvasEl.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function stepCanvas(now) {
    if (!activeFest || !ctx || document.hidden) { rafId = 0; return; }
    const dt = Math.min(0.05, Math.max(0.004, (now - lastT) / 1000));
    lastT = now;
    const W = window.innerWidth, H = window.innerHeight;
    ctx.clearRect(0, 0, W, H);
    const kind = activeFest.kind;
    const rise = kind === 'lantern' || kind === 'lotus';
    const isFw = kind === 'firework';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (isFw) {
        p.life += dt;
        p.vy += 42 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.op = Math.max(0, 1 - p.life / p.maxLife);
        if (p.life >= p.maxLife) {
          const bx = W * (0.12 + Math.random() * 0.76);
          const by = H * (0.12 + Math.random() * 0.45);
          const burstCol = activeFest.colors[Math.floor(Math.random() * activeFest.colors.length)];
          const ang = Math.random() * Math.PI * 2;
          const spd = 28 + Math.random() * 78;
          p.x = bx; p.y = by; p.vx = Math.cos(ang) * spd; p.vy = Math.sin(ang) * spd;
          p.life = 0; p.maxLife = 1.1 + Math.random() * 1.1; p.col = burstCol; p.op = 0.95;
        }
      } else {
        p.sway += p.swaySpd * dt;
        p.x += (p.vx + Math.sin(p.sway) * 18) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (rise && p.y < -34) { p.y = H + 26; p.x = Math.random() * W; }
        else if (!rise && p.y > H + 34) { p.y = -26; p.x = Math.random() * W; }
        if (p.x < -40) p.x = W + 30;
        else if (p.x > W + 40) p.x = -30;
      }
      drawShape(ctx, p, kind);
    }
    rafId = requestAnimationFrame(stepCanvas);
  }

  function startCanvas(fest, previewMode) {
    injectStyles();
    stopCanvas();
    if (RM || (!previewMode && isFestiveDisabled())) return;
    activeFest = fest;
    isPreview = !!previewMode;
    document.documentElement.classList.toggle('rf-preview-active', isPreview);
    canvasEl = document.createElement('canvas');
    canvasEl.id = 'rf-canvas';
    canvasEl.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvasEl);
    ctx = canvasEl.getContext('2d');
    resizeCanvas();
    const W = window.innerWidth, H = window.innerHeight;
    const count = W < 640 ? 22 : 34;
    particles = [];
    for (let i = 0; i < count; i++) particles.push(makeParticle(W, H, fest, true));
    lastT = performance.now();
    rafId = requestAnimationFrame(stepCanvas);
  }

  function stopCanvas() {
    cancelAnimationFrame(rafId); rafId = 0;
    activeFest = null; isPreview = false; particles = [];
    document.documentElement.classList.remove('rf-preview-active');
    if (canvasEl) { canvasEl.remove(); canvasEl = null; ctx = null; }
  }
  let popupDlg = null;
  const BADGE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4 14.4 8.1 20.6 8.7 15.9 12.8 17.3 18.9 12 15.6 6.7 18.9 8.1 12.8 3.4 8.7 9.6 8.1Z"/></svg>';
  const CLOSE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.71a1.1 1.1 0 0 0-1.56 0L12 10.45 7.26 5.71a1.1 1.1 0 0 0-1.56 1.56L10.45 12l-4.74 4.74a1.1 1.1 0 1 0 1.56 1.56L12 13.55l4.74 4.74a1.1 1.1 0 0 0 1.56-1.56L13.55 12l4.74-4.74a1.1 1.1 0 0 0 0-1.55Z"/></svg>';

  function closePopup() {
    if (!popupDlg) return;
    const dlg = popupDlg;
    const card = dlg.querySelector('.rf-card');
    popupDlg = null;
    dlg.classList.remove('on');
    if (card && !RM) {
      card.style.transition = 'transform .22s ease-in, opacity .2s ease-in';
      card.style.transform = 'translate3d(0,16px,0) scale(.86)';
      card.style.opacity = '0';
    }
    setTimeout(() => {
      try { if (dlg.open) dlg.close(); } catch (_) {}
      dlg.remove();
    }, RM ? 0 : 240);
  }

  function showPopup(fest, force) {
    if (!fest) return;
    const seenKey = 'rf-seen-' + fest.id + '-' + new Date().toISOString().slice(0, 10);
    if (!force) {
      try { if (sessionStorage.getItem(seenKey) === '1') return; } catch (_) {}
      try { sessionStorage.setItem(seenKey, '1'); } catch (_) {}
    }
    injectStyles();
    if (popupDlg) {
      try { if (popupDlg.open) popupDlg.close(); } catch (_) {}
      popupDlg.remove();
      popupDlg = null;
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const fg = isDark ? fest.accentDark : fest.accentLight;
    const bg = isDark ? fest.bgDark : fest.bgLight;

    const dlg = document.createElement('dialog');
    dlg.className = 'rf-dlg';
    dlg.innerHTML =
      `<div class="rf-card" style="--rf-fg:${fg};--rf-bg:${bg}">` +
        `<button type="button" class="rf-x" aria-label="Close">${CLOSE_SVG}</button>` +
        `<div class="rf-ico-badge">${BADGE_SVG}</div>` +
        `<span class="rf-region">${fest.region}</span>` +
        `<h3 class="rf-title">${fest.title}</h3>` +
        `<p class="rf-sub">${fest.sub}</p>` +
        `<button type="button" class="rf-act">${fest.btn || 'Celebrate'}</button>` +
      `</div>`;
    document.body.appendChild(dlg);
    popupDlg = dlg;

    try { dlg.showModal(); } catch (_) { dlg.setAttribute('open', ''); }

    const card = dlg.querySelector('.rf-card');
    if (!RM && card) {
      let p = 0, v = 0, lt = performance.now();
      card.style.transform = 'translate3d(0,26px,0) scale(.82)';
      card.style.opacity = '0';
      const anim = (now) => {
        if (popupDlg !== dlg) return;
        const fdt = Math.min(0.032, Math.max(0.002, (now - lt) / 1000)); lt = now;
        let rem = fdt;
        while (rem > 0) {
          const dt = Math.min(0.004, rem); rem -= dt;
          v += ((1 - p) * 230 - v * 20.5) * dt; p += v * dt;
        }
        const sc = Math.max(0.75, 0.82 + 0.18 * p);
        const ty = 26 * (1 - p);
        card.style.opacity = Math.max(0, Math.min(1, p * 2.2)).toFixed(3);
        card.style.transform = `translate3d(0,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
        if (Math.abs(1 - p) < 0.002 && Math.abs(v) < 0.012) {
          card.style.transform = ''; card.style.opacity = '1';
        } else requestAnimationFrame(anim);
      };
      requestAnimationFrame(() => { dlg.classList.add('on'); requestAnimationFrame(anim); });
    } else {
      dlg.classList.add('on');
    }

    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closePopup(); });
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg || e.target.closest('.rf-x, .rf-act')) { vibe(7); closePopup(); }
    });
  }

  let selectedDevId = '';
  function syncDevChips(scope) {
    if (!scope) return;
    scope.querySelectorAll('.rf-dev-chip').forEach((ch) => {
      ch.classList.toggle('on', ch.dataset.rfId === selectedDevId);
    });
  }

  function mountDevSection() {
    const anchor = document.querySelector('[data-dev-qr], [data-dev-fest]');
    if (!anchor) return;
    const host = anchor.closest('div, section') || anchor.parentElement;
    if (!host || host.querySelector('.rf-dev-sec')) return;
    injectStyles();

    const sec = document.createElement('div');
    sec.className = 'rf-dev-sec';
    const chipsHtml = REGIONAL_FESTIVALS.map((f) =>
      `<button type="button" class="rf-dev-chip" data-rf-id="${f.id}" title="${f.name} (${f.region})">${f.short}</button>`
    ).join('');
    sec.innerHTML =
      `<div class="rf-dev-hdr">` +
        `<span>World Festivals (${REGIONAL_FESTIVALS.length})</span>` +
        `<span class="rf-dev-ctrl">` +
          `<button type="button" class="rf-dev-mini" data-rf-act="popup">Popup</button>` +
          `<button type="button" class="rf-dev-mini" data-rf-act="stop">Stop</button>` +
        `</span>` +
      `</div>` +
      `<div class="rf-dev-grid">${chipsHtml}</div>`;
    host.appendChild(sec);
    syncDevChips(sec);

    sec.addEventListener('click', (e) => {
      const chip = e.target.closest('.rf-dev-chip');
      if (chip) {
        const fest = REGIONAL_FESTIVALS.find((f) => f.id === chip.dataset.rfId);
        if (!fest) return;
        vibe(7);
        selectedDevId = fest.id;
        syncDevChips(sec);
        startCanvas(fest, true);
        showPopup(fest, true);
        return;
      }
      const act = e.target.closest('.rf-dev-mini');
      if (!act) return;
      vibe(6);
      if (act.dataset.rfAct === 'stop') {
        selectedDevId = '';
        syncDevChips(sec);
        stopCanvas();
        closePopup();
      } else if (act.dataset.rfAct === 'popup') {
        const fest = REGIONAL_FESTIVALS.find((f) => f.id === selectedDevId) || REGIONAL_FESTIVALS[0];
        if (fest) showPopup(fest, true);
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest && e.target.closest('[data-dev-fest]')) {
      selectedDevId = '';
      stopCanvas();
      closePopup();
      syncDevChips(document);
    }
  }, { passive: true });

  document.addEventListener('change', (e) => {
    const cb = e.target;
    if (!cb || cb.type !== 'checkbox') return;
    const row = cb.closest && cb.closest('.ctl-row, label, div');
    if (row && /festive\s*effects/i.test(row.textContent || '') && !cb.checked && !isPreview) {
      stopCanvas();
    }
  }, { passive: true });

  window.addEventListener('resize', resizeCanvas, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && activeFest && !rafId) {
      lastT = performance.now();
      rafId = requestAnimationFrame(stepCanvas);
    }
  });

  async function boot() {
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => mountDevSection()).observe(document.body, { childList: true, subtree: true });
    }
    mountDevSection();

    const now = new Date();
    const todayMatches = REGIONAL_FESTIVALS.filter((f) => f.match(now));
    if (!todayMatches.length) return;

    // STRICT FAIL-CLOSED: Only activate if IP country is cleanly resolved AND matches!
    const country = await getStrictGeoCountry();
    if (!country) return;
    const hit = todayMatches.find((f) => f.countries.includes(country));
    if (!hit) return;

    startCanvas(hit, false);
    setTimeout(() => showPopup(hit, false), 950);
  }

  window.__previewRegionalFestival = (id) => {
    const fest = REGIONAL_FESTIVALS.find((f) => f.id === id);
    if (!fest) return false;
    selectedDevId = fest.id;
    startCanvas(fest, true);
    showPopup(fest, true);
    return true;
  };
  window.__stopRegionalFestival = () => { selectedDevId = ''; stopCanvas(); closePopup(); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
