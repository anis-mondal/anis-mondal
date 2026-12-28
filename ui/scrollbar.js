(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canCustom = typeof CSS !== 'undefined' && (CSS.supports('scrollbar-width', 'none') || 'webkitOverflowScrolling' in document.documentElement.style);
  if (!canCustom) return;

  const oldSt = document.getElementById('m3-sb-css');
  if (oldSt) oldSt.remove();
  const st = document.createElement('style');
  st.id = 'm3-sb-css';
  st.textContent =
    'html.m3-sb-on,html.m3-sb-on body,#gs-sc.m3-sb-host{scrollbar-width:none;-ms-overflow-style:none}' +
    'html.m3-sb-on::-webkit-scrollbar,html.m3-sb-on body::-webkit-scrollbar,#gs-sc.m3-sb-host::-webkit-scrollbar{display:none;width:0;height:0}' +
    '.m3-sb-rail{position:fixed;top:0;right:0px;width:22px;height:100%;z-index:80;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .24s ease,visibility 0s linear .24s;contain:layout style}' +
    '.m3-sb-rail.sheet{z-index:120}' +
    '.m3-sb-rail.vis{opacity:1;visibility:visible;transition:opacity .24s ease,visibility 0s}' +
    '.m3-sb-thumb{position:absolute;right:2px;top:0;width:4.5px;border-radius:999px;background:var(--pri,#78527c);opacity:.30;pointer-events:none;touch-action:none;cursor:grab;will-change:transform,width;transition:opacity .2s ease}' +
    '.m3-sb-rail.vis .m3-sb-thumb{pointer-events:auto}' +
    '.m3-sb-thumb::before{content:"";position:absolute;inset:-14px -8px -14px -26px;touch-action:none}' +
    '.m3-sb-rail.hov .m3-sb-thumb{opacity:.42}' +
    '.m3-sb-rail.drag .m3-sb-thumb{cursor:grabbing;opacity:.50}';
  document.head.appendChild(st);
  document.documentElement.classList.add('m3-sb-on');

  const vibe = (m) => { if (!RM && navigator.vibrate) try { navigator.vibrate(m); } catch {} };

  function attachScrollbar(target, isWin) {
    if (!target || target._m3sb) return;
    target._m3sb = true;
    if (!isWin) target.classList.add('m3-sb-host');

    const rail = document.createElement('div');
    rail.className = isWin ? 'm3-sb-rail' : 'm3-sb-rail sheet';
    rail.setAttribute('aria-hidden', 'true');
    if (!isWin) rail.style.display = 'none';
    const thumb = document.createElement('div');
    thumb.className = 'm3-sb-thumb';
    rail.appendChild(thumb);
    document.body.appendChild(rail);

    const padT = isWin ? 10 : 8, padB = isWin ? 10 : 8;
    let maxS = 0, travel = 1, th = 44, visible = false, lastMeasure = 0;
    let w = 5.5, vw = 0, tw = 5.5, wRaf = 0, wLt = 0, hideTm = 0, openTm = 0;
    let dragging = false, pid = -1, startY = 0, startScroll = 0;

    function isSheetOpen() {
      const sh = document.getElementById('gs-sh');
      return !!(sh && sh.classList.contains('on'));
    }
    function isHostActive() {
      return isWin ? !isSheetOpen() : isSheetOpen();
    }

    function hideNow() {
      clearTimeout(hideTm);
      dragging = false; pid = -1; visible = false;
      rail.classList.remove('vis', 'drag', 'hov');
      if (!isWin) rail.style.display = 'none';
    }

    function measure() {
      lastMeasure = performance.now();
      if (!isHostActive()) {
        maxS = 0;
        hideNow();
        return;
      }
      if (!isWin) rail.style.display = '';
      let top = 0, right = 2, viewH = 0, scrollH = 0;
      if (isWin) {
        const doc = document.documentElement;
        viewH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
        scrollH = Math.max(doc.scrollHeight, document.body.scrollHeight);
      } else {
        const r = target.getBoundingClientRect();
        top = r.top; right = (window.innerWidth < 760) ? 0 : Math.max(0, window.innerWidth - r.right - 2);
        viewH = r.height; scrollH = target.scrollHeight;
      }
      maxS = Math.max(0, scrollH - viewH);
      if (maxS <= 6 || viewH < 60) {
        visible = false; rail.classList.remove('vis');
        return;
      }
      rail.style.top = `${top.toFixed(1)}px`;
      rail.style.height = `${viewH.toFixed(1)}px`;
      rail.style.right = `${right.toFixed(1)}px`;
      const trackH = Math.max(20, viewH - padT - padB);
      th = Math.max(44, Math.min(trackH * 0.52, (viewH / scrollH) * trackH));
      travel = Math.max(1, trackH - th);
      thumb.style.height = `${th.toFixed(1)}px`;
      updateThumbOnly(false);
    }
    function updateThumbOnly(show) {
      if (maxS <= 6 || !isHostActive()) return;
      const stPos = isWin ? window.scrollY : target.scrollTop;
      const frac = stPos <= 0 ? 0 : (stPos >= maxS ? 1 : stPos / maxS);
      thumb.style.transform = `translate3d(0,${(padT + frac * travel).toFixed(1)}px,0)`;
      if (show || dragging) {
        if (!visible) { visible = true; rail.classList.add('vis'); }
        clearTimeout(hideTm);
        if (!dragging) hideTm = setTimeout(() => { visible = false; rail.classList.remove('vis'); }, 1400);
      }
    }

    function stepW(now) {
      const fdt = Math.min(0.036, Math.max(0.002, (now - wLt) / 1000)); wLt = now;
      let rem = fdt;
      while (rem > 0) { const dt = Math.min(0.004, rem); rem -= dt; vw += ((tw - w) * 260 - vw * 15.5) * dt; w += vw * dt; }
      thumb.style.width = `${Math.max(4, w).toFixed(2)}px`;
      if (Math.abs(tw - w) < 0.05 && Math.abs(vw) < 0.4) { w = tw; vw = 0; thumb.style.width = `${w}px`; wRaf = 0; }
      else wRaf = requestAnimationFrame(stepW);
    }
    function setW(nextW) {
      tw = nextW;
      if (RM) { w = nextW; vw = 0; thumb.style.width = `${w}px`; return; }
      if (!wRaf) { wLt = performance.now(); wRaf = requestAnimationFrame(stepW); }
    }

    thumb.addEventListener('pointerdown', (e) => {
      if (!isHostActive()) return;
      e.preventDefault(); e.stopPropagation();
      measure();
      dragging = true; pid = e.pointerId; startY = e.clientY;
      startScroll = isWin ? window.scrollY : target.scrollTop;
      visible = true; rail.classList.add('drag', 'vis'); clearTimeout(hideTm);
      try { thumb.setPointerCapture(pid); } catch {}
      setW(12); vibe(7);
    }, { passive: false });

    const onMove = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      if (e.cancelable) e.preventDefault();
      const nextS = Math.max(0, Math.min(maxS, startScroll + ((e.clientY - startY) / travel) * maxS));
      if (isWin) window.scrollTo({ top: nextS, behavior: 'instant' });
      else target.scrollTop = nextS;
      updateThumbOnly(true);
    };
    const endDrag = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = -1; rail.classList.remove('drag');
      setW(5.5); hideTm = setTimeout(() => { visible = false; rail.classList.remove('vis'); }, 1400);
    };
    thumb.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    thumb.addEventListener('pointerup', endDrag);
    window.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointercancel', endDrag);
    thumb.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !dragging) { rail.classList.add('hov'); setW(9.5); } });
    thumb.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !dragging) { rail.classList.remove('hov'); setW(5.5); } });

    (isWin ? window : target).addEventListener('scroll', () => {
      if (!isHostActive()) return;
      if (maxS <= 6 || performance.now() - lastMeasure > 2500) measure();
      updateThumbOnly(true);
    }, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('load', () => setTimeout(measure, 300), { once: true });
    if (isWin && window.visualViewport) window.visualViewport.addEventListener('resize', measure, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => { if (!dragging && isHostActive()) measure(); });
      ro.observe(isWin ? document.body : target);
    }

    const sh = document.getElementById('gs-sh');
    if (sh && typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => {
        clearTimeout(openTm);
        if (isHostActive()) openTm = setTimeout(measure, isWin ? 80 : 380);
        else hideNow();
      }).observe(sh, { attributes: true, attributeFilter: ['class'] });
    }
    measure();
  }

  const init = () => {
    attachScrollbar(window, true);
    const gsSc = document.getElementById('gs-sc');
    if (gsSc) attachScrollbar(gsSc, false);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
