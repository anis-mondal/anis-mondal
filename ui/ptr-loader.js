(() => {
  if (window.__m3PtrInit) return;

  // Dynamic feature detection: ONLY activate on touch browsers supporting overscroll-behavior-y: contain
  const supportsOverscroll = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('overscroll-behavior-y', 'contain');
  const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsOverscroll || !hasTouch || reducedMotion) return;

  window.__m3PtrInit = true;

  const st = document.createElement('style');
  st.id = 'm3-ptr-css';
  st.textContent =
    'html,body{overscroll-behavior-y:contain!important}' +
    '#m3-ptr-wrap{position:fixed;top:0;left:50%;z-index:9990;width:52px;height:52px;margin-left:-26px;border-radius:50%;display:grid;place-items:center;pointer-events:none;opacity:0;transform:translate3d(0,-66px,0) scale(.65);background:color-mix(in srgb,var(--pri,#78527c) 14%,var(--surf-highest,#2b242c));border:1.5px solid color-mix(in srgb,var(--pri,#78527c) 24%,transparent);box-shadow:0 8px 24px rgba(0,0,0,.22),0 2px 6px rgba(0,0,0,.14);will-change:transform,opacity}' +
    '#m3-ptr-wrap svg{width:30px;height:30px;display:block;overflow:visible;will-change:transform}' +
    '#m3-ptr-shape{fill:var(--pri,#d0bcff)}';
  document.head.appendChild(st);

  const wrap = document.createElement('div');
  wrap.id = 'm3-ptr-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = '<svg viewBox="0 0 100 100"><path id="m3-ptr-shape" d=""></path></svg>';
  document.body.appendChild(wrap);

  const svgEl = wrap.querySelector('svg');
  const pathEl = wrap.querySelector('#m3-ptr-shape');

  // 7 authentic Material 3 Expressive 64-vertex polar shapes (seamless morphing)
  const N = 64, TAU = Math.PI * 2;
  const SHAPE_NAMES = ['cookie10', 'scallop9', 'pentagon', 'oval', 'gem', 'clover7', 'clover4'];

  function buildContour(kind) {
    const out = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      let r = 0.9;
      if (kind === 'cookie10') r = 0.86 + 0.14 * Math.cos(10 * t);
      else if (kind === 'scallop9') r = 0.87 + 0.13 * Math.cos(9 * t);
      else if (kind === 'pentagon') r = 0.84 + 0.12 * Math.cos(5 * t - Math.PI / 2) + 0.02 * Math.cos(10 * t);
      else if (kind === 'oval') {
        const ct = Math.cos(t), sn = Math.sin(t);
        r = 1 / Math.sqrt((ct / 0.72) ** 2 + sn * sn);
      } else if (kind === 'gem') r = 0.88 + 0.09 * Math.cos(6 * t) + 0.015 * Math.cos(12 * t);
      else if (kind === 'clover7') r = 0.84 + 0.16 * Math.cos(7 * t);
      else if (kind === 'clover4') r = 0.76 + 0.24 * Math.cos(4 * t);
      out[i * 2] = 50 + r * 38 * Math.cos(t);
      out[i * 2 + 1] = 50 + r * 38 * Math.sin(t);
    }
    return out;
  }

  const CONTOURS = SHAPE_NAMES.map(buildContour);

  function springEase(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.exp(-6.2 * u) * Math.cos(8.4 * u);
  }

  function renderMorph(idxA, idxB, t) {
    const a = CONTOURS[idxA % CONTOURS.length];
    const b = CONTOURS[idxB % CONTOURS.length];
    const e = springEase(t);
    let d = '';
    for (let i = 0; i < N; i++) {
      const x = a[i * 2] + (b[i * 2] - a[i * 2]) * e;
      const y = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * e;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    pathEl.setAttribute('d', d + 'Z');
  }

  renderMorph(0, 0, 0);

  let pulling = false, refreshing = false, crossed = false;
  let startY = 0, startX = 0, pullDist = 0, rafId = 0, spinStart = 0;
  const THRESH = 64, REST_Y = 74;

  function modalOpen() {
    if (document.querySelector('dialog[open]')) return true;
    return document.querySelectorAll('.modal.open, .sheet.open, #gh-modal.open, #settings-dlg.open').length > 0;
  }

  function setContainerPos(y, sc, op) {
    wrap.style.opacity = op.toFixed(3);
    wrap.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
  }

  function startMorphLoop() {
    spinStart = performance.now();
    const STEP_MS = 640;
    const tick = (now) => {
      if (!refreshing) return;
      const el = now - spinStart;
      const step = Math.floor(el / STEP_MS);
      const frac = (el % STEP_MS) / STEP_MS;
      renderMorph(step, step + 1, frac);
      const rot = (el * 0.14) + (step * 42) + springEase(frac) * 42;
      svgEl.style.transform = `rotate(${rot.toFixed(1)}deg)`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function animateRetract(fromY, onDone) {
    const t0 = performance.now(), dur = 320;
    const step = (now) => {
      const u = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - u, 3);
      setContainerPos(fromY + (-66 - fromY) * e, 1 - 0.35 * e, 1 - e);
      if (u < 1) requestAnimationFrame(step);
      else {
        setContainerPos(-66, 0.65, 0);
        if (onDone) onDone();
      }
    };
    requestAnimationFrame(step);
  }

  async function runRefresh() {
    refreshing = true;
    wrap.style.transition = 'transform 340ms cubic-bezier(0.34,1.45,0.64,1), opacity 220ms ease';
    setContainerPos(REST_Y, 1, 1);
    setTimeout(() => { wrap.style.transition = ''; }, 360);
    startMorphLoop();

    let shouldReload = false;
    const minWait = new Promise((r) => setTimeout(r, 1750));
    const checkFresh = (async () => {
      try {
        if (navigator.serviceWorker) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.update().catch(() => {});
            if (reg.waiting || reg.installing) shouldReload = true;
          }
        }
        const res = await fetch(location.href, { cache: 'no-store' });
        if (res && res.ok) {
          const txt = await res.text();
          if (Math.abs(txt.length - document.documentElement.outerHTML.length) > 1200) shouldReload = true;
        }
      } catch (_) {}
    })();

    await Promise.race([Promise.all([minWait, checkFresh]), new Promise((r) => setTimeout(r, 3200))]);

    refreshing = false;
    cancelAnimationFrame(rafId);
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}

    animateRetract(REST_Y, () => {
      if (shouldReload) location.reload();
    });
  }

  window.addEventListener('touchstart', (e) => {
    if (refreshing || e.touches.length !== 1 || window.scrollY > 1 || modalOpen()) return;
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    pullDist = 0; pulling = true; crossed = false;
    wrap.style.transition = '';
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!pulling || refreshing || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - startY;
    const dx = Math.abs(e.touches[0].clientX - startX);
    if (window.scrollY > 1 || dy <= 0 || (pullDist === 0 && dx > dy)) {
      if (pullDist === 0) pulling = false;
      return;
    }
    pullDist = 96 * (1 - Math.exp(-dy / 145));
    const prog = Math.min(1, pullDist / THRESH);
    setContainerPos(-52 + pullDist * 1.42, 0.62 + 0.38 * prog, Math.min(1, prog * 1.25));
    renderMorph(2, 0, prog);
    svgEl.style.transform = `rotate(${(pullDist * 2.4).toFixed(1)}deg)`;
    if (prog >= 1 && !crossed) {
      crossed = true;
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
    } else if (prog < 0.92) crossed = false;
  }, { passive: true });

  function finishPull() {
    if (!pulling) return;
    pulling = false;
    if (pullDist >= THRESH) runRefresh();
    else if (pullDist > 2) animateRetract(-52 + pullDist * 1.42);
    pullDist = 0;
  }

  window.addEventListener('touchend', finishPull, { passive: true });
  window.addEventListener('touchcancel', finishPull, { passive: true });
})();
