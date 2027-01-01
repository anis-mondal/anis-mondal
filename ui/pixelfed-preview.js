(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const CACHE_KEY = 'pf-qp-cache-v2';
  const CACHE_TTL = 15 * 60 * 1000;

  let open = false, photosCache = null, fetchP = null, lockedH = 134;
  let cardEl = null, hiddenNodes = [], btnEl = null, wrapEl = null, stageEl = null, normEl = null;
  let slideP = 0, slideV = 0, slideTgt = 0, slideRaf = 0, slideLt = 0;

  function injectStyles() {
    if (document.getElementById('pf-qp-css')) return;
    const st = document.createElement('style');
    st.id = 'pf-qp-css';
    st.textContent =
      '.pf-qp-hdr{display:flex!important;align-items:center!important;gap:10px;width:100%}' +
      '.pf-qp-btn{margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:7px 12px 7px 13px;border-radius:999px;border:0;outline:none;background:var(--pf-btn-bg,rgba(138,230,198,.18));color:var(--pf-btn-fg,#9bf0d1);font:inherit;font-size:.76rem;font-weight:760;line-height:1;cursor:pointer;flex:none;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.34,1.5,.64,1),border-radius .22s ease,background .22s ease,color .22s ease}' +
      '.pf-qp-btn:active{transform:scale(.93);border-radius:14px}' +
      '.pf-qp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .34s cubic-bezier(.34,1.56,.64,1)}' +
      '.pf-qp-btn[aria-expanded="true"] svg{transform:rotate(180deg)}' +
      '.pf-stage{position:relative;width:100%;border-radius:20px;overflow:hidden;box-sizing:border-box}' +
      '.pf-stage.is-anim{-webkit-mask-image:linear-gradient(to bottom,transparent 0%,#000 13%,#000 87%,transparent 100%);mask-image:linear-gradient(to bottom,transparent 0%,#000 13%,#000 87%,transparent 100%)}' +
      '.pf-stage::before,.pf-stage::after{content:"";position:absolute;left:0;right:0;height:20px;pointer-events:none;z-index:4;opacity:0;transition:opacity .16s ease;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px)}' +
      '.pf-stage::before{top:0;background:linear-gradient(to bottom,color-mix(in srgb,var(--surf,#1e181e) 78%,transparent),transparent)}' +
      '.pf-stage::after{bottom:0;background:linear-gradient(to top,color-mix(in srgb,var(--surf,#1e181e) 78%,transparent),transparent)}' +
      '.pf-stage.is-anim::before,.pf-stage.is-anim::after{opacity:1}' +
      '.pf-norm{display:flex;flex-direction:column;gap:14px;width:100%;will-change:transform,opacity,filter}' +
      '.pf-norm.is-abs{position:absolute;inset:0;width:100%}' +
      '.pf-qp-wrap{display:none;position:absolute;inset:0;width:100%;margin-top:0;will-change:transform,opacity,filter}' +
      '.pf-qp-wrap.on{display:block}' +
      '.pf-m3-car{position:relative;width:100%;border-radius:var(--pf-r,22px);overflow:hidden;-webkit-clip-path:inset(0 round var(--pf-r,22px));clip-path:inset(0 round var(--pf-r,22px));isolation:isolate;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}' +
      '.pf-m3-car.drag{cursor:grabbing}' +
      '.pf-m3-item{position:absolute;top:0;left:0;height:100%;border-radius:22px;overflow:hidden;background:var(--surf-hi,rgba(128,128,128,.16));will-change:transform,width;cursor:pointer}' +
      '.pf-m3-item img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none}' +
      '.pf-m3-badge{position:absolute;left:8px;bottom:8px;padding:3px 8px;border-radius:999px;background:rgba(15,12,18,.52);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;font-size:.68rem;font-weight:720;pointer-events:none;transition:opacity .2s ease}' +
      '.pf-m3-skel{position:relative;width:100%;display:flex;gap:8px}' +
      '.pf-m3-skel span{height:100%;border-radius:22px;background:linear-gradient(90deg,rgba(128,128,128,.14) 25%,rgba(128,128,128,.24) 50%,rgba(128,128,128,.14) 75%);background-size:200% 100%;animation:pfShm 1.2s ease infinite}' +
      '@keyframes pfShm{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
      '.pf-qp-msg{height:100%;display:grid;place-items:center;padding:12px;text-align:center;font-size:.82rem;color:var(--ink-muted);border-radius:20px;background:var(--surf-hi,rgba(128,128,128,.10));box-sizing:border-box}' +
      '.pf-qp-msg a{color:var(--pf-btn-fg,var(--pri));font-weight:740;text-decoration:none}';
    document.head.appendChild(st);
  }
  function findPixelfedCard() {
    const link = document.querySelector('a[href*="pixelfed.social"], a[href*="/api/pixelfed"]');
    if (link) {
      const card = link.closest('.card, .social-card, .hobby-card, article, li, [class*="card"]') || link.parentElement;
      if (card) return card;
    }
    const heads = document.querySelectorAll('h2, h3, h4');
    for (let i = 0; i < heads.length; i++) {
      if (/pixelfed/i.test(heads[i].textContent || '')) {
        return heads[i].closest('.card, .social-card, .hobby-card, article, li, div');
      }
    }
    return null;
  }

  function syncCardThemeColors() {
    if (!cardEl || !btnEl) return;
    const ico = cardEl.querySelector('.m3-ico, .social-ico, .card-ico, [class*="ico"]');
    const visit = cardEl.querySelector('a[href*="pixelfed.social"], a[href*="/api/pixelfed"]');
    let bg = '', fg = '';
    if (ico) {
      const cs = getComputedStyle(ico);
      if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
        bg = cs.backgroundColor;
        fg = cs.color;
      }
    }
    if (!bg && visit) {
      const cs = getComputedStyle(visit);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      bg = isDark ? `color-mix(in srgb, ${cs.backgroundColor} 20%, transparent)` : `color-mix(in srgb, ${cs.backgroundColor} 32%, transparent)`;
      fg = isDark ? cs.backgroundColor : cs.color;
    }
    if (bg) btnEl.style.setProperty('--pf-btn-bg', bg);
    if (fg) btnEl.style.setProperty('--pf-btn-fg', fg);
  }

  const preloadedUrls = new Set();
  function preloadOne(src, high) {
    return new Promise((resolve) => {
      if (!src || preloadedUrls.has(src)) { resolve(); return; }
      preloadedUrls.add(src);
      const im = new Image();
      im.decoding = 'async';
      try { im.fetchPriority = high ? 'high' : 'low'; } catch (_) {}
      im.onload = im.onerror = () => resolve();
      im.src = src;
    });
  }
  function preloadOrdered(list) {
    if (!Array.isArray(list) || !list.length) return;
    const firstBatch = list.slice(0, 3).map((p) => preloadOne(p && (p.thumb || p.img), true));
    Promise.all(firstBatch).then(() => {
      const rest = list.slice(3);
      let idx = 0;
      const next = () => {
        if (idx >= rest.length) return;
        const item = rest[idx++];
        preloadOne(item && (item.thumb || item.img), false).then(() => setTimeout(next, 60));
      };
      next();
    });
  }

  function readCached(allowStale) {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj && Array.isArray(obj.photos) && obj.photos.length) {
        if (allowStale || (Date.now() - obj.ts) < CACHE_TTL) return obj;
      }
    } catch (_) {}
    return null;
  }

  function fetchFresh() {
    if (!fetchP) {
      fetchP = fetch('/api/pixelfed')
        .then((r) => (r.ok ? r.json() : { photos: [] }))
        .then((d) => {
          if (d && d.profileUrl && cardEl) { const a = cardEl.querySelector('a[href*="pixelfed.social"], a[href*="/api/pixelfed"]'); if (a) a.href = d.profileUrl; }
          const list = Array.isArray(d && d.photos) ? d.photos.slice(0, 10) : [];
          if (list.length) {
            photosCache = list;
            try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), photos: list })); } catch (_) {}
            preloadOrdered(list);
          }
          return list;
        })
        .catch(() => photosCache || []);
    }
    return fetchP;
  }

  function loadPhotos() {
    if (photosCache) return Promise.resolve(photosCache);
    const cached = readCached(true);
    if (cached) {
      photosCache = cached.photos.slice(0, 10);
      preloadOrdered(photosCache);
      if ((Date.now() - cached.ts) >= CACHE_TTL) fetchFresh();
      return Promise.resolve(photosCache);
    }
    return fetchFresh();
  }
  function renderCarousel(container, photos) {
    container.innerHTML = '';
    if (!photos.length) {
      container.innerHTML = `<div class="pf-qp-msg" style="height:${lockedH}px"><span>Could not load photos. <a href="/api/pixelfed?go=1" target="_blank" rel="noopener">Open Pixelfed &rarr;</a></span></div>`;
      return;
    }

    const car = document.createElement('div');
    car.className = 'pf-m3-car';
    car.style.height = lockedH + 'px';
    const N = photos.length;
    const els = photos.map((p, idx) => {
      const it = document.createElement('div');
      it.className = 'pf-m3-item';
      const pri = idx < 3 ? 'high' : 'low';
      const loadMode = idx < 3 ? 'eager' : 'lazy';
      it.innerHTML =
        `<img src="${p.thumb || p.img}" alt="${(p.alt || 'Pixelfed photo').replace(/"/g, '&quot;')}" loading="${loadMode}" fetchpriority="${pri}" decoding="async">` +
        (p.likes > 0 ? `<span class="pf-m3-badge">&#9829; ${p.likes}</span>` : '');
      car.appendChild(it);
      return { el: it, badge: it.querySelector('.pf-m3-badge'), idx, url: p.url };
    });
    container.appendChild(car);

    const GAP = 8;
    let pos = 0, dragPos = 0, vel = 0, target = 0, raf = 0, lt = 0;
    let dragging = false, pid = -1, sx = 0, sy = 0, startPos = 0, lastX = 0, lastMoveT = 0, vxSmooth = 0, moved = false, lockedHDir = false;

    const stopLayout = (W, H, k) => {
      if (N === 1) return [[0, W]];
      if (N === 2) {
        const av = Math.max(80, W - GAP);
        const wH = av * 0.66, wM = av - wH;
        return k === 0 ? [[0, wH], [wH + GAP, wM]] : [[0, wM], [wM + GAP, wH]];
      }
      const av = Math.max(120, W - 2 * GAP);
      const wHero = Math.min(av * 0.54, Math.max(H * 1.16, av * 0.44));
      const wSide = (av - wHero) * 0.5;
      const wMed = (av - wHero) * 0.64;
      const wSm = av - wHero - wMed;
      const ws = new Array(N).fill(wSm);
      let aIdx = 0;
      if (k === 0) { ws[0] = wHero; ws[1] = wMed; ws[2] = wSm; aIdx = 0; }
      else if (k === N - 1) { ws[N - 3] = wSm; ws[N - 2] = wMed; ws[N - 1] = wHero; aIdx = N - 3; }
      else { ws[k - 1] = wSide; ws[k] = wHero; ws[k + 1] = wSide; aIdx = k - 1; }
      const xs = new Array(N).fill(0);
      for (let i = aIdx + 1; i < N; i++) xs[i] = xs[i - 1] + ws[i - 1] + GAP;
      for (let i = aIdx - 1; i >= 0; i--) xs[i] = xs[i + 1] - GAP - ws[i];
      return xs.map((x, i) => [x, ws[i]]);
    };

    const layout = () => {
      const W = car.clientWidth || 300;
      const H = lockedH;
      car.style.height = H + 'px';
      let slots;
      if (N <= 1) {
        slots = stopLayout(W, H, 0);
      } else if (pos <= 0) {
        const sh = -pos * W * 0.34;
        slots = stopLayout(W, H, 0).map(([x, w]) => [x + sh, w]);
      } else if (pos >= N - 1) {
        const sh = -(pos - (N - 1)) * W * 0.34;
        slots = stopLayout(W, H, N - 1).map(([x, w]) => [x + sh, w]);
      } else {
        const k = Math.floor(pos), t = pos - k;
        const L0 = stopLayout(W, H, k), L1 = stopLayout(W, H, k + 1);
        slots = L0.map(([x0, w0], i) => [x0 + (L1[i][0] - x0) * t, w0 + (L1[i][1] - w0) * t]);
      }

      const minW = slots.reduce((m, s) => Math.min(m, s[1]), 999);
      const R = Math.max(16, Math.min(22, Math.floor(minW * 0.5)));
      car.style.setProperty('--pf-r', R + 'px');
      const activeIdx = Math.max(0, Math.min(N - 1, Math.round(pos)));
      for (let i = 0; i < N; i++) {
        const x = slots[i][0], w = slots[i][1];
        els[i].el.style.width = w.toFixed(2) + 'px';
        els[i].el.style.borderRadius = R + 'px';
        els[i].el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
        const isHero = i === activeIdx && Math.abs(pos - activeIdx) < 0.32 && w > 110;
        if (els[i].badge) els[i].badge.style.opacity = isHero ? '1' : '0';
      }
    };
    const tick = (now) => {
      const fdt = Math.min(0.032, Math.max(0.002, (now - lt) / 1000)); lt = now;
      if (dragging) {
        const alpha = 1 - Math.exp(-26 * fdt);
        pos += (dragPos - pos) * alpha;
        layout();
        raf = requestAnimationFrame(tick);
        return;
      }
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vel += ((target - pos) * 240 - vel * 22.5) * dt;
        pos += vel * dt;
      }
      layout();
      if (Math.abs(target - pos) < 0.0015 && Math.abs(vel) < 0.008) {
        pos = target; vel = 0; layout(); raf = 0;
      } else raf = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const snapTo = (idx) => {
      target = Math.max(0, Math.min(N - 1, idx));
      if (RM) { pos = target; vel = 0; layout(); return; }
      ensureLoop();
    };

    car.addEventListener('pointerdown', (e) => {
      if (N <= 1) return;
      dragging = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY;
      startPos = pos; dragPos = pos; lastX = e.clientX; lastMoveT = performance.now();
      vxSmooth = 0; moved = false; lockedHDir = false; vel = 0;
    }, { passive: true });

    car.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!lockedHDir) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { dragging = false; return; }
        if (Math.abs(dx) > 5) {
          lockedHDir = true; moved = true; car.classList.add('drag');
          try { car.setPointerCapture(pid); } catch (_) {}
          ensureLoop();
        } else return;
      }
      const stepPx = Math.max(110, (car.clientWidth || 300) * 0.44);
      let next = startPos - dx / stepPx;
      if (next < 0) next *= 0.25;
      else if (next > N - 1) next = (N - 1) + (next - (N - 1)) * 0.25;
      const now = performance.now();
      const dt = Math.max(6, now - lastMoveT);
      const instV = (e.clientX - lastX) / dt;
      vxSmooth = vxSmooth * 0.65 + instV * 0.35;
      lastX = e.clientX; lastMoveT = now;
      dragPos = next;
    }, { passive: true });

    const endDrag = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = -1; car.classList.remove('drag');
      let dest = Math.round(dragPos - vxSmooth * 0.34);
      dest = Math.max(0, Math.min(N - 1, dest));
      vel = -vxSmooth * 2.2;
      if (dest !== Math.round(startPos)) vibe(6);
      snapTo(dest);
    };
    car.addEventListener('pointerup', endDrag, { passive: true });
    car.addEventListener('pointercancel', endDrag, { passive: true });

    els.forEach((it) => {
      it.el.addEventListener('click', () => {
        if (moved) { moved = false; return; }
        if (Math.round(pos) !== it.idx) { vibe(6); snapTo(it.idx); }
        else if (it.url) window.open(it.url, '_blank', 'noopener,noreferrer');
      });
    });

    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(car);
    layout();
  }

  function measureContentHeight(hdrRow) {
    if (!cardEl || !hdrRow) return 132;
    const cs = getComputedStyle(cardEl);
    const padB = parseFloat(cs.paddingBottom) || 24;
    const rowGap = parseFloat(cs.rowGap) || parseFloat(cs.gap) || 0;
    const cardR = cardEl.getBoundingClientRect();
    const hdrR = hdrRow.getBoundingClientRect();
    const space = Math.round(cardR.bottom - padB - hdrR.bottom - rowGap);
    return Math.max(96, Math.min(220, space || 132));
  }

  function paintSlide(p) {
    if (!stageEl || !normEl || !wrapEl) return;
    const c = Math.max(0, Math.min(1, p));
    const normY = p * 108, prevY = (p - 1) * 108;
    const normOp = Math.max(0, Math.min(1, 1 - c * 1.25));
    const prevOp = Math.max(0, Math.min(1, c * 1.25));
    normEl.style.transform = `translate3d(0,${normY.toFixed(2)}%,0)`;
    normEl.style.opacity = normOp.toFixed(3);
    normEl.style.filter = c > 0.01 ? `blur(${(c * 3.5).toFixed(2)}px)` : '';
    wrapEl.style.transform = `translate3d(0,${prevY.toFixed(2)}%,0)`;
    wrapEl.style.opacity = prevOp.toFixed(3);
    wrapEl.style.filter = c < 0.99 ? `blur(${((1 - c) * 3.5).toFixed(2)}px)` : '';
  }

  function stepSlide(now) {
    const fdt = Math.min(0.036, Math.max(0.002, (now - slideLt) / 1000));
    slideLt = now;
    let rem = fdt;
    while (rem > 0) {
      const dt = Math.min(0.004, rem); rem -= dt;
      slideV += ((slideTgt - slideP) * 185 - slideV * 17.6) * dt;
      slideP += slideV * dt;
    }
    paintSlide(slideP);
    if (Math.abs(slideTgt - slideP) < 0.0018 && Math.abs(slideV) < 0.012) {
      slideP = slideTgt; slideV = 0; slideRaf = 0;
      stageEl.classList.remove('is-anim');
      if (slideTgt === 1) {
        normEl.style.visibility = 'hidden'; normEl.style.pointerEvents = 'none';
        wrapEl.style.transform = ''; wrapEl.style.opacity = '1'; wrapEl.style.filter = ''; wrapEl.style.pointerEvents = 'auto';
      } else {
        wrapEl.classList.remove('on'); wrapEl.style.transform = ''; wrapEl.style.filter = '';
        normEl.classList.remove('is-abs'); normEl.style.transform = ''; normEl.style.opacity = '';
        normEl.style.filter = ''; normEl.style.visibility = ''; normEl.style.pointerEvents = '';
        stageEl.style.height = '';
      }
      return;
    }
    slideRaf = requestAnimationFrame(stepSlide);
  }

  function setPreviewOpen(next, hdrRow) {
    if (!cardEl || !btnEl || !wrapEl || !stageEl || !normEl) return;
    const want = !!next;
    if (want && !open && slideP < 0.05) lockedH = measureContentHeight(hdrRow);
    open = want;
    btnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    vibe(8);

    if (open) {
      if (photosCache) renderCarousel(wrapEl, photosCache);
      else {
        wrapEl.innerHTML = `<div class="pf-m3-skel" style="height:${lockedH}px"><span style="flex:54"></span><span style="flex:30"></span><span style="flex:16"></span></div>`;
        loadPhotos().then((list) => { if (open) renderCarousel(wrapEl, list); });
      }
    }

    if (RM) {
      cancelAnimationFrame(slideRaf); slideRaf = 0;
      slideP = slideTgt = open ? 1 : 0; slideV = 0;
      stageEl.classList.remove('is-anim');
      if (open) {
        stageEl.style.height = lockedH + 'px';
        normEl.classList.add('is-abs'); normEl.style.visibility = 'hidden'; normEl.style.pointerEvents = 'none';
        wrapEl.classList.add('on'); wrapEl.style.opacity = '1'; wrapEl.style.transform = ''; wrapEl.style.pointerEvents = 'auto';
      } else {
        wrapEl.classList.remove('on');
        normEl.classList.remove('is-abs'); normEl.style.visibility = ''; normEl.style.pointerEvents = ''; normEl.style.opacity = ''; normEl.style.transform = '';
        stageEl.style.height = '';
      }
      return;
    }

    stageEl.style.height = lockedH + 'px';
    stageEl.classList.add('is-anim');
    normEl.classList.add('is-abs'); normEl.style.visibility = 'visible'; normEl.style.pointerEvents = open ? 'none' : 'auto';
    wrapEl.classList.add('on'); wrapEl.style.pointerEvents = open ? 'auto' : 'none';
    slideTgt = open ? 1 : 0;
    paintSlide(slideP);
    if (!slideRaf) { slideLt = performance.now(); slideRaf = requestAnimationFrame(stepSlide); }
  }

  function mount() {
    if (btnEl && btnEl.isConnected) return;
    cardEl = findPixelfedCard();
    if (!cardEl) return;
    injectStyles();

    const head = cardEl.querySelector('h2, h3, h4');
    if (!head) return;
    let hdrRow = head.parentElement;
    if (hdrRow === cardEl) {
      hdrRow = document.createElement('div');
      hdrRow.className = 'pf-qp-hdr';
      cardEl.insertBefore(hdrRow, head);
      hdrRow.appendChild(head);
    } else {
      hdrRow.classList.add('pf-qp-hdr');
    }

    btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.className = 'pf-qp-btn';
    btnEl.setAttribute('aria-expanded', 'false');
    btnEl.innerHTML = '<span>Quick Preview</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>';
    hdrRow.appendChild(btnEl);

    hiddenNodes = [...cardEl.children].filter((ch) => ch !== hdrRow && !ch.contains(hdrRow) && !ch.classList.contains('pf-stage') && !ch.classList.contains('pf-qp-wrap'));
    stageEl = document.createElement('div');
    stageEl.className = 'pf-stage';
    normEl = document.createElement('div');
    normEl.className = 'pf-norm';
    hiddenNodes.forEach((n) => normEl.appendChild(n));
    wrapEl = document.createElement('div');
    wrapEl.className = 'pf-qp-wrap';
    stageEl.appendChild(normEl);
    stageEl.appendChild(wrapEl);
    cardEl.appendChild(stageEl);

    syncCardThemeColors();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => requestAnimationFrame(syncCardThemeColors))
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
    }

    btnEl.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      setPreviewOpen(!open, hdrRow);
    });

    setTimeout(() => loadPhotos(), 180);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
