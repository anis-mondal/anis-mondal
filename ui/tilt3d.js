(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;

  const visibleSet = new Set();
  const targets = new Set();
  const isModalOpen = () => !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');

  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((entries) => {
        for (let i = 0; i < entries.length; i++) {
          const en = entries[i];
          const el = en.target;
          if (en.isIntersecting && en.intersectionRatio > 0.05) {
            visibleSet.add(el);
          } else {
            visibleSet.delete(el);
            if (el._resetTiltInstant) el._resetTiltInstant();
          }
        }
      }, { threshold: [0, 0.05, 0.2], rootMargin: '0px' })
    : null;

  function isElementVisible(el) {
    if (!el || !el.isConnected || document.hidden || isModalOpen()) return false;
    if (io) return visibleSet.has(el);
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  }

  function attachTilt(el, maxDeg = 11.5) {
    if (!el || el._m3TiltV3) return;
    el._m3TiltV3 = true;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

    let glare = el.querySelector('.m3-tilt-glare');
    if (!glare) {
      glare = document.createElement('span');
      glare.className = 'm3-tilt-glare';
      glare.setAttribute('aria-hidden', 'true');
      glare.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;opacity:0;transition:opacity .22s ease;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.32),transparent 58%)';
      el.appendChild(glare);
    }

    let rx = 0, ry = 0, vrx = 0, vry = 0, trx = 0, try_ = 0, raf = 0, lt = 0, btnHeld = false;

    const resetInstant = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      rx = 0; ry = 0; vrx = 0; vry = 0; trx = 0; try_ = 0; btnHeld = false;
      el.style.transform = '';
      el.style.willChange = 'auto';
      glare.style.opacity = '0';
    };

    const step = (now) => {
      if (!isElementVisible(el)) { resetInstant(); return; }
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vrx += ((trx - rx) * 260 - vrx * 18) * dt; rx += vrx * dt;
        vry += ((try_ - ry) * 260 - vry * 18) * dt; ry += vry * dt;
      }
      el.style.transform = `perspective(560px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      const mag = Math.min(1, Math.hypot(rx, ry) / maxDeg);
      if (mag > 0.03) {
        const gx = 50 + (ry / maxDeg) * 38;
        const gy = 50 - (rx / maxDeg) * 38;
        glare.style.opacity = (mag * 0.92).toFixed(2);
        glare.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%,rgba(255,255,255,.32),transparent 58%)`;
      } else {
        glare.style.opacity = '0';
      }
      if (Math.abs(trx - rx) < 0.03 && Math.abs(try_ - ry) < 0.03 && Math.abs(vrx) < 0.1 && Math.abs(vry) < 0.1) {
        rx = trx; ry = try_; vrx = 0; vry = 0;
        if (rx === 0 && ry === 0) {
          el.style.transform = '';
          el.style.willChange = 'auto';
          glare.style.opacity = '0';
        }
        raf = 0;
      } else {
        raf = requestAnimationFrame(step);
      }
    };
    const setTarget = (nx, ny) => {
      if (!isElementVisible(el)) { resetInstant(); return; }
      if (btnHeld) { nx = 0; ny = 0; }
      trx = nx; try_ = ny;
      if (!raf) {
        el.style.willChange = 'transform';
        lt = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const tiltFromPointer = (e) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      setTarget(-py * maxDeg, px * maxDeg);
    };

    el.addEventListener('pointerdown', (e) => {
      if (!isElementVisible(el)) return;
      if (e.target.closest('a,button,input')) { btnHeld = true; setTarget(0, 0); return; }
      if (e.pointerType === 'touch') tiltFromPointer(e);
    }, { passive: true });
    el.addEventListener('pointermove', (e) => {
      if (btnHeld || !isElementVisible(el)) return;
      tiltFromPointer(e);
    }, { passive: true });
    const reset = () => { btnHeld = false; setTarget(0, 0); };
    el.addEventListener('pointerup', reset, { passive: true });
    el.addEventListener('pointercancel', reset, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });

    el._setTiltTarget = setTarget;
    el._resetTiltInstant = resetInstant;
    el._maxTiltDeg = maxDeg;
    targets.add(el);
    if (io) io.observe(el);
  }

  function pruneDisconnected() {
    targets.forEach((el) => {
      if (!el.isConnected) {
        if (el._resetTiltInstant) el._resetTiltInstant();
        if (io) io.unobserve(el);
        visibleSet.delete(el);
        targets.delete(el);
      }
    });
  }

  function init() {
    const upiCard = document.querySelector('#support .upi-box') || document.querySelector('#support .card');
    if (upiCard) attachTilt(upiCard, 11);

    const bindRepoFrames = () => {
      pruneDisconnected();
      document.querySelectorAll('#repo-carousel .mock-frame').forEach((f) => {
        if (!f._m3TiltV3) attachTilt(f, 12.5);
      });
    };
    bindRepoFrames();
    const car = document.getElementById('repo-carousel');
    if (car && typeof MutationObserver !== 'undefined') {
      new MutationObserver(bindRepoFrames).observe(car, { childList: true, subtree: true });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) targets.forEach((el) => el._resetTiltInstant());
    });

    if (window.DeviceOrientationEvent && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      let baseB = null, baseG = null;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      window.addEventListener('deviceorientation', (e) => {
        if (e.beta == null || e.gamma == null || document.hidden || isModalOpen()) return;
        if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
        baseB += (e.beta - baseB) * 0.008;
        baseG += (e.gamma - baseG) * 0.008;
        const dx = (e.beta - baseB) * 0.56;
        const dy = (e.gamma - baseG) * 0.56;

        if (io) {
          visibleSet.forEach((el) => {
            if (!el.isConnected) { visibleSet.delete(el); targets.delete(el); return; }
            const mx = el._maxTiltDeg || 11;
            el._setTiltTarget(clamp(-dx, -mx, mx), clamp(dy, -mx, mx));
          });
        } else {
          targets.forEach((el) => {
            if (isElementVisible(el)) {
              const mx = el._maxTiltDeg || 11;
              el._setTiltTarget(clamp(-dx, -mx, mx), clamp(dy, -mx, mx));
            } else {
              el._resetTiltInstant();
            }
          });
        }
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
