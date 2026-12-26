(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const PREF_KEY = 'dev-pixelfed-preview';
  const DEV_STATE_KEY = 'dev-pixelfed-devon';

  let devOn = false;
  try { devOn = sessionStorage.getItem(DEV_STATE_KEY) === '1'; } catch (_) {}
  let userPref = true;
  try {
    const saved = localStorage.getItem(PREF_KEY);
    if (saved === '0') userPref = false;
  } catch (_) {}

  let open = false, photosCache = null, fetchP = null;
  let cardEl = null, hiddenNodes = [], btnEl = null, wrapEl = null;

  function injectStyles() {
    if (document.getElementById('pf-qp-css')) return;
    const st = document.createElement('style');
    st.id = 'pf-qp-css';
    st.textContent =
      '.pf-qp-hdr{display:flex!important;align-items:center!important;gap:10px;width:100%}' +
      '.pf-qp-btn{margin-left:auto;display:inline-flex;align-items:center;gap:5px;padding:7px 12px 7px 13px;border-radius:999px;border:1px solid color-mix(in srgb,var(--pri,#78527c) 28%,transparent);background:var(--pri-c,#f5c5f7);color:var(--on-pri-c,#2f1135);font:inherit;font-size:.76rem;font-weight:760;line-height:1;cursor:pointer;flex:none;white-space:nowrap;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.34,1.5,.64,1),border-radius .22s ease,background .2s ease}' +
      '.pf-qp-btn:active{transform:scale(.93);border-radius:14px}' +
      '.pf-qp-btn svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .34s cubic-bezier(.34,1.56,.64,1)}' +
      '.pf-qp-btn[aria-expanded="true"] svg{transform:rotate(180deg)}' +
      '.pf-qp-wrap{display:none;width:100%;margin-top:14px}' +
      '.pf-qp-wrap.on{display:block;animation:pfFadeIn .28s cubic-bezier(.22,1,.36,1)}' +
      '@keyframes pfFadeIn{from{opacity:0;transform:translate3d(0,8px,0) scale(.97)}to{opacity:1;transform:none}}' +
      '.pf-m3-car{position:relative;width:100%;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}' +
      '.pf-m3-car.drag{cursor:grabbing}' +
      '.pf-m3-item{position:absolute;top:0;left:0;height:100%;border-radius:26px;overflow:hidden;background:var(--surf-hi,rgba(128,128,128,.16));box-shadow:0 8px 22px rgba(0,0,0,.18);will-change:transform,width;cursor:pointer}' +
      '.pf-m3-item img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;-webkit-user-drag:none}' +
      '.pf-m3-badge{position:absolute;left:10px;bottom:10px;padding:4px 9px;border-radius:999px;background:rgba(15,12,18,.58);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;font-size:.72rem;font-weight:720;pointer-events:none;transition:opacity .2s ease}' +
      '.pf-m3-skel{position:relative;width:100%;display:flex;gap:8px}' +
      '.pf-m3-skel span{height:100%;border-radius:26px;background:linear-gradient(90deg,rgba(128,128,128,.14) 25%,rgba(128,128,128,.24) 50%,rgba(128,128,128,.14) 75%);background-size:200% 100%;animation:pfShm 1.3s ease infinite}' +
      '@keyframes pfShm{0%{background-position:200% 0}100%{background-position:-200% 0}}' +
      '.pf-qp-msg{padding:18px 12px;text-align:center;font-size:.84rem;color:var(--ink-muted);border-radius:20px;background:var(--surf-hi,rgba(128,128,128,.10))}' +
      '.pf-qp-msg a{color:var(--pri);font-weight:740;text-decoration:none}';
    document.head.appendChild(st);
  }

  function findPixelfedCard() {
    const link = document.querySelector('a[href*="pixelfed.social"]');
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

  function loadPhotos() {
    if (photosCache) return Promise.resolve(photosCache);
    if (!fetchP) {
      fetchP = fetch('/api/pixelfed')
        .then((r) => (r.ok ? r.json() : { photos: [] }))
        .then((d) => {
          const list = Array.isArray(d && d.photos) ? d.photos.slice(0, 5) : [];
          if (list.length) photosCache = list;
          return list;
        })
        .catch(() => []);
    }
    return fetchP;
  }
  function renderCarousel(container, photos) {
    container.innerHTML = '';
    if (!photos.length) {
      container.innerHTML = '<div class="pf-qp-msg">Could not load photos right now. <a href="https://pixelfed.social/anismondal" target="_blank" rel="noopener">Open Pixelfed &rarr;</a></div>';
      return;
    }

    const car = document.createElement('div');
    car.className = 'pf-m3-car';
    const N = photos.length;
    const els = photos.map((p, idx) => {
      const it = document.createElement('div');
      it.className = 'pf-m3-item';
      it.innerHTML = `<img src="${p.thumb || p.img}" alt="${(p.alt || 'Pixelfed photo').replace(/"/g, '&quot;')}" loading="lazy" decoding="async">` +
        (p.likes > 0 ? `<span class="pf-m3-badge">&#9829; ${p.likes}</span>` : '');
      car.appendChild(it);
      return { el: it, badge: it.querySelector('.pf-m3-badge'), idx, url: p.url };
    });
    container.appendChild(car);

    let pos = 0, vel = 0, target = 0, raf = 0, lt = 0;
    let dragging = false, pid = -1, sx = 0, sy = 0, startPos = 0, lastX = 0, lastMoveT = 0, vxPx = 0, moved = false, lockedH = false;
    const GAP = 8;

    const layout = () => {
      const W = car.clientWidth || 300;
      const H = Math.round(Math.max(166, Math.min(232, W * 0.56)));
      car.style.height = H + 'px';
      const avail = Math.max(120, W - (N >= 3 ? 2 : Math.max(0, N - 1)) * GAP);
      const wHero = N === 1 ? avail : N === 2 ? avail * 0.68 : avail * 0.59;
      const wMed  = N === 2 ? avail * 0.32 : avail * 0.27;
      const wSm   = avail * 0.14;
      const wOf = (d) => d <= 1 ? wHero + (wMed - wHero) * d : d <= 2 ? wMed + (wSm - wMed) * (d - 1) : wSm;

      const ws = [], xs = [0];
      for (let i = 0; i < N; i++) {
        ws.push(wOf(Math.abs(i - pos)));
        if (i > 0) xs.push(xs[i - 1] + ws[i - 1] + GAP);
      }
      const totalW = xs[N - 1] + ws[N - 1];
      const frac = N <= 1 ? 0 : Math.max(0, Math.min(1, pos / (N - 1)));
      const scrollX = frac * Math.max(0, totalW - W);

      for (let i = 0; i < N; i++) {
        const left = xs[i] - scrollX;
        const w = ws[i];
        const r = w < 62 ? 20 : 26;
        els[i].el.style.width = w.toFixed(2) + 'px';
        els[i].el.style.borderRadius = r + 'px';
        els[i].el.style.transform = `translate3d(${left.toFixed(2)}px,0,0)`;
        if (els[i].badge) els[i].badge.style.opacity = w > 125 ? '1' : '0';
      }
    };

    const tick = (now) => {
      if (dragging) { raf = 0; return; }
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vel += ((target - pos) * 240 - vel * 21.5) * dt;
        pos += vel * dt;
      }
      layout();
      if (Math.abs(target - pos) < 0.002 && Math.abs(vel) < 0.01) {
        pos = target; vel = 0; layout(); raf = 0;
      } else raf = requestAnimationFrame(tick);
    };
    const snapTo = (idx) => {
      target = Math.max(0, Math.min(N - 1, idx));
      if (RM) { pos = target; vel = 0; layout(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(tick); }
    };

    car.addEventListener('pointerdown', (e) => {
      if (N <= 1) return;
      dragging = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY;
      startPos = pos; lastX = e.clientX; lastMoveT = performance.now(); vxPx = 0; moved = false; lockedH = false;
      cancelAnimationFrame(raf); raf = 0; vel = 0;
    }, { passive: true });
    car.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!lockedH) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { dragging = false; return; }
        if (Math.abs(dx) > 6) {
          lockedH = true; moved = true; car.classList.add('drag');
          try { car.setPointerCapture(pid); } catch (_) {}
        } else return;
      }
      const stepPx = Math.max(120, (car.clientWidth || 300) * 0.48);
      let next = startPos - dx / stepPx;
      if (next < 0) next *= 0.28;
      else if (next > N - 1) next = (N - 1) + (next - (N - 1)) * 0.28;
      const now = performance.now();
      const dt = Math.max(8, now - lastMoveT);
      vxPx = (e.clientX - lastX) / dt;
      lastX = e.clientX; lastMoveT = now;
      pos = next;
      layout();
    }, { passive: true });

    const endDrag = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = -1; car.classList.remove('drag');
      let dest = Math.round(pos - vxPx * 0.35);
      dest = Math.max(0, Math.min(N - 1, dest));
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

  function setPreviewOpen(next) {
    if (!cardEl || !btnEl || !wrapEl) return;
    open = !!next;
    btnEl.setAttribute('aria-expanded', open ? 'true' : 'false');
    hiddenNodes.forEach((n) => { n.style.display = open ? 'none' : ''; });
    wrapEl.classList.toggle('on', open);
    vibe(8);
    if (open) {
      if (photosCache) { renderCarousel(wrapEl, photosCache); return; }
      const W = wrapEl.clientWidth || 300;
      const H = Math.round(Math.max(166, Math.min(232, W * 0.56)));
      wrapEl.innerHTML = `<div class="pf-m3-skel" style="height:${H}px"><span style="flex:59"></span><span style="flex:27"></span><span style="flex:14"></span></div>`;
      loadPhotos().then((list) => { if (open) renderCarousel(wrapEl, list); });
    }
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

    hiddenNodes = [...cardEl.children].filter((ch) => ch !== hdrRow && !ch.contains(hdrRow) && !ch.classList.contains('pf-qp-wrap'));
    wrapEl = document.createElement('div');
    wrapEl.className = 'pf-qp-wrap';
    cardEl.appendChild(wrapEl);

    btnEl.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      setPreviewOpen(!open);
    });
  }

  function unmount() {
    if (open) setPreviewOpen(false);
    if (btnEl) { btnEl.remove(); btnEl = null; }
    if (wrapEl) { wrapEl.remove(); wrapEl = null; }
    hiddenNodes = [];
  }

  function syncVisibility() {
    if (devOn && userPref) mount();
    else unmount();
  }

  window.__syncDevModePixelfed = (isDev) => {
    devOn = !!isDev;
    try { sessionStorage.setItem(DEV_STATE_KEY, devOn ? '1' : '0'); } catch (_) {}
    syncVisibility();
  };
  window.__setDevPixelfedPreview = (on) => {
    userPref = !!on;
    try { localStorage.setItem(PREF_KEY, userPref ? '1' : '0'); } catch (_) {}
    syncVisibility();
  };
  window.__getDevPixelfedPreview = () => userPref;

  function watchDevModeToast() {
    const check = () => {
      if (document.querySelector('[data-dev-pf], [data-dev-qr], [data-dev-fest]')) {
        if (!devOn) window.__syncDevModePixelfed(true);
      }
    };
    const scanNode = (node) => {
      if (!node || node.nodeType !== 1) return;
      const t = (node.textContent || '').trim();
      if (/^Developer Mode ON$/i.test(t)) window.__syncDevModePixelfed(true);
      else if (/^Developer Mode OFF$/i.test(t)) window.__syncDevModePixelfed(false);
    };
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver((muts) => {
        for (let i = 0; i < muts.length; i++) muts[i].addedNodes.forEach(scanNode);
        check();
      }).observe(document.body, { childList: true, subtree: true });
    }
    check();
  }

  const boot = () => {
    watchDevModeToast();
    syncVisibility();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
