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
    '#m3-ptr-wrap{position:fixed;top:0;left:50%;z-index:9990;width:58px;height:58px;margin-left:-29px;border-radius:50%;display:grid;place-items:center;pointer-events:none;opacity:0;border:none!important;outline:none!important;background:color-mix(in srgb,var(--pri,#78527c) 14%,color-mix(in srgb,var(--surf-high,#f1e5ee) 72%,transparent));backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);box-shadow:0 10px 28px color-mix(in srgb,var(--pri,#000) 20%,rgba(0,0,0,.14)),0 2px 8px rgba(0,0,0,.09);transform:translate3d(0,-76px,0) scale(.6);will-change:transform,opacity}' +
    '[data-theme="dark"] #m3-ptr-wrap{background:color-mix(in srgb,var(--pri,#d0bcff) 16%,color-mix(in srgb,var(--surf-high,#251f25) 70%,transparent));box-shadow:0 12px 32px rgba(0,0,0,.44),0 2px 10px color-mix(in srgb,var(--pri,#d0bcff) 18%,transparent)}' +
    '#m3-ptr-aura{position:absolute;inset:-6px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(circle,color-mix(in srgb,var(--pri,#78527c) 38%,transparent) 0%,transparent 72%);transform:scale(.75);will-change:transform,opacity}' +
    '#m3-ptr-wrap svg{position:relative;z-index:1;width:42px;height:42px;display:block;overflow:visible;will-change:transform}' +
    '#m3-ptr-shape{fill:var(--pri,#78527c)}';
  document.head.appendChild(st);

  const wrap = document.createElement('div');
  wrap.id = 'm3-ptr-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = '<div id="m3-ptr-aura"></div><svg viewBox="0 0 100 100"><path id="m3-ptr-shape" d=""></path></svg>';
  document.body.appendChild(wrap);

  const auraEl = wrap.querySelector('#m3-ptr-aura');
  const svgEl = wrap.querySelector('svg');
  const pathEl = wrap.querySelector('#m3-ptr-shape');

  // 7 iconic Material 3 Expressive shapes on unified 96-vertex polar contour (bold r_max = 44.5)
  const N = 96, TAU = Math.PI * 2;
  const SHAPE_NAMES = ['softBurst', 'clover4', 'pill', 'pentagon', 'diamond', 'flower6', 'squircle'];

  function superellipseR(t, n, a, b) {
    const c = Math.abs(Math.cos(t)) / a, s = Math.abs(Math.sin(t)) / b;
    return 1 / Math.pow(Math.pow(c, n) + Math.pow(s, n), 1 / n);
  }
  function roundedPolyR(t, sides, roundness, rot) {
    const a = t + rot, sec = TAU / sides;
    const loc = (((a % sec) + sec) % sec) - sec * 0.5;
    const pr = Math.cos(Math.PI / sides) / Math.cos(loc);
    const p = 1 / Math.max(0.05, roundness);
    return Math.pow((Math.pow(pr, -p) + Math.pow(1.02, -p)) * 0.5, -1 / p);
  }
  function buildContour(kind) {
    const rawX = new Float32Array(N), rawY = new Float32Array(N);
    let maxR = 0;
    for (let i = 0; i < N; i++) {
      const t = (i / N) * TAU;
      let r = 0.92;
      if (kind === 'softBurst') r = 0.85 + 0.14 * Math.cos(8 * t);
      else if (kind === 'clover4') r = 0.78 + 0.21 * Math.cos(4 * t);
      else if (kind === 'pill') r = superellipseR(t, 4.4, 1.0, 0.62);
      else if (kind === 'pentagon') r = roundedPolyR(t, 5, 0.18, -Math.PI * 0.5);
      else if (kind === 'diamond') r = superellipseR(t, 1.18, 1.0, 1.0);
      else if (kind === 'flower6') r = 0.83 + 0.16 * Math.cos(6 * t);
      else if (kind === 'squircle') r = superellipseR(t, 3.8, 0.96, 0.96);
      const x = r * Math.cos(t), y = r * Math.sin(t);
      rawX[i] = x; rawY[i] = y;
      const d = Math.hypot(x, y);
      if (d > maxR) maxR = d;
    }
    const out = new Float32Array(N * 2), sc = 44.5 / (maxR || 1);
    for (let i = 0; i < N; i++) {
      out[i * 2] = 50 + rawX[i] * sc;
      out[i * 2 + 1] = 50 + rawY[i] * sc;
    }
    return out;
  }

  const CONTOURS = SHAPE_NAMES.map(buildContour);

  function morphSpring(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return 1 - Math.exp(-5.8 * u) * Math.cos(7.8 * u);
  }

  function renderMorph(idxA, idxB, u) {
    const a = CONTOURS[((idxA % CONTOURS.length) + CONTOURS.length) % CONTOURS.length];
    const b = CONTOURS[((idxB % CONTOURS.length) + CONTOURS.length) % CONTOURS.length];
    const e = morphSpring(u);
    let d = '';
    for (let i = 0; i < N; i++) {
      const x = a[i * 2] + (b[i * 2] - a[i * 2]) * e;
      const y = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * e;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    pathEl.setAttribute('d', d + 'Z');
  }

  function pulseAura(strength = 1) {
    if (!auraEl || typeof auraEl.animate !== 'function') return;
    try {
      auraEl.animate(
        [
          { opacity: 0.0, transform: 'scale(0.78)' },
          { opacity: 0.78 * strength, transform: `scale(${(1.22 + 0.14 * strength).toFixed(2)})` },
          { opacity: 0.0, transform: `scale(${(1.48 + 0.15 * strength).toFixed(2)})` }
        ],
        { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    } catch (_) {}
  }

  let baseHtmlSig = null;
  (async () => {
    try {
      const r = await fetch(location.href, { cache: 'no-cache' });
      if (r && r.ok) baseHtmlSig = r.headers.get('etag') || r.headers.get('last-modified') || String((await r.text()).length);
    } catch (_) {}
  })();

  // Single Unified Spring-Physics State Machine (Zero race conditions, zero freezes)
  const HIDE_Y = -76, REST_Y = 78, THRESH = 64, STEP_MS = 620;
  let state = 'idle';
  let y = HIDE_Y, vy = 0, sc = 0.6, vsc = 0, op = 0;
  let tgtY = HIDE_Y, tgtSc = 0.6, tgtOp = 0;
  let stretch = 0;
  let startY = 0, startX = 0, pullDist = 0, crossed = false;
  let spinStart = 0, pullRot = 0, curShapeA = 6, curShapeB = 0, curMorphU = 0;
  let rafId = 0, lastT = 0, refreshSeq = 0;

  renderMorph(6, 6, 0);

  function modalOpen() {
    if (document.querySelector('dialog[open]')) return true;
    return document.querySelectorAll('.modal.open, .sheet.open, #gh-modal.open, #settings-dlg.open').length > 0;
  }

  function ensureLoop() {
    if (rafId) return;
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    const fdt = Math.min(0.036, Math.max(0.002, (now - lastT) / 1000));
    lastT = now;

    const ky = state === 'pulling' ? 320 : (state === 'refreshing' ? 210 : (state === 'completing' ? 260 : 240));
    const dy = state === 'pulling' ? 28  : (state === 'refreshing' ? 16.5 : (state === 'completing' ? 15  : 24));
    const ks = state === 'completing' ? 260 : 220;
    const ds = state === 'completing' ? 13.5 : 16;

    let rem = fdt;
    while (rem > 0) {
      const dt = Math.min(0.004, rem);
      rem -= dt;
      vy += ((tgtY - y) * ky - vy * dy) * dt;
      y += vy * dt;
      vsc += ((tgtSc - sc) * ks - vsc * ds) * dt;
      sc += vsc * dt;
    }

    op += (tgtOp - op) * Math.min(1, fdt * 14);
    const tgtStretch = state === 'pulling' ? Math.min(0.11, Math.max(0, (pullDist - THRESH * 0.55) / 360)) : 0;
    stretch += (tgtStretch - stretch) * Math.min(1, fdt * 12);

    const sx = Math.max(0.45, sc * (1 - stretch * 0.65));
    const sy = Math.max(0.45, sc * (1 + stretch));
    wrap.style.opacity = Math.max(0, Math.min(1, op)).toFixed(3);
    wrap.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale3d(${sx.toFixed(4)},${sy.toFixed(4)},1)`;

    if (state === 'refreshing') {
      const el = now - spinStart;
      const step = Math.floor(el / STEP_MS);
      const frac = (el % STEP_MS) / STEP_MS;
      curShapeA = step; curShapeB = step + 1; curMorphU = frac;
      renderMorph(step, step + 1, frac);
      const rot = (el * 0.14) + (step * 48) + morphSpring(frac) * 48;
      const beat = 1 + 0.055 * Math.sin(frac * Math.PI);
      svgEl.style.transform = `rotate(${rot.toFixed(1)}deg) scale(${beat.toFixed(3)})`;
    } else if (state === 'pulling') {
      const prog = Math.min(1, pullDist / THRESH);
      renderMorph(6, 0, prog);
      svgEl.style.transform = `rotate(${pullRot.toFixed(1)}deg)`;
    } else if (state === 'completing') {
      renderMorph(curShapeB, 0, 1);
    }

    const settled = state === 'retracting' && Math.abs(HIDE_Y - y) < 0.8 && Math.abs(vy) < 4 && op < 0.02;
    if (settled) {
      state = 'idle';
      y = HIDE_Y; vy = 0; sc = 0.6; vsc = 0; op = 0; stretch = 0;
      wrap.style.opacity = '0';
      wrap.style.transform = `translate3d(0,${HIDE_Y}px,0) scale(.6)`;
      rafId = 0;
      return;
    }

    if (state !== 'idle') rafId = requestAnimationFrame(tick);
    else rafId = 0;
  }

  async function runRefresh() {
    const mySeq = ++refreshSeq;
    state = 'refreshing';
    tgtY = REST_Y; tgtSc = 1.0; tgtOp = 1.0;
    vsc += 5.2; vy -= 90;
    spinStart = performance.now();
    pulseAura(0.9);
    ensureLoop();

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
          const sig = res.headers.get('etag') || res.headers.get('last-modified') || String((await res.text()).length);
          if (baseHtmlSig && sig !== baseHtmlSig) shouldReload = true;
        }
      } catch (_) {}
    })();

    await Promise.race([Promise.all([minWait, checkFresh]), new Promise((r) => setTimeout(r, 3200))]);
    if (mySeq !== refreshSeq || state !== 'refreshing') return;

    state = 'completing';
    tgtSc = 1.14; vsc += 6.0;
    pulseAura(1.1);
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}

    await new Promise((r) => setTimeout(r, 240));
    if (mySeq !== refreshSeq) return;

    state = 'retracting';
    tgtY = HIDE_Y; tgtSc = 0.58; tgtOp = 0;
    ensureLoop();

    if (shouldReload) {
      setTimeout(() => { if (mySeq === refreshSeq) location.reload(); }, 280);
    }
  }

  window.addEventListener('touchstart', (e) => {
    if (state === 'refreshing' || state === 'completing') return;
    if (e.touches.length !== 1 || window.scrollY > 1 || modalOpen()) return;
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    pullDist = 0; crossed = false;
    state = 'pulling';
    ensureLoop();
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (state !== 'pulling' || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - startY;
    const dx = Math.abs(e.touches[0].clientX - startX);
    if (window.scrollY > 1 || dy <= 0 || (pullDist === 0 && dx > dy)) {
      if (pullDist === 0) {
        state = 'retracting';
        tgtY = HIDE_Y; tgtSc = 0.6; tgtOp = 0;
      }
      return;
    }
    if (dy > 3 && e.cancelable) e.preventDefault();
    pullDist = 104 * (1 - Math.exp(-dy / 140));
    const prog = Math.min(1, pullDist / THRESH);
    tgtY = -54 + pullDist * 1.44;
    tgtSc = 0.64 + 0.36 * prog;
    tgtOp = Math.min(1, prog * 1.3);
    pullRot = pullDist * 2.5;
    if (prog >= 1 && !crossed) {
      crossed = true;
      vsc += 6.2;
      pulseAura(0.85);
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (_) {}
    } else if (prog < 0.90) crossed = false;
  }, { passive: false });

  function finishPull() {
    if (state !== 'pulling') return;
    if (pullDist >= THRESH) runRefresh();
    else {
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.58; tgtOp = 0;
      ensureLoop();
    }
    pullDist = 0;
  }

  window.addEventListener('touchend', finishPull, { passive: true });
  window.addEventListener('touchcancel', () => {
    if (state === 'pulling') {
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.58; tgtOp = 0;
      pullDist = 0;
      ensureLoop();
    }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state !== 'idle') {
      refreshSeq++;
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.58; tgtOp = 0;
      pullDist = 0;
      ensureLoop();
    }
  });
})();
