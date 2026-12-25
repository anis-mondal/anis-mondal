(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canCustom = typeof CSS !== 'undefined' && (CSS.supports('scrollbar-width', 'none') || 'webkitOverflowScrolling' in document.documentElement.style);
  if (!canCustom) return;

  const oldSt = document.getElementById('m3-sb-css');
  if (oldSt) oldSt.remove();
  const st = document.createElement('style');
  st.id = 'm3-sb-css';
  st.textContent =
    'html.m3-sb-on,html.m3-sb-on body,.m3-sb-host{scrollbar-width:none;-ms-overflow-style:none}' +
    'html.m3-sb-on::-webkit-scrollbar,html.m3-sb-on body::-webkit-scrollbar,.m3-sb-host::-webkit-scrollbar{display:none;width:0;height:0}' +
    '.m3-sb-rail{position:fixed;top:0;right:2px;width:30px;height:100%;z-index:160;pointer-events:none;opacity:0;transition:opacity .25s ease}' +
    '.m3-sb-rail.vis{opacity:1}' +
    '.m3-sb-thumb{position:absolute;right:3px;top:0;width:5.5px;border-radius:999px;background:color-mix(in srgb,var(--pri,#78527c) 78%,var(--ink,#352d35));opacity:.88;pointer-events:auto;touch-action:none;cursor:grab;will-change:transform,width,height;box-shadow:0 2px 8px rgba(0,0,0,.16)}' +
    '.m3-sb-thumb::before{content:"";position:absolute;inset:-14px -8px -14px -26px;touch-action:none}' +
    '.m3-sb-rail.drag .m3-sb-thumb{cursor:grabbing;background:var(--pri,#78527c);opacity:1}';
  document.head.appendChild(st);
  document.documentElement.classList.add('m3-sb-on');

  const vibe = (m) => { if (!RM && navigator.vibrate) try { navigator.vibrate(m); } catch {} };

  function attachScrollbar(target, isWin = false) {
    if (!target || target._m3sb) return;
    target._m3sb = true;
    if (!isWin) target.classList.add('m3-sb-host');

    const rail = document.createElement('div');
    rail.className = 'm3-sb-rail';
    rail.setAttribute('aria-hidden', 'true');
    const thumb = document.createElement('div');
    thumb.className = 'm3-sb-thumb';
    rail.appendChild(thumb);
    document.body.appendChild(rail);

    let w = 5.5, vw = 0, tw = 5.5, wRaf = 0, wLt = 0, posRaf = 0, hideTm = 0;
    let dragging = false, pid = -1, startY = 0, startScroll = 0;
    const padT = isWin ? 10 : 8, padB = isWin ? 10 : 8;

    function getMetrics() {
      if (isWin) {
        const doc = document.documentElement;
        const viewH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
        return { top: 0, right: 2, viewH, scrollH: Math.max(doc.scrollHeight, document.body.scrollHeight), scrollT: window.scrollY };
      }
      const r = target.getBoundingClientRect();
      return { top: r.top, right: Math.max(2, window.innerWidth - r.right + 2), viewH: r.height, scrollH: target.scrollHeight, scrollT: target.scrollTop };
    }

    function syncPos(show = false) {
      const m = getMetrics(), maxS = m.scrollH - m.viewH;
      if (maxS <= 6 || m.viewH < 60) { rail.classList.remove('vis'); return; }
      rail.style.top = `${m.top.toFixed(1)}px`;
      rail.style.height = `${m.viewH.toFixed(1)}px`;
      rail.style.right = `${m.right.toFixed(1)}px`;
      const trackH = Math.max(20, m.viewH - padT - padB);
      const th = Math.max(44, Math.min(trackH * 0.52, (m.viewH / m.scrollH) * trackH));
      const frac = Math.max(0, Math.min(1, m.scrollT / maxS));
      thumb.style.height = `${th.toFixed(1)}px`;
      thumb.style.transform = `translate3d(0,${(padT + frac * (trackH - th)).toFixed(1)}px,0)`;
      if (show || dragging) {
        rail.classList.add('vis');
        clearTimeout(hideTm);
        if (!dragging) hideTm = setTimeout(() => rail.classList.remove('vis'), 1400);
      }
    }

    function schedSync(show = false) {
      if (posRaf) return;
      posRaf = requestAnimationFrame(() => { posRaf = 0; syncPos(show); });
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
      e.preventDefault(); e.stopPropagation();
      dragging = true; pid = e.pointerId; startY = e.clientY;
      startScroll = isWin ? window.scrollY : target.scrollTop;
      rail.classList.add('drag', 'vis'); clearTimeout(hideTm);
      try { thumb.setPointerCapture(pid); } catch {}
      setW(12); vibe(7);
    }, { passive: false });

    const onMove = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      if (e.cancelable) e.preventDefault();
      const m = getMetrics(), maxS = Math.max(1, m.scrollH - m.viewH);
      const trackH = Math.max(20, m.viewH - padT - padB);
      const th = Math.max(44, Math.min(trackH * 0.52, (m.viewH / m.scrollH) * trackH));
      const nextS = Math.max(0, Math.min(maxS, startScroll + ((e.clientY - startY) / Math.max(1, trackH - th)) * maxS));
      if (isWin) window.scrollTo({ top: nextS, behavior: 'instant' });
      else target.scrollTop = nextS;
      syncPos(true);
    };
    const endDrag = (e) => {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false; pid = -1; rail.classList.remove('drag');
      setW(5.5); hideTm = setTimeout(() => rail.classList.remove('vis'), 1400);
    };
    thumb.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointermove', onMove, { passive: false });
    thumb.addEventListener('pointerup', endDrag);
    window.addEventListener('pointerup', endDrag);
    thumb.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointercancel', endDrag);
    thumb.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !dragging) setW(9.5); });
    thumb.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !dragging) setW(5.5); });

    (isWin ? window : target).addEventListener('scroll', () => schedSync(true), { passive: true });
    window.addEventListener('resize', () => schedSync(false), { passive: true });
    if (isWin && window.visualViewport) window.visualViewport.addEventListener('resize', () => schedSync(false), { passive: true });
    syncPos(false);
  }

  const init = () => {
    attachScrollbar(window, true);
    ['#gs-sc', '#settings-dlg .dlg-inner'].forEach(sel => {
      const el = document.querySelector(sel);
      if (el) attachScrollbar(el, false);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
