(() => {
  try {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch (_) {}

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const isNum = (v) => typeof v === 'number' && isFinite(v);
  const isModalOpen = () => !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');

  const parseRgb = (str) => {
    const m = (str || '').match(/[\d.]+/g);
    if (!m || m.length < 3) return null;
    if (m.length >= 4 && parseFloat(m[3]) < 0.08) return null;
    return [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])];
  };
  const lumOf = (rgb) => (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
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
  const hslStr = (h, s, l, a) => {
    h = ((h % 360) + 360) % 360;
    s = clamp(s, 0, 100) / 100;
    l = clamp(l, 0, 100) / 100;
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
    return 'rgba(' + Math.round((r + m) * 255) + ',' + Math.round((g + m) * 255) + ',' + Math.round((b + m) * 255) + ',' + a + ')';
  };

  const findUpiBox = () => {
    const d = document.querySelector('#support .upi-box, #support .upi-card, #support .donate-box');
    if (d) return d;
    const cb = document.getElementById('upi-copy');
    if (cb) {
      const a = cb.closest('.upi-actions') || cb.parentElement;
      if (a && a.parentElement && a.parentElement.id !== 'support' && a.parentElement !== document.body) {
        return a.parentElement;
      }
    }
    return document.querySelector('#support .card, #support');
  };

  const hasClip = (el) => {
    for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
      if (c.classList && c.classList.contains('m3-aura-clip')) return true;
    }
    return false;
  };

  const injectStyles = () => {
    if (document.getElementById('m3-aura-css')) return;
    const st = document.createElement('style');
    st.id = 'm3-aura-css';
    st.textContent =
      '.m3-aura-host{isolation:isolate}' +
      '.m3-aura-clip{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}' +
      '.m3-aura-orb{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;opacity:.24;' +
        'background:radial-gradient(ellipse 58% 54% at 50% 50%,var(--ac1,rgba(215,175,235,.65)) 0%,var(--ac2,rgba(180,125,215,.22)) 46%,transparent 92%)}';
    document.head.appendChild(st);
  };
  function init() {
    const upiBox = findUpiBox();
    if (!upiBox) return;

    const items = [];
    const seen = new Set();
    const add = (el, kind, maxDeg, canTilt) => {
      if (!el || seen.has(el)) return;
      seen.add(el);
      items.push({
        el, kind, maxDeg, canTilt, orb: null, held: false,
        opBase: kind === 'btn' ? 0.16 : 0.24,
        opBoost: kind === 'btn' ? 0.20 : 0.22,
        rx: 0, ry: 0, vrx: 0, vry: 0, trx: 0, try_: 0
      });
    };
    add(upiBox, 'upi', 11.5, true);
    document.querySelectorAll('#support .upi-actions a.btn, #support .upi-actions button, #upi-copy').forEach((b) => add(b, 'btn', 10, false));

    const REST_NX = 0.44, REST_NY = -0.46;
    let activated = false, inView = true, loopRaf = 0, lastT = 0;
    let baseB = null, baseG = null, themeTm = 0;

    const readPri = () => {
      const p = document.createElement('span');
      p.style.cssText = 'position:fixed;opacity:0;pointer-events:none;color:var(--pri,#a878c2)';
      document.body.appendChild(p);
      const rgb = parseRgb(getComputedStyle(p).color) || [168, 120, 194];
      p.remove();
      return rgb;
    };

    const applyColors = () => {
      const pri = readPri();
      const [h, s, l] = rgbToHsl(pri[0], pri[1], pri[2]);
      const bs = s < 12 ? s : clamp(s * 1.12, 42, 82);
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.orb || !it.el.isConnected) continue;
        const bg = parseRgb(getComputedStyle(it.el).backgroundColor) || [24, 20, 28];
        if (lumOf(bg) > 0.56) {
          it.orb.style.setProperty('--ac1', it.kind === 'btn' ? 'rgba(255,255,255,0.62)' : hslStr(h, bs * 0.85, 75, 0.46));
          it.orb.style.setProperty('--ac2', hslStr(h - 10, bs * 0.72, 66, 0.14));
          it.opBase = it.kind === 'btn' ? 0.16 : 0.20;
          it.opBoost = it.kind === 'btn' ? 0.18 : 0.20;
        } else {
          it.orb.style.setProperty('--ac1', hslStr(h, bs, clamp(l + 15, 68, 80), it.kind === 'btn' ? 0.56 : 0.65));
          it.orb.style.setProperty('--ac2', hslStr(h - 10, bs * 0.85, clamp(l + 6, 52, 64), 0.22));
          it.opBase = it.kind === 'btn' ? 0.16 : 0.24;
          it.opBoost = it.kind === 'btn' ? 0.20 : 0.22;
        }
      }
    };

    const ensureOrb = (it) => {
      if (!it.el || !it.el.isConnected || hasClip(it.el)) return;
      if (getComputedStyle(it.el).position === 'static') it.el.style.position = 'relative';
      it.el.classList.add('m3-aura-host');
      const clip = document.createElement('span');
      clip.className = 'm3-aura-clip';
      clip.setAttribute('aria-hidden', 'true');
      const orb = document.createElement('span');
      orb.className = 'm3-aura-orb';
      clip.appendChild(orb);
      it.el.insertBefore(clip, it.el.firstChild);
      it.orb = orb;
    };

    const paint = (it) => {
      const mx = it.maxDeg;
      const nx = clamp(it.ry / mx, -1, 1);
      const ny = clamp(-it.rx / mx, -1, 1);
      if (it.canTilt) {
        it.el.style.transform = (Math.abs(it.rx) < 0.03 && Math.abs(it.ry) < 0.03)
          ? ''
          : 'perspective(580px) rotateX(' + it.rx.toFixed(2) + 'deg) rotateY(' + it.ry.toFixed(2) + 'deg)';
      }
      if (it.orb) {
        const mag = Math.min(1, Math.hypot(nx, ny));
        const w = Math.min(1, mag * 1.8);
        const gx = REST_NX * (1 - w) + nx * w;
        const gy = REST_NY * (1 - w) + ny * w;
        it.orb.style.transform = 'translate3d(' + (gx * 30).toFixed(1) + '%,' + (gy * 26).toFixed(1) + '%,0)';
        it.orb.style.opacity = (it.opBase + mag * it.opBoost).toFixed(3);
      }
    };

    const reset = () => {
      cancelAnimationFrame(loopRaf);
      loopRaf = 0;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        it.rx = 0; it.ry = 0; it.vrx = 0; it.vry = 0; it.trx = 0; it.try_ = 0; it.held = false;
        if (it.canTilt) { it.el.style.transform = ''; it.el.style.willChange = 'auto'; }
        if (it.orb) it.orb.style.willChange = 'auto';
        if (activated) paint(it);
      }
    };

    const tick = (now) => {
      if (!activated || !inView || document.hidden || isModalOpen()) {
        loopRaf = 0; return;
      }
      const fdt = clamp((now - lastT) / 1000, 0.002, 0.036);
      lastT = now;
      let moving = false;
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (!it.el.isConnected) continue;
        const trx = it.held ? 0 : it.trx;
        const try_ = it.held ? 0 : it.try_;
        let rem = fdt;
        while (rem > 0) {
          const dt = Math.min(0.004, rem); rem -= dt;
          it.vrx += ((trx - it.rx) * 220 - it.vrx * 18) * dt; it.rx += it.vrx * dt;
          it.vry += ((try_ - it.ry) * 220 - it.vry * 18) * dt; it.ry += it.vry * dt;
        }
        paint(it);
        if (Math.abs(trx - it.rx) > 0.03 || Math.abs(try_ - it.ry) > 0.03 || Math.abs(it.vrx) > 0.1 || Math.abs(it.vry) > 0.1) {
          moving = true;
        } else {
          it.rx = trx; it.ry = try_; it.vrx = 0; it.vry = 0;
          if (it.canTilt) it.el.style.willChange = 'auto';
          if (it.orb) it.orb.style.willChange = 'auto';
        }
      }
      if (moving) loopRaf = requestAnimationFrame(tick);
      else loopRaf = 0;
    };

    const wake = () => {
      if (!activated || !inView || loopRaf || document.hidden || isModalOpen()) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].canTilt) items[i].el.style.willChange = 'transform';
        if (items[i].orb) items[i].orb.style.willChange = 'transform, opacity';
      }
      lastT = performance.now();
      loopRaf = requestAnimationFrame(tick);
    };
    const activate = () => {
      if (activated) return;
      activated = true;
      injectStyles();
      for (let i = 0; i < items.length; i++) ensureOrb(items[i]);
      applyColors();
      for (let i = 0; i < items.length; i++) paint(items[i]);

      if (typeof MutationObserver !== 'undefined') {
        const upiAct = document.querySelector('#support .upi-actions');
        if (upiAct) {
          new MutationObserver(() => {
            let need = false;
            for (let i = 0; i < items.length; i++) {
              const it = items[i];
              if (it.kind === 'btn' && it.el.isConnected && !hasClip(it.el)) {
                it.orb = null; ensureOrb(it); need = true;
              }
            }
            if (need) { applyColors(); for (let i = 0; i < items.length; i++) paint(items[i]); }
          }).observe(upiAct, { childList: true, subtree: true });
        }
        new MutationObserver(() => {
          clearTimeout(themeTm);
          themeTm = setTimeout(() => {
            applyColors();
            for (let i = 0; i < items.length; i++) paint(items[i]);
          }, 120);
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
      }
    };

    const setTargets = (nx, ny) => {
      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.held) continue;
        it.trx = clamp(nx, -it.maxDeg, it.maxDeg);
        it.try_ = clamp(ny, -it.maxDeg, it.maxDeg);
      }
      wake();
    };

    if (typeof IntersectionObserver !== 'undefined') {
      new IntersectionObserver((entries) => {
        const en = entries[0];
        inView = !!(en && en.isIntersecting && en.intersectionRatio > 0.04);
        if (!inView) { reset(); baseB = null; baseG = null; }
      }, { threshold: [0, 0.04] }).observe(upiBox);
    }

    const onPtrMove = (e) => {
      if (!inView || isModalOpen()) return;
      if (e.pointerType === 'mouse' && !activated) activate();
      if (!activated) return;
      const r = upiBox.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      const py = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      setTargets(-py * 11.5, px * 11.5);
    };
    upiBox.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest('a,button,input')) {
        items[0].held = true; items[0].trx = 0; items[0].try_ = 0; wake();
      }
    }, { passive: true });
    upiBox.addEventListener('pointermove', onPtrMove, { passive: true });
    const release = () => { items[0].held = false; setTargets(0, 0); };
    upiBox.addEventListener('pointerup', release, { passive: true });
    upiBox.addEventListener('pointercancel', release, { passive: true });
    upiBox.addEventListener('pointerleave', release, { passive: true });

    let gyroBound = false;
    const onGyro = (e) => {
      try {
        if (!inView || document.hidden || isModalOpen()) return;
        if (!e || !isNum(e.beta) || !isNum(e.gamma)) return;
        if (!activated) {
          if (e.beta === 0 && e.gamma === 0) return;
          activate();
        }
        if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
        baseB += (e.beta - baseB) * 0.005;
        baseG += (e.gamma - baseG) * 0.005;
        const dx = (e.beta - baseB) * 0.62;
        const dy = (e.gamma - baseG) * 0.62;
        setTargets(-dx, dy);
      } catch (_) {}
    };
    const bindGyro = () => {
      if (gyroBound) return;
      try {
        if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
          window.addEventListener('deviceorientation', onGyro, { passive: true });
          gyroBound = true;
        }
      } catch (_) {}
    };
    const unbindGyro = () => {
      if (!gyroBound) return;
      gyroBound = false;
      try { window.removeEventListener('deviceorientation', onGyro); } catch (_) {}
    };
    bindGyro();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { unbindGyro(); reset(); baseB = null; baseG = null; }
      else bindGyro();
    });
    window.addEventListener('pagehide', () => { unbindGyro(); reset(); }, { passive: true });
  }

  const start = () => setTimeout(init, 200);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
})();
