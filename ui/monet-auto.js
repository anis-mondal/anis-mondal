(() => {
  const PREFS = 'anis-site-prefs';
  const NEXT_KEY = 'anis-monet-next-v1';
  const CUR_KEY = 'anis-monet-cur-v1';
  const root = document.documentElement;

  const isReload = () => {
    try {
      const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      return nav ? nav.type === 'reload' : !!(performance.navigation && performance.navigation.type === 1);
    } catch { return false; }
  };

  function applyPaletteObj(pal) {
    if (!pal || !pal.l || !pal.d) return;
    const isDark = root.getAttribute('data-theme') === 'dark';
    const tokens = isDark ? pal.d : pal.l;
    let st = document.getElementById('monet-auto-css');
    if (!st) {
      st = document.createElement('style');
      st.id = 'monet-auto-css';
      document.head.appendChild(st);
    }
    st.textContent = `html[data-accent="auto"]{${Object.entries(tokens).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
    const meta = document.getElementById('meta-theme');
    if (meta && root.getAttribute('data-accent') === 'auto') meta.content = tokens.bg;
  }

  function extractMode(mcu, hct, isDark) {
    const s = new mcu.SchemeTonalSpot(hct, isDark, 0.0);
    const mdc = mcu.MaterialDynamicColors;
    const hex = (c) => mcu.hexFromArgb(c.getArgb(s));
    return {
      bg: hex(mdc.background), ink: hex(mdc.onBackground), 'ink-muted': hex(mdc.onSurfaceVariant),
      'surf-low': hex(mdc.surfaceContainerLow), surf: hex(mdc.surfaceContainer),
      'surf-high': hex(mdc.surfaceContainerHigh), 'surf-highest': hex(mdc.surfaceContainerHighest),
      line: hex(mdc.outline), 'line-soft': hex(mdc.outlineVariant),
      pri: hex(mdc.primary), 'on-pri': hex(mdc.onPrimary),
      'pri-c': hex(mdc.primaryContainer), 'on-pri-c': hex(mdc.onPrimaryContainer),
      'sec-c': hex(mdc.secondaryContainer), 'on-sec-c': hex(mdc.onSecondaryContainer),
      'ter-c': hex(mdc.tertiaryContainer), 'on-ter-c': hex(mdc.onTertiaryContainer),
      'halo-back-c': hex(mdc.tertiaryContainer), 'halo-main-c': hex(mdc.primaryContainer),
      'av-bg': hex(isDark ? mdc.primaryContainer : mdc.primaryFixedDim),
      'av-pattern': hex(isDark ? mdc.primary : mdc.primaryFixed),
      'av-pattern-2': hex(isDark ? mdc.secondary : mdc.secondaryFixedDim),
      'av-shirt': hex(isDark ? mdc.secondaryContainer : mdc.primary),
      'av-shirt-s2': hex(isDark ? mdc.surfaceContainerHighest : mdc.primaryContainer),
      'av-shirt-s3': hex(isDark ? mdc.surfaceContainerHigh : mdc.secondary)
    };
  }

  let curPal = null;
  try {
    const saved = JSON.parse(localStorage.getItem(CUR_KEY) || 'null');
    if (saved && saved.l && saved.d) curPal = saved;
  } catch {}

  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(PREFS) || '{}'); } catch {}

  // On reload, promote pre-computed palette immediately (zero wait!)
  if ((!prefs.accent || prefs.accent === 'auto') && isReload()) {
    try {
      const pre = JSON.parse(localStorage.getItem(NEXT_KEY) || 'null');
      if (pre && pre.l && pre.d) {
        curPal = pre;
        localStorage.setItem(CUR_KEY, JSON.stringify(pre));
        localStorage.removeItem(NEXT_KEY);
        root.setAttribute('data-accent', 'auto');
        applyPaletteObj(curPal);
        document.dispatchEvent(new CustomEvent('site:theme', { detail: { dark: root.getAttribute('data-theme') === 'dark' } }));
      }
    } catch {}
  }

  document.addEventListener('site:theme', () => {
    if (root.getAttribute('data-accent') === 'auto' && curPal) applyPaletteObj(curPal);
  });

  // Deferred load: ONLY import official Monet engine AFTER essential assets finish loading
  async function precomputeNext() {
    try {
      const mcu = await import('./monet-engine.js');
      const prevHue = (curPal && typeof curPal.h === 'number') ? curPal.h : 326;
      let hue = Math.floor(Math.random() * 360);
      if (Math.min(Math.abs(hue - prevHue), 360 - Math.abs(hue - prevHue)) < 48) {
        hue = (prevHue + 95 + Math.floor(Math.random() * 170)) % 360;
      }
      const hct = mcu.Hct.from(hue, 52, 50);
      const nextPal = { h: hue, l: extractMode(mcu, hct, false), d: extractMode(mcu, hct, true) };
      localStorage.setItem(NEXT_KEY, JSON.stringify(nextPal));
    } catch {}
  }

  const schedulePrecompute = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(precomputeNext, { timeout: 2200 });
    else setTimeout(precomputeNext, 650);
  };
  if (document.readyState === 'complete') schedulePrecompute();
  else window.addEventListener('load', schedulePrecompute, { once: true });
})();
