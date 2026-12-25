(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;

  function attachTilt(el, maxDeg = 8) {
    if (!el || el._m3TiltV2) return;
    el._m3TiltV2 = true;
    el.style.willChange = 'transform';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

    const glare = document.createElement('span');
    glare.setAttribute('aria-hidden', 'true');
    glare.style.cssText = 'position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;opacity:0;transition:opacity .28s ease;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.24),transparent 60%)';
    el.appendChild(glare);

    let rx = 0, ry = 0, vrx = 0, vry = 0, trx = 0, try_ = 0, raf = 0, lt = 0, btnHeld = false;
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vrx += ((trx - rx) * 160 - vrx * 16.5) * dt; rx += vrx * dt;
        vry += ((try_ - ry) * 160 - vry * 16.5) * dt; ry += vry * dt;
      }
      el.style.transform = `perspective(720px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      const mag = Math.min(1, Math.hypot(rx, ry) / maxDeg);
      if (mag > 0.04) {
        const gx = 50 + (ry / maxDeg) * 34;
        const gy = 50 - (rx / maxDeg) * 34;
        glare.style.opacity = (mag * 0.85).toFixed(2);
        glare.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%,rgba(255,255,255,.26),transparent 60%)`;
      } else {
        glare.style.opacity = '0';
      }
      if (Math.abs(trx - rx) < 0.03 && Math.abs(try_ - ry) < 0.03 && Math.abs(vrx) < 0.1 && Math.abs(vry) < 0.1) {
        rx = trx; ry = try_; vrx = 0; vry = 0;
        if (rx === 0 && ry === 0) { el.style.transform = ''; glare.style.opacity = '0'; }
        raf = 0;
      } else raf = requestAnimationFrame(step);
    };
    const setTarget = (nx, ny) => {
      if (btnHeld) { nx = 0; ny = 0; }
      trx = nx; try_ = ny;
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a,button,input')) { btnHeld = true; setTarget(0, 0); return; }
      if (e.pointerType === 'touch') {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        setTarget(-py * maxDeg, px * maxDeg);
      }
    }, { passive: true });
    el.addEventListener('pointermove', (e) => {
      if (btnHeld) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      setTarget(-py * maxDeg, px * maxDeg);
    }, { passive: true });
    const reset = () => { btnHeld = false; setTarget(0, 0); };
    el.addEventListener('pointerup', reset, { passive: true });
    el.addEventListener('pointercancel', reset, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });
    el._setTiltTarget = setTarget;
  }

  function init() {
    const targets = [];
    const upiCard = document.querySelector('#support .upi-box') || document.querySelector('#support .card');
    if (upiCard) { attachTilt(upiCard, 7.5); targets.push(upiCard); }

    const bindRepoFrames = () => {
      document.querySelectorAll('#repo-carousel .mock-frame').forEach((f) => {
        if (!f._m3TiltV2) { attachTilt(f, 8.5); targets.push(f); }
      });
    };
    bindRepoFrames();
    const car = document.getElementById('repo-carousel');
    if (car && typeof MutationObserver !== 'undefined') {
      new MutationObserver(bindRepoFrames).observe(car, { childList: true, subtree: true });
    }

    if (window.DeviceOrientationEvent && window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      let baseB = null, baseG = null;
      window.addEventListener('deviceorientation', (e) => {
        if (e.beta == null || e.gamma == null) return;
        if (baseB === null) { baseB = e.beta; baseG = e.gamma; return; }
        baseB += (e.beta - baseB) * 0.015;
        baseG += (e.gamma - baseG) * 0.015;
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const dx = clamp((e.beta - baseB) * 0.36, -8, 8);
        const dy = clamp((e.gamma - baseG) * 0.36, -8, 8);
        for (let i = 0; i < targets.length; i++) {
          const el = targets[i];
          const r = el.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight && el._setTiltTarget) {
            el._setTiltTarget(-dx, dy);
          }
        }
      }, { passive: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
