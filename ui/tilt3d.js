(() => {
  try {
    const mm = window.matchMedia;
    if (mm && mm('(prefers-reduced-motion: reduce)').matches) return;

    const isFine = !!(mm && mm('(hover: hover) and (pointer: fine)').matches);
    const DOE = window.DeviceOrientationEvent;
    const canProbeGyro = !isFine && !!DOE && typeof DOE.requestPermission !== 'function';
    if (!isFine && !canProbeGyro) return;

    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const isFiniteNum = (v) => typeof v === 'number' && isFinite(v);
    const isModalOpen = () => !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');
    const hasClip = (el) => {
      for (let c = el.firstElementChild; c; c = c.nextElementSibling) {
        if (c.classList && c.classList.contains('m3-aura-clip')) return true;
      }
      return false;
    };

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

    const injectStyles = () => {
      if (document.getElementById('m3-aura-css')) return;
      const st = document.createElement('style');
      st.id = 'm3-aura-css';
      st.textContent =
        '.m3-aura-host{isolation:isolate}' +
        '.m3-aura-clip{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:inherit;overflow:hidden;pointer-events:none;z-index:-1}' +
        '.m3-aura-orb{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;opacity:.12;' +
          'background:radial-gradient(ellipse 44% 42% at 50% 50%,var(--ac1,rgba(255,255,255,.35)) 0%,var(--ac2,rgba(255,255,255,.10)) 46%,transparent 95%)}';
      document.head.appendChild(st);
    };

    const readPriRgb = () => {
      const probe = document.createElement('span');
      probe.style.cssText = 'position:fixed;opacity:0;pointer-events:none;color:var(--pri,#9c6eb0)';
      document.body.appendChild(probe);
      const rgb = parseRgb(getComputedStyle(probe).color) || [156, 110, 176];
      probe.remove();
      return rgb;
    };
    const startUpiEngine = () => {
      const upiBox = document.querySelector('#support .upi-box');
      if (!upiBox) return;

      const items = [];
      const seen = new Set();
      const addItem = (el, kind, maxDeg, canTilt) => {
        if (!el || seen.has(el)) return;
        seen.add(el);
        items.push({
          el, kind, maxDeg, canTilt, orb: null, held: false,
          opBase: kind === 'btn' ? 0.10 : 0.14,
          opBoost: kind === 'btn' ? 0.12 : 0.14,
          rx: 0, ry: 0, vrx: 0, vry: 0, trx: 0, try_: 0
        });
      };
      addItem(upiBox, 'upi', 8, true);
      const btnList = document.querySelectorAll('#support .upi-actions a.btn, #support .upi-actions button, #upi-copy');
      for (let i = 0; i < btnList.length; i++) addItem(btnList[i], 'btn', 8, false);

      const REST_NX = 0.42, REST_NY = -0.44;
      let activated = false, inView = false, scrolling = false, gyroBound = false;
      let gyroVerified = false, gyroDead = false, gyroProbeTm = 0, lastGyroAt = 0;
      let loopRaf = 0, lastT = 0, scrollTm = 0, themeTm = 0;
      let baseB = null, baseG = null, prevDx = 0, prevDy = 0;
      let boxRect = null, rectValid = false;

      const applyPaletteAll = () => {
        if (!activated) return;
        const priRgb = readPriRgb();
        const hsl = rgbToHsl(priRgb[0], priRgb[1], priRgb[2]);
        const bs = hsl[1] < 12 ? hsl[1] : clamp(hsl[1] * 1.05, 38, 76);
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!it.orb || !it.el.isConnected) continue;
          const bgRgb = parseRgb(getComputedStyle(it.el).backgroundColor) || [36, 30, 40];
          if (lumOf(bgRgb) > 0.56) {
            it.orb.style.setProperty('--ac1', it.kind === 'btn' ? 'rgba(255,255,255,0.46)' : hslStr(hsl[0], bs * 0.85, 74, 0.34));
            it.orb.style.setProperty('--ac2', hslStr(hsl[0] - 10, bs * 0.72, 66, 0.10));
            it.opBase = it.kind === 'btn' ? 0.10 : 0.12;
            it.opBoost = it.kind === 'btn' ? 0.12 : 0.12;
          } else {
            it.orb.style.setProperty('--ac1', hslStr(hsl[0], bs, clamp(hsl[2] + 12, 62, 74), it.kind === 'btn' ? 0.42 : 0.52));
            it.orb.style.setProperty('--ac2', hslStr(hsl[0] - 10, bs * 0.82, clamp(hsl[2] + 4, 48, 60), 0.15));
            it.opBase = it.kind === 'btn' ? 0.10 : 0.14;
            it.opBoost = it.kind === 'btn' ? 0.12 : 0.14;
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
        if (it.canTilt && it.el) {
          it.el.style.transform = (Math.abs(it.rx) < 0.04 && Math.abs(it.ry) < 0.04)
            ? ''
            : 'perspective(680px) rotateX(' + it.rx.toFixed(2) + 'deg) rotateY(' + it.ry.toFixed(2) + 'deg)';
        }
        if (it.orb) {
          const mag = Math.min(1, Math.hypot(nx, ny));
          const w = Math.min(1, mag * 1.9);
          const gx = REST_NX * (1 - w) + nx * w;
          const gy = REST_NY * (1 - w) + ny * w;
          it.orb.style.transform = 'translate3d(' + (gx * 34).toFixed(1) + '%,' + (gy * 30).toFixed(1) + '%,0)';
          it.orb.style.opacity = (it.opBase + mag * it.opBoost).toFixed(3);
        }
      };

      const setWillChange = (on) => {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.canTilt && it.el) it.el.style.willChange = on ? 'transform' : 'auto';
          if (it.orb) it.orb.style.willChange = on ? 'transform, opacity' : 'auto';
        }
      };
      const resetAll = () => {
        cancelAnimationFrame(loopRaf);
        loopRaf = 0;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          it.rx = 0; it.ry = 0; it.vrx = 0; it.vry = 0; it.trx = 0; it.try_ = 0; it.held = false;
          if (it.canTilt && it.el) it.el.style.transform = '';
          if (activated) paint(it);
        }
        setWillChange(false);
      };

      const tick = (now) => {
        if (!activated || !inView || document.hidden || isModalOpen() || scrolling) {
          loopRaf = 0;
          setWillChange(false);
          return;
        }
        const fdt = clamp((now - lastT) / 1000, 0.002, 0.036);
        lastT = now;
        let moving = false;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!it.el.isConnected) continue;
          const trx = it.held ? 0 : it.trx, try_ = it.held ? 0 : it.try_;
          let rem = fdt;
          while (rem > 0) {
            const dt = Math.min(0.004, rem);
            rem -= dt;
            it.vrx += ((trx - it.rx) * 190 - it.vrx * 20.5) * dt;
            it.rx += it.vrx * dt;
            it.vry += ((try_ - it.ry) * 190 - it.vry * 20.5) * dt;
            it.ry += it.vry * dt;
          }
          paint(it);
          if (Math.abs(trx - it.rx) > 0.05 || Math.abs(try_ - it.ry) > 0.05 || Math.abs(it.vrx) > 0.14 || Math.abs(it.vry) > 0.14) {
            moving = true;
          } else {
            it.rx = trx; it.ry = try_; it.vrx = 0; it.vry = 0;
            paint(it);
          }
        }
        if (moving) loopRaf = requestAnimationFrame(tick);
        else { loopRaf = 0; setWillChange(false); }
      };

      const wake = () => {
        if (!activated || !inView || loopRaf || document.hidden || isModalOpen() || scrolling) return;
        setWillChange(true);
        lastT = performance.now();
        loopRaf = requestAnimationFrame(tick);
      };

      const activate = () => {
        if (activated) return;
        activated = true;
        injectStyles();
        for (let i = 0; i < items.length; i++) ensureOrb(items[i]);
        applyPaletteAll();
        for (let i = 0; i < items.length; i++) paint(items[i]);

        if (typeof MutationObserver !== 'undefined') {
          const upiAct = document.querySelector('#support .upi-actions');
          if (upiAct) {
            new MutationObserver(() => {
              let restored = false;
              for (let i = 0; i < items.length; i++) {
                const it = items[i];
                if (it.kind === 'btn' && it.el.isConnected && !hasClip(it.el)) {
                  it.orb = null; ensureOrb(it); restored = true;
                }
              }
              if (restored) {
                applyPaletteAll();
                for (let i = 0; i < items.length; i++) paint(items[i]);
              }
            }).observe(upiAct, { childList: true, subtree: true });
          }
          new MutationObserver(() => {
            clearTimeout(themeTm);
            themeTm = setTimeout(() => {
              if (inView) {
                applyPaletteAll();
                for (let i = 0; i < items.length; i++) paint(items[i]);
              }
            }, 140);
          }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
        }
      };

      const setAllTargets = (nx, ny) => {
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.held) continue;
          it.trx = clamp(nx, -it.maxDeg, it.maxDeg);
          it.try_ = clamp(ny, -it.maxDeg, it.maxDeg);
        }
        wake();
      };
      const detachGyro = () => {
        clearTimeout(gyroProbeTm);
        if (!gyroBound) return;
        gyroBound = false;
        try { window.removeEventListener('deviceorientation', onGyro); } catch (_) {}
      };

      const scheduleGyroProbe = () => {
        clearTimeout(gyroProbeTm);
        gyroProbeTm = setTimeout(() => {
          if (gyroVerified || !inView || gyroDead) return;
          if (document.hidden || scrolling || isModalOpen()) { scheduleGyroProbe(); return; }
          gyroDead = true;
          detachGyro();
        }, 2200);
      };

      const onGyro = (e) => {
        try {
          if (!e || !isFiniteNum(e.beta) || !isFiniteNum(e.gamma)) return;
          if (!inView || document.hidden || isModalOpen() || scrolling) return;
          const now = performance.now();
          if (gyroVerified && now - lastGyroAt < 32) return;
          lastGyroAt = now;
          if (!gyroVerified) {
            gyroVerified = true;
            clearTimeout(gyroProbeTm);
            activate();
          }
          if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
          baseB += (e.beta - baseB) * 0.008;
          baseG += (e.gamma - baseG) * 0.008;
          const dx = (e.beta - baseB) * 0.48;
          const dy = (e.gamma - baseG) * 0.48;
          if (Math.abs(dx - prevDx) < 0.18 && Math.abs(dy - prevDy) < 0.18) return;
          prevDx = dx; prevDy = dy;
          setAllTargets(-dx, dy);
        } catch (_) {
          gyroDead = true;
          detachGyro();
          resetAll();
        }
      };

      const attachGyro = () => {
        if (!canProbeGyro || gyroDead || gyroBound) return;
        baseB = null; baseG = null; prevDx = 0; prevDy = 0; lastGyroAt = 0;
        try {
          window.addEventListener('deviceorientation', onGyro, { passive: true });
          gyroBound = true;
          if (!gyroVerified) scheduleGyroProbe();
        } catch (_) {
          gyroDead = true;
        }
      };

      if (isFine) {
        const readRect = () => {
          boxRect = upiBox.getBoundingClientRect();
          rectValid = !!(boxRect.width && boxRect.height);
        };
        upiBox.addEventListener('pointerenter', () => {
          if (!inView || isModalOpen()) return;
          activate(); readRect();
        }, { passive: true });
        upiBox.addEventListener('pointerdown', (e) => {
          if (e.target && e.target.closest('a,button,input')) {
            items[0].held = true; items[0].trx = 0; items[0].try_ = 0; wake();
          }
        }, { passive: true });
        upiBox.addEventListener('pointermove', (e) => {
          if (!activated || scrolling || !inView || isModalOpen()) return;
          if (!rectValid) readRect();
          if (!rectValid) return;
          const px = clamp(((e.clientX - boxRect.left) / boxRect.width) * 2 - 1, -1, 1);
          const py = clamp(((e.clientY - boxRect.top) / boxRect.height) * 2 - 1, -1, 1);
          setAllTargets(-py * 8, px * 8);
        }, { passive: true });
        const releaseMouse = () => {
          rectValid = false; items[0].held = false; setAllTargets(0, 0);
        };
        upiBox.addEventListener('pointerup', () => { items[0].held = false; }, { passive: true });
        upiBox.addEventListener('pointercancel', releaseMouse, { passive: true });
        upiBox.addEventListener('pointerleave', releaseMouse, { passive: true });
      }

      const handleView = (vis) => {
        if (vis === inView) return;
        inView = vis;
        rectValid = false;
        if (inView) {
          if (isFine) { activate(); applyPaletteAll(); for (let i = 0; i < items.length; i++) paint(items[i]); }
          else attachGyro();
        } else {
          detachGyro();
          resetAll();
        }
      };

      if (typeof IntersectionObserver !== 'undefined') {
        const io = new IntersectionObserver((entries) => {
          const en = entries[0];
          handleView(!!(en && en.isIntersecting && en.intersectionRatio > 0.05));
        }, { threshold: [0, 0.05] });
        io.observe(upiBox);
      } else {
        handleView(true);
      }

      window.addEventListener('scroll', () => {
        scrolling = true; rectValid = false;
        clearTimeout(scrollTm);
        scrollTm = setTimeout(() => { scrolling = false; }, 140);
      }, { passive: true });
      window.addEventListener('resize', () => { rectValid = false; }, { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { detachGyro(); resetAll(); }
        else if (inView && !isFine) attachGyro();
      });
      window.addEventListener('pagehide', () => { detachGyro(); resetAll(); }, { passive: true });
    };

    const scheduleStart = () => {
      setTimeout(() => {
        if ('requestIdleCallback' in window) requestIdleCallback(startUpiEngine, { timeout: 2200 });
        else startUpiEngine();
      }, 800);
    };
    if (document.readyState === 'complete') scheduleStart();
    else window.addEventListener('load', scheduleStart, { once: true });
  } catch (_) {}
})();
