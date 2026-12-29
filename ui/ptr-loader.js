(() => {
  if (window.__m3PtrInit) return;

  // Dynamic feature detection: ONLY activate on touch browsers supporting overscroll-behavior-y: contain
  const supportsOverscroll = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('overscroll-behavior-y', 'contain');
  const hasTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsOverscroll || !hasTouch || reducedMotion) return;

  window.__m3PtrInit = true;

  // Borderless translucent blur circle (lower dark-mode brightness, zero border/rim)
  const st = document.createElement('style');
  st.id = 'm3-ptr-css';
  st.textContent =
    'html,body{overscroll-behavior-y:contain!important}' +
    '#m3-ptr-wrap{position:fixed;top:0;left:50%;z-index:9990;width:50px;height:50px;margin-left:-25px;border-radius:50%;display:grid;place-items:center;pointer-events:none;opacity:0;border:none!important;outline:none!important;background:color-mix(in srgb,var(--pri,#78527c) 12%,rgba(255,255,255,.38));backdrop-filter:blur(11px) saturate(145%);-webkit-backdrop-filter:blur(11px) saturate(145%);box-shadow:0 6px 20px rgba(0,0,0,.12),0 2px 6px rgba(0,0,0,.06);transform:translate3d(0,-68px,0) scale(.72);will-change:transform,opacity}' +
    '[data-theme="dark"] #m3-ptr-wrap{background:color-mix(in srgb,var(--pri,#d0bcff) 18%,rgba(28,22,36,.40));backdrop-filter:blur(11px) saturate(145%);-webkit-backdrop-filter:blur(11px) saturate(145%);box-shadow:0 8px 24px rgba(0,0,0,.40),0 2px 8px rgba(0,0,0,.22)}' +
    '#m3-ptr-wrap svg{width:34px;height:34px;display:block;overflow:visible;will-change:transform}' +
    '#m3-ptr-shape{fill:color-mix(in srgb,var(--pri,#78527c) 90%,#1b1024)}' +
    '[data-theme="dark"] #m3-ptr-shape{fill:color-mix(in srgb,var(--pri,#d0bcff) 38%,#ffffff)}' +
    '#m3-ptr-wrap.m3-ptr-def,[data-theme="dark"] #m3-ptr-wrap.m3-ptr-def{background:color-mix(in srgb,var(--ptr-def-bg) 58%,transparent)}' +
    '#m3-ptr-wrap.m3-ptr-def #m3-ptr-shape,[data-theme="dark"] #m3-ptr-wrap.m3-ptr-def #m3-ptr-shape{fill:var(--ptr-def-shape)}';
  document.head.appendChild(st);

  const wrap = document.createElement('div');
  wrap.id = 'm3-ptr-wrap';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = '<svg viewBox="0 0 100 100"><path id="m3-ptr-shape" d=""></path></svg>';
  document.body.appendChild(wrap);

  const svgEl = wrap.querySelector('svg');
  const pathEl = wrap.querySelector('#m3-ptr-shape');

  // Default-theme PTR colors synced from Visit GitHub Profile (shape) & Send an Email (blur container)
  const DEF_ACCENT_VALS = new Set(['', 'default', 'purple', 'plum', 'violet', 'lavender']);
  let ghHeroBtn = null, emHeroBtn = null, defSyncTimer = 0;

  function rgbHue(col) {
    const m = col && col.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)[^)]*\)/i);
    if (!m) return -1;
    const r = +m[1] / 255, g = +m[2] / 255, b = +m[3] / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (d < 1e-4) return -1;
    const h = mx === r ? ((g - b) / d) % 6 : (mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return ((h * 60) + 360) % 360;
  }

  function findHeroButtons() {
    if (ghHeroBtn && emHeroBtn && document.contains(ghHeroBtn) && document.contains(emHeroBtn)) return;
    const els = document.querySelectorAll('a, button');
    for (let i = 0; i < els.length; i++) {
      const t = (els[i].textContent || '').trim().toLowerCase();
      if (!ghHeroBtn && t.includes('visit github profile')) ghHeroBtn = els[i];
      else if (!emHeroBtn && t.includes('send an email')) emHeroBtn = els[i];
      if (ghHeroBtn && emHeroBtn) break;
    }
  }

  function isDefaultAccentAttr() {
    const root = document.documentElement, body = document.body;
    const attrs = ['data-accent', 'data-palette', 'data-color', 'data-theme-color'];
    for (let i = 0; i < attrs.length; i++) {
      const v = ((root.getAttribute(attrs[i]) || (body && body.getAttribute(attrs[i])) || '') + '').trim().toLowerCase();
      if (v && !DEF_ACCENT_VALS.has(v)) return false;
    }
    return true;
  }

  function syncDefaultPtrColors() {
    if (!isDefaultAccentAttr()) {
      wrap.classList.remove('m3-ptr-def');
      wrap.style.removeProperty('--ptr-def-bg');
      wrap.style.removeProperty('--ptr-def-shape');
      return;
    }
    findHeroButtons();
    if (!ghHeroBtn || !emHeroBtn) return;
    const ghCol = getComputedStyle(ghHeroBtn).backgroundColor;
    const emCol = getComputedStyle(emHeroBtn).backgroundColor;
    const h = rgbHue(ghCol);
    // Keep other accent themes on existing logic; apply only on default purple/plum hue (250..320)
    if (h < 250 || h > 320) {
      wrap.classList.remove('m3-ptr-def');
      wrap.style.removeProperty('--ptr-def-bg');
      wrap.style.removeProperty('--ptr-def-shape');
      return;
    }
    if (ghCol && ghCol !== 'rgba(0, 0, 0, 0)' && ghCol !== 'transparent') wrap.style.setProperty('--ptr-def-shape', ghCol);
    if (emCol && emCol !== 'rgba(0, 0, 0, 0)' && emCol !== 'transparent') wrap.style.setProperty('--ptr-def-bg', emCol);
    wrap.classList.add('m3-ptr-def');
  }

  function schedulePtrColorSync() {
    syncDefaultPtrColors();
    clearTimeout(defSyncTimer);
    defSyncTimer = setTimeout(syncDefaultPtrColors, 360);
  }

  schedulePtrColorSync();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(schedulePtrColorSync).observe(document.documentElement, { attributes: true });
    if (document.body) new MutationObserver(schedulePtrColorSync).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-accent', 'data-palette', 'data-color', 'style'] });
  }


  // Exact Android Material 3 Expressive RoundedPolygon Geometry (120 arc-length uniform points)
  const N = 120, TAU = Math.PI * 2;

  function resampleContour(dense, radiusScale = 42.0) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < dense.length; i++) {
      const [x, y] = dense[i];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const mx = (minX + maxX) * 0.5, my = (minY + maxY) * 0.5;
    const pts = dense.map(([x, y]) => [x - mx, y - my]);

    const cum = [0];
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
      cum.push(cum[cum.length - 1] + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]));
      area += p0[0] * p1[1] - p1[0] * p0[1];
    }
    const tot = cum[cum.length - 1] || 1;
    let bestIdx = 0, bestAng = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const a = Math.abs(Math.atan2(pts[i][1], pts[i][0]));
      if (a < bestAng) { bestAng = a; bestIdx = i; }
    }
    const s0 = cum[bestIdx], sgn = area >= 0 ? 1 : -1;
    const raw = new Float32Array(N * 2);
    let maxR = 0;
    for (let k = 0; k < N; k++) {
      const ts = (((s0 + sgn * (k / N) * tot) % tot) + tot) % tot;
      let lo = 0, hi = pts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (cum[mid] <= ts) lo = mid; else hi = mid - 1;
      }
      const seg = cum[lo + 1] - cum[lo];
      const u = seg > 1e-8 ? (ts - cum[lo]) / seg : 0;
      const p0 = pts[lo], p1 = pts[(lo + 1) % pts.length];
      const x = p0[0] + (p1[0] - p0[0]) * u;
      const y = p0[1] + (p1[1] - p0[1]) * u;
      raw[k * 2] = x; raw[k * 2 + 1] = y;
      const d = Math.hypot(x, y);
      if (d > maxR) maxR = d;
    }
    const out = new Float32Array(N * 2), sc = radiusScale / (maxR || 1);
    for (let k = 0; k < N; k++) {
      out[k * 2] = 50 + raw[k * 2] * sc;
      out[k * 2 + 1] = 50 + raw[k * 2 + 1] * sc;
    }
    return out;
  }

  function roundedPolygon(verts, rOut, rIn) {
    const m = verts.length, cutIn = [], cutOut = [], arcs = [];
    for (let i = 0; i < m; i++) {
      const pp = verts[(i - 1 + m) % m], pc = verts[i], pn = verts[(i + 1) % m];
      const v1x = pp[0] - pc[0], v1y = pp[1] - pc[1];
      const v2x = pn[0] - pc[0], v2y = pn[1] - pc[1];
      const l1 = Math.hypot(v1x, v1y) || 1, l2 = Math.hypot(v2x, v2y) || 1;
      const u1x = v1x / l1, u1y = v1y / l1, u2x = v2x / l2, u2y = v2y / l2;
      const dot = Math.max(-0.9999, Math.min(0.9999, u1x * u2x + u1y * u2y));
      const half = Math.acos(dot) * 0.5, th = Math.tan(half);
      const rad = (rIn !== undefined && i % 2 === 1) ? rIn : rOut;
      const cut = Math.min(Math.min(l1, l2) * 0.49, rad / Math.max(0.05, th));
      const ar = cut * th;
      const p1 = [pc[0] + u1x * cut, pc[1] + u1y * cut];
      const p2 = [pc[0] + u2x * cut, pc[1] + u2y * cut];
      cutIn.push(p1); cutOut.push(p2);
      const bx = u1x + u2x, by = u1y + u2y, bl = Math.hypot(bx, by);
      if (bl < 1e-6 || ar < 1e-4) {
        arcs.push(null);
      } else {
        const dc = ar / Math.sin(half);
        const cx = pc[0] + (bx / bl) * dc, cy = pc[1] + (by / bl) * dc;
        const a1 = Math.atan2(p1[1] - cy, p1[0] - cx);
        const a2 = Math.atan2(p2[1] - cy, p2[0] - cx);
        const da = (((a2 - a1 + Math.PI) % TAU) + TAU) % TAU - Math.PI;
        arcs.push([cx, cy, ar, a1, da]);
      }
    }
    const dense = [];
    for (let i = 0; i < m; i++) {
      const a = arcs[i];
      if (!a) dense.push(verts[i]);
      else {
        const [cx, cy, ar, a1, da] = a;
        const steps = Math.max(6, Math.round(Math.abs(da) * 18));
        for (let s = 0; s <= steps; s++) {
          const ang = a1 + da * (s / steps);
          dense.push([cx + Math.cos(ang) * ar, cy + Math.sin(ang) * ar]);
        }
      }
      const ps = cutOut[i], pe = cutIn[(i + 1) % m];
      const sl = Math.hypot(pe[0] - ps[0], pe[1] - ps[1]);
      if (sl > 1e-4) {
        const ls = Math.max(2, Math.round(sl * 20));
        for (let s = 1; s < ls; s++) {
          const u = s / ls;
          dense.push([ps[0] + (pe[0] - ps[0]) * u, ps[1] + (pe[1] - ps[1]) * u]);
        }
      }
    }
    return resampleContour(dense);
  }

  function starVerts(n, ro, ri, rot = 0) {
    const vs = [];
    for (let i = 0; i < 2 * n; i++) {
      const a = rot + (i * Math.PI) / n, r = i % 2 === 0 ? ro : ri;
      vs.push([r * Math.cos(a), r * Math.sin(a)]);
    }
    return vs;
  }
  function polyVerts(n, rot = -Math.PI / 2) {
    const vs = [];
    for (let i = 0; i < n; i++) {
      const a = rot + (i * TAU) / n;
      vs.push([Math.cos(a), Math.sin(a)]);
    }
    return vs;
  }
  function pillContour(w, h) {
    const rad = h * 0.5, flat = Math.max(0, (w - h) * 0.5), dense = [];
    for (let i = 0; i <= 36; i++) {
      const a = -Math.PI / 2 + Math.PI * (i / 36);
      dense.push([flat + rad * Math.cos(a), rad * Math.sin(a)]);
    }
    for (let i = 0; i <= 36; i++) {
      const a = Math.PI / 2 + Math.PI * (i / 36);
      dense.push([-flat + rad * Math.cos(a), rad * Math.sin(a)]);
    }
    return resampleContour(dense);
  }
  function ovalContour(rx, ry, rot = -Math.PI / 4) {
    const cr = Math.cos(rot), sr = Math.sin(rot), dense = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * TAU, x0 = rx * Math.cos(a), y0 = ry * Math.sin(a);
      dense.push([x0 * cr - y0 * sr, x0 * sr + y0 * cr]);
    }
    return resampleContour(dense);
  }
  function circleContour(rad = 39.0) {
    const out = new Float32Array(N * 2);
    for (let k = 0; k < N; k++) {
      const a = (k / N) * TAU;
      out[k * 2] = 50 + rad * Math.cos(a);
      out[k * 2 + 1] = 50 + rad * Math.sin(a);
    }
    return out;
  }

  // Exact determinate pull start shape: smooth circle -> blooms into 10-point SoftBurst as you pull
  const PULL_CIRCLE = circleContour(39.0);

  // High-contrast Material 3 Expressive 7-shape refreshing sequence (starts cleanly at SoftBurst)
  const CONTOURS = [
    roundedPolygon(starVerts(10, 1.0, 0.70), 0.13, 0.13),              // 0: 10-point Soft burst (pull target)
    roundedPolygon(starVerts(9,  1.0, 0.87), 0.25, 0.23),              // 1: 9-sided cookie
    roundedPolygon(polyVerts(5, -Math.PI / 2), 0.24),                  // 2: Pentagon
    pillContour(1.94, 1.48),                                           // 3: Pill
    roundedPolygon(starVerts(8,  1.0, 0.77), 0.19, 0.17),              // 4: Sunny
    roundedPolygon(starVerts(4,  1.0, 0.73, Math.PI / 4), 0.41, 0.29), // 5: 4-sided cookie
    ovalContour(1.0, 0.63, -Math.PI / 4)                               // 6: Oval
  ];

  // Genuine 2nd-order underdamped spring starting smoothly from rest (+18% bouncy overshoot)
  const ZETA = 0.55, OMEGA = 9.4, SQ = Math.sqrt(1 - ZETA * ZETA), WD = OMEGA * SQ, ZRAT = ZETA / SQ;
  const SPRING_END = 1 - Math.exp(-ZETA * OMEGA) * (Math.cos(WD) + ZRAT * Math.sin(WD));
  function springMorph(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const raw = 1 - Math.exp(-ZETA * OMEGA * u) * (Math.cos(WD * u) + ZRAT * Math.sin(WD * u));
    return raw / SPRING_END;
  }

  function renderBetween(a, b, e) {
    let d = '';
    for (let i = 0; i < N; i++) {
      const x = a[i * 2] + (b[i * 2] - a[i * 2]) * e;
      const y = a[i * 2 + 1] + (b[i * 2 + 1] - a[i * 2 + 1]) * e;
      d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
    }
    pathEl.setAttribute('d', d + 'Z');
  }

  function renderMorph(idxA, idxB, e) {
    const len = CONTOURS.length;
    renderBetween(
      CONTOURS[((idxA % len) + len) % len],
      CONTOURS[((idxB % len) + len) % len],
      e
    );
  }

  const HIDE_Y = -68, REST_Y = 84, THRESH = 60, STEP_MS = 650;
  let state = 'idle';
  let y = HIDE_Y, vy = 0, sc = 0.72, vsc = 0, op = 0;
  let tgtY = HIDE_Y, tgtSc = 0.72, tgtOp = 0;
  let startY = 0, startX = 0, pullDist = 0, crossed = false;
  let spinStart = 0, pullRot = 0, pullBloom = 0, pullBloomV = 0, tgtPullBloom = 0;
  let rafId = 0, lastT = 0, refreshSeq = 0, retractFromRefresh = false;

  renderBetween(PULL_CIRCLE, CONTOURS[0], 0);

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

    const ky = state === 'pulling' ? 320 : 210;
    const dy = state === 'pulling' ? 35  : 29;
    const ks = 220, ds = 29;

    let rem = fdt;
    while (rem > 0) {
      const dt = Math.min(0.004, rem);
      rem -= dt;
      vy += ((tgtY - y) * ky - vy * dy) * dt;
      y += vy * dt;
      vsc += ((tgtSc - sc) * ks - vsc * ds) * dt;
      sc += vsc * dt;
      pullBloomV += ((tgtPullBloom - pullBloom) * 240 - pullBloomV * 24) * dt;
      pullBloom += pullBloomV * dt;
    }

    op += (tgtOp - op) * Math.min(1, fdt * 15);
    const s = Math.max(0.55, sc);
    wrap.style.opacity = Math.max(0, Math.min(1, op)).toFixed(3);
    wrap.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${s.toFixed(4)})`;

    if (state === 'refreshing' || (state === 'retracting' && retractFromRefresh)) {
      const el = now - spinStart;
      const step = Math.floor(el / STEP_MS);
      const frac = (el % STEP_MS) / STEP_MS;
      const sp = springMorph(frac);
      renderMorph(step, step + 1, sp);
      const rot = pullRot + (el * 0.09) + (step * 90) + sp * 90;
      svgEl.style.transform = `rotate(${rot.toFixed(1)}deg)`;
    } else if (state === 'pulling' || state === 'retracting') {
      const b = Math.max(0, Math.min(1.12, pullBloom));
      renderBetween(PULL_CIRCLE, CONTOURS[0], b);
      svgEl.style.transform = `rotate(${pullRot.toFixed(1)}deg)`;
    }

    const settled = state === 'retracting' && Math.abs(HIDE_Y - y) < 0.8 && Math.abs(vy) < 4 && op < 0.02;
    if (settled) {
      state = 'idle';
      y = HIDE_Y; vy = 0; sc = 0.72; vsc = 0; op = 0;
      pullBloom = 0; pullBloomV = 0; tgtPullBloom = 0; retractFromRefresh = false;
      wrap.style.opacity = '0';
      wrap.style.transform = `translate3d(0,${HIDE_Y}px,0) scale(.72)`;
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
    spinStart = performance.now();
    ensureLoop();

    const minSpin = new Promise((r) => setTimeout(r, 1950));
    const swCheck = (async () => {
      try {
        if (navigator.serviceWorker) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) await reg.update().catch(() => {});
        }
      } catch (_) {}
    })();

    await Promise.race([Promise.all([minSpin, swCheck]), new Promise((r) => setTimeout(r, 2400))]);
    if (mySeq !== refreshSeq || state !== 'refreshing') return;

    retractFromRefresh = true;
    state = 'retracting';
    tgtY = HIDE_Y; tgtSc = 0.72; tgtOp = 0;
    ensureLoop();
    if (navigator.vibrate) try { navigator.vibrate(6); } catch (_) {}

    setTimeout(() => {
      if (mySeq === refreshSeq) window.location.reload();
    }, 240);
  }

  window.addEventListener('touchstart', (e) => {
    if (state === 'refreshing') return;
    if (e.touches.length !== 1 || window.scrollY > 1 || modalOpen()) return;
    syncDefaultPtrColors();
    startY = e.touches[0].clientY;
    startX = e.touches[0].clientX;
    pullDist = 0; crossed = false;
    pullBloom = 0; pullBloomV = 0; tgtPullBloom = 0; retractFromRefresh = false;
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
        tgtY = HIDE_Y; tgtSc = 0.72; tgtOp = 0; tgtPullBloom = 0;
      }
      return;
    }
    if (dy > 3 && e.cancelable) e.preventDefault();
    pullDist = 96 * (1 - Math.exp(-dy / 145));
    const prog = Math.min(1, pullDist / THRESH);
    tgtY = -38 + pullDist * 1.41;
    tgtSc = 0.72 + 0.28 * prog;
    tgtOp = Math.min(1, prog * 1.25);
    pullRot = pullDist * 1.55;
    tgtPullBloom = Math.min(1.06, pullDist / THRESH);
    if (prog >= 1 && !crossed) {
      crossed = true;
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
    } else if (prog < 0.90) crossed = false;
  }, { passive: false });

  function finishPull() {
    if (state !== 'pulling') return;
    if (pullDist >= THRESH) runRefresh();
    else {
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.72; tgtOp = 0; tgtPullBloom = 0;
      ensureLoop();
    }
    pullDist = 0;
  }

  window.addEventListener('touchend', finishPull, { passive: true });
  window.addEventListener('touchcancel', () => {
    if (state === 'pulling') {
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.72; tgtOp = 0; tgtPullBloom = 0;
      pullDist = 0;
      ensureLoop();
    }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state !== 'idle') {
      refreshSeq++;
      state = 'retracting';
      tgtY = HIDE_Y; tgtSc = 0.72; tgtOp = 0; tgtPullBloom = 0;
      pullDist = 0;
      ensureLoop();
    }
  });
})();
