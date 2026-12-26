(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch (_) {} };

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
    '#settings-dlg,#settings-dlg[open]{animation:none!important;transform-origin:50% 50%}' +
    '#settings-dlg::backdrop{background:rgba(12,10,16,.44)!important;-webkit-backdrop-filter:blur(6px)!important;backdrop-filter:blur(6px)!important;opacity:0;animation:none!important;transition:opacity .32s cubic-bezier(.22,1,.36,1)!important}' +
    ':root:not([data-theme="dark"]) #settings-dlg::backdrop{background:rgba(24,18,30,.22)!important}' +
    '#settings-dlg.m3-bd-on::backdrop{opacity:1}' +
    '#settings-dlg.m3-bd-out::backdrop{opacity:0;transition:opacity .22s ease-out!important}' +
    '.m3-spring-run{animation:none!important;transition:none!important;will-change:transform,opacity!important}' +
    '.m3-spring-closing{visibility:visible!important;pointer-events:none!important}' +
    'header .nav-toggle,header .nav-toggle[aria-expanded="true"],header .nav-toggle[aria-expanded="false"],header .nav-toggle.open,header .nav-toggle.active,header .nav-toggle:focus,header .nav-toggle:focus-visible,#nav-toggle,#nav-toggle[aria-expanded="true"],#menu-btn,#menu-btn[aria-expanded="true"]{border-radius:999px}' +
    '.m3-typo-hdr{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;box-sizing:border-box;padding:13px 16px;border:0;border-radius:20px;background:var(--surf-hi,var(--surf-c,rgba(128,128,128,.12)));color:var(--ink,#f3edf7);text-align:left;cursor:pointer;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .2s ease,border-radius .24s ease,transform .18s cubic-bezier(.22,1,.36,1)}' +
    '.m3-typo-hdr:active{transform:scale(.98);border-radius:16px}' +
    '.m3-typo-txt{display:flex;flex-direction:column;gap:2px;min-width:0}' +
    '.m3-typo-title{font-size:.94rem;font-weight:760;line-height:1.2}' +
    '.m3-typo-sub{font-size:.76rem;color:var(--ink-muted,rgba(180,170,190,.82));line-height:1.2}' +
    '.m3-typo-chev{width:30px;height:30px;border-radius:50%;background:var(--pri-c,rgba(200,160,220,.22));color:var(--on-pri-c,var(--pri,#d9b4f0));display:grid;place-items:center;flex:none;transition:transform .38s cubic-bezier(.34,1.5,.64,1)}' +
    '.m3-typo-chev svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}' +
    '.m3-typo-hdr[aria-expanded="true"] .m3-typo-chev{transform:rotate(180deg)}' +
    '.m3-typo-panel{display:grid;grid-template-rows:0fr;opacity:0;margin-top:0;transition:grid-template-rows .36s cubic-bezier(.34,1.25,.64,1),opacity .22s ease,margin-top .30s ease}' +
    '.m3-typo-panel.open{grid-template-rows:1fr;opacity:1;margin-top:10px}' +
    '.m3-typo-inner{overflow:hidden;display:flex;flex-direction:column;gap:10px;min-height:0}' +
    '.m3-sw{position:relative;display:inline-block;width:52px;height:32px;flex:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.m3-sw.sm{transform:scale(.82);transform-origin:right center;margin-left:-8px}' +
    '.m3-sw input{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;opacity:0;margin:0;cursor:pointer;z-index:3}' +
    '.m3-sw-track{position:absolute;top:0;right:0;bottom:0;left:0;border-radius:999px;box-sizing:border-box;border:2px solid var(--out,var(--ink-muted,rgba(155,145,165,.78)));background:color-mix(in srgb,var(--ink,rgba(128,128,128,.5)) 10%,transparent);pointer-events:none;transition:background .22s ease,border-color .22s ease}' +
    '.m3-sw.on .m3-sw-track{background:var(--pri,#78527c);border-color:var(--pri,#78527c)}' +
    '.m3-sw-thumb{position:absolute;top:50%;left:0;width:16px;height:16px;border-radius:999px;background:var(--out,var(--ink-muted,rgba(155,145,165,.95)));display:grid;place-items:center;pointer-events:none;z-index:2;will-change:transform,width,height;transition:background .2s ease}' +
    '.m3-sw.on .m3-sw-thumb{background:var(--on-pri,var(--bg,#ffffff))}' +
    '.m3-sw-thumb svg{width:14px;height:14px;fill:none;stroke:var(--pri,#78527c);stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:0;transform:scale(.4);transition:opacity .18s ease,transform .24s cubic-bezier(.34,1.56,.64,1)}' +
    '.m3-sw.on .m3-sw-thumb svg{opacity:1;transform:scale(1)}';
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
  function upgradeSpringSwitch(cb, isSmall) {
    if (!cb || cb._m3Sw) return;
    cb._m3Sw = true;
    const oldWrap = cb.closest('.fest-cb');
    const wrap = document.createElement('span');
    wrap.className = 'm3-sw' + (isSmall ? ' sm' : '') + (cb.checked ? ' on' : '');
    const track = document.createElement('span');
    track.className = 'm3-sw-track';
    track.setAttribute('aria-hidden', 'true');
    const thumb = document.createElement('span');
    thumb.className = 'm3-sw-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    thumb.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5.5 12.6 10 17.1l8.6-9.4"/></svg>';
    if (oldWrap) {
      oldWrap.parentNode.insertBefore(wrap, oldWrap);
      wrap.appendChild(track);
      wrap.appendChild(thumb);
      wrap.appendChild(cb);
      oldWrap.remove();
    } else {
      cb.parentNode.insertBefore(wrap, cb);
      wrap.appendChild(track);
      wrap.appendChild(thumb);
      wrap.appendChild(cb);
    }

    let pos = cb.checked ? 1 : 0, vpos = 0, pr = 0, vpr = 0, prT = 0;
    let raf = 0, lt = 0, downAt = 0, upTm = 0;
    const paint = () => {
      const cx = 16 + pos * 20;
      const baseSz = 16 + pos * 8;
      const sz = Math.max(14, Math.min(28, baseSz + pr * (28 - baseSz)));
      const tx = cx - sz * 0.5;
      thumb.style.width = sz.toFixed(2) + 'px';
      thumb.style.height = sz.toFixed(2) + 'px';
      thumb.style.transform = `translate3d(${tx.toFixed(2)}px,-50%,0)`;
    };
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      const pt = cb.checked ? 1 : 0;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vpos += ((pt - pos) * 260 - vpos * 18) * dt; pos += vpos * dt;
        vpr += ((prT - pr) * 280 - vpr * 17) * dt; pr += vpr * dt;
      }
      paint();
      if (Math.abs(pt - pos) < 0.002 && Math.abs(vpos) < 0.015 && Math.abs(prT - pr) < 0.002 && Math.abs(vpr) < 0.015) {
        pos = pt; vpos = 0; pr = prT; vpr = 0; paint(); raf = 0;
      } else raf = requestAnimationFrame(step);
    };
    const wake = () => {
      wrap.classList.toggle('on', cb.checked);
      if (RM) { pos = cb.checked ? 1 : 0; pr = prT; paint(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };
    cb.addEventListener('change', () => { vibe(8); wake(); });
    wrap.addEventListener('pointerdown', () => { clearTimeout(upTm); downAt = performance.now(); prT = 1; wake(); }, { passive: true });
    const rel = () => {
      const wait = Math.max(0, 110 - (performance.now() - downAt));
      clearTimeout(upTm); upTm = setTimeout(() => { prT = 0; wake(); }, wait);
    };
    wrap.addEventListener('pointerup', rel, { passive: true });
    wrap.addEventListener('pointercancel', rel, { passive: true });
    wrap.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { prT = 0; wake(); } }, { passive: true });
    paint();
  }
  let lastTapBtn = null, lastTapAt = 0;
  const trackTap = (e) => {
    const b = e.target && e.target.closest ? e.target.closest('button, [role="button"]') : null;
    if (b) { lastTapBtn = b; lastTapAt = performance.now(); }
  };
  document.addEventListener('pointerdown', trackTap, { capture: true, passive: true });
  document.addEventListener('click', trackTap, { capture: true, passive: true });

  function springFromAnchor(el, anchorEl, isOpenFn, k, d) {
    if (RM || !el) return () => {};
    let raf = 0;
    el.classList.remove('m3-spring-closing');
    el.classList.add('m3-spring-run');
    el.style.transform = 'none';
    el.style.opacity = '1';
    const er = el.getBoundingClientRect();
    let ax = window.innerWidth * 0.5, ay = 64;
    if (anchorEl && anchorEl.isConnected) {
      const ar = anchorEl.getBoundingClientRect();
      if (ar.width && ar.height) { ax = ar.left + ar.width * 0.5; ay = ar.bottom + 4; }
    }
    const dx0 = er.width ? (ax - (er.left + er.width * 0.5)) : 0;
    const dy0 = er.height ? (ay - (er.top + er.height * 0.5)) : -90;

    let p = 0, v = 0, lt = performance.now();
    const paint = (val) => {
      const x = dx0 * (1 - val), y = dy0 * (1 - val);
      const sc = Math.max(0.16, 0.20 + 0.80 * val);
      const op = Math.max(0, Math.min(1, val * 2.4));
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    };
    const cleanup = () => {
      cancelAnimationFrame(raf); raf = 0;
      el.style.transform = ''; el.style.opacity = '';
      el.classList.remove('m3-spring-run');
    };
    paint(0);
    const step = (now) => {
      if (!isOpenFn()) { cleanup(); return; }
      const fdt = Math.min(0.032, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        v += ((1 - p) * k - v * d) * dt; p += v * dt;
      }
      paint(p);
      if (Math.abs(1 - p) < 0.0012 && Math.abs(v) < 0.008) cleanup();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return cleanup;
  }

  function springToAnchor(el, anchorEl, onDone, k = 225, d = 23.0) {
    if (RM || !el) { if (onDone) onDone(); return () => {}; }
    let raf = 0, done = false;
    el.classList.add('m3-spring-run');
    el.style.transform = 'none';
    const er = el.getBoundingClientRect();
    let ax = window.innerWidth * 0.5, ay = 64;
    if (anchorEl && anchorEl.isConnected) {
      const ar = anchorEl.getBoundingClientRect();
      if (ar.width && ar.height) { ax = ar.left + ar.width * 0.5; ay = ar.bottom + 4; }
    }
    const dx0 = er.width ? (ax - (er.left + er.width * 0.5)) : 0;
    const dy0 = er.height ? (ay - (er.top + er.height * 0.5)) : -90;

    let p = 1, v = 0, lt = performance.now();
    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf); raf = 0;
      el.style.transform = ''; el.style.opacity = '';
      el.classList.remove('m3-spring-run', 'm3-spring-closing');
      if (onDone) onDone();
    };
    const paint = (val) => {
      const clamped = Math.max(0, val);
      const x = dx0 * (1 - clamped), y = dy0 * (1 - clamped);
      const sc = Math.max(0.16, 0.20 + 0.80 * clamped);
      const op = Math.max(0, Math.min(1, clamped * 1.85));
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    };
    paint(1);
    const step = (now) => {
      const fdt = Math.min(0.032, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        v += ((0 - p) * k - v * d) * dt; p += v * dt;
      }
      paint(p);
      if (p <= 0.035) finish();
      else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      done = true; cancelAnimationFrame(raf); raf = 0;
      el.style.transform = ''; el.style.opacity = '';
      el.classList.remove('m3-spring-run', 'm3-spring-closing');
    };
  }

  function initMenuOriginSpring() {
    if (window._m3MenuSprV5) return;
    window._m3MenuSprV5 = true;

    const findMenus = () => {
      const set = new Set();
      document.querySelectorAll('#main-nav, #mob-nav, #mobile-nav, #nav-drawer, #nav-menu, .mob-nav, .mobile-nav, .mobile-menu, .nav-panel, nav').forEach((n) => set.add(n));
      document.querySelectorAll('a[href="#support"]').forEach((a) => {
        for (let p = a.parentElement; p && p !== document.body; p = p.parentElement) {
          if (p.querySelector('a[href="#hobbies"]') && p.querySelector('a[href="#socials"]')) { set.add(p); break; }
        }
      });
      return [...set];
    };

    const isVisMenu = (el) => {
      if (!el || !el.isConnected || window.innerWidth > 1040) return false;
      if (el.classList.contains('m3-spring-closing')) return false;
      if (el.classList.contains('open') || el.classList.contains('on') || el.classList.contains('show') || el.classList.contains('is-open') || el.getAttribute('data-open') === 'true') return true;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.pointerEvents === 'none') return false;
      const r = el.getBoundingClientRect();
      return r.width > 120 && r.height > 80;
    };

    const getMenuAnchor = (menuEl) => {
      if (lastTapBtn && lastTapBtn.isConnected && (performance.now() - lastTapAt) < 450 && !menuEl.contains(lastTapBtn)) return lastTapBtn;
      return document.querySelector('#menu-btn, #nav-toggle, .menu-btn, [aria-controls="main-nav"], [aria-expanded="true"]') ||
        [...document.querySelectorAll('header button, .topbar button')].pop() ||
        document.querySelector('header, .topbar');
    };

    const freezeKeys = ['position','top','left','right','bottom','width','height','margin','padding','background-color','border-radius','box-shadow','display','flex-direction','gap','z-index','box-sizing'];
    const snapOpenBox = (el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      const cs = getComputedStyle(el);
      const sn = {};
      freezeKeys.forEach((k) => { sn[k] = cs.getPropertyValue(k); });
      sn.width = r.width.toFixed(2) + 'px';
      sn.height = r.height.toFixed(2) + 'px';
      if (!sn.display || sn.display === 'none') sn.display = 'flex';
      return sn;
    };
    const clearFreeze = (el) => { freezeKeys.forEach((k) => el.style.removeProperty(k)); };
    const applyFreeze = (el, sn) => {
      freezeKeys.forEach((k) => { if (sn[k]) el.style.setProperty(k, sn[k], 'important'); });
    };

    let activeMenu = null, activeMenuSt = null, ignoreNextPop = false;
    const states = new WeakMap();
    const scan = () => {
      const menus = findMenus();
      for (let i = 0; i < menus.length; i++) {
        const el = menus[i];
        let st = states.get(el);
        if (!st) { st = { open: isVisMenu(el), stop: () => {}, snap: null, anchor: null }; states.set(el, st); continue; }
        const nowOpen = isVisMenu(el);
        if (nowOpen && !st.open) {
          st.open = true;
          st.stop();
          clearFreeze(el);
          el.style.transform = 'none';
          st.snap = snapOpenBox(el);
          st.anchor = getMenuAnchor(el);
          activeMenu = el; activeMenuSt = st;
          try {
            if (!(history.state && history.state.m3MenuOpen)) history.pushState({ m3MenuOpen: 1 }, '');
          } catch (_) {}
          st.stop = springFromAnchor(el, st.anchor, () => isVisMenu(el), 230, 22.5);
          setTimeout(() => {
            if (st.open && isVisMenu(el) && !el.classList.contains('m3-spring-run')) st.snap = snapOpenBox(el) || st.snap;
          }, 620);
        } else if (!nowOpen && st.open) {
          st.open = false;
          st.stop();
          if (activeMenu === el) { activeMenu = null; activeMenuSt = null; }
          if (history.state && history.state.m3MenuOpen) {
            ignoreNextPop = true;
            try { history.back(); } catch (_) { ignoreNextPop = false; }
          }
          if (st.snap) {
            const closeAnchor = (st.anchor && st.anchor.isConnected) ? st.anchor : getMenuAnchor(el);
            if (closeAnchor && closeAnchor.matches && closeAnchor.matches('.nav-toggle,#nav-toggle,#menu-btn')) {
              closeAnchor.setAttribute('aria-expanded', 'false');
              if (lastTapBtn !== closeAnchor) closeAnchor.style.borderRadius = '';
              if (document.activeElement === closeAnchor) try { closeAnchor.blur(); } catch (_) {}
            }
            el.classList.add('m3-spring-closing');
            applyFreeze(el, st.snap);
            st.stop = springToAnchor(el, closeAnchor, () => {
              el.classList.remove('m3-spring-closing');
              clearFreeze(el);
            }, 240, 23.5);
          }
        }
      }
    };

    window.addEventListener('popstate', () => {
      if (ignoreNextPop) { ignoreNextPop = false; return; }
      if (activeMenu && activeMenuSt && activeMenuSt.open && isVisMenu(activeMenu)) {
        const btn = (activeMenuSt.anchor && activeMenuSt.anchor.isConnected) ? activeMenuSt.anchor : getMenuAnchor(activeMenu);
        if (btn && typeof btn.click === 'function') btn.click();
      }
    });

    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('button, [role="button"], a[href^="#"]') : null;
      if (!b) return;
      requestAnimationFrame(() => { scan(); setTimeout(scan, 35); });
    }, { passive: true });
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => requestAnimationFrame(scan)).observe(document.body, {
        attributes: true, subtree: true, attributeFilter: ['class', 'style', 'open', 'aria-expanded', 'aria-hidden', 'data-open']
      });
    }
    scan();
  }

  function initSettingsEnhancements() {
    const dlg = document.getElementById('settings-dlg');
    if (!dlg) return;

    let stopDlgSpring = () => {}, dlgClosing = false, dlgAnchor = null;
    const findSettingsBtn = () => {
      if (lastTapBtn && lastTapBtn.isConnected && (performance.now() - lastTapAt) < 450 && !dlg.contains(lastTapBtn)) {
        return lastTapBtn;
      }
      return document.querySelector('#settings-btn, #btn-settings, [aria-controls="settings-dlg"], header button[aria-label*="setting" i], header button[aria-label*="style" i], header button[aria-label*="typo" i], .topbar button') ||
        document.querySelector('header, .topbar');
    };
    const origClose = dlg.close.bind(dlg);
    dlg.close = (rv) => {
      if (!dlg.open) { origClose(rv); return; }
      if (RM) { stopDlgSpring(); origClose(rv); return; }
      if (dlgClosing) return;
      dlgClosing = true;
      dlg.classList.remove('m3-bd-on');
      dlg.classList.add('m3-bd-out');
      stopDlgSpring();
      const targetAnchor = (dlgAnchor && dlgAnchor.isConnected) ? dlgAnchor : findSettingsBtn();
      stopDlgSpring = springToAnchor(dlg, targetAnchor, () => {
        dlgClosing = false;
        if (dlg.open) origClose(rv);
      }, 225, 23.0);
    };
    dlg.addEventListener('cancel', (e) => {
      if (RM || !dlg.open) return;
      e.preventDefault();
      dlg.close();
    });

    let wasOpen = !!dlg.open;
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => {
        const nowOpen = !!dlg.open;
        if (nowOpen && !wasOpen) {
          dlgClosing = false;
          dlgAnchor = findSettingsBtn();
          dlg.classList.remove('m3-bd-on', 'm3-bd-out');
          if (RM) dlg.classList.add('m3-bd-on');
          else requestAnimationFrame(() => { if (dlg.open && !dlgClosing) dlg.classList.add('m3-bd-on'); });
          stopDlgSpring();
          stopDlgSpring = springFromAnchor(dlg, dlgAnchor, () => !!dlg.open && !dlgClosing, 215, 22.0);
        }
        if (!nowOpen && wasOpen) { dlgClosing = false; dlg.classList.remove('m3-bd-on', 'm3-bd-out'); stopDlgSpring(); }
        wasOpen = nowOpen;
      }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    }

    const buildTypoDrawer = () => {
      if (dlg.querySelector('.m3-typo-hdr')) return;
      const ranges = [...dlg.querySelectorAll('input[type="range"]')];
      if (!ranges.length) return;
      const ancestors = (el) => {
        const arr = [];
        for (let p = el.parentElement; p; p = p.parentElement) {
          arr.push(p);
          if (p === dlg) break;
        }
        return arr;
      };
      const lists = ranges.map(ancestors);
      const common = lists[0].find((node) => lists.every((l) => l.includes(node))) || dlg;
      const directChild = (el, root) => {
        let cur = el;
        while (cur && cur.parentElement && cur.parentElement !== root) cur = cur.parentElement;
        return cur && cur.parentElement === root ? cur : null;
      };
      const toMove = [];
      ranges.forEach((r) => { const d = directChild(r, common); if (d && !toMove.includes(d)) toMove.push(d); });
      const resetBtns = [...dlg.querySelectorAll('button')].filter((b) => /reset\s+font/i.test(b.textContent || ''));
      const extraReset = [];
      resetBtns.forEach((b) => {
        const d = directChild(b, common);
        if (d && !toMove.includes(d) && !/accent|festiv/i.test(d.textContent || '')) toMove.push(d);
        else if (!d && !/accent|festiv/i.test(b.textContent || '')) extraReset.push(b);
      });
      if (!toMove.length) return;
      const ordered = [...common.children].filter((ch) => toMove.includes(ch));
      const firstNode = ordered[0];

      const hdr = document.createElement('button');
      hdr.type = 'button';
      hdr.className = 'm3-typo-hdr';
      hdr.setAttribute('aria-expanded', 'false');
      hdr.innerHTML =
        '<span class="m3-typo-txt">' +
          '<span class="m3-typo-title">Typography Customization</span>' +
          '<span class="m3-typo-sub">Font size, weight, width &amp; slant</span>' +
        '</span>' +
        '<span class="m3-typo-chev" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24"><path d="M6.5 9.5 12 15l5.5-5.5"/></svg>' +
        '</span>';

      const panel = document.createElement('div');
      panel.className = 'm3-typo-panel';
      const inner = document.createElement('div');
      inner.className = 'm3-typo-inner';
      panel.appendChild(inner);

      common.insertBefore(hdr, firstNode);
      common.insertBefore(panel, firstNode);
      ordered.forEach((node) => inner.appendChild(node));
      extraReset.forEach((b) => {
        const wrap = b.parentElement;
        if (wrap && wrap !== dlg && wrap !== common && wrap.children.length === 1 && !/accent|festiv/i.test(wrap.textContent || '')) {
          inner.appendChild(wrap);
        } else {
          inner.appendChild(b);
        }
      });

      hdr.addEventListener('click', () => {
        const exp = hdr.getAttribute('aria-expanded') === 'true';
        hdr.setAttribute('aria-expanded', exp ? 'false' : 'true');
        panel.classList.toggle('open', !exp);
        vibe(7);
      });
    };

    const upgradeSwitches = () => {
      dlg.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        if (cb.hasAttribute('data-dev-fest')) return;
        if (cb.hasAttribute('data-dev-qr')) { upgradeSpringSwitch(cb, true); return; }
        const row = cb.closest('label, div, li') || cb.parentElement;
        if (row && (/festiv/i.test(row.textContent || '') || cb.id === 'fest-toggle')) {
          upgradeSpringSwitch(cb, false);
        }
      });
    };

    let mo = null;
    const sync = () => {
      if (mo) mo.disconnect();
      buildTypoDrawer();
      upgradeSwitches();
      if (mo) mo.observe(dlg, { childList: true, subtree: true });
    };
    if (typeof MutationObserver !== 'undefined') mo = new MutationObserver(sync);
    sync();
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
    } catch (_) { return false; }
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
        .then((reg) => { try { reg.update(); } catch (_) {} })
        .catch(() => {});
    }, { once: true });
  }

  const init = () => { initJumpTop(); initSettingsEnhancements(); initMenuOriginSpring(); initReliableUpiCopy(); registerSW(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
