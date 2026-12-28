(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CACHE_PREFIX = 'anis-fest-pop:';
  const AUTO_MS = 9500;

  const ICONS = {
    cake: '<svg viewBox="0 0 24 24"><path d="M12 2.2c1.2 1.7 1.9 2.8 1.9 3.9a1.9 1.9 0 1 1-3.8 0c0-1.1.7-2.2 1.9-3.9ZM11 8.8h2a1 1 0 0 1 1 1V11h3.5A2.5 2.5 0 0 1 20 13.5v6A2.5 2.5 0 0 1 17.5 22h-11A2.5 2.5 0 0 1 4 19.5v-6A2.5 2.5 0 0 1 6.5 11H10V9.8a1 1 0 0 1 1-1Zm-5 6.4v1.1c1.3.9 2.6.9 4 0s2.7-.9 4 0 2.7.9 4 0v-1.1c-1.3.9-2.7.9-4 0s-2.7-.9-4 0-2.7.9-4 0Z"/></svg>',
    snow: '<svg viewBox="0 0 24 24"><path d="M12 2a1.1 1.1 0 0 1 1.1 1.1v2.6l1.7-1.7a1.1 1.1 0 1 1 1.56 1.56L13.1 8.8v2.1h2.1l3.24-3.26A1.1 1.1 0 1 1 20 9.2l-1.7 1.7h2.6a1.1 1.1 0 1 1 0 2.2h-2.6l1.7 1.7a1.1 1.1 0 1 1-1.56 1.56L15.2 13.1h-2.1v2.1l3.26 3.24a1.1 1.1 0 1 1-1.56 1.56l-1.7-1.7v2.6a1.1 1.1 0 1 1-2.2 0v-2.6l-1.7 1.7a1.1 1.1 0 1 1-1.56-1.56l3.26-3.24v-2.1H8.8l-3.24 3.26A1.1 1.1 0 1 1 4 14.8l1.7-1.7H3.1a1.1 1.1 0 1 1 0-2.2h2.6L4 9.2a1.1 1.1 0 0 1 1.56-1.56L8.8 10.9h2.1V8.8L7.64 5.56A1.1 1.1 0 0 1 9.2 4l1.7 1.7V3.1A1.1 1.1 0 0 1 12 2Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24"><path d="M12 2.3c.5 0 .95.32 1.1.8l1.62 5.18 5.18 1.62a1.15 1.15 0 0 1 0 2.2l-5.18 1.62-1.62 5.18a1.15 1.15 0 0 1-2.2 0l-1.62-5.18-5.18-1.62a1.15 1.15 0 0 1 0-2.2l5.18-1.62 1.62-5.18c.15-.48.6-.8 1.1-.8ZM19 3a.9.9 0 0 1 .9.9v1.1H21a.9.9 0 1 1 0 1.8h-1.1V8a.9.9 0 1 1-1.8 0V6.8H17a.9.9 0 1 1 0-1.8h1.1V3.9A.9.9 0 0 1 19 3Z"/></svg>',
    kite: '<svg viewBox="0 0 24 24"><path d="M11.2 2.5a1.2 1.2 0 0 1 1.6 0l7 6.8a1.2 1.2 0 0 1 0 1.7l-7 8a1.2 1.2 0 0 1-1.8 0l-7-8a1.2 1.2 0 0 1 0-1.7l7.2-6.8Zm.8 17.3c1.6 1.2-1.4 2.4.7 3.4a.9.9 0 1 1-.8 1.6c-2.6-1.3.4-2.8-1-4l1.1-1Z"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M6 3a1.2 1.2 0 0 1 1.2 1.2v1.2h10.3c1.1 0 1.8 1.1 1.3 2.1l-1.2 2.4 1.2 2.4c.5 1-.2 2.1-1.3 2.1H7.2v5.4a1.2 1.2 0 1 1-2.4 0V4.2A1.2 1.2 0 0 1 6 3Z"/></svg>',
    flower: '<svg viewBox="0 0 24 24"><path d="M12 2.5a3.4 3.4 0 0 1 3.1 4.8 3.4 3.4 0 0 1 4.6 4.7 3.4 3.4 0 0 1-2.7 5.9 3.4 3.4 0 0 1-5 1.8 3.4 3.4 0 0 1-5-1.8 3.4 3.4 0 0 1-2.7-5.9 3.4 3.4 0 0 1 4.6-4.7A3.4 3.4 0 0 1 12 2.5Zm0 6.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20.6c-.4 0-.8-.14-1.15-.4C6.1 16.6 3 13.5 3 9.4A5.1 5.1 0 0 1 8.1 4.3c1.6 0 3 .78 3.9 2 .9-1.22 2.3-2 3.9-2A5.1 5.1 0 0 1 21 9.4c0 4.1-3.1 7.2-7.85 10.8-.35.26-.75.4-1.15.4Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M12.3 3.1c.85-.08 1.4.85.94 1.58a6.7 6.7 0 0 0 6.8 10.1c.86-.16 1.56.66 1.26 1.48A9.2 9.2 0 1 1 12.3 3.1Zm5.9 2.2a.8.8 0 0 1 .76.55l.44 1.35 1.35.44a.8.8 0 0 1 0 1.52l-1.35.44-.44 1.35a.8.8 0 0 1-1.52 0l-.44-1.35-1.35-.44a.8.8 0 0 1 0-1.52l1.35-.44.44-1.35a.8.8 0 0 1 .76-.55Z"/></svg>',
    palette: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.5A9.5 9.5 0 0 0 2.5 12c0 5.25 4.25 9.5 9.5 9.5 1.65 0 2.75-1.1 2.75-2.5 0-.62-.22-1.18-.62-1.62-.38-.42-.6-.92-.6-1.48a1.9 1.9 0 0 1 1.9-1.9h2.27A3.8 3.8 0 0 0 21.5 10.2C21.5 5.9 17.25 2.5 12 2.5ZM7.4 11.4a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm3-3.6a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm4.4.3a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Zm2.8 3.5a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8Z"/></svg>',
    earth: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.2a9.8 9.8 0 1 0 0 19.6 9.8 9.8 0 0 0 0-19.6ZM7.2 7.4c1.8-.6 3.5.4 4.2 1.8.6 1.2-.2 2.4.8 3.5 1.1 1.1 2.9 1 3.9 2.3-1.4 2.8-5.1 4.1-8 2.6-2.8-1.4-3.9-4.9-2.5-7.8.4-.9 1-1.8 1.6-2.4Z"/></svg>',
    rakhi: '<svg viewBox="0 0 24 24"><path d="M2.5 10.9h3.9a5.8 5.8 0 0 1 11.2 0h3.9a1.1 1.1 0 1 1 0 2.2h-3.9a5.8 5.8 0 0 1-11.2 0H2.5a1.1 1.1 0 1 1 0-2.2Zm9.5-1.5a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z"/></svg>',
    feather: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2.4c4.9 1.6 7.3 6.2 5.8 11.6-1.1 3.8-3.6 6.2-5.8 7.6-2.2-1.4-4.7-3.8-5.8-7.6C4.7 8.6 7.1 4 12 2.4Zm0 4.6c-1.8 0-3 1.7-3 3.7s1.2 3.7 3 3.7 3-1.7 3-3.7S13.8 7 12 7Zm0 2.2a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/></svg>',
    diya: '<svg viewBox="0 0 24 24"><path d="M12 2.4c2.1 3.1 3.4 5 3.4 7a3.4 3.4 0 1 1-6.8 0c0-2 1.3-3.9 3.4-7ZM3.6 13.8h16.8c.7 0 1.2.6 1.1 1.3-.7 3.8-4.5 6.4-9.5 6.4s-8.8-2.6-9.5-6.4c-.1-.7.4-1.3 1.1-1.3Z"/></svg>',
    pumpkin: '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M11 2.4h1.9c.2 1.3.7 2.4 1.3 3.2 3.8.5 6.8 3.6 6.8 7.5 0 4.4-3.9 7.9-9 7.9s-9-3.5-9-7.9c0-3.8 2.9-6.9 6.6-7.5.6-.8 1.1-1.9 1.4-3.2ZM8.8 10.6 7.2 13h3.2l-1.6-2.4Zm6.4 0L13.6 13h3.2l-1.6-2.4Zm-6.8 4.9c1.2 1.8 6 1.8 7.2 0-.9.5-2.1.8-3.6.8s-2.7-.3-3.6-.8Z"/></svg>'
  };
  const GREETINGS = {
    birthday:         { icon: 'cake',    tag: 'Special Day',     title: 'Happy Birthday, Anis!', sub: 'Wishing an amazing year ahead filled with bold ideas, smooth animations, creative code, and unforgettable memories.', pal: ['#fff6fb','#fce8f5','#b02c78','#ffd4ec','#3b122b','#1c1218','#2a1a24','#ff9ed2','#612147','#ffe8f4'] },
    christmas:        { icon: 'snow',    tag: 'Winter Holiday',  title: 'Merry Christmas!', sub: 'May this winter season wrap your days in quiet warmth, cheerful moments, and peaceful festive magic.', pal: ['#f4f9ff','#e6f1fe','#1f60a8','#cde4ff','#102945','#101720','#192433','#96c8ff','#22466e','#e8f3ff'] },
    newyear:          { icon: 'spark',   tag: 'Fresh Beginning', title: 'Happy New Year!', sub: 'Here is to a bright new chapter packed with curiosity, meaningful projects, good health, and joyful milestones.', pal: ['#fffaf0','#fdf2d8','#9c6600','#ffe49e','#382500','#1b170e','#282214','#ffd66b','#57410f','#fff5d6'] },
    sankranti:        { icon: 'kite',    tag: 'Harvest Joy',     title: 'Happy Makar Sankranti!', sub: 'May your ambitions soar as high as colorful kites in clear winter skies, bringing sweetness and sunshine.', pal: ['#fff7f2','#fdebe0','#c24c16','#ffd8c2','#3d1908','#1d1410','#2b1d17','#ffab82','#612a12','#ffece2'] },
    republicday:      { icon: 'flag',    tag: '26 January',      title: 'Happy Republic Day!', sub: 'Celebrating the spirit, diversity, and timeless pride of India with gratitude and hope for tomorrow.', pal: ['#f4faf5','#e6f4e8','#1f7339','#c5f0cf','#0e2e18','#101a13','#19281e','#8be0a4','#1f4d2c','#e6faeb'] },
    'saraswati-puja': { icon: 'flower',  tag: 'Basant Panchami', title: 'Shubho Saraswati Puja!', sub: 'May art, wisdom, music, and endless curiosity always illuminate your path with spring warmth.', pal: ['#fffbee','#fcf3d2','#9e6e00','#ffe694','#3a2900','#1c180e','#2a2313','#ffda66','#59430c','#fff6d6'] },
    valentines:       { icon: 'heart',   tag: '14 February',     title: "Happy Valentine's Day!", sub: 'Sending warmth, appreciation, and gentle joy to everyone who makes life brighter every single day.', pal: ['#fff5f7','#fde6ec','#b83254','#ffd1dc','#3d111d','#1d1215','#2c1a1f','#ff9eb5','#632032','#ffe8ee'] },
    shivaratri:       { icon: 'moon',    tag: 'Sacred Night',    title: 'Happy Maha Shivaratri!', sub: 'Wishing you inner calm, quiet strength, clarity of mind, and positive energy in everything you build.', pal: ['#f6f4ff','#ebe7fe','#5140b0','#dbd4ff','#1d1545','#14121f','#201d30','#bfb3ff','#362b6e','#eeebff'] },
    holi:             { icon: 'palette', tag: 'Festival of Colors', title: 'Happy Holi!', sub: 'May your days splash with vibrant hues, laughter, playful energy, and sweet festive celebrations.', pal: ['#fdf5ff','#f6e6fc','#9332b8','#f0ccff','#321040','#1a111f','#281a2f','#e49eff','#542069','#f9e8ff'] },
    'eid-fitr':       { icon: 'moon',    tag: 'Shawwal Mubarak', title: 'Eid Mubarak!', sub: 'Wishing you peaceful hearts, joyful gatherings, sweet treats, and countless blessings this Eid-ul-Fitr.', pal: ['#f2fbf8','#e1f5ee','#0f7662','#b8f2e4','#093028','#0f1b18','#172a25','#7be3cc','#154d41','#e3fbf5'] },
    pohelaboishakh:   { icon: 'flower',  tag: 'Bangla New Year', title: 'Shubho Noboborsho!', sub: 'Wishing you a fresh Bengali New Year brimming with culture, melodies, happiness, and new beginnings.', pal: ['#fff6f4','#fce8e4','#b53828','#ffd5ce','#3d140e','#1d1311','#2c1c19','#ffa496','#612219','#ffebe8'] },
    earthday:         { icon: 'earth',   tag: '22 April',        title: 'Happy Earth Day!', sub: 'Celebrating the quiet beauty of nature and remembering to care for the wonderful planet we call home.', pal: ['#f3faf5','#e4f4e8','#247342','#c2f0d1','#0e2f1a','#101a14','#19291f','#88dfa6','#1e4d30','#e6faed'] },
    'eid-adha':       { icon: 'moon',    tag: 'Blessed Eid',     title: 'Eid-ul-Adha Mubarak!', sub: 'May this blessed occasion bring harmony, gratitude, kindness, and warm moments with loved ones.', pal: ['#f4faf8','#e4f3ee','#166e66','#bcebe5','#0b2e2b','#101a19','#182827','#82ded6','#1a4b46','#e6faf8'] },
    independenceday:  { icon: 'flag',    tag: '15 August',       title: 'Happy Independence Day!', sub: 'Honoring the spirit of freedom, unity, and progress as we build a brighter future together.', pal: ['#fff8f2','#fcede0','#b85414','#ffd8bd','#3b1b06','#1c1510','#2a1f17','#ffb37e','#5e2d0e','#ffefe3'] },
    rakhi:            { icon: 'rakhi',   tag: 'Bond of Care',    title: 'Happy Raksha Bandhan!', sub: 'Celebrating cherished bonds of trust, laughter, protection, and lifelong memories with family.', pal: ['#fff5f9','#fce6f0','#ad2d67','#ffd1e5','#3b1024','#1d1217','#2b1a22','#ff9ec9','#5e1e3b','#ffe8f2'] },
    janmashtami:      { icon: 'feather', tag: 'Festive Cheer',   title: 'Happy Janmashtami!', sub: 'May melody, wisdom, playful joy, and serene positivity fill your home and heart today.', pal: ['#f2f8ff','#e3f0fe','#1b61a3','#c7e3ff','#0d2945','#101720','#182433','#8ec5ff','#1d466e','#e6f2ff'] },
    ganesh:           { icon: 'diya',    tag: 'New Beginnings',  title: 'Happy Ganesh Chaturthi!', sub: 'Wishing you smooth beginnings, creative breakthroughs, and abundant good fortune ahead.', pal: ['#fff8f1','#fcecdf','#bd5215','#ffd8bd','#3d1b06','#1c140f','#2b1e16','#ffb080','#5e2b0d','#ffede0'] },
    durgapuja:        { icon: 'flower',  tag: 'Sharod Utsav',    title: 'Shubho Sharodiya!', sub: 'May the scent of shiuli, dhak beats, and autumn skies fill your days with festive joy and warmth.', pal: ['#fff6f2','#fceae2','#bd3c20','#ffd6c7','#3d140b','#1d1310','#2c1d18','#ffa58f','#612315','#ffece6'] },
    halloween:        { icon: 'pumpkin', tag: '31 October',      title: 'Happy Halloween!', sub: 'Hope your spooky night is full of glowing pumpkins, playful chills, and plenty of sweet treats.', pal: ['#fff7f0','#fcecdf','#b84c0c','#ffd6b5','#3b1803','#1c130d','#2b1d14','#ffab70','#612908','#ffede0'] },
    diwali:           { icon: 'diya',    tag: 'Festival of Lights', title: 'Happy Diwali!', sub: 'May warm diyas, sparkling skies, and bright new hopes illuminate every corner of your journey.', pal: ['#fffaf0','#fdf1d4','#a86400','#ffe196','#3b2300','#1c160d','#2b2113','#ffd166','#5c3c0a','#fff4d6'] }
  };

  const MAIN_LUNAR = {
    'saraswati-puja': ['2026-01-23','2027-02-11','2028-01-31','2029-02-18','2030-02-07'],
    'shivaratri':     ['2026-02-15','2027-03-06','2028-02-23','2029-02-12','2030-03-02'],
    'holi':           ['2026-03-04','2027-03-22','2028-03-11','2029-03-01','2030-03-20'],
    'eid-fitr':       ['2026-03-20','2027-03-10','2028-02-27','2029-02-15','2030-02-05'],
    'eid-adha':       ['2026-05-27','2027-05-17','2028-05-05','2029-04-24','2030-04-14'],
    'rakhi':          ['2026-08-28','2027-08-17','2028-08-05','2029-08-24','2030-08-13'],
    'janmashtami':    ['2026-09-04','2027-08-25','2028-08-13','2029-09-01','2030-08-21'],
    'ganesh':         ['2026-09-14','2027-09-04','2028-08-23','2029-09-11','2030-09-01'],
    'durgapuja':      ['2026-10-20','2027-10-09','2028-09-27','2029-10-16','2030-10-05'],
    'diwali':         ['2026-11-08','2027-10-29','2028-10-17','2029-11-05','2030-10-26']
  };
  const FIXED_DAYS = {
    '01-01':'newyear','01-14':'sankranti','01-26':'republicday','02-14':'valentines',
    '04-14':'pohelaboishakh','04-22':'earthday','07-15':'birthday',
    '08-15':'independenceday','10-31':'halloween','12-25':'christmas'
  };
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const m = {};
    parts.forEach(p => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  function detectPopupFestival() {
    const q = new URLSearchParams(location.search).get('popup');
    const today = getTodayIST();
    if (q && GREETINGS[q]) return { id: q, date: today.iso, forced: true };
    if (FIXED_DAYS[today.mmdd]) return { id: FIXED_DAYS[today.mmdd], date: today.iso, forced: false };
    for (const [id, list] of Object.entries(MAIN_LUNAR)) {
      if (list.includes(today.iso)) return { id, date: today.iso, forced: false };
    }
    return null;
  }

  function applyPalette(card, pal) {
    const d = document.documentElement.getAttribute('data-theme') === 'dark';
    const o = d ? 5 : 0;
    card.style.setProperty('--fp-bg', pal[o]);
    card.style.setProperty('--fp-c', pal[o + 1]);
    card.style.setProperty('--fp-pri', pal[o + 2]);
    card.style.setProperty('--fp-pric', pal[o + 3]);
    card.style.setProperty('--fp-ink', pal[o + 4]);
    card.style.setProperty('--fp-mut', d ? 'color-mix(in srgb,var(--fp-ink) 74%,transparent)' : 'color-mix(in srgb,var(--fp-ink) 70%,transparent)');
  }

  function injectStyles() {
    if (document.getElementById('fest-pop-css')) return;
    const st = document.createElement('style');
    st.id = 'fest-pop-css';
    st.textContent =
      '.fp-bd{position:fixed;inset:0;z-index:180;background:rgba(10,7,15,.48);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px;opacity:0;will-change:opacity}' +
      '.fp-card{position:relative;width:min(92vw,390px);background:var(--fp-bg);color:var(--fp-ink);border-radius:36px;padding:28px 24px 22px;text-align:center;box-shadow:0 28px 70px rgba(0,0,0,.36);overflow:hidden;will-change:transform,opacity;user-select:none;-webkit-user-select:none;touch-action:manipulation}' +
      '.fp-aura{position:absolute;top:-54px;left:50%;width:210px;height:210px;margin-left:-105px;border-radius:50%;background:radial-gradient(circle,var(--fp-pric) 0%,transparent 72%);opacity:.65;pointer-events:none;z-index:0}' +
      '.fp-x{position:absolute;top:15px;right:15px;z-index:3;width:38px;height:38px;border:0;border-radius:50%;background:var(--fp-c);color:var(--fp-ink);display:grid;place-items:center;cursor:pointer;will-change:transform,border-radius}' +
      '.fp-x svg{width:18px;height:18px;fill:currentColor}' +
      '.fp-badge{position:relative;z-index:1;width:78px;height:78px;margin:0 auto 14px;display:grid;place-items:center;cursor:pointer;will-change:transform}' +
      '.fp-blob{position:absolute;inset:0;width:100%;height:100%;fill:var(--fp-pric);will-change:transform}' +
      '.fp-ic{position:relative;z-index:1;width:36px;height:36px;color:var(--fp-pri);display:grid;place-items:center}' +
      '.fp-ic svg{width:100%;height:100%;fill:currentColor}' +
      '.fp-tag{position:relative;z-index:1;display:inline-block;padding:4px 13px;border-radius:999px;background:var(--fp-c);color:var(--fp-pri);font-size:.76rem;font-weight:780;letter-spacing:.02em;margin-bottom:10px}' +
      '.fp-h{position:relative;z-index:1;margin:0 0 8px;font-size:1.58rem;font-weight:880;font-variation-settings:"wght" 850,"ROND" 100,"wdth" 102;letter-spacing:-.025em;line-height:1.15;color:var(--fp-ink)}' +
      '.fp-p{position:relative;z-index:1;margin:0 0 20px;font-size:.95rem;line-height:1.55;color:var(--fp-mut);font-variation-settings:"wght" 470,"ROND" 100}' +
      '.fp-foot{position:relative;z-index:1;display:flex;align-items:center;gap:12px;background:var(--fp-c);padding:8px 10px 8px 14px;border-radius:999px}' +
      '.fp-wave-wrap{flex:1;height:20px;display:flex;align-items:center;min-width:0}' +
      '.fp-wave-svg{width:100%;height:20px;overflow:visible;display:block}' +
      '.fp-pp{width:38px;height:38px;border:0;border-radius:50%;background:var(--fp-pri);color:var(--fp-bg);display:grid;place-items:center;cursor:pointer;flex:none;will-change:transform,border-radius}' +
      '.fp-pp svg{width:18px;height:18px;fill:currentColor}';
    document.head.appendChild(st);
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

  function showFestivalPopup(id, dateIso, forced = false) {
    const info = GREETINGS[id];
    if (!info) return;
    const key = `${CACHE_PREFIX}${id}:${dateIso}`;
    if (!forced) {
      try { if (localStorage.getItem(key) === '1') return; } catch {}
    }
    try { localStorage.setItem(key, '1'); } catch {}

    injectStyles();
    const old = document.getElementById('fp-bd');
    if (old) old.remove();

    const bd = document.createElement('div');
    bd.id = 'fp-bd';
    bd.className = 'fp-bd';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.innerHTML =
      `<div class="fp-card" id="fp-card">` +
        `<div class="fp-aura" aria-hidden="true"></div>` +
        `<button type="button" class="fp-x" id="fp-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19Z"/></svg></button>` +
        `<div class="fp-badge" id="fp-badge" title="Tap me!"><svg class="fp-blob" id="fp-blob" viewBox="-1 -1 2 2" aria-hidden="true"><path d="${BLOB_D}"/></svg><span class="fp-ic" aria-hidden="true">${ICONS[info.icon] || ICONS.spark}</span></div>` +
        `<span class="fp-tag">${info.tag}</span>` +
        `<h3 class="fp-h">${info.title}</h3>` +
        `<p class="fp-p">${info.sub}</p>` +
        `<div class="fp-foot">` +
          `<div class="fp-wave-wrap"><svg class="fp-wave-svg" id="fp-wave-svg" viewBox="0 0 220 20" shape-rendering="geometricPrecision"><line id="fp-track" x1="4" y1="10" x2="216" y2="10" stroke="var(--fp-pric)" stroke-width="4" stroke-linecap="round"/><path id="fp-wave" d="" fill="none" stroke="var(--fp-pri)" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>` +
          `<button type="button" class="fp-pp" id="fp-pp" aria-label="Pause timer">${PAUSE_ICO}</button>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(bd);

    const card = bd.querySelector('#fp-card');
    const closeBtn = bd.querySelector('#fp-x');
    const ppBtn = bd.querySelector('#fp-pp');
    const badge = bd.querySelector('#fp-badge');
    const blob = bd.querySelector('#fp-blob');
    const waveSvg = bd.querySelector('#fp-wave-svg');
    const wavePath = bd.querySelector('#fp-wave');
    let lastSvgW = 0;
    const trackLine = bd.querySelector('#fp-track');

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
    let rafId = 0, lastT = performance.now();

    try {
      if (!history.state || !history.state.festPop) {
        history.pushState({ festPop: true }, '');
        histPushed = true;
      }
    } catch {}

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

      const len = activeEnd - x0;
      const k = 0.22;
      const fadePx = Math.min(14, len * 0.28);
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

      const steps = Math.max(10, Math.round(len / 5));
      const h = len / steps;
      const h3 = h / 3;
      let [py, pdy] = sample(x0);
      let d = `M${x0.toFixed(2)},${py.toFixed(2)}`;
      for (let i = 1; i <= steps; i++) {
        const nx = x0 + i * h;
        const [ny, ndy] = sample(nx);
        const c1x = (nx - h + h3).toFixed(2), c1y = (py + pdy * h3).toFixed(2);
        const c2x = (nx - h3).toFixed(2), c2y = (ny - ndy * h3).toFixed(2);
        d += `C${c1x},${c1y} ${c2x},${c2y} ${nx.toFixed(2)},${ny.toFixed(2)}`;
        py = ny; pdy = ndy;
      }
      wavePath.setAttribute('d', d);
    }

    function runPixelDisintegrate(onDone) {
      const duration = 520;
      const startTime = performance.now();

      // Preserve the popup's original transform.
      const originalTransform = card.style.transform;
      const originalOpacity = card.style.opacity;
      const originalTransition = card.style.transition;
      const originalWillChange = card.style.willChange;

      card.style.transformOrigin = "50% 50%";
      card.style.willChange = "transform, opacity";
      card.style.transition = "none";

      const easeOut = (t) =>
        1 - Math.pow(1 - t, 3);

      // Soft spring-like settling motion.
      const spring = (t) => {
        const damping = Math.exp(-7.5 * t);
        return 1 - damping * Math.cos(10 * t);
      };

      function animate(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);

        const progress = easeOut(t);
        const springProgress = spring(t);

        // Subtle backward retreat with a gentle spring feel.
        const scale = 1 - 0.10 * progress;
        const translateY = 12 * progress;
        const translateZ = -18 * progress;
        const rotateX = -3.5 * progress;
        const rotateZ = 0.8 * Math.sin(t * Math.PI) * (1 - progress);

        // Smooth opacity fade.
        const opacity = Math.pow(1 - progress, 1.25);

        // A small spring response at the beginning.
        const springScale = 1 + 0.012 * Math.sin(t * Math.PI) *
                           Math.exp(-5 * t);

        card.style.transform = `
          perspective(900px)
          translate3d(0, ${translateY}px, ${translateZ}px)
          rotateX(${rotateX}deg)
          rotateZ(${rotateZ}deg)
          scale(${scale * springScale})
        `;

        card.style.opacity = String(opacity);

        // Fade the backdrop slightly faster.
        bd.style.opacity = String(
          1 - easeOut(Math.min(1, t * 1.3))
        );

        if (t < 1) {
          requestAnimationFrame(animate);
        } else {
          card.style.transform = originalTransform;
          card.style.opacity = originalOpacity;
          card.style.transition = originalTransition;
          card.style.willChange = originalWillChange;

          onDone();
        }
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
        try { if (history.state && history.state.festPop) history.back(); } catch {}
      }
      closed = true; cancelAnimationFrame(rafId);
      const cleanup = () => { if (themeMO) themeMO.disconnect(); bd.remove(); };
      if (RM) cleanup();
      else runPixelDisintegrate(cleanup);
    };

    const tick = (now) => {
      if (closed) return;
      const fdt = Math.min(0.036, Math.max(0.002, (now - lastT) / 1000));
      lastT = now;

      const tgtY = closing ? 32 : 0;
      const tgtSc = closing ? 0.88 : 1;
      const kC = closing ? 260 : 220, dC = closing ? 24 : 12.6;
      const tgtAmp = (paused || RM) ? 0 : 3.4;

      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        entVY += ((tgtY - entY) * kC - entVY * dC) * dt; entY += entVY * dt;
        entVSc += ((tgtSc - entSc) * kC - entVSc * dC) * dt; entSc += entVSc * dt;
        badgeVSc += ((1 - badgeSc) * 220 - badgeVSc * 12.5) * dt; badgeSc += badgeVSc * dt;
        waveVAmp += ((tgtAmp - waveAmp) * 140 - waveVAmp * 14) * dt; waveAmp += waveVAmp * dt;
        badgeRotV *= Math.exp(-3.8 * dt);
        blobDeg = (blobDeg + (paused ? 4 : 16 + badgeRotV) * dt) % 360;
      }

      entOp = closing ? Math.max(0, entOp - fdt * 4.5) : Math.min(1, entOp + fdt * 4.2);
      bd.style.opacity = entOp.toFixed(3);
      card.style.opacity = entOp.toFixed(3);
      card.style.transform = `translate3d(0,${entY.toFixed(2)}px,0) scale(${Math.max(0.5, entSc).toFixed(4)})`;
      badge.style.transform = `scale(${Math.max(0.75, badgeSc).toFixed(4)})`;
      blob.style.transform = `rotate(${blobDeg.toFixed(2)}deg)`;

      if (closing && entOp <= 0.02) {
        closed = true;
        if (themeMO) themeMO.disconnect();
        bd.remove();
        return;
      }

      if (!paused && !closing) {
        remMs = Math.max(0, remMs - fdt * 1000);
        wavePhase += fdt * 5.2;
        if (remMs <= 0) close(false);
      }
      drawWavyBar(remMs / AUTO_MS, wavePhase, Math.max(0, waveAmp));
      rafId = requestAnimationFrame(tick);
    };

    const onPop = () => close(true);
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    closeBtn.addEventListener('click', () => close(false));
    bd.addEventListener('click', (e) => { if (e.target === bd) close(false); });
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);

    badge.addEventListener('click', () => {
      badgeSc = 0.86; badgeVSc = 4.2; badgeRotV = 240;
      vibe(9);
    });
    ppBtn.addEventListener('click', () => {
      paused = !paused;
      ppBtn.innerHTML = paused ? PLAY_ICO : PAUSE_ICO;
      ppBtn.setAttribute('aria-label', paused ? 'Resume timer' : 'Pause timer');
      vibe(8);
    });

    rafId = requestAnimationFrame(tick);
  }

  window.__showFestivalPopup = (id) => showFestivalPopup(id, getTodayIST().iso, true);

  const FEST_SCOPE = {
    newyear: 'global', valentines: 'global', earthday: 'global', birthday: 'global', halloween: 'global', christmas: 'global',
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
  const boot = () => {
    const det = detectPopupFestival();
    if (!det) return;
    if (det.forced) { setTimeout(() => showFestivalPopup(det.id, det.date, true), 550); return; }
    allowFestivalByRegion(det.id).then((ok) => {
      if (ok) setTimeout(() => showFestivalPopup(det.id, det.date, false), 550);
    });
  };
  const idleBoot = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1600 });
    else setTimeout(boot, 350);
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
