(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PREF_KEY = 'anis-festive-enabled';

  const LUNAR = {
    'saraswati-puja': [['2026-01-23','2026-01-23'],['2027-02-11','2027-02-11'],['2028-01-31','2028-01-31'],['2029-02-18','2029-02-18'],['2030-02-07','2030-02-07']],
    'shivaratri':     [['2026-02-15','2026-02-16'],['2027-03-06','2027-03-07'],['2028-02-23','2028-02-24'],['2029-02-12','2029-02-13'],['2030-03-02','2030-03-03']],
    'holi':           [['2026-03-03','2026-03-04'],['2027-03-22','2027-03-23'],['2028-03-11','2028-03-12'],['2029-02-28','2029-03-01'],['2030-03-19','2030-03-20']],
    'ramadan':        [['2026-02-18','2026-02-21'],['2026-03-15','2026-03-19'],['2027-02-08','2027-02-10'],['2027-03-05','2027-03-08'],['2028-01-28','2028-01-30']],
    'eid-fitr':       [['2026-03-20','2026-03-22'],['2027-03-09','2027-03-11'],['2028-02-26','2028-02-28'],['2029-02-14','2029-02-16'],['2030-02-04','2030-02-06']],
    'eid-adha':       [['2026-05-26','2026-05-28'],['2027-05-16','2027-05-18'],['2028-05-04','2028-05-06'],['2029-04-23','2029-04-25'],['2030-04-13','2030-04-15']],
    'rakhi':          [['2026-08-28','2026-08-28'],['2027-08-17','2027-08-17'],['2028-08-05','2028-08-05'],['2029-08-24','2029-08-24'],['2030-08-13','2030-08-13']],
    'janmashtami':    [['2026-09-04','2026-09-04'],['2027-08-25','2027-08-25'],['2028-08-13','2028-08-13'],['2029-09-01','2029-09-01'],['2030-08-21','2030-08-21']],
    'ganesh':         [['2026-09-14','2026-09-15'],['2027-09-04','2027-09-05'],['2028-08-23','2028-08-24'],['2029-09-11','2029-09-12'],['2030-09-01','2030-09-02']],
    'durgapuja':      [['2026-10-17','2026-10-21'],['2027-10-06','2027-10-10'],['2028-09-24','2028-09-28'],['2029-10-13','2029-10-17'],['2030-10-02','2030-10-06']],
    'diwali':         [['2026-11-08','2026-11-10'],['2027-10-28','2027-10-30'],['2028-10-16','2028-10-18'],['2029-11-04','2029-11-06'],['2030-10-25','2030-10-27']]
  };

  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const m = {};
    parts.forEach(p => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  function adaptColor(hex, dark) {
    if (!hex || hex[0] !== '#') return hex || '#ffffff';
    let h = hex.slice(1);
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let hue = 0, s = 0, l = (mx + mn) / 2;
    if (d > 1e-4) {
      s = d / (1 - Math.abs(2 * l - 1));
      if (mx === r) hue = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (mx === g) hue = ((b - r) / d + 2) * 60;
      else hue = ((r - g) / d + 4) * 60;
    }
    if (dark) {
      l = Math.max(0.64, Math.min(0.86, l < 0.55 ? l + 0.22 : l + 0.06));
      s = s < 0.08 ? s : Math.min(0.95, s * 1.08);
    } else {
      l = s < 0.08 ? Math.min(0.54, Math.max(0.36, l * 0.58)) : Math.max(0.36, Math.min(0.55, l > 0.6 ? l - 0.18 : l * 0.90));
      s = s < 0.08 ? s : Math.min(0.96, s * 1.18);
    }
    return `hsl(${Math.round(hue)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }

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
        if (dark) {
          c.filter = 'saturate(1.15) brightness(1.12)';
          c.shadowColor = 'rgba(0,0,0,0.34)';
          c.shadowBlur = 3;
        } else {
          c.filter = 'saturate(1.24) contrast(1.12) brightness(0.86)';
          c.shadowColor = 'rgba(40,20,55,0.22)';
          c.shadowBlur = 2.5;
          c.shadowOffsetY = 1;
        }
        c.drawImage(img, 4, 4, 56, 56);
        c.restore();
        res(oc);
      } catch { res(img); }
    };
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  });

  const SVGS = {
    snowDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#eef5ff" stroke-width="2.1" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#fff"/></svg>',
    snowLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#6c95cc" stroke-width="2.2" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#8cb0e0"/></svg>',
    snowDotDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#fff"/><stop offset="60%" stop-color="#e3f0ff" stop-opacity=".75"/><stop offset="100%" stop-color="#e3f0ff" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    snowDotLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#7fa4d8" stop-opacity=".9"/><stop offset="60%" stop-color="#9cbce6" stop-opacity=".55"/><stop offset="100%" stop-color="#9cbce6" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    cake: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 2.5c1.6 2 2.4 3.4 2.4 4.8a2.4 2.4 0 1 1-4.8 0c0-1.4.8-2.8 2.4-4.8z" fill="#ffb300"/><rect x="14.6" y="8.8" width="2.8" height="5.2" rx="1.2" fill="#f06292"/><rect x="5.5" y="13.8" width="21" height="14" rx="4" fill="#ab47bc"/><path d="M5.5 18c2.2 2.2 4.6 2.2 7 0s4.8-2.2 7 0 4.8 2.2 7 0v-4.2h-21V18z" fill="#ffe0b2"/><circle cx="10.5" cy="22.8" r="1.4" fill="#ffca28"/><circle cx="16" cy="23.4" r="1.4" fill="#ff80ab"/><circle cx="21.5" cy="22.8" r="1.4" fill="#80deea"/></svg>',
    gift: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 9.5c-2.6-3.8-7.4-3.4-7.4-.5 0 2 3 2.5 7.4 2.5s7.4-.5 7.4-2.5c0-2.9-4.8-3.3-7.4.5z" fill="#ffca28"/><rect x="5" y="11" width="22" height="5" rx="2" fill="#ec407a"/><rect x="6.5" y="15.5" width="19" height="12.5" rx="2.8" fill="#d81b60"/><rect x="14" y="11" width="4" height="17" fill="#ffd54f"/></svg>',
    partyPopper: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="6,26 11,11 21,21" fill="#ff7043"/><path d="M9.4 15.8l6.8 6.8M11 11l10 10" stroke="#ffd54f" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="7.5" r="2.1" fill="#ec407a"/><circle cx="25.5" cy="11.5" r="2" fill="#42a5f5"/><circle cx="24" cy="18" r="1.8" fill="#66bb6a"/><path d="M15.5 6.5c1.5 2 3.5 1.5 5 3.5" stroke="#ab47bc" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    balloon1: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 22.8c-.8 2.4 1.4 4.2-.2 6.8" stroke="#90a4ae" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="12.6" rx="8.6" ry="10.2" fill="#ec407a"/><polygon points="14.2,22.4 17.8,22.4 16,24.4" fill="#d81b60"/><ellipse cx="12.6" cy="8.8" rx="2.3" ry="3.8" transform="rotate(-14 12.6 8.8)" fill="#fce4ec" opacity=".6"/></svg>',
    balloon2: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 22.8c.8 2.4-1.4 4.2.2 6.8" stroke="#90a4ae" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="12.6" rx="8.6" ry="10.2" fill="#42a5f5"/><polygon points="14.2,22.4 17.8,22.4 16,24.4" fill="#1e88e5"/><ellipse cx="12.6" cy="8.8" rx="2.3" ry="3.8" transform="rotate(-14 12.6 8.8)" fill="#e3f2fd" opacity=".6"/></svg>',
    balloon3: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 22.8c-.7 2.4 1.3 4.2-.2 6.8" stroke="#90a4ae" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="12.6" rx="8.6" ry="10.2" fill="#26a69a"/><polygon points="14.2,22.4 17.8,22.4 16,24.4" fill="#00897b"/><ellipse cx="12.6" cy="8.8" rx="2.3" ry="3.8" transform="rotate(-14 12.6 8.8)" fill="#e0f2f1" opacity=".6"/></svg>',
    balloon4: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 22.8c.7 2.4-1.3 4.2.2 6.8" stroke="#90a4ae" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="12.6" rx="8.6" ry="10.2" fill="#ffb300"/><polygon points="14.2,22.4 17.8,22.4 16,24.4" fill="#fb8c00"/><ellipse cx="12.6" cy="8.8" rx="2.3" ry="3.8" transform="rotate(-14 12.6 8.8)" fill="#fff8e1" opacity=".65"/></svg>',
    balloon5: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 22.8c-.8 2.4 1.4 4.2-.2 6.8" stroke="#90a4ae" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="12.6" rx="8.6" ry="10.2" fill="#ab47bc"/><polygon points="14.2,22.4 17.8,22.4 16,24.4" fill="#8e24aa"/><ellipse cx="12.6" cy="8.8" rx="2.3" ry="3.8" transform="rotate(-14 12.6 8.8)" fill="#f3e5f5" opacity=".6"/></svg>',
    pumpkin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M14.5 3.2c.6 1.8.8 3.6 1 5.2l2.6-.5c-.3-1.8.2-3.5 1.4-4.7-1.5-.6-3.4-.5-5 0z" fill="#43a047"/><ellipse cx="16" cy="18.6" rx="12" ry="9.4" fill="#ef6c00"/><ellipse cx="16" cy="18.6" rx="7.6" ry="9.4" fill="#fb8c00"/><ellipse cx="16" cy="18.6" rx="3.8" ry="9.2" fill="#ffa726" opacity=".6"/><polygon points="10.5,14.5 14.2,17.2 9.4,17.8" fill="#fff176"/><polygon points="21.5,14.5 17.8,17.2 22.6,17.8" fill="#fff176"/><path d="M9.8 21.4c2.2 2.6 10.2 2.6 12.4 0-1.2 1.2-3.2 1.8-6.2 1.8s-5-.6-6.2-1.8z" fill="#fff176"/></svg>',
    batUp: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 14.5c1 0 1.8-.8 2.2-1.8l.9-2.2.7 2.4c2.4-3.8 5.8-7.4 10-8.2-1.4 3.6-1.8 6.8-.4 10-2.4-.5-4.3.2-5.6 1.8-1.5-1.1-3.2-1.2-4.8-.2L16 20l-3-3.7c-1.6-1-3.3-.9-4.8.2-1.3-1.6-3.2-2.3-5.6-1.8 1.4-3.2 1-6.4-.4-10 4.2.8 7.6 4.4 10 8.2l.7-2.4.9 2.2c.4 1 1.2 1.8 2.2 1.8z" fill="#3d2c52"/><circle cx="14.5" cy="15.2" r="1" fill="#ffca28"/><circle cx="17.5" cy="15.2" r="1" fill="#ffca28"/></svg>',
    batMid: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 13.8c1 0 1.8-.8 2.2-1.8l.9-2 .6 2.2c2.2-2 5.4-3.2 9.5-2.6-1.8 2.2-2.4 4.4-2 6.8-2-.5-3.6.2-4.8 1.6-1.3-.9-2.8-.9-4.2 0L16 20.6 13.8 18c-1.4-.9-2.9-.9-4.2 0-1.2-1.4-2.8-2.1-4.8-1.6.4-2.4-.2-4.6-2-6.8 4.1-.6 7.3.6 9.5 2.6l.6-2.2.9 2c.4 1 1.2 1.8 2.2 1.8z" fill="#3d2c52"/><circle cx="14.5" cy="14.8" r="1" fill="#ffca28"/><circle cx="17.5" cy="14.8" r="1" fill="#ffca28"/></svg>',
    batDown: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 11.8c1 0 1.8-.8 2.2-1.8l.9-2 .6 2.2c3.2.8 6.4 3.6 8.5 8.4-2.4-.8-4.5-.2-6 1.8-1.4-1.6-3-2-4.6-1.4L16 21l-1.6-2c-1.6-.6-3.2-.2-4.6 1.4-1.5-2-3.6-2.6-6-1.8 2.1-4.8 5.3-7.6 8.5-8.4l.6-2.2.9 2c.4 1 1.2 1.8 2.2 1.8z" fill="#3d2c52"/><circle cx="14.5" cy="13.2" r="1" fill="#ffca28"/><circle cx="17.5" cy="13.2" r="1" fill="#ffca28"/></svg>',
    shiuli: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#ffffff"><ellipse cx="16" cy="8.4" rx="3.4" ry="5.6"/><ellipse cx="23" cy="13.6" rx="3.4" ry="5.6" transform="rotate(72 23 13.6)"/><ellipse cx="20.4" cy="22" rx="3.4" ry="5.6" transform="rotate(144 20.4 22)"/><ellipse cx="11.6" cy="22" rx="3.4" ry="5.6" transform="rotate(-144 11.6 22)"/><ellipse cx="9" cy="13.6" rx="3.4" ry="5.6" transform="rotate(-72 9 13.6)"/></g><circle cx="16" cy="16" r="3.4" fill="#ff6d00"/><circle cx="16" cy="16" r="1.4" fill="#ffab40"/></svg>',
    kash: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M12 29c1.2-7 3.5-14 7.5-22" stroke="#66bb6a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M19.5 7c-3 2-5.5 5.5-7 10 3.5-1.5 6.8-4.5 9-8.5-.6-.8-1.2-1.2-2-1.5z" fill="#f5f5f5"/><path d="M21 10.5c-2.6 1.6-4.8 4.2-6 7.8 3-1 5.6-3.2 7.4-6.4-.4-.7-.8-1.1-1.4-1.4z" fill="#e8eaf6"/><path d="M17.2 4.5c-2.4 2-4.2 5-5.2 8.5 2.8-1.4 5.2-4 6.6-7.2-.4-.6-.8-1-1.4-1.3z" fill="#ffffff"/></svg>',
    dhak: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="10" width="20" height="12" rx="4" fill="#d84315"/><ellipse cx="7.5" cy="16" rx="2.6" ry="6" fill="#ffe0b2"/><ellipse cx="24.5" cy="16" rx="2.6" ry="6" fill="#ffe0b2"/><path d="M9.5 10.5l4.5 11 4.5-11 4.5 11" stroke="#ffd54f" stroke-width="1.5" fill="none" stroke-linejoin="round"/><line x1="12" y1="5" x2="18" y2="11" stroke="#ffcc80" stroke-width="1.8" stroke-linecap="round"/><line x1="20" y1="5" x2="14" y2="11" stroke="#ffcc80" stroke-width="1.8" stroke-linecap="round"/></svg>',
    lotusDurga: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4c3 3.6 4.8 7.8 4.8 11.6 0 3.2-2.2 6-4.8 7.4-2.6-1.4-4.8-4.2-4.8-7.4C11.2 11.8 13 7.6 16 4z" fill="#ec407a"/><path d="M7 11.5c3.8.8 6.6 3.8 7.6 8.2-4.2-.6-7.4-3.2-8.2-7-.2-.5.2-1.2.6-1.2z" fill="#f48fb1"/><path d="M25 11.5c-3.8.8-6.6 3.8-7.6 8.2 4.2-.6 7.4-3.2 8.2-7 .2-.5-.2-1.2-.6-1.2z" fill="#f48fb1"/><path d="M4.5 18.5c3.4 0 6.2 1.6 8 4.5-3.4.5-6.6-.8-8.4-3.5-.3-.5 0-1 .4-1z" fill="#f8bbd0"/><path d="M27.5 18.5c-3.4 0-6.2 1.6-8 4.5 3.4.5 6.6-.8 8.4-3.5.3-.5 0-1 .4-1z" fill="#f8bbd0"/><circle cx="16" cy="16.5" r="2.6" fill="#ffca28"/></svg>',
    crescent: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffd54f"><path d="M19.2 4a12 12 0 1 0 8.8 20.4A9.6 9.6 0 0 1 19.2 4z"/></svg>',
    lantern: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="14.7" y="3" width="2.6" height="4" rx="1.2" fill="#ffd54f"/><path d="M12 7h8l2.8 5v8L20 25h-8l-2.8-5v-8L12 7z" fill="#26a69a" stroke="#ffd54f" stroke-width="1.8"/><circle cx="16" cy="16" r="3" fill="#fff59d"/></svg>',
    marigold: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="9" r="5" fill="#ffb300"/><circle cx="22.5" cy="13.5" r="5" fill="#ffa000"/><circle cx="20" cy="21.5" r="5" fill="#ffb300"/><circle cx="12" cy="21.5" r="5" fill="#ffa000"/><circle cx="9.5" cy="13.5" r="5" fill="#ffb300"/><circle cx="16" cy="16" r="4.5" fill="#ff6f00"/></svg>',
    diya: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3.5c2.8 4.2 4.4 6.8 4.4 9.4a4.4 4.4 0 1 1-8.8 0c0-2.6 1.6-5.2 4.4-9.4z" fill="#ffca28"/><path d="M16 8.2c1.2 1.8 2 3 2 4.3a2 2 0 1 1-4 0c0-1.3.8-2.5 2-4.3z" fill="#fff9c4"/><path d="M5 17.5h22c0 6-4.9 9.8-11 9.8S5 23.5 5 17.5z" fill="#c6692b"/><ellipse cx="16" cy="17.5" rx="11" ry="2.2" fill="#ffb74d"/></svg>',
    heart: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#f06292"><path d="M16 28s-10-6.3-12.8-12C1.2 11.7 3.7 6.7 9 6.7c2.8 0 5 1.5 7 3.9 2-2.4 4.2-3.9 7-3.9 5.3 0 7.8 5 5.8 9.3-2.8 5.7-12.8 12-12.8 12z"/></svg>',
    star: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffca28"><path d="M16 3l3.6 8.4L28.5 13l-6.8 6 2 9-7.7-4.6L8.3 28l2-9-6.8-6 8.9-1.6z"/></svg>',
    kite: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,3 27,14 16,25 5,14" fill="#ff7043"/><polygon points="16,3 27,14 16,14" fill="#ffca28"/><polygon points="16,25 5,14 16,14" fill="#29b6f6"/><path d="M16 25c2 2-2 3.5 1 5.5" stroke="#ffd54f" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    feather: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3c6.5 2 9.5 8 7.5 15-1.5 5-5 8-7.5 10-2.5-2-6-5-7.5-10C6.5 11 9.5 5 16 3z" fill="#26a69a"/><ellipse cx="16" cy="13.5" rx="4.2" ry="5.5" fill="#1e88e5"/><ellipse cx="16" cy="13.5" rx="2.2" ry="3.2" fill="#ffd54f"/><circle cx="16" cy="14" r="1.4" fill="#1a237e"/></svg>',
    rakhi: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><line x1="2" y1="16" x2="30" y2="16" stroke="#ff7043" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="7.5" fill="#ffca28"/><circle cx="16" cy="16" r="4.5" fill="#e91e63"/><circle cx="16" cy="16" r="2" fill="#fff59d"/></svg>',
    leaf: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M26 6C15 6 7 12 6 24c12-1 20-8 20-18z" fill="#66bb6a"/><path d="M7 25L21 11" stroke="#c8e6c9" stroke-width="1.8" stroke-linecap="round"/></svg>',
    earth: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#42a5f5"/><path d="M10 10c3-1 5 1 6 3s-1 4 1 6 4 2 5 4c-4 3-11 2-14-3-2-3-1-8 2-10z" fill="#66bb6a"/></svg>',
    bel: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><ellipse cx="16" cy="10" rx="4.2" ry="6.2" fill="#66bb6a"/><ellipse cx="10.2" cy="18" rx="5.5" ry="4" transform="rotate(-25 10.2 18)" fill="#4caf50"/><ellipse cx="21.8" cy="18" rx="5.5" ry="4" transform="rotate(25 21.8 18)" fill="#4caf50"/><line x1="16" y1="20" x2="16" y2="28" stroke="#81c784" stroke-width="2" stroke-linecap="round"/></svg>'
  };

  const FESTIVALS = {
    birthday:        { label: 'My Birthday (15 Jul)', count: 32, dir: -1, speed: [10, 22], sway: [10, 22], size: [17, 29], spin: [-0.14, 0.14], opacity: [0.64, 0.96], sprites: () => ['ext:cake', 'ext:cupcake', 'ext:shortcake', 'ext:gift', 'ext:party-popper', 'ext:lollipop', 'balloon1', 'balloon2', 'balloon3', 'balloon4', 'balloon5'] },
    christmas:       { label: 'Christmas Snow', count: 36, dir: 1, speed: [11, 22], sway: [8, 18], size: [13, 25], spin: [-0.20, 0.20], opacity: [0.46, 0.92], sprites: (d) => d ? ['snowDark', 'snowDotDark', 'ext:snowflake', 'ext:xmas-tree', 'ext:santa', 'ext:snowman', 'ext:bell', 'ext:gift'] : ['snowLight', 'snowDotLight', 'ext:snowflake', 'ext:xmas-tree', 'ext:santa', 'ext:snowman', 'ext:bell', 'ext:gift'] },
    wintersnow:      { label: 'Winter Snow', count: 30, dir: 1, speed: [10, 21], sway: [8, 18], size: [8, 18], spin: [-0.22, 0.22], opacity: [0.30, 0.78], sprites: (d) => d ? ['snowDark', 'snowDotDark', 'snowDotDark'] : ['snowLight', 'snowDotLight', 'snowDotLight'] },
    newyear:         { label: 'New Year Sparkles', count: 30, dir: -1, speed: [11, 22], sway: [10, 22], size: [16, 27], spin: [-0.22, 0.22], opacity: [0.60, 0.96], sprites: () => ['ext:confetti-ball', 'ext:party-popper', 'ext:champagne', 'ext:sparkles'] },
    sankranti:       { label: 'Makar Sankranti', count: 24, dir: -1, speed: [10, 20], sway: [14, 26], size: [17, 28], spin: [-0.15, 0.15], opacity: [0.60, 0.94], sprites: () => ['ext:kite', 'kite', 'ext:sun', 'ext:sparkles'] },
    republicday:     { label: 'Republic Day', count: 26, dir: 1, speed: [11, 22], sway: [10, 20], size: [7, 13], spin: [-0.26, 0.26], opacity: [0.42, 0.84], colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle'] },
    'saraswati-puja':{ label: 'Saraswati Puja', count: 26, dir: 1, speed: [10, 20], sway: [10, 22], size: [16, 26], spin: [-0.20, 0.20], opacity: [0.58, 0.94], sprites: () => ['ext:blossom', 'ext:lotus', 'ext:books', 'ext:music-notes', 'ext:conch', 'marigold'] },
    valentines:      { label: "Valentine's Hearts", count: 26, dir: -1, speed: [9, 19], sway: [10, 20], size: [16, 27], spin: [-0.16, 0.16], opacity: [0.58, 0.94], sprites: () => ['ext:heart', 'ext:cupid-heart', 'ext:rose', 'ext:bouquet', 'heart'] },
    shivaratri:      { label: 'Maha Shivaratri', count: 24, dir: 0, speed: [7, 15], sway: [9, 18], size: [16, 26], spin: [-0.14, 0.14], opacity: [0.56, 0.92], sprites: () => ['ext:crescent', 'ext:trident', 'bel', 'ext:conch', 'ext:sparkles'] },
    holi:            { label: 'Holi Colors', count: 14, dir: 0, speed: [6, 13], sway: [10, 20], size: [6, 12], spin: [-0.15, 0.15], opacity: [0.22, 0.48], colors: ['#ff2a85', '#ffb300', '#00bcd4', '#76ff03', '#9c27b0', '#ff5722'], shapes: ['circle'] },
    ramadan:         { label: 'Ramadan Kareem', count: 24, dir: 0, speed: [7, 15], sway: [8, 18], size: [16, 26], spin: [-0.14, 0.14], opacity: [0.56, 0.92], sprites: () => ['ext:crescent', 'ext:mosque', 'lantern', 'ext:sparkles'] },
    'eid-fitr':      { label: 'Eid-ul-Fitr', count: 26, dir: -1, speed: [8, 18], sway: [9, 19], size: [16, 27], spin: [-0.15, 0.15], opacity: [0.58, 0.94], sprites: () => ['ext:crescent', 'ext:mosque', 'lantern', 'ext:glow-star', 'ext:gift'] },
    pohelaboishakh:  { label: 'Pohela Boishakh', count: 26, dir: 1, speed: [10, 20], sway: [10, 20], size: [16, 26], spin: [-0.20, 0.20], opacity: [0.58, 0.94], sprites: () => ['ext:hibiscus', 'ext:blossom', 'shiuli', 'marigold', 'dhak', 'ext:music-notes'] },
    earthday:        { label: 'Earth Day', count: 24, dir: 0, speed: [8, 17], sway: [10, 20], size: [16, 27], spin: [-0.15, 0.15], opacity: [0.58, 0.94], sprites: () => ['ext:globe', 'ext:herb', 'ext:seedling', 'ext:blossom', 'ext:rainbow'] },
    'eid-adha':      { label: 'Eid-ul-Adha', count: 24, dir: 0, speed: [8, 16], sway: [9, 18], size: [16, 26], spin: [-0.15, 0.15], opacity: [0.56, 0.92], sprites: () => ['ext:crescent', 'ext:mosque', 'lantern', 'ext:sparkles'] },
    independenceday: { label: 'Independence Day', count: 26, dir: 1, speed: [11, 22], sway: [10, 20], size: [7, 13], spin: [-0.26, 0.26], opacity: [0.42, 0.84], colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle'] },
    rakhi:           { label: 'Raksha Bandhan', count: 24, dir: 1, speed: [9, 19], sway: [10, 20], size: [16, 27], spin: [-0.18, 0.18], opacity: [0.58, 0.94], sprites: () => ['rakhi', 'ext:ribbon', 'ext:gift', 'ext:blossom'] },
    janmashtami:     { label: 'Janmashtami', count: 24, dir: 1, speed: [9, 18], sway: [12, 24], size: [16, 27], spin: [-0.18, 0.18], opacity: [0.58, 0.94], sprites: () => ['ext:feather', 'feather', 'ext:lotus', 'ext:conch', 'ext:music-notes'] },
    ganesh:          { label: 'Ganesh Chaturthi', count: 26, dir: 1, speed: [10, 19], sway: [10, 20], size: [16, 27], spin: [-0.20, 0.20], opacity: [0.58, 0.94], sprites: () => ['ext:diya', 'ext:lotus', 'ext:hibiscus', 'marigold', 'ext:drum'] },
    durgapuja:       { label: 'Durga Puja', count: 28, dir: 1, speed: [9, 19], sway: [12, 24], size: [16, 28], spin: [-0.20, 0.20], opacity: [0.58, 0.94], sprites: () => ['shiuli', 'kash', 'dhak', 'ext:conch', 'ext:lotus', 'ext:hibiscus', 'ext:diya'] },
    halloween:       { label: 'Halloween Night', count: 24, dir: 0, speed: [14, 26], sway: [14, 28], size: [18, 30], spin: [-0.12, 0.12], opacity: [0.64, 0.96], sprites: () => ['ext:pumpkin', 'ext:ghost', 'ext:spider-web', 'ext:candy', 'bat', 'bat'] },
    diwali:          { label: 'Diwali Lights', count: 28, dir: -1, speed: [8, 17], sway: [9, 18], size: [16, 28], spin: [-0.12, 0.12], opacity: [0.62, 0.96], sprites: () => ['ext:diya', 'ext:sparkles', 'ext:candle'] }
  };
  function detectAutoFestival() {
    const param = new URLSearchParams(location.search).get('festival');
    if (param === 'off') return null;
    if (param && FESTIVALS[param]) return param;
    const { iso, mmdd } = getTodayIST();
    if (mmdd === '07-15') return 'birthday';
    if (mmdd >= '12-23' && mmdd <= '12-26') return 'christmas';
    if (mmdd >= '12-27' && mmdd <= '12-30') return 'wintersnow';
    if (mmdd >= '12-31' || mmdd <= '01-02') return 'newyear';
    if (mmdd >= '01-14' && mmdd <= '01-15') return 'sankranti';
    if (mmdd === '01-26') return 'republicday';
    if (mmdd === '02-14') return 'valentines';
    if (mmdd >= '04-14' && mmdd <= '04-15') return 'pohelaboishakh';
    if (mmdd === '04-22') return 'earthday';
    if (mmdd === '08-15') return 'independenceday';
    if (mmdd >= '10-28' && mmdd <= '10-31') return 'halloween';
    for (const [id, ranges] of Object.entries(LUNAR)) {
      if (ranges.some(([a, b]) => iso >= a && iso <= b)) return id;
    }
    try {
      const hp = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const hm = +hp.find(p => p.type === 'month').value, hd = +hp.find(p => p.type === 'day').value;
      if (hm === 10 && hd >= 1 && hd <= 3) return 'eid-fitr';
      if (hm === 12 && hd >= 10 && hd <= 12) return 'eid-adha';
      if (hm === 9 && (hd <= 3 || hd >= 26)) return 'ramadan';
    } catch {}
    return null;
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const isEnabled = () => { try { return localStorage.getItem(PREF_KEY) !== '0'; } catch { return true; } };
  const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

  const autoFestId = detectAutoFestival();
  let currentFestId = autoFestId, devMode = false;
  const spriteCache = {};

  async function ensureSprites(names) {
    const dark = isDark();
    const expanded = [];
    names.forEach((n) => {
      if (n === 'bat') expanded.push('batUp', 'batMid', 'batDown');
      else expanded.push(n);
    });
    await Promise.all([...new Set(expanded)].map(async (n) => {
      const k = n + (dark ? ':d' : ':l');
      if (spriteCache[k]) return;
      if (n.startsWith('ext:')) spriteCache[k] = await urlToImg(`assets/fest-sprites/${n.slice(4)}.svg`, dark);
      else if (SVGS[n]) spriteCache[k] = await svgToImg(SVGS[n], dark);
    }));
  }

  let canvas = null, ctx = null, W = 0, H = 0, DPR = 1;
  let particles = [], rafId = 0, loopGen = 0, lastNow = 0, elapsed = 0, running = false;
  let ptr = { x: -9999, y: -9999, vx: 0, vy: 0, active: false, lastT: 0 };

  const CARD_SEL = '.pill-bar, .hub-card, .hobby-pill, .stat-badge, .cta-stack .btn, .car-slide.is-active .mock-frame, .step-card, .soc-card, .support-banner';
  let docColliders = [], lastScrollY = window.scrollY, scrollVel = 0;

  function measureDocColliders() {
    const sy = window.scrollY;
    const out = [];
    document.querySelectorAll(CARD_SEL).forEach(el => {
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

  function makeParticle(cfg, spawnPos = null) {
    const depth = rand(0.45, 1.0), sz = rand(cfg.size[0], cfg.size[1]) * (0.65 + depth * 0.45);
    const spd = rand(cfg.speed[0], cfg.speed[1]) * (0.55 + depth * 0.55);
    const sNames = cfg.sprites ? cfg.sprites(isDark()) : null, isBurst = !!spawnPos;
    return {
      x: isBurst ? spawnPos.x : rand(0, W), y: isBurst ? spawnPos.y : rand(0, H),
      vx: cfg.dir === 0 ? rand(-spd, spd) * 0.65 : rand(-3.5, 3.5),
      vy: cfg.dir === 0 ? rand(-spd, spd) * 0.65 : cfg.dir * spd,
      swayAmp: rand(cfg.sway[0], cfg.sway[1]), swayFreq: rand(0.32, 0.72), phase: rand(0, Math.PI * 2),
      size: sz, op: rand(cfg.opacity[0], cfg.opacity[1]) * (0.68 + depth * 0.32),
      rot: (sNames && sNames.includes('bat')) ? rand(-0.22, 0.22) : rand(0, Math.PI * 2), baseSpin: (sNames && sNames.includes('bat')) ? 0 : rand(cfg.spin[0], cfg.spin[1]), flapFreq: rand(7.5, 11.5),
      ox: 0, oy: 0, vox: isBurst ? rand(-150, 150) : 0, voy: isBurst ? rand(-150, 150) : 0,
      sc: isBurst ? 0.14 : 1, vsc: isBurst ? 6.0 : 0, vrot: isBurst ? rand(-4.5, 4.5) : 0,
      hitCd: 0, life: isBurst ? rand(4.5, 7.0) : -1,
      sprite: sNames ? pick(sNames) : null, color: cfg.colors ? pick(cfg.colors) : '#ffffff',
      shape: cfg.shapes ? pick(cfg.shapes) : 'circle'
    };
  }
  const BURST_PROFILES = {
    holi:    { cols: ['#ff2a85', '#ffb300', '#00bcd4', '#76ff03', '#9c27b0', '#ff5722', '#ff4081', '#2979ff'], fiery: false, rate: [780, 1380] },
    diwali:  { cols: ['#ffca28', '#ff9100', '#ff5722', '#ff3d00', '#ffd54f', '#ff6d00', '#ffab00'], fiery: true,  rate: [900, 1550] },
    newyear: { cols: ['#ffca28', '#ff7043', '#ff3d00', '#ffd54f', '#ff4081', '#ff9100', '#ffe082'], fiery: true,  rate: [850, 1450] }
  };
  let fwSparks = [], fwFlashes = [], fwNextAuto = 0, fwLastNow = 0, fwLastMove = 0;

  function spawnFireworkBurst(cx, cy, power = 1) {
    const prof = BURST_PROFILES[currentFestId];
    if (!prof || !running) return;
    const darkNow = isDark();
    const c1 = adaptColor(pick(prof.cols), darkNow);
    const c2 = adaptColor(pick(prof.cols), darkNow);
    const coreCol = darkNow ? '#fff8e1' : adaptColor('#ff6f00', false);

    fwFlashes.push({
      x: cx, y: cy, r: 4, maxR: rand(46, 86) * power,
      life: 0, dur: prof.fiery ? rand(0.32, 0.50) : rand(0.45, 0.72),
      color: c1, core: coreCol, fiery: prof.fiery
    });

    const cap = W < 760 ? 170 : 260;
    const outerN = Math.round(rand(22, 32) * power);
    for (let i = 0; i < outerN && fwSparks.length < cap; i++) {
      const ang = (Math.PI * 2 * i) / outerN + rand(-0.12, 0.12);
      const spd = rand(85, 255) * power;
      const alt = i % 3 === 0;
      fwSparks.push({
        x: cx, y: cy, px: cx, py: cy,
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        size: alt ? rand(2.5, 4.2) : rand(1.6, 3.0),
        life: 0, dur: rand(0.75, 1.45),
        drag: prof.fiery ? rand(1.8, 2.8) : rand(2.2, 3.4),
        grav: prof.fiery ? rand(58, 105) : rand(34, 70),
        color: alt ? c2 : c1,
        tailScale: prof.fiery ? 2.4 : 1.3,
        twinkle: rand(0, Math.PI * 2),
        fiery: prof.fiery
      });
    }
    if (prof.fiery) {
      const innerN = Math.round(rand(8, 13) * power);
      for (let i = 0; i < innerN && fwSparks.length < cap; i++) {
        const ang = rand(0, Math.PI * 2);
        const spd = rand(32, 95) * power;
        fwSparks.push({
          x: cx, y: cy, px: cx, py: cy,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          size: rand(1.4, 2.5),
          life: 0, dur: rand(0.55, 1.05),
          drag: rand(2.6, 3.8), grav: rand(42, 78),
          color: darkNow ? '#fff3c4' : adaptColor('#ff8f00', false),
          tailScale: 1.6, twinkle: rand(0, Math.PI * 2), fiery: true
        });
      }
    }
  }

  function stepFireworkBursts() {
    const prof = BURST_PROFILES[currentFestId];
    if (!prof) {
      if (fwSparks.length || fwFlashes.length) { fwSparks = []; fwFlashes = []; }
      fwLastNow = 0;
      return;
    }
    const now = performance.now();
    const dtFrame = Math.min(0.036, Math.max(0.002, (now - (fwLastNow || now)) / 1000));
    fwLastNow = now;
    if (now >= fwNextAuto) {
      fwNextAuto = now + rand(prof.rate[0], prof.rate[1]);
      spawnFireworkBurst(rand(W * 0.14, W * 0.86), rand(H * 0.12, H * 0.72), rand(0.85, 1.18));
    }
    const darkNow = isDark();
    ctx.save();
    if (darkNow) ctx.globalCompositeOperation = 'lighter';

    for (let i = fwFlashes.length - 1; i >= 0; i--) {
      const fl = fwFlashes[i];
      fl.life += dtFrame;
      if (fl.life >= fl.dur) { fwFlashes.splice(i, 1); continue; }
      const u = fl.life / fl.dur;
      const r = fl.r + (fl.maxR - fl.r) * (1 - Math.pow(1 - u, 3));
      if (fl.fiery) {
        const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, r * 0.85);
        g.addColorStop(0, fl.core);
        g.addColorStop(0.45, fl.color);
        g.addColorStop(1, 'rgba(255,140,0,0)');
        ctx.globalAlpha = (1 - u) * (darkNow ? 0.55 : 0.34);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, r * 0.85, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = (1 - u) * (darkNow ? 0.44 : 0.30);
        ctx.strokeStyle = fl.color;
        ctx.lineWidth = Math.max(1, 3.2 * (1 - u));
        ctx.beginPath(); ctx.arc(fl.x, fl.y, r, 0, Math.PI * 2); ctx.stroke();
      }
    }

    for (let i = fwSparks.length - 1; i >= 0; i--) {
      const s = fwSparks[i];
      s.life += dtFrame;
      if (s.life >= s.dur) { fwSparks.splice(i, 1); continue; }
      s.px = s.x; s.py = s.y;
      const decay = Math.exp(-s.drag * dtFrame);
      s.vx *= decay; s.vy = s.vy * decay + s.grav * dtFrame;
      s.x += s.vx * dtFrame; s.y += s.vy * dtFrame;
      const u = s.life / s.dur;
      const fade = u < 0.12 ? (u / 0.12) : Math.pow(1 - (u - 0.12) / 0.88, 1.45);
      const flick = s.fiery && u > 0.55 ? (0.45 + 0.55 * Math.abs(Math.sin(elapsed * 26 + s.twinkle))) : (0.78 + 0.22 * Math.sin(elapsed * 18 + s.twinkle));
      const alpha = Math.max(0, Math.min(1, fade * flick * (darkNow ? 0.98 : 0.88)));

      const tx = s.x - (s.x - s.px) * s.tailScale;
      const ty = s.y - (s.y - s.py) * s.tailScale;
      ctx.globalAlpha = alpha * 0.72;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(0.9, s.size * (1 - u * 0.5));
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = (s.fiery && u < 0.35 && darkNow) ? '#fff8e1' : s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.8, s.size * 0.62 * (1 - u * 0.35)), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  window.addEventListener('pointerdown', (e) => {
    if (BURST_PROFILES[currentFestId] && running) spawnFireworkBurst(e.clientX, e.clientY, 1.15);
  }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (currentFestId !== 'holi' || !running) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) return;
    const now = performance.now();
    if (now - fwLastMove > 105) {
      fwLastMove = now;
      spawnFireworkBurst(e.clientX, e.clientY, 0.72);
    }
  }, { passive: true });

  function drawParticle(p) {
    const px = p.x + p.ox, py = p.y + p.oy, r = p.size * Math.max(0.05, p.sc);
    if (px < -r * 2 || px > W + r * 2 || py < -r * 2 || py > H + r * 2) return;
    let alpha = p.op;
    if (p.life >= 0 && p.life < 1.2) alpha *= Math.max(0, p.life / 1.2);
    if (alpha <= 0.01) return;
    const darkNow = isDark();
    const isBat = p.sprite === 'bat';
    const anim = (!isBat && p.sprite) ? getSpriteAnim(p.sprite, elapsed, p.phase) : null;
    const flapVal = isBat ? Math.sin(elapsed * (p.flapFreq || 9) + p.phase) : 0;
    const drawY = isBat ? (py - flapVal * 3.2) : (anim ? py + anim.dy : py);
    const drawRot = isBat ? (Math.sin(elapsed * 2.2 + p.phase) * 0.16 + p.vrot * 0.08) : ((anim && anim.rot !== null) ? (anim.rot + p.vrot * 0.12) : p.rot);
    const spKey = isBat ? (flapVal > 0.35 ? 'batUp' : (flapVal < -0.35 ? 'batDown' : 'batMid')) : p.sprite;
    ctx.save(); ctx.globalAlpha = Math.min(1, alpha * (anim ? anim.aMul : 1)); ctx.translate(px, drawY); ctx.rotate(drawRot);
    if (anim && (anim.sx !== 1 || anim.sy !== 1)) ctx.scale(anim.sx, anim.sy);
    if (anim && anim.glow) { ctx.shadowColor = anim.glow; ctx.shadowBlur = 10; }
    const img = spKey ? (spriteCache[spKey + (darkNow ? ':d' : ':l')] || spriteCache[spKey]) : null;
    if (img) ctx.drawImage(img, -r * 0.5, -r * 0.5, r, r);
    else if (p.shape === 'pill') {
      ctx.fillStyle = adaptColor(p.color, darkNow); const pw = r * 0.9, ph = r * 0.42;
      ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5); ctx.fill();
    } else if (p.shape === 'star') {
      ctx.fillStyle = adaptColor(p.color, darkNow); ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2, rad = i % 2 === 0 ? r * 0.52 : r * 0.24;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = adaptColor(p.color, darkNow); ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function step(now, myGen) {
    if (!running || myGen !== loopGen) { if (myGen === loopGen) rafId = 0; return; }
    const dtFrame = clamp((now - lastNow) / 1000, 0.002, 0.032);
    lastNow = now; elapsed += dtFrame;

    const curSY = window.scrollY, dSY = curSY - lastScrollY; lastScrollY = curSY;
    if (Math.abs(dSY) > 0.2) scrollVel = scrollVel * 0.5 + clamp(dSY / dtFrame, -1600, 1600) * 0.5;
    else { scrollVel *= Math.exp(-dtFrame * 10); if (Math.abs(scrollVel) < 4) scrollVel = 0; }
    ptr.vx *= Math.exp(-dtFrame * 7); ptr.vy *= Math.exp(-dtFrame * 7);

    ctx.clearRect(0, 0, W, H);
    const pad = 34, interactR = W < 760 ? 148 : 180, interactR2 = interactR * interactR;
    const scrollingNow = Math.abs(scrollVel) > 28;

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.ix === undefined) { p.ix = 0; p.iy = 0; }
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
              p.vsc += 4.2; p.vrot += side * 4.8; p.hitCd = 0.48; break;
            }
          }
        }
      }

      if (ptr.active) {
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < interactR2 && d2 > 0.01) {
          const dist = Math.sqrt(d2), f = 1 - dist / interactR, force = f * f, nx = dx / dist, ny = dy / dist;
          p.ix += (nx * 480 * force + ptr.vx * 0.5 * force) * dtFrame;
          p.iy += (ny * 480 * force + ptr.vy * 0.5 * force) * dtFrame;
          p.vsc += 8.2 * force * dtFrame;
          p.vrot += ((ptr.vx * 0.007 - ptr.vy * 0.005) + (nx > 0 ? 3.0 : -3.0)) * force * dtFrame;
        }
      }

      p.ix = clamp(p.ix, -340, 340); p.iy = clamp(p.iy, -340, 340); p.vsc = clamp(p.vsc, -12, 12);
      const decay = Math.exp(-3.4 * dtFrame);
      p.ix *= decay; p.iy *= decay; p.ox = 0; p.oy = 0;

      let rem = dtFrame;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        p.vsc += ((1 - p.sc) * 145 - p.vsc * 9.8) * dt; p.sc += p.vsc * dt;
        p.vrot *= Math.exp(-3.2 * dt); p.rot += (p.baseSpin + p.vrot) * dt;
      }
      drawParticle(p);
    }
    stepFireworkBursts();
    rafId = requestAnimationFrame((t) => step(t, myGen));
  }

  function triggerTapRipple(x, y) {
    if (!running || !currentFestId) return;
    const cfg = FESTIVALS[currentFestId], shockR = W < 760 ? 195 : 230, shockR2 = shockR * shockR;
    for (const p of particles) {
      const dx = p.x - x, dy = p.y - y, d2 = dx * dx + dy * dy;
      if (d2 < shockR2 && d2 > 0.01) {
        const dist = Math.sqrt(d2), f = 1 - dist / shockR, nx = dx / dist, ny = dy / dist;
        p.ix = (p.ix || 0) + nx * 240 * f; p.iy = (p.iy || 0) + ny * 240 * f;
        p.vsc += 5.2 * f; p.vrot += (nx >= 0 ? 5.5 : -5.5) * f;
      }
    }
    const maxCap = W < 760 ? 44 : 64;
    for (let k = 0; k < 4 && particles.length < maxCap; k++) {
      const np = makeParticle(cfg, { x: x + rand(-16, 16), y: y + rand(-16, 16) });
      np.ix = rand(-110, 110); np.iy = rand(-110, 110);
      particles.push(np);
    }
  }

  let pointerBound = false;
  function bindPointerEvents() {
    if (pointerBound) return; pointerBound = true;
    const onMove = (x, y) => {
      const now = performance.now(), dt = Math.max(8, now - ptr.lastT) / 1000;
      if (ptr.active) { ptr.vx = ptr.vx * 0.45 + clamp((x - ptr.x) / dt, -750, 750) * 0.55; ptr.vy = ptr.vy * 0.45 + clamp((y - ptr.y) / dt, -750, 750) * 0.55; }
      ptr.x = x; ptr.y = y; ptr.active = true; ptr.lastT = now;
    };
    window.addEventListener('pointerdown', (e) => { onMove(e.clientX, e.clientY); triggerTapRipple(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons > 0 || ptr.active) onMove(e.clientX, e.clientY); }, { passive: true });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => window.addEventListener(ev, () => { ptr.active = false; }, { passive: true }));
  }

  function ensureCanvas() {
    if (canvas) return canvas;
    canvas = document.createElement('canvas'); canvas.id = 'festive-layer'; canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none;transform:translateZ(0);contain:strict;';
    document.body.prepend(canvas); ctx = canvas.getContext('2d');
    resizeCanvas(); window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('load', () => setTimeout(measureDocColliders, 350), { once: true });
    bindPointerEvents();
    return canvas;
  }

  function stopLoopOnly() { running = false; loopGen++; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }

  async function startFestival(festId = currentFestId) {
    currentFestId = festId;
    if (RM || !currentFestId || !FESTIVALS[currentFestId]) { stopFestival(); return; }
    if (!devMode && !isEnabled()) return;
    if (!window.__festCoord) window.__festCoord = { owner: null, stopFn: null, label: '' };
    if (window.__festCoord.owner && window.__festCoord.owner !== 'core') {
      if (devMode && typeof window.__festCoord.stopFn === 'function') window.__festCoord.stopFn();
      else if (!devMode) return;
    }
    window.__festCoord.owner = 'core';
    window.__festCoord.stopFn = stopFestival;
    window.__festCoord.label = FESTIVALS[currentFestId].label;
    injectToggle(FESTIVALS[currentFestId].label);
    stopLoopOnly(); const myStartGen = loopGen, cfg = FESTIVALS[currentFestId];
    if (cfg.sprites) await ensureSprites(cfg.sprites(isDark()));
    if (myStartGen !== loopGen) return;
    ensureCanvas(); canvas.style.display = 'block'; measureDocColliders();
    const baseCount = W < 760 ? Math.round(cfg.count * 0.72) : cfg.count;
    particles = []; for (let i = 0; i < baseCount; i++) particles.push(makeParticle(cfg));
    running = true; lastNow = performance.now(); lastScrollY = window.scrollY;
    const gen = ++loopGen; rafId = requestAnimationFrame((t) => step(t, gen));
  }

  function stopFestival() {
    if (window.__festCoord && window.__festCoord.owner === 'core') { window.__festCoord.owner = null; window.__festCoord.stopFn = null; }
    stopLoopOnly(); particles = []; fwSparks = []; fwFlashes = []; fwLastNow = 0;
    if (ctx && canvas) { ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; }
  }

  function syncPause() {
    if (!currentFestId || RM || (!devMode && !isEnabled())) return;
    const shouldPause = document.hidden || !!document.querySelector('#gs-sh.on');
    if (shouldPause && running) stopLoopOnly();
    else if (!shouldPause && !running && canvas && particles.length) {
      running = true; lastNow = performance.now(); lastScrollY = window.scrollY;
      const gen = ++loopGen; rafId = requestAnimationFrame((t) => step(t, gen));
    }
  }
  document.addEventListener('visibilitychange', syncPause);
  const sheetEl = document.getElementById('gs-sh');
  if (sheetEl && typeof MutationObserver !== 'undefined') new MutationObserver(syncPause).observe(sheetEl, { attributes: true, attributeFilter: ['class'] });

  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(async () => {
      if (!currentFestId || !particles.length) return;
      const cfg = FESTIVALS[currentFestId]; if (!cfg || !cfg.sprites) return;
      const names = cfg.sprites(isDark()); await ensureSprites(names);
      particles.forEach((p, i) => { p.sprite = names[i % names.length]; });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  function showDevToast(msg) {
    let t = document.getElementById('dev-mode-toast'); if (t) t.remove();
    t = document.createElement('div'); t.id = 'dev-mode-toast'; t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;top:50%;z-index:200;pointer-events:none;transform:translate(-50%,-50%) scale(0.84);opacity:0;padding:13px 22px;border-radius:999px;font-weight:780;font-size:.95rem;background:var(--pri,#6b3cd4);color:var(--on-pri,#fff);box-shadow:0 14px 36px rgba(0,0,0,.32);white-space:nowrap;transition:transform .38s cubic-bezier(.34,1.56,.64,1),opacity .26s ease;';
    document.body.appendChild(t);
    requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translate(-50%,-50%) scale(1)'; });
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translate(-50%,-50%) scale(0.9)'; setTimeout(() => t.remove(), 320); }, 2200);
  }

  function renderDevFestivalList() {
    const row = document.getElementById('festive-toggle-row'); if (!row) return;
    let box = document.getElementById('festive-dev-list');
    if (!devMode) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'festive-dev-list';
      box.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:8px;padding-top:10px;max-height:220px;overflow-y:auto;border-top:1px solid color-mix(in srgb,var(--ink,#333) 10%,transparent);';
      row.appendChild(box);
    }
    const activeNow = running ? currentFestId : null;
    box.innerHTML = Object.entries(FESTIVALS).map(([id, f]) =>
      `<div style="display:flex;align-items:center;gap:5px;padding:6px 8px;border-radius:14px;background:var(--surf-highest,rgba(128,128,128,.12));font-size:.76rem;font-weight:650;user-select:none;"><label style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer"><input type="checkbox" data-dev-fest="${id}" ${activeNow === id ? 'checked' : ''} style="width:15px;height:15px;accent-color:var(--pri);cursor:pointer;flex:none"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${f.label}</span></label><button type="button" data-dev-pop="${id}" style="border:0;border-radius:999px;padding:3px 7px;font-size:.68rem;font-weight:760;background:var(--pri-c);color:var(--on-pri-c);cursor:pointer;flex:none">Pop</button></div>`
    ).join('') + `<label style="grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:14px;background:var(--pri-c);color:var(--on-pri-c);font-size:.78rem;font-weight:740;cursor:pointer;user-select:none;"><span>Test UPI QR Code Mode</span><input type="checkbox" data-dev-qr="1" ${window.__getDevForceQr && window.__getDevForceQr() ? 'checked' : ''} style="width:16px;height:16px;accent-color:var(--pri);cursor:pointer;flex:none"></label>`;
    box.onclick = (e) => {
      const pb = e.target.closest("button[data-dev-pop]");
      if (!pb) return;
      const dlg = document.getElementById("settings-dlg"); if (dlg && dlg.open) dlg.close();
      if (typeof window.__showFestivalPopup === "function") window.__showFestivalPopup(pb.dataset.devPop);
    };
    box.onchange = (e) => {
      const qcb = e.target.closest('input[data-dev-qr]');
      if (qcb) { vibe(7); if (typeof window.__setDevForceQr === 'function') window.__setDevForceQr(qcb.checked); return; }
      const cb = e.target.closest('input[data-dev-fest]'); if (!cb) return;
      const fid = cb.dataset.devFest, mainCb = document.getElementById('festive-toggle-cb'), sub = document.getElementById('festive-sub-lbl');
      vibe(7);
      if (cb.checked) {
        box.querySelectorAll('input[data-dev-fest]').forEach(x => { if (x !== cb) x.checked = false; });
        if (mainCb) mainCb.checked = true; if (sub) sub.textContent = `(${FESTIVALS[fid].label})`;
        startFestival(fid);
      } else {
        if (sub) sub.textContent = '(Off)'; stopFestival();
      }
    };
    if (typeof window.__mountDevRegionalList === 'function') window.__mountDevRegionalList();
  }

  function bindSecretAvatarTap() {
    const avatar = document.getElementById('header-avatar-img'), link = avatar ? avatar.closest('.brand-link') : null;
    if (!avatar || !link) return;
    let taps = 0, tm = 0;
    link.addEventListener('click', (e) => {
      if (e.target !== avatar && !e.target.closest('#header-avatar-img')) return;
      taps++; clearTimeout(tm); tm = setTimeout(() => { taps = 0; }, 750);
      if (taps >= 2) e.preventDefault();
      if (taps >= 5) {
        taps = 0; clearTimeout(tm);
        if (!devMode) { devMode = true; vibe([12, 24, 18]); showDevToast('Developer Mode ON'); injectToggle(); renderDevFestivalList(); if (typeof window.__loadAllFestivalLibs === 'function') window.__loadAllFestivalLibs(false); }
        else { vibe(8); showDevToast('Developer Mode Already ON'); }
      }
    });
  }

  function injectToggle(customLabel) {
    const dlgInner = document.querySelector('#settings-dlg .dlg-inner');
    if (!dlgInner) return;
    const activeLabel = customLabel || (currentFestId && FESTIVALS[currentFestId] ? FESTIVALS[currentFestId].label : '') || (window.__festCoord && window.__festCoord.label) || '';
    const existing = document.getElementById('festive-toggle-row');
    if (!devMode && !activeLabel) {
      if (existing) existing.remove();
      return;
    }
    const festText = activeLabel || 'Dev Mode';
    if (existing) {
      const sub = document.getElementById('festive-sub-lbl');
      if (sub) sub.textContent = `(${festText})`;
      return;
    }
    const row = document.createElement('div'); row.id = 'festive-toggle-row'; row.className = 'ctl-row';
    row.innerHTML = `<label class="ctl-label" style="cursor:pointer;margin:0"><span>Festive Effects <small id="festive-sub-lbl" style="opacity:.7">(${festText})</small></span><input type="checkbox" id="festive-toggle-cb" ${isEnabled() ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--pri);cursor:pointer"></label>`;
    dlgInner.appendChild(row);
    row.querySelector('#festive-toggle-cb').addEventListener('change', (e) => {
      const on = e.target.checked;
      try { localStorage.setItem(PREF_KEY, on ? '1' : '0'); } catch {}
      if (on) {
        if (currentFestId || autoFestId) startFestival(currentFestId || autoFestId);
        else if (typeof window.__resumeRegionalFestival === 'function') window.__resumeRegionalFestival();
        else if (devMode) startFestival('christmas');
      } else {
        stopFestival();
        if (typeof window.__stopRegionalFestival === 'function') window.__stopRegionalFestival();
      }
      if (devMode) renderDevFestivalList();
    });
  }
  window.__ensureFestToggle = injectToggle;

  // --- 6. Material You Spring Confetti Burst (Custom 60/120fps Canvas Engine) ---
  let confCv = null, confCtx = null, confList = [], confRaf = 0, confLast = 0;

  function stepConfetti(now) {
    if (!confCv || !confList.length) {
      confRaf = 0;
      if (confCv) { confCv.remove(); confCv = null; confCtx = null; }
      return;
    }
    const dt = clamp((now - confLast) / 1000, 0.002, 0.032);
    confLast = now;
    const cw = window.innerWidth, ch = window.innerHeight;
    confCtx.clearRect(0, 0, cw, ch);

    for (let i = confList.length - 1; i >= 0; i--) {
      const p = confList[i];
      p.age += dt;
      if (p.age >= p.life || p.y > ch + 40) { confList.splice(i, 1); continue; }

      const drag = Math.exp(-2.15 * dt);
      p.vx *= drag;
      p.vy = p.vy * drag + 520 * dt;
      p.x += (p.vx + Math.sin(p.age * p.swayF + p.phase) * p.swayA) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.tilt += p.vtilt * dt;

      p.vsc += ((1 - p.sc) * 240 - p.vsc * 14) * dt;
      p.sc += p.vsc * dt;

      const u = p.age / p.life;
      const alpha = u < 0.62 ? 0.96 : Math.max(0, 0.96 * (1 - (u - 0.62) / 0.38));
      const r = p.size * Math.max(0.1, p.sc);

      confCtx.save();
      confCtx.globalAlpha = alpha;
      confCtx.translate(p.x, p.y);
      confCtx.rotate(p.rot);
      confCtx.scale(1, Math.max(0.22, Math.abs(Math.cos(p.tilt))));
      confCtx.fillStyle = p.color;

      if (p.shape === 'pill') {
        const pw = r * 1.15, ph = r * 0.48;
        confCtx.beginPath();
        confCtx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5);
        confCtx.fill();
      } else if (p.shape === 'squircle') {
        confCtx.beginPath();
        confCtx.roundRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9, r * 0.28);
        confCtx.fill();
      } else if (p.shape === 'star') {
        confCtx.beginPath();
        for (let k = 0; k < 10; k++) {
          const a = (k * Math.PI) / 5 - Math.PI / 2, rad = k % 2 === 0 ? r * 0.55 : r * 0.24;
          if (k === 0) confCtx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else confCtx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        confCtx.closePath();
        confCtx.fill();
      } else {
        confCtx.beginPath();
        confCtx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        confCtx.fill();
      }
      confCtx.restore();
    }
    confRaf = requestAnimationFrame(stepConfetti);
  }

  function burstConfetti(x, y) {
    if (RM) return;
    if (!confCv) {
      confCv = document.createElement('canvas');
      confCv.id = 'm3-confetti-layer';
      confCv.setAttribute('aria-hidden', 'true');
      confCv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:195;pointer-events:none;';
      document.body.appendChild(confCv);
      confCtx = confCv.getContext('2d');
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = window.innerWidth, ch = window.innerHeight;
    if (confCv.width !== Math.round(cw * dpr) || confCv.height !== Math.round(ch * dpr)) {
      confCv.width = Math.round(cw * dpr);
      confCv.height = Math.round(ch * dpr);
      confCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const cs = getComputedStyle(document.documentElement);
    const pri = cs.getPropertyValue('--pri').trim() || '#78527c';
    const pric = cs.getPropertyValue('--pri-c').trim() || '#f5c5f7';
    const palette = [pri, pric, '#ffd54f', '#f48fb1', '#81d4fa', '#a5d6a7', '#ce93d8', '#ffab91'];
    const shapes = ['pill', 'pill', 'squircle', 'circle', 'star'];
    const count = cw < 760 ? 44 : 60;

    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + rand(-1.12, 1.12);
      const spd = rand(230, 560);
      confList.push({
        x: x + rand(-18, 18), y: y + rand(-6, 6),
        vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - rand(40, 120),
        swayA: rand(14, 38), swayF: rand(3.5, 7.0), phase: rand(0, Math.PI * 2),
        size: rand(7.5, 13.5), sc: 0.18, vsc: rand(5.5, 8.5),
        rot: rand(0, Math.PI * 2), vrot: rand(-8, 8),
        tilt: rand(0, Math.PI * 2), vtilt: rand(5, 11),
        age: 0, life: rand(1.25, 2.15),
        color: pick(palette), shape: pick(shapes)
      });
    }
    if (confList.length > 160) confList.splice(0, confList.length - 160);
    vibe([10, 22, 12]);
    if (!confRaf) { confLast = performance.now(); confRaf = requestAnimationFrame(stepConfetti); }
  }

  function bindUpiConfetti() {
    const btn = document.getElementById('upi-copy');
    if (!btn || btn._confBound) return;
    btn._confBound = true;
    btn.addEventListener('click', () => {
      const r = btn.getBoundingClientRect();
      burstConfetti(r.left + r.width * 0.5, r.top + r.height * 0.35);
    });
  }
  window.__burstConfetti = burstConfetti;

  const FEST_SCOPE = {
    newyear: 'global', valentines: 'global', earthday: 'global', birthday: 'global', halloween: 'global', christmas: 'global', wintersnow: 'global',
    'saraswati-puja': 'in', pohelaboishakh: 'in', durgapuja: 'in',
    sankranti: 'in', republicday: 'in', shivaratri: 'in', holi: 'in',
    independenceday: 'in', rakhi: 'in', janmashtami: 'in', ganesh: 'in', diwali: 'in',
    'eid-fitr': 'islamic', 'eid-adha': 'islamic'
  };
  const ISLAMIC_COUNTRIES = new Set([
    'IN','ID','PK','BD','MY','BN','MV','AF','SG',
    'SA','AE','QA','KW','BH','OM','YE','IQ','IR','JO','LB','SY','PS','TR',
    'EG','MA','DZ','TN','LY','SD','SO','DJ','MR','KM',
    'NG','SN','ML','NE','TD','GM','GN','SL','BF','ET','TZ',
    'UZ','KZ','AZ','TJ','KG','TM','BA','AL','XK'
  ]);
  async function allowFestivalByRegion(id) {
    const scope = FEST_SCOPE[id];
    if (!scope || scope === 'global') return true;
    try {
      let geo = null;
      try { const raw = sessionStorage.getItem('anis-fest-geo'); if (raw) geo = JSON.parse(raw); } catch (_) {}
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
      if (!c) return true;
      if (scope === 'in') return c === 'IN';
      if (scope === 'islamic') return ISLAMIC_COUNTRIES.has(c);
      return true;
    } catch (_) {
      return true;
    }
  }
  const deferStart = () => {
    if (!currentFestId || !isEnabled()) return;
    const launch = () => {
      if (!isEnabled()) return;
      if ('requestIdleCallback' in window) requestIdleCallback(() => startFestival(currentFestId), { timeout: 1400 });
      else setTimeout(() => startFestival(currentFestId), 380);
    };
    const qFest = new URLSearchParams(location.search).get('fest');
    if (qFest) { launch(); return; }
    allowFestivalByRegion(currentFestId).then((ok) => { if (ok) launch(); });
  };
  const init = () => {
    bindSecretAvatarTap(); bindUpiConfetti();
    if (window.__forceDevMode && !devMode) {
      window.__forceDevMode = false;
      devMode = true; vibe([12, 24, 18]); showDevToast('Developer Mode ON'); injectToggle(); renderDevFestivalList();
    }
    if (document.readyState === 'complete') deferStart();
    else window.addEventListener('load', deferStart, { once: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
