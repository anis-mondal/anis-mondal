(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) return;

  function attachTilt(el, maxDeg = 5.5) {
    if (!el || el._m3Tilt) return;
    el._m3Tilt = true;
    el.style.transformStyle = 'preserve-3d';
    el.style.willChange = 'transform';

    let rx = 0, ry = 0, vrx = 0, vry = 0, trx = 0, try_ = 0, raf = 0, lt = 0;
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vrx += ((trx - rx) * 160 - vrx * 18) * dt; rx += vrx * dt;
        vry += ((try_ - ry) * 160 - vry * 18) * dt; ry += vry * dt;
      }
      el.style.transform = `perspective(900px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
      if (Math.abs(trx - rx) < 0.02 && Math.abs(try_ - ry) < 0.02 && Math.abs(vrx) < 0.08 && Math.abs(vry) < 0.08) {
        rx = trx; ry = try_; vrx = 0; vry = 0;
        el.style.transform = (rx === 0 && ry === 0) ? '' : `perspective(900px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
        raf = 0;
      } else raf = requestAnimationFrame(step);
    };
    const setTarget = (nx, ny) => {
      trx = nx; try_ = ny;
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };

    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = ((e.clientX - r.left) / r.width) * 2 - 1;
      const py = ((e.clientY - r.top) / r.top ? (e.clientY - r.top) / r.height : 0) * 2 - 1;
      setTarget(-py * maxDeg, px * maxDeg);
    }, { passive: true });
    el.addEventListener('pointerleave', () => setTarget(0, 0), { passive: true });
    el._setTiltTarget = setTarget;
  }

  function init() {
    const targets = [];
    const upiCard = document.querySelector('#support .upi-box') || document.querySelector('#support .card');
    if (upiCard) { attachTilt(upiCard, 5); targets.push(upiCard); }

    const bindRepoFrames = () => {
      document.querySelectorAll('#repo-carousel .mock-frame').forEach((f) => {
        if (!f._m3Tilt) { attachTilt(f, 5.5); targets.push(f); }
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
        const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
        const dx = clamp((e.beta - baseB) * 0.16, -4.5, 4.5);
        const dy = clamp((e.gamma - baseG) * 0.16, -4.5, 4.5);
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
