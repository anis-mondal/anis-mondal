(() => {
  if (window.__festLoaderInit) return;
  window.__festLoaderInit = true;

  const CORE_LUNAR = [
    ['2026-01-23','2026-01-23'],['2027-02-11','2027-02-11'],['2028-01-31','2028-01-31'],['2029-02-18','2029-02-18'],['2030-02-07','2030-02-07'],
    ['2026-02-15','2026-02-16'],['2027-03-06','2027-03-07'],['2028-02-23','2028-02-24'],['2029-02-12','2029-02-13'],['2030-03-02','2030-03-03'],
    ['2026-03-03','2026-03-04'],['2027-03-22','2027-03-23'],['2028-03-11','2028-03-12'],['2029-02-28','2029-03-01'],['2030-03-19','2030-03-20'],
    ['2026-02-18','2026-02-21'],['2026-03-15','2026-03-19'],['2027-02-08','2027-02-10'],['2027-03-05','2027-03-08'],['2028-01-28','2028-01-30'],
    ['2026-03-20','2026-03-22'],['2027-03-09','2027-03-11'],['2028-02-26','2028-02-28'],['2029-02-14','2029-02-16'],['2030-02-04','2030-02-06'],
    ['2026-05-26','2026-05-28'],['2027-05-16','2027-05-18'],['2028-05-04','2028-05-06'],['2029-04-23','2029-04-25'],['2030-04-13','2030-04-15'],
    ['2026-08-28','2026-08-28'],['2027-08-17','2027-08-17'],['2028-08-05','2028-08-05'],['2029-08-24','2029-08-24'],['2030-08-13','2030-08-13'],
    ['2026-09-04','2026-09-04'],['2027-08-25','2027-08-25'],['2028-08-13','2028-08-13'],['2029-09-01','2029-09-01'],['2030-08-21','2030-08-21'],
    ['2026-09-14','2026-09-15'],['2027-09-04','2027-09-05'],['2028-08-23','2028-08-24'],['2029-09-11','2029-09-12'],['2030-09-01','2030-09-02'],
    ['2026-10-17','2026-10-21'],['2027-10-06','2027-10-10'],['2028-09-24','2028-09-28'],['2029-10-13','2029-10-17'],['2030-10-02','2030-10-06'],
    ['2026-11-08','2026-11-10'],['2027-10-28','2027-10-30'],['2028-10-16','2028-10-18'],['2029-11-04','2029-11-06'],['2030-10-25','2030-10-27']
  ];

  const LNY = { 2026:[2,17], 2027:[2,6], 2028:[1,26], 2029:[2,13], 2030:[2,3], 2031:[1,23], 2032:[2,11] };
  const MID_AUT = { 2026:[9,25], 2027:[9,15], 2028:[10,3], 2029:[9,22], 2030:[9,12], 2031:[10,1], 2032:[9,19] };
  const LOY_K = { 2026:[11,24], 2027:[11,13], 2028:[11,1], 2029:[11,20], 2030:[11,9], 2031:[11,28], 2032:[11,17] };

  function getTodayIST() {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const m = {};
    parts.forEach((p) => { m[p.type] = p.value; });
    return { iso: `${m.year}-${m.month}-${m.day}`, mmdd: `${m.month}-${m.day}` };
  }

  function hasCoreToday() {
    const { iso, mmdd } = getTodayIST();
    if (
      mmdd === '07-15' || mmdd === '01-26' || mmdd === '02-14' || mmdd === '04-22' || mmdd === '08-15' ||
      (mmdd >= '12-23' && mmdd <= '12-31') || (mmdd >= '01-01' && mmdd <= '01-02') ||
      (mmdd >= '01-14' && mmdd <= '01-15') || (mmdd >= '04-14' && mmdd <= '04-15') ||
      (mmdd >= '10-28' && mmdd <= '10-31')
    ) return true;
    if (CORE_LUNAR.some(([a, b]) => iso >= a && iso <= b)) return true;
    try {
      const hp = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const hm = +hp.find((p) => p.type === 'month').value;
      const hd = +hp.find((p) => p.type === 'day').value;
      if ((hm === 10 && hd >= 1 && hd <= 3) || (hm === 12 && hd >= 10 && hd <= 12) || (hm === 9 && (hd <= 3 || hd >= 26))) return true;
    } catch (_) {}
    return false;
  }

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
    return new Date(y, m - 1, 1 + ((wd - first + 7) % 7) + (n - 1) * 7);
  }
  function nearDate(now, ref, b, a) {
    if (!ref) return false;
    const d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const r0 = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate()).getTime();
    const diff = Math.round((d0 - r0) / 86400000);
    return diff >= -b && diff <= a;
  }

  function hasRegionalToday() {
    const d = new Date(), y = d.getFullYear(), md = (d.getMonth() + 1) * 100 + d.getDate();
    const fixedRanges = [
      [126,126],[206,206],[317,317],[320,322],[325,410],[326,326],[413,415],[427,427],
      [505,505],[619,624],[701,701],[704,704],[707,707],[714,714],[801,801],[817,817],
      [919,1004],[1003,1003],[1101,1102],[1105,1105],[1115,1128],[1216,1216]
    ];
    if (fixedRanges.some(([s, e]) => md >= s && md <= e)) return true;
    const tblHit = (t, b, a) => t[y] && nearDate(d, new Date(y, t[y][0] - 1, t[y][1]), b, a);
    if (tblHit(LNY, 1, 3) || tblHit(MID_AUT, 1, 1) || tblHit(LOY_K, 0, 1)) return true;
    const eas = easterDate(y);
    if (nearDate(d, eas, 1, 1)) return true;
    if (nearDate(d, new Date(eas.getFullYear(), eas.getMonth(), eas.getDate() - 47), 4, 0)) return true;
    if (nearDate(d, nthWeekday(y, 11, 4, 4), 0, 1)) return true;
    if (nearDate(d, nthWeekday(y, 10, 1, 2), 0, 0)) return true;
    return false;
  }

  const loaded = new Set();
  function loadScript(src) {
    if (loaded.has(src)) return Promise.resolve();
    loaded.add(src);
    return new Promise((res) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.onload = () => res();
      s.onerror = () => res();
      document.body.appendChild(s);
    });
  }

  let allLoading = null;
  function loadAllFestivalLibs(enableDev = false) {
    if (enableDev) window.__forceDevMode = true;
    if (!allLoading) {
      allLoading = Promise.all([loadScript('ui/festival-fx.js'), loadScript('ui/festivals.js')])
        .then(() => Promise.all([loadScript('ui/festival-popup.js'), loadScript('ui/regional-festivals.js')]))
        .then(() => { if (typeof window.__mountDevRegionalList === 'function') window.__mountDevRegionalList(); });
    }
    return allLoading;
  }
  window.__loadAllFestivalLibs = loadAllFestivalLibs;

  function bindLazyDevTap() {
    const avatar = document.getElementById('header-avatar-img');
    const link = avatar ? avatar.closest('.brand-link') : null;
    if (!avatar || !link) return;
    let taps = 0, tm = 0;
    const onTap = (e) => {
      if (loaded.has('ui/festivals.js')) { link.removeEventListener('click', onTap); return; }
      if (e.target !== avatar && !e.target.closest('#header-avatar-img')) return;
      taps++; clearTimeout(tm); tm = setTimeout(() => { taps = 0; }, 750);
      if (taps >= 2) e.preventDefault();
      if (taps >= 5) {
        taps = 0; clearTimeout(tm);
        link.removeEventListener('click', onTap);
        loadAllFestivalLibs(true);
      }
    };
    link.addEventListener('click', onTap);
  }

  function boot() {
    const qs = new URLSearchParams(location.search);
    if (qs.get('festival') === 'off') { bindLazyDevTap(); return; }

    const forceCore = !!(qs.get('festival') || qs.get('fest') || qs.get('popup'));
    const forceReg = !!(qs.get('rfest') || qs.get('rpop'));
    const needCore = forceCore || hasCoreToday();
    const needReg = forceReg || hasRegionalToday();

    if (!needCore && !needReg) {
      bindLazyDevTap();
      return;
    }

    const startLoad = () => {
      if (needCore && needReg) {
        loadAllFestivalLibs(false);
      } else if (needCore) {
        Promise.all([loadScript('ui/festival-fx.js'), loadScript('ui/festivals.js')]).then(() => loadScript('ui/festival-popup.js'));
      } else {
        Promise.all([loadScript('ui/festival-fx.js'), loadScript('ui/festivals.js')]).then(() => loadScript('ui/regional-festivals.js'));
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(startLoad, { timeout: 1200 });
    else setTimeout(startLoad, 180);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
