(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

  // --- 1. Date & Astronomical Helpers ---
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
  function todayIsoLocal() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // --- 2. Strict Fail-Closed IP Geo Check (NEVER fallback if tracking fails) ---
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

  // --- 3. Rounded Filled Material-Style Popup Icons (24x24) ---
  const POP_ICONS = {
    lantern: '<svg viewBox="0 0 24 24"><path d="M10.5 2.4h3a1.1 1.1 0 1 1 0 2.2h-.4v1c3.4.5 5.9 3.1 5.9 6.4s-2.5 5.9-5.9 6.4v1.1h.4a1.1 1.1 0 1 1 0 2.2h-3a1.1 1.1 0 1 1 0-2.2h.4v-1.1C7.5 17.9 5 15.3 5 12s2.5-5.9 5.9-6.4v-1h-.4a1.1 1.1 0 1 1 0-2.2ZM12 7.8c-1.7 0-3 1.9-3 4.2s1.3 4.2 3 4.2 3-1.9 3-4.2-1.3-4.2-3-4.2Z"/></svg>',
    sakura: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M10.32 9.94C8.85 7.20 7.60 3.90 9.85 2.30C10.95 1.95 11.58 3.10 12.00 4.15C12.42 3.10 13.05 1.95 14.15 2.30C16.40 3.90 15.15 7.20 13.68 9.94C15.83 7.69 18.58 5.49 20.80 7.13C21.47 8.07 20.57 9.02 19.70 9.75C20.83 9.82 22.12 10.07 22.13 11.22C21.30 13.85 17.78 13.69 14.71 13.13C17.52 14.48 20.47 16.42 19.59 19.04C18.90 19.97 17.72 19.41 16.76 18.80C17.04 19.90 17.20 21.20 16.11 21.56C13.35 21.59 12.42 18.19 12.00 15.10C11.58 18.19 10.65 21.59 7.89 21.56C6.80 21.20 6.96 19.90 7.24 18.80C6.28 19.41 5.10 19.97 4.41 19.04C3.53 16.42 6.48 14.48 9.29 13.13C6.22 13.69 2.70 13.85 1.87 11.22C1.88 10.07 3.17 9.82 4.30 9.75C3.43 9.02 2.53 8.07 3.20 7.13C5.42 5.49 8.17 7.69 10.32 9.94ZM10.05 12.25a1.95 1.95 0 1 0 3.90 0a1.95 1.95 0 1 0 -3.90 0Z"/></svg>',
    droplet: '<svg viewBox="0 0 24 24"><path d="M12 2.5c.6 0 1.1.3 1.4.8 2.5 3.7 6.1 7.6 6.1 11.4a7.5 7.5 0 1 1-15 0c0-3.8 3.6-7.7 6.1-11.4.3-.5.8-.8 1.4-.8Zm-2.4 11.6a1.1 1.1 0 0 0-1.9.8c0 1.9 1.6 3.5 3.5 3.5a1.1 1.1 0 1 0 0-2.2c-.8 0-1.4-.6-1.4-1.4 0-.3-.1-.5-.2-.7Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M12.3 3.1c.85-.08 1.4.85.94 1.58a6.7 6.7 0 0 0 6.8 10.1c.86-.16 1.56.66 1.26 1.48A9.2 9.2 0 1 1 12.3 3.1Zm5.9 2.2a.8.8 0 0 1 .76.55l.44 1.35 1.35.44a.8.8 0 0 1 0 1.52l-1.35.44-.44 1.35a.8.8 0 0 1-1.52 0l-.44-1.35-1.35-.44a.8.8 0 0 1 0-1.52l1.35-.44.44-1.35a.8.8 0 0 1 .76-.55Z"/></svg>',
    tulip: '<svg viewBox="0 0 24 24"><path d="M12 2.5c1.5 1.3 2.7 3 3.2 4.7l2.2-1.8c.9-.7 2.1-.1 2.1 1v3.7a7.5 7.5 0 0 1-6.4 7.4v3.4a1.1 1.1 0 1 1-2.2 0v-3.4a7.5 7.5 0 0 1-6.4-7.4V6.4c0-1.1 1.2-1.7 2.1-1l2.2 1.8C9.3 5.5 10.5 3.8 12 2.5Z"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M6 3a1.2 1.2 0 0 1 1.2 1.2v1.2h10.3c1.1 0 1.8 1.1 1.3 2.1l-1.2 2.4 1.2 2.4c.5 1-.2 2.1-1.3 2.1H7.2v5.4a1.2 1.2 0 1 1-2.4 0V4.2A1.2 1.2 0 0 1 6 3Z"/></svg>',
    clover: '<svg viewBox="0 0 24 24"><path d="M12 3a3.6 3.6 0 0 1 3.3 5.1 3.6 3.6 0 0 1 5.2 3.3 3.6 3.6 0 0 1-5.1 3.3 3.6 3.6 0 0 1-2.3 1.4v4.7a1.1 1.1 0 1 1-2.2 0v-4.7a3.6 3.6 0 0 1-2.3-1.4 3.6 3.6 0 0 1-5.1-3.3 3.6 3.6 0 0 1 5.2-3.3A3.6 3.6 0 0 1 12 3Z"/></svg>',
    firework: '<svg viewBox="0 0 24 24"><path d="M12 2.2c.5 0 .95.32 1.1.8l1.62 5.18 5.18 1.62a1.15 1.15 0 0 1 0 2.2l-5.18 1.62-1.62 5.18a1.15 1.15 0 0 1-2.2 0l-1.62-5.18-5.18-1.62a1.15 1.15 0 0 1 0-2.2l5.18-1.62 1.62-5.18c.15-.48.6-.8 1.1-.8ZM19 3.2a.9.9 0 0 1 .9.9V5h.9a.9.9 0 1 1 0 1.8h-.9v.9a.9.9 0 1 1-1.8 0v-.9h-.9a.9.9 0 1 1 0-1.8h.9v-.9a.9.9 0 0 1 .9-.9Z"/></svg>',
    maple: '<svg viewBox="0 0 24 24"><path d="M12 2.5c.45 0 .85.27 1.03.68l1.45 3.35 2.4-.95c.88-.35 1.75.5 1.42 1.4l-.82 2.25 2.55 1.15c.84.38.75 1.6-.14 1.88l-2.85.92.72 1.85c.26.68-.26 1.42-1 1.42h-3.66v3.95a1.1 1.1 0 1 1-2.2 0V16.5H7.24c-.74 0-1.26-.74-1-1.42l.72-1.85-2.85-.92c-.89-.28-.98-1.5-.14-1.88l2.55-1.15-.82-2.25c-.33-.9.54-1.75 1.42-1.4l2.4.95 1.45-3.35c.18-.41.58-.68 1.03-.68Z"/></svg>',
    marigold: '<svg viewBox="0 0 24 24"><path d="M12 2.5a3.4 3.4 0 0 1 3.1 4.8 3.4 3.4 0 0 1 4.6 4.7 3.4 3.4 0 0 1-2.7 5.9 3.4 3.4 0 0 1-5 1.8 3.4 3.4 0 0 1-5-1.8 3.4 3.4 0 0 1-2.7-5.9 3.4 3.4 0 0 1 4.6-4.7A3.4 3.4 0 0 1 12 2.5Zm0 6.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z"/></svg>',
    mask: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M3.2 7.5c0-1.2 1.1-2.1 2.3-1.9 2.2.4 4.3 1.4 6.5 1.4s4.3-1 6.5-1.4c1.2-.2 2.3.7 2.3 1.9v3.2c0 4.5-3.9 7.8-8.8 7.8S3.2 15.2 3.2 10.7V7.5Zm5.3 3.9a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm7 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z"/></svg>',
    pretzel: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 3.2c4.8 0 8.5 3.6 8.5 8 0 2.7-1.4 5.1-3.5 6.6l1.3 1.8a1.2 1.2 0 1 1-1.9 1.4l-1.7-2.2a9 9 0 0 1-5.4 0L7.6 21a1.2 1.2 0 1 1-1.9-1.4L7 17.8c-2.1-1.5-3.5-3.9-3.5-6.6 0-4.4 3.7-8 8.5-8Zm0 3c-2.9 0-5.2 2.1-5.2 4.8 0 2.5 2.2 4.5 5.2 4.5s5.2-2 5.2-4.5c0-2.7-2.3-4.8-5.2-4.8Z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2.4c.5 0 .95.28 1.17.73l2.48 5.02 5.54.81c.5.07.91.42 1.06.9.16.48.03 1.01-.33 1.36l-4.01 3.91.95 5.52c.08.5-.12 1-.53 1.29a1.3 1.3 0 0 1-1.39.1L12 19.44l-4.95 2.6a1.3 1.3 0 0 1-1.39-.1c-.41-.29-.61-.79-.53-1.29l.95-5.52-4.01-3.91a1.3 1.3 0 0 1-.33-1.36c.15-.48.56-.83 1.06-.9l5.54-.81 2.48-5.02c.22-.45.67-.73 1.18-.73Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM2 13h2a1 1 0 0 0 0-2H2a1 1 0 0 0 0 2Zm18 0h2a1 1 0 0 0 0-2h-2a1 1 0 0 0 0 2ZM11 2v2a1 1 0 0 0 2 0V2a1 1 0 0 0-2 0Zm0 18v2a1 1 0 0 0 2 0v-2a1 1 0 0 0-2 0ZM5.99 4.58a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 1 0 1.41-1.41L5.99 4.58Zm12.37 12.37a1 1 0 0 0-1.41 1.41l1.06 1.06a1 1 0 1 0 1.41-1.41l-1.06-1.06Zm1.06-10.96a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 1 0 1.41 1.41l1.06-1.06ZM7.05 18.36a1 1 0 0 0-1.41-1.41l-1.06 1.06a1 1 0 1 0 1.41 1.41l1.06-1.06Z"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path d="M12.4 2.3c.6.4 1.8 2 2.4 4.1.6-.9 1-1.8 1.2-2.4.2-.6.9-.7 1.3-.2 2.2 2.8 3.4 5.8 3.4 8.7 0 4.9-3.8 8.7-8.7 8.7s-8.7-3.8-8.7-8.7c0-3.7 2.4-6.8 5.2-9.2 1.3-1.1 2.7-1.6 3.9-1Zm-.4 9.5c-1.5 1.5-2.6 3-2.6 4.7a2.6 2.6 0 1 0 5.2 0c0-1.7-1.1-3.2-2.6-4.7Z"/></svg>',
    lotus: '<svg viewBox="0 0 24 24"><path d="M12 4c1.9 2.3 3.1 5 3.1 7.6 0 2.2-1.4 4.2-3.1 5.4-1.7-1.2-3.1-3.2-3.1-5.4C8.9 9 10.1 6.3 12 4ZM5.4 8.6c2.2.7 4 2.5 4.7 4.9.6 2-.1 4.1-1.5 5.4-2.5-.8-4.4-2.7-5-5.2-.4-1.8.3-3.8 1.8-5.1Zm13.2 0c1.5 1.3 2.2 3.3 1.8 5.1-.6 2.5-2.5 4.4-5 5.2-1.4-1.3-2.1-3.4-1.5-5.4.7-2.4 2.5-4.2 4.7-4.9ZM5 19.6h14a1.1 1.1 0 1 1 0 2.2H5a1.1 1.1 0 1 1 0-2.2Z"/></svg>',
    egg: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.5c3.9 0 7.5 6.1 7.5 11.4 0 4.4-3.3 7.6-7.5 7.6s-7.5-3.2-7.5-7.6C4.5 8.6 8.1 2.5 12 2.5Zm-4.9 9.7 2.4 1.8 2.5-2 2.5 2 2.4-1.8c.2.8.3 1.6.3 2.3l-2.7 2-2.5-2-2.5 2-2.7-2c0-.7.1-1.5.3-2.3Z"/></svg>',
    crown: '<svg viewBox="0 0 24 24"><path d="M3.6 7.4c.5-.5 1.3-.4 1.7.1l3.1 3.7 2.6-5.2c.4-.8 1.6-.8 2 0l2.6 5.2 3.1-3.7c.4-.5 1.2-.6 1.7-.1.4.4.5 1 .4 1.5l-1.9 8.2a2.2 2.2 0 0 1-2.1 1.7H7.2a2.2 2.2 0 0 1-2.1-1.7L3.2 8.9c-.1-.5 0-1.1.4-1.5Z"/></svg>',
    carp: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M21 12c0-1.8-2.1-4.1-5.6-4.7-2.4-.4-5.1.5-7.4 2.4L4.2 7.4c-.9-.6-2 .1-1.8 1.2l.8 3.4-.8 3.4c-.2 1.1.9 1.8 1.8 1.2l3.8-2.3c2.3 1.9 5 2.8 7.4 2.4 3.5-.6 5.6-2.9 5.6-4.7Zm-4.4-.1a1.2 1.2 0 1 1 0-2.4 1.2 1.2 0 0 1 0 2.4Z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M19.8 4.2C10.8 4.2 4.6 9.5 4.2 19.6a.9.9 0 0 0 .9.9c10.1-.4 15.4-6.6 15.4-15.6 0-.4-.3-.7-.7-.7Zm-2.9 4.2-8.4 8.4a1 1 0 0 1-1.4-1.4l8.4-8.4a1 1 0 1 1 1.4 1.4Z"/></svg>'
  };
  // --- 4. Crisp 32x32 Floating SVG Sprites (Cached as 64x64 Offscreen Canvases) ---
  const FLOAT_SVGS = {
    redLantern: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="3" width="6" height="3" rx="1.2" fill="#ffd54f"/><ellipse cx="16" cy="15.5" rx="9" ry="10.5" fill="#e53935"/><ellipse cx="16" cy="15.5" rx="4.6" ry="10.2" fill="#ff7043" opacity=".55"/><rect x="13.2" y="25" width="5.6" height="2.6" rx="1" fill="#ffd54f"/><line x1="16" y1="27.6" x2="16" y2="30.5" stroke="#ffca28" stroke-width="2" stroke-linecap="round"/></svg>',
    goldLantern: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="13" y="3.5" width="6" height="2.8" rx="1.2" fill="#ff8f00"/><path d="M10 6.5h12l2.6 9.5-3.2 8.5H10.6L7.4 16 10 6.5z" fill="#ffb300"/><ellipse cx="16" cy="15.5" rx="4.2" ry="5.5" fill="#fff59d" opacity=".85"/><rect x="13" y="24.5" width="6" height="2.6" rx="1" fill="#e65100"/></svg>',
    goldCoin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#ffca28"/><circle cx="16" cy="16" r="8.2" fill="#ffb300"/><rect x="12.5" y="12.5" width="7" height="7" rx="1.4" fill="#fff8e1"/></svg>',
    sakuraFlower: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="sf" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#f06292"/><stop offset="45%" stop-color="#f8bbd0"/><stop offset="100%" stop-color="#ffe4ec"/></radialGradient></defs><path d="M16 14.2c-2.6-3.8-4.4-8.4-1.6-10.6 1.2-.8 2 .8 1.6 2.4.4-1.6 1.2-3.2 2.4-2.4 2.8 2.2 1 6.8-2.4 10.6z" fill="url(#sf)"/><path d="M16 14.2c-2.6-3.8-4.4-8.4-1.6-10.6 1.2-.8 2 .8 1.6 2.4.4-1.6 1.2-3.2 2.4-2.4 2.8 2.2 1 6.8-2.4 10.6z" fill="url(#sf)" transform="rotate(72 16 16)"/><path d="M16 14.2c-2.6-3.8-4.4-8.4-1.6-10.6 1.2-.8 2 .8 1.6 2.4.4-1.6 1.2-3.2 2.4-2.4 2.8 2.2 1 6.8-2.4 10.6z" fill="url(#sf)" transform="rotate(144 16 16)"/><path d="M16 14.2c-2.6-3.8-4.4-8.4-1.6-10.6 1.2-.8 2 .8 1.6 2.4.4-1.6 1.2-3.2 2.4-2.4 2.8 2.2 1 6.8-2.4 10.6z" fill="url(#sf)" transform="rotate(216 16 16)"/><path d="M16 14.2c-2.6-3.8-4.4-8.4-1.6-10.6 1.2-.8 2 .8 1.6 2.4.4-1.6 1.2-3.2 2.4-2.4 2.8 2.2 1 6.8-2.4 10.6z" fill="url(#sf)" transform="rotate(288 16 16)"/><circle cx="16" cy="16" r="2.6" fill="#ffca28"/><circle cx="14.2" cy="14.4" r=".8" fill="#fff59d"/><circle cx="17.8" cy="14.4" r=".8" fill="#fff59d"/><circle cx="16" cy="18.2" r=".8" fill="#fff59d"/></svg>',
    sakuraPetal: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe4ee"/><stop offset="65%" stop-color="#f8a5c2"/><stop offset="100%" stop-color="#ec407a"/></linearGradient></defs><path d="M16 28.5c-5.8-4.2-8.8-10.6-7.6-17.2.7-4 3.4-7.2 5.8-7.6 1.1-.2 1.6 1.2 1.8 2.8.2-1.6.7-3 1.8-2.8 2.4.4 5.1 3.6 5.8 7.6 1.2 6.6-1.8 13-7.6 17.2z" fill="url(#sp)"/></svg>',
    sakuraPetal2: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="sp2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff0f5"/><stop offset="60%" stop-color="#f48fb1"/><stop offset="100%" stop-color="#d81b60"/></linearGradient></defs><path d="M13 27.5c-5-3.8-6.4-10.4-3.8-16.4 1.6-3.6 4.8-6.4 7-6.2 1 .1 1.1 1.6.8 3 1-1.3 2.2-2.4 3.2-1.8 2.2 1.2 3.2 5.4 2 9.8-1.4 5.4-5.2 9.6-9.2 11.6z" fill="url(#sp2)"/></svg>',
    waterDrop: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3.5C20.5 10 25 14.5 25 19.5a9 9 0 1 1-18 0C7 14.5 11.5 10 16 3.5z" fill="#29b6f6"/><ellipse cx="12.5" cy="18.5" rx="2.2" ry="3.8" transform="rotate(-15 12.5 18.5)" fill="#e1f5fe" opacity=".75"/></svg>',
    waterBubble: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="10.5" fill="#81d4fa" opacity=".45" stroke="#4fc3f7" stroke-width="2"/><circle cx="12.2" cy="12" r="2.6" fill="#ffffff" opacity=".8"/></svg>',
    fullMoon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11.5" fill="#ffe082"/><circle cx="12" cy="13" r="2.4" fill="#ffca28" opacity=".65"/><circle cx="20" cy="19" r="3" fill="#ffca28" opacity=".55"/><circle cx="19" cy="11.5" r="1.6" fill="#ffca28" opacity=".5"/></svg>',
    tulipRed: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><line x1="16" y1="20" x2="16" y2="29" stroke="#43a047" stroke-width="2.6" stroke-linecap="round"/><path d="M16 4c2.2 2 3.8 4.4 4.2 6.8l3.2-2.4v6.2a7.4 7.4 0 0 1-14.8 0V8.4l3.2 2.4C12.2 8.4 13.8 6 16 4z" fill="#ef5350"/></svg>',
    tulipOrange: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><line x1="16" y1="20" x2="16" y2="29" stroke="#66bb6a" stroke-width="2.6" stroke-linecap="round"/><path d="M16 4c2.2 2 3.8 4.4 4.2 6.8l3.2-2.4v6.2a7.4 7.4 0 0 1-14.8 0V8.4l3.2 2.4C12.2 8.4 13.8 6 16 4z" fill="#ff9800"/></svg>',
    sproutLeaf: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M25 6C14.5 6 7 12.2 6.2 24.5 18 23.5 25 16.5 25 6z" fill="#66bb6a"/><path d="M8 24 20.5 11.5" stroke="#c8e6c9" stroke-width="2" stroke-linecap="round"/></svg>',
    shamrock: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#43a047"><circle cx="16" cy="9.5" r="5.5"/><circle cx="10.2" cy="17" r="5.5"/><circle cx="21.8" cy="17" r="5.5"/></g><path d="M16 18v9.5" stroke="#2e7d32" stroke-width="2.8" stroke-linecap="round"/></svg>',
    mapleOrange: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3l2.6 5.4 4.2-1.6-1.4 4.4 4.6 2-4.8 2 1.2 3.6h-5.2v6.2h-2.4v-6.2H9.6l1.2-3.6-4.8-2 4.6-2-1.4-4.4 4.2 1.6z" fill="#fb8c00"/></svg>',
    mapleRed: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3l2.6 5.4 4.2-1.6-1.4 4.4 4.6 2-4.8 2 1.2 3.6h-5.2v6.2h-2.4v-6.2H9.6l1.2-3.6-4.8-2 4.6-2-1.4-4.4 4.2 1.6z" fill="#e53935"/></svg>',
    marigold: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="9" r="5" fill="#ffb300"/><circle cx="22.5" cy="13.5" r="5" fill="#ff9800"/><circle cx="20" cy="21.5" r="5" fill="#ffb300"/><circle cx="12" cy="21.5" r="5" fill="#ff9800"/><circle cx="9.5" cy="13.5" r="5" fill="#ffb300"/><circle cx="16" cy="16" r="4.5" fill="#f57c00"/></svg>',
    carnivalMask: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M4 11c3 1 7 2.5 12 2.5S25 12 28 11v4c0 5-4.8 8.5-12 8.5S4 20 4 15v-4z" fill="#ab47bc"/><circle cx="11.5" cy="15.5" r="2.6" fill="#fff59d"/><circle cx="20.5" cy="15.5" r="2.6" fill="#fff59d"/><path d="M16 7l2 4h-4l2-4z" fill="#ffd54f"/></svg>',
    wattle: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><line x1="8" y1="25" x2="22" y2="8" stroke="#43a047" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="12" r="3.6" fill="#ffd600"/><circle cx="21" cy="11" r="3.2" fill="#ffca28"/><circle cx="18.5" cy="18" r="3.6" fill="#ffd600"/><circle cx="12" cy="18.5" r="3.2" fill="#ffca28"/></svg>',
    bavarianDiamond: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,3 27,16 16,29 5,16" fill="#1e88e5"/><polygon points="16,8 22.5,16 16,24 9.5,16" fill="#e3f2fd"/></svg>',
    tanzakuPink: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="10.5" y="4" width="11" height="24" rx="2.8" fill="#f48fb1"/><circle cx="16" cy="7.5" r="1.4" fill="#fff"/><line x1="16" y1="12" x2="16" y2="23" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/></svg>',
    tanzakuBlue: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="10.5" y="4" width="11" height="24" rx="2.8" fill="#64b5f6"/><circle cx="16" cy="7.5" r="1.4" fill="#fff"/><line x1="16" y1="12" x2="16" y2="23" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/></svg>',
    sunGlow: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="7.5" fill="#ffd54f"/><g stroke="#ffca28" stroke-width="2.4" stroke-linecap="round"><line x1="16" y1="3" x2="16" y2="6.2"/><line x1="16" y1="25.8" x2="16" y2="29"/><line x1="3" y1="16" x2="6.2" y2="16"/><line x1="25.8" y1="16" x2="29" y2="16"/><line x1="6.8" y1="6.8" x2="9" y2="9"/><line x1="23" y1="23" x2="25.2" y2="25.2"/><line x1="25.2" y1="6.8" x2="23" y2="9"/><line x1="9" y1="23" x2="6.8" y2="25.2"/></g></svg>',
    lotusLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 5c2.8 3.2 4.5 7 4.5 10.5 0 3-2 5.5-4.5 7-2.5-1.5-4.5-4-4.5-7 0-3.5 1.7-7.3 4.5-10.5z" fill="#f48fb1"/><path d="M8 12c3.5.8 6 3.5 6.8 7.5-3.8-.5-6.8-3-7.5-6.5-.2-.4.2-1 .7-1z" fill="#f8bbd0"/><path d="M24 12c-3.5.8-6 3.5-6.8 7.5 3.8-.5 6.8-3 7.5-6.5.2-.4-.2-1-.7-1z" fill="#f8bbd0"/><circle cx="16" cy="14" r="3" fill="#ffca28"/></svg>',
    sparkGold: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3l3.2 9.2L28.5 16l-9.3 3.2L16 28.5l-3.2-9.3L3.5 16l9.3-3.8z" fill="#ffd54f"/></svg>',
    ember: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4c4 5 7 9.2 7 14a7 7 0 1 1-14 0c0-4.8 3-9 7-14z" fill="#ff7043"/><path d="M16 12c2 2.5 3.4 4.5 3.4 6.6a3.4 3.4 0 1 1-6.8 0c0-2.1 1.4-4.1 3.4-6.6z" fill="#ffd54f"/></svg>',
    easterEgg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4c5.2 0 9.5 7.6 9.5 14.2 0 5.4-4.1 9.3-9.5 9.3s-9.5-3.9-9.5-9.3C6.5 11.6 10.8 4 16 4z" fill="#ce93d8"/><path d="M7.5 16.5l4.2 2.8 4.3-3 4.3 3 4.2-2.8" fill="none" stroke="#fff59d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    crownGold: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M5 10l5.5 5L16 7l5.5 8L27 10l-2.5 13h-17L5 10z" fill="#ff9800"/><circle cx="16" cy="6.5" r="2" fill="#ffd54f"/></svg>',
    carpKoi: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M27 16c0-3-3.5-6.5-9-7-3.5-.3-7 1-10 3.8L4 10v12l4-2.8c3 2.8 6.5 4.1 10 3.8 5.5-.5 9-4 9-7z" fill="#42a5f5"/><circle cx="22" cy="14.5" r="1.8" fill="#fff"/><path d="M14 11.5c1.6 2.8 1.6 6.2 0 9" stroke="#e3f2fd" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
    ginkgo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 21C8 19 5 12 7 7c3.5 1.5 6.8 2 9 5.5C18.2 9 21.5 8.5 25 7c2 5-1 12-9 14z" fill="#ffca28"/><line x1="16" y1="20" x2="16" y2="29" stroke="#f57f17" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };

  function adaptColor(hex, dark) {
    if (!hex || hex[0] !== '#') return hex || '#ffffff';
    let h = hex.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let hue = 0, s = 0, l = (mx + mn) / 2;
    if (d > 1e-4) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (mx === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (mx === g) hue = ((b - r) / d + 2) * 60;
      else hue = ((r - g) / d + 4) * 60;
    }
    if (dark) { l = Math.max(0.64, Math.min(0.86, l < 0.55 ? l + 0.22 : l + 0.06)); s = s < 0.08 ? s : Math.min(0.95, s * 1.08); }
    else { l = s < 0.08 ? Math.min(0.54, Math.max(0.36, l * 0.58)) : Math.max(0.36, Math.min(0.55, l > 0.6 ? l - 0.18 : l * 0.90)); s = s < 0.08 ? s : Math.min(0.96, s * 1.18); }
    return `hsl(${Math.round(hue)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }

  const spriteCache = {};
  const urlToImg = (url, dark = false) => new Promise((res) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      try {
        const oc = document.createElement('canvas');
        oc.width = 64; oc.height = 64;
        const c = oc.getContext('2d');
        c.save();
        if (dark) {
          c.filter = 'saturate(1.12) brightness(1.08)';
          c.shadowColor = 'rgba(0,0,0,0.34)';
          c.shadowBlur = 3;
        } else {
          c.filter = 'saturate(1.16) contrast(1.08) brightness(0.92)';
          c.shadowColor = 'rgba(40,20,55,0.20)';
          c.shadowBlur = 2.5;
          c.shadowOffsetY = 1;
        }
        c.drawImage(img, 4, 4, 56, 56);
        c.restore();
        res(oc);
      } catch (_) { res(img); }
    };
    img.onerror = () => res(null);
    img.src = url;
  });

  const ANIM_KIND = {
    bat: 'flap',
    sakura: 'flutter', sakuraFlower: 'flutter', sakuraPetal: 'flutter', sakuraPetal2: 'flutter',
    shiuli: 'flutter', kash: 'flutter', maple: 'flutter', mapleOrange: 'flutter', mapleRed: 'flutter',
    'fallen-leaf': 'flutter', ginkgo: 'flutter', feather: 'flutter', herb: 'flutter', bel: 'flutter',
    leaf: 'flutter', sproutLeaf: 'flutter', blossom: 'flutter', hibiscus: 'flutter', tulip: 'flutter',
    tulipRed: 'flutter', tulipOrange: 'flutter', shamrock: 'flutter', clover: 'flutter', rose: 'flutter',
    bouquet: 'flutter', marigold: 'flutter', wattle: 'flutter',
    diya: 'flicker', candle: 'flicker', fire: 'flicker', ember: 'flicker',
    lantern: 'flicker', 'red-lantern': 'flicker', redLantern: 'flicker', goldLantern: 'flicker', lotusLight: 'flicker',
    sparkles: 'twinkle', fireworks: 'twinkle', sparkler: 'twinkle', 'glow-star': 'twinkle',
    'shooting-star': 'twinkle', star: 'twinkle', sparkGold: 'twinkle', 'confetti-ball': 'twinkle', 'party-popper': 'twinkle', partyPopper: 'twinkle',
    balloon: 'squish', balloon1: 'squish', balloon2: 'squish', balloon3: 'squish', balloon4: 'squish', balloon5: 'squish',
    ghost: 'squish', bubbles: 'squish', droplet: 'squish', waterDrop: 'squish', waterBubble: 'squish',
    'chick-egg': 'squish', easterEgg: 'squish', rabbit: 'squish',
    heart: 'heartbeat', 'cupid-heart': 'heartbeat',
    bell: 'swing', kite: 'swing', carp: 'swing', carpKoi: 'swing', tanabata: 'swing',
    tanzakuPink: 'swing', tanzakuBlue: 'swing', 'red-envelope': 'swing', 'xmas-tree': 'swing',
    ribbon: 'swing', rakhi: 'swing', pinata: 'swing', 'spider-web': 'swing',
    dhak: 'beat', drum: 'beat', maracas: 'beat', 'music-notes': 'beat', mask: 'beat',
    carnivalMask: 'beat', firecracker: 'beat', champagne: 'beat',
    snowflake: 'snow', snowDark: 'snow', snowLight: 'snow', snowDotDark: 'snow', snowDotLight: 'snow'
  };

  function getSpriteAnim(name, t, ph) {
    const clean = name ? (name.startsWith('ext:') ? name.slice(4) : name) : '';
    const kind = ANIM_KIND[clean] || 'glide';
    let sx = 1, sy = 1, dy = 0, rot = null, aMul = 1, glow = null;
    if (kind === 'flutter') {
      const w = Math.sin(t * 2.8 + ph);
      sx = 0.42 + 0.58 * Math.abs(Math.cos(t * 2.1 + ph));
      sy = 0.92 + 0.08 * Math.sin(t * 3.4 + ph);
      rot = w * 0.42;
      dy = Math.sin(t * 2.4 + ph) * 2.2;
    } else if (kind === 'flicker') {
      const f = Math.sin(t * 9.5 + ph) * 0.5 + Math.sin(t * 15.2 + ph * 1.7) * 0.5;
      sx = 1 - f * 0.05; sy = 1 + f * 0.09; aMul = 0.88 + f * 0.12;
      rot = Math.sin(t * 1.8 + ph) * 0.12; glow = 'rgba(255, 196, 70, 0.34)';
    } else if (kind === 'twinkle') {
      const p = 0.5 + 0.5 * Math.sin(t * 5.2 + ph);
      const s = 0.78 + p * p * 0.34;
      sx = s; sy = s; aMul = 0.62 + p * 0.38;
    } else if (kind === 'squish') {
      const q = Math.sin(t * 3.6 + ph);
      sx = 1 + q * 0.09; sy = 1 - q * 0.09;
      dy = Math.sin(t * 2.6 + ph) * 2.6; rot = Math.sin(t * 1.6 + ph) * 0.14;
    } else if (kind === 'heartbeat') {
      const beat = Math.pow(Math.max(0, Math.sin(t * 3.4 + ph)), 4) + 0.55 * Math.pow(Math.max(0, Math.sin(t * 3.4 + ph - 0.55)), 6);
      const s = 0.94 + beat * 0.22;
      sx = s; sy = s; rot = Math.sin(t * 1.5 + ph) * 0.12;
    } else if (kind === 'swing') {
      rot = Math.sin(t * 2.6 + ph) * 0.28; dy = Math.cos(t * 2.6 + ph) * 1.6;
    } else if (kind === 'beat') {
      const b = Math.pow(Math.max(0, Math.sin(t * 5.4 + ph)), 6);
      sx = 1 + b * 0.18; sy = 1 - b * 0.10; rot = Math.sin(t * 5.4 + ph) * 0.20;
    } else if (kind === 'snow') {
      const g = 0.5 + 0.5 * Math.sin(t * 3.0 + ph);
      aMul = 0.82 + g * 0.18;
    } else {
      const g = Math.sin(t * 2.2 + ph);
      const s = 0.95 + (g * 0.5 + 0.5) * 0.11;
      sx = s; sy = s; rot = g * 0.14; dy = Math.cos(t * 2.0 + ph) * 1.8;
    }
    return { sx, sy, dy, rot, aMul, glow };
  }

const svgToImg = (svg, dark = false) => new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      try {
        const oc = document.createElement('canvas');
        oc.width = 64; oc.height = 64;
        const c = oc.getContext('2d');
        c.save();
        if (dark) { c.filter = 'saturate(1.15) brightness(1.12)'; c.shadowColor = 'rgba(0,0,0,0.32)'; c.shadowBlur = 3; }
        else { c.filter = 'saturate(1.24) contrast(1.12) brightness(0.86)'; c.shadowColor = 'rgba(40,20,55,0.22)'; c.shadowBlur = 2.5; c.shadowOffsetY = 1; }
        c.drawImage(img, 4, 4, 56, 56);
        c.restore();
        res(oc);
      } catch (_) { res(img); }
    };
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  });
  async function ensureSprites(names) {
    const dark = isDark();
    await Promise.all([...new Set(names)].map(async (n) => {
      const k = n + (dark ? ':d' : ':l');
      if (spriteCache[k]) return;
      if (n.startsWith('ext:')) spriteCache[k] = await urlToImg(`assets/fest-sprites/${n.slice(4)}.svg`, dark);
      else if (FLOAT_SVGS[n]) spriteCache[k] = await svgToImg(FLOAT_SVGS[n], dark);
    }));
  }
  // --- 5. 30 World Regional Festivals (Strict IP-Gated, 10-Color M3 Palettes & Custom Physics) ---
  const REGIONAL_FESTIVALS = [
    {
      id: 'lunar-new-year', label: 'Lunar New Year', tag: 'East & SE Asia',
      countries: ['CN','TW','HK','MO','SG','MY','VN','KR'],
      match: (d) => tableMatch(d, LNY, 1, 3),
      icon: 'lantern', title: 'Happy Lunar New Year!',
      sub: 'May glowing lanterns and golden fortune light up your year with joy, peace, and fresh beginnings.',
      pal: ['#fff5f5','#fde6e6','#b82525','#ffd0cc','#3d0d0d','#1d1111','#2c1919','#ff9b93','#611b1b','#ffe8e6'],
      fx: { count: 26, dir: -1, speed: [10, 20], sway: [10, 20], size: [14, 24], spin: [-0.14, 0.14], opacity: [0.46, 0.88], sprites: ['ext:red-lantern', 'ext:red-envelope', 'ext:firecracker', 'goldCoin'] }
    },
    {
      id: 'sakura', label: 'Sakura Season', tag: 'Hanami · Spring',
      countries: ['JP','KR'],
      match: (d) => inRange(d, 3, 25, 4, 10),
      icon: 'sakura', title: 'Happy Sakura Season!',
      sub: 'May gentle cherry blossom breezes bring serene spring days, inspiration, and warm moments.',
      pal: ['#fff6f9','#fde7ef','#b03060','#ffd4e4','#3b1022','#1d1216','#2b1a20','#ffa3c2','#5e1d36','#ffeaf1'],
      fx: { count: 32, dir: 1, speed: [10, 21], sway: [14, 28], size: [11, 21], spin: [-0.32, 0.32], opacity: [0.44, 0.88], sprites: ['ext:sakura', 'sakuraPetal', 'sakuraPetal2'] }
    },
    {
      id: 'songkran', label: 'Songkran Festival', tag: 'Thai New Year',
      countries: ['TH','LA','KH','MM'],
      match: (d) => inRange(d, 4, 13, 4, 15),
      icon: 'droplet', title: 'Sawasdee Pee Mai!',
      sub: 'Wishing you a refreshing, joyful, and blessed Songkran filled with cool splashes and bright energy.',
      pal: ['#f2faff','#e1f3fc','#0b6c94','#bfe9ff','#072938','#0e181e','#16262f','#80d4fa','#13475e','#e3f6ff'],
      fx: { count: 30, dir: 1, speed: [14, 26], sway: [7, 16], size: [11, 21], spin: [-0.15, 0.15], opacity: [0.42, 0.86], sprites: ['ext:droplet', 'ext:bubbles', 'waterDrop'] }
    },
    {
      id: 'mid-autumn', label: 'Mid-Autumn & Chuseok', tag: 'Harvest Moon',
      countries: ['CN','TW','HK','KR','VN','SG'],
      match: (d) => tableMatch(d, MID_AUTUMN, 1, 1),
      icon: 'moon', title: 'Happy Mid-Autumn!',
      sub: 'Warm wishes for cozy reunions, gratitude, sweet mooncakes, and luminous full-moon nights.',
      pal: ['#fffaf0','#fcf1d6','#9e6500','#ffe299','#382400','#1c170e','#2a2214','#ffd369','#593d0b','#fff4d6'],
      fx: { count: 24, dir: -1, speed: [8, 17], sway: [9, 19], size: [13, 23], spin: [-0.14, 0.14], opacity: [0.44, 0.88], sprites: ['ext:full-moon', 'ext:mooncake', 'ext:red-lantern', 'ext:sparkles'] }
    },
    {
      id: 'nowruz', label: 'Nowruz', tag: 'Spring Equinox',
      countries: ['IR','AF','TJ','AZ','UZ','KZ','KG','TM'],
      match: (d) => inRange(d, 3, 20, 3, 22),
      icon: 'tulip', title: 'Nowruz Mobarak!',
      sub: 'Wishing you spring renewal, blooming hopes, vibrant health, and a harmonious new year ahead.',
      pal: ['#f3faf5','#e4f4e8','#1f7339','#c2f0cf','#0d2e17','#101a13','#18281d','#86dfa0','#1c4d2b','#e6faec'],
      fx: { count: 26, dir: 1, speed: [10, 20], sway: [12, 22], size: [13, 23], spin: [-0.22, 0.22], opacity: [0.44, 0.86], sprites: ['ext:tulip', 'ext:blossom', 'ext:seedling', 'ext:herb'] }
    },
    {
      id: 'bd-victory', label: 'BD Victory Day', tag: '16 December',
      countries: ['BD'],
      match: (d) => inRange(d, 12, 16, 12, 16),
      icon: 'flag', title: 'Happy Victory Day!',
      sub: 'Honoring courage, heritage, and the proud spirit of 16 December across Bangladesh with warm respect.',
      pal: ['#f2faf6','#e1f3ea','#0f704c','#b9f0d8','#082d1f','#0e1a15','#162921','#7ee0b8','#134c36','#e3faf0'],
      fx: { count: 28, dir: 1, speed: [11, 22], sway: [10, 20], size: [8, 14], spin: [-0.28, 0.28], opacity: [0.46, 0.88], colors: ['#006a4e', '#f42a41', '#26a66b', '#ffd54f'], shapes: ['pill', 'circle', 'star'] }
    },
    {
      id: 'bd-independence', label: 'BD Independence Day', tag: '26 March',
      countries: ['BD'],
      match: (d) => inRange(d, 3, 26, 3, 26),
      icon: 'flag', title: 'Happy Independence Day!',
      sub: 'Warm greetings on 26 March — celebrating freedom, resilience, and timeless pride in Bangladesh.',
      pal: ['#f3faf6','#e2f4eb','#0f704c','#bbf0d9','#082d1f','#0e1a15','#162921','#80e0b9','#134c36','#e4faf1'],
      fx: { count: 28, dir: 1, speed: [11, 22], sway: [10, 20], size: [8, 14], spin: [-0.28, 0.28], opacity: [0.46, 0.88], colors: ['#006a4e', '#f42a41', '#43a047', '#ff6e7a'], shapes: ['pill', 'circle'] }
    },
    {
      id: 'st-patricks', label: "St. Patrick's Day", tag: '17 March',
      countries: ['IE','GB','US','CA','AU','NZ'],
      match: (d) => inRange(d, 3, 17, 3, 17),
      icon: 'clover', title: "Happy St. Patrick's Day!",
      sub: 'Wishing you a touch of Irish luck, bright green cheer, and plenty of smiles all day long.',
      pal: ['#f2fbf3','#e1f5e4','#1c7532','#bdf2c7','#0a2e13','#0f1b11','#172a1a','#83e396','#184f24','#e4fae8'],
      fx: { count: 28, dir: 1, speed: [10, 20], sway: [12, 24], size: [13, 22], spin: [-0.26, 0.26], opacity: [0.44, 0.86], sprites: ['ext:shamrock', 'ext:clover', 'ext:sparkles'] }
    },
    {
      id: 'july-4', label: '4th of July', tag: 'Independence Day',
      countries: ['US'],
      match: (d) => inRange(d, 7, 4, 7, 4),
      icon: 'firework', title: 'Happy 4th of July!',
      sub: 'Wishing you dazzling summer skies, joyful gatherings, and a sparkling Independence Day celebration.',
      pal: ['#f4f7ff','#e6edfe','#2854a8','#cfe0ff','#10244a','#101521','#192133','#99bfff','#1f3d75','#e8f0ff'],
      fx: { count: 32, dir: -1, speed: [12, 24], sway: [10, 20], size: [7, 14], spin: [-0.35, 0.35], opacity: [0.46, 0.90], colors: ['#ef5350', '#ffffff', '#42a5f5', '#ffd54f'], shapes: ['star', 'circle', 'pill'] }
    },
    {
      id: 'thanksgiving-us', label: 'Thanksgiving (US)', tag: 'Autumn Harvest',
      countries: ['US'],
      match: (d) => nearDate(d, nthWeekday(d.getFullYear(), 11, 4, 4), 0, 1),
      icon: 'maple', title: 'Happy Thanksgiving!',
      sub: 'May your autumn table overflow with warmth, gratitude, good company, and cozy memories.',
      pal: ['#fff8f2','#fcebe0','#b54e10','#ffd6b8','#3d1905','#1d140e','#2b1e15','#ffb07a','#5e2b0b','#ffede0'],
      fx: { count: 26, dir: 1, speed: [9, 19], sway: [14, 26], size: [13, 23], spin: [-0.28, 0.28], opacity: [0.44, 0.86], sprites: ['ext:maple', 'ext:fallen-leaf', 'ginkgo'] }
    },
    {
      id: 'thanksgiving-ca', label: 'Thanksgiving (CA)', tag: 'Canadian Harvest',
      countries: ['CA'],
      match: (d) => nearDate(d, nthWeekday(d.getFullYear(), 10, 1, 2), 0, 0),
      icon: 'maple', title: 'Happy Thanksgiving!',
      sub: 'Celebrating crisp autumn leaves, gratitude, and warm harvest moments across Canada.',
      pal: ['#fff6f3','#fce9e3','#b83a1d','#ffd5c9','#3d1308','#1d1310','#2b1c17','#ffa38a','#5e2011','#ffebe6'],
      fx: { count: 26, dir: 1, speed: [9, 19], sway: [14, 26], size: [13, 23], spin: [-0.28, 0.28], opacity: [0.44, 0.86], sprites: ['ext:maple', 'ext:fallen-leaf', 'mapleRed'] }
    },
    {
      id: 'dia-muertos', label: 'Día de los Muertos', tag: '1–2 November',
      countries: ['MX','GT','CO','PE','EC','SV'],
      match: (d) => inRange(d, 11, 1, 11, 2),
      icon: 'marigold', title: 'Feliz Día de los Muertos!',
      sub: 'Honoring cherished memories with vibrant marigold petals, warm candlelight, and heartfelt remembrance.',
      pal: ['#fff8f0','#fcecd9','#b85408','#ffd8ad','#3d1b02','#1c140d','#2b1e13','#ffb673','#5e2c06','#ffefe0'],
      fx: { count: 26, dir: 1, speed: [9, 19], sway: [12, 22], size: [13, 22], spin: [-0.24, 0.24], opacity: [0.45, 0.88], sprites: ['ext:blossom', 'ext:candle', 'marigold', 'ext:sparkles'] }
    },
    {
      id: 'brazil-carnival', label: 'Brazil Carnival', tag: 'Carnaval',
      countries: ['BR'],
      match: (d) => {
        const eas = easterDate(d.getFullYear());
        const tue = new Date(eas.getFullYear(), eas.getMonth(), eas.getDate() - 47);
        return nearDate(d, tue, 4, 0);
      },
      icon: 'mask', title: 'Feliz Carnaval!',
      sub: 'Sending vibrant colors, joyful samba rhythms, and celebratory energy straight to your screen.',
      pal: ['#f8f4ff','#eee5fc','#6c32b8','#e2ccff','#260f45','#171120','#241a30','#cfa3ff','#42206e','#f2e8ff'],
      fx: { count: 30, dir: 1, speed: [12, 24], sway: [12, 24], size: [13, 22], spin: [-0.30, 0.30], opacity: [0.46, 0.88], sprites: ['ext:mask', 'ext:confetti-ball', 'ext:party-popper', 'ext:drum'] }
    },
    {
      id: 'bastille-day', label: 'Bastille Day', tag: '14 Juillet',
      countries: ['FR'],
      match: (d) => inRange(d, 7, 14, 7, 14),
      icon: 'flag', title: 'Joyeux 14 Juillet!',
      sub: 'Wishing you a spirited Bastille Day filled with festive cheer, bright skies, and celebration.',
      pal: ['#f4f7ff','#e6eeff','#2052b0','#cde0ff','#0d224a','#101521','#182133','#96bfff','#1b3b78','#e8f0ff'],
      fx: { count: 28, dir: 1, speed: [11, 22], sway: [10, 20], size: [8, 14], spin: [-0.28, 0.28], opacity: [0.44, 0.86], colors: ['#1e56c5', '#ffffff', '#e53935'], shapes: ['pill', 'circle', 'star'] }
    },
    {
      id: 'canada-day', label: 'Canada Day', tag: '1 July',
      countries: ['CA'],
      match: (d) => inRange(d, 7, 1, 7, 1),
      icon: 'maple', title: 'Happy Canada Day!',
      sub: 'Celebrating Canada from coast to coast with crisp red maple leaves and bright summer warmth.',
      pal: ['#fff5f5','#fde6e7','#b8252b','#ffd1d3','#3d0c0e','#1d1112','#2c191a','#ff9ca0','#611a1d','#ffe8e9'],
      fx: { count: 28, dir: 1, speed: [10, 21], sway: [12, 24], size: [13, 23], spin: [-0.26, 0.26], opacity: [0.46, 0.88], sprites: ['ext:maple', 'ext:sparkles'] }
    },
    {
      id: 'australia-day', label: 'Australia Day', tag: '26 January',
      countries: ['AU'],
      match: (d) => inRange(d, 1, 26, 1, 26),
      icon: 'sun', title: 'Happy Australia Day!',
      sub: 'Sending bright golden wattle cheer, sunny summer vibes, and warm wishes across Australia.',
      pal: ['#f2fbf8','#e1f5ee','#0f7363','#b8f2e6','#082e28','#0e1b18','#162a26','#7de3d0','#144d43','#e3faf5'],
      fx: { count: 26, dir: 0, speed: [9, 18], sway: [11, 22], size: [13, 23], spin: [-0.22, 0.22], opacity: [0.45, 0.88], sprites: ['wattle', 'ext:sun', 'ext:sparkles'] }
    },
    {
      id: 'oktoberfest', label: 'Oktoberfest', tag: 'Autumn Fest',
      countries: ['DE','AT','CH'],
      match: (d) => inRange(d, 9, 19, 10, 4),
      icon: 'pretzel', title: 'Happy Oktoberfest!',
      sub: 'Wishing you cheerful Bavarian autumn vibes, hearty laughs, and festive good times ahead.',
      pal: ['#f2f8ff','#e2effe','#1960a8','#c7e3ff','#0c2947','#0f1721','#182433','#8fc5ff','#1b4470','#e6f2ff'],
      fx: { count: 26, dir: 1, speed: [10, 20], sway: [10, 20], size: [12, 21], spin: [-0.24, 0.24], opacity: [0.44, 0.86], sprites: ['ext:pretzel', 'bavarianDiamond', 'ext:sparkles'] }
    },
    {
      id: 'tanabata', label: 'Tanabata Star Fest', tag: '7 July · Japan',
      countries: ['JP'],
      match: (d) => inRange(d, 7, 7, 7, 7),
      icon: 'star', title: 'Happy Tanabata!',
      sub: 'May your colorful wishes flutter gently toward the Milky Way and shine bright tonight.',
      pal: ['#f6f4ff','#eae6fe','#553cb0','#dcd4ff','#1e1445','#14121f','#201d30','#c2b3ff','#382970','#efebff'],
      fx: { count: 28, dir: -1, speed: [9, 18], sway: [12, 24], size: [13, 23], spin: [-0.18, 0.18], opacity: [0.44, 0.88], sprites: ['ext:tanabata', 'tanzakuPink', 'tanzakuBlue', 'ext:glow-star'] }
    },
    {
      id: 'midsummer', label: 'Midsummer', tag: 'Summer Solstice',
      countries: ['SE','FI','NO','DK','IS'],
      match: (d) => inRange(d, 6, 19, 6, 24),
      icon: 'sun', title: 'Glad Midsommar!',
      sub: 'Celebrating the brightest golden days of Nordic summer with wildflowers and endless daylight.',
      pal: ['#fffcf0','#fcf5d4','#996b00','#ffe894','#382700','#1c190e','#2a2513','#ffdc66','#57410b','#fff6d6'],
      fx: { count: 26, dir: 0, speed: [8, 16], sway: [10, 20], size: [13, 22], spin: [-0.20, 0.20], opacity: [0.44, 0.86], sprites: ['ext:sun', 'ext:sunflower', 'ext:blossom', 'ext:herb'] }
    },
    {
      id: 'bonfire-night', label: 'Bonfire Night', tag: '5 November · UK',
      countries: ['GB'],
      match: (d) => inRange(d, 11, 5, 11, 5),
      icon: 'flame', title: 'Happy Bonfire Night!',
      sub: 'Remember, remember — wishing you cozy embers, warm scarves, and dazzling autumn firework skies.',
      pal: ['#fff7f1','#fdebde','#bd4912','#ffd6bd','#3d1705','#1d130e','#2b1d15','#ffab7d','#61270b','#ffede2'],
      fx: { count: 28, dir: -1, speed: [11, 23], sway: [10, 22], size: [12, 21], spin: [-0.22, 0.22], opacity: [0.46, 0.88], sprites: ['ext:fire', 'ember'] }
    },
    {
      id: 'loy-krathong', label: 'Loy Krathong', tag: 'Festival of Lights',
      countries: ['TH'],
      match: (d) => tableMatch(d, LOY_KRATHONG, 0, 1),
      icon: 'lotus', title: 'Happy Loy Krathong!',
      sub: 'May floating lotus lights carry away every worry and invite peace, clarity, and good fortune.',
      pal: ['#fff9f2','#fceee0','#a85c10','#ffdcba','#3b2005','#1c160f','#2a2117','#ffc282','#5c340b','#fff0e0'],
      fx: { count: 24, dir: -1, speed: [8, 16], sway: [10, 20], size: [14, 24], spin: [-0.14, 0.14], opacity: [0.45, 0.88], sprites: ['ext:lotus', 'ext:candle', 'ext:red-lantern', 'ext:sparkles'] }
    },
    {
      id: 'easter', label: 'Easter Spring', tag: 'Spring Holiday',
      countries: ['US','GB','CA','AU','NZ','IE','DE','FR','IT','ES','PL','NL','BE','AT','CH','SE','NO','BR','MX','PH'],
      match: (d) => nearDate(d, easterDate(d.getFullYear()), 1, 1),
      icon: 'egg', title: 'Happy Easter!',
      sub: 'Wishing you a joyful spring filled with fresh blooms, gentle sunshine, and bright new hopes.',
      pal: ['#fdf5ff','#f5e6fc','#8c35b0','#eccfff','#30113d','#1a121f','#271b2e','#df9eff','#502066','#f7e8ff'],
      fx: { count: 26, dir: 1, speed: [9, 19], sway: [11, 22], size: [13, 22], spin: [-0.20, 0.20], opacity: [0.44, 0.86], sprites: ['ext:chick-egg', 'easterEgg', 'ext:tulip', 'ext:blossom'] }
    },
    {
      id: 'kings-day', label: "King's Day", tag: 'Koningsdag · NL',
      countries: ['NL'],
      match: (d) => inRange(d, 4, 27, 4, 27),
      icon: 'crown', title: 'Fijne Koningsdag!',
      sub: 'Bringing festive orange spirit, cheerful music, and celebratory canal-side energy for King’s Day.',
      pal: ['#fff8f0','#fcebd9','#bd5208','#ffd7b0','#3d1a02','#1c140d','#2b1e14','#ffb370','#5e2b06','#ffefe0'],
      fx: { count: 28, dir: 1, speed: [11, 21], sway: [10, 22], size: [13, 22], spin: [-0.24, 0.24], opacity: [0.46, 0.88], sprites: ['ext:crown', 'ext:tulip', 'ext:party-popper'] }
    },
    {
      id: 'kodomo-no-hi', label: 'Kodomo no Hi', tag: '5 May · Japan',
      countries: ['JP'],
      match: (d) => inRange(d, 5, 5, 5, 5),
      icon: 'carp', title: 'Happy Kodomo no Hi!',
      sub: 'May koinobori streamers soar high in May breezes, bringing strength, courage, and joyful growth.',
      pal: ['#f2f9ff','#e2f0fe','#1b63a8','#c7e3ff','#0c2945','#0f1720','#182433','#8ec7ff','#1b4670','#e6f3ff'],
      fx: { count: 24, dir: 0, speed: [10, 20], sway: [14, 26], size: [14, 24], spin: [-0.12, 0.12], opacity: [0.45, 0.88], sprites: ['ext:carp', 'carpKoi', 'ext:herb'] }
    },
    {
      id: 'momiji-autumn', label: 'Autumn Foliage', tag: 'Momiji · Autumn',
      countries: ['JP','KR'],
      match: (d) => inRange(d, 11, 15, 11, 28),
      icon: 'leaf', title: 'Happy Autumn Season!',
      sub: 'Enjoy crisp golden ginkgo leaves, crimson maples, and peaceful late-autumn moments.',
      pal: ['#fff7f2','#fdebe0','#b84314','#ffd6c2','#3d1606','#1d130f','#2b1d17','#ffaa82','#5e240c','#ffece3'],
      fx: { count: 28, dir: 1, speed: [8, 18], sway: [15, 28], size: [13, 22], spin: [-0.30, 0.30], opacity: [0.44, 0.86], sprites: ['ext:maple', 'ext:fallen-leaf', 'ginkgo'] }
    },
    {
      id: 'german-unity', label: 'German Unity Day', tag: '3 October · DE',
      countries: ['DE'],
      match: (d) => inRange(d, 10, 3, 10, 3),
      icon: 'flag', title: 'Tag der Deutschen Einheit!',
      sub: 'Celebrating unity, harmony, and shared progress across Germany on this crisp October day.',
      pal: ['#fffaf0','#fcf2d8','#9c6800','#ffe39c','#382500','#1c170e','#2a2214','#ffd46b','#573e0c','#fff5d6'],
      fx: { count: 28, dir: 1, speed: [11, 21], sway: [10, 20], size: [8, 14], spin: [-0.26, 0.26], opacity: [0.44, 0.86], colors: ['#424242', '#e53935', '#ffca28'], shapes: ['pill', 'circle'] }
    },
    {
      id: 'cinco-de-mayo', label: 'Cinco de Mayo', tag: '5 May · Mexico',
      countries: ['MX','US'],
      match: (d) => inRange(d, 5, 5, 5, 5),
      icon: 'marigold', title: 'Feliz Cinco de Mayo!',
      sub: 'Wishing you festive colors, lively melodies, and vibrant heritage celebrations today.',
      pal: ['#f3faf5','#e3f4e8','#1c7538','#bff0ce','#0a2e16','#0f1b13','#172a1d','#82e09f','#184f29','#e4faeb'],
      fx: { count: 28, dir: 1, speed: [11, 22], sway: [11, 22], size: [8, 15], spin: [-0.28, 0.28], opacity: [0.46, 0.88], colors: ['#2e7d32', '#ffffff', '#e53935', '#ffca28'], shapes: ['pill', 'circle', 'star'] }
    },
    {
      id: 'waitangi-day', label: 'Waitangi Day', tag: '6 February · NZ',
      countries: ['NZ'],
      match: (d) => inRange(d, 2, 6, 2, 6),
      icon: 'leaf', title: 'Happy Waitangi Day!',
      sub: 'Warm greetings to Aotearoa New Zealand — celebrating heritage, unity, and summer skies.',
      pal: ['#f2faf9','#e1f4f2','#0e706a','#b8f0eb','#072e2b','#0e1a19','#162928','#7de0d8','#134c48','#e3faf8'],
      fx: { count: 26, dir: 0, speed: [9, 18], sway: [12, 22], size: [13, 22], spin: [-0.22, 0.22], opacity: [0.44, 0.86], sprites: ['ext:herb', 'ext:droplet', 'ext:sparkles'] }
    },
    {
      id: 'indonesia-indep', label: 'Indonesia Indep.', tag: '17 August · ID',
      countries: ['ID'],
      match: (d) => inRange(d, 8, 17, 8, 17),
      icon: 'flag', title: 'Dirgahayu Indonesia!',
      sub: 'Selamat Hari Kemerdekaan — wishing peace, unity, and vibrant spirit across the archipelago.',
      pal: ['#fff5f5','#fde6e6','#b82529','#ffd0d2','#3d0c0e','#1d1111','#2c191a','#ff9b9e','#611a1d','#ffe8e9'],
      fx: { count: 28, dir: 1, speed: [11, 22], sway: [10, 20], size: [8, 14], spin: [-0.28, 0.28], opacity: [0.46, 0.88], colors: ['#e53935', '#ffffff', '#ff8a80'], shapes: ['pill', 'circle', 'star'] }
    },
    {
      id: 'swiss-day', label: 'Swiss National Day', tag: '1 August · CH',
      countries: ['CH'],
      match: (d) => inRange(d, 8, 1, 8, 1),
      icon: 'firework', title: 'Happy Swiss National Day!',
      sub: 'Celebrating alpine skies, glowing lanterns, and warm festivities across Switzerland.',
      pal: ['#fff5f6','#fde6e8','#b8242e','#ffd0d4','#3d0c10','#1d1112','#2c191b','#ff9ba3','#611a20','#ffe8ea'],
      fx: { count: 28, dir: -1, speed: [10, 20], sway: [10, 20], size: [12, 22], spin: [-0.20, 0.20], opacity: [0.46, 0.88], sprites: ['ext:red-lantern'] }
    }
  ];
  const REGIONAL_MAP = Object.fromEntries(REGIONAL_FESTIVALS.map((f) => [f.id, f]));
  // --- 6. Touch-Responsive & Scroll-Bounce Floating Particle Engine (Matches festivals.js) ---
  const PREF_KEY = 'anis-festive-enabled';
  const isFestiveEnabled = () => { try { return localStorage.getItem(PREF_KEY) !== '0'; } catch (_) { return true; } };

  let canvas = null, ctx = null, W = 0, H = 0, DPR = 1;
  let particles = [], rafId = 0, loopGen = 0, lastNow = 0, elapsed = 0;
  let running = false, activeFestId = null, previewMode = false;
  let ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false, lastT: 0 };

  const CARD_SEL = '.pill-bar, .hub-card, .hobby-pill, .stat-badge, .cta-stack .btn, .car-slide.is-active .mock-frame, .step-card, .soc-card, .support-banner';
  let docColliders = [], lastScrollY = window.scrollY, scrollVel = 0;

  function measureDocColliders() {
    const sy = window.scrollY;
    const out = [];
    document.querySelectorAll(CARD_SEL).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 20) return;
      const fixed = !!el.closest('header, .float-dock');
      out.push({ l: r.left, r: r.right, t: fixed ? r.top : (r.top + sy), b: fixed ? r.bottom : (r.bottom + sy), fixed });
    });
    docColliders = out;
  }

  function resizeCanvas() {
    if (!canvas) return;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    measureDocColliders();
  }

  function makeParticle(fx, spawnPos = null) {
    const depth = rand(0.45, 1.0);
    const sz = rand(fx.size[0], fx.size[1]) * (0.65 + depth * 0.45);
    const spd = rand(fx.speed[0], fx.speed[1]) * (0.55 + depth * 0.55);
    const isBurst = !!spawnPos;
    return {
      x: isBurst ? spawnPos.x : rand(0, W),
      y: isBurst ? spawnPos.y : rand(0, H),
      vx: fx.dir === 0 ? rand(-spd, spd) * 0.65 : rand(-3.5, 3.5),
      vy: fx.dir === 0 ? rand(-spd, spd) * 0.65 : fx.dir * spd,
      swayAmp: rand(fx.sway[0], fx.sway[1]),
      swayFreq: rand(0.32, 0.72),
      phase: rand(0, Math.PI * 2),
      size: sz,
      op: rand(fx.opacity[0], fx.opacity[1]) * (0.68 + depth * 0.32),
      rot: rand(0, Math.PI * 2),
      baseSpin: rand(fx.spin[0], fx.spin[1]),
      ix: isBurst ? rand(-110, 110) : 0,
      iy: isBurst ? rand(-110, 110) : 0,
      sc: isBurst ? 0.14 : 1,
      vsc: isBurst ? 6.0 : 0,
      vrot: isBurst ? rand(-4.5, 4.5) : 0,
      hitCd: 0,
      life: isBurst ? rand(4.5, 7.0) : -1,
      sprite: fx.sprites ? pick(fx.sprites) : null,
      color: fx.colors ? pick(fx.colors) : '#ffffff',
      shape: fx.shapes ? pick(fx.shapes) : 'circle'
    };
  }

  const RF_FW_SET = new Set(['july-4', 'canada-day', 'australia-day', 'bonfire-night', 'swiss-day']);
  const RF_FW_COLS = ['#ffca28', '#ff9100', '#ff5722', '#ff3d00', '#ffd54f', '#ff6d00', '#ffab00'];
  let rfSparks = [], rfFlashes = [], rfNextAuto = 0, rfLastNow = 0;

  function spawnRfFirework(cx, cy, power = 1) {
    if (!RF_FW_SET.has(activeFestId) || !running) return;
    const darkNow = isDark();
    const c1 = adaptColor(pick(RF_FW_COLS), darkNow);
    const c2 = adaptColor(pick(RF_FW_COLS), darkNow);
    const coreCol = darkNow ? '#fff8e1' : adaptColor('#ff6f00', false);
    rfFlashes.push({ x: cx, y: cy, r: 4, maxR: rand(44, 82) * power, life: 0, dur: rand(0.32, 0.50), color: c1, core: coreCol });
    const cap = W < 760 ? 160 : 240;
    const outerN = Math.round(rand(22, 30) * power);
    for (let i = 0; i < outerN && rfSparks.length < cap; i++) {
      const ang = (Math.PI * 2 * i) / outerN + rand(-0.12, 0.12);
      const spd = rand(85, 250) * power;
      const alt = i % 3 === 0;
      rfSparks.push({
        x: cx, y: cy, px: cx, py: cy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        size: alt ? rand(2.5, 4.0) : rand(1.6, 2.9),
        life: 0, dur: rand(0.75, 1.40), drag: rand(1.8, 2.8), grav: rand(56, 102),
        color: alt ? c2 : c1, tailScale: 2.3, twinkle: rand(0, Math.PI * 2)
      });
    }
    const innerN = Math.round(rand(8, 12) * power);
    for (let i = 0; i < innerN && rfSparks.length < cap; i++) {
      const ang = rand(0, Math.PI * 2);
      const spd = rand(32, 92) * power;
      rfSparks.push({
        x: cx, y: cy, px: cx, py: cy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        size: rand(1.4, 2.4), life: 0, dur: rand(0.55, 1.0), drag: rand(2.6, 3.8), grav: rand(42, 76),
        color: darkNow ? '#fff3c4' : adaptColor('#ff8f00', false), tailScale: 1.6, twinkle: rand(0, Math.PI * 2)
      });
    }
  }

  function stepRfFireworks() {
    if (!RF_FW_SET.has(activeFestId)) {
      if (rfSparks.length || rfFlashes.length) { rfSparks = []; rfFlashes = []; }
      rfLastNow = 0;
      return;
    }
    const now = performance.now();
    const dtFrame = Math.min(0.036, Math.max(0.002, (now - (rfLastNow || now)) / 1000));
    rfLastNow = now;
    if (now >= rfNextAuto) {
      rfNextAuto = now + rand(900, 1550);
      spawnRfFirework(rand(W * 0.14, W * 0.86), rand(H * 0.12, H * 0.72), rand(0.85, 1.15));
    }
    const darkNow = isDark();
    ctx.save();
    if (darkNow) ctx.globalCompositeOperation = 'lighter';
    for (let i = rfFlashes.length - 1; i >= 0; i--) {
      const fl = rfFlashes[i];
      fl.life += dtFrame;
      if (fl.life >= fl.dur) { rfFlashes.splice(i, 1); continue; }
      const u = fl.life / fl.dur;
      const r = fl.r + (fl.maxR - fl.r) * (1 - Math.pow(1 - u, 3));
      const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r * 0.85);
      g.addColorStop(0, fl.core); g.addColorStop(0.45, fl.color); g.addColorStop(1, 'rgba(255,140,0,0)');
      ctx.globalAlpha = (1 - u) * (darkNow ? 0.55 : 0.34);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fl.x, fl.y, r * 0.85, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = rfSparks.length - 1; i >= 0; i--) {
      const s = rfSparks[i];
      s.life += dtFrame;
      if (s.life >= s.dur) { rfSparks.splice(i, 1); continue; }
      s.px = s.x; s.py = s.y;
      const decay = Math.exp(-s.drag * dtFrame);
      s.vx *= decay; s.vy = s.vy * decay + s.grav * dtFrame;
      s.x += s.vx * dtFrame; s.y += s.vy * dtFrame;
      const u = s.life / s.dur;
      const fade = u < 0.12 ? (u / 0.12) : Math.pow(1 - (u - 0.12) / 0.88, 1.45);
      const flick = u > 0.55 ? (0.45 + 0.55 * Math.abs(Math.sin(elapsed * 26 + s.twinkle))) : (0.78 + 0.22 * Math.sin(elapsed * 18 + s.twinkle));
      const alpha = Math.max(0, Math.min(1, fade * flick * (darkNow ? 0.98 : 0.88)));
      const tx = s.x - (s.x - s.px) * s.tailScale;
      const ty = s.y - (s.y - s.py) * s.tailScale;
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(0.9, s.size * (1 - u * 0.5));
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = (u < 0.35 && darkNow) ? '#fff8e1' : s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.8, s.size * 0.62 * (1 - u * 0.35)), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  window.addEventListener('pointerdown', (e) => {
    if (RF_FW_SET.has(activeFestId) && running) spawnRfFirework(e.clientX, e.clientY, 1.15);
  }, { passive: true });

  function drawParticle(p) {
    const r = p.size * Math.max(0.05, p.sc);
    if (p.x < -r * 2 || p.x > W + r * 2 || p.y < -r * 2 || p.y > H + r * 2) return;
    let alpha = p.op;
    if (p.life >= 0 && p.life < 1.2) alpha *= Math.max(0, p.life / 1.2);
    if (alpha <= 0.01) return;

    const darkNow = isDark();
    const anim = p.sprite ? getSpriteAnim(p.sprite, elapsed, p.phase) : null;
    const drawY = anim ? (p.y + anim.dy) : p.y;
    const drawRot = (anim && anim.rot !== null) ? (anim.rot + p.vrot * 0.12) : p.rot;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * (anim ? anim.aMul : 1));
    ctx.translate(p.x, drawY);
    ctx.rotate(drawRot);
    if (anim && (anim.sx !== 1 || anim.sy !== 1)) ctx.scale(anim.sx, anim.sy);
    if (anim && anim.glow) { ctx.shadowColor = anim.glow; ctx.shadowBlur = 10; }
    const img = p.sprite ? (spriteCache[p.sprite + (darkNow ? ':d' : ':l')] || spriteCache[p.sprite]) : null;
    if (img) {
      ctx.drawImage(img, -r * 0.5, -r * 0.5, r, r);
    } else if (p.shape === 'pill') {
      ctx.fillStyle = adaptColor(p.color, darkNow);
      const pw = r * 0.92, ph = r * 0.44;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5);
      else ctx.rect(-pw / 2, -ph / 2, pw, ph);
      ctx.fill();
    } else if (p.shape === 'star') {
      ctx.fillStyle = adaptColor(p.color, darkNow);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 0.54 : r * 0.24;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = adaptColor(p.color, darkNow);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function stepCanvas(now, myGen) {
    if (!running || myGen !== loopGen) { if (myGen === loopGen) rafId = 0; return; }
    const dtFrame = clamp((now - lastNow) / 1000, 0.002, 0.032);
    lastNow = now;
    elapsed += dtFrame;

    const curSY = window.scrollY, dSY = curSY - lastScrollY;
    lastScrollY = curSY;
    if (Math.abs(dSY) > 0.2) scrollVel = scrollVel * 0.5 + clamp(dSY / dtFrame, -1600, 1600) * 0.5;
    else { scrollVel *= Math.exp(-dtFrame * 10); if (Math.abs(scrollVel) < 4) scrollVel = 0; }
    ptr.vx *= Math.exp(-dtFrame * 7);
    ptr.vy *= Math.exp(-dtFrame * 7);

    ctx.clearRect(0, 0, W, H);
    const pad = 34, interactR = W < 760 ? 148 : 180, interactR2 = interactR * interactR;
    const scrollingNow = Math.abs(scrollVel) > 28;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.hitCd > 0) p.hitCd = Math.max(0, p.hitCd - dtFrame);

      p.x += (p.vx + p.ix + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dtFrame;
      p.y += (p.vy + p.iy) * dtFrame;

      if (p.life >= 0) {
        p.life -= dtFrame;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
      } else {
        if (p.y > H + pad) { p.y = -pad; p.x = rand(0, W); p.ix = p.iy = 0; }
        else if (p.y < -pad) { p.y = H + pad; p.x = rand(0, W); p.ix = p.iy = 0; }
        if (p.x > W + pad) p.x = -pad;
        else if (p.x < -pad) p.x = W + pad;
      }

      if (scrollingNow && p.hitCd <= 0 && docColliders.length) {
        const rad = p.size * 0.45;
        for (let c = 0; c < docColliders.length; c++) {
          const rc = docColliders[c];
          const rt = rc.fixed ? rc.t : (rc.t - curSY), rb = rc.fixed ? rc.b : (rc.b - curSY);
          if (rb < -20 || rt > H + 20) continue;
          if (p.x + rad > rc.l && p.x - rad < rc.r && p.y + rad > rt && p.y - rad < rb) {
            const dT = Math.abs(p.y - rt), dB = Math.abs(rb - p.y), dL = Math.abs(p.x - rc.l), dR = Math.abs(rc.r - p.x);
            const minD = Math.min(dT, dB, dL, dR);
            if (minD <= 34) {
              const kick = clamp(Math.abs(scrollVel) * 0.28, 70, 220);
              const side = p.x < (rc.l + rc.r) * 0.5 ? -1 : 1;
              if (minD === dT) { p.iy -= kick; p.ix += side * rand(30, 85); }
              else if (minD === dB) { p.iy += kick; p.ix += side * rand(30, 85); }
              else if (minD === dL) { p.ix -= kick; p.iy -= scrollVel * 0.14; }
              else { p.ix += kick; p.iy -= scrollVel * 0.14; }
              p.vsc += 4.2; p.vrot += side * 4.8; p.hitCd = 0.48;
              break;
            }
          }
        }
      }

      if (ptr.active) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < interactR2 && d2 > 0.01) {
          const dist = Math.sqrt(d2), f = 1 - dist / interactR, force = f * f;
          const nx = dx / dist, ny = dy / dist;
          p.ix += (nx * 480 * force + ptr.vx * 0.5 * force) * dtFrame;
          p.iy += (ny * 480 * force + ptr.vy * 0.5 * force) * dtFrame;
          p.vsc += 8.2 * force * dtFrame;
          p.vrot += ((ptr.vx * 0.007 - ptr.vy * 0.005) + (nx > 0 ? 3.0 : -3.0)) * force * dtFrame;
        }
      }

      p.ix = clamp(p.ix, -340, 340);
      p.iy = clamp(p.iy, -340, 340);
      p.vsc = clamp(p.vsc, -12, 12);
      const decay = Math.exp(-3.4 * dtFrame);
      p.ix *= decay; p.iy *= decay;

      let rem = dtFrame;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        p.vsc += ((1 - p.sc) * 145 - p.vsc * 9.8) * dt;
        p.sc += p.vsc * dt;
        p.vrot *= Math.exp(-3.2 * dt);
        p.rot += (p.baseSpin + p.vrot) * dt;
      }
      drawParticle(p);
    }
    stepRfFireworks();
    rafId = requestAnimationFrame((t) => stepCanvas(t, myGen));
  }
  function triggerTapRipple(x, y) {
    if (!running || !activeFestId || !REGIONAL_MAP[activeFestId]) return;
    const fx = REGIONAL_MAP[activeFestId].fx;
    const shockR = W < 760 ? 195 : 230, shockR2 = shockR * shockR;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const dx = p.x - x, dy = p.y - y, d2 = dx * dx + dy * dy;
      if (d2 < shockR2 && d2 > 0.01) {
        const dist = Math.sqrt(d2), f = 1 - dist / shockR, nx = dx / dist, ny = dy / dist;
        p.ix += nx * 240 * f;
        p.iy += ny * 240 * f;
        p.vsc += 5.2 * f;
        p.vrot += (nx >= 0 ? 5.5 : -5.5) * f;
      }
    }
    const maxCap = W < 760 ? 44 : 64;
    for (let k = 0; k < 4 && particles.length < maxCap; k++) {
      particles.push(makeParticle(fx, { x: x + rand(-16, 16), y: y + rand(-16, 16) }));
    }
  }

  let pointerBound = false;
  function bindPointerEvents() {
    if (pointerBound) return;
    pointerBound = true;
    const onMove = (x, y) => {
      const now = performance.now(), dt = Math.max(8, now - ptr.lastT) / 1000;
      if (ptr.active) {
        ptr.vx = ptr.vx * 0.45 + clamp((x - ptr.x) / dt, -750, 750) * 0.55;
        ptr.vy = ptr.vy * 0.45 + clamp((y - ptr.y) / dt, -750, 750) * 0.55;
      }
      ptr.x = x; ptr.y = y; ptr.active = true; ptr.lastT = now;
    };
    window.addEventListener('pointerdown', (e) => { onMove(e.clientX, e.clientY); triggerTapRipple(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons > 0 || ptr.active) onMove(e.clientX, e.clientY); }, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => window.addEventListener(ev, () => { ptr.active = false; }, { passive: true }));
  }

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.createElement('canvas');
    canvas.id = 'rf-layer';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;transform:translateZ(0);contain:strict;';
    document.body.prepend(canvas);
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('load', () => setTimeout(measureDocColliders, 350), { once: true });
    bindPointerEvents();
    return canvas;
  }

  function stopLoopOnly() {
    running = false;
    loopGen++;
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  let lastAutoRegionalId = null;
  async function startRegionalCanvas(festId, isPrev = false) {
    const fest = REGIONAL_MAP[festId];
    if (RM || !fest || (!isPrev && !isFestiveEnabled())) { stopRegionalCanvas(); return; }
    if (!window.__festCoord) window.__festCoord = { owner: null, stopFn: null, label: '' };
    if (window.__festCoord.owner && window.__festCoord.owner !== 'regional') {
      if (isPrev && typeof window.__festCoord.stopFn === 'function') window.__festCoord.stopFn();
      else if (!isPrev) return;
    }
    window.__festCoord.owner = 'regional';
    window.__festCoord.stopFn = stopRegionalCanvas;
    window.__festCoord.label = fest.label;
    if (typeof window.__ensureFestToggle === 'function') window.__ensureFestToggle(fest.label);
    activeFestId = festId;
    previewMode = !!isPrev;
    stopLoopOnly();
    const myStartGen = loopGen;
    if (fest.fx.sprites) await ensureSprites(fest.fx.sprites);
    if (myStartGen !== loopGen) return;

    ensureCanvas();
    document.documentElement.classList.toggle('rf-preview-active', previewMode);
    canvas.style.display = 'block';
    measureDocColliders();
    const baseCount = W < 760 ? Math.round(fest.fx.count * 0.72) : fest.fx.count;
    particles = [];
    for (let i = 0; i < baseCount; i++) particles.push(makeParticle(fest.fx));
    running = true;
    lastNow = performance.now();
    lastScrollY = window.scrollY;
    const gen = ++loopGen;
    rafId = requestAnimationFrame((t) => stepCanvas(t, gen));
  }

  function stopRegionalCanvas() {
    if (window.__festCoord && window.__festCoord.owner === 'regional') { window.__festCoord.owner = null; window.__festCoord.stopFn = null; }
    stopLoopOnly();
    activeFestId = null;
    previewMode = false;
    particles = []; rfSparks = []; rfFlashes = []; rfLastNow = 0;
    document.documentElement.classList.remove('rf-preview-active');
    if (ctx && canvas) { ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; }
  }

  function syncCanvasPause() {
    if (!activeFestId || RM || (!previewMode && !isFestiveEnabled())) return;
    const shouldPause = document.hidden || !!document.querySelector('#gs-sh.on');
    if (shouldPause && running) {
      stopLoopOnly();
    } else if (!shouldPause && !running && canvas && particles.length) {
      running = true;
      lastNow = performance.now();
      lastScrollY = window.scrollY;
      const gen = ++loopGen;
      rafId = requestAnimationFrame((t) => stepCanvas(t, gen));
    }
  }
  document.addEventListener('visibilitychange', syncCanvasPause);
  const ghSheetEl = document.getElementById('gs-sh');
  if (ghSheetEl && typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncCanvasPause).observe(ghSheetEl, { attributes: true, attributeFilter: ['class'] });
  }
  // --- 7. Material You Expressive Popup Engine (Exact festival-popup.js Style + Wavy Progress Timer) ---
  const POP_CACHE_PREFIX = 'anis-rf-pop:';
  const AUTO_MS = 9500;

  function makeBlobPath() {
    const N = 64, pts = [];
    for (let i = 0; i < N; i++) {
      const a = (Math.PI * 2 * i) / N;
      const r = (1 + 0.11 * Math.cos(8 * a)) / 1.11 * 0.96;
      pts.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    let d = `M${pts[0][0].toFixed(3)},${pts[0][1].toFixed(3)}`;
    for (let i = 0; i < N; i++) {
      const a = pts[(i + N - 1) % N], b = pts[i], c = pts[(i + 1) % N], e = pts[(i + 2) % N];
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(3)},${(b[1] + (c[1] - a[1]) / 6).toFixed(3)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(3)},${(c[1] - (e[1] - b[1]) / 6).toFixed(3)} ${c[0].toFixed(3)},${c[1].toFixed(3)}`;
    }
    return d + 'Z';
  }
  const BLOB_D = makeBlobPath();
  const PAUSE_ICO = '<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="4.4" height="15" rx="2.2"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="2.2"/></svg>';
  const PLAY_ICO = '<svg viewBox="0 0 24 24"><path d="M7.5 5.4c0-1.2 1.3-1.9 2.3-1.3l9.8 6.6c.9.6.9 2 0 2.6l-9.8 6.6c-1 .6-2.3-.1-2.3-1.3V5.4Z"/></svg>';
  const CLOSE_ICO = '<svg viewBox="0 0 24 24"><path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19Z"/></svg>';

  function injectPopupStyles() {
    if (document.getElementById('rf-pop-css')) return;
    const st = document.createElement('style');
    st.id = 'rf-pop-css';
    st.textContent =
      'html.rf-preview-active #festive-layer{display:none!important}' +
      '.rfp-bd{position:fixed;inset:0;z-index:182;background:rgba(10,7,15,.48);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px;opacity:0;will-change:opacity}' +
      '.rfp-card{position:relative;width:min(92vw,390px);background:var(--fp-bg);color:var(--fp-ink);border-radius:36px;padding:28px 24px 22px;text-align:center;box-shadow:0 28px 70px rgba(0,0,0,.36);overflow:hidden;will-change:transform,opacity;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
      '.rfp-aura{position:absolute;top:-54px;left:50%;width:210px;height:210px;margin-left:-105px;border-radius:50%;background:radial-gradient(circle,var(--fp-pric) 0%,transparent 72%);opacity:.65;pointer-events:none;z-index:0}' +
      '.rfp-x{position:absolute;top:15px;right:15px;z-index:3;width:38px;height:38px;border:0;border-radius:50%;background:var(--fp-c);color:var(--fp-ink);display:grid;place-items:center;cursor:pointer;will-change:transform,border-radius}' +
      '.rfp-x svg{width:18px;height:18px;fill:currentColor}' +
      '.rfp-badge{position:relative;z-index:1;width:78px;height:78px;margin:0 auto 14px;display:grid;place-items:center;cursor:pointer;will-change:transform}' +
      '.rfp-blob{position:absolute;inset:0;width:100%;height:100%;fill:var(--fp-pric);will-change:transform}' +
      '.rfp-ic{position:relative;z-index:1;width:36px;height:36px;color:var(--fp-pri);display:grid;place-items:center}' +
      '.rfp-ic svg{width:100%;height:100%;fill:currentColor}' +
      '.rfp-tag{position:relative;z-index:1;display:inline-block;padding:4px 13px;border-radius:999px;background:var(--fp-c);color:var(--fp-pri);font-size:.76rem;font-weight:780;letter-spacing:.02em;margin-bottom:10px}' +
      '.rfp-h{position:relative;z-index:1;margin:0 0 8px;font-size:1.56rem;font-weight:880;font-variation-settings:"wght" 850,"ROND" 100,"wdth" 102;letter-spacing:-.025em;line-height:1.15;color:var(--fp-ink)}' +
      '.rfp-p{position:relative;z-index:1;margin:0 0 20px;font-size:.95rem;line-height:1.55;color:var(--fp-mut);font-variation-settings:"wght" 470,"ROND" 100}' +
      '.rfp-foot{position:relative;z-index:1;display:flex;align-items:center;gap:12px;background:var(--fp-c);padding:8px 10px 8px 14px;border-radius:999px}' +
      '.rfp-wave-wrap{flex:1;height:20px;display:flex;align-items:center;min-width:0}' +
      '.rfp-wave-svg{width:100%;height:20px;overflow:visible;display:block}' +
      '.rfp-pp{width:38px;height:38px;border:0;border-radius:50%;background:var(--fp-pri);color:var(--fp-bg);display:grid;place-items:center;cursor:pointer;flex:none;will-change:transform,border-radius}' +
      '.rfp-pp svg{width:18px;height:18px;fill:currentColor}' +
      '.rf-dev-hdr{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:8px;border-top:1px solid color-mix(in srgb,var(--ink,#333) 12%,transparent);font-size:.75rem;font-weight:800;color:var(--pri);letter-spacing:.01em}' +
      '.rf-dev-grid{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:7px}';
    document.head.appendChild(st);
  }

  function applyPalette(card, pal) {
    const d = isDark();
    const o = d ? 5 : 0;
    card.style.setProperty('--fp-bg', pal[o]);
    card.style.setProperty('--fp-c', pal[o + 1]);
    card.style.setProperty('--fp-pri', pal[o + 2]);
    card.style.setProperty('--fp-pric', pal[o + 3]);
    card.style.setProperty('--fp-ink', pal[o + 4]);
    card.style.setProperty('--fp-mut', d ? 'color-mix(in srgb,var(--fp-ink) 74%,transparent)' : 'color-mix(in srgb,var(--fp-ink) 70%,transparent)');
  }

  function bindSpringBtn(el, restR = 19, pressR = 11) {
    let p = 0, v = 0, t = 0, raf = 0, lt = 0, downAt = 0, tm = 0;
    const paint = () => {
      const r = Math.max(8, restR + (pressR - restR) * p);
      const sc = Math.max(0.84, 1 - p * 0.10);
      el.style.borderRadius = `${r.toFixed(1)}px`;
      el.style.transform = `scale(${sc.toFixed(4)})`;
    };
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) { const dt = Math.min(0.004, rem); rem -= dt; v += ((t - p) * 240 - v * 15.5) * dt; p += v * dt; }
      paint();
      if (Math.abs(t - p) < 0.002 && Math.abs(v) < 0.01) { p = t; v = 0; paint(); raf = 0; }
      else raf = requestAnimationFrame(step);
    };
    const setT = (nt) => {
      t = nt;
      if (RM) { p = nt; v = 0; paint(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };
    el.addEventListener('pointerdown', () => { clearTimeout(tm); downAt = performance.now(); setT(1); vibe(7); }, { passive: true });
    const up = () => {
      const wait = Math.max(0, 120 - (performance.now() - downAt));
      clearTimeout(tm); tm = setTimeout(() => { v -= 1.8; setT(0); }, wait);
    };
    el.addEventListener('pointerup', up, { passive: true });
    el.addEventListener('pointercancel', up, { passive: true });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setT(0); }, { passive: true });
  }
  function showRegionalPopup(id, dateIso, forced = false) {
    const info = REGIONAL_MAP[id];
    if (!info) return;
    const key = `${POP_CACHE_PREFIX}${id}:${dateIso}`;
    if (!forced) {
      try { if (localStorage.getItem(key) === '1') return; } catch (_) {}
    }
    try { localStorage.setItem(key, '1'); } catch (_) {}

    injectPopupStyles();
    const oldFp = document.getElementById('fp-bd');
    if (oldFp) oldFp.remove();
    const oldRf = document.getElementById('rfp-bd');
    if (oldRf) oldRf.remove();

    const bd = document.createElement('div');
    bd.id = 'rfp-bd';
    bd.className = 'rfp-bd';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.innerHTML =
      `<div class="rfp-card" id="rfp-card">` +
        `<div class="rfp-aura" aria-hidden="true"></div>` +
        `<button type="button" class="rfp-x" id="rfp-x" aria-label="Close">${CLOSE_ICO}</button>` +
        `<div class="rfp-badge" id="rfp-badge" title="Tap me!"><svg class="rfp-blob" id="rfp-blob" viewBox="-1 -1 2 2" aria-hidden="true"><path d="${BLOB_D}"/></svg><span class="rfp-ic" aria-hidden="true">${POP_ICONS[info.icon] || POP_ICONS.star}</span></div>` +
        `<span class="rfp-tag">${info.tag}</span>` +
        `<h3 class="rfp-h">${info.title}</h3>` +
        `<p class="rfp-p">${info.sub}</p>` +
        `<div class="rfp-foot">` +
          `<div class="rfp-wave-wrap"><svg class="rfp-wave-svg" id="rfp-wave-svg" viewBox="0 0 220 20" shape-rendering="geometricPrecision"><line id="rfp-track" x1="4" y1="10" x2="216" y2="10" stroke="var(--fp-pric)" stroke-width="4" stroke-linecap="round"/><path id="rfp-wave" d="" fill="none" stroke="var(--fp-pri)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` +
          `<button type="button" class="rfp-pp" id="rfp-pp" aria-label="Pause timer">${PAUSE_ICO}</button>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bd);

    const card = bd.querySelector('#rfp-card');
    const closeBtn = bd.querySelector('#rfp-x');
    const ppBtn = bd.querySelector('#rfp-pp');
    const badge = bd.querySelector('#rfp-badge');
    const blob = bd.querySelector('#rfp-blob');
    const waveSvg = bd.querySelector('#rfp-wave-svg');
    const wavePath = bd.querySelector('#rfp-wave');
    const trackLine = bd.querySelector('#rfp-track');
    let lastSvgW = 0;

    applyPalette(card, info.pal);
    const themeMO = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => applyPalette(card, info.pal))
      : null;
    if (themeMO) themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    bindSpringBtn(closeBtn, 19, 10);
    bindSpringBtn(ppBtn, 19, 11);

    let closed = false, closing = false, paused = false, histPushed = false;
    let remMs = AUTO_MS, wavePhase = 0, blobDeg = 0;
    let entY = RM ? 0 : 48, entVY = 0, entSc = RM ? 1 : 0.72, entVSc = 1.6, entOp = RM ? 1 : 0;
    let badgeSc = 1, badgeVSc = 0, badgeRotV = 0;
    let waveAmp = RM ? 0 : 3.4, waveVAmp = 0;
    let pRaf = 0, lastT = performance.now();

    try {
      if (!history.state || !history.state.rfPop) {
        history.pushState({ rfPop: true }, '');
        histPushed = true;
      }
    } catch (_) {}

    function drawWavyBar(frac, phase, amp) {
      const svgW = Math.max(120, Math.round((waveSvg && waveSvg.clientWidth) || 220));
      if (waveSvg && svgW !== lastSvgW) {
        lastSvgW = svgW;
        waveSvg.setAttribute('viewBox', `0 0 ${svgW} 20`);
        trackLine.setAttribute('x2', (svgW - 4).toFixed(1));
      }
      const x0 = 4, xMax = svgW - 4, totalW = xMax - x0;
      const activeEnd = x0 + Math.max(0, Math.min(1, frac)) * totalW;
      const trackStart = Math.min(xMax, activeEnd + 10);
      if (trackStart < xMax - 2) {
        trackLine.setAttribute('x1', trackStart.toFixed(1));
        trackLine.setAttribute('opacity', '1');
      } else {
        trackLine.setAttribute('opacity', '0');
      }
      if (activeEnd <= x0 + 2) { wavePath.setAttribute('d', ''); return; }

      const len = activeEnd - x0, k = 0.22, fadePx = Math.min(14, len * 0.28);
      const sample = (x) => {
        const dl = x - x0, dr = activeEnd - x;
        const u = Math.min(1, Math.min(dl, dr) / Math.max(1, fadePx));
        const f = u * u * (3 - 2 * u);
        let df = 0;
        if (dl < fadePx && dl <= dr) df = (6 * u * (1 - u)) / Math.max(1, fadePx);
        else if (dr < fadePx && dr < dl) df = -(6 * u * (1 - u)) / Math.max(1, fadePx);
        const s = Math.sin(x * k - phase), c = Math.cos(x * k - phase);
        return [10 + amp * f * s, amp * (df * s + f * k * c)];
      };

      const steps = Math.max(10, Math.round(len / 5)), h = len / steps, h3 = h / 3;
      let [py, pdy] = sample(x0);
      let d = `M${x0.toFixed(2)},${py.toFixed(2)}`;
      for (let i = 1; i <= steps; i++) {
        const nx = x0 + i * h;
        const [ny, ndy] = sample(nx);
        d += `C${(nx - h + h3).toFixed(2)},${(py + pdy * h3).toFixed(2)} ${(nx - h3).toFixed(2)},${(ny - ndy * h3).toFixed(2)} ${nx.toFixed(2)},${ny.toFixed(2)}`;
        py = ny; pdy = ndy;
      }
      wavePath.setAttribute('d', d);
    }

    function runSinkClose(onDone) {
      const duration = 520, startTime = performance.now();
      card.style.transformOrigin = '50% 50%';
      card.style.willChange = 'transform, opacity';
      card.style.transition = 'none';
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      function animate(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const progress = easeOut(t);
        const scale = 1 - 0.10 * progress;
        const translateY = 12 * progress;
        const translateZ = -18 * progress;
        const rotateX = -3.5 * progress;
        const rotateZ = 0.8 * Math.sin(t * Math.PI) * (1 - progress);
        const opacity = Math.pow(1 - progress, 1.25);
        const springScale = 1 + 0.012 * Math.sin(t * Math.PI) * Math.exp(-5 * t);
        card.style.transform = `perspective(900px) translate3d(0,${translateY.toFixed(2)}px,${translateZ.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg) scale(${(scale * springScale).toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        bd.style.opacity = String(1 - easeOut(Math.min(1, t * 1.3)));
        if (t < 1) requestAnimationFrame(animate);
        else onDone();
      }
      requestAnimationFrame(animate);
    }

    const close = (fromPop = false) => {
      if (closing || closed) return;
      closing = true;
      vibe(6);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      if (!fromPop && histPushed) {
        histPushed = false;
        try { if (history.state && history.state.rfPop) history.back(); } catch (_) {}
      }
      closed = true;
      cancelAnimationFrame(pRaf);
      const cleanup = () => { if (themeMO) themeMO.disconnect(); bd.remove(); };
      if (RM) cleanup();
      else runSinkClose(cleanup);
    };

    const tick = (now) => {
      if (closed) return;
      const fdt = Math.min(0.036, Math.max(0.002, (now - lastT) / 1000));
      lastT = now;
      const tgtAmp = (paused || RM) ? 0 : 3.4;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        entVY += ((0 - entY) * 220 - entVY * 12.6) * dt; entY += entVY * dt;
        entVSc += ((1 - entSc) * 220 - entVSc * 12.6) * dt; entSc += entVSc * dt;
        badgeVSc += ((1 - badgeSc) * 220 - badgeVSc * 12.5) * dt; badgeSc += badgeVSc * dt;
        waveVAmp += ((tgtAmp - waveAmp) * 140 - waveVAmp * 14) * dt; waveAmp += waveVAmp * dt;
        badgeRotV *= Math.exp(-3.8 * dt);
        blobDeg = (blobDeg + (paused ? 4 : 16 + badgeRotV) * dt) % 360;
      }
      entOp = Math.min(1, entOp + fdt * 4.2);
      bd.style.opacity = entOp.toFixed(3);
      card.style.opacity = entOp.toFixed(3);
      card.style.transform = `translate3d(0,${entY.toFixed(2)}px,0) scale(${Math.max(0.5, entSc).toFixed(4)})`;
      badge.style.transform = `scale(${Math.max(0.75, badgeSc).toFixed(4)})`;
      blob.style.transform = `rotate(${blobDeg.toFixed(2)}deg)`;

      if (!paused) {
        remMs = Math.max(0, remMs - fdt * 1000);
        wavePhase += fdt * 5.2;
        if (remMs <= 0) close(false);
      }
      drawWavyBar(remMs / AUTO_MS, wavePhase, Math.max(0, waveAmp));
      pRaf = requestAnimationFrame(tick);
    };

    const onPop = () => close(true);
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    closeBtn.addEventListener('click', () => close(false));
    bd.addEventListener('click', (e) => { if (e.target === bd) close(false); });
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    badge.addEventListener('click', () => { badgeSc = 0.86; badgeVSc = 4.2; badgeRotV = 240; vibe(9); });
    ppBtn.addEventListener('click', () => {
      paused = !paused;
      ppBtn.innerHTML = paused ? PLAY_ICO : PAUSE_ICO;
      ppBtn.setAttribute('aria-label', paused ? 'Resume timer' : 'Pause timer');
      vibe(8);
    });

    pRaf = requestAnimationFrame(tick);
  }
  // --- 8. Developer Mode Integration (Exact festivals.js Checkbox + Pop Style) ---
  function mountDevRegionalList() {
    const devBox = document.getElementById('festive-dev-list');
    if (!devBox || devBox.querySelector('.rf-dev-grid')) return;
    injectPopupStyles();

    const hdr = document.createElement('div');
    hdr.className = 'rf-dev-hdr';
    hdr.innerHTML = `<span>World Regional Festivals (${REGIONAL_FESTIVALS.length})</span><span style="opacity:.7;font-weight:650">Strict IP</span>`;

    const grid = document.createElement('div');
    grid.className = 'rf-dev-grid';
    grid.innerHTML = REGIONAL_FESTIVALS.map((f) =>
      `<div style="display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:14px;background:var(--surf-highest,rgba(128,128,128,.12));font-size:.76rem;font-weight:650;user-select:none;">` +
        `<label style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer">` +
          `<input type="checkbox" data-dev-rf="${f.id}" ${running && activeFestId === f.id ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--pri);cursor:pointer;flex:none">` +
          `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${f.label} (${f.tag})">${f.label}</span>` +
        `</label>` +
        `<button type="button" data-dev-rf-pop="${f.id}" style="border:0;border-radius:999px;padding:3px 7px;font-size:.68rem;font-weight:760;background:var(--pri-c);color:var(--on-pri-c);cursor:pointer;flex:none">Pop</button>` +
      `</div>`
    ).join('');

    const qrAnchor = devBox.querySelector('input[data-dev-qr]');
    const qrRow = qrAnchor ? qrAnchor.closest('label') : null;
    if (qrRow && qrRow.parentElement === devBox) {
      devBox.insertBefore(hdr, qrRow);
      devBox.insertBefore(grid, qrRow);
    } else {
      devBox.appendChild(hdr);
      devBox.appendChild(grid);
    }

    grid.addEventListener('click', (e) => {
      const pb = e.target.closest('button[data-dev-rf-pop]');
      if (!pb) return;
      e.stopPropagation();
      const dlg = document.getElementById('settings-dlg');
      if (dlg && dlg.open) dlg.close();
      vibe(7);
      showRegionalPopup(pb.dataset.devRfPop, todayIsoLocal(), true);
    });

    grid.addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-dev-rf]');
      if (!cb) return;
      e.stopPropagation();
      const fid = cb.dataset.devRf;
      const mainCb = document.getElementById('festive-toggle-cb');
      const sub = document.getElementById('festive-sub-lbl');
      vibe(7);
      if (cb.checked) {
        grid.querySelectorAll('input[data-dev-rf]').forEach((x) => { if (x !== cb) x.checked = false; });
        devBox.querySelectorAll('input[data-dev-fest]').forEach((x) => { if (x.checked) x.checked = false; });
        if (mainCb) mainCb.checked = true;
        if (sub && REGIONAL_MAP[fid]) sub.textContent = `(${REGIONAL_MAP[fid].label})`;
        startRegionalCanvas(fid, true);
      } else {
        if (sub) sub.textContent = '(Off)';
        stopRegionalCanvas();
      }
    });
  }

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || t.type !== 'checkbox') return;
    if (t.matches && t.matches('input[data-dev-fest]') && t.checked) {
      stopRegionalCanvas();
      document.querySelectorAll('input[data-dev-rf]').forEach((x) => { x.checked = false; });
    } else if (t.id === 'festive-toggle-cb' && !t.checked) {
      stopRegionalCanvas();
      document.querySelectorAll('input[data-dev-rf]').forEach((x) => { x.checked = false; });
    }
  }, { passive: true });

  // --- 9. Boot Sequence (Strict Fail-Closed IP Check — NO Fallback!) ---
  async function bootRegional() {
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => mountDevRegionalList()).observe(document.body, { childList: true, subtree: true });
    }
    mountDevRegionalList();

    const qs = new URLSearchParams(location.search);
    const qPop = qs.get('rpop');
    const qFest = qs.get('rfest');
    if (qFest && REGIONAL_MAP[qFest]) startRegionalCanvas(qFest, true);
    if (qPop && REGIONAL_MAP[qPop]) setTimeout(() => showRegionalPopup(qPop, todayIsoLocal(), true), 550);
    if (qPop || qFest) return;

    const now = new Date();
    const todayMatches = REGIONAL_FESTIVALS.filter((f) => f.match(now));
    if (!todayMatches.length) return;

    // STRICT FAIL-CLOSED: If IP tracking fails or returns empty country, DO NOT SHOW!
    const country = await getStrictGeoCountry();
    if (!country) return;
    const hit = todayMatches.find((f) => f.countries.includes(country));
    if (!hit) return;

    if (window.__festCoord && window.__festCoord.owner && window.__festCoord.owner !== 'regional') return;
    lastAutoRegionalId = hit.id;
    if (typeof window.__ensureFestToggle === 'function') window.__ensureFestToggle(hit.label);
    if (isFestiveEnabled()) startRegionalCanvas(hit.id, false);
    setTimeout(() => showRegionalPopup(hit.id, todayIsoLocal(), false), 650);
  }

  window.__showRegionalPopup = (id) => showRegionalPopup(id, todayIsoLocal(), true);
  window.__startRegionalFestival = (id) => startRegionalCanvas(id, true);
  window.__stopRegionalFestival = () => stopRegionalCanvas();
  window.__mountDevRegionalList = mountDevRegionalList;
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => { if (activeFestId && REGIONAL_MAP[activeFestId] && REGIONAL_MAP[activeFestId].fx.sprites) ensureSprites(REGIONAL_MAP[activeFestId].fx.sprites); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  mountDevRegionalList();
  window.__resumeRegionalFestival = () => { if (lastAutoRegionalId) startRegionalCanvas(lastAutoRegionalId, false); };

  const idleBoot = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(bootRegional, { timeout: 1600 });
    else setTimeout(bootRegional, 380);
  };
  if (document.readyState === 'complete') idleBoot();
  else window.addEventListener('load', idleBoot, { once: true });
})();

(() => {
  if (window.__m3PopIconKinetic) return;
  window.__m3PopIconKinetic = true;

  function ensureKineticCSS() {
    if (document.getElementById('m3-pop-kinetic-css')) return;
    const st = document.createElement('style');
    st.id = 'm3-pop-kinetic-css';
    st.textContent =
      '.fp-ic,.rfp-ic{position:relative;will-change:transform,filter}' +
      '.fp-ic::before,.rfp-ic::before{content:"";position:absolute;inset:-9px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--fp-pri) 26%,transparent) 0%,transparent 70%);opacity:0;pointer-events:none;z-index:-1;animation:m3AuraPulse 2.4s ease-in-out infinite}' +
      '.fp-ic svg,.rfp-ic svg{display:block;transform-origin:50% 50%;will-change:transform,opacity}' +
      '.m3-ic-paused .fp-ic,.m3-ic-paused .fp-ic::before,.m3-ic-paused .fp-ic svg,.m3-ic-paused .rfp-ic,.m3-ic-paused .rfp-ic::before,.m3-ic-paused .rfp-ic svg{animation-play-state:paused!important}' +
      '@keyframes m3AuraPulse{0%,100%{transform:scale(.82);opacity:.28}50%{transform:scale(1.22);opacity:.78}}' +
      '@keyframes m3Flicker{0%,100%{transform:scale(1,1) rotate(0deg)}22%{transform:scale(.95,1.08) rotate(-2.5deg)}48%{transform:scale(1.05,.96) rotate(2deg)}74%{transform:scale(.97,1.06) rotate(-1.5deg)}}' +
      '@keyframes m3Bloom{0%,100%{transform:scale(.94) rotate(-5deg)}50%{transform:scale(1.10) rotate(6deg)}}' +
      '@keyframes m3Heartbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.20)}28%{transform:scale(.97)}42%{transform:scale(1.14)}64%{transform:scale(1)}}' +
      '@keyframes m3Burst{0%,100%{transform:scale(.92) rotate(0deg);opacity:.9}38%{transform:scale(1.15) rotate(10deg);opacity:1}70%{transform:scale(.98) rotate(-6deg);opacity:.95}}' +
      '@keyframes m3Swing{0%,100%{transform:rotate(-9deg) translateY(0)}50%{transform:rotate(9deg) translateY(-2px)}}' +
      '@keyframes m3Rock{0%,100%{transform:rotate(-8deg) scale(.96)}50%{transform:rotate(8deg) scale(1.06)}}' +
      '@keyframes m3SpinSoft{0%{transform:rotate(0deg) scale(.96)}50%{transform:rotate(180deg) scale(1.07)}100%{transform:rotate(360deg) scale(.96)}}' +
      '@keyframes m3Splash{0%,100%{transform:translateY(-2px) scale(.95,1.07)}50%{transform:translateY(3px) scale(1.09,.91)}}' +
      '@keyframes m3Wave{0%,100%{transform:skewX(-4deg) rotate(-4deg) scale(1)}50%{transform:skewX(4deg) rotate(5deg) scale(1.06)}}' +
      '@keyframes m3Bounce{0%,100%{transform:translateY(1px) scale(1.04,.96)}45%{transform:translateY(-5px) scale(.96,1.07)}}' +
      '@keyframes m3Twinkle{0%,100%{transform:scale(.90) rotate(-6deg);opacity:.82}50%{transform:scale(1.16) rotate(8deg);opacity:1}}' +
      '@keyframes m3Sway{0%,100%{transform:translateX(-2px) rotate(-7deg)}50%{transform:translateX(2px) rotate(7deg)}}' +
      '.m3-k-flicker svg{animation:m3Flicker 1.35s ease-in-out infinite;transform-origin:50% 82%}' +
      '.m3-k-bloom svg{animation:m3Bloom 2.8s ease-in-out infinite}' +
      '.m3-k-heartbeat svg{animation:m3Heartbeat 1.55s ease-in-out infinite}' +
      '.m3-k-burst svg{animation:m3Burst 1.9s cubic-bezier(.34,1.3,.4,1) infinite}' +
      '.m3-k-swing svg{animation:m3Swing 2.4s ease-in-out infinite;transform-origin:50% 10%}' +
      '.m3-k-rock svg{animation:m3Rock 2.9s ease-in-out infinite}' +
      '.m3-k-spin svg{animation:m3SpinSoft 8.5s linear infinite}' +
      '.m3-k-splash svg{animation:m3Splash 1.7s ease-in-out infinite}' +
      '.m3-k-wave svg{animation:m3Wave 2.1s ease-in-out infinite;transform-origin:20% 80%}' +
      '.m3-k-bounce svg{animation:m3Bounce 1.85s ease-in-out infinite}' +
      '.m3-k-twinkle svg{animation:m3Twinkle 1.8s ease-in-out infinite}' +
      '.m3-k-sway svg{animation:m3Sway 2.6s ease-in-out infinite;transform-origin:50% 85%}' +
      '@media (prefers-reduced-motion:reduce){.fp-ic::before,.rfp-ic::before,.fp-ic svg,.rfp-ic svg{animation:none!important}}';
    document.head.appendChild(st);
  }

  function pickKinetic(txt) {
    const t = (txt || '').toLowerCase();
    if (/diwali|bonfire|flame|diya|fire\b/.test(t)) return 'flicker';
    if (/valentine|heart/.test(t)) return 'heartbeat';
    if (/sakura|flower|durga|puja|marigold|lotus|tulip|nowruz|muertos|spring|pohela|boishakh|ganesh|saraswati/.test(t)) return 'bloom';
    if (/holi|new year|birthday|july|swiss|firework/.test(t)) return 'burst';
    if (/lantern|lunar|krathong/.test(t)) return 'swing';
    if (/eid|ramadan|moon|autumn|chuseok|shiva|janmashtami/.test(t)) return 'rock';
    if (/christmas|snow|winter|sun|australia|midsummer|solstice/.test(t)) return 'spin';
    if (/songkran|water/.test(t)) return 'splash';
    if (/flag|independence|victory|republic|bastille|unity|cinco/.test(t)) return 'wave';
    if (/carnival|mask|king|crown|easter|halloween|rakhi|sankranti|kite/.test(t)) return 'bounce';
    if (/tanabata|star/.test(t)) return 'twinkle';
    return 'sway';
  }

  function enhanceCard(card) {
    if (!card || card.dataset.m3KinDone) return;
    card.dataset.m3KinDone = '1';
    ensureKineticCSS();
    const ic = card.querySelector('.fp-ic, .rfp-ic');
    if (ic) ic.classList.add('m3-k-' + pickKinetic(card.textContent));
    const pp = card.querySelector('#fp-pp, #rfp-pp');
    if (pp) pp.addEventListener('click', () => card.classList.toggle('m3-ic-paused'));
  }

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver((muts) => {
      for (const m of muts) {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.matches && n.matches('#fp-card, #rfp-card')) enhanceCard(n);
          else if (n.querySelector) {
            const c = n.querySelector('#fp-card, #rfp-card');
            if (c) enhanceCard(c);
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
