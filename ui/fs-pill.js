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
    if (document.getElementById('fs-pill-css')) return;
    const st = document.createElement('style');
    st.id = 'fs-pill-css';
    st.textContent =
      '.pill-bar.fs-pill-on .brand-name{opacity:0!important;transition:opacity .16s ease}' +
      '.header-av-wrap.fs-av-active{position:relative;z-index:8!important;will-change:transform;touch-action:none!important}' +
      '.fs-pill{position:absolute;top:50%;left:6px;height:52px;width:52px;border-radius:999px;z-index:6;pointer-events:none;opacity:0;overflow:hidden;box-sizing:border-box;transform:translate3d(0,-50%,0);will-change:width,opacity;background:color-mix(in srgb,var(--pri-c,#ebd9ff) 56%,var(--surf-highest,#e1dce9));-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%)}' +
      'html[data-theme="dark"] .fs-pill{background:color-mix(in srgb,var(--pri-c,#583c7a) 52%,var(--surf-highest,#322c37))}' +
      '.fs-pill.is-exit{background:color-mix(in srgb,var(--ter-c,#ffd5e7) 58%,var(--surf-highest,#e1dce9))}' +
      'html[data-theme="dark"] .fs-pill.is-exit{background:color-mix(in srgb,var(--ter-c,#61334a) 58%,var(--surf-highest,#322c37))}' +
      '.fs-pill-fill{position:absolute;top:0;left:0;bottom:0;width:52px;border-radius:999px;background:color-mix(in srgb,var(--pri,#6e5191) 24%,transparent);pointer-events:none;will-change:width,opacity}' +
      '.fs-pill.is-exit .fs-pill-fill{background:color-mix(in srgb,var(--on-ter-c,#ffd5e7) 22%,transparent)}' +
      '.fs-pill-hint{position:absolute;left:54px;right:48px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;gap:2px;pointer-events:none;color:var(--on-pri-c,#472c69);opacity:.48;will-change:opacity}' +
      '.fs-pill.is-exit .fs-pill-hint{color:var(--on-ter-c,#61334a)}' +
      '.fs-pill-hint svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}' +
      '.fs-pill-tgt{position:absolute;right:7px;top:50%;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:color-mix(in srgb,var(--pri,#6e5191) 18%,transparent);color:var(--on-pri-c,#472c69);transform:translate3d(0,-50%,0) scale(.5);will-change:transform,background-color,color;transition:background-color .2s ease,color .2s ease}' +
      '.fs-pill.is-exit .fs-pill-tgt{background:color-mix(in srgb,var(--on-ter-c,#ffd5e7) 18%,transparent);color:var(--on-ter-c,#61334a)}' +
      '.fs-pill-tgt.is-armed{background:var(--pri,#6e5191)!important;color:var(--on-pri,#fbf8fe)!important}' +
      '.fs-pill.is-exit .fs-pill-tgt.is-armed{background:var(--on-ter-c,#61334a)!important;color:var(--ter-c,#ffd5e7)!important}' +
      '.fs-pill-tgt svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}';
    document.head.appendChild(st);
  }
  const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5 10 17l8.5-9.5"/></svg>';
  const ICON_CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>';
  const ICON_CHEV  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';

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
    if (!bar || !avWrap || avWrap._fsPillInit) return;
    avWrap._fsPillInit = true;
    injectStyles();

    const pill = document.createElement('div');
    pill.className = 'fs-pill';
    pill.setAttribute('aria-hidden', 'true');
    pill.innerHTML =
      '<span class="fs-pill-fill"></span>' +
      `<span class="fs-pill-hint">${ICON_CHEV}</span>` +
      `<span class="fs-pill-tgt">${ICON_CHECK}</span>`;
    bar.appendChild(pill);

    const fillEl = pill.querySelector('.fs-pill-fill');
    const hintEl = pill.querySelector('.fs-pill-hint');
    const tgtEl = pill.querySelector('.fs-pill-tgt');

    const MIN_W = 52;
    let trackW = 142, maxDrag = 90;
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
      const setBtn = document.getElementById('open-settings');
      let maxAvail = 146;
      if (setBtn) {
        const sR = setBtn.getBoundingClientRect();
        if (sR.left > avR.left + 80) maxAvail = Math.floor(sR.left - (barR.left + leftOff) - 8);
      }
      trackW = Math.max(110, Math.min(146, maxAvail));
      maxDrag = Math.max(54, trackW - MIN_W);
    }

    function paint() {
      const op = Math.max(0, Math.min(1, openP));
      const curW = Math.max(MIN_W, MIN_W + (trackW - MIN_W) * openP);
      const frac = maxDrag > 0 ? Math.max(0, Math.min(1, dragX / maxDrag)) : 0;

      pill.style.width = curW.toFixed(2) + 'px';
      pill.style.opacity = Math.min(1, op * 1.45).toFixed(3);
      fillEl.style.width = Math.max(MIN_W, Math.min(curW, MIN_W + Math.max(0, dragX))).toFixed(2) + 'px';
      fillEl.style.opacity = (0.35 + frac * 0.65).toFixed(3);
      hintEl.style.opacity = Math.max(0, (op - frac * 1.35) * 0.52).toFixed(3);

      const safeTgtSc = Math.max(0.35, Math.min(1.28, tgtSc));
      tgtEl.style.transform = `translate3d(0,-50%,0) scale(${safeTgtSc.toFixed(4)})`;

      const avSc = active ? (armed ? 1.05 : 1.02) : (1 + op * 0.02);
      if (op > 0.005 || Math.abs(dragX) > 0.15) {
        avWrap.style.transform = `translate3d(${dragX.toFixed(2)}px,0,0) scale(${avSc.toFixed(4)})`;
      } else {
        avWrap.style.transform = '';
      }
    }

    function step(now) {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000));
      lt = now;

      const kO = openTgt > 0.5 ? 240 : 185;
      const dO = openTgt > 0.5 ? 17.5 : 19.0;
      const kX = 250, dX = 18.2;
      const kT = 270, dT = 15.0;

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
          avWrap.classList.remove('fs-av-active');
          avWrap.style.transform = '';
          pill.style.opacity = '0';
          tgtEl.classList.remove('is-armed');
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
          avWrap.classList.remove('fs-av-active');
          avWrap.style.transform = '';
        }
        return;
      }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    }

    function activatePill() {
      if (!holding || active) return;
      active = true;
      armed = false;
      exitMode = isFs();
      computeTrackMetrics();
      pill.classList.toggle('is-exit', exitMode);
      tgtEl.innerHTML = exitMode ? ICON_CROSS : ICON_CHECK;
      tgtEl.classList.remove('is-armed');
      bar.classList.add('fs-pill-on');
      avWrap.classList.add('fs-av-active');
      suppressUntil = performance.now() + 900;
      openTgt = 1;
      tgtScTgt = 1;
      vibe(9);
      try { avWrap.setPointerCapture(pid); } catch (_) {}
      wake();
    }

    function finishGesture(doAction) {
      clearTimeout(holdTimer);
      holding = false;
      if (!active) { pid = -1; return; }
      const shouldFire = doAction && armed;
      active = false;
      armed = false;
      suppressUntil = performance.now() + 420;
      try { avWrap.releasePointerCapture(pid); } catch (_) {}
      pid = -1;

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

    avWrap.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      holding = true;
      pid = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(activatePill, 260);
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
      if (dx < 0) dragX = dx * 0.14;
      else if (dx <= maxDrag) dragX = dx;
      else dragX = maxDrag + (dx - maxDrag) * 0.20;

      const nowArmed = dragX >= maxDrag * 0.72;
      if (nowArmed !== armed) {
        armed = nowArmed;
        tgtEl.classList.toggle('is-armed', armed);
        tgtScTgt = armed ? 1.14 : 1.0;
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
