(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

  const oldSt = document.getElementById('m3-extras-css');
  if (oldSt) oldSt.remove();
  const st = document.createElement('style');
  st.id = 'm3-extras-css';
  st.textContent =
    '.m3-top-btn{position:fixed;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:115;width:52px;height:52px;border-radius:26px;border:1px solid color-mix(in srgb,var(--pri,#78527c) 34%,rgba(255,255,255,.22));background:color-mix(in srgb,var(--pri-c,#f5c5f7) 52%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:var(--on-pri-c,var(--ink,#2f1135));box-shadow:0 10px 28px rgba(0,0,0,.20);display:grid;place-items:center;cursor:pointer;padding:0;opacity:0;pointer-events:none;will-change:transform,border-radius,opacity;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.m3-top-btn.vis{pointer-events:auto}' +
    ':root:not([data-theme="dark"]) .m3-top-btn{background:color-mix(in srgb,var(--pri-c,#f5c5f7) 30%,transparent);border-color:color-mix(in srgb,var(--pri,#78527c) 26%,rgba(255,255,255,.32));box-shadow:0 8px 22px rgba(0,0,0,.12)}' +
    '.m3-top-btn svg{width:24px;height:24px;fill:currentColor;pointer-events:none}' +
    '.m3-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:195;display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;background:var(--ink,#352d35);color:var(--bg,#fff7fa);font-size:.88rem;font-weight:740;box-shadow:0 12px 32px rgba(0,0,0,.28);pointer-events:none;white-space:nowrap;opacity:0;will-change:transform,opacity}' +
    '.m3-toast.above-top{bottom:calc(84px + env(safe-area-inset-bottom,0px))}' +
    '@media(max-width:900px){.m3-top-btn{bottom:calc(10px + env(safe-area-inset-bottom,0px))}.m3-toast.above-top{bottom:calc(72px + env(safe-area-inset-bottom,0px))}}' +
    '.m3-toast svg{width:17px;height:17px;fill:currentColor;flex:none}' +
    '#upi-copy,#support .upi-actions .btn{touch-action:manipulation;position:relative;z-index:3}' +
    '::view-transition,::view-transition-group(root),::view-transition-old(root),::view-transition-new(root){pointer-events:none!important}' +
    '@keyframes m3WaveOut{from{transform:translate(-50%,-50%) scale(0);opacity:.44}to{transform:translate(-50%,-50%) scale(1);opacity:0}}' +
    '.m3-accent-wave{position:fixed;border-radius:50%;pointer-events:none;z-index:260;will-change:transform,opacity;animation:m3WaveOut .52s cubic-bezier(.22,1,.36,1) forwards}' +
    '.fest-cb{position:relative;display:inline-grid;place-items:center;width:24px;height:24px;flex:none;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.fest-cb input{position:absolute;inset:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;z-index:2}' +
    '.fest-cb-box{width:22px;height:22px;border-radius:8px;border:2px solid var(--ink-muted,rgba(150,140,155,.8));background:transparent;display:grid;place-items:center;box-sizing:border-box;transition:background .2s ease,border-color .2s ease,transform .24s cubic-bezier(.34,1.56,.64,1)}' +
    '.fest-cb-box svg{width:14px;height:14px;fill:none;stroke:var(--on-pri,var(--bg,#1b141e));stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:24;stroke-dashoffset:24;transition:stroke-dashoffset .26s cubic-bezier(.22,1,.36,1)}' +
    '.fest-cb input:checked + .fest-cb-box{background:var(--pri,#78527c);border-color:var(--pri,#78527c);transform:scale(1.04)}' +
    '.fest-cb input:checked + .fest-cb-box svg{stroke-dashoffset:0}' +
    '.fest-cb input:active + .fest-cb-box{transform:scale(.85)}';
  document.head.appendChild(st);

  function initJumpTop() {
    const old = document.getElementById('m3-jump-top');
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.id = 'm3-jump-top';
    btn.type = 'button';
    btn.className = 'm3-top-btn';
    btn.setAttribute('aria-label', 'Jump to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.2c.35 0 .68.14.92.38l6.3 6.3a1.3 1.3 0 1 1-1.84 1.84L13.3 9.64V18a1.3 1.3 0 1 1-2.6 0V9.64l-4.08 4.08a1.3 1.3 0 1 1-1.84-1.84l6.3-6.3c.24-.24.57-.38.92-.38Z"/></svg>';
    document.body.appendChild(btn);

    let show = false, holding = false, visP = 0, visV = 0, pressP = 0, pressV = 0, pressT = 0;
    let raf = 0, lt = 0, downAt = 0, upTm = 0, idleTm = 0, sRaf = 0, lastY = window.scrollY;
    const IDLE_MS = 2400;

    const paint = () => {
      const r = Math.max(10, Math.min(26, 26 - pressP * 12));
      const sc = Math.max(0.2, 0.36 + visP * 0.64);
      const ty = (1 - Math.max(0, visP)) * 22;
      btn.style.borderRadius = `${r.toFixed(2)}px`;
      btn.style.opacity = Math.max(0, Math.min(1, visP)).toFixed(3);
      btn.style.transform = `translate3d(-50%,${ty.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    };

    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      const vt = show ? 1 : 0;
      const kV = show ? 240 : 260, dV = show ? 15.5 : 22;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        visV += ((vt - visP) * kV - visV * dV) * dt; visP += visV * dt;
        pressV += ((pressT - pressP) * 250 - pressV * 14.5) * dt; pressP += pressV * dt;
      }
      paint();
      if (Math.abs(vt - visP) < 0.003 && Math.abs(visV) < 0.02 && Math.abs(pressT - pressP) < 0.003 && Math.abs(pressV) < 0.02) {
        visP = vt; visV = 0; pressP = pressT; pressV = 0; paint(); raf = 0;
      } else raf = requestAnimationFrame(step);
    };

    const wake = () => {
      if (RM) { visP = show ? 1 : 0; pressP = pressT; paint(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };

    const setVisible = (next) => {
      if (next !== show) {
        show = next;
        btn.classList.toggle('vis', show);
        if (show) visV = Math.max(visV, 1.2);
        wake();
      }
    };

    const scheduleIdleHide = () => {
      clearTimeout(idleTm);
      if (holding || !show) return;
      idleTm = setTimeout(() => { if (!holding) setVisible(false); }, IDLE_MS);
    };

    const isAtBottom = () => {
      const doc = document.documentElement;
      const maxS = Math.max(0, Math.max(doc.scrollHeight, document.body.scrollHeight) - window.innerHeight);
      const modalOpen = !!document.querySelector('#gs-sh.on, #settings-dlg[open], #fp-bd, #uqr-bd');
      return !modalOpen && maxS > 280 && (window.scrollY >= maxS - 210);
    };

    const onScrollCheck = (isScrollEvt) => {
      const y = window.scrollY;
      const moved = Math.abs(y - lastY) >= 2;
      lastY = y;
      if (!isAtBottom()) { clearTimeout(idleTm); setVisible(false); return; }
      if (isScrollEvt && moved) { setVisible(true); scheduleIdleHide(); }
    };

    btn.addEventListener('pointerdown', () => {
      holding = true; clearTimeout(idleTm); clearTimeout(upTm);
      downAt = performance.now(); pressT = 1; vibe(8); wake();
    }, { passive: true });
    const release = () => {
      holding = false;
      const wait = Math.max(0, 120 - (performance.now() - downAt));
      clearTimeout(upTm);
      upTm = setTimeout(() => { pressV -= 1.8; pressT = 0; wake(); scheduleIdleHide(); }, wait);
    };
    btn.addEventListener('pointerup', release, { passive: true });
    btn.addEventListener('pointercancel', release, { passive: true });
    btn.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { holding = false; pressT = 0; wake(); scheduleIdleHide(); } }, { passive: true });
    btn.addEventListener('click', () => {
      clearTimeout(idleTm); vibe(10); setVisible(false);
      window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });

    window.addEventListener('scroll', () => {
      if (!sRaf) sRaf = requestAnimationFrame(() => { sRaf = 0; onScrollCheck(true); });
    }, { passive: true });
    window.addEventListener('touchmove', () => {
      if (isAtBottom() && !show) { setVisible(true); scheduleIdleHide(); }
      else if (show) scheduleIdleHide();
    }, { passive: true });
    window.addEventListener('resize', () => onScrollCheck(false), { passive: true });
    paint();
    onScrollCheck(false);
  }
  function initAccentWave() {
    const dlg = document.getElementById('settings-dlg');
    if (!dlg || dlg._accentWaveV2) return;
    dlg._accentWaveV2 = true;

    const findSwatch = (target) => {
      if (!target || typeof target.closest !== 'function') return null;
      const el = target.closest('button, [role="radio"]');
      if (!el || !dlg.contains(el)) return null;
      const txt = (el.textContent || '').trim().toLowerCase();
      const aria = (el.getAttribute('aria-label') || '').toLowerCase();
      if (txt.includes('reset') || aria.includes('close') || el.closest('#fest-toggle-row')) return null;
      if (el.hasAttribute('data-accent') || el.hasAttribute('data-seed') || el.classList.contains('swatch') || el.classList.contains('accent-swatch') || el.hasAttribute('data-palette') || el.hasAttribute('data-color')) return el;
      const p = el.parentElement;
      if (p && (p.classList.contains('swatches') || p.classList.contains('accent-row') || p.classList.contains('theme-swatches') || /accent/i.test(p.id || p.className || ''))) return el;
      return null;
    };

    const spawnWave = (x, y, col) => {
      if (RM) return;
      const d = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) * 2.05;
      const wv = document.createElement('div');
      wv.className = 'm3-accent-wave';
      wv.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;background:${col}`;
      document.body.appendChild(wv);
      setTimeout(() => wv.remove(), 580);
    };

    dlg.addEventListener('click', (e) => {
      const sw = findSwatch(e.target);
      if (!sw) return;
      const r = sw.getBoundingClientRect();
      const x = r.left + r.width * 0.5, y = r.top + r.height * 0.5;
      requestAnimationFrame(() => {
        const bg = getComputedStyle(sw).backgroundColor;
        const pri = getComputedStyle(document.documentElement).getPropertyValue('--pri').trim();
        spawnWave(x, y, (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') ? bg : (pri || '#78527c'));
      });
    }, false);
  }

  function initRoundedFestCheckbox() {
    const dlg = document.getElementById('settings-dlg');
    if (!dlg) return;
    const upgrade = () => {
      dlg.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.hasAttribute('data-dev-fest') || cb.hasAttribute('data-dev-qr')) return;
        if (cb.closest('.fest-cb')) return;
        const row = cb.closest('label, div, li') || cb.parentElement;
        if (!row || !/festiv/i.test(row.textContent || '')) return;
        const wrap = document.createElement('span');
        wrap.className = 'fest-cb';
        cb.parentNode.insertBefore(wrap, cb);
        wrap.appendChild(cb);
        const box = document.createElement('span');
        box.className = 'fest-cb-box';
        box.setAttribute('aria-hidden', 'true');
        box.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5.5 12.6 10 17.1l8.6-9.4"/></svg>';
        wrap.appendChild(box);
      });
    };
    upgrade();
    if (typeof MutationObserver !== 'undefined') {
      const mo = new MutationObserver(upgrade);
      mo.observe(dlg, { childList: true, subtree: true });
      setTimeout(() => mo.disconnect(), 8000);
    }
  }

  let toastRaf = 0, toastTm = 0;
  function showCopyToast(msg) {
    let el = document.getElementById('m3-copy-toast');
    if (el) el.remove();
    cancelAnimationFrame(toastRaf);
    clearTimeout(toastTm);

    el = document.createElement('div');
    el.id = 'm3-copy-toast';
    const topBtn = document.getElementById('m3-jump-top');
    el.className = (topBtn && topBtn.classList.contains('vis')) ? 'm3-toast above-top' : 'm3-toast';
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.55 17.6a1.2 1.2 0 0 1-1.7 0l-3.7-3.7a1.2 1.2 0 1 1 1.7-1.7l2.85 2.85 7.45-7.45a1.2 1.2 0 1 1 1.7 1.7l-8.3 8.3Z"/></svg>' +
      `<span>${msg}</span>`;
    document.body.appendChild(el);

    if (RM) {
      el.style.opacity = '1'; el.style.transform = 'translate3d(-50%,0,0)';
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
    toastTm = setTimeout(() => { closing = true; lt = performance.now(); if (!toastRaf) toastRaf = requestAnimationFrame(step); }, 2100);
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch { return false; }
  }

  function initReliableUpiCopy() {
    const btn = document.getElementById('upi-copy');
    if (!btn || btn._m3CopyV2) return;
    btn._m3CopyV2 = true;
    const getUpiText = () => {
      const idEl = document.getElementById('upi-id') || document.querySelector('#support .upi-id');
      return (idEl && idEl.textContent || 'the.anismondal@oksbi').trim();
    };
    let lastCopyAt = 0;
    btn.addEventListener('click', () => {
      const now = performance.now();
      if (now - lastCopyAt < 180) return;
      lastCopyAt = now;
      const text = getUpiText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showCopyToast('UPI ID copied'),
          () => showCopyToast(legacyCopy(text) ? 'UPI ID copied' : 'Tap again to copy')
        );
      } else {
        showCopyToast(legacyCopy(text) ? 'UPI ID copied' : 'Tap again to copy');
      }
    }, false);
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        .then((reg) => { try { reg.update(); } catch {} })
        .catch(() => {});
    }, { once: true });
  }

  const init = () => { initJumpTop(); initAccentWave(); initRoundedFestCheckbox(); initReliableUpiCopy(); registerSW(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
