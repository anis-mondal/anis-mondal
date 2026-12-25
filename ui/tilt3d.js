(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;

  const oldSt = document.getElementById('m3-aura-css');
  if (oldSt) oldSt.remove();
  const st = document.createElement('style');
  st.id = 'm3-aura-css';
  st.textContent =
    '.m3-aura-glow,.m3-aura-rim{position:absolute;inset:0;border-radius:inherit;pointer-events:none;overflow:hidden}' +
    '.m3-aura-glow{z-index:2;mix-blend-mode:screen;opacity:calc(var(--aura-base,.22) + var(--gi,.14) * var(--aura-boost,.38));' +
      'background:' +
        'radial-gradient(ellipse 84% 78% at var(--ax,76%) var(--ay,22%),var(--ac1,rgba(235,205,130,.95)),transparent 70%),' +
        'radial-gradient(ellipse 72% 68% at var(--bx,24%) var(--by,80%),var(--ac2,rgba(195,140,65,.85)),transparent 72%)}' +
    '.m3-aura-glow.is-light{mix-blend-mode:soft-light}' +
    '.m3-aura-glow.is-light-btn{mix-blend-mode:normal}' +
    '.m3-aura-rim{z-index:3;padding:1.5px;opacity:calc(var(--rim-base,.30) + var(--gi,.14) * var(--rim-boost,.58));' +
      '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);' +
      '-webkit-mask-composite:xor;' +
      'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);' +
      'mask-composite:exclude;' +
      'background:' +
        'radial-gradient(circle var(--rim-r,155px) at var(--rx,76%) var(--ry,22%),var(--arim,rgba(248,236,200,.95)),transparent 74%),' +
        'radial-gradient(circle var(--rim-r2,125px) at var(--bx,24%) var(--by,80%),var(--ac2,rgba(195,140,65,.78)),transparent 76%)}' +
    '.m3-aura-btn .m3-aura-rim{padding:1.6px}';
  document.head.appendChild(st);

  const parseRgb = (str) => {
    const m = (str || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    if (m.length >= 4 && parseFloat(m[3]) < 0.08) return null;
    return [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])];
  };
  const lumOf = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0, s = 0, l = (mx + mn) / 2;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (mx === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h * 360, s * 100, l * 100];
  };
  const hslStr = (h, s, l, a = 1) => {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return `rgba(${Math.round((r + m) * 255)},${Math.round((g + m) * 255)},${Math.round((b + m) * 255)},${a})`;
  };
  function derivePalette(host, kind) {
    const bgRgb = parseRgb(getComputedStyle(host).backgroundColor) || [36, 30, 40];
    const isLightSurface = lumOf(bgRgb) > 0.56;

    let srcRgb = null;
    if (kind === 'repo') {
      const badge = host.querySelector('.badge-tag');
      const ico = host.querySelector('.m3-ico');
      if (badge) srcRgb = parseRgb(getComputedStyle(badge).backgroundColor);
      if (!srcRgb && ico) srcRgb = parseRgb(getComputedStyle(ico).color);
      if (!srcRgb) srcRgb = bgRgb;
    } else {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:fixed;opacity:0;pointer-events:none;color:var(--pri,#9c6eb0)';
      document.body.appendChild(probe);
      srcRgb = parseRgb(getComputedStyle(probe).color);
      probe.remove();
      if (!srcRgb) srcRgb = bgRgb;
    }

    const [h, s, l] = rgbToHsl(srcRgb[0], srcRgb[1], srcRgb[2]);
    const bs = s < 12 ? s : Math.max(48, Math.min(90, s * 1.18));
    if (isLightSurface) {
      return {
        isLight: kind !== 'btn',
        isLightBtn: kind === 'btn',
        c1: kind === 'btn' ? 'rgba(255,255,255,0.68)' : hslStr(h, bs * 0.95, 76, 0.72),
        c2: hslStr(h - 12, Math.max(38, bs * 0.85), 62, kind === 'btn' ? 0.24 : 0.42),
        rim: kind === 'btn' ? 'rgba(255,255,255,0.95)' : hslStr(h, Math.min(92, bs + 8), 88, 0.94),
        base: kind === 'btn' ? 0.16 : 0.28,
        boost: kind === 'btn' ? 0.24 : 0.40,
        rimBase: 0.34, rimBoost: 0.56
      };
    }
    return {
      isLight: false, isLightBtn: false,
      c1: hslStr(h, bs, Math.max(70, Math.min(82, l + 17)), kind === 'btn' ? 0.88 : 0.86),
      c2: hslStr(h - 12, Math.max(42, bs * 0.92), Math.max(50, Math.min(64, l + 6)), 0.70),
      rim: hslStr(h, Math.min(96, bs + 10), 87, 0.96),
      base: kind === 'btn' ? 0.22 : 0.24,
      boost: kind === 'btn' ? 0.36 : 0.44,
      rimBase: kind === 'btn' ? 0.36 : 0.30,
      rimBoost: 0.64
    };
  }

  function applyPalette(item) {
    const { host, glow, rim, kind } = item;
    if (!glow || !rim || !host.isConnected) return;
    const p = derivePalette(host, kind);
    glow.classList.toggle('is-light', p.isLight);
    glow.classList.toggle('is-light-btn', p.isLightBtn);
    const set = (el, k, v) => el.style.setProperty(k, v);
    set(glow, '--ac1', p.c1); set(glow, '--ac2', p.c2);
    set(glow, '--aura-base', String(p.base)); set(glow, '--aura-boost', String(p.boost));
    set(rim, '--arim', p.rim); set(rim, '--ac2', p.c2);
    set(rim, '--rim-base', String(p.rimBase)); set(rim, '--rim-boost', String(p.rimBoost));
    if (kind === 'btn') { set(rim, '--rim-r', '95px'); set(rim, '--rim-r2', '75px'); }
    else { set(rim, '--rim-r', '170px'); set(rim, '--rim-r2', '140px'); }
  }

  function ensureLayers(item) {
    const { host, kind } = item;
    if (!host || !host.isConnected) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    if (kind === 'btn') host.classList.add('m3-aura-btn');

    let glow = host.querySelector(':scope > .m3-aura-glow');
    let rim = host.querySelector(':scope > .m3-aura-rim');
    if (glow && rim) { item.glow = glow; item.rim = rim; return; }
    if (!glow) {
      glow = document.createElement('span');
      glow.className = 'm3-aura-glow';
      glow.setAttribute('aria-hidden', 'true');
      host.appendChild(glow);
    }
    if (!rim) {
      rim = document.createElement('span');
      rim.className = 'm3-aura-rim';
      rim.setAttribute('aria-hidden', 'true');
      host.appendChild(rim);
    }
    item.glow = glow; item.rim = rim;
    applyPalette(item);
  }
  const items = new Map();
  const visibleItems = new Set();
  const isModalOpen = () => !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');
  const REST_NX = 0.54, REST_NY = -0.58;

  const paintItem = (it) => {
    const mx = it.maxDeg;
    const nx = Math.max(-1, Math.min(1, it.ry / mx));
    const ny = Math.max(-1, Math.min(1, -it.rx / mx));
    if (it.tiltEl && it.canTilt) {
      it.tiltEl.style.transform = (Math.abs(it.rx) < 0.02 && Math.abs(it.ry) < 0.02)
        ? ''
        : `perspective(580px) rotateX(${it.rx.toFixed(2)}deg) rotateY(${it.ry.toFixed(2)}deg)`;
    }
    if (it.glow && it.rim) {
      const mag = Math.min(1, Math.hypot(nx, ny));
      const w = Math.min(1, mag * 2.2);
      const gx = REST_NX * (1 - w) + nx * w;
      const gy = REST_NY * (1 - w) + ny * w;
      const ax = (50 + gx * 42).toFixed(1) + '%', ay = (50 + gy * 40).toFixed(1) + '%';
      const bx = (50 - gx * 36).toFixed(1) + '%', by = (50 - gy * 34).toFixed(1) + '%';
      const rx = (50 + gx * 48).toFixed(1) + '%', ry = (50 + gy * 48).toFixed(1) + '%';
      it.glow.style.setProperty('--ax', ax); it.glow.style.setProperty('--ay', ay);
      it.glow.style.setProperty('--bx', bx); it.glow.style.setProperty('--by', by);
      it.glow.style.setProperty('--gi', mag.toFixed(3));
      it.rim.style.setProperty('--rx', rx); it.rim.style.setProperty('--ry', ry);
      it.rim.style.setProperty('--bx', bx); it.rim.style.setProperty('--by', by);
      it.rim.style.setProperty('--gi', mag.toFixed(3));
    }
  };

  let loopRaf = 0, lastT = 0;
  const tick = (now) => {
    if (document.hidden || isModalOpen()) { loopRaf = 0; return; }
    const fdt = Math.min(0.036, Math.max(0.002, (now - lastT) / 1000)); lastT = now;
    let moving = false;
    visibleItems.forEach((it) => {
      if (!it.host.isConnected) { visibleItems.delete(it); items.delete(it.tiltEl); return; }
      const trx = it.held ? 0 : it.trx, try_ = it.held ? 0 : it.try_;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        it.vrx += ((trx - it.rx) * 210 - it.vrx * 18.5) * dt; it.rx += it.vrx * dt;
        it.vry += ((try_ - it.ry) * 210 - it.vry * 18.5) * dt; it.ry += it.vry * dt;
      }
      paintItem(it);
      if (Math.abs(trx - it.rx) > 0.03 || Math.abs(try_ - it.ry) > 0.03 || Math.abs(it.vrx) > 0.1 || Math.abs(it.vry) > 0.1) moving = true;
    });
    if (moving) loopRaf = requestAnimationFrame(tick);
    else loopRaf = 0;
  };
  const wake = () => {
    if (!loopRaf && visibleItems.size && !document.hidden && !isModalOpen()) {
      lastT = performance.now(); loopRaf = requestAnimationFrame(tick);
    }
  };

  const resetItem = (it) => {
    it.rx = 0; it.ry = 0; it.vrx = 0; it.vry = 0; it.trx = 0; it.try_ = 0; it.held = false;
    if (it.canTilt && it.tiltEl) { it.tiltEl.style.transform = ''; it.tiltEl.style.willChange = 'auto'; }
    paintItem(it);
  };
  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((entries) => {
        for (let i = 0; i < entries.length; i++) {
          const en = entries[i], it = items.get(en.target);
          if (!it) continue;
          if (en.isIntersecting && en.intersectionRatio > 0.04) {
            visibleItems.add(it);
            ensureLayers(it);
            if (it.canTilt) it.tiltEl.style.willChange = 'transform';
            paintItem(it);
          } else {
            visibleItems.delete(it);
            resetItem(it);
          }
        }
      }, { threshold: [0, 0.04, 0.18] })
    : null;

  function register(tiltEl, host, kind, maxDeg, canTilt) {
    if (!tiltEl || !host || items.has(tiltEl)) return;
    const it = {
      tiltEl, host, kind, maxDeg, canTilt, glow: null, rim: null, held: false,
      rx: 0, ry: 0, vrx: 0, vry: 0, trx: 0, try_: 0
    };
    ensureLayers(it);
    items.set(tiltEl, it);
    if (io) io.observe(tiltEl); else visibleItems.add(it);
    paintItem(it);

    const onMove = (e) => {
      if (it.held || !visibleItems.has(it) || isModalOpen()) return;
      const r = tiltEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      it.trx = -py * maxDeg; it.try_ = px * maxDeg; wake();
    };
    tiltEl.addEventListener('pointerdown', (e) => {
      if (canTilt && e.target.closest('a,button,input')) { it.held = true; it.trx = 0; it.try_ = 0; wake(); return; }
      if (e.pointerType === 'touch') onMove(e);
    }, { passive: true });
    tiltEl.addEventListener('pointermove', onMove, { passive: true });
    const release = () => { it.held = false; it.trx = 0; it.try_ = 0; wake(); };
    tiltEl.addEventListener('pointerup', release, { passive: true });
    tiltEl.addEventListener('pointercancel', release, { passive: true });
    tiltEl.addEventListener('pointerleave', release, { passive: true });
  }

  function scanTargets() {
    items.forEach((it, k) => { if (!k.isConnected) { if (io) io.unobserve(k); visibleItems.delete(it); items.delete(k); } });
    document.querySelectorAll('#repo-carousel .mock-frame').forEach((f) => {
      const scr = f.querySelector('.mock-screen') || f;
      register(f, scr, 'repo', 12, true);
    });
    const upiBox = document.querySelector('#support .upi-box');
    if (upiBox) register(upiBox, upiBox, 'upi', 10.5, true);
    document.querySelectorAll('#support .upi-actions a.btn, #support .upi-actions button, #upi-copy').forEach((b) => {
      if (items.has(b)) ensureLayers(items.get(b));
      else register(b, b, 'btn', 10, false);
    });
  }

  function init() {
    scanTargets();
    const car = document.getElementById('repo-carousel');
    if (car && typeof MutationObserver !== 'undefined') new MutationObserver(scanTargets).observe(car, { childList: true, subtree: true });
    const upiAct = document.querySelector('#support .upi-actions');
    if (upiAct && typeof MutationObserver !== 'undefined') new MutationObserver(() => {
      upiAct.querySelectorAll('a.btn, button').forEach((b) => {
        if (items.has(b) && (!b.querySelector(':scope > .m3-aura-glow') || !b.querySelector(':scope > .m3-aura-rim'))) {
          ensureLayers(items.get(b));
          paintItem(items.get(b));
        }
      });
    }).observe(upiAct, { childList: true, subtree: true });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(() => {
      items.forEach((it) => applyPalette(it));
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(loopRaf); loopRaf = 0; items.forEach(resetItem); }
    });

    if (window.DeviceOrientationEvent && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      let baseB = null, baseG = null;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      window.addEventListener('deviceorientation', (e) => {
        if (e.beta == null || e.gamma == null || document.hidden || isModalOpen() || !visibleItems.size) return;
        if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
        baseB += (e.beta - baseB) * 0.006;
        baseG += (e.gamma - baseG) * 0.006;
        const dx = (e.beta - baseB) * 0.58;
        const dy = (e.gamma - baseG) * 0.58;
        visibleItems.forEach((it) => {
          if (it.held) return;
          const mx = it.maxDeg;
          it.trx = clamp(-dx, -mx, mx);
          it.try_ = clamp(dy, -mx, mx);
        });
        wake();
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
