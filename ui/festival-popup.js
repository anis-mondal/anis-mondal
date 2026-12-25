(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CACHE_PREFIX = 'anis-fest-pop:';
  const AUTO_MS = 5600;

  const GREETINGS = {
    birthday:          { title: 'Happy Birthday, Anis!', sub: 'Celebrating another year of creativity, code & dreams.', icon: '🎂' },
    christmas:         { title: 'Merry Christmas!', sub: 'Wishing you warmth, joy, and peaceful winter vibes.', icon: '❄️' },
    newyear:           { title: 'Happy New Year!', sub: 'May the new year bring fresh ideas and big milestones.', icon: '✨' },
    sankranti:         { title: 'Happy Makar Sankranti!', sub: 'Wishing you bright skies, joy, and sweet moments.', icon: '🪁' },
    republicday:       { title: 'Happy Republic Day!', sub: 'Celebrating the spirit and pride of India.', icon: '🇮🇳' },
    'saraswati-puja':  { title: 'Shubho Saraswati Puja!', sub: 'May wisdom, art, and learning always shine bright.', icon: '🌼' },
    valentines:        { title: "Happy Valentine's Day!", sub: 'Spreading kindness, warmth, and good vibes today.', icon: '💖' },
    shivaratri:        { title: 'Happy Maha Shivaratri!', sub: 'Wishing you peace, strength, and positivity.', icon: '🌙' },
    holi:              { title: 'Happy Holi!', sub: 'May your days be filled with vibrant colors and joy.', icon: '🎨' },
    'eid-fitr':        { title: 'Eid Mubarak!', sub: 'Wishing you peace, happiness, and blessed celebrations.', icon: '🌙' },
    pohelaboishakh:    { title: 'Shubho Noboborsho!', sub: 'Wishing you a joyful and prosperous Bengali New Year.', icon: '🌸' },
    earthday:          { title: 'Happy Earth Day!', sub: 'Celebrating and caring for our beautiful planet.', icon: '🌍' },
    'eid-adha':        { title: 'Eid-ul-Adha Mubarak!', sub: 'Wishing you harmony, gratitude, and warm moments.', icon: '✨' },
    independenceday:   { title: 'Happy Independence Day!', sub: 'Celebrating freedom, unity, and progress.', icon: '🇮🇳' },
    rakhi:             { title: 'Happy Raksha Bandhan!', sub: 'Celebrating bonds of care, trust, and joy.', icon: '🎀' },
    janmashtami:       { title: 'Happy Janmashtami!', sub: 'Wishing you peace, melody, and festive cheer.', icon: '🦚' },
    ganesh:            { title: 'Happy Ganesh Chaturthi!', sub: 'Wishing you new beginnings and good fortune.', icon: '🪔' },
    durgapuja:         { title: 'Shubho Sharodiya!', sub: 'Wishing you festive joy, music, and warm memories.', icon: '🌼' },
    halloween:         { title: 'Happy Halloween!', sub: 'Hope your night is full of spooky fun and treats.', icon: '🎃' },
    diwali:            { title: 'Happy Diwali!', sub: 'May light, warmth, and happiness brighten your path.', icon: '🪔' }
  };

  const MAIN_LUNAR_DAYS = {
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

  const FIXED_SINGLE_DAYS = {
    '01-01': 'newyear', '01-14': 'sankranti', '01-26': 'republicday', '02-14': 'valentines',
    '04-14': 'pohelaboishakh', '04-22': 'earthday', '07-15': 'birthday',
    '08-15': 'independenceday', '10-31': 'halloween', '12-25': 'christmas'
  };
  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const m = {};
    parts.forEach(p => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  function detectPopupFestival() {
    const q = new URLSearchParams(location.search).get('popup');
    const today = getTodayIST();
    if (q && GREETINGS[q]) return { id: q, date: today.iso, forced: true };
    if (FIXED_SINGLE_DAYS[today.mmdd]) return { id: FIXED_SINGLE_DAYS[today.mmdd], date: today.iso, forced: false };
    for (const [id, list] of Object.entries(MAIN_LUNAR_DAYS)) {
      if (list.includes(today.iso)) return { id, date: today.iso, forced: false };
    }
    return null;
  }

  function injectStyles() {
    if (document.getElementById('fest-pop-css')) return;
    const st = document.createElement('style');
    st.id = 'fest-pop-css';
    st.textContent =
      '.fp-bd{position:fixed;inset:0;z-index:180;background:rgba(12,8,16,.46);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);display:grid;place-items:center;padding:20px;opacity:0;transition:opacity .28s ease}' +
      '.fp-bd.on{opacity:1}' +
      '.fp-card{position:relative;width:min(92vw,370px);background:var(--surf,#f7eaf3);color:var(--ink,#221924);border-radius:32px;padding:26px 24px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.32);transform:translate3d(0,22px,0) scale(.92);opacity:0;transition:transform .46s cubic-bezier(.34,1.45,.64,1),opacity .28s ease;overflow:hidden}' +
      '.fp-bd.on .fp-card{transform:none;opacity:1}' +
      '.fp-x{position:absolute;top:14px;right:14px;width:36px;height:36px;border:0;border-radius:50%;background:var(--surf-highest,rgba(128,128,128,.16));color:var(--ink);display:grid;place-items:center;cursor:pointer;transition:transform .2s cubic-bezier(.34,1.56,.64,1)}' +
      '.fp-x:active{transform:scale(.88)}' +
      '.fp-x svg{width:17px;height:17px;fill:currentColor}' +
      '.fp-ico{width:64px;height:64px;margin:0 auto 14px;border-radius:22px;background:var(--pri-c,#e6d4ff);display:grid;place-items:center;font-size:2rem;line-height:1}' +
      '.fp-h{margin:0 0 6px;font-size:1.48rem;font-weight:850;font-variation-settings:"wght" 820,"ROND" 100,"wdth" 102;letter-spacing:-.02em;color:var(--ink)}' +
      '.fp-p{margin:0 0 18px;font-size:.94rem;line-height:1.5;color:var(--ink-muted,#665c65)}' +
      '.fp-bar{height:4px;width:100%;border-radius:999px;background:var(--surf-highest,rgba(128,128,128,.18));overflow:hidden}' +
      '.fp-fill{height:100%;width:100%;background:var(--pri,#78527c);transform-origin:left center;transform:scaleX(1)}';
    document.head.appendChild(st);
  }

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
      `<div class="fp-card">` +
        `<button type="button" class="fp-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5l5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19Z"/></svg></button>` +
        `<div class="fp-ico" aria-hidden="true">${info.icon}</div>` +
        `<h3 class="fp-h">${info.title}</h3>` +
        `<p class="fp-p">${info.sub}</p>` +
        `<div class="fp-bar"><div class="fp-fill"></div></div>` +
      `</div>`;
    document.body.appendChild(bd);

    let closed = false, histPushed = false, timer = 0;
    try {
      if (!history.state || !history.state.festPop) {
        history.pushState({ festPop: true }, '');
        histPushed = true;
      }
    } catch {}

    const close = (fromPop = false) => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      bd.classList.remove('on');
      setTimeout(() => bd.remove(), RM ? 0 : 300);
      if (!fromPop && histPushed) {
        histPushed = false;
        try { if (history.state && history.state.festPop) history.back(); } catch {}
      }
    };
    const onPop = () => close(true);
    const onKey = (e) => { if (e.key === 'Escape') close(false); };

    bd.querySelector('.fp-x').addEventListener('click', () => close(false));
    bd.addEventListener('click', (e) => { if (e.target === bd) close(false); });
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);

    requestAnimationFrame(() => {
      bd.classList.add('on');
      const fill = bd.querySelector('.fp-fill');
      if (fill && !RM) {
        fill.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: AUTO_MS, easing: 'linear', fill: 'forwards' });
      }
    });
    timer = setTimeout(() => close(false), AUTO_MS);
  }

  window.__showFestivalPopup = (id) => showFestivalPopup(id, getTodayIST().iso, true);

  const boot = () => {
    const det = detectPopupFestival();
    if (det) setTimeout(() => showFestivalPopup(det.id, det.date, det.forced), 650);
  };
  const idleBoot = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1600 });
    else setTimeout(boot, 350);
  };
  if (document.readyState === 'complete') idleBoot();
  else window.addEventListener('load', idleBoot, { once: true });
})();
