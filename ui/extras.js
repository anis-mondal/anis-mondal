(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

  const st = document.createElement('style');
  st.id = 'm3-extras-css';
  st.textContent =
    '.m3-top-btn{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:115;width:52px;height:52px;border:0;border-radius:26px;background:var(--pri-c,#f5c5f7);color:var(--on-pri-c,#2f1135);box-shadow:0 10px 28px rgba(0,0,0,.22);display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;pointer-events:none;will-change:transform,border-radius,opacity;-webkit-tap-highlight-color:transparent}' +
    '.m3-top-btn.vis{pointer-events:auto}' +
    '.m3-top-btn svg{width:24px;height:24px;fill:currentColor;pointer-events:none}' +
    '.m3-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));z-index:195;display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;background:var(--ink,#352d35);color:var(--bg,#fff7fa);font-size:.88rem;font-weight:740;box-shadow:0 12px 32px rgba(0,0,0,.28);pointer-events:none;white-space:nowrap;opacity:0;will-change:transform,opacity}' +
    '.m3-toast svg{width:17px;height:17px;fill:currentColor;flex:none}' +
    '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}' +
    '::view-transition-new(root){z-index:9999}';
  document.head.appendChild(st);

  function initJumpTop() {
    if (document.getElementById('m3-jump-top')) return;
    const btn = document.createElement('button');
    btn.id = 'm3-jump-top';
    btn.type = 'button';
    btn.className = 'm3-top-btn';
    btn.setAttribute('aria-label', 'Jump to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.2c.35 0 .68.14.92.38l6.3 6.3a1.3 1.3 0 1 1-1.84 1.84L13.3 9.64V18a1.3 1.3 0 1 1-2.6 0V9.64l-4.08 4.08a1.3 1.3 0 1 1-1.84-1.84l6.3-6.3c.24-.24.57-.38.92-.38Z"/></svg>';
    document.body.appendChild(btn);

    let show = false, visP = 0, visV = 0, pressP = 0, pressV = 0, pressT = 0;
    let raf = 0, lt = 0, downAt = 0, upTm = 0, sRaf = 0;

    const paint = () => {
      const r = Math.max(12, 26 - pressP * 13);
      const sc = Math.max(0.5, (0.65 + visP * 0.35) * (1 - pressP * 0.11));
      const ty = (1 - visP) * 28;
      btn.style.borderRadius = `${r.toFixed(2)}px`;
      btn.style.opacity = Math.max(0, Math.min(1, visP)).toFixed(3);
      btn.style.transform = `translate3d(0,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    };

    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      const vt = show ? 1 : 0;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        visV += ((vt - visP) * 210 - visV * 17.5) * dt; visP += visV * dt;
        pressV += ((pressT - pressP) * 250 - pressV * 14.5) * dt; pressP += pressV * dt;
      }
      paint();
      if (Math.abs(vt - visP) < 0.002 && Math.abs(visV) < 0.01 && Math.abs(pressT - pressP) < 0.002 && Math.abs(pressV) < 0.01) {
        visP = vt; visV = 0; pressP = pressT; pressV = 0; paint(); raf = 0;
      } else raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (RM) { visP = show ? 1 : 0; pressP = pressT; paint(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };

    const checkBottom = () => {
      const doc = document.documentElement;
      const maxS = Math.max(0, Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight);
      const nearEnd = maxS > 320 && (window.scrollY >= maxS - Math.max(420, window.innerHeight * 0.55));
      const modalOpen = !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');
      const next = nearEnd && !modalOpen;
      if (next !== show) {
        show = next;
        btn.classList.toggle('vis', show);
        wake();
      }
    };

    btn.addEventListener('pointerdown', () => { clearTimeout(upTm); downAt = performance.now(); pressT = 1; vibe(8); wake(); }, { passive: true });
    const release = () => {
      const wait = Math.max(0, 120 - (performance.now() - downAt));
      clearTimeout(upTm); upTm = setTimeout(() => { pressV -= 1.8; pressT = 0; wake(); }, wait);
    };
    btn.addEventListener('pointerup', release, { passive: true });
    btn.addEventListener('pointercancel', release, { passive: true });
    btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { pressT = 0; wake(); } }, { passive: true });
    btn.addEventListener('click', () => {
      vibe(10);
      window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });

    window.addEventListener('scroll', () => {
      if (!sRaf) sRaf = requestAnimationFrame(() => { sRaf = 0; checkBottom(); });
    }, { passive: true });
    window.addEventListener('resize', checkBottom, { passive: true });
    checkBottom();
  }
  function initAccentWave() {
    const dlg = document.getElementById('settings-dlg');
    if (!dlg || dlg._accentWave) return;
    dlg._accentWave = true;

    let busy = false;
    dlg.addEventListener('click', (e) => {
      if (RM || busy || typeof document.startViewTransition !== 'function') return;
      const sw = e.target.closest('[data-accent], [data-seed], .swatch, .accent-swatch');
      if (!sw) return;
      const r = sw.getBoundingClientRect();
      const x = r.left + r.width * 0.5;
      const y = r.top + r.height * 0.5;
      const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      e.stopImmediatePropagation();
      e.preventDefault();
      busy = true;
      const vt = document.startViewTransition(() => { sw.click(); });
      vt.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR.toFixed(1)}px at ${x}px ${y}px)`] },
          { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(() => {});
      vt.finished.finally(() => { busy = false; });
    }, true);
  }

  let toastRaf = 0, toastTm = 0;
  function showCopyToast(msg) {
    let el = document.getElementById('m3-copy-toast');
    if (el) el.remove();
    cancelAnimationFrame(toastRaf);
    clearTimeout(toastTm);

    el = document.createElement('div');
    el.id = 'm3-copy-toast';
    el.className = 'm3-toast';
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.55 17.6a1.2 1.2 0 0 1-1.7 0l-3.7-3.7a1.2 1.2 0 1 1 1.7-1.7l2.85 2.85 7.45-7.45a1.2 1.2 0 1 1 1.7 1.7l-8.3 8.3Z"/></svg>' +
      `<span>${msg}</span>`;
    document.body.appendChild(el);

    if (RM) {
      el.style.opacity = '1';
      el.style.transform = 'translate3d(-50%,0,0)';
      toastTm = setTimeout(() => el.remove(), 2100);
      return;
    }

    let y = 26, vy = 0, sc = 0.86, vsc = 1.4, op = 0, closing = false, lt = performance.now();
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      const ty = closing ? 20 : 0, tsc = closing ? 0.92 : 1;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vy += ((ty - y) * 230 - vy * 17) * dt; y += vy * dt;
        vsc += ((tsc - sc) * 230 - vsc * 16) * dt; sc += vsc * dt;
      }
      op = closing ? Math.max(0, op - fdt * 5.2) : Math.min(1, op + fdt * 5.5);
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(-50%,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      if (closing && op <= 0.02) { el.remove(); toastRaf = 0; return; }
      if (!closing && op >= 1 && Math.abs(y) < 0.1 && Math.abs(vy) < 0.5) {
        el.style.opacity = '1'; el.style.transform = 'translate3d(-50%,0,0)'; toastRaf = 0; return;
      }
      toastRaf = requestAnimationFrame(step);
    };
    toastRaf = requestAnimationFrame(step);
    toastTm = setTimeout(() => {
      closing = true; lt = performance.now();
      if (!toastRaf) toastRaf = requestAnimationFrame(step);
    }, 2100);
  }

  function initCopyToast() {
    const btn = document.getElementById('upi-copy');
    if (!btn || btn._m3Toast) return;
    btn._m3Toast = true;
    btn.addEventListener('click', () => showCopyToast('UPI ID copied'));
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }, { once: true });
  }

  const init = () => { initJumpTop(); initAccentWave(); initCopyToast(); registerSW(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
