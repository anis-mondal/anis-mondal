(() => {
  const root = document.documentElement;
  const reqFs = root.requestFullscreen || root.webkitRequestFullscreen || root.mozRequestFullScreen || root.msRequestFullscreen;
  const exitFs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
  const fsSupported = Boolean(
    reqFs && exitFs &&
    (document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? document.mozFullScreenEnabled ?? document.msFullscreenEnabled)
  );
  if (!fsSupported) return;

  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };
  const FS_KEY = 'anis-fs-persist';
  const isFs = () => Boolean(
    document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement
  );

  let savedVpContent = null;
  function lockDesktopViewportIfNeeded() {
    const vp = document.querySelector('meta[name="viewport"]');
    if (!vp) return;
    const w = window.innerWidth || 0;
    const isNarrowScreen = (window.screen && Math.min(window.screen.width, window.screen.height) < 720);
    if (w >= 760 && isNarrowScreen) {
      if (savedVpContent === null) savedVpContent = vp.getAttribute('content') || '';
      vp.setAttribute('content', `width=${Math.max(980, Math.round(w))}, viewport-fit=cover`);
    }
  }
  function restoreViewportIfLocked() {
    if (savedVpContent === null) return;
    const vp = document.querySelector('meta[name="viewport"]');
    if (vp) vp.setAttribute('content', savedVpContent);
    savedVpContent = null;
  }

  function enterFullscreen() {
    lockDesktopViewportIfNeeded();
    try {
      let p;
      try { p = reqFs.call(root, { navigationUI: 'hide' }); }
      catch (_) { p = reqFs.call(root); }
      if (p && typeof p.catch === 'function') p.catch(() => { if (!isFs()) restoreViewportIfLocked(); });
    } catch (_) { if (!isFs()) restoreViewportIfLocked(); }
  }

  function leaveFullscreen() {
    try {
      const p = exitFs.call(document);
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  function injectStyles() {
    const old = document.getElementById('fs-pill-css');
    if (old) old.remove();
    const st = document.createElement('style');
    st.id = 'fs-pill-css';
    st.textContent =
      '.pill-bar .brand-link{position:relative;z-index:8}' +
      '.pill-bar.fs-av-hold .brand-link,.pill-bar.fs-av-hold .brand-link:active,.pill-bar.fs-pill-on .brand-link,.pill-bar.fs-pill-on .brand-link:active{transform:none!important;transition:none!important}' +
      '.pill-bar .header-av-wrap{position:relative;z-index:8;transform:translate3d(0,0,0);touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}' +
      '.pill-bar .brand-name{display:none;will-change:transform}' +
      '@media(min-width:901px){.pill-bar .brand-name{display:inline-block}}' +
      '@keyframes fsArrowNudge{0%,100%{transform:translate3d(-3px,0,0);opacity:.42}55%{transform:translate3d(4px,0,0);opacity:.96}}' +
      '.fs-pill{position:absolute;top:4px;left:6px;height:52px;width:52px;border-radius:999px;z-index:6;pointer-events:none;opacity:0;overflow:hidden;box-sizing:border-box;will-change:width,opacity;background:var(--ter-c,#ffd5e7)}' +
      'html[data-theme="dark"] .fs-pill{background:var(--ter-c,#61334a)}' +
      '.fs-pill.is-exit{background:var(--pri-c,#ebd9ff)}' +
      'html[data-theme="dark"] .fs-pill.is-exit{background:var(--pri-c,#583c7a)}' +
      '.fs-pill-hint{position:absolute;left:50px;right:46px;top:50%;z-index:1;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;pointer-events:none;color:var(--on-ter-c,#61334a);opacity:0;will-change:opacity}' +
      '.fs-pill.is-exit .fs-pill-hint{color:var(--on-pri-c,#472c69)}' +
      '.fs-pill-hint svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
      '.fs-pill.is-nudging .fs-pill-hint svg{animation:fsArrowNudge 1.1s cubic-bezier(.4,0,.2,1) infinite}' +
      '.fs-pill.is-compact .fs-pill-hint{display:none}' +
      '.fs-pill-tgt{position:absolute;right:6px;top:50%;z-index:2;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:color-mix(in srgb,var(--on-ter-c,#61334a) 18%,var(--ter-c,#ffd5e7));color:var(--on-ter-c,#61334a);transform:translate3d(0,-50%,0) scale(.5);will-change:transform,opacity,background-color,color;transition:background-color .2s ease,color .2s ease}' +
      'html[data-theme="dark"] .fs-pill-tgt{background:color-mix(in srgb,var(--on-ter-c,#ffd5e7) 20%,var(--ter-c,#61334a))}' +
      '.fs-pill-tgt.is-armed{background:var(--on-ter-c,#61334a)!important;color:var(--ter-c,#ffd5e7)!important}' +
      'html[data-theme="dark"] .fs-pill-tgt.is-armed{background:var(--on-ter-c,#ffd5e7)!important;color:var(--ter-c,#61334a)!important}' +
      '.fs-pill.is-exit .fs-pill-tgt{background:color-mix(in srgb,var(--on-pri-c,#472c69) 18%,var(--pri-c,#ebd9ff));color:var(--on-pri-c,#472c69)}' +
      'html[data-theme="dark"] .fs-pill.is-exit .fs-pill-tgt{background:color-mix(in srgb,var(--on-pri-c,#ebd9ff) 20%,var(--pri-c,#583c7a))}' +
      '.fs-pill.is-exit .fs-pill-tgt.is-armed{background:var(--pri,#6e5191)!important;color:var(--on-pri,#fbf8fe)!important}' +
      '.fs-pill-tgt svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}' +
      '.fs-pill-fill{position:absolute;top:0;left:0;bottom:0;z-index:3;width:52px;border-radius:999px;background:color-mix(in srgb,var(--pri,#6e5191) 76%,var(--pri-c,#ebd9ff));pointer-events:none;will-change:width,opacity}' +
      'html[data-theme="dark"] .fs-pill-fill{background:color-mix(in srgb,var(--pri-c,#583c7a) 74%,var(--pri,#d8bafa))}' +
      '.fs-pill.is-armed .fs-pill-fill{background:var(--pri,#6e5191)}' +
      'html[data-theme="dark"] .fs-pill.is-armed .fs-pill-fill{background:color-mix(in srgb,var(--pri,#d8bafa) 82%,var(--pri-c,#583c7a))}' +
      '.fs-pill.is-exit .fs-pill-fill{background:color-mix(in srgb,var(--on-ter-c,#61334a) 72%,var(--ter-c,#ffd5e7))}' +
      'html[data-theme="dark"] .fs-pill.is-exit .fs-pill-fill{background:color-mix(in srgb,var(--ter-c,#61334a) 68%,var(--on-ter-c,#ffd5e7))}' +
      '.fs-pill.is-exit.is-armed .fs-pill-fill{background:var(--on-ter-c,#61334a)}' +
      'html[data-theme="dark"] .fs-pill.is-exit.is-armed .fs-pill-fill{background:color-mix(in srgb,var(--on-ter-c,#ffd5e7) 84%,var(--ter-c,#61334a))}' +
      '@media(prefers-reduced-motion:reduce){.fs-pill.is-nudging .fs-pill-hint svg{animation:none!important}}';
    document.head.appendChild(st);
  }
  const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg>';
  const ICON_CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
  const ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12m-4.5-4.5L17 12l-4.5 4.5"/></svg>';

  let unloading = false;
  window.addEventListener('beforeunload', () => { unloading = true; });
  window.addEventListener('pagehide', () => { unloading = true; });

  function setWantFs(val) {
    try {
      if (val) sessionStorage.setItem(FS_KEY, '1');
      else sessionStorage.removeItem(FS_KEY);
    } catch (_) {}
  }
  function wantsFs() {
    try { return sessionStorage.getItem(FS_KEY) === '1'; } catch (_) { return false; }
  }

  function setupReloadRestore() {
    if (!wantsFs() || isFs()) return;
    const tryRestore = () => {
      if (!wantsFs() || isFs()) { cleanup(); return; }
      enterFullscreen();
      cleanup();
    };
    const cleanup = () => {
      window.removeEventListener('pointerdown', tryRestore, true);
      window.removeEventListener('keydown', tryRestore, true);
    };
    window.addEventListener('pointerdown', tryRestore, true);
    window.addEventListener('keydown', tryRestore, true);
  }

  function mount() {
    const bar = document.querySelector('.pill-bar');
    const avWrap = bar && bar.querySelector('.header-av-wrap');
    const brandLink = avWrap && avWrap.closest('.brand-link');
    const brandName = brandLink && brandLink.querySelector('.brand-name');
    if (!bar || !avWrap || avWrap._fsPillInit) return;
    avWrap._fsPillInit = true;
    injectStyles();
    setupReloadRestore();

    if (brandLink) brandLink.setAttribute('draggable', 'false');

    const pill = document.createElement('div');
    pill.className = 'fs-pill';
    pill.setAttribute('aria-hidden', 'true');
    pill.innerHTML =
      `<span class="fs-pill-hint">${ICON_ARROW}</span>` +
      `<span class="fs-pill-tgt">${ICON_CHECK}</span>` +
      '<span class="fs-pill-fill"></span>';
    bar.appendChild(pill);

    const fillEl = pill.querySelector('.fs-pill-fill');
    const hintEl = pill.querySelector('.fs-pill-hint');
    const tgtEl = pill.querySelector('.fs-pill-tgt');

    const PAD = 4;
    let pillH = 52, trackW = 142, maxDrag = 90, nameShift = 98;
    let active = false, holding = false, armed = false, exitMode = false;
    let holdTimer = 0, pid = -1, startX = 0, startY = 0, suppressUntil = 0;

    let openP = 0, openV = 0, openTgt = 0;
    let dragX = 0, dragVX = 0, dragTgt = 0;
    let tgtSc = 0.5, tgtVSc = 0, tgtScTgt = 0.5;
    let raf = 0, lt = 0;

    function computeTrackMetrics() {
      const barR = bar.getBoundingClientRect();
      const avR = avWrap.getBoundingClientRect();
      const avSz = Math.round(avR.width || 44);
      pillH = avSz + PAD * 2;
      const avCx = avR.left + avR.width * 0.5;
      const avCy = avR.top + avR.height * 0.5;
      const leftOff = Math.round(avCx - barR.left - pillH * 0.5);
      const topOff = Math.round(avCy - barR.top - pillH * 0.5);

      pill.style.height = pillH + 'px';
      pill.style.left = leftOff + 'px';
      pill.style.top = topOff + 'px';

      let rightBound = barR.right - 12;
      const navEl = document.getElementById('main-nav');
      const setBtn = document.getElementById('open-settings');
      if (navEl && getComputedStyle(navEl).display !== 'none') {
        const nR = navEl.getBoundingClientRect();
        if (nR.left > avR.left + 80) rightBound = Math.min(rightBound, nR.left - 12);
      } else if (setBtn) {
        const sR = setBtn.getBoundingClientRect();
        if (sR.left > avR.left + 80) rightBound = Math.min(rightBound, sR.left - 8);
      }

      const maxAvail = Math.floor(rightBound - (barR.left + leftOff));
      const idealW = Math.round(barR.width * 0.40);
      trackW = Math.max(96, Math.min(148, idealW, maxAvail));
      maxDrag = Math.max(44, trackW - pillH);
      pill.classList.toggle('is-compact', trackW < 118);

      if (brandName && getComputedStyle(brandName).display !== 'none') {
        const pillRight = (barR.left + leftOff) + trackW;
        const nameR = brandName.getBoundingClientRect();
        const curShift = nameR.left < pillRight + 8 ? Math.ceil(pillRight + 8 - nameR.left) : 0;
        const maxSafeShift = Math.max(0, Math.floor(rightBound - nameR.right - 4));
        nameShift = Math.min(curShift, maxSafeShift > 0 ? maxSafeShift : curShift);
      } else {
        nameShift = 0;
      }
    }

    function paint() {
      const op = Math.max(0, Math.min(1, openP));
      const curW = Math.max(pillH, pillH + (trackW - pillH) * openP);
      const clampedX = Math.max(0, Math.min(maxDrag, dragX));
      const frac = maxDrag > 0 ? Math.max(0, Math.min(1, clampedX / maxDrag)) : 0;

      pill.style.width = curW.toFixed(2) + 'px';
      pill.style.opacity = Math.min(1, op * 1.5).toFixed(3);

      const fillW = Math.max(pillH, Math.min(curW, pillH + clampedX));
      fillEl.style.width = fillW.toFixed(2) + 'px';
      fillEl.style.opacity = (op * (0.28 + frac * 0.72)).toFixed(3);

      hintEl.style.opacity = Math.max(0, (op - frac * 1.55) * 0.90).toFixed(3);

      const safeTgtSc = Math.max(0.35, Math.min(1.18, tgtSc));
      tgtEl.style.transform = `translate3d(0,-50%,0) scale(${safeTgtSc.toFixed(4)})`;
      tgtEl.style.opacity = (op * Math.max(0, Math.min(1, 1 - Math.max(0, frac - 0.78) * 4.5))).toFixed(3);

      avWrap.style.transform = `translate3d(${clampedX.toFixed(2)}px,0,0)`;

      if (brandName && nameShift > 0) {
        brandName.style.transform = `translate3d(${(nameShift * op).toFixed(2)}px,0,0)`;
      }
    }
    function step(now) {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000));
      lt = now;

      const kO = openTgt > 0.5 ? 245 : 195;
      const dO = openTgt > 0.5 ? 17.8 : 20.5;
      const kX = 255, dX = 19.2;
      const kT = 275, dT = 15.8;

      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        openV += ((openTgt - openP) * kO - openV * dO) * dt;
        openP += openV * dt;
        if (!active) {
          dragVX += ((dragTgt - dragX) * kX - dragVX * dX) * dt;
          dragX += dragVX * dt;
        }
        tgtVSc += ((tgtScTgt - tgtSc) * kT - tgtVSc * dT) * dt;
        tgtSc += tgtVSc * dt;
      }

      paint();

      const doneO = Math.abs(openTgt - openP) < 0.002 && Math.abs(openV) < 0.015;
      const doneX = active || (Math.abs(dragTgt - dragX) < 0.15 && Math.abs(dragVX) < 1.2);
      const doneT = Math.abs(tgtScTgt - tgtSc) < 0.003 && Math.abs(tgtVSc) < 0.02;

      if (doneO && doneX && doneT && !active) {
        openP = openTgt; openV = 0;
        dragX = dragTgt; dragVX = 0;
        tgtSc = tgtScTgt; tgtVSc = 0;
        paint();
        if (openTgt === 0) {
          bar.classList.remove('fs-pill-on', 'fs-av-hold');
          pill.classList.remove('is-nudging', 'is-armed');
          pill.style.opacity = '0';
          tgtEl.classList.remove('is-armed');
          if (brandName) brandName.style.transform = '';
        }
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    }

    function wake() {
      if (RM) {
        openP = openTgt; openV = 0;
        if (!active) { dragX = dragTgt; dragVX = 0; }
        tgtSc = tgtScTgt; tgtVSc = 0;
        paint();
        if (openTgt === 0) {
          bar.classList.remove('fs-pill-on', 'fs-av-hold');
          pill.classList.remove('is-nudging', 'is-armed');
          if (brandName) brandName.style.transform = '';
        }
        return;
      }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    }

    function activatePill() {
      if (!holding || active) return;
      active = true;
      armed = false;
      dragX = 0; dragVX = 0; dragTgt = 0;
      exitMode = isFs();
      computeTrackMetrics();
      pill.classList.toggle('is-exit', exitMode);
      pill.classList.remove('is-armed');
      pill.classList.add('is-nudging');
      tgtEl.innerHTML = exitMode ? ICON_CROSS : ICON_CHECK;
      tgtEl.classList.remove('is-armed');
      bar.classList.add('fs-pill-on');
      suppressUntil = performance.now() + 900;
      openTgt = 1;
      tgtScTgt = 1;
      vibe(9);
      try { if (pid >= 0) avWrap.setPointerCapture(pid); } catch (_) {}
      wake();
    }

    function finishGesture(doAction) {
      clearTimeout(holdTimer);
      holding = false;
      const curPid = pid;
      pid = -1;
      if (!active) {
        bar.classList.remove('fs-av-hold');
        return;
      }
      const shouldFire = doAction && armed;
      active = false;
      armed = false;
      suppressUntil = performance.now() + 380;
      pill.classList.remove('is-nudging', 'is-armed');
      try { if (curPid >= 0) avWrap.releasePointerCapture(curPid); } catch (_) {}

      if (shouldFire) {
        vibe([12, 22, 10]);
        if (isFs()) {
          setWantFs(false);
          leaveFullscreen();
        } else {
          setWantFs(true);
          enterFullscreen();
        }
      }

      dragTgt = 0;
      openTgt = 0;
      tgtScTgt = 0.5;
      tgtEl.classList.remove('is-armed');
      wake();
    }

    const onFsChange = () => {
      clearTimeout(holdTimer);
      holding = false;
      if (!isFs()) { restoreViewportIfLocked(); if (!unloading) setWantFs(false); }
      if (active) finishGesture(false);
      else { pid = -1; bar.classList.remove('fs-av-hold'); }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    avWrap.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      clearTimeout(holdTimer);
      if (active) finishGesture(false);
      bar.classList.add('fs-av-hold');
      holding = true;
      pid = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      holdTimer = setTimeout(activatePill, 240);
    }, { passive: true });

    const onMove = (e) => {
      if (e.pointerId !== pid) return;
      if (!active) {
        if (holding && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
          clearTimeout(holdTimer);
          holding = false;
          bar.classList.remove('fs-av-hold');
        }
        return;
      }
      if (e.cancelable) e.preventDefault();
      const dx = e.clientX - startX;
      dragX = Math.max(0, Math.min(maxDrag, dx));
      pill.classList.toggle('is-nudging', dragX < 6);

      const nowArmed = dragX >= maxDrag * 0.72;
      if (nowArmed !== armed) {
        armed = nowArmed;
        pill.classList.toggle('is-armed', armed);
        tgtEl.classList.toggle('is-armed', armed);
        tgtScTgt = armed ? 1.12 : 1.0;
        vibe(armed ? 10 : 5);
      }
      paint();
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', (e) => { if (e.pointerId === pid) finishGesture(true); }, { passive: true });
    window.addEventListener('pointercancel', (e) => { if (e.pointerId === pid) finishGesture(false); }, { passive: true });
    avWrap.addEventListener('contextmenu', (e) => { if (holding || active || performance.now() < suppressUntil) e.preventDefault(); });

    if (brandLink) {
      brandLink.addEventListener('click', (e) => {
        if (active || performance.now() < suppressUntil) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      }, true);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
