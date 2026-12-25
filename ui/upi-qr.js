(() => {
  const RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vibe = (p) => { if (!RM && navigator.vibrate) try { navigator.vibrate(p); } catch {} };

  const QR_ICON_SVG =
    '<svg class="svg-ic" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path fill-rule="evenodd" d="M5.5 3h3A2.5 2.5 0 0 1 11 5.5v3A2.5 2.5 0 0 1 8.5 11h-3A2.5 2.5 0 0 1 3 8.5v-3A2.5 2.5 0 0 1 5.5 3Zm.5 2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H6Zm9.5-2h3A2.5 2.5 0 0 1 21 5.5v3a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 13 8.5v-3A2.5 2.5 0 0 1 15.5 3Zm.5 2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2ZM5.5 13h3a2.5 2.5 0 0 1 2.5 2.5v3A2.5 2.5 0 0 1 8.5 21h-3A2.5 2.5 0 0 1 3 18.5v-3A2.5 2.5 0 0 1 5.5 13Zm.5 2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H6Zm7.5-1.5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1-3 0v-1Zm4.5 0a1.5 1.5 0 0 1 3 0v2.5a1.5 1.5 0 0 1-3 0v-2.5Zm-4.5 4.5a1.5 1.5 0 0 1 1.5-1.5h1.5a1.5 1.5 0 0 1 0 3H15a1.5 1.5 0 0 1-1.5-1.5Zm4.5 1a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z"/>' +
    '</svg>';

  const CLOSE_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M18.3 5.71a1.1 1.1 0 0 0-1.56 0L12 10.45 7.26 5.71a1.1 1.1 0 0 0-1.56 1.56L10.45 12l-4.74 4.74a1.1 1.1 0 1 0 1.56 1.56L12 13.55l4.74 4.74a1.1 1.1 0 0 0 1.56-1.56L13.55 12l4.74-4.74a1.1 1.1 0 0 0 0-1.55Z"/>' +
    '</svg>';

  let devForceQr = false, origHref = '', origHtml = '', payBtn = null;

  function supportsUpiDeepLink() {
    const ua = navigator.userAgent || '';
    const isAndroid = /Android/i.test(ua);
    const isCoarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : ('ontouchstart' in window);
    return isAndroid && isCoarse && window.innerWidth < 901;
  }

  const shouldShowQr = () => devForceQr || !supportsUpiDeepLink();
  const getQrSrc = () => document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'assets/qr-code-dark.png'
    : 'assets/qr-code-light.png';

  function injectStyles() {
    if (document.getElementById('upi-qr-css')) return;
    const st = document.createElement('style');
    st.id = 'upi-qr-css';
    st.textContent =
      '.uqr-bd{position:fixed;inset:0;z-index:210;background:rgba(10,8,14,.56);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px;opacity:0;will-change:opacity;overflow:hidden}' +
      '.uqr-conf{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}' +
      '.uqr-img-wrap{position:relative;z-index:2;width:min(82vw,320px);aspect-ratio:1;border-radius:32px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.42);background:var(--surf,#f7eaf3);will-change:transform,opacity}' +
      '.uqr-img-wrap img{width:100%;height:100%;object-fit:contain;display:block;user-select:none;-webkit-user-select:none;-webkit-user-drag:none}' +
      '.uqr-close{position:relative;z-index:2;width:54px;height:54px;border-radius:27px;border:1.8px solid rgba(255,255,255,.52);background:transparent;color:#ffffff;display:grid;place-items:center;cursor:pointer;padding:0;outline:none;-webkit-tap-highlight-color:transparent;will-change:transform,border-radius,opacity}' +
      '.uqr-close svg{width:24px;height:24px;fill:currentColor;pointer-events:none}';
    document.head.appendChild(st);
  }

  function bindCircleSquircleSpring(el) {
    let p = 0, v = 0, t = 0, raf = 0, lt = 0, downAt = 0, tm = 0;
    const paint = () => {
      const r = Math.max(11, 27 - p * 13);
      const sc = Math.max(0.84, 1 - p * 0.11);
      el.style.borderRadius = `${r.toFixed(2)}px`;
      el.style.transform = `scale(${sc.toFixed(4)})`;
    };
    const step = (now) => {
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      let rem = fdt;
      while (rem > 0) { const dt = Math.min(0.004, rem); rem -= dt; v += ((t - p) * 240 - v * 14.5) * dt; p += v * dt; }
      paint();
      if (Math.abs(t - p) < 0.002 && Math.abs(v) < 0.01) { p = t; v = 0; paint(); raf = 0; }
      else raf = requestAnimationFrame(step);
    };
    const setT = (nt) => {
      t = nt;
      if (RM) { p = nt; v = 0; paint(); return; }
      if (!raf) { lt = performance.now(); raf = requestAnimationFrame(step); }
    };
    el.addEventListener('pointerdown', () => { clearTimeout(tm); downAt = performance.now(); setT(1); vibe(8); }, { passive: true });
    const up = () => {
      const wait = Math.max(0, 120 - (performance.now() - downAt));
      clearTimeout(tm); tm = setTimeout(() => { v -= 1.6; setT(0); }, wait);
    };
    el.addEventListener('pointerup', up, { passive: true });
    el.addEventListener('pointercancel', up, { passive: true });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setT(0); }, { passive: true });
  }
  function burstBehindCard(cv, originX, originY) {
    if (RM || !cv) return () => {};
    const ctx = cv.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = window.innerWidth, ch = window.innerHeight;
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cs = getComputedStyle(document.documentElement);
    const pri = cs.getPropertyValue('--pri').trim() || '#78527c';
    const pric = cs.getPropertyValue('--pri-c').trim() || '#f5c5f7';
    const pal = [pri, pric, '#ffd54f', '#f48fb1', '#81d4fa', '#a5d6a7', '#ce93d8', '#ffab91'];
    const shapes = ['pill', 'pill', 'squircle', 'circle', 'star'];
    const rand = (a, b) => a + Math.random() * (b - a);
    const count = cw < 760 ? 64 : 84;
    const list = [];

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + rand(-0.22, 0.22);
      const spd = rand(240, 620);
      list.push({
        x: originX + Math.cos(ang) * rand(18, 52),
        y: originY + Math.sin(ang) * rand(18, 52),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(30, 110),
        swayA: rand(12, 34), swayF: rand(3.2, 6.5), phase: rand(0, Math.PI * 2),
        size: rand(7.5, 13.5), sc: 0.16, vsc: rand(5.5, 8.8),
        rot: rand(0, Math.PI * 2), vrot: rand(-8, 8),
        tilt: rand(0, Math.PI * 2), vtilt: rand(5, 11),
        age: 0, life: rand(1.4, 2.3),
        color: pal[(Math.random() * pal.length) | 0],
        shape: shapes[(Math.random() * shapes.length) | 0]
      });
    }

    let raf = 0, last = performance.now(), dead = false;
    const step = (now) => {
      if (dead || !list.length) { ctx.clearRect(0, 0, cw, ch); raf = 0; return; }
      const dt = Math.min(0.032, Math.max(0.002, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, cw, ch);

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life || p.y > ch + 40) { list.splice(i, 1); continue; }
        const drag = Math.exp(-2.1 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + 360 * dt;
        p.x += (p.vx + Math.sin(p.age * p.swayF + p.phase) * p.swayA) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.tilt += p.vtilt * dt;
        p.vsc += ((1 - p.sc) * 240 - p.vsc * 14) * dt;
        p.sc += p.vsc * dt;

        const u = p.age / p.life;
        const alpha = u < 0.60 ? 0.96 : Math.max(0, 0.96 * (1 - (u - 0.60) / 0.40));
        const r = p.size * Math.max(0.1, p.sc);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.max(0.22, Math.abs(Math.cos(p.tilt))));
        ctx.fillStyle = p.color;

        if (p.shape === 'pill') {
          const pw = r * 1.15, ph = r * 0.48;
          ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, ph * 0.5); ctx.fill();
        } else if (p.shape === 'squircle') {
          ctx.beginPath(); ctx.roundRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9, r * 0.28); ctx.fill();
        } else if (p.shape === 'star') {
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const a = (k * Math.PI) / 5 - Math.PI / 2, rad = k % 2 === 0 ? r * 0.55 : r * 0.24;
            if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath(); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { dead = true; cancelAnimationFrame(raf); };
  }
  function openQrModal() {
    injectStyles();
    const old = document.getElementById('uqr-bd');
    if (old) old.remove();

    const bd = document.createElement('div');
    bd.id = 'uqr-bd';
    bd.className = 'uqr-bd';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-label', 'UPI QR Code');
    bd.innerHTML =
      `<canvas class="uqr-conf" id="uqr-conf" aria-hidden="true"></canvas>` +
      `<div class="uqr-img-wrap" id="uqr-wrap"><img id="uqr-img" src="${getQrSrc()}" alt="UPI QR Code" decoding="async"></div>` +
      `<button type="button" class="uqr-close" id="uqr-close" aria-label="Close QR Code">${CLOSE_SVG}</button>`;
    document.body.appendChild(bd);

    const confCv = bd.querySelector('#uqr-conf');
    const wrap = bd.querySelector('#uqr-wrap');
    const img = bd.querySelector('#uqr-img');
    const closeBtn = bd.querySelector('#uqr-close');

    const themeMO = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => { img.src = getQrSrc(); })
      : null;
    if (themeMO) themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    bindCircleSquircleSpring(closeBtn);
    vibe([10, 22, 12]);

    let stopConf = () => {};
    requestAnimationFrame(() => {
      const r = wrap.getBoundingClientRect();
      stopConf = burstBehindCard(confCv, r.left + r.width * 0.5, r.top + r.height * 0.5);
    });

    let closed = false, closing = false, histPushed = false;
    let sc = RM ? 1 : 0.78, vsc = RM ? 0 : 1.5, y = RM ? 0 : 34, vy = 0, op = RM ? 1 : 0;
    let rafId = 0, lt = performance.now();

    try {
      if (!history.state || !history.state.upiQr) {
        history.pushState({ upiQr: true }, '');
        histPushed = true;
      }
    } catch {}

    const tick = (now) => {
      if (closed) return;
      const fdt = Math.min(0.036, Math.max(0.002, (now - lt) / 1000)); lt = now;
      const tgtSc = closing ? 0.84 : 1, tgtY = closing ? 26 : 0;
      const k = closing ? 260 : 210, d = closing ? 24 : 14.2;

      let rem = fdt;
      while (rem > 0) {
        const dt = Math.min(0.004, rem); rem -= dt;
        vsc += ((tgtSc - sc) * k - vsc * d) * dt; sc += vsc * dt;
        vy += ((tgtY - y) * k - vy * d) * dt; y += vy * dt;
      }
      op = closing ? Math.max(0, op - fdt * 4.8) : Math.min(1, op + fdt * 4.6);
      bd.style.opacity = op.toFixed(3);
      wrap.style.opacity = op.toFixed(3);
      wrap.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${Math.max(0.5, sc).toFixed(4)})`;

      if (closing && op <= 0.02) {
        closed = true;
        stopConf();
        if (themeMO) themeMO.disconnect();
        bd.remove();
        return;
      }
      if (!closing && op >= 1 && Math.abs(1 - sc) < 0.001 && Math.abs(vsc) < 0.01 && Math.abs(y) < 0.1) {
        sc = 1; vsc = 0; y = 0; vy = 0;
        bd.style.opacity = '1'; wrap.style.opacity = '1'; wrap.style.transform = 'none';
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const close = (fromPop = false) => {
      if (closing || closed) return;
      closing = true;
      vibe(6);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
      if (!fromPop && histPushed) {
        histPushed = false;
        try { if (history.state && history.state.upiQr) history.back(); } catch {}
      }
      if (RM) {
        closed = true; cancelAnimationFrame(rafId); stopConf();
        if (themeMO) themeMO.disconnect();
        bd.remove();
      } else if (!rafId) {
        lt = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPop = () => close(true);
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    closeBtn.addEventListener('click', () => close(false));
    bd.addEventListener('click', (e) => { if (e.target === bd) close(false); });
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    rafId = requestAnimationFrame(tick);
  }

  function syncUpiButton() {
    if (!payBtn) {
      payBtn = document.querySelector('#support .upi-actions a.btn');
      if (!payBtn) return;
      origHref = payBtn.getAttribute('href') || '';
      origHtml = payBtn.innerHTML;
      payBtn.addEventListener('click', (e) => {
        if (shouldShowQr()) {
          e.preventDefault();
          e.stopPropagation();
          openQrModal();
        }
      }, true);
    }
    if (shouldShowQr()) {
      payBtn.setAttribute('href', '#show-upi-qr');
      payBtn.innerHTML = QR_ICON_SVG + 'Show QR Code';
    } else {
      payBtn.setAttribute('href', origHref);
      payBtn.innerHTML = origHtml;
    }
  }

  window.__setDevForceQr = (on) => { devForceQr = !!on; syncUpiButton(); };
  window.__getDevForceQr = () => devForceQr;
  window.__openUpiQr = openQrModal;

  const init = () => {
    syncUpiButton();
    window.addEventListener('resize', syncUpiButton, { passive: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
