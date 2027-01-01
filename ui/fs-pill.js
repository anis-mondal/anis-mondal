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
  const isFs = () => Boolean(
    document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement
  );

  function injectStyles() {
    const old = document.getElementById('fs-pill-css');
    if (old) old.remove();
    const st = document.createElement('style');
    st.id = 'fs-pill-css';
    st.textContent =
      '.pill-bar .header-av-wrap{position:relative;z-index:8;transform:translate3d(0,0,0);touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}' +
      '.pill-bar.fs-pill-on .brand-link,.pill-bar.fs-pill-on .brand-link:active{transform:none!important}' +
      '.pill-bar .brand-name{display:none;will-change:transform}' +
      '@media(min-width:901px){.pill-bar .brand-name{display:inline-block}}' +
      '@keyframes fsArrowNudge{0%,100%{transform:translate3d(-2px,0,0);opacity:.45}55%{transform:translate3d(4px,0,0);opacity:.95}}' +
      '.fs-pill{position:absolute;top:50%;left:6px;height:52px;width:52px;border-radius:999px;z-index:6;pointer-events:none;opacity:0;overflow:hidden;box-sizing:border-box;transform:translate3d(0,-50%,0);will-change:width,opacity;' +
        'background:color-mix(in srgb,var(--pri) 24%,var(--ter-c,#ffd5e7))}' +
      'html[data-theme="dark"] .fs-pill{background:color-mix(in srgb,var(--pri-c,#583c7a) 68%,var(--ter-c,#61334a))}' +
      '.fs-pill.is-exit{background:color-mix(in srgb,var(--on-ter-c,#61334a) 22%,var(--ter-c,#ffd5e7))}' +
      'html[data-theme="dark"] .fs-pill.is-exit{background:color-mix(in srgb,var(--ter-c,#61334a) 74%,var(--pri-c,#583c7a))}' +
      '.fs-pill-fill{position:absolute;top:0;left:0;bottom:0;width:52px;border-radius:999px;background:color-mix(in srgb,var(--pri,#6e5191) 34%,transparent);pointer-events:none;will-change:width,opacity}' +
      'html[data-theme="dark"] .fs-pill-fill{background:color-mix(in srgb,var(--pri,#d8bafa) 28%,transparent)}' +
      '.fs-pill.is-exit .fs-pill-fill{background:color-mix(in srgb,var(--on-ter-c,#61334a) 28%,transparent)}' +
      '.fs-pill-hint{position:absolute;left:50px;right:46px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;pointer-events:none;color:var(--on-pri-c,#472c69);opacity:0;will-change:opacity}' +
      '.fs-pill.is-exit .fs-pill-hint{color:var(--on-ter-c,#61334a)}' +
      '.fs-pill-hint svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}' +
      '.fs-pill.is-nudging .fs-pill-hint svg{animation:fsArrowNudge 1.15s cubic-bezier(.4,0,.2,1) infinite}' +
      '.fs-pill.is-compact .fs-pill-hint{display:none}' +
      '.fs-pill-tgt{position:absolute;right:7px;top:50%;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:var(--ter-c,#ffd5e7);color:var(--on-ter-c,#61334a);transform:translate3d(0,-50%,0) scale(.5);will-change:transform,background-color,color;transition:background-color .18s ease,color .18s ease}' +
      '.fs-pill.is-exit .fs-pill-tgt{background:var(--pri-c,#ebd9ff);color:var(--on-pri-c,#472c69)}' +
      '.fs-pill-tgt.is-armed{background:var(--pri,#6e5191)!important;color:var(--on-pri,#fbf8fe)!important}' +
      '.fs-pill.is-exit .fs-pill-tgt.is-armed{background:var(--on-ter-c,#61334a)!important;color:var(--ter-c,#ffd5e7)!important}' +
      '.fs-pill-tgt svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}' +
      '@media(prefers-reduced-motion:reduce){.fs-pill.is-nudging .fs-pill-hint svg{animation:none!important}}';
    document.head.appendChild(st);
  }
  const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg>';
  const ICON_CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
  const ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12m-4.5-4.5L17 12l-4.5 4.5"/></svg>';

  function toggleFullscreenSync() {
    try {
      if (isFs()) {
        const p = exitFs.call(document);
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        let p;
        try { p = reqFs.call(root, { navigationUI: 'hide' }); }
        catch (_) { p = reqFs.call(root); }
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (_) {}
  }

  function mount() {
    const bar = document.querySelector('.pill-bar');
    const avWrap = bar && bar.querySelector('.header-av-wrap');
    const brandLink = avWrap && avWrap.closest('.brand-link');
    const brandName = brandLink && brandLink.querySelector('.brand-name');
    if (!bar || !avWrap || avWrap._fsPillInit) return;
    avWrap._fsPillInit = true;
    injectStyles();

    if (brandLink) brandLink.setAttribute('draggable', 'false');

    const pill = document.createElement('div');
    pill.className = 'fs-pill';
    pill.setAttribute('aria-hidden', 'true');
    pill.innerHTML =
      '<span class="fs-pill-fill"></span>' +
      `<span class="fs-pill-hint">${ICON_ARROW}</span>` +
      `<span class="fs-pill-tgt">${ICON_CHECK}</span>`;
    bar.appendChild(pill);

    const fillEl = pill.querySelector('.fs-pill-fill');
    const hintEl = pill.querySelector('.fs-pill-hint');
    const tgtEl = pill.querySelector('.fs-pill-tgt');

    const MIN_W = 52;
    let trackW = 142, maxDrag = 90, nameShift = 98;
    let active = false, holding = false, armed = false, exitMode = false;
    let holdTimer = 0, pid = -1, startX = 0, startY = 0, suppressUntil = 0;

    let openP = 0, openV = 0, openTgt = 0;
    let dragX = 0, dragVX = 0, dragTgt = 0;
    let tgtSc = 0.5, tgtVSc = 0, tgtScTgt = 0.5;
    let raf = 0, lt = 0;

    function computeTrackMetrics() {
      const barR = bar.getBoundingClientRect();
      const avR = avWrap.getBoundingClientRect();
      const leftOff = Math.max(4, Math.round(avR.left - barR.left - 4));
      pill.style.left = leftOff + 'px';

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
      trackW = Math.max(94, Math.min(146, idealW, maxAvail));
      maxDrag = Math.max(42, trackW - MIN_W);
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
      const curW = Math.max(MIN_W, MIN_W + (trackW - MIN_W) * openP);
      const clampedX = Math.max(0, Math.min(maxDrag, dragX));
      const frac = maxDrag > 0 ? Math.max(0, Math.min(1, clampedX / maxDrag)) : 0;

      pill.style.width = curW.toFixed(2) + 'px';
      pill.style.opacity = Math.min(1, op * 1.45).toFixed(3);
      fillEl.style.width = Math.max(MIN_W, Math.min(curW, MIN_W + clampedX)).toFixed(2) + 'px';
      fillEl.style.opacity = (0.30 + frac * 0.70).toFixed(3);
      hintEl.style.opacity = Math.max(0, (op - frac * 1.5) * 0.88).toFixed(3);

      const safeTgtSc = Math.max(0.35, Math.min(1.22, tgtSc));
      tgtEl.style.transform = `translate3d(0,-50%,0) scale(${safeTgtSc.toFixed(4)})`;
      avWrap.style.transform = `translate3d(${clampedX.toFixed(2)}px,0,0)`;

      if (brandName && nameShift > 0) {
        brandName.style.transform = `translate3d(${(nameShift * op).toFixed(2)}px,0,0)`;
      }
    }

    function step(now) {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000));
      lt = now;

      const kO = openTgt > 0.5 ? 240 : 190;
      const dO = openTgt > 0.5 ? 18.0 : 20.0;
      const kX = 250, dX = 19.0;
      const kT = 270, dT = 15.5;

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
          bar.classList.remove('fs-pill-on');
          pill.classList.remove('is-nudging');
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
          bar.classList.remove('fs-pill-on');
          pill.classList.remove('is-nudging');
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
      if (!active) return;
      const shouldFire = doAction && armed;
      active = false;
      armed = false;
      suppressUntil = performance.now() + 380;
      pill.classList.remove('is-nudging');
      try { if (curPid >= 0) avWrap.releasePointerCapture(curPid); } catch (_) {}

      if (shouldFire) {
        vibe([12, 22, 10]);
        toggleFullscreenSync();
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
      if (active) finishGesture(false);
      else pid = -1;
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);

    avWrap.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      clearTimeout(holdTimer);
      if (active) finishGesture(false);
      holding = true;
      pid = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      holdTimer = setTimeout(activatePill, 250);
    }, { passive: true });

    const onMove = (e) => {
      if (e.pointerId !== pid) return;
      if (!active) {
        if (holding && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
          clearTimeout(holdTimer);
          holding = false;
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
