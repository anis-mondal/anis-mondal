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

  const svgToImg = (svg) => new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      try {
        const oc = document.createElement('canvas');
        oc.width = 64; oc.height = 64;
        oc.getContext('2d').drawImage(img, 0, 0, 64, 64);
        res(oc);
      } catch { res(img); }
    };
    img.onerror = () => res(null);
    img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  });

  const SVGS = {
    snowDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#eef5ff" stroke-width="2.1" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#fff"/></svg>',
    snowLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g stroke="#7da2d4" stroke-width="2.1" stroke-linecap="round" fill="none"><line x1="16" y1="3" x2="16" y2="29"/><line x1="4.7" y1="9.5" x2="27.3" y2="22.5"/><line x1="27.3" y1="9.5" x2="4.7" y2="22.5"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3M6.5 13.5l3.5-1.2-1-3.6M25.5 18.5l-3.5 1.2 1 3.6M25.5 13.5l-3.5-1.2 1-3.6M6.5 18.5l3.5 1.2-1 3.6"/></g><circle cx="16" cy="16" r="2.2" fill="#9dbce6"/></svg>',
    snowDotDark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#fff"/><stop offset="60%" stop-color="#e3f0ff" stop-opacity=".75"/><stop offset="100%" stop-color="#e3f0ff" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    snowDotLight: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><radialGradient id="g"><stop offset="0%" stop-color="#7fa4d8" stop-opacity=".9"/><stop offset="60%" stop-color="#9cbce6" stop-opacity=".55"/><stop offset="100%" stop-color="#9cbce6" stop-opacity="0"/></radialGradient></defs><circle cx="16" cy="16" r="13" fill="url(#g)"/></svg>',
    cake: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3c1.4 2 2.2 3.2 2.2 4.5a2.2 2.2 0 1 1-4.4 0C13.8 6.2 14.6 5 16 3z" fill="#ffca28"/><rect x="14.7" y="9" width="2.6" height="5" rx="1" fill="#f48fb1"/><rect x="6" y="14" width="20" height="13" rx="3.5" fill="#ce93d8"/><path d="M6 17.5c2.2 2 4.4 2 6.6 0s4.4-2 6.8 0 4.4 2 6.6 0V14H6v3.5z" fill="#fff3e0"/></svg>',
    balloon1: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 23c-.5 2.5 1.2 4.5 0 7" stroke="#b0bec5" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="13" rx="8.5" ry="10" fill="#f06292"/><ellipse cx="13" cy="9.5" rx="2.2" ry="3.6" fill="#fce4ec" opacity=".55"/></svg>',
    balloon2: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 23c.6 2.5-1.2 4.5 0 7" stroke="#b0bec5" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="16" cy="13" rx="8.5" ry="10" fill="#64b5f6"/><ellipse cx="13" cy="9.5" rx="2.2" ry="3.6" fill="#e3f2fd" opacity=".55"/></svg>',
    pumpkin: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#4a8c3f" d="M14.6 3h2.8c.3 2 .9 3.6 1.8 4.8l-2.4 1c-.9-1-1.6-2.6-2.2-5.8z"/><ellipse cx="16" cy="18.5" rx="11.5" ry="9.2" fill="#f57c00"/><ellipse cx="16" cy="18.5" rx="6.6" ry="9.2" fill="#ff9800"/><polygon points="10.8,14.8 14,17.2 9.6,17.8" fill="#2b1600"/><polygon points="21.2,14.8 18,17.2 22.4,17.8" fill="#2b1600"/><path d="M10.2 21.6c2 2.4 9.6 2.4 11.6 0-1 1-2.8 1.5-5.8 1.5s-4.8-.5-5.8-1.5z" fill="#2b1600"/></svg>',
    bat: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#3a2a47"><path d="M16 13.5c1.1 0 2-.8 2.4-1.8l1-2 .6 2.2c.6.2 1.2.5 1.7 1 2-2.6 4.9-4.6 8.3-4.6-1.9 1.7-2.7 3.7-2.5 5.9-1.7-.4-3 .2-3.9 1.5-1-.7-2.3-.6-3.3.3L16 19.8 11.7 16c-1-.9-2.3-1-3.3-.3-.9-1.3-2.2-1.9-3.9-1.5.2-2.2-.6-4.2-2.5-5.9 3.4 0 6.3 2 8.3 4.6.5-.5 1.1-.8 1.7-1l.6-2.2 1 2c.4 1 1.3 1.8 2.4 1.8z"/></svg>'
  };
  Object.assign(SVGS, {
    crescent: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffd54f"><path d="M19.2 4a12 12 0 1 0 8.8 20.4A9.6 9.6 0 0 1 19.2 4z"/></svg>',
    lantern: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="14.7" y="3" width="2.6" height="4" rx="1.2" fill="#ffd54f"/><path d="M12 7h8l2.8 5v8L20 25h-8l-2.8-5v-8L12 7z" fill="#26a69a" stroke="#ffd54f" stroke-width="1.8"/><circle cx="16" cy="16" r="3" fill="#fff59d"/></svg>',
    shiuli: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="9.2" r="4.6" fill="#fff"/><circle cx="22.5" cy="14" r="4.6" fill="#fff"/><circle cx="20" cy="21.6" r="4.6" fill="#fff"/><circle cx="12" cy="21.6" r="4.6" fill="#fff"/><circle cx="9.5" cy="14" r="4.6" fill="#fff"/><circle cx="16" cy="16" r="3.4" fill="#ff7043"/></svg>',
    marigold: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="9" r="5" fill="#ffb300"/><circle cx="22.5" cy="13.5" r="5" fill="#ffa000"/><circle cx="20" cy="21.5" r="5" fill="#ffb300"/><circle cx="12" cy="21.5" r="5" fill="#ffa000"/><circle cx="9.5" cy="13.5" r="5" fill="#ffb300"/><circle cx="16" cy="16" r="4.5" fill="#ff6f00"/></svg>',
    diya: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 4c2.6 4 4.2 6.4 4.2 9a4.2 4.2 0 1 1-8.4 0c0-2.6 1.6-5 4.2-9z" fill="#ffca28"/><path d="M5.5 17.5h21c0 5.8-4.7 9.5-10.5 9.5S5.5 23.3 5.5 17.5z" fill="#c6692b"/><ellipse cx="16" cy="17.5" rx="10.5" ry="2.2" fill="#ffb74d"/></svg>',
    heart: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#f48fb1"><path d="M16 28s-10-6.3-12.8-12C1.2 11.7 3.7 6.7 9 6.7c2.8 0 5 1.5 7 3.9 2-2.4 4.2-3.9 7-3.9 5.3 0 7.8 5 5.8 9.3-2.8 5.7-12.8 12-12.8 12z"/></svg>',
    star: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="#ffd54f"><path d="M16 3l3.6 8.4L28.5 13l-6.8 6 2 9-7.7-4.6L8.3 28l2-9-6.8-6 8.9-1.6z"/></svg>',
    kite: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,3 27,14 16,25 5,14" fill="#ff7043"/><polygon points="16,3 27,14 16,14" fill="#ffca28"/><polygon points="16,25 5,14 16,14" fill="#29b6f6"/><path d="M16 25c2 2-2 3.5 1 5.5" stroke="#ffd54f" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    feather: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M16 3c6.5 2 9.5 8 7.5 15-1.5 5-5 8-7.5 10-2.5-2-6-5-7.5-10C6.5 11 9.5 5 16 3z" fill="#26a69a"/><ellipse cx="16" cy="13.5" rx="4.2" ry="5.5" fill="#1e88e5"/><ellipse cx="16" cy="13.5" rx="2.2" ry="3.2" fill="#ffd54f"/><circle cx="16" cy="14" r="1.4" fill="#1a237e"/></svg>',
    rakhi: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><line x1="2" y1="16" x2="30" y2="16" stroke="#ff7043" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="7.5" fill="#ffca28"/><circle cx="16" cy="16" r="4.5" fill="#e91e63"/><circle cx="16" cy="16" r="2" fill="#fff59d"/></svg>',
    leaf: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M26 6C15 6 7 12 6 24c12-1 20-8 20-18z" fill="#66bb6a"/><path d="M7 25L21 11" stroke="#c8e6c9" stroke-width="1.8" stroke-linecap="round"/></svg>',
    earth: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="#42a5f5"/><path d="M10 10c3-1 5 1 6 3s-1 4 1 6 4 2 5 4c-4 3-11 2-14-3-2-3-1-8 2-10z" fill="#66bb6a"/></svg>',
    bel: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><ellipse cx="16" cy="10" rx="4.2" ry="6.2" fill="#66bb6a"/><ellipse cx="10.2" cy="18" rx="5.5" ry="4" transform="rotate(-25 10.2 18)" fill="#4caf50"/><ellipse cx="21.8" cy="18" rx="5.5" ry="4" transform="rotate(25 21.8 18)" fill="#4caf50"/><line x1="16" y1="20" x2="16" y2="28" stroke="#81c784" stroke-width="2" stroke-linecap="round"/></svg>'
  });

  const FESTIVALS = {
    birthday:        { label: 'My Birthday (15 Jul)', count: 32, dir: -1, speed: [10, 22], sway: [10, 22], size: [14, 26], spin: [-0.2, 0.2], opacity: [0.46, 0.90], sprites: () => ['cake', 'balloon1', 'balloon2', 'star'] },
    christmas:       { label: 'Christmas Snow', count: 38, dir: 1, speed: [11, 23], sway: [8, 18], size: [9, 20], spin: [-0.24, 0.24], opacity: [0.34, 0.84], sprites: (d) => d ? ['snowDark', 'snowDotDark', 'snowDotDark'] : ['snowLight', 'snowDotLight', 'snowDotLight'] },
    wintersnow:      { label: 'Winter Snow', count: 30, dir: 1, speed: [10, 21], sway: [8, 18], size: [8, 18], spin: [-0.22, 0.22], opacity: [0.30, 0.78], sprites: (d) => d ? ['snowDark', 'snowDotDark', 'snowDotDark'] : ['snowLight', 'snowDotLight', 'snowDotLight'] },
    newyear:         { label: 'New Year Sparkles', count: 30, dir: 1, speed: [12, 24], sway: [10, 22], size: [6, 13], spin: [-0.35, 0.35], opacity: [0.42, 0.86], colors: ['#ffd54f', '#f48fb1', '#90caf9', '#a5d6a7', '#ce93d8'], shapes: ['circle', 'star'] },
    sankranti:       { label: 'Makar Sankranti', count: 22, dir: -1, speed: [9, 19], sway: [14, 26], size: [15, 25], spin: [-0.15, 0.15], opacity: [0.45, 0.86], sprites: () => ['kite'] },
    republicday:     { label: 'Republic Day', count: 26, dir: 1, speed: [11, 22], sway: [10, 20], size: [7, 13], spin: [-0.26, 0.26], opacity: [0.42, 0.84], colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle'] },
    'saraswati-puja':{ label: 'Saraswati Puja', count: 24, dir: 1, speed: [10, 20], sway: [10, 22], size: [12, 22], spin: [-0.25, 0.25], opacity: [0.44, 0.86], sprites: () => ['marigold', 'star'] },
    valentines:      { label: "Valentine's Hearts", count: 24, dir: -1, speed: [9, 20], sway: [9, 19], size: [11, 20], spin: [-0.18, 0.18], opacity: [0.36, 0.78], sprites: () => ['heart'] },
    shivaratri:      { label: 'Maha Shivaratri', count: 22, dir: 0, speed: [7, 15], sway: [9, 18], size: [12, 22], spin: [-0.15, 0.15], opacity: [0.40, 0.82], sprites: () => ['crescent', 'bel', 'star'] },
    holi:            { label: 'Holi Colors', count: 28, dir: 0, speed: [8, 18], sway: [12, 22], size: [10, 21], spin: [-0.14, 0.14], opacity: [0.30, 0.64], colors: ['#f48fb1', '#81d4fa', '#fff176', '#a5d6a7', '#ce93d8', '#ffab91'], shapes: ['circle'] },
    ramadan:         { label: 'Ramadan Kareem', count: 22, dir: 0, speed: [7, 15], sway: [8, 18], size: [12, 21], spin: [-0.14, 0.14], opacity: [0.38, 0.80], sprites: () => ['crescent', 'star', 'lantern'] },
    'eid-fitr':      { label: 'Eid-ul-Fitr', count: 24, dir: -1, speed: [8, 18], sway: [9, 19], size: [13, 23], spin: [-0.16, 0.16], opacity: [0.42, 0.84], sprites: () => ['crescent', 'lantern', 'star'] },
    pohelaboishakh:  { label: 'Pohela Boishakh', count: 24, dir: 1, speed: [10, 20], sway: [10, 20], size: [12, 21], spin: [-0.26, 0.26], opacity: [0.42, 0.84], sprites: () => ['shiuli', 'marigold'] },
    earthday:        { label: 'Earth Day', count: 22, dir: 0, speed: [8, 17], sway: [10, 20], size: [13, 23], spin: [-0.16, 0.16], opacity: [0.42, 0.82], sprites: () => ['earth', 'leaf'] },
    'eid-adha':      { label: 'Eid-ul-Adha', count: 22, dir: 0, speed: [8, 16], sway: [9, 18], size: [12, 21], spin: [-0.15, 0.15], opacity: [0.40, 0.82], sprites: () => ['crescent', 'star'] },
    independenceday: { label: 'Independence Day', count: 26, dir: 1, speed: [11, 22], sway: [10, 20], size: [7, 13], spin: [-0.26, 0.26], opacity: [0.42, 0.84], colors: ['#ff9933', '#ffffff', '#138808'], shapes: ['pill', 'circle'] },
    rakhi:           { label: 'Raksha Bandhan', count: 22, dir: 1, speed: [9, 19], sway: [10, 20], size: [13, 23], spin: [-0.2, 0.2], opacity: [0.44, 0.85], sprites: () => ['rakhi', 'marigold'] },
    janmashtami:     { label: 'Janmashtami', count: 22, dir: 1, speed: [9, 18], sway: [12, 24], size: [14, 24], spin: [-0.2, 0.2], opacity: [0.44, 0.86], sprites: () => ['feather', 'star'] },
    ganesh:          { label: 'Ganesh Chaturthi', count: 24, dir: 1, speed: [10, 19], sway: [10, 20], size: [12, 22], spin: [-0.22, 0.22], opacity: [0.44, 0.85], sprites: () => ['marigold', 'diya'] },
    durgapuja:       { label: 'Durga Puja', count: 24, dir: 1, speed: [10, 20], sway: [12, 22], size: [13, 21], spin: [-0.25, 0.25], opacity: [0.42, 0.84], sprites: () => ['shiuli'] },
    halloween:       { label: 'Halloween Night', count: 20, dir: 0, speed: [9, 19], sway: [12, 24], size: [16, 27], spin: [-0.2, 0.2], opacity: [0.46, 0.86], sprites: () => ['pumpkin', 'bat', 'bat'] },
    diwali:          { label: 'Diwali Lights', count: 22, dir: -1, speed: [8, 16], sway: [9, 18], size: [13, 23], spin: [-0.12, 0.12], opacity: [0.42, 0.86], sprites: () => ['diya', 'star'] }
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
    await Promise.all([...new Set(names)].map(async (n) => {
      if (!spriteCache[n] && SVGS[n]) spriteCache[n] = await svgToImg(SVGS[n]);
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
      rot: rand(0, Math.PI * 2), baseSpin: rand(cfg.spin[0], cfg.spin[1]),
      ox: 0, oy: 0, vox: isBurst ? rand(-150, 150) : 0, voy: isBurst ? rand(-150, 150) : 0,
      sc: isBurst ? 0.14 : 1, vsc: isBurst ? 6.0 : 0, vrot: isBurst ? rand(-4.5, 4.5) : 0,
      hitCd: 0, life: isBurst ? rand(4.5, 7.0) : -1,
      sprite: sNames ? pick(sNames) : null, color: cfg.colors ? pick(cfg.colors) : '#ffffff',
      shape: cfg.shapes ? pick(cfg.shapes) : 'circle'
    };
  }
  function drawParticle(p) {
    const px = p.x + p.ox, py = p.y + p.oy, r = p.size * Math.max(0.05, p.sc);
    if (px < -r * 2 || px > W + r * 2 || py < -r * 2 || py > H + r * 2) return;
    let alpha = p.op;
    if (p.life >= 0 && p.life < 1.2) alpha *= Math.max(0, p.life / 1.2);
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(px, py); ctx.rotate(p.rot);
    const img = p.sprite ? spriteCache[p.sprite] : null;
    if (img) ctx.drawImage(img, -r * 0.5, -r * 0.5, r, r);
    else if (p.shape === 'pill') {
      ctx.fillStyle = p.color; const pw = r * 0.9, ph = r * 0.42;
      ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5); ctx.fill();
    } else if (p.shape === 'star') {
      ctx.fillStyle = p.color; ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2, rad = i % 2 === 0 ? r * 0.52 : r * 0.24;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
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
    stopLoopOnly(); particles = [];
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
