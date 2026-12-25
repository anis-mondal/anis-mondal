(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;

  const isModalOpen = () => !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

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
    return `rgba(${Math.round((r + m) * 255)},${Math.round((g + m) * 255)},${Math.round((b + m) * 255)},${a})`;
  };

  let cachedPri = null;
  const readPriRgb = () => {
    if (cachedPri) return cachedPri;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:fixed;opacity:0;pointer-events:none;color:var(--pri,#9c6eb0)';
    document.body.appendChild(probe);
    cachedPri = parseRgb(getComputedStyle(probe).color) || [156, 110, 176];
    probe.remove();
    return cachedPri;
  };

  function injectStyles() {
    document.querySelectorAll('.m3-aura-rim,.m3-aura-glow').forEach((n) => n.remove());
    if (document.getElementById('m3-aura-css')) return;
    const st = document.createElement('style');
    st.id = 'm3-aura-css';
    st.textContent =
      '.m3-aura-host{isolation:isolate}' +
      '.m3-aura-clip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}' +
      '.m3-aura-orb{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;opacity:0.14;' +
        'background:radial-gradient(ellipse 44% 42% at 50% 50%,var(--ac1,rgba(255,255,255,.35)) 0%,var(--ac2,rgba(255,255,255,.10)) 46%,transparent 95%)}';
    document.head.appendChild(st);
  }
  function applyPalette(it) {
    const { host, orb, kind } = it;
    if (!orb || !host.isConnected) return;
    const bgRgb = parseRgb(getComputedStyle(host).backgroundColor) || [36, 30, 40];
    const isLight = lumOf(bgRgb) > 0.56;
    let srcRgb = null;
    if (kind === 'repo') {
      const badge = host.querySelector('.badge-tag');
      const ico = host.querySelector('.m3-ico');
      if (badge) srcRgb = parseRgb(getComputedStyle(badge).backgroundColor);
      if (!srcRgb && ico) srcRgb = parseRgb(getComputedStyle(ico).color);
    }
    if (!srcRgb) srcRgb = kind === 'repo' ? bgRgb : readPriRgb();

    const [h, s, l] = rgbToHsl(srcRgb[0], srcRgb[1], srcRgb[2]);
    const bs = s < 12 ? s : clamp(s * 1.05, 38, 76);
    if (isLight) {
      orb.style.setProperty('--ac1', kind === 'btn' ? 'rgba(255,255,255,0.48)' : hslStr(h, bs * 0.85, 74, 0.36));
      orb.style.setProperty('--ac2', hslStr(h - 10, bs * 0.72, 66, 0.10));
      it.opBase = kind === 'btn' ? 0.10 : 0.12;
      it.opBoost = kind === 'btn' ? 0.12 : 0.12;
    } else {
      orb.style.setProperty('--ac1', hslStr(h, bs, clamp(l + 12, 62, 74), kind === 'btn' ? 0.44 : 0.55));
      orb.style.setProperty('--ac2', hslStr(h - 10, bs * 0.82, clamp(l + 4, 48, 60), 0.16));
      it.opBase = kind === 'btn' ? 0.10 : 0.14;
      it.opBoost = kind === 'btn' ? 0.12 : 0.14;
    }
  }

  function ensureOrb(it) {
    const { host } = it;
    if (!host || !host.isConnected || (it.orb && it.orb.isConnected)) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.classList.add('m3-aura-host');
    const clip = document.createElement('span');
    clip.className = 'm3-aura-clip';
    clip.setAttribute('aria-hidden', 'true');
    const orb = document.createElement('span');
    orb.className = 'm3-aura-orb';
    clip.appendChild(orb);
    host.prepend(clip);
    it.orb = orb;
    applyPalette(it);
  }

  function startEngine() {
    injectStyles();
    const items = new Map();
    const visible = new Set();
    const REST_NX = 0.42, REST_NY = -0.44;
    let loopRaf = 0, lastT = 0, scrolling = false, scrollTm = 0, themeTm = 0;

    const paint = (it) => {
      const mx = it.maxDeg;
      const nx = clamp(it.ry / mx, -1, 1);
      const ny = clamp(-it.rx / mx, -1, 1);
      if (it.canTilt && it.tiltEl) {
        it.tiltEl.style.transform = (Math.abs(it.rx) < 0.03 && Math.abs(it.ry) < 0.03)
          ? ''
          : `perspective(640px) rotateX(${it.rx.toFixed(2)}deg) rotateY(${it.ry.toFixed(2)}deg)`;
      }
      if (it.orb) {
        const mag = Math.min(1, Math.hypot(nx, ny));
        const w = Math.min(1, mag * 1.9);
        const gx = REST_NX * (1 - w) + nx * w;
        const gy = REST_NY * (1 - w) + ny * w;
        it.orb.style.transform = `translate3d(${(gx * 34).toFixed(1)}%,${(gy * 30).toFixed(1)}%,0)`;
        it.orb.style.opacity = (it.opBase + mag * it.opBoost).toFixed(3);
      }
    };

    const setWillChange = (it, on) => {
      if (it.canTilt && it.tiltEl) it.tiltEl.style.willChange = on ? 'transform' : 'auto';
      if (it.orb) it.orb.style.willChange = on ? 'transform, opacity' : 'auto';
    };

    const reset = (it) => {
      it.rx = 0; it.ry = 0; it.vrx = 0; it.vry = 0; it.trx = 0; it.try_ = 0; it.held = false;
      setWillChange(it, false);
      if (it.canTilt && it.tiltEl) it.tiltEl.style.transform = '';
      paint(it);
    };

    const tick = (now) => {
      if (document.hidden || isModalOpen() || scrolling) { loopRaf = 0; return; }
      const fdt = clamp((now - lastT) / 1000, 0.002, 0.036); lastT = now;
      let moving = false;
      visible.forEach((it) => {
        if (!it.host.isConnected) { visible.delete(it); items.delete(it.tiltEl); return; }
        const trx = it.held ? 0 : it.trx, try_ = it.held ? 0 : it.try_;
        let rem = fdt;
        while (rem > 0) {
          const dt = Math.min(0.004, rem); rem -= dt;
          it.vrx += ((trx - it.rx) * 190 - it.vrx * 20.5) * dt; it.rx += it.vrx * dt;
          it.vry += ((try_ - it.ry) * 190 - it.vry * 20.5) * dt; it.ry += it.vry * dt;
        }
        paint(it);
        if (Math.abs(trx - it.rx) > 0.04 || Math.abs(try_ - it.ry) > 0.04 || Math.abs(it.vrx) > 0.12 || Math.abs(it.vry) > 0.12) {
          moving = true;
        } else {
          it.rx = trx; it.ry = try_; it.vrx = 0; it.vry = 0;
          setWillChange(it, false);
        }
      });
      if (moving) loopRaf = requestAnimationFrame(tick);
      else loopRaf = 0;
    };

    const wake = () => {
      if (loopRaf || !visible.size || document.hidden || isModalOpen() || scrolling) return;
      visible.forEach((it) => setWillChange(it, true));
      lastT = performance.now();
      loopRaf = requestAnimationFrame(tick);
    };
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          for (let i = 0; i < entries.length; i++) {
            const en = entries[i], it = items.get(en.target);
            if (!it) continue;
            if (en.isIntersecting && en.intersectionRatio > 0.05) {
              visible.add(it);
              ensureOrb(it);
              paint(it);
            } else {
              visible.delete(it);
              reset(it);
            }
          }
        }, { threshold: [0, 0.05] })
      : null;

    function register(tiltEl, host, kind, maxDeg, canTilt) {
      if (!tiltEl || !host || items.has(tiltEl)) return;
      const it = {
        tiltEl, host, kind, maxDeg, canTilt, orb: null, held: false,
        opBase: kind === 'btn' ? 0.10 : 0.14, opBoost: kind === 'btn' ? 0.12 : 0.14,
        rx: 0, ry: 0, vrx: 0, vry: 0, trx: 0, try_: 0
      };
      items.set(tiltEl, it);
      if (io) io.observe(tiltEl); else { visible.add(it); ensureOrb(it); paint(it); }

      const onMove = (e) => {
        if (it.held || scrolling || !visible.has(it) || isModalOpen()) return;
        const r = tiltEl.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        const py = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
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

    const scanTargets = () => {
      items.forEach((it, k) => {
        if (!k.isConnected) { if (io) io.unobserve(k); visible.delete(it); items.delete(k); }
      });
      document.querySelectorAll('#repo-carousel .mock-frame').forEach((f) => {
        register(f, f.querySelector('.mock-screen') || f, 'repo', 10, true);
      });
      const upiBox = document.querySelector('#support .upi-box');
      if (upiBox) register(upiBox, upiBox, 'upi', 9, true);
      document.querySelectorAll('#support .upi-actions a.btn, #support .upi-actions button, #upi-copy').forEach((b) => {
        if (items.has(b)) { if (visible.has(items.get(b))) ensureOrb(items.get(b)); }
        else register(b, b, 'btn', 9, false);
      });
    };

    scanTargets();
    const car = document.getElementById('repo-carousel');
    if (car && typeof MutationObserver !== 'undefined') new MutationObserver((muts) => {
      const hasReal = muts.some((m) =>
        [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && !n.classList.contains('m3-aura-clip'))
      );
      if (hasReal) scanTargets();
    }).observe(car, { childList: true, subtree: true });

    const upiAct = document.querySelector('#support .upi-actions');
    if (upiAct && typeof MutationObserver !== 'undefined') new MutationObserver(() => {
      upiAct.querySelectorAll('a.btn, button').forEach((b) => {
        const it = items.get(b);
        if (it && visible.has(it) && !b.querySelector(':scope > .m3-aura-clip')) {
          it.orb = null; ensureOrb(it); paint(it);
        }
      });
    }).observe(upiAct, { childList: true, subtree: true });

    if (typeof MutationObserver !== 'undefined') new MutationObserver(() => {
      clearTimeout(themeTm);
      themeTm = setTimeout(() => {
        cachedPri = null;
        visible.forEach((it) => { applyPalette(it); paint(it); });
      }, 120);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });

    window.addEventListener('scroll', () => {
      scrolling = true;
      clearTimeout(scrollTm);
      scrollTm = setTimeout(() => { scrolling = false; }, 160);
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(loopRaf); loopRaf = 0; visible.forEach(reset); }
    });

    if (window.DeviceOrientationEvent && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      let baseB = null, baseG = null, prevDx = 0, prevDy = 0;
      window.addEventListener('deviceorientation', (e) => {
        if (e.beta == null || e.gamma == null || document.hidden || isModalOpen() || scrolling || !visible.size) return;
        if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
        baseB += (e.beta - baseB) * 0.008;
        baseG += (e.gamma - baseG) * 0.008;
        const dx = (e.beta - baseB) * 0.50;
        const dy = (e.gamma - baseG) * 0.50;
        if (Math.abs(dx - prevDx) < 0.14 && Math.abs(dy - prevDy) < 0.14) return;
        prevDx = dx; prevDy = dy;
        visible.forEach((it) => {
          if (it.held) return;
          it.trx = clamp(-dx, -it.maxDeg, it.maxDeg);
          it.try_ = clamp(dy, -it.maxDeg, it.maxDeg);
        });
        wake();
      }, { passive: true });
    }
  }

  const scheduleStart = () => {
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(startEngine, { timeout: 2200 });
      else startEngine();
    }, 750);
  };
  if (document.readyState === 'complete') scheduleStart();
  else window.addEventListener('load', scheduleStart, { once: true });
})();
